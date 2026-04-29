import React, { useEffect, useState, useContext } from 'react';
import client from '../api/client';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Tag } from 'lucide-react';
import { SkeletonLoader } from '../components/SkeletonLoader';
import './Labels.css';

export const Labels = () => {
  const { user } = useContext(AuthContext);
  const { addToast } = useToast();
  const [labels, setLabels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigningId, setAssigningId] = useState(null);

  useEffect(() => {
    const fetchLabels = async () => {
      try {
        const res = await client.get('/labels');
        setLabels(res.data);
      } catch (err) {
        console.error("Failed to load labels", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLabels();
  }, []);

  const handleAssignToMe = async (label) => {
    if (!user) return;
    
    setAssigningId(label.id);
    try {
      await client.post(`/users/${user.id}/labels`, { label_id: label.id });
      addToast(`Assigned expertise: ${label.name}`, 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to assign label. You might already have it.', 'error');
    } finally {
      setAssigningId(null);
    }
  };

  return (
    <div className="labels-container fade-in">
      <div className="labels-header">
        <h1 className="page-title" style={{ marginBottom: '8px' }}>Expertise Labels</h1>
        <p className="page-subtitle">Assign labels to yourself to automatically receive matching bug reports</p>
      </div>

      <div className="labels-grid">
        {loading ? (
          <SkeletonLoader type="card" count={6} />
        ) : labels.length === 0 ? (
          <div className="empty-state">No labels found.</div>
        ) : (
          labels.map(label => (
            <div key={label.id} className="glass-card label-card">
              <div className="label-icon">
                <Tag size={20} />
              </div>
              <div className="label-content">
                <h3>{label.name}</h3>
                <p className="label-desc">Maps to CodeBERT component: <span className="mono">{label.name}</span></p>
              </div>
              <button 
                className="assign-btn"
                onClick={() => handleAssignToMe(label)}
                disabled={assigningId === label.id}
              >
                {assigningId === label.id ? 'Assigning...' : 'Assign to Me'}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
