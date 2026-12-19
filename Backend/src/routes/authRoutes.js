
const express = require("express");
const router = express.Router();

const { rateLimit } = require("express-rate-limit");

const {
    registerUser,
    loginUser,
    getCurrentUser
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// =====================================
// LOGIN RATE LIMITER
// Maximum 5 attempts per 15 minutes
// =====================================

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    }
});

// =====================================
// REGISTRATION RATE LIMITER
// Maximum 5 attempts per 15 minutes
// =====================================

const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many registration attempts. Please try again after 15 minutes."
    }
});

// =====================================
// AUTHENTICATION ROUTES
// =====================================

router.post("/register", registerLimiter, registerUser);

router.post("/login", loginLimiter, loginUser);

router.get("/me", protect, getCurrentUser);

module.exports = router;
