-- FXVelora catalog and configuration seeds.
-- Run after scripts/unified_setup.sql and after promoting an admin account.
-- Safe to re-run: existing catalog entries are left unchanged.
--
-- Replace the demo wallet addresses below with your own before accepting deposits.

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM public.admin_users admin
        JOIN public.users profile ON profile.id = admin.id
    ) THEN
        RAISE EXCEPTION 'Promote an account to admin before running seed_all_data.sql';
    END IF;
END;
$$;

-- Investment plans
INSERT INTO public.investment_plans
    (name, plan_type, min_amount, max_amount, roi_percentage, duration_days, description, features, asset_category, specific_asset)
SELECT seed.*
FROM (VALUES
    ('Basic Plan', 'basic'::plan_type, 1000.00, 9999.99, 5.00, 7, 'Perfect for beginners starting their investment journey', '["24/7 Support", "Basic Analytics", "Mobile App Access"]'::jsonb, 'crypto', 'Bitcoin (BTC)'),
    ('Silver Plan', 'silver'::plan_type, 10000.00, 49999.99, 10.00, 14, 'Enhanced returns for growing investors', '["Priority Support", "Advanced Analytics", "Copy Trading Access", "Mobile App Access"]'::jsonb, 'crypto', 'Ethereum (ETH)'),
    ('Gold Plan', 'gold'::plan_type, 50000.00, 149999.99, 15.00, 21, 'Premium features for serious investors', '["VIP Support", "Pro Analytics", "Copy Trading Access", "Signal Alerts", "Dedicated Account Manager"]'::jsonb, 'physical', 'Gold'),
    ('Platinum Plan', 'platinum'::plan_type, 150000.00, 499999.99, 20.00, 30, 'Elite investment experience', '["24/7 VIP Support", "Professional Analytics", "Unlimited Copy Trading", "Premium Signals", "Personal Account Manager", "Tax Optimization"]'::jsonb, 'stocks', 'Apple (AAPL)'),
    ('Diamond Plan', 'diamond'::plan_type, 500000.00, 9999999.99, 30.00, 45, 'Ultimate investment package for high net worth individuals', '["Concierge Support", "Institutional Grade Analytics", "Private Signal Room", "Custom Trading Strategies", "Executive Account Team", "Legal & Tax Services"]'::jsonb, 'forex', 'EUR/USD'),
    ('XRP Growth Plan', 'basic'::plan_type, 2000.00, 24999.99, 8.00, 14, 'Entry-level XRP investment with steady returns. Leverage Ripple''s institutional payment network for consistent yield generation.', '["24/7 Support", "Basic Analytics", "Mobile App Access", "XRP Market Reports"]'::jsonb, 'crypto', 'XRP (XRP)'),
    ('XRP Premium Plan', 'silver'::plan_type, 25000.00, 99999.99, 14.00, 30, 'Premium XRP allocation with enhanced ROI. Access advanced XRPL analytics and on-demand liquidity insights.', '["Priority Support", "Advanced Analytics", "Copy Trading Access", "XRPL DEX Insights", "Mobile App Access"]'::jsonb, 'crypto', 'XRP (XRP)'),
    ('XRP Elite Plan', 'gold'::plan_type, 100000.00, 500000.00, 22.00, 45, 'Institutional-grade XRP investment vehicle. Includes direct access to cross-border payment flow analytics and premium ODL corridor strategies.', '["VIP Support", "Pro Analytics", "Premium Signals", "ODL Flow Access", "Dedicated Account Manager", "Tax Optimization"]'::jsonb, 'crypto', 'XRP (XRP)')
) AS seed(name, plan_type, min_amount, max_amount, roi_percentage, duration_days, description, features, asset_category, specific_asset)
WHERE NOT EXISTS (
    SELECT 1 FROM public.investment_plans existing WHERE existing.name = seed.name
);

