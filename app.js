(() => {
  const DB_KEY = "northstar_accounts_db_v1";
  const SESSION_KEY = "northstar_active_session_v1";

  const marketSingular = {
    All: "Asset",
    Stocks: "Stock",
    Crypto: "Crypto",
    Forex: "Forex Pair"
  };

  const defaultAssets = [
    {
      symbol: "NVDA",
      name: "NVIDIA",
      market: "Stocks",
      unit: "shares",
      icon: "N",
      color: "#76b900",
      price: 875.28,
      change: 2.41,
      series: []
    },
    {
      symbol: "AAPL",
      name: "Apple Inc.",
      market: "Stocks",
      unit: "shares",
      icon: "A",
      color: "#a3b1c6",
      price: 228.64,
      change: 0.86,
      series: []
    },
    {
      symbol: "MSFT",
      name: "Microsoft",
      market: "Stocks",
      unit: "shares",
      icon: "M",
      color: "#4ea8de",
      price: 432.15,
      change: -0.42,
      series: []
    },
    {
      symbol: "SPY",
      name: "S&P 500 ETF",
      market: "Stocks",
      unit: "shares",
      icon: "S",
      color: "#f59e0b",
      price: 773.88,
      change: 1.18,
      series: []
    },
    {
      symbol: "BTC",
      name: "Bitcoin",
      market: "Crypto",
      unit: "BTC",
      icon: "₿",
      color: "#f7931a",
      price: 94280.5,
      change: 3.12,
      series: []
    },
    {
      symbol: "ETH",
      name: "Ethereum",
      market: "Crypto",
      unit: "ETH",
      icon: "Ξ",
      color: "#8b7cff",
      price: 3412.75,
      change: 1.94,
      series: []
    },
    {
      symbol: "SOL",
      name: "Solana",
      market: "Crypto",
      unit: "SOL",
      icon: "◎",
      color: "#38d399",
      price: 198.4,
      change: -1.25,
      series: []
    },
    {
      symbol: "EUR/USD",
      name: "Euro / US Dollar",
      market: "Forex",
      unit: "units",
      icon: "€",
      color: "#38bdf8",
      price: 1.0842,
      change: 0.19,
      series: []
    },
    {
      symbol: "GBP/USD",
      name: "British Pound / US Dollar",
      market: "Forex",
      unit: "units",
      icon: "£",
      color: "#c084fc",
      price: 1.2715,
      change: -0.14,
      series: []
    }
  ];

  function generateSeries(basePrice, range = "1D") {
    const count = range === "1D" ? 36 : range === "1W" ? 42 : range === "1M" ? 45 : 48;
    const vol = basePrice < 5 ? 0.0025 : basePrice < 500 ? 0.008 : 0.012;
    let current = Number(basePrice) || 100;
    const points = [];
    const now = new Date();

    for (let i = count - 1; i >= 0; i--) {
      const stepFactor = (Math.random() - 0.48) * vol;
      current = Math.max(0.0001, current * (1 + stepFactor));
      const d = new Date(now.getTime() - i * (range === "1D" ? 15 * 60000 : 6 * 3600000));
      const label = range === "1D"
        ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : d.toLocaleDateString([], { month: "short", day: "numeric" });
      points.push({ label, price: current });
    }
    points[points.length - 1].price = Number(basePrice);
    return points;
  }

  defaultAssets.forEach(asset => {
    asset.series = generateSeries(asset.price, "1D");
  });

  function loadDB() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveDB(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
      return true;
    } catch (_) {
      return false;
    }
  }

  function createEmptyAccount(fullName, email, password) {
    return {
      fullName: String(fullName || "Trader").trim(),
      email: String(email || "").trim().toLowerCase(),
      password: String(password || ""),
      balance: 0,
      positions: {},
      trades: [],
      transactions: [],
      dob: "",
      ageAtSignup: null,
      idCardVerified: false,
      idCardFileName: "",
      idCardImage: "",
      faceVerified: false,
      faceImage: "",
      verifiedAt: "",
      createdAt: new Date().toISOString()
    };
  }

  const state = {
    email: null,
    account: null,
    assets: defaultAssets
  };

  const listeners = new Set();

  function notify() {
    listeners.forEach(fn => {
      try {
        fn(state);
      } catch (_) {}
    });
  }

  function onUpdate(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function persistCurrentAccount() {
    if (!state.email || !state.account) return false;
    const db = loadDB();
    db[state.email] = state.account;
    const ok = saveDB(db);
    notify();
    return ok;
  }

  function registerAccount(fullName, email, password) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanName = String(fullName || "").trim();
    if (!cleanName) return { ok: false, msg: "Full name is required." };
    if (!cleanEmail || !cleanEmail.includes("@")) return { ok: false, msg: "Valid email is required." };
    if (!password || password.length < 8) return { ok: false, msg: "Password must be at least 8 characters." };

    const db = loadDB();
    if (db[cleanEmail]) {
      return { ok: false, msg: "An account with this email already exists. Please sign in." };
    }

    const acct = createEmptyAccount(cleanName, cleanEmail, password);
    db[cleanEmail] = acct;
    saveDB(db);

    localStorage.setItem(SESSION_KEY, cleanEmail);
    state.email = cleanEmail;
    state.account = acct;
    notify();
    return { ok: true, msg: "Account created." };
  }

  function loginAccount(email, password) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const db = loadDB();
    const acct = db[cleanEmail];
    if (!acct) {
      return { ok: false, msg: "No account found with that email." };
    }
    if (acct.password !== password) {
      return { ok: false, msg: "Incorrect password." };
    }
    if (!acct.positions) acct.positions = {};
    if (!Array.isArray(acct.trades)) acct.trades = [];
    if (!Array.isArray(acct.transactions)) acct.transactions = [];

    localStorage.setItem(SESSION_KEY, cleanEmail);
    state.email = cleanEmail;
    state.account = acct;
    notify();
    return { ok: true, msg: "Signed in." };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    state.email = null;
    state.account = null;
    window.location.href = "index.html";
  }

  function initSession() {
    const activeEmail = localStorage.getItem(SESSION_KEY);
    const db = loadDB();
    if (!activeEmail || !db[activeEmail]) {
      window.location.href = "index.html";
      return false;
    }
    const acct = db[activeEmail];
    if (!acct.positions) acct.positions = {};
    if (!Array.isArray(acct.trades)) acct.trades = [];
    if (!Array.isArray(acct.transactions)) acct.transactions = [];
    state.email = activeEmail;
    state.account = acct;
    return true;
  }

  async function initEntryDelay(seconds = 10) {
    const waitMs = Math.max(0, Number(seconds) || 0) * 1000;
    if (!waitMs) return;
    await new Promise(resolve => setTimeout(resolve, waitMs));
  }

  function money(value) {
    const num = Number(value) || 0;
    return num.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function formatPriceValue(value, market = "Stocks") {
    const num = Number(value) || 0;
    if (market === "Forex") {
      return num.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 4,
        maximumFractionDigits: 4
      });
    }
    return money(num);
  }

  function formatPrice(asset) {
    if (!asset) return "$0.00";
    return formatPriceValue(asset.price, asset.market);
  }

  async function loadAssetChart(asset, range = "1D") {
    if (!asset) return;
    asset.series = generateSeries(asset.price, range);
    notify();
  }

  function executeTrade(symbol, side, rawQty) {
    if (!state.account) return { ok: false, msg: "Sign in first." };
    const asset = state.assets.find(a => a.symbol === symbol);
    if (!asset) return { ok: false, msg: "Asset not found." };

    const qty = Number(rawQty);
    if (!Number.isFinite(qty) || qty <= 0) {
      return { ok: false, msg: "Enter a quantity greater than zero." };
    }

    const total = Math.round(qty * asset.price * 100) / 100;
    const cash = Math.round((Number(state.account.balance) || 0) * 100) / 100;
    const existing = state.account.positions[asset.symbol] || { qty: 0, avgPrice: asset.price };

    if (side === "buy") {
      if (total > cash + 0.0001) {
        return { ok: false, msg: `Insufficient balance (${money(cash)} available).` };
      }
      const prevQty = Number(existing.qty) || 0;
      const newQty = Math.round((prevQty + qty) * 1000000) / 1000000;
      const newAvg = newQty > 0
        ? ((prevQty * (Number(existing.avgPrice) || asset.price)) + total) / newQty
        : asset.price;

      state.account.balance = Math.max(0, Math.round((cash - total) * 100) / 100);
      state.account.positions[asset.symbol] = { qty: newQty, avgPrice: newAvg };
    } else if (side === "sell") {
      const held = Number(existing.qty) || 0;
      if (qty > held + 1e-8) {
        return { ok: false, msg: `You only hold ${held} ${asset.unit} of ${asset.symbol}.` };
      }
      const remQty = Math.max(0, Math.round((held - qty) * 1000000) / 1000000);
      state.account.balance = Math.round((cash + total) * 100) / 100;
      if (remQty === 0) {
        delete state.account.positions[asset.symbol];
      } else {
        state.account.positions[asset.symbol] = { qty: remQty, avgPrice: existing.avgPrice || asset.price };
      }
    } else {
      return { ok: false, msg: "Invalid trade side." };
    }

    state.account.trades.unshift({
      id: `TRD-${Date.now().toString().slice(-8)}`,
      symbol: asset.symbol,
      name: asset.name,
      market: asset.market,
      unit: asset.unit,
      side,
      quantity: qty,
      exec_price: asset.price,
      total,
      created_at: new Date().toISOString()
    });

    persistCurrentAccount();
    return {
      ok: true,
      msg: `${side === "buy" ? "Bought" : "Sold"} ${qty} ${asset.unit} of ${asset.symbol} for ${money(total)}.`
    };
  }

  function creditAccount(email, amount, note = "Customer Service Credit") {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const val = Math.round(Number(amount) * 100) / 100;
    if (!cleanEmail || !Number.isFinite(val) || val <= 0) {
      return { ok: false, msg: "Provide a valid email and positive amount." };
    }
    const db = loadDB();
    const user = db[cleanEmail];
    if (!user) {
      return { ok: false, msg: "No account found for that email in this browser." };
    }
    user.balance = Math.round(((Number(user.balance) || 0) + val) * 100) / 100;
    user.transactions = Array.isArray(user.transactions) ? user.transactions : [];
    user.transactions.unshift({
      type: "deposit",
      method: note,
      reference: `CS-${Date.now().toString().slice(-8)}`,
      amount: val,
      status: "completed",
      created_at: new Date().toISOString()
    });
    saveDB(db);
    if (state.email === cleanEmail) {
      state.account = user;
      notify();
    }
    return { ok: true, msg: `Credited ${money(val)} to ${cleanEmail}.`, balance: user.balance };
  }

  function computePortfolioStats() {
    const cash = Number(state.account?.balance) || 0;
    const positions = state.account?.positions || {};
    let holdingsValue = 0;
    let positionCount = 0;

    Object.entries(positions).forEach(([symbol, pos]) => {
      const qty = Number(pos?.qty) || 0;
      if (qty > 0) {
        positionCount++;
        const asset = state.assets.find(a => a.symbol === symbol);
        holdingsValue += qty * (asset ? asset.price : Number(pos?.avgPrice) || 0);
      }
    });

    const totalEquity = cash + holdingsValue;
    return { cash, holdingsValue, totalEquity, positionCount };
  }

  function renderSummaryCards() {
    const el = document.getElementById("summaryGrid");
    if (!el || !state.account) return;
    const stats = computePortfolioStats();
    const tradeCount = (state.account.trades || []).length;

    el.innerHTML = `
      <div class="card">
        <div class="card-label">Total Equity</div>
        <div class="card-value">${money(stats.totalEquity)}</div>
        <div class="card-foot">Cash + open positions</div>
      </div>
      <div class="card">
        <div class="card-label">Available Cash</div>
        <div class="card-value">${money(stats.cash)}</div>
        <div class="card-foot"><a href="wallet.html" style="color:var(--accent);font-weight:700;">Deposit or withdraw →</a></div>
      </div>
      <div class="card">
        <div class="card-label">Open Holdings</div>
        <div class="card-value">${money(stats.holdingsValue)}</div>
        <div class="card-foot">${stats.positionCount} active position${stats.positionCount === 1 ? "" : "s"}</div>
      </div>
      <div class="card">
        <div class="card-label">Executed Trades</div>
        <div class="card-value">${tradeCount}</div>
        <div class="card-foot">Permanent ledger entries</div>
      </div>
    `;
  }

  function exportAccountBackup() {
    if (!state.account) return;
    const payload = JSON.stringify(state.account, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `northstar-backup-${state.account.email || "account"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importAccountBackup(jsonText) {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== "object" || !parsed.email) {
        return { ok: false, msg: "Invalid backup file format." };
      }
      const cleanEmail = String(parsed.email).trim().toLowerCase();
      const db = loadDB();
      db[cleanEmail] = {
        ...createEmptyAccount(parsed.fullName || "Trader", cleanEmail, parsed.password || ""),
        ...parsed,
        email: cleanEmail
      };
      saveDB(db);
      localStorage.setItem(SESSION_KEY, cleanEmail);
      state.email = cleanEmail;
      state.account = db[cleanEmail];
      notify();
      return { ok: true, msg: `Restored account for ${cleanEmail}.` };
    } catch (_) {
      return { ok: false, msg: "Could not parse backup file." };
    }
  }

  function renderShell(activePage, headingTitle, headingSubtitle) {
    const sidebar = document.getElementById("sidebar");
    const topbar = document.getElementById("topbar");
    const acct = state.account || { fullName: "Trader", email: "" };
    const initial = (acct.fullName || "T").trim().charAt(0).toUpperCase();

    if (sidebar) {
      sidebar.innerHTML = `
        <div class="brand">
          <img src="northstar-logo.png" alt="NorthStar Traders" style="width:28px;height:28px;border-radius:7px;object-fit:cover;">
          <span>northstar</span>
        </div>
        <div class="section-label">Menu</div>
        <a href="dashboard.html" class="nav-item ${activePage === "dashboard" ? "active" : ""}">Overview</a>
        <a href="wallet.html" class="nav-item ${activePage === "wallet" ? "active" : ""}">Deposit &amp; Withdraw</a>
        <a href="activity.html" class="nav-item ${activePage === "activity" ? "active" : ""}">Trade &amp; Wallet History</a>
        <a href="settings.html" class="nav-item ${activePage === "settings" ? "active" : ""}">Settings</a>
        <div class="side-note">
          <div class="live-pill"><span class="live-dot"></span>Terminal Active</div>
          <div>${acct.email || "Signed in trader"}</div>
        </div>
      `;
    }

    if (topbar) {
      const titleText = headingTitle || `Welcome back, ${acct.fullName || "Trader"}`;
      topbar.innerHTML = `
        <div>
          <h1>${titleText}</h1>
          <div class="subtitle">${headingSubtitle || ""}</div>
        </div>
        <div class="topbar-right">
          <div class="profile">
            <span class="avatar">${initial}</span>
            <span>${acct.fullName || "Trader"}</span>
          </div>
          <button type="button" id="topSignOutBtn" class="btn-outline">Sign out</button>
        </div>
      `;

      const topSignOutBtn = document.getElementById("topSignOutBtn");
      if (topSignOutBtn) {
        topSignOutBtn.addEventListener("click", () => {
          if (window.confirm("Do you want to sign out?")) {
            logout();
          }
        });
      }
    }
  }

  // Light periodic price tick for live feel
  setInterval(() => {
    if (!state.assets.length) return;
    state.assets.forEach(asset => {
      const deltaPct = (Math.random() - 0.5) * 0.002;
      asset.price = Math.max(0.0001, asset.price * (1 + deltaPct));
      asset.change = Math.round((asset.change + deltaPct * 100) * 100) / 100;
      if (Array.isArray(asset.series) && asset.series.length) {
        const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        asset.series.push({ label: nowLabel, price: asset.price });
        if (asset.series.length > 60) asset.series.shift();
      }
    });
    if (state.account) {
      notify();
    }
  }, 5000);

  window.Northstar = {
    state,
    marketSingular,
    onUpdate,
    initEntryDelay,
    initSession,
    registerAccount,
    loginAccount,
    logout,
    persistCurrentAccount,
    creditAccount,
    executeTrade,
    loadAssetChart,
    renderSummaryCards,
    renderShell,
    exportAccountBackup,
    importAccountBackup,
    formatPrice,
    formatPriceValue,
    money
  };
})();
