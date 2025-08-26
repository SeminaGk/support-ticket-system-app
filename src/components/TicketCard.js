import React, { useState } from 'react';
import { Clock, AlertCircle, CheckCircle2, Play, User, Calendar, Tag, Hash } from 'lucide-react';

function TicketCard({ ticket, onStatusUpdate, currentUser }) {
  const [updating, setUpdating] = useState(false);

  const handleStatusUpdate = async (newStatus) => {
    setUpdating(true);
    await onStatusUpdate(ticket.id, newStatus);
    setUpdating(false);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getNextStatusOptions = (currentStatus) => {
    switch (currentStatus) {
      case 'open':
        return [{ value: 'in-progress', label: 'Start Working', icon: Play }];
      case 'in-progress':
        return [{ value: 'resolved', label: 'Mark Resolved', icon: CheckCircle2 }];
      case 'resolved':
        return [{ value: 'open', label: 'Reopen', icon: AlertCircle }];
      default:
        return [];
    }
  };

  return (
    <div className={`ticket-card priority-${ticket.priority}`}>
      <div className="ticket-header">
        <div className="ticket-id">
          <Hash size={16} />
          <span>{ticket.id}</span>
        </div>
        <div>
          <span className={`priority-badge priority-${ticket.priority}`}>
            {ticket.priority}
          </span>
          <span className={`status-badge status-${ticket.status}`}>
            {ticket.status.replace('-', ' ')}
          </span>
        </div>
      </div>

      <h3 className="ticket-title">{ticket.title}</h3>
      <p className="ticket-description">{ticket.description}</p>

      <div className="ticket-meta">
        <span><Tag size={14} /> {ticket.category}</span>
        <span><User size={14} /> {ticket.user_email}</span>
        <span><Calendar size={14} /> Created {formatDate(ticket.created_at)}</span>
      </div>

      {ticket.user_id === currentUser?.id && (
        <div className="ticket-actions">
          {getNextStatusOptions(ticket.status).map((option) => {
            const Icon = option.icon;
            return (
              <button
                key={option.value}
                onClick={() => handleStatusUpdate(option.value)}
                disabled={updating}
                className="action-button"
              >
                {updating ? 'Updating...' : (
                  <>
                    <Icon size={16} />
                    <span>{option.label}</span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default TicketCard;