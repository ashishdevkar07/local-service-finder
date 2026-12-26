
const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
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
        match: /^\d{10}$/
    },

    role: {
        type: String,
        enum: ["user", "admin", "serviceman"],
        default: "user"
    }

}, { timestamps: true })

module.exports = mongoose.model("User", userSchema)
