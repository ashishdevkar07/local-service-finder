const express = require("express")
const router = express.Router()
const bcrypt = require("bcryptjs")
const Serviceman = require("../models/Serviceman")
const jwt = require("jsonwebtoken")
const mongoose = require("mongoose")
const {
    authenticateToken,
    authorizeRoles
} = require("../middleware/auth")


// Serviceman registration
router.post("/register", async (req, res) => {
    try {
        let {
            name,
            email,
            password,
            phone,
            category,
            experience,
            area,
            price,
            location,
            serviceRadiusKm
        } = req.body

        // Normalize registration details
        if (typeof name === "string") name = name.trim()
        if (typeof email === "string") email = email.trim().toLowerCase()
        if (typeof phone === "string") phone = phone.trim()
        if (typeof category === "string") category = category.trim()
        if (typeof experience === "string") experience = experience.trim()
        if (typeof area === "string") area = area.trim()

        // Validate required fields and input types
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            typeof phone !== "string" ||
            typeof category !== "string" ||
            typeof experience !== "string" ||
            typeof area !== "string" ||
            !name || !email || !password || !phone ||
            !category || !experience || !area ||
            price === undefined || price === null || price === ""
        ) {
            return res.status(400).json({
                message: "Please fill all required fields correctly"
            })
        }

        // Validate name
        if (name.length < 2 || name.length > 50) {
            return res.status(400).json({
                message: "Name must be between 2 and 50 characters"
            })
        }

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            })
        }

        // Validate phone number
        const phoneRegex = /^[6-9]\d{9}$/
        if (!phoneRegex.test(phone)) {
            return res.status(400).json({
                message: "Please enter a valid 10-digit mobile number"
            })
        }

        // Validate password
        if (password.length < 8 || password.length > 128) {
            return res.status(400).json({
                message: "Password must be between 8 and 128 characters"
            })
        }

        // Validate service category
        const allowedCategories = [
            "Plumber",
            "Electrician",
            "Cleaning",
            "Carpenter",
            "Painting",
            "AC Repair"
        ]

        if (!allowedCategories.includes(category)) {
            return res.status(400).json({
                message: "Please select a valid service category"
            })
        }

        // Validate experience
        if (experience.length > 50) {
            return res.status(400).json({
                message: "Experience must not exceed 50 characters"
            })
        }

        // Validate address
        if (area.length < 3 || area.length > 200) {
            return res.status(400).json({
                message: "Please select a valid service address"
            })
        }

        // Validate price
        const numericPrice = Number(price)

        if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
            return res.status(400).json({
                message: "Price must be a valid amount greater than zero"
            })
        }

        // Check duplicate email
        const existing = await Serviceman.findOne({ email })

        if (existing) {
            return res.status(400).json({
                message: "Email already registered"
            })
        }

        // Validate Google Maps location
        if (
            !location ||
            location.type !== "Point" ||
            !Array.isArray(location.coordinates) ||
            location.coordinates.length !== 2 ||
            !Number.isFinite(location.coordinates[0]) ||
            !Number.isFinite(location.coordinates[1]) ||
            location.coordinates[0] < -180 ||
            location.coordinates[0] > 180 ||
            location.coordinates[1] < -90 ||
            location.coordinates[1] > 90
        ) {
            return res.status(400).json({
                message: "Please select a valid location on the map"
            })
        }

        // Validate service radius
        const radius = Number(serviceRadiusKm)

        const allowedRadii = [5, 10, 15, 20, 25]

        if (!allowedRadii.includes(radius)) {
            return res.status(400).json({
                message: "Please select a valid service radius"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        await Serviceman.create({
            name,
            email,
            password: hashedPassword,
            phone,
            category,
            experience,
            area,
            price: numericPrice,
            location,
            serviceRadiusKm: radius
        })

        return res.status(201).json({
            message: "Registration submitted for approval"
        })

    } catch (err) {
        console.log("Serviceman register error:", err.message)

        res.status(500).json({
            message: "Server error"
        })
    }
})


