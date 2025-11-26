import Admin from "../models/Admin.js";
import Student from "../models/Student.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// ===============================
// ADMIN LOGIN
// ===============================
export const loginAdmin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const admin = await Admin.findOne({ email });
    if (!admin)
      return res.status(400).json({ message: "Invalid admin credentials" });

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid admin credentials" });

    const token = jwt.sign(
      { id: admin._id, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Admin login successful",
      token,
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: "admin",
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ===============================
// STUDENT LOGIN
// ===============================
export const loginStudent = async (req, res) => {
  const { email, password } = req.body;

  try {
    const student = await Student.findOne({ email });
    if (!student)
      return res.status(400).json({ message: "Invalid student credentials" });

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid student credentials" });

    const token = jwt.sign(
      { id: student._id, role: "student" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Student login successful",
      token,
      user: {
        id: student._id,
        name: student.name,
        email: student.email,
        role: "student",
        hasVoted: student.hasVoted,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ===============================
// STUDENT REGISTRATION
// ===============================
export const registerStudent = async (req, res) => {
  const { name, email, password, registrationNumber, department, school, course } = req.body;

  if (!name || !email || !password || !registrationNumber) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const existingEmail = await Student.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const existingReg = await Student.findOne({ registrationNumber });
    if (existingReg) {
      return res.status(400).json({ message: "Registration number already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate a URL-friendly slug for public profile links
    const makeSlug = (namePart, reg) => {
      const cleanName = (namePart || '').split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
      const cleanReg = (reg || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      return `${cleanName || 'user'}-${cleanReg || Date.now().toString(36).slice(-6)}`;
    };

    let slug = makeSlug(name, registrationNumber);
    // Ensure uniqueness
    let exists = await Student.findOne({ slug });
    while (exists) {
      slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
      exists = await Student.findOne({ slug });
    }

    const newStudent = new Student({
      name,
      registrationNumber,
      email,
      password: hashedPassword,
      department,
      school,
      course,
      slug,
      hasVoted: false,
    });

    await newStudent.save();

    const token = jwt.sign(
      { id: newStudent._id, role: "student" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(201).json({
      message: "Student registered successfully",
      token,
      user: {
        id: newStudent._id,
        name: newStudent.name,
        registrationNumber: newStudent.registrationNumber,
        email: newStudent.email,
        department: newStudent.department,
        school: newStudent.school,
        course: newStudent.course,
        slug: newStudent.slug,
        role: "student",
        hasVoted: newStudent.hasVoted,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
