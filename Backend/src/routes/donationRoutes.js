const express = require("express");
const router = express.Router();

const {
    createDonation,
    getAvailableDonations,
    getMyDonations,
    getAcceptedDonations,
    getDonationById,
    updateDonation,
    acceptDonation,
    cancelDonation,
    collectDonation
} = require("../controllers/donationController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Static routes must precede /:id
router.post("/", protect, authorizeRoles("restaurant"), createDonation);
router.get("/my-donations", protect, authorizeRoles("restaurant"), getMyDonations);
router.get("/available", protect, authorizeRoles("ngo"), getAvailableDonations);
router.get("/accepted", protect, authorizeRoles("ngo"), getAcceptedDonations);

// Parameterized routes
router.get("/:id", protect, authorizeRoles("restaurant", "ngo"), getDonationById);
router.patch("/:id", protect, authorizeRoles("restaurant"), updateDonation);
router.patch("/:id/accept", protect, authorizeRoles("ngo"), acceptDonation);
router.patch("/:id/cancel", protect, authorizeRoles("restaurant"), cancelDonation);
router.patch("/:id/collect", protect, authorizeRoles("ngo"), collectDonation);

module.exports = router;
