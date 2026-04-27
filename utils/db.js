//import mongoose
import mongoose from "mongoose";

//function to connect to DB
export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "SmartMeetDB", 
    });
    console.log(" Connected to MongoDB");
  } catch (err) {
    console.error(" MongoDB connection error:", err);
    process.exit(1); // stop if DB fails
  }
};
