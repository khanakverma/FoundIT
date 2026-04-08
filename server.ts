import express from "express";
import cors from "cors";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

import fs from "fs";

import mongoose from "mongoose";
import { User, Item, Claim, Notification, Stats } from "./src/lib/models.js";

dotenv.config();

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "db.json");

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "ok", 
    timestamp: new Date().toISOString(), 
    mongodb: mongoose.connection.readyState === 1 ? "connected" : "disconnected" 
  });
});

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/foundit";

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log("Connected to MongoDB");
    await migrateData();
  })
  .catch(err => console.error("MongoDB connection error:", err));

async function migrateData() {
  if (!fs.existsSync(DB_FILE)) return;
  
  try {
    const data = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
    const userCount = await User.countDocuments();
    
    if (userCount === 0 && data.users && data.users.length > 0) {
      console.log("Migrating data from db.json to MongoDB...");
      
      // Migrate Users
      if (data.users?.length) await User.insertMany(data.users);
      // Migrate Items
      if (data.items?.length) await Item.insertMany(data.items);
      // Migrate Claims
      if (data.claims?.length) await Claim.insertMany(data.claims);
      // Migrate Notifications
      if (data.notifications?.length) await Notification.insertMany(data.notifications);
      // Migrate Stats
      if (data.returnedCount !== undefined) {
        await Stats.findOneAndUpdate({}, { returnedCount: data.returnedCount }, { upsert: true });
      }
      
      console.log("Migration complete!");
    }
  } catch (err) {
    console.error("Migration failed:", err);
  }
}

// Email Service Simulation
const sendEmail = async (to: string, subject: string, message: string) => {
  // In a real app, you would use nodemailer or a service like SendGrid
  // For this prototype, we log prominently to the console
  console.log("\n" + "=".repeat(50));
  console.log(`📧 EMAIL SENT TO: ${to}`);
  console.log(`SUBJECT: ${subject}`);
  console.log(`MESSAGE: ${message}`);
  console.log("=".repeat(50) + "\n");

  // If process.env.SMTP_HOST is set, you could implement real sending here
  if (process.env.SMTP_HOST) {
    console.log("Real email sending would happen here using SMTP_HOST...");
  }
};