// Serviceman login
router.post("/login", async (req, res) => {
    try {
        // Check JWT secret
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is missing")
            return res.status(500).json({
                message: "Server configuration error"
            })
        }
        let { email, password } = req.body

        // Validate login fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            })
        }

        // Normalize email
        email = email.trim().toLowerCase()

        const serviceman = await Serviceman.findOne({ email }).select("+password")
        if (!serviceman) {
            return res.status(400).json({ message: "Invalid credentials" })
        }

        const isMatch = await bcrypt.compare(password, serviceman.password)
        if (!isMatch) {
            console.log("Something went worng")
            return res.status(400).json({ message: "Invalid credentials" })
        }

        // Prevent rejected servicemen from logging in
        if (serviceman.status === "rejected") {
            return res.status(403).json({
                message: "Your registration has been rejected. Please contact the administrator."
            })
        }

        const token = jwt.sign(
            { servicemanId: serviceman._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        )

        res.json({
            message: "Login successful",
            token,
            serviceman: {
                name: serviceman.name,
                email: serviceman.email,
                status: serviceman.status,
                category: serviceman.category
            }
        })

    } catch (err) {
        console.log("Serviceman login error:", err.message)
        res.status(500).json({ message: "Server error" })
    }
})

// Get logged-in serviceman profile
router.get(
    "/profile",
    authenticateToken,
    authorizeRoles("serviceman"),
    async (req, res) => {
        try {
            const serviceman = await Serviceman.findById(req.user.id)
                .select("-password")

            if (!serviceman) {
                return res.status(404).json({
                    message: "Serviceman account not found"
                })
            }

            res.json({
                serviceman
            })

        } catch (err) {
            console.error("Profile fetch error:", err.message)

            res.status(500).json({
                message: "Server error"
            })
        }
    }
)


// Update logged-in serviceman profile
router.put(
    "/profile",
    authenticateToken,
    authorizeRoles("serviceman"),
    async (req, res) => {
        try {
            const {
                name,
                phone,
                category,
                experience,
                area,
                price
            } = req.body

            const updates = {}

            // Validate name
            if (name !== undefined) {
                if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 50) {
                    return res.status(400).json({
                        message: "Name must be between 2 and 50 characters"
                    })
                }
                updates.name = name.trim()
            }

            // Validate phone
            if (phone !== undefined) {
                if (typeof phone !== "string" || !/^[6-9]\d{9}$/.test(phone.trim())) {
                    return res.status(400).json({
                        message: "Please enter a valid 10-digit Indian mobile number"
                    })
                }
                updates.phone = phone.trim()
            }

            // Validate category
            if (category !== undefined) {
                const allowedCategories = [
                    "Plumber",
                    "Electrician",
                    "Cleaning",
                    "Carpenter",
                    "Painting",
                    "AC Repair"
                ]

                if (!allowedCategories.includes(category)) {
                    return res.status(400).json({
                        message: "Please select a valid service category"
                    })
                }
                updates.category = category
            }

            // Validate experience
            if (experience !== undefined) {
                if (
                    typeof experience !== "string" ||
                    experience.trim().length < 1 ||
                    experience.trim().length > 50
                ) {
                    return res.status(400).json({
                        message: "Experience must be between 1 and 50 characters"
                    })
                }
                updates.experience = experience.trim()
            }

            // Validate area
            if (area !== undefined) {
                if (
                    typeof area !== "string" ||
                    area.trim().length < 3 ||
                    area.trim().length > 200
                ) {
                    return res.status(400).json({
                        message: "Address must be between 3 and 200 characters"
                    })
                }
                updates.area = area.trim()
            }

            // Validate price
            if (price !== undefined) {
                if (
                    (typeof price !== "string" && typeof price !== "number") ||
                    String(price).trim() === ""
                ) {
                    return res.status(400).json({
                        message: "Please enter a valid service price"
                    })
                }

                const numericPrice = Number(price)

                if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
                    return res.status(400).json({
                        message: "Service price must be greater than 0"
                    })
                }

                updates.price = String(numericPrice)
            }

            if (Object.keys(updates).length === 0) {
                return res.status(400).json({
                    message: "No profile information provided"
                })
            }

            const serviceman = await Serviceman.findByIdAndUpdate(
                req.user.id,
                { $set: updates },
                {
                    new: true,
                    runValidators: true
                }
            ).select("-password")

            if (!serviceman) {
                return res.status(404).json({
                    message: "Serviceman account not found"
                })
            }

            res.json({
                message: "Profile updated successfully",
                serviceman
            })

        } catch (err) {
            console.error("Profile update error:", err.message)

            res.status(500).json({
                message: "Server error"
            })
        }
    }
)


