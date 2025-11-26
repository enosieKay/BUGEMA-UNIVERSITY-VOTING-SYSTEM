import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Invite() {
  const [message, setMessage] = useState('Processing invite...');
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (!token) {
      setMessage('No invite token provided');
      return;
    }

    const doLogin = async () => {
      try {
        // store token
        localStorage.setItem('token', token);
        // fetch student profile to confirm token validity and store user info
        const res = await axios.get('http://localhost:5000/api/students/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const student = res.data.student;
        localStorage.setItem('user', JSON.stringify(student));
        setMessage('Invite accepted. Redirecting to dashboard...');
        setTimeout(() => navigate('/student/dashboard'), 900);
      } catch (err) {
        console.error(err);
        setMessage(err.response?.data?.message || 'Invite failed or expired');
      }
    };

    doLogin();
  }, [navigate]);

  return (
    <div className="container">
      <h2>{message}</h2>
      <p>If you were expecting this link and it fails, ask the admin to send a new invite.</p>
    </div>
  );
}
