import { createClient } from '@supabase/supabase-js';

// --- Configuration ---
// Fix: Validate URL to prevent "Invalid supabaseUrl" error if env var is empty/whitespace
const envUrl = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_URL = (envUrl && envUrl.trim()) ? envUrl.trim() : 'https://heimubekxupurhrlldgj.supabase.co';

const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhlaW11YmVreHVwdXJocmxsZGdqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ4NDYwMjQsImV4cCI6MjA4MDQyMjAyNH0.EaR5pW6fDsCWJ8ebhV8OqhcQP4Jnrj3VaoPt43Z_8qM';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// --- State Management ---
const state = {
  user: null,
  profile: null,
  view: 'login', // login, register-step-1, register-step-2, register-step-3, dashboard
  loading: false,
  registerData: {
    email: '',
    otp: '',
    role: 'customer'
  },
  usersList: []
};

// --- Constants ---
const ROOT_EMAIL = 'royaltechnest@gmail.com';

// --- DOM Elements ---
const app = document.getElementById('app');
const themeToggle = document.getElementById('theme-toggle');

// --- Utility Functions ---
function toPersianDigits(str) {
  if (!str) return '';
  const id = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(str).replace(/[0-9]/g, (w) => id[+w]);
}

function generateOTP() {
  return Math.floor(10000 + Math.random() * 90000).toString();
}

function showToast(message, type = 'info', duration = 5000) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
}

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
});

// --- Rendering Engine ---
function render() {
  app.innerHTML = '';
  switch (state.view) {
    case 'login': renderLogin(); break;
    case 'register-step-1': renderRegisterStep1(); break;
    case 'register-step-2': renderRegisterStep2(); break;
    case 'register-step-3': renderRegisterStep3(); break;
    case 'dashboard': renderDashboard(); break;
    default: renderLogin();
  }
}

function setState(newState) {
  Object.assign(state, newState);
  render();
}

// --- Views ---

function renderLogin() {
  const el = document.createElement('div');
  el.className = 'center-screen';
  el.innerHTML = `
    <div class="card fade-in">
      <div class="text-center">
        <h1>ورود به پنل</h1>
        <p class="text-muted">مدیریت کاربران V2Ray</p>
      </div>
      <form id="login-form">
        <div class="form-group">
          <label>ایمیل</label>
          <input type="email" name="email" required dir="ltr" placeholder="user@example.com">
        </div>
        <div class="form-group">
          <label>رمز عبور</label>
          <input type="password" name="password" required dir="ltr" placeholder="******">
        </div>
        <button type="submit" class="btn btn-primary" ${state.loading ? 'disabled' : ''}>
          ${state.loading ? '<span class="spinner"></span> در حال ورود...' : 'ورود'}
        </button>
      </form>
      <div style="margin-top: 1rem; text-align: center;">
        <button class="btn-link" id="go-register">ثبت نام جدید</button>
      </div>
    </div>
  `;
  
  el.querySelector('#login-form').addEventListener('submit', handleLogin);
  el.querySelector('#go-register').addEventListener('click', () => setState({ view: 'register-step-1' }));
  app.appendChild(el);
}

function renderRegisterStep1() {
  const el = document.createElement('div');
  el.className = 'center-screen';
  el.innerHTML = `
    <div class="card fade-in">
      <div class="text-center">
        <h1>ثبت نام</h1>
        <p class="text-muted">مرحله ۱: تایید ایمیل</p>
      </div>
      <form id="step1-form">
        <div class="form-group">
          <label>ایمیل خود را وارد کنید</label>
          <input type="email" name="email" required dir="ltr" placeholder="user@example.com">
        </div>
        <button type="submit" class="btn btn-primary" ${state.loading ? 'disabled' : ''}>
          ${state.loading ? '<span class="spinner"></span> ارسال کد...' : 'ارسال کد تایید'}
        </button>
        <button type="button" class="btn btn-secondary" style="margin-top: 0.5rem" id="back-login">بازگشت</button>
      </form>
    </div>
  `;
  
  el.querySelector('#step1-form').addEventListener('submit', handleStep1);
  el.querySelector('#back-login').addEventListener('click', () => setState({ view: 'login' }));
  app.appendChild(el);
}

function renderRegisterStep2() {
  const el = document.createElement('div');
  el.className = 'center-screen';
  el.innerHTML = `
    <div class="card fade-in">
      <div class="text-center">
        <h1>تایید ایمیل</h1>
        <p class="text-muted">کد ۵ رقمی ارسال شده به ${state.registerData.email} را وارد کنید</p>
      </div>
      <form id="step2-form">
        <div class="form-group">
          <label>کد تایید (۵ رقم)</label>
          <input type="text" name="otp" required dir="ltr" maxlength="5" style="text-align: center; letter-spacing: 5px; font-size: 1.2rem; font-weight: bold;" placeholder="XXXXX">
        </div>
        <button type="submit" class="btn btn-primary" ${state.loading ? 'disabled' : ''}>
          ${state.loading ? '<span class="spinner"></span> بررسی...' : 'تایید کد'}
        </button>
        <button type="button" class="btn btn-secondary" style="margin-top: 0.5rem" id="back-step1">اصلاح ایمیل</button>
      </form>
    </div>
  `;
  
  el.querySelector('#step2-form').addEventListener('submit', handleStep2);
  el.querySelector('#back-step1').addEventListener('click', () => setState({ view: 'register-step-1' }));
  app.appendChild(el);
}

