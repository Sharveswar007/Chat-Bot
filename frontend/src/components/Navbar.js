import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get user data from localStorage
  const userData = localStorage.getItem('user');
  const user = userData ? JSON.parse(userData) : null;

  const handleLogout = () => {
    // Clear user data from localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // Navigate to login page
    navigate('/login');
    // Reload the page to reset app state
    window.location.reload();
  };

  return (
    <nav className="navbar">
      <Link to="/chat" className="navbar-brand">
        🤖 AI Chatbot
      </Link>
      <ul className="navbar-nav">
        <li>
          <Link 
            to="/chat" 
            className={`nav-link ${location.pathname === '/chat' ? 'active' : ''}`}
          >
            Chat
          </Link>
        </li>
        <li>
          <Link 
            to="/profile" 
            className={`nav-link ${location.pathname === '/profile' ? 'active' : ''}`}
          >
            Profile
          </Link>
        </li>
        <li>
          <span className="nav-link">Hello, {user?.name || 'User'}</span>
        </li>
        <li>
          <button onClick={handleLogout} className="nav-link" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            Logout
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Navbar;