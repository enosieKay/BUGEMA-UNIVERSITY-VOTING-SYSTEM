import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  registrationNumber: { type: String, required: true, unique: true },
  slug: { type: String, unique: true, index: true },
  department: { type: String },
  school: { type: String },
  course: { type: String },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  hasVoted: { type: Boolean, default: false }
});

export default mongoose.model("Student", studentSchema);
