import React, { useState, useEffect } from 'react';
import { 
  fetchAllTickets, 
  updateTicketStatus, 
  addTicketComment, 
  sendTicketResponse,
  subscribeToTickets, 
  signOut,
  supabase
} from '../supabaseClient';
import { 
  Shield, 
  Ticket, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  MessageCircle, 
  User, 
  Calendar, 
  Hash, 
  Play, 
  LogOut,
  Bell,
  Settings,
  AlertTriangle,
  X,
  Send,
  Eye,
  EyeOff,
  Check
} from 'lucide-react';

function AgentDashboard({ user }) {
  const [tickets, setTickets] = useState([]);
  const [filteredTickets, setFilteredTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [searchTerm, setSearchTerm] = useState('');
  const [customerResponse, setCustomerResponse] = useState('');
  const [responseType, setResponseType] = useState('public');
  const [sendingResponse, setSendingResponse] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    loadTickets();
    loadNotifications();
    
    const subscription = subscribeToTickets(() => {
      loadTickets();
      loadNotifications();
    });

    return () => {
      if (subscription && subscription.unsubscribe) {
        subscription.unsubscribe();
      }
    };
  }, []);

  useEffect(() => {
    filterAndSortTickets();
  }, [tickets, filter, sortBy, searchTerm]);

  const loadTickets = async () => {
    try {
      const { data, error } = await fetchAllTickets();
      if (error) throw error;
      setTickets(data || []);
    } catch (error) {
      setError('Failed to load tickets: ' + error.message);
    }
    setLoading(false);
  };

  const loadNotifications = async () => {
    try {
      if (!supabase) return;
      
      const { data, error } = await supabase
        .from('ticket_responses')
        .select(`
          id,
          message,
          created_at,
          ticket_id,
          agent_email,
          tickets:ticket_id(title, user_email)
        `)
        .is('agent_id', null)
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false })
        .limit(5);

      if (!error && data) {
        setNotifications(data);
      }
    } catch (error) {
      console.error('Failed to load notifications:', error);
    }
  };

  const filterAndSortTickets = () => {
    let filtered = [...tickets];

    if (filter !== 'all') {
      filtered = filtered.filter(ticket => ticket.status === filter);
    }

    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(ticket =>
        ticket.title?.toLowerCase().includes(searchLower) ||
        ticket.description?.toLowerCase().includes(searchLower) ||
        ticket.user_email?.toLowerCase().includes(searchLower)
      );
    }

    filtered.sort((a, b) => {
      if (sortBy === 'created_at') {
        return new Date(b.created_at) - new Date(a.created_at);
      } else if (sortBy === 'priority') {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
      } else if (sortBy === 'status') {
        return (a.status || '').localeCompare(b.status || '');
      }
      return 0;
    });

    setFilteredTickets(filtered);
  };

  const handleStatusUpdate = async (ticketId, newStatus) => {
    try {
      const { error } = await updateTicketStatus(ticketId, newStatus, user.id);
      if (error) throw error;

      const updatedTickets = tickets.map(ticket => 
        ticket.id === ticketId 
          ? { 
              ...ticket, 
              status: newStatus, 
              assigned_to: newStatus === 'in-progress' ? user.id : ticket.assigned_to,
              updated_at: new Date().toISOString() 
            }
          : ticket
      );
      
      setTickets(updatedTickets);

      if (selectedTicket?.id === ticketId) {
        const updatedTicket = updatedTickets.find(t => t.id === ticketId);
        if (updatedTicket) {
          setSelectedTicket(updatedTicket);
        }
      }
      
      setSuccess('Ticket status updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError('Failed to update ticket: ' + error.message);
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleSendResponse = async (ticketId) => {
    if (!customerResponse.trim()) return;

    setSendingResponse(true);
    try {
      const isPublic = responseType === 'public';
      
      if (isPublic) {
        const { error } = await sendTicketResponse(ticketId, customerResponse, user.id, true);
        if (error) throw error;
      } else {
        const { error } = await addTicketComment(ticketId, customerResponse, user.id);
        if (error) throw error;
      }

      setCustomerResponse('');
      setSuccess('Message sent successfully!');
      setTimeout(() => setSuccess(''), 3000);
      
      // Refresh data
      await loadTickets();
      
      // Update selected ticket
      const { data: updatedTickets } = await fetchAllTickets();
      if (updatedTickets) {
        const updatedTicket = updatedTickets.find(t => t.id === ticketId);
        if (updatedTicket) {
          setSelectedTicket(updatedTicket);
        }
      }
    } catch (error) {
      setError('Failed to send response: ' + error.message);
      setTimeout(() => setError(''), 5000);
    }
    setSendingResponse(false);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid date';
    }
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

  const getNextStatusOptions = (currentStatus) => {
    switch (currentStatus) {
      case 'open':
        return [{ value: 'in-progress', label: 'Start Working', icon: Play, color: 'warning' }];
      case 'in-progress':
        return [{ value: 'resolved', label: 'Mark Resolved', icon: CheckCircle2, color: 'success' }];
      case 'resolved':
        return [{ value: 'in-progress', label: 'Reopen', icon: Play, color: 'warning' }];
      default:
        return [];
    }
  };

  // Safe statistics calculations
  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'open').length,
    inProgress: tickets.filter(t => t.status === 'in-progress').length,
    resolved: tickets.filter(t => t.status === 'resolved').length,
    myTickets: tickets.filter(t => t.assigned_to === user.id).length,
    highPriority: tickets.filter(t => t.priority === 'high' && t.status !== 'resolved').length
  };

  // Safe data for analytics charts
  const statusData = [
    { name: 'Open', value: stats.open, color: '#f59e0b' },
    { name: 'In Progress', value: stats.inProgress, color: '#3b82f6' },
    { name: 'Resolved', value: stats.resolved, color: '#10b981' }
  ].filter(item => item.value > 0);

  const priorityData = [
    { name: 'High', count: tickets.filter(t => t.priority === 'high').length },
    { name: 'Medium', count: tickets.filter(t => t.priority === 'medium').length },
    { name: 'Low', count: tickets.filter(t => t.priority === 'low').length }
  ].filter(item => item.count > 0);

  const categoryData = [
    { name: 'Technical', count: tickets.filter(t => t.category === 'technical').length },
    { name: 'Billing', count: tickets.filter(t => t.category === 'billing').length },
    { name: 'General', count: tickets.filter(t => t.category === 'general').length },
    { name: 'Feature Request', count: tickets.filter(t => t.category === 'feature-request').length },
    { name: 'Bug Report', count: tickets.filter(t => t.category === 'bug-report').length }
  ].filter(item => item.count > 0);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading support dashboard...</p>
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
              <a href="#" className="nav-item active">All Tickets</a>
              <button 
                onClick={() => setShowAnalytics(true)}
                className="nav-item"
                type="button"
              >
                Analytics
              </button>
              <a href="#" className="nav-item">Knowledge Base</a>
            </nav>
          </div>
          <div className="header-right">
            {/* Notifications */}
            <div className="notification-container">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`action-btn secondary ${notifications.length > 0 ? 'has-notifications' : ''}`}
                type="button"
              >
                <Bell size={16} />
                {notifications.length > 0 && (
                  <span className="notification-badge">{notifications.length}</span>
                )}
              </button>
              
              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <h4>New Customer Messages</h4>
                  </div>
                  {notifications.length > 0 ? (
                    <div className="notification-list">
                      {notifications.map(notif => (
                        <div key={notif.id} className="notification-item">
                          <div className="notification-content">
                            <p className="notification-title">
                              Message on: {notif.tickets?.title || 'Unknown Ticket'}
                            </p>
                            <p className="notification-message">
                              From: {notif.tickets?.user_email || 'Unknown User'}
                            </p>
                            <p className="notification-preview">
                              {(notif.message || '').substring(0, 50)}...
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
                      <p>No new messages</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button className="action-btn secondary" type="button">
              <Settings size={16} />
            </button>
            <div className="user-menu">
              <div className="user-avatar">
                {(user.email || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="user-info">
                <h4>{user.user_metadata?.full_name || user.email || 'Agent'}</h4>
                <p className="role-badge agent">Support Agent</p>
              </div>
              <button onClick={handleSignOut} className="action-btn secondary" type="button">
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
            <button 
              onClick={() => setError('')} 
              className="action-btn secondary"
              type="button"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div className="alert success">
            <Check size={20} />
            <span className="alert-text">{success}</span>
            <button 
              onClick={() => setSuccess('')} 
              className="action-btn secondary"
              type="button"
            >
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
          
          <div className="compact-stat">
            <div className="stat-icon">
              <User size={16} />
            </div>
            <div className="stat-info">
              <span className="stat-number">{stats.myTickets}</span>
              <span className="stat-label">My Tickets</span>
            </div>
          </div>
          
          <div className="compact-stat warning">
            <div className="stat-icon">
              <AlertTriangle size={16} />
            </div>
            <div className="stat-info">
              <span className="stat-number">{stats.highPriority}</span>
              <span className="stat-label">High Priority</span>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="main-grid">
          {/* Tickets Panel */}
          <div className="tickets-section">
            <div className="section-header">
              <h2 className="section-title">Support Tickets</h2>
              <div className="controls">
                <div className="search-wrapper">
                  <Search size={18} className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search tickets..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                </div>
                
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="control-select"
                >
                  <option value="all">All Status</option>
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="control-select"
                >
                  <option value="created_at">Sort by Date</option>
                  <option value="priority">Sort by Priority</option>
                  <option value="status">Sort by Status</option>
                </select>
              </div>
            </div>

            {filteredTickets.length === 0 ? (
              <div className="empty-state">
                <Ticket size={48} />
                <h3>No tickets found</h3>
                <p>No tickets match your current filters.</p>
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
                        <span className={`badge priority-${ticket.priority || 'medium'}`}>
                          {ticket.priority || 'medium'}
                        </span>
                        <span className={`badge status-${ticket.status || 'open'}`}>
                          {getStatusIcon(ticket.status)}
                          {(ticket.status || 'open').replace('-', ' ')}
                        </span>
                      </div>
                    </div>

                    <h3 className="ticket-title">{ticket.title || 'Untitled Ticket'}</h3>
                    <p className="ticket-description">
                      {ticket.description || 'No description available'}
                    </p>

                    <div className="ticket-meta">
                      <span>
                        <User size={12} />
                        {ticket.user_email || 'Unknown User'}
                      </span>
                      <span>
                        <Calendar size={12} />
                        {formatDate(ticket.created_at)}
                      </span>
                    </div>

                    <div className="ticket-actions">
                      {getNextStatusOptions(ticket.status).map((option) => {
                        const Icon = option.icon;
                        return (
                          <button
                            key={option.value}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStatusUpdate(ticket.id, option.value);
                            }}
                            className={`action-btn ${option.color === 'success' ? 'primary' : 'secondary'} small`}
                            type="button"
                          >
                            <Icon size={14} />
                            {option.label}
                          </button>
                        );
                      })}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTicket(ticket);
                        }}
                        className="action-btn secondary small"
                        type="button"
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
                  <p>{selectedTicket.title || 'Untitled Ticket'}</p>
                </div>
                <button 
                  onClick={() => setSelectedTicket(null)}
                  className="close-conversation"
                  type="button"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="conversation-content">
                <div className="ticket-summary">
                  <div className="summary-badges">
                    <span className={`badge priority-${selectedTicket.priority || 'medium'}`}>
                      {selectedTicket.priority || 'medium'} priority
                    </span>
                    <span className={`badge status-${selectedTicket.status || 'open'}`}>
                      {getStatusIcon(selectedTicket.status)}
                      {(selectedTicket.status || 'open').replace('-', ' ')}
                    </span>
                  </div>
                  
                  <div className="customer-info">
                    <div className="customer-avatar">
                      {(selectedTicket.user_email || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div className="customer-details">
                      <p><strong>{selectedTicket.user_email || 'Unknown User'}</strong></p>
                      <p className="customer-meta">Created {formatDate(selectedTicket.created_at)}</p>
                    </div>
                  </div>
                </div>

                <div className="original-request">
                  <h4>Original Request</h4>
                  <p>{selectedTicket.description || 'No description available'}</p>
                </div>

                {/* Modern Conversation */}
                <div className="conversation-history">
                  <h4>Conversation</h4>
                  <div className="messages">
                    {[
                      ...(selectedTicket.responses?.map(response => ({
                        ...response,
                        type: response.agent_id ? 'agent_response' : 'customer_response'
                      })) || []),
                      ...(selectedTicket.comments?.map(comment => ({
                        ...comment,
                        type: 'internal_comment',
                        message: comment.comment
                      })) || [])
                    ]
                      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
                      .map((item) => (
                        <div key={`${item.type}-${item.id}`} className={`message ${
                          item.type === 'customer_response' ? 'customer-message' : 
                          item.type === 'agent_response' ? (item.is_public ? 'agent-message' : 'internal-message') : 
                          'internal-message'
                        }`}>
                          <div className="message-avatar">
                            {item.type === 'customer_response' ? 
                              (selectedTicket.user_email || 'U').charAt(0).toUpperCase() :
                              (item.agent_email || 'A').charAt(0).toUpperCase()
                            }
                          </div>
                          <div className="message-content">
                            <div className="message-header">
                              <span className="sender-name">
                                {item.type === 'customer_response' ? (
                                  <>
                                    <User size={12} />
                                    Customer
                                  </>
                                ) : item.type === 'agent_response' ? (
                                  item.is_public ? (
                                    <>
                                      <Eye size={12} />
                                      Agent (Public)
                                    </>
                                  ) : (
                                    <>
                                      <EyeOff size={12} />
                                      Agent (Internal)
                                    </>
                                  )
                                ) : (
                                  <>
                                    <MessageCircle size={12} />
                                    Internal Note
                                  </>
                                )}
                              </span>
                              <span className="message-time">
                                {formatDate(item.created_at)}
                              </span>
                            </div>
                            <p className="message-text">{item.message || 'No message content'}</p>
                          </div>
                        </div>
                      ))}
                    
                    {(!selectedTicket.responses || selectedTicket.responses.length === 0) && 
                     (!selectedTicket.comments || selectedTicket.comments.length === 0) && (
                      <div className="no-messages">
                        <MessageCircle size={32} />
                        <p>No conversation yet. Start by responding to the customer.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Response Section */}
                <div className="response-section">
                  <div className="response-type-tabs">
                    <button
                      onClick={() => setResponseType('public')}
                      className={`response-tab ${responseType === 'public' ? 'active' : ''}`}
                      type="button"
                    >
                      <Eye size={14} />
                      Public Response
                    </button>
                    <button
                      onClick={() => setResponseType('internal')}
                      className={`response-tab ${responseType === 'internal' ? 'active' : ''}`}
                      type="button"
                    >
                      <EyeOff size={14} />
                      Internal Note
                    </button>
                  </div>
                  
                  <div className="response-input">
                    <textarea
                      value={customerResponse}
                      onChange={(e) => setCustomerResponse(e.target.value)}
                      placeholder={
                        responseType === 'public' 
                          ? "Type your response to the customer..." 
                          : "Add an internal note for your team..."
                      }
                      rows={4}
                      disabled={sendingResponse}
                      maxLength={2000}
                    />
                    
                    <div className="response-footer">
                      <span className="character-count">
                        {customerResponse.length}/2000
                      </span>
                      <button
                        onClick={() => handleSendResponse(selectedTicket.id)}
                        className="send-btn"
                        disabled={!customerResponse.trim() || sendingResponse}
                        type="button"
                      >
                        {sendingResponse ? (
                          <>
                            <div className="spinner-small" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send size={14} />
                            {responseType === 'public' ? 'Send Response' : 'Add Note'}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Full-Page Analytics Overlay */}
        {showAnalytics && (
          <div className="analytics-overlay" onClick={(e) => {
            if (e.target === e.currentTarget) setShowAnalytics(false);
          }}>
            <div className="analytics-content">
              <div className="analytics-header">
                <h1>Analytics Dashboard</h1>
                <button 
                  onClick={() => setShowAnalytics(false)}
                  className="close-analytics"
                  type="button"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="analytics-grid">
                <div className="analytics-card">
                  <h3>Tickets by Status</h3>
                  <div className="chart">
                    {statusData.length > 0 ? statusData.map(item => (
                      <div key={item.name} className="chart-bar">
                        <div className="bar-label">{item.name}</div>
                        <div className="bar-container">
                          <div 
                            className="bar-fill" 
                            style={{ 
                              width: statusData.length > 0 ? `${(item.value / Math.max(...statusData.map(d => d.value))) * 100}%` : '0%',
                              backgroundColor: item.color 
                            }}
                          />
                          <span className="bar-value">{item.value}</span>
                        </div>
                      </div>
                    )) : (
                      <p>No status data available</p>
                    )}
                  </div>
                </div>

                <div className="analytics-card">
                  <h3>Tickets by Priority</h3>
                  <div className="chart">
                    {priorityData.length > 0 ? priorityData.map(item => (
                      <div key={item.name} className="chart-bar">
                        <div className="bar-label">{item.name}</div>
                        <div className="bar-container">
                          <div 
                            className="bar-fill" 
                            style={{ 
                              width: priorityData.length > 0 ? `${(item.count / Math.max(...priorityData.map(d => d.count))) * 100}%` : '0%',
                              backgroundColor: '#3b82f6'
                            }}
                          />
                          <span className="bar-value">{item.count}</span>
                        </div>
                      </div>
                    )) : (
                      <p>No priority data available</p>
                    )}
                  </div>
                </div>

                <div className="analytics-card">
                  <h3>Tickets by Category</h3>
                  <div className="chart">
                    {categoryData.length > 0 ? categoryData.map(item => (
                      <div key={item.name} className="chart-bar">
                        <div className="bar-label">{item.name}</div>
                        <div className="bar-container">
                          <div 
                            className="bar-fill" 
                            style={{ 
                              width: categoryData.length > 0 ? `${(item.count / Math.max(...categoryData.map(d => d.count))) * 100}%` : '0%',
                              backgroundColor: '#10b981'
                            }}
                          />
                          <span className="bar-value">{item.count}</span>
                        </div>
                      </div>
                    )) : (
                      <p>No category data available</p>
                    )}
                  </div>
                </div>

                <div className="analytics-card metrics">
                  <h3>Performance Metrics</h3>
                  <div className="metrics-list">
                    <div className="metric-item">
                      <span className="metric-label">Resolution Rate</span>
                      <span className="metric-value">
                        {stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0}%
                      </span>
                    </div>
                    <div className="metric-item">
                      <span className="metric-label">Response Rate</span>
                      <span className="metric-value">
                        {tickets.filter(t => t.responses && t.responses.length > 0).length}
                      </span>
                    </div>
                    <div className="metric-item">
                      <span className="metric-label">Active Agents</span>
                      <span className="metric-value">
                        {new Set(tickets.filter(t => t.assigned_to).map(t => t.assigned_to)).size}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default AgentDashboard;