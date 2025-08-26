import React, { useState } from 'react';
import { signIn, signUp } from '../supabaseClient';
import { User, Mail, Lock, UserPlus, Shield } from 'lucide-react';

function Auth() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('customer');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { data, error } = isSignUp 
        ? await signUp(email, password, { 
            full_name: fullName,
            role: role,
            display_name: fullName
          })
        : await signIn(email, password);

      if (error) throw error;

      if (isSignUp && !error) {
        setMessage('Account created successfully! You can now sign in.');
        setIsSignUp(false);
        setEmail('');
        setPassword('');
        setFullName('');
      }
    } catch (error) {
      setError(error.message);
    }
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-background">
        <div className="auth-card">
          <div className="auth-header">
            <div className="logo">
              <Shield size={32} className="logo-icon" />
              <span className="logo-text">SupportDesk</span>
            </div>
            <div className="auth-tabs">
              <button 
                className={`tab ${!isSignUp ? 'active' : ''}`}
                onClick={() => setIsSignUp(false)}
                type="button"
              >
                Sign In
              </button>
              <button 
                className={`tab ${isSignUp ? 'active' : ''}`}
                onClick={() => setIsSignUp(true)}
                type="button"
              >
                Sign Up
              </button>
            </div>
          </div>

          <form onSubmit={handleAuth} className="auth-form">
            {error && (
              <div className="alert error">
                <span className="alert-text">{error}</span>
              </div>
            )}

            {message && (
              <div className="alert success">
                <span className="alert-text">{message}</span>
              </div>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <div className="input-wrapper">
                <Mail size={20} className="input-icon" />
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-wrapper">
                <Lock size={20} className="input-icon" />
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  minLength={6}
                />
              </div>
            </div>

            {isSignUp && (
              <>
                <div className="form-group">
                  <label>Full Name</label>
                  <div className="input-wrapper">
                    <User size={20} className="input-icon" />
                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Account Type</label>
                  <div className="role-selector">
                    <div 
                      className={`role-option ${role === 'customer' ? 'selected' : ''}`}
                      onClick={() => setRole('customer')}
                    >
                      <User size={24} />
                      <div>
                        <h4>Customer</h4>
                        <p>Submit and track support tickets</p>
                      </div>
                    </div>
                    <div 
                      className={`role-option ${role === 'agent' ? 'selected' : ''}`}
                      onClick={() => setRole('agent')}
                    >
                      <Shield size={24} />
                      <div>
                        <h4>Support Agent</h4>
                        <p>Manage and resolve tickets</p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? (
                <>
                  <div className="spinner" />
                  Processing...
                </>
              ) : (
                <>
                  {isSignUp ? (
                    <>
                      <UserPlus size={20} />
                      Create Account
                    </>
                  ) : (
                    <>
                      <Lock size={20} />
                      Sign In
                    </>
                  )}
                </>
              )}
            </button>

            {/* {!isSignUp && (
              <div className="demo-accounts">
                <p className="demo-title">Demo Accounts:</p>
                <div className="demo-buttons">
                  <button
                    type="button"
                    className="demo-btn customer"
                    onClick={() => {
                      setEmail('customer@demo.com');
                      setPassword('demo123');
                    }}
                  >
                    Customer Demo
                  </button>
                  <button
                    type="button"
                    className="demo-btn agent"
                    onClick={() => {
                      setEmail('agent@demo.com');
                      setPassword('demo123');
                    }}
                  >
                    Agent Demo
                  </button>
                </div>
              </div>
            )} */}
          </form>
        </div>
      </div>
    </div>
  );
}

export default Auth;