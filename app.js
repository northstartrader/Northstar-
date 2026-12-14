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
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveUserData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('Could not save to localStorage:', e);
  }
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

function initNorthstarApp() {
  // ==========================================
  // 1. MULTI-STEP REGISTER & SIGN IN (index.html)
  // ==========================================
  const signinForm = document.getElementById('signin-form');
  if (signinForm) {
    const hasEmailJsKey = Boolean(window.emailjs && EMAILJS_PUBLIC_KEY && EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY');
    if (hasEmailJsKey) {
      try {
        emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
      } catch (e) {
        console.warn('EmailJS init warning:', e);
      }
    }

    async function sendOtpEmail(recipientEmail, code) {
      if (!hasEmailJsKey) {
        return { fallback: true };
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

    document.getElementById('go-register-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      showAuthView('step1');
    });
    document.getElementById('step1-signin-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      showAuthView('signin');
    });
    document.getElementById('step2-signin-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      showAuthView('signin');
    });

    stepBackBtn?.addEventListener('click', () => {
      if (currentAuthView === 'step3') showAuthView('step2');
      else if (currentAuthView === 'step2') showAuthView('step1');
    });

    // Sign-In controls
    const signinEmail = document.getElementById('signin-email');
    const signinPassword = document.getElementById('signin-password');
    const signinError = document.getElementById('signin-error');

    document.getElementById('clear-signin-email')?.addEventListener('click', () => {
      if (signinEmail) {
        signinEmail.value = '';
        signinEmail.focus();
      }
    });

    document.getElementById('toggle-signin-password')?.addEventListener('click', () => {
      if (!signinPassword) return;
      const hidden = signinPassword.type === 'password';
      signinPassword.type = hidden ? 'text' : 'password';
      const icon = document.getElementById('signin-eye-icon');
      if (icon) icon.className = hidden ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash';
    });

    signinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      signinError?.classList.add('hidden');
      const email = (signinEmail?.value || '').trim();
      const pass = (signinPassword?.value || '').trim();
      const saved = loadUserData();

      if (!saved || !saved.email || saved.email.toLowerCase() !== email.toLowerCase()) {
        if (signinError) {
          signinError.textContent = 'No account found with this email. Click "I don’t have an account yet" to register.';
          signinError.classList.remove('hidden');
        }
        return;
      }

      if (saved.password && saved.password !== pass) {
        if (signinError) {
          signinError.textContent = 'Incorrect password for this account.';
          signinError.classList.remove('hidden');
        }
        return;
      }

      sessionStorage.setItem('northstar_logged_in', 'true');
      window.location.href = 'dashboard.html';
    });

    // Step 1 controls: Searchable Country of Residence
    const COUNTRIES = [
      'Nigeria', 'Ghana', 'Kenya', 'South Africa', 'United Kingdom', 'United States',
      'Canada', 'United Arab Emirates', 'Germany', 'France', 'Netherlands', 'Spain',
      'Italy', 'Switzerland', 'Sweden', 'Norway', 'Ireland', 'Poland', 'Portugal',
      'Australia', 'New Zealand', 'Singapore', 'Japan', 'South Korea', 'India',
      'Malaysia', 'Indonesia', 'Philippines', 'Thailand', 'Vietnam', 'Turkey',
      'Saudi Arabia', 'Qatar', 'Kuwait', 'Egypt', 'Morocco', 'Rwanda', 'Uganda',
      'Tanzania', 'Cameroon', 'Senegal', 'Côte d’Ivoire', 'Botswana', 'Namibia',
      'Brazil', 'Mexico', 'Argentina', 'Chile', 'Colombia', 'Peru'
    ];

    const regCountry = document.getElementById('reg-country');
    const countryDropdown = document.getElementById('country-dropdown');
    const countryWrapper = document.getElementById('country-picker-wrapper');
    const step1Error = document.getElementById('step1-error');
    let highlightedIdx = -1;

    function renderCountryOptions(query = '') {
      if (!countryDropdown || !regCountry) return;
      const q = query.trim().toLowerCase();
      const matches = COUNTRIES.filter(c => c.toLowerCase().includes(q));
      highlightedIdx = -1;

      if (!matches.length) {
        countryDropdown.innerHTML = `<div class="px-4 py-3 text-xs text-slate-400">No matching country found</div>`;
        countryDropdown.classList.remove('hidden');
        return;
      }

      countryDropdown.innerHTML = matches.map((country, idx) => {
        const isSelected = regCountry.value.trim().toLowerCase() === country.toLowerCase();
        return `
          <button
            type="button"
            data-country="${country}"
            data-idx="${idx}"
            class="country-option w-full text-left px-4 py-2.5 text-sm flex items-center justify-between hover:bg-[#5b46f6]/20 transition ${isSelected ? 'text-[#8b78ff] font-semibold bg-[#5b46f6]/10' : 'text-slate-200'}"
          >
            <span>${country}</span>
            ${isSelected ? '<i class="fa-solid fa-check text-xs text-[#7c69ef]"></i>' : ''}
          </button>
        `;
      }).join('');

      countryDropdown.classList.remove('hidden');

      countryDropdown.querySelectorAll('.country-option').forEach(btn => {
        btn.addEventListener('click', () => {
          regCountry.value = btn.dataset.country;
          countryDropdown.classList.add('hidden');
          step1Error?.classList.add('hidden');
        });
      });
    }

    regCountry?.addEventListener('focus', () => renderCountryOptions(''));
    regCountry?.addEventListener('input', () => renderCountryOptions(regCountry.value));

    document.getElementById('toggle-country-dropdown')?.addEventListener('click', () => {
      if (!countryDropdown || !regCountry) return;
      if (countryDropdown.classList.contains('hidden')) {
        renderCountryOptions('');
        regCountry.focus();
      } else {
        countryDropdown.classList.add('hidden');
      }
    });

    document.getElementById('clear-country')?.addEventListener('click', () => {
      if (!regCountry) return;
      regCountry.value = '';
      renderCountryOptions('');
      regCountry.focus();
    });

    regCountry?.addEventListener('keydown', (e) => {
      const options = Array.from(countryDropdown?.querySelectorAll('.country-option') || []);
      if (!options.length || countryDropdown?.classList.contains('hidden')) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        highlightedIdx = (highlightedIdx + 1) % options.length;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        highlightedIdx = (highlightedIdx - 1 + options.length) % options.length;
      } else if (e.key === 'Enter' && highlightedIdx >= 0) {
        e.preventDefault();
        options[highlightedIdx].click();
        return;
      } else if (e.key === 'Escape') {
        countryDropdown?.classList.add('hidden');
        return;
      } else {
        return;
      }

      options.forEach((opt, i) => {
        opt.classList.toggle('bg-[#5b46f6]/25', i === highlightedIdx);
      });
      options[highlightedIdx]?.scrollIntoView({ block: 'nearest' });
    });

    document.addEventListener('click', (e) => {
      if (countryWrapper && !countryWrapper.contains(e.target)) {
        countryDropdown?.classList.add('hidden');
      }
    });

    document.getElementById('reg-next-btn')?.addEventListener('click', () => {
      step1Error?.classList.add('hidden');
      const typed = (regCountry?.value || '').trim();
      const matchedCountry = COUNTRIES.find(c => c.toLowerCase() === typed.toLowerCase());

      if (!matchedCountry) {
        if (step1Error) {
          step1Error.textContent = 'Please select a valid country of residence from the list.';
          step1Error.classList.remove('hidden');
        }
        renderCountryOptions(typed);
        return;
      }

      if (regCountry) regCountry.value = matchedCountry;
      pendingRegistration.country = matchedCountry;
      showAuthView('step2');
    });

    document.getElementById('open-demo-btn')?.addEventListener('click', () => {
      const demoUser = getDefaultUser('demo@northstar.trade', 'Demo Trader');
      demoUser.country = (regCountry?.value || '').trim() || 'Nigeria';
      saveUserData(demoUser);
      sessionStorage.setItem('northstar_logged_in', 'true');
      window.location.href = 'dashboard.html';
    });

    // Step 2 controls: send 4-digit OTP (with automatic preview fallback if Public Key is not set)
    const regEmail = document.getElementById('reg-email');
    const regPassword = document.getElementById('reg-password');
    const step2Error = document.getElementById('step2-error');

    document.getElementById('clear-reg-email')?.addEventListener('click', () => {
      if (regEmail) {
        regEmail.value = '';
        regEmail.focus();
      }
    });

    document.getElementById('toggle-reg-password')?.addEventListener('click', () => {
      if (!regPassword) return;
      const hidden = regPassword.type === 'password';
      regPassword.type = hidden ? 'text' : 'password';
      const icon = document.getElementById('reg-eye-icon');
      if (icon) icon.className = hidden ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash';
    });

    document.getElementById('reg-step2-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      step2Error?.classList.add('hidden');
      const email = (regEmail?.value || '').trim();
      const pass = (regPassword?.value || '').trim();
      const createBtn = document.getElementById('create-account-btn');
      const fallbackHint = document.getElementById('otp-fallback-hint');

      if (!email.includes('@')) {
        if (step2Error) {
          step2Error.textContent = 'Please enter a valid email address.';
          step2Error.classList.remove('hidden');
        }
        return;
      }
      if (pass.length < 6) {
        if (step2Error) {
          step2Error.textContent = 'Password must be at least 6 characters.';
          step2Error.classList.remove('hidden');
        }
        return;
      }

      pendingRegistration.email = email;
      pendingRegistration.password = pass;
      pendingRegistration.otp = String(Math.floor(1000 + Math.random() * 9000));

      if (createBtn) {
        createBtn.disabled = true;
        createBtn.textContent = 'Sending verification code...';
      }

      try {
        const res = await sendOtpEmail(email, pendingRegistration.otp);
        if (fallbackHint) {
          if (res?.fallback) {
            fallbackHint.textContent = `Test mode (EmailJS Public Key not set yet): your 4-digit code is ${pendingRegistration.otp}`;
            fallbackHint.classList.remove('hidden');
          } else {
            fallbackHint.classList.add('hidden');
          }
        }
      } catch (err) {
        console.warn('EmailJS send fallback:', err);
        if (fallbackHint) {
          fallbackHint.textContent = `Email delivery fallback — use 4-digit code: ${pendingRegistration.otp}`;
          fallbackHint.classList.remove('hidden');
        }
      } finally {
        if (createBtn) {
          createBtn.disabled = false;
          createBtn.textContent = 'Create my account';
        }
      }

      const targetEmailEl = document.getElementById('otp-target-email');
      if (targetEmailEl) targetEmailEl.textContent = email;
      document.querySelectorAll('.otp-box').forEach(b => (b.value = ''));
      document.getElementById('otp-error')?.classList.add('hidden');

      showAuthView('step3');
      startOtpCountdown();
      document.querySelector('.otp-box[data-otp-idx="0"]')?.focus();
    });

    // Step 3 OTP boxes & verification
    const otpBoxes = Array.from(document.querySelectorAll('.otp-box'));
    otpBoxes.forEach((box, i) => {
      box.addEventListener('input', () => {
        box.value = box.value.replace(/\D/g, '').slice(0, 1);
        if (box.value && i < otpBoxes.length - 1) {
          otpBoxes[i + 1].focus();
        }
      });
      box.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !box.value && i > 0) {
          otpBoxes[i - 1].focus();
        }
      });
    });

    document.getElementById('resend-otp-btn')?.addEventListener('click', async () => {
      const resendBtn = document.getElementById('resend-otp-btn');
      const otpError = document.getElementById('otp-error');
      const fallbackHint = document.getElementById('otp-fallback-hint');
      otpError?.classList.add('hidden');

      pendingRegistration.otp = String(Math.floor(1000 + Math.random() * 9000));
      if (resendBtn) {
        resendBtn.disabled = true;
        resendBtn.textContent = 'Sending...';
      }

      try {
        const res = await sendOtpEmail(pendingRegistration.email, pendingRegistration.otp);
        startOtpCountdown();
        if (res?.fallback && fallbackHint) {
          fallbackHint.textContent = `Test mode: your new 4-digit code is ${pendingRegistration.otp}`;
          fallbackHint.classList.remove('hidden');
        } else {
          alert(`A new 4-digit passcode was sent to ${pendingRegistration.email}.`);
        }
      } catch (err) {
        if (fallbackHint) {
          fallbackHint.textContent = `New 4-digit code: ${pendingRegistration.otp}`;
          fallbackHint.classList.remove('hidden');
        }
      } finally {
        if (resendBtn) {
          resendBtn.disabled = false;
          resendBtn.textContent = 'Resend code';
        }
      }
    });

    document.getElementById('otp-verify-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = otpBoxes.map(b => b.value).join('');
      const otpError = document.getElementById('otp-error');

      if (entered.length < 4) {
        if (otpError) {
          otpError.textContent = 'Please enter all 4 digits of your verification code.';
          otpError.classList.remove('hidden');
        }
        return;
      }

      if (entered !== pendingRegistration.otp) {
        if (otpError) {
          otpError.textContent = 'Incorrect 4-digit passcode. Check your email and try again.';
          otpError.classList.remove('hidden');
        }
        return;
      }

      const displayName = pendingRegistration.email.split('@')[0].replace(/[^a-zA-Z0-9]/g, ' ');
      const newAccount = getDefaultUser(pendingRegistration.email, displayName);
      newAccount.password = pendingRegistration.password;
      newAccount.country = pendingRegistration.country;
      saveUserData(newAccount);
      sessionStorage.setItem('northstar_logged_in', 'true');
      window.location.href = 'dashboard.html';
    });

    return;
  }

  // ==========================================
  // 2. SESSION GUARD & AUTHENTICATED CONTROLLERS
  // ==========================================
  if (sessionStorage.getItem('northstar_logged_in') !== 'true') {
    window.location.href = 'index.html';
    return;
  }

  let user = loadUserData();
  if (!user) {
    window.location.href = 'index.html';
    return;
  }

  document.querySelectorAll('#logout-btn, #logout-btn-mobile').forEach(btn => {
    btn.addEventListener('click', () => {
      sessionStorage.removeItem('northstar_logged_in');
      window.location.href = 'index.html';
    });
  });

  const assetSelectEl = document.getElementById('modal-asset');
  function populateAssetDropdown() {
    if (!assetSelectEl) return;
    const selectedSym = assetSelectEl.value;
    const categories = ['Crypto', 'Stocks', 'Shares'];
    assetSelectEl.innerHTML = categories.map(cat => {
      const items = MARKET_ASSETS.filter(a => a.category === cat);
      const opts = items.map(a =>
        `<option value="${a.symbol}">${a.name} (${a.symbol}) — $${a.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</option>`
      ).join('');
      return `<optgroup label="${cat}">${opts}</optgroup>`;
    }).join('');
    if (selectedSym) assetSelectEl.value = selectedSym;
  }
  populateAssetDropdown();

  let currentTradeAction = 'Buy';

  window.openActionModal = function(action, preselectedSymbol = null) {
    currentTradeAction = action;
    const modal = document.getElementById('action-modal');
    if (!modal) return;

    const titleEl = document.getElementById('modal-title');
    if (titleEl) titleEl.textContent = `${action} Crypto / Stocks / Shares`;
    document.getElementById('modal-error')?.classList.add('hidden');
    const amtEl = document.getElementById('modal-amount');
    if (amtEl) amtEl.value = '';
    if (preselectedSymbol && assetSelectEl) {
      assetSelectEl.value = preselectedSymbol;
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
  };

  window.quickBuyAsset = function(symbol) {
    window.openActionModal('Buy', symbol);
  };

  window.closeActionModal = function() {
    const modal = document.getElementById('action-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };

  const actionForm = document.getElementById('action-form');
  if (actionForm) {
    actionForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = parseFloat(document.getElementById('modal-amount').value);
      const symbol = assetSelectEl.value;
      const errorEl = document.getElementById('modal-error');

      if (isNaN(amount) || amount <= 0) {
        errorEl.textContent = 'Please enter a valid amount.';
        errorEl.classList.remove('hidden');
        return;
      }

      const asset = MARKET_ASSETS.find(a => a.symbol === symbol);

      if (currentTradeAction === 'Buy') {
        if (amount > user.cashBalance) {
          errorEl.textContent = 'Insufficient cash balance to complete purchase.';
          errorEl.classList.remove('hidden');
          return;
        }
        const qtyBought = amount / asset.price;
        user.cashBalance -= amount;
        user.holdings[symbol] = (user.holdings[symbol] || 0) + qtyBought;
        user.history.push({
          type: `Buy (${asset.category})`,
          asset: symbol,
          amount,
          date: new Date().toLocaleDateString(),
          status: 'Completed'
        });
      } else if (currentTradeAction === 'Sell') {
        const currentQty = user.holdings[symbol] || 0;
        const currentUsdVal = currentQty * asset.price;
        if (amount > currentUsdVal) {
          errorEl.textContent = `Insufficient ${asset.symbol} balance ($${currentUsdVal.toFixed(2)} available).`;
          errorEl.classList.remove('hidden');
          return;
        }
        const qtySold = amount / asset.price;
        user.holdings[symbol] = currentQty - qtySold;
        user.cashBalance += amount;
        user.history.push({
          type: `Sell (${asset.category})`,
          asset: symbol,
          amount,
          date: new Date().toLocaleDateString(),
          status: 'Completed'
        });
      }

      saveUserData(user);
      window.closeActionModal();
      refreshActivePage();
    });
  }

  // ==========================================
  // DASHBOARD PAGE (dashboard.html)
  // ==========================================
  let activeCategory = 'All';
  let heroChart = null;

  function renderDashboardPage() {
    const totalBalanceEl = document.getElementById('total-balance');
    if (!totalBalanceEl) return;

    const formattedName = user.name.replace(/\b\w/g, c => c.toUpperCase());
    const greetingEl = document.getElementById('user-greeting');
    if (greetingEl) greetingEl.textContent = `Hello, ${formattedName}`;
    const initials = formattedName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'NS';
    const initialsEl = document.getElementById('user-initials');
    if (initialsEl) initialsEl.textContent = initials;

    const totalVal = calculateTotalPortfolio(user);
    totalBalanceEl.textContent = '$' + totalVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const cashEl = document.getElementById('cash-balance');
    if (cashEl) cashEl.textContent = '$' + user.cashBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const watchlistContainer = document.getElementById('watchlist-items');
    if (watchlistContainer) {
      const filtered = activeCategory === 'All'
        ? MARKET_ASSETS
        : MARKET_ASSETS.filter(a => a.category === activeCategory);

      watchlistContainer.innerHTML = filtered.map(asset => {
        const isNegative = asset.change.startsWith('-');
        const heldQty = user.holdings[asset.symbol] || 0;
        const unitLabel = asset.category === 'Crypto' ? 'coins' : 'sh';
        return `
          <div onclick="quickBuyAsset('${asset.symbol}')" class="flex items-center justify-between py-2 px-2 rounded-lg hover:bg-white/5 cursor-pointer transition">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-full ${asset.color} flex items-center justify-center font-bold text-[11px] shrink-0">${asset.icon}</div>
              <div>
                <div class="flex items-center gap-1.5">
                  <p class="text-sm font-medium text-white">${asset.name}</p>
                  <span class="text-[10px] px-1.5 py-0.2 rounded bg-white/5 text-slate-400">${asset.category}</span>
                </div>
                <p class="text-xs text-slate-400">${asset.symbol}${heldQty > 0 ? ` • ${heldQty.toFixed(4)} ${unitLabel}` : ''}</p>
              </div>
            </div>
            <div class="text-right">
              <p class="text-sm font-semibold text-white">$${asset.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
              <p class="text-xs ${isNegative ? 'text-rose-400' : 'text-emerald-400'}">${asset.change}</p>
            </div>
          </div>
        `;
      }).join('');
    }

    const historyBody = document.getElementById('history-table-body');
    if (historyBody) {
      historyBody.innerHTML = user.history.slice().reverse().map(item => `
        <tr>
          <td class="py-3 font-medium text-white">${item.type}</td>
          <td class="py-3 text-slate-300">${item.asset}</td>
          <td class="py-3 font-medium text-white">$${Number(item.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
          <td class="py-3 text-slate-400">${item.date}</td>
          <td class="py-3 text-right">
            <span class="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[11px]">${item.status}</span>
          </td>
        </tr>
      `).join('');
    }
  }

  function initDashboardCharts() {
    const heroCanvas = document.getElementById('heroSparkline');
    if (heroCanvas && window.Chart) {
      const total = calculateTotalPortfolio(user);
      const heroCtx = heroCanvas.getContext('2d');
      const g = heroCtx.createLinearGradient(0, 0, 0, 100);
      g.addColorStop(0, 'rgba(108, 92, 231, 0.45)');
      g.addColorStop(1, 'rgba(108, 92, 231, 0.0)');

      heroChart = new Chart(heroCtx, {
        type: 'line',
        data: {
          labels: Array.from({ length: 16 }, (_, i) => i),
          datasets: [{
            data: [0.75, 0.78, 0.76, 0.81, 0.80, 0.84, 0.87, 0.85, 0.89, 0.91, 0.90, 0.94, 0.96, 0.95, 0.98, 1].map(m => +(total * m).toFixed(2)),
            borderColor: '#7c69ef',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.35,
            fill: true,
            backgroundColor: g
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
          scales: { x: { display: false }, y: { display: false } }
        }
      });
    }

    document.querySelectorAll('.tf-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tf-btn').forEach(b => {
          b.classList.remove('active', 'bg-[#5b46f6]', 'text-white', 'font-medium');
          b.classList.add('text-slate-400');
        });
        btn.classList.add('active', 'bg-[#5b46f6]', 'text-white', 'font-medium');
        btn.classList.remove('text-slate-400');
      });
    });

    document.querySelectorAll('.cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.cat-btn').forEach(b => {
          b.classList.remove('bg-[#5b46f6]', 'text-white', 'font-medium');
          b.classList.add('text-slate-400');
        });
        btn.classList.add('bg-[#5b46f6]', 'text-white', 'font-medium');
        btn.classList.remove('text-slate-400');
        activeCategory = btn.dataset.category;
        renderDashboardPage();
      });
    });
  }

  // ==========================================
  // MOVING LIVE CANDLESTICK ENGINE + FULLSCREEN VIEW
  // ==========================================
  const liveCanvas = document.getElementById('candlestickCanvas');
  if (liveCanvas) {
    let movingCandles = [];
    let movingSymbol = 'SPY';
    let ticksInCurrentCandle = 0;
    const TICKS_PER_CANDLE = 4;

    const symSel = document.getElementById('candle-symbol-select');
    if (symSel) {
      const ordered = [
        ...MARKET_ASSETS.filter(a => a.symbol === 'SPY'),
        ...MARKET_ASSETS.filter(a => a.symbol !== 'SPY')
      ];
      symSel.innerHTML = ordered.map(a => `<option value="${a.symbol}">${a.symbol}</option>`).join('');
      symSel.value = movingSymbol;
    }

    function seedMovingCandles(sym, count = 16) {
      const match = MARKET_ASSETS.find(a => a.symbol === sym);
      const base = match ? match.price : 584.60;
      const step = Math.max(0.02, base * 0.0018);
      let cur = base * 0.9985;
      const list = [];

      for (let i = 0; i < count; i++) {
        const open = cur;
        const delta = (Math.sin(i * 1.15) * 0.6 + (Math.random() - 0.48)) * step;
        const close = Math.max(0.01, +(open + delta).toFixed(2));
        const high = Math.max(open, close) + +(Math.random() * step * 0.8).toFixed(2);
        const low = Math.max(0.01, +(Math.min(open, close) - Math.random() * step * 0.85).toFixed(2));
        const now = new Date(Date.now() - (count - 1 - i) * 60000);
        const label = now.toTimeString().slice(0, 5);
        list.push({ time: label, open, high, low, close });
        cur = close;
      }
      return list;
    }

    function renderMovingCandles() {
      if (!movingCandles.length) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = liveCanvas.getBoundingClientRect();
      const w = Math.max(260, rect.width);
      const h = Math.max(220, rect.height);

      if (liveCanvas.width !== Math.floor(w * dpr) || liveCanvas.height !== Math.floor(h * dpr)) {
        liveCanvas.width = Math.floor(w * dpr);
        liveCanvas.height = Math.floor(h * dpr);
      }

      const ctx = liveCanvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);

      ctx.fillStyle = '#080a12';
      ctx.fillRect(0, 0, w, h);

      const axisW = 58;
      const axisH = 22;
      const plotW = w - axisW;
      const plotH = h - axisH;

      let minP = Infinity;
      let maxP = -Infinity;
      movingCandles.forEach(c => {
        if (c.low < minP) minP = c.low;
        if (c.high > maxP) maxP = c.high;
      });
      const pad = (maxP - minP) * 0.14 || 0.05;
      minP -= pad;
      maxP += pad;

      const toY = p => plotH - ((p - minP) / (maxP - minP)) * plotH;
      const slotW = plotW / movingCandles.length;
      const bodyW = Math.max(5, Math.min(18, slotW * 0.55));

      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      for (let i = 0; i <= 7; i++) {
        const pVal = minP + (i / 7) * (maxP - minP);
        const y = toY(pVal);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(plotW, y);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.fillText(pVal.toFixed(2), plotW + 6, y);
      }

      movingCandles.forEach((c, idx) => {
        const cx = idx * slotW + slotW / 2;
        const yOpen = toY(c.open);
        const yClose = toY(c.close);
        const yHigh = toY(c.high);
        const yLow = toY(c.low);
        const bull = c.close >= c.open;
        const col = bull ? '#10b981' : '#f43f5e';

        ctx.strokeStyle = col;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx, yHigh);
        ctx.lineTo(cx, yLow);
        ctx.stroke();

        ctx.fillStyle = col;
        ctx.fillRect(cx - bodyW / 2, Math.min(yOpen, yClose), bodyW, Math.max(2, Math.abs(yClose - yOpen)));

        if (idx % 4 === 0 || idx === movingCandles.length - 1) {
          ctx.fillStyle = '#64748b';
          ctx.textAlign = 'center';
          ctx.fillText(c.time, cx, plotH + axisH / 2 + 2);
          ctx.textAlign = 'left';
        }
      });

      const last = movingCandles[movingCandles.length - 1];
      const lastY = toY(last.close);
      const lastBull = last.close >= last.open;
      ctx.fillStyle = lastBull ? '#10b981' : '#f43f5e';
      ctx.fillRect(plotW + 2, lastY - 9, axisW - 4, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.fillText(last.close.toFixed(2), plotW + 6, lastY);

      const ohlcEl = document.getElementById('ohlc-text');
      if (ohlcEl) {
        const diff = last.close - last.open;
        const pct = Math.abs((diff / last.open) * 100).toFixed(2);
        const sign = diff >= 0 ? '+' : '';
        ohlcEl.textContent = `${movingSymbol} • ${last.close.toFixed(2)} ${sign}${diff.toFixed(2)} (${pct}%)`;
      }

      ctx.restore();
    }

    function advanceMovingChart() {
      if (!movingCandles.length) return;
      const last = movingCandles[movingCandles.length - 1];
      const step = Math.max(0.02, last.close * 0.0022);
      const delta = (Math.random() - 0.48) * step;
      const nextClose = Math.max(0.01, +(last.close + delta).toFixed(2));

      last.close = nextClose;
      last.high = Math.max(last.high, nextClose, +(last.high + Math.abs(delta) * 0.35).toFixed(2));
      last.low = Math.max(0.01, Math.min(last.low, nextClose, +(last.low - Math.abs(delta) * 0.35).toFixed(2)));

      const assetObj = MARKET_ASSETS.find(a => a.symbol === movingSymbol);
      if (assetObj) assetObj.price = nextClose;

      ticksInCurrentCandle += 1;
      if (ticksInCurrentCandle >= TICKS_PER_CANDLE) {
        ticksInCurrentCandle = 0;
        const newOpen = nextClose;
        const newClose = Math.max(0.01, +(newOpen + (Math.random() - 0.48) * step).toFixed(2));
        const newHigh = Math.max(newOpen, newClose) + +(Math.random() * step * 0.6).toFixed(2);
        const newLow = Math.max(0.01, +(Math.min(newOpen, newClose) - Math.random() * step * 0.6).toFixed(2));
        const label = new Date().toTimeString().slice(0, 5);

        movingCandles.shift();
        movingCandles.push({ time: label, open: newOpen, high: newHigh, low: newLow, close: newClose });
      }

      renderMovingCandles();
    }

    symSel?.addEventListener('change', (e) => {
      movingSymbol = e.target.value;
      ticksInCurrentCandle = 0;
      movingCandles = seedMovingCandles(movingSymbol, 16);
      renderMovingCandles();
    });

    document.querySelectorAll('.tf-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        ticksInCurrentCandle = 0;
        movingCandles = seedMovingCandles(movingSymbol, 16);
        renderMovingCandles();
      });
    });

    // Fullscreen View Toggle
    const candleBox = document.getElementById('candle-chart-box');
    const fsBtn = document.getElementById('fullscreen-candle-btn');
    const fsLabel = document.getElementById('fullscreen-candle-label');
    const fsIcon = document.getElementById('fullscreen-candle-icon');
    let fallbackExpanded = false;

    function syncFullscreenUI() {
      const isExpanded = Boolean(document.fullscreenElement === candleBox || fallbackExpanded);
      if (candleBox) {
        if (fallbackExpanded && document.fullscreenElement !== candleBox) {
          candleBox.style.position = 'fixed';
          candleBox.style.inset = '16px';
          candleBox.style.zIndex = '60';
          candleBox.style.height = 'calc(100vh - 32px)';
          candleBox.style.width = 'calc(100vw - 32px)';
        } else {
          candleBox.style.position = '';
          candleBox.style.inset = '';
          candleBox.style.zIndex = '';
          candleBox.style.height = '';
          candleBox.style.width = '';
        }
      }
      if (fsLabel) fsLabel.textContent = isExpanded ? 'Exit View' : 'View';
      if (fsIcon) fsIcon.className = isExpanded ? 'fa-solid fa-compress text-[#8b78ff]' : 'fa-solid fa-expand text-[#8b78ff]';
      setTimeout(renderMovingCandles, 50);
    }

    fsBtn?.addEventListener('click', async () => {
      if (!candleBox) return;
      try {
        if (!document.fullscreenElement && !fallbackExpanded) {
          if (candleBox.requestFullscreen) {
            await candleBox.requestFullscreen();
          } else {
            fallbackExpanded = true;
          }
        } else if (document.fullscreenElement) {
          await document.exitFullscreen();
          fallbackExpanded = false;
        } else {
          fallbackExpanded = false;
        }
      } catch {
        fallbackExpanded = !fallbackExpanded;
      }
      syncFullscreenUI();
    });

    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement) fallbackExpanded = false;
      syncFullscreenUI();
    });

    window.addEventListener('resize', renderMovingCandles);
    movingCandles = seedMovingCandles(movingSymbol, 16);
    renderMovingCandles();
    setInterval(advanceMovingChart, 1500);
  }

  // ==========================================
  // LIVE MARKET PRICE TICKER (ALL PAGES)
  // ==========================================
  setInterval(() => {
    MARKET_ASSETS.forEach(asset => {
      const volatility = asset.category === 'Crypto' ? 0.0035 : 0.0018;
      const pctMove = (Math.random() - 0.49) * volatility;
      asset.price = Math.max(0.01, +(asset.price * (1 + pctMove)).toFixed(2));
      const deltaPct = (pctMove * 100).toFixed(2);
      asset.change = `${pctMove >= 0 ? '+' : ''}${deltaPct}%`;
    });
    populateAssetDropdown();
    refreshActivePage();
  }, 2500);

  // ==========================================
  // PORTFOLIO PAGE (portfolio.html)
  // ==========================================
  let allocationChart = null;

  function renderPortfolioPage() {
    const netWorthEl = document.getElementById('pf-net-worth');
    if (!netWorthEl) return;

    const invested = calculateInvestedValue(user);
    const netWorth = user.cashBalance + invested;
    const fmt = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    netWorthEl.textContent = fmt(netWorth);
    document.getElementById('pf-cash').textContent = fmt(user.cashBalance);
    document.getElementById('pf-invested').textContent = fmt(invested);
    const sidebarCash = document.getElementById('sidebar-cash');
    if (sidebarCash) sidebarCash.textContent = fmt(user.cashBalance);

    const tbody = document.getElementById('holdings-table-body');
    const heldAssets = MARKET_ASSETS.filter(a => (user.holdings[a.symbol] || 0) > 0);

    if (heldAssets.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="py-6 text-center text-slate-400">No active positions yet. Buy Crypto, Stocks, or Shares to get started.</td></tr>`;
    } else {
      tbody.innerHTML = heldAssets.map(a => {
        const qty = user.holdings[a.symbol];
        const val = qty * a.price;
        return `
          <tr>
            <td class="py-3 font-medium text-white">${a.name} (${a.symbol})</td>
            <td class="py-3 text-slate-400">${a.category}</td>
            <td class="py-3">${qty.toFixed(6)}</td>
            <td class="py-3">${fmt(a.price)}</td>
            <td class="py-3 font-semibold text-white">${fmt(val)}</td>
            <td class="py-3 text-right space-x-2">
              <button type="button" onclick="openActionModal('Buy', '${a.symbol}')" class="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25">Buy</button>
              <button type="button" onclick="openActionModal('Sell', '${a.symbol}')" class="px-2.5 py-1 rounded bg-rose-500/15 text-rose-400 hover:bg-rose-500/25">Sell</button>
            </td>
          </tr>
        `;
      }).join('');
    }

    const allocCanvas = document.getElementById('allocationChart');
    if (allocCanvas && window.Chart) {
      let cryptoTotal = 0, stocksTotal = 0, sharesTotal = 0;
      MARKET_ASSETS.forEach(a => {
        const v = (user.holdings[a.symbol] || 0) * a.price;
        if (a.category === 'Crypto') cryptoTotal += v;
        else if (a.category === 'Stocks') stocksTotal += v;
        else if (a.category === 'Shares') sharesTotal += v;
      });

      if (allocationChart) allocationChart.destroy();
      allocationChart = new Chart(allocCanvas.getContext('2d'), {
        type: 'doughnut',
        data: {
          labels: ['Cash', 'Crypto', 'Stocks', 'Shares'],
          datasets: [{
            data: [user.cashBalance, cryptoTotal, stocksTotal, sharesTotal],
            backgroundColor: ['#5b46f6', '#f59e0b', '#10b981', '#38bdf8'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } }
        }
      });
    }
  }

  // ==========================================
  // MARKET PAGE (market.html)
  // ==========================================
  let marketCategory = 'All';
  let marketQuery = '';

  function renderMarketPage() {
    const tbody = document.getElementById('full-market-tbody');
    if (!tbody) return;

    const cashEl = document.getElementById('market-cash');
    if (cashEl) {
      cashEl.textContent = '$' + user.cashBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    const list = MARKET_ASSETS.filter(a => {
      const matchesCat = marketCategory === 'All' || a.category === marketCategory;
      const q = marketQuery.trim().toLowerCase();
      const matchesQuery = !q || a.name.toLowerCase().includes(q) || a.symbol.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    tbody.innerHTML = list.map(a => {
      const isNegative = a.change.startsWith('-');
      const qty = user.holdings[a.symbol] || 0;
      return `
        <tr>
          <td class="py-3.5">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full ${a.color} flex items-center justify-center font-bold text-[10px]">${a.icon}</div>
              <div>
                <p class="font-medium text-white">${a.name}</p>
                <p class="text-[11px] text-slate-400">${a.symbol}</p>
              </div>
            </div>
          </td>
          <td class="py-3.5 text-slate-400">${a.category}</td>
          <td class="py-3.5 font-semibold text-white">$${a.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
          <td class="py-3.5 ${isNegative ? 'text-rose-400' : 'text-emerald-400'} font-medium">${a.change}</td>
          <td class="py-3.5 text-slate-300">${qty > 0 ? qty.toFixed(4) : '—'}</td>
          <td class="py-3.5 text-right">
            <button type="button" onclick="openActionModal('Buy', '${a.symbol}')" class="glow-btn px-3 py-1.5 rounded-lg text-xs font-semibold text-white">
              Buy
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  document.getElementById('market-search')?.addEventListener('input', (e) => {
    marketQuery = e.target.value;
    renderMarketPage();
  });

  document.querySelectorAll('.mkt-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mkt-filter').forEach(b => {
        b.classList.remove('bg-[#5b46f6]', 'text-white', 'font-medium');
        b.classList.add('bg-[#121626]', 'border', 'border-[#1d243b]', 'text-slate-300');
      });
      btn.classList.add('bg-[#5b46f6]', 'text-white', 'font-medium');
      btn.classList.remove('bg-[#121626]', 'border', 'border-[#1d243b]', 'text-slate-300');
      marketCategory = btn.dataset.cat;
      renderMarketPage();
    });
  });

  // ==========================================
  // DEPOSIT & WITHDRAW PAGES
  // ==========================================
  const pageCashEl = document.getElementById('page-cash-balance');
  function syncCashDisplay() {
    if (pageCashEl) {
      pageCashEl.textContent = '$' + user.cashBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
  }
  syncCashDisplay();

  const depositForm = document.getElementById('deposit-page-form');
  if (depositForm) {
    const depMethod = document.getElementById('deposit-method');
    const depBox = document.getElementById('deposit-method-box');

    function renderDepositBox() {
      const m = depMethod.value;
      if (m === 'USDT (TRC20)') {
        depBox.innerHTML = `
          <div class="flex items-center justify-between mb-1.5">
            <p class="text-slate-400">Send USDT (TRC20 / Tron Network) to:</p>
            <button type="button" onclick="navigator.clipboard.writeText('${TRON_USDT_ADDRESS}'); this.textContent='Copied!'; setTimeout(() => this.textContent='Copy', 2000);" class="px-2 py-0.5 rounded bg-[#5b46f6]/20 border border-[#5b46f6]/40 text-[#9888ff] hover:text-white text-[11px] font-medium">Copy</button>
          </div>
          <p class="font-mono text-xs text-indigo-300 break-all bg-[#121626] p-2.5 rounded border border-[#1d243b] select-all">${TRON_USDT_ADDRESS}</p>
          <p class="text-[11px] text-amber-400/90 mt-1.5">Only send USDT via the TRON (TRC20) network.</p>
        `;
      } else if (m === 'Bank Transfer') {
        depBox.innerHTML = `
          <p class="text-slate-400">Transfer to Northstar Virtual Account:</p>
          <p class="font-semibold text-white">Bank: Northstar Clearing Bank</p>
          <p class="font-semibold text-white">Account Number: 8829104421</p>
        `;
      } else if (m === 'Bitcoin (BTC)') {
        depBox.innerHTML = `
          <p class="text-slate-400">Send BTC to:</p>
          <p class="font-mono text-xs text-amber-300 break-all bg-[#121626] p-2.5 rounded border border-[#1d243b]">bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh</p>
        `;
      } else {
        depBox.innerHTML = `
          <label class="block text-slate-400 mb-1">Account / Card / Wallet Reference</label>
          <input type="text" id="dep-ref" placeholder="Enter reference details" required class="w-full px-3 py-2 rounded bg-[#121626] border border-[#1d243b] text-white focus:outline-none" />
        `;
      }
    }

    depMethod.addEventListener('change', renderDepositBox);
    renderDepositBox();

    depositForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = parseFloat(document.getElementById('deposit-amount').value);
      const errEl = document.getElementById('deposit-error');
      const okEl = document.getElementById('deposit-success');
      errEl.classList.add('hidden');
      okEl.classList.add('hidden');

      if (isNaN(amount) || amount <= 0) {
        errEl.textContent = 'Enter a valid deposit amount.';
        errEl.classList.remove('hidden');
        return;
      }

      user.cashBalance += amount;
      user.history.push({
        type: `Deposit (${depMethod.value})`,
        asset: 'USD',
        amount,
        date: new Date().toLocaleDateString(),
        status: 'Completed'
      });
      saveUserData(user);
      syncCashDisplay();
      depositForm.reset();
      renderDepositBox();
      okEl.textContent = `Deposited $${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} via ${depMethod.value}.`;
      okEl.classList.remove('hidden');
    });
  }

  const withdrawForm = document.getElementById('withdraw-page-form');
  if (withdrawForm) {
    const wdMethod = document.getElementById('withdraw-method');
    const wdBox = document.getElementById('withdraw-method-box');

    function renderWithdrawBox() {
      const m = wdMethod.value;
      const placeholderMap = {
        'Bank Transfer': 'e.g., GTBank - 0123456789',
        'USDT (TRC20)': 'Paste destination TRC20 wallet address',
        'Debit / Credit Card': '4532 •••• •••• 8891',
        'Bitcoin (BTC)': 'Paste destination BTC address',
        'Mobile Money': 'Enter mobile wallet ID or phone number'
      };
      wdBox.innerHTML = `
        <label class="block text-slate-400 mb-1">Destination (${m})</label>
        <input type="text" id="wd-dest" placeholder="${placeholderMap[m] || 'Enter destination'}" required class="w-full px-3 py-2 rounded bg-[#121626] border border-[#1d243b] text-white focus:outline-none" />
      `;
    }

    wdMethod.addEventListener('change', renderWithdrawBox);
    renderWithdrawBox();

    withdrawForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = parseFloat(document.getElementById('withdraw-amount').value);
      const dest = document.getElementById('wd-dest').value.trim();
      const errEl = document.getElementById('withdraw-error');
      const okEl = document.getElementById('withdraw-success');
      errEl.classList.add('hidden');
      okEl.classList.add('hidden');

      if (isNaN(amount) || amount <= 0) {
        errEl.textContent = 'Enter a valid withdrawal amount.';
        errEl.classList.remove('hidden');
        return;
      }
      if (amount > user.cashBalance) {
        errEl.textContent = 'Insufficient available cash balance.';
        errEl.classList.remove('hidden');
        return;
      }

      user.cashBalance -= amount;
      user.history.push({
        type: `Withdraw (${wdMethod.value}${dest ? ' → ' + dest : ''})`,
        asset: 'USD',
        amount,
        date: new Date().toLocaleDateString(),
        status: 'Processing'
      });
      saveUserData(user);
      syncCashDisplay();
      withdrawForm.reset();
      renderWithdrawBox();
      okEl.textContent = `Withdrawal of $${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} via ${wdMethod.value} submitted.`;
      okEl.classList.remove('hidden');
    });
  }

  // ==========================================
  // SETTINGS PAGE (settings.html)
  // ==========================================
  const profileForm = document.getElementById('profile-form');
  if (profileForm) {
    const nameInput = document.getElementById('settings-name');
    const emailInput = document.getElementById('settings-email');
    const sidebarEmail = document.getElementById('settings-sidebar-email');
    const savedMsg = document.getElementById('profile-saved-msg');

    nameInput.value = user.name;
    emailInput.value = user.email;
    if (sidebarEmail) sidebarEmail.textContent = user.email;

    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      user.name = nameInput.value.trim() || user.name;
      user.email = emailInput.value.trim() || user.email;
      saveUserData(user);
      if (sidebarEmail) sidebarEmail.textContent = user.email;
      savedMsg.classList.remove('hidden');
      setTimeout(() => savedMsg.classList.add('hidden'), 2500);
    });

    const copyBtn = document.getElementById('copy-settings-addr');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(TRON_USDT_ADDRESS);
        copyBtn.textContent = 'Copied!';
        setTimeout(() => (copyBtn.textContent = 'Copy Address'), 2000);
      });
    }

    const resetBtn = document.getElementById('reset-demo-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        user = getDefaultUser(user.email, user.name);
        saveUserData(user);
        alert('Account balance and holdings have been reset.');
      });
    }
  }

  // ==========================================
  // ACTIVITY & SUPPORT PAGES (activity.html & support.html)
  // ==========================================
  const activityTbody = document.getElementById('activity-page-tbody');
  if (activityTbody) {
    let actFilter = 'All';
    let actQuery = '';
    const actCashEl = document.getElementById('activity-cash-balance');
    if (actCashEl) {
      actCashEl.textContent = '$' + user.cashBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function renderActivityPage() {
      const q = actQuery.trim().toLowerCase();
      const rows = user.history.slice().reverse().filter(item => {
        const t = item.type.toLowerCase();
        const matchesFilter =
          actFilter === 'All' ||
          (actFilter === 'Deposits' && t.includes('deposit')) ||
          (actFilter === 'Withdrawals' && t.includes('withdraw')) ||
          (actFilter === 'Trades' && (t.includes('buy') || t.includes('sell')));
        const matchesQuery = !q || t.includes(q) || item.asset.toLowerCase().includes(q);
        return matchesFilter && matchesQuery;
      });

      if (!rows.length) {
        activityTbody.innerHTML = `<tr><td colspan="5" class="py-6 text-center text-slate-400">No matching activity records found.</td></tr>`;
        return;
      }

      activityTbody.innerHTML = rows.map(item => `
        <tr>
          <td class="py-3 font-medium text-white">${item.type}</td>
          <td class="py-3 text-slate-300">${item.asset}</td>
          <td class="py-3 font-medium text-white">$${Number(item.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
          <td class="py-3 text-slate-400">${item.date}</td>
          <td class="py-3 text-right">
            <span class="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[11px]">${item.status}</span>
          </td>
        </tr>
      `).join('');
    }

    document.getElementById('activity-search')?.addEventListener('input', (e) => {
      actQuery = e.target.value;
      renderActivityPage();
    });

    document.querySelectorAll('.act-filter').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.act-filter').forEach(b => {
          b.classList.remove('bg-[#5b46f6]', 'text-white', 'font-medium');
          b.classList.add('bg-[#111524]', 'border', 'border-[#1c233a]', 'text-slate-300');
        });
        btn.classList.add('bg-[#5b46f6]', 'text-white', 'font-medium');
        btn.classList.remove('bg-[#111524]', 'border', 'border-[#1c233a]', 'text-slate-300');
        actFilter = btn.dataset.filter;
        renderActivityPage();
      });
    });

    renderActivityPage();
  }

  const chatMessagesEl = document.getElementById('support-chat-messages');
  if (chatMessagesEl) {
    const CHAT_KEY = 'northstar_support_chat_v1';
    const TICKET_KEY = 'northstar_support_tickets_v1';

    let chatHistory = JSON.parse(localStorage.getItem(CHAT_KEY) || 'null') || [
      { sender: 'agent', text: 'Welcome to Northstar Support! How can we help with your account, deposits, or trades today?', time: 'Now' }
    ];
    let tickets = JSON.parse(localStorage.getItem(TICKET_KEY) || 'null') || [
      { id: 'NS-1042', topic: 'Deposit / TRC20', subject: 'TRC20 Deposit Address Verification', date: new Date().toLocaleDateString(), status: 'Resolved' }
    ];

    function renderChat() {
      chatMessagesEl.innerHTML = chatHistory.map(m => {
        const isUser = m.sender === 'user';
        return `
          <div class="flex ${isUser ? 'justify-end' : 'justify-start'}">
            <div class="max-w-[80%] px-3.5 py-2.5 rounded-xl ${isUser ? 'bg-[#5b46f6] text-white' : 'bg-[#080b14] border border-[#1c233a] text-slate-200'}">
              <p>${m.text}</p>
              <p class="text-[10px] opacity-65 mt-1">${m.time}</p>
            </div>
          </div>
        `;
      }).join('');
      chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
    }

    function renderTickets() {
      const tbody = document.getElementById('support-tickets-tbody');
      if (!tbody) return;
      tbody.innerHTML = tickets.slice().reverse().map(t => `
        <tr>
          <td class="py-3 font-mono text-indigo-300">${t.id}</td>
          <td class="py-3 text-slate-400">${t.topic}</td>
          <td class="py-3 font-medium text-white">${t.subject}</td>
          <td class="py-3 text-slate-400">${t.date}</td>
          <td class="py-3 text-right">
            <span class="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[11px]">${t.status}</span>
          </td>
        </tr>
      `).join('');
    }

    document.getElementById('support-chat-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('support-chat-input');
      const msg = input.value.trim();
      if (!msg) return;

      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      chatHistory.push({ sender: 'user', text: msg, time: now });

      const reply = msg.toLowerCase().includes('trc20') || msg.toLowerCase().includes('deposit')
        ? `Your USDT (TRC20) deposit address is ${TRON_USDT_ADDRESS}. Always confirm the TRON network before sending.`
        : 'Thanks for reaching out! A Northstar specialist has logged your message and is reviewing your account details.';

      chatHistory.push({ sender: 'agent', text: reply, time: now });
      localStorage.setItem(CHAT_KEY, JSON.stringify(chatHistory));
      input.value = '';
      renderChat();
    });

    document.getElementById('clear-chat-btn')?.addEventListener('click', () => {
      chatHistory = [
        { sender: 'agent', text: 'Chat cleared. How can Northstar Support assist you?', time: 'Now' }
      ];
      localStorage.setItem(CHAT_KEY, JSON.stringify(chatHistory));
      renderChat();
    });

    document.getElementById('support-ticket-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const topic = document.getElementById('ticket-topic').value;
      const subject = document.getElementById('ticket-subject').value.trim();
      const msgEl = document.getElementById('ticket-created-msg');
      if (!subject) return;

      const newId = 'NS-' + Math.floor(1050 + Math.random() * 8900);
      tickets.push({
        id: newId,
        topic,
        subject,
        date: new Date().toLocaleDateString(),
        status: 'Open'
      });
      localStorage.setItem(TICKET_KEY, JSON.stringify(tickets));
      e.target.reset();
      if (msgEl) {
        msgEl.textContent = `Ticket ${newId} created.`;
        msgEl.classList.remove('hidden');
        setTimeout(() => msgEl.classList.add('hidden'), 2500);
      }
      renderTickets();
    });

    renderChat();
    renderTickets();
  }

  function refreshActivePage() {
    renderDashboardPage();
    renderPortfolioPage();
    renderMarketPage();
    syncCashDisplay();
  }

  refreshActivePage();
  initDashboardCharts();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNorthstarApp);
} else {
  initNorthstarApp();
}
