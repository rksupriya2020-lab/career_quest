
const mongoose = require("mongoose");
const SavedJob = require("../models/SavedJob");
const Job = require("../models/Job");

// Save a job
const saveJob = async (req, res) => {
  try {
    const { jobId } = req.body;

    if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid job ID.",
      });
    }

    const job = await Job.findOne({
      _id: jobId,
      isActive: true,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or no longer available.",
      });
    }

    const existingSavedJob = await SavedJob.findOne({
      student: req.user.id,
      job: jobId,
    });

    if (existingSavedJob) {
      return res.status(400).json({
        success: false,
        message: "This job is already saved.",
      });
    }

    const savedJob = await SavedJob.create({
      student: req.user.id,
      job: jobId,
    });

    res.status(201).json({
      success: true,
      message: "Job saved successfully.",
      savedJob,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "This job is already saved.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to save job.",
      error: error.message,
    });
  }
};

// Get saved jobs
const getSavedJobs = async (req, res) => {
  try {
    const savedJobs = await SavedJob.find({
      student: req.user.id,
    })
      .populate({
        path: "job",
        match: { isActive: true },
      })
      .sort({ createdAt: -1 });

    const availableSavedJobs = savedJobs.filter(
      (savedJob) => savedJob.job !== null
    );

    res.status(200).json({
      success: true,
      count: availableSavedJobs.length,
      savedJobs: availableSavedJobs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch saved jobs.",
      error: error.message,
    });
  }
};

// Remove a saved job
const removeSavedJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid job ID.",
      });
    }

    const savedJob = await SavedJob.findOneAndDelete({
      student: req.user.id,
      job: jobId,
    });

    if (!savedJob) {
      return res.status(404).json({
        success: false,
        message: "Saved job not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Saved job removed successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to remove saved job.",
      error: error.message,
    });
  }
};

module.exports = {
  saveJob,
  getSavedJobs,
  removeSavedJob,
};
