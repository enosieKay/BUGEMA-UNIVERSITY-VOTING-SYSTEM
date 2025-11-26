import React, { useState, useEffect } from "react";
import axios from "axios";

export default function StudentDashboard() {
  const [candidates, setCandidates] = useState([]);
  const [students, setStudents] = useState([]); // ✅ added
  const [loading, setLoading] = useState(true);
  const [votedCandidateId, setVotedCandidateId] = useState(null);

  // Robustly get logged-in user from localStorage
  const getStoredUser = () => {
    const keys = ["user", "student", "userInfo"];
    for (const k of keys) {
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw);
        if (parsed) return parsed;
      } catch (e) {}
    }
    return null;
  };

  const student = getStoredUser();
  const studentId = student?.id || student?._id;

  useEffect(() => {
    fetchCandidates();
    fetchStudents(); // ✅ fetch registered students
  }, []);

  const fetchCandidates = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/votes/candidates");
      setCandidates(res.data);
    } catch (error) {
      console.error("Error fetching candidates:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/students/all-students");
      setStudents(res.data);
    } catch (err) {
      console.error("Error fetching students:", err);
    }
  };

  const castVote = async (candidateId) => {
    if (!studentId) {
      alert("You must be logged in to vote!");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/api/votes/vote", {
        studentId,
        candidateId,
      });

      alert(res.data.message);
      setVotedCandidateId(candidateId);
    } catch (error) {
      console.error("Error casting vote:", error);
      alert(error.response?.data?.message || "Error casting vote");
    }
  };

  if (loading) return <p>Loading candidates...</p>;

  return (
    <div className="dashboard">
      <header style={{ marginBottom: 12 }}>
        <h1>🎓 Student Dashboard</h1>
        <h3 style={{ color: '#374151' }}>Welcome, {student?.name || 'Student'} 👋</h3>
      </header>

      {/* Candidates grouped by position - show up to 3 per position */}
      <section style={{ marginTop: '1rem' }}>
        <h2>Available Candidates</h2>
        {candidates.length === 0 ? (
          <p>No candidates available.</p>
        ) : (
          <div>
            {(() => {
              const positionOrder = [
                'Guild President', 'President', 'Vice President', 'MPS', 'Secretary', 'Treasurer'
              ];
              // Build groups: for any positions not in order, include them after
              const groups = {};
              candidates.forEach(c => {
                const pos = c.position || 'Other';
                if (!groups[pos]) groups[pos] = [];
                groups[pos].push(c);
              });

              // Render in order
              return (
                <div>
                  {positionOrder.map((pos) => (
                    <div key={pos} style={{ marginBottom: 20 }}>
                      <h3 style={{ marginBottom: 8 }}>{pos}</h3>
                      <div className="grid">
                        {(groups[pos] || []).slice(0,3).map(c => (
                          <div key={c._id} className="card">
                            <img src={c.photo ? `http://localhost:5000/${c.photo}` : 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} alt={c.name} />
                            <div className="title">{c.name}</div>
                            <div className="subtitle">{c.position} — {c.department}</div>
                            <div style={{ color: '#6b7280', fontSize: 13, marginBottom: 8 }}>Year {c.yearOfStudy}</div>
                            {votedCandidateId === c._id ? (
                              <button className="vote-btn" disabled>Voted</button>
                            ) : (
                              <button className="vote-btn" onClick={() => castVote(c._id)}>Vote</button>
                            )}
                          </div>
                        ))}
                        {/* If no candidates for this position, show placeholder */}
                        {(!(groups[pos] || []).length) && (
                          <div style={{ color: '#6b7280' }}>No candidates for {pos}</div>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* Render any other positions not in the order */}
                  {Object.keys(groups).filter(p => !positionOrder.includes(p)).map(p => (
                    <div key={p} style={{ marginBottom: 20 }}>
                      <h3 style={{ marginBottom: 8 }}>{p}</h3>
                      <div className="grid">
                        {groups[p].slice(0,3).map(c => (
                          <div key={c._id} className="card">
                            <img src={c.photo ? `http://localhost:5000/${c.photo}` : 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} alt={c.name} />
                            <div className="title">{c.name}</div>
                            <div className="subtitle">{c.position} — {c.department}</div>
                            <div style={{ color: '#6b7280', fontSize: 13, marginBottom: 8 }}>Year {c.yearOfStudy}</div>
                            {votedCandidateId === c._id ? (
                              <button className="vote-btn" disabled>Voted</button>
                            ) : (
                              <button className="vote-btn" onClick={() => castVote(c._id)}>Vote</button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}
      </section>

      {/* Candidates Section - show as cards with photo and title */}
      <section style={{ marginTop: '1rem' }}>
        <h2>Available Candidates</h2>
        {candidates.length === 0 ? (
          <p>No candidates available.</p>
        ) : (
          <div className="grid" style={{ marginTop: 12 }}>
            {candidates.map((c) => (
              <div key={c._id} className="card">
                <img src={c.photo ? `http://localhost:5000/${c.photo}` : 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} alt={c.name} />
                <div className="title">{c.name}</div>
                <div className="subtitle">{c.position} — {c.department}</div>
                <div style={{ color: '#6b7280', fontSize: 13, marginBottom: 8 }}>Year {c.yearOfStudy}</div>
                {votedCandidateId === c._id ? (
                  <button className="vote-btn" disabled>Voted</button>
                ) : (
                  <button className="vote-btn" onClick={() => castVote(c._id)}>Vote</button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