function renderRegisterStep3() {
  const isRoot = state.registerData.email.toLowerCase() === ROOT_EMAIL;
  
  const el = document.createElement('div');
  el.className = 'center-screen';
  el.innerHTML = `
    <div class="card fade-in">
      <div class="text-center">
        <h1>تکمیل ثبت نام</h1>
        <p class="text-muted">اطلاعات حساب کاربری</p>
      </div>
      <form id="step3-form">
        <div class="form-group">
          <label>نام و نام خانوادگی</label>
          <input type="text" name="fullname" required placeholder="نام شما">
        </div>
        
        ${isRoot ? `
          <div class="form-group input-disabled-wrapper">
            <label>کد معرف</label>
            <input type="text" value="ROOT (Manager)" disabled dir="ltr">
          </div>
        ` : `
          <div class="form-group">
            <label>ایمیل معرف <span style="color: var(--error-color)">*</span></label>
            <input type="email" name="referral" required dir="ltr" placeholder="referrer@example.com">
          </div>
        `}
        
        <div class="form-group">
          <label>رمز عبور</label>
          <input type="password" name="password" required dir="ltr" placeholder="******">
        </div>
        
        <button type="submit" class="btn btn-primary" ${state.loading ? 'disabled' : ''}>
          ${state.loading ? '<span class="spinner"></span> ساخت حساب...' : 'ایجاد حساب کاربری'}
        </button>
      </form>
    </div>
  `;
  
  el.querySelector('#step3-form').addEventListener('submit', handleStep3);
  app.appendChild(el);
}

