/* =========================================================
   Helpigo – Login page script
   ========================================================= */

const tabs        = document.querySelectorAll('.role-tab');
const rolePanels  = document.querySelectorAll('[data-role-panel]');
const modePanels  = document.querySelectorAll('[data-mode]');
const langBtn     = document.getElementById('langBtn');

const form        = document.getElementById('loginForm');
const identifier  = document.getElementById('identifier');
const idLabel     = document.getElementById('identifierLabel');
const idField     = document.getElementById('identifierField');
const passInput   = document.getElementById('password');
const otpInput    = document.getElementById('otp');
const otpHint     = document.getElementById('otpHint');
const sendBtn     = document.getElementById('sendOtp');
const modeBtn     = document.getElementById('modeBtn');
const remember    = document.getElementById('remember');
const toggleBtn   = document.querySelector('.toggle-pass');

let currentLang = localStorage.getItem('lang') || 'en';
let currentRole = 'customer';
let mode        = 'password';   // 'password' | 'otp'
let countdown   = 0;
let timerId     = null;
let otpSentTo   = '';


/* ===== 1. Text (dynamic parts + messages) ===== */
const ui = {
  en: {
    idLabel: 'Phone number or email',
    idPh: '01XXXXXXXXX or name@email.com',
    phoneLabel: 'Phone number',
    modeOtp: 'Log in with phone OTP',
    modePassword: 'Log in with password',
    send: 'Send code',
    resend: 'Resend in {s}s',
    show: 'Show', hide: 'Hide',
    otpSent: 'Code sent to {p}',
    err: {
      required:   'This field is required',
      identifier: 'Enter a valid phone number or email',
      phone:      'Enter a valid number like 01XXXXXXXXX',
      password:   'Enter your password',
      otp:        'Enter the 6-digit code',
      otpFirst:   'Tap “Send code” first'
    }
  },
  bn: {
    idLabel: 'ফোন নম্বর বা ইমেইল',
    idPh: '01XXXXXXXXX বা name@email.com',
    phoneLabel: 'ফোন নম্বর',
    modeOtp: 'ফোন OTP দিয়ে লগ ইন',
    modePassword: 'পাসওয়ার্ড দিয়ে লগ ইন',
    send: 'কোড পাঠান',
    resend: '{s} সেকেন্ডে আবার পাঠান',
    show: 'দেখান', hide: 'লুকান',
    otpSent: '{p} নম্বরে কোড পাঠানো হয়েছে',
    err: {
      required:   'এই ঘরটি পূরণ করুন',
      identifier: 'সঠিক ফোন নম্বর বা ইমেইল দিন',
      phone:      '01XXXXXXXXX ধরনের সঠিক নম্বর দিন',
      password:   'আপনার পাসওয়ার্ড দিন',
      otp:        '৬ সংখ্যার কোডটি দিন',
      otpFirst:   'আগে “কোড পাঠান” চাপুন'
    }
  }
};

function refreshDynamic() {
  const u = ui[currentLang];
  idLabel.textContent    = mode === 'otp' ? u.phoneLabel : u.idLabel;
  identifier.placeholder = mode === 'otp' ? '01XXXXXXXXX' : u.idPh;
  modeBtn.textContent    = mode === 'otp' ? u.modePassword : u.modeOtp;
  sendBtn.textContent    = countdown > 0 ? u.resend.replace('{s}', countdown) : u.send;
  toggleBtn.textContent  = passInput.type === 'text' ? u.hide : u.show;
  if (otpSentTo) otpHint.textContent = u.otpSent.replace('{p}', otpSentTo);
}


/* ===== 2. Role tabs (Customer / Helper) ===== */
function setRole(role) {
  currentRole = role;
  tabs.forEach(tab => {
    const active = tab.dataset.role === role;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', active);
  });
  rolePanels.forEach(panel => {
    panel.hidden = panel.dataset.rolePanel !== role;
  });
  history.replaceState(null, '', '#' + role);
}

tabs.forEach(tab => tab.addEventListener('click', () => setRole(tab.dataset.role)));
setRole(location.hash === '#helper' ? 'helper' : 'customer');


/* ===== 3. Show / hide password ===== */
toggleBtn.addEventListener('click', () => {
  passInput.type = passInput.type === 'password' ? 'text' : 'password';
  refreshDynamic();
});


/* ===== 4. Login mode: Password <-> OTP ===== */
function setMode(newMode) {
  mode = newMode;
  modePanels.forEach(el => { el.hidden = el.dataset.mode !== mode; });
  form.querySelectorAll('.field').forEach(f => showError(f, ''));
  identifier.inputMode = mode === 'otp' ? 'numeric' : 'text';
  refreshDynamic();
}

modeBtn.addEventListener('click', () => setMode(mode === 'otp' ? 'password' : 'otp'));


