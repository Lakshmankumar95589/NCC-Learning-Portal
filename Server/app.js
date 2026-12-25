
const express = require("express");
const cors = require("cors");
const path = require("path");

require("dotenv").config();
require("./config/db");

// Import Routes
const authRoutes = require("./routes/authRoutes");
const studyRoutes = require("./routes/studyRoutes");
const mockRoutes = require("./routes/mockRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes

app.use("/api/auth", authRoutes);
app.use("/api/study", studyRoutes);
app.use("/api/mock", mockRoutes);
app.use("/api/admin", adminRoutes);
app.get("/api/study-test", (req, res) => {
    res.json({
        success: true,
        message: "Study API Route Working!"
    });
});
// Frontend Static Files
app.use(express.static(path.join(__dirname, "../Client")));

// Home Route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../Client/index.html"));
});

// Health Check API
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "NCC Learning Portal Backend is Working!"
    });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log("================================");
    console.log("NCC LEARNING PORTAL");
    console.log(`Server running at http://localhost:${PORT}`);
    console.log("================================");
});