-- Payment methods
INSERT INTO public.payment_methods (name, type, details)
SELECT seed.name, seed.type, seed.details
FROM (VALUES
    ('Bitcoin (BTC)', 'crypto', '{"symbol": "BTC", "network": "Bitcoin", "address": "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh"}'::jsonb),
    ('Ethereum (ETH)', 'crypto', '{"symbol": "ETH", "network": "Ethereum", "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb"}'::jsonb),
    ('Tether (USDT)', 'crypto', '{"symbol": "USDT", "network": "TRC20", "address": "TYASr3QxxxxxxxxxxxxxxxxxxxxxxxxxX"}'::jsonb),
    ('Solana (SOL)', 'crypto', '{"symbol": "SOL", "network": "Solana", "address": "7dHbWXmcixxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"}'::jsonb)
) AS seed(name, type, details)
WHERE NOT EXISTS (
    SELECT 1 FROM public.payment_methods existing WHERE existing.name = seed.name
);

-- Crypto addresses
INSERT INTO public.crypto_addresses (crypto_symbol, crypto_name, wallet_address, network)
VALUES
    ('BTC', 'Bitcoin', 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', 'Bitcoin'),
    ('ETH', 'Ethereum', '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb', 'Ethereum'),
    ('USDT', 'Tether', 'TYASr3QxxxxxxxxxxxxxxxxxxxxxxxxxX', 'TRC20'),
    ('SOL', 'Solana', '7dHbWXmcixxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', 'Solana'),
    ('XRP', 'Ripple', 'rEb8tk3gPmD7E95zXrmGgdA6d8259H875A', 'Ripple Network')
ON CONFLICT (crypto_symbol) DO NOTHING;

-- System settings
INSERT INTO public.system_settings (key, value, description)
VALUES
    ('referral_bonus', '{"enabled": true, "percentage": 5, "min_deposit": 100}'::jsonb, 'Referral program settings'),
    ('withdrawal_settings', '{"min_amount": 50, "max_daily": 10000, "processing_time": 24}'::jsonb, 'Withdrawal configuration'),
    ('trading_settings', '{"min_trade_amount": 10, "max_leverage": 100, "default_leverage": 10}'::jsonb, 'Trading configuration'),
    ('maintenance_mode', '{"enabled": false, "message": "System maintenance in progress"}'::jsonb, 'Maintenance mode toggle'),
    ('future_markets_page_enabled', 'true'::jsonb, 'Toggle visibility of Future Markets vertical')
ON CONFLICT (key) DO NOTHING;

-- Site navigation settings
INSERT INTO public.site_settings (key, value, description)
VALUES
    ('trade_page_enabled', 'true', 'Controls whether the Trade page is visible to users'),
    ('signals_page_enabled', 'true', 'Controls whether the Signals page is visible to users'),
    ('mining_page_enabled', 'true', 'Show/hide Mining page for users'),
    ('staking_page_enabled', 'true', 'Show/hide Staking page for users'),
    ('stocks_page_enabled', 'true', 'Show/hide Stocks page for users'),
    ('server_rental_page_enabled', 'true', 'Show/hide Server Rental page for users'),
    ('future_markets_page_enabled', 'true', 'Show/hide Future Markets page for users'),
    ('investments_page_enabled', 'true', 'Show/hide Investments page for users'),
    ('copy_trading_page_enabled', 'true', 'Show/hide Copy Trading page for users'),
    ('portfolio_page_enabled', 'true', 'Show/hide Portfolio page for users')
ON CONFLICT (key) DO NOTHING;

-- Copy trading experts and signal providers need a real admin owner.
WITH owner AS (
    SELECT admin.id
    FROM public.admin_users admin
    JOIN public.users profile ON profile.id = admin.id
    ORDER BY admin.created_at
    LIMIT 1
)
INSERT INTO public.copy_experts
    (user_id, display_name, bio, total_followers, success_rate, total_profit, is_active, image_url, years_experience, total_trades, min_investment)
SELECT owner.id, seed.display_name, seed.bio, seed.total_followers, seed.success_rate, seed.total_profit, seed.is_active, seed.image_url, seed.years_experience, seed.total_trades, seed.min_investment
FROM owner
CROSS JOIN (VALUES
    ('Marcus Sterling', 'Former Goldman Sachs quant strategist with 12+ years managing institutional crypto portfolios. Specializes in BTC/ETH swing trading with a proprietary algorithm that captures 78% of major moves.', 4821, 91.40, 2847500.00, true, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face', 12, 8450, 2000),
    ('Elena Vasquez', 'Certified Market Technician (CMT) and former head of trading at a Dubai-based hedge fund. Focus on forex majors and gold with strict 2:1 reward-to-risk on every trade.', 3156, 87.80, 1923000.00, true, 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop&crop=face', 9, 6200, 2500),
    ('James Whitfield', 'London-based commodities trader turned crypto whale. Built a $14M portfolio from $50K seed capital over 6 years. Known for catching altcoin breakouts before the crowd.', 6743, 89.20, 4156000.00, true, 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face', 14, 11200, 3000),
    ('Sophia Chen', 'Ex-Binance trading desk lead. Specializes in high-frequency scalping across 15 pairs with average trade duration under 4 hours. Consistently profitable every month since 2019.', 5289, 93.10, 3521000.00, true, 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face', 8, 15600, 2000),
    ('Alexander Petrov', 'Russian-born, Singapore-based macro trader. Combines on-chain analytics with traditional TA for long-term position trading. Average hold time: 14 days, average return per trade: 23%.', 2890, 85.60, 1687000.00, true, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face', 11, 3400, 5000)
) AS seed(display_name, bio, total_followers, success_rate, total_profit, is_active, image_url, years_experience, total_trades, min_investment)
WHERE NOT EXISTS (
    SELECT 1 FROM public.copy_experts existing WHERE existing.display_name = seed.display_name
);

WITH owner AS (
    SELECT admin.id
    FROM public.admin_users admin
    JOIN public.users profile ON profile.id = admin.id
    ORDER BY admin.created_at
    LIMIT 1
)
INSERT INTO public.signal_providers
    (user_id, display_name, description, price, success_rate, total_signals, is_active)
SELECT owner.id, seed.display_name, seed.description, seed.price, seed.success_rate, seed.total_signals, seed.is_active
FROM owner
CROSS JOIN (VALUES
    ('Alpha Signals Pro', 'Premium institutional-grade signals with real-time entry, TP and SL levels. Covers BTC, ETH, major forex pairs and gold. Average 15-20 signals per week.', 2500.00, 94.20, 1847, true),
    ('Crypto Momentum Lab', 'Momentum-based crypto signals leveraging order flow analysis and whale tracking. Focus on high-probability setups with 3:1 R/R minimum.', 2000.00, 88.50, 2340, true),
    ('FX Masters Elite', 'Forex-focused signal channel run by ex-JPMorgan traders. Specializing in EUR/USD, GBP/USD, USD/JPY and XAU/USD with detailed trade rationale.', 3000.00, 91.80, 3120, true)
) AS seed(display_name, description, price, success_rate, total_signals, is_active)
WHERE NOT EXISTS (
    SELECT 1 FROM public.signal_providers existing WHERE existing.display_name = seed.display_name
);

-- Mining plans
INSERT INTO public.mining_plans
    (name, coin, hashrate, min_amount, max_amount, daily_return_rate, duration_days, description, is_active)
SELECT seed.*
FROM (VALUES
    ('Starter Miner', 'BTC', '25 TH/s', 2000.00, 9999.99, 0.35, 30, 'Entry-level Bitcoin mining contract with competitive hashrate allocation. Ideal for first-time miners looking to earn passive BTC income with minimal capital.', true),
    ('Advanced Miner', 'BTC', '100 TH/s', 10000.00, 49999.99, 0.55, 60, 'Professional-grade mining contract with 4x hashrate of the Starter tier. Enhanced cooling infrastructure and priority block allocation for consistent daily returns.', true),
    ('Elite Miner', 'BTC', '500 TH/s', 50000.00, 250000.00, 0.75, 90, 'Institutional mining contract with maximum hashrate allocation and dedicated ASIC hardware. Includes priority support, real-time dashboard analytics, and guaranteed uptime SLA.', true),
    ('Genesis Miner', 'BTC', '1 PH/s', 100000.00, 1000000.00, 0.95, 120, 'Ultra-premium petahash-class mining operation with direct access to hydroelectric-powered mining facilities. The highest yield tier available on the platform.', true)
) AS seed(name, coin, hashrate, min_amount, max_amount, daily_return_rate, duration_days, description, is_active)
WHERE NOT EXISTS (
    SELECT 1 FROM public.mining_plans existing WHERE existing.name = seed.name
);

-- Staking pools
INSERT INTO public.staking_pools
    (token, name, apy_rate, min_stake, max_stake, lock_period_days, description, is_active)
SELECT seed.*
FROM (VALUES
    ('ETH', 'Ethereum Validator Yield', 18.50, 2000.00, 500000.00, 30, 'Stake ETH through our enterprise validator nodes on the Beacon Chain. Earn consistent proof-of-stake rewards with institutional-grade security and 99.9% uptime.', true),
    ('ETH', 'ETH Max Lock', 24.00, 10000.00, 1000000.00, 90, 'Premium 90-day ETH staking vault with boosted APY. Longer lock period enables higher yield through optimized MEV capture and validator performance bonuses.', true),
    ('SOL', 'Solana Turbo Stake', 22.00, 2000.00, 300000.00, 30, 'High-performance Solana staking with top-tier validator delegation. Benefit from Solana''s fast finality and low fees while earning competitive staking rewards.', true),
    ('ADA', 'Cardano Steady Yield', 15.00, 2000.00, 200000.00, 30, 'Delegate ADA to our optimized stake pools with consistent epoch rewards. Cardano''s mature proof-of-stake design ensures reliable, predictable yield generation.', true),
    ('DOT', 'Polkadot Nominator Pool', 20.00, 2500.00, 400000.00, 60, 'Participate in Polkadot''s nominated proof-of-stake consensus. Our curated validator set maximizes era rewards while minimizing slashing risk across parachains.', true),
    ('MATIC', 'Polygon Yield Farm', 16.50, 2000.00, 250000.00, 30, 'Stake MATIC through Polygon''s checkpoint mechanism. Earn staking rewards plus additional yield from our DeFi strategy overlay on the Polygon network.', true),
    ('AVAX', 'Avalanche Snowstake', 19.00, 3000.00, 350000.00, 45, 'Delegate AVAX to our high-uptime Avalanche validators. Benefit from Avalanche''s sub-second finality and earn top-quartile staking returns with flexible 45-day terms.', true),
    ('XRP', 'XRP Ledger Yield', 14.50, 2000.00, 300000.00, 30, 'Earn yield on XRP through our managed liquidity provision on the XRP Ledger DEX and AMM pools. Benefit from XRP''s ultra-fast settlement and near-zero transaction costs.', true)
) AS seed(token, name, apy_rate, min_stake, max_stake, lock_period_days, description, is_active)
WHERE NOT EXISTS (
    SELECT 1 FROM public.staking_pools existing WHERE existing.name = seed.name
);

-- Stock listings
INSERT INTO public.stocks
    (name, ticker, logo_url, price_per_share, min_shares, max_shares, category, description)
SELECT seed.*
FROM (VALUES
    ('Microsoft Corporation', 'MSFT', 'https://img.logo.dev/microsoft.com?token=live_6a1a28fd-6420-4492-aeb0-b297461d9de2', 420.50, 50, 10000, 'tech', 'Global technology leader in cloud computing (Azure), enterprise software, and AI integration. Market cap exceeds $3 trillion.'),
    ('X Corp (Twitter)', 'X', 'https://img.logo.dev/x.com?token=live_6a1a28fd-6420-4492-aeb0-b297461d9de2', 45.00, 100, 50000, 'social', 'The world''s real-time information network. Rebranded from Twitter, now the "everything app" for social, payments, and media.'),
    ('NVIDIA Corporation', 'NVDA', 'https://img.logo.dev/nvidia.com?token=live_6a1a28fd-6420-4492-aeb0-b297461d9de2', 875.30, 20, 5000, 'ai', 'Dominant AI chip maker powering the global AI revolution. GPUs used in data centers, autonomous vehicles, and generative AI.'),
    ('OpenAI (Pre-IPO)', 'OAI', 'https://img.logo.dev/openai.com?token=live_6a1a28fd-6420-4492-aeb0-b297461d9de2', 156.00, 50, 20000, 'ai', 'Creator of ChatGPT and GPT-4. Leading the frontier of artificial general intelligence. Pre-IPO allocation available.'),
    ('Alphabet (Google)', 'GOOGL', 'https://img.logo.dev/google.com?token=live_6a1a28fd-6420-4492-aeb0-b297461d9de2', 178.25, 50, 10000, 'ai', 'Parent company of Google. Leader in search, cloud, YouTube, and AI research with Gemini and DeepMind.'),
    ('Meta Platforms', 'META', 'https://img.logo.dev/meta.com?token=live_6a1a28fd-6420-4492-aeb0-b297461d9de2', 510.80, 30, 8000, 'tech', 'Owner of Facebook, Instagram, WhatsApp. Investing heavily in AI and the metaverse with Reality Labs.'),
    ('Tesla Inc', 'TSLA', 'https://img.logo.dev/tesla.com?token=live_6a1a28fd-6420-4492-aeb0-b297461d9de2', 265.40, 50, 10000, 'tech', 'Electric vehicle and clean energy pioneer. Also developing autonomous driving AI and humanoid robots (Optimus).'),
    ('Palantir Technologies', 'PLTR', 'https://img.logo.dev/palantir.com?token=live_6a1a28fd-6420-4492-aeb0-b297461d9de2', 24.50, 200, 100000, 'ai', 'AI-powered data analytics for government and enterprise. AIP platform brings large language models to critical operations.'),
    ('AMD (Advanced Micro Devices)', 'AMD', 'https://img.logo.dev/amd.com?token=live_6a1a28fd-6420-4492-aeb0-b297461d9de2', 165.80, 50, 15000, 'ai', 'Major competitor to NVIDIA in AI accelerator chips. MI300X GPU gaining traction in AI data centers worldwide.'),
    ('Apple Inc', 'AAPL', 'https://img.logo.dev/apple.com?token=live_6a1a28fd-6420-4492-aeb0-b297461d9de2', 198.50, 50, 10000, 'tech', 'World''s most valuable company. Consumer electronics, services ecosystem, and Apple Intelligence AI integration.')
) AS seed(name, ticker, logo_url, price_per_share, min_shares, max_shares, category, description)
WHERE NOT EXISTS (
    SELECT 1 FROM public.stocks existing WHERE existing.ticker = seed.ticker
);

-- Mining server listings
INSERT INTO public.mining_servers
    (name, specs, hashrate, monthly_cost, quarterly_cost, daily_return_rate, description, image_url)
SELECT seed.*
FROM (VALUES
    ('Starter Rig', '4x NVIDIA RTX 4090, 64GB RAM, 2TB NVMe', '450 TH/s', 3500.00, 9000.00, 0.65, 'Entry-level mining server ideal for beginners. Optimized for Bitcoin and Ethereum mining with efficient power consumption.', '/image/servers/starter_rig.png'),
    ('Pro Miner', '8x NVIDIA A100, 256GB RAM, 4TB NVMe', '2.4 PH/s', 8500.00, 22000.00, 0.85, 'Professional-grade mining server with enterprise GPUs. High hashrate output suitable for serious miners seeking consistent returns.', '/image/servers/pro_miner.png'),
    ('Elite Supercomputer', '16x NVIDIA H100 SXM, 512GB RAM, 8TB NVMe', '8.5 PH/s', 25000.00, 65000.00, 1.10, 'Top-tier supercomputer node with the latest Hopper architecture. Maximum hashrate for institutional-level mining operations.', '/image/servers/elite_supercomputer.png'),
    ('Quantum Node', '32x NVIDIA H200, 1TB RAM, 16TB NVMe', '22 PH/s', 75000.00, 195000.00, 1.35, 'Ultra-premium next-gen mining supercomputer. Reserved for high-net-worth clients seeking the absolute highest yield on the platform.', '/image/servers/quantum_node.png')
) AS seed(name, specs, hashrate, monthly_cost, quarterly_cost, daily_return_rate, description, image_url)
WHERE NOT EXISTS (
    SELECT 1 FROM public.mining_servers existing WHERE existing.name = seed.name
);

-- Future Markets themes
INSERT INTO public.investment_themes (name, slug, description, icon_name, display_order)
VALUES
    ('AI Leaders', 'ai-leaders', 'Top foundational model creators, frontier tech giants, and software category leaders dominating AI deployment.', 'Sparkles', 1),
    ('AI Infrastructure', 'ai-infrastructure', 'The physical economic stack: GPU semiconductors, liquid-cooled compute clusters, high-density data centers, and power grids.', 'Cpu', 2),
    ('Future Energy', 'future-energy', 'Clean power generation, nuclear SMRs, utility grids, and next-gen battery storage powering massive AI workloads.', 'Zap', 3),
    ('Physical AI & Robotics', 'physical-ai-robotics', 'Autonomous humanoid robots, industrial automation systems, sensor arrays, and spatial computing hardware.', 'Bot', 4),
    ('AI Healthcare', 'ai-healthcare', 'Accelerated drug discovery, AI genomic sequencing, robotic surgery, and computational biology platforms.', 'Activity', 5),
    ('Digital Security', 'digital-security', 'Post-quantum encryption, zero-trust cloud security, and real-time AI threat mitigation infrastructure.', 'Shield', 6),
    ('Space Economy', 'space-economy', 'Satellite communication constellations, orbital launch logistics, lunar infrastructure, and space manufacturing.', 'Rocket', 7),
    ('Strategic Resources', 'strategic-resources', 'Critical mineral supplies: lithium, copper, cobalt, neodymium, and rare earth elements for hardware.', 'Layers', 8),
    ('Tokenized Real-World Assets', 'tokenized-rwa', 'Institutional treasury bonds, private credit, and commercial real estate tokenized on liquid blockchains.', 'Coins', 9)
ON CONFLICT (slug) DO NOTHING;

-- Future Markets risk profiles
INSERT INTO public.risk_profiles (name, code, description, max_equity_allocation, recommended_horizon)
VALUES
    ('Conservative Preservation', 'CONSERVATIVE', 'Capital preservation focus with low volatility exposure. High allocation to energy utilities and tokenized Treasuries.', 30.00, '1 to 3 Years'),
    ('Balanced Growth', 'MODERATE', 'Balanced exposure across established tech leaders, power grids, and high-yield infrastructure.', 60.00, '3 to 5 Years'),
    ('Aggressive Innovation', 'GROWTH', 'High growth allocation targeting AI chips, robotics, and next-gen computational biology.', 85.00, '5+ Years'),
    ('Frontier Multiplier', 'AGGRESSIVE', 'Maximum exposure to disruptive early-stage pre-IPO tech, space logistics, and hyper-scale compute.', 100.00, '7+ Years')
ON CONFLICT (code) DO NOTHING;

-- Future Markets assets
INSERT INTO public.portfolio_assets (symbol, name, category, provider_type, current_price)
SELECT seed.*
FROM (VALUES
    ('NVDA', 'NVIDIA Corporation', 'Semiconductors', 'DIRECT', 875.30),
    ('MSFT', 'Microsoft Azure AI', 'Compute & Cloud', 'DIRECT', 420.50),
    ('GOOGL', 'Alphabet DeepMind', 'Software & Models', 'DIRECT', 178.25),
    ('VERTIV', 'Vertiv Liquid Cooling Systems', 'Cooling Infrastructure', 'DIRECT', 88.40),
    ('EQIX', 'Equinix Data Center REIT', 'Data Centers', 'DIRECT', 820.10),
    ('ARISTA', 'Arista Networks 800G', 'Networking', 'DIRECT', 290.15),
    ('CEG', 'Constellation Energy Nuclear', 'Clean Energy', 'DIRECT', 215.60),
    ('CAM', 'Cameco Uranium Supply', 'Nuclear Energy', 'DIRECT', 52.30),
    ('TSLA-OPT', 'Tesla Optimus Robotics', 'Robotics', 'DIRECT', 265.40),
    ('ISRG', 'Intuitive Surgical AI', 'Healthcare Tech', 'DIRECT', 390.20),
    ('PANW', 'Palo Alto AI Security', 'Cybersecurity', 'DIRECT', 310.80),
    ('RWA-UST', 'Tokenized US Treasury Fund', 'Tokenized RWA', 'DIRECT', 100.00)
) AS seed(symbol, name, category, provider_type, current_price)
WHERE NOT EXISTS (
    SELECT 1 FROM public.portfolio_assets existing WHERE existing.symbol = seed.symbol
);

-- Future Markets products
WITH themes AS (
    SELECT id, slug FROM public.investment_themes
),
seed (
    theme_slug, name, slug, thesis, summary, risk_level, min_investment_amount,
    max_investment_amount, status, version, fee_percentage, management_fee,
    performance_fee, target_return_rate, rebalancing_frequency,
    educational_content, risk_disclosures
) AS (
    VALUES
    (
        'ai-infrastructure', 'AI Infrastructure Stack Portfolio', 'ai-infrastructure-stack',
        'AI is not a single asset class. It is an economic infrastructure stack. Investing in AI compute demand requires exposure to semiconductors, high-density data centers, liquid cooling, high-speed networking, and power generation.',
        'Diversified exposure to the essential hardware, cooling, and energy infrastructure powering global AI expansion.',
        'Growth', 2500.00, 500000.00, 'LIVE', 1, 1.50, 1.00, 10.00, 22.50, 'Quarterly',
        '### The AI Infrastructure Thesis\nDemand for AI inference and training requires unprecedented compute power. This portfolio allocates capital across 5 core pillars of the physical stack:\n1. **Semiconductors**: High-bandwidth memory and tensor processing GPUs.\n2. **Cooling Infrastructure**: Direct-to-chip liquid cooling systems preventing thermal throttling.\n3. **Data Center REITs**: Next-gen hyper-scale facilities engineered for 100kW+ rack density.\n4. **Optical Networking**: 800G switches eliminating latency bottlenecks.\n5. **Energy Systems**: Baseload nuclear and utility power powering compute grids.',
        '**Risk Disclosure**: Investments in hardware and energy infrastructure carry market risks including supply chain disruptions, commodity price volatility, and regulatory shifts in utility power allocations. Past performance is not indicative of future returns.'
    ),
    (
        'ai-leaders', 'Frontier AI Leaders Portfolio', 'frontier-ai-leaders',
        'Capitalizing on the world''s dominant foundational model developers, hyperscale cloud providers, and enterprise software platforms capturing AI monetization.',
        'Targeted investment in category-defining AI giants with dominant moats and massive R&D budgets.',
        'Moderate', 1000.00, 250000.00, 'LIVE', 1, 1.25, 0.80, 8.00, 18.00, 'Quarterly',
        '### The AI Leaders Thesis\nScale yields dominance in AI development. The companies in this portfolio control proprietary datasets, custom silicon pipelines, and global distribution channels that make replication virtually impossible.',
        '**Risk Disclosure**: Concentrated equity exposure to technology firms may experience elevated price volatility. Diversification across multiple sectors is recommended.'
    ),
    (
        'future-energy', 'Next-Gen Power & Grid Portfolio', 'next-gen-power-grid',
        'AI compute facilities require reliable 24/7 baseload power. This portfolio targets clean nuclear energy, small modular reactors (SMRs), and smart grid utilities.',
        'Investing in the energy transition and grid infrastructure required to sustain the digital economy.',
        'Conservative', 1500.00, 300000.00, 'LIVE', 1, 1.00, 0.75, 5.00, 14.00, 'Semi-Annually',
        '### The Power Grid Thesis\nA single AI data center can consume as much electricity as 100,000 households. Nuclear energy and modernized power grids provide the zero-carbon baseload energy required for AI operations.',
        '**Risk Disclosure**: Utility and energy sector investments are subject to regulatory price caps, weather events, and capital expenditure cycles.'
    ),
    (
        'physical-ai-robotics', 'Autonomous Robotics & Physical AI', 'autonomous-robotics-physical-ai',
        'Bridging digital intelligence with physical work through humanoid robotics, autonomous logistics, and industrial automation.',
        'Early exposure to the next decade of physical robotics and spatial computing.',
        'Aggressive', 5000.00, 500000.00, 'UNDER_REVIEW', 1, 2.00, 1.50, 15.00, 30.00, 'Quarterly',
        '### Physical AI Thesis\nEmbodied AI transforms labor economics by deploying autonomous agents into factory floors, warehouses, and domestic settings.',
        '**Risk Disclosure**: High volatility asset class with long commercialization horizons.'
    ),
    (
        'ai-healthcare', 'AI Computational Biology & Medicine', 'ai-computational-biology-medicine',
        'Accelerating drug discovery, genomic analysis, and precision medicine through deep learning models.',
        'Investing in technology attempting to accelerate the development of the next generation of medicine.',
        'Growth', 2000.00, 250000.00, 'DRAFT', 1, 1.50, 1.00, 10.00, 20.00, 'Quarterly',
        '### AI Healthcare Thesis\nMachine learning models cut drug discovery timelines from 10 years to 18 months by predicting protein folding and molecular interactions.',
        '**Risk Disclosure**: Clinical trial failures and FDA regulatory hurdles can impact sector performance.'
    )
)
INSERT INTO public.investment_products (
    theme_id, name, slug, thesis, summary, risk_level, min_investment_amount,
    max_investment_amount, status, version, fee_percentage, management_fee,
    performance_fee, target_return_rate, rebalancing_frequency,
    educational_content, risk_disclosures
)
SELECT
    themes.id, seed.name, seed.slug, seed.thesis, seed.summary, seed.risk_level,
    seed.min_investment_amount, seed.max_investment_amount, seed.status, seed.version,
    seed.fee_percentage, seed.management_fee, seed.performance_fee,
    seed.target_return_rate, seed.rebalancing_frequency,
    seed.educational_content, seed.risk_disclosures
FROM seed
JOIN themes ON themes.slug = seed.theme_slug
ON CONFLICT (slug) DO NOTHING;

-- Future Markets portfolio allocations
WITH allocations(product_slug, symbol, weight, min_weight, max_weight) AS (
    VALUES
        ('ai-infrastructure-stack', 'NVDA', 30.00, 5.00, 40.00),
        ('ai-infrastructure-stack', 'VERTIV', 20.00, 5.00, 40.00),
        ('ai-infrastructure-stack', 'EQIX', 20.00, 5.00, 40.00),
        ('ai-infrastructure-stack', 'ARISTA', 15.00, 5.00, 40.00),
        ('ai-infrastructure-stack', 'CEG', 15.00, 5.00, 40.00),
        ('frontier-ai-leaders', 'NVDA', 35.00, 5.00, 50.00),
        ('frontier-ai-leaders', 'MSFT', 35.00, 5.00, 50.00),
        ('frontier-ai-leaders', 'GOOGL', 30.00, 5.00, 50.00),
        ('next-gen-power-grid', 'CEG', 50.00, 10.00, 60.00),
        ('next-gen-power-grid', 'CAM', 50.00, 10.00, 60.00)
)
INSERT INTO public.portfolio_allocations
    (product_id, asset_id, weight_percentage, min_weight_limit, max_weight_limit, version)
SELECT product.id, asset.id, allocations.weight, allocations.min_weight, allocations.max_weight, 1
FROM allocations
JOIN public.investment_products product ON product.slug = allocations.product_slug
JOIN public.portfolio_assets asset ON asset.symbol = allocations.symbol
WHERE NOT EXISTS (
    SELECT 1
    FROM public.portfolio_allocations existing
    WHERE existing.product_id = product.id
      AND existing.asset_id = asset.id
      AND existing.version = 1
);

-- RLS controls which rows these roles can access; grants allow the API to query them.
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
