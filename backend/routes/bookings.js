/* 
    => When user submits booking form — React sends data here. We save it to MongoDB and send success back.

*/

const express = require("express")
const router = express.Router()
const Booking = require("../models/Booking")
const User = require("../models/User")
const Serviceman = require("../models/Serviceman")
const mongoose = require("mongoose")
const { authenticateToken, authorizeRoles } = require("../middleware/auth")


// Create booking - customer only
router.post("/", authenticateToken, authorizeRoles("user"), async (req, res) => {
    try {
        const {
            name,
            phone,
            address,
            serviceType,
            date,
            time,
            providerId,
            durationHours = 1,
            customerLocation
        } = req.body

        // Validate required booking details
        if (!name || !phone || !address || !serviceType || !date || !time || !providerId) {
            return res.status(400).json({
                message: "Please provide all booking details"
            })
        }

        // Validate booking date format and actual calendar date
        if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                message: "Invalid booking date format"
            })
        }

        const [year, month, day] = date.split("-").map(Number)

        const selectedDate = new Date(Date.UTC(year, month - 1, day))

        if (
            selectedDate.getUTCFullYear() !== year ||
            selectedDate.getUTCMonth() !== month - 1 ||
            selectedDate.getUTCDate() !== day
        ) {
            return res.status(400).json({
                message: "Please provide a valid calendar date"
            })
        }

        // Get current date and time in India
        const indiaDateTime = new Intl.DateTimeFormat("en-GB", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23"
        }).formatToParts(new Date())

        const current = {}

        indiaDateTime.forEach(part => {
            current[part.type] = part.value
        })

        const today = `${current.year}-${current.month}-${current.day}`
        const currentTime = `${current.hour}:${current.minute}`

        // Prevent past dates
        if (date < today) {
            return res.status(400).json({
                message: "Booking date cannot be in the past"
            })
        }

        // Validate 24-hour time format
        if (typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
            return res.status(400).json({
                message: "Please provide a valid booking time"
            })
        }

        // Prevent past times on today's date
        if (date === today && time < currentTime) {
            return res.status(400).json({
                message: "Booking time must be in the future"
            })
        }

        // Validate provider ID
        if (!mongoose.Types.ObjectId.isValid(providerId)) {
            return res.status(400).json({
                message: "Invalid service provider ID"
            })
        }

        // Validate booking duration
        const duration = Number(durationHours)

        if (!Number.isInteger(duration) || duration < 1 || duration > 12) {
            return res.status(400).json({
                message: "Booking duration must be between 1 and 12 hours"
            })
        }

        // Find authenticated customer
        const user = await User.findById(req.user.id)

        if (!user) {
            return res.status(404).json({
                message: "Customer account not found"
            })
        }

        // Find selected approved and available serviceman
        const provider = await Serviceman.findOne({
            _id: providerId,
            status: "approved",
            available: true
        })

        if (!provider) {
            return res.status(404).json({
                message: "Selected service provider is unavailable"
            })
        }

        // Verify selected service category
        if (provider.category !== serviceType) {
            return res.status(400).json({
                message: "Selected service does not match the provider category"
            })
        }

        // Validate customer's selected map location
        if (
            !customerLocation ||
            customerLocation.type !== "Point" ||
            !Array.isArray(customerLocation.coordinates) ||
            customerLocation.coordinates.length !== 2
        ) {
            return res.status(400).json({
                message: "Please provide a valid customer location"
            })
        }

        // Extract customer coordinates [longitude, latitude]
        const [customerLng, customerLat] = customerLocation.coordinates

        if (
            !Number.isFinite(customerLng) ||
            !Number.isFinite(customerLat) ||
            customerLng < -180 ||
            customerLng > 180 ||
            customerLat < -90 ||
            customerLat > 90
        ) {
            return res.status(400).json({
                message: "Invalid customer location coordinates"
            })
        }

        // Get serviceman's registered coordinates
        const providerCoordinates = provider.location?.coordinates

        if (
            !Array.isArray(providerCoordinates) ||
            providerCoordinates.length !== 2 ||
            !Number.isFinite(providerCoordinates[0]) ||
            !Number.isFinite(providerCoordinates[1])
        ) {
            return res.status(400).json({
                message: "Service provider location is invalid"
            })
        }

        const [providerLng, providerLat] = providerCoordinates

        // Calculate distance using Haversine formula
        const toRadians = degrees => degrees * (Math.PI / 180)

        const earthRadiusKm = 6371

        const latDifference = toRadians(customerLat - providerLat)
        const lngDifference = toRadians(customerLng - providerLng)

        const a =
            Math.sin(latDifference / 2) ** 2 +
            Math.cos(toRadians(providerLat)) *
            Math.cos(toRadians(customerLat)) *
            Math.sin(lngDifference / 2) ** 2

        const distanceKm =
            2 * earthRadiusKm *
            Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

        // Check serviceman's registered service radius
        const serviceRadiusKm = Number(provider.serviceRadiusKm ?? 10)

        if (
            !Number.isFinite(serviceRadiusKm) ||
            serviceRadiusKm <= 0 ||
            distanceKm > serviceRadiusKm
        ) {
            return res.status(400).json({
                message: `This service provider is outside your location's service range. Maximum service radius: ${serviceRadiusKm} km.`
            })
        }

        // Calculate amount using provider's registered hourly price
        const hourlyRate = Number(provider.price)

        if (!Number.isFinite(hourlyRate) || hourlyRate < 0) {
            return res.status(400).json({
                message: "Provider has an invalid hourly price"
            })
        }

        const totalAmount = hourlyRate * duration

        // Save booking with verified pricing details
        const booking = await Booking.create({
            name,
            phone,
            address,
            serviceType,
            date,
            time,
            userEmail: user.email,
            providerId,
            hourlyRate,
            durationHours: duration,
            totalAmount
        })

        // Send real-time notification without affecting booking success
        try {
            const io = req.app.get("io")

            if (io) {
                io.to(`serviceman:${providerId}`).emit("new-booking", {
                    bookingId: booking._id,
                    customerName: booking.name,
                    customerPhone: booking.phone,
                    address: booking.address,
                    serviceType: booking.serviceType,
                    date: booking.date,
                    time: booking.time,
                    durationHours: booking.durationHours,
                    totalAmount: booking.totalAmount,
                    status: booking.status
                })
            }

        } catch (notificationError) {
            console.error(
                "Booking notification failed:",
                notificationError.message
            )
        }

        res.status(201).json({
            message: "Booking created successfully",
            booking
        })

    } catch (err) {
        console.error("Booking error:", err.message)

        res.status(500).json({
            message: "Server error"
        })
    }
})