/* ===== 5. Validation ===== */
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizePhone(v) {
  let p = v.replace(/[\s-]/g, '');
  if (p.startsWith('+880')) p = '0' + p.slice(4);
  else if (p.startsWith('880')) p = '0' + p.slice(3);
  return p;
}

function checkIdentifier(value, phoneOnly) {
  const v = value.trim();
  if (!v) return 'required';
  const looksLikePhone = /^[+\d][\d\s-]*$/.test(v);
  if (phoneOnly || looksLikePhone) {
    return /^01[3-9]\d{8}$/.test(normalizePhone(v)) ? '' : 'phone';
  }
  return emailRe.test(v) ? '' : 'identifier';
}

function showError(field, key) {
  field.dataset.err = key || '';
  field.classList.toggle('has-error', !!key);
  const msg = field.querySelector('.error-msg');
  if (msg) msg.textContent = key ? ui[currentLang].err[key] : '';
}

function validate() {
  let firstInvalid = null;

  const idKey = checkIdentifier(identifier.value, mode === 'otp');
  showError(idField, idKey);
  if (idKey) firstInvalid = identifier;

  if (mode === 'password') {
    const field = passInput.closest('.field');
    const key = passInput.value ? '' : 'password';
    showError(field, key);
    if (key && !firstInvalid) firstInvalid = passInput;
  } else {
    const field = otpInput.closest('.field');
    let key = /^\d{6}$/.test(otpInput.value) ? '' : 'otp';
    if (!key && !otpSentTo) key = 'otpFirst';
    showError(field, key);
    if (key && !firstInvalid) firstInvalid = otpInput;
  }
  return firstInvalid;
}

[identifier, passInput, otpInput].forEach(input => {
  input.addEventListener('input', () => {
    const field = input.closest('.field');
    if (field.classList.contains('has-error')) showError(field, '');
  });
});

otpInput.addEventListener('input', () => {
  otpInput.value = otpInput.value.replace(/\D/g, '').slice(0, 6);
});


/* ===== 6. Send OTP + countdown ===== */
function startCountdown(seconds) {
  countdown = seconds;
  sendBtn.disabled = true;
  refreshDynamic();

  clearInterval(timerId);
  timerId = setInterval(() => {
    countdown--;
    if (countdown <= 0) {
      clearInterval(timerId);
      countdown = 0;
      sendBtn.disabled = false;
    }
    refreshDynamic();
  }, 1000);
}

sendBtn.addEventListener('click', () => {
  if (countdown > 0) return;

  const key = checkIdentifier(identifier.value, true);
  showError(idField, key);
  if (key) { identifier.focus(); return; }

  otpSentTo = normalizePhone(identifier.value);
  otpHint.hidden = false;
  startCountdown(30);
  otpInput.focus();
});


/* ===== 7. Remember me ===== */
const savedId = localStorage.getItem('helpigo_login_id');
if (savedId) {
  identifier.value = savedId;
  remember.checked = true;
}


/* ===== 8. Submit  →  Dashboard এ যাওয়া ===== */
form.addEventListener('submit', e => {
  e.preventDefault();

  const firstInvalid = validate();
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  if (mode === 'password' && remember.checked) {
    localStorage.setItem('helpigo_login_id', identifier.value.trim());
  } else if (mode === 'password') {
    localStorage.removeItem('helpigo_login_id');
  }

  // ডেমো ইউজার সংরক্ষণ
 // localStorage.setItem('helpigo_user', JSON.stringify({ name: 'Tania', role: currentRole }));
const demoName = currentRole === 'helper' ? 'Rafiq A.' : 'Tania';
localStorage.setItem('helpigo_user', JSON.stringify({ name: demoName, role: currentRole }));
window.location.href = currentRole === 'helper' ? 'helper-dashboard.html' : 'customerDashboard.html';

  // ড্যাশবোর্ডে পাঠানো
 // window.location.href = 'customerDashboard.html';
});


/* ===== 9. Language toggle ===== */
document.querySelectorAll('[data-bn]').forEach(el => { el.dataset.en = el.innerHTML; });

function applyLanguage(lang) {
  currentLang = lang;

  document.querySelectorAll('[data-bn]').forEach(el => {
    el.innerHTML = lang === 'bn' ? el.dataset.bn : el.dataset.en;
  });

  form.querySelectorAll('.field.has-error').forEach(f => showError(f, f.dataset.err));
  refreshDynamic();

  document.documentElement.lang = lang;
  langBtn.textContent = lang === 'en' ? 'বাংলা' : 'English';
  localStorage.setItem('lang', lang);
}

langBtn.addEventListener('click', () => applyLanguage(currentLang === 'en' ? 'bn' : 'en'));

applyLanguage(currentLang);