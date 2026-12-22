
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    serviceType: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },

    // Store the selected service provider
    providerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Serviceman",
        required: false
    },

    status: { type: String, default: "pending" },
    userEmail: { type: String, required: false },
    isRated: { type: Boolean, default: false },
    paymentStatus: { type: String, default: "unpaid" }

}, { timestamps: true });

module.exports = mongoose.model("Booking", bookingSchema);
