import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, TrendingDown, RefreshCw, ArrowRight, Newspaper } from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();

  // Dynamic Data States
  const [watchlist, setWatchlist] = React.useState([
    { ticker: 'AAPL', price: '...', change: '...', isUp: true },
    { ticker: 'MSFT', price: '...', change: '...', isUp: true },
    { ticker: 'GOOGL', price: '...', change: '...', isUp: true },
    { ticker: 'NVDA', price: '...', change: '...', isUp: true },
    { ticker: 'VOO', price: '...', change: '...', isUp: true },
  ]);

  const [currencies, setCurrencies] = React.useState([
    { pair: 'EUR', value: '...' },
    { pair: 'GBP', value: '...' },
    { pair: 'JPY', value: '...' },
    { pair: 'INR', value: '...' },
    { pair: 'CAD', value: '...' },
    { pair: 'AUD', value: '...' },
    { pair: 'CHF', value: '...' },
    { pair: 'CNY', value: '...' },
  ]);

  const [news, setNews] = React.useState([]);

  const [aiBriefing, setAiBriefing] = React.useState('FinGuide AI is currently analyzing global market conditions. Please wait a moment while we fetch the latest data...');
  const [isBriefingLoading, setIsBriefingLoading] = React.useState(true);
  const [isNewsLoading, setIsNewsLoading] = React.useState(false);

  const fetchAiBriefing = () => {
    setIsBriefingLoading(true);
    fetch('http://127.0.0.1:5000/api/dashboard/ai-briefing')
      .then(res => res.json())
      .then(data => { 
        if (data.briefing) setAiBriefing(data.briefing); 
        setIsBriefingLoading(false);
      })
      .catch(err => {
        console.error(err);
        setAiBriefing('Unable to load AI briefing at this time. Please check your connection.');
        setIsBriefingLoading(false);
      });
  };

  const fetchNews = () => {
    setIsNewsLoading(true);
    fetch('http://127.0.0.1:5000/api/dashboard/news')
      .then(res => res.json())
      .then(data => { 
        if (!data.error && data.length > 0) setNews(data); 
        setIsNewsLoading(false);
      })
      .catch(err => {
        console.error(err);
        setIsNewsLoading(false);
      });
  };

  React.useEffect(() => {
    // Fetch Market Data
    fetch('http://127.0.0.1:5000/api/dashboard/market-data')
      .then(res => res.json())
      .then(data => { if (!data.error) setWatchlist(data); })
      .catch(console.error);

    // Fetch Currencies
    fetch('http://127.0.0.1:5000/api/dashboard/currency-data')
      .then(res => res.json())
      .then(data => { if (!data.error) setCurrencies(data); })
      .catch(console.error);

    // Fetch News
    fetchNews();

    // Fetch AI Briefing
    fetchAiBriefing();
  }, []);

  const researchTopics = [
    'ESG Investing', 'Dividend Stocks', 'Index Fund Strategy', 'Inflation Hedging', 'Global Diversification', 'REITs Explained'
  ];

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '60px', maxWidth: '1300px', margin: '0 auto', padding: '0 32px' }}>
      
      {/* Header Section */}
      <div className="flex flex-wrap justify-between items-center mb-10 gap-6" style={{ marginTop: '32px' }}>
        <div>
          <h1 className="mb-2" style={{ fontSize: '2.8rem', fontWeight: '700', letterSpacing: '-1.2px' }}>Market <span className="text-primary" style={{ fontStyle: 'italic', fontWeight: '400' }}>Overview</span></h1>
          <p className="text-muted" style={{ fontSize: '1rem', maxWidth: '600px' }}>Live market intelligence and real-time data powered by Yahoo Finance & FinGuide AI.</p>
        </div>
        <div className="flex gap-4">
          <div className="status-badge"><span className="dot"></span> FinGuide AI</div>
          <div className="status-badge"><span className="dot"></span> Stock Data</div>
          <div className="status-badge"><span className="dot"></span> News Feed</div>
        </div>
      </div>

      {/* Live Watchlist */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '2px', fontWeight: '700' }}>Live Watchlist <span style={{ opacity: 0.5, textTransform: 'none', marginLeft: '10px', fontWeight: '400', letterSpacing: 'normal' }}>— free 25 calls/day</span></p>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-6" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', paddingLeft: '2px' }}>
          {watchlist.map(stock => (
            <div key={stock.ticker} className="data-card" style={{ padding: '20px' }}>
              <div>
                <h4 className="text-muted mb-2 text-xs font-bold" style={{ letterSpacing: '1px' }}>{stock.ticker}</h4>
                <h2 className="mb-2" style={{ fontSize: '1.6rem', fontWeight: '700' }}>{stock.price}</h2>
              </div>
              <span className="text-sm flex items-center gap-1 text-accent font-semibold">
                {stock.isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />} {stock.change}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Currency Rates */}
      <div className="mb-16">
        <p className="text-xs text-muted mb-4" style={{ textTransform: 'uppercase', letterSpacing: '2px', fontWeight: '700' }}>Currency Rates VS USD</p>
        <div className="flex gap-3 overflow-x-auto pb-4" style={{ scrollbarWidth: 'none', paddingLeft: '2px' }}>
          {currencies.map(curr => (
            <div key={curr.pair} className="data-card data-card-sm text-center" style={{ minWidth: '120px', padding: '12px 16px' }}>
              <h4 className="text-muted text-xs mb-2 font-bold" style={{ letterSpacing: '1px' }}>{curr.pair}</h4>
              <span className="text-primary font-bold" style={{ fontSize: '1rem' }}>{curr.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2-Column Layout */}
      <div className="overview-grid mb-16" style={{ gap: '32px' }}>
        
        {/* Left Column */}
        <div className="flex flex-col gap-12">
          
          {/* AI Briefing */}
          <div className="glass-panel" style={{ position: 'relative', padding: '32px' }}>
            <button 
              onClick={fetchAiBriefing}
              disabled={isBriefingLoading}
              className="btn btn-secondary" 
              style={{ position: 'absolute', top: '24px', right: '24px', padding: '8px', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <RefreshCw size={16} className={isBriefingLoading ? 'animate-spin' : ''} />
            </button>
            <div className="flex items-center gap-3 mb-6">
              <span className="dot" style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b', boxShadow: '0 0 10px #f59e0b' }}></span>
              <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: '600' }}>FinGuide AI Briefing</h3>
            </div>
            <p className="mb-6 text-muted" style={{ lineHeight: '1.6', fontSize: '1.05rem' }}>
              {isBriefingLoading ? <span className="animate-pulse">Loading live market analysis from FinGuide AI...</span> : aiBriefing}
            </p>
          </div>

          {/* Quick Research Topics */}
          <div>
            <p className="text-xs text-muted mb-4" style={{ textTransform: 'uppercase', letterSpacing: '2px', fontWeight: '700' }}>Quick Research Topics</p>
            <div className="grid gap-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
              {researchTopics.map(topic => (
                <div 
                  key={topic} 
                  className="profile-option" 
                  onClick={() => navigate('/education')}
                  style={{ padding: '16px 20px', fontSize: '0.95rem', borderRadius: '12px', cursor: 'pointer' }}
                >
                  <span className="font-semibold">{topic}</span>
                  <ArrowRight size={16} className="text-muted" />
                </div>
              ))}
            </div>
          </div>
          
        </div>

        {/* Right Column (News) */}
        <div className="glass-panel" style={{ padding: '32px', position: 'relative' }}>
          <div className="flex items-center gap-3 mb-6">
            < Newspaper className="text-primary" size={24} />
            <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: '600' }}>Financial News</h3>
            <button 
              onClick={fetchNews}
              disabled={isNewsLoading}
              className="hover:text-primary transition-colors ml-auto"
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
            >
              <RefreshCw size={18} className={isNewsLoading ? 'animate-spin' : ''} />
            </button>
          </div>
          
          <div className="flex flex-col gap-3">
            {isNewsLoading && news.length === 0 ? (
              <div className="flex flex-col gap-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="animate-pulse bg-white/5 h-24 rounded-xl p-4">
                    <div className="h-4 bg-white/10 rounded w-3/4 mb-4"></div>
                    <div className="h-3 bg-white/10 rounded w-1/4"></div>
                  </div>
                ))}
              </div>
            ) : news.length > 0 ? (
              news.map((item, idx) => (
                <a href={item.url} target="_blank" rel="noopener noreferrer" key={idx} className="news-item flex-col gap-3" style={{ padding: '16px' }}>
                  <p className="text-base font-bold" style={{ lineHeight: '1.4' }}>{item.title}</p>
                  <div className="flex justify-between items-center text-xs mt-auto">
                    <span style={{ color: '#f59e0b', fontWeight: '700', textTransform: 'uppercase' }}>{item.source}</span>
                    <span className="text-muted">{item.date}</span>
                  </div>
                </a>
              ))
            ) : (
              <p className="text-muted text-center py-10">No recent news found. Click refresh to try again.</p>
            )}
          </div>
        </div>

      </div>

      {/* Bottom CTA */}
      <div className="glass-panel text-center flex flex-col items-center gap-6" style={{ padding: '60px 40px', borderRadius: '24px', background: 'linear-gradient(135deg, var(--bg-card), rgba(59, 130, 246, 0.05))', border: '1px solid rgba(59, 130, 246, 0.15)' }}>
        <h2 style={{ fontSize: '2.2rem', margin: 0, fontWeight: '800', letterSpacing: '-0.5px' }}>Ready to go deeper?</h2>
        <p className="text-muted max-w-2xl" style={{ fontSize: '1.1rem', lineHeight: '1.6' }}>
          Chat with our AI, build your portfolio, or study investing concepts — all free. Our platform provides the tools you need to master your financial future.
        </p>
        <div className="flex flex-wrap justify-center gap-4 mt-2">
          <button className="btn btn-primary" onClick={() => window.dispatchEvent(new CustomEvent('openChatbot'))} style={{ background: '#f59e0b', color: '#000', borderColor: '#f59e0b', padding: '14px 32px', fontSize: '1rem', fontWeight: '700' }}>Chat with AI →</button>
          <button className="btn btn-secondary" onClick={() => navigate('/profile')} style={{ padding: '14px 32px', fontSize: '1rem' }}>Build Portfolio</button>
          <button className="btn btn-secondary" onClick={() => navigate('/education')} style={{ padding: '14px 32px', fontSize: '1rem' }}>Learn</button>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
