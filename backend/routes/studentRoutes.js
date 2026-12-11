
const express = require("express");
const router = express.Router();

const {
  registerStudent,
  loginStudent,
  getStudentProfile,
  updateStudentProfile,
} = require("../controllers/studentController");

const authMiddleware = require("../middleware/authMiddleware");

// Student registration
router.post("/register", registerStudent);

// Student login
router.post("/login", loginStudent);

// Get logged-in student profile
router.get("/profile", authMiddleware, getStudentProfile);

// Update student profile
router.put("/profile", authMiddleware, updateStudentProfile);

module.exports = router;
