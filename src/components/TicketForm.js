import React, { useState } from 'react';
import { Plus, AlertCircle, FileText, Tag } from 'lucide-react';

function TicketForm({ onSubmit }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    category: 'general'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    try {
      const result = await onSubmit(formData);
      
      if (result.success) {
        setFormData({
          title: '',
          description: '',
          priority: 'medium',
          category: 'general'
        });
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(result.error || 'Failed to create ticket');
      }
    } catch (error) {
      setError('An unexpected error occurred');
    }
    
    setLoading(false);
  };

  return (
    <div className="ticket-form-container">
      <div className="form-header">
        <h2>Create New Ticket</h2>
        <p>Describe your issue and we'll help you resolve it</p>
      </div>

      {error && <div className="alert alert-error"><AlertCircle size={16} />{error}</div>}
      {success && <div className="alert alert-success"><Plus size={16} />Ticket created successfully!</div>}

      <form onSubmit={handleSubmit} className="ticket-form">
        <div className="form-group">
          <label htmlFor="title">
            <FileText size={16} />
            Title *
          </label>
          <input
            id="title"
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
            placeholder="Brief description of your issue"
            required
            disabled={loading}
            maxLength={100}
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">
            <FileText size={16} />
            Description *
          </label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            placeholder="Please provide detailed information about your issue"
            required
            disabled={loading}
            rows={5}
            maxLength={1000}
          />
        </div>

        <div className="form-group">
          <label htmlFor="priority">
            <AlertCircle size={16} />
            Priority
          </label>
          <select
            id="priority"
            value={formData.priority}
            onChange={(e) => setFormData({...formData, priority: e.target.value})}
            disabled={loading}
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="category">
            <Tag size={16} />
            Category
          </label>
          <select
            id="category"
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})}
            disabled={loading}
          >
            <option value="general">General Support</option>
            <option value="technical">Technical Issue</option>
            <option value="billing">Billing Question</option>
            <option value="feature-request">Feature Request</option>
          </select>
        </div>

        <button type="submit" className="submit-button" disabled={loading || !formData.title.trim() || !formData.description.trim()}>
          {loading ? 'Creating Ticket...' : (
            <>
              <Plus size={20} />
              Create Ticket
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export default TicketForm;