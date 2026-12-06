
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        // Common fields
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            minlength: 8
        },

        role: {
            type: String,
            enum: ["restaurant", "ngo", "volunteer"],
            required: true
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        // Restaurant-specific
        businessType: {
            type: String,
            required: function () {
                return this.role === "restaurant";
            }
        },

        contactPerson: {
            type: String,
            required: function () {
                return ["restaurant", "ngo"].includes(this.role);
            }
        },

        // NGO-specific
        registrationNumber: {
            type: String,
            required: function () {
                return this.role === "ngo";
            }
        },

        whoYouServe: {
            type: String,
            required: function () {
                return this.role === "ngo";
            }
        },

        // Location fields
        address: {
            type: String,
            required: function () {
                return ["restaurant", "ngo"].includes(this.role);
            }
        },

        neighborhood: {
            type: String,
            required: function () {
                return this.role === "volunteer";
            }
        },

        // Volunteer-specific
        travelMode: {
            type: String,
            required: function () {
                return this.role === "volunteer";
            }
        },

        isVerified: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