// Approve serviceman - admin only
router.put(
    "/:id/approve",
    authenticateToken,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid serviceman ID"
                })
            }

            const serviceman = await Serviceman.findByIdAndUpdate(
                req.params.id,
                { status: "approved" },
                {
                    returnDocument: "after",
                    runValidators: true
                }
            ).select("-password")

            if (!serviceman) {
                return res.status(404).json({
                    message: "Serviceman not found"
                })
            }

            res.json({
                message: "Serviceman approved successfully",
                serviceman
            })

        } catch (err) {
            console.error("Serviceman approval error:", err.message)

            res.status(500).json({
                message: "Server error"
            })
        }
    }
)

// Reject serviceman - admin only
router.put(
    "/:id/reject",
    authenticateToken,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid serviceman ID"
                })
            }

            const serviceman = await Serviceman.findByIdAndUpdate(
                req.params.id,
                { status: "rejected" },
                {
                    returnDocument: "after",
                    runValidators: true
                }
            ).select("-password")

            if (!serviceman) {
                return res.status(404).json({
                    message: "Serviceman not found"
                })
            }

            res.json({
                message: "Serviceman rejected successfully",
                serviceman
            })

        } catch (err) {
            console.error("Serviceman rejection error:", err.message)

            res.status(500).json({
                message: "Server error"
            })
        }
    }
)

// Update serviceman location and service radius
router.put(
    "/location",
    authenticateToken,
    authorizeRoles("serviceman"),
    async (req, res) => {
        try {
            const { location, area, serviceRadiusKm } = req.body

            // Validate area
            if (
                typeof area !== "string" ||
                area.trim().length < 3 ||
                area.trim().length > 200
            ) {
                return res.status(400).json({
                    message: "Area must be between 3 and 200 characters"
                })
            }

            // Validate map location
            if (
                !location ||
                location.type !== "Point" ||
                !Array.isArray(location.coordinates) ||
                location.coordinates.length !== 2
            ) {
                return res.status(400).json({
                    message: "Please provide a valid map location"
                })
            }

            const [longitude, latitude] = location.coordinates

            if (
                !Number.isFinite(longitude) ||
                !Number.isFinite(latitude) ||
                longitude < -180 ||
                longitude > 180 ||
                latitude < -90 ||
                latitude > 90
            ) {
                return res.status(400).json({
                    message: "Invalid location coordinates"
                })
            }

            // Validate service radius
            const allowedRadius = [5, 10, 15, 20, 25]

            if (
                typeof serviceRadiusKm !== "number" ||
                !allowedRadius.includes(serviceRadiusKm)
            ) {
                return res.status(400).json({
                    message: "Please select a valid service radius"
                })
            }

            const serviceman = await Serviceman.findByIdAndUpdate(
                req.user.id,
                {
                    location: {
                        type: "Point",
                        coordinates: [longitude, latitude]
                    },
                    area: area.trim(),
                    serviceRadiusKm
                },
                { new: true, runValidators: true }
            ).select("-password")

            if (!serviceman) {
                return res.status(404).json({
                    message: "Serviceman account not found"
                })
            }

            res.json({
                message: "Location updated successfully",
                serviceman
            })

        } catch (err) {
            console.error("Location update error:", err.message)

            res.status(500).json({
                message: "Server error"
            })
        }
    }
)
// Get all servicemen
router.get("/", authenticateToken, authorizeRoles("admin"), async (req, res) => {
    try {
        const servicemen = await Serviceman.find().select("-password").sort({ createdAt: -1 })
        res.json(servicemen)
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

module.exports = router