import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["user", "advisor"], default: "user" },
  expertise: { type: String },      // advisor only
  ratePerHour: { type: Number },    // advisor only (INR)
  bio: { type: String },
  availability: [
    {
      day: String, // e.g. "2025-09-21T10:00:00Z" or simple structures depending on frontend
      from: String,
      to: String,
    },
  ],
}, { timestamps: true });

export default mongoose.model("User", userSchema);