function renderDashboard() {
  const role = state.profile?.role || 'customer';
  const isManager = role === 'manager';
  const isAdmin = role === 'admin';
  
  const el = document.createElement('div');
  el.className = 'container fade-in';
  
  let content = '';
  
  if (isManager || isAdmin) {
    content = `
      <div class="card card-lg">
        <div class="dashboard-header">
          <h2>مدیریت کاربران (${isManager ? 'همه کاربران' : 'مشتریان من'})</h2>
          <button class="btn btn-primary" style="width: auto" onclick="window.location.reload()">بروزرسانی</button>
        </div>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>نام</th>
                <th>ایمیل</th>
                <th>نقش</th>
                <th>معرف</th>
                ${isManager ? '<th>عملیات</th>' : ''}
              </tr>
            </thead>
            <tbody id="users-table">
              <tr><td colspan="5" class="text-center">در حال بارگذاری...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
    setTimeout(fetchUsers, 0);
  } else {
    content = `
      <div class="card">
        <h2>اطلاعات کاربری</h2>
        <div class="form-group">
          <label>نام</label>
          <input type="text" value="${state.profile?.full_name || ''}" disabled>
        </div>
        <div class="form-group">
          <label>ایمیل</label>
          <input type="text" value="${state.profile?.email || ''}" disabled dir="ltr">
        </div>
        <div class="form-group">
          <label>نقش</label>
          <div style="padding: 1rem; background: rgba(16, 185, 129, 0.1); color: var(--success-color); border-radius: var(--radius); text-align: center; font-weight: bold;">
            ${getRoleName(role)}
          </div>
        </div>
      </div>
    `;
  }
  
  el.innerHTML = `
    <div class="dashboard-header">
      <div>
        <h1>پنل کاربری</h1>
        <p>خوش آمدید، ${state.profile?.full_name}</p>
        <span class="badge badge-${role}">${getRoleName(role)}</span>
      </div>
      <button id="logout-btn" class="btn btn-secondary" style="width: auto">خروج</button>
    </div>
    ${content}
  `;
  
  el.querySelector('#logout-btn').addEventListener('click', async () => {
    await supabase.auth.signOut();
    setState({ user: null, profile: null, view: 'login' });
  });
  
  app.appendChild(el);
}

function getRoleName(role) {
  if (role === 'manager') return 'مدیر کل';
  if (role === 'admin') return 'ادمین';
  return 'مشتری';
}

// --- Logic Handlers ---

async function handleLogin(e) {
  e.preventDefault();
  setState({ loading: true });
  const formData = new FormData(e.target);
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email: formData.get('email'),
    password: formData.get('password')
  });
  
  if (error) {
    showToast('ایمیل یا رمز عبور اشتباه است', 'error');
    setState({ loading: false });
  } else {
    // Profile fetch handled by auth listener
  }
}

async function handleStep1(e) {
  e.preventDefault();
  setState({ loading: true });
  const email = new FormData(e.target).get('email');
  
  // 1. Generate Custom OTP
  const otp = generateOTP();
  
  // 2. Save to Database
  const { error } = await supabase
    .from('otp_codes')
    .insert({ email, code: otp });
    
  if (error) {
    console.error(error);
    showToast('خطا در ارتباط با سرور', 'error');
    setState({ loading: false });
    return;
  }
  
  // 3. Simulate Email Sending (Toast)
  // In production, a Database Trigger would send this via SMTP
  console.log(`EMAIL SENT TO ${email}: ${otp}`);
  showToast(`کد تایید به ${email} ارسال شد (کد آزمایشی: ${otp})`, 'success', 10000);
  
  state.registerData.email = email;
  setState({ loading: false, view: 'register-step-2' });
}

async function handleStep2(e) {
  e.preventDefault();
  setState({ loading: true });
  const otp = new FormData(e.target).get('otp');
  
  // Verify OTP against Database
  const { data, error } = await supabase
    .from('otp_codes')
    .select('*')
    .eq('email', state.registerData.email)
    .eq('code', otp)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();
    
  if (error || !data) {
    showToast('کد تایید اشتباه است', 'error');
    setState({ loading: false });
    return;
  }
  
  // Code is valid
  state.registerData.otp = otp;
  setState({ loading: false, view: 'register-step-3' });
}

async function handleStep3(e) {
  e.preventDefault();
  setState({ loading: true });
  const formData = new FormData(e.target);
  const fullname = formData.get('fullname');
  const password = formData.get('password');
  const referral = formData.get('referral');
  
  const email = state.registerData.email;
  const isRoot = email.toLowerCase() === ROOT_EMAIL;
  
  let finalRole = 'customer';
  let finalReferrer = referral;
  
  if (isRoot) {
    finalRole = 'manager';
    finalReferrer = null;
  } else {
    // Check Referrer
    const { data: referrerProfile, error: refError } = await supabase
      .from('profiles')
      .select('role, email')
      .eq('email', referral)
      .single();
      
    if (refError || !referrerProfile) {
      showToast('کد معرف (ایمیل) یافت نشد', 'error');
      setState({ loading: false });
      return;
    }
    
    // Hierarchy Logic
    if (referrerProfile.email === ROOT_EMAIL) {
      finalRole = 'admin';
    } else {
      finalRole = 'customer';
    }
  }
  
  // Create Auth User
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullname } // Optional metadata
    }
  });
  
  if (authError) {
    showToast(authError.message, 'error');
    setState({ loading: false });
    return;
  }
  
  if (authData.user) {
    // Create Profile manually since we have custom logic
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        email: email,
        full_name: fullname,
        role: finalRole,
        referred_by: finalReferrer
      });
      
    if (profileError) {
      console.error('Profile Error:', profileError);
      // If profile fails (e.g. trigger conflict), try update
    }
    
    showToast('حساب کاربری با موفقیت ساخته شد', 'success');
    // Auto login usually happens after signUp if no email confirm required
    // If email confirm is ON, user needs to click link. 
    // For this custom flow, we assume Email Confirm is OFF in Supabase.
  }
}

async function fetchUsers() {
  const tbody = document.getElementById('users-table');
  if (!tbody) return;
  
  let query = supabase.from('profiles').select('*').order('created_at', { ascending: false });
  
  // Admin sees only their customers
  if (state.profile.role === 'admin') {
    query = query.eq('referred_by', state.profile.email);
  }
  
  const { data, error } = await query;
  
  if (error) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center error">خطا در دریافت اطلاعات</td></tr>`;
    return;
  }
  
  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center">هیچ کاربری یافت نشد</td></tr>`;
    return;
  }
  
  state.usersList = data;
  tbody.innerHTML = data.map(u => `
    <tr>
      <td><strong>${u.full_name}</strong></td>
      <td dir="ltr" class="text-right font-mono">${u.email}</td>
      <td><span class="badge badge-${u.role}">${getRoleName(u.role)}</span></td>
      <td dir="ltr" class="text-right">${u.referred_by || '-'}</td>
      ${state.profile.role === 'manager' ? `
        <td>
          <button class="btn btn-secondary btn-sm" onclick="upgradeUser('${u.id}')">ارتقا به ادمین</button>
        </td>
      ` : ''}
    </tr>
  `).join('');
}

window.upgradeUser = async (userId) => {
  if (!confirm('آیا مطمئن هستید که می‌خواهید این کاربر را به ادمین ارتقا دهید؟')) return;
  
  const { error } = await supabase
    .from('profiles')
    .update({ role: 'admin' })
    .eq('id', userId);
    
  if (error) showToast('خطا در ارتقا کاربر', 'error');
  else {
    showToast('کاربر با موفقیت ارتقا یافت', 'success');
    fetchUsers();
  }
};

// --- Initialization ---
initTheme();

supabase.auth.getSession().then(({ data: { session } }) => {
  if (session) fetchProfile(session.user.id);
  else render();
});

supabase.auth.onAuthStateChange((_event, session) => {
  if (session) {
    fetchProfile(session.user.id);
  } else {
    setState({ user: null, profile: null, view: 'login' });
  }
});

async function fetchProfile(uid) {
  const { data } = await supabase.from('profiles').select('*').eq('id', uid).single();
  if (data) {
    setState({ user: { id: uid }, profile: data, view: 'dashboard', loading: false });
  }
}
