import React, { useState, useEffect } from 'react';
import { 
  fetchUserTickets, 
  createTicket, 
  addCustomerReply,
  subscribeToTickets, 
  signOut 
} from '../supabaseClient';
import { 
  Shield, 
  Ticket, 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  User, 
  Calendar, 
  Hash, 
  ArrowRight, 
  LogOut,
  Send,
  MessageCircle,
  X,
  Bell,
  Settings,
  Check,
  Search
} from 'lucide-react';

function CustomerDashboard({ user }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showNewTicketForm, setShowNewTicketForm] = useState(false);
  const [customerReply, setCustomerReply] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newTicket, setNewTicket] = useState({
    title: '',
    description: '',
    priority: 'medium',
    category: 'general'
  });

  useEffect(() => {
    loadTickets();
    loadNotifications();
    
    const subscription = subscribeToTickets(() => {
      loadTickets();
      loadNotifications();
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadTickets = async () => {
    try {
      const { data, error } = await fetchUserTickets(user.id);
      if (error) throw error;
      setTickets(data || []);
    } catch (error) {
      setError('Failed to load tickets: ' + error.message);
    }
    setLoading(false);
  };

  const loadNotifications = async () => {
    try {
      const { data, error } = await supabase
        .from('ticket_responses')
        .select(`
          id,
          message,
          created_at,
          ticket_id,
          agent_email,
          tickets:ticket_id(title)
        `)
        .not('agent_id', 'is', null)
        .in('ticket_id', tickets.map(t => t.id))
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false })
        .limit(5);

      if (!error) {
        setNotifications(data || []);
      }
    } catch (error) {
      console.log('Failed to load notifications');
    }
  };

  const filteredTickets = tickets.filter(ticket =>
    !searchTerm || 
    ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ticket.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    
    try {
      const ticketData = {
        ...newTicket,
        user_id: user.id,
        user_email: user.email
      };
      
      const { error } = await createTicket(ticketData);
      if (error) throw error;

      setNewTicket({
        title: '',
        description: '',
        priority: 'medium',
        category: 'general'
      });
      setShowNewTicketForm(false);
      setSuccess('Ticket created successfully!');
      setTimeout(() => setSuccess(''), 3000);
      loadTickets();
    } catch (error) {
      setError('Failed to create ticket: ' + error.message);
    }
  };

  const handleSendReply = async (ticketId) => {
    if (!customerReply.trim()) return;

    setSendingReply(true);
    try {
      const { error } = await addCustomerReply(ticketId, customerReply);
      if (error) throw error;

      setCustomerReply('');
      setSuccess('Message sent successfully!');
      setTimeout(() => setSuccess(''), 3000);
      
      // Refresh data
      await loadTickets();
      
      // Update selected ticket
      const { data: updatedTickets } = await fetchUserTickets(user.id);
      const updatedTicket = updatedTickets?.find(t => t.id === ticketId);
      if (updatedTicket) {
        setSelectedTicket(updatedTicket);
      }
    } catch (error) {
      setError('Failed to send reply: ' + error.message);
    }
    setSendingReply(false);
  };

  const handleSignOut = async () => {
    await signOut();
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'open':
        return <AlertCircle size={16} />;
      case 'in-progress':
        return <Clock size={16} />;
      case 'resolved':
        return <CheckCircle2 size={16} />;
      default:
        return <AlertCircle size={16} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'status-open';
      case 'in-progress': return 'status-progress';
      case 'resolved': return 'status-resolved';
      default: return 'status-open';
    }
  };

  // Calculate stats
  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'open').length,
    inProgress: tickets.filter(t => t.status === 'in-progress').length,
    resolved: tickets.filter(t => t.status === 'resolved').length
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
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <div className="header-logo">
              <Shield size={32} />
              <span className="header-title">SupportDesk</span>
            </div>
            <nav className="header-nav">
              <a href="#" className="nav-item active">My Tickets</a>
              <a href="#" className="nav-item">Help Center</a>
              <a href="#" className="nav-item">Contact</a>
            </nav>
          </div>
          <div className="header-right">
            <button 
              onClick={() => setShowNewTicketForm(true)}
              className="action-btn primary"
            >
              <Plus size={16} />
              New Ticket
            </button>
            
            {/* Notifications */}
            <div className="notification-container">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`action-btn secondary ${notifications.length > 0 ? 'has-notifications' : ''}`}
              >
                <Bell size={16} />
                {notifications.length > 0 && (
                  <span className="notification-badge">{notifications.length}</span>
                )}
              </button>
              
              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <h4>Recent Updates</h4>
                  </div>
                  {notifications.length > 0 ? (
                    <div className="notification-list">
                      {notifications.map(notif => (
                        <div key={notif.id} className="notification-item">
                          <div className="notification-content">
                            <p className="notification-title">
                              Response to: {notif.tickets?.title}
                            </p>
                            <p className="notification-message">
                              {notif.message.substring(0, 60)}...
                            </p>
                            <span className="notification-time">
                              {formatDate(notif.created_at)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="no-notifications">
                      <p>No recent updates</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="user-menu">
              <div className="user-avatar">
                {user.email.charAt(0).toUpperCase()}
              </div>
              <div className="user-info">
                <h4>{user.user_metadata?.full_name || user.email}</h4>
                <p className="role-badge customer">Customer</p>
              </div>
              <button onClick={handleSignOut} className="action-btn secondary">
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="main-content">
        {error && (
          <div className="alert error">
            <AlertCircle size={20} />
            <span className="alert-text">{error}</span>
            <button onClick={() => setError('')} className="action-btn secondary">
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div className="alert success">
            <Check size={20} />
            <span className="alert-text">{success}</span>
            <button onClick={() => setSuccess('')} className="action-btn secondary">
              <X size={16} />
            </button>
          </div>
        )}

        {/* Compact Stats Row */}
        <div className="compact-stats">
          <div className="compact-stat">
            <div className="stat-icon">
              <Ticket size={16} />
            </div>
            <div className="stat-info">
              <span className="stat-number">{stats.total}</span>
              <span className="stat-label">Total</span>
            </div>
          </div>
          
          <div className="compact-stat urgent">
            <div className="stat-icon">
              <AlertCircle size={16} />
            </div>
            <div className="stat-info">
              <span className="stat-number">{stats.open}</span>
              <span className="stat-label">Open</span>
            </div>
          </div>
          
          <div className="compact-stat progress">
            <div className="stat-icon">
              <Clock size={16} />
            </div>
            <div className="stat-info">
              <span className="stat-number">{stats.inProgress}</span>
              <span className="stat-label">In Progress</span>
            </div>
          </div>
          
          <div className="compact-stat success">
            <div className="stat-icon">
              <CheckCircle2 size={16} />
            </div>
            <div className="stat-info">
              <span className="stat-number">{stats.resolved}</span>
              <span className="stat-label">Resolved</span>
            </div>
          </div>
        </div>

        {/* New Ticket Modal */}
        {showNewTicketForm && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>Create New Support Ticket</h2>
                <button 
                  onClick={() => setShowNewTicketForm(false)}
                  className="action-btn secondary"
                >
                  <X size={16} />
                </button>
              </div>
              
              <form onSubmit={handleCreateTicket} className="ticket-form">
                <div className="form-group">
                  <label>Title</label>
                  <input
                    type="text"
                    value={newTicket.title}
                    onChange={(e) => setNewTicket({...newTicket, title: e.target.value})}
                    placeholder="Brief description of your issue"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={newTicket.category}
                    onChange={(e) => setNewTicket({...newTicket, category: e.target.value})}
                  >
                    <option value="general">General</option>
                    <option value="technical">Technical Issue</option>
                    <option value="billing">Billing</option>
                    <option value="feature-request">Feature Request</option>
                    <option value="bug-report">Bug Report</option>
                    <option value="account">Account Issue</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Priority</label>
                  <select
                    value={newTicket.priority}
                    onChange={(e) => setNewTicket({...newTicket, priority: e.target.value})}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={newTicket.description}
                    onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
                    placeholder="Please provide detailed information about your issue"
                    rows={5}
                    required
                  />
                </div>

                <div className="form-actions">
                  <button 
                    type="button"
                    onClick={() => setShowNewTicketForm(false)}
                    className="action-btn secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="action-btn primary">
                    <Plus size={16} />
                    Create Ticket
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="main-grid">
          {/* Tickets Panel */}
          <div className="tickets-section">
            <div className="section-header">
              <h2 className="section-title">Your Support Tickets</h2>
              <div className="controls">
                <div className="search-wrapper">
                  <Search size={18} className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search your tickets..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                </div>
                
                <button 
                  onClick={() => setShowNewTicketForm(true)}
                  className="action-btn primary"
                >
                  <Plus size={16} />
                  New Ticket
                </button>
              </div>
            </div>

            {filteredTickets.length === 0 ? (
              <div className="empty-state">
                <Ticket size={48} />
                <h3>No tickets found</h3>
                {tickets.length === 0 ? (
                  <>
                    <p>Create your first support ticket to get help from our team.</p>
                    <button 
                      onClick={() => setShowNewTicketForm(true)}
                      className="action-btn primary"
                    >
                      <Plus size={16} />
                      Create First Ticket
                    </button>
                  </>
                ) : (
                  <p>No tickets match your search criteria.</p>
                )}
              </div>
            ) : (
              <div className="ticket-list">
                {filteredTickets.map(ticket => (
                  <div 
                    key={ticket.id} 
                    className={`ticket-card ${selectedTicket?.id === ticket.id ? 'selected' : ''}`}
                    onClick={() => setSelectedTicket(ticket)}
                  >
                    <div className="ticket-header">
                      <div className="ticket-id">
                        <Hash size={14} />
                        #{ticket.id}
                      </div>
                      <div className="ticket-badges">
                        <span className={`badge priority-${ticket.priority}`}>
                          {ticket.priority}
                        </span>
                        <span className={`badge ${getStatusColor(ticket.status)}`}>
                          {getStatusIcon(ticket.status)}
                          {ticket.status.replace('-', ' ')}
                        </span>
                      </div>
                    </div>

                    <h3 className="ticket-title">{ticket.title}</h3>
                    <p className="ticket-description">{ticket.description}</p>

                    <div className="ticket-meta">
                      <span>
                        <Calendar size={12} />
                        Created: {formatDate(ticket.created_at)}
                      </span>
                      <span>
                        Category: {ticket.category}
                      </span>
                      {ticket.responses && ticket.responses.filter(r => r.is_public).length > 0 && (
                        <span>
                          <MessageCircle size={12} />
                          {ticket.responses.filter(r => r.is_public).length} messages
                        </span>
                      )}
                    </div>

                    <div className="ticket-actions">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTicket(ticket);
                        }}
                        className="action-btn secondary small"
                      >
                        <MessageCircle size={14} />
                        View Conversation
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Conversation Panel */}
          {selectedTicket && (
            <div className="conversation-section">
              <div className="conversation-header">
                <div className="conversation-title">
                  <h3>Ticket #{selectedTicket.id}</h3>
                  <p>{selectedTicket.title}</p>
                </div>
                <button 
                  onClick={() => setSelectedTicket(null)}
                  className="close-conversation"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="conversation-content">
                <div className="ticket-summary">
                  <div className="summary-badges">
                    <span className={`badge priority-${selectedTicket.priority}`}>
                      {selectedTicket.priority} priority
                    </span>
                    <span className={`badge ${getStatusColor(selectedTicket.status)}`}>
                      {getStatusIcon(selectedTicket.status)}
                      {selectedTicket.status.replace('-', ' ')}
                    </span>
                  </div>
                  
                  <div className="ticket-info-compact">
                    <p><strong>Created:</strong> {formatDate(selectedTicket.created_at)}</p>
                    <p><strong>Category:</strong> {selectedTicket.category}</p>
                    <p><strong>Last Updated:</strong> {formatDate(selectedTicket.updated_at)}</p>
                  </div>
                </div>

                <div className="original-request">
                  <h4>Your Original Request</h4>
                  <p>{selectedTicket.description}</p>
                </div>

                {/* Conversation History */}
                <div className="conversation-history">
                  <h4>Conversation</h4>
                  <div className="messages">
                    {selectedTicket.responses && selectedTicket.responses.length > 0 ? (
                      selectedTicket.responses
                        .filter(response => response.is_public)
                        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
                        .map((response) => (
                          <div 
                            key={response.id} 
                            className={`message ${response.agent_id ? 'agent-message' : 'customer-message'}`}
                          >
                            <div className="message-avatar">
                              {response.agent_id ? 
                                response.agent_email.charAt(0).toUpperCase() : 
                                user.email.charAt(0).toUpperCase()
                              }
                            </div>
                            <div className="message-content">
                              <div className="message-header">
                                <span className="sender-name">
                                  {response.agent_id ? (
                                    <>
                                      <User size={12} />
                                      Support Team
                                    </>
                                  ) : (
                                    <>
                                      <User size={12} />
                                      You
                                    </>
                                  )}
                                </span>
                                <span className="message-time">
                                  {formatDate(response.created_at)}
                                </span>
                              </div>
                              <p className="message-text">{response.message}</p>
                            </div>
                          </div>
                        ))
                    ) : (
                      <div className="no-messages">
                        <MessageCircle size={32} />
                        <p>No responses yet. Our support team will respond to your ticket soon.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Reply Section - only show if ticket is not resolved */}
                {selectedTicket.status !== 'resolved' ? (
                  <div className="reply-section">
                    <h4>Send Reply</h4>
                    <div className="reply-input">
                      <textarea
                        value={customerReply}
                        onChange={(e) => setCustomerReply(e.target.value)}
                        placeholder="Type your message to our support team..."
                        rows={4}
                        disabled={sendingReply}
                      />
                      
                      <div className="reply-footer">
                        <span className="character-count">
                          {customerReply.length}/1000
                        </span>
                        <button
                          onClick={() => handleSendReply(selectedTicket.id)}
                          className="send-btn"
                          disabled={!customerReply.trim() || sendingReply}
                        >
                          {sendingReply ? (
                            <>
                              <div className="spinner-small" />
                              Sending...
                            </>
                          ) : (
                            <>
                              <Send size={14} />
                              Send Message
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="resolved-notice">
                    <CheckCircle2 size={24} />
                    <div>
                      <h4>Ticket Resolved</h4>
                      <p>This ticket has been marked as resolved. If you need further assistance, please create a new ticket.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default CustomerDashboard;