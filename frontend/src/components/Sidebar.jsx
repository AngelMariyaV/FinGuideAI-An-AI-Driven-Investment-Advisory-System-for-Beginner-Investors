import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, TrendingUp, BookOpen, ShieldAlert, LogOut, User, PieChart as PieChartIcon, Sun, Moon } from 'lucide-react';

const Sidebar = ({ onLogout, theme, toggleTheme }) => {
  return (
    <aside className="sidebar animate-fade-in">
      <div className="mb-4">
        <h2 className="text-primary" style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>FinGuide</h2>
      </div>
      
      <nav style={{ flex: 1 }}>
        <NavLink to="/dashboard" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <LayoutDashboard size={20} />
          <span>Overview</span>
        </NavLink>
        <NavLink to="/profile" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <User size={20} />
          <span>Profile</span>
        </NavLink>
        <NavLink to="/portfolio" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <PieChartIcon size={20} />
          <span>Portfolio</span>
        </NavLink>
        <NavLink to="/stocks" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <TrendingUp size={20} />
          <span>Stock Insights</span>
        </NavLink>
        <NavLink to="/education" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <BookOpen size={20} />
          <span>Learn</span>
        </NavLink>
        <NavLink to="/risk-assessment" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <ShieldAlert size={20} />
          <span>Risk Assessment</span>
        </NavLink>
      </nav>

      <div style={{ marginTop: 'auto' }}>
        <button onClick={toggleTheme} className="nav-link" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', marginBottom: '8px' }}>
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          <span>{theme === 'light' ? 'Night Mode' : 'Day Mode'}</span>
        </button>
        <button onClick={onLogout} className="nav-link" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
