import React, { useState, useEffect } from 'react';
import { fetchTickets, createTicket, updateTicketStatus, signOut, subscribeToTickets } from '../supabaseClient';
import TicketForm from './TicketForm';
import TicketList from './TicketList';
import Statistics from './Statistics';
import { LogOut } from 'lucide-react';

function TicketSystem({ user }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTickets();
    
    const subscription = subscribeToTickets(() => {
      loadTickets();
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const { data, error } = await fetchTickets();
      if (error) throw error;
      setTickets(data || []);
    } catch (error) {
      setError('Failed to load tickets: ' + error.message);
    }
    setLoading(false);
  };

  const handleCreateTicket = async (ticketData) => {
    try {
      const { data, error } = await createTicket({
        ...ticketData,
        status: 'open',
        user_id: user.id,
        user_email: user.email
      });

      if (error) throw error;
      
      setTickets([data[0], ...tickets]);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const handleStatusUpdate = async (ticketId, newStatus) => {
    try {
      const { error } = await updateTicketStatus(ticketId, newStatus);
      if (error) throw error;

      setTickets(tickets.map(ticket => 
        ticket.id === ticketId 
          ? { ...ticket, status: newStatus, updated_at: new Date().toISOString() }
          : ticket
      ));
    } catch (error) {
      setError('Failed to update ticket: ' + error.message);
    }
  };

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      setError('Error signing out: ' + error.message);
    }
  };

  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'open').length,
    inProgress: tickets.filter(t => t.status === 'in-progress').length,
    resolved: tickets.filter(t => t.status === 'resolved').length,
    highPriority: tickets.filter(t => t.priority === 'high').length
  };

  if (loading && tickets.length === 0) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your tickets...</p>
      </div>
    );
  }

  return (
    <div className="ticket-system">
      <header className="system-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Support Ticket System</h1>
            <p>Manage and track your support requests</p>
          </div>
          <div className="user-info">
            <span className="user-email">{user.email}</span>
            <button onClick={handleSignOut} className="sign-out-btn">
              <LogOut size={20} />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {error && (
        <div className="alert alert-error">
          <strong>Error:</strong> {error}
          <button className="alert-close" onClick={() => setError('')}>×</button>
        </div>
      )}

      <Statistics stats={stats} />

      <div className="main-content">
        <div className="content-section">
          <TicketForm onSubmit={handleCreateTicket} />
        </div>

        <div className="content-section">
          <div className="section-header">
            <h2>Your Tickets</h2>
          </div>
          <TicketList 
            tickets={tickets}
            onStatusUpdate={handleStatusUpdate}
            currentUser={user}
          />
        </div>
      </div>
    </div>
  );
}

export default TicketSystem;