import React, { useState } from 'react';
import { Search, Brain } from 'lucide-react';

const Education = () => {
  const [level, setLevel] = useState('Beginner');
  const [activeTopic, setActiveTopic] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [customQuery, setCustomQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState('');

  const topicsByLevel = {
    'Beginner': {
      'INVESTING BASICS': [
        'What is a Stock?',
        'What is a Bond?',
        'Compound Interest',
        'Saving vs Investing',
        'Inflation Basics'
      ],
      'MARKET FUNDAMENTALS': [
        'How the Stock Market Works',
        'What is a Dividend?',
        'Market Capitalization'
      ]
    },
    'Intermediate': {
      'INVESTING STRATEGIES': [
        'Dollar-Cost Averaging',
        'Asset Allocation',
        'Diversification',
        'Risk vs Return'
      ],
      'MARKET INSTRUMENTS': [
        'Exchange Traded Funds (ETFs)',
        'Mutual Funds',
        'Index Funds',
        'Price-to-Earnings (P/E) Ratio'
      ]
    },
    'Advanced': {
      'COMPLEX STRATEGIES': [
        'Options & Derivatives',
        'Short Selling',
        'Margin Trading',
        'Tax-Loss Harvesting'
      ],
      'DEEP ANALYSIS': [
        'Discounted Cash Flow (DCF)',
        'EBITDA & Profit Margins',
        'Quantitative Easing',
        'Yield Curve Inversions'
      ]
    }
  };

  const topics = topicsByLevel[level];

  const levels = ['Beginner', 'Intermediate', 'Advanced'];

  const fetchExplanation = async (topic, currentLevel = level) => {
    setActiveTopic(topic);
    setIsAnalyzing(true);
    setAnalysisResult('');
    
    const prompt = `Act as an expert financial educator. Explain the financial concept of "${topic}" to a ${currentLevel} investor. Your response must be exactly around 50 words in total. Provide a clear plain-English definition and a completely unique, creative real-world example. Make this explanation fresh and different from standard textbook answers. (Request ID: ${Date.now()})`;
    
    try {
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

  const handleCustomSearch = () => {
    if (customQuery.trim()) {
      fetchExplanation(customQuery);
    }
  };

  const handleLevelChange = (newLevel) => {
    setLevel(newLevel);
    if (activeTopic) {
      fetchExplanation(activeTopic, newLevel);
    }
  };

  return (
    <div className="animate-fade-in flex flex-col h-full" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 40px', paddingBottom: '40px' }}>
      
      {/* Header */}
      <div className="mb-6" style={{ marginTop: '40px' }}>
        <h1 className="mb-2" style={{ fontSize: '2.5rem', fontWeight: '800', letterSpacing: '-1px' }}>
          Learn <span style={{ color: '#f59e0b', fontStyle: 'italic', fontWeight: '500' }}>Finance</span>
        </h1>
        <p className="text-muted" style={{ fontSize: '1rem' }}>
          AI-powered explanations at your level — powered by FinGuide AI (GPT-4)
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 glass-panel" style={{ padding: '4px', borderRadius: '12px', width: 'fit-content' }}>
        {levels.map(l => (
          <button 
            key={l}
            onClick={() => handleLevelChange(l)}
            style={{ 
              padding: '8px 20px', 
              borderRadius: '8px', 
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: level === l ? '600' : '400',
              color: level === l ? '#f59e0b' : 'var(--text-muted)',
              background: level === l ? 'rgba(245, 158, 11, 0.1)' : 'transparent',
              transition: 'all 0.2s'
            }}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="flex flex-1 min-h-0" style={{ gap: '80px' }}>
        
        {/* Left Sidebar */}
        <div style={{ width: '280px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Search */}
          <div className="glass-panel flex items-center" style={{ padding: '0 16px', borderRadius: '12px' }}>
            <Search className="text-muted" size={18} style={{ minWidth: '18px' }} />
            <input 
              type="text" 
              placeholder="Search topics..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ 
                flex: 1, 
                background: 'transparent',
                border: 'none',
                padding: '14px 0 14px 12px', 
                color: 'var(--text-main)', 
                outline: 'none',
                fontSize: '0.95rem'
              }}
            />
          </div>

          {/* Topic List */}
          <div className="flex flex-col gap-6 flex-1 overflow-y-auto custom-scrollbar" style={{ paddingRight: '10px' }}>
            {Object.entries(topics).map(([category, items]) => {
              const filtered = items.filter(item => item.toLowerCase().includes(searchQuery.toLowerCase()));
              if (filtered.length === 0) return null;
              
              return (
                <div key={category}>
                  <h4 className="text-muted" style={{ fontSize: '0.75rem', marginBottom: '12px', fontWeight: '700', letterSpacing: '1px' }} >
                    <span style={{ display: 'inline-block', width: '12px', height: '12px', background: 'var(--glass-border)', borderRadius: '3px', marginRight: '8px' }}></span>
                    {category}
                  </h4>
                  <div className="flex flex-col gap-1">
                    {filtered.map(item => (
                      <button
                        key={item}
                        onClick={() => fetchExplanation(item)}
                        className={activeTopic === item ? "topic-item active" : "topic-item"}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Custom Query Box */}
          <div className="glass-panel" style={{ borderRadius: '16px', padding: '16px' }}>
            <h4 className="text-muted" style={{ fontSize: '0.75rem', marginBottom: '12px', fontWeight: '700', letterSpacing: '1px', textTransform: 'uppercase' }}>Ask about any concept</h4>
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="e.g. Nifty 50, SGB, C" 
                value={customQuery}
                onChange={(e) => setCustomQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCustomSearch()}
                style={{ 
                  flex: 1, 
                  background: 'transparent', 
                  border: '1px solid var(--glass-border)', 
                  borderRadius: '8px', 
                  padding: '10px 12px', 
                  color: 'var(--text-main)', 
                  outline: 'none',
                  fontSize: '0.9rem',
                  minWidth: '0'
                }}
              />
              <button 
                onClick={handleCustomSearch}
                style={{ background: '#f59e0b', color: '#000', border: 'none', borderRadius: '8px', padding: '0 16px', fontWeight: '600', cursor: 'pointer', fontSize: '0.9rem' }}
              >
                Learn
              </button>
            </div>
          </div>

        </div>

        {/* Right Content Area */}
        <div className="glass-panel" style={{ flex: 1, borderRadius: '24px', padding: '60px', display: 'flex', flexDirection: 'column' }}>
          
          {!activeTopic ? (
            // Empty State
            <div className="m-auto flex flex-col items-center justify-center text-center" style={{ maxWidth: '450px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '2px solid var(--glass-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: 'var(--glass-border)' }}></div>
              </div>
              <h2 style={{ fontSize: '1.8rem', fontWeight: '700', marginBottom: '16px', fontFamily: 'Outfit' }}>Pick a topic to start</h2>
              <p className="text-muted" style={{ fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '40px' }}>
                Choose any concept from the left, or type your own.<br/>
                FinGuide will explain it at your selected level using GPT-4 AI<br/>
                — completely free.
              </p>
              
              <div className="flex flex-col gap-4 text-left w-full" style={{ paddingLeft: '40px' }}>
                <div className="flex items-center gap-3 text-sm text-muted">
                  <span style={{ color: '#f59e0b', fontSize: '1.2rem' }}>✦</span> Plain-English definitions
                </div>
                <div className="flex items-center gap-3 text-sm text-muted">
                  <span style={{ color: '#f59e0b', fontSize: '1.2rem' }}>✦</span> Real-world examples with numbers
                </div>
                <div className="flex items-center gap-3 text-sm text-muted">
                  <span style={{ color: '#f59e0b', fontSize: '1.2rem' }}>✦</span> Step-by-step mechanics
                </div>
                <div className="flex items-center gap-3 text-sm text-muted">
                  <span style={{ color: '#f59e0b', fontSize: '1.2rem' }}>✦</span> Common mistakes to avoid
                </div>
              </div>
            </div>
          ) : (
            // Active Analysis State
            <div className="animate-fade-in h-full flex flex-col">
              <div className="flex items-center justify-between pb-6 mb-6" style={{ borderBottom: '1px solid var(--glass-border)' }}>
                <div>
                  <h2 style={{ fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '4px' }}>{activeTopic}</h2>
                  <p className="text-muted" style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '600' }}>{level} Level Explanation</p>
                </div>
                <Brain size={32} style={{ color: '#10b981', opacity: 0.8 }} />
              </div>

              {isAnalyzing ? (
                <div className="flex-1 flex flex-col items-center justify-center text-muted">
                  <div className="animate-pulse mb-6"><Brain size={48} style={{ color: '#f59e0b' }} /></div>
                  <p style={{ fontWeight: '600', letterSpacing: '1px', textTransform: 'uppercase', fontSize: '0.9rem' }}>loading please wait...</p>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar">
                  <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8', fontSize: '1.05rem', color: 'var(--text-main)' }}>
                    {analysisResult}
                  </div>
                </div>
              )}
            </div>
          )}
          
        </div>

      </div>
    </div>
  );
};

export default Education;
