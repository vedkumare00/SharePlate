const mongoose = require("mongoose");

const DONATION_CATEGORIES = [
    "Cooked Food",
    "Bakery",
    "Fruits",
    "Vegetables",
    "Packaged Food",
    "Other"
];

const DONATION_UNITS = ["kg", "grams", "litres", "packets", "plates"];

const DONATION_STATUSES = ["Available", "Accepted", "Collected", "Cancelled"];

const donationSchema = new mongoose.Schema(
    {
        // Restaurant that creates the donation
        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        // Food information
        foodName: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            enum: DONATION_CATEGORIES,
            required: true
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        quantity: {
            type: Number,
            required: true,
            min: 1
        },

        unit: {
            type: String,
            enum: DONATION_UNITS,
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
            required: true,
            trim: true
        },

        imageUrl: {
            type: String,
            default: ""
        },

        allergens: {
            type: [String],
            default: []
        },

        storageInstructions: {
            type: String,
            trim: true,
            default: ""
        },

        specialInstructions: {
            type: String,
            trim: true,
            default: ""
        },

        // NGO acceptance details
        status: {
            type: String,
            enum: DONATION_STATUSES,
            default: "Available",
            index: true
        },

        acceptedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        acceptedAt: {
            type: Date,
            default: null
        },

        collectedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

const Donation = mongoose.model("Donation", donationSchema);
Donation.CATEGORIES = DONATION_CATEGORIES;
Donation.UNITS = DONATION_UNITS;
Donation.STATUSES = DONATION_STATUSES;

module.exports = Donation;
