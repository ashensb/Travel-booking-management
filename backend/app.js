// =======================================================
// 🌐 COMPLETE UNIFIED BACKEND SERVER
// =======================================================

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// =======================================================
// --- Route Imports ---
// =======================================================

// Service Group 1: Bookings, Payments, Auth, Cards
const bookingRouter = require("./Route/bookingRoute");
const paymentRouter = require("./Route/PaymentRoutes");
const authRouter = require("./Route/AuthRoutes");
const cardRouter = require("./Route/CardRoutes");

// Service Group 2: Feedback, Bugs, Complaints, Reviews
const feedbackRoutes = require("./Route/feedbackRoutes");
const bugRoutes = require("./Route/bugRoutes");
const allBugRoutes = require("./Route/allBugRoutes");
const allComplaintRoutes = require("./Route/allComplaintRoutes");
const allComplimentRoutes = require("./Route/allComplimentRoutes");
const allSuggestionRoutes = require("./Route/allSuggestionRoutes");
const allReviewRoutes = require("./Route/allReviewRoutes");

// Service Group 3: Packages & Custom Packages (commented out - routes don't exist yet)
const packageRouter = require("./Route/packageRoute");
const customPackageRouter = require("./Route/customPackageRoute");

// Service Group 4: Users, Admins, and Service Providers (commented out - routes don't exist yet)
// const userRouter = require("./routers/userRouters");
// const adminRouter = require("./routers/adminRouters");
// const spRouter = require("./routers/spRouters");

// =======================================================
// --- App Initialization ---
// =======================================================
const app = express();
const PORT = 5000;

console.log("🚀 Starting Unified Backend Server...");

// =======================================================
// 1. Multer Configuration (Unified)
// =======================================================
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadsDir = path.join(__dirname, "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const upload = multer({
  storage: storage,
  fileFilter: function (req, file, cb) {
    if (
      file.mimetype.startsWith("image/") ||
      file.mimetype === "application/pdf"
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only images and PDF files are allowed!"), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

// =======================================================
// 2. Core Middleware Configuration
// =======================================================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Request Logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} -> ${req.method} ${req.originalUrl}`);
  next();
});

// =======================================================
// 3. Route Registration
// =======================================================

// Base Endpoint
app.get("/", (req, res) => {
  res.json({
    message: "🌍 Unified Backend Server is running successfully!",
    timestamp: new Date(),
  });
});

// --- Service Group 1: Bookings / Payments / Auth / Cards ---
app.use("/bookings", bookingRouter);
app.use("/payments", upload.single("receipt"), paymentRouter);
app.use("/auth", authRouter);
app.use("/cards", cardRouter);

// --- Service Group 2: Feedback / Bugs / Reviews ---
app.use("/feedbacks", feedbackRoutes);
app.use("/users-feedback", feedbackRoutes); // for compatibility
app.use("/bugs", bugRoutes);
app.use("/allbugs", allBugRoutes);
app.use("/allcomplaints", allComplaintRoutes);
app.use("/allcompliments", allComplimentRoutes);
app.use("/allsuggestions", allSuggestionRoutes);
app.use("/allreviews", allReviewRoutes);

// --- Service Group 3: Packages & Custom Packages ---
// Mount package routes and allow up to 5 photos via multipart/form-data
app.use("/packages", upload.array("photos", 5), packageRouter);
app.use("/custom-packages", customPackageRouter);

// --- Service Group 4: Users, Admins, Service Providers ---
const userRouter = require("./Route/userRouters");
const adminRouter = require("./Route/adminRouters");
const spRouter = require("./Route/spRouters");
app.use("/users", userRouter);
app.use("/admins", adminRouter);
app.use("/service-providers", spRouter);

// =======================================================
// 4. Centralized Error Handler
// =======================================================
app.use((err, req, res, next) => {
  console.error("❌ Unhandled server error:", err.stack || err);

  if (
    err.name === "MulterError" ||
    err.message === "Only images and PDF files are allowed!" ||
    err.code === "LIMIT_FILE_SIZE"
  ) {
    let message = "File upload error";
    if (err.code === "LIMIT_FILE_SIZE")
      message = "File too large. Max size is 5MB";
    else if (err.message) message = err.message;
    return res.status(400).json({ message });
  }

  const status = err.status || 500;
  const message = err.message || "Internal Server Error";
  return res.status(status).json({ message });
});

// =======================================================
// 5. Database Connection (Unified)
// =======================================================
const DB_URI = "mongodb+srv://admin:LXlQqM89wHZiMCG5@cluster0.pggrunq.mongodb.net/";

console.log("🧩 Attempting to connect to MongoDB...");

mongoose
  .connect(DB_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB successfully (Unified Cluster)");
  })
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err.message);
    console.log("⚠️ Server will continue running without database connection.");
  });

// =======================================================
// 6. Start Server
// =======================================================
app.listen(PORT, () => {
  console.log(`🚀 Unified Server running at: http://localhost:${PORT}`);
  console.log("📍 Available main route groups:");
  console.log("- /bookings");
  console.log("- /payments");
  console.log("- /auth");
  console.log("- /cards");
  console.log("- /feedbacks");
  console.log("- /bugs");
  console.log("- /allbugs");
  console.log("- /allcomplaints");
  console.log("- /allcompliments");
  console.log("- /allsuggestions");
  console.log("- /allreviews");
  console.log("- /users");
  console.log("- /admins");
  console.log("- /service-providers");
});
