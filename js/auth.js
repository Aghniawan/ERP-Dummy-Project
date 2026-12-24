// ============================================================
// AUTH.JS - Manajemen Login, Logout, Session, 401 Guard & Least-Privilege RBAC
// ============================================================

let _authListenerBound = false;
let _revocationPollTimer = null;
let _authRedirectInProgress = false;

function resolveVerifiedRole(user, storedRole) {
  const emailLower = String(user?.email || '').trim().toLowerCase();
  const metaRole = user?.app_metadata?.role || user?.user_metadata?.role || '';
  if (metaRole) return metaRole;
  if (typeof getErpSettings === 'function' && emailLower) {
    const users = getErpSettings()?.users;
    if (Array.isArray(users)) {
      const m = users.find(u => String(u.email || '').trim().toLowerCase() === emailLower);
      if (m) {
        if (m.active === false) return 'Inactive';
        if (m.role) return m.role;
      }
    }
  }
  if (typeof ERP_BOOTSTRAP_ADMINS !== 'undefined' && ERP_BOOTSTRAP_ADMINS.includes(emailLower)) {
    return 'Super Admin';
  }
  return storedRole || 'Operations Staff';
}

// Daftarkan / sinkronkan akun yang baru daftar atau baru login ke direktori pengguna (default: Operations Staff)
async function registerUserToDirectory(userInfo) {
  if (typeof db === 'undefined' || typeof isSupabaseConfigured !== 'function' || !isSupabaseConfigured()) return;
  const emailLower = String(userInfo?.email || '').trim().toLowerCase();
  if (!emailLower) return;
  const displayName = String(userInfo?.name || userInfo?.full_name || emailLower.split('@')[0]).trim();
  const authUserId = userInfo?.id || null;
  const nowIso = new Date().toISOString();

  // 1. Coba RPC server-side (bekerja aman bahkan saat RLS ketat aktif)
  try {
    const { error } = await db.rpc('register_self_to_directory', { p_full_name: displayName });
    if (!error) return;
  } catch { }

  // 2. Fallback: pastikan profil tercatat di user_profiles agar selalu muncul di Manajemen Akun Pengguna
  try {
    await db.from('user_profiles').upsert({
      user_key: emailLower,
      auth_user_id: authUserId,
      display_name: displayName,
      legal_name: displayName,
      work_email: emailLower,
      updated_at: nowIso,
    }, { onConflict: 'user_key' });
  } catch { }

  // 3. Fallback tambahan: tambahkan ke app_settings.config.users jika diizinkan oleh RLS saat ini
  try {
    const { data: row } = await db.from('app_settings').select('config').eq('id', 'default').maybeSingle();
    if (row && row.config && typeof row.config === 'object') {
      const cfg = row.config;
      const list = Array.isArray(cfg.users) ? cfg.users : [];
      const exists = list.some(u => String(u.email || '').trim().toLowerCase() === emailLower);
      if (!exists) {
        const isBootAdmin = typeof ERP_BOOTSTRAP_ADMINS !== 'undefined' && ERP_BOOTSTRAP_ADMINS.includes(emailLower);
        const newEntry = {
          id: 'USR-' + Date.now().toString(36).toUpperCase(),
          name: displayName,
          email: emailLower,
          role: isBootAdmin ? 'Super Admin' : 'Operations Staff',
          department: isBootAdmin ? 'Executive' : 'Operations',
          active: true,
          lastLogin: nowIso,
        };
        list.push(newEntry);
        cfg.users = list;
        await db.from('app_settings').update({ config: cfg, updated_at: nowIso }).eq('id', 'default');
      }
    }
  } catch { }
}
window.registerUserToDirectory = registerUserToDirectory;

function redirectToLoginWithReason(reason) {
  if (_authRedirectInProgress) return;
  if (typeof isLoginLandingPage === 'function' && isLoginLandingPage()) return;
  _authRedirectInProgress = true;
  clearSensitiveSessionStorage();
  const q = reason ? `?reason=${encodeURIComponent(reason)}` : '';
  window.location.href = `index.html${q}`;
}

