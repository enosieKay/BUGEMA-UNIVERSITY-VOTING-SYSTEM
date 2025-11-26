import express from "express";
import Student from "../models/Student.js";
import bcrypt from "bcryptjs"; // if you are hashing passwords (optional)
import { verifyToken } from "../middleware/verifyToken.js";
import jwt from 'jsonwebtoken';

const router = express.Router();

// ----------------------
// Student Registration (for demo or signup)
// ----------------------
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, department, year, registrationNumber } = req.body;

    // Check if student already exists
    const existingStudent = await Student.findOne({ email },{registrationNumber });
    if (existingStudent) {
      return res.status(400).json({ message: "Student already exists." });
    }

    // Hash password (optional)
    const hashedPassword = await bcrypt.hash(password, 10);

    const student = await Student.create({
      name,
      email,
      password: hashedPassword,
      department,
      year,
    });

    res.status(201).json({ message: "Student registered successfully.", student });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error registering student." });
  }
});

// ----------------------
// Get all students (admin/student view)
// GET /api/students/all-students
// ----------------------
router.get("/all-students", async (req, res) => {
  try {
    const students = await Student.find().select("name registrationNumber department year role email slug school course");
    res.status(200).json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error fetching students." });
  }
});

// ----------------------
// Public profile by slug (no auth)
// GET /api/students/public/:slug
// ----------------------
router.get('/public/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const student = await Student.findOne({ slug }).select('name registrationNumber department school course slug');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.status(200).json({ student });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching public student' });
  }
});

// ----------------------
// Generate invite token (admin only) -> used to create shareable login link
// POST /api/students/:id/invite
// ----------------------
router.post('/:id/invite', verifyToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const { id } = req.params;
    const student = await Student.findById(id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    // sign a short-lived invite token
    const token = jwt.sign(
      { id: student._id, role: 'student', invite: true },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({ token, expiresIn: '7d' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error generating invite' });
  }
});

// ----------------------
// Return current student (requires token)
// GET /api/students/me
// ----------------------
router.get('/me', verifyToken, async (req, res) => {
  try {
    const id = req.user?.id;
    if (!id) return res.status(401).json({ message: 'Unauthorized' });
    const student = await Student.findById(id).select('name registrationNumber department school course slug email hasVoted');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.status(200).json({ student });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching student' });
  }
});

// ----------------------
// Update student (admin only)
// PUT /api/students/:id
// ----------------------
router.put('/:id', verifyToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { id } = req.params;
    const { name, registrationNumber, department, school, course, year, email } = req.body;

    const updated = await Student.findByIdAndUpdate(
      id,
      { name, registrationNumber, department, school, course, year, email },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: 'Student not found' });

    res.status(200).json({ message: 'Student updated', student: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating student' });
  }
});

// ----------------------
// Delete student (admin only)
// DELETE /api/students/:id
// ----------------------
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { id } = req.params;
    const removed = await Student.findByIdAndDelete(id);
    if (!removed) return res.status(404).json({ message: 'Student not found' });

    res.status(200).json({ message: 'Student deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting student' });
  }
});

// ----------------------
// Student Login
// ----------------------
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

    // If passwords are hashed
    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password." });
    }

    // ✅ Return student data (frontend will save it)
    res.status(200).json({ message: "Login successful.", student });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error logging in student." });
  }
});

export default router;
