import  { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../api/client';
import { ArrowLeft, BrainCircuit, Activity, Save } from 'lucide-react';
import { PriorityBadge, StatusPill } from './TicketList';
import { AttentionHeatmap } from '../components/AttentionHeatmap';
import { CommentThread } from '../components/CommentThread';
import { useToast } from '../context/ToastContext';
import './TicketDetail.css';

export const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);

  const [users, setUsers] = useState([]);
  const [assignedUser, setAssignedUser] = useState(null);
const [assignmentLoading, setAssignmentLoading] = useState(true);

  // Triage override state
  const [status, setStatus] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const { addToast } = useToast();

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

    const fetchUsers = async () => {
      try {
        const res = await client.get('/users');
        setUsers(res.data);
      } catch (err) {
        console.error("Failed to load users", err);
      }
    };

    const fetchAssignment = async () => {
  try {
    const res = await client.get(`/tickets/${id}/assignment`);
    setAssignedUser(res.data);
  } catch (err) {
    if (err?.response?.status === 404) {
      setAssignedUser(null);
    } else {
      console.error("Failed to load ticket assignment", err);
    }
  } finally {
    setAssignmentLoading(false);
  }
};

    fetchTicket();
    fetchUsers();
    fetchAssignment();
  }, [id]);

  const handleOverrideTriage = async () => {
    setIsSaving(true);
    try {
      const payload = { status };
      if (assigneeId) payload.assigned_to_id = parseInt(assigneeId, 10);

      const res = await client.patch(`/tickets/${id}`, payload);
      setTicket({ ...ticket, ...res.data });
      addToast('Triage updated successfully!', 'success');
    } catch {
      addToast('Failed to update triage.', 'error');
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

  const confidence = ticket.confidence_score ?? 0;
  const showManualTriage = confidence < 0.75;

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

            <div className="glass-card assignment-card">
              <div className="panel-header">
                <h3>Assigned User</h3>
              </div>

              {assignmentLoading ? (
                <div className="assignment-loading">Loading...</div>
              ) : assignedUser ? (
                <div className="assignment-user">
                  <div className="assignment-user-email">{assignedUser.email}</div>
                  {assignedUser.team?.name && (
                    <div className="assignment-team">{assignedUser.team.name}</div>
                  )}
                  {assignedUser.labels && assignedUser.labels.length > 0 && (
                    <div className="assignment-labels">
                      {assignedUser.labels.map((label) => (
                        <span key={label.id} className="assignment-label-badge">
                          {label.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="assignment-unassigned">
                  <span className="assignment-badge unassigned">Unassigned</span>
                  <p>Pending Triage</p>
                </div>
              )}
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
              <p className="heatmap-desc">
                Highlighting the most relevant text fragments driving the AI prediction.
              </p>
              <AttentionHeatmap attentionData={ticket.attention_weights} />
            </div>
          </div>

          {showManualTriage && (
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
                  <label>Assign To</label>
                  <select
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.email}
                      </option>
                    ))}
                  </select>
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
          )}
        </div>
      </div>
    </div>
  );
};
