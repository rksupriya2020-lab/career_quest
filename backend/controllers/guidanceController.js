
const Guidance = require("../models/Guidance");

// Get all guidance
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
      message: "Failed to fetch guidance.",
      error: error.message,
    });
  }
};

// Get guidance by category
const getGuidanceByCategory = async (req, res) => {
  try {
    const category = req.params.category?.trim();

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Please provide a guidance category.",
      });
    }

    const escapedCategory = category.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const guidance = await Guidance.find({
      category: {
        $regex: `^${escapedCategory}$`,
        $options: "i",
      },
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: guidance.length,
      guidance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch guidance by category.",
      error: error.message,
    });
  }
};

// Create guidance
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

    if (!title?.trim() || !category || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title, category, and description are required.",
      });
    }

    const guidance = await Guidance.create({
      title: title.trim(),
      category,
      description: description.trim(),
      recommendedSkills: Array.isArray(recommendedSkills)
        ? [...new Set(
            recommendedSkills
              .filter((skill) => typeof skill === "string")
              .map((skill) => skill.trim())
              .filter(Boolean)
          )]
        : [],
      resources: Array.isArray(resources) ? resources : [],
      targetRole: typeof targetRole === "string"
        ? targetRole.trim()
        : "",
    });

    res.status(201).json({
      success: true,
      message: "Guidance created successfully.",
      guidance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create guidance.",
      error: error.message,
    });
  }
};

module.exports = {
  getAllGuidance,
  getGuidanceByCategory,
  createGuidance,
};
