// ============================================================
// SETTINGS.JS - Logika Lengkap 7 Kategori Pengaturan ERP
// ============================================================

const ERP_ACTIVE_MODULES = [
  { id: 'dashboard',        label: 'Dasbor',             group: 'Utama',       icon: 'fa-gauge-high',    core: true },
  { id: 'tasks',            label: 'Tugas',              group: 'Utama',       icon: 'fa-list-check',    table: 'tasks' },
  { id: 'inbox',            label: 'Kotak Masuk',        group: 'Utama',       icon: 'fa-inbox' },
  { id: 'calendar',         label: 'Kalender',           group: 'Utama',       icon: 'fa-calendar-days' },
  { id: 'projects',         label: 'Proyek',             group: 'Utama',       icon: 'fa-folder-open',   table: 'projects' },
  { id: 'employees',        label: 'Karyawan',           group: 'SDM',         icon: 'fa-users',         table: 'employees' },
  { id: 'attendance',       label: 'Absensi',            group: 'SDM',         icon: 'fa-clock',         table: 'attendance' },
  { id: 'payroll',          label: 'Penggajian',         group: 'SDM',         icon: 'fa-money-bill-wave', table: 'payroll' },
  { id: 'hiring',           label: 'Rekrutmen',          group: 'SDM',         icon: 'fa-bullseye',      table: 'hiring' },
  { id: 'finance',          label: 'Keuangan',           group: 'Operasional', icon: 'fa-wallet',        table: 'finance' },
  { id: 'sales',            label: 'Penjualan',          group: 'Operasional', icon: 'fa-chart-line',    table: 'sales' },
  { id: 'purchasing',       label: 'Pembelian',          group: 'Operasional', icon: 'fa-cart-shopping', table: 'purchasing' },
  { id: 'inventory',        label: 'Inventori',          group: 'Operasional', icon: 'fa-boxes-stacked', table: 'inventory' },
  { id: 'customers',        label: 'Pelanggan',          group: 'CRM',         icon: 'fa-address-book',  table: 'customers' },
  { id: 'leads',            label: 'Peluang Penjualan',  group: 'CRM',         icon: 'fa-filter-circle-dollar', table: 'leadsopportunities' },
  { id: 'tickets',          label: 'Tiket Bantuan',      group: 'CRM',         icon: 'fa-headset',       table: 'supporttickets' },
  { id: 'risk-register',    label: 'Daftar Risiko',      group: 'Risiko',      icon: 'fa-shield-halved', table: 'riskregister' },
  { id: 'risk-incidents',   label: 'Insiden Risiko',     group: 'Risiko',      icon: 'fa-bolt',          table: 'riskincidents' },
  { id: 'risk-mitigations', label: 'Tindakan Mitigasi',  group: 'Risiko',      icon: 'fa-list-check',    table: 'riskmitigationactions' },
  { id: 'risk-kri',         label: 'Pemantauan KRI',     group: 'Risiko',      icon: 'fa-gauge',         table: 'riskkrimonitoring' },
  { id: 'risk-audits',      label: 'Audit Kepatuhan',    group: 'Risiko',      icon: 'fa-clipboard-check', table: 'riskcomplianceaudits' },
  { id: 'analytics',        label: 'Analitik',           group: 'Analitik',    icon: 'fa-chart-bar' },
  { id: 'settings',         label: 'Pengaturan',         group: 'Sistem',      icon: 'fa-gear',          core: true },
];

const ERP_SUPABASE_TABLES = [
  { label: 'Inbox',                       table: 'inbox' },
  { label: 'Tasks',                       table: 'tasks' },
  { label: 'Projects',                    table: 'projects' },
  { label: 'Employees',                   table: 'employees' },
  { label: 'Attendance',                  table: 'attendance' },
  { label: 'Payroll',                     table: 'payroll' },
  { label: 'Hiring',                      table: 'hiring' },
  { label: 'Finance',                     table: 'finance' },
  { label: 'Sales',                       table: 'sales' },
  { label: 'Purchasing',                  table: 'purchasing' },
  { label: 'Inventory',                   table: 'inventory' },
  { label: 'CRM — Customers',             table: 'customers' },
  { label: 'CRM — Lead Opportunities',    table: 'leadsopportunities' },
  { label: 'CRM — Support Tickets',       table: 'supporttickets' },
  { label: 'Risk — Risk Register',        table: 'riskregister' },
  { label: 'Risk — Risk Incidents',       table: 'riskincidents' },
  { label: 'Risk — Mitigation Actions',   table: 'riskmitigationactions' },
  { label: 'Risk — KRI Monitoring',       table: 'riskkrimonitoring' },
  { label: 'Risk — Compliance Audits',    table: 'riskcomplianceaudits' },
];

function buildDefaultSettings() {
  const curUser = JSON.parse(localStorage.getItem('erp_user') || '{"name":"Administrator","email":"admin@erp.com"}');
  const fullPerm = () => buildErpFullPermissions();
  // allowMods: modul bisnis yang dikelola peran (Lihat/Buat/Ubah); extra: izin khusus per menu
  const rolePerm = (allowMods, extra = {}) => {
    const spec = {};
    allowMods.forEach(id => { spec[id] = ['view', 'create', 'edit']; });
    Object.keys(extra).forEach(id => { spec[id] = [...(spec[id] || []), ...extra[id]]; });
    return buildErpRolePermissions(spec);
  };

  return {
    company: {
      legalName: 'PT Nusantara ERP Indonesia',
      brandName: 'ERP System',
      logoDataUrl: '',
      address: 'Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan 12190',
      email: 'finance@nusantara-erp.co.id',
      phone: '+62 21 5091 8800',
      npwp: '01.234.567.8-012.000',
      multiCompanyEnabled: false,
      companies: [],
      branches: [
        { id: 'BR-01', code: 'JKT-HQ', name: 'Jakarta HQ', type: 'Kantor Pusat & Gudang', department: 'Executive, IT, Finance', city: 'Jakarta' },
        { id: 'BR-02', code: 'BDG-01', name: 'Bandung Office', type: 'Cabang & Gudang', department: 'Engineering, Product', city: 'Bandung' },
        { id: 'BR-03', code: 'SBY-01', name: 'Surabaya Branch', type: 'Cabang & Gudang', department: 'Sales, Operations', city: 'Surabaya' },
        { id: 'BR-04', code: 'MDN-01', name: 'Medan Branch', type: 'Cabang', department: 'Sales, Marketing', city: 'Medan' },
        { id: 'BR-05', code: 'TGR-01', name: 'Tangerang Hub', type: 'Gudang Utama', department: 'Operations, Logistics', city: 'Tangerang' },
      ],
    },
    localization: {
      baseCurrency: 'IDR',
      foreignCurrencies: [],
      language: 'id-ID',
      timezone: 'Asia/Jakarta',
      dateFormat: 'DD/MM/YYYY',
      numberFormat: 'id-ID',
      fiscalStartMonth: '01',
    },
    users: [
      { id: 'USR-01', name: curUser.name || 'Administrator', email: curUser.email || 'admin@erp.com', role: 'Super Admin', department: 'Executive', active: true, lastLogin: new Date().toISOString() },
      { id: 'USR-02', name: 'Rina Kusuma', email: 'rina.finance@nusantara-erp.co.id', role: 'Finance Manager', department: 'Finance', active: true, lastLogin: '2026-12-20T09:15:00Z' },
      { id: 'USR-03', name: 'Budi Santoso', email: 'budi.hr@nusantara-erp.co.id', role: 'HR Manager', department: 'Human Resources', active: true, lastLogin: '2026-12-20T08:40:00Z' },
      { id: 'USR-04', name: 'Dimas Pratama', email: 'dimas.ops@nusantara-erp.co.id', role: 'Operations Staff', department: 'Operations', active: true, lastLogin: '2026-12-19T16:22:00Z' },
    ],
    roles: [
      { id: 'ROLE-SA', name: 'Super Admin', system: true, permVersion: ERP_PERMISSION_VERSION, description: 'Akses penuh ke seluruh modul dan pengaturan sistem', permissions: fullPerm() },
      { id: 'ROLE-FIN', name: 'Finance Manager', system: false, permVersion: ERP_PERMISSION_VERSION, description: 'Pengelolaan keuangan, penjualan, CRM, pembelian, dan persetujuan anggaran', permissions: rolePerm(['finance', 'sales', 'customers', 'leads', 'purchasing', 'projects'], { inbox: ['approve'], analytics: ['export'] }) },
      { id: 'ROLE-HR', name: 'HR Manager', system: false, permVersion: ERP_PERMISSION_VERSION, description: 'Pengelolaan karyawan, absensi, penggajian, rekrutmen, dan akun pengguna', permissions: rolePerm(['employees', 'attendance', 'payroll', 'hiring'], { inbox: ['approve'], settings: ['users'] }) },
      { id: 'ROLE-OPS', name: 'Operations Staff', system: false, permVersion: ERP_PERMISSION_VERSION, description: 'Operasional gudang, inventaris, CRM, dan pemesanan barang', permissions: rolePerm(['inventory', 'purchasing', 'sales', 'customers', 'leads', 'tickets', 'projects']) },
    ],
    security: {
      minPasswordLength: 8,
      requireUppercase: true,
      requireNumber: true,
      requireSymbol: false,
      passwordExpiryDays: 90,
      require2FA: false,
      sessionTimeoutMinutes: 60,
      ipRestrictionEnabled: false,
      allowedIps: [],
      ssoEnabled: false,
      ssoProvider: 'Google Workspace',
      ssoEntityId: '',
      ssoLoginUrl: '',
    },
    moduleConfig: {
      finance: {
        ppnRate: 11,
        pph23Rate: 2,
        pphFinalRate: 0.5,
        taxInclusive: false,
        defaultPaymentTerm: 'NET 30',
        depreciationMethod: 'Straight Line',
        periodLockEnabled: false,
        periodLockDate: '2026-11-30',
        coa: [
          { code: '1100-CASH', name: 'Kas & Setara Kas', type: 'Aset', active: true },
          { code: '1200-AR',   name: 'Piutang Usaha', type: 'Aset', active: true },
          { code: '2100-AP',   name: 'Utang Usaha', type: 'Liabilitas', active: true },
          { code: '4100-REV',  name: 'Pendapatan Penjualan', type: 'Pendapatan', active: true },
          { code: '5100-COGS', name: 'Harga Pokok Penjualan (COGS)', type: 'Beban Pokok', active: true },
          { code: '6100-PAY',  name: 'Beban Gaji & Tunjangan', type: 'Beban Operasional', active: true },
          { code: '6200-RENT', name: 'Beban Sewa & Utilitas', type: 'Beban Operasional', active: true },
          { code: '6300-MKT',  name: 'Beban Pemasaran', type: 'Beban Operasional', active: true },
        ],
      },
      salesPurchasing: {
        maxStaffDiscountPct: 10,
        approvalAboveDiscountPct: 15,
        allowStackedDiscount: false,
        defaultPricelist: 'Korporat',
        pricelistTiers: [
          { name: 'Retail', marginPct: 35, maxDiscountPct: 5 },
          { name: 'Grosir', marginPct: 22, maxDiscountPct: 12 },
          { name: 'Korporat', marginPct: 18, maxDiscountPct: 15 },
        ],
        goodsReceiptTolerancePct: 5,
        allowPartialReceipt: true,
        defaultSalesTerm: 'NET 30',
        defaultPurchaseTerm: 'NET 30',
      },
      inventory: {
        valuationMethod: 'FIFO',
        trackSerialBatch: true,
        trackExpiryDate: false,
        defaultReorderPoint: 20,
        safetyStockPct: 15,
        racks: [
          { code: 'JKT-A1', branch: 'Jakarta HQ', zone: 'Zona A - Utama', capacity: 1200 },
          { code: 'BDG-B1', branch: 'Bandung Office', zone: 'Zona B - Elektronika', capacity: 800 },
          { code: 'SBY-C1', branch: 'Surabaya Branch', zone: 'Zona C - Distribusi', capacity: 1000 },
          { code: 'TGR-D1', branch: 'Tangerang Hub', zone: 'Zona D - Bulk Storage', capacity: 2500 },
        ],
      },
      hrPayroll: {
        components: ['Gaji Pokok', 'Tunjangan Jabatan', 'Tunjangan Transport', 'Lembur', 'Bonus Kinerja'],
        shiftStart: '08:00',
        shiftEnd: '17:00',
        lateGraceMinutes: 15,
        workDaysPerWeek: 5,
        overtimeFirstHourRate: 1.5,
        overtimeNextHourRate: 2.0,
        maxOvertimeHoursWeek: 18,
        annualLeaveDays: 12,
        sickLeaveDays: 14,
        maxCarryoverDays: 5,
        pph21Method: 'TER (PP 58/2023)',
        bpjsKesCompanyPct: 4,
        bpjsKesEmpPct: 1,
        bpjsTkCompanyPct: 5.7,
        bpjsTkEmpPct: 2,
      },
    },
    documents: {
      sequences: [
        { key: 'invoice', label: 'Invoice Penjualan', prefix: 'INV', dateToken: 'YYYYMM', separator: '/', resetPeriod: 'Bulanan', digits: 4, nextNum: 128 },
        { key: 'po',      label: 'Purchase Order (PO)', prefix: 'PO', dateToken: 'YYYYMM', separator: '-', resetPeriod: 'Bulanan', digits: 4, nextNum: 54 },
        { key: 'sj',      label: 'Surat Jalan', prefix: 'SJ', dateToken: 'YYMM', separator: '/', resetPeriod: 'Bulanan', digits: 4, nextNum: 89 },
        { key: 'jurnal',  label: 'Jurnal Akuntansi', prefix: 'JRN', dateToken: 'YYYY', separator: '-', resetPeriod: 'Tahunan', digits: 5, nextNum: 412 },
        { key: 'sku',     label: 'Kode Barang (SKU)', prefix: 'SKU', dateToken: 'NONE', separator: '-', resetPeriod: 'Tidak Reset', digits: 5, nextNum: 1045 },
      ],
      pdf: {
        letterhead: 'PT NUSANTARA ERP INDONESIA\nJl. Jend. Sudirman Kav. 52-53, Jakarta Selatan | NPWP: 01.234.567.8-012.000',
        showLogo: true,
        layout: 'Modern',
        signatures: 'Disiapkan Oleh, Disetujui Oleh, Penerima',
        terms: 'Pembayaran dilakukan melalui transfer bank ke rekening resmi perusahaan sebelum tanggal jatuh tempo. Barang yang sudah diterima tidak dapat dikembalikan tanpa persetujuan tertulis.',
      },
      commTemplates: {
        invoice: {
          label: 'Tagihan (Invoice)',
          subject: 'Invoice {{nomor_invoice}} dari {{nama_perusahaan}}',
          body: 'Yth. {{nama_klien}},\n\nBerikut kami sampaikan tagihan {{nomor_invoice}} sebesar {{total_tagihan}} dengan jatuh tempo pada {{tanggal_jatuh_tempo}}.\n\nMohon melakukan pembayaran sebelum tanggal jatuh tempo. Terima kasih atas kerja sama Anda.\n\nSalam,\n{{nama_perusahaan}}',
        },
        reminder: {
          label: 'Pengingat Jatuh Tempo',
          subject: 'Pengingat Pembayaran Invoice {{nomor_invoice}}',
          body: 'Halo {{nama_klien}},\n\nKami mengingatkan bahwa invoice {{nomor_invoice}} senilai {{total_tagihan}} akan jatuh tempo pada {{tanggal_jatuh_tempo}}.\n\nAbaikan pesan ini apabila Anda telah menyelesaikan pembayaran.\n\nHormat kami,\n{{nama_perusahaan}}',
        },
        order: {
          label: 'Konfirmasi Pesanan',
          subject: 'Konfirmasi Pesanan {{nomor_pesanan}} - {{nama_perusahaan}}',
          body: 'Yth. {{nama_klien}},\n\nPesanan Anda dengan nomor {{nomor_pesanan}} senilai {{total_tagihan}} telah kami konfirmasi dan sedang diproses oleh tim gudang kami.\n\nTerima kasih,\n{{nama_perusahaan}}',
        },
      },
    },
    workflow: {
      approvals: [
        { id: 'APR-01', docType: 'Purchase Order', department: 'Semua Departemen', minAmount: 0, maxAmount: 25000000, level: 1, approver: 'Finance Manager' },
        { id: 'APR-02', docType: 'Purchase Order', department: 'Semua Departemen', minAmount: 25000001, maxAmount: 250000000, level: 2, approver: 'Super Admin' },
        { id: 'APR-03', docType: 'Penggajian (Payroll)', department: 'Human Resources', minAmount: 0, maxAmount: 999999999, level: 1, approver: 'HR Manager → Finance Manager' },
        { id: 'APR-04', docType: 'Transaksi Keuangan', department: 'Finance', minAmount: 50000000, maxAmount: 999999999, level: 1, approver: 'Super Admin' },
      ],
      notifications: {
        pendingApproval: { inApp: true, email: true },
        lowStock:        { inApp: true, email: true },
        overdueInvoice:  { inApp: true, email: true },
        payrollRun:      { inApp: true, email: false },
      },
      scheduledJobs: [
        { id: 'JOB-01', name: 'Kirim Laporan Keuangan Mingguan', frequency: 'Mingguan', time: '08:00', enabled: true, lastRun: '2026-12-14 08:00' },
        { id: 'JOB-02', name: 'Pembaruan Kurs Mata Uang Asing', frequency: 'Harian', time: '07:30', enabled: false, lastRun: 'Belum pernah' },
        { id: 'JOB-03', name: 'Pengingat Invoice Jatuh Tempo', frequency: 'Harian', time: '09:00', enabled: true, lastRun: '2026-12-21 09:00' },
        { id: 'JOB-04', name: 'Snapshot Cadangan Pengaturan', frequency: 'Bulanan', time: '23:00', enabled: true, lastRun: '2026-12-01 23:00' },
      ],
    },
    integrations: {
      apiKeys: [],
      webhooks: [],
      connectors: [
        { id: 'marketplace', name: 'Marketplace', subtitle: 'Tokopedia / Shopee / Lazada', icon: 'fa-store', enabled: false, endpoint: '', accountId: '' },
        { id: 'payment',     name: 'Payment Gateway', subtitle: 'Midtrans / Xendit / QRIS', icon: 'fa-credit-card', enabled: false, endpoint: '', accountId: '' },
        { id: 'bank',        name: 'Integrasi Bank', subtitle: 'Mutasi otomatis BCA / Mandiri', icon: 'fa-building-columns', enabled: false, endpoint: '', accountId: '' },
        { id: 'pos',         name: 'Point of Sale (POS)', subtitle: 'Sinkronisasi transaksi kasir', icon: 'fa-cash-register', enabled: false, endpoint: '', accountId: '' },
        { id: 'shipping',    name: 'Ekspedisi & Logistik', subtitle: 'JNE / SiCepat / Resi otomatis', icon: 'fa-truck-fast', enabled: false, endpoint: '', accountId: '' },
        { id: 'tax',         name: 'Aplikasi Pajak', subtitle: 'e-Faktur / CoreTax DJP', icon: 'fa-file-shield', enabled: false, endpoint: '', accountId: '' },
      ],
      backup: {
        autoBackup: true,
        frequency: 'Mingguan',
        retentionYears: 5,
        auditRetentionDays: 365,
        lastBackup: '2026-12-20 23:00',
      },
    },
    modules: {
      dashboard: true, tasks: true, inbox: true, calendar: true, projects: true, employees: true, attendance: true,
      payroll: true, hiring: true, finance: true, sales: true, purchasing: true, inventory: true,
      customers: true, leads: true, tickets: true,
      'risk-register': true, 'risk-incidents': true, 'risk-mitigations': true, 'risk-kri': true, 'risk-audits': true,
      analytics: true,
    },
    subscription: {
      planName: 'Enterprise Workspace',
      status: 'Aktif',
      validUntil: '2027-12-31',
      maxUsers: 25,
      storageUsedGb: 3.4,
      storageQuotaGb: 50,
    },
    auditLogs: [
      { id: 'AUD-INIT', timestamp: new Date().toISOString(), user: curUser.name || 'Administrator', role: 'Super Admin', module: 'Settings', action: 'Inisialisasi', detail: 'Konfigurasi default sistem ERP dimuat.' },
    ],
    techLogs: [],
  };
}

// Deep merge default + stored so newly added keys always exist
function mergeDeep(target, source) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) return target;
  const out = Array.isArray(target) ? target.slice() : { ...target };
  Object.keys(source).forEach(k => {
    const sv = source[k];
    const tv = out[k];
    if (sv && typeof sv === 'object' && !Array.isArray(sv) && tv && typeof tv === 'object' && !Array.isArray(tv)) {
      out[k] = mergeDeep(tv, sv);
    } else if (sv !== undefined) {
      out[k] = sv;
    }
  });
  return out;
}

// ============================================================
// STATE MANAGEMENT
// ============================================================
let stData = null;
let activeCategory = 'company';
let activeModuleTab = 'finance';
let activeCommTab = 'invoice';
let selectedRoleId = 'ROLE-SA';
let stAllowedCats = null; // null = seluruh kategori (Super Admin); Set = kategori yang diizinkan RBAC
let revealedApiKeyIds = new Set();
let syncStatusRows = [];
let pendingCsvImport = null;
let currentModalSubmitHandler = null;
let stUserAvatarMap = {}; // { emailLower: { avatarUrl, displayName } }
let stDiscoveredUsers = []; // Akun terdaftar yang ditemukan dari user_profiles / auth.users RPC

async function loadUserAvatarsFromSupabase() {
  try {
    if (typeof db === 'undefined' || !isSupabaseConfigured()) return;
    const map = {};
    const discoveredByEmail = {};

    // 1. Ambil seluruh profil pengguna yang pernah login / mendaftar di user_profiles
    const { data, error } = await db
      .from('user_profiles')
      .select('user_key,auth_user_id,work_email,display_name,legal_name,avatar_thumb_url,avatar_url,updated_at');
    if (!error && Array.isArray(data)) {
      data.forEach(r => {
        const k = String(r.work_email || r.user_key || '').trim().toLowerCase();
        if (!k || !k.includes('@')) return;
        const disp = String(r.display_name || r.legal_name || k.split('@')[0]).trim();
        map[k] = {
          avatarUrl: r.avatar_thumb_url || r.avatar_url || '',
          displayName: disp,
        };
        discoveredByEmail[k] = {
          email: k,
          name: disp,
          avatarUrl: r.avatar_thumb_url || r.avatar_url || '',
          lastLogin: r.updated_at || new Date().toISOString(),
        };
      });
    }

    // 2. Jika RPC list_registered_users() terpasang (dari sql/auto_register_users.sql),
    //    ambil juga akun baru di auth.users bahkan sebelum mereka login pertama kali
    try {
      const { data: rpcUsers, error: rpcErr } = await db.rpc('list_registered_users');
      if (!rpcErr && Array.isArray(rpcUsers)) {
        rpcUsers.forEach(u => {
          const k = String(u.email || '').trim().toLowerCase();
          if (!k || !k.includes('@')) return;
          const disp = String(u.full_name || k.split('@')[0]).trim();
          if (!discoveredByEmail[k]) {
            discoveredByEmail[k] = {
              email: k,
              name: disp,
              avatarUrl: '',
              lastLogin: u.last_sign_in_at || u.created_at || new Date().toISOString(),
            };
          } else if (!discoveredByEmail[k].name) {
            discoveredByEmail[k].name = disp;
          }
        });
      }
    } catch {}

    stUserAvatarMap = map;
    stDiscoveredUsers = Object.values(discoveredByEmail);
  } catch {}
}

function isSuperAdminRoleObj(roleObj) {
  if (!roleObj) return false;
  const n = String(roleObj.name || '').trim().toLowerCase();
  return roleObj.id === 'ROLE-SA' || roleObj.system === true || n === 'super admin';
}

function enforceSuperAdminFullAccess(roles) {
  if (!Array.isArray(roles)) return;
  roles.forEach(r => {
    if (!isSuperAdminRoleObj(r)) {
      // Migrasikan peran lama (matriks seragam) ke skema hak akses per menu
      normalizeErpRolePermissions(r);
      return;
    }
    r.system = true;
    r.permissions = buildErpFullPermissions();
    r.permVersion = ERP_PERMISSION_VERSION;
  });
}

function loadSettingsState() {
  const defaults = buildDefaultSettings();
  const saved = getErpSettings();
  stData = mergeDeep(defaults, saved);
  // Pastikan peran Super Admin selalu otomatis memiliki akses penuh pada seluruh modul aktif
  enforceSuperAdminFullAccess(stData.roles);
  // Hapus key appearance lama dari pengaturan global agar tidak memengaruhi user lain
  if ('appearance' in stData) delete stData.appearance;
  // Bersihkan seluruh log aktivitas lama yang terkait perubahan tema/tampilan client
  if (Array.isArray(stData.auditLogs) && typeof isClientAppearanceAuditLog === 'function') {
    stData.auditLogs = stData.auditLogs.filter(log => !isClientAppearanceAuditLog(log));
  }
  // Pastikan user yang sedang login & seluruh akun terdaftar (user_profiles / auth.users) muncul di Manajemen Akun Pengguna
  const curUser = JSON.parse(localStorage.getItem('erp_user') || '{}');
  const curRole = typeof getCurrentUserRole === 'function' ? getCurrentUserRole() : 'Operations Staff';
  const curIsPrivileged = isAdminRole(curRole) || hasErpPermission('settings', 'users');
  let usersChanged = false;

  if (curUser.email && !stData.users.some(u => String(u.email || '').trim().toLowerCase() === String(curUser.email).trim().toLowerCase())) {
    const isAdminCur = isAdminRole(curRole);
    stData.users.unshift({
      id: 'USR-CUR',
      name: curUser.name || curUser.email.split('@')[0],
      email: curUser.email,
      role: curRole || 'Operations Staff',
      department: isAdminCur ? 'Executive' : (curRole === 'HR Manager' ? 'Human Resources' : 'Operations'),
      active: true,
      lastLogin: new Date().toISOString(),
    });
    usersChanged = true;
  }

  // Gabungkan semua pendaftar baru yang ditemukan dari Supabase (peran default: Operations Staff)
  if (Array.isArray(stDiscoveredUsers) && stDiscoveredUsers.length) {
    stDiscoveredUsers.forEach(du => {
      const emailLower = String(du.email || '').trim().toLowerCase();
      if (!emailLower) return;
      const existing = stData.users.find(u => String(u.email || '').trim().toLowerCase() === emailLower);
      if (!existing) {
        const isBootAdmin = typeof ERP_BOOTSTRAP_ADMINS !== 'undefined' && ERP_BOOTSTRAP_ADMINS.includes(emailLower);
        stData.users.push({
          id: 'USR-' + Math.abs(emailLower.split('').reduce((h, c) => ((h << 5) - h) + c.charCodeAt(0), 0)).toString(36).toUpperCase().slice(0, 6),
          name: du.name || emailLower.split('@')[0],
          email: emailLower,
          role: isBootAdmin ? 'Super Admin' : 'Operations Staff',
          department: isBootAdmin ? 'Executive' : 'Operations',
          active: true,
          avatarUrl: du.avatarUrl || '',
          lastLogin: du.lastLogin || new Date().toISOString(),
        });
        usersChanged = true;
      } else if (du.name && (!existing.name || existing.name === existing.email)) {
        existing.name = du.name;
        usersChanged = true;
      }
    });
  }

  if (curIsPrivileged || usersChanged) {
    saveErpSettings(stData);
  }
}

