
const mongoose = require("mongoose");
const Application = require("../models/Application");
const Job = require("../models/Job");

// Apply for a job
const applyForJob = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can apply for jobs.",
      });
    }

    const { jobId, coverLetter } = req.body;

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

    const existingApplication = await Application.findOne({
      student: req.user.id,
      job: jobId,
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: "You have already applied for this job.",
      });
    }

    const application = await Application.create({
      student: req.user.id,
      job: jobId,
      coverLetter: coverLetter || "",
    });

    res.status(201).json({
      success: true,
      message: "Application submitted successfully.",
      application,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "You have already applied for this job.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to submit application.",
      error: error.message,
    });
  }
};

// Get applications submitted by the logged-in student
const getMyApplications = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can view their applications.",
      });
    }

    const applications = await Application.find({
      student: req.user.id,
    })
      .populate("job")
      .sort({ appliedDate: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch applications.",
      error: error.message,
    });
  }
};

// Get applicants for the logged-in company
const getCompanyApplicants = async (req, res) => {
  try {
    const companyJobs = await Job.find({
      postedBy: req.company._id,
    }).select("_id");

    const jobIds = companyJobs.map((job) => job._id);

    const applications = await Application.find({
      job: { $in: jobIds },
    })
      .populate("student", "name email phone college degree graduationYear skills")
      .populate("job", "title company location jobType")
      .sort({ appliedDate: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch applicants.",
      error: error.message,
    });
  }
};

// Update an applicant's status
const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "Applied",
      "Under Review",
      "Shortlisted",
      "Rejected",
      "Selected",
    ];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status.",
      });
    }

    const application = await Application.findById(id).populate("job");

    if (!application || !application.job) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    if (
      application.job.postedBy.toString() !==
      req.company._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this application.",
      });
    }

    application.status = status;
    await application.save();

    res.status(200).json({
      success: true,
      message: "Application status updated successfully.",
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update application status.",
      error: error.message,
    });
  }
};

// Get application statistics for the company
const getCompanyApplicationStats = async (req, res) => {
  try {
    const companyJobs = await Job.find({
      postedBy: req.company._id,
    }).select("_id");

    const jobIds = companyJobs.map((job) => job._id);

    const [
      totalApplicants,
      shortlisted,
      selected,
      rejected,
    ] = await Promise.all([
      Application.countDocuments({ job: { $in: jobIds } }),
      Application.countDocuments({
        job: { $in: jobIds },
        status: "Shortlisted",
      }),
      Application.countDocuments({
        job: { $in: jobIds },
        status: "Selected",
      }),
      Application.countDocuments({
        job: { $in: jobIds },
        status: "Rejected",
      }),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalApplicants,
        shortlisted,
        selected,
        rejected,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch company application statistics.",
      error: error.message,
    });
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  getCompanyApplicants,
  updateApplicationStatus,
  getCompanyApplicationStats,
};
