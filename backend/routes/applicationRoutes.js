
const express = require("express");
const router = express.Router();

const {
  applyForJob,
  getMyApplications,
  getCompanyApplicants,
  updateApplicationStatus,
  getCompanyApplicationStats,
} = require("../controllers/applicationController");

const authMiddleware = require("../middleware/authMiddleware");
const companyMiddleware = require("../middleware/companyMiddleware");

// Student routes
router.post("/", authMiddleware, applyForJob);
router.get("/my-applications", authMiddleware, getMyApplications);

// Company routes
router.get(
  "/company-applicants",
  authMiddleware,
  companyMiddleware,
  getCompanyApplicants
);

router.put(
  "/update-status/:id",
  authMiddleware,
  companyMiddleware,
  updateApplicationStatus
);
// Company: View recruitment statistics
router.get(
  "/company-statistics",
  authMiddleware,
  companyMiddleware,
  getCompanyApplicationStats
);

module.exports = router;