// Get bookings of the logged-in customer
router.get("/user", authenticateToken, authorizeRoles("user"), async (req, res) => {
    try {
        // Find authenticated customer
        const user = await User.findById(req.user.id)

        if (!user) {
            return res.status(404).json({
                message: "Customer account not found"
            })
        }

        // Retrieve only this customer's bookings
        const bookings = await Booking.find({
            userEmail: user.email
        }).sort({ createdAt: -1 })

        res.json(bookings)

    } catch (err) {
        console.error("Booking history error:", err.message)

        res.status(500).json({
            message: "Server error"
        })
    }
})

// Get bookings assigned to logged-in approved serviceman
router.get(
    "/serviceman",
    authenticateToken,
    authorizeRoles("serviceman"),
    async (req, res) => {
        try {
            // Verify serviceman account and approval
            const serviceman = await Serviceman.findById(req.user.id)

            if (!serviceman) {
                return res.status(404).json({
                    message: "Serviceman account not found"
                })
            }

            if (serviceman.status !== "approved") {
                return res.status(403).json({
                    message: "Your account is not approved"
                })
            }

            // Retrieve assigned bookings
            const bookings = await Booking.find({
                providerId: req.user.id
            }).sort({ createdAt: -1 })

            res.json(bookings)

        } catch (err) {
            console.error("Serviceman bookings error:", err.message)

            res.status(500).json({
                message: "Server error"
            })
        }
    }
)

// Accept booking - assigned approved serviceman only
router.put(
    "/:id/accept",
    authenticateToken,
    authorizeRoles("serviceman"),
    async (req, res) => {
        try {
            if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid booking ID"
                })
            }

            // Verify serviceman account and approval
            const serviceman = await Serviceman.findById(req.user.id)

            if (!serviceman) {
                return res.status(404).json({
                    message: "Serviceman account not found"
                })
            }

            if (serviceman.status !== "approved") {
                return res.status(403).json({
                    message: "Your account is not approved"
                })
            }

            // Accept only assigned pending bookings
            const booking = await Booking.findOneAndUpdate(
                {
                    _id: req.params.id,
                    providerId: req.user.id,
                    status: "pending"
                },
                {
                    status: "confirmed"
                },
                {
                    returnDocument: "after",
                    runValidators: true
                }
            )

            if (!booking) {
                return res.status(404).json({
                    message: "Booking not found, not assigned to you, or already processed"
                })
            }

            res.json({
                message: "Booking accepted successfully",
                booking
            })

        } catch (err) {
            console.error("Accept booking error:", err.message)

            res.status(500).json({
                message: "Server error"
            })
        }
    }
)


