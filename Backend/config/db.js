import mongoose from "mongoose";

const connectDB = async () => {
    try {
        mongoose.connection.on('connected', () => {
            console.log("Database connected...")
        })
        await mongoose.connect(process.env.MONGO_URI) 
    } catch (err) {
        console.log("Database connection failed:", err.message)
    }
}

export default connectDB;