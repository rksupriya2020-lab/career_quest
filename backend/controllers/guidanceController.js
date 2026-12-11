
const Guidance = require("../models/Guidance");

// Get all career guidance
const getAllGuidance = async (req, res) => {
  try {
    const guidance = await Guidance.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: guidance.length,
      guidance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get guidance by category
const getGuidanceByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    const guidance = await Guidance.find({
      category: { $regex: `^${category}$`, $options: "i" },
    });

    res.status(200).json({
      success: true,
      count: guidance.length,
      guidance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create new career guidance
const createGuidance = async (req, res) => {
  try {
    const {
      title,
      category,
      description,
      recommendedSkills,
      resources,
      targetRole,
    } = req.body;

    if (!title || !category || !description) {
      return res.status(400).json({
        success: false,
        message: "Title, category and description are required",
      });
    }

    const guidance = await Guidance.create({
      title,
      category,
      description,
      recommendedSkills,
      resources,
      targetRole,
    });

    res.status(201).json({
      success: true,
      message: "Career guidance created successfully",
      guidance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getAllGuidance,
  getGuidanceByCategory,
  createGuidance,
};
