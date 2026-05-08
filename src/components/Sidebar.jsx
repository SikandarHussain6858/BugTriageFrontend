import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, Ticket, Users, Tag, LogOut, Activity } from 'lucide-react';
import './Sidebar.css';

export const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <aside className="sidebar fade-in">
      <div className="sidebar-header">
        <Activity className="logo-icon" size={28} />
        <h2>BugTriage</h2>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/tickets" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <Ticket size={20} />
          <span>Tickets</span>
        </NavLink>
        <NavLink to="/my-tickets" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <Ticket size={20} />
          <span>My Tickets</span>
        </NavLink>
        <NavLink to="/teams" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <Users size={20} />
          <span>Teams</span>
        </NavLink>
        <NavLink to="/labels" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <Tag size={20} />
          <span>Labels</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="avatar">{user?.email?.charAt(0).toUpperCase()}</div>
          <div className="email">{user?.email}</div>
        </div>
        <button onClick={logout} className="logout-btn">
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
