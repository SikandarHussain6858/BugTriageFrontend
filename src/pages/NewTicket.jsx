import React, { useState } from 'react';
import client from '../api/client';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit, ArrowLeft } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import './NewTicket.css';

export const NewTicket = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description) return;
    
    setLoading(true);
    try {
      const payload = {
        title,
        description,
        reported_at: new Date().toISOString()
      };
      
      const res = await client.post('/tickets', payload);
      // Wait a moment so user can see AI loading state
      setTimeout(() => {
        addToast(`Ticket assigned to ${res.data.predicted_component || 'team'} with ${res.data.confidence_score ? Math.round(res.data.confidence_score * 100) : 'high'}% confidence`, 'success');
        navigate(`/tickets/${res.data.id}`);
      }, 1500);
      
    } catch (err) {
      console.error(err);
      addToast('Failed to submit ticket', 'error');
      setLoading(false);
    }
  };

  return (
    <div className="new-ticket-container fade-in">
      <div className="new-ticket-header">
        <button className="back-btn" onClick={() => navigate('/tickets')}>
          <ArrowLeft size={20} /> Back to Tickets
        </button>
        <h1 className="page-title">Submit Bug Report</h1>
      </div>

      <div className="glass-card form-card">
        {loading ? (
          <div className="ai-loading-state">
            <div className="neural-pulse">
              <BrainCircuit size={48} className="pulse-icon" />
            </div>
            <h3>Analyzing with CodeBERT...</h3>
            <p>Predicting component and priority based on description</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="ticket-form">
            <div className="form-group">
              <label>Title</label>
              <input 
                type="text" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="e.g. UI freezes when clicking submit button" 
                required 
              />
            </div>
            
            <div className="form-group">
              <label>Description</label>
              <textarea 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="Include steps to reproduce, stack traces, and environment details..."
                rows={10}
                required 
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-ai-btn">
                <BrainCircuit size={18} />
                Submit for AI Triage
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