function persistSettings(moduleName, action, detail) {
  const ok = saveErpSettings(stData);
  if (!ok) {
    showToast('Gagal menyimpan pengaturan ke penyimpanan lokal.', 'error');
    return false;
  }
  appendAuditLog(moduleName, action, detail);
  // Sinkronkan auditLogs di memory
  const fresh = getErpSettings();
  if (Array.isArray(fresh.auditLogs)) stData.auditLogs = fresh.auditLogs;
  settingsFullTextCache = null;
  clearSettingsDirty();
  if (typeof renderSidebar === 'function') renderSidebar();
  return true;
}

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatIsoShort(iso) {
  if (!iso || iso === 'Belum pernah') return iso || '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso);
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// ============================================================
// MODAL HELPERS
// ============================================================
function openStModal(title, bodyHtml, onSubmit, submitLabel = 'Simpan') {
  document.getElementById('st-modal-title').textContent = title;
  document.getElementById('st-modal-body').innerHTML = bodyHtml;
  document.getElementById('st-modal-submit').innerHTML = `<i class="fa-solid fa-check"></i> ${submitLabel}`;
  document.getElementById('st-modal-submit').className = 'btn btn-primary';
  currentModalSubmitHandler = onSubmit;
  const ov = document.getElementById('st-modal-overlay');
  ov.classList.add('open');
  ov.setAttribute('aria-hidden', 'false');
  if (typeof applyErpLanguageToDom === 'function') applyErpLanguageToDom();
}

function closeStModal() {
  const ov = document.getElementById('st-modal-overlay');
  ov.classList.remove('open');
  ov.setAttribute('aria-hidden', 'true');
  currentModalSubmitHandler = null;
}

function setFieldInvalid(el, msg) {
  if (!el) return;
  el.classList.add('is-invalid');
  const errEl = el.parentElement?.querySelector('.st-err');
  if (errEl) {
    errEl.textContent = msg;
    errEl.classList.add('visible');
  }
}

function clearValidation(root) {
  root.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
  root.querySelectorAll('.st-err.visible').forEach(el => el.classList.remove('visible'));
}

// ============================================================
// PELACAK PERUBAHAN BELUM TERSIMPAN & POPUP PERINGATAN
// ============================================================
const stDirtyForms = new Set();
let stClientDirty = false;
let _stPendingNavAction = null;

function isSettingsDirty() {
  return stClientDirty || stDirtyForms.size > 0;
}

function clearSettingsDirty() {
  stDirtyForms.clear();
  stClientDirty = false;
}

function ensureUnsavedModal() {
  let ov = document.getElementById('st-unsaved-overlay');
  if (ov) return ov;
  ov = document.createElement('div');
  ov.className = 'modal-overlay';
  ov.id = 'st-unsaved-overlay';
  ov.setAttribute('aria-hidden', 'true');
  ov.innerHTML = `
    <div class="modal st-modal" style="max-width:440px;">
      <div class="modal-header">
        <h3 class="modal-title"><i class="fa-solid fa-triangle-exclamation" style="color:var(--warning);margin-right:6px;"></i>Perubahan Belum Disimpan</h3>
        <button type="button" class="modal-close" id="st-unsaved-close" title="Tutup" aria-label="Tutup">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div class="modal-body" style="padding:18px 20px;font-size:0.9rem;line-height:1.55;color:var(--text-secondary);">
        <p style="margin:0 0 10px;">Anda memiliki perubahan pengaturan yang belum disimpan. Simpan perubahan sebelum meninggalkan halaman ini?</p>
        <div id="st-unsaved-list-wrap" style="padding:10px 12px;border-radius:var(--radius-sm);background:var(--bg-subtle, var(--bg-app));border:1px solid var(--border);font-size:0.8rem;">
          <div style="font-weight:700;color:var(--text-primary);margin-bottom:6px;font-size:0.76rem;text-transform:uppercase;letter-spacing:0.04em;">Pengaturan yang belum disimpan:</div>
          <ul id="st-unsaved-list" style="margin:0;padding-left:18px;color:var(--text-primary);display:flex;flex-direction:column;gap:4px;"></ul>
        </div>
      </div>
      <div class="modal-footer" style="display:flex;justify-content:flex-end;gap:10px;padding:14px 20px;border-top:1px solid var(--border);">
        <button type="button" class="btn btn-secondary" id="st-unsaved-discard">Batal</button>
        <button type="button" class="btn btn-primary" id="st-unsaved-save">Simpan</button>
      </div>
    </div>
  `;
  document.body.appendChild(ov);

  const closeOnly = () => {
    ov.classList.remove('open');
    ov.setAttribute('aria-hidden', 'true');
    _stPendingNavAction = null;
  };

  ov.querySelector('#st-unsaved-close')?.addEventListener('click', closeOnly);
  ov.addEventListener('click', (e) => {
    if (e.target === ov) closeOnly();
  });

  // Tombol "Batal": buang perubahan yang belum disimpan (pulihkan pratinjau client jika ada) & lanjut navigasi
  ov.querySelector('#st-unsaved-discard')?.addEventListener('click', () => {
    const nextAction = _stPendingNavAction;
    if (activeCategory === 'client' && typeof getClientAppearancePrefs === 'function') {
      applyAppearanceSettings(getClientAppearancePrefs());
    }
    clearSettingsDirty();
    closeOnly();
    if (typeof nextAction === 'function') nextAction();
  });

  // Tombol "Simpan": jalankan simpan pada form aktif lalu lanjut navigasi bila berhasil
  ov.querySelector('#st-unsaved-save')?.addEventListener('click', () => {
    const nextAction = _stPendingNavAction;
    const panel = document.getElementById('settings-panel');
    let submitted = false;
    if (panel) {
      const formIds = Array.from(stDirtyForms);
      const targetForms = formIds.length
        ? formIds.map(id => document.getElementById(id)).filter(Boolean)
        : Array.from(panel.querySelectorAll('form'));
      if (stClientDirty) {
        const clientForm = document.getElementById('form-client-appearance');
        if (clientForm && !targetForms.includes(clientForm)) targetForms.push(clientForm);
      }
      targetForms.forEach(form => {
        submitted = true;
        if (typeof form.requestSubmit === 'function') form.requestSubmit();
        else form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });
    }
    closeOnly();
    if (!submitted) {
      clearSettingsDirty();
      if (typeof nextAction === 'function') nextAction();
      return;
    }
    // Beri sedikit jeda agar handler simpan selesai memvalidasi & memperbarui state
    setTimeout(() => {
      if (!isSettingsDirty() && typeof nextAction === 'function') {
        nextAction();
      }
    }, 60);
  });

  return ov;
}

function getUnsavedSettingLabels() {
  const labels = [];
  const seen = new Set();
  const addLabel = (txt) => {
    const clean = String(txt || '').replace(/\s+/g, ' ').trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      labels.push(clean);
    }
  };

  if (stClientDirty) {
    addLabel('Preferensi Client (Bahasa, Jam/Tanggal, atau Tampilan)');
  }

  stDirtyForms.forEach(formId => {
    const form = document.getElementById(formId);
    let title = form?.querySelector('.st-card-title-wrap h3, h3')?.textContent || '';
    title = title.replace(/\s+/g, ' ').trim();
    if (formId === 'form-rbac-matrix') {
      const roleObj = stData?.roles?.find(r => r.id === selectedRoleId);
      const roleSuffix = roleObj ? ` — ${roleObj.name}` : '';
      addLabel((title || 'Peran & Matriks Hak Akses (RBAC)') + roleSuffix);
    } else if (title) {
      addLabel(title);
    } else {
      addLabel(formId);
    }
  });

  if (!labels.length) addLabel('Pengaturan aktif');
  return labels;
}

function openUnsavedModal(nextAction) {
  _stPendingNavAction = nextAction;
  const ov = ensureUnsavedModal();
  const listEl = ov.querySelector('#st-unsaved-list');
  if (listEl) {
    const items = getUnsavedSettingLabels();
    listEl.innerHTML = items.map(item => `<li><strong>${esc(item)}</strong></li>`).join('');
  }
  ov.classList.add('open');
  ov.setAttribute('aria-hidden', 'false');
  if (typeof applyErpLanguageToDom === 'function') applyErpLanguageToDom();
}

function requestSettingsNavigation(nextAction) {
  if (!isSettingsDirty()) {
    if (typeof nextAction === 'function') nextAction();
    return;
  }
  openUnsavedModal(nextAction);
}

// ============================================================
// CATEGORY RENDERING ROUTER
// ============================================================
function switchCategory(cat) {
  clearSettingsDirty();
  activeCategory = cat;
  document.querySelectorAll('.st-nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cat === cat);
  });
  renderActiveCategory();
}

function renderActiveCategory() {
  const panel = document.getElementById('settings-panel');
  if (!panel) return;
  switch (activeCategory) {
    case 'company':      panel.innerHTML = renderCatCompany(); bindCatCompany(); break;
    case 'profile':      panel.innerHTML = typeof renderCatProfile === 'function' ? renderCatProfile() : ''; if (typeof bindCatProfile === 'function') bindCatProfile(); break;
    case 'client':       panel.innerHTML = renderCatClient(); bindCatClient(); break;
    case 'users':        panel.innerHTML = renderCatUsers(); bindCatUsers(); break;
    case 'modules':      panel.innerHTML = renderCatModules(); bindCatModules(); break;
    case 'documents':    panel.innerHTML = renderCatDocuments(); bindCatDocuments(); break;
    case 'workflow':     panel.innerHTML = renderCatWorkflow(); bindCatWorkflow(); break;
    case 'integrations': panel.innerHTML = renderCatIntegrations(); bindCatIntegrations(); break;
    case 'system':       panel.innerHTML = renderCatSystem(); bindCatSystem(); break;
    default:             panel.innerHTML = renderCatCompany(); bindCatCompany(); break;
  }
}

