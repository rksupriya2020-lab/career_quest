
const Student = require("../models/Student");

const companyMiddleware = async (req, res, next) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only company managers can manage jobs.",
      });
    }

    const company = await Student.findById(req.user.id);

    if (!company || company.approvalStatus !== "approved") {
      return res.status(403).json({
        success: false,
        message: "Your company account is not approved.",
      });
    }

    req.company = company;

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = companyMiddleware;
