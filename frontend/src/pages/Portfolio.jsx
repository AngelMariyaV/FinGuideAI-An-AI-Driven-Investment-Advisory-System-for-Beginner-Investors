import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Plus, X, PieChart as PieChartIcon, Brain, TrendingUp, DollarSign, Layers } from 'lucide-react';

const Portfolio = () => {
  const [activeTab, setActiveTab] = useState('holdings');
  const [holdings, setHoldings] = useState([
    { ticker: 'VOO', name: 'Vanguard S&P 500', type: 'ETF', percent: 35, color: '#f59e0b' },
    { ticker: 'QQQ', name: 'Invesco NASDAQ-100', type: 'ETF', percent: 20, color: '#10b981' },
    { ticker: 'BND', name: 'Vanguard Total Bond', type: 'Bond', percent: 15, color: '#3b82f6' },
    { ticker: 'VWO', name: 'Emerging Markets ETF', type: 'ETF', percent: 10, color: '#6366f1' },
    { ticker: 'GLD', name: 'SPDR Gold Trust', type: 'Commodity', percent: 10, color: '#ec4899' },
    { ticker: 'VNQ', name: 'Vanguard REIT ETF', type: 'REIT', percent: 10, color: '#a855f7' },
  ]);

  const [newAsset, setNewAsset] = useState({ ticker: '', name: '', percent: '', type: 'ETF' });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState('');

  const totalAllocated = holdings.reduce((sum, h) => sum + Number(h.percent), 0);

  const addAsset = () => {
    if (!newAsset.ticker || !newAsset.percent) return;
    const colors = ['#f59e0b', '#10b981', '#3b82f6', '#6366f1', '#ec4899', '#a855f7', '#06b6d4'];
    const color = colors[holdings.length % colors.length];
    setHoldings([...holdings, { ...newAsset, color }]);
    setNewAsset({ ticker: '', name: '', percent: '', type: 'ETF' });
    setAnalysisResult('');
  };

  const removeAsset = (ticker) => {
    setHoldings(holdings.filter(h => h.ticker !== ticker));
    setAnalysisResult('');
  };

  const analyzePortfolio = async () => {
    if (isAnalyzing) return;
    setActiveTab('analysis');
    setIsAnalyzing(true);
    setAnalysisResult('');
    
    const prompt = `Act as an expert financial advisor. Analyze this portfolio and provide a brief, well-structured assessment (max 3 short paragraphs) covering diversification, risk, and a quick recommendation. Portfolio: ${holdings.map(h => `${h.ticker} (${h.percent}% - ${h.type})`).join(', ')}. Total allocated: ${totalAllocated}%.`;
    
    try {
      // Use the existing chat endpoint since it connects to GPT-4 AI
      const response = await fetch('http://127.0.0.1:5000/api/chat/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt })
      });
      
      const data = await response.json();
      setAnalysisResult(data.reply || 'Analysis failed. Please try again.');
    } catch (error) {
      console.error(error);
      setAnalysisResult('Network error. Unable to reach the AI server.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '60px', maxWidth: '1200px', margin: '0 auto', padding: '0 40px' }}>
      
      {/* Header */}
      <div className="mb-6" style={{ marginTop: '40px' }}>
        <h1 className="mb-2" style={{ fontSize: '3rem', fontWeight: '800', letterSpacing: '-1.5px' }}>
          Portfolio <span className="text-primary" style={{ fontStyle: 'italic', fontWeight: '400' }}>Tracker</span>
        </h1>
        <p className="text-muted" style={{ fontSize: '1.1rem' }}>
          Build your portfolio · Get AI analysis powered by GPT-4 (free)
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-12">
        <button 
          className={`btn ${activeTab === 'holdings' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('holdings')}
          style={{ padding: '10px 24px', borderRadius: '10px', background: activeTab === 'holdings' ? 'rgba(245, 158, 11, 0.1)' : '', borderColor: activeTab === 'holdings' ? '#f59e0b' : '', color: activeTab === 'holdings' ? '#f59e0b' : '' }}
        >
          Holdings
        </button>
        <button 
          className={`btn ${activeTab === 'analysis' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => {
            setActiveTab('analysis');
            if (!analysisResult) {
              analyzePortfolio();
            }
          }}
          style={{ padding: '10px 24px', borderRadius: '10px' }}
        >
          AI Analysis
        </button>
      </div>

      <div className="overview-grid" style={{ gap: '60px', gridTemplateColumns: '1.6fr 1fr' }}>
        
        {/* Left Column Content */}
        <div className="flex flex-col gap-6">
          <div className="glass-panel pt-2" style={{ padding: '32px', paddingTop: '16px', minHeight: '600px' }}>
            
            {activeTab === 'holdings' ? (
              <>
                {/* Allocation Progress Bar */}
                <div className="mb-8 mt-0">
                  <p className="text-sm text-muted mb-6 font-bold uppercase tracking-widest">Total Allocation</p>
              <div className="flex justify-between items-center mb-3">
                <div className="flex gap-1 w-full rounded-full overflow-hidden bg-white/5" style={{ height: '24px' }}>
                  {holdings.map((h, i) => (
                    <div key={i} style={{ width: `${h.percent}%`, background: h.color, height: '100%' }}></div>
                  ))}
                </div>
                <span className="ml-5 text-xl font-bold text-accent whitespace-nowrap">{totalAllocated}% ✓</span>
              </div>
            </div>

            {/* List Header */}
            <div className="flex items-center justify-between px-4 mb-4 text-xs font-bold text-muted uppercase tracking-widest">
              <span style={{ width: '200px' }}>Asset</span>
              <div className="flex items-center gap-12" style={{ paddingRight: '40px' }}>
                <span style={{ width: '80px', textAlign: 'center' }}>Type</span>
                <span style={{ width: '60px', textAlign: 'center' }}>Alloc.</span>
                <span style={{ width: '40px', textAlign: 'center' }}>Action</span>
              </div>
            </div>

            {/* Assets List */}
            <div className="flex flex-col gap-4 mb-10">
              {holdings.map((h, idx) => (
                <div key={idx} className="flex items-center justify-between p-5 rounded-xl border border-white/5 bg-white/5 transition-all">
                  <div className="flex items-center gap-4" style={{ width: '200px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: h.color, boxShadow: `0 0 10px ${h.color}44` }}></div>
                    <div>
                      <h4 className="font-bold" style={{ margin: 0, fontSize: '1.1rem' }}>{h.ticker}</h4>
                      <p className="text-xs text-muted" style={{ marginTop: '2px' }}>{h.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-12">
                    <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-white/5 text-muted border border-white/5" style={{ width: '80px', textAlign: 'center' }}>{h.type}</span>
                    <span className="font-bold text-primary" style={{ width: '60px', textAlign: 'center', fontSize: '1.1rem' }}>{h.percent}%</span>
                    <div style={{ width: '40px', display: 'flex', justifyContent: 'center' }}>
                      <button onClick={() => removeAsset(h.ticker)} className="hover:text-danger transition-colors" style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                        <X size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Asset Form Section Heading */}
            <p className="text-xs text-muted mb-4 font-bold uppercase tracking-widest">Add New Asset</p>
            <div className="grid grid-cols-4 gap-4 p-6 rounded-2xl bg-white/5 border border-dashed border-white/10 mb-8">
              <input 
                className="form-control text-sm" 
                placeholder="Ticker" 
                value={newAsset.ticker}
                onChange={(e) => setNewAsset({...newAsset, ticker: e.target.value.toUpperCase()})}
                style={{ padding: '10px' }}
              />
              <input 
                className="form-control text-sm" 
                placeholder="Name" 
                value={newAsset.name}
                onChange={(e) => setNewAsset({...newAsset, name: e.target.value})}
                style={{ padding: '10px' }}
              />
              <input 
                type="number"
                className="form-control text-sm" 
                placeholder="%" 
                value={newAsset.percent}
                onChange={(e) => setNewAsset({...newAsset, percent: e.target.value})}
                style={{ padding: '10px' }}
              />
              <div className="flex gap-2">
                <select 
                  className="form-control text-sm"
                  value={newAsset.type}
                  onChange={(e) => setNewAsset({...newAsset, type: e.target.value})}
                  style={{ padding: '10px', flex: 1 }}
                >
                  <option value="ETF">ETF</option>
                  <option value="Stock">Stock</option>
                  <option value="Bond">Bond</option>
                  <option value="Crypto">Crypto</option>
                </select>
                <button onClick={addAsset} className="btn btn-primary" style={{ padding: '0 15px', borderRadius: '8px', background: 'var(--accent)' }}>
                  <Plus size={18} />
                </button>
              </div>
            </div>
            
            {/* AI Action */}
            <button 
              className="btn btn-primary w-full mt-8" 
              onClick={analyzePortfolio}
              disabled={isAnalyzing}
              style={{ background: '#f59e0b', color: '#000', fontWeight: '800', padding: '16px', borderRadius: '12px', fontSize: '1rem' }}
            >
              {isAnalyzing ? '✦ Analyzing Portfolio...' : '✦ Analyze Portfolio with AI'}
            </button>
            </>
            ) : (
              <div className="animate-fade-in" style={{ paddingTop: '20px' }}>
                <h3 className="mb-6 flex items-center gap-2 text-primary" style={{ fontSize: '1.5rem' }}>
                  <Brain size={24} /> AI Portfolio Analysis
                </h3>
                {isAnalyzing ? (
                  <div className="flex flex-col items-center justify-center py-20 text-muted">
                    <div className="animate-pulse mb-4 text-accent"><Brain size={48} /></div>
                    <p className="font-bold tracking-widest uppercase">loading please wait...</p>
                  </div>
                ) : (
                  <div className="prose prose-invert max-w-none">
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8', fontSize: '1.05rem' }}>
                      {analysisResult}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Visualization */}
        <div className="flex flex-col gap-6">
          
          {/* Allocation Card */}
          <div className="glass-panel pt-2" style={{ padding: '32px', paddingTop: '16px' }}>
            <h3 className="mb-6" style={{ fontSize: '1.4rem' }}>Allocation</h3>
            <div style={{ height: '240px', width: '100%', position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={holdings}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="percent"
                  >
                    {holdings.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--glass-border)', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="mt-6 flex flex-col gap-2">
              {holdings.map((h, i) => (
                <div key={i} className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: h.color }}></div>
                    <span className="font-bold">{h.ticker}</span>
                  </div>
                  <div className="flex gap-4">
                    <span className="text-muted" style={{ width: '40px' }}>{h.type}</span>
                    <span className="font-bold">{h.percent}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary Card */}
          <div className="glass-panel pt-2" style={{ padding: '32px', paddingTop: '16px' }}>
            <h3 className="mb-6" style={{ fontSize: '1.4rem' }}>Summary</h3>
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                <span className="text-muted text-sm">Holdings</span>
                <span className="font-bold">{holdings.length}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                <span className="text-muted text-sm">Equity</span>
                <span className="font-bold">65%</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Portfolio;
