import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Navigation bar visible on protected pages
// Displays primary navigation links, logged-in user profile with role, and logout action
const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Handles logging out the user and routing them to the login screen
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar no-print">
      <div className="navbar-container">
        <div className="navbar-brand">
          <Link to="/products" className="brand-logo">
            ShopBilling
          </Link>
        </div>

        <div className="navbar-links">
          {user?.role === 'admin' && (
            <Link to="/dashboard" className="nav-link">
              Dashboard
            </Link>
          )}
          <Link to="/products" className="nav-link">
            Products
          </Link>
          <Link to="/new-bill" className="nav-link">
            New Bill
          </Link>
          <Link to="/bills" className="nav-link">
            Bills
          </Link>
        </div>

        <div className="navbar-user">
          {user && (
            <span className="user-badge">
              <strong>{user.name}</strong> ({user.role})
            </span>
          )}
          <button onClick={handleLogout} className="btn-logout">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
