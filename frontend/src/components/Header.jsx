import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';

const Header = ({ isAuthenticated, onLogout }) => {
  return (
    <header className="saas-header">
      <Link to="/" className="flex items-center gap-2" style={{ textDecoration: 'none' }}>
        <TrendingUp className="text-primary" size={28} />
        <h2 className="text-primary" style={{ margin: 0 }}>FinGuide</h2>
      </Link>
      <nav className="saas-nav-links hidden-mobile">
        <a href="/#features">Features</a>
        <a href="/#testimonials">Testimonials</a>
        <a href="/#security">Security</a>
      </nav>
      <div className="flex gap-3 items-center">
        {isAuthenticated ? (
          <>
            <Link to="/dashboard" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>Go to Dashboard</Link>
            <button onClick={onLogout} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.9rem', cursor: 'pointer' }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>Login</Link>
            <Link to="/register" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>Get Started</Link>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
