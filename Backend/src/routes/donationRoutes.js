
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
    collectDonation,
    getAvailableVolunteerTasks,
    acceptVolunteerTask,
    getMyVolunteerTasks,
    pickupDonation,
    deliverDonation
} = require("../controllers/donationController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// ==========================================
// RESTAURANT ROUTES
// ==========================================

router.post(
    "/",
    protect,
    authorizeRoles("restaurant"),
    createDonation
);

router.get(
    "/my-donations",
    protect,
    authorizeRoles("restaurant"),
    getMyDonations
);

router.patch(
    "/:id",
    protect,
    authorizeRoles("restaurant"),
    updateDonation
);

router.patch(
    "/:id/cancel",
    protect,
    authorizeRoles("restaurant"),
    cancelDonation
);

// ==========================================
// NGO ROUTES
// ==========================================

router.get(
    "/available",
    protect,
    authorizeRoles("ngo"),
    getAvailableDonations
);

router.get(
    "/accepted",
    protect,
    authorizeRoles("ngo"),
    getAcceptedDonations
);

router.patch(
    "/:id/accept",
    protect,
    authorizeRoles("ngo"),
    acceptDonation
);

router.patch(
    "/:id/collect",
    protect,
    authorizeRoles("ngo"),
    collectDonation
);

// ==========================================
// VOLUNTEER ROUTES
// ==========================================

router.get(
    "/volunteer/available",
    protect,
    authorizeRoles("volunteer"),
    getAvailableVolunteerTasks
);

router.get(
    "/volunteer/my-tasks",
    protect,
    authorizeRoles("volunteer"),
    getMyVolunteerTasks
);

router.patch(
    "/:id/assign",
    protect,
    authorizeRoles("volunteer"),
    acceptVolunteerTask
);

router.patch(
    "/:id/pickup",
    protect,
    authorizeRoles("volunteer"),
    pickupDonation
);

router.patch(
    "/:id/deliver",
    protect,
    authorizeRoles("volunteer"),
    deliverDonation
);

// ==========================================
// SINGLE DONATION DETAILS
// ==========================================

router.get(
    "/:id",
    protect,
    authorizeRoles("restaurant", "ngo", "volunteer"),
    getDonationById
);

module.exports = router;
