# Support Ticket System

A full-featured support ticket management system built with React and Supabase. Features role-based access control, real-time updates, and two-way communication between customers and support agents.

## Features

### For Customers

- Create and track support tickets
- Real-time updates on ticket status
- Two-way communication with support agents
- View ticket history and responses
- Priority and category selection

### For Support Agents

- View and manage all customer tickets
- Real-time dashboard with statistics
- Assign tickets and update status
- Send public responses to customers
- Add internal notes for team collaboration
- Analytics with charts and metrics
- Filter and search functionality

### System Features

- Role-based authentication (Customer/Agent/Admin)
- Real-time updates using Supabase subscriptions
- Row Level Security (RLS) for data protection
- Responsive design
- Email notifications (configurable)

## Tech Stack

- **Frontend**: React 18, Lucide React Icons, Recharts
- **Backend**: Supabase (PostgreSQL + Auth + Real-time)
- **Styling**: CSS3 with custom properties
- **State Management**: React Hooks

## Quick Start

### Prerequisites

- Node.js 16+
- Supabase account

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd support-ticket-system
```

2. Install dependencies:

```bash
npm install
# Note: recharts is optional for charts - system works without it
```

3. Create a Supabase project at [supabase.com](https://supabase.com)

4. Create environment variables:

```bash
# Create .env file
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

5. Set up the database:

   - Go to your Supabase SQL Editor
   - Run the SQL schema provided in `/docs/schema.sql`

6. Start the development server:

```bash
npm start
```

## Database Schema

### Tables

- **tickets**: Main ticket storage with status, priority, category
- **ticket_comments**: Internal agent notes
- **ticket_responses**: Public communication between agents and customers

### Key Features

- Row Level Security (RLS) policies
- Real-time subscriptions
- Auto-updating timestamps
- Foreign key relationships

## User Roles

### Customer

- Can create tickets
- Can view own tickets only
- Can reply to tickets
- Can see public agent responses

### Agent

- Can view all tickets
- Can update ticket status
- Can assign tickets
- Can send public responses to customers
- Can add internal notes
- Access to analytics dashboard

### Admin

- All agent permissions
- Can delete tickets and comments
- Full system access

## File Structure

```
src/
├── components/
│   ├── AgentDashboard.js     # Agent interface
│   ├── CustomerDashboard.js  # Customer interface
│   └── Auth.js               # Authentication
├── supabaseClient.js         # Database operations
├── App.js                    # Main app router
└── App.css                   # Styling
```

## Key Functions

### Authentication

- `signUp(email, password, metadata)` - Create new user
- `signIn(email, password)` - User login
- `signOut()` - User logout
- `getUserRole(user)` - Get user's role

### Ticket Management

- `createTicket(ticketData)` - Create new ticket
- `fetchUserTickets(userId)` - Get user's tickets
- `fetchAllTickets()` - Get all tickets (agents only)
- `updateTicketStatus(ticketId, status, agentId)` - Update ticket

### Communication

- `sendTicketResponse(ticketId, message, agentId, isPublic)` - Agent response
- `addCustomerReply(ticketId, message)` - Customer reply
- `addTicketComment(ticketId, comment, agentId)` - Internal note

## Development

### Adding New Features

1. Update database schema in Supabase SQL Editor
2. Add functions to `supabaseClient.js`
3. Update relevant components
4. Test with different user roles

### Security Notes

- All data access is controlled by RLS policies
- Users can only access their own data unless they're agents/admins
- Authentication is handled by Supabase Auth
- Real-time updates are automatically secured

## Deployment

### Vercel/Netlify

1. Connect your Git repository
2. Add environment variables
3. Deploy

### Manual Hosting

1. Run `npm run build`
2. Deploy the `build` folder to your hosting provider
3. Ensure environment variables are set

## Configuration

### Environment Variables

```
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-key
```

### Supabase Setup

1. Create new project
2. Go to Settings → API to get your keys
3. Run the SQL schema in SQL Editor
4. Configure Row Level Security policies
5. Enable Realtime for tables

## Support

For issues or questions:

1. Check the database schema is properly applied
2. Verify environment variables
3. Check browser console for errors
4. Ensure proper user roles are set in auth.users metadata

## License

MIT License - feel free to use for your projects.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

Built with React and Supabase for reliable, scalable customer support.
