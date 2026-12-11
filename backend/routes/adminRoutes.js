
const express = require("express");
const router = express.Router();

const {
  getPendingCompanies,
  updateCompanyApproval,
} = require("../controllers/adminController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Get pending company registrations
router.get(
  "/pending-companies",
  authMiddleware,
  adminMiddleware,
  getPendingCompanies
);

// Approve or reject a company
router.put(
  "/approve-company/:id",
  authMiddleware,
  adminMiddleware,
  updateCompanyApproval
);

module.exports = router;