// ============================================================
// KATEGORI 1: PROFIL PERUSAHAAN & KONFIGURASI UMUM
// ============================================================
function renderCatCompany() {
  const c = stData.company;
  const l = stData.localization;
  const logoSrc = c.logoDataUrl || 'assets/logo.png';

  const branchRows = c.branches.map((b, i) => `
    <tr>
      <td><span class="st-mono-code">${esc(b.code)}</span></td>
      <td><strong>${esc(b.name)}</strong><br><small class="text-muted">${esc(b.city)}</small></td>
      <td>${esc(b.type)}</td>
      <td>${esc(b.department)}</td>
      <td>
        <div class="st-actions-cell">
          <button type="button" class="st-icon-btn" data-edit-branch="${i}" title="Edit Cabang"><i class="fa-solid fa-pen"></i></button>
          <button type="button" class="st-icon-btn danger" data-del-branch="${i}" title="Hapus Cabang"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');

  const multiCompRows = c.companies.map((mc, i) => `
    <tr>
      <td><strong>${esc(mc.name)}</strong></td>
      <td><span class="st-mono-code">${esc(mc.npwp)}</span></td>
      <td>${esc(mc.currency)}</td>
      <td>
        <button type="button" class="st-icon-btn danger" data-del-company="${i}" title="Hapus Entitas"><i class="fa-solid fa-trash"></i></button>
      </td>
    </tr>
  `).join('');

  const fxRows = l.foreignCurrencies.map((fx, i) => `
    <tr>
      <td><span class="st-mono-code">${esc(fx.code)}</span></td>
      <td>${esc(fx.name)}</td>
      <td><strong>${Number(fx.rate).toLocaleString('id-ID')} ${esc(l.baseCurrency)}</strong></td>
      <td>
        <div class="st-actions-cell">
          <button type="button" class="st-icon-btn" data-edit-fx="${i}" title="Edit Kurs"><i class="fa-solid fa-pen"></i></button>
          <button type="button" class="st-icon-btn danger" data-del-fx="${i}" title="Hapus Mata Uang"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');

  return `
    <div class="st-cat-banner">
      <div>
        <h2>Profil Perusahaan &amp; Konfigurasi Umum</h2>
        <p>Identitas legal, struktur cabang/gudang, mata uang &amp; tahun buku, serta preferensi antarmuka.</p>
      </div>
    </div>

    <!-- 1A. Data Entitas -->
    <form class="st-card" id="form-company-entity" novalidate>
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-building"></i> Data Entitas Perusahaan</h3>
          <p>Informasi resmi perusahaan untuk sidebar, laporan, dan kop dokumen.</p>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-logo-uploader">
          <div class="st-logo-preview"><img id="st-logo-preview-img" src="${logoSrc}" alt="Logo Perusahaan"></div>
          <div class="st-logo-meta">
            <strong>Logo Perusahaan</strong>
            <small>Format PNG/JPG/SVG, maks. 1 MB. Akan langsung tampil di sidebar &amp; template cetak.</small>
          </div>
          <div class="st-logo-btns">
            <input type="file" id="st-logo-input" accept="image/png,image/jpeg,image/svg+xml" style="display:none;">
            <button type="button" class="btn btn-secondary btn-sm" id="st-logo-upload-btn" title="Unggah Logo Baru">
              <i class="fa-solid fa-upload"></i> Unggah
            </button>
            ${c.logoDataUrl ? `<button type="button" class="st-icon-btn danger" id="st-logo-reset-btn" title="Kembalikan Logo Default"><i class="fa-solid fa-rotate-left"></i></button>` : ''}
          </div>
        </div>

        <div class="st-grid-2">
          <div class="st-field">
            <label for="st-legal-name">Nama Legal Perusahaan <span class="req">*</span></label>
            <input type="text" id="st-legal-name" class="form-control" value="${esc(c.legalName)}" required>
            <span class="st-err">Nama legal wajib diisi.</span>
          </div>
          <div class="st-field">
            <label for="st-brand-name">Nama Tampilan Sidebar <span class="req">*</span></label>
            <input type="text" id="st-brand-name" class="form-control" value="${esc(c.brandName)}" required>
            <span class="st-err">Nama tampilan wajib diisi.</span>
          </div>
          <div class="st-field">
            <label for="st-npwp">NPWP / ID Pajak <span class="req">*</span></label>
            <input type="text" id="st-npwp" class="form-control" value="${esc(c.npwp)}" placeholder="01.234.567.8-012.000" required>
            <span class="st-err">Format NPWP/ID pajak tidak valid (min. 15 karakter).</span>
          </div>
          <div class="st-field">
            <label for="st-email">Email Resmi <span class="req">*</span></label>
            <input type="email" id="st-email" class="form-control" value="${esc(c.email)}" required>
            <span class="st-err">Masukkan alamat email yang valid.</span>
          </div>
          <div class="st-field">
            <label for="st-phone">Nomor Telepon</label>
            <input type="text" id="st-phone" class="form-control" value="${esc(c.phone)}">
            <span class="st-err"></span>
          </div>
          <div class="st-field">
            <label for="st-address">Alamat Kantor Pusat <span class="req">*</span></label>
            <input type="text" id="st-address" class="form-control" value="${esc(c.address)}" required>
            <span class="st-err">Alamat wajib diisi.</span>
          </div>
        </div>
      </div>
      <div class="st-card-footer">
        <span class="st-save-hint">Perubahan nama &amp; logo langsung diperbarui di sidebar.</span>
        <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
      </div>
    </form>

    <!-- 1B. Manajemen Cabang / Gudang / Departemen & Multi-Company Opsional -->
    <div class="st-card">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-sitemap"></i> Cabang, Gudang &amp; Departemen</h3>
          <p>Unit operasional yang digunakan di modul Karyawan, Inventaris, Penjualan, dan Proyek.</p>
        </div>
        <div class="st-card-actions">
          <button type="button" class="btn btn-primary btn-sm" id="st-add-branch-btn" title="Tambah Cabang atau Gudang">
            <i class="fa-solid fa-plus"></i> Tambah Unit
          </button>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-table-wrap">
          <table class="st-table">
            <thead>
              <tr><th>Kode</th><th>Nama &amp; Kota</th><th>Jenis</th><th>Departemen</th><th style="width:90px">Aksi</th></tr>
            </thead>
            <tbody>${branchRows}</tbody>
          </table>
        </div>

        <!-- Opsional Multi-Company (Tersembunyi hingga diaktifkan) -->
        <div class="st-switch-row" style="margin-top:16px;">
          <div class="st-switch-info">
            <strong>Mode Multi-Company (Opsional)</strong>
            <small>Aktifkan jika grup perusahaan mengelola lebih dari satu entitas legal/NPWP dalam satu ERP.</small>
          </div>
          <label class="st-switch" title="Aktifkan Multi-Company">
            <input type="checkbox" id="st-multi-company-toggle" ${c.multiCompanyEnabled ? 'checked' : ''}>
            <span class="st-switch-track"></span>
          </label>
        </div>

        <div class="st-optional-box ${c.multiCompanyEnabled ? '' : 'is-hidden'}" id="st-multi-company-box">
          <div class="st-toolbar">
            <strong>Daftar Entitas Anak / Perusahaan Tambahan (${c.companies.length})</strong>
            <button type="button" class="btn btn-secondary btn-sm" id="st-add-company-btn">
              <i class="fa-solid fa-plus"></i> Tambah Entitas
            </button>
          </div>
          ${c.companies.length ? `
            <div class="st-table-wrap">
              <table class="st-table">
                <thead><tr><th>Nama Entitas</th><th>NPWP</th><th>Mata Uang</th><th style="width:60px">Aksi</th></tr></thead>
                <tbody>${multiCompRows}</tbody>
              </table>
            </div>
          ` : `<p class="text-muted" style="font-size:0.8rem;">Belum ada entitas tambahan terdaftar.</p>`}
        </div>
      </div>
    </div>

    <!-- 1C. Lokalisasi & Finansial Dasar -->
    <form class="st-card" id="form-localization" novalidate>
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-globe"></i> Lokalisasi &amp; Finansial Dasar</h3>
          <p>Mata uang utama, daftar kurs asing, bahasa, zona waktu, format angka, dan periode tahun buku.</p>
        </div>
        <div class="st-card-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="st-add-fx-btn" title="Tambah Mata Uang Asing">
            <i class="fa-solid fa-coins"></i> Tambah Kurs Asing
          </button>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-grid-3">
          <div class="st-field">
            <label for="st-base-curr">Mata Uang Utama</label>
            <select id="st-base-curr" class="form-control">
              ${['IDR', 'USD', 'SGD', 'EUR', 'MYR'].map(cur => `<option value="${cur}" ${l.baseCurrency === cur ? 'selected' : ''}>${cur}</option>`).join('')}
            </select>
          </div>
          <div class="st-field">
            <label for="st-lang">Bahasa Antarmuka</label>
            <select id="st-lang" class="form-control">
              <option value="id-ID" ${l.language === 'id-ID' ? 'selected' : ''}>Bahasa Indonesia (id-ID)</option>
              <option value="en-US" ${l.language === 'en-US' ? 'selected' : ''}>English (en-US)</option>
            </select>
          </div>
          <div class="st-field">
            <label for="st-tz">Zona Waktu</label>
            <select id="st-tz" class="form-control">
              <option value="Asia/Jakarta" ${l.timezone === 'Asia/Jakarta' ? 'selected' : ''}>WIB — Asia/Jakarta (UTC+7)</option>
              <option value="Asia/Makassar" ${l.timezone === 'Asia/Makassar' ? 'selected' : ''}>WITA — Asia/Makassar (UTC+8)</option>
              <option value="Asia/Jayapura" ${l.timezone === 'Asia/Jayapura' ? 'selected' : ''}>WIT — Asia/Jayapura (UTC+9)</option>
            </select>
          </div>
          <div class="st-field">
            <label for="st-date-fmt">Format Tanggal</label>
            <select id="st-date-fmt" class="form-control">
              <option value="DD/MM/YYYY" ${l.dateFormat === 'DD/MM/YYYY' ? 'selected' : ''}>DD/MM/YYYY (21/12/2026)</option>
              <option value="DD MMM YYYY" ${l.dateFormat === 'DD MMM YYYY' ? 'selected' : ''}>DD MMM YYYY (21 Des 2026)</option>
              <option value="YYYY-MM-DD" ${l.dateFormat === 'YYYY-MM-DD' ? 'selected' : ''}>YYYY-MM-DD (2026-12-21)</option>
            </select>
          </div>
          <div class="st-field">
            <label for="st-num-fmt">Format Angka</label>
            <select id="st-num-fmt" class="form-control">
              <option value="id-ID" ${l.numberFormat === 'id-ID' ? 'selected' : ''}>1.250.000,00 (Indonesia/Eropa)</option>
              <option value="en-US" ${l.numberFormat === 'en-US' ? 'selected' : ''}>1,250,000.00 (Internasional)</option>
            </select>
          </div>
          <div class="st-field">
            <label for="st-fiscal">Awal Tahun Buku (Fiscal Year)</label>
            <select id="st-fiscal" class="form-control">
              ${PERIOD_MONTH_NAMES.map((m, idx) => {
                const v = String(idx + 1).padStart(2, '0');
                return `<option value="${v}" ${l.fiscalStartMonth === v ? 'selected' : ''}>${m}</option>`;
              }).join('')}
            </select>
          </div>
        </div>

        <!-- Daftar Kurs Asing hanya tampil jika sudah ada data -->
        ${l.foreignCurrencies.length ? `
          <div class="st-optional-box">
            <strong style="display:block;margin-bottom:10px;font-size:0.82rem;">Daftar Mata Uang Asing &amp; Kurs Aktif</strong>
            <div class="st-table-wrap">
              <table class="st-table">
                <thead><tr><th>Kode</th><th>Nama Mata Uang</th><th>Kurs terhadap ${esc(l.baseCurrency)}</th><th style="width:90px">Aksi</th></tr></thead>
                <tbody>${fxRows}</tbody>
              </table>
            </div>
          </div>
        ` : ''}
      </div>
      <div class="st-card-footer">
        <span class="st-save-hint">Berlaku untuk format laporan, pajak, dan transaksi multi-mata uang.</span>
        <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
      </div>
    </form>
  `;
}

function bindCatCompany() {
  // Logo upload (unggah ke Supabase Storage `erp-assets/company-logos/`, fallback DataURL)
  const fileIn = document.getElementById('st-logo-input');
  document.getElementById('st-logo-upload-btn')?.addEventListener('click', () => fileIn?.click());
  fileIn?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    // Validasi ketat logo: ukuran <= 1 MB, non-kosong, magic bytes JPEG/PNG/WebP (tolak SVG/HTML/skrip)
    if (typeof validateUploadedFile === 'function') {
      const check = await validateUploadedFile(file, {
        maxBytes: 1024 * 1024,
        allowedExts: ['png', 'jpg', 'jpeg', 'webp'],
        imageOnly: true,
      });
      if (!check.ok) {
        showToast(check.error, 'error');
        return;
      }
      var safeStorageName = check.safeName;
      var verifiedMime = check.mime;
    } else if (file.size === 0 || file.size > 1024 * 1024) {
      showToast('Ukuran file logo tidak valid (maks. 1 MB).', 'error');
      return;
    }
    const storagePath = `company-logos/${safeStorageName || ('logo-' + Date.now() + '.png')}`;
    const prevPath = stData.company.logoStoragePath || '';
    const uploaded = typeof uploadErpStorageFile === 'function'
      ? await uploadErpStorageFile(storagePath, file, verifiedMime || file.type)
      : null;

    if (uploaded && uploaded.url) {
      if (prevPath && typeof deleteErpStorageFile === 'function') deleteErpStorageFile(prevPath);
      stData.company.logoDataUrl = uploaded.url;
      stData.company.logoStoragePath = uploaded.path;
      if (persistSettings('Profil Perusahaan', 'Unggah Logo', `Logo baru (${file.name}) disimpan di Supabase Storage`)) {
        showToast('Logo perusahaan berhasil diunggah ke Supabase Storage.', 'success');
        renderActiveCategory();
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      stData.company.logoDataUrl = reader.result;
      stData.company.logoStoragePath = '';
      if (persistSettings('Profil Perusahaan', 'Unggah Logo', `Logo baru (${file.name}) diterapkan`)) {
        showToast('Logo perusahaan berhasil diperbarui.', 'success');
        renderActiveCategory();
      }
    };
    reader.readAsDataURL(file);
  });
  document.getElementById('st-logo-reset-btn')?.addEventListener('click', () => {
    if (stData.company.logoStoragePath && typeof deleteErpStorageFile === 'function') {
      deleteErpStorageFile(stData.company.logoStoragePath);
    }
    stData.company.logoDataUrl = '';
    stData.company.logoStoragePath = '';
    if (persistSettings('Profil Perusahaan', 'Reset Logo', 'Logo dikembalikan ke assets/logo.png')) {
      showToast('Logo dikembalikan ke bawaan.', 'info');
      renderActiveCategory();
    }
  });

  // Save Entity
  document.getElementById('form-company-entity')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    clearValidation(form);
    const legal = document.getElementById('st-legal-name');
    const brand = document.getElementById('st-brand-name');
    const npwp = document.getElementById('st-npwp');
    const email = document.getElementById('st-email');
    const address = document.getElementById('st-address');
    let ok = true;

    if (!legal.value.trim()) { setFieldInvalid(legal, 'Nama legal wajib diisi.'); ok = false; }
    if (!brand.value.trim()) { setFieldInvalid(brand, 'Nama sidebar wajib diisi.'); ok = false; }
    if (npwp.value.replace(/\D/g, '').length < 15) { setFieldInvalid(npwp, 'NPWP minimal 15 digit angka.'); ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { setFieldInvalid(email, 'Format email tidak valid.'); ok = false; }
    if (!address.value.trim()) { setFieldInvalid(address, 'Alamat kantor pusat wajib diisi.'); ok = false; }

    if (!ok) { showToast('Periksa kembali isian yang ditandai merah.', 'error'); return; }

    stData.company.legalName = legal.value.trim();
    stData.company.brandName = brand.value.trim();
    stData.company.npwp = npwp.value.trim();
    stData.company.email = email.value.trim();
    stData.company.phone = document.getElementById('st-phone').value.trim();
    stData.company.address = address.value.trim();

    if (persistSettings('Profil Perusahaan', 'Simpan Entitas', `Memperbarui profil ${stData.company.legalName}`)) {
      showToast('Profil perusahaan berhasil disimpan.', 'success');
    }
  });

  // Branch CRUD
  const openBranchModal = (idx = null) => {
    const b = idx !== null ? stData.company.branches[idx] : { code: '', name: '', type: 'Cabang', department: '', city: '' };
    openStModal(idx !== null ? 'Edit Unit Cabang / Gudang' : 'Tambah Unit Cabang / Gudang', `
      <div class="st-grid-2">
        <div class="st-field"><label>Kode Unit <span class="req">*</span></label><input id="m-br-code" class="form-control" value="${esc(b.code)}" placeholder="SBY-02" required></div>
        <div class="st-field"><label>Kota <span class="req">*</span></label><input id="m-br-city" class="form-control" value="${esc(b.city)}" placeholder="Semarang" required></div>
        <div class="st-field st-span-2"><label>Nama Cabang / Gudang <span class="req">*</span></label><input id="m-br-name" class="form-control" value="${esc(b.name)}" required></div>
        <div class="st-field"><label>Jenis Unit</label>
          <select id="m-br-type" class="form-control">
            ${['Kantor Pusat & Gudang', 'Cabang & Gudang', 'Cabang', 'Gudang Utama', 'Departemen'].map(t => `<option ${b.type === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
        <div class="st-field"><label>Departemen Terkait</label><input id="m-br-dept" class="form-control" value="${esc(b.department)}" placeholder="Sales, Operations"></div>
      </div>
    `, () => {
      const code = document.getElementById('m-br-code').value.trim();
      const name = document.getElementById('m-br-name').value.trim();
      const city = document.getElementById('m-br-city').value.trim();
      if (!code || !name || !city) { showToast('Kode, nama, dan kota wajib diisi.', 'error'); return false; }
      const item = { id: b.id || 'BR-' + Date.now(), code, name, city, type: document.getElementById('m-br-type').value, department: document.getElementById('m-br-dept').value.trim() || '-' };
      if (idx !== null) stData.company.branches[idx] = item;
      else stData.company.branches.push(item);
      persistSettings('Profil Perusahaan', idx !== null ? 'Edit Cabang' : 'Tambah Cabang', `${code} - ${name}`);
      showToast('Data cabang/gudang disimpan.', 'success');
      renderActiveCategory();
      return true;
    });
  };
  document.getElementById('st-add-branch-btn')?.addEventListener('click', () => openBranchModal(null));
  document.querySelectorAll('[data-edit-branch]').forEach(btn => btn.addEventListener('click', () => openBranchModal(Number(btn.dataset.editBranch))));
  document.querySelectorAll('[data-del-branch]').forEach(btn => btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.delBranch);
    const removed = stData.company.branches.splice(idx, 1)[0];
    persistSettings('Profil Perusahaan', 'Hapus Cabang', `${removed.code} - ${removed.name}`);
    showToast(`Unit ${removed.name} dihapus.`, 'info');
    renderActiveCategory();
  }));

  // Multi-company toggle & CRUD
  document.getElementById('st-multi-company-toggle')?.addEventListener('change', (e) => {
    stData.company.multiCompanyEnabled = e.target.checked;
    persistSettings('Profil Perusahaan', 'Toggle Multi-Company', e.target.checked ? 'Diaktifkan' : 'Dinonaktifkan');
    document.getElementById('st-multi-company-box')?.classList.toggle('is-hidden', !e.target.checked);
    showToast(`Mode Multi-Company ${e.target.checked ? 'diaktifkan' : 'dinonaktifkan'}.`, 'info');
  });
  document.getElementById('st-add-company-btn')?.addEventListener('click', () => {
    openStModal('Tambah Entitas Perusahaan', `
      <div class="st-grid-2">
        <div class="st-field st-span-2"><label>Nama Legal Entitas <span class="req">*</span></label><input id="m-mc-name" class="form-control" required></div>
        <div class="st-field"><label>NPWP <span class="req">*</span></label><input id="m-mc-npwp" class="form-control" placeholder="02.345.678.9-012.000" required></div>
        <div class="st-field"><label>Mata Uang</label><select id="m-mc-curr" class="form-control"><option>IDR</option><option>USD</option><option>SGD</option></select></div>
      </div>
    `, () => {
      const name = document.getElementById('m-mc-name').value.trim();
      const npwp = document.getElementById('m-mc-npwp').value.trim();
      if (!name || !npwp) { showToast('Nama dan NPWP wajib diisi.', 'error'); return false; }
      stData.company.companies.push({ name, npwp, currency: document.getElementById('m-mc-curr').value });
      persistSettings('Profil Perusahaan', 'Tambah Entitas', name);
      showToast('Entitas perusahaan ditambahkan.', 'success');
      renderActiveCategory();
      return true;
    });
  });
  document.querySelectorAll('[data-del-company]').forEach(btn => btn.addEventListener('click', () => {
    const removed = stData.company.companies.splice(Number(btn.dataset.delCompany), 1)[0];
    persistSettings('Profil Perusahaan', 'Hapus Entitas', removed.name);
    showToast(`Entitas ${removed.name} dihapus.`, 'info');
    renderActiveCategory();
  }));

  // Foreign currency CRUD
  const openFxModal = (idx = null) => {
    const fx = idx !== null ? stData.localization.foreignCurrencies[idx] : { code: 'USD', name: 'US Dollar', rate: 15850 };
    openStModal(idx !== null ? 'Edit Kurs Mata Uang' : 'Tambah Mata Uang Asing', `
      <div class="st-grid-2">
        <div class="st-field"><label>Kode (ISO) <span class="req">*</span></label><input id="m-fx-code" class="form-control" value="${esc(fx.code)}" maxlength="5" required></div>
        <div class="st-field"><label>Kurs ke ${esc(stData.localization.baseCurrency)} <span class="req">*</span></label><input id="m-fx-rate" type="number" step="0.01" class="form-control" value="${fx.rate}" required></div>
        <div class="st-field st-span-2"><label>Nama Mata Uang <span class="req">*</span></label><input id="m-fx-name" class="form-control" value="${esc(fx.name)}" required></div>
      </div>
    `, () => {
      const code = document.getElementById('m-fx-code').value.trim().toUpperCase();
      const name = document.getElementById('m-fx-name').value.trim();
      const rate = Number(document.getElementById('m-fx-rate').value);
      if (!code || !name || !rate || rate <= 0) { showToast('Kode, nama, dan kurs (> 0) wajib diisi.', 'error'); return false; }
      if (idx !== null) stData.localization.foreignCurrencies[idx] = { code, name, rate };
      else stData.localization.foreignCurrencies.push({ code, name, rate });
      persistSettings('Lokalisasi', 'Simpan Kurs', `${code} = ${rate}`);
      showToast('Kurs mata uang disimpan.', 'success');
      renderActiveCategory();
      return true;
    });
  };
  document.getElementById('st-add-fx-btn')?.addEventListener('click', () => openFxModal(null));
  document.querySelectorAll('[data-edit-fx]').forEach(btn => btn.addEventListener('click', () => openFxModal(Number(btn.dataset.editFx))));
  document.querySelectorAll('[data-del-fx]').forEach(btn => btn.addEventListener('click', () => {
    const removed = stData.localization.foreignCurrencies.splice(Number(btn.dataset.delFx), 1)[0];
    persistSettings('Lokalisasi', 'Hapus Kurs', removed.code);
    showToast(`Mata uang ${removed.code} dihapus.`, 'info');
    renderActiveCategory();
  }));

  // Save localization
  document.getElementById('form-localization')?.addEventListener('submit', (e) => {
    e.preventDefault();
    stData.localization.baseCurrency = document.getElementById('st-base-curr').value;
    stData.localization.language = document.getElementById('st-lang').value;
    stData.localization.timezone = document.getElementById('st-tz').value;
    stData.localization.dateFormat = document.getElementById('st-date-fmt').value;
    stData.localization.numberFormat = document.getElementById('st-num-fmt').value;
    stData.localization.fiscalStartMonth = document.getElementById('st-fiscal').value;
    if (persistSettings('Lokalisasi', 'Simpan Lokalisasi', `Mata uang ${stData.localization.baseCurrency}, zona ${stData.localization.timezone}`)) {
      showToast('Pengaturan lokalisasi & tahun buku disimpan.', 'success');
    }
  });
}

// ============================================================
// KATEGORI KHUSUS CLIENT: PREFERENSI CLIENT (BAHASA & TAMPILAN)
// Tersimpan per-akun di browser, tidak memengaruhi user lain,
// dan tidak dicatat ke dalam Log Aktivitas (Audit Trail).
// ============================================================
function renderCatClient() {
  const a = getClientAppearancePrefs();
  const curUser = JSON.parse(localStorage.getItem('erp_user') || '{}');
  const userLabel = curUser.email || curUser.name || 'Akun Aktif';
  const langs = (typeof ERP_LANGUAGES !== 'undefined' && Array.isArray(ERP_LANGUAGES))
    ? ERP_LANGUAGES
    : [
        { code: 'id', native: 'Bahasa Indonesia', labelId: 'Bahasa Indonesia (Bawaan)' },
        { code: 'en', native: 'English', labelId: 'Bahasa Inggris' },
        { code: 'zh', native: '简体中文', labelId: 'Mandarin (Simplified)' },
        { code: 'es', native: 'Español', labelId: 'Spanyol' },
        { code: 'ar', native: 'العربية', labelId: 'Arab (RTL)' },
        { code: 'fr', native: 'Français', labelId: 'Perancis' },
        { code: 'pt', native: 'Português', labelId: 'Portugis' },
        { code: 'ru', native: 'Русский', labelId: 'Rusia' },
        { code: 'de', native: 'Deutsch', labelId: 'Jerman' },
        { code: 'ko', native: '한국어', labelId: 'Korea' },
      ];

  const langCards = langs.map(l => `
    <button type="button" class="st-lang-option ${a.language === l.code ? 'active' : ''}" data-pick-lang="${esc(l.code)}" data-i18n-ignore="true">
      <span class="st-lang-code">${esc(l.code.toUpperCase())}</span>
      <span class="st-lang-info">
        <strong>${esc(l.native)}</strong>
        <small>${esc(l.labelId)}</small>
      </span>
      <span class="st-lang-check"><i class="fa-solid fa-circle-check"></i></span>
    </button>
  `).join('');

  return `
    <div class="st-section-head">
      <h2>Preferensi Client</h2>
      <p>Pengaturan pribadi untuk bahasa dan tampilan antarmuka ERP pada akun Anda. Perubahan di kategori ini hanya berlaku untuk akun <strong>${esc(userLabel)}</strong>, tidak mengubah tampilan pengguna lain, dan tidak dicatat ke Log Aktivitas.</p>
    </div>

    <form class="st-client-stack" id="form-client-appearance">
      <div class="st-card">
        <div class="st-card-header">
          <div class="st-card-title-wrap">
            <h3><i class="fa-solid fa-globe"></i> Bahasa Antarmuka (Khusus Client)</h3>
            <p>Pilih bahasa tampilan antarmuka ERP untuk akun Anda. Perubahan langsung berlaku tanpa memengaruhi pengguna lain.</p>
          </div>
        </div>
        <div class="st-card-body">
          <div class="st-lang-grid" role="radiogroup" aria-label="Bahasa Antarmuka">
            ${langCards}
          </div>
        </div>
      </div>

      <div class="st-card">
        <div class="st-card-header">
          <div class="st-card-title-wrap">
            <h3><i class="fa-regular fa-clock"></i> Format Jam &amp; Penanggalan (Khusus Client)</h3>
            <p>Ubah format tampilan jam digital dan penanggalan di seluruh halaman ERP untuk akun Anda. Waktu disinkronkan secara otomatis mengikuti gabungan jaringan dan perangkat Anda.</p>
          </div>
        </div>
        <div class="st-card-body">
          <div class="st-clock-preview-box" id="st-clock-preview-box" data-i18n-ignore="true">
            <div class="st-clock-preview-left">
              <span class="st-clock-preview-eyebrow" id="st-clock-preview-eyebrow">Pratinjau Waktu Real-Time</span>
              <div class="st-clock-preview-time" id="st-clock-preview-time">--:--:--</div>
              <div class="st-clock-preview-date" id="st-clock-preview-date">-</div>
            </div>
            <div class="st-clock-preview-meta">
              <span class="st-clock-sync-pill" id="st-clock-sync-pill">
                <span class="st-clock-sync-dot"></span>
                <span id="st-clock-sync-text">Sinkronisasi Jaringan + Perangkat</span>
              </span>
              <span class="st-clock-tz-meta" id="st-clock-tz-meta">-</span>
            </div>
          </div>

          <div class="st-grid-3" style="margin-top:14px;">
            <div class="st-field">
              <label for="st-time-format">Format Jam</label>
              <select id="st-time-format" class="form-control">
                <option value="24h" ${a.timeFormat === '24h' ? 'selected' : ''}>24 Jam (14:07:16)</option>
                <option value="12h" ${a.timeFormat === '12h' ? 'selected' : ''}>12 Jam (02:07:16 PM)</option>
              </select>
            </div>
            <div class="st-field">
              <label for="st-show-seconds">Tampilan Detik</label>
              <select id="st-show-seconds" class="form-control">
                <option value="true" ${a.showSeconds !== false ? 'selected' : ''}>Tampilkan Detik (JJ:MM:DD)</option>
                <option value="false" ${a.showSeconds === false ? 'selected' : ''}>Tanpa Detik (JJ:MM)</option>
              </select>
            </div>
            <div class="st-field">
              <label for="st-date-format-client">Format Penanggalan</label>
              <select id="st-date-format-client" class="form-control">
                <option value="full" ${a.dateFormat === 'full' ? 'selected' : ''}>Lengkap (Rabu, 23 Desember 2026)</option>
                <option value="medium" ${a.dateFormat === 'medium' ? 'selected' : ''}>Singkat (Rab, 23 Des 2026)</option>
                <option value="dmy" ${a.dateFormat === 'dmy' ? 'selected' : ''}>Hari + DD/MM/YYYY (Rabu, 23/12/2026)</option>
                <option value="mdy" ${a.dateFormat === 'mdy' ? 'selected' : ''}>Hari + MM/DD/YYYY (Rabu, 12/23/2026)</option>
                <option value="iso" ${a.dateFormat === 'iso' ? 'selected' : ''}>Hari + YYYY-MM-DD (Rabu, 2026-12-23)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div class="st-card">
        <div class="st-card-header">
          <div class="st-card-title-wrap">
            <h3><i class="fa-solid fa-desktop"></i> Preferensi Tampilan &amp; Antarmuka (Khusus Client)</h3>
            <p>Atur mode terang/gelap, kepadatan tata letak, dan ukuran sidebar untuk ruang kerja pribadi Anda.</p>
          </div>
        </div>
        <div class="st-card-body">
          <div class="st-theme-grid">
            <button type="button" class="st-theme-option ${a.theme === 'light' ? 'active' : ''}" data-pick-theme="light">
              <span class="st-theme-swatch light"><span class="sw-side"></span><span class="sw-main"></span></span>
              <span><strong>Mode Terang</strong><br><small class="text-muted">Bersih &amp; cerah untuk ruang kerja terang</small></span>
            </button>
            <button type="button" class="st-theme-option ${a.theme === 'dark' ? 'active' : ''}" data-pick-theme="dark">
              <span class="st-theme-swatch dark"><span class="sw-side"></span><span class="sw-main"></span></span>
              <span><strong>Mode Gelap</strong><br><small class="text-muted">Nyaman di mata saat bekerja di cahaya redup</small></span>
            </button>
          </div>
          <div class="st-grid-2">
            <div class="st-field">
              <label for="st-density">Kepadatan Tata Letak</label>
              <select id="st-density" class="form-control">
                <option value="comfortable" ${a.density === 'comfortable' ? 'selected' : ''}>Nyaman (Standard)</option>
                <option value="compact" ${a.density === 'compact' ? 'selected' : ''}>Ringkas (Compact — lebih banyak data per layar)</option>
              </select>
            </div>
            <div class="st-field">
              <label for="st-sidebar-mode">Mode Sidebar Desktop</label>
              <select id="st-sidebar-mode" class="form-control">
                <option value="expanded" ${a.sidebarMode === 'expanded' ? 'selected' : ''}>Penuh (Ikon + Label)</option>
                <option value="compact" ${a.sidebarMode === 'compact' ? 'selected' : ''}>Ringkas (Ikon Saja)</option>
              </select>
            </div>
          </div>
        </div>
        <div class="st-card-footer">
          <span class="st-save-hint"><i class="fa-solid fa-circle-info" style="margin-right:4px;"></i>Tersimpan lokal khusus akun ${esc(userLabel)} • Tidak masuk Log Aktivitas.</span>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" class="btn btn-secondary btn-sm" id="st-reset-client-btn" title="Kembalikan preferensi pribadi ke bawaan">
              <i class="fa-solid fa-rotate-left"></i> Reset Preferensi
            </button>
            <button type="submit" class="btn btn-primary btn-sm">
              <i class="fa-solid fa-floppy-disk"></i> Simpan Preferensi Client
            </button>
          </div>
        </div>
      </div>
    </form>
  `;
}

let _stClockPreviewTimer = null;

function bindCatClient() {
  let draft = getClientAppearancePrefs();
  let savedSnapshot = JSON.stringify(draft);
  const syncDirty = () => {
    stClientDirty = JSON.stringify(draft) !== savedSnapshot;
  };

  const renderClockPreview = () => {
    const timeEl = document.getElementById('st-clock-preview-time');
    if (!timeEl) {
      if (_stClockPreviewTimer) { clearInterval(_stClockPreviewTimer); _stClockPreviewTimer = null; }
      return;
    }
    const dateEl = document.getElementById('st-clock-preview-date');
    const syncTextEl = document.getElementById('st-clock-sync-text');
    const syncPill = document.getElementById('st-clock-sync-pill');
    const tzMetaEl = document.getElementById('st-clock-tz-meta');
    const eyeEl = document.getElementById('st-clock-preview-eyebrow');
    const t = (s) => (typeof erpT === 'function' ? erpT(s) : s);

    if (eyeEl) eyeEl.textContent = t('Pratinjau Waktu Real-Time');
    if (typeof window.ErpClock !== 'undefined') {
      const p = window.ErpClock.formatClockParts(null, draft);
      timeEl.innerHTML =
        `${p.main}` +
        (p.sec ? `<span class="st-clock-preview-sec">${p.sec}</span>` : '') +
        (p.period ? `<span class="st-clock-preview-period">${p.period}</span>` : '');
      if (dateEl) dateEl.textContent = p.dateText;
      if (syncTextEl) {
        syncTextEl.textContent = p.source === 'hybrid'
          ? t('Sinkronisasi Jaringan + Perangkat')
          : t('Waktu Perangkat Lokal');
      }
      if (syncPill) syncPill.classList.toggle('is-hybrid', p.source === 'hybrid');
      if (tzMetaEl) tzMetaEl.textContent = `${p.timeZone}${p.tzShort ? ' • ' + p.tzShort : ''}`;
    }
  };

  renderClockPreview();
  if (_stClockPreviewTimer) clearInterval(_stClockPreviewTimer);
  _stClockPreviewTimer = setInterval(renderClockPreview, 1000);

  document.querySelectorAll('[data-pick-lang]').forEach(btn => {
    btn.addEventListener('click', () => {
      draft.language = btn.dataset.pickLang;
      applyAppearanceSettings(draft);
      document.querySelectorAll('[data-pick-lang]').forEach(b => b.classList.toggle('active', b === btn));
      renderClockPreview();
      syncDirty();
    });
  });

  document.getElementById('st-time-format')?.addEventListener('change', (e) => {
    draft.timeFormat = e.target.value;
    applyAppearanceSettings(draft);
    renderClockPreview();
    syncDirty();
  });

  document.getElementById('st-show-seconds')?.addEventListener('change', (e) => {
    draft.showSeconds = e.target.value !== 'false';
    applyAppearanceSettings(draft);
    renderClockPreview();
    syncDirty();
  });

  document.getElementById('st-date-format-client')?.addEventListener('change', (e) => {
    draft.dateFormat = e.target.value;
    applyAppearanceSettings(draft);
    renderClockPreview();
    syncDirty();
  });

  document.querySelectorAll('[data-pick-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      draft.theme = btn.dataset.pickTheme;
      applyAppearanceSettings(draft);
      document.querySelectorAll('[data-pick-theme]').forEach(b => b.classList.toggle('active', b === btn));
      syncDirty();
    });
  });

  document.getElementById('st-density')?.addEventListener('change', (e) => {
    draft.density = e.target.value;
    applyAppearanceSettings(draft);
    syncDirty();
  });

  document.getElementById('st-sidebar-mode')?.addEventListener('change', (e) => {
    draft.sidebarMode = e.target.value;
    applyAppearanceSettings(draft);
    syncDirty();
  });

  document.getElementById('st-reset-client-btn')?.addEventListener('click', () => {
    draft = resetClientAppearancePrefs();
    savedSnapshot = JSON.stringify(draft);
    clearSettingsDirty();
    renderActiveCategory();
    showToast('Preferensi client dikembalikan ke bawaan.', 'info');
  });

  document.getElementById('form-client-appearance')?.addEventListener('submit', (e) => {
    e.preventDefault();
    draft.density = document.getElementById('st-density').value;
    draft.sidebarMode = document.getElementById('st-sidebar-mode').value;
    draft.timeFormat = document.getElementById('st-time-format')?.value || draft.timeFormat;
    draft.showSeconds = document.getElementById('st-show-seconds')?.value !== 'false';
    draft.dateFormat = document.getElementById('st-date-format-client')?.value || draft.dateFormat;
    if (saveClientAppearancePrefs(draft)) {
      savedSnapshot = JSON.stringify(draft);
      clearSettingsDirty();
      showToast('Preferensi client disimpan khusus untuk akun Anda.', 'success');
    } else {
      showToast('Gagal menyimpan preferensi client.', 'error');
    }
  });
}

// ============================================================
// KATEGORI 2: MANAJEMEN PENGGUNA, PERAN & KEAMANAN
// ============================================================
// ============================================================
// HAPUS PERAN (ROLE) — validasi, pemindahan pengguna & aturan persetujuan
// ============================================================
function normRoleName(name) {
  return String(name || '').trim().toLowerCase();
}

function countUsersWithRole(roleName) {
  const key = normRoleName(roleName);
  return (stData.users || []).filter(u => normRoleName(u.role) === key).length;
}

function findApprovalsReferencingRole(roleName) {
  const key = normRoleName(roleName);
  if (!key) return [];
  return ((stData.workflow && stData.workflow.approvals) || [])
    .filter(a => String(a.approver || '').split(/→|->|,/).some(part => normRoleName(part) === key));
}

// Status apakah peran boleh dihapus oleh pengguna yang sedang login
function roleDelState(roleObj) {
  if (!roleObj) return { ok: false, reason: 'Peran tidak ditemukan' };
  if (!hasErpPermission('settings', 'roles')) return { ok: false, reason: 'Peran Anda tidak memiliki izin mengelola peran' };
  if (roleObj.system || isSuperAdminRoleObj(roleObj)) return { ok: false, reason: 'Peran bawaan sistem tidak dapat dihapus' };
  const actorRole = typeof getCurrentUserRole === 'function' ? getCurrentUserRole() : '';
  if (normRoleName(roleObj.name) === normRoleName(actorRole)) return { ok: false, reason: 'Peran yang sedang Anda gunakan tidak dapat dihapus' };
  return { ok: true, reason: '' };
}

function openDeleteRoleModal(roleId) {
  const roleObj = stData.roles.find(r => r.id === roleId);
  const state = roleDelState(roleObj);
  if (!state.ok) {
    showToast(state.reason, 'error');
    return;
  }
  const actorIsFullAdmin = isAdminRole();
  const affectedUsers = (stData.users || []).filter(u => normRoleName(u.role) === normRoleName(roleObj.name));
  const affectedApprovals = findApprovalsReferencingRole(roleObj.name);
  const needsReplacement = affectedUsers.length > 0 || affectedApprovals.length > 0;
  // Peran pengganti: selain peran yang dihapus; hanya Super Admin yang boleh memindahkan pengguna ke Super Admin
  const replacementRoles = stData.roles.filter(r => r.id !== roleObj.id && (actorIsFullAdmin || !isSuperAdminRoleObj(r)));
  if (needsReplacement && !replacementRoles.length) {
    showToast('Buat peran lain terlebih dahulu sebagai pengganti sebelum menghapus peran ini.', 'error');
    return;
  }
  const defaultRepl = replacementRoles.find(r => normRoleName(r.name) === 'operations staff')
    || replacementRoles.find(r => !isSuperAdminRoleObj(r))
    || replacementRoles[0];

  const userListHtml = affectedUsers.slice(0, 6).map(u => `<li>${esc(u.name || u.email)} <small class="text-muted">(${esc(u.email)})</small></li>`).join('')
    + (affectedUsers.length > 6 ? `<li class="text-muted">+${affectedUsers.length - 6} pengguna lainnya</li>` : '');

  openStModal('Hapus Peran', `
    <div class="st-role-del-warn">
      <strong><i class="fa-solid fa-triangle-exclamation"></i> Hapus peran "${esc(roleObj.name)}"?</strong>
      Peran beserta seluruh matriks hak aksesnya akan dihapus dan tidak dapat dikembalikan.
    </div>
    ${affectedUsers.length ? `
      <div class="st-field" style="margin-bottom:12px;">
        <label>Pengguna terdampak (${affectedUsers.length})</label>
        <ul class="st-role-del-users">${userListHtml}</ul>
      </div>` : `
      <p class="text-muted" style="font-size:0.82rem;margin-bottom:12px;"><i class="fa-solid fa-circle-check" style="color:var(--success);"></i> Tidak ada pengguna yang memakai peran ini.</p>`}
    ${affectedApprovals.length ? `
      <p class="text-muted" style="font-size:0.82rem;margin-bottom:12px;">
        <i class="fa-solid fa-diagram-project"></i> Peran ini dipakai sebagai approver pada ${affectedApprovals.length} aturan persetujuan
        (${affectedApprovals.map(a => esc(a.docType)).join(', ')}). Approver akan diganti dengan peran pengganti.
      </p>` : ''}
    ${needsReplacement ? `
      <div class="st-field" style="margin-bottom:12px;">
        <label for="m-del-r-repl">Pindahkan ke Peran Pengganti <span class="req">*</span></label>
        <select id="m-del-r-repl" class="form-control">
          ${replacementRoles.map(r => `<option value="${esc(r.id)}" ${defaultRepl && r.id === defaultRepl.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}
        </select>
      </div>` : ''}
    <div class="st-field">
      <label for="m-del-r-confirm">Ketik nama peran untuk konfirmasi <span class="req">*</span></label>
      <input type="text" id="m-del-r-confirm" class="form-control" placeholder="${esc(roleObj.name)}" autocomplete="off" required>
    </div>
  `, () => {
    // Validasi ulang saat submit (data bisa berubah ketika modal terbuka)
    const fresh = stData.roles.find(r => r.id === roleId);
    const st = roleDelState(fresh);
    if (!st.ok) { showToast(st.reason, 'error'); return false; }
    const typed = String(document.getElementById('m-del-r-confirm')?.value || '').trim();
    if (normRoleName(typed) !== normRoleName(fresh.name)) {
      showToast('Nama peran konfirmasi tidak cocok.', 'error');
      return false;
    }
    let repl = null;
    if (needsReplacement) {
      repl = stData.roles.find(r => r.id === document.getElementById('m-del-r-repl')?.value);
      if (!repl || repl.id === fresh.id) { showToast('Pilih peran pengganti yang valid.', 'error'); return false; }
      if (!actorIsFullAdmin && isSuperAdminRoleObj(repl)) { showToast('Anda tidak berhak memindahkan pengguna ke peran Super Admin.', 'error'); return false; }
    }

    const oldKey = normRoleName(fresh.name);
    let movedUsers = 0;
    if (repl) {
      (stData.users || []).forEach(u => {
        if (normRoleName(u.role) === oldKey) { u.role = repl.name; movedUsers++; }
      });
      ((stData.workflow && stData.workflow.approvals) || []).forEach(a => {
        const parts = String(a.approver || '').split(/\s*(→|->|,)\s*/);
        if (!parts.some(p => normRoleName(p) === oldKey)) return;
        a.approver = parts.map(p => (normRoleName(p) === oldKey ? repl.name : p))
          .join(' ').replace(/\s+(→|->)\s+/g, ' $1 ').replace(/\s+,\s*/g, ', ').trim();
      });
    }

    stData.roles = stData.roles.filter(r => r.id !== fresh.id);
    if (selectedRoleId === fresh.id) selectedRoleId = (repl && repl.id) || (stData.roles[0] && stData.roles[0].id);
    const detail = repl
      ? `Peran ${fresh.name} dihapus; ${movedUsers} pengguna dipindahkan ke ${repl.name}`
      : `Peran ${fresh.name} dihapus`;
    if (persistSettings('Pengguna & RBAC', 'Hapus Peran', detail)) {
      showToast(repl && movedUsers
        ? `Peran "${fresh.name}" dihapus. ${movedUsers} pengguna dipindahkan ke "${repl.name}".`
        : `Peran "${fresh.name}" berhasil dihapus.`, 'success');
    }
    renderActiveCategory();
    return true;
  }, 'Hapus Peran');

  const submitBtn = document.getElementById('st-modal-submit');
  if (submitBtn) submitBtn.classList.replace('btn-primary', 'btn-danger');
}

function renderCatUsers() {
  const sec = stData.security;
  const roleObj = stData.roles.find(r => r.id === selectedRoleId) || stData.roles[0];
  selectedRoleId = roleObj.id;

  const activeProf = typeof getPersonalProfile === 'function' ? getPersonalProfile() : null;
  const activeEmail = String((activeProf && activeProf.workEmail) || JSON.parse(localStorage.getItem('erp_user') || '{}').email || '').toLowerCase();
  const canDeleteUsers = isAdminRole();
  const activeAdminCount = stData.users.filter(x => x.active && isAdminRole(x.role)).length;

  const userRows = stData.users.map((u, i) => {
    const emailKey = String(u.email || '').trim().toLowerCase();
    const mapped = stUserAvatarMap[emailKey] || {};
    const isSelf = activeEmail && emailKey === activeEmail;
    const isLastAdmin = u.active && isAdminRole(u.role) && activeAdminCount <= 1;
    const showDeleteBtn = canDeleteUsers && !isSelf && !isLastAdmin;
    const photoUrl = (isSelf && activeProf && (activeProf.avatarThumbUrl || activeProf.avatarUrl))
      || mapped.avatarUrl
      || u.avatarUrl
      || '';
    const displayName = (isSelf && activeProf && activeProf.displayName) || mapped.displayName || u.name || u.email || 'User';
    const initials = typeof getProfileInitials === 'function' ? getProfileInitials(displayName) : (displayName[0] || 'U').toUpperCase();
    const avBg = typeof getAvatarColorFromName === 'function' ? getAvatarColorFromName(displayName) : 'var(--primary)';

    return `
    <tr>
      <td>
        <div class="st-user-cell">
          <div class="st-user-avatar" style="background:${avBg};">
            ${photoUrl ? `<img src="${esc(photoUrl)}" alt="${esc(displayName)}">` : esc(initials)}
          </div>
          <div class="st-user-meta">
            <strong>${esc(displayName)}</strong>
            <small class="text-muted">${esc(u.email)}</small>
          </div>
        </div>
      </td>
      <td><span class="st-pill ${isAdminRole(u.role) ? 'info' : 'muted'}">${esc(u.role)}</span></td>
      <td>${esc(u.department || '-')}</td>
      <td><span class="st-pill ${u.active ? 'ok' : 'danger'}">${u.active ? 'Aktif' : 'Nonaktif'}</span></td>
      <td>
        <div class="st-actions-cell">
          <button type="button" class="st-icon-btn" data-edit-user="${i}" title="Edit Akun"><i class="fa-solid fa-pen"></i></button>
          <button type="button" class="st-icon-btn" data-reset-pw="${i}" title="Kirim Reset Kata Sandi"><i class="fa-solid fa-key"></i></button>
          <button type="button" class="st-icon-btn ${u.active ? 'danger' : 'success'}" data-toggle-user="${i}" title="${u.active ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}">
            <i class="fa-solid ${u.active ? 'fa-user-slash' : 'fa-user-check'}"></i>
          </button>
          ${showDeleteBtn ? `<button type="button" class="st-icon-btn danger" data-delete-user="${i}" title="Hapus Pengguna Permanen"><i class="fa-solid fa-trash-can"></i></button>` : ''}
        </div>
      </td>
    </tr>
  `;
  }).join('');

  const isSA = isSuperAdminRoleObj(roleObj);
  const canUsersCard = hasErpPermission('settings', 'users');
  const canRolesCard = hasErpPermission('settings', 'roles');
  const canSecurityCard = hasErpPermission('settings', 'security');
  const actorRole = typeof getCurrentUserRole === 'function' ? getCurrentUserRole() : '';
  const isOwnRole = String(roleObj.name || '').trim().toLowerCase() === String(actorRole || '').trim().toLowerCase();
  const ownRoleLocked = !isAdminRole() && isOwnRole;
  const matrixReadOnly = isSA || !!roleObj.system || ownRoleLocked;
  const modFlags = stData.modules || {};
  const permMap = roleObj.permissions || {};
  let permTotal = 0;
  let permOn = 0;
  let lastPermGroup = '';
  const matrixRows = ERP_PERMISSION_SCHEMA.map(mod => {
    const p = permMap[mod.id] || {};
    const modOff = mod.id !== 'dashboard' && mod.id !== 'settings' && modFlags[mod.id] === false;
    const hasView = mod.actions.some(a => a.key === 'view');
    const viewOn = !hasView || isSA || !!p.view;
    const editable = mod.actions.filter(a => !a.locked);
    const allOn = editable.length > 0 && editable.every(a => isSA || p[a.key]);
    const groupRow = mod.group !== lastPermGroup
      ? `<tr class="st-perm-group-row"><td colspan="3">${esc(mod.group)}</td></tr>`
      : '';
    lastPermGroup = mod.group;
    const chips = mod.actions.map(act => {
      const checked = isSA || !!act.locked || !!p[act.key];
      if (!act.locked) { permTotal++; if (checked) permOn++; }
      const depBlocked = !isSA && act.requires === 'view' && !viewOn;
      const disabled = matrixReadOnly || !!act.locked || depBlocked;
      return `
        <label class="st-perm-chip ${checked ? 'is-on' : ''} ${act.locked ? 'is-locked' : ''} ${act.key === 'approve' ? 'is-special' : ''} ${depBlocked ? 'is-blocked' : ''}" title="${esc(act.desc)}">
          <input type="checkbox" data-perm-mod="${mod.id}" data-perm-act="${act.key}" ${act.requires ? `data-perm-req="${act.requires}"` : ''} ${act.locked ? 'data-perm-locked="1"' : ''} ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
          <i class="fa-solid ${act.locked ? 'fa-lock' : act.icon}"></i>
          <span>${esc(act.label)}</span>
        </label>`;
    }).join('');
    return `${groupRow}
      <tr data-perm-row="${mod.id}" class="${modOff ? 'is-mod-off' : ''}">
        <td class="st-perm-mod">
          <i class="fa-solid ${mod.icon}"></i>
          <div class="st-perm-mod-text">
            <strong>${esc(mod.label)}</strong>
            ${modOff ? '<span class="st-pill muted">Modul Nonaktif</span>' : ''}
            ${mod.note ? `<small class="st-perm-note">${esc(mod.note)}</small>` : ''}
          </div>
        </td>
        <td><div class="st-perm-chips">${chips}</div></td>
        <td class="center">
          ${editable.length
            ? `<input type="checkbox" class="st-perm-all" data-perm-all="${mod.id}" title="Pilih semua hak akses menu ini" aria-label="Pilih semua hak akses ${esc(mod.label)}" ${allOn ? 'checked' : ''} ${matrixReadOnly ? 'disabled' : ''}>`
            : '<i class="fa-solid fa-lock text-muted" title="Selalu tersedia"></i>'}
        </td>
      </tr>
    `;
  }).join('');

  // Ringkasan seluruh peran untuk tabel "Daftar Peran" (termasuk opsi hapus)
  const permTotalFor = (r) => {
    let on = 0; let total = 0;
    const pm = r.permissions || {};
    ERP_PERMISSION_SCHEMA.forEach(mod => mod.actions.forEach(a => {
      if (a.locked) return;
      total++;
      if (isSuperAdminRoleObj(r) || (pm[mod.id] && pm[mod.id][a.key])) on++;
    }));
    return `${on}/${total}`;
  };
  const roleListRows = stData.roles.map(r => {
    const st = roleDelState(r);
    const userCount = countUsersWithRole(r.name);
    const isActiveSel = r.id === roleObj.id;
    return `
      <tr class="${isActiveSel ? 'is-selected' : ''}">
        <td>
          <strong>${esc(r.name)}</strong>
          ${r.system || isSuperAdminRoleObj(r) ? '<span class="st-pill info" style="margin-left:6px;">Bawaan</span>' : ''}
          ${String(r.name || '').trim().toLowerCase() === String(actorRole || '').trim().toLowerCase() ? '<span class="st-pill muted" style="margin-left:6px;">Peran Anda</span>' : ''}
        </td>
        <td><small class="text-muted">${esc(r.description || '-')}</small></td>
        <td class="center"><span class="st-pill ${userCount ? 'warn' : 'muted'}">${userCount}</span></td>
        <td class="center"><small>${permTotalFor(r)}</small></td>
        <td>
          <div class="st-actions-cell">
            <button type="button" class="st-icon-btn" data-pick-role="${esc(r.id)}" title="Atur hak akses peran ini"><i class="fa-solid fa-sliders"></i></button>
            <button type="button" class="st-icon-btn danger" data-del-role="${esc(r.id)}" title="${esc(st.ok ? `Hapus peran ${r.name}` : st.reason)}" ${st.ok ? '' : 'disabled'}>
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  return `
    <div class="st-cat-banner">
      <div>
        <h2>Manajemen Pengguna, Peran &amp; Keamanan</h2>
        <p>Kelola akun pengguna, matriks izin granular (RBAC) per modul aktif, serta kebijakan keamanan sistem.</p>
      </div>
    </div>

    <!-- 2A. Manajemen Akun -->
    ${canUsersCard ? `
    <div class="st-card">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-users-gear"></i> Manajemen Akun Pengguna (${stData.users.length})</h3>
          <p>Tambah, ubah peran, nonaktifkan akun, atau kirim tautan reset kata sandi.</p>
        </div>
        <div class="st-card-actions">
          <button type="button" class="btn btn-primary btn-sm" id="st-add-user-btn">
            <i class="fa-solid fa-user-plus"></i> Tambah Pengguna
          </button>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-table-wrap">
          <table class="st-table">
            <thead><tr><th>Pengguna</th><th>Peran</th><th>Departemen</th><th>Status</th><th style="width:116px">Aksi</th></tr></thead>
            <tbody>${userRows}</tbody>
          </table>
        </div>
      </div>
    </div>
    ` : ''}

    <!-- 2B. Matriks Peran & Hak Akses (hak akses khusus per menu) -->
    ${canRolesCard ? `
    <form class="st-card" id="form-rbac-matrix">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-shield-halved"></i> Peran &amp; Matriks Hak Akses (RBAC)</h3>
          <p>Setiap menu memiliki hak akses tersendiri sesuai fitur yang tersedia di menu tersebut.</p>
        </div>
        <div class="st-card-actions">
          <select id="st-role-select" class="form-control" style="width:auto;min-width:180px;">
            ${stData.roles.map(r => `<option value="${esc(r.id)}" ${r.id === selectedRoleId ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}
          </select>
          <button type="button" class="btn btn-secondary btn-sm" id="st-add-role-btn" title="Buat Peran Baru">
            <i class="fa-solid fa-plus"></i> Peran Baru
          </button>
          ${roleDelState(roleObj).ok ? `<button type="button" class="btn btn-danger btn-sm" id="st-del-role-btn" data-del-role="${esc(roleObj.id)}" title="Hapus peran ${esc(roleObj.name)}"><i class="fa-solid fa-trash-can"></i> Hapus Peran</button>` : ''}
        </div>
      </div>
      <div class="st-card-body">
        <!-- Daftar Peran: ringkasan, jumlah pengguna, dan opsi hapus per peran -->
        <div class="st-role-list-head">
          <strong><i class="fa-solid fa-id-card-clip"></i> Daftar Peran (${stData.roles.length})</strong>
          <small class="text-muted">Peran bawaan sistem dan peran yang sedang Anda gunakan tidak dapat dihapus.</small>
        </div>
        <div class="st-table-wrap" style="margin-bottom:18px;">
          <table class="st-table st-role-table">
            <thead>
              <tr>
                <th>Peran</th>
                <th>Deskripsi</th>
                <th class="center" style="width:90px;">Pengguna</th>
                <th class="center" style="width:110px;">Hak Akses</th>
                <th style="width:150px;">Aksi</th>
              </tr>
            </thead>
            <tbody>${roleListRows}</tbody>
          </table>
        </div>
        <p class="text-muted" style="font-size:0.8rem;margin-bottom:10px;">
          <strong>${esc(roleObj.name)}:</strong> ${esc(roleObj.description || '-')}
          ${roleObj.system ? '<span class="st-pill info" style="margin-left:6px;">Peran Bawaan (Full Access)</span>' : ''}
          <span class="st-pill muted" style="margin-left:6px;" id="st-perm-counter">${permOn}/${permTotal} hak akses aktif</span>
        </p>
        ${ownRoleLocked ? `
          <div class="st-perm-alert">
            <i class="fa-solid fa-triangle-exclamation"></i>
            Anda tidak dapat mengubah hak akses peran yang sedang Anda gunakan sendiri. Minta Super Admin untuk mengubahnya.
          </div>` : ''}
        <div class="st-perm-legend">
          <span><i class="fa-solid fa-lock"></i> Selalu tersedia untuk semua pengguna</span>
          <span><i class="fa-solid fa-eye"></i> Aksi lain membutuhkan izin Lihat</span>
          <span class="is-special"><i class="fa-solid fa-file-signature"></i> Persetujuan dokumen hanya ada di Kotak Masuk</span>
        </div>
        <div class="st-table-wrap">
          <table class="st-table st-perm-matrix">
            <thead>
              <tr>
                <th style="width:30%;">Menu</th>
                <th>Hak Akses Khusus Menu</th>
                <th class="center" style="width:72px;">Semua</th>
              </tr>
            </thead>
            <tbody>${matrixRows}</tbody>
          </table>
        </div>
      </div>
      <div class="st-card-footer">
        <span class="st-save-hint">Menu Pengaturan terbuka untuk semua pengguna; kategori selain Profil Pribadi &amp; Preferensi Client mengikuti izin Pengaturan di atas.</span>
        <button type="submit" class="btn btn-primary btn-sm" ${matrixReadOnly ? 'disabled' : ''}>
          <i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan
        </button>
      </div>
    </form>
    ` : ''}

    <!-- 2C. Keamanan Sistem -->
    ${canSecurityCard ? `
    <form class="st-card" id="form-security" novalidate>
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-lock"></i> Keamanan Sistem &amp; Akses</h3>
          <p>Kebijakan kata sandi, 2FA, timeout sesi otomatis, pembatasan IP, dan integrasi SSO.</p>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-grid-3" style="margin-bottom:16px;">
          <div class="st-field">
            <label for="st-pw-min">Panjang Min. Kata Sandi</label>
            <input type="number" id="st-pw-min" class="form-control" min="6" max="32" value="${sec.minPasswordLength}">
            <span class="st-err">Harus antara 6–32 karakter.</span>
          </div>
          <div class="st-field">
            <label for="st-pw-exp">Masa Berlaku Sandi (Hari)</label>
            <input type="number" id="st-pw-exp" class="form-control" min="0" max="365" value="${sec.passwordExpiryDays}">
            <span class="st-help">0 = tidak kedaluwarsa</span>
          </div>
          <div class="st-field">
            <label for="st-session-to">Batas Waktu Sesi Otomatis (Menit)</label>
            <input type="number" id="st-session-to" class="form-control" min="0" max="480" value="${sec.sessionTimeoutMinutes}">
            <span class="st-help">0 = nonaktif, mis. 60 menit</span>
          </div>
        </div>

        <div class="st-switch-row">
          <div class="st-switch-info">
            <strong>Kompleksitas Kata Sandi (Huruf Besar &amp; Angka)</strong>
            <small>Wajibkan kombinasi huruf kapital, angka, dan karakter khusus pada kata sandi baru.</small>
          </div>
          <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;">
            <label style="font-size:0.78rem;display:flex;gap:6px;align-items:center;"><input type="checkbox" id="st-pw-upper" ${sec.requireUppercase ? 'checked' : ''}> Kapital</label>
            <label style="font-size:0.78rem;display:flex;gap:6px;align-items:center;"><input type="checkbox" id="st-pw-num" ${sec.requireNumber ? 'checked' : ''}> Angka</label>
            <label style="font-size:0.78rem;display:flex;gap:6px;align-items:center;"><input type="checkbox" id="st-pw-sym" ${sec.requireSymbol ? 'checked' : ''}> Simbol</label>
          </div>
        </div>

        <div class="st-switch-row">
          <div class="st-switch-info">
            <strong>Autentikasi Dua Faktor (2FA / TOTP)</strong>
            <small>Mewajibkan kode OTP aplikasi autentikator saat login untuk akun berhak akses tinggi.</small>
          </div>
          <label class="st-switch">
            <input type="checkbox" id="st-2fa-toggle" ${sec.require2FA ? 'checked' : ''}>
            <span class="st-switch-track"></span>
          </label>
        </div>

        <!-- Opsional: Pembatasan IP (Hidden sampai diaktifkan) -->
        <div class="st-switch-row">
          <div class="st-switch-info">
            <strong>Pembatasan Alamat IP (IP Whitelist)</strong>
            <small>Batasi akses ERP hanya dari jaringan kantor atau VPN tertentu.</small>
          </div>
          <label class="st-switch">
            <input type="checkbox" id="st-ip-toggle" ${sec.ipRestrictionEnabled ? 'checked' : ''}>
            <span class="st-switch-track"></span>
          </label>
        </div>
        <div class="st-optional-box ${sec.ipRestrictionEnabled ? '' : 'is-hidden'}" id="st-ip-box">
          <div class="st-field">
            <label for="st-ip-list">Daftar IP / CIDR Diizinkan (pisahkan dengan koma atau baris baru)</label>
            <textarea id="st-ip-list" class="form-control" rows="2" placeholder="103.45.12.10, 192.168.1.0/24">${esc((sec.allowedIps || []).join(', '))}</textarea>
            <span class="st-err">Masukkan minimal satu IP valid saat fitur pembatasan IP aktif.</span>
          </div>
        </div>

        <!-- Opsional: Integrasi SSO (Hidden sampai diaktifkan) -->
        <div class="st-switch-row">
          <div class="st-switch-info">
            <strong>Single Sign-On (SSO — SAML 2.0 / OAuth2)</strong>
            <small>Izinkan login terpusat melalui Google Workspace, Microsoft Entra ID, atau Okta.</small>
          </div>
          <label class="st-switch">
            <input type="checkbox" id="st-sso-toggle" ${sec.ssoEnabled ? 'checked' : ''}>
            <span class="st-switch-track"></span>
          </label>
        </div>
        <div class="st-optional-box ${sec.ssoEnabled ? '' : 'is-hidden'}" id="st-sso-box">
          <div class="st-grid-3">
            <div class="st-field">
              <label for="st-sso-provider">Penyedia SSO</label>
              <select id="st-sso-provider" class="form-control">
                ${['Google Workspace', 'Microsoft Entra ID (Azure AD)', 'Okta SAML 2.0', 'Custom OIDC'].map(p => `<option ${sec.ssoProvider === p ? 'selected' : ''}>${p}</option>`).join('')}
              </select>
            </div>
            <div class="st-field">
              <label for="st-sso-entity">Client ID / Entity ID <span class="req">*</span></label>
              <input type="text" id="st-sso-entity" class="form-control" value="${esc(sec.ssoEntityId)}" placeholder="urn:erp:nusantara">
              <span class="st-err">Wajib diisi saat SSO aktif.</span>
            </div>
            <div class="st-field">
              <label for="st-sso-url">SSO Login URL <span class="req">*</span></label>
              <input type="url" id="st-sso-url" class="form-control" value="${esc(sec.ssoLoginUrl)}" placeholder="https://accounts.google.com/o/saml2/idp">
              <span class="st-err">Masukkan URL https:// yang valid.</span>
            </div>
          </div>
        </div>
      </div>
      <div class="st-card-footer">
        <span class="st-save-hint">Session timeout aktif otomatis di seluruh halaman ERP.</span>
        <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
      </div>
    </form>
    ` : ''}
  `;
}

function bindCatUsers() {
  const actorIsFullAdmin = isAdminRole();
  const openUserModal = (idx = null) => {
    const u = idx !== null
      ? stData.users[idx]
      : { name: '', email: '', role: 'Operations Staff', department: 'Operations', active: true };
    if (idx !== null && !actorIsFullAdmin && isSuperAdminRole(u.role)) {
      showToast('Hanya Super Admin yang dapat mengedit akun Super Admin.', 'error');
      return;
    }
    const assignableRoles = actorIsFullAdmin
      ? stData.roles
      : stData.roles.filter(r => !isSuperAdminRoleObj(r));
    openStModal(idx !== null ? 'Edit Akun Pengguna' : 'Tambah Akun Pengguna', `
      <div class="st-grid-2">
        <div class="st-field st-span-2"><label>Nama Lengkap <span class="req">*</span></label><input id="m-u-name" class="form-control" value="${esc(u.name)}" required></div>
        <div class="st-field st-span-2"><label>Email <span class="req">*</span></label><input id="m-u-email" type="email" class="form-control" value="${esc(u.email)}" required></div>
        <div class="st-field"><label>Peran (RBAC)</label>
          <select id="m-u-role" class="form-control">
            ${assignableRoles.map(r => `<option value="${esc(r.name)}" ${u.role === r.name ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}
          </select>
        </div>
        <div class="st-field"><label>Departemen</label><input id="m-u-dept" class="form-control" value="${esc(u.department || '')}" placeholder="Operations / Finance / HR"></div>
      </div>
    `, () => {
      const name = document.getElementById('m-u-name').value.trim();
      const email = document.getElementById('m-u-email').value.trim().toLowerCase();
      const role = document.getElementById('m-u-role').value;
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Nama dan email yang valid wajib diisi.', 'error');
        return false;
      }
      if (!actorIsFullAdmin && isSuperAdminRole(role)) {
        showToast('Anda tidak berhak menetapkan peran Super Admin.', 'error');
        return false;
      }
      const item = { id: u.id || 'USR-' + Date.now().toString(36), name, email, role, department: document.getElementById('m-u-dept').value.trim() || 'Operations', active: u.active !== false, lastLogin: u.lastLogin || '-' };
      if (idx !== null) stData.users[idx] = item;
      else stData.users.push(item);
      persistSettings('Pengguna & RBAC', idx !== null ? 'Edit Pengguna' : 'Tambah Pengguna', `${name} (${role})`);
      showToast('Data pengguna berhasil disimpan.', 'success');
      renderActiveCategory();
      return true;
    });
  };

  document.getElementById('st-add-user-btn')?.addEventListener('click', () => openUserModal(null));
  document.querySelectorAll('[data-edit-user]').forEach(b => b.addEventListener('click', () => openUserModal(Number(b.dataset.editUser))));
  document.querySelectorAll('[data-toggle-user]').forEach(b => b.addEventListener('click', () => {
    const idx = Number(b.dataset.toggleUser);
    const u = stData.users[idx];
    if (!actorIsFullAdmin && isSuperAdminRole(u.role)) {
      showToast('Hanya Super Admin yang dapat menonaktifkan akun Super Admin.', 'error');
      return;
    }
    const activeAdmins = stData.users.filter(x => x.active && isAdminRole(x.role));
    if (u.active && isAdminRole(u.role) && activeAdmins.length <= 1) {
      showToast('Tidak dapat menonaktifkan satu-satunya Super Admin aktif.', 'error');
      return;
    }
    u.active = !u.active;
    persistSettings('Pengguna & RBAC', u.active ? 'Aktifkan Akun' : 'Nonaktifkan Akun', u.email);
    showToast(`Akun ${u.name} ${u.active ? 'diaktifkan' : 'dinonaktifkan'}.`, 'info');
    renderActiveCategory();
  }));
  document.querySelectorAll('[data-reset-pw]').forEach(b => b.addEventListener('click', async () => {
    const u = stData.users[Number(b.dataset.resetPw)];
    try {
      const { error } = await db.auth.resetPasswordForEmail(u.email);
      if (error) throw error;
      persistSettings('Pengguna & RBAC', 'Reset Kata Sandi', `Email reset dikirim ke ${u.email}`);
      showToast(`Tautan reset kata sandi dikirim ke ${u.email}.`, 'success');
    } catch (err) {
      persistSettings('Pengguna & RBAC', 'Permintaan Reset Sandi', `Permintaan dicatat untuk ${u.email}`);
      showToast(`Permintaan reset sandi dicatat untuk ${u.email} (pastikan SMTP Supabase aktif).`, 'info');
    }
  }));

  // Hapus Pengguna Permanen dari Sistem (HANYA Super Admin / Administrator)
  document.querySelectorAll('[data-delete-user]').forEach(b => b.addEventListener('click', () => {
    if (!actorIsFullAdmin) {
      showToast('Akses ditolak. Hanya pengguna berhak tinggi (Super Admin / Administrator) yang dapat menghapus akun.', 'error');
      return;
    }
    const idx = Number(b.dataset.deleteUser);
    const u = stData.users[idx];
    if (!u) return;

    const targetEmail = String(u.email || '').trim().toLowerCase();
    const myEmail = String(JSON.parse(localStorage.getItem('erp_user') || '{}').email || '').trim().toLowerCase();
    if (targetEmail && targetEmail === myEmail) {
      showToast('Anda tidak dapat menghapus akun Anda sendiri.', 'error');
      return;
    }
    const activeAdmins = stData.users.filter(x => x.active && isAdminRole(x.role));
    if (u.active && isAdminRole(u.role) && activeAdmins.length <= 1) {
      showToast('Tidak dapat menghapus satu-satunya Super Admin aktif.', 'error');
      return;
    }

    openStModal('Hapus Pengguna Permanen', `
      <div style="padding:12px 14px;border-radius:var(--radius-sm);background:var(--danger-bg);border:1px solid rgba(220,38,38,0.3);margin-bottom:14px;font-size:0.83rem;color:var(--text-primary);line-height:1.5;">
        <strong style="color:var(--danger);display:block;margin-bottom:4px;"><i class="fa-solid fa-triangle-exclamation"></i> Tindakan Permanen</strong>
        Akun <strong>${esc(u.name)}</strong> (<code>${esc(u.email)}</code> • ${esc(u.role)}) beserta sesi aktif, profil, dan akses loginnya akan dihapus permanen dari sistem.
      </div>
      <div class="st-field">
        <label for="m-del-u-confirm">Ketik alamat email pengguna untuk konfirmasi <span class="req">*</span></label>
        <input type="email" id="m-del-u-confirm" class="form-control" placeholder="${esc(u.email)}" autocomplete="off" required>
        <span class="st-hint">Masukkan persis <strong>${esc(u.email)}</strong> agar penghapusan dapat diproses.</span>
      </div>
    `, async () => {
      const typed = String(document.getElementById('m-del-u-confirm')?.value || '').trim().toLowerCase();
      if (typed !== targetEmail) {
        showToast('Email konfirmasi tidak cocok.', 'error');
        return false;
      }

      let rpcUsed = false;
      let authDeleted = false;
      try {
        if (typeof db !== 'undefined' && isSupabaseConfigured()) {
          const { data: rpcRes, error: rpcErr } = await db.rpc('delete_user_from_system', { p_email: targetEmail });
          if (!rpcErr && rpcRes) {
            if (rpcRes.ok === false) {
              showToast(rpcRes.error || 'Gagal menghapus pengguna.', 'error');
              return false;
            }
            rpcUsed = true;
            authDeleted = !!rpcRes.auth_deleted;
          }
        }
      } catch {}

      // Fallback pembersihan tabel publik bila RPC SQL belum dipasang di Supabase
      if (!rpcUsed && typeof db !== 'undefined' && isSupabaseConfigured()) {
        await Promise.allSettled([
          db.from('user_sessions').delete().eq('user_key', targetEmail),
          db.from('user_verification_tokens').delete().eq('user_key', targetEmail),
          db.from('profile_change_requests').delete().eq('user_key', targetEmail),
          db.from('inbox_user_states').delete().eq('user_key', targetEmail),
          db.from('project_preferences').delete().eq('user_key', targetEmail),
          db.from('user_profiles').delete().eq('user_key', targetEmail),
        ]);
      }

      // Hapus dari state lokal & daftar app_settings
      stData.users = stData.users.filter(x => String(x.email || '').trim().toLowerCase() !== targetEmail);
      stDiscoveredUsers = stDiscoveredUsers.filter(x => String(x.email || '').trim().toLowerCase() !== targetEmail);
      delete stUserAvatarMap[targetEmail];

      if (rpcUsed) {
        saveErpSettings(stData);
        showToast(authDeleted ? `Pengguna ${u.name} berhasil dihapus permanen dari sistem.` : `Pengguna ${u.name} berhasil dihapus dari direktori sistem.`, 'success');
      } else {
        persistSettings('Pengguna & RBAC', 'Hapus Pengguna Permanen', `${u.name} (${targetEmail})`);
        showToast(`Pengguna ${u.name} dihapus dari direktori. Jalankan sql/delete_user_rpc.sql di Supabase agar akun Auth ikut terhapus permanen.`, 'info');
      }
      renderActiveCategory();
      return true;
    }, 'Hapus Permanen');
  }));

  // Role selector & CRUD
  document.getElementById('st-role-select')?.addEventListener('change', (e) => {
    selectedRoleId = e.target.value;
    renderActiveCategory();
  });
  document.getElementById('st-add-role-btn')?.addEventListener('click', () => {
    openStModal('Buat Peran (Role) Baru', `
      <div class="st-field" style="margin-bottom:12px;"><label>Nama Peran <span class="req">*</span></label><input id="m-r-name" class="form-control" placeholder="Auditor Internal" required></div>
      <div class="st-field"><label>Deskripsi</label><input id="m-r-desc" class="form-control" placeholder="Akses baca ke modul keuangan dan inventaris"></div>
    `, () => {
      const name = document.getElementById('m-r-name').value.trim();
      if (!name) { showToast('Nama peran wajib diisi.', 'error'); return false; }
      if (stData.roles.some(r => String(r.name || '').trim().toLowerCase() === name.toLowerCase())) {
        showToast('Nama peran sudah digunakan.', 'error');
        return false;
      }
      // Peran baru hanya mendapat akses kolaborasi dasar; atur sisanya di matriks
      const perms = buildErpRolePermissions({});
      const id = 'ROLE-' + Date.now().toString(36).toUpperCase();
      stData.roles.push({ id, name, system: false, permVersion: ERP_PERMISSION_VERSION, description: document.getElementById('m-r-desc').value.trim(), permissions: perms });
      selectedRoleId = id;
      persistSettings('Pengguna & RBAC', 'Tambah Peran', name);
      showToast(`Peran "${name}" ditambahkan.`, 'success');
      renderActiveCategory();
      return true;
    });
  });
  document.getElementById('st-del-role-btn')?.addEventListener('click', () => openDeleteRoleModal(selectedRoleId));
  document.querySelectorAll('[data-del-role]').forEach(b => {
    if (b.id === 'st-del-role-btn') return;
    b.addEventListener('click', () => openDeleteRoleModal(b.dataset.delRole));
  });
  document.querySelectorAll('[data-pick-role]').forEach(b => b.addEventListener('click', () => {
    const nextId = b.dataset.pickRole;
    if (nextId === selectedRoleId) return;
    requestSettingsNavigation(() => {
      selectedRoleId = nextId;
      renderActiveCategory();
      document.getElementById('st-perm-counter')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }));

  // Interaksi matriks: dependensi "Lihat", centang semua per menu, dan penghitung izin aktif
  const matrixForm = document.getElementById('form-rbac-matrix');
  const refreshPermRow = (modId) => {
    if (!matrixForm) return;
    const boxes = Array.from(matrixForm.querySelectorAll(`[data-perm-mod="${CSS.escape(modId)}"]`));
    const viewBox = boxes.find(b => b.dataset.permAct === 'view');
    const viewOn = !viewBox || viewBox.checked;
    const readOnly = !!matrixForm.querySelector('button[type="submit"]')?.disabled;
    boxes.forEach(b => {
      if (b.dataset.permReq === 'view') {
        if (!viewOn) b.checked = false;
        b.disabled = readOnly || !viewOn;
        b.closest('.st-perm-chip')?.classList.toggle('is-blocked', !viewOn);
      }
      b.closest('.st-perm-chip')?.classList.toggle('is-on', b.checked);
    });
    const allBox = matrixForm.querySelector(`[data-perm-all="${CSS.escape(modId)}"]`);
    const editable = boxes.filter(b => !b.dataset.permLocked);
    if (allBox) allBox.checked = editable.length > 0 && editable.every(b => b.checked);
    const all = Array.from(matrixForm.querySelectorAll('[data-perm-mod]')).filter(b => !b.dataset.permLocked);
    const counter = document.getElementById('st-perm-counter');
    if (counter) counter.textContent = `${all.filter(b => b.checked).length}/${all.length} hak akses aktif`;
  };
  matrixForm?.querySelectorAll('[data-perm-mod]').forEach(cb => cb.addEventListener('change', () => refreshPermRow(cb.dataset.permMod)));
  matrixForm?.querySelectorAll('[data-perm-all]').forEach(allCb => allCb.addEventListener('change', () => {
    const modId = allCb.dataset.permAll;
    matrixForm.querySelectorAll(`[data-perm-mod="${CSS.escape(modId)}"]`).forEach(b => {
      if (!b.dataset.permLocked) b.checked = allCb.checked;
    });
    refreshPermRow(modId);
  }));

  // Save RBAC matrix (hak akses khusus per menu)
  matrixForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const roleObj = stData.roles.find(r => r.id === selectedRoleId);
    if (!roleObj || roleObj.system || isSuperAdminRoleObj(roleObj)) return;
    if (!hasErpPermission('settings', 'roles')) {
      showToast('Peran Anda tidak memiliki izin mengubah matriks hak akses.', 'error');
      return;
    }
    const actorRole = typeof getCurrentUserRole === 'function' ? getCurrentUserRole() : '';
    if (!isAdminRole() && String(roleObj.name || '').trim().toLowerCase() === String(actorRole || '').trim().toLowerCase()) {
      showToast('Anda tidak dapat mengubah hak akses peran Anda sendiri.', 'error');
      return;
    }
    const next = {};
    ERP_PERMISSION_SCHEMA.forEach(mod => {
      next[mod.id] = {};
      mod.actions.forEach(act => {
        const cb = matrixForm.querySelector(`[data-perm-mod="${CSS.escape(mod.id)}"][data-perm-act="${CSS.escape(act.key)}"]`);
        next[mod.id][act.key] = !!act.locked || !!cb?.checked;
      });
    });
    roleObj.permissions = next;
    roleObj.permVersion = ERP_PERMISSION_VERSION;
    normalizeErpRolePermissions(roleObj);
    if (persistSettings('Pengguna & RBAC', 'Simpan Matriks RBAC', `Izin diperbarui untuk peran ${roleObj.name}`)) {
      showToast(`Matriks hak akses "${roleObj.name}" berhasil disimpan.`, 'success');
    }
  });

  // Security optional boxes
  document.getElementById('st-ip-toggle')?.addEventListener('change', (e) => {
    document.getElementById('st-ip-box')?.classList.toggle('is-hidden', !e.target.checked);
  });
  document.getElementById('st-sso-toggle')?.addEventListener('change', (e) => {
    document.getElementById('st-sso-box')?.classList.toggle('is-hidden', !e.target.checked);
  });

  document.getElementById('form-security')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    clearValidation(form);
    const pwMin = document.getElementById('st-pw-min');
    const ipOn = document.getElementById('st-ip-toggle').checked;
    const ipListEl = document.getElementById('st-ip-list');
    const ssoOn = document.getElementById('st-sso-toggle').checked;
    const ssoEntity = document.getElementById('st-sso-entity');
    const ssoUrl = document.getElementById('st-sso-url');
    let ok = true;

    const minVal = Number(pwMin.value);
    if (isNaN(minVal) || minVal < 6 || minVal > 32) { setFieldInvalid(pwMin, 'Panjang sandi harus 6–32 karakter.'); ok = false; }
    const parsedIps = ipListEl.value.split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
    if (ipOn && parsedIps.length === 0) { setFieldInvalid(ipListEl, 'Isi minimal satu alamat IP/CIDR.'); ok = false; }
    if (ssoOn) {
      if (!ssoEntity.value.trim()) { setFieldInvalid(ssoEntity, 'Client/Entity ID wajib diisi.'); ok = false; }
      if (!/^https:\/\/.+/i.test(ssoUrl.value.trim())) { setFieldInvalid(ssoUrl, 'URL SSO harus diawali https://'); ok = false; }
    }
    if (!ok) { showToast('Validasi keamanan gagal. Periksa kolom merah.', 'error'); return; }

    stData.security = {
      minPasswordLength: minVal,
      requireUppercase: document.getElementById('st-pw-upper').checked,
      requireNumber: document.getElementById('st-pw-num').checked,
      requireSymbol: document.getElementById('st-pw-sym').checked,
      passwordExpiryDays: Math.max(0, Number(document.getElementById('st-pw-exp').value) || 0),
      require2FA: document.getElementById('st-2fa-toggle').checked,
      sessionTimeoutMinutes: Math.max(0, Number(document.getElementById('st-session-to').value) || 0),
      ipRestrictionEnabled: ipOn,
      allowedIps: parsedIps,
      ssoEnabled: ssoOn,
      ssoProvider: document.getElementById('st-sso-provider').value,
      ssoEntityId: ssoEntity.value.trim(),
      ssoLoginUrl: ssoUrl.value.trim(),
    };
    if (persistSettings('Keamanan', 'Simpan Kebijakan Keamanan', `2FA=${stData.security.require2FA ? 'ON' : 'OFF'}, Timeout=${stData.security.sessionTimeoutMinutes}m`)) {
      showToast('Kebijakan keamanan berhasil disimpan.', 'success');
    }
  });
}

// ============================================================
// KATEGORI 3: KONFIGURASI SPESIFIK PER MODUL AKTIF
// ============================================================
function renderCatModules() {
  const m = stData.moduleConfig;
  let body = '';

  if (activeModuleTab === 'finance') {
    const f = m.finance;
    body = `
      <form class="st-card" id="form-mod-finance" novalidate>
        <div class="st-card-header">
          <div class="st-card-title-wrap">
            <h3><i class="fa-solid fa-wallet"></i> Keuangan &amp; Akuntansi (Modul Finance)</h3>
            <p>Pengaturan tarif pajak (PPN/PPh), termin pembayaran, penyusutan aset, dan kunci tutup buku.</p>
          </div>
        </div>
        <div class="st-card-body">
          <div class="st-grid-3" style="margin-bottom:16px;">
            <div class="st-field">
              <label for="st-ppn">Tarif PPN Default (%)</label>
              <input type="number" step="0.1" id="st-ppn" class="form-control" value="${f.ppnRate}" min="0" max="50">
            </div>
            <div class="st-field">
              <label for="st-pph23">Tarif PPh 23 (%)</label>
              <input type="number" step="0.1" id="st-pph23" class="form-control" value="${f.pph23Rate}" min="0" max="50">
            </div>
            <div class="st-field">
              <label for="st-pphf">Tarif PPh Final UMKM (%)</label>
              <input type="number" step="0.1" id="st-pphf" class="form-control" value="${f.pphFinalRate}" min="0" max="50">
            </div>
            <div class="st-field">
              <label for="st-pay-term">Termin Pembayaran Default</label>
              <select id="st-pay-term" class="form-control">
                ${['COD', 'NET 7', 'NET 14', 'NET 30', 'NET 45', 'NET 60'].map(t => `<option ${f.defaultPaymentTerm === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
            <div class="st-field">
              <label for="st-depr">Metode Penyusutan Aset</label>
              <select id="st-depr" class="form-control">
                ${['Straight Line', 'Declining Balance', 'Units of Production'].map(d => `<option ${f.depreciationMethod === d ? 'selected' : ''}>${d}</option>`).join('')}
              </select>
            </div>
            <div class="st-field">
              <label for="st-tax-inc">Perlakuan Harga Pajak</label>
              <select id="st-tax-inc" class="form-control">
                <option value="0" ${!f.taxInclusive ? 'selected' : ''}>Eksklusif (Harga + PPN)</option>
                <option value="1" ${f.taxInclusive ? 'selected' : ''}>Inklusif (Sudah Termasuk PPN)</option>
              </select>
            </div>
          </div>

          <div class="st-switch-row">
            <div class="st-switch-info">
              <strong>Penguncian Tutup Buku (Period Closing)</strong>
              <small>Mencegah perubahan/penghapusan jurnal keuangan pada tanggal yang telah dikunci.</small>
            </div>
            <label class="st-switch">
              <input type="checkbox" id="st-lock-toggle" ${f.periodLockEnabled ? 'checked' : ''}>
              <span class="st-switch-track"></span>
            </label>
          </div>
          <div class="st-optional-box ${f.periodLockEnabled ? '' : 'is-hidden'}" id="st-lock-box">
            <div class="st-field" style="max-width:260px;">
              <label for="st-lock-date">Tanggal Kunci Periode Terakhir</label>
              <input type="date" id="st-lock-date" class="form-control" value="${esc(f.periodLockDate)}">
            </div>
          </div>
        </div>
        <div class="st-card-footer">
          <span class="st-save-hint">Diterapkan pada modul Finance &amp; laporan laba rugi.</span>
          <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
        </div>
      </form>

      <div class="st-card">
        <div class="st-card-header">
          <div class="st-card-title-wrap">
            <h3><i class="fa-solid fa-list-ol"></i> Pemetaan Chart of Accounts (COA)</h3>
            <p>Daftar kode akun standar yang digunakan pada pencatatan jurnal Finance.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="st-add-coa-btn"><i class="fa-solid fa-plus"></i> Tambah Akun</button>
        </div>
        <div class="st-card-body">
          <div class="st-table-wrap">
            <table class="st-table">
              <thead><tr><th>Kode Akun</th><th>Nama Akun</th><th>Kategori</th><th style="width:90px">Aksi</th></tr></thead>
              <tbody>
                ${f.coa.map((c, i) => `
                  <tr>
                    <td><span class="st-mono-code">${esc(c.code)}</span></td>
                    <td><strong>${esc(c.name)}</strong></td>
                    <td><span class="st-pill muted">${esc(c.type)}</span></td>
                    <td>
                      <div class="st-actions-cell">
                        <button type="button" class="st-icon-btn" data-edit-coa="${i}" title="Edit COA"><i class="fa-solid fa-pen"></i></button>
                        <button type="button" class="st-icon-btn danger" data-del-coa="${i}" title="Hapus COA"><i class="fa-solid fa-trash"></i></button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  } else if (activeModuleTab === 'sales_purchasing') {
    const sp = m.salesPurchasing;
    body = `
      <form class="st-card" id="form-mod-sp" novalidate>
        <div class="st-card-header">
          <div class="st-card-title-wrap">
            <h3><i class="fa-solid fa-cart-shopping"></i> Penjualan &amp; Pembelian (Sales &amp; Purchasing)</h3>
            <p>Aturan diskon, daftar harga (pricelist), toleransi penerimaan barang, dan standar termin.</p>
          </div>
        </div>
        <div class="st-card-body">
          <div class="st-grid-3" style="margin-bottom:16px;">
            <div class="st-field">
              <label for="st-sp-maxdisc">Maks. Diskon Tanpa Approval (%)</label>
              <input type="number" id="st-sp-maxdisc" class="form-control" min="0" max="100" value="${sp.maxStaffDiscountPct}">
            </div>
            <div class="st-field">
              <label for="st-sp-appdisc">Wajib Approval di Atas (%)</label>
              <input type="number" id="st-sp-appdisc" class="form-control" min="0" max="100" value="${sp.approvalAboveDiscountPct}">
            </div>
            <div class="st-field">
              <label for="st-sp-tol">Toleransi Penerimaan Barang (±%)</label>
              <input type="number" id="st-sp-tol" class="form-control" min="0" max="50" value="${sp.goodsReceiptTolerancePct}">
            </div>
            <div class="st-field">
              <label for="st-sp-pl">Daftar Harga (Pricelist) Default</label>
              <select id="st-sp-pl" class="form-control">
                ${sp.pricelistTiers.map(p => `<option ${sp.defaultPricelist === p.name ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
              </select>
            </div>
            <div class="st-field">
              <label for="st-sp-sterm">Standar Termin Penagihan Sales</label>
              <select id="st-sp-sterm" class="form-control">
                ${['COD', 'NET 7', 'NET 14', 'NET 30', 'NET 45', 'NET 60'].map(t => `<option ${sp.defaultSalesTerm === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
            <div class="st-field">
              <label for="st-sp-pterm">Standar Termin Pembelian PO</label>
              <select id="st-sp-pterm" class="form-control">
                ${['COD', 'NET 7', 'NET 14', 'NET 30', 'NET 45', 'NET 60'].map(t => `<option ${sp.defaultPurchaseTerm === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="st-switch-row">
            <div class="st-switch-info">
              <strong>Izinkan Diskon Bertingkat (Stacked Discount)</strong>
              <small>Membolehkan penggabungan diskon pelanggan + promo kampanye secara bersamaan.</small>
            </div>
            <label class="st-switch"><input type="checkbox" id="st-sp-stack" ${sp.allowStackedDiscount ? 'checked' : ''}><span class="st-switch-track"></span></label>
          </div>
          <div class="st-switch-row">
            <div class="st-switch-info">
              <strong>Izinkan Penerimaan Barang Parsial (Partial GRN)</strong>
              <small>PO dapat diterima dalam beberapa pengiriman terpisah hingga terpenuhi.</small>
            </div>
            <label class="st-switch"><input type="checkbox" id="st-sp-partial" ${sp.allowPartialReceipt ? 'checked' : ''}><span class="st-switch-track"></span></label>
          </div>

          <div style="margin-top:16px;">
            <strong style="display:block;font-size:0.82rem;margin-bottom:8px;">Daftar Harga (Pricelist Tier)</strong>
            <div class="st-table-wrap">
              <table class="st-table">
                <thead><tr><th>Tier Harga</th><th>Target Margin (%)</th><th>Maks. Diskon (%)</th></tr></thead>
                <tbody>
                  ${sp.pricelistTiers.map((t, i) => `
                    <tr>
                      <td><strong>${esc(t.name)}</strong></td>
                      <td><input type="number" class="form-control" style="max-width:110px" data-pl-margin="${i}" value="${t.marginPct}" min="0" max="200"></td>
                      <td><input type="number" class="form-control" style="max-width:110px" data-pl-disc="${i}" value="${t.maxDiscountPct}" min="0" max="100"></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div class="st-card-footer">
          <span class="st-save-hint">Berlaku di modul Sales dan Purchasing.</span>
          <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
        </div>
      </form>
    `;
  } else if (activeModuleTab === 'inventory') {
    const inv = m.inventory;
    body = `
      <form class="st-card" id="form-mod-inv" novalidate>
        <div class="st-card-header">
          <div class="st-card-title-wrap">
            <h3><i class="fa-solid fa-boxes-stacked"></i> Inventaris &amp; Gudang (Modul Inventory)</h3>
            <p>Metode penilaian stok, pelacakan nomor seri/batch, dan ambang batas reorder point.</p>
          </div>
        </div>
        <div class="st-card-body">
          <div class="st-grid-3" style="margin-bottom:16px;">
            <div class="st-field">
              <label for="st-inv-val">Metode Penilaian Stok</label>
              <select id="st-inv-val" class="form-control">
                ${['FIFO', 'FEFO', 'Average'].map(v => `<option ${inv.valuationMethod === v ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </div>
            <div class="st-field">
              <label for="st-inv-rop">Batas Reorder Point Default (Unit)</label>
              <input type="number" id="st-inv-rop" class="form-control" min="0" value="${inv.defaultReorderPoint}">
            </div>
            <div class="st-field">
              <label for="st-inv-safety">Safety Stock Buffer (%)</label>
              <input type="number" id="st-inv-safety" class="form-control" min="0" max="100" value="${inv.safetyStockPct}">
            </div>
          </div>

          <div class="st-switch-row">
            <div class="st-switch-info">
              <strong>Pelacakan Nomor Seri / Batch (Lot Tracking)</strong>
              <small>Wajibkan nomor seri atau batch untuk setiap mutasi masuk dan keluar barang.</small>
            </div>
            <label class="st-switch"><input type="checkbox" id="st-inv-serial" ${inv.trackSerialBatch ? 'checked' : ''}><span class="st-switch-track"></span></label>
          </div>
          <div class="st-switch-row">
            <div class="st-switch-info">
              <strong>Pelacakan Tanggal Kedaluwarsa (FEFO)</strong>
              <small>Prioritaskan pengeluaran stok dengan tanggal kedaluwarsa paling dekat.</small>
            </div>
            <label class="st-switch"><input type="checkbox" id="st-inv-expiry" ${inv.trackExpiryDate ? 'checked' : ''}><span class="st-switch-track"></span></label>
          </div>
        </div>
        <div class="st-card-footer">
          <span class="st-save-hint">Diterapkan pada valuasi stok &amp; peringatan stok menipis.</span>
          <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
        </div>
      </form>

      <div class="st-card">
        <div class="st-card-header">
          <div class="st-card-title-wrap">
            <h3><i class="fa-solid fa-warehouse"></i> Lokasi &amp; Rak Penyimpanan</h3>
            <p>Pemetaan zona dan rak penyimpanan pada tiap cabang gudang.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="st-add-rack-btn"><i class="fa-solid fa-plus"></i> Tambah Rak</button>
        </div>
        <div class="st-card-body">
          <div class="st-table-wrap">
            <table class="st-table">
              <thead><tr><th>Kode Rak</th><th>Cabang / Gudang</th><th>Zona</th><th>Kapasitas (Unit)</th><th style="width:60px">Aksi</th></tr></thead>
              <tbody>
                ${inv.racks.map((r, i) => `
                  <tr>
                    <td><span class="st-mono-code">${esc(r.code)}</span></td>
                    <td><strong>${esc(r.branch)}</strong></td>
                    <td>${esc(r.zone)}</td>
                    <td>${Number(r.capacity).toLocaleString('id-ID')}</td>
                    <td><button type="button" class="st-icon-btn danger" data-del-rack="${i}" title="Hapus Rak"><i class="fa-solid fa-trash"></i></button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  } else {
    const hr = m.hrPayroll;
    body = `
      <form class="st-card" id="form-mod-hr" novalidate>
        <div class="st-card-header">
          <div class="st-card-title-wrap">
            <h3><i class="fa-solid fa-user-clock"></i> HR &amp; Payroll (Employees, Attendance, Payroll, Hiring)</h3>
            <p>Komponen gaji, jadwal shift, aturan lembur, kebijakan cuti, dan perhitungan PPh 21 / BPJS.</p>
          </div>
        </div>
        <div class="st-card-body">
          <div class="st-field" style="margin-bottom:16px;">
            <label for="st-hr-comp">Komponen Gaji Aktif (pisahkan dengan koma)</label>
            <input type="text" id="st-hr-comp" class="form-control" value="${esc(hr.components.join(', '))}">
          </div>

          <div class="st-grid-3" style="margin-bottom:16px;">
            <div class="st-field"><label for="st-hr-in">Jam Masuk Shift</label><input type="time" id="st-hr-in" class="form-control" value="${esc(hr.shiftStart)}"></div>
            <div class="st-field"><label for="st-hr-out">Jam Pulang Shift</label><input type="time" id="st-hr-out" class="form-control" value="${esc(hr.shiftEnd)}"></div>
            <div class="st-field"><label for="st-hr-grace">Toleransi Terlambat (Menit)</label><input type="number" id="st-hr-grace" class="form-control" min="0" max="120" value="${hr.lateGraceMinutes}"></div>

            <div class="st-field"><label for="st-hr-ot1">Pengali Lembur Jam ke-1</label><input type="number" step="0.1" id="st-hr-ot1" class="form-control" value="${hr.overtimeFirstHourRate}"></div>
            <div class="st-field"><label for="st-hr-ot2">Pengali Lembur Jam Berikutnya</label><input type="number" step="0.1" id="st-hr-ot2" class="form-control" value="${hr.overtimeNextHourRate}"></div>
            <div class="st-field"><label for="st-hr-otmax">Batas Lembur/Minggu (Jam)</label><input type="number" id="st-hr-otmax" class="form-control" value="${hr.maxOvertimeHoursWeek}"></div>

            <div class="st-field"><label for="st-hr-leave">Kuota Cuti Tahunan (Hari)</label><input type="number" id="st-hr-leave" class="form-control" value="${hr.annualLeaveDays}"></div>
            <div class="st-field"><label for="st-hr-sick">Batas Cuti Sakit (Hari)</label><input type="number" id="st-hr-sick" class="form-control" value="${hr.sickLeaveDays}"></div>
            <div class="st-field"><label for="st-hr-carry">Maks. Carryover Cuti (Hari)</label><input type="number" id="st-hr-carry" class="form-control" value="${hr.maxCarryoverDays}"></div>
          </div>

          <div class="st-grid-3">
            <div class="st-field">
              <label for="st-hr-pph">Metode PPh 21</label>
              <select id="st-hr-pph" class="form-control">
                ${['TER (PP 58/2023)', 'Gross', 'Gross-Up', 'Nett'].map(v => `<option ${hr.pph21Method === v ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </div>
            <div class="st-field">
              <label for="st-hr-bpjsk">BPJS Kesehatan (% Perusahaan / Karyawan)</label>
              <div style="display:flex;gap:8px;">
                <input type="number" step="0.1" id="st-hr-bpjsk-c" class="form-control" value="${hr.bpjsKesCompanyPct}" title="Persentase Perusahaan">
                <input type="number" step="0.1" id="st-hr-bpjsk-e" class="form-control" value="${hr.bpjsKesEmpPct}" title="Persentase Karyawan">
              </div>
            </div>
            <div class="st-field">
              <label for="st-hr-bpjstk">BPJS TK (% Perusahaan / Karyawan)</label>
              <div style="display:flex;gap:8px;">
                <input type="number" step="0.1" id="st-hr-bpjstk-c" class="form-control" value="${hr.bpjsTkCompanyPct}" title="Persentase Perusahaan">
                <input type="number" step="0.1" id="st-hr-bpjstk-e" class="form-control" value="${hr.bpjsTkEmpPct}" title="Persentase Karyawan">
              </div>
            </div>
          </div>
        </div>
        <div class="st-card-footer">
          <span class="st-save-hint">Diterapkan pada perhitungan absensi &amp; slip gaji bulanan.</span>
          <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
        </div>
      </form>
    `;
  }

  return `
    <div class="st-cat-banner">
      <div>
        <h2>Konfigurasi Spesifik per Modul</h2>
        <p>Sesuaikan aturan bisnis untuk modul-modul yang sedang aktif di ERP Anda.</p>
      </div>
    </div>

    <div class="st-subtabs" role="tablist">
      <button type="button" class="st-subtab ${activeModuleTab === 'finance' ? 'active' : ''}" data-mod-tab="finance">
        <i class="fa-solid fa-wallet"></i> Keuangan &amp; Akuntansi
      </button>
      <button type="button" class="st-subtab ${activeModuleTab === 'sales_purchasing' ? 'active' : ''}" data-mod-tab="sales_purchasing">
        <i class="fa-solid fa-cart-shopping"></i> Penjualan &amp; Pembelian
      </button>
      <button type="button" class="st-subtab ${activeModuleTab === 'inventory' ? 'active' : ''}" data-mod-tab="inventory">
        <i class="fa-solid fa-boxes-stacked"></i> Inventaris &amp; Gudang
      </button>
      <button type="button" class="st-subtab ${activeModuleTab === 'hr_payroll' ? 'active' : ''}" data-mod-tab="hr_payroll">
        <i class="fa-solid fa-users"></i> HR &amp; Payroll
      </button>
    </div>

    ${body}
  `;
}

function bindCatModules() {
  document.querySelectorAll('[data-mod-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeModuleTab = btn.dataset.modTab;
      renderActiveCategory();
    });
  });

  // Finance
  document.getElementById('st-lock-toggle')?.addEventListener('change', (e) => {
    document.getElementById('st-lock-box')?.classList.toggle('is-hidden', !e.target.checked);
  });
  document.getElementById('form-mod-finance')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = stData.moduleConfig.finance;
    f.ppnRate = Number(document.getElementById('st-ppn').value) || 0;
    f.pph23Rate = Number(document.getElementById('st-pph23').value) || 0;
    f.pphFinalRate = Number(document.getElementById('st-pphf').value) || 0;
    f.defaultPaymentTerm = document.getElementById('st-pay-term').value;
    f.depreciationMethod = document.getElementById('st-depr').value;
    f.taxInclusive = document.getElementById('st-tax-inc').value === '1';
    f.periodLockEnabled = document.getElementById('st-lock-toggle').checked;
    f.periodLockDate = document.getElementById('st-lock-date').value;
    if (persistSettings('Modul Keuangan', 'Simpan Konfigurasi', `PPN ${f.ppnRate}%, Termin ${f.defaultPaymentTerm}`)) {
      showToast('Konfigurasi Keuangan & Akuntansi disimpan.', 'success');
    }
  });
  const openCoaModal = (idx = null) => {
    const c = idx !== null ? stData.moduleConfig.finance.coa[idx] : { code: '', name: '', type: 'Beban Operasional' };
    openStModal(idx !== null ? 'Edit Akun COA' : 'Tambah Akun COA', `
      <div class="st-grid-2">
        <div class="st-field"><label>Kode Akun <span class="req">*</span></label><input id="m-coa-code" class="form-control" value="${esc(c.code)}" placeholder="6500-IT" required></div>
        <div class="st-field"><label>Kategori</label>
          <select id="m-coa-type" class="form-control">
            ${['Aset', 'Liabilitas', 'Ekuitas', 'Pendapatan', 'Beban Pokok', 'Beban Operasional'].map(t => `<option ${c.type === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
        <div class="st-field st-span-2"><label>Nama Akun <span class="req">*</span></label><input id="m-coa-name" class="form-control" value="${esc(c.name)}" required></div>
      </div>
    `, () => {
      const code = document.getElementById('m-coa-code').value.trim().toUpperCase();
      const name = document.getElementById('m-coa-name').value.trim();
      if (!code || !name) { showToast('Kode dan nama akun wajib diisi.', 'error'); return false; }
      const item = { code, name, type: document.getElementById('m-coa-type').value, active: true };
      if (idx !== null) stData.moduleConfig.finance.coa[idx] = item;
      else stData.moduleConfig.finance.coa.push(item);
      persistSettings('Modul Keuangan', idx !== null ? 'Edit COA' : 'Tambah COA', `${code} - ${name}`);
      showToast('Chart of Accounts diperbarui.', 'success');
      renderActiveCategory();
      return true;
    });
  };
  document.getElementById('st-add-coa-btn')?.addEventListener('click', () => openCoaModal(null));
  document.querySelectorAll('[data-edit-coa]').forEach(b => b.addEventListener('click', () => openCoaModal(Number(b.dataset.editCoa))));
  document.querySelectorAll('[data-del-coa]').forEach(b => b.addEventListener('click', () => {
    const rem = stData.moduleConfig.finance.coa.splice(Number(b.dataset.delCoa), 1)[0];
    persistSettings('Modul Keuangan', 'Hapus COA', rem.code);
    showToast(`Akun ${rem.code} dihapus.`, 'info');
    renderActiveCategory();
  }));

  // Sales & Purchasing
  document.getElementById('form-mod-sp')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const sp = stData.moduleConfig.salesPurchasing;
    sp.maxStaffDiscountPct = Number(document.getElementById('st-sp-maxdisc').value) || 0;
    sp.approvalAboveDiscountPct = Number(document.getElementById('st-sp-appdisc').value) || 0;
    sp.goodsReceiptTolerancePct = Number(document.getElementById('st-sp-tol').value) || 0;
    sp.defaultPricelist = document.getElementById('st-sp-pl').value;
    sp.defaultSalesTerm = document.getElementById('st-sp-sterm').value;
    sp.defaultPurchaseTerm = document.getElementById('st-sp-pterm').value;
    sp.allowStackedDiscount = document.getElementById('st-sp-stack').checked;
    sp.allowPartialReceipt = document.getElementById('st-sp-partial').checked;
    sp.pricelistTiers.forEach((t, i) => {
      t.marginPct = Number(document.querySelector(`[data-pl-margin="${i}"]`)?.value) || 0;
      t.maxDiscountPct = Number(document.querySelector(`[data-pl-disc="${i}"]`)?.value) || 0;
    });
    if (persistSettings('Sales & Purchasing', 'Simpan Konfigurasi', `Maks diskon ${sp.maxStaffDiscountPct}%, toleransi GRN ±${sp.goodsReceiptTolerancePct}%`)) {
      showToast('Konfigurasi Penjualan & Pembelian disimpan.', 'success');
    }
  });

  // Inventory
  document.getElementById('form-mod-inv')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const inv = stData.moduleConfig.inventory;
    inv.valuationMethod = document.getElementById('st-inv-val').value;
    inv.defaultReorderPoint = Math.max(0, Number(document.getElementById('st-inv-rop').value) || 0);
    inv.safetyStockPct = Math.max(0, Number(document.getElementById('st-inv-safety').value) || 0);
    inv.trackSerialBatch = document.getElementById('st-inv-serial').checked;
    inv.trackExpiryDate = document.getElementById('st-inv-expiry').checked;
    if (persistSettings('Inventaris & Gudang', 'Simpan Konfigurasi', `Metode ${inv.valuationMethod}, Reorder ${inv.defaultReorderPoint}`)) {
      showToast('Konfigurasi Inventaris & Gudang disimpan.', 'success');
    }
  });
  document.getElementById('st-add-rack-btn')?.addEventListener('click', () => {
    openStModal('Tambah Lokasi / Rak Penyimpanan', `
      <div class="st-grid-2">
        <div class="st-field"><label>Kode Rak <span class="req">*</span></label><input id="m-rk-code" class="form-control" placeholder="MDN-A2" required></div>
        <div class="st-field"><label>Cabang / Gudang</label>
          <select id="m-rk-branch" class="form-control">
            ${stData.company.branches.map(b => `<option>${esc(b.name)}</option>`).join('')}
          </select>
        </div>
        <div class="st-field"><label>Zona <span class="req">*</span></label><input id="m-rk-zone" class="form-control" placeholder="Zona A - Fast Moving" required></div>
        <div class="st-field"><label>Kapasitas (Unit)</label><input id="m-rk-cap" type="number" class="form-control" value="500" min="1"></div>
      </div>
    `, () => {
      const code = document.getElementById('m-rk-code').value.trim().toUpperCase();
      const zone = document.getElementById('m-rk-zone').value.trim();
      if (!code || !zone) { showToast('Kode rak dan zona wajib diisi.', 'error'); return false; }
      stData.moduleConfig.inventory.racks.push({
        code,
        branch: document.getElementById('m-rk-branch').value,
        zone,
        capacity: Number(document.getElementById('m-rk-cap').value) || 500,
      });
      persistSettings('Inventaris & Gudang', 'Tambah Rak', `${code} (${zone})`);
      showToast('Lokasi rak berhasil ditambahkan.', 'success');
      renderActiveCategory();
      return true;
    });
  });
  document.querySelectorAll('[data-del-rack]').forEach(b => b.addEventListener('click', () => {
    const rem = stData.moduleConfig.inventory.racks.splice(Number(b.dataset.delRack), 1)[0];
    persistSettings('Inventaris & Gudang', 'Hapus Rak', rem.code);
    showToast(`Rak ${rem.code} dihapus.`, 'info');
    renderActiveCategory();
  }));

  // HR & Payroll
  document.getElementById('form-mod-hr')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const hr = stData.moduleConfig.hrPayroll;
    hr.components = document.getElementById('st-hr-comp').value.split(',').map(s => s.trim()).filter(Boolean);
    hr.shiftStart = document.getElementById('st-hr-in').value;
    hr.shiftEnd = document.getElementById('st-hr-out').value;
    hr.lateGraceMinutes = Number(document.getElementById('st-hr-grace').value) || 0;
    hr.overtimeFirstHourRate = Number(document.getElementById('st-hr-ot1').value) || 1.5;
    hr.overtimeNextHourRate = Number(document.getElementById('st-hr-ot2').value) || 2;
    hr.maxOvertimeHoursWeek = Number(document.getElementById('st-hr-otmax').value) || 18;
    hr.annualLeaveDays = Number(document.getElementById('st-hr-leave').value) || 12;
    hr.sickLeaveDays = Number(document.getElementById('st-hr-sick').value) || 14;
    hr.maxCarryoverDays = Number(document.getElementById('st-hr-carry').value) || 5;
    hr.pph21Method = document.getElementById('st-hr-pph').value;
    hr.bpjsKesCompanyPct = Number(document.getElementById('st-hr-bpjsk-c').value) || 0;
    hr.bpjsKesEmpPct = Number(document.getElementById('st-hr-bpjsk-e').value) || 0;
    hr.bpjsTkCompanyPct = Number(document.getElementById('st-hr-bpjstk-c').value) || 0;
    hr.bpjsTkEmpPct = Number(document.getElementById('st-hr-bpjstk-e').value) || 0;
    if (persistSettings('HR & Payroll', 'Simpan Konfigurasi', `Shift ${hr.shiftStart}-${hr.shiftEnd}, PPh 21 ${hr.pph21Method}`)) {
      showToast('Konfigurasi HR & Payroll berhasil disimpan.', 'success');
    }
  });
}

// ============================================================
// KATEGORI 4: PENOMORAN DOKUMEN & TEMPLATE
// ============================================================
function buildSequencePreview(seq) {
  const now = new Date();
  const yyyy = String(now.getFullYear());
  const yy = yyyy.slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const sep = seq.separator || '-';
  const parts = [String(seq.prefix || 'DOC').toUpperCase()];
  if (seq.dateToken === 'YYYYMM') parts.push(yyyy + mm);
  else if (seq.dateToken === 'YYMM') parts.push(yy + mm);
  else if (seq.dateToken === 'YYYY') parts.push(yyyy);
  const digits = Math.max(2, Math.min(8, Number(seq.digits) || 4));
  parts.push(String(Math.max(1, Number(seq.nextNum) || 1)).padStart(digits, '0'));
  return parts.join(sep);
}

function renderCommSample(text) {
  const invSeq = stData.documents.sequences[0];
  const poSeq = stData.documents.sequences[1];
  return esc(text)
    .replace(/\{\{nama_klien\}\}/g, '<strong>PT Mitra Sejahtera</strong>')
    .replace(/\{\{nomor_invoice\}\}/g, `<strong>${esc(buildSequencePreview(invSeq))}</strong>`)
    .replace(/\{\{nomor_pesanan\}\}/g, `<strong>${esc(buildSequencePreview(poSeq))}</strong>`)
    .replace(/\{\{tanggal_jatuh_tempo\}\}/g, '<strong>30 Desember 2026</strong>')
    .replace(/\{\{total_tagihan\}\}/g, '<strong>Rp 42.500.000</strong>')
    .replace(/\{\{nama_perusahaan\}\}/g, `<strong>${esc(stData.company.legalName)}</strong>`)
    .replace(/\n/g, '<br>');
}

function renderCatDocuments() {
  const docs = stData.documents;
  const pdf = docs.pdf;
  const comm = docs.commTemplates[activeCommTab] || docs.commTemplates.invoice;
  const sigs = pdf.signatures.split(',').map(s => s.trim()).filter(Boolean);

  return `
    <div class="st-cat-banner">
      <div>
        <h2>Penomoran Dokumen &amp; Template</h2>
        <p>Pola penomoran otomatis dengan pratinjau langsung, tata letak cetak/PDF, serta template pesan dinamis.</p>
      </div>
    </div>

    <!-- 4A. Document Sequences -->
    <form class="st-card" id="form-doc-seq">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-hashtag"></i> Penomoran Otomatis (Document Sequences)</h3>
          <p>Ubah prefix, format periode, pemisah, dan jumlah digit — hasil pratinjau diperbarui secara real-time.</p>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-table-wrap">
          <table class="st-table">
            <thead>
              <tr>
                <th>Dokumen</th><th>Awalan</th><th>Periode</th><th>Pemisah</th><th>Reset</th><th>Digit</th><th>No. Berikutnya</th><th>Live Preview</th>
              </tr>
            </thead>
            <tbody>
              ${docs.sequences.map((s, i) => `
                <tr>
                  <td><strong>${esc(s.label)}</strong></td>
                  <td><input type="text" class="form-control" style="width:76px" data-seq-i="${i}" data-seq-k="prefix" value="${esc(s.prefix)}" maxlength="8"></td>
                  <td>
                    <select class="form-control" style="width:112px" data-seq-i="${i}" data-seq-k="dateToken">
                      <option value="YYYYMM" ${s.dateToken === 'YYYYMM' ? 'selected' : ''}>YYYYMM</option>
                      <option value="YYMM" ${s.dateToken === 'YYMM' ? 'selected' : ''}>YYMM</option>
                      <option value="YYYY" ${s.dateToken === 'YYYY' ? 'selected' : ''}>YYYY</option>
                      <option value="NONE" ${s.dateToken === 'NONE' ? 'selected' : ''}>Tanpa Tgl</option>
                    </select>
                  </td>
                  <td>
                    <select class="form-control" style="width:66px" data-seq-i="${i}" data-seq-k="separator">
                      <option value="/" ${s.separator === '/' ? 'selected' : ''}>/</option>
                      <option value="-" ${s.separator === '-' ? 'selected' : ''}>-</option>
                    </select>
                  </td>
                  <td>
                    <select class="form-control" style="width:112px" data-seq-i="${i}" data-seq-k="resetPeriod">
                      ${['Bulanan', 'Tahunan', 'Tidak Reset'].map(r => `<option ${s.resetPeriod === r ? 'selected' : ''}>${r}</option>`).join('')}
                    </select>
                  </td>
                  <td><input type="number" class="form-control" style="width:62px" data-seq-i="${i}" data-seq-k="digits" value="${s.digits}" min="3" max="7"></td>
                  <td><input type="number" class="form-control" style="width:74px" data-seq-i="${i}" data-seq-k="nextNum" value="${s.nextNum}" min="1"></td>
                  <td><span class="st-seq-preview" id="st-seq-prev-${i}">${esc(buildSequencePreview(s))}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <div class="st-card-footer">
        <span class="st-save-hint">Digunakan otomatis saat membuat Invoice, PO, Surat Jalan, Jurnal, dan SKU baru.</span>
        <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
      </div>
    </form>

    <!-- 4B. Template Cetak / PDF -->
    <form class="st-card" id="form-doc-pdf">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-file-pdf"></i> Template Cetak / PDF</h3>
          <p>Atur kop surat, logo, tata letak, kolom tanda tangan, serta syarat &amp; ketentuan dokumen.</p>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-grid-2">
          <div>
            <div class="st-field" style="margin-bottom:12px;">
              <label for="st-pdf-head">Kop Surat / Header</label>
              <textarea id="st-pdf-head" class="form-control" rows="2">${esc(pdf.letterhead)}</textarea>
            </div>
            <div class="st-grid-2" style="margin-bottom:12px;">
              <div class="st-field">
                <label for="st-pdf-layout">Tata Letak Dokumen</label>
                <select id="st-pdf-layout" class="form-control">
                  ${['Modern', 'Klasik', 'Minimalis'].map(l => `<option ${pdf.layout === l ? 'selected' : ''}>${l}</option>`).join('')}
                </select>
              </div>
              <div class="st-field">
                <label>Tampilkan Logo</label>
                <label class="st-switch" style="margin-top:6px;"><input type="checkbox" id="st-pdf-logo" ${pdf.showLogo ? 'checked' : ''}><span class="st-switch-track"></span></label>
              </div>
            </div>
            <div class="st-field" style="margin-bottom:12px;">
              <label for="st-pdf-sig">Kolom Tanda Tangan (pisahkan koma)</label>
              <input type="text" id="st-pdf-sig" class="form-control" value="${esc(pdf.signatures)}">
            </div>
            <div class="st-field">
              <label for="st-pdf-terms">Catatan Syarat &amp; Ketentuan</label>
              <textarea id="st-pdf-terms" class="form-control" rows="3">${esc(pdf.terms)}</textarea>
            </div>
          </div>

          <!-- Mini Live Preview PDF -->
          <div class="st-preview-box">
            <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);margin-bottom:8px;">Pratinjau Dokumen (${esc(pdf.layout)})</div>
            <div class="st-pdf-mock" id="st-pdf-preview">
              <div class="st-pdf-head">
                <div style="display:flex;gap:10px;align-items:center;">
                  ${pdf.showLogo ? `<img src="${stData.company.logoDataUrl || 'assets/logo.png'}" style="width:34px;height:34px;object-fit:contain;" alt="Logo">` : ''}
                  <div style="font-size:0.74rem;white-space:pre-line;">${esc(pdf.letterhead)}</div>
                </div>
                <div style="text-align:right;">
                  <strong style="color:var(--primary);font-size:0.9rem;">INVOICE</strong><br>
                  <span style="font-size:0.72rem;color:var(--text-muted);">${esc(buildSequencePreview(docs.sequences[0]))}</span>
                </div>
              </div>
              <div style="font-size:0.74rem;color:var(--text-secondary);margin-bottom:10px;">
                <strong>Syarat &amp; Ketentuan:</strong><br>${esc(pdf.terms)}
              </div>
              <div class="st-pdf-sigs">
                ${sigs.map(s => `<div><div class="st-pdf-sig-line"></div>${esc(s)}</div>`).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="st-card-footer">
        <span class="st-save-hint">Diterapkan pada ekspor cetak / PDF Invoice, PO, dan Surat Jalan.</span>
        <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
      </div>
    </form>

    <!-- 4C. Template Komunikasi -->
    <form class="st-card" id="form-doc-comm">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-envelope-open-text"></i> Template Komunikasi Otomatis</h3>
          <p>Email/pesan otomatis dengan variabel dinamis — klik chip variabel untuk menyisipkan.</p>
        </div>
        <div class="st-card-actions">
          <select id="st-comm-select" class="form-control" style="width:auto;min-width:200px;">
            ${Object.entries(docs.commTemplates).map(([k, v]) => `<option value="${k}" ${activeCommTab === k ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-var-chips" aria-label="Variabel Dinamis">
          ${['{{nama_klien}}', '{{nomor_invoice}}', '{{nomor_pesanan}}', '{{tanggal_jatuh_tempo}}', '{{total_tagihan}}', '{{nama_perusahaan}}'].map(v => `
            <button type="button" class="st-var-chip" data-insert-var="${v}" title="Sisipkan ${v}">${v}</button>
          `).join('')}
        </div>
        <div class="st-grid-2">
          <div>
            <div class="st-field" style="margin-bottom:12px;">
              <label for="st-comm-subj">Subjek Pesan</label>
              <input type="text" id="st-comm-subj" class="form-control" value="${esc(comm.subject)}">
            </div>
            <div class="st-field">
              <label for="st-comm-body">Isi Pesan / Email</label>
              <textarea id="st-comm-body" class="form-control" rows="7">${esc(comm.body)}</textarea>
            </div>
          </div>
          <div class="st-preview-box">
            <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);margin-bottom:8px;">Pratinjau Pesan Terkirim</div>
            <div style="font-size:0.82rem;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid var(--border);">
              <span class="text-muted">Subjek:</span> <span id="st-comm-prev-subj">${renderCommSample(comm.subject)}</span>
            </div>
            <div id="st-comm-prev-body">${renderCommSample(comm.body)}</div>
          </div>
        </div>
      </div>
      <div class="st-card-footer">
        <span class="st-save-hint">Variabel otomatis diganti sesuai data transaksi saat dikirim.</span>
        <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
      </div>
    </form>
  `;
}

function bindCatDocuments() {
  // Live sequence preview
  document.querySelectorAll('[data-seq-i]').forEach(el => {
    const update = () => {
      const i = Number(el.dataset.seqI);
      const k = el.dataset.seqK;
      stData.documents.sequences[i][k] = (k === 'digits' || k === 'nextNum') ? Number(el.value) : el.value;
      const prevEl = document.getElementById(`st-seq-prev-${i}`);
      if (prevEl) prevEl.textContent = buildSequencePreview(stData.documents.sequences[i]);
    };
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  });

  document.getElementById('form-doc-seq')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (persistSettings('Penomoran Dokumen', 'Simpan Sequence', 'Pola nomor otomatis diperbarui')) {
      showToast('Pola penomoran otomatis berhasil disimpan.', 'success');
    }
  });

  // PDF Save
  document.getElementById('form-doc-pdf')?.addEventListener('submit', (e) => {
    e.preventDefault();
    stData.documents.pdf = {
      letterhead: document.getElementById('st-pdf-head').value.trim(),
      showLogo: document.getElementById('st-pdf-logo').checked,
      layout: document.getElementById('st-pdf-layout').value,
      signatures: document.getElementById('st-pdf-sig').value.trim(),
      terms: document.getElementById('st-pdf-terms').value.trim(),
    };
    if (persistSettings('Template PDF', 'Simpan Template', `Tata letak ${stData.documents.pdf.layout}`)) {
      showToast('Template cetak/PDF berhasil disimpan.', 'success');
      renderActiveCategory();
    }
  });

  // Communication Template
  document.getElementById('st-comm-select')?.addEventListener('change', (e) => {
    activeCommTab = e.target.value;
    renderActiveCategory();
  });
  const subjEl = document.getElementById('st-comm-subj');
  const bodyEl = document.getElementById('st-comm-body');
  const refreshCommPrev = () => {
    document.getElementById('st-comm-prev-subj').innerHTML = renderCommSample(subjEl.value);
    document.getElementById('st-comm-prev-body').innerHTML = renderCommSample(bodyEl.value);
  };
  subjEl?.addEventListener('input', refreshCommPrev);
  bodyEl?.addEventListener('input', refreshCommPrev);

  document.querySelectorAll('[data-insert-var]').forEach(chip => {
    chip.addEventListener('click', () => {
      const token = chip.dataset.insertVar;
      const start = bodyEl.selectionStart || bodyEl.value.length;
      const end = bodyEl.selectionEnd || bodyEl.value.length;
      bodyEl.value = bodyEl.value.slice(0, start) + token + bodyEl.value.slice(end);
      bodyEl.focus();
      bodyEl.setSelectionRange(start + token.length, start + token.length);
      refreshCommPrev();
    });
  });

  document.getElementById('form-doc-comm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    stData.documents.commTemplates[activeCommTab].subject = subjEl.value.trim();
    stData.documents.commTemplates[activeCommTab].body = bodyEl.value;
    if (persistSettings('Template Komunikasi', 'Simpan Template', stData.documents.commTemplates[activeCommTab].label)) {
      showToast('Template komunikasi berhasil disimpan.', 'success');
    }
  });
}

// ============================================================
// KATEGORI 5: ALUR KERJA, PERSETUJUAN & NOTIFIKASI
// ============================================================
function renderCatWorkflow() {
  const wf = stData.workflow;
  const n = wf.notifications;
  const notifItems = [
    { key: 'pendingApproval', title: 'Pengajuan Persetujuan Tertunda', desc: 'Kirim pengingat saat ada PO, transaksi, atau penggajian menunggu persetujuan.' },
    { key: 'lowStock',        title: 'Peringatan Stok Menipis', desc: 'Notifikasi otomatis saat stok SKU turun di bawah batas reorder point.' },
    { key: 'overdueInvoice',  title: 'Tagihan / Invoice Jatuh Tempo', desc: 'Peringatan H-3 dan hari H untuk piutang pelanggan & utang vendor.' },
    { key: 'payrollRun',      title: 'Konfirmasi Proses Penggajian', desc: 'Notifikasi saat periode payroll selesai dihitung dan siap dibayarkan.' },
  ];

  return `
    <div class="st-cat-banner">
      <div>
        <h2>Alur Kerja, Persetujuan &amp; Notifikasi</h2>
        <p>Aturan approval berjenjang, saluran notifikasi dalam aplikasi/email, dan tugas terjadwal otomatis.</p>
      </div>
    </div>

    <!-- 5A. Approval Workflow -->
    <div class="st-card">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-diagram-project"></i> Alur Persetujuan Berjenjang (Approval Workflow)</h3>
          <p>Tetapkan approver berdasarkan jenis dokumen, departemen, dan rentang nominal transaksi.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="st-add-apr-btn"><i class="fa-solid fa-plus"></i> Tambah Aturan</button>
      </div>
      <div class="st-card-body">
        <div class="st-table-wrap">
          <table class="st-table">
            <thead><tr><th>Dokumen</th><th>Departemen</th><th>Rentang Nominal</th><th>Level</th><th>Approver</th><th style="width:90px">Aksi</th></tr></thead>
            <tbody>
              ${wf.approvals.map((a, i) => `
                <tr>
                  <td><strong>${esc(a.docType)}</strong></td>
                  <td>${esc(a.department)}</td>
                  <td>${formatRupiah(a.minAmount)} – ${formatRupiah(a.maxAmount)}</td>
                  <td><span class="st-pill info">Lv. ${a.level}</span></td>
                  <td>${esc(a.approver)}</td>
                  <td>
                    <div class="st-actions-cell">
                      <button type="button" class="st-icon-btn" data-edit-apr="${i}" title="Edit Aturan"><i class="fa-solid fa-pen"></i></button>
                      <button type="button" class="st-icon-btn danger" data-del-apr="${i}" title="Hapus Aturan"><i class="fa-solid fa-trash"></i></button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- 5B. Notifikasi & Peringatan -->
    <form class="st-card" id="form-wf-notif">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-bell"></i> Notifikasi &amp; Peringatan</h3>
          <p>Pilih jenis peringatan yang dikirim melalui notifikasi dalam aplikasi dan email.</p>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-table-wrap">
          <table class="st-table st-matrix">
            <thead><tr><th>Jenis Peringatan</th><th class="center">In-App</th><th class="center">Email</th></tr></thead>
            <tbody>
              ${notifItems.map(it => `
                <tr>
                  <td><strong>${it.title}</strong><br><small class="text-muted">${it.desc}</small></td>
                  <td class="center"><input type="checkbox" data-notif-k="${it.key}" data-notif-ch="inApp" ${n[it.key]?.inApp ? 'checked' : ''}></td>
                  <td class="center"><input type="checkbox" data-notif-k="${it.key}" data-notif-ch="email" ${n[it.key]?.email ? 'checked' : ''}></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <div class="st-card-footer">
        <span class="st-save-hint">Pengaturan ini berlaku untuk seluruh penerima yang ditunjuk di aturan approval.</span>
        <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
      </div>
    </form>

    <!-- 5C. Scheduled Jobs -->
    <form class="st-card" id="form-wf-jobs">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-clock-rotate-left"></i> Tugas Terjadwal (Scheduled Jobs)</h3>
          <p>Otomatisasi pengiriman laporan berkala, pembaruan kurs, dan pengingat tagihan.</p>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-table-wrap">
          <table class="st-table">
            <thead><tr><th>Nama Tugas</th><th>Frekuensi</th><th>Jam</th><th>Terakhir Jalan</th><th>Aktif</th><th style="width:60px">Tes</th></tr></thead>
            <tbody>
              ${wf.scheduledJobs.map((j, i) => `
                <tr>
                  <td><strong>${esc(j.name)}</strong></td>
                  <td>
                    <select class="form-control" style="width:115px" data-job-i="${i}" data-job-k="frequency">
                      ${['Harian', 'Mingguan', 'Bulanan'].map(f => `<option ${j.frequency === f ? 'selected' : ''}>${f}</option>`).join('')}
                    </select>
                  </td>
                  <td><input type="time" class="form-control" style="width:105px" data-job-i="${i}" data-job-k="time" value="${esc(j.time)}"></td>
                  <td><small class="text-muted">${esc(j.lastRun)}</small></td>
                  <td>
                    <label class="st-switch"><input type="checkbox" data-job-i="${i}" data-job-k="enabled" ${j.enabled ? 'checked' : ''}><span class="st-switch-track"></span></label>
                  </td>
                  <td>
                    <button type="button" class="st-icon-btn success" data-run-job="${i}" title="Jalankan Sekarang"><i class="fa-solid fa-play"></i></button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <div class="st-card-footer">
        <span class="st-save-hint">Gunakan tombol play untuk simulasi eksekusi instan.</span>
        <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
      </div>
    </form>
  `;
}

function bindCatWorkflow() {
  const openAprModal = (idx = null) => {
    const a = idx !== null ? stData.workflow.approvals[idx] : { docType: 'Purchase Order', department: 'Semua Departemen', minAmount: 0, maxAmount: 50000000, level: 1, approver: 'Finance Manager' };
    openStModal(idx !== null ? 'Edit Aturan Persetujuan' : 'Tambah Aturan Persetujuan', `
      <div class="st-grid-2">
        <div class="st-field"><label>Jenis Dokumen</label>
          <select id="m-ap-doc" class="form-control">
            ${['Purchase Order', 'Transaksi Keuangan', 'Penggajian (Payroll)', 'Proyek', 'Pengajuan Cuti'].map(d => `<option ${a.docType === d ? 'selected' : ''}>${d}</option>`).join('')}
          </select>
        </div>
        <div class="st-field"><label>Departemen</label><input id="m-ap-dept" class="form-control" value="${esc(a.department)}"></div>
        <div class="st-field"><label>Nominal Minimal (Rp)</label><input id="m-ap-min" type="number" class="form-control" value="${a.minAmount}" min="0"></div>
        <div class="st-field"><label>Nominal Maksimal (Rp)</label><input id="m-ap-max" type="number" class="form-control" value="${a.maxAmount}" min="0"></div>
        <div class="st-field"><label>Tingkat (Level)</label><input id="m-ap-lvl" type="number" class="form-control" value="${a.level}" min="1" max="5"></div>
        <div class="st-field"><label>Approver <span class="req">*</span></label><input id="m-ap-who" class="form-control" value="${esc(a.approver)}" required></div>
      </div>
    `, () => {
      const minA = Number(document.getElementById('m-ap-min').value) || 0;
      const maxA = Number(document.getElementById('m-ap-max').value) || 0;
      const approver = document.getElementById('m-ap-who').value.trim();
      if (!approver || maxA < minA) { showToast('Approver wajib diisi & nominal maks >= min.', 'error'); return false; }
      const item = { id: a.id || 'APR-' + Date.now().toString(36), docType: document.getElementById('m-ap-doc').value, department: document.getElementById('m-ap-dept').value.trim() || 'Semua Departemen', minAmount: minA, maxAmount: maxA, level: Number(document.getElementById('m-ap-lvl').value) || 1, approver };
      if (idx !== null) stData.workflow.approvals[idx] = item;
      else stData.workflow.approvals.push(item);
      persistSettings('Alur Persetujuan', idx !== null ? 'Edit Aturan' : 'Tambah Aturan', `${item.docType} → ${item.approver}`);
      showToast('Aturan persetujuan disimpan.', 'success');
      renderActiveCategory();
      return true;
    });
  };
  document.getElementById('st-add-apr-btn')?.addEventListener('click', () => openAprModal(null));
  document.querySelectorAll('[data-edit-apr]').forEach(b => b.addEventListener('click', () => openAprModal(Number(b.dataset.editApr))));
  document.querySelectorAll('[data-del-apr]').forEach(b => b.addEventListener('click', () => {
    const rem = stData.workflow.approvals.splice(Number(b.dataset.delApr), 1)[0];
    persistSettings('Alur Persetujuan', 'Hapus Aturan', rem.docType);
    showToast('Aturan persetujuan dihapus.', 'info');
    renderActiveCategory();
  }));

  document.getElementById('form-wf-notif')?.addEventListener('submit', (e) => {
    e.preventDefault();
    document.querySelectorAll('[data-notif-k]').forEach(cb => {
      const k = cb.dataset.notifK;
      const ch = cb.dataset.notifCh;
      stData.workflow.notifications[k] = stData.workflow.notifications[k] || {};
      stData.workflow.notifications[k][ch] = cb.checked;
    });
    if (persistSettings('Notifikasi', 'Simpan Peringatan', 'Preferensi in-app & email diperbarui')) {
      showToast('Pengaturan notifikasi & peringatan disimpan.', 'success');
    }
  });

  document.getElementById('form-wf-jobs')?.addEventListener('submit', (e) => {
    e.preventDefault();
    document.querySelectorAll('[data-job-i]').forEach(el => {
      const i = Number(el.dataset.jobI);
      const k = el.dataset.jobK;
      stData.workflow.scheduledJobs[i][k] = el.type === 'checkbox' ? el.checked : el.value;
    });
    if (persistSettings('Tugas Terjadwal', 'Simpan Jadwal', 'Jadwal otomatis diperbarui')) {
      showToast('Jadwal tugas otomatis disimpan.', 'success');
    }
  });
  document.querySelectorAll('[data-run-job]').forEach(b => b.addEventListener('click', () => {
    const j = stData.workflow.scheduledJobs[Number(b.dataset.runJob)];
    j.lastRun = new Date().toLocaleString('id-ID', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    persistSettings('Tugas Terjadwal', 'Eksekusi Manual', j.name);
    showToast(`Tugas "${j.name}" berhasil dijalankan.`, 'success');
    renderActiveCategory();
  }));
}

// ============================================================
// KATEGORI 6: INTEGRASI, API & MANAJEMEN DATA
// ============================================================
function renderCatIntegrations() {
  const ig = stData.integrations;
  const exportTables = ERP_SUPABASE_TABLES;

  return `
    <div class="st-cat-banner">
      <div>
        <h2>Integrasi, API &amp; Manajemen Data</h2>
        <p>Kelola API key, webhook, konektor pihak ketiga, bulk import CSV, ekspor data, serta cadangan database.</p>
      </div>
    </div>

    <!-- 6A. API Keys & Webhooks -->
    <div class="st-card">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-key"></i> Manajemen API Key &amp; Webhook</h3>
          <p>Buat kunci autentikasi API eksternal dan daftarkan endpoint webhook real-time.</p>
        </div>
        <div class="st-card-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="st-add-wh-btn"><i class="fa-solid fa-satellite-dish"></i> Tambah Webhook</button>
          <button type="button" class="btn btn-primary btn-sm" id="st-add-key-btn"><i class="fa-solid fa-plus"></i> Buat API Key</button>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-table-wrap">
          <table class="st-table">
            <thead><tr><th>Nama Kunci</th><th>Token API</th><th>Scope</th><th>Dibuat</th><th style="width:116px">Aksi</th></tr></thead>
            <tbody>
              ${ig.apiKeys.map((k, i) => {
                const shown = revealedApiKeyIds.has(k.id);
                const masked = k.key.slice(0, 12) + '••••••••••••••••' + k.key.slice(-4);
                return `
                  <tr>
                    <td><strong>${esc(k.name)}</strong></td>
                    <td><span class="st-mono-code">${esc(shown ? k.key : masked)}</span></td>
                    <td><span class="st-pill info">${esc(k.scope)}</span></td>
                    <td><small class="text-muted">${esc(k.createdAt)}</small></td>
                    <td>
                      <div class="st-actions-cell">
                        <button type="button" class="st-icon-btn" data-toggle-key="${esc(k.id)}" title="${shown ? 'Sembunyikan' : 'Tampilkan'}"><i class="fa-solid ${shown ? 'fa-eye-slash' : 'fa-eye'}"></i></button>
                        <button type="button" class="st-icon-btn" data-copy-key="${i}" title="Salin API Key"><i class="fa-solid fa-copy"></i></button>
                        <button type="button" class="st-icon-btn danger" data-del-key="${i}" title="Cabut (Revoke) Key"><i class="fa-solid fa-trash"></i></button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>

        <!-- Webhook section hanya muncul jika sudah ada webhook -->
        ${ig.webhooks.length ? `
          <div class="st-optional-box">
            <strong style="display:block;font-size:0.82rem;margin-bottom:8px;">Webhook Aktif (${ig.webhooks.length})</strong>
            <div class="st-table-wrap">
              <table class="st-table">
                <thead><tr><th>Endpoint URL</th><th>Event</th><th style="width:90px">Aksi</th></tr></thead>
                <tbody>
                  ${ig.webhooks.map((w, i) => `
                    <tr>
                      <td><span class="st-mono-code">${esc(w.url)}</span></td>
                      <td><span class="st-pill muted">${esc(w.event)}</span></td>
                      <td>
                        <div class="st-actions-cell">
                          <button type="button" class="st-icon-btn success" data-ping-wh="${i}" title="Uji Kirim Webhook"><i class="fa-solid fa-paper-plane"></i></button>
                          <button type="button" class="st-icon-btn danger" data-del-wh="${i}" title="Hapus Webhook"><i class="fa-solid fa-trash"></i></button>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}
      </div>
    </div>

    <!-- 6B. Konektor Pihak Ketiga (detail konfigurasi tersembunyi hingga diaktifkan) -->
    <form class="st-card" id="form-connectors">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-plug"></i> Konektor Pihak Ketiga</h3>
          <p>Aktifkan konektor yang dibutuhkan; form kredensial hanya ditampilkan untuk konektor aktif.</p>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-connector-grid">
          ${ig.connectors.map((cn, i) => `
            <div class="st-connector-card">
              <div class="st-connector-top">
                <div class="st-connector-id">
                  <span class="st-connector-ic"><i class="fa-solid ${cn.icon}"></i></span>
                  <div><strong>${esc(cn.name)}</strong><small>${esc(cn.subtitle)}</small></div>
                </div>
                <label class="st-switch">
                  <input type="checkbox" data-cn-toggle="${i}" ${cn.enabled ? 'checked' : ''}>
                  <span class="st-switch-track"></span>
                </label>
              </div>
              <div class="${cn.enabled ? '' : 'is-hidden'}" id="st-cn-cfg-${i}" style="display:${cn.enabled ? 'grid' : 'none'};gap:8px;padding-top:8px;border-top:1px dashed var(--border);">
                <input type="text" class="form-control" data-cn-field="accountId" data-cn-i="${i}" value="${esc(cn.accountId)}" placeholder="Merchant / Account ID">
                <input type="url" class="form-control" data-cn-field="endpoint" data-cn-i="${i}" value="${esc(cn.endpoint)}" placeholder="https://api.partner.co.id/v1">
              </div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="st-card-footer">
        <span class="st-save-hint">Konektor nonaktif disembunyikan agar antarmuka tetap bersih.</span>
        <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
      </div>
    </form>

    <!-- 6C. Impor & Ekspor Data -->
    <div class="st-card">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-file-import"></i> Impor &amp; Ekspor Data Master</h3>
          <p>Impor massal file CSV ke tabel Supabase aktif, atau ekspor data tabel menjadi CSV/JSON.</p>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-grid-2">
          <!-- Bulk Import -->
          <div class="st-optional-box" style="margin-top:0;">
            <strong style="display:block;margin-bottom:10px;font-size:0.85rem;"><i class="fa-solid fa-upload" style="color:var(--primary)"></i> Impor Massal (CSV / Excel Export)</strong>
            <div class="st-field" style="margin-bottom:10px;">
              <label for="st-imp-table">Target Modul / Tabel Supabase</label>
              <select id="st-imp-table" class="form-control">
                ${exportTables.map(t => `<option value="${t.table}">${esc(t.label)} (${t.table})</option>`).join('')}
              </select>
            </div>
            <div class="st-dropzone">
              <i class="fa-solid fa-file-csv"></i>
              <p style="font-size:0.8rem;margin-bottom:10px;">Pilih file <strong>.csv</strong> (header harus cocok dengan kolom tabel)</p>
              <input type="file" id="st-imp-file" accept=".csv,text/csv" style="display:none;">
              <button type="button" class="btn btn-secondary btn-sm" id="st-imp-pick-btn"><i class="fa-solid fa-folder-open"></i> Pilih File CSV</button>
              <div id="st-imp-status" style="margin-top:10px;font-size:0.78rem;color:var(--text-secondary);"></div>
            </div>
            <div id="st-imp-actions" style="display:none;margin-top:10px;gap:8px;justify-content:flex-end;">
              <button type="button" class="btn btn-primary btn-sm" id="st-imp-upload-btn"><i class="fa-solid fa-cloud-arrow-up"></i> Unggah ke Supabase</button>
            </div>
          </div>

          <!-- Export Data -->
          <div class="st-optional-box" style="margin-top:0;">
            <strong style="display:block;margin-bottom:10px;font-size:0.85rem;"><i class="fa-solid fa-download" style="color:var(--primary)"></i> Ekspor Data Langsung</strong>
            <div class="st-field" style="margin-bottom:10px;">
              <label for="st-exp-table">Pilih Sumber Data</label>
              <select id="st-exp-table" class="form-control">
                ${exportTables.map(t => `<option value="${t.table}">${esc(t.label)} (${t.table})</option>`).join('')}
                <option value="__settings__">Konfigurasi Pengaturan Sistem (JSON)</option>
              </select>
            </div>
            <div class="st-field" style="margin-bottom:14px;">
              <label for="st-exp-format">Format Unduhan</label>
              <select id="st-exp-format" class="form-control">
                <option value="csv">CSV (Siap dibuka di Excel)</option>
                <option value="json">JSON (Format Terstruktur)</option>
              </select>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="st-exp-run-btn" style="width:100%;justify-content:center;">
              <i class="fa-solid fa-file-export"></i> Unduh Data Sekarang
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 6D. Backup & Retensi -->
    <form class="st-card" id="form-backup">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-database"></i> Cadangan Database (Backup) &amp; Retensi Data</h3>
          <p>Unduh arsip cadangan penuh dan tetapkan lama penyimpanan data historis.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="st-backup-now-btn" title="Unduh file cadangan JSON sekarang">
          <i class="fa-solid fa-cloud-arrow-down"></i> Backup Sekarang
        </button>
      </div>
      <div class="st-card-body">
        <div class="st-grid-3" style="margin-bottom:14px;">
          <div class="st-field">
            <label for="st-bk-freq">Jadwal Backup Otomatis</label>
            <select id="st-bk-freq" class="form-control">
              ${['Harian', 'Mingguan', 'Bulanan'].map(f => `<option ${ig.backup.frequency === f ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
          </div>
          <div class="st-field">
            <label for="st-bk-ret">Retensi Data Transaksi (Tahun)</label>
            <input type="number" id="st-bk-ret" class="form-control" min="1" max="20" value="${ig.backup.retentionYears}">
          </div>
          <div class="st-field">
            <label for="st-bk-audit">Retensi Audit Log (Hari)</label>
            <input type="number" id="st-bk-audit" class="form-control" min="30" max="3650" value="${ig.backup.auditRetentionDays}">
          </div>
        </div>
        <div class="st-switch-row">
          <div class="st-switch-info">
            <strong>Cadangan Terjadwal Aktif</strong>
            <small>Cadangan terakhir: <strong>${esc(ig.backup.lastBackup)}</strong></small>
          </div>
          <label class="st-switch"><input type="checkbox" id="st-bk-auto" ${ig.backup.autoBackup ? 'checked' : ''}><span class="st-switch-track"></span></label>
        </div>
      </div>
      <div class="st-card-footer">
        <span class="st-save-hint">File backup disimpan dalam format JSON siap dipulihkan.</span>
        <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
      </div>
    </form>
  `;
}

function parseSimpleCsv(text) {
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(l => l.trim());
  if (lines.length < 2) return { headers: [], rows: [] };
  const splitRow = (line) => {
    const out = [];
    let cur = '', inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQ = !inQ;
      else if (ch === ',' && !inQ) { out.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    out.push(cur.trim());
    return out;
  };
  const headers = splitRow(lines[0]).map(h => h.replace(/^\uFEFF/, ''));
  const rows = lines.slice(1).map(l => {
    const vals = splitRow(l);
    const obj = {};
    headers.forEach((h, idx) => { if (h) obj[h] = vals[idx] ?? ''; });
    return obj;
  });
  return { headers, rows };
}

function triggerDownload(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function bindCatIntegrations() {
  // API Keys
  document.getElementById('st-add-key-btn')?.addEventListener('click', () => {
    openStModal('Buat API Key Baru', `
      <div class="st-field" style="margin-bottom:12px;"><label>Nama Integrasi <span class="req">*</span></label><input id="m-k-name" class="form-control" placeholder="Aplikasi Mobile Sales" required></div>
      <div class="st-field"><label>Hak Akses (Scope)</label>
        <select id="m-k-scope" class="form-control"><option>Read Only</option><option>Read &amp; Write</option><option>Admin Full</option></select>
      </div>
    `, () => {
      const name = document.getElementById('m-k-name').value.trim();
      if (!name) { showToast('Nama integrasi wajib diisi.', 'error'); return false; }
      const rand = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      const item = { id: 'KEY-' + Date.now().toString(36), name, key: 'erp_live_' + rand, scope: document.getElementById('m-k-scope').value, createdAt: new Date().toISOString().slice(0, 10), active: true };
      stData.integrations.apiKeys.push(item);
      revealedApiKeyIds.add(item.id);
      persistSettings('Integrasi & API', 'Buat API Key', `${name} (${item.scope})`);
      showToast('API Key baru berhasil dibuat.', 'success');
      renderActiveCategory();
      return true;
    });
  });
  document.querySelectorAll('[data-toggle-key]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.toggleKey;
    if (revealedApiKeyIds.has(id)) revealedApiKeyIds.delete(id);
    else revealedApiKeyIds.add(id);
    renderActiveCategory();
  }));
  document.querySelectorAll('[data-copy-key]').forEach(b => b.addEventListener('click', async () => {
    const k = stData.integrations.apiKeys[Number(b.dataset.copyKey)];
    try { await navigator.clipboard.writeText(k.key); showToast('API Key disalin ke clipboard.', 'success'); }
    catch { showToast('Salin manual dari tampilan API Key.', 'info'); }
  }));
  document.querySelectorAll('[data-del-key]').forEach(b => b.addEventListener('click', () => {
    const rem = stData.integrations.apiKeys.splice(Number(b.dataset.delKey), 1)[0];
    persistSettings('Integrasi & API', 'Cabut API Key', rem.name);
    showToast(`API Key "${rem.name}" dicabut.`, 'info');
    renderActiveCategory();
  }));

  // Webhooks
  document.getElementById('st-add-wh-btn')?.addEventListener('click', () => {
    openStModal('Tambah Endpoint Webhook', `
      <div class="st-field" style="margin-bottom:12px;"><label>URL Webhook (HTTPS) <span class="req">*</span></label><input id="m-wh-url" type="url" class="form-control" placeholder="https://hook.partner.id/erp" required></div>
      <div class="st-field"><label>Event Pemicu</label>
        <select id="m-wh-ev" class="form-control">
          <option>invoice.created</option><option>po.approved</option><option>inventory.low_stock</option><option>payroll.completed</option>
        </select>
      </div>
    `, () => {
      const url = document.getElementById('m-wh-url').value.trim();
      if (!/^https:\/\/.+/i.test(url)) { showToast('URL webhook harus diawali https://', 'error'); return false; }
      stData.integrations.webhooks.push({ id: 'WH-' + Date.now(), url, event: document.getElementById('m-wh-ev').value });
      persistSettings('Integrasi & API', 'Tambah Webhook', url);
      showToast('Webhook berhasil ditambahkan.', 'success');
      renderActiveCategory();
      return true;
    });
  });
  document.querySelectorAll('[data-ping-wh]').forEach(b => b.addEventListener('click', () => {
    const w = stData.integrations.webhooks[Number(b.dataset.pingWh)];
    persistSettings('Integrasi & API', 'Uji Webhook', `Ping simulasi ke ${w.url}`);
    showToast(`Payload uji untuk ${w.event} siap dikirim ke ${w.url}.`, 'info');
  }));
  document.querySelectorAll('[data-del-wh]').forEach(b => b.addEventListener('click', () => {
    const rem = stData.integrations.webhooks.splice(Number(b.dataset.delWh), 1)[0];
    persistSettings('Integrasi & API', 'Hapus Webhook', rem.url);
    showToast('Webhook dihapus.', 'info');
    renderActiveCategory();
  }));

  // Connectors
  document.querySelectorAll('[data-cn-toggle]').forEach(cb => {
    cb.addEventListener('change', () => {
      const i = Number(cb.dataset.cnToggle);
      const box = document.getElementById(`st-cn-cfg-${i}`);
      if (box) box.style.display = cb.checked ? 'grid' : 'none';
    });
  });
  document.getElementById('form-connectors')?.addEventListener('submit', (e) => {
    e.preventDefault();
    stData.integrations.connectors.forEach((cn, i) => {
      cn.enabled = !!document.querySelector(`[data-cn-toggle="${i}"]`)?.checked;
      cn.accountId = document.querySelector(`[data-cn-i="${i}"][data-cn-field="accountId"]`)?.value.trim() || '';
      cn.endpoint = document.querySelector(`[data-cn-i="${i}"][data-cn-field="endpoint"]`)?.value.trim() || '';
    });
    const activeCount = stData.integrations.connectors.filter(c => c.enabled).length;
    if (persistSettings('Integrasi & API', 'Simpan Konektor', `${activeCount} konektor aktif`)) {
      showToast('Konfigurasi konektor pihak ketiga disimpan.', 'success');
    }
  });

  // Bulk Import CSV
  const fileEl = document.getElementById('st-imp-file');
  document.getElementById('st-imp-pick-btn')?.addEventListener('click', () => fileEl?.click());
  fileEl?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseSimpleCsv(String(reader.result || ''));
      const statusEl = document.getElementById('st-imp-status');
      const actEl = document.getElementById('st-imp-actions');
      if (!parsed.rows.length) {
        pendingCsvImport = null;
        statusEl.innerHTML = `<span class="text-danger">File CSV kosong atau tidak memiliki baris data.</span>`;
        actEl.style.display = 'none';
        return;
      }
      pendingCsvImport = { fileName: file.name, ...parsed };
      statusEl.innerHTML = `<span class="text-success"><i class="fa-solid fa-check-circle"></i> <strong>${esc(file.name)}</strong>: ${parsed.rows.length} baris, ${parsed.headers.length} kolom (${esc(parsed.headers.slice(0, 5).join(', '))}${parsed.headers.length > 5 ? '...' : ''})</span>`;
      actEl.style.display = 'flex';
    };
    reader.readAsText(file);
  });

  document.getElementById('st-imp-upload-btn')?.addEventListener('click', async () => {
    if (!pendingCsvImport || !pendingCsvImport.rows.length) return;
    const table = document.getElementById('st-imp-table').value;
    const btn = document.getElementById('st-imp-upload-btn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Mengunggah...';
    try {
      const chunkSize = 200;
      for (let i = 0; i < pendingCsvImport.rows.length; i += chunkSize) {
        const batch = pendingCsvImport.rows.slice(i, i + chunkSize);
        const { error } = await db.from(table).insert(batch);
        if (error) throw error;
      }
      persistSettings('Manajemen Data', 'Impor CSV', `${pendingCsvImport.rows.length} baris ke tabel ${table}`);
      showToast(`Berhasil mengimpor ${pendingCsvImport.rows.length} baris ke tabel ${table}.`, 'success');
      pendingCsvImport = null;
      document.getElementById('st-imp-actions').style.display = 'none';
    } catch (err) {
      stData.techLogs.unshift({ time: new Date().toISOString(), level: 'ERROR', source: `Import:${table}`, message: err.message || String(err) });
      persistSettings('Manajemen Data', 'Gagal Impor CSV', err.message || 'Error');
      showToast(`Gagal impor ke ${table}: ${err.message}`, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Unggah ke Supabase';
    }
  });

  // Export Data
  document.getElementById('st-exp-run-btn')?.addEventListener('click', async () => {
    const src = document.getElementById('st-exp-table').value;
    const fmt = document.getElementById('st-exp-format').value;
    const btn = document.getElementById('st-exp-run-btn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Memproses...';
    try {
      if (src === '__settings__') {
        triggerDownload(`erp-settings-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(stData, null, 2), 'application/json');
        persistSettings('Manajemen Data', 'Ekspor Pengaturan', 'Format JSON');
        showToast('Konfigurasi sistem berhasil diunduh.', 'success');
      } else {
        const rows = await fetchAllRows(src);
        if (!rows.length) {
          showToast(`Tabel ${src} tidak memiliki data untuk diekspor.`, 'info');
        } else if (fmt === 'json') {
          triggerDownload(`erp-${src}-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(rows, null, 2), 'application/json');
        } else {
          const cols = Object.keys(rows[0]);
          const csvLines = [
            cols.join(','),
            ...rows.map(r => cols.map(c => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(','))
          ];
          triggerDownload(`erp-${src}-${new Date().toISOString().slice(0, 10)}.csv`, '\uFEFF' + csvLines.join('\n'), 'text/csv;charset=utf-8');
        }
        persistSettings('Manajemen Data', 'Ekspor Tabel', `${src} (${rows.length} baris, ${fmt.toUpperCase()})`);
        showToast(`Ekspor ${rows.length} baris dari ${src} selesai.`, 'success');
      }
    } catch (err) {
      showToast(`Gagal mengekspor data: ${err.message}`, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-file-export"></i> Unduh Data Sekarang';
    }
  });

  // Backup
  document.getElementById('st-backup-now-btn')?.addEventListener('click', () => {
    const payload = { exportedAt: new Date().toISOString(), app: 'ERP System', settings: stData };
    const dateTag = new Date().toISOString().slice(0, 10);
    triggerDownload(`erp-backup-${dateTag}.json`, JSON.stringify(payload, null, 2), 'application/json');
    stData.integrations.backup.lastBackup = new Date().toLocaleString('id-ID', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    persistSettings('Backup & Retensi', 'Backup Manual', `erp-backup-${dateTag}.json`);
    showToast('Cadangan penuh (JSON) berhasil diunduh.', 'success');
    renderActiveCategory();
  });
  document.getElementById('form-backup')?.addEventListener('submit', (e) => {
    e.preventDefault();
    stData.integrations.backup.autoBackup = document.getElementById('st-bk-auto').checked;
    stData.integrations.backup.frequency = document.getElementById('st-bk-freq').value;
    stData.integrations.backup.retentionYears = Math.max(1, Number(document.getElementById('st-bk-ret').value) || 5);
    stData.integrations.backup.auditRetentionDays = Math.max(30, Number(document.getElementById('st-bk-audit').value) || 365);
    if (persistSettings('Backup & Retensi', 'Simpan Kebijakan', `Retensi ${stData.integrations.backup.retentionYears} tahun`)) {
      showToast('Pengaturan cadangan & retensi disimpan.', 'success');
    }
  });
}

// ============================================================
// KATEGORI 7: LOG SISTEM, MODUL & LANGGANAN
// ============================================================
function renderCatSystem() {
  const sub = stData.subscription;
  const activeUsersCount = stData.users.filter(u => u.active).length;
  const quotaPct = Math.min(100, Math.round((activeUsersCount / Math.max(1, sub.maxUsers)) * 100));
  const storagePct = Math.min(100, Math.round((sub.storageUsedGb / Math.max(1, sub.storageQuotaGb)) * 100));
  const toggleableMods = ERP_ACTIVE_MODULES.filter(m => !m.core);
  const auditMods = Array.from(new Set(stData.auditLogs.map(l => l.module))).sort();

  return `
    <div class="st-cat-banner">
      <div>
        <h2>Log Sistem, Modul &amp; Langganan</h2>
        <p>Audit trail aktivitas pengguna, status sinkronisasi antar-modul Supabase, aktivasi modul, dan kuota lisensi.</p>
      </div>
    </div>

    <!-- 7A. Audit Trail -->
    <div class="st-card">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-clipboard-list"></i> Audit Trail &amp; Log Aktivitas</h3>
          <p>Setiap perubahan konfigurasi dan aksi penting tercatat otomatis beserta pengguna &amp; waktunya.</p>
        </div>
        <div class="st-card-actions">
          <button type="button" class="st-icon-btn" id="st-audit-export-btn" title="Ekspor Audit Trail (CSV)"><i class="fa-solid fa-download"></i></button>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-toolbar">
          <div class="st-toolbar-left">
            <input type="text" id="st-audit-search" class="form-control" placeholder="Cari pengguna, aksi, detail...">
            <select id="st-audit-mod-filter" class="form-control" style="max-width:190px;">
              <option value="">Semua Modul</option>
              ${auditMods.map(m => `<option value="${esc(m)}">${esc(m)}</option>`).join('')}
            </select>
          </div>
          <span class="st-pill muted" id="st-audit-count">${stData.auditLogs.length} catatan</span>
        </div>
        <div class="st-table-wrap" style="max-height:300px;overflow-y:auto;">
          <table class="st-table">
            <thead><tr><th>Waktu</th><th>Pengguna</th><th>Modul</th><th>Aktivitas</th><th>Detail Perubahan</th></tr></thead>
            <tbody id="st-audit-tbody"></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- 7B. Log Teknis & Sinkronisasi Antar-Modul -->
    <div class="st-card">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-arrows-rotate"></i> Status Sinkronisasi &amp; Log Teknis</h3>
          <p>Uji koneksi langsung ke seluruh tabel modul ERP di Supabase dan pantau log kesalahan teknis.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="st-check-sync-btn">
          <i class="fa-solid fa-rotate"></i> Cek Sinkronisasi
        </button>
      </div>
      <div class="st-card-body">
        <div class="st-table-wrap">
          <table class="st-table">
            <thead><tr><th>Modul</th><th>Tabel Supabase</th><th>Jumlah Baris</th><th>Latensi</th><th>Status</th></tr></thead>
            <tbody id="st-sync-tbody">
              ${syncStatusRows.length ? syncStatusRows.map(r => `
                <tr>
                  <td><strong>${esc(r.label)}</strong></td>
                  <td><span class="st-mono-code">${esc(r.table)}</span></td>
                  <td>${r.count !== null ? Number(r.count).toLocaleString('id-ID') : '-'}</td>
                  <td>${r.ms} ms</td>
                  <td><span class="st-pill ${r.ok ? 'ok' : 'danger'}">${r.ok ? 'Tersinkron' : esc(r.error || 'Gagal')}</span></td>
                </tr>
              `).join('') : `
                <tr><td colspan="5" class="text-muted" style="text-align:center;padding:18px;">Klik <strong>Cek Sinkronisasi</strong> untuk memverifikasi status live seluruh modul di Supabase.</td></tr>
              `}
            </tbody>
          </table>
        </div>

        <!-- Log Error Teknis hanya tampil bila ada error -->
        ${stData.techLogs.length ? `
          <div class="st-optional-box">
            <div class="st-toolbar">
              <strong>Error Log Teknis (${stData.techLogs.length})</strong>
              <button type="button" class="btn btn-secondary btn-sm" id="st-clear-techlogs">Bersihkan Log</button>
            </div>
            <div class="st-table-wrap">
              <table class="st-table">
                <thead><tr><th>Waktu</th><th>Sumber</th><th>Pesan</th></tr></thead>
                <tbody>
                  ${stData.techLogs.slice(0, 15).map(tl => `
                    <tr>
                      <td><small>${esc(formatIsoShort(tl.time))}</small></td>
                      <td><span class="st-pill danger">${esc(tl.source)}</span></td>
                      <td>${esc(tl.message)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}
      </div>
    </div>

    <!-- 7C. Manajemen Modul & Lisensi -->
    <form class="st-card" id="form-modules-license">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-cubes"></i> Manajemen Modul &amp; Ringkasan Langganan</h3>
          <p>Aktifkan atau nonaktifkan modul di sidebar ERP serta pantau kuota paket langganan Anda.</p>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-plan-hero">
          <div class="st-plan-stat">
            <span>Paket Langganan</span>
            <strong>${esc(sub.planName)}</strong>
            <div style="margin-top:6px;"><span class="st-pill ok"><i class="fa-solid fa-circle-check"></i> ${esc(sub.status)} s/d ${esc(sub.validUntil)}</span></div>
          </div>
          <div class="st-plan-stat">
            <span>Kuota Pengguna Aktif</span>
            <strong>${activeUsersCount} / ${sub.maxUsers} Akun</strong>
            <div class="st-progress"><div style="width:${quotaPct}%"></div></div>
          </div>
          <div class="st-plan-stat">
            <span>Penyimpanan Cloud</span>
            <strong>${sub.storageUsedGb} GB / ${sub.storageQuotaGb} GB</strong>
            <div class="st-progress"><div style="width:${storagePct}%"></div></div>
          </div>
        </div>

        <strong style="display:block;font-size:0.84rem;margin-bottom:10px;">Toggle Modul Aktif di Sidebar</strong>
        <div class="st-module-grid">
          ${toggleableMods.map(mod => {
            const on = stData.modules[mod.id] !== false;
            return `
              <div class="st-module-card">
                <div class="st-module-top">
                  <div class="st-connector-id">
                    <span class="st-connector-ic"><i class="fa-solid ${mod.icon}"></i></span>
                    <div><strong>${esc(mod.label)}</strong><small>Grup ${esc(mod.group)}</small></div>
                  </div>
                  <label class="st-switch">
                    <input type="checkbox" data-mod-toggle="${mod.id}" ${on ? 'checked' : ''}>
                    <span class="st-switch-track"></span>
                  </label>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
      <div class="st-card-footer">
        <span class="st-save-hint">Modul yang dinonaktifkan otomatis disembunyikan dari menu sidebar.</span>
        <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
      </div>
    </form>
  `;
}

function renderAuditTableRows() {
  const q = (document.getElementById('st-audit-search')?.value || '').trim().toLowerCase();
  const mod = document.getElementById('st-audit-mod-filter')?.value || '';
  const tbody = document.getElementById('st-audit-tbody');
  const countEl = document.getElementById('st-audit-count');
  if (!tbody) return;

  const filtered = stData.auditLogs.filter(l => {
    if (mod && l.module !== mod) return false;
    if (q) {
      const hay = `${l.user} ${l.role || ''} ${l.module} ${l.action} ${l.detail}`;
      if (!matchesSearchQuery(hay, q)) return false;
    }
    return true;
  });

  if (countEl) countEl.textContent = `${filtered.length} catatan`;
  tbody.innerHTML = filtered.length ? filtered.map(l => `
    <tr>
      <td style="white-space:nowrap;"><small class="text-muted">${esc(formatIsoShort(l.timestamp))}</small></td>
      <td><strong>${esc(l.user)}</strong><br><small class="text-muted">${esc(l.role || '')}</small></td>
      <td><span class="st-pill info">${esc(l.module)}</span></td>
      <td>${esc(l.action)}</td>
      <td>${esc(l.detail)}</td>
    </tr>
  `).join('') : `<tr><td colspan="5" class="text-muted" style="text-align:center;padding:18px;">Tidak ada catatan audit yang cocok.</td></tr>`;
}

function bindCatSystem() {
  renderAuditTableRows();
  document.getElementById('st-audit-search')?.addEventListener('input', (e) => {
    renderAuditTableRows();
    if (typeof applySearchHighlights === 'function' && !document.getElementById('st-global-search')?.value.trim()) {
      applySearchHighlights(e.target.value.trim());
    }
  });
  document.getElementById('st-audit-mod-filter')?.addEventListener('change', renderAuditTableRows);

  document.getElementById('st-audit-export-btn')?.addEventListener('click', () => {
    const header = 'ID,Waktu,Pengguna,Peran,Modul,Aktivitas,Detail';
    const lines = stData.auditLogs.map(l =>
      [l.id, l.timestamp, l.user, l.role, l.module, l.action, l.detail]
        .map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')
    );
    triggerDownload(`erp-audit-trail-${new Date().toISOString().slice(0, 10)}.csv`, '\uFEFF' + [header, ...lines].join('\n'), 'text/csv;charset=utf-8');
    showToast('Audit trail diekspor ke CSV.', 'success');
  });

  // Live Supabase sync check
  document.getElementById('st-check-sync-btn')?.addEventListener('click', async () => {
    const btn = document.getElementById('st-check-sync-btn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Memeriksa...';
    const tables = ERP_SUPABASE_TABLES;
    const results = [];
    for (const m of tables) {
      const t0 = performance.now();
      try {
        const { count, error } = await db.from(m.table).select('*', { count: 'exact', head: true });
        const ms = Math.round(performance.now() - t0);
        if (error) throw error;
        results.push({ label: m.label, table: m.table, count: count ?? 0, ms, ok: true });
      } catch (err) {
        const ms = Math.round(performance.now() - t0);
        results.push({ label: m.label, table: m.table, count: null, ms, ok: false, error: err.message });
        stData.techLogs.unshift({ time: new Date().toISOString(), level: 'ERROR', source: `Sync:${m.table}`, message: err.message });
      }
    }
    syncStatusRows = results;
    const okCount = results.filter(r => r.ok).length;
    persistSettings('Log Sistem', 'Cek Sinkronisasi', `${okCount}/${results.length} modul tersinkron`);
    showToast(`Pemeriksaan selesai: ${okCount}/${results.length} modul tersinkron.`, okCount === results.length ? 'success' : 'error');
    renderActiveCategory();
  });

  document.getElementById('st-clear-techlogs')?.addEventListener('click', () => {
    stData.techLogs = [];
    persistSettings('Log Sistem', 'Bersihkan Error Log', 'Log teknis dikosongkan');
    showToast('Error log teknis dibersihkan.', 'info');
    renderActiveCategory();
  });

  // Module toggles
  document.getElementById('form-modules-license')?.addEventListener('submit', (e) => {
    e.preventDefault();
    document.querySelectorAll('[data-mod-toggle]').forEach(cb => {
      stData.modules[cb.dataset.modToggle] = cb.checked;
    });
    const enabledCount = Object.values(stData.modules).filter(Boolean).length;
    if (persistSettings('Manajemen Modul', 'Perbarui Modul Aktif', `${enabledCount} modul aktif`)) {
      showToast('Status modul aktif berhasil diperbarui di sidebar.', 'success');
    }
  });
}

// ============================================================
// FULL-TEXT SETTINGS SEARCH INDEX (DINAMIS DARI ISI ASLI SEMUA KATEGORI)
// ============================================================
const SEARCH_SYNONYMS = {
  company:      'entitas profil perusahaan legal logo npwp pajak alamat kontak telepon email cabang gudang departemen multi-company mata uang asing kurs idr usd bahasa zona waktu wib wita wit tanggal angka fiscal tahun buku',
  profile:      'profil pribadi akun foto avatar crop hapus gambar nama tampilan display name legal name koreksi email kerja work email pemulihan recovery otp verifikasi telepon whatsapp e164 visibilitas ubah kata sandi password strength meter sesi aktif perangkat device revoke keluarkan semua',
  client:       'preferensi client tampilan pribadi bahasa language inggris english mandarin chinese simplified spanyol spanish arab arabic rtl perancis french portugis portuguese rusia russian jerman german korea korean tema dark light mode layout kepadatan compact comfortable sidebar ringkas antarmuka',
  users:        'pengguna user akun peran role rbac hak akses izin matriks view create edit delete approve keamanan sandi password 2fa totp otp session timeout sesi ip whitelist cidr sso saml oauth google azure okta',
  modules:      'modul keuangan akuntansi coa chart of accounts pajak ppn pph termin pembayaran payment terms penyusutan aset tutup buku period closing diskon pricelist penjualan pembelian sales purchasing toleransi grn inventaris gudang rak lokasi fifo fefo average serial batch reorder safety stock hr payroll gaji shift lembur cuti bpjs pph21',
  documents:    'penomoran dokumen sequence prefix awalan pemisah reset digit nomor otomatis invoice po purchase order surat jalan jurnal sku kode barang template cetak pdf kop surat tanda tangan syarat ketentuan komunikasi email pesan pengingat jatuh tempo konfirmasi pesanan variabel dinamis',
  workflow:     'alur kerja persetujuan approval workflow berjenjang nominal departemen approver notifikasi peringatan in-app email tertunda stok menipis jatuh tempo tugas terjadwal scheduled jobs cron otomatis laporan kurs',
  integrations: 'integrasi api key token webhook konektor pihak ketiga marketplace tokopedia shopee payment gateway midtrans xendit bank pos ekspedisi jne pajak efaktur djp impor import csv excel ekspor export backup cadangan database retensi',
  system:       'log sistem audit trail riwayat aktivitas pengguna teknis error sinkronisasi supabase latensi modul lisensi paket langganan kuota penyimpanan',
};

let settingsFullTextCache = null;

function extractPlainTextFromHtml(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  // Sertakan juga value dari input/textarea agar pencarian cocok dengan nilai yang tersimpan
  const inputVals = Array.from(tmp.querySelectorAll('input, textarea'))
    .map(el => el.value || el.getAttribute('value') || el.getAttribute('placeholder') || '')
    .join(' ');
  return `${tmp.textContent || ''} ${inputVals}`.replace(/\s+/g, ' ').toLowerCase();
}

function buildSettingsFullTextIndex() {
  const prevModTab = activeModuleTab;
  const prevProfTab = typeof activeProfileSubTab !== 'undefined' ? activeProfileSubTab : 'profile_info';
  const idx = {};
  const subTabs = {};
  const profSubTabs = {};

  try {
    idx.company = extractPlainTextFromHtml(renderCatCompany()) + ' ' + SEARCH_SYNONYMS.company;
    if (typeof renderCatProfile === 'function') {
      ['profile_info', 'profile_security'].forEach(pt => {
        activeProfileSubTab = pt;
        profSubTabs[pt] = extractPlainTextFromHtml(renderCatProfile());
      });
      activeProfileSubTab = prevProfTab;
      idx.profile = Object.values(profSubTabs).join(' ') + ' ' + SEARCH_SYNONYMS.profile;
    }
    idx.client = extractPlainTextFromHtml(renderCatClient()) + ' ' + SEARCH_SYNONYMS.client;
    idx.users = extractPlainTextFromHtml(renderCatUsers()) + ' ' + SEARCH_SYNONYMS.users;

    // Indeks seluruh 4 sub-tab di Kategori 3 (Konfigurasi Modul)
    ['finance', 'sales_purchasing', 'inventory', 'hr_payroll'].forEach(st => {
      activeModuleTab = st;
      subTabs[st] = extractPlainTextFromHtml(renderCatModules());
    });
    activeModuleTab = prevModTab;
    idx.modules = Object.values(subTabs).join(' ') + ' ' + SEARCH_SYNONYMS.modules;

    idx.documents = extractPlainTextFromHtml(renderCatDocuments()) + ' ' + SEARCH_SYNONYMS.documents;
    idx.workflow = extractPlainTextFromHtml(renderCatWorkflow()) + ' ' + SEARCH_SYNONYMS.workflow;
    idx.integrations = extractPlainTextFromHtml(renderCatIntegrations()) + ' ' + SEARCH_SYNONYMS.integrations;
    idx.system = extractPlainTextFromHtml(renderCatSystem()) + ' ' + SEARCH_SYNONYMS.system;
  } finally {
    activeModuleTab = prevModTab;
    if (typeof activeProfileSubTab !== 'undefined') activeProfileSubTab = prevProfTab;
  }

  // Sertakan teks tombol sub-sidebar agar selalu sinkron
  document.querySelectorAll('.st-nav-btn').forEach(b => {
    const cat = b.dataset.cat;
    if (cat && idx[cat]) idx[cat] += ' ' + (b.textContent || '').toLowerCase();
  });

  settingsFullTextCache = { cats: idx, modSubTabs: subTabs, profSubTabs };
  return settingsFullTextCache;
}

function runSettingsSearch(rawQuery) {
  const q = String(rawQuery || '').trim();
  const btns = Array.from(document.querySelectorAll('.st-nav-btn'));
  const navList = document.getElementById('st-subnav-list');
  const oldEmpty = document.getElementById('st-search-no-cat');
  if (oldEmpty) oldEmpty.remove();

  if (!q) {
    btns.forEach(b => (b.style.display = (!stAllowedCats || stAllowedCats.has(b.dataset.cat)) ? 'flex' : 'none'));
    if (typeof clearSearchHighlights === 'function') clearSearchHighlights(true);
    return;
  }

  const index = settingsFullTextCache || buildSettingsFullTextIndex();
  const matchedCats = [];

  btns.forEach(b => {
    const cat = b.dataset.cat;
    const hit = (!stAllowedCats || stAllowedCats.has(cat)) && matchesSearchQuery(index.cats[cat] || '', q);
    b.style.display = hit ? 'flex' : 'none';
    if (hit) matchedCats.push(cat);
  });

  if (!matchedCats.length) {
    if (navList) {
      const msg = document.createElement('div');
      msg.id = 'st-search-no-cat';
      msg.style.cssText = 'padding:12px 10px;font-size:0.78rem;color:var(--text-muted);text-align:center;';
      msg.textContent = `Tidak ada pengaturan cocok untuk "${q}"`;
      navList.appendChild(msg);
    }
    if (typeof applySearchHighlights === 'function') applySearchHighlights(q);
    return;
  }

  // Pertahankan kategori aktif jika masih cocok — hanya pindah jika kategori aktif tidak cocok!
  const targetCat = matchedCats.includes(activeCategory) ? activeCategory : matchedCats[0];
  let needRender = targetCat !== activeCategory;

  if (targetCat === 'modules') {
    const curSubMatches = matchesSearchQuery(index.modSubTabs[activeModuleTab] || '', q);
    if (!curSubMatches) {
      const bestSub = ['finance', 'sales_purchasing', 'inventory', 'hr_payroll']
        .find(st => matchesSearchQuery(index.modSubTabs[st] || '', q));
      if (bestSub && bestSub !== activeModuleTab) {
        activeModuleTab = bestSub;
        needRender = true;
      }
    }
  } else if (targetCat === 'profile' && index.profSubTabs && typeof activeProfileSubTab !== 'undefined') {
    const curPMatches = matchesSearchQuery(index.profSubTabs[activeProfileSubTab] || '', q);
    if (!curPMatches) {
      const bestP = ['profile_info', 'profile_security']
        .find(pt => matchesSearchQuery(index.profSubTabs[pt] || '', q));
      if (bestP && bestP !== activeProfileSubTab) {
        activeProfileSubTab = bestP;
        needRender = true;
      }
    }
  }

  if (needRender) {
    switchCategory(targetCat);
  }
  if (typeof applySearchHighlights === 'function') {
    applySearchHighlights(q);
  }
}

// ============================================================
// PAGE INITIALIZATION
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
  const auth = await requireAdmin();
  if (!auth.session) return;

  const roleBadge = document.getElementById('st-active-role-badge');
  if (roleBadge) roleBadge.innerHTML = `<i class="fa-solid fa-shield-halved"></i> ${esc(auth.role)}`;

  const isFullAdmin = !!auth.allowed;

  // Akun nonaktif tidak boleh membuka Pengaturan sama sekali
  if (auth.role === 'Inactive') {
    document.getElementById('settings-access-denied').style.display = 'block';
    document.getElementById('st-denied-role-info').textContent = `Peran Anda saat ini: ${auth.role}`;
    document.getElementById('st-reset-defaults-btn').style.display = 'none';
    return;
  }

  // Tarik pengaturan (termasuk matriks RBAC terbaru) lebih dulu agar izin kategori akurat
  if (typeof syncSettingsFromSupabase === 'function') await syncSettingsFromSupabase();

  // Hak akses Pengaturan per kategori mengikuti matriks RBAC (menu "Pengaturan"):
  // - Profil Pribadi & Preferensi Client selalu tersedia untuk SEMUA pengguna (bersifat client)
  // - Kategori sistem lainnya hanya tampil bila peran memiliki izin kategori tersebut
  // - Super Admin / Administrator: seluruh 9 kategori
  const permittedCats = typeof getAllowedSettingsCategories === 'function'
    ? getAllowedSettingsCategories(auth.role)
    : new Set(['profile', 'client']);
  const allowedCats = isFullAdmin ? null : permittedCats;
  stAllowedCats = allowedCats;
  const canManageUsers = isFullAdmin || permittedCats.has('users');
  const canViewAudit = isFullAdmin || permittedCats.has('system');

  if (allowedCats) {
    const resetBtn = document.getElementById('st-reset-defaults-btn');
    if (resetBtn) resetBtn.style.display = 'none';
    let visibleCount = 0;
    document.querySelectorAll('.st-nav-btn').forEach(btn => {
      if (!allowedCats.has(btn.dataset.cat)) btn.style.display = 'none';
      else visibleCount++;
    });
    const countEl = document.querySelector('.st-subnav-count');
    if (countEl) countEl.textContent = `${visibleCount} Bagian`;
  }

  // Tarik audit log, profil & daftar akun terdaftar terbaru dari Supabase sebelum merender
  await Promise.all([
    canViewAudit && typeof syncAuditLogsFromSupabase === 'function' ? syncAuditLogsFromSupabase() : Promise.resolve(),
    typeof syncPersonalProfileFromSupabase === 'function' ? syncPersonalProfileFromSupabase() : Promise.resolve(),
    canManageUsers ? loadUserAvatarsFromSupabase() : Promise.resolve(),
  ]);

  loadSettingsState();
  document.getElementById('settings-shell').style.display = 'grid';

  // Category nav clicks (dengan peringatan jika ada perubahan belum disimpan)
  document.querySelectorAll('.st-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetCat = btn.dataset.cat;
      if (allowedCats && !allowedCats.has(targetCat)) return;
      if (targetCat === activeCategory) return;
      requestSettingsNavigation(() => switchCategory(targetCat));
    });
  });

  // Lacak perubahan input/change pada seluruh form di panel Settings
  const panelEl = document.getElementById('settings-panel');
  const ignoreDirtyIds = new Set([
    'st-audit-search', 'st-audit-mod-filter', 'st-import-table',
    'st-export-source', 'st-export-fmt', 'st-global-search', 'st-logo-input',
    'st-role-select',
  ]);
  const markPanelDirty = (e) => {
    const t = e.target;
    if (!t || ignoreDirtyIds.has(t.id)) return;
    if (t.closest('.st-toolbar')) return;
    if (t.type === 'file') return;
    const form = t.closest('form');
    if (form && form.id && form.id !== 'form-client-appearance' && form.querySelector('button[type="submit"], input[type="submit"]')) {
      stDirtyForms.add(form.id);
    }
  };
  panelEl?.addEventListener('input', markPanelDirty);
  panelEl?.addEventListener('change', markPanelDirty);

  // Cegah berpindah ke menu ERP lain jika masih ada perubahan belum disimpan
  document.addEventListener('click', (e) => {
    if (!isSettingsDirty()) return;
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.closest('#st-unsaved-overlay') || link.closest('#st-modal-overlay')) return;
    const rawHref = (link.getAttribute('href') || '').trim();
    if (!rawHref || rawHref.startsWith('#') || rawHref.toLowerCase().startsWith('javascript:')) return;
    if (link.target === '_blank' || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    e.stopPropagation();
    requestSettingsNavigation(() => {
      window.location.href = link.href;
    });
  }, true);

  // Full-text search seluruh 8 kategori + 4 sub-tab modul
  document.getElementById('st-global-search')?.addEventListener('input', (e) => {
    runSettingsSearch(e.target.value);
  });

  // Reset defaults button (hanya mereset pengaturan sistem/perusahaan, tidak memengaruhi preferensi tampilan user lain)
  document.getElementById('st-reset-defaults-btn')?.addEventListener('click', () => {
    if (!confirm('Kembalikan seluruh pengaturan sistem/perusahaan ke nilai bawaan (default)?')) return;
    localStorage.removeItem(ERP_SETTINGS_KEY);
    loadSettingsState();
    if (typeof renderSidebar === 'function') renderSidebar();
    showToast('Pengaturan sistem dikembalikan ke bawaan default.', 'info');
    renderActiveCategory();
  });

  // Modal bindings (mendukung handler sync & async)
  document.getElementById('st-modal-close')?.addEventListener('click', closeStModal);
  document.getElementById('st-modal-cancel')?.addEventListener('click', closeStModal);
  document.getElementById('st-modal-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'st-modal-overlay') closeStModal();
  });
  document.getElementById('st-modal-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const subBtn = document.getElementById('st-modal-submit');
    if (subBtn && subBtn.disabled) return;
    if (typeof currentModalSubmitHandler === 'function') {
      const origHtml = subBtn ? subBtn.innerHTML : '';
      if (subBtn) {
        subBtn.disabled = true;
        subBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Memproses...';
      }
      try {
        const ok = await currentModalSubmitHandler();
        if (ok !== false) closeStModal();
      } finally {
        if (subBtn) {
          subBtn.disabled = false;
          if (origHtml) subBtn.innerHTML = origHtml;
        }
      }
    }
  });

  // Sinkronkan auditLogs & avatar saat profil pribadi diperbarui
  window.addEventListener('erp:profile-updated', () => {
    const fresh = getErpSettings();
    if (Array.isArray(fresh.auditLogs)) stData.auditLogs = fresh.auditLogs;
    settingsFullTextCache = null;
    if (activeCategory === 'users') {
      loadUserAvatarsFromSupabase().then(() => {
        if (activeCategory === 'users') renderActiveCategory();
      });
    }
  });

  // Baca parameter ?cat= hanya saat navigasi dari halaman lain (bukan saat refresh), lalu bersihkan URL
  const navEntry = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  const isReload = navEntry ? navEntry.type === 'reload' : (performance.navigation && performance.navigation.type === 1);
  const urlParams = new URLSearchParams(window.location.search);
  const initCat = urlParams.get('cat');

  if (initCat && window.history && typeof window.history.replaceState === 'function') {
    window.history.replaceState({}, '', window.location.pathname);
  }

  if (!isReload && initCat && (!allowedCats || allowedCats.has(initCat)) && document.querySelector(`.st-nav-btn[data-cat="${CSS.escape(initCat)}"]`)) {
    switchCategory(initCat);
  } else if (allowedCats) {
    const firstSystemCat = ['users', 'company', 'modules', 'documents', 'workflow', 'integrations', 'system'].find(c => allowedCats.has(c));
    switchCategory(firstSystemCat || 'profile');
  } else {
    switchCategory('company');
  }
});
