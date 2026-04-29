import React, { useEffect, useState } from 'react';
import client from '../api/client';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { SkeletonLoader } from '../components/SkeletonLoader';
import './Tickets.css';

export const PriorityBadge = ({ priority }) => {
  const map = {
    P0: 'red',
    P1: 'amber',
    P2: 'amber', // could be orange but amber is what we have in vars
    P3: 'gray'
  };
  const color = map[priority] || 'gray';
  
  return (
    <span className={`priority-badge ${color}`}>
      <span className="dot"></span> {priority}
    </span>
  );
};

export const StatusPill = ({ status }) => {
  return (
    <span className={`status-pill ${status}`}>
      {status === 'pending_triage' && <span className="pulse"></span>}
      {status.replace('_', ' ')}
    </span>
  );
};

export const TicketList = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [skip, setSkip] = useState(0);
  const [filter, setFilter] = useState('all'); // all, assigned, pending_triage
  const limit = 20;
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTickets = async () => {
      setLoading(true);
      try {
        const response = await client.get(`/tickets?skip=${skip}&limit=${limit}`);
        setTickets(response.data);
      } catch (err) {
        console.error("Failed to load tickets", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, [skip]);

  const filteredTickets = tickets.filter(t => filter === 'all' || t.status === filter);

  return (
    <div className="tickets-container fade-in">
      <div className="tickets-header">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Bug Reports</h1>
        <button className="primary-btn" onClick={() => navigate('/tickets/new')}>
          <Plus size={18} /> Submit New Ticket
        </button>
      </div>

      <div className="glass-card tickets-card">
        <div className="tickets-toolbar">
          <div className="search-bar">
            <Search size={18} className="search-icon" />
            <input type="text" placeholder="Search tickets (client-side)..." />
          </div>
          <div className="filter-group">
            <Filter size={18} className="filter-icon" />
            <button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
            <button className={`filter-btn ${filter === 'pending_triage' ? 'active' : ''}`} onClick={() => setFilter('pending_triage')}>Pending</button>
            <button className={`filter-btn ${filter === 'assigned' ? 'active' : ''}`} onClick={() => setFilter('assigned')}>Assigned</button>
          </div>
        </div>

        <div className="ticket-list">
          {loading ? (
            <div className="loading-state">
              <SkeletonLoader type="row" count={5} />
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="empty-state">No tickets found.</div>
          ) : (
            filteredTickets.map(ticket => (
              <div key={ticket.id} className="ticket-row" onClick={() => navigate(`/tickets/${ticket.id}`)}>
                <div className="ticket-row-header">
                  <div className="ticket-title-group">
                    <PriorityBadge priority={ticket.priority || 'P3'} />
                    <span className="ticket-id">#{ticket.id.split('-')[0]}</span>
                    <h3 className="ticket-title">{ticket.title}</h3>
                  </div>
                </div>
                <div className="ticket-row-footer">
                  <div className="ticket-meta">
                    <span className="meta-item">Component: <span className="mono">{ticket.predicted_component || 'unknown'}</span></span>
                    <span className="meta-divider">•</span>
                    <span className="meta-item">{new Date(ticket.created_at).toLocaleDateString()}</span>
                  </div>
                  <StatusPill status={ticket.status} />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pagination">
          <button 
            className="icon-btn" 
            disabled={skip === 0} 
            onClick={() => setSkip(s => Math.max(0, s - limit))}
          >
            <ChevronLeft size={20} /> Prev
          </button>
          <span className="page-info">Page {Math.floor(skip / limit) + 1}</span>
          <button 
            className="icon-btn" 
            disabled={tickets.length < limit}
            onClick={() => setSkip(s => s + limit)}
          >
            Next <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
