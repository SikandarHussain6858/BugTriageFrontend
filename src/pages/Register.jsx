import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Activity } from 'lucide-react';
import './Auth.css';

export const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(email, password);
      setSuccess('Registration successful! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.detail) {
        let errorDetail = err.response.data.detail;
        if (Array.isArray(errorDetail)) {
          // Handle Pydantic validation errors (e.g. password min length)
          setError(errorDetail.map(e => e.msg).join(', '));
        } else {
          setError(errorDetail);
        }
      } else {
        setError('Registration failed. Server might be down or unreachable.');
      }
    }
  };

  return (
    <div className="auth-container">
      <div className="particles-bg"></div>
      <div className="glass-card auth-card fade-in">
        <div className="auth-header">
          <Activity className="logo-icon" size={36} />
          <h2>BugTriage</h2>
          <p>Create a developer account</p>
        </div>
        
        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              placeholder="Email address"
              required 
            />
          </div>
          <div className="input-group">
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              placeholder="Password"
              required 
            />
          </div>
          <button type="submit" className="auth-submit-btn">Register</button>
        </form>
        
        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};
