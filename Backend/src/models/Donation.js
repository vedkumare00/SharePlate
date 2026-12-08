
const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
    {
        // Restaurant that creates the donation
        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Food information
        foodName: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            enum: [
                "Cooked Food",
                "Bakery",
                "Fruits",
                "Vegetables",
                "Packaged Food",
                "Other"
            ],
            required: true
        },

        description: {
            type: String,
            trim: true
        },

        quantity: {
            type: Number,
            required: true,
            min: 1
        },

        unit: {
            type: String,
            enum: ["kg", "grams", "litres", "packets", "plates"],
            required: true
        },

        // Food safety and pickup details
        preparedAt: {
            type: Date,
            required: true
        },

        expiresAt: {
            type: Date,
            required: true
        },

        pickupAddress: {
            type: String,
            required: true,
            trim: true
        },

        pickupTime: {
            type: String,
            required: true
        },

        imageUrl: {
            type: String,
            default: ""
        },

        // NGO acceptance details
        status: {
            type: String,
            enum: ["Available", "Accepted", "Collected", "Cancelled"],
            default: "Available"
        },

        acceptedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Donation", donationSchema);
