import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Chatbot from './components/Chatbot';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import StockInsights from './pages/StockInsights';
import Education from './pages/Education';
import RiskAssessment from './pages/RiskAssessment';
import Login from './pages/Login';
import Register from './pages/Register';
import Landing from './pages/Landing';
import Portfolio from './pages/Portfolio';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [theme, setTheme] = useState(() => {
    const storedTheme = localStorage.getItem('theme');
    // Default to 'light' (Day Mode) as explicitly requested
    return storedTheme === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleLogin = (token) => {
    localStorage.setItem('token', token);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  return (
    <div className="app-container">
      {isAuthenticated && <Sidebar onLogout={handleLogout} theme={theme} toggleTheme={toggleTheme} />}
      
      <main className={isAuthenticated ? "main-content" : "w-full min-h-screen"}>
        <Routes>
          <Route path="/" element={<Landing isAuthenticated={isAuthenticated} onLogout={handleLogout} />} />
          <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />} />
          <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Register />} />
          
          <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/profile" element={isAuthenticated ? <Profile /> : <Navigate to="/login" />} />
          <Route path="/portfolio" element={isAuthenticated ? <Portfolio /> : <Navigate to="/login" />} />
          <Route path="/stocks" element={isAuthenticated ? <StockInsights /> : <Navigate to="/login" />} />
          <Route path="/education" element={isAuthenticated ? <Education /> : <Navigate to="/login" />} />
          <Route path="/risk-assessment" element={isAuthenticated ? <RiskAssessment /> : <Navigate to="/login" />} />
        </Routes>
      </main>

      {isAuthenticated && <Chatbot />}
    </div>
  );
}

export default App;
