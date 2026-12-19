
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");

const app = express();

// ===============================
// SECURITY MIDDLEWARE
// ===============================

app.use(helmet());

const allowedOrigins = (
    process.env.FRONTEND_URL || "http://localhost:3000"
)
    .split(",")
    .map(origin => origin.trim());

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// ===============================
// BODY PARSING
// ===============================

app.use(express.json({ limit: "10mb" }));

app.use(express.urlencoded({
    extended: true,
    limit: "10mb"
}));

// ===============================
// REQUEST LOGGER
// ===============================

app.use((req, res, next) => {
    console.log(`${req.method} ${req.originalUrl}`);
    next();
});

// ===============================
// HOME ROUTE
// ===============================

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to SharePlate API!",
        status: "Server is running"
    });
});

// ===============================
// SERVER CONFIGURATION
// ===============================

const PORT = process.env.PORT || 5000;

let server;
let isShuttingDown = false;

// ===============================
// START SERVER
// ===============================

const startServer = async () => {
    try {
        await connectDB();

        const authRoutes = require("./routes/authRoutes");
        const donationRoutes = require("./routes/donationRoutes");

        app.use("/api/auth", authRoutes);
        app.use("/api/donations", donationRoutes);

        // ===============================
        // 404 HANDLER
        // ===============================

        app.use((req, res) => {
            return res.status(404).json({
                success: false,
                message: "Requested API endpoint not found"
            });
        });

        // ===============================
        // CENTRAL ERROR HANDLER
        // ===============================

        app.use((err, req, res, next) => {
            console.error("Server error:", {
                name: err.name,
                message: err.message,
                path: req.originalUrl
            });

            if (
                err instanceof SyntaxError &&
                err.status === 400 &&
                "body" in err
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid JSON payload"
                });
            }

            if (
                err.status === 413 ||
                err.type === "entity.too.large"
            ) {
                return res.status(413).json({
                    success: false,
                    message: "Uploaded data is too large. Please use a smaller image."
                });
            }

            if (err.message === "Origin not allowed by CORS") {
                return res.status(403).json({
                    success: false,
                    message: "Origin not allowed"
                });
            }

            if (err.code === 11000) {
                return res.status(409).json({
                    success: false,
                    message: "A record with this information already exists"
                });
            }

            if (err.name === "ValidationError") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid data provided"
                });
            }

            if (err.name === "CastError") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid resource ID"
                });
            }

            if (
                err.name === "JsonWebTokenError" ||
                err.name === "TokenExpiredError"
            ) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid or expired authentication token"
                });
            }

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        });

        // ===============================
        // START LISTENING
        // ===============================

        server = app.listen(PORT, () => {
            console.log("-----------------------------------");
            console.log(`SharePlate server running on port ${PORT}`);
            console.log("-----------------------------------");
        });

    } catch (error) {
        console.error("Server startup failed:", error.name);

        await mongoose.disconnect().catch(() => {});

        process.exit(1);
    }
};

// ===============================
// GRACEFUL SHUTDOWN
// ===============================

const gracefulShutdown = async (signal) => {
    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;

    console.log(`\n${signal} received. Shutting down SharePlate...`);

    try {
        if (server) {
            await new Promise((resolve, reject) => {
                server.close((error) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }
                });
            });
        }

        console.log("HTTP server closed.");

        await mongoose.disconnect();

        console.log("MongoDB connection closed.");
        console.log("SharePlate shut down successfully.");

        process.exit(0);

    } catch (error) {
        console.error("Error during shutdown:", error.message);
        process.exit(1);
    }
};

// Handle shutdown signals
process.on("SIGINT", () => {
    gracefulShutdown("SIGINT");
});

process.on("SIGTERM", () => {
    gracefulShutdown("SIGTERM");
});

startServer();
