// ============================================================
// CONFIG.EXAMPLE.JS - Template Konfigurasi Runtime ERP
// Salin / suntikkan via server sebagai window.__ERP_CONFIG__
// sebelum memuat js/config.js agar kredensial tidak di-hardcode.
// ============================================================
window.__ERP_CONFIG__ = {
  SUPABASE_URL: 'https://YOUR_PROJECT_REF.supabase.co',
  SUPABASE_ANON_KEY: 'YOUR_SUPABASE_PUBLISHABLE_ANON_KEY',
  ERP_APP_ENV: 'production', // 'development' | 'production'
  BOOTSTRAP_ADMIN_EMAILS: ['admin@perusahaan.co.id'],
};
