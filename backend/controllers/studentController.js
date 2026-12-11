
const Student = require("../models/Student");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register Student or Company
const registerStudent = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      college,
      degree,
      graduationYear,
      skills,
      role,
      companyName,
      companyDescription,
      companyWebsite,
    } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    const accountRole = role || "student";

    if (!["student", "company"].includes(accountRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration role",
      });
    }

    if (accountRole === "company" && !companyName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company name is required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingStudent = await Student.findOne({
      email: normalizedEmail,
    });

    if (existingStudent) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const student = await Student.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      college: accountRole === "student" ? college : "",
      degree: accountRole === "student" ? degree : "",
      graduationYear:
        accountRole === "student" ? graduationYear : null,
      skills: accountRole === "student" ? skills || [] : [],
      role: accountRole,
      companyName:
        accountRole === "company" ? companyName.trim() : "",
      companyDescription:
        accountRole === "company" ? companyDescription : "",
      companyWebsite:
        accountRole === "company" ? companyWebsite : "",
      approvalStatus:
        accountRole === "company" ? "pending" : "not_required",
    });

    // Company accounts must wait for admin approval.
    if (accountRole === "company") {
      return res.status(201).json({
        success: true,
        message:
          "Company registration submitted. Please wait for admin approval.",
      });
    }

    const token = jwt.sign(
      { id: student._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(201).json({
      success: true,
      message: "Student registered successfully",
      token,
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        college: student.college,
        degree: student.degree,
        role: student.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Login Student, Approved Company or Admin
const loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const student = await Student.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!student) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, student.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (
      student.role === "company" &&
      student.approvalStatus !== "approved"
    ) {
      return res.status(403).json({
        success: false,
        message:
          student.approvalStatus === "rejected"
            ? "Your company registration was rejected."
            : "Your company account is waiting for admin approval.",
      });
    }

    const token = jwt.sign(
      { id: student._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        college: student.college,
        degree: student.degree,
        role: student.role,
        companyName: student.companyName,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get logged-in profile
const getStudentProfile = async (req, res) => {
  try {
    const student = await Student.findById(req.user.id).select("-password");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      student,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update logged-in student profile
const updateStudentProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      college,
      degree,
      graduationYear,
      skills,
    } = req.body;

    const updates = {};

    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (college !== undefined) updates.college = college;
    if (degree !== undefined) updates.degree = degree;
    if (graduationYear !== undefined) {
      updates.graduationYear = graduationYear;
    }
    if (skills !== undefined) updates.skills = skills;

    const student = await Student.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      student,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  registerStudent,
  loginStudent,
  getStudentProfile,
  updateStudentProfile,
};
