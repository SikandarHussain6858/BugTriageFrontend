import {useEffect, useState} from 'react';
import client from '../api/client';
import {Users, Plus, Shield, Tag, X} from 'lucide-react';
import {SkeletonLoader} from '../components/SkeletonLoader';
import {useToast} from '../context/ToastContext';
import './Teams.css';

export const Teams = () => {
    const {addToast} = useToast();
    const [teams, setTeams] = useState([]);
    const [developers, setDevelopers] = useState([]);
    const [labels, setLabels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [labelsLoading, setLabelsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newTeamName, setNewTeamName] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [assigningLabelId, setAssigningLabelId] = useState(null);
    const [selectedDeveloper, setSelectedDeveloper] = useState(null);
    const [selectedLabel, setSelectedLabel] = useState('');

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

    const fetchDevelopers = async () => {
        try {
            const res = await client.get('/users');
            setDevelopers(res.data);
        } catch (err) {
            console.error("Failed to fetch developers", err);
            addToast('Failed to load developers', 'error');
        }
    };

    const fetchLabels = async () => {
        setLabelsLoading(true);
        try {
            const res = await client.get('/labels');
            setLabels(res.data);
        } catch (err) {
            console.error("Failed to fetch labels", err);
            addToast('Failed to load labels', 'error');
        } finally {
            setLabelsLoading(false);
        }
    };

    useEffect(() => {
        const loadData = async () => {
            await Promise.all([
                fetchTeams(),
                fetchDevelopers(),
                fetchLabels()
            ]);
        };
        loadData();
    }, []);

    const handleCreateTeam = async (e) => {
        e.preventDefault();
        if (!newTeamName.trim()) return;

        setIsSubmitting(true);
        try {
            const res = await client.post('/teams', {name: newTeamName});
            setTeams([...teams, res.data]);
            setNewTeamName('');
            setShowModal(false);
            addToast('Team created successfully', 'success');
        } catch (err) {
            console.error("Failed to create team", err);
            addToast('Failed to create team', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleAssignLabel = async (developerId) => {
        if (!selectedLabel) {
            addToast('Please select a label', 'error');
            return;
        }

        setAssigningLabelId(developerId);
        try {
            await client.post(`/users/${developerId}/labels`, {label_id: selectedLabel});

            // Update developer's labels - fetch the label data to display
            const selectedLabelData = labels.find(l => l.id === selectedLabel);
            setDevelopers(developers.map(dev =>
                dev.id === developerId
                    ? {...dev, labels: [...(dev.labels || []), selectedLabelData]}
                    : dev
            ));

            setSelectedLabel('');
            setSelectedDeveloper(null);
            addToast('Label assigned successfully', 'success');
        } catch (err) {
            console.error("Failed to assign label", err);
            addToast('Failed to assign label', 'error');
        } finally {
            setAssigningLabelId(null);
        }
    };

    return (
        <div className="teams-container fade-in">
            <div className="teams-header">
                <div>
                    <h1 className="page-title" style={{marginBottom: '8px'}}>Team Management</h1>
                    <p className="page-subtitle">Manage engineering teams and organizational structure</p>
                </div>
                <button className="primary-btn" onClick={() => setShowModal(true)}>
                    <Plus size={18}/> Create Team
                </button>
            </div>

            <div className="teams-grid">
                {loading ? (
                    <SkeletonLoader type="card" count={3}/>
                ) : teams.length === 0 ? (
                    <div className="empty-state glass-card" style={{gridColumn: '1 / -1'}}>
                        <Users size={48} style={{color: 'var(--text-muted)', marginBottom: '16px'}}/>
                        <h3>No teams configured</h3>
                        <p>Create your first team to start assigning bugs efficiently.</p>
                    </div>
                ) : (
                    teams.map(team => (
                        <div key={team.id} className="glass-card team-card">
                            <div className="team-card-header">
                                <div className="team-icon-wrapper">
                                    <Shield size={24}/>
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

            {/* Developers Table Section */}
            <div className="developers-section" style={{marginTop: '48px'}}>
                <div style={{marginBottom: '24px'}}>
                    <h2 className="page-title" style={{marginBottom: '8px'}}>Developers & Expertise Labels</h2>
                    <p className="page-subtitle">Assign expertise labels to team members for automated bug routing</p>
                </div>

                <div className="glass-card" style={{overflowX: 'auto'}}>
                    {developers.length === 0 ? (
                        <div className="empty-state" style={{padding: '32px'}}>
                            <Users size={32} style={{color: 'var(--text-muted)', marginBottom: '16px'}}/>
                            <p>No developers found</p>
                        </div>
                    ) : (
                        <table className="developers-table">
                            <thead>
                            <tr>
                                <th>Email</th>
                                <th>Current Labels</th>
                                <th>Actions</th>
                            </tr>
                            </thead>
                            <tbody>
                            {developers.map(dev => (
                                <tr key={dev.id}>
                                    <td>{dev.email}</td>
                                    <td>
                                        <div className="labels-cell">
                                            {dev.labels && dev.labels.length > 0 ? (
                                                dev.labels.map(label => (
                                                    <span key={label.id} className="label-badge">
                              <Tag size={12}/> {label.name}
                            </span>
                                                ))
                                            ) : (
                                                <span className="text-muted">No labels assigned</span>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <div className="action-cell">
                                            {selectedDeveloper === dev.id ? (
                                                <div className="assign-form">
                                                    <select
                                                        value={selectedLabel}
                                                        onChange={(e) => setSelectedLabel(e.target.value)}
                                                        disabled={labelsLoading}
                                                    >
                                                        <option value="">Select label...</option>
                                                        {labels.map(label => (
                                                            <option key={label.id} value={label.id}>
                                                                {label.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <button
                                                        className="assign-btn"
                                                        onClick={() => handleAssignLabel(dev.id)}
                                                        disabled={assigningLabelId === dev.id || !selectedLabel}
                                                    >
                                                        {assigningLabelId === dev.id ? 'Assigning...' : 'Assign'}
                                                    </button>
                                                    <button
                                                        className="cancel-btn"
                                                        onClick={() => {
                                                            setSelectedDeveloper(null);
                                                            setSelectedLabel('');
                                                        }}
                                                    >
                                                        <X size={16}/>
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    className="add-label-btn"
                                                    onClick={() => setSelectedDeveloper(dev.id)}
                                                >
                                                    <Plus size={16}/> Add Label
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    )}
                </div>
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