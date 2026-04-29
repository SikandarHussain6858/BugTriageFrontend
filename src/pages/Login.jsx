import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Activity } from 'lucide-react';
import './Auth.css';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      if (err.response && err.response.data && err.response.data.detail) {
        let errorDetail = err.response.data.detail;
        if (Array.isArray(errorDetail)) {
          setError(errorDetail.map(e => e.msg).join(', '));
        } else {
          setError(errorDetail);
        }
      } else {
        setError('Login failed. Server might be down or unreachable.');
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
          <p>Sign in to your dashboard</p>
        </div>
        
        {error && <div className="auth-error">{error}</div>}
        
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
          <button type="submit" className="auth-submit-btn">Sign In</button>
        </form>
        
        <div className="auth-footer">
          Don't have an account? <Link to="/register">Register</Link>
        </div>
      </div>
    </div>
  );
};
