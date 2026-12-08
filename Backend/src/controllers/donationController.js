
const Donation = require("../models/Donation");
const User = require("../models/User");

// 1. CREATE DONATION (Restaurant only)
const createDonation = async (req, res) => {
    try {
        console.log("========== CREATE DONATION API CALLED ==========");
        console.log("Received donation data:", req.body);
        console.log("Logged-in user:", req.user);

        const {
            foodName,
            category,
            description,
            quantity,
            unit,
            preparedAt,
            expiresAt,
            pickupAddress,
            pickupTime,
            imageUrl
        } = req.body;

        // Check authentication
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                success: false,
                message: "User authentication required"
            });
        }

        // Validate required fields
        if (
            !foodName ||
            !category ||
            quantity === undefined ||
            quantity === null ||
            !unit ||
            !preparedAt ||
            !expiresAt ||
            !pickupAddress ||
            !pickupTime
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required donation details"
            });
        }

        // Validate quantity
        const numericQuantity = Number(quantity);

        if (!Number.isFinite(numericQuantity) || numericQuantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be at least 1"
            });
        }

        // Validate preparation date
        const preparationDate = new Date(preparedAt);

        if (Number.isNaN(preparationDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid preparation date"
            });
        }

        // Validate expiry date
        const expiryDate = new Date(expiresAt);

        if (Number.isNaN(expiryDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid expiry date"
            });
        }

        // Expiry must be in the future
        if (expiryDate <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Expiry date must be in the future"
            });
        }

        // Expiry must be after preparation
        if (expiryDate <= preparationDate) {
            return res.status(400).json({
                success: false,
                message: "Expiry date must be after preparation date"
            });
        }

        if (preparationDate > new Date()) {
            return res.status(400).json({
                success: false,
                message: "Preparation date cannot be in the future"
            });
        }

        // Create donation
        const donation = await Donation.create({
            restaurant: req.user.id,
            foodName: foodName.trim(),
            category,
            description: description || "",
            quantity: numericQuantity,
            unit,
            preparedAt: preparationDate,
            expiresAt: expiryDate,
            pickupAddress: pickupAddress.trim(),
            pickupTime,
            imageUrl: imageUrl || ""
        });

        console.log("Donation created successfully:", donation._id);

        return res.status(201).json({
            success: true,
            message: "Food donation created successfully",
            donation
        });

    } catch (error) {
        console.error("========== DONATION ERROR ==========");
        console.error("Error name:", error.name);
        console.error("Error message:", error.message);
        console.error("Full error:", error.stack);

        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};


// 2. GET AVAILABLE DONATIONS (NGO)
const getAvailableDonations = async (req, res) => {
    try {
        const donations = await Donation.find({
            status: "Available",
            expiresAt: { $gt: new Date() }
        })
        .populate("restaurant", "name address phone")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: donations.length,
            donations
        });

    } catch (error) {
        console.error("Get donations error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch donations"
        });
    }
};


// 3. GET RESTAURANT'S OWN DONATIONS
const getMyDonations = async (req, res) => {
    try {
        const donations = await Donation.find({
            restaurant: req.user.id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: donations.length,
            donations
        });

    } catch (error) {
        console.error("Get my donations error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to fetch your donations"
        });
    }
};


// 4. ACCEPT DONATION (NGO)
const acceptDonation = async (req, res) => {
    try {
        const donation = await Donation.findOneAndUpdate(
            {
                _id: req.params.id,
                status: "Available",
                expiresAt: { $gt: new Date() }
            },
            {
                $set: {
                    status: "Accepted",
                    acceptedBy: req.user.id
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: "Donation is unavailable or already accepted"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Donation accepted successfully",
            donation
        });

    } catch (error) {
        console.error("Accept donation error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to accept donation"
        });
    }
};


// EXPORT FUNCTIONS
module.exports = {
    createDonation,
    getAvailableDonations,
    getMyDonations,
    acceptDonation
};
