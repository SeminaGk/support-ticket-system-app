import React from 'react';
import TicketCard from './TicketCard';
import { Inbox } from 'lucide-react';

function TicketList({ tickets, onStatusUpdate, currentUser }) {
  if (tickets.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <Inbox size={64} />
        </div>
        <h3>No tickets found</h3>
        <p>You haven't created any support tickets yet. Create your first ticket to get started!</p>
      </div>
    );
  }

  return (
    <div className="ticket-list">
      {tickets.map(ticket => (
        <TicketCard
          key={ticket.id}
          ticket={ticket}
          onStatusUpdate={onStatusUpdate}
          currentUser={currentUser}
        />
      ))}
    </div>
  );
}

export default TicketList;