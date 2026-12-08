
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

// ===============================
// MIDDLEWARE
// ===============================

app.use(cors());

// Increase request size limit to 10 MB
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({
    extended: true,
    limit: "10mb"
}));

// Request logger
app.use((req, res, next) => {
    console.log("\n========== NEW REQUEST ==========");
    console.log("Method:", req.method);
    console.log("URL:", req.originalUrl);
    console.log("Body received successfully");
    console.log("================================");

    next();
});

// ===============================
// HOME ROUTE
// ===============================

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to SharePlate API!",
        status: "Server is running"
    });
});

// ===============================
// SERVER CONFIGURATION
// ===============================

const PORT = process.env.PORT || 5000;

// ===============================
// START SERVER
// ===============================

const startServer = async () => {
    try {
        // Connect MongoDB
        await connectDB();

        // Import routes
        const authRoutes = require("./routes/authRoutes");
        const donationRoutes = require("./routes/donationRoutes");

        // Mount API routes
        app.use("/api/auth", authRoutes);
        app.use("/api/donations", donationRoutes);

        // ===============================
        // ERROR HANDLER
        // ===============================

        app.use((err, req, res, next) => {
            console.error("\n========== SERVER ERROR ==========");
            console.error("Error name:", err.name);
            console.error("Error message:", err.message);
            console.error("Error stack:", err.stack);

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

            if (err.status === 413) {
                return res.status(413).json({
                    success: false,
                    message: "Uploaded data is too large. Please use a smaller image."
                });
            }

            return res.status(err.status || 500).json({
                success: false,
                message: err.message || "Internal server error"
            });
        });

        // Start listening
        app.listen(PORT, () => {
            console.log("-----------------------------------");
            console.log(`SharePlate server running on port ${PORT}`);
            console.log("-----------------------------------");
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();
