// ============================================================
// KONFIGURASI SUPABASE & RUNTIME ENVIRONMENT
// Mendukung override melalui window.__ERP_CONFIG__ (lihat js/config.example.js)
// ============================================================
const _ERP_RUNTIME_CFG = (typeof window !== 'undefined' && window.__ERP_CONFIG__ && typeof window.__ERP_CONFIG__ === 'object')
  ? window.__ERP_CONFIG__
  : {};

const SUPABASE_URL = _ERP_RUNTIME_CFG.SUPABASE_URL || 'https://nvldmneeekriznveiqnt.supabase.co';
const SUPABASE_ANON_KEY = _ERP_RUNTIME_CFG.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im52bGRtbmVlZWtyaXpudmVpcW50Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE5NDM1NDIsImV4cCI6MjEwNzUxOTU0Mn0.t-TMjowcCwRtr9wul-D-sI3Ge_2MXY92TJ2_OWq3Pg4';

// Environment flag: 'development' hanya di localhost/127.0.0.1 atau jika eksplisit di-set
const ERP_APP_ENV = _ERP_RUNTIME_CFG.ERP_APP_ENV || (
  (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'))
    ? 'development'
    : 'production'
);
const ERP_IS_DEV = ERP_APP_ENV === 'development';

// Daftar email admin awal (selain yang dikelola di app_settings.users)
const ERP_BOOTSTRAP_ADMINS = (Array.isArray(_ERP_RUNTIME_CFG.BOOTSTRAP_ADMIN_EMAILS) && _ERP_RUNTIME_CFG.BOOTSTRAP_ADMIN_EMAILS.length
  ? _ERP_RUNTIME_CFG.BOOTSTRAP_ADMIN_EMAILS
  : ['farhan.aghnia@gmail.com']
).map(e => String(e || '').trim().toLowerCase());

// Inisialisasi Supabase client
const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============================================================
// SECURITY & VALIDATION HELPERS GLOBAL (Anti-XSS, Upload, Error)
// ============================================================
function erpEsc(val) {
  return String(val ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}
window.erpEsc = erpEsc;

function isAuthSessionError(err) {
  if (!err) return false;
  const status = Number(err.status || err.statusCode || 0);
  const code = String(err.code || '').toUpperCase();
  const msg = String(err.message || '').toLowerCase();
  return status === 401 || code === 'PGRST301' || code === 'PGRST302' ||
    msg.includes('jwt expired') || msg.includes('invalid jwt') || msg.includes('session_not_found');
}

function safeErrorMessage(err, fallback = 'Terjadi kesalahan. Silakan coba lagi.') {
  if (!err) return fallback;
  if (isAuthSessionError(err)) {
    if (typeof handleAuthError === 'function') handleAuthError(err);
    return 'Sesi Anda telah berakhir. Mengarahkan ke halaman login...';
  }
  const code = String(err.code || '').toUpperCase();
  const status = Number(err.status || err.statusCode || 0);
  const msg = String(err.message || '').toLowerCase();
  if (status === 403 || code === '42501') return 'Akses ditolak. Akun Anda tidak memiliki izin untuk aksi ini.';
  if (code === '23505') return 'Data duplikat: ID atau kode sudah terdaftar.';
  if (code === '23503') return 'Data tidak dapat dihapus karena masih terhubung dengan catatan lain.';
  if (code === '22P02' || code === '23502') return 'Format data atau kolom wajib tidak valid. Periksa kembali isian Anda.';
  if (msg.includes('failed to fetch') || msg.includes('networkerror') || msg.includes('load failed')) {
    return 'Koneksi jaringan bermasalah. Periksa koneksi internet Anda lalu coba lagi.';
  }
  if (msg.includes('aborted') || msg.includes('timeout')) {
    return 'Permintaan melampaui batas waktu. Silakan coba lagi.';
  }
  if (msg.includes('rate limit') || msg.includes('too many') || status === 429) {
    return 'Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.';
  }
  return fallback;
}
window.safeErrorMessage = safeErrorMessage;

function generateSafeRandomFileName(ext) {
  const cleanExt = String(ext || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8) || 'bin';
  let rand = '';
  if (window.crypto && typeof crypto.randomUUID === 'function') {
    rand = crypto.randomUUID().replace(/-/g, '');
  } else if (window.crypto && typeof crypto.getRandomValues === 'function') {
    const arr = new Uint8Array(12);
    crypto.getRandomValues(arr);
    rand = Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
  } else {
    rand = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
  return `${Date.now()}-${rand}.${cleanExt}`;
}

function detectFileMagicBytes(arrayBuffer) {
  const b = new Uint8Array(arrayBuffer || new ArrayBuffer(0));
  if (b.length >= 3 && b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'image/jpeg';
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47 &&
      b[4] === 0x0D && b[5] === 0x0A && b[6] === 0x1A && b[7] === 0x0A) return 'image/png';
  if (b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
      b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
  if (b.length >= 6 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38 &&
      (b[4] === 0x37 || b[4] === 0x39) && b[5] === 0x61) return 'image/gif';
  if (b.length >= 4 && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return 'application/pdf';
  // ZIP-based Office (DOCX, XLSX)
  if (b.length >= 4 && b[0] === 0x50 && b[1] === 0x4B && (b[2] === 0x03 || b[2] === 0x05 || b[2] === 0x07)) return 'application/zip';
  // Legacy OLE Office (DOC, XLS)
  if (b.length >= 8 && b[0] === 0xD0 && b[1] === 0xCF && b[2] === 0x11 && b[3] === 0xE0) return 'application/ole';
  return null;
}

const ERP_DANGEROUS_EXT = ['svg', 'html', 'htm', 'js', 'mjs', 'cjs', 'php', 'exe', 'bat', 'cmd', 'sh', 'ps1', 'vbs', 'jar'];

async function validateUploadedFile(file, opts = {}) {
  if (!file) return { ok: false, error: 'Tidak ada file yang dipilih.' };
  const maxBytes = Number(opts.maxBytes || 5 * 1024 * 1024);
  const allowedExts = (opts.allowedExts || ['jpg', 'jpeg', 'png', 'webp', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'txt'])
    .map(e => String(e).toLowerCase());
  const imageOnly = !!opts.imageOnly;
  const ext = (String(file.name || '').split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  if (file.size === 0) return { ok: false, error: `File "${file.name}" kosong (0 byte) dan ditolak.` };
  if (file.size > maxBytes) {
    const mb = (maxBytes / (1024 * 1024)).toFixed(maxBytes < 1024 * 1024 ? 1 : 0);
    return { ok: false, error: `Ukuran file "${file.name}" melebihi batas maksimal ${mb} MB.` };
  }
  if (!ext || ERP_DANGEROUS_EXT.includes(ext) || !allowedExts.includes(ext)) {
    return { ok: false, error: `Format file ".${ext || '?'}" tidak diizinkan demi keamanan.` };
  }

  let headBuf = null;
  try {
    headBuf = await file.slice(0, 16).arrayBuffer();
  } catch {
    return { ok: false, error: `Gagal membaca isi file "${file.name}".` };
  }
  const magic = detectFileMagicBytes(headBuf);
  const imgExts = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
  if (imageOnly || imgExts.includes(ext)) {
    const allowedImgMimes = imageOnly ? ['image/jpeg', 'image/png', 'image/webp'] : ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!magic || !allowedImgMimes.includes(magic)) {
      return { ok: false, error: `File "${file.name}" ditolak: isi gambar tidak valid (validasi magic bytes).` };
    }
    return { ok: true, ext, mime: magic, safeName: generateSafeRandomFileName(ext) };
  }
  if (ext === 'pdf' && magic !== 'application/pdf') {
    return { ok: false, error: `File "${file.name}" bukan dokumen PDF yang valid.` };
  }
  if ((ext === 'docx' || ext === 'xlsx') && magic !== 'application/zip') {
    return { ok: false, error: `File "${file.name}" bukan dokumen Office (.${ext}) yang valid.` };
  }
  if ((ext === 'doc' || ext === 'xls') && magic !== 'application/ole') {
    return { ok: false, error: `File "${file.name}" bukan dokumen Office (.${ext}) yang valid.` };
  }
  return { ok: true, ext, mime: magic || file.type || 'application/octet-stream', safeName: generateSafeRandomFileName(ext) };
}
window.validateUploadedFile = validateUploadedFile;

function sanitizeAuditDetail(text) {
  return String(text || '-')
    .replace(/(password|passwd|sandi|otp|token|secret|api[_-]?key)\s*[:=]\s*[^\s,;]+/gi, '$1: [REDACTED]')
    .replace(/\berp_live_[a-z0-9]{12,}\b/gi, '[API_KEY_REDACTED]');
}

// Penjaga global unhandledrejection agar error jaringan latar belakang tidak memicu crash console
if (typeof window !== 'undefined' && !window._erpRejectionGuardBound) {
  window._erpRejectionGuardBound = true;
  window.addEventListener('unhandledrejection', (ev) => {
    if (isAuthSessionError(ev.reason)) {
      ev.preventDefault();
      if (typeof handleAuthError === 'function') handleAuthError(ev.reason);
    }
  });
}

// ============================================================
// SUPABASE PAGINATED FETCHER & CASE-SAFE COLUMN MAPPER
// Mengambil seluruh baris (> 1.000 baris) dan menormalisasi
// nama kolom menjadi huruf kecil agar selalu cocok dengan CSV.
// ============================================================
const TABLE_COL_MAP = {};

function recordTableCols(table, sampleRow) {
  if (!sampleRow || typeof sampleRow !== 'object') return;
  if (!TABLE_COL_MAP[table]) TABLE_COL_MAP[table] = {};
  Object.keys(sampleRow).forEach(k => {
    TABLE_COL_MAP[table][k.toLowerCase()] = k;
  });
}

function normalizeRowKeys(row) {
  const out = {};
  Object.entries(row).forEach(([k, v]) => {
    out[k.toLowerCase()] = v;
  });
  return out;
}

function tableCol(table, lowerKey) {
  return (TABLE_COL_MAP[table] && TABLE_COL_MAP[table][lowerKey.toLowerCase()]) || lowerKey;
}

function mapTablePayload(table, obj) {
  const out = {};
  Object.entries(obj).forEach(([k, v]) => {
    out[tableCol(table, k)] = v;
  });
  return out;
}

async function fetchAllRows(table, opts = {}) {
  const chunkSize = opts.chunkSize || 1000;
  const maxRows = opts.maxRows || 50000;
  const selectCols = opts.select || '*';
  let all = [];
  let from = 0;

  while (from < maxRows) {
    let q = db.from(table).select(selectCols).range(from, from + chunkSize - 1);
    if (opts.serverOrder) {
      q = q.order(opts.serverOrder, { ascending: !!opts.ascending });
    }
    if (typeof opts.filter === 'function') {
      q = opts.filter(q);
    }
    const { data, error } = await q;
    if (error) throw error;
    if (!data || !data.length) break;
    if (from === 0) recordTableCols(table, data[0]);
    for (let i = 0; i < data.length; i++) {
      all.push(normalizeRowKeys(data[i]));
    }
    if (data.length < chunkSize) break;
    from += data.length;
  }

  if (opts.orderBy) {
    const key = opts.orderBy.toLowerCase();
    const dir = opts.ascending ? 1 : -1;
    const tieKey = opts.tieBreaker ? opts.tieBreaker.toLowerCase() : null;
    all.sort((a, b) => {
      const va = String(a[key] ?? '');
      const vb = String(b[key] ?? '');
      if (va !== vb) return va.localeCompare(vb) * dir;
      if (tieKey) return String(a[tieKey] ?? '').localeCompare(String(b[tieKey] ?? '')) * dir;
      return 0;
    });
  }

  return all;
}

// ============================================================
// HELPER FUNCTIONS (dipakai di semua halaman)
// ============================================================

// Format angka menjadi Rupiah: 20400000 → "Rp 20.400.000"
function formatRupiah(amount) {
  if (amount === null || amount === undefined || amount === '') return 'Rp -';
  const n = Number(amount);
  if (isNaN(n)) return 'Rp -';
  return 'Rp ' + n.toLocaleString('id-ID');
}

// Format tanggal: '2024-04-15' → '15 April 2024'
function formatDate(dateStr) {
  if (!dateStr || dateStr === '-') return '-';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return String(dateStr);
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Format tanggal pendek: '2024-04-15' → '15 Apr 2024'
function formatDateShort(dateStr) {
  if (!dateStr || dateStr === '-') return '-';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return String(dateStr);
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Format periode YYYY-MM: '2026-07' → 'Juli 2026'
const PERIOD_MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function formatPeriodMonth(ym) {
  if (!ym) return '-';
  const m = String(ym).match(/^(\d{4})-(\d{2})$/);
  if (!m) return String(ym);
  const idx = parseInt(m[2], 10) - 1;
  return idx >= 0 && idx < 12 ? `${PERIOD_MONTH_NAMES[idx]} ${m[1]}` : String(ym);
}

// Ambil halaman yang sedang aktif
function getCurrentPage() {
  const path = window.location.pathname.split('/').pop();
  if (!path || path === '' || path === 'dashboard.html') return 'dashboard';
  if (path === 'employees.html') return 'employees';
  if (path === 'attendance.html') return 'attendance';
  if (path === 'payroll.html') return 'payroll';
  if (path === 'hiring.html') return 'hiring';
  if (path === 'finance.html') return 'finance';
  if (path === 'sales.html') return 'sales';
  if (path === 'purchasing.html') return 'purchasing';
  if (path === 'inventory.html') return 'inventory';
  if (path === 'projects.html') return 'projects';
  if (path === 'tasks.html') return 'tasks';
  if (path === 'inbox.html') return 'inbox';
  if (path === 'calendar.html') return 'calendar';
  if (path === 'customers.html') return 'customers';
  if (path === 'leads.html') return 'leads';
  if (path === 'tickets.html') return 'tickets';
  if (path === 'crm.html') return 'customers';
  if (path === 'risk-register.html') return 'risk-register';
  if (path === 'risk-incidents.html') return 'risk-incidents';
  if (path === 'risk-mitigations.html') return 'risk-mitigations';
  if (path === 'risk-kri.html') return 'risk-kri';
  if (path === 'risk-audits.html') return 'risk-audits';
  if (path === 'analytics.html') return 'analytics';
  if (path === 'settings.html') return 'settings';
  return 'dashboard';
}

// ============================================================
// GLOBAL ERP SETTINGS, PER-USER CLIENT APPEARANCE, RBAC & AUDIT
// ============================================================
const ERP_SETTINGS_KEY = 'erp_settings_v1';
const ERP_CLIENT_PREFS_PREFIX = 'erp_client_prefs_v1::';
const ERP_SUPPORTED_LANGS = ['id', 'en', 'zh', 'es', 'ar', 'fr', 'pt', 'ru', 'de', 'ko'];

function normalizeErpLanguage(code) {
  const c = String(code || 'id').trim().toLowerCase();
  return ERP_SUPPORTED_LANGS.includes(c) ? c : 'id';
}

function isLoginLandingPage() {
  try {
    const p = (window.location.pathname || '').split('/').pop().toLowerCase();
    return p === '' || p === 'index.html';
  } catch {
    return false;
  }
}

function getClientPrefsUserKey() {
  try {
    const user = JSON.parse(localStorage.getItem('erp_user') || '{}');
    const id = String(user.email || user.username || user.name || 'guest').trim().toLowerCase();
    return id || 'guest';
  } catch {
    return 'guest';
  }
}

const ERP_VALID_TIME_FORMATS = ['24h', '12h'];
const ERP_VALID_DATE_FORMATS = ['full', 'medium', 'dmy', 'mdy', 'iso'];

function normalizeClientClockPrefs(src, fallback) {
  const fb = fallback || { timeFormat: '24h', showSeconds: true, dateFormat: 'full' };
  const s = src && typeof src === 'object' ? src : {};
  const tf = s.timeFormat !== undefined ? s.timeFormat : fb.timeFormat;
  const ss = s.showSeconds !== undefined ? s.showSeconds : fb.showSeconds;
  const df = s.dateFormat !== undefined ? s.dateFormat : fb.dateFormat;
  return {
    timeFormat: ERP_VALID_TIME_FORMATS.includes(tf) ? tf : '24h',
    showSeconds: ss === false || ss === 'false' ? false : true,
    dateFormat: ERP_VALID_DATE_FORMATS.includes(df) ? df : 'full',
  };
}

function getClientAppearancePrefs() {
  const defaults = {
    theme: 'light',
    density: 'comfortable',
    sidebarMode: 'expanded',
    language: 'id',
    timeFormat: '24h',
    showSeconds: true,
    dateFormat: 'full',
  };
  try {
    const raw = localStorage.getItem(ERP_CLIENT_PREFS_PREFIX + getClientPrefsUserKey());
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    const clk = normalizeClientClockPrefs(parsed, defaults);
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      density: parsed.density === 'compact' ? 'compact' : 'comfortable',
      sidebarMode: parsed.sidebarMode === 'compact' ? 'compact' : 'expanded',
      language: normalizeErpLanguage(parsed.language),
      timeFormat: clk.timeFormat,
      showSeconds: clk.showSeconds,
      dateFormat: clk.dateFormat,
    };
  } catch {
    return defaults;
  }
}

function saveClientAppearancePrefs(prefs) {
  const prev = getClientAppearancePrefs();
  const src = prefs && typeof prefs === 'object' ? prefs : {};
  const clk = normalizeClientClockPrefs(src, prev);
  const clean = {
    theme: (src.theme !== undefined ? src.theme : prev.theme) === 'dark' ? 'dark' : 'light',
    density: (src.density !== undefined ? src.density : prev.density) === 'compact' ? 'compact' : 'comfortable',
    sidebarMode: (src.sidebarMode !== undefined ? src.sidebarMode : prev.sidebarMode) === 'compact' ? 'compact' : 'expanded',
    language: normalizeErpLanguage(src.language !== undefined ? src.language : prev.language),
    timeFormat: clk.timeFormat,
    showSeconds: clk.showSeconds,
    dateFormat: clk.dateFormat,
  };
  try {
    localStorage.setItem(ERP_CLIENT_PREFS_PREFIX + getClientPrefsUserKey(), JSON.stringify(clean));
    window._erpClockPrefsPreview = null;
    applyAppearanceSettings(clean);
    return true;
  } catch (e) {
    console.error('Gagal menyimpan preferensi client:', e);
    return false;
  }
}

function resetClientAppearancePrefs() {
  try {
    localStorage.removeItem(ERP_CLIENT_PREFS_PREFIX + getClientPrefsUserKey());
  } catch { }
  const defaults = {
    theme: 'light',
    density: 'comfortable',
    sidebarMode: 'expanded',
    language: 'id',
    timeFormat: '24h',
    showSeconds: true,
    dateFormat: 'full',
  };
  window._erpClockPrefsPreview = null;
  applyAppearanceSettings(defaults);
  return defaults;
}

// ============================================================
// PER-USER PERSONAL PROFILE & SESSION STORE (STRICT SELF-SCOPE)
// ============================================================
const ERP_PROFILE_PREFIX = 'erp_personal_profile_v1::';

function getAvatarColorFromName(name) {
  const palette = ['#2563EB', '#7C3AED', '#0D9488', '#D97706', '#DC2626', '#0284C7', '#4F46E5', '#16A34A'];
  const s = String(name || 'User').trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < s.length; i++) hash = ((hash << 5) - hash) + s.charCodeAt(i);
  return palette[Math.abs(hash) % palette.length];
}

function getProfileInitials(name) {
  const parts = String(name || 'U').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function parseCurrentUserAgent() {
  const ua = navigator.userAgent || '';
  let browser = 'Browser';
  if (/Edg\//i.test(ua)) browser = 'Microsoft Edge';
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Google Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Mozilla Firefox';
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';

  let os = 'Desktop OS';
  let deviceType = 'desktop';
  if (/Android/i.test(ua)) { os = 'Android'; deviceType = /Mobile/i.test(ua) ? 'mobile' : 'tablet'; }
  else if (/iPhone/i.test(ua)) { os = 'iOS'; deviceType = 'mobile'; }
  else if (/iPad/i.test(ua)) { os = 'iPadOS'; deviceType = 'tablet'; }
  else if (/Windows NT 10|Windows NT 11/i.test(ua)) { os = 'Windows 10/11'; }
  else if (/Mac OS X/i.test(ua)) { os = 'macOS'; }
  else if (/Linux/i.test(ua)) { os = 'Linux'; }

  return { browser, os, deviceType };
}

function getPersonalProfile() {
  const user = JSON.parse(localStorage.getItem('erp_user') || '{"name":"Administrator","email":"admin@erp.com"}');
  const key = ERP_PROFILE_PREFIX + getClientPrefsUserKey();
  const ua = parseCurrentUserAgent();
  const nowIso = new Date().toISOString();

  const defaultName = user.name || (user.email ? user.email.split('@')[0] : 'Administrator');
  const defaults = {
    avatarUrl: '',
    avatarThumbUrl: '',
    avatarVersion: 0,
    displayName: defaultName,
    legalName: defaultName,
    legalNameRequests: [],
    workEmail: user.email || 'admin@erp.com',
    pendingWorkEmail: '',
    workEmailVerifiedAt: nowIso,
    recoveryEmail: '',
    pendingRecoveryEmail: '',
    recoveryEmailVerifiedAt: null,
    phoneCountryCode: '+62',
    phoneE164: '',
    pendingPhoneE164: '',
    phoneVerifiedAt: null,
    phoneVisibleInternal: true,
    authProvider: 'local', // 'local' | 'sso'
    ssoProviderName: '',
    passwordChangedAt: null,
    failedPwdAttempts: 0,
    pwdLockedUntil: 0,
    verificationTokens: {},
    sessions: [
      {
        id: 'SES-CURRENT',
        isCurrent: true,
        deviceType: ua.deviceType,
        browserName: ua.browser,
        osName: ua.os,
        ipAddress: 'Perangkat Aktif',
        locationLabel: (typeof Intl !== 'undefined' && Intl.DateTimeFormat().resolvedOptions().timeZone) || 'Lokal',
        createdAt: nowIso,
        lastActiveAt: nowIso,
        revokedAt: null,
      },
    ],
  };

  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(defaults));
      return defaults;
    }
    const parsed = JSON.parse(raw);
    const merged = { ...defaults, ...parsed };
    // Selalu sinkronkan info perangkat sesi aktif saat ini
    if (Array.isArray(merged.sessions)) {
      const curSes = merged.sessions.find(s => s.isCurrent);
      if (curSes) {
        curSes.browserName = ua.browser;
        curSes.osName = ua.os;
        curSes.deviceType = ua.deviceType;
        curSes.lastActiveAt = nowIso;
      }
    }
    if (user.email && !merged.workEmail) merged.workEmail = user.email;
    return merged;
  } catch {
    return defaults;
  }
}

function savePersonalProfile(profileObj, skipCloud = false) {
  try {
    const key = ERP_PROFILE_PREFIX + getClientPrefsUserKey();
    localStorage.setItem(key, JSON.stringify(profileObj));
    // Sinkronkan displayName & workEmail ke erp_user agar top-bar & semua halaman langsung update
    const curUser = JSON.parse(localStorage.getItem('erp_user') || '{}');
    curUser.name = profileObj.displayName || curUser.name;
    if (profileObj.workEmail) curUser.email = profileObj.workEmail;
    localStorage.setItem('erp_user', JSON.stringify(curUser));
    window.dispatchEvent(new CustomEvent('erp:profile-updated', { detail: profileObj }));
    if (typeof renderTopBarUser === 'function') renderTopBarUser();
    if (!skipCloud && typeof pushPersonalProfileToSupabase === 'function') {
      pushPersonalProfileToSupabase(profileObj);
    }
    return true;
  } catch (e) {
    console.error('Gagal menyimpan profil pribadi:', e);
    return false;
  }
}

function maskSensitiveValue(val, type) {
  const s = String(val || '').trim();
  if (!s) return '(kosong)';
  if (type === 'email' && s.includes('@')) {
    const [u, d] = s.split('@');
    return `${u.slice(0, 2)}***@${d}`;
  }
  if (type === 'phone' && s.length > 6) {
    return `${s.slice(0, 5)}****${s.slice(-3)}`;
  }
  return s;
}

function getErpSettings() {
  try {
    const raw = localStorage.getItem(ERP_SETTINGS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveErpSettings(settingsObj, skipCloud = false) {
  try {
    localStorage.setItem(ERP_SETTINGS_KEY, JSON.stringify(settingsObj));
    if (!skipCloud && typeof pushSettingsToSupabase === 'function') {
      pushSettingsToSupabase(settingsObj);
    }
    return true;
  } catch (e) {
    console.error('Gagal menyimpan pengaturan:', e);
    return false;
  }
}

function applyAppearanceSettings(prefsOverride) {
  const hasOverride = !!(prefsOverride && (
    prefsOverride.theme || prefsOverride.density || prefsOverride.sidebarMode ||
    prefsOverride.language || prefsOverride.timeFormat || prefsOverride.dateFormat ||
    prefsOverride.showSeconds !== undefined
  ));
  const app = hasOverride ? { ...getClientAppearancePrefs(), ...prefsOverride } : getClientAppearancePrefs();
  const theme = app.theme === 'dark' ? 'dark' : 'light';
  const density = app.density === 'compact' ? 'compact' : 'comfortable';
  const sidebarMode = app.sidebarMode === 'compact' ? 'compact' : 'expanded';
  const language = normalizeErpLanguage(app.language);
  const clk = normalizeClientClockPrefs(app);

  // Simpan preview format jam/tanggal bila sedang pratinjau di Settings (di-reset saat simpan/batal)
  window._erpClockPrefsPreview = hasOverride ? clk : null;

  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.setAttribute('data-density', density);
  document.documentElement.setAttribute('data-sidebar', sidebarMode);

  // Jangan ubah bahasa atau arah RTL pada halaman landing login (index.html)
  if (!isLoginLandingPage()) {
    document.documentElement.setAttribute('lang', language);
    document.documentElement.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
    if (typeof applyErpLanguageToDom === 'function') {
      applyErpLanguageToDom(language);
    }
  }

  try {
    window.dispatchEvent(new CustomEvent('erp:clock-prefs-changed', { detail: { ...clk, language } }));
  } catch { }
}

// ============================================================
// HYBRID NETWORK + DEVICE REAL-TIME CLOCK ENGINE
// Menggabungkan kalibrasi waktu jaringan (dengan kompensasi RTT)
// dan jam & zona waktu lokal perangkat masing-masing pengguna.
// ============================================================
(function initErpHybridClock() {
  const SYNC_CACHE_KEY = 'erp_hybrid_clock_sync_v1';
  const SYNC_TTL_MS = 15 * 60 * 1000; // Sinkron ulang setiap 15 menit

  const state = {
    offsetMs: 0,
    anchorEpochMs: Date.now(),
    anchorPerfMs: (typeof performance !== 'undefined' && performance.now) ? performance.now() : 0,
    source: 'device', // 'hybrid' | 'device'
    networkProvider: '',
    deviceTz: '',
    networkTz: '',
    lastSyncedAt: 0,
    syncing: false,
  };

  try {
    state.deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch { state.deviceTz = ''; }

  // Muat hasil kalibrasi jaringan terakhir di sesi ini agar perpindahan halaman tetap akurat
  try {
    const cached = JSON.parse(sessionStorage.getItem(SYNC_CACHE_KEY) || 'null');
    if (cached && typeof cached.offsetMs === 'number' && cached.syncedAt && (Date.now() - cached.syncedAt) < SYNC_TTL_MS) {
      state.offsetMs = cached.offsetMs;
      state.source = cached.source || 'hybrid';
      state.networkProvider = cached.networkProvider || '';
      state.networkTz = cached.networkTz || '';
      state.lastSyncedAt = cached.syncedAt;
      state.anchorEpochMs = Date.now() + state.offsetMs;
      state.anchorPerfMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : 0;
    }
  } catch { }

  function applyCalibration(networkUtcMs, provider, netTz) {
    if (!Number.isFinite(networkUtcMs) || networkUtcMs < 1577836800000) return false;
    const nowDev = Date.now();
    state.offsetMs = Math.round(networkUtcMs - nowDev);
    state.anchorEpochMs = nowDev + state.offsetMs;
    state.anchorPerfMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : 0;
    state.source = 'hybrid';
    state.networkProvider = provider || 'Network';
    if (netTz) state.networkTz = netTz;
    state.lastSyncedAt = nowDev;
    try {
      sessionStorage.setItem(SYNC_CACHE_KEY, JSON.stringify({
        offsetMs: state.offsetMs,
        source: state.source,
        networkProvider: state.networkProvider,
        networkTz: state.networkTz,
        syncedAt: state.lastSyncedAt,
      }));
    } catch { }
    try {
      window.dispatchEvent(new CustomEvent('erp:clock-synced', { detail: getSyncInfo() }));
    } catch { }
    return true;
  }

  async function fetchWithTimeout(url, opts, timeoutMs) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs || 3500) : null;
    try {
      const res = await fetch(url, { ...(opts || {}), cache: 'no-store', signal: ctrl ? ctrl.signal : undefined });
      return res;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function syncNetworkTime(force) {
    if (state.syncing) return false;
    if (!force && state.lastSyncedAt && (Date.now() - state.lastSyncedAt) < SYNC_TTL_MS) return true;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      state.source = 'device';
      return false;
    }
    state.syncing = true;
    try {
      // 1. WorldTimeAPI (mendukung IP-based network UTC + timezone lokal jaringan)
      try {
        const t0 = performance.now();
        const res = await fetchWithTimeout('https://worldtimeapi.org/api/ip', { method: 'GET' }, 3200);
        const t1 = performance.now();
        if (res && res.ok) {
          const data = await res.json();
          const serverMs = data.unixtime ? (Number(data.unixtime) * 1000) : Date.parse(data.utc_datetime || data.datetime || '');
          if (Number.isFinite(serverMs)) {
            const compensated = serverMs + (t1 - t0) / 2;
            if (applyCalibration(compensated, 'WorldTimeAPI', data.timezone || '')) return true;
          }
        }
      } catch { }

      // 2. TimeAPI.io fallback (berdasarkan zona waktu perangkat user)
      try {
        const tzParam = encodeURIComponent(state.deviceTz || 'UTC');
        const t0 = performance.now();
        const res = await fetchWithTimeout(`https://timeapi.io/api/time/current/zone?timeZone=${tzParam}`, { method: 'GET' }, 3200);
        const t1 = performance.now();
        if (res && res.ok) {
          const data = await res.json();
          if (data && data.year && data.month && data.day !== undefined) {
            // Gunakan juga endpoint UTC atau parse dateTime dengan offset
            const utcRes = await fetchWithTimeout('https://timeapi.io/api/time/current/zone?timeZone=UTC', { method: 'GET' }, 2500).catch(() => null);
            const t2 = performance.now();
            if (utcRes && utcRes.ok) {
              const u = await utcRes.json();
              const ms = Date.parse((u.dateTime || '').replace(/(\.\d+)?$/, 'Z'));
              if (Number.isFinite(ms)) {
                if (applyCalibration(ms + (t2 - t1) / 2, 'TimeAPI', data.timeZone || state.deviceTz)) return true;
              }
            }
          }
        }
      } catch { }

      // 3. Fallback header Date dari server Supabase milik proyek ERP ini
      if (typeof SUPABASE_URL === 'string' && SUPABASE_URL.startsWith('http')) {
        try {
          const t0 = performance.now();
          const res = await fetchWithTimeout(`${SUPABASE_URL}/rest/v1/`, {
            method: 'HEAD',
            headers: typeof SUPABASE_ANON_KEY === 'string' ? { apikey: SUPABASE_ANON_KEY } : {},
          }, 3000);
          const t1 = performance.now();
          const dateHdr = res && res.headers ? res.headers.get('date') : null;
          if (dateHdr) {
            const ms = Date.parse(dateHdr);
            if (Number.isFinite(ms)) {
              if (applyCalibration(ms + (t1 - t0) / 2, 'Server Supabase', '')) return true;
            }
          }
        } catch { }
      }
      return false;
    } finally {
      state.syncing = false;
    }
  }

  function getNow() {
    // Gabungan: anchor jaringan + monotonic device timer (anti-loncat & tetap ikuti clock perangkat)
    if (typeof performance !== 'undefined' && performance.now) {
      const elapsed = performance.now() - state.anchorPerfMs;
      const monoMs = state.anchorEpochMs + elapsed;
      const wallMs = Date.now() + state.offsetMs;
      // Jika user baru bangun dari sleep laptop (selisih > 3 detik), re-anchor ke wall clock + offset
      if (Math.abs(wallMs - monoMs) > 3000) {
        state.anchorEpochMs = wallMs;
        state.anchorPerfMs = performance.now();
        return new Date(wallMs);
      }
      return new Date(monoMs);
    }
    return new Date(Date.now() + state.offsetMs);
  }

  function getEffectiveTimeZone() {
    return state.deviceTz || state.networkTz || undefined;
  }

  function getSyncInfo() {
    return {
      source: state.source,
      networkProvider: state.networkProvider,
      timeZone: getEffectiveTimeZone() || 'Local',
      deviceTz: state.deviceTz,
      networkTz: state.networkTz,
      offsetMs: state.offsetMs,
      lastSyncedAt: state.lastSyncedAt,
    };
  }

  function getActiveLocale() {
    const code = typeof getActiveErpLanguage === 'function' ? getActiveErpLanguage() : getClientAppearancePrefs().language;
    const meta = (typeof ERP_LANGUAGES !== 'undefined' && Array.isArray(ERP_LANGUAGES))
      ? ERP_LANGUAGES.find(l => l.code === code)
      : null;
    return {
      code: code || 'id',
      locale: (meta && meta.locale) || 'id-ID',
    };
  }

  function getActiveClockPrefs(prefsOverride) {
    if (prefsOverride) return normalizeClientClockPrefs(prefsOverride);
    if (window._erpClockPrefsPreview) return normalizeClientClockPrefs(window._erpClockPrefsPreview);
    return normalizeClientClockPrefs(getClientAppearancePrefs());
  }

  function getTimeZoneShort(date, locale, tz) {
    try {
      const parts = new Intl.DateTimeFormat(locale, {
        timeZone: tz,
        timeZoneName: 'short',
      }).formatToParts(date);
      const tzPart = parts.find(p => p.type === 'timeZoneName');
      return tzPart ? tzPart.value : '';
    } catch {
      return '';
    }
  }

  function formatClockParts(dateOverride, prefsOverride) {
    const now = dateOverride instanceof Date ? dateOverride : getNow();
    const prefs = getActiveClockPrefs(prefsOverride);
    const { locale } = getActiveLocale();
    const tz = getEffectiveTimeZone();

    // Format Jam (24h atau 12h, dengan/tanpa detik) berdasarkan zona waktu perangkat/jaringan user
    let hour = '00', minute = '00', second = '00', period = '';
    try {
      const tFmt = new Intl.DateTimeFormat(prefs.timeFormat === '12h' ? 'en-US' : 'en-GB', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: prefs.timeFormat === '12h',
      });
      const tParts = tFmt.formatToParts(now);
      hour = (tParts.find(p => p.type === 'hour')?.value || '00').padStart(2, '0');
      minute = (tParts.find(p => p.type === 'minute')?.value || '00').padStart(2, '0');
      second = (tParts.find(p => p.type === 'second')?.value || '00').padStart(2, '0');
      period = (tParts.find(p => p.type === 'dayPeriod')?.value || '').toUpperCase();
    } catch {
      const h24 = now.getHours();
      const hVal = prefs.timeFormat === '12h' ? ((h24 % 12) || 12) : h24;
      hour = String(hVal).padStart(2, '0');
      minute = String(now.getMinutes()).padStart(2, '0');
      second = String(now.getSeconds()).padStart(2, '0');
      period = prefs.timeFormat === '12h' ? (h24 >= 12 ? 'PM' : 'AM') : '';
    }

    const main = `${hour}:${minute}`;
    const sec = prefs.showSeconds ? `:${second}` : '';
    const timeText = `${main}${sec}${period ? ' ' + period : ''}`;

    // Format Hari & Penanggalan sesuai preferensi client + bahasa aktif
    let dateText = '';
    try {
      const weekdayLong = new Intl.DateTimeFormat(locale, { timeZone: tz, weekday: 'long' }).format(now);
      const numParts = new Intl.DateTimeFormat('en-GB', {
        timeZone: tz,
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).formatToParts(now);
      const dd = numParts.find(p => p.type === 'day')?.value || '01';
      const mm = numParts.find(p => p.type === 'month')?.value || '01';
      const yyyy = numParts.find(p => p.type === 'year')?.value || String(now.getFullYear());

      if (prefs.dateFormat === 'medium') {
        dateText = new Intl.DateTimeFormat(locale, {
          timeZone: tz, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
        }).format(now);
      } else if (prefs.dateFormat === 'dmy') {
        dateText = `${weekdayLong}, ${dd}/${mm}/${yyyy}`;
      } else if (prefs.dateFormat === 'mdy') {
        dateText = `${weekdayLong}, ${mm}/${dd}/${yyyy}`;
      } else if (prefs.dateFormat === 'iso') {
        dateText = `${weekdayLong}, ${yyyy}-${mm}-${dd}`;
      } else {
        dateText = new Intl.DateTimeFormat(locale, {
          timeZone: tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
        }).format(now);
      }
    } catch {
      dateText = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    }

    const tzShort = getTimeZoneShort(now, locale, tz);
    return {
      main,
      sec,
      period,
      tzShort,
      timeText,
      dateText,
      source: state.source,
      timeZone: tz || 'Local',
      offsetMs: state.offsetMs,
      prefs,
    };
  }

  window.ErpClock = {
    getNow,
    syncNetworkTime,
    getSyncInfo,
    formatClockParts,
    getActiveClockPrefs,
  };

  // Sinkronisasi awal segera + berkala setiap 15 menit + saat perangkat kembali online
  if (!isLoginLandingPage()) {
    setTimeout(() => syncNetworkTime(false), 150);
    setInterval(() => syncNetworkTime(true), SYNC_TTL_MS);
    window.addEventListener('online', () => syncNetworkTime(true));
  }
})();

function isClientAppearanceAuditLog(entry) {
  if (!entry || typeof entry !== 'object') return false;
  const mod = String(entry.module || '').toLowerCase();
  const act = String(entry.action || '').toLowerCase();
  const det = String(entry.detail || '').toLowerCase();
  if (mod === 'tampilan' || mod === 'appearance' || mod === 'preferensi client' || mod === 'tema' || mod === 'bahasa client') return true;
  if (act.includes('tema') || act.includes('tampilan') || act.includes('preferensi client') || act.includes('bahasa client')) return true;
  if (/^tema\s+(light|dark)/i.test(det) || det.includes('layout comfortable') || det.includes('layout compact') || det.includes('bahasa antarmuka client')) return true;
  return false;
}

function purgeClientAppearanceAuditLogs() {
  try {
    const settings = getErpSettings();
    if (!Array.isArray(settings.auditLogs)) return 0;
    const before = settings.auditLogs.length;
    const cleaned = settings.auditLogs.filter(log => !isClientAppearanceAuditLog(log));
    if (cleaned.length !== before) {
      settings.auditLogs = cleaned;
      localStorage.setItem(ERP_SETTINGS_KEY, JSON.stringify(settings));
    }
    return before - cleaned.length;
  } catch {
    return 0;
  }
}

function getCurrentUserRole() {
  try {
    const user = JSON.parse(localStorage.getItem('erp_user') || '{}');
    const emailLower = String(user.email || '').trim().toLowerCase();
    const settings = getErpSettings();
    if (Array.isArray(settings.users) && emailLower) {
      const match = settings.users.find(
        u => String(u.email || '').trim().toLowerCase() === emailLower
      );
      if (match) {
        if (match.active === false) return 'Inactive';
        if (match.role) return match.role;
      }
    }
    if (emailLower && ERP_BOOTSTRAP_ADMINS.includes(emailLower)) return 'Super Admin';
    return user.role || 'Operations Staff';
  } catch (e) {
    return 'Operations Staff';
  }
}

function isAdminRole(role) {
  const r = String(role || getCurrentUserRole() || '').toLowerCase();
  return r === 'super admin' || r === 'administrator' || r === 'super user' || r === 'admin';
}

function canManageUsersRole(role) {
  const r = String(role || getCurrentUserRole() || '').trim().toLowerCase();
  return isAdminRole(r) || r === 'hr manager' || r === 'hr admin' || r === 'human resources';
}
window.canManageUsersRole = canManageUsersRole;

function isSuperAdminRole(role) {
  const r = String(role || getCurrentUserRole() || '').trim().toLowerCase();
  return r === 'super admin';
}

function appendAuditLog(moduleName, action, detail) {
  try {
    // Jangan catat perubahan pengaturan tampilan / client pribadi ke log aktivitas
    if (isClientAppearanceAuditLog({ module: moduleName, action, detail })) return;
    const settings = getErpSettings();
    const user = JSON.parse(localStorage.getItem('erp_user') || '{"name":"Administrator","email":"admin@erp.com"}');
    const logs = Array.isArray(settings.auditLogs) ? settings.auditLogs : [];
    const entry = {
      id: 'AUD-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase(),
      timestamp: new Date().toISOString(),
      user: user.name || user.email || 'Administrator',
      email: user.email || '',
      role: getCurrentUserRole(),
      module: moduleName || 'Settings',
      action: action || 'Update',
      detail: sanitizeAuditDetail(detail || '-')
    };
    logs.unshift(entry);
    settings.auditLogs = logs.slice(0, 200);
    localStorage.setItem(ERP_SETTINGS_KEY, JSON.stringify(settings));
    if (typeof pushAuditLogToSupabase === 'function') {
      pushAuditLogToSupabase(entry);
    }
  } catch (e) {
    console.warn('Audit log write skipped:', e);
  }
}

// Terapkan tema & kepadatan layout khusus akun aktif segera saat script dimuat agar tidak berkedip
applyAppearanceSettings();
// Bersihkan log aktivitas lama yang terkait perubahan tema/tampilan client
purgeClientAppearanceAuditLogs();

// Tampilkan notifikasi toast (otomatis terjemahkan mengikuti bahasa client aktif)
function showToast(message, type = 'success') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const translatedMsg = (typeof erpT === 'function') ? erpT(message) : message;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <i class="fa-solid ${type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-circle-xmark' : 'fa-circle-info'}"></i>
    <span>${erpEsc(translatedMsg)}</span>
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3500);
}

// Cek apakah Supabase sudah dikonfigurasi
function isSupabaseConfigured() {
  return SUPABASE_URL !== 'GANTI_DENGAN_PROJECT_URL_ANDA' &&
    SUPABASE_ANON_KEY !== 'GANTI_DENGAN_ANON_KEY_ANDA';
}

// Helper pencocokan pencarian multi-kata (mendukung urutan kata bebas, mis. "budi jakarta")
function matchesSearchQuery(haystack, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return true;
  const hay = String(haystack || '').toLowerCase();
  return q.split(/\s+/).every(term => hay.includes(term));
}

// Ambil parameter pencarian awal dari URL (?q=...)
function getInitialUrlSearch() {
  try {
    return (new URLSearchParams(window.location.search).get('q') || '').trim();
  } catch {
    return '';
  }
}

// ============================================================
// GLOBAL INBOX SUPABASE SYNC, PER-USER STATES, REAL-TIME UNREAD & RBAC
// ============================================================
const ERP_INBOX_KEY_PREFIX = 'erp_inbox_unread_v3::';
const ERP_INBOX_META_KEY = 'erp_inbox_meta_v2';
const ERP_INBOX_USER_STATES_PREFIX = 'erp_inbox_user_states_v1::';

function getInboxCurrentUser() {
  try {
    const user = JSON.parse(localStorage.getItem('erp_user') || '{}');
    const role = getCurrentUserRole();
    const email = String(user.email || '').trim().toLowerCase();
    const name = String(user.name || '').trim();
    const userKey = getClientPrefsUserKey();
    return {
      email,
      name,
      nameLower: name.toLowerCase(),
      firstName: name.split(/\s+/)[0].toLowerCase(),
      role,
      userKey,
      isSuperAdmin: isSuperAdminRole(role),
    };
  } catch {
    return { email: '', name: '', nameLower: '', firstName: '', role: 'Operations Staff', userKey: 'guest', isSuperAdmin: false };
  }
}

function splitEmailList(val) {
  return String(val || '')
    .toLowerCase()
    .split(/[,;\s]+/)
    .map(s => s.replace(/^<|>$/g, '').trim())
    .filter(Boolean);
}

function isInboxMessageDirectlyForUser(msg, userObj, threadAssignMap) {
  const u = userObj || getInboxCurrentUser();
  if (u.isSuperAdmin) return true;
  if (!msg) return false;

  const senderEmails = splitEmailList(msg.sender_email);
  const recipEmails = splitEmailList(msg.recipient_email);
  if (u.email && (senderEmails.includes(u.email) || recipEmails.includes(u.email))) return true;

  const sName = String(msg.sender_name || '').trim().toLowerCase();
  const rName = String(msg.recipient_name || '').trim().toLowerCase();
  if (u.nameLower && (sName === u.nameLower || rName === u.nameLower || rName.includes(u.nameLower))) return true;

  const assign = threadAssignMap && threadAssignMap[msg.thread_id];
  if (assign) {
    const aName = String(assign.name || '').trim().toLowerCase();
    if (aName && ((u.nameLower && aName.includes(u.nameLower)) || (u.email && aName.includes(u.email)))) {
      return true;
    }
  }

  const hay = `${msg.subject || ''} ${msg.body || ''}`.toLowerCase();
  if (u.email && hay.includes(u.email)) return true;
  if (u.nameLower && hay.includes(`@${u.nameLower}`)) return true;
  const emailPrefix = u.email && u.email.includes('@') ? u.email.split('@')[0] : '';
  if (emailPrefix && emailPrefix.length >= 3 && hay.includes(`@${emailPrefix}`)) return true;
  const nameTokens = String(u.nameLower || '').split(/\s+/).filter(w => w.length >= 3);
  for (let i = 0; i < nameTokens.length; i++) {
    const tok = nameTokens[i];
    if (hay.includes(`@${tok}`) || hay.includes(`pak ${tok}`) || hay.includes(`ibu ${tok}`)) return true;
  }

  return false;
}

function filterInboxMessagesForUser(messages, userOverride, threadAssignMap) {
  const u = userOverride || getInboxCurrentUser();
  if (!Array.isArray(messages)) return [];
  if (u.isSuperAdmin) return messages.slice();

  const visibleThreads = new Set();
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    if (isInboxMessageDirectlyForUser(m, u, threadAssignMap)) {
      visibleThreads.add(m.thread_id || m.message_id);
    }
  }
  return messages.filter(m => visibleThreads.has(m.thread_id || m.message_id));
}

function isIncomingInboxMessageForUser(msg, userOverride) {
  if (!msg || msg.source_type === 'internal_note') return false;
  const u = userOverride || getInboxCurrentUser();
  const senderEmails = splitEmailList(msg.sender_email);
  const recipEmails = splitEmailList(msg.recipient_email);
  const isSender = !!(u.email && senderEmails.includes(u.email));
  const isRecipient = !!(u.email && recipEmails.includes(u.email));

  if (isRecipient) return true;
  if (isSender && !isRecipient) return false;
  if (u.isSuperAdmin) return msg.folder === 'Kotak Masuk';
  return msg.folder === 'Kotak Masuk';
}

function getInboxUserStates() {
  try {
    const raw = localStorage.getItem(ERP_INBOX_USER_STATES_PREFIX + getClientPrefsUserKey());
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveInboxUserStatesLocal(statesMap) {
  try {
    localStorage.setItem(ERP_INBOX_USER_STATES_PREFIX + getClientPrefsUserKey(), JSON.stringify(statesMap || {}));
    return true;
  } catch (e) {
    console.warn('Gagal menyimpan state inbox per-user lokal:', e);
    return false;
  }
}

function applyUserStateToInboxRow(row, statesMap, userOverride) {
  if (!row) return row;
  const u = userOverride || getInboxCurrentUser();
  const map = statesMap || getInboxUserStates();
  const st = map[row.message_id];

  const senderEmails = splitEmailList(row.sender_email);
  const recipEmails = splitEmailList(row.recipient_email);
  const isOwnSentOnly = !!(u.email && senderEmails.includes(u.email) && !recipEmails.includes(u.email));

  let effRead;
  let effReadAt;
  let effStarred;
  let effArchived;

  if (st && st.is_read !== undefined && st.is_read !== null) {
    effRead = !!st.is_read;
    effReadAt = effRead ? (st.read_at || row.read_at || null) : null;
  } else if (isOwnSentOnly) {
    effRead = true;
    effReadAt = row.created_at || row.read_at || null;
  } else {
    effRead = !!row.is_read;
    effReadAt = effRead ? (row.read_at || null) : null;
  }

  if (st && st.is_starred !== undefined && st.is_starred !== null) {
    effStarred = !!st.is_starred;
  } else {
    effStarred = u.isSuperAdmin ? !!row.is_starred : false;
  }

  if (st && st.is_archived !== undefined && st.is_archived !== null) {
    effArchived = !!st.is_archived;
  } else {
    effArchived = u.isSuperAdmin ? !!row.is_archived : false;
  }

  return {
    ...row,
    is_read: effRead,
    read_at: effReadAt,
    is_starred: effStarred,
    is_archived: effArchived,
  };
}

async function syncInboxUserStatesFromSupabase() {
  const localMap = getInboxUserStates();
  if (typeof db === 'undefined' || !isSupabaseConfigured()) return localMap;
  try {
    const userKey = getClientPrefsUserKey();
    const merged = { ...localMap };
    let from = 0;
    const chunk = 1000;
    while (from < 20000) {
      const { data, error } = await db
        .from('inbox_user_states')
        .select('message_id,is_read,read_at,is_starred,is_archived,updated_at')
        .eq('user_key', userKey)
        .range(from, from + chunk - 1);
      if (error) return localMap; // Fallback mulus jika tabel SQL belum dijalankan
      if (!Array.isArray(data) || !data.length) break;
      for (let i = 0; i < data.length; i++) {
        const r = data[i];
        merged[r.message_id] = {
          ...(r.is_read !== null && r.is_read !== undefined ? { is_read: !!r.is_read } : {}),
          ...(r.read_at !== undefined ? { read_at: r.read_at } : {}),
          ...(r.is_starred !== null && r.is_starred !== undefined ? { is_starred: !!r.is_starred } : {}),
          ...(r.is_archived !== null && r.is_archived !== undefined ? { is_archived: !!r.is_archived } : {}),
        };
      }
      if (data.length < chunk) break;
      from += chunk;
    }
    saveInboxUserStatesLocal(merged);
    return merged;
  } catch {
    return localMap;
  }
}

async function upsertInboxUserStatesToSupabase(patches) {
  if (!Array.isArray(patches) || !patches.length) return true;
  const userKey = getClientPrefsUserKey();
  const nowIso = new Date().toISOString();
  const localMap = getInboxUserStates();
  const dbRows = [];

  for (let i = 0; i < patches.length; i++) {
    const p = patches[i];
    if (!p || !p.message_id) continue;
    const prev = localMap[p.message_id] || {};
    const next = { ...prev };
    if ('is_read' in p) next.is_read = p.is_read;
    if ('read_at' in p) next.read_at = p.read_at;
    if ('is_starred' in p) next.is_starred = p.is_starred;
    if ('is_archived' in p) next.is_archived = p.is_archived;
    localMap[p.message_id] = next;

    dbRows.push({
      user_key: userKey,
      message_id: p.message_id,
      is_read: 'is_read' in next ? next.is_read : null,
      read_at: 'read_at' in next ? next.read_at : null,
      is_starred: 'is_starred' in next ? next.is_starred : null,
      is_archived: 'is_archived' in next ? next.is_archived : null,
      updated_at: nowIso,
    });
  }

  saveInboxUserStatesLocal(localMap);
  if (typeof db === 'undefined' || !isSupabaseConfigured() || !dbRows.length) return true;

  try {
    for (let i = 0; i < dbRows.length; i += 200) {
      const { error } = await db
        .from('inbox_user_states')
        .upsert(dbRows.slice(i, i + 200), { onConflict: 'user_key,message_id' });
      if (error) return false;
    }
    return true;
  } catch {
    return false;
  }
}

function getInboxMeta() {
  try {
    const raw = localStorage.getItem(ERP_INBOX_META_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      deletedIds: parsed.deletedIds || {},       // { msgId: { at, by } }
      mutedThreads: parsed.mutedThreads || {},   // { threadId: true }
      threadStatus: parsed.threadStatus || {},   // { threadId: 'Open'|'In Progress'|'Resolved' }
      threadAssign: parsed.threadAssign || {},   // { threadId: { name, dept, by, at } }
      internalNotes: parsed.internalNotes || {}, // { threadId: [ { message_id, ... } ] }
      msgMeta: parsed.msgMeta || {},             // { msgId: { replyTo, editedAt, editHistory, attachments, isInternal } }
      drafts: parsed.drafts || {},               // { threadId: { text, isInternal, updatedAt } }
      revisions: parsed.revisions || {},         // { msgId: { status, reason, by, at } }
    };
  } catch {
    return {
      deletedIds: {}, mutedThreads: {}, threadStatus: {}, threadAssign: {},
      internalNotes: {}, msgMeta: {}, drafts: {}, revisions: {},
    };
  }
}

function saveInboxMeta(meta) {
  try {
    localStorage.setItem(ERP_INBOX_META_KEY, JSON.stringify(meta));
    window.dispatchEvent(new CustomEvent('erp:inbox-meta-updated'));
  } catch (e) {
    console.warn('Gagal menyimpan metadata inbox:', e);
  }
}

function getInboxUnreadCount() {
  try {
    const raw = localStorage.getItem(ERP_INBOX_KEY_PREFIX + getClientPrefsUserKey());
    if (raw === null) return 0;
    const n = parseInt(raw, 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

function setInboxUnreadCount(count, emit = true) {
  const safe = Math.max(0, parseInt(count, 10) || 0);
  const prev = getInboxUnreadCount();
  try {
    localStorage.setItem(ERP_INBOX_KEY_PREFIX + getClientPrefsUserKey(), String(safe));
  } catch { }
  if (emit) {
    window.dispatchEvent(new CustomEvent('erp:inbox-updated', { detail: { unread: safe, prev } }));
  }
  return safe;
}

async function refreshInboxUnreadCountFromSupabase() {
  if (typeof db === 'undefined' || !isSupabaseConfigured()) return getInboxUnreadCount();
  try {
    const [userStates, rows] = await Promise.all([
      syncInboxUserStatesFromSupabase(),
      fetchAllRows('inbox', {
        select: 'message_id,thread_id,folder,sender_email,sender_name,recipient_email,recipient_name,subject,body,is_read,is_archived,source_type',
        chunkSize: 1000,
        maxRows: 12000,
      }),
    ]);

    const user = getInboxCurrentUser();
    const meta = getInboxMeta();
    const del = meta.deletedIds || {};
    const visible = filterInboxMessagesForUser(rows, user, meta.threadAssign);

    let unread = 0;
    for (let i = 0; i < visible.length; i++) {
      const m = applyUserStateToInboxRow(visible[i], userStates, user);
      if (del[m.message_id]) continue;
      if (isIncomingInboxMessageForUser(m, user) && !m.is_archived && !m.is_read) {
        unread++;
      }
    }
    return setInboxUnreadCount(unread, true);
  } catch (e) {
    console.warn('Gagal sinkronisasi jumlah pesan belum dibaca:', e?.message || e);
    return getInboxUnreadCount();
  }
}

let _erpInboxChannel = null;
let _erpInboxPollTimer = null;

function subscribeInboxRealtime() {
  if (typeof db === 'undefined' || !isSupabaseConfigured()) return;
  if (!_erpInboxChannel && typeof db.channel === 'function') {
    try {
      const userKey = getClientPrefsUserKey();
      _erpInboxChannel = db
        .channel('erp-inbox-realtime')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'inbox' }, (payload) => {
          refreshInboxUnreadCountFromSupabase();
          window.dispatchEvent(new CustomEvent('erp:inbox-realtime', { detail: payload }));
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'inbox_user_states', filter: `user_key=eq.${userKey}` }, (payload) => {
          refreshInboxUnreadCountFromSupabase();
          window.dispatchEvent(new CustomEvent('erp:inbox-realtime', { detail: payload }));
        })
        .subscribe();
    } catch (e) {
      console.warn('Realtime Inbox fallback ke smart polling:', e?.message || e);
    }
  }
  if (!_erpInboxPollTimer) {
    _erpInboxPollTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshInboxUnreadCountFromSupabase();
      }
    }, 45000);
  }
}

function mapInboxModuleRoute(route, modName, refId) {
  const r = String(route || '').trim().toLowerCase();
  const m = String(modName || '').trim().toLowerCase();
  const map = {
    '/finance': 'finance.html',
    '/sales': 'sales.html',
    '/purchasing': 'purchasing.html',
    '/inventory': 'inventory.html',
    '/employees': 'employees.html',
    '/attendance': 'attendance.html',
    '/payroll': 'payroll.html',
    '/hiring': 'hiring.html',
    '/projects': 'projects.html',
    '/tasks': 'tasks.html',
    '/customers': 'customers.html',
    '/lead-opportunities': 'leads.html',
    '/leads': 'leads.html',
    '/support-tickets': 'tickets.html',
    '/tickets': 'tickets.html',
    '/risk-register': 'risk-register.html',
    '/risk-incidents': 'risk-incidents.html',
    '/mitigation-actions': 'risk-mitigations.html',
    '/risk-mitigations': 'risk-mitigations.html',
    '/risk-kri': 'risk-kri.html',
    '/risk-audits': 'risk-audits.html',
  };
  let file = map[r];
  if (!file) {
    if (m.includes('finance')) file = 'finance.html';
    else if (m.includes('sales')) file = 'sales.html';
    else if (m.includes('purchas')) file = 'purchasing.html';
    else if (m.includes('invent')) file = 'inventory.html';
    else if (m.includes('employ')) file = 'employees.html';
    else if (m.includes('attend')) file = 'attendance.html';
    else if (m.includes('payroll')) file = 'payroll.html';
    else if (m.includes('hiring')) file = 'hiring.html';
    else if (m.includes('project')) file = 'projects.html';
    else if (m.includes('task')) file = 'tasks.html';
    else if (m.includes('custom')) file = 'customers.html';
    else if (m.includes('lead')) file = 'leads.html';
    else if (m.includes('ticket')) file = 'tickets.html';
    else if (m.includes('incident')) file = 'risk-incidents.html';
    else if (m.includes('mitigat')) file = 'risk-mitigations.html';
    else if (m.includes('kri')) file = 'risk-kri.html';
    else if (m.includes('audit')) file = 'risk-audits.html';
    else if (m.includes('risk')) file = 'risk-register.html';
    else file = 'dashboard.html';
  }
  const ref = String(refId || '').trim();
  return ref ? `${file}?q=${encodeURIComponent(ref)}` : file;
}

// ============================================================
// RBAC: SKEMA HAK AKSES PER MENU
// Setiap menu memiliki daftar aksi (hak akses) sendiri sesuai fitur
// yang benar-benar tersedia di menu tersebut. Contoh: hanya Kotak Masuk
// yang memiliki aksi "Setujui / Tolak", sedangkan Pengaturan dipecah per
// kategori dan bagian bersifat client (Profil Pribadi & Preferensi Client)
// selalu tersedia bagi seluruh pengguna, termasuk peran berhak rendah.
// ============================================================
const ERP_PERMISSION_VERSION = 2;

function erpPermCrud(viewDesc) {
  return [
    { key: 'view',   label: 'Lihat', icon: 'fa-eye',       desc: viewDesc || 'Membuka menu dan melihat data' },
    { key: 'create', label: 'Buat',  icon: 'fa-plus',      desc: 'Menambah data baru', requires: 'view' },
    { key: 'edit',   label: 'Ubah',  icon: 'fa-pen',       desc: 'Mengubah data yang sudah ada', requires: 'view' },
    { key: 'delete', label: 'Hapus', icon: 'fa-trash-can', desc: 'Menghapus data', requires: 'view' },
  ];
}

const ERP_PERMISSION_SCHEMA = [
  { id: 'dashboard', label: 'Dasbor', group: 'Utama', icon: 'fa-gauge-high', actions: [
    { key: 'view', label: 'Lihat', icon: 'fa-eye', desc: 'Halaman utama setelah login, selalu tersedia', locked: true },
  ] },
  { id: 'tasks', label: 'Tugas', group: 'Utama', icon: 'fa-list-check', actions: erpPermCrud() },
  { id: 'inbox', label: 'Kotak Masuk', group: 'Utama', icon: 'fa-inbox', actions: [
    { key: 'view',    label: 'Lihat',           icon: 'fa-eye',            desc: 'Membaca pesan & notifikasi pribadi, selalu tersedia', locked: true },
    { key: 'compose', label: 'Tulis & Balas',   icon: 'fa-paper-plane',    desc: 'Menulis pesan baru, membalas, dan menambah catatan internal', requires: 'view' },
    { key: 'approve', label: 'Setujui / Tolak', icon: 'fa-file-signature', desc: 'Menyetujui, menolak, atau meminta revisi dokumen ERP (hanya untuk modul yang dapat dilihat peran ini)', requires: 'view' },
    { key: 'delete',  label: 'Hapus Pesan',     icon: 'fa-trash-can',      desc: 'Menyembunyikan pesan (soft delete, tercatat di jejak audit)', requires: 'view' },
  ] },
  { id: 'calendar',  label: 'Kalender', group: 'Utama', icon: 'fa-calendar-days', actions: erpPermCrud() },
  { id: 'projects',  label: 'Proyek',   group: 'Utama', icon: 'fa-folder-open',   actions: erpPermCrud() },
  { id: 'employees', label: 'Karyawan',   group: 'SDM', icon: 'fa-users',           actions: erpPermCrud() },
  { id: 'attendance', label: 'Absensi',   group: 'SDM', icon: 'fa-clock',           actions: erpPermCrud() },
  { id: 'payroll',   label: 'Penggajian', group: 'SDM', icon: 'fa-money-bill-wave', actions: erpPermCrud() },
  { id: 'hiring',    label: 'Rekrutmen',  group: 'SDM', icon: 'fa-bullseye',        actions: erpPermCrud() },
  { id: 'finance',    label: 'Keuangan',  group: 'Operasional', icon: 'fa-wallet',        actions: erpPermCrud() },
  { id: 'sales',      label: 'Penjualan', group: 'Operasional', icon: 'fa-chart-line',    actions: erpPermCrud() },
  { id: 'purchasing', label: 'Pembelian', group: 'Operasional', icon: 'fa-cart-shopping', actions: erpPermCrud() },
  { id: 'inventory',  label: 'Inventori', group: 'Operasional', icon: 'fa-boxes-stacked', actions: erpPermCrud() },
  { id: 'customers', label: 'Pelanggan',         group: 'CRM', icon: 'fa-address-book',         actions: erpPermCrud() },
  { id: 'leads',     label: 'Peluang Penjualan', group: 'CRM', icon: 'fa-filter-circle-dollar', actions: erpPermCrud() },
  { id: 'tickets',   label: 'Tiket Bantuan',     group: 'CRM', icon: 'fa-headset',              actions: erpPermCrud() },
  { id: 'risk-register',    label: 'Daftar Risiko',     group: 'Risiko', icon: 'fa-shield-halved',   actions: erpPermCrud() },
  { id: 'risk-incidents',   label: 'Insiden Risiko',    group: 'Risiko', icon: 'fa-bolt',            actions: erpPermCrud() },
  { id: 'risk-mitigations', label: 'Tindakan Mitigasi', group: 'Risiko', icon: 'fa-list-check',      actions: erpPermCrud() },
  { id: 'risk-kri',         label: 'Pemantauan KRI',    group: 'Risiko', icon: 'fa-gauge',           actions: erpPermCrud() },
  { id: 'risk-audits',      label: 'Audit Kepatuhan',   group: 'Risiko', icon: 'fa-clipboard-check', actions: erpPermCrud() },
  { id: 'analytics', label: 'Analitik', group: 'Analitik', icon: 'fa-chart-bar', actions: [
    { key: 'view',      label: 'Lihat',       icon: 'fa-eye',          desc: 'Membuka dasbor analitik & grafik' },
    { key: 'customize', label: 'Kustomisasi', icon: 'fa-wand-magic-sparkles', desc: 'Membuat grafik kustom & menyimpan tampilan', requires: 'view' },
    { key: 'export',    label: 'Ekspor',      icon: 'fa-file-export',  desc: 'Mengunduh grafik & laporan (PNG, PDF, CSV)', requires: 'view' },
  ] },
  { id: 'settings', label: 'Pengaturan', group: 'Sistem', icon: 'fa-gear',
    note: 'Menu Pengaturan selalu dapat dibuka semua pengguna, namun sebatas pengaturan bersifat client (Profil Pribadi & Preferensi Client). Kategori sistem lainnya mengikuti izin di bawah.',
    actions: [
      { key: 'profile',      label: 'Profil Pribadi',          icon: 'fa-id-badge',        desc: 'Avatar, kontak, kata sandi & sesi akun sendiri (selalu tersedia)', locked: true, cat: 'profile' },
      { key: 'client',       label: 'Preferensi Client',       icon: 'fa-desktop',         desc: 'Bahasa, tema & tata letak pribadi (selalu tersedia)', locked: true, cat: 'client' },
      { key: 'company',      label: 'Profil & Umum',           icon: 'fa-building',        desc: 'Entitas, cabang, kurs & tahun buku perusahaan', cat: 'company' },
      { key: 'users',        label: 'Akun Pengguna',           icon: 'fa-users-gear',      desc: 'Menambah, mengubah peran, menonaktifkan akun pengguna', cat: 'users' },
      { key: 'roles',        label: 'Peran & Hak Akses',       icon: 'fa-shield-halved',   desc: 'Membuat peran dan mengubah matriks hak akses (RBAC)', cat: 'users' },
      { key: 'security',     label: 'Keamanan Sistem',         icon: 'fa-lock',            desc: 'Kebijakan kata sandi, 2FA, timeout sesi, IP & SSO', cat: 'users' },
      { key: 'modules',      label: 'Konfigurasi Modul',       icon: 'fa-sliders',         desc: 'Pajak, harga, gudang & aturan SDM', cat: 'modules' },
      { key: 'documents',    label: 'Penomoran & Template',    icon: 'fa-file-invoice',    desc: 'Nomor dokumen otomatis, PDF & template email', cat: 'documents' },
      { key: 'workflow',     label: 'Alur Kerja & Notifikasi', icon: 'fa-diagram-project', desc: 'Aturan persetujuan, peringatan & jadwal otomatis', cat: 'workflow' },
      { key: 'integrations', label: 'Integrasi, API & Data',   icon: 'fa-plug',            desc: 'API key, webhook, impor/ekspor & backup', cat: 'integrations' },
      { key: 'system',       label: 'Log Sistem & Lisensi',    icon: 'fa-shield-cat',      desc: 'Jejak audit, sinkronisasi & aktivasi modul', cat: 'system' },
    ] },
];

// Modul kolaborasi dasar yang secara default dapat dipakai semua peran
const ERP_PERM_BASELINE = {
  dashboard: ['view'],
  tasks: ['view', 'create', 'edit'],
  inbox: ['view', 'compose'],
  calendar: ['view', 'create', 'edit'],
  analytics: ['view'],
  settings: ['profile', 'client'],
};

function getErpPermissionModule(modId) {
  return ERP_PERMISSION_SCHEMA.find(m => m.id === modId) || null;
}

// Bangun peta izin peran dari spesifikasi ringkas { modId: ['view','create', ...] }
function buildErpRolePermissions(spec = {}) {
  const out = {};
  ERP_PERMISSION_SCHEMA.forEach(mod => {
    const granted = new Set([...(ERP_PERM_BASELINE[mod.id] || []), ...(spec[mod.id] || [])]);
    out[mod.id] = {};
    mod.actions.forEach(act => { out[mod.id][act.key] = !!act.locked || granted.has(act.key); });
  });
  return out;
}

function buildErpFullPermissions() {
  const out = {};
  ERP_PERMISSION_SCHEMA.forEach(mod => {
    out[mod.id] = {};
    mod.actions.forEach(act => { out[mod.id][act.key] = true; });
  });
  return out;
}

// Migrasi format lama (View/Create/Edit/Delete/Approve seragam) ke skema per menu,
// lalu pastikan setiap menu hanya memiliki aksi yang terdaftar di skemanya.
function normalizeErpRolePermissions(roleObj) {
  if (!roleObj || typeof roleObj !== 'object') return roleObj;
  const legacy = roleObj.permissions || roleObj.perms || {};
  const isLegacy = Number(roleObj.permVersion || 0) < ERP_PERMISSION_VERSION;
  const roleName = String(roleObj.name || '').trim().toLowerCase();
  const legacyAnyApprove = Object.values(legacy).some(p => p && p.approve === true);
  const legacySettingsAdmin = !!(legacy.settings && (legacy.settings.edit || legacy.settings.create));
  const out = {};

  ERP_PERMISSION_SCHEMA.forEach(mod => {
    const src = legacy[mod.id] || {};
    const baseline = ERP_PERM_BASELINE[mod.id] || [];
    out[mod.id] = {};
    mod.actions.forEach(act => {
      let val;
      if (act.locked) {
        val = true;
      } else if (!isLegacy) {
        val = src[act.key] === true;
      } else if (mod.id === 'inbox') {
        if (act.key === 'compose') val = src.create === true || src.edit === true || baseline.includes('compose');
        else if (act.key === 'approve') val = src.approve === true || legacyAnyApprove;
        else val = src[act.key] === true;
      } else if (mod.id === 'analytics') {
        if (act.key === 'customize') val = src.create === true || src.edit === true;
        else if (act.key === 'export') val = src.view === true;
        else val = src.view === true || baseline.includes('view');
      } else if (mod.id === 'settings') {
        if (act.key === 'users') val = legacySettingsAdmin || roleName === 'hr manager' || roleName === 'hr admin' || roleName === 'human resources';
        else val = legacySettingsAdmin;
      } else {
        // Modul kolaborasi (Tugas, Kalender) sebelumnya tidak pernah dibatasi → pertahankan akses dasar
        val = src[act.key] === true || baseline.includes(act.key);
      }
      out[mod.id][act.key] = !!val;
    });
    // Aksi turunan otomatis dicabut bila izin "Lihat" tidak diberikan
    const hasView = mod.actions.some(a => a.key === 'view');
    if (hasView && !out[mod.id].view) {
      mod.actions.forEach(a => { if (a.requires === 'view' && !a.locked) out[mod.id][a.key] = false; });
    }
  });

  roleObj.permissions = out;
  if ('perms' in roleObj) delete roleObj.perms;
  roleObj.permVersion = ERP_PERMISSION_VERSION;
  return roleObj;
}

function getErpRolePermissionMap(roleName) {
  const settings = getErpSettings();
  const roles = Array.isArray(settings.roles) ? settings.roles : [];
  const target = String(roleName || '').trim().toLowerCase();
  const roleObj = roles.find(r => String(r.name || '').trim().toLowerCase() === target);
  if (!roleObj) return null;
  // Gunakan salinan agar normalisasi tidak mengubah cache pengaturan secara diam-diam
  const clone = JSON.parse(JSON.stringify(roleObj));
  return normalizeErpRolePermissions(clone).permissions;
}

function hasErpPermission(modId, action = 'view') {
  try {
    const role = typeof getCurrentUserRole === 'function' ? getCurrentUserRole() : 'Operations Staff';
    if (role === 'Inactive') return false;
    if (isAdminRole(role)) return true;
    const mod = getErpPermissionModule(modId);
    if (!mod) return false;
    const actDef = mod.actions.find(a => a.key === action);
    if (!actDef) return false;
    if (actDef.locked) return true;
    const permMap = getErpRolePermissionMap(role) || buildErpRolePermissions({});
    return !!(permMap[modId] && permMap[modId][action]);
  } catch {
    return false;
  }
}

// Daftar kategori Pengaturan yang boleh dibuka peran aktif (profil & client selalu tersedia)
function getAllowedSettingsCategories(role) {
  const r = role || (typeof getCurrentUserRole === 'function' ? getCurrentUserRole() : '');
  const mod = getErpPermissionModule('settings');
  const cats = new Set(['profile', 'client']);
  if (!mod) return cats;
  if (isAdminRole(r)) {
    mod.actions.forEach(a => cats.add(a.cat));
    return cats;
  }
  mod.actions.forEach(a => { if (hasErpPermission('settings', a.key)) cats.add(a.cat); });
  return cats;
}

window.ERP_PERMISSION_SCHEMA = ERP_PERMISSION_SCHEMA;
window.hasErpPermission = hasErpPermission;
window.getAllowedSettingsCategories = getAllowedSettingsCategories;

// ============================================================
// SUPABASE CLOUD SYNC & STORAGE LAYER (11 TABEL + BUCKET erp-assets)
// Otomatis sinkron ke Supabase bila tabel/bucket tersedia,
// dengan fallback cache lokal agar tidak pernah memblokir UI.
// ============================================================
const ERP_STORAGE_BUCKET = 'erp-assets';
const ERP_DEVICE_SES_KEY = 'erp_device_session_id_v1';

function getOrCreateDeviceSessionId() {
  try {
    let sid = localStorage.getItem(ERP_DEVICE_SES_KEY);
    if (!sid) {
      sid = 'SES-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      localStorage.setItem(ERP_DEVICE_SES_KEY, sid);
    }
    return sid;
  } catch {
    return 'SES-CURRENT';
  }
}

async function uploadErpStorageFile(storagePath, blobOrFile, contentType) {
  if (typeof db === 'undefined' || !isSupabaseConfigured() || !db.storage) return null;
  try {
    const { error } = await db.storage
      .from(ERP_STORAGE_BUCKET)
      .upload(storagePath, blobOrFile, { upsert: true, contentType: contentType || blobOrFile?.type || 'application/octet-stream' });
    if (error) throw error;
    const { data } = db.storage.from(ERP_STORAGE_BUCKET).getPublicUrl(storagePath);
    const baseUrl = data && data.publicUrl ? data.publicUrl : '';
    return baseUrl ? { url: `${baseUrl}?v=${Date.now()}`, path: storagePath } : null;
  } catch (e) {
    console.warn('Supabase Storage upload fallback ke lokal:', e?.message || e);
    return null;
  }
}

async function deleteErpStorageFile(storagePath) {
  if (!storagePath || typeof db === 'undefined' || !isSupabaseConfigured() || !db.storage) return;
  try {
    await db.storage.from(ERP_STORAGE_BUCKET).remove([storagePath]);
  } catch { }
}

// ---------- 1. App Settings & Audit Logs Sync ----------
async function pushSettingsToSupabase(settingsObj) {
  if (typeof db === 'undefined' || !isSupabaseConfigured() || !settingsObj) return false;
  try {
    const cleanConfig = { ...settingsObj };
    delete cleanConfig.auditLogs; // disimpan terpisah di tabel audit_logs
    delete cleanConfig.appearance; // preferensi tampilan tetap per-client
    const curUser = JSON.parse(localStorage.getItem('erp_user') || '{}');
    const { error } = await db.from('app_settings').upsert({
      id: 'default',
      config: cleanConfig,
      updated_by: curUser.email || curUser.name || 'Administrator',
      updated_at: new Date().toISOString(),
    }, { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch {
    return false;
  }
}

async function syncSettingsFromSupabase() {
  if (typeof db === 'undefined' || !isSupabaseConfigured()) return false;
  try {
    const { data, error } = await db.from('app_settings').select('config,updated_at').eq('id', 'default').maybeSingle();
    if (error) return false;
    const local = getErpSettings();
    if (data && data.config && Object.keys(data.config).length > 0) {
      const merged = { ...local, ...data.config };
      delete merged.appearance;
      if (Array.isArray(local.auditLogs)) merged.auditLogs = local.auditLogs;
      localStorage.setItem(ERP_SETTINGS_KEY, JSON.stringify(merged));
      window.dispatchEvent(new CustomEvent('erp:settings-synced'));
      return true;
    } else if (Object.keys(local).length > 0) {
      // Auto-migrasi pengaturan lokal pertama kali ke Supabase
      await pushSettingsToSupabase(local);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

async function pushAuditLogToSupabase(entry) {
  if (typeof db === 'undefined' || !isSupabaseConfigured() || !entry) return false;
  if (isClientAppearanceAuditLog(entry)) return false;
  try {
    const { error } = await db.from('audit_logs').insert([{
      id: entry.id,
      created_at: entry.timestamp || new Date().toISOString(),
      actor_name: entry.user || 'Administrator',
      actor_email: entry.email || '',
      actor_role: entry.role || 'Super Admin',
      module: entry.module || 'Settings',
      action: entry.action || 'Update',
      detail: entry.detail || '-',
      log_type: entry.log_type || 'audit',
    }]);
    return !error;
  } catch {
    return false;
  }
}

async function syncAuditLogsFromSupabase() {
  if (typeof db === 'undefined' || !isSupabaseConfigured()) return [];
  try {
    const { data, error } = await db
      .from('audit_logs')
      .select('id,created_at,actor_name,actor_email,actor_role,module,action,detail,log_type')
      .order('created_at', { ascending: false })
      .limit(200);
    if (error) return [];
    const mapped = (data || [])
      .map(r => ({
        id: r.id,
        timestamp: r.created_at,
        user: r.actor_name || r.actor_email || 'Administrator',
        email: r.actor_email || '',
        role: r.actor_role || 'Super Admin',
        module: r.module || 'Settings',
        action: r.action || 'Update',
        detail: r.detail || '-',
        log_type: r.log_type || 'audit',
      }))
      .filter(l => !isClientAppearanceAuditLog(l));

    const settings = getErpSettings();
    if (mapped.length > 0) {
      settings.auditLogs = mapped;
      localStorage.setItem(ERP_SETTINGS_KEY, JSON.stringify(settings));
    } else if (Array.isArray(settings.auditLogs) && settings.auditLogs.length > 0) {
      // Auto-migrasi audit log lokal yang ada ke Supabase
      const cleanLocal = settings.auditLogs.filter(l => !isClientAppearanceAuditLog(l)).slice(0, 50);
      if (cleanLocal.length) {
        await db.from('audit_logs').upsert(cleanLocal.map(e => ({
          id: e.id || ('AUD-' + Math.random().toString(36).slice(2, 8).toUpperCase()),
          created_at: e.timestamp || new Date().toISOString(),
          actor_name: e.user || 'Administrator',
          actor_email: e.email || '',
          actor_role: e.role || 'Super Admin',
          module: e.module || 'Settings',
          action: e.action || 'Update',
          detail: e.detail || '-',
          log_type: 'audit',
        })), { onConflict: 'id' });
      }
    }
    return settings.auditLogs || [];
  } catch {
    return [];
  }
}

// ---------- 2. User Profile, Requests, Tokens & Sessions Sync ----------
async function pushPersonalProfileToSupabase(prof) {
  if (typeof db === 'undefined' || !isSupabaseConfigured() || !prof) return false;
  try {
    const userKey = getClientPrefsUserKey();
    if (!userKey || userKey === 'guest') return false;
    const curUser = JSON.parse(localStorage.getItem('erp_user') || '{}');
    const { error } = await db.from('user_profiles').upsert({
      user_key: userKey,
      auth_user_id: curUser.id || null,
      display_name: prof.displayName || null,
      legal_name: prof.legalName || null,
      avatar_url: prof.avatarUrl || null,
      avatar_thumb_url: prof.avatarThumbUrl || null,
      avatar_storage_path: prof.avatarStoragePath || null,
      avatar_thumb_storage_path: prof.avatarThumbStoragePath || null,
      avatar_version: Number(prof.avatarVersion || 0),
      work_email: prof.workEmail || null,
      pending_work_email: prof.pendingWorkEmail || null,
      work_email_verified_at: prof.workEmailVerifiedAt || null,
      recovery_email: prof.recoveryEmail || null,
      pending_recovery_email: prof.pendingRecoveryEmail || null,
      recovery_email_verified_at: prof.recoveryEmailVerifiedAt || null,
      phone_country_code: prof.phoneCountryCode || '+62',
      phone_e164: prof.phoneE164 || null,
      pending_phone_e164: prof.pendingPhoneE164 || null,
      phone_verified_at: prof.phoneVerifiedAt || null,
      phone_visible_internal: prof.phoneVisibleInternal !== false,
      auth_provider: prof.authProvider || 'local',
      sso_provider_name: prof.ssoProviderName || null,
      password_changed_at: prof.passwordChangedAt || null,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_key' });
    return !error;
  } catch {
    return false;
  }
}

async function syncPersonalProfileFromSupabase() {
  if (typeof db === 'undefined' || !isSupabaseConfigured()) return null;
  const userKey = getClientPrefsUserKey();
  if (!userKey || userKey === 'guest') return null;

  try {
    const localProf = getPersonalProfile();
    const deviceSid = getOrCreateDeviceSessionId();
    const ua = parseCurrentUserAgent();
    const nowIso = new Date().toISOString();

    // 1. Ambil profil user dari Supabase
    const { data: pRow, error: pErr } = await db
      .from('user_profiles')
      .select('*')
      .eq('user_key', userKey)
      .maybeSingle();

    if (pErr) return null; // tabel belum dibuat, tetap pakai lokal

    if (pRow) {
      localProf.displayName = pRow.display_name || localProf.displayName;
      localProf.legalName = pRow.legal_name || localProf.legalName;
      localProf.avatarUrl = pRow.avatar_url || '';
      localProf.avatarThumbUrl = pRow.avatar_thumb_url || '';
      localProf.avatarStoragePath = pRow.avatar_storage_path || '';
      localProf.avatarThumbStoragePath = pRow.avatar_thumb_storage_path || '';
      localProf.avatarVersion = Number(pRow.avatar_version || 0);
      localProf.workEmail = pRow.work_email || localProf.workEmail;
      localProf.pendingWorkEmail = pRow.pending_work_email || '';
      localProf.workEmailVerifiedAt = pRow.work_email_verified_at || localProf.workEmailVerifiedAt;
      localProf.recoveryEmail = pRow.recovery_email || '';
      localProf.pendingRecoveryEmail = pRow.pending_recovery_email || '';
      localProf.recoveryEmailVerifiedAt = pRow.recovery_email_verified_at || null;
      localProf.phoneCountryCode = pRow.phone_country_code || '+62';
      localProf.phoneE164 = pRow.phone_e164 || '';
      localProf.pendingPhoneE164 = pRow.pending_phone_e164 || '';
      localProf.phoneVerifiedAt = pRow.phone_verified_at || null;
      localProf.phoneVisibleInternal = pRow.phone_visible_internal !== false;
      localProf.authProvider = pRow.auth_provider || 'local';
      localProf.ssoProviderName = pRow.sso_provider_name || '';
      localProf.passwordChangedAt = pRow.password_changed_at || null;
    } else {
      // Auto-migrasi profil lokal ke Supabase pertama kali
      await pushPersonalProfileToSupabase(localProf);
    }

    // 2. Ambil pengajuan koreksi nama legal
    const { data: reqRows } = await db
      .from('profile_change_requests')
      .select('*')
      .eq('user_key', userKey)
      .order('created_at', { ascending: false })
      .limit(20);
    if (Array.isArray(reqRows)) {
      localProf.legalNameRequests = reqRows.map(r => ({
        id: r.id,
        requestedValue: r.requested_value,
        reason: r.reason,
        status: r.status || 'pending',
        createdAt: r.created_at,
      }));
    }

    // 3. Daftarkan/cek sesi perangkat aktif di Supabase user_sessions (strict self-scope)
    const { data: mySes } = await db
      .from('user_sessions')
      .select('id,revoked_at')
      .eq('id', deviceSid)
      .eq('user_key', userKey)
      .maybeSingle();

    if (mySes && mySes.revoked_at) {
      // Sesi perangkat ini dicabut dari perangkat lain -> paksa logout!
      if (typeof showToast === 'function') showToast('Sesi perangkat ini telah dikeluarkan dari perangkat lain.', 'error');
      localStorage.removeItem(ERP_DEVICE_SES_KEY);
      if (typeof handleLogout === 'function') setTimeout(() => handleLogout('revoked'), 900);
      return localProf;
    }

    const tzLabel = (typeof Intl !== 'undefined' && Intl.DateTimeFormat().resolvedOptions().timeZone) || 'Lokal';
    await db.from('user_sessions').upsert({
      id: deviceSid,
      user_key: userKey,
      device_type: ua.deviceType,
      browser_name: ua.browser,
      os_name: ua.os,
      ip_address: 'Perangkat Aktif',
      location_label: tzLabel,
      last_active_at: nowIso,
      revoked_at: null,
    }, { onConflict: 'id' });

    const { data: sesRows } = await db
      .from('user_sessions')
      .select('*')
      .eq('user_key', userKey)
      .is('revoked_at', null)
      .order('last_active_at', { ascending: false });

    if (Array.isArray(sesRows) && sesRows.length > 0) {
      localProf.sessions = sesRows.map(s => ({
        id: s.id,
        isCurrent: s.id === deviceSid,
        deviceType: s.device_type || 'desktop',
        browserName: s.browser_name || 'Browser',
        osName: s.os_name || 'OS',
        ipAddress: s.ip_address || '-',
        locationLabel: s.location_label || '',
        createdAt: s.created_at,
        lastActiveAt: s.last_active_at,
        revokedAt: s.revoked_at,
      }));
    }

    savePersonalProfile(localProf, true);
    return localProf;
  } catch {
    return null;
  }
}

// ---------- 3. Inbox Metadata, Internal Notes & Attachments Sync ----------
async function syncInboxMetaFromSupabase() {
  if (typeof db === 'undefined' || !isSupabaseConfigured()) return false;
  try {
    const [metaRes, notesRes, attRes] = await Promise.all([
      db.from('inbox_thread_meta').select('*'),
      db.from('inbox_internal_notes').select('*').order('created_at', { ascending: true }),
      db.from('inbox_attachments').select('*').order('created_at', { ascending: true }),
    ]);
    if (metaRes.error && notesRes.error && attRes.error) return false;

    const meta = getInboxMeta();
    const userKey = getClientPrefsUserKey();

    if (Array.isArray(metaRes.data)) {
      metaRes.data.forEach(r => {
        if (r.workflow_status) meta.threadStatus[r.thread_id] = r.workflow_status;
        if (r.assigned_name) {
          meta.threadAssign[r.thread_id] = {
            name: r.assigned_name,
            dept: r.assigned_dept || '',
            by: r.assigned_by || '',
            at: r.assigned_at || r.updated_at,
          };
        }
        if (r.muted_by && r.muted_by[userKey]) meta.mutedThreads[r.thread_id] = true;
        if (r.deleted_msg_ids && typeof r.deleted_msg_ids === 'object') {
          Object.assign(meta.deletedIds, r.deleted_msg_ids);
        }
        if (r.revisions && typeof r.revisions === 'object') {
          Object.assign(meta.revisions, r.revisions);
        }
      });
    }

    if (Array.isArray(notesRes.data)) {
      notesRes.data.forEach(n => {
        if (!meta.internalNotes[n.thread_id]) meta.internalNotes[n.thread_id] = [];
        if (!meta.internalNotes[n.thread_id].some(x => x.message_id === n.message_id)) {
          meta.internalNotes[n.thread_id].push({
            message_id: n.message_id,
            thread_id: n.thread_id,
            created_at: n.created_at,
            folder: 'Terkirim',
            category: n.source_type === 'approval_log' ? 'Persetujuan' : 'Tim & Diskusi',
            priority: 'Normal',
            sender_name: n.sender_name || 'Tim Internal',
            sender_email: n.sender_email || '',
            sender_role: n.sender_role || 'Internal',
            subject: n.subject || '',
            preview_text: String(n.body || '').slice(0, 118),
            body: n.body || '',
            is_read: true,
            is_starred: false,
            is_archived: false,
            source_type: n.source_type || 'internal_note',
          });
        }
        meta.msgMeta[n.message_id] = {
          ...(meta.msgMeta[n.message_id] || {}),
          isInternal: n.source_type !== 'approval_log',
          replyTo: n.reply_to || null,
          editedAt: n.edited_at || null,
          editHistory: Array.isArray(n.edit_history) ? n.edit_history : [],
        };
      });
    }

    if (Array.isArray(attRes.data)) {
      const groupedAtt = {};
      attRes.data.forEach(a => {
        if (!groupedAtt[a.message_id]) groupedAtt[a.message_id] = [];
        if (a.file_name && a.file_name !== '__meta__') {
          groupedAtt[a.message_id].push({
            name: a.file_name,
            size: Number(a.file_size || 0),
            type: a.mime_type || '',
            dataUrl: a.file_url || null,
            storagePath: a.storage_path || null,
          });
        }
        meta.msgMeta[a.message_id] = {
          ...(meta.msgMeta[a.message_id] || {}),
          ...(a.reply_to ? { replyTo: a.reply_to } : {}),
          ...(a.edited_at ? { editedAt: a.edited_at } : {}),
          ...(Array.isArray(a.edit_history) && a.edit_history.length ? { editHistory: a.edit_history } : {}),
        };
      });
      Object.entries(groupedAtt).forEach(([mid, list]) => {
        if (list.length) {
          meta.msgMeta[mid] = { ...(meta.msgMeta[mid] || {}), attachments: list };
        }
      });
    }

    saveInboxMeta(meta);
    return true;
  } catch {
    return false;
  }
}

async function upsertInboxThreadMetaToSupabase(threadId, metaObj) {
  if (typeof db === 'undefined' || !isSupabaseConfigured() || !threadId) return false;
  try {
    const meta = metaObj || getInboxMeta();
    const userKey = getClientPrefsUserKey();
    const assign = (meta.threadAssign && meta.threadAssign[threadId]) || null;
    const muted = !!(meta.mutedThreads && meta.mutedThreads[threadId]);
    const payload = {
      thread_id: threadId,
      workflow_status: (meta.threadStatus && meta.threadStatus[threadId]) || 'Open',
      assigned_name: assign ? assign.name : null,
      assigned_dept: assign ? assign.dept : null,
      assigned_by: assign ? assign.by : null,
      assigned_at: assign ? assign.at : null,
      muted_by: muted ? { [userKey]: true } : {},
      deleted_msg_ids: meta.deletedIds || {},
      revisions: meta.revisions || {},
      updated_at: new Date().toISOString(),
    };
    const { error } = await db.from('inbox_thread_meta').upsert(payload, { onConflict: 'thread_id' });
    return !error;
  } catch {
    return false;
  }
}

async function insertInboxInternalNoteToSupabase(row, msgMetaEntry) {
  if (typeof db === 'undefined' || !isSupabaseConfigured() || !row) return false;
  try {
    const { error } = await db.from('inbox_internal_notes').upsert({
      message_id: row.message_id,
      thread_id: row.thread_id,
      source_type: row.source_type || 'internal_note',
      sender_name: row.sender_name || '',
      sender_email: row.sender_email || '',
      sender_role: row.sender_role || '',
      subject: row.subject || '',
      body: row.body || '',
      reply_to: (msgMetaEntry && msgMetaEntry.replyTo) || null,
      edited_at: (msgMetaEntry && msgMetaEntry.editedAt) || null,
      edit_history: (msgMetaEntry && msgMetaEntry.editHistory) || [],
      created_at: row.created_at || new Date().toISOString(),
    }, { onConflict: 'message_id' });
    return !error;
  } catch {
    return false;
  }
}

async function insertInboxAttachmentsToSupabase(messageId, threadId, attachments, msgMetaEntry) {
  if (typeof db === 'undefined' || !isSupabaseConfigured() || !messageId) return false;
  try {
    const rows = [];
    if (Array.isArray(attachments) && attachments.length) {
      attachments.forEach((a, idx) => {
        rows.push({
          id: `ATT-${messageId}-${idx}`,
          message_id: messageId,
          thread_id: threadId,
          file_name: a.name || 'lampiran',
          file_url: a.dataUrl || null,
          storage_path: a.storagePath || null,
          mime_type: a.type || '',
          file_size: Number(a.size || 0),
          reply_to: idx === 0 && msgMetaEntry ? (msgMetaEntry.replyTo || null) : null,
          edited_at: idx === 0 && msgMetaEntry ? (msgMetaEntry.editedAt || null) : null,
          edit_history: idx === 0 && msgMetaEntry ? (msgMetaEntry.editHistory || []) : [],
        });
      });
    } else if (msgMetaEntry && (msgMetaEntry.replyTo || msgMetaEntry.editedAt)) {
      rows.push({
        id: `META-${messageId}`,
        message_id: messageId,
        thread_id: threadId,
        file_name: '__meta__',
        file_url: null,
        storage_path: null,
        mime_type: 'application/json',
        file_size: 0,
        reply_to: msgMetaEntry.replyTo || null,
        edited_at: msgMetaEntry.editedAt || null,
        edit_history: msgMetaEntry.editHistory || [],
      });
    }
    if (!rows.length) return true;
    const { error } = await db.from('inbox_attachments').upsert(rows, { onConflict: 'id' });
    return !error;
  } catch {
    return false;
  }
}
