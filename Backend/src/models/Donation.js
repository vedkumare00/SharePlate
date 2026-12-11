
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

const DONATION_STATUSES = [
    "Available",
    "Accepted",
    "Assigned",
    "Collected",
    "Delivered",
    "Cancelled"
];

const donationSchema = new mongoose.Schema(
    {
        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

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

        // Food safety information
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

        // Donation and delivery status
        status: {
            type: String,
            enum: DONATION_STATUSES,
            default: "Available",
            index: true
        },

        // NGO acceptance details
        acceptedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        acceptedAt: {
            type: Date,
            default: null
        },

        // Volunteer assignment
        assignedVolunteer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        assignedAt: {
            type: Date,
            default: null
        },

        // Collection and delivery timestamps
        collectedAt: {
            type: Date,
            default: null
        },

        pickedUpAt: {
            type: Date,
            default: null
        },

        deliveredAt: {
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
