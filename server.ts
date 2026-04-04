import express from "express";
import cors from "cors";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

import fs from "fs";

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
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Mock Database Store
let users: any[] = [];
let items: any[] = [];
let claims: any[] = [];
let notifications: any[] = [];
let returnedCount = 0;

// Load data from file if exists
if (fs.existsSync(DB_FILE)) {
  try {
    const data = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
    users = data.users || [];
    items = data.items || [];
    claims = data.claims || [];
    notifications = data.notifications || [];
    returnedCount = data.returnedCount || 0;
    console.log("Data loaded from db.json");
  } catch (err) {
    console.error("Failed to load db.json", err);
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

const saveToDb = () => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users, items, claims, notifications, returnedCount }, null, 2));
  } catch (err) {
    console.error("Failed to save to db.json", err);
  }
};

app.get("/api/stats", (req, res) => {
  res.json({
    itemsReported: items.length,
    successfullyReturned: returnedCount,
    activeUsers: users.length,
    pendingClaims: claims.filter(c => c.status === "pending").length
  });
});

// API Routes
app.get("/api/items", async (req, res) => {
  console.log("GET /api/items");
  try {
    // Simulate population
    const populatedItems = items.map(item => ({
      ...item,
      reportedBy: users.find(u => u._id === item.reportedBy) || { name: "Unknown User", role: "student" }
    }));
    res.json(populatedItems.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch items" });
  }
});

app.post("/api/items", async (req, res) => {
  try {
    console.log("Reporting item:", req.body);
    const { name, category, location, description, type } = req.body;

    // Check for duplicates: Same type, name, category, location, and description
    const isDuplicate = items.some(item => 
      item.type === type &&
      item.name.toLowerCase().trim() === name.toLowerCase().trim() &&
      item.category === category &&
      item.location.toLowerCase().trim() === location.toLowerCase().trim() &&
      item.description.toLowerCase().trim() === description.toLowerCase().trim()
    );

    if (isDuplicate) {
      return res.status(400).json({ 
        error: "Duplicate Item", 
        message: `This ${type} item has already been reported at this location with the same details. Redundant entries are not allowed.` 
      });
    }

    const newItem = {
      ...req.body,
      _id: [...Array(24)].map(() => Math.floor(Math.random() * 16).toString(16)).join(''),
      createdAt: new Date().toISOString(),
      status: req.body.status || "reported"
    };
    items.push(newItem);
    saveToDb();
    res.status(201).json(newItem);
  } catch (err) {
    console.error("Failed to report item:", err);
    res.status(400).json({ error: "Failed to report item", details: err });
  }
});

app.get("/api/items/:id", async (req, res) => {
  try {
    const item = items.find(i => i._id === req.params.id);
    if (!item) return res.status(404).json({ error: "Item not found" });
    
    const populatedItem = {
      ...item,
      reportedBy: users.find(u => u._id === item.reportedBy) || { name: "Unknown User", role: "student" }
    };
    res.json(populatedItem);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch item" });
  }
});

app.get("/api/claims", async (req, res) => {
  console.log("GET /api/claims");
  try {
    // In a real app, check for admin role here
    const populatedClaims = claims.map(claim => ({
      ...claim,
      item: items.find(i => i._id === claim.itemId),
      user: users.find(u => u._id === claim.userId)
    }));
    res.json(populatedClaims.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch claims" });
  }
});

app.post("/api/claims", async (req, res) => {
  try {
    const { userPhone } = req.body;
    const phoneRegex = /^\d{10}$/;
    if (!userPhone || !phoneRegex.test(userPhone)) {
      return res.status(400).json({ error: "Phone number must be exactly 10 digits" });
    }

    const newClaim = {
      ...req.body,
      _id: [...Array(24)].map(() => Math.floor(Math.random() * 16).toString(16)).join(''),
      createdAt: new Date().toISOString(),
      status: "pending"
    };
    claims.push(newClaim);
    
    // Update item status to claimed if it was reported
    const item = items.find(i => i._id === newClaim.itemId);
    if (item && item.status === "reported") {
      item.status = "claimed";
    }
    
    saveToDb();
    res.status(201).json(newClaim);
  } catch (err) {
    res.status(400).json({ error: "Failed to submit claim" });
  }
});

app.patch("/api/claims/:id", async (req, res) => {
  try {
    const claimIndex = claims.findIndex(c => c._id === req.params.id);
    if (claimIndex === -1) return res.status(404).json({ error: "Claim not found" });
    
    claims[claimIndex] = { ...claims[claimIndex], ...req.body };
    
    // If claim is approved or scheduled, update item status
    const claim = claims[claimIndex];
    const itemIndex = items.findIndex(i => i._id === claim.itemId);
    const item = itemIndex !== -1 ? items[itemIndex] : null;
    
    if (itemIndex !== -1) {
      if (claim.status === "approved") {
        // Create a notification before deleting everything
        const notification = {
          _id: [...Array(24)].map(() => Math.floor(Math.random() * 16).toString(16)).join(''),
          userId: claim.userId,
          userEmail: claim.userEmail,
          title: "Claim Approved",
          message: `Your claim for the item "${item?.name}" has been approved and verified. You can now collect your item.`,
          type: "success",
          read: false,
          createdAt: new Date().toISOString()
        };
        notifications.push(notification);

        // Increment returned items count
        returnedCount++;
        
        // Delete the item from the database
        items.splice(itemIndex, 1);
        // Delete all other claims for this item
        for (let i = claims.length - 1; i >= 0; i--) {
          if (claims[i].itemId === claim.itemId) {
            claims.splice(i, 1);
          }
        }
        
        saveToDb();
        
        // Send Email Notification
        await sendEmail(
          claim.userEmail, 
          "Claim Approved - FoundIT", 
          notification.message
        );

        return res.json({ message: "Claim approved and item removed from database" });
      }
      
      if (claim.status === "scheduled") {
        items[itemIndex].status = "claimed";
      }
    }

    saveToDb();
    res.json(claims[claimIndex]);
    
    // If claim is scheduled, create a notification
    if (req.body.status === "scheduled" && item) {
      const notification = {
        _id: [...Array(24)].map(() => Math.floor(Math.random() * 16).toString(16)).join(''),
        userId: claim.userId,
        userEmail: claim.userEmail,
        title: "Meeting Scheduled",
        message: `A verification meeting for your item "${item.name}" has been scheduled for ${claim.meetingDate} at ${claim.meetingTime}. Location: ${claim.meetingLocation}.`,
        type: "meeting",
        read: false,
        createdAt: new Date().toISOString()
      };
      notifications.push(notification);
      saveToDb();
      
      // Send Email Notification
      await sendEmail(
        claim.userEmail, 
        "Meeting Scheduled - FoundIT", 
        notification.message
      );
    }
  } catch (err) {
    res.status(400).json({ error: "Failed to update claim" });
  }
});

app.delete("/api/claims/:id", async (req, res) => {
  try {
    const claimIndex = claims.findIndex(c => c._id === req.params.id);
    if (claimIndex === -1) return res.status(404).json({ error: "Claim not found" });
    
    const claim = claims[claimIndex];
    claims.splice(claimIndex, 1);
    
    // Reset item status if no other claims exist
    const remainingClaimsForItem = claims.filter(c => c.itemId === claim.itemId);
    if (remainingClaimsForItem.length === 0) {
      const item = items.find(i => i._id === claim.itemId);
      if (item && item.status === "claimed") {
        item.status = "reported";
      }
    }

    saveToDb();
    res.json({ message: "Claim deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete claim" });
  }
});

// Mock User Registration & Login
app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const existing = users.find(u => u.email === email);
  if (existing) {
    return res.status(400).json({ error: "Email already registered" });
  }

  const newUser = {
    _id: [...Array(24)].map(() => Math.floor(Math.random() * 16).toString(16)).join(''),
    name,
    email,
    password, // In a real app, hash this!
    role: email.includes("admin") ? "admin" : email.includes("security") ? "security" : "student",
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  saveToDb();
  
  // Don't send password back
  const { password: _, ...userWithoutPassword } = newUser;
  res.status(201).json(userWithoutPassword);
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = users.find(u => u.email === email);
  if (!user || user.password !== password) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  // Don't send password back
  const { password: _, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
});

app.get("/api/notifications/:email", (req, res) => {
  console.log("GET /api/notifications", req.params.email);
  const userNotifications = notifications.filter(n => n.userEmail === req.params.email);
  res.json(userNotifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
});

app.patch("/api/notifications/read-all/:email", (req, res) => {
  notifications.forEach(n => {
    if (n.userEmail === req.params.email) {
      n.read = true;
    }
  });
  saveToDb();
  res.json({ success: true });
});

app.patch("/api/notifications/:id/read", (req, res) => {
  const notification = notifications.find(n => n._id === req.params.id);
  if (notification) {
    notification.read = true;
    saveToDb();
  }
  res.json({ success: true });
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
