
const mongoose = require("mongoose")

const bookingSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 50
    },

    phone: {
        type: String,
        required: true,
        match: /^[6-9]\d{9}$/
    },

    address: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 200
    },

    serviceType: {
        type: String,
        required: true,
        enum: [
            "Plumber",
            "Electrician",
            "Cleaning",
            "Carpenter",
            "Painting",
            "AC Repair"
        ]
    },

    // Booking pricing details
    hourlyRate: {
        type: Number,
        required: true,
        min: 0
    },

    // Actual service timing and final billing details
    serviceStartedAt: {
        type: Date
    },

    serviceCompletedAt: {
        type: Date
    },

    actualDurationMinutes: {
        type: Number,
        min: 0
    },

    finalAmount: {
        type: Number,
        min: 0
    },

    durationHours: {
        type: Number,
        required: true,
        default: 1,
        min: 1,
        max: 12,
        validate: {
            validator: Number.isInteger,
            message: "Booking duration must be a whole number"
        }
    },

    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },

    date: {
        type: String,
        required: true,
        validate: {
            validator: function (value) {
                if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                    return false
                }

                const [year, month, day] = value.split("-").map(Number)
                const parsedDate = new Date(Date.UTC(year, month - 1, day))

                return (
                    parsedDate.getUTCFullYear() === year &&
                    parsedDate.getUTCMonth() === month - 1 &&
                    parsedDate.getUTCDate() === day
                )
            },
            message: "Please provide a valid booking date"
        }
    },

    time: {
        type: String,
        required: true,
        match: /^([01]\d|2[0-3]):[0-5]\d$/
    },

    // Store the selected service provider
    providerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Serviceman",
        required: true
    },

    status: {
        type: String,
        enum: ["pending", "confirmed", "completed", "cancelled"],
        default: "pending"
    },

    userEmail: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },

    isRated: {
        type: Boolean,
        default: false
    },

    paymentStatus: {
        type: String,
        enum: ["unpaid", "paid"],
        default: "unpaid"
    }

}, { timestamps: true })

module.exports = mongoose.model("Booking", bookingSchema)
