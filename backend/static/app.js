// FinGuide Dashboard Client Logic
document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------
    // 1. AUTHENTICATION SHIELD
    // -------------------------------------------------------------
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/login';
        return;
    }

    const apiHeaders = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };

    // Logout handling
    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('token');
        window.location.href = '/login';
    });

    // -------------------------------------------------------------
    // 2. TAB NAVIGATION SYSTEM (SPA layout)
    // -------------------------------------------------------------
    const menuItems = document.querySelectorAll('.menu-item');
    const tabPanes = document.querySelectorAll('.tab-pane');

    function switchTab(targetTabId) {
        // Toggle active menu items
        menuItems.forEach(item => {
            if (item.getAttribute('data-target') === targetTabId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // Toggle visible tab panes
        tabPanes.forEach(pane => {
            if (pane.id === targetTabId) {
                pane.classList.add('active');
            } else {
                pane.classList.remove('hidden'); // Ensure we remove any override classes
                pane.classList.remove('active');
                pane.style.display = 'none';
            }
        });

        const activePane = document.getElementById(targetTabId);
        activePane.style.display = 'block';
        activePane.classList.add('active');

        // Context-based initialisation on tab change
        if (targetTabId === 'overview') {
            fetchMarketData();
            fetchCurrencyData();
            fetchNews();
            fetchAiBriefing();
        } else if (targetTabId === 'profile') {
            loadUserProfile();
        } else if (targetTabId === 'portfolio') {
            renderPortfolioHoldings();
        } else if (targetTabId === 'stocks') {
            fetchStockInsights('AAPL');
            fetchRecommendations();
        } else if (targetTabId === 'learn') {
            initLearnModule();
        }
    }

    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            const target = item.getAttribute('data-target');
            if (target) {
                switchTab(target);
            }
        });
    });

    // Dispatch custom actions to load sub-menus from CTA cards
    document.getElementById('cta-chat-btn').addEventListener('click', () => {
        openChatbotPanel();
    });
    document.getElementById('cta-portfolio-btn').addEventListener('click', () => {
        switchTab('portfolio');
    });
    document.getElementById('cta-learn-btn').addEventListener('click', () => {
        switchTab('learn');
    });

    // -------------------------------------------------------------
    // 3. OVERVIEW COMPONENT (Yahoo Finance, News, AI Briefing)
    // -------------------------------------------------------------
    async function fetchMarketData() {
        const container = document.getElementById('watchlist-container');
        try {
            const res = await fetch('/api/dashboard/market-data');
            const data = await res.json();
            if (data.error) throw new Error(data.error);

            container.innerHTML = '';
            data.forEach(stock => {
                const isUp = stock.change && !stock.change.startsWith('-');
                const icon = isUp ? '<i data-lucide="trending-up" style="width: 14px; height: 14px;"></i>' : '<i data-lucide="trending-down" style="width: 14px; height: 14px;"></i>';
                const stockCard = `
                    <div class="data-card">
                        <div>
                            <h4 class="text-muted mb-2 text-xs font-bold" style="letter-spacing: 1px;">${stock.ticker}</h4>
                            <h2 class="mb-2" style="font-size: 1.6rem; font-weight: 700;">$${stock.price}</h2>
                        </div>
                        <span class="text-sm flex items-center gap-1 font-semibold ${isUp ? 'text-success' : 'text-danger'}">
                            ${icon} ${stock.change}
                        </span>
                    </div>
                `;
                container.innerHTML += stockCard;
            });
            lucide.createIcons();
        } catch (err) {
            container.innerHTML = `<p class="text-muted">Error loading stock prices: ${err.message}</p>`;
        }
    }

    async function fetchCurrencyData() {
        const container = document.getElementById('currencies-container');
        try {
            const res = await fetch('/api/dashboard/currency-data');
            const data = await res.json();
            if (data.error) throw new Error(data.error);

            container.innerHTML = '';
            data.forEach(curr => {
                const card = `
                    <div class="data-card data-card-sm text-center" style="min-width: 120px;">
                        <h4 class="text-muted text-xs mb-2 font-bold" style="letter-spacing: 1px;">${curr.pair}</h4>
                        <span class="text-primary font-bold" style="font-size: 1rem;">${curr.value}</span>
                    </div>
                `;
                container.innerHTML += card;
            });
        } catch (err) {
            container.innerHTML = `<p class="text-muted">Error loading currencies.</p>`;
        }
    }

    async function fetchNews() {
        const container = document.getElementById('news-container');
        container.innerHTML = '<div class="text-center py-10 text-muted"><i data-lucide="refresh-cw" class="animate-spin" style="width: 24px; height: 24px; margin: 0 auto; display: block;"></i></div>';
        lucide.createIcons();

        try {
            const res = await fetch('/api/dashboard/news');
            const data = await res.json();
            if (data.error) throw new Error(data.error);

            container.innerHTML = '';
            if (data.length === 0) {
                container.innerHTML = '<p class="text-muted text-center py-6">No news available at the moment.</p>';
                return;
            }

            data.slice(0, 5).forEach(item => {
                const itemHtml = `
                    <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="news-item">
                        <p class="text-base font-bold" style="line-height: 1.4; margin-bottom: 8px;">${item.title}</p>
                        <div class="flex justify-between items-center text-xs mt-auto">
                            <span style="color: #f59e0b; font-weight: 700; text-transform: uppercase;">${item.source}</span>
                            <span class="text-muted">${item.date}</span>
                        </div>
                    </a>
                `;
                container.innerHTML += itemHtml;
            });
        } catch (err) {
            container.innerHTML = `<p class="text-muted text-center py-6">Error loading news: ${err.message}</p>`;
        }
    }

    async function fetchAiBriefing() {
        const textElement = document.getElementById('ai-briefing-text');
        const refreshIcon = document.querySelector('#refresh-briefing-btn i');
        if (refreshIcon) refreshIcon.classList.add('animate-spin');

        try {
            const res = await fetch('/api/dashboard/ai-briefing');
            const data = await res.json();
            if (data.briefing) {
                textElement.innerText = data.briefing;
            } else {
                textElement.innerText = 'Unable to parse AI briefing.';
            }
        } catch (err) {
            textElement.innerText = 'Unable to connect to AI server. Please try again later.';
        } finally {
            if (refreshIcon) refreshIcon.classList.remove('animate-spin');
        }
    }

    document.getElementById('refresh-briefing-btn').addEventListener('click', fetchAiBriefing);
    document.getElementById('refresh-news-btn').addEventListener('click', fetchNews);

    // Topic selections in overview
    document.querySelectorAll('[data-topic]').forEach(elem => {
        elem.addEventListener('click', () => {
            const topic = elem.getAttribute('data-topic');
            switchTab('learn');
            fetchConceptExplanation(topic);
        });
    });

    // -------------------------------------------------------------
    // 4. USER PROFILE MODULE
    // -------------------------------------------------------------
    let profileState = {
        name: '',
        age: '',
        investing_experience: 'Beginner',
        risk_profile: 'Medium',
        investment_goals: '',
        investment_horizon: ''
    };

    async function loadUserProfile() {
        try {
            const res = await fetch('/api/user/profile', { headers: apiHeaders });
            const data = await res.json();

            profileState = {
                name: data.name || '',
                age: data.age || '',
                investing_experience: data.investing_experience || 'Beginner',
                risk_profile: data.risk_profile || 'Medium',
                investment_goals: data.investment_goals || '',
                investment_horizon: data.investment_horizon || ''
            };

            // Set Inputs
            document.getElementById('prof-name').value = profileState.name;
            document.getElementById('prof-age').value = profileState.age;

            // Toggle Experience Pills
            document.querySelectorAll('[data-exp]').forEach(pill => {
                if (pill.getAttribute('data-exp') === profileState.investing_experience) {
                    pill.classList.add('selected');
                } else {
                    pill.classList.remove('selected');
                }
            });

            // Toggle Risk Selection
            document.querySelectorAll('[data-risk]').forEach(opt => {
                const check = opt.querySelector('.check-icon');
                if (opt.getAttribute('data-risk') === profileState.risk_profile) {
                    opt.classList.add('selected');
                    if (check) check.style.display = 'block';
                } else {
                    opt.classList.remove('selected');
                    if (check) check.style.display = 'none';
                }
            });

            // Toggle Goals Pills
            const activeGoals = profileState.investment_goals.split(',').filter(g => g !== '');
            document.querySelectorAll('[data-goal]').forEach(pill => {
                const goalName = pill.getAttribute('data-goal');
                if (activeGoals.includes(goalName)) {
                    pill.classList.add('selected');
                } else {
                    pill.classList.remove('selected');
                }
            });

            // Toggle Horizons Pills
            document.querySelectorAll('[data-horizon]').forEach(pill => {
                if (pill.getAttribute('data-horizon') === profileState.investment_horizon) {
                    pill.classList.add('selected');
                } else {
                    pill.classList.remove('selected');
                }
            });

        } catch (err) {
            console.error('Error fetching profile:', err);
        }
    }

    // Event listener mappings for Profile Pills
    document.querySelectorAll('[data-exp]').forEach(pill => {
        pill.addEventListener('click', () => {
            document.querySelectorAll('[data-exp]').forEach(p => p.classList.remove('selected'));
            pill.classList.add('selected');
            profileState.investing_experience = pill.getAttribute('data-exp');
        });
    });

    document.querySelectorAll('[data-risk]').forEach(opt => {
        opt.addEventListener('click', () => {
            document.querySelectorAll('[data-risk]').forEach(o => {
                o.classList.remove('selected');
                const check = o.querySelector('.check-icon');
                if (check) check.style.display = 'none';
            });
            opt.classList.add('selected');
            const check = opt.querySelector('.check-icon');
            if (check) check.style.display = 'block';
            profileState.risk_profile = opt.getAttribute('data-risk');
        });
    });

    document.querySelectorAll('[data-goal]').forEach(pill => {
        pill.addEventListener('click', () => {
            const goal = pill.getAttribute('data-goal');
            let goalsList = profileState.investment_goals ? profileState.investment_goals.split(',').filter(g => g !== '') : [];
            
            if (goalsList.includes(goal)) {
                goalsList = goalsList.filter(g => g !== goal);
                pill.classList.remove('selected');
            } else {
                goalsList.push(goal);
                pill.classList.add('selected');
            }
            profileState.investment_goals = goalsList.join(',');
        });
    });

    document.querySelectorAll('[data-horizon]').forEach(pill => {
        pill.addEventListener('click', () => {
            document.querySelectorAll('[data-horizon]').forEach(p => p.classList.remove('selected'));
            pill.classList.add('selected');
            profileState.investment_horizon = pill.getAttribute('data-horizon');
        });
    });

    // Save Profile
    document.getElementById('save-profile-btn').addEventListener('click', async () => {
        const nameVal = document.getElementById('prof-name').value;
        const ageVal = document.getElementById('prof-age').value;
        
        profileState.name = nameVal;
        profileState.age = ageVal === '' ? null : parseInt(ageVal);

        const msgElement = document.getElementById('profile-message');
        msgElement.innerText = 'Saving profile...';
        msgElement.style.display = 'inline';

        try {
            const res = await fetch('/api/user/update', {
                method: 'POST',
                headers: apiHeaders,
                body: JSON.stringify(profileState)
            });

            if (!res.ok) throw new Error('Save failed');

            msgElement.innerText = 'Profile saved successfully!';
            setTimeout(() => {
                msgElement.style.display = 'none';
            }, 3000);
        } catch (err) {
            msgElement.innerText = 'Failed to save changes.';
        }
    });

    // -------------------------------------------------------------
    // 5. PORTFOLIO TRACKER MODULE
    // -------------------------------------------------------------
    let holdingsState = [
        { ticker: 'VOO', name: 'Vanguard S&P 500', type: 'ETF', percent: 35, color: '#f59e0b' },
        { ticker: 'QQQ', name: 'Invesco NASDAQ-100', type: 'ETF', percent: 20, color: '#10b981' },
        { ticker: 'BND', name: 'Vanguard Total Bond', type: 'Bond', percent: 15, color: '#3b82f6' },
        { ticker: 'VWO', name: 'Emerging Markets ETF', type: 'ETF', percent: 10, color: '#6366f1' },
        { ticker: 'GLD', name: 'SPDR Gold Trust', type: 'Commodity', percent: 10, color: '#ec4899' },
        { ticker: 'VNQ', name: 'Vanguard REIT ETF', type: 'REIT', percent: 10, color: '#a855f7' }
    ];

    let portfolioChart = null;

    // Toggle sub-panels (Holdings vs AI Analysis)
    document.getElementById('port-tab-holdings-btn').addEventListener('click', () => {
        document.getElementById('port-tab-holdings-btn').style.background = 'rgba(245, 158, 11, 0.1)';
        document.getElementById('port-tab-holdings-btn').style.borderColor = '#f59e0b';
        document.getElementById('port-tab-holdings-btn').style.color = '#f59e0b';
        document.getElementById('port-tab-analysis-btn').style.background = 'transparent';
        document.getElementById('port-tab-analysis-btn').style.borderColor = 'var(--border-glass)';
        document.getElementById('port-tab-analysis-btn').style.color = 'var(--text-muted)';
        
        document.getElementById('port-holdings-view').classList.remove('hidden');
        document.getElementById('port-analysis-view').classList.add('hidden');
    });

    document.getElementById('port-tab-analysis-btn').addEventListener('click', () => {
        document.getElementById('port-tab-analysis-btn').style.background = 'rgba(59, 130, 246, 0.1)';
        document.getElementById('port-tab-analysis-btn').style.borderColor = 'var(--primary)';
        document.getElementById('port-tab-analysis-btn').style.color = 'var(--primary)';
        document.getElementById('port-tab-holdings-btn').style.background = 'transparent';
        document.getElementById('port-tab-holdings-btn').style.borderColor = 'var(--border-glass)';
        document.getElementById('port-tab-holdings-btn').style.color = 'var(--text-muted)';

        document.getElementById('port-holdings-view').classList.add('hidden');
        document.getElementById('port-analysis-view').classList.remove('hidden');
    });

    function renderPortfolioHoldings() {
        const assetsList = document.getElementById('assets-list-container');
        const allocBar = document.getElementById('allocation-bar');
        const totalText = document.getElementById('allocation-total-text');
        const legendContainer = document.getElementById('portfolio-legend-container');

        assetsList.innerHTML = '';
        allocBar.innerHTML = '';
        legendContainer.innerHTML = '';

        let totalPercent = 0;

        holdingsState.forEach((h, idx) => {
            totalPercent += Number(h.percent);

            // Asset list card
            const card = `
                <div class="flex items-center justify-between p-5 rounded-xl border border-white/5 hover:bg-white/5 transition-all" style="background: rgba(255, 255, 255, 0.01);">
                    <div class="flex items-center gap-4" style="width: 200px; display: flex; align-items: center;">
                        <div style="width: 10px; height: 10px; border-radius: 50%; background: ${h.color}; box-shadow: 0 0 10px ${h.color}44;"></div>
                        <div>
                            <h4 class="font-bold" style="margin: 0; font-size: 1.1rem;">${h.ticker}</h4>
                            <p class="text-xs text-muted" style="margin: 2px 0 0 0;">${h.name}</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-12" style="display: flex; align-items: center;">
                        <span class="text-xs font-bold px-3 py-1.5 rounded-full bg-white/5 text-muted border border-white/5" style="width: 80px; text-align: center;">${h.type}</span>
                        <span class="font-bold text-primary" style="width: 60px; text-align: center; font-size: 1.1rem;">${h.percent}%</span>
                        <div style="width: 40px; display: flex; justify-content: center;">
                            <button class="delete-asset-btn hover:text-danger" data-ticker="${h.ticker}" style="background: none; border: none; color: var(--text-muted); cursor: pointer; display: flex; align-items: center;">
                                <i data-lucide="x" style="width: 18px; height: 18px;"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
            assetsList.innerHTML += card;

            // Allocation Bar segments
            const segment = `<div style="width: ${h.percent}%; background: ${h.color}; height: 100%;"></div>`;
            allocBar.innerHTML += segment;

            // Legend indicators on right
            const legend = `
                <div class="flex justify-between items-center text-xs">
                    <div class="flex items-center gap-2" style="display: flex; align-items: center;">
                        <div style="width: 6px; height: 6px; border-radius: 50%; background: ${h.color};"></div>
                        <span class="font-bold">${h.ticker}</span>
                    </div>
                    <div class="flex gap-4">
                        <span class="text-muted" style="width: 40px;">${h.type}</span>
                        <span class="font-bold">${h.percent}%</span>
                    </div>
                </div>
            `;
            legendContainer.innerHTML += legend;
        });

        totalText.innerText = `${totalPercent}% ${totalPercent === 100 ? '✓' : '⚠️'}`;
        if (totalPercent === 100) {
            totalText.className = 'ml-5 text-xl font-bold text-success whitespace-nowrap';
        } else {
            totalText.className = 'ml-5 text-xl font-bold text-accent whitespace-nowrap';
        }

        // Summary calculations
        document.getElementById('summary-holdings-count').innerText = holdingsState.length;
        let rating = 'Poorly Diversified';
        if (holdingsState.length >= 5) rating = 'Well Diversified ✨';
        else if (holdingsState.length >= 3) rating = 'Moderately Diversified';
        document.getElementById('summary-rating').innerText = rating;

        lucide.createIcons();

        // Bind delete buttons
        document.querySelectorAll('.delete-asset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const ticker = btn.getAttribute('data-ticker');
                holdingsState = holdingsState.filter(h => h.ticker !== ticker);
                renderPortfolioHoldings();
                updatePortfolioChart();
            });
        });

        // Update Chart
        updatePortfolioChart();
    }

    function updatePortfolioChart() {
        const ctx = document.getElementById('portfolioChart').getContext('2d');
        
        const labels = holdingsState.map(h => h.ticker);
        const data = holdingsState.map(h => h.percent);
        const colors = holdingsState.map(h => h.color);

        if (portfolioChart) {
            portfolioChart.destroy();
        }

        if (holdingsState.length === 0) {
            return;
        }

        portfolioChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderWidth: 0,
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(30, 41, 59, 0.95)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1,
                        padding: 10,
                        displayColors: false
                    }
                },
                cutout: '60%'
            }
        });
    }

    // Add asset event handler
    document.getElementById('add-asset-btn').addEventListener('click', () => {
        const ticker = document.getElementById('new-asset-ticker').value.toUpperCase().trim();
        const name = document.getElementById('new-asset-name').value.trim();
        const percent = Number(document.getElementById('new-asset-percent').value);
        const type = document.getElementById('new-asset-type').value;

        if (!ticker || !percent) {
            alert('Please specify Ticker and Allocation %');
            return;
        }

        const colors = ['#f59e0b', '#10b981', '#3b82f6', '#6366f1', '#ec4899', '#a855f7', '#06b6d4'];
        const color = colors[holdingsState.length % colors.length];

        holdingsState.push({ ticker, name: name || ticker, type, percent, color });
        
        // Reset Inputs
        document.getElementById('new-asset-ticker').value = '';
        document.getElementById('new-asset-name').value = '';
        document.getElementById('new-asset-percent').value = '';

        renderPortfolioHoldings();
    });

    // AI Portfolio Analysis Call
    document.getElementById('analyze-portfolio-btn').addEventListener('click', async () => {
        const textElement = document.getElementById('portfolio-analysis-result');
        textElement.innerHTML = `
            <div class="text-center py-20 text-muted">
                <i data-lucide="refresh-cw" class="animate-spin" style="width: 32px; height: 32px; color: var(--accent); margin: 0 auto 10px auto; display: block;"></i>
                <p>Consulting advisor about your assets...</p>
            </div>
        `;
        lucide.createIcons();

        // Switch to analysis tab view
        document.getElementById('port-tab-analysis-btn').click();

        const totalAllocated = holdingsState.reduce((sum, h) => sum + Number(h.percent), 0);
        const prompt = `Act as an expert financial advisor. Analyze this portfolio and provide a brief, well-structured assessment (max 3 short paragraphs) covering diversification, risk, and a quick recommendation. Portfolio: ${holdingsState.map(h => `${h.ticker} (${h.percent}% - ${h.type})`).join(', ')}. Total allocated: ${totalAllocated}%.`;

        try {
            const res = await fetch('/api/chat/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: prompt })
            });
            const data = await res.json();
            textElement.innerText = data.reply || 'AI Diagnostics failed. Check server log.';
        } catch (err) {
            textElement.innerText = 'Unable to reach the AI server.';
        }
    });

    // -------------------------------------------------------------
    // 6. STOCK INSIGHTS MODULE (Historical Chart Plot)
    // -------------------------------------------------------------
    let stockHistoryChart = null;

    document.getElementById('stock-search-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const inputTicker = document.getElementById('stock-search-input').value.toUpperCase().trim();
        if (inputTicker) {
            fetchStockInsights(inputTicker);
        }
    });

    async function fetchStockInsights(ticker) {
        document.getElementById('stock-loader').classList.remove('hidden');
        document.getElementById('stock-results-view').style.display = 'none';

        try {
            // 1. Fetch History Data
            const histRes = await fetch(`/api/stocks/${ticker}/history`);
            const histData = await histRes.json();
            const resolvedTicker = histData.ticker || ticker;

            // Sync input back in case resolved
            document.getElementById('stock-search-input').value = resolvedTicker;
            document.getElementById('stock-chart-title').innerText = `${resolvedTicker} - 1 Year Price Performance`;

            // 2. Fetch ML Prediction Data
            const predRes = await fetch(`/api/stocks/${resolvedTicker}/predict`);
            const predData = await predRes.json();
            const insight = predData.insight;

            if (insight && !insight.error) {
                document.getElementById('trend-level-text').innerText = `${insight.trend} Trend`;
                document.getElementById('trend-slope-text').innerText = `Slope: ${insight.slope}`;
                
                // Toggle slope icons
                const trendIcon = document.getElementById('trend-icon');
                if (insight.trend === 'Upward') {
                    trendIcon.setAttribute('data-lucide', 'trending-up');
                    trendIcon.className = 'text-accent';
                } else {
                    trendIcon.setAttribute('data-lucide', 'trending-down');
                    trendIcon.className = 'text-danger';
                }

                document.getElementById('risk-level-text').innerText = `${insight.risk_level} Risk`;
                document.getElementById('risk-vol-text').innerText = `Volatility: ${(insight.volatility * 100).toFixed(2)}%`;
            } else {
                document.getElementById('trend-level-text').innerText = 'Data Unavailable';
                document.getElementById('trend-slope-text').innerText = 'No trend analysis.';
                document.getElementById('risk-level-text').innerText = 'Unknown Risk';
                document.getElementById('risk-vol-text').innerText = 'No volatility data.';
            }

            // Draw line chart
            drawStockHistoryChart(histData.history || []);
            
            document.getElementById('stock-results-view').style.display = 'block';

        } catch (err) {
            console.error('Error fetching insights:', err);
        } finally {
            document.getElementById('stock-loader').classList.add('hidden');
            lucide.createIcons();
        }
    }

    function drawStockHistoryChart(historyList) {
        const ctx = document.getElementById('stockHistoryChart').getContext('2d');
        
        if (stockHistoryChart) {
            stockHistoryChart.destroy();
        }

        const labels = historyList.map(item => item.date);
        const prices = historyList.map(item => item.price);

        stockHistoryChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Close Price',
                    data: prices,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.05)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.1,
                    pointRadius: 0,
                    pointHoverRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(30, 41, 59, 0.95)',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1,
                        padding: 10,
                        displayColors: false
                    }
                },
                scales: {
                    x: {
                        grid: { color: 'rgba(255, 255, 255, 0.03)' },
                        ticks: { color: '#94a3b8', maxTicksLimit: 10 }
                    },
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.03)' },
                        ticks: { color: '#94a3b8' }
                    }
                }
            }
        });
    }

    async function fetchRecommendations() {
        const container = document.getElementById('recs-grid-container');
        try {
            const res = await fetch('/api/stocks/recommendations', { headers: apiHeaders });
            const data = await res.json();

            container.innerHTML = '';
            if (data.length === 0) {
                container.innerHTML = `
                    <div class="glass-panel text-center py-6" style="grid-column: 1 / -1;">
                        <p class="text-muted">No recommendations found. Please ensure your profile is complete.</p>
                    </div>
                `;
                return;
            }

            data.forEach(item => {
                const card = document.createElement('div');
                card.className = 'glass-panel';
                card.style.cursor = 'pointer';
                card.style.padding = '20px';
                card.innerHTML = `
                    <div class="flex justify-between items-center mb-2" style="display: flex; justify-content: space-between;">
                        <h4 class="text-primary" style="margin: 0; font-size: 1.1rem; font-weight: 700;">${item.ticker}</h4>
                        <span class="text-muted text-sm">${item.name}</span>
                    </div>
                    <p class="text-sm text-muted" style="margin: 8px 0 0 0; line-height: 1.4;">${item.reason}</p>
                `;

                card.addEventListener('click', () => {
                    document.getElementById('stock-search-input').value = item.ticker;
                    fetchStockInsights(item.ticker);
                });
                
                container.appendChild(card);
            });
        } catch (err) {
            console.error('Error fetching recs:', err);
        }
    }

    // -------------------------------------------------------------
    // 7. LEARN & GAMIFIED FINANCIAL LITERACY MODULE
    // -------------------------------------------------------------
    const topicsByLevel = {
        'Beginner': {
            'INVESTING BASICS': ['What is a Stock?', 'What is a Bond?', 'Compound Interest', 'Saving vs Investing', 'Inflation Basics'],
            'MARKET FUNDAMENTALS': ['How the Stock Market Works', 'What is a Dividend?', 'Market Capitalization']
        },
        'Intermediate': {
            'INVESTING STRATEGIES': ['Dollar-Cost Averaging', 'Asset Allocation', 'Diversification', 'Risk vs Return'],
            'MARKET INSTRUMENTS': ['Exchange Traded Funds (ETFs)', 'Mutual Funds', 'Index Funds', 'Price-to-Earnings (P/E) Ratio']
        },
        'Advanced': {
            'COMPLEX STRATEGIES': ['Options & Derivatives', 'Short Selling', 'Margin Trading', 'Tax-Loss Harvesting'],
            'DEEP ANALYSIS': ['Discounted Cash Flow (DCF)', 'EBITDA & Profit Margins', 'Quantitative Easing', 'Yield Curve Inversions']
        }
    };

    let activeLevel = 'Beginner';
    let selectedTopic = null;

    // Quiz Questions for Gamified Literacy Arena
    const quizQuestions = [
        {
            text: "What is compound interest?",
            options: [
                "Interest calculated on the initial principal only",
                "Interest earned on both principal and accumulated interest (Interest on interest)",
                "A penalty charged by banks for early withdrawals"
            ],
            answerIndex: 1,
            explanation: "Compound interest is calculated on the initial principal, which also includes all of the accumulated interest from previous periods. It creates exponential growth over time."
        },
        {
            text: "If inflation is 5% and your savings account pays 2% interest, what is happening to your purchasing power?",
            options: [
                "It is increasing because you are earning interest",
                "It is staying exactly the same",
                "It is decreasing because inflation is higher than your interest rate"
            ],
            answerIndex: 2,
            explanation: "When inflation (5%) exceeds your nominal yield (2%), your real rate of return is negative (-3%), meaning your money loses buying power over time."
        },
        {
            text: "Which of these investment types is generally considered to have the lowest volatility?",
            options: [
                "Individual Tech Stocks",
                "Government Bonds",
                "Cryptocurrency Assets"
            ],
            answerIndex: 1,
            explanation: "Government bonds are backed by sovereign nations and pay regular coupon interest, making them significantly safer and less volatile than stocks or crypto."
        },
        {
            text: "What does asset allocation mean?",
            options: [
                "Choosing which broker account is safest to hold cash",
                "Distributing your investments across different asset classes like stocks, bonds, and gold",
                "Selling off losing stocks at the end of the year for tax write-offs"
            ],
            answerIndex: 1,
            explanation: "Asset allocation is the strategy of dividing an investment portfolio among different asset categories (e.g. equities, fixed-income, cash) to balance risk and reward."
        },
        {
            text: "What does the Price-to-Earnings (P/E) ratio indicate?",
            options: [
                "How much investors are willing to pay per dollar of a company's annual earnings",
                "The total debt load of a company relative to its cash holdings",
                "The dividend payout rate of a company"
            ],
            answerIndex: 0,
            explanation: "The P/E ratio is a valuation metric calculated by dividing the stock price by earnings-per-share. It tells you if a stock is cheap or expensive relative to earnings."
        }
    ];

    let quizState = {
        questionIndex: 0,
        score: 0,
        streak: 0,
        activeXP: 0,
        level: 'Novice Investor 🌟'
    };

    function initLearnModule() {
        // Bind level switch pills
        document.querySelectorAll('.level-pill-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.level-pill-btn').forEach(b => {
                    b.style.background = 'transparent';
                    b.style.color = 'var(--text-muted)';
                    b.style.fontWeight = '400';
                });
                btn.style.background = 'rgba(245, 158, 11, 0.1)';
                btn.style.color = 'var(--accent)';
                btn.style.fontWeight = '600';
                
                activeLevel = btn.getAttribute('data-level');
                renderTopicsList();
            });
        });

        // Search text binding
        document.getElementById('topic-search-input').addEventListener('input', () => {
            renderTopicsList();
        });

        // Custom topic ask button
        document.getElementById('ask-custom-topic-btn').addEventListener('click', () => {
            const customQuery = document.getElementById('custom-topic-input').value.trim();
            if (customQuery) {
                fetchConceptExplanation(customQuery);
            }
        });

        // Render default lists
        renderTopicsList();
        loadQuizXPProgress();
        initQuizArena();
    }

    // Toggle concept directory vs quiz panel
    document.getElementById('learn-tab-dict-btn').addEventListener('click', () => {
        document.getElementById('learn-tab-dict-btn').style.borderBottom = '2px solid var(--accent)';
        document.getElementById('learn-tab-dict-btn').style.color = 'var(--accent)';
        document.getElementById('learn-tab-quiz-btn').style.borderBottom = 'none';
        document.getElementById('learn-tab-quiz-btn').style.color = 'var(--text-muted)';

        document.getElementById('learn-dict-panel').style.display = 'flex';
        document.getElementById('learn-quiz-panel').style.display = 'none';
    });

    document.getElementById('learn-tab-quiz-btn').addEventListener('click', () => {
        document.getElementById('learn-tab-quiz-btn').style.borderBottom = '2px solid var(--accent)';
        document.getElementById('learn-tab-quiz-btn').style.color = 'var(--accent)';
        document.getElementById('learn-tab-dict-btn').style.borderBottom = 'none';
        document.getElementById('learn-tab-dict-btn').style.color = 'var(--text-muted)';

        document.getElementById('learn-dict-panel').style.display = 'none';
        document.getElementById('learn-quiz-panel').style.display = 'block';
    });

    function renderTopicsList() {
        const container = document.getElementById('topics-list-container');
        const filterText = document.getElementById('topic-search-input').value.toLowerCase();
        
        container.innerHTML = '';
        const categorisedTopics = topicsByLevel[activeLevel];

        Object.entries(categorisedTopics).forEach(([category, items]) => {
            const filteredItems = items.filter(item => item.toLowerCase().includes(filterText));
            if (filteredItems.length === 0) return;

            const categoryBox = document.createElement('div');
            categoryBox.innerHTML = `
                <h4 class="text-muted" style="font-size: 0.75rem; margin-bottom: 12px; font-weight: 700; letter-spacing: 1px;">
                    <span style="display: inline-block; width: 12px; height: 12px; background: var(--border-glass); border-radius: 3px; margin-right: 8px;"></span>
                    ${category}
                </h4>
            `;

            const btnStack = document.createElement('div');
            btnStack.className = 'flex flex-column gap-1';
            
            filteredItems.forEach(topic => {
                const btn = document.createElement('button');
                btn.className = 'list-group-item';
                btn.style.width = '100%';
                btn.style.textAlign = 'left';
                btn.innerText = topic;

                if (selectedTopic === topic) {
                    btn.classList.add('active');
                }

                btn.addEventListener('click', () => {
                    document.querySelectorAll('.list-group-item').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    fetchConceptExplanation(topic);
                });

                btnStack.appendChild(btn);
            });

            categoryBox.appendChild(btnStack);
            container.appendChild(categoryBox);
        });
    }

    async function fetchConceptExplanation(topic) {
        selectedTopic = topic;
        document.getElementById('concept-empty-state').style.display = 'none';
        document.getElementById('concept-detail-view').style.display = 'block';
        
        document.getElementById('active-concept-title').innerText = topic;
        document.getElementById('active-concept-subtitle').innerText = `${activeLevel} Level Explanation`;
        
        const textContainer = document.getElementById('concept-explanation-text');
        const loader = document.getElementById('concept-explanation-loader');
        
        textContainer.innerText = '';
        loader.classList.remove('hidden');

        const prompt = `Act as an expert financial educator. Explain the financial concept of "${topic}" to a ${activeLevel} investor. Your response must be exactly around 50 words in total. Provide a clear plain-English definition and a completely unique, creative real-world example. Make this explanation fresh and different from standard textbook answers. (Request ID: ${Date.now()})`;

        try {
            const res = await fetch('/api/chat/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: prompt })
            });
            const data = await res.json();
            textContainer.innerText = data.reply || 'Tutor request failed. Try again.';
        } catch (err) {
            textContainer.innerText = 'Unable to reach the tutor API.';
        } finally {
            loader.classList.add('hidden');
        }
    }

    // GAMIFIED LITERACY (QUIZ ARENA FUNCTIONS)
    function loadQuizXPProgress() {
        // Load persistent XP
        const cachedXP = localStorage.getItem('finguide_xp');
        const cachedLvl = localStorage.getItem('finguide_level');

        if (cachedXP) quizState.activeXP = parseInt(cachedXP);
        if (cachedLvl) quizState.level = cachedLvl;

        updateXPProgressUI();
    }

    function saveQuizXPProgress() {
        localStorage.setItem('finguide_xp', quizState.activeXP.toString());
        localStorage.setItem('finguide_level', quizState.level);
    }

    function calculateLevelRank(xp) {
        if (xp >= 1000) return { rank: 'FinGuide Wizard 🧙‍♂️', next: 2000, max: 2000, base: 1000 };
        if (xp >= 500) return { rank: 'Wealth Builder 💎', next: 1000, max: 1000, base: 500 };
        if (xp >= 200) return { rank: 'Smart Saver 🚀', next: 500, max: 500, base: 200 };
        return { rank: 'Novice Investor 🌟', next: 200, max: 200, base: 0 };
    }

    function updateXPProgressUI() {
        const stats = calculateLevelRank(quizState.activeXP);
        
        // Level up trigger check
        if (quizState.level !== stats.rank) {
            triggerLevelUpNotification(stats.rank);
            quizState.level = stats.rank;
        }

        document.getElementById('quiz-badge-rank').innerText = stats.rank;
        document.getElementById('quiz-xp-count').innerText = `${quizState.activeXP} XP`;
        
        if (stats.next === 2000) {
            document.getElementById('quiz-xp-next').innerText = 'max level';
        } else {
            document.getElementById('quiz-xp-next').innerText = `next: ${stats.next} XP`;
        }

        // Circular stroke math
        const progressInLevel = quizState.activeXP - stats.base;
        const totalNeededInLevel = stats.max - stats.base;
        const percentage = Math.min(100, Math.max(0, (progressInLevel / totalNeededInLevel) * 100));

        // SVG circle math: circumference = 2 * PI * r = 2 * 3.14159 * 40 = 251.2
        const circleRadius = 40;
        const circumference = 2 * Math.PI * circleRadius;
        const offset = circumference - (percentage / 100) * circumference;

        document.getElementById('xp-svg-progress').style.strokeDashoffset = offset;
        saveQuizXPProgress();
    }

    function triggerLevelUpNotification(newRankName) {
        const notification = document.getElementById('level-up-card');
        document.getElementById('level-up-text').innerHTML = `Congratulations! You leveled up to <strong>${newRankName}</strong>!`;
        notification.classList.remove('hidden');
        notification.style.display = 'block';

        setTimeout(() => {
            notification.classList.add('hidden');
            notification.style.display = 'none';
        }, 6000);
    }

    function initQuizArena() {
        quizState.questionIndex = 0;
        quizState.score = 0;
        
        document.getElementById('quiz-arena-view').style.display = 'block';
        document.getElementById('quiz-complete-view').style.display = 'none';
        document.getElementById('quiz-feedback-box').style.display = 'none';

        loadActiveQuestion();
    }

    function loadActiveQuestion() {
        const question = quizQuestions[quizState.questionIndex];
        
        document.getElementById('quiz-question-number').innerText = `Question ${quizState.questionIndex + 1} of ${quizQuestions.length}`;
        document.getElementById('quiz-question-text').innerText = question.text;
        
        const optionsList = document.getElementById('quiz-options-container');
        optionsList.innerHTML = '';

        question.options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.className = 'quiz-option';
            btn.innerText = opt;
            
            btn.addEventListener('click', () => {
                selectQuizOption(idx);
            });

            optionsList.appendChild(btn);
        });

        document.getElementById('quiz-feedback-box').style.display = 'none';
    }

    function selectQuizOption(selectedIndex) {
        const question = quizQuestions[quizState.questionIndex];
        const optionsButtons = document.querySelectorAll('.quiz-option');

        // Disable options
        optionsButtons.forEach((btn, idx) => {
            btn.disabled = true;
            if (idx === question.answerIndex) {
                btn.classList.add('correct');
            } else if (idx === selectedIndex) {
                btn.classList.add('incorrect');
            }
        });

        const feedbackBox = document.getElementById('quiz-feedback-box');
        const feedbackStatus = document.getElementById('quiz-feedback-status');
        const feedbackExp = document.getElementById('quiz-feedback-explanation');

        feedbackBox.classList.remove('hidden');
        feedbackBox.style.display = 'block';

        if (selectedIndex === question.answerIndex) {
            feedbackStatus.innerText = 'Correct! 🎉 +100 XP';
            feedbackStatus.className = 'mb-2 text-success font-bold';
            
            // Add points
            quizState.score++;
            quizState.activeXP += 100;
            updateXPProgressUI();
        } else {
            feedbackStatus.innerText = 'Incorrect ⚠️';
            feedbackStatus.className = 'mb-2 text-danger font-bold';
        }

        feedbackExp.innerText = question.explanation;
    }

    document.getElementById('quiz-next-question-btn').addEventListener('click', () => {
        if (quizState.questionIndex < quizQuestions.length - 1) {
            quizState.questionIndex++;
            loadActiveQuestion();
        } else {
            // Quiz complete
            document.getElementById('quiz-arena-view').style.display = 'none';
            document.getElementById('quiz-complete-view').classList.remove('hidden');
            document.getElementById('quiz-complete-view').style.display = 'block';
            
            document.getElementById('quiz-score-summary').innerText = `You answered ${quizState.score} out of ${quizQuestions.length} questions correctly and earned ${quizState.score * 100} XP!`;
        }
    });

    document.getElementById('quiz-replay-btn').addEventListener('click', () => {
        initQuizArena();
    });

    // -------------------------------------------------------------
    // 8. DYNAMIC RISK ASSESSMENT QUESTIONNAIRE
    // -------------------------------------------------------------
    const riskQuestions = [
        {
            text: "What is your primary investment goal?",
            options: [
                { label: "Preserve my money (Low Risk)", points: 2 },
                { label: "Steady growth over time (Medium Risk)", points: 5 },
                { label: "Maximize returns quickly (High Risk)", points: 10 }
            ]
        },
        {
            text: "How would you react if your portfolio lost 20% in one month?",
            options: [
                { label: "Panic and sell everything immediately", points: 0 },
                { label: "Wait it out patiently, doing nothing", points: 5 },
                { label: "See it as an opportunity and buy more", points: 10 }
            ]
        },
        {
            text: "When do you plan to withdraw your investments?",
            options: [
                { label: "Within 1-3 years (Short Horizon)", points: 2 },
                { label: "In 3-7 years (Medium Horizon)", points: 5 },
                { label: "10+ years from now (Long Horizon)", points: 10 }
            ]
        }
    ];

    let riskSurveyState = {
        currentIndex: 0,
        accumulatedScore: 0
    };

    document.getElementById('start-risk-btn').addEventListener('click', () => {
        document.getElementById('risk-intro-view').style.display = 'none';
        document.getElementById('risk-survey-view').classList.remove('hidden');
        document.getElementById('risk-survey-view').style.display = 'block';

        riskSurveyState.currentIndex = 0;
        riskSurveyState.accumulatedScore = 0;
        loadRiskQuestion();
    });

    function loadRiskQuestion() {
        const question = riskQuestions[riskSurveyState.currentIndex];
        
        document.getElementById('risk-question-indicator').innerText = `Question ${riskSurveyState.currentIndex + 1} of ${riskQuestions.length}`;
        document.getElementById('risk-question-title').innerText = question.text;

        const optionsList = document.getElementById('risk-options-container');
        optionsList.innerHTML = '';

        question.options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.className = 'btn btn-secondary text-left justify-start';
            btn.style.width = '100%';
            btn.style.padding = '16px';
            btn.style.display = 'block';
            btn.style.marginBottom = '10px';
            btn.innerText = opt.label;

            btn.addEventListener('click', () => {
                selectRiskAnswer(opt.points);
            });

            optionsList.appendChild(btn);
        });
    }

    async function selectRiskAnswer(points) {
        riskSurveyState.accumulatedScore += points;

        if (riskSurveyState.currentIndex < riskQuestions.length - 1) {
            riskSurveyState.currentIndex++;
            loadRiskQuestion();
        } else {
            // Survey complete! Submit to api
            document.getElementById('risk-survey-view').style.display = 'none';
            document.getElementById('risk-result-view').classList.remove('hidden');
            document.getElementById('risk-result-view').style.display = 'flex';

            try {
                const res = await fetch('/api/user/risk-assessment', {
                    method: 'POST',
                    headers: apiHeaders,
                    body: JSON.stringify({ score: riskSurveyState.accumulatedScore })
                });
                const data = await res.json();
                const resultCategory = data.risk_profile; // Low, Medium, High

                document.getElementById('risk-result-rating-text').innerText = `${resultCategory} Risk`;
                
                let desc = '';
                if (resultCategory === 'Low') {
                    desc = "We recommend safe investments like government bonds and highly diversified ETFs.";
                    document.getElementById('risk-result-rating-text').className = 'text-accent';
                } else if (resultCategory === 'High') {
                    desc = "You can afford higher volatility. Consider a stock-heavy portfolio targeting aggressive growth.";
                    document.getElementById('risk-result-rating-text').className = 'text-danger';
                } else {
                    desc = "A balanced portfolio of 60% stocks (ETFs) and 40% bonds is ideal for you.";
                    document.getElementById('risk-result-rating-text').className = 'text-accent';
                }
                
                document.getElementById('risk-result-desc-text').innerText = desc;

            } catch (err) {
                console.error('Error posting risk score:', err);
            }
        }
    }

    document.getElementById('risk-finish-btn').addEventListener('click', () => {
        switchTab('overview');
    });

    // -------------------------------------------------------------
    // 9. FLOATING AI CHATBOT DIALOGUE WIDGET
    // -------------------------------------------------------------
    const chatbotTrigger = document.getElementById('chatbot-trigger-btn');
    const chatbotPanel = document.getElementById('chatbot-panel-widget');
    const closeChatbot = document.getElementById('close-chatbot-btn');
    const chatForm = document.getElementById('chatbot-input-form');
    const chatInput = document.getElementById('chatbot-user-input');
    const messagesBox = document.getElementById('chatbot-messages-box');

    let chatbotOpen = false;

    chatbotTrigger.addEventListener('click', () => {
        if (!chatbotOpen) {
            openChatbotPanel();
        } else {
            closeChatbotPanel();
        }
    });

    closeChatbot.addEventListener('click', () => {
        closeChatbotPanel();
    });

    function openChatbotPanel() {
        chatbotPanel.style.display = 'flex';
        chatbotPanel.classList.add('animate-fade-in');
        chatbotOpen = true;
        chatInput.focus();
    }

    function closeChatbotPanel() {
        chatbotPanel.style.display = 'none';
        chatbotOpen = false;
    }

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const msgText = chatInput.value.trim();
        if (!msgText) return;

        // Add user bubble
        appendChatBubble(msgText, 'user');
        chatInput.value = '';

        // Add loading bot bubble
        const tempBotId = 'bot-temp-' + Date.now();
        appendChatBubble('thinking...', 'bot', tempBotId);
        
        try {
            const res = await fetch('/api/chat/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: msgText })
            });

            const data = await res.json();
            
            // Replace thinking text
            document.getElementById(tempBotId).innerText = data.reply || 'No response returned from adviser.';
        } catch (err) {
            document.getElementById(tempBotId).innerText = 'Error connecting to chatbot adviser.';
        }
    });

    function appendChatBubble(text, sender, id = null) {
        const bubble = document.createElement('div');
        bubble.className = `message message-${sender} align-self-${sender === 'user' ? 'end' : 'start'}`;
        if (id) bubble.id = id;
        bubble.innerText = text;
        
        messagesBox.appendChild(bubble);
        messagesBox.scrollTop = messagesBox.scrollHeight;
    }

    // -------------------------------------------------------------
    // 10. INITIAL KICK-OFF
    // -------------------------------------------------------------
    switchTab('overview');
});
