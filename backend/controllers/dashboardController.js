
const Job = require("../models/Job");
const Application = require("../models/Application");

const getDashboardStats = async (req, res) => {
  try {
    const studentId = req.user.id;

    const [
      totalJobs,
      totalApplications,
      shortlistedApplications,
      selectedApplications,
    ] = await Promise.all([
      Job.countDocuments({ isActive: true }),
      Application.countDocuments({ student: studentId }),
      Application.countDocuments({
        student: studentId,
        status: "Shortlisted",
      }),
      Application.countDocuments({
        student: studentId,
        status: "Selected",
      }),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalJobs,
        totalApplications,
        shortlistedApplications,
        selectedApplications,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics.",
      error: error.message,
    });
  }
};

module.exports = { getDashboardStats };
