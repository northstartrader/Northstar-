// ==========================================
// 1. MULTI-STEP REGISTER & SIGN IN (index.html)
// ==========================================
const signinForm = document.getElementById('signin-form');
if (signinForm) {
  const mainTopHeader = document.getElementById('main-top-header');
  const stepBackHeader = document.getElementById('step-back-header');
  const stepHeaderTitle = document.getElementById('step-header-title');
  const stepBackBtn = document.getElementById('step-back-btn');

  const viewSignin = document.getElementById('view-signin');
  const viewStep1 = document.getElementById('view-reg-step1');
  const viewStep2 = document.getElementById('view-reg-step2');
  const viewStep3 = document.getElementById('view-reg-step3');

  let currentAuthView = 'signin'; // 'signin' | 'step1' | 'step2' | 'step3'
  let pendingRegistration = {
    country: 'Nigeria',
    email: '',
    password: '',
    otp: '4829'
  };
  let otpSecondsLeft = 567; // 09:27
  let otpInterval = null;

  function showAuthView(viewName) {
    currentAuthView = viewName;
    viewSignin.classList.toggle('hidden', viewName !== 'signin');
    viewStep1.classList.toggle('hidden', viewName !== 'step1');
    viewStep2.classList.toggle('hidden', viewName !== 'step2');
    viewStep3.classList.toggle('hidden', viewName !== 'step3');

    const showBack = viewName === 'step2' || viewName === 'step3';
    mainTopHeader.classList.toggle('hidden', showBack);
    stepBackHeader.classList.toggle('hidden', !showBack);
    stepBackHeader.classList.toggle('flex', showBack);

    if (viewName === 'step2') {
      stepHeaderTitle.textContent = 'Create account';
    } else if (viewName === 'step3') {
      stepHeaderTitle.textContent = 'Verify your email';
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

  // Navigation buttons
  document.getElementById('go-register-btn')?.addEventListener('click', () => showAuthView('step1'));
  document.getElementById('step1-signin-btn')?.addEventListener('click', () => showAuthView('signin'));
  document.getElementById('step2-signin-btn')?.addEventListener('click', () => showAuthView('signin'));

  stepBackBtn?.addEventListener('click', () => {
    if (currentAuthView === 'step3') showAuthView('step2');
    else if (currentAuthView === 'step2') showAuthView('step1');
  });

  // Sign-In controls
  const signinEmail = document.getElementById('signin-email');
  const signinPassword = document.getElementById('signin-password');
  const signinError = document.getElementById('signin-error');

  document.getElementById('clear-signin-email')?.addEventListener('click', () => {
    signinEmail.value = '';
    signinEmail.focus();
  });

  document.getElementById('toggle-signin-password')?.addEventListener('click', () => {
    const hidden = signinPassword.type === 'password';
    signinPassword.type = hidden ? 'text' : 'password';
    document.getElementById('signin-eye-icon').className = hidden ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash';
  });

  signinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    signinError.classList.add('hidden');
    const email = signinEmail.value.trim();
    const pass = signinPassword.value.trim();
    const saved = loadUserData();

    if (!saved || saved.email.toLowerCase() !== email.toLowerCase()) {
      signinError.textContent = 'No account found with this email. Click "I don’t have an account yet" to register.';
      signinError.classList.remove('hidden');
      return;
    }

    if (saved.password && saved.password !== pass) {
      signinError.textContent = 'Incorrect password for this account.';
      signinError.classList.remove('hidden');
      return;
    }

    sessionStorage.setItem('northstar_logged_in', 'true');
    window.location.href = 'dashboard.html';
  });

  // Step 1 controls
  const regCountry = document.getElementById('reg-country');
  const step1Error = document.getElementById('step1-error');

  document.getElementById('clear-country')?.addEventListener('click', () => {
    regCountry.value = '';
    regCountry.focus();
  });

  document.getElementById('reg-next-btn')?.addEventListener('click', () => {
    step1Error.classList.add('hidden');
    const country = regCountry.value.trim();
    if (!country) {
      step1Error.textContent = 'Please enter your country of residence.';
      step1Error.classList.remove('hidden');
      return;
    }
    pendingRegistration.country = country;
    showAuthView('step2');
  });

  document.getElementById('open-demo-btn')?.addEventListener('click', () => {
    const demoUser = getDefaultUser('demo@northstar.trade', 'Demo Trader');
    demoUser.country = regCountry.value.trim() || 'Nigeria';
    saveUserData(demoUser);
    sessionStorage.setItem('northstar_logged_in', 'true');
    window.location.href = 'dashboard.html';
  });

  // Step 2 controls
  const regEmail = document.getElementById('reg-email');
  const regPassword = document.getElementById('reg-password');
  const step2Error = document.getElementById('step2-error');

  document.getElementById('clear-reg-email')?.addEventListener('click', () => {
    regEmail.value = '';
    regEmail.focus();
  });

  document.getElementById('toggle-reg-password')?.addEventListener('click', () => {
    const hidden = regPassword.type === 'password';
    regPassword.type = hidden ? 'text' : 'password';
    document.getElementById('reg-eye-icon').className = hidden ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash';
  });

  document.getElementById('reg-step2-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    step2Error.classList.add('hidden');
    const email = regEmail.value.trim();
    const pass = regPassword.value.trim();

    if (!email.includes('@')) {
      step2Error.textContent = 'Please enter a valid email address.';
      step2Error.classList.remove('hidden');
      return;
    }
    if (pass.length < 6) {
      step2Error.textContent = 'Password must be at least 6 characters.';
      step2Error.classList.remove('hidden');
      return;
    }

    pendingRegistration.email = email;
    pendingRegistration.password = pass;
    pendingRegistration.otp = String(Math.floor(1000 + Math.random() * 9000));

    document.getElementById('otp-target-email').textContent = email;
    document.getElementById('generated-otp-badge').textContent = pendingRegistration.otp;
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

  document.getElementById('resend-otp-btn')?.addEventListener('click', () => {
    pendingRegistration.otp = String(Math.floor(1000 + Math.random() * 9000));
    document.getElementById('generated-otp-badge').textContent = pendingRegistration.otp;
    startOtpCountdown();
    alert(`New 4-digit code sent to ${pendingRegistration.email}: ${pendingRegistration.otp}`);
  });

  document.getElementById('otp-verify-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const entered = otpBoxes.map(b => b.value).join('');
    const otpError = document.getElementById('otp-error');

    if (entered.length < 4) {
      otpError.textContent = 'Please enter all 4 digits of your verification code.';
      otpError.classList.remove('hidden');
      return;
    }

    if (entered !== pendingRegistration.otp) {
      otpError.textContent = `Invalid code. Use ${pendingRegistration.otp} (shown above) to verify.`;
      otpError.classList.remove('hidden');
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
}
