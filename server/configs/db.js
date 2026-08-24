import mongoose from "mongoose";

const connectDB = async () => {
    try {
        mongoose.connection.on("connected", () => {
            console.log("MongoDB connected successfully");
        });

        let mongodbURI = process.env.MONGODB_URI;

        if (!mongodbURI) {
            throw new Error(
                "MONGODB_URI is not defined in the environment variables"
            );
        }

        if (mongodbURI.endsWith("/")) {
            mongodbURI = mongodbURI.slice(0, -1);
        }

        const projectName = "resume-builder";

        await mongoose.connect(`${mongodbURI}/${projectName}`);
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
        process.exit(1);
    }
};

export default connectDB;