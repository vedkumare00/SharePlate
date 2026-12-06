const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const ALLOWED_ROLES = ["restaurant", "ngo", "volunteer"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;

const signToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    return jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "7d"
        }
    );
};

const buildSafeUser = (user) => {
    const safeUser = {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        isVerified: user.isVerified
    };

    if (user.role === "restaurant") {
        safeUser.businessType = user.businessType;
        safeUser.contactPerson = user.contactPerson;
        safeUser.address = user.address;
    } else if (user.role === "ngo") {
        safeUser.registrationNumber = user.registrationNumber;
        safeUser.contactPerson = user.contactPerson;
        safeUser.address = user.address;
        safeUser.whoYouServe = user.whoYouServe;
    } else if (user.role === "volunteer") {
        safeUser.neighborhood = user.neighborhood;
        safeUser.travelMode = user.travelMode;
    }

    return safeUser;
};

// REGISTER USER
const registerUser = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            role,
            phone,
            address,
            businessType,
            contactPerson,
            registrationNumber,
            whoYouServe,
            neighborhood,
            travelMode
        } = req.body || {};

        // 1. Validate common fields
        if (
            !isNonEmptyString(name) ||
            !isNonEmptyString(email) ||
            typeof password !== "string" ||
            !password ||
            !isNonEmptyString(role) ||
            !isNonEmptyString(phone)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        // 2. Validate role
        if (!ALLOWED_ROLES.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user role"
            });
        }

        // 3. Validate password
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        // 4. Validate email
        const normalizedEmail = email.trim().toLowerCase();

        if (!EMAIL_REGEX.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email"
            });
        }

        // 5. Role-specific validation
        if (role === "restaurant") {
            if (!isNonEmptyString(businessType) || !isNonEmptyString(contactPerson) || !isNonEmptyString(address)) {
                return res.status(400).json({
                    success: false,
                    message: "Restaurant details are incomplete"
                });
            }
        }

        if (role === "ngo") {
            if (
                !isNonEmptyString(registrationNumber) ||
                !isNonEmptyString(contactPerson) ||
                !isNonEmptyString(address) ||
                !isNonEmptyString(whoYouServe)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "NGO details are incomplete"
                });
            }
        }

        if (role === "volunteer") {
            if (!isNonEmptyString(neighborhood) || !isNonEmptyString(travelMode)) {
                return res.status(400).json({
                    success: false,
                    message: "Volunteer details are incomplete"
                });
            }
        }

        // 6. Check existing user
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // 7. Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // 8. Prepare user data
        const userData = {
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role,
            phone: phone.trim()
        };

        // Add restaurant details
        if (role === "restaurant") {
            Object.assign(userData, {
                businessType: businessType.trim(),
                contactPerson: contactPerson.trim(),
                address: address.trim()
            });
        }

        // Add NGO details
        if (role === "ngo") {
            Object.assign(userData, {
                registrationNumber: registrationNumber.trim(),
                contactPerson: contactPerson.trim(),
                address: address.trim(),
                whoYouServe: whoYouServe.trim()
            });
        }

        // Add volunteer details
        if (role === "volunteer") {
            Object.assign(userData, {
                neighborhood: neighborhood.trim(),
                travelMode: travelMode.trim()
            });
        }

        // 9. Save user in MongoDB
        const user = await User.create(userData);

        // 10. Generate JWT
        const token = signToken(user);

        // 11. Send response
        return res.status(201).json({
            success: true,
            message: "Registration successful",
            token,
            user: buildSafeUser(user)
        });
    } catch (error) {
        console.error("Registration error:", error);

        // Handle duplicate email
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error during registration"
        });
    }
};

// LOGIN USER
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!isNonEmptyString(email) || typeof password !== "string" || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!EMAIL_REGEX.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email"
            });
        }

        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = signToken(user);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: buildSafeUser(user)
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error during login"
        });
    }
};

// GET CURRENT AUTHENTICATED USER
const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user: buildSafeUser(user)
        });
    } catch (error) {
        console.error("Get current user error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error fetching user profile"
        });
    }
};

module.exports = { registerUser, loginUser, getCurrentUser };
