
const Job = require("../models/Job");

// View all active jobs
const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ isActive: true }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// View a single active job
const getJobById = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Company creates a job
const createJob = async (req, res) => {
  try {
    const {
      title,
      location,
      jobType,
      salary,
      description,
      requirements,
      skills,
      experience,
      applicationLink,
      deadline,
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Job title and description are required.",
      });
    }

    const job = await Job.create({
      title,
      company: req.company.companyName,
      postedBy: req.company._id,
      location,
      jobType,
      salary,
      description,
      requirements,
      skills,
      experience,
      applicationLink,
      deadline,
    });

    res.status(201).json({
      success: true,
      message: "Job created successfully!",
      job,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Company updates only its own job
const updateJob = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "location",
      "jobType",
      "salary",
      "description",
      "requirements",
      "skills",
      "experience",
      "applicationLink",
      "deadline",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const job = await Job.findOneAndUpdate(
      {
        _id: req.params.id,
        postedBy: req.company._id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Job updated successfully!",
      job,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Company deactivates only its own job
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findOneAndUpdate(
      {
        _id: req.params.id,
        postedBy: req.company._id,
      },
      {
        isActive: false,
      },
      {
        new: true,
      }
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Job deactivated successfully!",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Company: View all jobs including active and closed jobs
const getCompanyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      postedBy: req.company._id,
    }).sort({
      createdAt: -1,
    });

    const activeJobs = jobs.filter((job) => job.isActive).length;
    const closedJobs = jobs.length - activeJobs;

    res.status(200).json({
      success: true,
      count: jobs.length,
      statistics: {
        totalJobs: jobs.length,
        activeJobs,
        closedJobs,
      },
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// Company: Reopen a previously closed job
const reopenJob = async (req, res) => {
  try {
    const job = await Job.findOneAndUpdate(
      {
        _id: req.params.id,
        postedBy: req.company._id,
      },
      {
        isActive: true,
      },
      {
        new: true,
      }
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Job vacancy reopened successfully!",
      job,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
module.exports = {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getCompanyJobs,
  reopenJob,
};