import Student from "../models/Student.js";
import Candidate from "../models/Candidate.js";
import Vote from "../models/Vote.js";

// Get all candidates
export const getCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find();
    res.json(candidates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Cast vote
export const castVote = async (req, res) => {
  const { studentId, candidateId } = req.body;
  try {
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ message: "Student not found" });

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) return res.status(404).json({ message: "Candidate not found" });

    const position = candidate.position || "";

    // Prevent voting more than once for the same position
    const existingVote = await Vote.findOne({ studentId: studentId, position });
    if (existingVote) return res.status(400).json({ message: `You have already voted for ${position}` });

    // Create vote record
    const vote = await Vote.create({ studentId, candidateId, position });

    // Increment candidate vote count
    candidate.votes = (candidate.votes || 0) + 1;
    await candidate.save();

    res.json({ message: `Vote cast for ${candidate.name}`, vote });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
