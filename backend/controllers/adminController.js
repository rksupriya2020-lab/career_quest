
const Student = require("../models/Student");

// Get pending company registrations
const getPendingCompanies = async (req, res) => {
  try {
    const companies = await Student.find({
      role: "company",
      approvalStatus: "pending",
    }).select("-password");

    res.status(200).json({
      success: true,
      count: companies.length,
      companies,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Approve or reject company registration
const updateCompanyApproval = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected",
      });
    }

    const company = await Student.findOne({
      _id: req.params.id,
      role: "company",
    }).select("-password");

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    company.approvalStatus = status;
    await company.save();

    res.status(200).json({
      success: true,
      message: `Company ${status} successfully`,
      company,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getPendingCompanies,
  updateCompanyApproval,
};
