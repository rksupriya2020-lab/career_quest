
const express = require("express");
const router = express.Router();

const {
  getAllGuidance,
  getGuidanceByCategory,
  createGuidance,
} = require("../controllers/guidanceController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Get all guidance
router.get("/", getAllGuidance);

// Get guidance by category
router.get("/category/:category", getGuidanceByCategory);

// Admin: Create career guidance
router.post("/", authMiddleware, adminMiddleware, createGuidance);

module.exports = router;
