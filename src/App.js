import React, { useState, useEffect } from 'react';
import { supabase, getUserRole, isAgent } from './supabaseClient';
import Auth from './components/Auth';
import CustomerDashboard from './components/CustomerDashboard';
import AgentDashboard from './components/AgentDashboard';
import './App.css';

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  // No session - show auth
  if (!session) {
    return <Auth />;
  }

  // Check user role and render appropriate dashboard
  const userRole = getUserRole(session.user);
  
  if (isAgent(session.user)) {
    return <AgentDashboard user={session.user} />;
  } else {
    return <CustomerDashboard user={session.user} />;
  }
}

export default App;