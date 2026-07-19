import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Activity, AlertTriangle } from 'lucide-react';

const StockInsights = () => {
  const [ticker, setTicker] = useState('AAPL');
  const [searchInput, setSearchInput] = useState('AAPL');
  const [history, setHistory] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [recs, setRecs] = useState([]);

  useEffect(() => {
    const fetchRecs = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://127.0.0.1:5000/api/stocks/recommendations', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRecs(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchRecs();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // The backend now resolves names to tickers
      const histRes = await axios.get(`http://127.0.0.1:5000/api/stocks/${ticker}/history`);
      
      // Update the state with the actual ticker resolved by backend
      const resolvedTicker = histRes.data.ticker;
      if (resolvedTicker !== ticker) {
        setTicker(resolvedTicker);
        setSearchInput(resolvedTicker);
      }
      
      setHistory(histRes.data.history);

      const predRes = await axios.get(`http://127.0.0.1:5000/api/stocks/${resolvedTicker}/predict`);
      setPrediction(predRes.data.insight);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [ticker]);

  const handleSearch = (e) => {
    e.preventDefault();
    setTicker(searchInput.toUpperCase());
  };

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '60px', maxWidth: '1200px', margin: '0 auto', padding: '0 40px' }}>
      <div className="flex flex-wrap justify-between items-center mb-6 gap-6" style={{ marginTop: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', letterSpacing: '-1.5px', margin: 0 }}>Stock <span className="text-primary" style={{ fontStyle: 'italic', fontWeight: '400' }}>Insights</span></h1>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input 
            type="text" 
            className="form-control" 
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Enter Ticker (e.g. AAPL)"
            style={{ width: '200px' }}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '10px 20px', borderRadius: '8px' }}>Analyze</button>
        </form>
      </div>

      {loading ? (
        <div className="text-center py-8">Analyzing {ticker}...</div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="glass-panel">
              <h3 className="mb-2">AI Trend Prediction</h3>
              {prediction ? (
                <div className="flex items-center gap-3">
                  {prediction.trend === 'Upward' ? <TrendingUp size={40} className="text-accent" /> : <TrendingDown size={40} className="text-danger" />}
                  <div>
                    <h4 style={{ fontSize: '1.5rem', color: prediction.trend === 'Upward' ? 'var(--accent)' : 'var(--danger)' }}>{prediction.trend} Trend</h4>
                    <p className="text-muted text-sm">Slope: {prediction.slope}</p>
                  </div>
                </div>
              ) : <p className="text-muted">No prediction available.</p>}
            </div>

            <div className="glass-panel">
              <h3 className="mb-2">Risk Assessment</h3>
              {prediction ? (
                <div className="flex items-center gap-3">
                  <Activity size={40} className="text-primary" />
                  <div>
                    <h4 style={{ fontSize: '1.5rem' }}>{prediction.risk_level} Risk</h4>
                    <p className="text-muted text-sm">Volatility: {(prediction.volatility * 100).toFixed(2)}%</p>
                  </div>
                </div>
              ) : <p className="text-muted">No data available.</p>}
            </div>
          </div>

          <div className="glass-panel mb-16" style={{ padding: '32px' }}>
            <h3 className="mb-6">{ticker} - 1 Year Performance</h3>
            <div style={{ height: '350px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis domain={['auto', 'auto']} stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'var(--text-main)' }} />
                <Line type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
            </div>
          </div>

          <h3 className="mb-6" style={{ marginTop: '40px' }}>Beginner Friendly Recommendations</h3>
          <div className="dashboard-grid">
            {recs && recs.length > 0 ? (
              recs.map((r, idx) => (
                <div key={idx} className="glass-panel" style={{ cursor: 'pointer' }} onClick={() => {setSearchInput(r.ticker); setTicker(r.ticker);}}>
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-primary">{r.ticker}</h4>
                    <span className="text-muted text-sm">{r.name}</span>
                  </div>
                  <p className="text-sm">{r.reason}</p>
                </div>
              ))
            ) : (
              <div className="glass-panel text-center py-6" style={{ gridColumn: '1 / -1' }}>
                <p className="text-muted">No recommendations found. Please ensure your profile is complete.</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default StockInsights;