// Start service - assigned approved serviceman only
router.put(
    "/:id/start",
    authenticateToken,
    authorizeRoles("serviceman"),
    async (req, res) => {
        try {
            if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid booking ID"
                })
            }

            // Verify serviceman account and approval
            const serviceman = await Serviceman.findById(req.user.id)

            if (!serviceman) {
                return res.status(404).json({
                    message: "Serviceman account not found"
                })
            }

            if (serviceman.status !== "approved") {
                return res.status(403).json({
                    message: "Your account is not approved"
                })
            }

            // Start only assigned, confirmed bookings that haven't started
            const booking = await Booking.findOneAndUpdate(
                {
                    _id: req.params.id,
                    providerId: req.user.id,
                    status: "confirmed",
                    serviceStartedAt: { $exists: false },
                    serviceCompletedAt: { $exists: false }
                },
                {
                    serviceStartedAt: new Date()
                },
                {
                    returnDocument: "after",
                    runValidators: true
                }
            )

            if (!booking) {
                return res.status(400).json({
                    message: "Booking not found, not assigned to you, not confirmed, or service already started"
                })
            }

            res.json({
                message: "Service started successfully",
                booking
            })

        } catch (err) {
            console.error("Start service error:", err.message)

            res.status(500).json({
                message: "Server error"
            })
        }
    }
)



// Complete service - calculate actual duration and final bill
router.put(
    "/:id/complete",
    authenticateToken,
    authorizeRoles("serviceman"),
    async (req, res) => {
        try {
            if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid booking ID"
                })
            }

            // Verify serviceman account and approval
            const serviceman = await Serviceman.findById(req.user.id)

            if (!serviceman) {
                return res.status(404).json({
                    message: "Serviceman account not found"
                })
            }

            if (serviceman.status !== "approved") {
                return res.status(403).json({
                    message: "Your account is not approved"
                })
            }

            // Find the assigned confirmed booking that has started
            const existingBooking = await Booking.findOne({
                _id: req.params.id,
                providerId: req.user.id,
                status: "confirmed",
                serviceStartedAt: { $exists: true },
                serviceCompletedAt: { $exists: false }
            })

            if (!existingBooking) {
                return res.status(400).json({
                    message: "Booking not found, service not started, or already completed"
                })
            }

            // Record actual completion time using backend time
            const completedAt = new Date()
            const startedAt = existingBooking.serviceStartedAt

            // Calculate actual elapsed time
            const elapsedMilliseconds = completedAt.getTime() - startedAt.getTime()

            if (elapsedMilliseconds <= 0) {
                return res.status(400).json({
                    message: "Invalid service duration"
                })
            }

            // Calculate actual duration in minutes
            const actualDurationMinutes = elapsedMilliseconds / 60000

            // Calculate final amount using stored hourly rate
            const finalAmount = Math.round(
                (
                    existingBooking.hourlyRate *
                    elapsedMilliseconds / 3600000
                ) * 100
            ) / 100

            // Update only if the booking is still active and not completed
            const booking = await Booking.findOneAndUpdate(
                {
                    _id: req.params.id,
                    providerId: req.user.id,
                    status: "confirmed",
                    serviceStartedAt: startedAt,
                    serviceCompletedAt: { $exists: false }
                },
                {
                    status: "completed",
                    serviceCompletedAt: completedAt,
                    actualDurationMinutes,
                    finalAmount
                },
                {
                    returnDocument: "after",
                    runValidators: true
                }
            )

            if (!booking) {
                return res.status(409).json({
                    message: "Service has already been completed or booking was updated"
                })
            }

            res.json({
                message: "Service completed and final bill generated successfully",
                booking
            })

        } catch (err) {
            console.error("Complete service error:", err.message)

            res.status(500).json({
                message: "Server error"
            })
        }
    }
)



