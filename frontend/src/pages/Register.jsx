import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [department, setDepartment] = useState("");
  const [school, setSchool] = useState("");
  const [course, setCourse] = useState("");
  const departments = ["Computer Science", "Engineering", "Business", "Arts"];
  const schools = ["School of Computing", "School of Engineering", "School of Business", "School of Arts"];
  const courses = [
    "BSc Computer Science",
    "BSc Information Technology",
    "BEng Civil Engineering",
    "BEng Electrical Engineering",
    "BCom Accounting",
    "BCom Finance",
    "BA Mass Communication",
    "BA Social Sciences",
    "BSc Statistics",
    "BSc Mathematics",
    "BSc Biology",
    "BSc Chemistry",
    "Diploma in Information Technology",
    "Diploma in Business Administration",
    "Diploma in Engineering",
    "Certificate in ICT",
    "Master of Business Administration (MBA)",
    "Other"
  ];
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      // ✅ Send registrationNumber and additional student fields to backend
      const res = await API.post("/api/auth/register", { name, email, password, registrationNumber, department, school, course });

      const slug = res.data?.user?.slug;
      if (slug) {
        alert(`Registration successful. Your public profile: ${window.location.origin}/u/${slug}`);
      } else {
        alert("Registration successful");
      }

      // Redirect to student dashboard so the user (or admin) can see registered students immediately
      navigate("/student/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="dashboard">
      <div className="container">
        <h1>Register as Student</h1>
        <form onSubmit={handleRegister}>
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Registration Number (e.g. 24/BIT/BU/R/0012)"
          value={registrationNumber}
          onChange={(e) => setRegistrationNumber(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <select value={department} onChange={(e) => setDepartment(e.target.value)} required>
          <option value="">Select Department</option>
          {departments.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>

        <select value={school} onChange={(e) => setSchool(e.target.value)} required>
          <option value="">Select School</option>
          {schools.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>

        <select value={course} onChange={(e) => setCourse(e.target.value)} required>
          <option value="">Select Course</option>
          {courses.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <button type="submit">Register</button>
        </form>
      </div>
    </div>
  );
};

export default Register;
