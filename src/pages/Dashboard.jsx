import React, { useEffect, useState } from 'react';
import client from '../api/client';
import { StatCard } from '../components/StatCard';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { Ticket, AlertCircle, BrainCircuit, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import './Dashboard.css';

export const Dashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fallback charts data since backend only provides 4 aggregate numbers
  // Normally this would come from a /analytics/breakdown endpoint
  const [statusData, setStatusData] = useState([]);
  const [componentData, setComponentData] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [overviewRes, ticketsRes] = await Promise.all([
          client.get('/analytics/overview'),
          client.get('/tickets?limit=100') // fetch up to 100 tickets to build client-side charts
        ]);
        
        setMetrics(overviewRes.data);

        // Build client-side charts from tickets
        const tickets = ticketsRes.data;
        
        // Status distribution
        const statusCount = tickets.reduce((acc, ticket) => {
          acc[ticket.status] = (acc[ticket.status] || 0) + 1;
          return acc;
        }, {});
        
        const COLORS = {
          'assigned': '#10b981',
          'pending_triage': '#f59e0b',
          'resolved': '#64748b'
        };

        setStatusData(Object.keys(statusCount).map(key => ({
          name: key,
          value: statusCount[key],
          color: COLORS[key] || '#00d9ff'
        })));

        // Component distribution
        const compCount = tickets.reduce((acc, ticket) => {
          if (ticket.predicted_component) {
            acc[ticket.predicted_component] = (acc[ticket.predicted_component] || 0) + 1;
          }
          return acc;
        }, {});

        setComponentData(Object.keys(compCount).map(key => ({
          name: key,
          count: compCount[key]
        })).sort((a, b) => b.count - a.count)); // Sort descending

      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-container fade-in">
        <h1 className="page-title">Dashboard Overview</h1>
        <div className="stats-grid">
          <SkeletonLoader type="card" count={4} />
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container fade-in">
      <h1 className="page-title">Dashboard Overview</h1>
      
      <div className="stats-grid">
        <StatCard 
          title="Total Tickets" 
          value={metrics?.total_tickets || 0} 
          icon={Ticket} 
          colorClass="cyan" 
        />
        <StatCard 
          title="Pending Triage" 
          value={metrics?.pending_triage || 0} 
          icon={AlertCircle} 
          colorClass="amber" 
        />
        <StatCard 
          title="Avg ML Confidence" 
          value={Math.round(metrics?.avg_confidence * 100) || 0} 
          icon={BrainCircuit} 
          colorClass="violet" 
          suffix="%"
        />
        <StatCard 
          title="Avg Resolution" 
          value={metrics?.avg_resolution_days !== null ? metrics.avg_resolution_days : 0} 
          icon={Clock} 
          colorClass="green" 
          suffix=" days"
        />
      </div>

      <div className="charts-grid">
        <div className="glass-card chart-card">
          <h3>Ticket Status Breakdown</h3>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#1e293b', borderRadius: '8px' }}
                  itemStyle={{ color: '#f1f5f9' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend">
            {statusData.map(item => (
              <div key={item.name} className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: item.color }}></span>
                <span className="legend-label">{item.name}</span>
                <span className="legend-value">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card chart-card">
          <h3>Predicted Components</h3>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={componentData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#1e293b', borderRadius: '8px' }}
                />
                <Bar dataKey="count" fill="var(--accent-cyan)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
