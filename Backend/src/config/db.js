const mongoose = require("mongoose");

const logMongoError = (error) => {
    console.error(`MongoDB connection failed [${error.name}]: ${error.message}`);

    if (error.code) {
        console.error(`Error code: ${error.code}`);
    }

    if (error.reason?.servers) {
        for (const [address, description] of error.reason.servers.entries()) {
            const srvErr = description?.error;
            if (srvErr) {
                const cause = srvErr.cause ? ` (cause: ${srvErr.cause.code || srvErr.cause.name}: ${srvErr.cause.message})` : "";
                console.error(`  Server ${address}: ${srvErr.name}${srvErr.code ? ` [${srvErr.code}]` : ""} - ${srvErr.message}${cause}`);
            }
        }
    }
};

const connectDB = async () => {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
        console.error("MongoDB connection failed: MONGO_URI is not set in environment.");
        process.exit(1);
    }

    try {
        const conn = await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 8000
        });

        console.log(`MongoDB connected successfully! (${conn.connection.host})`);
        return conn;
    } catch (primaryError) {
        // Fallback to IPv4 when default IPv6/NAT64 path is rejected by Atlas whitelist or ISP routing.
        await mongoose.disconnect().catch(() => {});

        try {
            const conn = await mongoose.connect(mongoUri, {
                family: 4,
                serverSelectionTimeoutMS: 8000
            });

            console.log(`MongoDB connected successfully via IPv4! (${conn.connection.host})`);
            return conn;
        } catch (fallbackError) {
            logMongoError(primaryError);
            if (fallbackError.message !== primaryError.message) {
                console.error("IPv4 fallback also failed:");
                logMongoError(fallbackError);
            }
            process.exit(1);
        }
    }
};

module.exports = connectDB;
