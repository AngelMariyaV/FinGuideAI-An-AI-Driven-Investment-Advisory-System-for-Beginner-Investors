import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { User, Shield, Target, Clock, Check } from 'lucide-react';

const Profile = () => {
  const [profile, setProfile] = useState({
    name: '',
    age: '',
    investing_experience: 'Beginner',
    risk_profile: 'Medium',
    investment_goals: '',
    investment_horizon: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://127.0.0.1:5000/api/user/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProfile({
          name: res.data.name || '',
          age: res.data.age || '',
          investing_experience: res.data.investing_experience || 'Beginner',
          risk_profile: res.data.risk_profile || 'Medium',
          investment_goals: res.data.investment_goals || '',
          investment_horizon: res.data.investment_horizon || ''
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleGoalToggle = (goal) => {
    let goalsList = profile.investment_goals ? profile.investment_goals.split(',').filter(g => g !== '') : [];
    if (goalsList.includes(goal)) {
      goalsList = goalsList.filter(g => g !== goal);
    } else {
      goalsList.push(goal);
    }
    handleChange('investment_goals', goalsList.join(','));
  };

  const saveProfile = async () => {
    setSaving(true);
    setMessage('');
    try {
      const token = localStorage.getItem('token');
      // Sanitize age to be an integer or null
      const sanitizedProfile = {
        ...profile,
        age: profile.age === '' ? null : parseInt(profile.age)
      };
      
      const res = await axios.post('http://127.0.0.1:5000/api/user/update', sanitizedProfile, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Profile saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Save error:', err.response?.data || err.message);
      setMessage(err.response?.data?.error || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center mt-5">Loading profile...</div>;

  const goals = ['Emergency fund', 'Home purchase', 'Retirement', "Children's education", 'Long-term wealth building', 'Passive income'];
  const horizons = ['< 1 year', '1-3 years', '3-5 years', '5-10 years', '10-20 years', '20+ years'];

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '100px', maxWidth: '1200px', margin: '0 auto', padding: '0 40px' }}>
      
      <div className="flex flex-wrap justify-between items-center mb-16 gap-6" style={{ marginTop: '60px' }}>
        <div>
          <h1 className="mb-4" style={{ fontSize: '3.2rem', fontWeight: '800', letterSpacing: '-1.5px' }}>Your <span className="text-primary" style={{ fontStyle: 'italic', fontWeight: '400' }}>Profile</span></h1>
          <p className="text-muted" style={{ fontSize: '1.1rem', maxWidth: '600px', lineHeight: '1.6' }}>Set your details so FinGuide Assistant can personalise every response and investment suggestion for you.</p>
        </div>
        <div className="flex items-center gap-4">
          {message && <span className="text-accent font-semibold animate-fade-in">{message}</span>}
          <button 
            className="btn btn-primary" 
            onClick={saveProfile} 
            disabled={saving}
            style={{ padding: '16px 40px', fontSize: '1.1rem', fontWeight: '700', borderRadius: '12px', background: '#f59e0b', color: '#000', borderColor: '#f59e0b' }}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gap: '40px' }}>
        {/* Personal Details */}
        <div className="glass-panel flex flex-col gap-6" style={{ padding: '32px' }}>
          <div className="flex items-center gap-3 mb-4">
            <User className="text-primary" size={24} />
            <h3 style={{ margin: 0, fontSize: '1.4rem' }}>Personal Details</h3>
          </div>
          
          <div className="form-group">
            <label className="text-xs text-muted mb-2 block font-bold uppercase tracking-widest">Full Name</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. Rahul, Priya..."
              value={profile.name}
              onChange={(e) => handleChange('name', e.target.value)}
              style={{ padding: '14px', fontSize: '1rem' }}
            />
          </div>
          
          <div className="form-group">
            <label className="text-xs text-muted mb-2 block font-bold uppercase tracking-widest">Age</label>
            <input 
              type="number" 
              className="form-control" 
              placeholder="e.g. 28"
              value={profile.age}
              onChange={(e) => handleChange('age', e.target.value)}
              style={{ padding: '14px', fontSize: '1rem' }}
            />
          </div>

          <div>
            <label className="text-xs text-muted mb-4 block font-bold uppercase tracking-widest">Investing Experience</label>
            <div className="flex flex-wrap gap-3">
              {['Beginner', 'Intermediate', 'Advanced'].map(exp => (
                <div 
                  key={exp}
                  className={`profile-pill ${profile.investing_experience === exp ? 'selected' : ''}`}
                  onClick={() => handleChange('investing_experience', exp)}
                  style={{ flex: '1 1 auto', padding: '12px 20px', borderRadius: '10px' }}
                >
                  {exp}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Risk Tolerance */}
        <div className="glass-panel flex flex-col gap-6" style={{ padding: '32px' }}>
          <div className="flex items-center gap-3 mb-4">
            <Shield className="text-accent" size={24} />
            <h3 style={{ margin: 0, fontSize: '1.4rem' }}>Risk Tolerance</h3>
          </div>

          <div 
            className={`profile-option ${profile.risk_profile === 'Low' ? 'selected' : ''}`}
            onClick={() => handleChange('risk_profile', 'Low')}
            style={{ padding: '16px 20px', borderRadius: '12px' }}
          >
            <div style={{ flex: 1, paddingRight: '10px' }}>
              <h4 className="mb-2" style={{ color: 'inherit', fontWeight: '700' }}>Conservative</h4>
              <p className="text-sm text-muted">Prioritise capital preservation. Accept lower returns for lower risk.</p>
            </div>
            {profile.risk_profile === 'Low' && <Check size={20} className="text-accent flex-shrink-0" />}
          </div>

          <div 
            className={`profile-option ${profile.risk_profile === 'Medium' ? 'selected' : ''}`}
            onClick={() => handleChange('risk_profile', 'Medium')}
            style={{ padding: '16px 20px', borderRadius: '12px' }}
          >
            <div style={{ flex: 1, paddingRight: '10px' }}>
              <h4 className="mb-2" style={{ color: 'inherit', fontWeight: '700' }}>Moderate</h4>
              <p className="text-sm text-muted">Balance growth and stability. Accept medium volatility for reasonable returns.</p>
            </div>
            {profile.risk_profile === 'Medium' && <Check size={20} className="text-accent flex-shrink-0" />}
          </div>

          <div 
            className={`profile-option ${profile.risk_profile === 'High' ? 'selected' : ''}`}
            onClick={() => handleChange('risk_profile', 'High')}
            style={{ padding: '16px 20px', borderRadius: '12px' }}
          >
            <div style={{ flex: 1, paddingRight: '10px' }}>
              <h4 className="mb-2" style={{ color: 'inherit', fontWeight: '700' }}>Aggressive</h4>
              <p className="text-sm text-muted">Maximise long-term growth. Accept high volatility for maximum potential returns.</p>
            </div>
            {profile.risk_profile === 'High' && <Check size={20} className="text-accent flex-shrink-0" />}
          </div>
        </div>

        {/* Investment Goals */}
        <div className="glass-panel flex flex-col gap-6" style={{ padding: '32px' }}>
          <div className="flex items-center gap-3 mb-4">
            <Target className="text-primary" size={24} />
            <h3 style={{ margin: 0, fontSize: '1.4rem' }}>Investment Goals</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            {goals.map(goal => {
              const isSelected = profile.investment_goals ? profile.investment_goals.split(',').includes(goal) : false;
              return (
                <div 
                  key={goal}
                  className={`profile-pill ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleGoalToggle(goal)}
                  style={{ flex: '1 1 auto', minWidth: '130px', padding: '12px 16px', borderRadius: '10px' }}
                >
                  {goal}
                </div>
              );
            })}
          </div>
        </div>

        {/* Investment Horizon */}
        <div className="glass-panel flex flex-col gap-6" style={{ padding: '32px' }}>
          <div className="flex items-center gap-3 mb-4">
            <Clock className="text-accent" size={24} />
            <h3 style={{ margin: 0, fontSize: '1.4rem' }}>Investment Horizon</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            {horizons.map(horizon => (
              <div 
                key={horizon}
                className={`profile-pill ${profile.investment_horizon === horizon ? 'selected' : ''}`}
                onClick={() => handleChange('investment_horizon', horizon)}
                style={{ flex: '1 1 auto', minWidth: '100px', padding: '12px 16px', borderRadius: '10px' }}
              >
                {horizon}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
