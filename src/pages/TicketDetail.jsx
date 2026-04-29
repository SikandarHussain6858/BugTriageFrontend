import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../api/client';
import { ArrowLeft, BrainCircuit, Activity, Clock, CheckCircle2, Save } from 'lucide-react';
import { PriorityBadge, StatusPill } from './TicketList';
import { AttentionHeatmap } from '../components/AttentionHeatmap';
import { CommentThread } from '../components/CommentThread';
import './TicketDetail.css';

export const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Triage override state
  const [status, setStatus] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const res = await client.get(`/tickets/${id}`);
        setTicket(res.data);
        setStatus(res.data.status);
        setAssigneeId(res.data.assigned_to_id || '');
      } catch (err) {
        console.error("Failed to load ticket", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTicket();
  }, [id]);

  const handleOverrideTriage = async () => {
    setIsSaving(true);
    try {
      const payload = { status };
      if (assigneeId) payload.assigned_to_id = parseInt(assigneeId, 10);
      
      const res = await client.patch(`/tickets/${id}`, payload);
      setTicket({ ...ticket, ...res.data });
      setToastMessage('Triage updated successfully!');
      setTimeout(() => setToastMessage(''), 3000);
    } catch (err) {
      setToastMessage('Failed to update triage.');
      setTimeout(() => setToastMessage(''), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="ticket-detail-container fade-in">
        <div className="skeleton-detail">Loading ticket details...</div>
      </div>
    );
  }

  if (!ticket) {
    return <div className="ticket-detail-container fade-in">Ticket not found</div>;
  }

  return (
    <div className="ticket-detail-container fade-in">
      <button className="back-btn" onClick={() => navigate('/tickets')}>
        <ArrowLeft size={20} /> Back to Tickets
      </button>

      <div className="ticket-header">
        <div className="ticket-header-meta">
          <PriorityBadge priority={ticket.priority} />
          <StatusPill status={ticket.status} />
          <span className="mono component-tag">{ticket.predicted_component}</span>
        </div>
        <h1 className="ticket-title">{ticket.title}</h1>
        <div className="ticket-dates">
          <span>Created: {new Date(ticket.created_at).toLocaleString()}</span>
          <span className="dot-divider">•</span>
          <span>Reported: {ticket.reported_at ? new Date(ticket.reported_at).toLocaleString() : 'N/A'}</span>
        </div>
      </div>

      <div className="detail-grid">
        <div className="main-column">
          <div className="glass-card description-card">
            <h3>Description</h3>
            <div className="description-text">{ticket.description}</div>
          </div>

          <div className="glass-card comments-card">
            <CommentThread ticketId={id} initialComments={ticket.comments || []} />
          </div>
        </div>

        <div className="side-column">
          <div className="glass-card ai-panel">
            <div className="panel-header">
              <BrainCircuit size={18} className="panel-icon cyan" />
              <h3>CodeBERT Inference</h3>
            </div>
            
            <div className="ai-metrics">
              <div className="metric-row">
                <span className="metric-label">Component</span>
                <span className="metric-value mono cyan-text">{ticket.predicted_component}</span>
              </div>
              
              {ticket.confidence_score !== undefined && (
                <div className="confidence-meter">
                  <div className="confidence-label">
                    <span>Confidence</span>
                    <span>{Math.round(ticket.confidence_score * 100)}%</span>
                  </div>
                  <div className="confidence-bar-bg">
                    <div 
                      className="confidence-bar-fill" 
                      style={{ width: `${ticket.confidence_score * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}

              <div className="metric-row">
                <span className="metric-label">Priority</span>
                <PriorityBadge priority={ticket.priority} />
              </div>

              <div className="metric-row">
                <span className="metric-label">Est. Resolution</span>
                <span className="metric-value">{ticket.estimated_resolution_days || 'N/A'} days</span>
              </div>
            </div>

            <div className="heatmap-section">
              <h4>Attention Heatmap</h4>
              <p className="heatmap-desc">Highlighting the most relevant text fragments driving the AI prediction.</p>
              <AttentionHeatmap attentionData={ticket.attention_weights} />
            </div>
          </div>

          <div className="glass-card triage-panel">
            <div className="panel-header">
              <Activity size={18} className="panel-icon violet" />
              <h3>Manual Triage</h3>
            </div>

            <div className="triage-form">
              <div className="form-group">
                <label>Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="pending_triage">Pending Triage</option>
                  <option value="assigned">Assigned</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div className="form-group">
                <label>Assign To (User ID)</label>
                <input 
                  type="number" 
                  value={assigneeId} 
                  onChange={(e) => setAssigneeId(e.target.value)}
                  placeholder="e.g. 1"
                />
              </div>

              <button 
                className="save-triage-btn" 
                onClick={handleOverrideTriage}
                disabled={isSaving}
              >
                <Save size={16} />
                {isSaving ? 'Saving...' : 'Save Override'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {toastMessage && (
        <div className="toast-notification">
          <CheckCircle2 size={18} />
          {toastMessage}
        </div>
      )}
    </div>
  );
};
