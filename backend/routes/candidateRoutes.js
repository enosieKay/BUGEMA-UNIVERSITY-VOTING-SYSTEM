import express from "express";
import multer from "multer"; // ✅ Added for file upload
import Candidate from "../models/Candidate.js";

const router = express.Router();

// Setup multer for file uploads ✅
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // make sure this folder exists
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// Helper function to validate image URL
const isValidImageUrl = (url) => {
  return /^https?:\/\/.*\.(jpg|jpeg|png|gif|webp)$/i.test(url);
};

// ----------------------
// Register a candidate
// POST /api/candidates/register
// ----------------------
router.post("/register", upload.single("photo"), async (req, res) => { // ✅ updated to use multer
  try {
    const { name, position, department, yearOfStudy, manifesto } = req.body;
    const photo = req.file ? req.file.path : null; // ✅ updated to handle uploaded file

    // Check required fields ✅
    if (!name || !position || !department || !yearOfStudy) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }
    const candidate = new Candidate({
      name,
      position,
      department,
      yearOfStudy,
      manifesto,
      photo,
    });

    await candidate.save();
    res.status(201).json({ message: "Candidate registered successfully", candidate });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error });
  }
});

// ----------------------
// Get all candidates
// GET /api/candidates
// ----------------------
router.get("/", async (req, res) => {
  try {
    const candidates = await Candidate.find();
    res.json(candidates);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ----------------------
// Get a candidate by ID
// GET /api/candidates/:id
// ----------------------
router.get("/:id", async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) return res.status(404).json({ message: "Candidate not found" });
    res.json(candidate);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ----------------------
// Update candidate
// PUT /api/candidates/:id
// ----------------------
router.put('/:id', upload.single('photo'), async (req, res) => {
  try {
    const { name, position, department, yearOfStudy, manifesto } = req.body;
    const photo = req.file ? req.file.path : undefined; // undefined => no change

    const update = { name, position, department, yearOfStudy, manifesto };
    if (photo) update.photo = photo;

    const updated = await Candidate.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return res.status(404).json({ message: 'Candidate not found' });
    res.json({ message: 'Candidate updated', candidate: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating candidate' });
  }
});

// ----------------------
// Delete candidate
// DELETE /api/candidates/:id
// ----------------------
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Candidate.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Candidate not found' });
    res.json({ message: 'Candidate deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting candidate' });
  }
});

export default router;
