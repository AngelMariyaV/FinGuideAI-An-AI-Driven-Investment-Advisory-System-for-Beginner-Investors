# High-quality mock financial explanations for offline/fallback mode
import re

MOCK_TOPICS = {
    # Repo Rate
    'repo rate': {
        'Beginner': "Repo rate is the interest rate that the central bank charges commercial banks when they borrow money. Think of it like a bank's bank. When the repo rate goes up, it becomes more expensive for banks to borrow, which eventually makes home loans and car loans more expensive for us.",
        'Intermediate': "Repo rate (Repurchase Rate) is the rate at which the central bank lends short-term money to commercial banks against government securities. It is a critical monetary policy tool. If the central bank wants to reduce inflation, it increases the repo rate, making borrowing costlier and slowing down economic activity.",
        'Advanced': "The Repo Rate acts as the primary policy rate to signal the stance of monetary policy and anchor short-term interest rates. In a repo transaction, a bank sells government securities to the central bank with an agreement to repurchase them at a future date at a specified price, where the price difference represents the repo rate. Adjustments in the repo rate impact credit expansion, money supply (M3), and yield curves."
    },
    'what is repo rate': {
        'Beginner': "Repo rate is the interest rate that the central bank charges commercial banks when they borrow money. Think of it like a bank's bank. When the repo rate goes up, it becomes more expensive for banks to borrow, which eventually makes home loans and car loans more expensive for us.",
        'Intermediate': "Repo rate (Repurchase Rate) is the rate at which the central bank lends short-term money to commercial banks against government securities. It is a critical monetary policy tool. If the central bank wants to reduce inflation, it increases the repo rate, making borrowing costlier and slowing down economic activity.",
        'Advanced': "The Repo Rate acts as the primary policy rate to signal the stance of monetary policy and anchor short-term interest rates. In a repo transaction, a bank sells government securities to the central bank with an agreement to repurchase them at a future date at a specified price, where the price difference represents the repo rate. Adjustments in the repo rate impact credit expansion, money supply (M3), and yield curves."
    },
    'reverse repo rate': {
        'Beginner': "Reverse repo rate is the interest rate that the central bank pays to commercial banks when they park their extra money with the central bank. It's like the central bank paying interest on a safe savings account.",
        'Intermediate': "Reverse repo rate is the rate at which the central bank borrows money from commercial banks. It is a key monetary policy tool used to absorb excess liquidity from the banking system, thereby controlling the money supply and curbing inflation.",
        'Advanced': "The Reverse Repo Rate is the rate at which the central bank absorbs liquidity from commercial banks against the collateral of government securities. It acts as the floor of the liquidity adjustment corridor, helping manage systemic liquidity surpluses and anchor short-term interest rates."
    },
    'what is reverse repo rate': {
        'Beginner': "Reverse repo rate is the interest rate that the central bank pays to commercial banks when they park their extra money with the central bank. It's like the central bank paying interest on a safe savings account.",
        'Intermediate': "Reverse repo rate is the rate at which the central bank borrows money from commercial banks. It is a key monetary policy tool used to absorb excess liquidity from the banking system, thereby controlling the money supply and curbing inflation.",
        'Advanced': "The Reverse Repo Rate is the rate at which the central bank absorbs liquidity from commercial banks against the collateral of government securities. It acts as the floor of the liquidity adjustment corridor, helping manage systemic liquidity surpluses and anchor short-term interest rates."
    },
    'equity': {
        'Beginner': "Equity represents ownership in an asset or business, such as shares in a company. For example, if you own 10% of a company, your equity is worth 10% of its total value. It is the value of your ownership after all debts are paid off.",
        'Intermediate': "Equity is the value of an ownership interest in property or a business. In corporate finance, it is the amount of funds contributed by the owners (shareholders) plus retained earnings. For a homeowner, equity is the property's market value minus any outstanding mortgage balance.",
        'Advanced': "Equity represents the residual claim on the assets of a corporation or entity after all liabilities are deducted (Assets - Liabilities = Equity). In capital structure analysis, equity holders bear the highest risk but capture the upside potential of growth through capital appreciation and dividends."
    },
    'what is equity': {
        'Beginner': "Equity represents ownership in an asset or business, such as shares in a company. For example, if you own 10% of a company, your equity is worth 10% of its total value. It is the value of your ownership after all debts are paid off.",
        'Intermediate': "Equity is the value of an ownership interest in property or a business. In corporate finance, it is the amount of funds contributed by the owners (shareholders) plus retained earnings. For a homeowner, equity is the property's market value minus any outstanding mortgage balance.",
        'Advanced': "Equity represents the residual claim on the assets of a corporation or entity after all liabilities are deducted (Assets - Liabilities = Equity). In capital structure analysis, equity holders bear the highest risk but capture the upside potential of growth through capital appreciation and dividends."
    },
    # Beginner topics
    'what is a stock?': {
        'Beginner': "A stock represents ownership in a corporation. When you buy a share of stock, you are purchasing a tiny piece of the company. Example: If you buy one share of Apple (AAPL), you own a small fraction of Apple's assets and earnings, allowing you to profit if the company grows.",
        'Intermediate': "Stocks, or equities, are financial instruments representing ownership in a company's assets and earnings. Companies issue stock to raise capital for expansion. Example: A tech firm issues 1 million shares; buying 10,000 shares gives you a 1% equity stake, entitling you to voting rights and capital appreciation.",
        'Advanced': "Equity securities represent residual claims on a corporation's assets and cash flows after senior debt obligations are met. Valuation is derived from discounted future free cash flows. Example: Purchasing shares in a leveraged buyout target provides exposure to high equity beta and potential recapitalization returns."
    },
    'what is a bond?': {
        'Beginner': "A bond is like a loan you give to a company or government. In return, they promise to pay you back the full amount on a specific date, plus regular interest payments along the way. Example: Buying a $1,000 government bond paying 4% interest yields $40 annually until maturity.",
        'Intermediate': "Bonds are fixed-income instruments representing loans made by investors to borrowers (typically corporate or governmental). They pay periodic coupon payments and return principal at maturity. Example: A municipal bond with a 5% yield pays semiannual interest, offering tax-exempt income to finance local infrastructure.",
        'Advanced': "Debt covenants define the risk profile of bonds, which are valued via yield-to-maturity (YTM) calculations. Prices fluctuate inversely with market interest rates. Example: An investor buys a corporate debenture at a discount to par, hedging duration risk using interest rate swaps to lock in credit spreads."
    },
    'compound interest': {
        'Beginner': "Compound interest is earning interest on your interest, causing your money to grow faster over time. It's like a snowball rolling down a hill. Example: If you invest $100 at 10% annual interest, you earn $10 the first year, making $110. The next year, you earn 10% of $110 ($11), totaling $121.",
        'Intermediate': "Compound interest is the addition of interest to the principal sum of a loan or deposit, where interest accumulated earns interest thereafter. Example: A $10,000 investment compounded monthly at a nominal rate of 6% yields an effective annual rate (EAR) of 6.17%, accelerating capital growth over a 10-year horizon.",
        'Advanced': "Compounding frequency determines the asymptotic limit of capital accumulation, governed by the formula A = P * e^(rt) for continuous compounding. Example: Multi-period derivative valuation relies on continuous compounding of risk-free rates to calibrate arbitrage-free pricing models for equity options."
    },
    'saving vs investing': {
        'Beginner': "Saving is putting money aside in a safe place (like a bank account) for short-term goals. Investing is using your money to buy assets (like stocks or real estate) to build wealth over the long term, though it comes with risk. Example: Saving $100 cash preserves it; investing $100 in stocks could grow it to $150 or drop it to $80.",
        'Intermediate': "Saving prioritizes liquidity and preservation of capital, usually via low-yield insured accounts. Investing seeks capital appreciation or income by committing capital to assets with market risk. Example: Keeping emergency funds in a high-yield savings account (HYSA) at 4% vs. allocating discretionary capital to an index fund targeting 8-10% historical returns.",
        'Advanced': "The dichotomy between saving and investing is characterized by the trade-off between risk-free real rates of return and equity risk premiums. Example: Retaining cash reserves yields negative real returns under high inflation, whereas strategic asset allocation targets efficient frontier optimization to maximize risk-adjusted yields."
    },
    'inflation basics': {
        'Beginner': "Inflation is the general rise in prices over time, which means your money buys less than it did before. Example: If inflation is 3%, a bag of chips that cost $1.00 this year will cost $1.03 next year. Over time, your savings lose purchasing power unless they earn interest.",
        'Intermediate': "Inflation measures the rate at which the general level of prices for goods and services rises, eroding purchasing power. Central banks manage inflation via monetary policy. Example: When the CPI rises by 4% annually, a consumer requires $104 next year to purchase the same basket of goods that costs $100 today.",
        'Advanced': "Inflation dynamics are driven by demand-pull and cost-push factors, directly impacting nominal yields and asset valuations. Example: To combat core PCE inflation exceeding 2%, the Federal Reserve initiates quantitative tightening, driving short-term interest rates upward and compressing equity market valuation multiples."
    },
    'how the stock market works': {
        'Beginner': "The stock market is like a giant digital marketplace where buyers and sellers trade shares of public companies. Prices go up when more people want to buy, and down when more want to sell. Example: If a company reports huge profits, many people want to buy its shares, driving the stock price up.",
        'Intermediate': "The stock market is a network of exchanges (like the NYSE or Nasdaq) where shares of publicly held companies are issued and traded. Market makers facilitate liquidity by matching buy and sell orders. Example: A broker routes a limit order to purchase 100 shares of Microsoft, executing at the national best bid and offer (NBBO).",
        'Advanced': "Modern stock markets are electronic order-driven markets governed by continuous double auction mechanisms. Algorithmic trading and dark pools manage large block orders to minimize market impact. Example: High-frequency trading firms exploit microsecond price discrepancies between futures contracts and underlying basket equities to capture arbitrage spreads."
    },
    'what is a dividend?': {
        'Beginner': "A dividend is a share of a company's profits paid out regularly to its shareholders as a reward for owning their stock. Example: If a company pays a dividend of $1 per share annually and you own 100 shares, they will pay you $100 in cash every year.",
        'Intermediate': "Dividends are distributions of a portion of a company's earnings to a class of its shareholders, approved by the board of directors. Example: A mature utility company with stable cash flows maintains a 4% dividend yield, distributing quarterly cash payments to investors seeking steady income.",
        'Advanced': "Dividend policy reflects a firm's capital allocation strategy, subject to the Modigliani-Miller theorem under frictionless markets. Dividend payouts signal firm health but reduce retained earnings for reinvestment. Example: A company initiates a share buyback instead of a dividend hike to return capital tax-efficiently, boosting EPS."
    },
    'market capitalization': {
        'Beginner': "Market capitalization (or market cap) is the total dollar value of a company's shares. It shows how big a company is. Example: If a company has 10 million shares outstanding and each share is worth $50, its market cap is $500 million, making it a mid-sized company.",
        'Intermediate': "Market capitalization is calculated by multiplying a company's total shares outstanding by the current share price, classifying companies into large-cap, mid-cap, and small-cap. Example: Apple's market cap exceeds $2.5 trillion, placing it in the mega-cap category, which generally offers greater stability than small-caps.",
        'Advanced': "Market capitalization represents the equity value of a firm, distinct from enterprise value which accounts for net debt. Equity indexes weigh components based on free-float adjusted market cap. Example: A small-cap stock experiencing high price volatility sees its index weight shift rapidly, triggering passive fund rebalancing."
    },

    # Intermediate topics
    'dollar-cost averaging': {
        'Beginner': "Dollar-cost averaging means investing a fixed amount of money at regular intervals, regardless of whether stock prices are up or down. Example: Investing $100 every month in an index fund. You buy more shares when prices are low and fewer shares when prices are high.",
        'Intermediate': "Dollar-cost averaging (DCA) reduces the impact of volatility by spreading investment purchases over time. This mitigates timing risk by averaging the share purchase price. Example: Setting an automatic weekly allocation of $50 into an S&P 500 ETF, ensuring you do not buy all shares at a local market peak.",
        'Advanced': "DCA optimizes the cost basis under mean-reverting asset regimes but may underperform lump-sum investing in secular bull markets due to delayed capital deployment. Example: An institutional investor executes a strategic accumulation program over a 6-month window, using DCA to avoid localized execution risk and front-running."
    },
    'asset allocation': {
        'Beginner': "Asset allocation is spreading your money across different types of investments, like stocks, bonds, and cash, to balance risk. Example: If you are young, you might put 80% of your money in stocks (higher risk, higher growth) and 20% in bonds (safer) to build long-term wealth.",
        'Intermediate': "Asset allocation is an investment strategy that aims to balance risk and reward by apportioning a portfolio's assets according to an individual's goals, risk tolerance, and investment horizon. Example: A moderate investor adopts a classic 60/40 portfolio (60% equities for growth, 40% fixed income for capital preservation).",
        'Advanced': "Strategic asset allocation utilizes Mean-Variance Optimization (MVO) to identify portfolios on the efficient frontier. Tactical adjustments are made to exploit short-term asset class pricing anomalies. Example: Rebalancing a portfolio away from overvalued equities into high-yield credit to maintain target portfolio beta."
    },
    'diversification': {
        'Beginner': "Diversification is 'not putting all your eggs in one basket.' By spreading your investments across many companies and industries, you protect yourself if one goes broke. Example: If you invest in 50 different stocks, one company failing won't hurt your overall savings very much.",
        'Intermediate': "Diversification is the practice of allocating capital in a manner that reduces the exposure to any one particular asset or risk. It aims to reduce unsystematic risk in a portfolio. Example: Building a portfolio containing global tech stocks, real estate trusts, treasury bonds, and gold to cushion against market sector drops.",
        'Advanced': "Diversification reduces portfolio variance by combining assets with low or negative correlation coefficients, effectively eliminating idiosyncratic risk while leaving systemic market risk. Example: Adding long-short equity market-neutral funds to a long-only portfolio to lower total portfolio standard deviation."
    },
    'risk vs return': {
        'Beginner': "Risk vs return is the rule that if you want a chance at higher profits, you have to accept a higher risk of losing money. Safe investments usually pay very little. Example: Savings accounts have zero risk but pay low interest; stocks can make you rich but can also crash.",
        'Intermediate': "The risk-return tradeoff states that potential return rises with an increase in risk. Investors require higher returns to compensate for taking on greater volatility and uncertainty. Example: Investing in emerging market startup equities (high risk, high return) versus high-grade corporate bonds (low risk, stable return).",
        'Advanced': "The risk-return spectrum is formalized by the Capital Asset Pricing Model (CAPM), defining expected return as a function of systematic risk (Beta) and the risk-free rate. Example: Calculating the Sharpe ratio of a portfolio to determine if its excess return justifies its level of historical volatility."
    },
    'exchange traded funds (etfs)': {
        'Beginner': "An ETF is like a basket of different stocks or bonds that you can buy and sell on the stock exchange just like a single stock. Example: Buying a share of an S&P 500 ETF gives you instant ownership in the 500 largest US companies with a single transaction.",
        'Intermediate': "An Exchange Traded Fund (ETF) is a type of pooled investment security that operates much like a mutual fund but trades on public exchanges throughout the day at fluctuating prices. Example: Purchasing SPY (S&P 500 ETF) or GLD (Gold ETF) to track specific index or commodity benchmarks with low expense ratios.",
        'Advanced': "ETFs utilize an arbitrage-driven creation and redemption mechanism managed by Authorized Participants (APs) to align secondary market trading prices with the Net Asset Value (NAV). Example: An AP exchanges a basket of component stocks for ETF creation units to capture micro-spreads and maintain liquidity."
    },
    'mutual funds': {
        'Beginner': "A mutual fund pools money from many people to buy a professionally managed collection of stocks or bonds. It only trades once a day after the market closes. Example: Putting $500 into a mutual fund run by a manager who decides which stocks to buy on your behalf.",
        'Intermediate': "Mutual funds are investment vehicles that pool money from multiple investors to purchase securities. They are actively or passively managed and priced at Net Asset Value (NAV) at the end of each trading day. Example: Investing in a Vanguard target-date fund that automatically shifts from stocks to bonds as you near retirement.",
        'Advanced': "Mutual fund performance is evaluated using metrics like Jensen's Alpha and the Information Ratio to assess active manager skill. Redemptions can trigger tax liabilities due to forced capital gains realization. Example: Active mutual fund manager shifts capital to defensive consumer staples to outperform benchmark index during bear markets."
    },
    'index funds': {
        'Beginner': "An index fund is a low-cost mutual fund or ETF that simply copies a famous list of stocks, like the S&P 500, rather than hiring an expensive manager. Example: An S&P 500 index fund matches the performance of the 500 largest companies, giving you steady market-average returns.",
        'Intermediate': "Index funds are passive mutual funds or ETFs designed to replicate the performance of a specific market index. They feature lower expense ratios due to minimal active trading. Example: Investing in the Fidelity 500 Index Fund (FXAIX) to match S&P 500 returns, avoiding high fees associated with active management.",
        'Advanced': "Passive index funds target minimal tracking error relative to their benchmark index, utilizing replication or sampling methodologies. The growth of passive index investing shifts corporate governance dynamics. Example: Tracking the Russell 2000 index requires purchasing illiquid small-caps, resulting in transaction cost friction."
    },
    'price-to-earnings (p/e) ratio': {
        'Beginner': "The P/E ratio is a tool that tells you if a stock is cheap or expensive by comparing its stock price to its earnings. Example: If a stock costs $100 and earns $5 per share, its P/E ratio is 20, meaning you pay $20 for every $1 of earnings.",
        'Intermediate': "The Price-to-Earnings (P/E) ratio compares a company's share price to its earnings per share (EPS). It helps determine market valuation and growth expectations. Example: A growth stock with a P/E of 40 suggests investors expect high future earnings growth, while a value stock with a P/E of 12 indicates low valuation.",
        'Advanced': "Trailing and forward P/E ratios are key multiples in relative valuation, representing the capitalized value of current and projected earnings. P/E is mathematically equivalent to the inverse of the earnings yield. Example: Evaluating a firm's high P/E ratio against its PEG ratio to assess if growth justification is robust."
    },

    # Advanced topics
    'options & derivatives': {
        'Beginner': "Derivatives are financial contracts whose value depends on something else, like a stock's price. Options are contracts that let you buy or sell a stock at a set price before a certain date. Example: Buying an option to purchase Tesla stock at $200 next week, hoping the price rises to $250.",
        'Intermediate': "Derivatives are contracts deriving value from an underlying asset, index, or rate. Options grant the right, but not the obligation, to buy (Call) or sell (Put) an asset at a predetermined strike price. Example: A crop farmer purchases put options on wheat to guarantee a minimum selling price and hedge against market crashes.",
        'Advanced': "Derivatives include swaps, futures, and options, valued using continuous-time pricing models like Black-Scholes. Options Greeks (Delta, Gamma, Theta, Vega) quantify risk exposure to price, time, and volatility. Example: A market maker runs a delta-hedged portfolio, continuously adjusting underlying shares to neutralize gamma risk."
    },
    'short selling': {
        'Beginner': "Short selling is borrowing a stock, selling it immediately, and hoping the price falls so you can buy it back cheaper, return it, and pocket the difference. Example: Borrowing a share at $10, selling it, then buying it back at $6 to return to the lender, making a $4 profit.",
        'Intermediate': "Short selling is an investment strategy that speculates on the decline of a security's price. The investor borrows shares, sells them open-market, and must later buy them back (cover) to close the position. Example: Shorting 100 shares of a weak retail company at $50, hoping to cover at $30 for a $2,000 gain.",
        'Advanced': "Short selling involves locates borrowable shares via prime brokers, paying stock borrow fees, and posting margin. Short sellers face unlimited risk and potential short squeezes if short interest is high. Example: Highly shorted stock surges on positive news, forcing short covers that fuel exponential price spikes."
    },
    'margin trading': {
        'Beginner': "Margin trading means borrowing money from your broker to buy more stocks than you could afford with just your cash. It boosts your potential profits, but also your losses. Example: Using $1,000 of your own cash and borrowing $1,000 to buy $2,000 of stock. If the stock drops 50%, you lose your entire $1,000.",
        'Intermediate': "Margin trading involves purchasing securities using funds borrowed from a broker, using the portfolio as collateral. It magnifies both capital gains and losses. Example: Buying stock on 50% margin; a 10% price increase yields a 20% return on equity, but falling below maintenance margin triggers a margin call.",
        'Advanced': "Margin requirements are regulated by Regulation T (initial margin at 50%) and broker-specified maintenance margins. Margin calls force liquidation of assets if equity value falls below thresholds. Example: Leverage ratio leverage = Assets/Equity. Highly leveraged portfolios face rapid margin-call-induced liquidations during drawdowns."
    },
    'tax-loss harvesting': {
        'Beginner': "Tax-loss harvesting is selling investments that have lost money to offset the taxes you owe on investments that made money, saving you cash on taxes. Example: Selling stock A at a $1,000 loss to offset a $1,000 gain from stock B, reducing your taxable capital gains to zero.",
        'Intermediate': "Tax-loss harvesting is the practice of selling securities at a loss to offset capital gains tax liabilities. The proceeds are often reinvested in similar assets while avoiding wash-sale rules. Example: Selling an underperforming index fund to claim a capital loss, immediately purchasing a similar ETF to maintain market exposure.",
        'Advanced': "Tax-loss harvesting optimizes after-tax returns by transforming paper losses into realized tax assets, subject to Section 1091 Wash Sale regulations (requiring a 30-day window). Example: Realizing short-term losses to offset high-tax short-term gains, shifting tax liability into lower long-term capital gains brackets."
    },
    'discounted cash flow (dcf)': {
        'Beginner': "Discounted Cash Flow (DCF) is a way to value a company by estimating all the money it will make in the future and translating that back into today's dollars. Example: If a company will make $110 next year, and you want a 10% return, that future cash is worth exactly $100 to you today.",
        'Intermediate': "Discounted Cash Flow (DCF) analysis is a valuation method used to estimate the value of an investment based on its expected future cash flows, discounted to their present value using a discount rate. Example: Projecting a firm's cash flows for 5 years, adding terminal value, and discounting them at 8% to see if the stock is undervalued.",
        'Advanced': "DCF valuation calculates Enterprise Value by discounting Free Cash Flow to Firm (FCFF) or Free Cash Flow to Equity (FCFE) at the Weighted Average Cost of Capital (WACC). Example: Modeling long-term growth (g) and cost of debt/equity to compute intrinsic share price, evaluating margin of safety against market price."
    },
    'ebitda & profit margins': {
        'Beginner': "EBITDA shows how much money a company makes from its core business, ignoring taxes, interest, and accounting tricks. Profit margin shows what percentage of sales becomes profit. Example: A company with $100 sales and $20 profit has a 20% profit margin, indicating good efficiency.",
        'Intermediate': "EBITDA stands for Earnings Before Interest, Taxes, Depreciation, and Amortization, representing core operational profitability. Profit margins measure net income relative to revenue. Example: Comparing software companies using EBITDA margin because it strips out differences in debt levels and capital expenditures.",
        'Advanced': "EBITDA serves as a proxy for operating cash flow but ignores capital expenditure requirements (CapEx) and working capital adjustments. Valuation uses EV/EBITDA multiples. Example: Analyzing a leveraged buyout (LBO) target where EBITDA interest coverage determines the firm's capacity to service senior secured debt.",
        'default': "EBITDA stands for Earnings Before Interest, Taxes, Depreciation, and Amortization. It represents operational profitability before capital structure decisions. Profit margins (gross, operating, net) measure efficiency."
    },
    'quantitative easing': {
        'Beginner': "Quantitative easing (QE) is when a central bank prints new money and uses it to buy government bonds, pumping cash directly into the banking system to encourage lending. Example: In a recession, the government prints money to buy bonds, lowering interest rates so people can borrow and spend more.",
        'Intermediate': "Quantitative Easing (QE) is an unconventional monetary policy where central banks purchase government bonds or other financial assets to inject liquidity and lower long-term interest rates. Example: The Fed buying mortgage-backed securities (MBS) to stabilize the housing market and lower mortgage rates during financial crises.",
        'Advanced': "QE expands the central bank balance sheet, lowering risk-free yields and compressing credit spreads, forcing investors into riskier assets (the portfolio balance channel). Example: Central bank purchases trillions in treasury securities, creating excess bank reserves to stimulate nominal GDP and combat deflationary traps."
    },
    'yield curve inversions': {
        'Beginner': "A yield curve inversion is a rare economic sign where short-term bonds pay higher interest than long-term bonds. It usually warns that a recession is coming. Example: Normally, 10-year bonds pay more interest than 2-year bonds. When 2-year bonds pay *more*, the curve is inverted, signaling economic trouble.",
        'Intermediate': "A yield curve inversion occurs when yields on short-term debt instruments exceed yields on long-term debt of the same credit quality. It is a historically reliable predictor of recessions. Example: The yield on the 2-Year Treasury bond rising above the 10-Year Treasury bond, indicating markets expect rate cuts due to economic slowdown.",
        'Advanced': "An inverted yield curve reflects market expectations of falling inflation and subsequent monetary easing. It squeezes bank profitability by compressing net interest margins (borrowing short, lending long). Example: The 10Y-2Y spread falls below zero, indicating term premium compression and signaling high probability of a recession in 12-18 months."
    }
}

