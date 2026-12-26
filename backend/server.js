
const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const http = require("http")
const { Server } = require("socket.io")
const jwt = require("jsonwebtoken")

require("dotenv").config()

// Validate required environment variables
const requiredEnvVariables = [
    "MONGO_URI",
    "JWT_SECRET",
    "ADMIN_USERNAME",
    "ADMIN_PASSWORD"
]

const missingVariables = requiredEnvVariables.filter(
    variable => !process.env[variable]
)

if (missingVariables.length > 0) {
    console.error(
        "Missing required environment variables:",
        missingVariables.join(", ")
    )
    process.exit(1)
}

const app = express()

const allowedOrigins = [
    "https://local-service-finder-two.vercel.app",
    "http://localhost:5173"
]

app.use(cors({ origin: allowedOrigins, credentials: true }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Create HTTP server
const server = http.createServer(app)

// Initialize Socket.IO
const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        credentials: true
    }
})

// Make Socket.IO available inside Express routes
app.set("io", io)

// Authenticate servicemen connecting through Socket.IO
io.use((socket, next) => {
    try {
        const token = socket.handshake.auth.token

        if (!token) {
            return next(new Error("Authentication required"))
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        if (!decoded.servicemanId) {
            return next(new Error("Serviceman authentication required"))
        }

        socket.servicemanId = decoded.servicemanId
        next()

    } catch (error) {
        next(new Error("Invalid or expired token"))
    }
})

// Connect each serviceman to their private notification room
io.on("connection", (socket) => {
    const room = `serviceman:${socket.servicemanId}`

    socket.join(room)

    console.log(`Serviceman connected: ${socket.servicemanId}`)

    socket.on("disconnect", () => {
        console.log(`Serviceman disconnected: ${socket.servicemanId}`)
    })
})

// Existing API routes
const authRoutes = require("./routes/auth")
const providerRoutes = require("./routes/providers")
const bookingRoutes = require("./routes/bookings")
const servicemanRoutes = require("./routes/serviceman")

app.use("/api/auth", authRoutes)
app.use("/api/providers", providerRoutes)
app.use("/api/bookings", bookingRoutes)
app.use("/api/serviceman", servicemanRoutes)

app.get("/", (req, res) => {
    res.json({ message: "Local Service Finder API is running!" })
})

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    })
})

// Central error handler
app.use((err, req, res, next) => {
    console.error("Server Error:", err.message)

    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            message: "Invalid JSON request"
        })
    }

    res.status(500).json({
        message: "Internal server error"
    })
})

const PORT = process.env.PORT || 5000

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected")
        console.log("Connected Database:", mongoose.connection.name)
        console.log("Connected Host:", mongoose.connection.host)

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`)
        })
    })
    .catch((err) => {
        console.error("MongoDB Connection Failed:", err.message)
        process.exit(1)
    })
