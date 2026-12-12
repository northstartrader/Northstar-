const Northstar = (() => {
  const DB_KEY = "northstar_accounts_db_v1";
  const SESSION_KEY = "northstar_active_email_v1";

  const defaultAssets = [
    { symbol: "NVDA", name: "NVIDIA", market: "Stocks", price: 875.28, change: 2.41, icon: "N", unit: "shares", color: "#78b944" },
    { symbol: "AAPL", name: "Apple Inc.", market: "Stocks", price: 189.84, change: 0.82, icon: "A", unit: "shares", color: "#a9b3c3" },
    { symbol: "TSLA", name: "Tesla, Inc.", market: "Stocks", price: 172.63, change: -1.36, icon: "T", unit: "shares", color: "#e65b5b" },
    { symbol: "MSFT", name: "Microsoft", market: "Stocks", price: 425.22, change: 1.14, icon: "M", unit: "shares", color: "#51a5e8" },
    { symbol: "AMZN", name: "Amazon.com", market: "Stocks", price: 186.40, change: 0.95, icon: "Z", unit: "shares", color: "#f59e0b" },
    { symbol: "BTC", name: "Bitcoin", market: "Crypto", price: 67420.50, change: 3.18, icon: "₿", unit: "BTC", color: "#f2a93b" },
    { symbol: "ETH", name: "Ethereum", market: "Crypto", price: 3528.16, change: 1.75, icon: "◆", unit: "ETH", color: "#687de0" },
    { symbol: "SOL", name: "Solana", market: "Crypto", price: 143.72, change: -2.08, icon: "S", unit: "SOL", color: "#8b72ef" },
    { symbol: "EUR/USD", name: "Euro / US Dollar", market: "Forex", price: 1.0842, change: 0.24, icon: "€", unit: "EUR", color: "#567ddd" },
    { symbol: "GBP/USD", name: "British Pound / US Dollar", market: "Forex", price: 1.2718, change: -0.11, icon: "£", unit: "GBP", color: "#a678db" },
    { symbol: "USD/JPY", name: "US Dollar / Japanese Yen", market: "Forex", price: 156.72, change: 0.39, icon: "¥", unit: "USD", color: "#df6874" }
  ];

  const marketSingular = { Stocks: "Stock", Crypto: "Crypto", Forex: "Forex" };

  function generateSeries(basePrice, count = 48) {
    const arr = [];
    let p = basePrice * (0.97 + Math.random() * 0.04);
    for (let i = 0; i < count - 1; i++) {
      p *= 1 + (Math.random() - 0.495) * 0.008;
      arr.push(p);
    }
    arr.push(basePrice);
    return arr;
  }

  function loadDB() {
    try { return JSON.parse(localStorage.getItem(DB_KEY)) || {}; } catch (_) { return {}; }
  }

  function saveDB(db) {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (_) {}
  }

  const state = {
    email: localStorage.getItem(SESSION_KEY) || null,
    account: null,
    assets: defaultAssets.map(a => ({ ...a, series: generateSeries(a.price, 48) }))
  };

  const listeners = new Set();
  const onUpdate = fn => listeners.add(fn);
  const notify = () => listeners.forEach(fn => fn());

  const money = val => new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", maximumFractionDigits: 2
  }).format(Number(val) || 0);

  const formatPrice = asset => asset.market === "Forex" ? Number(asset.price).toFixed(4) : money(asset.price);
  const roundQty = q => Math.round(q * 1e8) / 1e8;

  function persistCurrentAccount() {
    if (!state.email || !state.account) return;
    const db = loadDB();
    db[state.email] = state.account;
    saveDB(db);
    notify();
  }

  function registerAccount(fullName, email, password) {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password || password.length < 4) {
      return { ok: false, msg: "Enter a valid email and password (min 4 characters)." };
    }
    const db = loadDB();
    if (db[cleanEmail]) {
      return { ok: false, msg: "An account with this email already exists. Please sign in." };
    }
    db[cleanEmail] = {
      fullName: fullName.trim() || cleanEmail.split("@")[0],
      email: cleanEmail,
      password,
      balance: 0,
      positions: {},
      trades: [],
      transactions: [],
      createdAt: new Date().toISOString()
    };
    saveDB(db);
    localStorage.setItem(SESSION_KEY, cleanEmail);
    state.email = cleanEmail;
    state.account = db[cleanEmail];
    return { ok: true };
  }

  function loginAccount(email, password) {
    const cleanEmail = email.trim().toLowerCase();
    const db = loadDB();
    const user = db[cleanEmail];
    if (!user) return { ok: false, msg: "No account found with that email. Click Create Account first." };
    if (user.password !== password) return { ok: false, msg: "Incorrect password." };

    localStorage.setItem(SESSION_KEY, cleanEmail);
    state.email = cleanEmail;
    state.account = user;
    return { ok: true };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "index.html";
  }

  async function syncLiveCryptoPrices() {
    try {
      const res = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd&include_24hr_change=true");
      if (!res.ok) return;
      const data = await res.json();
      const map = { BTC: data.bitcoin, ETH: data.ethereum, SOL: data.solana };
      Object.entries(map).forEach(([sym, info]) => {
        const asset = state.assets.find(a => a.symbol === sym);
        if (asset && info?.usd) {
          asset.price = info.usd;
          asset.change = Number((info.usd_24h_change || 0).toFixed(2));
          asset.series.push(asset.price);
          if (asset.series.length > 48) asset.series.shift();
        }
      });
      notify();
    } catch (_) {}
  }

  function initSession() {
    if (!state.email) {
      window.location.href = "index.html";
      return false;
    }
    const db = loadDB();
    if (!db[state.email]) {
      localStorage.removeItem(SESSION_KEY);
      window.location.href = "index.html";
      return false;
    }
    state.account = db[state.email];
    syncLiveCryptoPrices();
    return true;
  }

  function getMetrics() {
    let invested = 0;
    let totalCost = 0;
    let openCount = 0;

    Object.entries(state.account.positions).forEach(([symbol, pos]) => {
      const asset = state.assets.find(a => a.symbol === symbol);
      if (asset && pos.qty > 0) {
        invested += asset.price * pos.qty;
        totalCost += pos.avgCost * pos.qty;
        openCount++;
      }
    });

    const cash = Number(state.account.balance) || 0;
    const totalAccount = cash + invested;
    const unrealized = invested - totalCost;
    const totalDeposited = state.account.transactions
      .filter(t => t.type === "deposit")
      .reduce((s, t) => s + Number(t.amount), 0);

    return { cash, invested, totalCost, openCount, totalAccount, unrealized, totalDeposited };
  }

  function depositFunds(amount, method) {
    const val = Math.round(Number(amount) * 100) / 100;
    if (!Number.isFinite(val) || val <= 0) return { ok: false, msg: "Enter a valid deposit amount." };

    state.account.balance = Math.round(((Number(state.account.balance) || 0) + val) * 100) / 100;
    state.account.transactions.unshift({
      type: "deposit",
      method,
      reference: `DEP-${Date.now().toString().slice(-8)}`,
      amount: val,
      status: "completed",
      created_at: new Date().toISOString()
    });

    persistCurrentAccount();
    return { ok: true, msg: `Deposited ${money(val)} into your trading balance.` };
  }

  function withdrawFunds(amount, method, destination) {
    const val = Math.round(Number(amount) * 100) / 100;
    const currentBal = Number(state.account.balance) || 0;
    if (!Number.isFinite(val) || val <= 0) return { ok: false, msg: "Enter a valid withdrawal amount." };
    if (val > currentBal) return { ok: false, msg: "Insufficient available cash balance." };
    if (!destination.trim()) return { ok: false, msg: "Enter your bank account or wallet destination." };

    state.account.balance = Math.round((currentBal - val) * 100) / 100;
    state.account.transactions.unshift({
      type: "withdrawal",
      method: `${method} (${destination.trim()})`,
      reference: `WDR-${Date.now().toString().slice(-8)}`,
      amount: val,
      status: "completed",
      created_at: new Date().toISOString()
    });

    persistCurrentAccount();
    return { ok: true, msg: `Withdrawal of ${money(val)} completed.` };
  }

  function executeTrade(symbol, side, rawQty) {
    const asset = state.assets.find(a => a.symbol === symbol);
    const quantity = roundQty(Number(rawQty));
    if (!asset) return { ok: false, msg: "Asset not found." };
    if (!Number.isFinite(quantity) || quantity <= 0) return { ok: false, msg: "Enter a quantity greater than zero." };

    const total = Math.round(quantity * asset.price * 100) / 100;
    const currentBal = Number(state.account.balance) || 0;
    const existing = state.account.positions[symbol] || { qty: 0, avgCost: 0 };

    if (side === "buy") {
      if (total > currentBal) return { ok: false, msg: "Insufficient balance. Deposit funds first." };
      const newQty = roundQty(existing.qty + quantity);
      const newAvgCost = ((existing.qty * existing.avgCost) + (quantity * asset.price)) / newQty;
      state.account.balance = Math.round((currentBal - total) * 100) / 100;
      state.account.positions[symbol] = { qty: newQty, avgCost: newAvgCost };
    } else {
      if (quantity > existing.qty + 1e-8) return { ok: false, msg: `You only hold ${existing.qty} ${asset.unit}.` };
      const sellQty = Math.min(quantity, existing.qty);
      const proceeds = Math.round(sellQty * asset.price * 100) / 100;
      state.account.balance = Math.round((currentBal + proceeds) * 100) / 100;
      const remaining = roundQty(existing.qty - sellQty);
      if (remaining <= 1e-8) delete state.account.positions[symbol];
      else state.account.positions[symbol] = { qty: remaining, avgCost: existing.avgCost };
    }

    state.account.trades.unshift({
      side,
      symbol,
      market: asset.market,
      quantity,
      unit: asset.unit,
      exec_price: asset.price,
      total,
      created_at: new Date().toISOString()
    });

    persistCurrentAccount();
    return { ok: true, msg: `${side.toUpperCase()} ${quantity} ${symbol} saved to permanent history.` };
  }

  function exportAccountBackup() {
    const blob = new Blob([JSON.stringify(state.account, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `northstar-backup-${state.account.email}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importAccountBackup(jsonText) {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed.email || typeof parsed.balance !== "number" || !Array.isArray(parsed.trades)) {
        return { ok: false, msg: "Invalid Northstar backup file." };
      }
      const db = loadDB();
      db[parsed.email] = parsed;
      saveDB(db);
      localStorage.setItem(SESSION_KEY, parsed.email);
      state.email = parsed.email;
      state.account = parsed;
      notify();
      return { ok: true, msg: "Account restored successfully." };
    } catch (_) {
      return { ok: false, msg: "Could not read backup file." };
    }
  }

  function renderShell(activePage, pageTitle, pageSubtitle) {
    const navItems = [
      { id: "dashboard", href: "dashboard.html", icon: "▦", label: "Overview" },
      { id: "wallet", href: "wallet.html", icon: "◈", label: "Deposit & Withdraw" },
      { id: "markets", href: "markets.html", icon: "◉", label: "Markets" },
      { id: "portfolio", href: "portfolio.html", icon: "▤", label: "Portfolio" },
      { id: "activity", href: "activity.html", icon: "◷", label: "Trade History" },
      { section: "Workspace" },
      { id: "settings", href: "settings.html", icon: "⚙", label: "Account Settings" }
    ];

    const name = state.account.fullName || "Trader";
    const firstName = name.split(" ")[0];

    document.getElementById("sidebar").innerHTML = `
      <a href="dashboard.html" class="brand">
        <span class="brand-mark">↗</span>
        <span class="brand-name">northstar</span>
      </a>
      ${navItems.map(item => item.section
        ? `<div class="section-label">${item.section}</div>`
        : `<a href="${item.href}" class="nav-item ${activePage === item.id ? "active" : ""}">
             <span class="nav-icon">${item.icon}</span>
             <span class="nav-text">${item.label}</span>
           </a>`
      ).join("")}
      <div class="side-note">
        <div class="live-pill"><span class="live-dot"></span><span>Permanent Ledger</span></div>
        All deposits, withdrawals &amp; trades are saved permanently.
      </div>`;

    document.getElementById("topbar").innerHTML = `
      <div>
        <h1>${pageTitle || `Welcome back, ${firstName}`}</h1>
        <div class="subtitle">${pageSubtitle}</div>
      </div>
      <div class="topbar-right">
        <a href="wallet.html" class="btn-outline">+ Deposit</a>
        <div class="profile">
          <span class="avatar">${firstName[0].toUpperCase()}</span>
          <span class="profile-name">${name}</span>
        </div>
        <button id="logoutBtn" class="btn-outline">Sign out</button>
      </div>`;

    document.getElementById("logoutBtn").addEventListener("click", logout);
  }

  function renderSummaryCards(containerId = "summaryGrid") {
    const el = document.getElementById(containerId);
    if (!el) return;
    const m = getMetrics();
    const pnlCls = m.unrealized > 0 ? "positive" : m.unrealized < 0 ? "negative" : "";

    el.innerHTML = `
      <div class="card">
        <div class="card-label">Total account value</div>
        <div class="card-value">${money(m.totalAccount)}</div>
        <div class="card-foot">Cash + open positions</div>
      </div>
      <div class="card">
        <div class="card-label">Available cash</div>
        <div class="card-value">${money(m.cash)}</div>
        <div class="card-foot"><a href="wallet.html" class="positive">Deposit or withdraw →</a></div>
      </div>
      <div class="card">
        <div class="card-label">Unrealized P&amp;L</div>
        <div class="card-value ${pnlCls}">${m.unrealized >= 0 ? "+" : ""}${money(m.unrealized)}</div>
        <div class="card-foot">Open holdings gain/loss</div>
      </div>
      <div class="card">
        <div class="card-label">Total deposited</div>
        <div class="card-value">${money(m.totalDeposited)}</div>
        <div class="card-foot">${m.openCount} active position${m.openCount === 1 ? "" : "s"}</div>
      </div>`;
  }

  return {
    state,
    marketSingular,
    generateSeries,
    money,
    formatPrice,
    registerAccount,
    loginAccount,
    logout,
    initSession,
    persistCurrentAccount,
    getMetrics,
    depositFunds,
    withdrawFunds,
    executeTrade,
    exportAccountBackup,
    importAccountBackup,
    renderShell,
    renderSummaryCards,
    onUpdate
  };
})();