// Update Booking status - admin only
router.put("/:id/status", authenticateToken, authorizeRoles("admin"), async (req, res) => {
    try {
        const { status } = req.body;

        // Validate booking ID
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid booking ID"
            });
        }

        // Validate requested status
        const allowedStatuses = ["completed", "cancelled"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid booking status"
            });
        }

        // Find booking
        const existingBooking = await Booking.findById(req.params.id);

        if (!existingBooking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        // Prevent changes to final statuses
        if (["completed", "cancelled"].includes(existingBooking.status)) {
            return res.status(400).json({
                message: "Completed or cancelled bookings cannot be changed"
            });
        }

        // Prevent admin from marking an unfinished service as completed
        if (status === "completed") {
            return res.status(400).json({
                message: "Only the assigned serviceman can complete a service"
            });
        }

        // Prevent cancellation after service has started
        if (existingBooking.serviceStartedAt) {
            return res.status(400).json({
                message: "A booking cannot be cancelled after the service has started"
            });
        }

        // Update booking status
        const booking = await Booking.findOneAndUpdate(
            {
                _id: req.params.id,
                status: { $in: ["pending", "confirmed"] },
                serviceStartedAt: { $exists: false }
            },
            {
                status: "cancelled"
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!booking) {
            return res.status(409).json({
                message: "Booking status changed or booking can no longer be cancelled"
            });
        }

        res.json({
            message: "Booking cancelled successfully",
            booking
        });

    } catch (err) {
        console.error("Admin booking status error:", err.message);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// Mark booking as rated - logged-in customer only
router.put("/:id/rated", authenticateToken, authorizeRoles("user"), async (req, res) => {
    try {
        // Find the authenticated customer
        const user = await User.findById(req.user.id)

        if (!user) {
            return res.status(404).json({
                message: "Customer account not found"
            })
        }

        // Update only this customer's completed, unrated booking
        const booking = await Booking.findOneAndUpdate(
            {
                _id: req.params.id,
                userEmail: user.email,
                status: "completed",
                isRated: { $ne: true }
            },
            { isRated: true },
            { new: true }
        )

        if (!booking) {
            return res.status(400).json({
                message: "Booking not found, not completed, or already rated"
            })
        }

        res.json({
            message: "Booking marked as rated",
            booking
        })

    } catch (err) {
        console.error("Mark rated error:", err.message)

        res.status(500).json({
            message: "Server error"
        })
    }
})



// Get all bookings (admin)
router.get("/", authenticateToken, authorizeRoles("admin"), async (req, res) => {
    try {
        const bookings = await Booking.find()
        res.json(bookings)
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})


// Update payment status - completed bookings only
router.put(
    "/:id/payment",
    authenticateToken,
    authorizeRoles("user"),
    async (req, res) => {
        try {
            // Validate booking ID
            if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid booking ID"
                })
            }

            // Find authenticated customer
            const user = await User.findById(req.user.id)

            if (!user) {
                return res.status(404).json({
                    message: "Customer account not found"
                })
            }

            // Find booking belonging to this customer
            const booking = await Booking.findOne({
                _id: req.params.id,
                userEmail: user.email
            })

            if (!booking) {
                return res.status(404).json({
                    message: "Booking not found"
                })
            }

            // Prevent duplicate payment
            if (booking.paymentStatus === "paid") {
                return res.status(409).json({
                    message: "This booking has already been paid"
                })
            }

            // Allow payment only after service completion
            if (
                booking.status !== "completed" ||
                !booking.serviceCompletedAt
            ) {
                return res.status(400).json({
                    message: "Payment is allowed only after service completion"
                })
            }

            // Validate final bill
            if (
                typeof booking.finalAmount !== "number" ||
                !Number.isFinite(booking.finalAmount) ||
                booking.finalAmount <= 0
            ) {
                return res.status(400).json({
                    message: "Final bill is not available for this booking"
                })
            }

            // Update payment only if booking is still completed and unpaid
            const updatedBooking = await Booking.findOneAndUpdate(
                {
                    _id: booking._id,
                    userEmail: user.email,
                    status: "completed",
                    paymentStatus: "unpaid",
                    serviceCompletedAt: { $exists: true },
                    finalAmount: booking.finalAmount
                },
                {
                    paymentStatus: "paid"
                },
                {
                    new: true,
                    runValidators: true
                }
            )

            if (!updatedBooking) {
                return res.status(409).json({
                    message: "Payment could not be updated. Please check the booking status."
                })
            }

            res.json({
                message: "Payment updated successfully",
                amountPaid: updatedBooking.finalAmount,
                booking: updatedBooking
            })

        } catch (err) {
            console.error("Payment update error:", err.message)

            res.status(500).json({
                message: "Server error"
            })
        }
    }
)


module.exports = router