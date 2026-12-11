
const Application = require("../models/Application");
const Job = require("../models/Job");

// Apply for a job
const applyForJob = async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;

    if (!jobId) {
      return res.status(400).json({
        success: false,
        message: "Job ID is required",
      });
    }

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const existingApplication = await Application.findOne({
      student: req.user.id,
      job: jobId,
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job",
      });
    }

    const application = await Application.create({
      student: req.user.id,
      job: jobId,
      coverLetter: coverLetter || "",
    });

    res.status(201).json({
      success: true,
      message: "Job application submitted successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get logged-in student's applications
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      student: req.user.id,
    })
      .populate("job")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Company: View applicants for its own jobs
const getCompanyApplicants = async (req, res) => {
  try {
    const companyJobs = await Job.find({
      postedBy: req.user.id,
    }).select("_id");

    const jobIds = companyJobs.map((job) => job._id);

    const applications = await Application.find({
      job: { $in: jobIds },
    })
      .populate("student", "name email college degree skills")
      .populate("job", "title company location")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Company: Update an applicant's status
const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Under Review",
      "Shortlisted",
      "Rejected",
      "Selected",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
      });
    }

    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const job = await Job.findOne({
      _id: application.job,
      postedBy: req.user.id,
    });

    if (!job) {
      return res.status(403).json({
        success: false,
        message: "You cannot update applications for this job",
      });
    }

    application.status = status;
    await application.save();

    res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Company: Get recruitment statistics
const getCompanyApplicationStats = async (req, res) => {
  try {
    const companyJobs = await Job.find({
      postedBy: req.user.id,
    }).select("_id");

    const jobIds = companyJobs.map((job) => job._id);

    const filter = {
      job: { $in: jobIds },
    };

    const [
      totalApplicants,
      shortlisted,
      selected,
      rejected,
    ] = await Promise.all([
      Application.countDocuments(filter),
      Application.countDocuments({
        ...filter,
        status: "Shortlisted",
      }),
      Application.countDocuments({
        ...filter,
        status: "Selected",
      }),
      Application.countDocuments({
        ...filter,
        status: "Rejected",
      }),
    ]);

    res.status(200).json({
      success: true,
      statistics: {
        totalApplicants,
        shortlisted,
        selected,
        rejected,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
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