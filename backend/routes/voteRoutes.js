import express from "express";
import Vote from "../models/Vote.js";
import Candidate from "../models/Candidate.js";
import Student from "../models/Student.js";

const router = express.Router();

// ----------------------
// DEMO: Create sample candidates and students
// ----------------------
router.post("/demo-setup", async (req, res) => {
  try {
    // Prevent duplicates
    const existingStudents = await Student.find();
    const existingCandidates = await Candidate.find();

    if (existingStudents.length > 0 || existingCandidates.length > 0) {
      return res.status(400).json({ message: "Demo data already exists." });
    }

    // Create demo students
    const students = await Student.insertMany([
      { name: "Alice", department: "Computer Science", year: 2 },
      { name: "Bob", department: "Mathematics", year: 3 },
      { name: "Charlie", department: "Engineering", year: 1 },
    ]);

    // Create demo candidates
    const candidates = await Candidate.insertMany([
      { name: "John Doe", position: "President", department: "Computer Science", yearOfStudy: 2 },
      { name: "Jane Smith", position: "Vice President", department: "Mathematics", yearOfStudy: 3 },
    ]);

    res.status(201).json({ message: "Demo setup complete.", students, candidates });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error during demo setup." });
  }
});

// ----------------------
// GET all candidates
// ----------------------
router.get("/candidates", async (req, res) => {
  try {
    const candidates = await Candidate.find();
    if (!candidates || candidates.length === 0) {
      return res.status(200).json({ message: "No candidates available yet." });
    }
    res.status(200).json(candidates);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error fetching candidates." });
  }
});

// ----------------------
// CAST A VOTE  (✅ FIXED HERE ONLY)
// ----------------------
router.post("/vote", async (req, res) => {
  try {
    const { studentId, candidateId } = req.body;

    // Validate
    if (!studentId || !candidateId) {
      return res.status(400).json({ message: "studentId and candidateId are required." });
    }

    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ message: "Student not found." });

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) return res.status(404).json({ message: "Candidate not found." });

    // Check if the student already voted for this position
    const position = candidate.position || "";
    const existingVote = await Vote.findOne({ studentId: studentId, position });
    if (existingVote) return res.status(400).json({ message: `Student has already voted for ${position}.` });

    // Create vote with corrected fields
    const vote = await Vote.create({
      studentId: studentId,
      candidateId: candidateId,
      position,
    });

    res.status(201).json({ message: "Vote cast successfully.", vote });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error casting vote." });
  }
});

// ----------------------
// GET votes for a candidate
// ----------------------
router.get("/votes/:candidateId", async (req, res) => {
  try {
    const { candidateId } = req.params;
    const votes = await Vote.find({ candidateId: candidateId }).populate("studentId", "name department year");
    res.status(200).json({ candidateId, totalVotes: votes.length, votes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error fetching votes." });
  }
});

// ----------------------
// GET all votes (admin)
// ----------------------
router.get("/all", async (req, res) => {
  try {
    const votes = await Vote.find()
      .populate("studentId", "name department year email")
      .populate("candidateId", "name position department yearOfStudy");

    res.status(200).json({ totalVotes: votes.length, votes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error fetching all votes." });
  }
});

export default router;
