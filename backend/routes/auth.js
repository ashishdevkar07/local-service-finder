
const express = require("express")
const router = express.Router()
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const User = require("../models/User")

// Register
router.post("/register", async (req, res) => {
    try {
        let { name, email, password, phone } = req.body

        // Check required fields and data types
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            typeof phone !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password ||
            !phone.trim()
        ) {
            return res.status(400).json({
                message: "Please enter all fields correctly"
            })
        }

        // Validate password strength
        if (typeof password !== "string" || password.length < 8 || password.length > 128) {
            return res.status(400).json({
                message: "Password must be between 8 and 128 characters"
            })
        }

        // Normalise input
        name = name.trim()
        email = email.trim().toLowerCase()
        phone = phone.trim()

        // Validate name
        if (name.length < 2 || name.length > 50) {
            return res.status(400).json({
                message: "Name must be between 2 and 50 characters"
            })
        }

        // Validate Indian mobile number
        const phoneRegex = /^\d{10}$/

        if (!phoneRegex.test(phone)) {
            return res.status(400).json({
                message: "Please enter a valid 10-digit mobile number"
            })
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            })
        }

        // Check existing user
        const existingUser = await User.findOne({ email })

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            })
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10)

        // Create user
        await User.create({
            name,
            email,
            password: hashedPassword,
            phone
        })

        res.status(201).json({
            message: "User registered successfully"
        })

    } catch (err) {
        // Handle duplicate email database error
        if (err.code === 11000) {
            return res.status(400).json({
                message: "User already exists"
            })
        }

        console.error("Registration error:", err.message)

        res.status(500).json({
            message: "Server error"
        })
    }
})

// Login
router.post("/login", async (req, res) => {
    try {
        let { email, password } = req.body

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            })
        }

        // Normalise email
        email = email.trim().toLowerCase()

        // Check JWT secret
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is missing")
            return res.status(500).json({
                message: "Server configuration error"
            })
        }

        // Find user and retrieve password
        const user = await User.findOne({ email }).select("+password")

        if (!user) {
            return res.status(400).json({
                message: "Invalid credentials"
            })
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid credentials"
            })
        }

        // Create JWT token
        const token = jwt.sign(
            {
                userId: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        )

        res.json({
            message: "Login Successful",
            token,
            user: {
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        })

    } catch (err) {
        console.error("Login error:", err.message)

        res.status(500).json({
            message: "Server error"
        })
    }
})

// Admin Login
router.post("/admin-login", async (req, res) => {
    try {
        // Check JWT secret
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is missing")
            return res.status(500).json({
                message: "Server configuration error"
            })
        }
        const { username, password } = req.body

        console.log("Admin username loaded:", !!process.env.ADMIN_USERNAME)
        console.log("Admin password loaded:", !!process.env.ADMIN_PASSWORD)
        console.log("JWT secret loaded:", !!process.env.JWT_SECRET)

        if (!username || !password) {
            return res.status(400).json({
                message: "Username and password are required"
            })
        }

        // Read admin credentials from environment variables
        if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD) {
            return res.status(500).json({
                message: "Admin credentials are not configured"
            })
        }

        if (
            username !== process.env.ADMIN_USERNAME ||
            password !== process.env.ADMIN_PASSWORD
        ) {
            return res.status(401).json({
                message: "Invalid admin credentials"
            })
        }

        const token = jwt.sign(
            {
                adminId: "admin",
                role: "admin"
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        )

        res.json({
            message: "Admin login successful",
            token
        })

    } catch (err) {
        console.error("Admin login error:", err.message)

        res.status(500).json({
            message: "Server error"
        })
    }
})

module.exports = router
