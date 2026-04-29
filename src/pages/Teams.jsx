import React, { useEffect, useState } from 'react';
import client from '../api/client';
import { Users, Plus, Shield } from 'lucide-react';
import { SkeletonLoader } from '../components/SkeletonLoader';
import './Teams.css';

export const Teams = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const res = await client.get('/teams');
      setTeams(res.data);
    } catch (err) {
      console.error("Failed to fetch teams", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!newTeamName.trim()) return;
    
    setIsSubmitting(true);
    try {
      const res = await client.post('/teams', { name: newTeamName });
      setTeams([...teams, res.data]);
      setNewTeamName('');
      setShowModal(false);
    } catch (err) {
      console.error("Failed to create team", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="teams-container fade-in">
      <div className="teams-header">
        <div>
          <h1 className="page-title" style={{ marginBottom: '8px' }}>Team Management</h1>
          <p className="page-subtitle">Manage engineering teams and organizational structure</p>
        </div>
        <button className="primary-btn" onClick={() => setShowModal(true)}>
          <Plus size={18} /> Create Team
        </button>
      </div>

      <div className="teams-grid">
        {loading ? (
          <SkeletonLoader type="card" count={3} />
        ) : teams.length === 0 ? (
          <div className="empty-state glass-card" style={{ gridColumn: '1 / -1' }}>
            <Users size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
            <h3>No teams configured</h3>
            <p>Create your first team to start assigning bugs efficiently.</p>
          </div>
        ) : (
          teams.map(team => (
            <div key={team.id} className="glass-card team-card">
              <div className="team-card-header">
                <div className="team-icon-wrapper">
                  <Shield size={24} />
                </div>
                <h3>{team.name}</h3>
              </div>
              <div className="team-card-footer">
                <span className="mono">ID: {team.id}</span>
                <span className="team-members">Active</span>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="glass-card modal-content fade-in">
            <h2>Create New Team</h2>
            <form onSubmit={handleCreateTeam}>
              <div className="form-group">
                <label>Team Name</label>
                <input 
                  type="text" 
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="e.g. Core Browser Engine"
                  autoFocus
                />
              </div>
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="primary-btn"
                  disabled={isSubmitting || !newTeamName.trim()}
                >
                  {isSubmitting ? 'Creating...' : 'Create Team'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
