import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import SearchPanel from '../Search/SearchPanel';
import './Header.css';


const Header = () => {
  const { user, isAuthenticated, signout } = useAuth();

  return (
    <header className="header">
        <nav className="nav">
          <Link to="/" className="nav-link logo">MovieReview</Link>
          <SearchPanel />
          <div className="auth-container">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="nav-link">{user?.name || 'Profile'}</Link>
              <Link to="/" onClick={signout} className="nav-link">Sign Out</Link>
            </>
          ) : (
            <>
              <Link to="/signin" className="nav-link">Sign In</Link>
              <Link to="/signup" className="nav-link">Sign Up</Link>
            </>
          )}
          </div>
        </nav>
    </header>
  );
};

export default Header; 