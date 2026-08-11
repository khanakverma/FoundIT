import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["student", "admin", "security"], default: "student" },
  createdAt: { type: Date, default: Date.now }
});

const itemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  location: { type: String, required: true },
  description: { type: String, required: true },
  type: { type: String, enum: ["lost", "found"], required: true },
  status: { type: String, default: "reported" },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  roomFloor: String,
  latitude: Number,
  longitude: Number,
  color: String,
  imageUrl: String,
  createdAt: { type: Date, default: Date.now }
});

const claimSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: "Item", required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  userPhone: { type: String, required: true },
  verificationDetails: { type: String, required: true },
  status: { type: String, enum: ["pending", "scheduled", "approved", "rejected"], default: "pending" },
  meetingDate: String,
  meetingTime: String,
  meetingLocation: String,
  adminComments: String,
  createdAt: { type: Date, default: Date.now }
});

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  userEmail: { type: String, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, default: "info" },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const statsSchema = new mongoose.Schema({
  returnedCount: { type: Number, default: 0 }
});

export const User = mongoose.models.User || mongoose.model("User", userSchema);
export const Item = mongoose.models.Item || mongoose.model("Item", itemSchema);
export const Claim = mongoose.models.Claim || mongoose.model("Claim", claimSchema);
export const Notification = mongoose.models.Notification || mongoose.model("Notification", notificationSchema);
export const Stats = mongoose.models.Stats || mongoose.model("Stats", statsSchema);
