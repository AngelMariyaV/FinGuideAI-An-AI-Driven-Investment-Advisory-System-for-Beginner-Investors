import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/Header';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://127.0.0.1:5000/api/auth/login', { username, password });
      onLogin(res.data.access_token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div 
      className="flex items-center justify-center" 
      style={{ minHeight: '100vh', width: '100vw', position: 'absolute', top: 0, left: 0, backgroundColor: 'var(--bg-dark)' }}
    >
      <Header />
      <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '400px', margin: 'auto' }}>
        <h2 className="text-center mb-3 text-primary">FinGuide Login</h2>
        {error && <div className="text-danger mb-2 text-center text-sm">{error}</div>}
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="form-group" style={{ marginBottom: '10px' }}>
            <label>Username</label>
            <input 
              type="text" 
              className="form-control" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required 
            />
          </div>
          <div className="form-group" style={{ marginBottom: '10px' }}>
            <label>Password</label>
            <input 
              type="password" 
              className="form-control" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>

          <div className="flex justify-center mt-2">
            <button type="submit" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>Login</button>
          </div>
        </form>
        
        <p className="text-center text-muted mt-4" style={{ marginTop: '20px', fontSize: '0.9rem' }}>
          Don't have an account? <Link to="/register" className="text-primary">Sign up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