function clearSensitiveSessionStorage() {
  try {
    const userKey = typeof getClientPrefsUserKey === 'function' ? getClientPrefsUserKey() : '';
    if (userKey && typeof ERP_PROFILE_PREFIX !== 'undefined') {
      const raw = localStorage.getItem(ERP_PROFILE_PREFIX + userKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.verificationTokens) {
          parsed.verificationTokens = {};
          localStorage.setItem(ERP_PROFILE_PREFIX + userKey, JSON.stringify(parsed));
        }
      }
    }
    localStorage.removeItem('erp_user');
    sessionStorage.removeItem('erp_analytics_session_tabs_v1');
  } catch { }
}

function handleAuthError(err) {
  if (_authRedirectInProgress) return;
  if (typeof showToast === 'function') {
    showToast('Sesi login Anda telah berakhir atau dicabut. Silakan masuk kembali.', 'error');
  }
  setTimeout(() => redirectToLoginWithReason('session_expired'), 900);
}
window.handleAuthError = handleAuthError;

function bindAuthStateMonitor() {
  if (_authListenerBound || typeof db === 'undefined' || !db.auth) return;
  _authListenerBound = true;

  // Pantau perubahan sesi Supabase secara real-time (token expired / signOut dari tab lain)
  try {
    db.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || (event === 'TOKEN_REFRESHED' && !session)) {
        redirectToLoginWithReason('session_expired');
      }
    });
  } catch { }

  // Pantau pencabutan sesi perangkat secara berkala (setiap 45 detik)
  if (!_revocationPollTimer && typeof ERP_DEVICE_SES_KEY !== 'undefined') {
    _revocationPollTimer = setInterval(async () => {
      try {
        const sid = localStorage.getItem(ERP_DEVICE_SES_KEY);
        const userKey = typeof getClientPrefsUserKey === 'function' ? getClientPrefsUserKey() : '';
        if (!sid || !userKey || userKey === 'guest') return;
        const { data, error } = await db
          .from('user_sessions')
          .select('revoked_at')
          .eq('id', sid)
          .eq('user_key', userKey)
          .maybeSingle();
        if (error && typeof isAuthSessionError === 'function' && isAuthSessionError(error)) {
          handleAuthError(error);
          return;
        }
        if (data && data.revoked_at) {
          localStorage.removeItem(ERP_DEVICE_SES_KEY);
          if (typeof showToast === 'function') {
            showToast('Sesi perangkat ini telah dikeluarkan dari perangkat lain.', 'error');
          }
          setTimeout(() => handleLogout('revoked'), 900);
        }
      } catch { }
    }, 45000);
  }
}

// Cek session saat halaman dimuat (panggil di setiap halaman kecuali index.html)
async function requireAuth() {
  if (!isSupabaseConfigured()) {
    showConfigWarning();
    return null;
  }
  try {
    const { data: { session }, error } = await db.auth.getSession();
    if (error || !session) {
      redirectToLoginWithReason(error ? 'session_expired' : '');
      return null;
    }
    const user = session.user;
    const stored = JSON.parse(localStorage.getItem('erp_user') || '{}');
    const verifiedRole = resolveVerifiedRole(user, stored.email === user.email ? stored.role : '');
    if (verifiedRole === 'Inactive') {
      if (typeof showToast === 'function') showToast('Akun Anda dinonaktifkan oleh Administrator.', 'error');
      await handleLogout('inactive');
      return null;
    }
    const nextUser = {
      id: user.id,
      email: user.email,
      name: user.user_metadata?.full_name || stored.name || user.email.split('@')[0],
      role: verifiedRole,
    };
    if (
      stored.id !== nextUser.id ||
      stored.email !== nextUser.email ||
      stored.role !== nextUser.role ||
      !stored.name
    ) {
      localStorage.setItem('erp_user', JSON.stringify(nextUser));
      if (typeof renderTopBarUser === 'function') renderTopBarUser();
      if (typeof renderSidebar === 'function') renderSidebar();
    }
    bindAuthStateMonitor();
    initIdleSessionGuard();
    // Pastikan akun aktif selalu tercatat di direktori pengguna (idempotent, latar belakang)
    registerUserToDirectory({ id: user.id, email: user.email, name: nextUser.name }).catch(() => {});
    return session;
  } catch (err) {
    console.error('Auth error:', err);
    redirectToLoginWithReason('session_expired');
    return null;
  }
}

