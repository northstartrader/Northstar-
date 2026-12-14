// ==========================================
// NORTHSTAR SHARED STATE & DATA
// ==========================================
const STORAGE_KEY = 'northstar_user_data_v2';
const TRON_USDT_ADDRESS = 'TN5k1CLsXEgerL463wsxS3rXTyQiE5rHnj';

const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY'; // Paste your EmailJS Public Key here
const EMAILJS_SERVICE_ID = 'service_uza5u3k';
const EMAILJS_TEMPLATE_ID = 'template_7ra5tit';

const MARKET_ASSETS = [
  // Cryptocurrencies
  { symbol: 'BTC', name: 'Bitcoin', category: 'Crypto', price: 67125.00, change: '+2.4%', color: 'bg-amber-500/20 text-amber-400', icon: '₿' },
  { symbol: 'ETH', name: 'Ethereum', category: 'Crypto', price: 3422.87, change: '+1.8%', color: 'bg-slate-200/15 text-slate-200', icon: 'Ξ' },
  { symbol: 'SOL', name: 'Solana', category: 'Crypto', price: 158.90, change: '+5.1%', color: 'bg-purple-500/20 text-purple-300', icon: 'SOL' },
  { symbol: 'BNB', name: 'Binance Coin', category: 'Crypto', price: 615.34, change: '-0.6%', color: 'bg-yellow-400/20 text-yellow-300', icon: 'BNB' },
  { symbol: 'XRP', name: 'Ripple', category: 'Crypto', price: 0.62, change: '+0.9%', color: 'bg-slate-500/20 text-slate-300', icon: 'XRP' },
  { symbol: 'ADA', name: 'Cardano', category: 'Crypto', price: 0.48, change: '+1.3%', color: 'bg-blue-500/20 text-blue-300', icon: 'ADA' },
  { symbol: 'AVAX', name: 'Avalanche', category: 'Crypto', price: 36.40, change: '-1.2%', color: 'bg-rose-500/20 text-rose-300', icon: 'AVAX' },
  { symbol: 'LINK', name: 'Chainlink', category: 'Crypto', price: 14.85, change: '+3.7%', color: 'bg-indigo-500/20 text-indigo-300', icon: 'LINK' },

  // US Stocks
  { symbol: 'AAPL', name: 'Apple Inc.', category: 'Stocks', price: 228.50, change: '+1.1%', color: 'bg-zinc-500/20 text-zinc-200', icon: 'AAPL' },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', category: 'Stocks', price: 138.20, change: '+4.6%', color: 'bg-emerald-500/20 text-emerald-400', icon: 'NVDA' },
  { symbol: 'TSLA', name: 'Tesla Inc.', category: 'Stocks', price: 254.10, change: '-1.9%', color: 'bg-red-500/20 text-red-400', icon: 'TSLA' },
  { symbol: 'MSFT', name: 'Microsoft Corp.', category: 'Stocks', price: 429.80, change: '+0.8%', color: 'bg-sky-500/20 text-sky-400', icon: 'MSFT' },
  { symbol: 'AMZN', name: 'Amazon.com', category: 'Stocks', price: 198.40, change: '+1.5%', color: 'bg-orange-500/20 text-orange-400', icon: 'AMZN' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', category: 'Stocks', price: 176.90, change: '+0.9%', color: 'bg-blue-500/20 text-blue-400', icon: 'GOOG' },
  { symbol: 'META', name: 'Meta Platforms', category: 'Stocks', price: 582.30, change: '+2.2%', color: 'bg-indigo-500/20 text-indigo-400', icon: 'META' },

  // ETFs & Shares
  { symbol: 'SPY', name: 'S&P 500 ETF', category: 'Shares', price: 584.60, change: '+0.7%', color: 'bg-teal-500/20 text-teal-300', icon: 'SPY' },
  { symbol: 'QQQ', name: 'Invesco Q
