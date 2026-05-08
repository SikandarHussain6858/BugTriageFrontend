import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Sidebar } from './components/Sidebar';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { TicketList } from './pages/TicketList';
import { NewTicket } from './pages/NewTicket';
import { TicketDetail } from './pages/TicketDetail';
import { Teams } from './pages/Teams';
import { Labels } from './pages/Labels';
import { MyTickets } from './pages/MyTickets';
import './App.css';

const MainLayout = ({ children }) => (
  <div className="app-layout">
    <Sidebar />
    <main className="main-content">
      {children}
    </main>
  </div>
);

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<MainLayout><Dashboard /></MainLayout>} />
              <Route path="/tickets" element={<MainLayout><TicketList /></MainLayout>} />
              <Route path="/tickets/new" element={<MainLayout><NewTicket /></MainLayout>} />
                <Route path="/my-tickets" element={<MainLayout><MyTickets /></MainLayout>} />
              <Route path="/tickets/:id" element={<MainLayout><TicketDetail /></MainLayout>} />
              <Route path="/teams" element={<MainLayout><Teams /></MainLayout>} />
              <Route path="/labels" element={<MainLayout><Labels /></MainLayout>} />
              {/* Other routes will be added here */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
