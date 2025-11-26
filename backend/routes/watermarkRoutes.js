import express from "express";
import multer from "multer";
import path from "path";
import { verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

// Store uploaded watermark as a fixed filename so frontend CSS can reference it
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    // overwrite existing bugemalogo.jpg
    cb(null, "bugemalogo.jpg");
  },
});

const upload = multer({ storage });

router.post("/", verifyToken, upload.single("logo"), async (req, res) => {
  try {
    // only admin may upload
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    return res.status(200).json({ message: "Watermark uploaded", path: req.file.path });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Upload failed" });
  }
});

export default router;
