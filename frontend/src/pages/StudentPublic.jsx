import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

export default function StudentPublic() {
  const { slug } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`http://localhost:5000/api/students/public/${slug}`);
        setStudent(res.data.student);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    };
    fetchStudent();
  }, [slug]);

  if (loading) return <div className="container">Loading profile...</div>;
  if (error) return <div className="container">{error}</div>;
  if (!student) return <div className="container">No profile found</div>;

  return (
    <div className="dashboard">
      <div className="container" style={{ textAlign: 'center' }}>
        <h1>{student.name}</h1>
        <p><strong>Registration:</strong> {student.registrationNumber}</p>
        <p><strong>Department:</strong> {student.department}</p>
        <p><strong>School:</strong> {student.school}</p>
        <p><strong>Course:</strong> {student.course}</p>
        <p style={{ marginTop: 12, color: '#6b7280' }}>Public link:
          <div style={{ marginTop: 8, display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
            <code style={{ background: '#f3f4f6', padding: '6px 8px', borderRadius: 6 }}>{window.location.origin}/u/{student.slug}</code>
            <button className="vote-btn" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/u/${student.slug}`).then(()=> alert('Link copied to clipboard')) }}>Copy</button>
            <button className="vote-btn" style={{ background: '#25D366' }} onClick={() => {
              const text = encodeURIComponent(`Check this profile: ${window.location.origin}/u/${student.slug}`);
              window.open(`https://wa.me/?text=${text}`, '_blank');
            }}>Share on WhatsApp</button>
          </div>
        </p>
      </div>
    </div>
  );
}