def generate_fallback_financial_response(query, level=None):
    # Normalize query
    q = query.strip().lower()
    
    # Determine level: default to Intermediate if not specified or unrecognized
    selected_level = level if level in ['Beginner', 'Intermediate', 'Advanced'] else None
    if not selected_level:
        if 'beginner' in q:
            selected_level = 'Beginner'
        elif 'advanced' in q:
            selected_level = 'Advanced'
        else:
            selected_level = 'Intermediate'
            
    # Try direct matches first (sort by length descending to prevent sub-string collision, e.g. 'repo rate' vs 'reverse repo rate')
    for topic in sorted(MOCK_TOPICS.keys(), key=len, reverse=True):
        if topic in q:
            return MOCK_TOPICS[topic].get(selected_level, MOCK_TOPICS[topic]['Intermediate'])
            
    # Keywords matching for general conversational fallback
    q_clean = re.sub(r'[^a-zA-Z0-9\s]', '', q)
    q_words = set(re.findall(r'\b\w+\b', q_clean))
    
    # Check for reverse repo first to prevent colliding with general repo check
    if "reverse" in q_clean.lower() and ("repo" in q_clean.lower() or "repurchase" in q_clean.lower()):
        return MOCK_TOPICS['reverse repo rate'][selected_level]

    if "repo" in q_words or "repurchase" in q_words:
        return MOCK_TOPICS['repo rate'][selected_level]

    if "equity" in q_words or "equities" in q_words:
        return MOCK_TOPICS['equity'][selected_level]

    if "short" in q_words and "term" in q_words:
        return ("For short-term investment horizons (typically under 2 years), your main focus should be capital preservation and liquidity. "
                "We recommend allocating capital to low-risk instruments such as High-Yield Savings Accounts (HYSAs), Certificates of Deposit (CDs), "
                "or Short-Term Government Treasury Bills. For example, depositing cash into a 5% yield CD guarantees your principal while matching inflation.")
                
    if "long" in q_words and "term" in q_words:
        return ("Long-term investing focuses on compounding capital over 5 to 10+ years to build substantial wealth. "
                "The core strategy is to allocate the majority of assets into equities (such as low-cost S&P 500 index funds or broad global ETFs) "
                "which have historically delivered 8-10% average annual returns, allowing compound interest to work efficiently.")
                
    if "risk" in q_words or "profile" in q_words or "suit" in q_words:
        return ("Understanding your risk tolerance is the foundation of asset allocation. A high risk profile allows for aggressive growth "
                "assets like equities and technology stocks, whereas a conservative profile demands low-volatility assets like bonds and treasury bills. "
                "A balanced approach typically balances both, matching your investment timeline with volatility tolerance.")
                
    if "stock" in q_words or "market" in q_words or "investing" in q_words:
        return ("To start investing in the stock market, focus on diversified holdings to manage volatility. A simple, robust strategy "
                "is to buy broad-market exchange-traded funds (ETFs) like VOO or QQQ, and use dollar-cost averaging (DCA) to invest a set amount monthly, "
                "reducing the risk of bad market timing.")
                
    # Generic, very professional fallback response
    return ("FinGuide Financial Advisor: To optimize your portfolio, we recommend analyzing your target time horizon and risk tolerance. "
            "A diversified asset mix of low-cost broad index funds, balanced with cash equivalents or fixed-income bonds based on your profile, "
            "offers the most robust long-term risk-adjusted returns. Let me know if you would like me to explain any specific concept in detail!")
