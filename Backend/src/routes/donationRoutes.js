const express = require("express");
const router = express.Router();

const {
    createDonation,
    getAvailableDonations,
    getMyDonations,
    acceptDonation
} = require("../controllers/donationController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Restaurant creates a donation
router.post(
    "/",
    protect,
    authorizeRoles("restaurant"),
    createDonation
);

// NGO views available donations
router.get(
    "/available",
    protect,
    authorizeRoles("ngo"),
    getAvailableDonations
);

// Restaurant views its own donations
router.get(
    "/my-donations",
    protect,
    authorizeRoles("restaurant"),
    getMyDonations
);

// NGO accepts a donation
router.patch(
    "/:id/accept",
    protect,
    authorizeRoles("ngo"),
    acceptDonation
);

module.exports = router;
