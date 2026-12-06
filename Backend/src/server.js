
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to SharePlate API!",
        status: "Server is running"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    const authRoutes = require("./routes/authRoutes");

    app.use("/api/auth", authRoutes);

    app.use((err, req, res, next) => {
        if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
            return res.status(400).json({
                success: false,
                message: "Invalid JSON payload"
            });
        }
        console.error("Unhandled server error:", err);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    });

    app.listen(PORT, () => {
        console.log(`SharePlate server running on port ${PORT}`);
    });
};

startServer();
