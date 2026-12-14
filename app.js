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
  { symbol: 'QQQ', name: 'Invesco QQQ Trust', category: 'Shares', price: 498.15, change: '+1.2%', color: 'bg-violet-500/20 text-violet-300', icon: 'QQQ' },
  { symbol: 'VOO', name: 'Vanguard S&P 500', category: 'Shares', price: 536.40, change: '+0.7%', color: 'bg-rose-500/20 text-rose-300', icon: 'VOO' },
  { symbol: 'BRK.B', name: 'Berkshire Hathaway', category: 'Shares', price: 456.80, change: '+0.4%', color: 'bg-cyan-500/20 text-cyan-300', icon: 'BRK' }
];

function getDefaultUser(email, name = 'John Doe') {
  return {
    name,
    email,
    cashBalance: 12345.67,
    holdings: {},
    history: [
      { type: 'Deposit (USDT TRC20)', asset: 'USD', amount: 12345.67, date: new Date().toLocaleDateString(), status: 'Completed' }
    ]
  };
}

function loadUserData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : null;
}

function saveUserData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function calculateInvestedValue(user) {
  let total = 0;
  MARKET_ASSETS.forEach(asset => {
    total += (user.holdings[asset.symbol] || 0) * asset.price;
  });
  return total;
}

function calculateTotalPortfolio(user) {
  return user.cashBalance + calculateInvestedValue(user);
}

// ==========================================
// 1. MULTI-STEP REGISTER & SIGN IN (index.html)
// ==========================================
const signinForm = document.getElementById('signin-form');
if (signinForm) {
  if (window.emailjs && EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }

  async function sendOtpEmail(recipientEmail, code) {
    if (!window.emailjs) {
      throw new Error('EmailJS SDK is not loaded in index.html.');
    }
    if (!EMAILJS_PUBLIC_KEY || EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
      throw new Error('Paste your EmailJS Public Key into EMAILJS_PUBLIC_KEY in app.js.');
    }
    return emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      email: recipientEmail,
      to_email: recipientEmail,
      otp_code: code,
      passcode: code
    });
  }

  const mainTopHeader = document.getElementById('main-top-header');
  const stepBackHeader = document.getElementById('step-back-header');
  const stepHeaderTitle = document.getElementById('step-header-title');
  const stepBackBtn = document.getElementById('step-back-btn');

  const viewSignin = document.getElementById('view-signin');
  const viewStep1 = document.getElementById('view-reg-step1');
  const viewStep2 = document.getElementById('view-reg-step2');
  const viewStep3 = document.getElementById('view-reg-step3');

  let currentAuthView = 'signin';
  let pendingRegistration = {
    country: 'Nigeria',
    email: '',
    password: '',
    otp: ''
  };
  let otpSecondsLeft = 567;
  let otpInterval = null;

  function showAuthView(viewName) {
    currentAuthView = viewName;
    viewSignin?.classList.toggle('hidden', viewName !== 'signin');
    viewStep1?.classList.toggle('hidden', viewName !== 'step1');
    viewStep2?.classList.toggle('hidden', viewName !== 'step2');
    viewStep3?.classList.toggle('hidden', viewName !== 'step3');

    const showBack = viewName === 'step2' || viewName === 'step3';
    mainTopHeader?.classList.toggle('hidden', showBack);
    stepBackHeader?.classList.toggle('hidden', !showBack);
    stepBackHeader?.classList.toggle('flex', showBack);

    if (stepHeaderTitle) {
      if (viewName === 'step2') stepHeaderTitle.textContent = 'Create account';
      else if (viewName === 'step3') stepHeaderTitle.textContent = 'Verify your email';
    }
  }

  function formatTimer(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function startOtpCountdown() {
    if (otpInterval) clearInterval(otpInterval);
    otpSecondsLeft = 567;
    const timerEl = document.getElementById('otp-timer-text');
    if (timerEl) timerEl.textContent = `in ${formatTimer(otpSecondsLeft)}`;
    otpInterval = setInterval(() => {
      otpSecondsLeft = Math.max(0, otpSecondsLeft - 1);
      if (timerEl) timerEl.textContent = `in ${formatTimer(otpSecondsLeft)}`;
    }, 1000);
  }

  document.getElementById('go-register-btn')?.addEventListener('click', () => showAuthView('step1'));
  document.getElementById('step1-signin-btn')?.addEventListener('click', () => showAuthView('signin'));
  document.getElementById('step2-signin-btn')?.addEventListener('click', () => showAuthView('signin'));

  stepBackBtn?.addEventListener('click', () => {
    if (currentAuthView === 'step3') showAuthView('step2');
    else if (currentAuth
