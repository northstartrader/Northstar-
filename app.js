const Northstar = (() => {
  const DB_KEY = "northstar_accounts_db_v1";
  const SESSION_KEY = "northstar_active_email_v1";

  const defaultAssets = [
    { symbol: "NVDA", name: "NVIDIA", market: "Stocks", price: 875.28, change: 2.41, icon: "N", unit: "shares", color: "#78b944" },
    { symbol: "AAPL", name: "Apple Inc.", market: "Stocks", price: 189.84, change: 0.82, icon: "A", unit: "shares", color: "#a9b3c3" },
    { symbol: "TSLA", name: "Tesla, Inc.", market: "Stocks", price: 172.63, change: -1.36, icon: "T", unit: "shares", color: "#e65b5b" },
    { symbol: "MSFT", name: "Microsoft", market: "Stocks", price: 425.22, change: 1.14, icon: "M", unit: "shares", color: "#51a5e8" },
    { symbol: "AMZN", name: "Amazon.com", market: "Stocks", price: 186.40, change: 0.95, icon: "Z", unit: "shares", color: "#f59e0b" },
    { symbol: "BTC", name: "Bitcoin", market: "Crypto", price: 67420.50, change: 3.18, icon: "₿", unit: "BTC", color: "#f2a93b", cgId: "bitcoin" },
    { symbol: "ETH", name: "Ethereum", market: "Crypto", price: 3528.16, change: 1.75, icon: "◆", unit: "ETH", color: "#687de0", cgId: "ethereum" },
    { symbol: "SOL", name: "Solana", market: "Crypto", price: 143.72, change: -2.08, icon: "S", unit: "SOL", color: "#8b72ef", cgId: "solana" },
    { symbol: "EUR/USD", name: "Euro / US Dollar", market: "Forex", price: 1.0842, change: 0.24, icon: "€", unit: "EUR", color: "#567ddd", fxBase: "EUR", fxQuote: "USD" },
    { symbol: "GBP/USD", name: "British Pound / US Dollar", market: "Forex", price: 1.2718, change: -0.11, icon: "£", unit: "GBP", color: "#a678db", fxBase: "GBP", fxQuote: "USD" },
    { symbol: "USD/JPY", name: "US Dollar / Japanese Yen", market: "Forex", price: 156.72, change: 0.39, icon: "¥", unit: "USD", color: "#df6874", fxBase: "USD", fxQuote: "JPY" }
  ];

  const marketSingular = { Stocks: "Stock", Crypto: "Crypto", Forex: "Forex" };

  function buildPoints(prices, labels) {
    return prices.map((price, idx) => ({
      price: Number(price),
      label: labels && labels[idx] ? labels[idx] : `#${idx + 1}`
    }));
  }

  function generateSeries(basePrice, count = 48, range = "1W") {
    const arr = [];
    let p = basePrice * (0.97 + Math.random() * 0.04);
    const vol = range === "1D" ? 0.004 : range === "1W" ? 0.01 : range === "1M" ? 0.025 : 0.06;
    for (let i = 0; i < count - 1; i++) {
      p *= 1 + (Math.random() - 0.495) * vol;
      arr.push(p);
    }
    arr.push(basePrice);
    const now = Date.now();
    const stepMs = range === "1D" ? 15 * 60e3 : range === "1W" ? 3.5 * 3600e3 : range === "1M" ? 14 * 3600e3 : 7.5 * 86400e3;
    const labels = arr.map((_, i) => {
      const d = new Date(now - (arr.length - 1 - i) * stepMs);
      return range === "1D"
        ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : d.toLocaleDateString([], { month: "short", day: "numeric" });
    });
    return buildPoints(arr, labels);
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
    assets: defaultAssets.map(a => ({ ...a, series: generateSeries(a.price, 48, "1W") }))
  };

  const listeners = new Set();
  const onUpdate = fn => listeners.add(fn);
  const notify = () => listeners.forEach(fn => fn());

  const money = val => new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", maximumFractionDigits: 2
  }).format(Number(val) || 0);

  const formatPriceValue = (price, market) =>
    market === "Forex" ? Number(price).toFixed(4) : money(price);

  const formatPrice = asset => formatPriceValue(asset.price, asset.market);
  const roundQty = q => Math.round(q * 1e8) / 1e8;

  // 10-second entry delay gate before revealing page content
  function initEntryDelay(seconds = 10) {
    const totalSec = Math.max(1, Number(seconds) || 10);

    if (!document.getElementById("northstarDelayStyle")) {
      const style = document.createElement("style");
      style.id = "northstarDelayStyle";
      style.textContent = `
        body.ns-delay-locked { overflow: hidden !important; }
        #northstarEntryOverlay {
          position: fixed;
          inset: 0;
          z-index: 10000;
          display: grid;
          place-items: center;
          padding: 24px;
          background: radial-gradient(circle at top, #171d2b 0%, #090c12 72%);
          color: #eef2f7;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          transition: opacity 0.28s ease;
        }
        #northstarEntryOverlay.ns-fade-out {
          opacity: 0;
          pointer-events: none;
        }
        .ns-delay-card {
          width: 100%;
          max-width: 390px;
          padding: 30px 24px;
          border-radius: 16px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(18, 23, 33, 0.94);
          box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
          text-align: center;
        }
        .ns-delay-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          border-radius: 999px;
          background: rgba(139, 124, 255, 0.14);
          color: #a99eff;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 16px;
        }
        .ns-delay-spinner {
          width: 44px;
          height: 44px;
          margin: 0 auto 14px;
          border-radius: 50%;
          border: 3px solid rgba(255, 255, 255, 0.12);
          border-top-color: #8b7cff;
          animation: nsSpin 0.9s linear infinite;
        }
        @keyframes nsSpin {
          to { transform: rotate(360deg); }
        }
        .ns-delay-title {
          margin: 0 0 8px;
          font-size: 18px;
          font-weight: 700;
        }
        .ns-delay-sub {
          margin: 0 0 18px;
          font-size: 13px;
          color: #9aa7b8;
          line-height: 1.5;
        }
        .ns-delay-count {
          font-size: 28px;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.02em;
        }
        .ns-delay-bar-wrap {
          margin-top: 14px;
          height: 6px;
          width: 100%;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.08);
          overflow: hidden;
        }
        .ns-delay-bar {
          height: 100%;
          width: 0%;
          background: linear-gradient(90deg, #8b7cff, #38d399);
          transition: width 1s linear;
        }
      `;
      document.head.appendChild(style);
    }

    document.body.classList.add("ns-delay-locked");

    let overlay = document.getElementById("northstarEntryOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "northstarEntryOverlay";
      overlay.innerHTML = `
        <div class="ns-delay-card">
          <div class="ns-delay-badge">↗ Northstar · Preparing Page</div>
          <div class="ns-delay-spinner"></div>
          <h2 class="ns-delay-title">Please wait before entering</h2>
          <p class="ns-delay-sub">Initializing market session and security checks…</p>
          <div id="nsCountdownText" class="ns-delay-count">${totalSec}s</div>
          <div class="ns-delay-bar-wrap">
            <div id="nsProgressBar" class="ns-delay-bar"></div>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
    }

    return new Promise(resolve => {
      let remaining = totalSec;
      const countEl = document.getElementById("nsCountdownText");
      const barEl = document.getElementById("nsProgressBar");

      if (countEl) countEl.textContent = `${remaining}s`;
      if (barEl) barEl.style.width = "0%";

      const timer = setInterval(() => {
        remaining -= 1;
        const elapsedPct = Math.min(100, Math.round(((totalSec - Math.max(0, remaining)) / totalSec) * 100));
        if (countEl) countEl.textContent = `${Math.max(0, remaining)}s`;
        if (barEl) barEl.style.width = `${elapsedPct}%`;

        if (remaining <= 0) {
          clearInterval(timer);
          overlay.classList.add("ns-fade-out");
          setTimeout(() => {
            overlay.remove();
            document.body.classList.remove("ns-delay-locked");
            resolve();
          }, 280);
        }
      }, 1000);
    });
  }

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
          asset.series.push({
            price: asset.price,
            label: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          });
          if (asset.series.length > 60) asset.series.shift();
        }
      });
      notify();
    } catch (_) {}
  }

  async function loadAssetChart(asset, range = "1W") {
    if (!asset) return [];
    const daysMap = { "1D": "1", "1W": "7", "1M": "30", "1Y": "365" };

    if (asset.cgId) {
      try {
        const days = daysMap[range] || "7";
        const res = await fetch(`https://api.coingecko.com/api/v3/coins/${asset.cgId}/market_chart?vs_currency=usd&days=${days}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.prices) && data.prices.length > 1) {
            const raw = data.prices.slice(-60);
            const pts = raw.map(([ts, price]) => {
              const d = new Date(ts);
              const label = range === "1D"
                ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                : d.toLocaleDateString([], { month: "short", day: "numeric" });
              return { price: Number(price), label };
            });
            pts[pts.length - 1].price = asset.price;
            asset.series = pts;
            return pts;
          }
        }
      } catch (_) {}
    }

    if (asset.fxBase && asset.fxQuote) {
      try {
        const daysBack = range === "1D" ? 3 : range === "1W" ? 7 : range === "1M" ? 30 : 365;
        const start = new Date(Date.now() - daysBack * 86400e3).toISOString().slice(0, 10);
        const res = await fetch(`https://api.frankfurter.dev/v1/${start}..?base=${asset.fxBase}&symbols=${asset.fxQuote}`);
        if (res.ok) {
          const data = await res.json();
          if (data.rates) {
            const dates = Object.keys(data.rates).sort();
            const pts = dates.map(dt => ({
              price: Number(data.rates[dt][asset.fxQuote]),
              label: new Date(dt + "T00:00:00").toLocaleDateString([], { month: "short", day: "numeric" })
            }));
            if (pts.length > 1) {
              asset.price = pts[pts.length - 1].price;
              asset.series = pts;
              return pts;
            }
          }
        }
      } catch (_) {}
    }

    const pts = generateSeries(asset.price, 48, range);
    asset.series = pts;
    return pts;
  }

  function startLiveTicker() {
    syncLiveCryptoPrices();
    setInterval(syncLiveCryptoPrices, 30000);
    setInterval(() => {
      state.assets.forEach(a => {
        const drift = (Math.random() - 0.495) * (a.market === "Forex" ? 0.0008 : 0.0022);
        a.price = Math.max(a.market === "Forex" ? 0.0001 : 0.01, a.price * (1 + drift));
        a.series.push({
          price: a.price,
          label: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
        });
        if (a.series.length > 60) a.series.shift();
      });
      notify();
    }, 2500);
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
    startLiveTicker();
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
        <div class="live-pill"><span class="live-dot"></span><span>Live Market Feed</span></div>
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
    formatPriceValue,
    initEntryDelay,
    registerAccount,
    loginAccount,
    logout,
    initSession,
    loadAssetChart,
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
