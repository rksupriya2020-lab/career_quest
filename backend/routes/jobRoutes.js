const express = require("express");

const router = express.Router();

const {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getCompanyJobs,
  reopenJob,
} = require("../controllers/jobController");

const authMiddleware = require("../middleware/authMiddleware");
const companyMiddleware = require("../middleware/companyMiddleware");

// Students and everyone can view active jobs
router.get("/", getAllJobs);

// Company: View all own jobs, including closed jobs
router.get(
  "/company/my-jobs",
  authMiddleware,
  companyMiddleware,
  getCompanyJobs
);

// View a single job
router.get("/:id", getJobById);

// Approved companies can create jobs
router.post("/", authMiddleware, companyMiddleware, createJob);

// Approved companies can update jobs
router.put("/:id", authMiddleware, companyMiddleware, updateJob);

// Approved companies can deactivate jobs
router.delete("/:id", authMiddleware, companyMiddleware, deleteJob);
// Company: Reopen a closed job
router.put(
  "/:id/reopen",
  authMiddleware,
  companyMiddleware,
  reopenJob
);
module.exports = router;