app.get("/api/stats", async (req, res) => {
  try {
    const [itemsCount, usersCount, pendingClaimsCount, stats] = await Promise.all([
      Item.countDocuments(),
      User.countDocuments(),
      Claim.countDocuments({ status: "pending" }),
      Stats.findOne()
    ]);

    res.json({
      itemsReported: itemsCount,
      successfullyReturned: stats?.returnedCount || 0,
      activeUsers: usersCount,
      pendingClaims: pendingClaimsCount
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// API Routes
app.get("/api/items", async (req, res) => {
  console.log("GET /api/items");
  try {
    const allItems = await Item.find().populate("reportedBy", "name role").sort({ createdAt: -1 });
    res.json(allItems);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch items" });
  }
});

app.post("/api/items", async (req, res) => {
  try {
    console.log("Reporting item:", req.body);
    const { name, category, location, description, type } = req.body;

    // Check for duplicates
    const isDuplicate = await Item.findOne({
      type,
      name: { $regex: new RegExp(`^${name.trim()}$`, "i") },
      category,
      location: { $regex: new RegExp(`^${location.trim()}$`, "i") },
      description: { $regex: new RegExp(`^${description.trim()}$`, "i") }
    });

    if (isDuplicate) {
      return res.status(400).json({ 
        error: "Duplicate Item", 
        message: `This ${type} item has already been reported at this location with the same details. Redundant entries are not allowed.` 
      });
    }

    const newItem = new Item({
      ...req.body,
      status: req.body.status || "reported"
    });
    await newItem.save();
    res.status(201).json(newItem);
  } catch (err) {
    console.error("Failed to report item:", err);
    res.status(400).json({ error: "Failed to report item", details: err });
  }
});

app.get("/api/items/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate("reportedBy", "name role");
    if (!item) return res.status(404).json({ error: "Item not found" });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch item" });
  }
});

app.get("/api/claims", async (req, res) => {
  console.log("GET /api/claims");
  try {
    const allClaims = await Claim.find()
      .populate("itemId")
      .populate("userId", "name email role")
      .sort({ createdAt: -1 });
    
    // Map to match the expected structure if needed, but populate usually handles it
    const populatedClaims = allClaims.map(claim => ({
      ...claim.toObject(),
      item: claim.itemId,
      user: claim.userId
    }));
    
    res.json(populatedClaims);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch claims" });
  }
});

app.post("/api/claims", async (req, res) => {
  try {
    const { itemId, userId, userPhone } = req.body;
    
    // Check if user already has a claim for this item
    const existingClaim = await Claim.findOne({ itemId, userId });
    if (existingClaim) {
      return res.status(400).json({ 
        error: "Duplicate Claim", 
        message: "You have already submitted a claim for this item. Please check your dashboard for updates." 
      });
    }

    const phoneRegex = /^[1-9]\d{9}$/;
    if (!userPhone || !phoneRegex.test(userPhone)) {
      return res.status(400).json({ error: "Phone number must be exactly 10 digits and cannot start with 0" });
    }

    const newClaim = new Claim({
      ...req.body,
      status: "pending"
    });
    await newClaim.save();
    
    // Update item status to claimed if it was reported
    await Item.findOneAndUpdate(
      { _id: itemId, status: "reported" },
      { status: "claimed" }
    );
    
    res.status(201).json(newClaim);
  } catch (err) {
    res.status(400).json({ error: "Failed to submit claim" });
  }
});

app.patch("/api/claims/:id", async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.id);
    if (!claim) return res.status(404).json({ error: "Claim not found" });
    
    Object.assign(claim, req.body);
    await claim.save();
    
    const item = await Item.findById(claim.itemId);
    
    if (item) {
      if (claim.status === "approved") {
        // Create a notification
        const notification = new Notification({
          userId: claim.userId,
          userEmail: claim.userEmail,
          title: "Claim Approved",
          message: `Your claim for the item "${item.name}" has been approved and verified. You can now collect your item.`,
          type: "success",
          read: false
        });
        await notification.save();

        // Increment returned items count
        await Stats.findOneAndUpdate({}, { $inc: { returnedCount: 1 } }, { upsert: true });
        
        // Delete the item and other claims
        await Item.findByIdAndDelete(claim.itemId);
        await Claim.deleteMany({ itemId: claim.itemId });
        
        // Send Email Notification
        await sendEmail(
          claim.userEmail, 
          "Claim Approved - FoundIT", 
          notification.message
        );

        return res.json({ message: "Claim approved and item removed from database" });
      }
      
      if (claim.status === "scheduled") {
        item.status = "claimed";
        await item.save();
        
        const notification = new Notification({
          userId: claim.userId,
          userEmail: claim.userEmail,
          title: "Meeting Scheduled",
          message: `A verification meeting for your item "${item.name}" has been scheduled for ${claim.meetingDate} at ${claim.meetingTime}. Location: ${claim.meetingLocation}.`,
          type: "meeting",
          read: false
        });
        await notification.save();
        
        // Send Email Notification
        await sendEmail(
          claim.userEmail, 
          "Meeting Scheduled - FoundIT", 
          notification.message
        );
      }
    }

    res.json(claim);
  } catch (err) {
    res.status(400).json({ error: "Failed to update claim" });
  }
});

app.delete("/api/claims/:id", async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.id);
    if (!claim) return res.status(404).json({ error: "Claim not found" });
    
    const itemId = claim.itemId;
    await Claim.findByIdAndDelete(req.params.id);
    
    // Reset item status if no other claims exist
    const remainingClaimsCount = await Claim.countDocuments({ itemId });
    if (remainingClaimsCount === 0) {
      await Item.findOneAndUpdate(
        { _id: itemId, status: "claimed" },
        { status: "reported" }
      );
    }

    res.json({ message: "Claim deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete claim" });
  }
});

// User Registration & Login
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const newUser = new User({
      name,
      email,
      password, // In a real app, hash this!
      role: email.includes("admin") ? "admin" : email.includes("security") ? "security" : "student"
    });

    await newUser.save();
    
    const userWithoutPassword = newUser.toObject();
    delete userWithoutPassword.password;
    res.status(201).json(userWithoutPassword);
  } catch (err) {
    res.status(400).json({ error: "Registration failed" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user || user.password !== password) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const userWithoutPassword = user.toObject();
    delete userWithoutPassword.password;
    res.json(userWithoutPassword);
  } catch (err) {
    res.status(500).json({ error: "Login failed" });
  }
});

app.get("/api/notifications/:email", async (req, res) => {
  try {
    const userNotifications = await Notification.find({ userEmail: req.params.email }).sort({ createdAt: -1 });
    res.json(userNotifications);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

app.patch("/api/notifications/read-all/:email", async (req, res) => {
  try {
    await Notification.updateMany({ userEmail: req.params.email }, { read: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to update notifications" });
  }
});

app.patch("/api/notifications/:id/read", async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { read: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to update notification" });
  }
});

// Vite middleware for development
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    console.log("📦 Initializing Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("✅ Vite middleware initialized");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
}

// Start server immediately
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server listening on http://0.0.0.0:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  
  // Initialize Vite in the background
  setupVite().catch(err => {
    console.error("❌ Failed to setup Vite:", err);
  });
});