// Cek otorisasi khusus Administrator / Super User / HR (dipakai di settings.html)
async function requireAdmin() {
  const session = await requireAuth();
  if (!session) return { allowed: false, canManageUsers: false, session: null, role: '' };
  const role = typeof getCurrentUserRole === 'function' ? getCurrentUserRole() : 'Operations Staff';
  const allowed = typeof isAdminRole === 'function' ? isAdminRole(role) : false;
  const canManageUsers = typeof canManageUsersRole === 'function' ? canManageUsersRole(role) : allowed;
  return { allowed, canManageUsers, session, role };
}

// Penjaga batas waktu sesi otomatis (session timeout) jika diaktifkan di Settings
let _idleTimerRef = null;
function initIdleSessionGuard() {
  if (_idleTimerRef !== null) return;
  const settings = typeof getErpSettings === 'function' ? getErpSettings() : {};
  const minutes = Number(settings.security?.sessionTimeoutMinutes || 0);
  if (!minutes || minutes <= 0) return;

  const ms = Math.max(5, minutes) * 60 * 1000;
  const resetTimer = () => {
    clearTimeout(_idleTimerRef);
    _idleTimerRef = setTimeout(() => {
      if (typeof showToast === 'function') showToast('Sesi berakhir karena tidak ada aktivitas.', 'info');
      setTimeout(() => handleLogout('idle_timeout'), 1200);
    }, ms);
  };
  ['mousemove', 'keydown', 'click', 'scroll'].forEach(evt =>
    window.addEventListener(evt, resetTimer, { passive: true })
  );
  resetTimer();
}

// Proses login
async function handleLogin(email, password) {
  if (!isSupabaseConfigured()) {
    showToast('Konfigurasi Supabase belum diisi! Buka js/config.js', 'error');
    return false;
  }
  try {
    const { data, error } = await db.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const user = data.user;
    const role = resolveVerifiedRole(user, '');
    if (role === 'Inactive') {
      await db.auth.signOut().catch(() => {});
      throw new Error('Akun Anda sedang dinonaktifkan oleh Administrator.');
    }
    localStorage.setItem('erp_user', JSON.stringify({
      id: user.id,
      email: user.email,
      name: user.user_metadata?.full_name || email.split('@')[0],
      role,
    }));
    registerUserToDirectory({ id: user.id, email: user.email, name: user.user_metadata?.full_name || email.split('@')[0] }).catch(() => {});
    try { sessionStorage.removeItem('erp_analytics_session_tabs_v1'); } catch {}
    return true;
  } catch (err) {
    console.error('Login error:', err);
    throw err;
  }
}

// Proses registrasi (role default: Operations Staff hingga diubah HR / Super Admin)
async function handleRegister(email, password, fullName) {
  if (!isSupabaseConfigured()) {
    showToast('Konfigurasi Supabase belum diisi!', 'error');
    return false;
  }
  try {
    const { data, error } = await db.auth.signUp({
      email, password,
      options: { data: { full_name: fullName, role: 'Operations Staff' } }
    });
    if (error) throw error;
    await registerUserToDirectory({
      id: data?.user?.id || null,
      email,
      name: fullName,
    }).catch(() => {});
    return data;
  } catch (err) {
    console.error('Register error:', err);
    throw err;
  }
}

// Proses logout
async function handleLogout(reason = '') {
  try {
    if (_revocationPollTimer) { clearInterval(_revocationPollTimer); _revocationPollTimer = null; }
    await db.auth.signOut();
  } catch (err) {
    console.error('Logout error:', err);
  } finally {
    clearSensitiveSessionStorage();
    const q = reason ? `?reason=${encodeURIComponent(reason)}` : '';
    window.location.href = `index.html${q}`;
  }
}

// Tampilkan warning konfigurasi
function showConfigWarning() {
  const main = document.querySelector('.main-content') || document.body;
  const warning = document.createElement('div');
  warning.className = 'config-warning';
  warning.innerHTML = `
    <div class="config-warning-box">
      <i class="fa-solid fa-triangle-exclamation"></i>
      <h3>Konfigurasi Supabase Diperlukan</h3>
      <p>Buka file <code>js/config.js</code> dan isi <strong>SUPABASE_URL</strong> dan <strong>SUPABASE_ANON_KEY</strong> dengan kredensial dari dashboard Supabase Anda.</p>
      <a href="index.html" class="btn btn-primary" style="margin-top:16px; display:inline-flex;">
        <i class="fa-solid fa-arrow-left"></i> Kembali ke Login
      </a>
    </div>
  `;
  main.prepend(warning);
}
