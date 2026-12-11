
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const Student = require("./models/Student");

const createAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL?.toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error("Admin email or password is missing in .env");
    }

    await connectDB();

    const existingAdmin = await Student.findOne({ email });

    if (existingAdmin) {
      throw new Error("This email is already registered. Choose another admin email.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await Student.create({
      name: "CareerQuest Administrator",
      email,
      password: hashedPassword,
      role: "admin",
      approvalStatus: "not_required",
    });

    console.log("Admin account created successfully!");
  } catch (error) {
    console.error("Admin creation failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
