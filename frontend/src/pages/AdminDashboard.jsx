import React, { useEffect, useState } from "react";
import axios from "axios";

function AdminDashboard() {
  const [formData, setFormData] = useState({
    name: "",
    position: "",
    department: "",
    yearOfStudy: "",
    school: "",
    manifesto: "",
    photo: null,
  });

  const [menuOpen, setMenuOpen] = useState(false);

  const [candidates, setCandidates] = useState([]);
  const [votes, setVotes] = useState([]);
  const [students, setStudents] = useState([]); // ✅ Added
  const [studentForm, setStudentForm] = useState({
    name: '',
    registrationNumber: '',
    department: '',
    school: '',
    course: '',
    year: ''
  });
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const positions = ["President", "Vice President", "Secretary", "Treasurer"];
  // Preferred display order for positions (includes variations)
  const positionOrder = [
    "Guild President",
    "President",
    "Vice President",
    "MPS",
    "Secretary",
    "Treasurer",
  ];
  const departments = ["Computer Science", "Engineering", "Business", "Arts"];
  const years = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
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

  const fetchCandidates = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/candidates");
      // sort candidates by preferred position order, falling back to name
      const sorted = (res.data || []).slice().sort((a, b) => {
        const ia = positionOrder.indexOf(a.position);
        const ib = positionOrder.indexOf(b.position);
        if (ia !== -1 && ib !== -1) return ia - ib;
        if (ia !== -1) return -1;
        if (ib !== -1) return 1;
        // fallback alphabetical
        return a.position.localeCompare(b.position || '') || a.name.localeCompare(b.name);
      });
      setCandidates(sorted);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchVotes = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/votes/all");
      setVotes(res.data.votes || []);
    } catch (err) {
      console.error("Failed to fetch votes:", err);
    }
  };

  // ✅ Fetch registered students
  const fetchStudents = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/students/all-students");
      setStudents(res.data);
    } catch (err) {
      console.error("Failed to fetch students:", err);
    }
  };

  useEffect(() => {
    fetchCandidates();
    fetchVotes();
    fetchStudents(); // ✅ Added
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== "") {
          data.append(key, value);
        }
      });

      let res;
      if (editingId) {
        // Update existing candidate
        res = await axios.put(
          `http://localhost:5000/api/candidates/${editingId}`,
          data,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
      } else {
        // Create new candidate
        res = await axios.post(
          "http://localhost:5000/api/candidates/register",
          data,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
      }

      alert(res.data.message);
      setFormData({
        name: "",
        position: "",
        department: "",
        yearOfStudy: "",
        school: "",
        manifesto: "",
        photo: null,
      });
      setEditingId(null);

      fetchCandidates();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "❌ Failed to register candidate");
    }
  };

  const handleEditCandidate = (candidate) => {
    setEditingId(candidate._id);
    setFormData({
      name: candidate.name || "",
      position: candidate.position || "",
      department: candidate.department || "",
      yearOfStudy: candidate.yearOfStudy || "",
      school: candidate.school || "",
      manifesto: candidate.manifesto || "",
      photo: null,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteCandidate = async (id) => {
    if (!window.confirm('Delete this candidate?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/candidates/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      fetchCandidates();
    } catch (err) {
      console.error(err);
      alert('Failed to delete candidate');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({
      name: "",
      position: "",
      department: "",
      yearOfStudy: "",
      school: "",
      manifesto: "",
      photo: null,
    });
  };

  // --- Student edit/delete handlers ---
  const handleEditStudent = (student) => {
    setEditingStudentId(student._id);
    setStudentForm({
      name: student.name || '',
      registrationNumber: student.registrationNumber || '',
      department: student.department || '',
      school: student.school || '',
      course: student.course || '',
      year: student.year || ''
    });
    window.scrollTo({ top: document.getElementById('students')?.offsetTop || 0, behavior: 'smooth' });
  };

  const handleDeleteStudent = async (id) => {
    if (!window.confirm('Delete this student?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/students/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      fetchStudents();
    } catch (err) {
      console.error(err);
      alert('Failed to delete student');
    }
  };

  const handleCopyLink = async (student) => {
    const link = `${window.location.origin}/u/${student.slug}`;
    try {
      await navigator.clipboard.writeText(link);
      alert('Public link copied to clipboard');
    } catch (err) {
      // fallback
      prompt('Copy this link manually:', link);
    }
  };

  const handleShareWhatsApp = (student) => {
    const link = `${window.location.origin}/u/${student.slug}`;
    const text = encodeURIComponent(`Check this profile: ${link}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const handleGenerateInvite = async (student) => {
    if (!window.confirm(`Generate an invite link for ${student.name}?`)) return;
    try {
      const res = await axios.post(`http://localhost:5000/api/students/${student._id}/invite`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const token = res.data.token;
      const link = `${window.location.origin}/invite?token=${token}`;
      // show prompt with link and copy option
      try {
        await navigator.clipboard.writeText(link);
        alert('Invite link copied to clipboard: ' + link);
      } catch (err) {
        prompt('Copy this invite link:', link);
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to generate invite');
    }
  };

  const handleSaveStudent = async (e) => {
    e && e.preventDefault();
    if (!editingStudentId) return;
    try {
      const payload = { ...studentForm };
      const res = await axios.put(`http://localhost:5000/api/students/${editingStudentId}`, payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      alert(res.data.message || 'Student updated');
      setEditingStudentId(null);
      setStudentForm({ name: '', registrationNumber: '', department: '', school: '', course: '', year: '' });
      fetchStudents();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to update student');
    }
  };

  const handleNavClick = (e, id) => {
    e.preventDefault();
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      // fallback: set hash
      window.location.hash = id;
    }
  };

  const handleLogout = (e) => {
    e.preventDefault();
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  return (
    <div className="dashboard">
      {/* Off-canvas admin menu */}
      <div className={`admin-menu ${menuOpen ? 'open' : ''}`} role="navigation" aria-hidden={!menuOpen}>
        <button className="menu-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}>×</button>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 12 }}>
          <a href="#register" onClick={(e) => handleNavClick(e, 'register')}>Register Candidate</a>
          <a href="#candidates" onClick={(e) => handleNavClick(e, 'candidates')}>Candidates</a>
          <a href="#students" onClick={(e) => handleNavClick(e, 'students')}>Students</a>
          <a href="#voters" onClick={(e) => handleNavClick(e, 'voters')}>Voters</a>
          <a href="/admin/logout" onClick={handleLogout}>Logout</a>
        </nav>
      </div>

      {/* Top header with menu button */}
      <div className="admin-header" style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <button className="menu-button" aria-label="Toggle menu" onClick={() => setMenuOpen((s) => !s)}>☰</button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
          <img src={"http://localhost:5000/uploads/bugemalogo.jpg"} alt="Bugema" style={{ width: 48, height: 48, objectFit: 'contain' }} />
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#0b63d6' }}>Admin Dashboard</h1>
        </div>
      </div>

      {/* Candidate Registration Form */}
      <div id="register" className="bg-white p-6 rounded-2xl shadow-md">
        <h2 className="text-2xl font-bold text-blue-700 mb-6 text-center">📝 Register New Candidate</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Full Name" className="w-full p-2 border rounded-lg" required />
          <select name="position" value={formData.position} onChange={handleChange} className="w-full p-2 border rounded-lg" required>
            <option value="">Select Position</option>
            {positions.map((pos) => <option key={pos} value={pos}>{pos}</option>)}
          </select>
          <select name="department" value={formData.department} onChange={handleChange} className="w-full p-2 border rounded-lg" required>
            <option value="">Select Department</option>
            {departments.map((dep) => <option key={dep} value={dep}>{dep}</option>)}
          </select>
          <select name="yearOfStudy" value={formData.yearOfStudy} onChange={handleChange} className="w-full p-2 border rounded-lg" required>
            <option value="">Select Year of Study</option>
            {years.map((yr) => <option key={yr} value={yr}>{yr}</option>)}
          </select>
          <select name="school" value={formData.school} onChange={handleChange} className="w-full p-2 border rounded-lg" required>
            <option value="">Select School</option>
            {schools.map((sch) => <option key={sch} value={sch}>{sch}</option>)}
          </select>
          <textarea name="manifesto" value={formData.manifesto} onChange={handleChange} placeholder="Manifesto" className="w-full p-2 border rounded-lg" rows={4} />
          <input type="file" name="photo" accept="image/*" onChange={handleChange} className="w-full p-2 border rounded-lg" />
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="w-full bg-blue-700 text-white p-3 rounded-lg hover:bg-blue-800 transition">
              {editingId ? 'Save Changes' : 'Register Candidate'}
            </button>
            {editingId && (
              <button type="button" onClick={handleCancelEdit} className="w-1/3 bg-gray-300 text-black p-3 rounded-lg">Cancel</button>
            )}
          </div>
        </form>
      </div>

      {/* Watermark upload (admin only) */}
      <div className="bg-white p-4 rounded-2xl shadow-md" style={{ marginTop: 12 }}>
        <h3 style={{ marginTop: 0 }}>Brand / Watermark</h3>
        <p style={{ margin: '6px 0 12px', color: '#6b7280' }}>Upload a bugema logo image (will overwrite existing watermark)</p>
        <input type="file" accept="image/*" id="watermarkFile" />
        <div style={{ marginTop: 8 }}>
          <button
            className="vote-btn"
            onClick={async () => {
              const f = document.getElementById('watermarkFile').files[0];
              if (!f) return alert('Choose an image first');
              const fd = new FormData();
              fd.append('logo', f);
              try {
                const res = await fetch('http://localhost:5000/api/admin/watermark/', {
                  method: 'POST',
                  headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                  },
                  body: fd,
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.message || 'Upload failed');
                alert('Watermark uploaded — reload the page to see it');
                // reload the page so the new watermark is picked up
                window.location.reload();
              } catch (err) {
                alert(err.message || 'Upload failed');
              }
            }}
          >
            Upload Watermark
          </button>
        </div>
      </div>

      {/* Candidate List */}
      <div id="candidates" className="bg-white p-6 rounded-2xl shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-blue-700">🗂️ Registered Candidates</h2>
        {candidates.length === 0 ? (
          <p className="text-center text-gray-500">No candidates registered yet.</p>
        ) : (
          <div className="grid" style={{ marginTop: 8 }}>
            {candidates.map((c) => (
              <div key={c._id} className="card">
                <img src={c.photo ? `http://localhost:5000/${c.photo}` : 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} alt={c.name} />
                <div className="title">{c.name}</div>
                <div className="subtitle">{c.position} — {c.department}</div>
                <div style={{ color: '#6b7280', fontSize: 13 }}>{c.yearOfStudy}</div>
                {c.manifesto && <p className="text-sm mt-2 text-gray-700">{c.manifesto}</p>}
                <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                  <button className="vote-btn" onClick={() => handleEditCandidate(c)}>Edit</button>
                  <button className="vote-btn" style={{ background: '#ef4444' }} onClick={() => handleDeleteCandidate(c._id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Registered Students List (below candidates) */}
      <div id="students" className="bg-white p-6 rounded-2xl shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-blue-700">🧑‍🎓 Registered Students</h2>

        {/* Edit student form (shows when editingStudentId is set) */}
        {editingStudentId && (
          <div style={{ marginBottom: 12 }}>
            <h3 className="text-lg font-semibold">Edit Student</h3>
            <form onSubmit={handleSaveStudent} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input value={studentForm.name} onChange={(e) => setStudentForm((p) => ({ ...p, name: e.target.value }))} placeholder="Full name" required />
              <input value={studentForm.registrationNumber} onChange={(e) => setStudentForm((p) => ({ ...p, registrationNumber: e.target.value }))} placeholder="Registration No" required />
              <select value={studentForm.department} onChange={(e) => setStudentForm((p) => ({ ...p, department: e.target.value }))} required>
                <option value="">Select Department</option>
                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={studentForm.school} onChange={(e) => setStudentForm((p) => ({ ...p, school: e.target.value }))} required>
                <option value="">Select School</option>
                {schools.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input value={studentForm.course} onChange={(e) => setStudentForm((p) => ({ ...p, course: e.target.value }))} placeholder="Course" required />
              <select value={studentForm.year} onChange={(e) => setStudentForm((p) => ({ ...p, year: e.target.value }))} required>
                <option value="">Select Year</option>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
                <button type="submit" className="vote-btn">Save Student</button>
                <button type="button" className="menu-close" onClick={() => { setEditingStudentId(null); setStudentForm({ name: '', registrationNumber: '', department: '', school: '', course: '', year: '' }); }}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {students.length === 0 ? (
          <p className="text-center text-gray-500">No students registered yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Registration No</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s._id}>
                    <td>{s.name}</td>
                    <td>{s.registrationNumber}</td>
                    <td>{s.department}</td>
                    <td>{s.year}</td>
                    <td style={{ display: 'flex', gap: 8 }}>
                      <button className="vote-btn" onClick={() => handleEditStudent(s)}>Edit</button>
                      <button className="vote-btn" style={{ background: '#ef4444' }} onClick={() => handleDeleteStudent(s._id)}>Delete</button>
                      <button className="vote-btn" onClick={() => handleGenerateInvite(s)}>Invite</button>
                      {s.slug && (
                        <>
                          <button className="vote-btn" onClick={() => handleCopyLink(s)}>Copy Link</button>
                          <button className="vote-btn" style={{ background: '#25D366' }} onClick={() => handleShareWhatsApp(s)}>WhatsApp</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Voters List */}
      <div id="voters" className="bg-white p-6 rounded-2xl shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-blue-700">🧾 Voters</h2>
        {votes.length === 0 ? (
          <p className="text-center text-gray-500">No votes recorded yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Registration No</th>
                  <th>Voted For</th>
                  <th>Position</th>
                  <th>Voted At</th>
                </tr>
              </thead>
              <tbody>
                {votes.map((v) => (
                  <tr key={v._id}>
                    <td>{v.studentId?.name || 'Unknown'}</td>
                    <td>{v.studentId?.registrationNumber || '-'}</td>
                    <td>{v.candidateId?.name || 'Unknown'}</td>
                    <td>{v.candidateId?.position || v.position || '-'}</td>
                    <td>{new Date(v.votedAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
