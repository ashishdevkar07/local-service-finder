
const express = require("express")
const router = express.Router()
const Provider = require("../models/Serviceman")
const Booking = require("../models/Booking")
const User = require("../models/User")

const {
    authenticateToken,
    authorizeRoles
} = require("../middleware/auth")


// Get approved providers, with optional location-based search
router.get("/", async (req, res) => {
    try {
        const { latitude, longitude, category } = req.query

        // Preserve existing provider listing when no location is supplied
        if (latitude === undefined && longitude === undefined) {
            const filter = { status: "approved" }

            if (category) {
                filter.category = category
            }

            const providers = await Provider.find(filter).select("-password")
            return res.json(providers)
        }

        // Both coordinates are required for location search
        if (latitude === undefined || longitude === undefined) {
            return res.status(400).json({
                message: "Both latitude and longitude are required"
            })
        }

        const lat = Number(latitude)
        const lng = Number(longitude)

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 || lat > 90 ||
            lng < -180 || lng > 180
        ) {
            return res.status(400).json({
                message: "Invalid location coordinates"
            })
        }

        const geoQuery = {
            status: "approved",
            available: true
        }

        if (category) {
            geoQuery.category = category
        }

        const providers = await Provider.aggregate([
            {
                $geoNear: {
                    near: {
                        type: "Point",
                        coordinates: [lng, lat]
                    },
                    distanceField: "distanceMeters",
                    spherical: true,
                    query: geoQuery
                }
            },
            {
                $match: {
                    $expr: {
                        $lte: [
                            "$distanceMeters",
                            {
                                $multiply: [
                                    { $ifNull: ["$serviceRadiusKm", 10] },
                                    1000
                                ]
                            }
                        ]
                    }
                }
            },
            {
                $addFields: {
                    distanceKm: {
                        $round: [
                            { $divide: ["$distanceMeters", 1000] },
                            2
                        ]
                    }
                }
            },
            {
                $project: {
                    password: 0
                }
            }
        ])

        res.json(providers)

    } catch (err) {
        console.error("Provider search error:", err.message)

        res.status(500).json({
            message: "Server error"
        })
    }
})


// Rate a provider - authenticated customer only
router.post("/:id/rate", authenticateToken, authorizeRoles("user"), async (req, res) => {
    const session = await Booking.startSession()

    try {
        const rating = Number(req.body.rating)
        const providerId = req.params.id
        const bookingId = req.body.bookingId

        // Validate rating
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({
                message: "Rating must be a whole number between 1 and 5"
            })
        }

        // Validate IDs
        if (
            !require("mongoose").Types.ObjectId.isValid(providerId) ||
            !require("mongoose").Types.ObjectId.isValid(bookingId)
        ) {
            return res.status(400).json({
                message: "Invalid provider or booking ID"
            })
        }

        // Find customer
        const user = await User.findById(req.user.id)

        if (!user) {
            return res.status(404).json({
                message: "Customer account not found"
            })
        }

        let updatedRating

        await session.withTransaction(async () => {

            // Find and mark the exact booking as rated
            const booking = await Booking.findOneAndUpdate(
                {
                    _id: bookingId,
                    userEmail: user.email,
                    providerId,
                    status: "completed",
                    isRated: { $ne: true }
                },
                {
                    isRated: true
                },
                {
                    new: true,
                    session
                }
            )

            if (!booking) {
                const error = new Error(
                    "Booking not found, not completed, or already rated"
                )
                error.status = 403
                throw error
            }

            // Update provider's average rating
            const provider = await Provider.findOneAndUpdate(
                {
                    _id: providerId,
                    status: "approved"
                },
                [
                    {
                        $set: {
                            totalRatings: {
                                $add: [
                                    { $ifNull: ["$totalRatings", 0] },
                                    1
                                ]
                            }
                        }
                    },
                    {
                        $set: {
                            rating: {
                                $round: [
                                    {
                                        $divide: [
                                            {
                                                $add: [
                                                    {
                                                        $multiply: [
                                                            {
                                                                $subtract: [
                                                                    "$totalRatings",
                                                                    1
                                                                ]
                                                            },
                                                            { $ifNull: ["$rating", 0] }
                                                        ]
                                                    },
                                                    rating
                                                ]
                                            },
                                            "$totalRatings"
                                        ]
                                    },
                                    1
                                ]
                            }
                        }
                    }
                ],
                {
                    returnDocument: "after",
                    session,
                    updatePipeline: true
                }
            )

            if (!provider) {
                const error = new Error("Approved provider not found")
                error.status = 404
                throw error
            }

            updatedRating = provider.rating
        })

        res.json({
            message: "Rating submitted successfully",
            rating: updatedRating
        })

    } catch (err) {
        console.error("Rating error:", err.message)

        res.status(err.status || 500).json({
            message: err.status ? err.message : "Server error"
        })

    } finally {
        await session.endSession()
    }
})
module.exports = router
