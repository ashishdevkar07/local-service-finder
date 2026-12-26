
const mongoose = require("mongoose")

const servicemanSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 50
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },

    password: {
        type: String,
        required: true,
        minlength: 8,
        maxlength: 128,
        select: false
    },

    phone: {
        type: String,
        required: true,
        match: /^[6-9]\d{9}$/
    },

    category: {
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

    experience: {
        type: String,
        required: true,
        trim: true,
        maxlength: 50
    },

    area: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 200
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    // Google Maps location
    location: {
        type: {
            type: String,
            enum: ["Point"],
            default: "Point"
        },

        coordinates: {
            type: [Number],
            default: undefined,
            validate: {
                validator: function (coordinates) {
                    if (coordinates === undefined) return true

                    if (
                        !Array.isArray(coordinates) ||
                        coordinates.length !== 2
                    ) {
                        return false
                    }

                    const [longitude, latitude] = coordinates

                    return (
                        Number.isFinite(longitude) &&
                        Number.isFinite(latitude) &&
                        longitude >= -180 &&
                        longitude <= 180 &&
                        latitude >= -90 &&
                        latitude <= 90
                    )
                },
                message: "Invalid GeoJSON coordinates"
            }
        }
    },

    // Maximum service distance in kilometers
    serviceRadiusKm: {
        type: Number,
        default: 10,
        enum: [5, 10, 15, 20, 25]
    },

    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },

    totalRatings: {
        type: Number,
        default: 0,
        min: 0,
        validate: {
            validator: Number.isInteger,
            message: "Total ratings must be a whole number"
        }
    },

    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    },

    available: {
        type: Boolean,
        default: true
    }

}, { timestamps: true })

// Geospatial index for location-based provider searches
servicemanSchema.index({ location: "2dsphere" })

module.exports = mongoose.model("Serviceman", servicemanSchema)
