const mongoose = require("mongoose");

const connectDB = async () => {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
        console.error("MongoDB connection failed: MONGO_URI is not set in environment.");
        process.exit(1);
    }

    try {
        // Force IPv4 so DNS64/NAT64 networks do not route TLS over un-whitelisted IPv6 paths.
        const conn = await mongoose.connect(mongoUri, {
            family: 4,
            serverSelectionTimeoutMS: 10000
        });

        console.log(`MongoDB connected successfully! (${conn.connection.host})`);
    } catch (error) {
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

        process.exit(1);
    }
};

module.exports = connectDB;
