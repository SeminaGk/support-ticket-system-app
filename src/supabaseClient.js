import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Authentication helpers
export const signUp = async (email, password, metadata = {}) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: metadata
    }
  });
  return { data, error };
};

export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

// Get current user session
export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

// Get session
export const getSession = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
};

// Listen for auth changes
export const onAuthStateChange = (callback) => {
  return supabase.auth.onAuthStateChange(callback);
};

// Ticket operations for customers
export const createTicket = async (ticketData) => {
  const { data, error } = await supabase
    .from('tickets')
    .insert([ticketData])
    .select();
  return { data, error };
};

export const fetchUserTickets = async (userId) => {
  const { data, error } = await supabase
    .from('tickets')
    .select(`
      *,
      responses:ticket_responses(
        id,
        message,
        agent_id,
        agent_email,
        created_at,
        is_public
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return { data, error };
};

export const updateTicket = async (ticketId, updateData) => {
  const { data, error } = await supabase
    .from('tickets')
    .update({ 
      ...updateData, 
      updated_at: new Date().toISOString() 
    })
    .eq('id', ticketId)
    .select();
  return { data, error };
};

// Customer can reply to ticket
export const addCustomerReply = async (ticketId, message) => {
  const { data: userData } = await supabase.auth.getUser();
  
  const { data, error } = await supabase
    .from('ticket_responses')
    .insert([{
      ticket_id: ticketId,
      message: message,
      agent_id: null, // null for customer messages
      agent_email: userData.user?.email,
      is_public: true // customer messages are always public
    }])
    .select();
  return { data, error };
};

// Ticket operations for agents
export const fetchAllTickets = async () => {
  const { data, error } = await supabase
    .from('tickets')
    .select(`
      *,
      comments:ticket_comments(
        id,
        comment,
        created_at,
        agent_id,
        agent_email
      ),
      responses:ticket_responses(
        id,
        message,
        agent_id,
        agent_email,
        is_public,
        created_at
      )
    `)
    .order('created_at', { ascending: false });
  return { data, error };
};

export const updateTicketStatus = async (ticketId, newStatus, agentId) => {
  const updateData = {
    status: newStatus,
    updated_at: new Date().toISOString()
  };

  // If moving to in-progress, assign the ticket to the agent
  if (newStatus === 'in-progress' && agentId) {
    updateData.assigned_to = agentId;
  }

  const { data, error } = await supabase
    .from('tickets')
    .update(updateData)
    .eq('id', ticketId)
    .select();
  return { data, error };
};

export const assignTicket = async (ticketId, agentId) => {
  const { data, error } = await supabase
    .from('tickets')
    .update({ 
      assigned_to: agentId,
      updated_at: new Date().toISOString()
    })
    .eq('id', ticketId)
    .select();
  return { data, error };
};

export const addTicketComment = async (ticketId, comment, agentId) => {
  const { data: userData } = await supabase.auth.getUser();
  
  const { data, error } = await supabase
    .from('ticket_comments')
    .insert([{
      ticket_id: ticketId,
      comment: comment,
      agent_id: agentId,
      agent_email: userData.user?.email
    }])
    .select();
  return { data, error };
};

// Send response to customer (public message)
export const sendTicketResponse = async (ticketId, message, agentId, isPublic = true) => {
  const { data: userData } = await supabase.auth.getUser();
  
  const { data, error } = await supabase
    .from('ticket_responses')
    .insert([{
      ticket_id: ticketId,
      message: message,
      agent_id: agentId,
      agent_email: userData.user?.email,
      is_public: isPublic
    }])
    .select();
  return { data, error };
};

// Fetch ticket responses
export const fetchTicketResponses = async (ticketId) => {
  const { data, error } = await supabase
    .from('ticket_responses')
    .select('*')
    .eq('ticket_id', ticketId)
    .eq('is_public', true)
    .order('created_at', { ascending: true });
  return { data, error };
};

// Get notifications for user
export const getNotifications = async (userId, isAgent = false) => {
  let query = supabase
    .from('ticket_responses')
    .select(`
      id,
      message,
      created_at,
      ticket_id,
      agent_id,
      tickets:ticket_id(title, user_email)
    `)
    .order('created_at', { ascending: false })
    .limit(10);

  if (isAgent) {
    // Agent gets notifications for customer replies (where agent_id is null)
    query = query.is('agent_id', null);
  } else {
    // Customer gets notifications for agent responses
    query = query
      .not('agent_id', 'is', null)
      .in('ticket_id', 
        await supabase
          .from('tickets')
          .select('id')
          .eq('user_id', userId)
          .then(result => result.data?.map(t => t.id) || [])
      );
  }

  return await query;
};

// Real-time subscription helper
export const subscribeToTickets = (callback) => {
  const subscription = supabase
    .channel('tickets')
    .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'tickets' },
        callback
    )
    .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'ticket_responses' },
        callback
    )
    .subscribe();
  
  return subscription;
};

// Helper to get user role
export const getUserRole = (user) => {
  return user?.user_metadata?.role || 'customer';
};

// Check if user is agent/admin
export const isAgent = (user) => {
  const role = getUserRole(user);
  return role === 'agent' || role === 'admin';
};