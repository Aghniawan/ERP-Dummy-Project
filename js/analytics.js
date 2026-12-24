// ============================================================
// ANALYTICS.JS - Reports & BI Studio (Single-Chart Live Focus)
// Tersinkronisasi langsung dengan seluruh 20 tabel ERP di Supabase.
// Tiap item data di panel kiri menampilkan 1 grafik interaktif fokus.
// ============================================================

const AN_SAVED_KEY = 'erp_analytics_saved_views_v1';
const AN_SESSION_TABS_KEY = 'erp_analytics_session_tabs_v1';

const AN_PALETTES = {
  corporate: ['#133C6D', '#F45138', '#2C2F36', '#E7D4B5', '#2563EB', '#0D9488', '#D97706', '#7C3AED', '#64748B', '#E11D48', '#0284C7', '#16A34A'],
  ocean:     ['#1D4ED8', '#2563EB', '#3B82F6', '#0EA5E9', '#06B6D4', '#0D9488', '#6366F1', '#8B5CF6', '#38BDF8', '#1E40AF', '#14B8A6', '#4F46E5'],
  vivid:     ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1', '#14B8A6', '#E11D48'],
  emerald:   ['#065F46', '#059669', '#10B981', '#34D399', '#0D9488', '#14B8A6', '#2563EB', '#0284C7', '#65A30D', '#84CC16', '#15803D', '#047857'],
  warm:      ['#9A3412', '#EA580C', '#F97316', '#FB923C', '#D97706', '#F59E0B', '#DC2626', '#E11D48', '#B45309', '#7C2D12', '#FBBF24', '#BE123C'],
};

// ============================================================
// KATALOG LENGKAP 20 SUMBER DATA ERP & METRIK GRAFIKNYA
// ============================================================
const AN_DATASETS = [
  // ---------- BUSINESS OPERATIONS ----------
  {
    id: 'sales', group: 'Operasional Bisnis', label: 'Penjualan', table: 'sales', href: 'sales.html', icon: 'fa-chart-line', branchCol: 'branch_location',
    metrics: [
      { id: 'sales_branch',   label: 'Volume Penjualan per Cabang',      ftype: 'cat',    chart: 'pie',   agg: 'sum',   format: 'rupiah', groupBy: r => r.branch_location, valOf: r => r.net_sales_idr ?? r.total_invoice_idr },
      { id: 'sales_cat',      label: 'Penjualan per Kategori Produk',    ftype: 'cat',    chart: 'pie',   agg: 'sum',   format: 'rupiah', groupBy: r => r.category,        valOf: r => r.net_sales_idr ?? r.total_invoice_idr },
      { id: 'sales_month',    label: 'Tren Penjualan Bulanan',           ftype: 'time',   chart: 'line',  agg: 'sum',   format: 'rupiah', groupBy: r => (r.period_month || String(r.order_date || '').slice(0, 7)), valOf: r => r.net_sales_idr ?? r.total_invoice_idr, isTime: true },
      { id: 'sales_profit',   label: 'Laba Kotor (Gross Profit) Cabang', ftype: 'num',    chart: 'bar',   agg: 'sum',   format: 'rupiah', groupBy: r => r.branch_location, valOf: r => r.gross_profit_idr },
      { id: 'sales_cust',     label: 'Top Pelanggan Berdasarkan Invoice',ftype: 'num',    chart: 'bar_h', agg: 'sum',   format: 'rupiah', groupBy: r => r.customer_name,   valOf: r => r.total_invoice_idr },
      { id: 'sales_pay',      label: 'Status Pembayaran Sales Order',    ftype: 'status', chart: 'doughnut', agg: 'count', format: 'count', groupBy: r => r.payment_status },
    ],
  },
  {
    id: 'finance', group: 'Operasional Bisnis', label: 'Keuangan', table: 'finance', href: 'finance.html', icon: 'fa-wallet', branchCol: 'branch_location',
    metrics: [
      { id: 'fin_type',       label: 'Arus Kas Inflow vs Outflow',       ftype: 'num',    chart: 'pie',   agg: 'sum',   format: 'rupiah', groupBy: r => r.transaction_type, valOf: r => r.total_idr ?? r.amount_idr },
      { id: 'fin_cat',        label: 'Nominal Transaksi per Kategori',   ftype: 'cat',    chart: 'bar_h', agg: 'sum',   format: 'rupiah', groupBy: r => r.category,         valOf: r => r.total_idr ?? r.amount_idr },
      { id: 'fin_branch',     label: 'Total Transaksi per Cabang',       ftype: 'cat',    chart: 'pie',   agg: 'sum',   format: 'rupiah', groupBy: r => r.branch_location,  valOf: r => r.total_idr ?? r.amount_idr },
      { id: 'fin_month',      label: 'Tren Nilai Transaksi Bulanan',     ftype: 'time',   chart: 'area',  agg: 'sum',   format: 'rupiah', groupBy: r => (r.period_month || String(r.transaction_date || '').slice(0, 7)), valOf: r => r.total_idr ?? r.amount_idr, isTime: true },
      { id: 'fin_coa',        label: 'Nominal per Akun (COA)',           ftype: 'num',    chart: 'bar_h', agg: 'sum',   format: 'rupiah', groupBy: r => r.account_name || r.account_code, valOf: r => r.total_idr ?? r.amount_idr },
      { id: 'fin_status',     label: 'Distribusi Status Transaksi',      ftype: 'status', chart: 'doughnut', agg: 'count', format: 'count', groupBy: r => r.status },
    ],
  },
  {
    id: 'purchasing', group: 'Operasional Bisnis', label: 'Pembelian', table: 'purchasing', href: 'purchasing.html', icon: 'fa-cart-shopping', branchCol: 'branch_location',
    metrics: [
      { id: 'po_branch',      label: 'Total Pembelian (PO) per Cabang',  ftype: 'cat',    chart: 'pie',   agg: 'sum',   format: 'rupiah', groupBy: r => r.branch_location, valOf: r => r.total_amount_idr },
      { id: 'po_supplier',    label: 'Top Supplier Berdasarkan Nilai PO',ftype: 'num',    chart: 'bar_h', agg: 'sum',   format: 'rupiah', groupBy: r => r.supplier_name,   valOf: r => r.total_amount_idr },
      { id: 'po_cat',         label: 'Nilai PO per Kategori Barang',     ftype: 'cat',    chart: 'doughnut', agg: 'sum', format: 'rupiah', groupBy: r => r.category,      valOf: r => r.total_amount_idr },
      { id: 'po_month',       label: 'Tren Nilai Purchase Order Bulanan',ftype: 'time',   chart: 'line',  agg: 'sum',   format: 'rupiah', groupBy: r => (r.period_month || String(r.po_date || '').slice(0, 7)), valOf: r => r.total_amount_idr, isTime: true },
      { id: 'po_status',      label: 'Distribusi Status Purchase Order', ftype: 'status', chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.po_status },
    ],
  },
  {
    id: 'inventory', group: 'Operasional Bisnis', label: 'Inventori', table: 'inventory', href: 'inventory.html', icon: 'fa-boxes-stacked', branchCol: 'branch_location',
    metrics: [
      { id: 'inv_branch',     label: 'Nilai Persediaan per Gudang',      ftype: 'num',    chart: 'pie',   agg: 'sum',   format: 'rupiah', groupBy: r => r.branch_location, valOf: r => r.stock_valuation_idr ?? ((Number(r.closing_stock_dec_2026) || 0) * (Number(r.unit_cost_idr) || 0)) },
      { id: 'inv_cat',        label: 'Nilai Stok per Kategori SKU',      ftype: 'cat',    chart: 'bar',   agg: 'sum',   format: 'rupiah', groupBy: r => r.category,        valOf: r => r.stock_valuation_idr ?? ((Number(r.closing_stock_dec_2026) || 0) * (Number(r.unit_cost_idr) || 0)) },
      { id: 'inv_status',     label: 'Distribusi Status Stok Gudang',    ftype: 'status', chart: 'doughnut', agg: 'count', format: 'count', groupBy: r => r.stock_status },
      { id: 'inv_top_sku',    label: 'Top Produk Bernilai Persediaan',   ftype: 'num',    chart: 'bar_h', agg: 'sum',   format: 'rupiah', groupBy: r => r.product_name || r.sku, valOf: r => r.stock_valuation_idr ?? ((Number(r.closing_stock_dec_2026) || 0) * (Number(r.unit_cost_idr) || 0)) },
    ],
  },

  // ---------- HR MANAGEMENT ----------
  {
    id: 'employees', group: 'Manajemen SDM', label: 'Karyawan', table: 'employees', href: 'employees.html', icon: 'fa-users', branchCol: 'branch_location',
    metrics: [
      { id: 'emp_dept',       label: 'Sebaran Karyawan per Departemen',  ftype: 'cat',    chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.department },
      { id: 'emp_branch',     label: 'Karyawan per Cabang / Lokasi',     ftype: 'cat',    chart: 'bar',   agg: 'count', format: 'count',  groupBy: r => r.branch_location || r.branch_office },
      { id: 'emp_type',       label: 'Distribusi Tipe Kepegawaian',      ftype: 'status', chart: 'doughnut', agg: 'count', format: 'count', groupBy: r => r.employment_type },
      { id: 'emp_salary',     label: 'Rata-rata Gaji Pokok Departemen',  ftype: 'num',    chart: 'bar_h', agg: 'avg',   format: 'rupiah', groupBy: r => r.department, valOf: r => r.base_salary_idr },
      { id: 'emp_status',     label: 'Status Karyawan Aktif vs Nonaktif',ftype: 'status', chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.status },
    ],
  },
  {
    id: 'attendance', group: 'Manajemen SDM', label: 'Absensi', table: 'attendance', href: 'attendance.html', icon: 'fa-clock', branchCol: 'branch_location',
    metrics: [
      { id: 'att_status',     label: 'Distribusi Status Kehadiran',      ftype: 'status', chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.status },
      { id: 'att_branch',     label: 'Total Log Kehadiran per Cabang',   ftype: 'cat',    chart: 'bar',   agg: 'count', format: 'count',  groupBy: r => r.branch_location || r.department },
      { id: 'att_month',      label: 'Tren Absensi Tercatat per Bulan',  ftype: 'time',   chart: 'line',  agg: 'count', format: 'count',  groupBy: r => String(r.date || '').slice(0, 7), isTime: true },
    ],
  },
  {
    id: 'payroll', group: 'Manajemen SDM', label: 'Penggajian', table: 'payroll', href: 'payroll.html', icon: 'fa-money-bill-wave', branchCol: 'branch_location',
    metrics: [
      { id: 'pay_month',      label: 'Total Penggajian Net per Bulan',   ftype: 'time',   chart: 'bar',   agg: 'sum',   format: 'rupiah', groupBy: r => (r.period_month || r.period), valOf: r => r.net_pay_idr ?? r.net_salary_idr, isTime: true },
      { id: 'pay_dept',       label: 'Penggajian Net per Departemen',    ftype: 'num',    chart: 'pie',   agg: 'sum',   format: 'rupiah', groupBy: r => r.department,      valOf: r => r.net_pay_idr ?? r.net_salary_idr },
      { id: 'pay_branch',     label: 'Penggajian Net per Cabang',        ftype: 'cat',    chart: 'doughnut', agg: 'sum', format: 'rupiah', groupBy: r => r.branch_location, valOf: r => r.net_pay_idr ?? r.net_salary_idr },
      { id: 'pay_status',     label: 'Status Pembayaran Slip Gaji',      ftype: 'status', chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.payment_status },
    ],
  },
  {
    id: 'hiring', group: 'Manajemen SDM', label: 'Rekrutmen', table: 'hiring', href: 'hiring.html', icon: 'fa-bullseye', branchCol: 'branch_location',
    metrics: [
      { id: 'hir_stage',      label: 'Pipeline Kandidat per Tahap',      ftype: 'status', chart: 'bar',   agg: 'count', format: 'count',  groupBy: r => r.stage },
      { id: 'hir_source',     label: 'Sumber Rekrutmen (Source)',        ftype: 'cat',    chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.source },
      { id: 'hir_dept',       label: 'Jumlah Pelamar per Departemen',    ftype: 'cat',    chart: 'doughnut', agg: 'count', format: 'count', groupBy: r => r.department },
      { id: 'hir_status',     label: 'Distribusi Status Kandidat',       ftype: 'status', chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.status || r.application_status },
    ],
  },

  // ---------- OPERATIONS & WORKSPACE ----------
  {
    id: 'projects', group: 'Operasional & Ruang Kerja', label: 'Proyek', table: 'projects', href: 'projects.html', icon: 'fa-folder-open', branchCol: 'branch_location',
    metrics: [
      { id: 'prj_cat',        label: 'Nilai Kontrak per Kategori Proyek',ftype: 'num',    chart: 'pie',   agg: 'sum',   format: 'rupiah', groupBy: r => r.project_category, valOf: r => r.phase_contract_value_idr },
      { id: 'prj_billed',     label: 'Total Tagihan per Proyek (Top)',   ftype: 'num',    chart: 'bar_h', agg: 'sum',   format: 'rupiah', groupBy: r => r.project_name,     valOf: r => r.phase_billed_amount_idr ?? r.phase_invoiced_amount_idr },
      { id: 'prj_branch',     label: 'Nilai Kontrak per Cabang',         ftype: 'cat',    chart: 'bar',   agg: 'sum',   format: 'rupiah', groupBy: r => r.branch_location,  valOf: r => r.phase_contract_value_idr },
      { id: 'prj_profit',     label: 'Gross Profit Proyek per Cabang',   ftype: 'num',    chart: 'doughnut', agg: 'sum', format: 'rupiah', groupBy: r => r.branch_location, valOf: r => r.phase_gross_profit_idr },
      { id: 'prj_status',     label: 'Distribusi Status Fase Proyek',    ftype: 'status', chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.project_status },
    ],
  },
  {
    id: 'tasks', group: 'Operasional & Ruang Kerja', label: 'Tugas', table: 'tasks', href: 'tasks.html', icon: 'fa-list-check', branchCol: 'branch_location',
    metrics: [
      { id: 'tsk_mod',        label: 'Distribusi Tugas per Modul ERP',   ftype: 'cat',    chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.erp_module },
      { id: 'tsk_status',     label: 'Tugas Berdasarkan Status',         ftype: 'status', chart: 'doughnut', agg: 'count', format: 'count', groupBy: r => r.task_status },
      { id: 'tsk_prio',       label: 'Tugas Berdasarkan Prioritas',      ftype: 'status', chart: 'bar',   agg: 'count', format: 'count',  groupBy: r => r.priority },
      { id: 'tsk_assignee',   label: 'Beban Tugas per Assignee (Top)',   ftype: 'cat',    chart: 'bar_h', agg: 'count', format: 'count',  groupBy: r => r.assignee_name },
      { id: 'tsk_overdue',    label: 'Status Ketepatan (Overdue vs Aman)',ftype: 'status',chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => (r.is_overdue === 'Yes' ? 'Overdue' : 'On-Track') },
    ],
  },
  {
    id: 'inbox', group: 'Operasional & Ruang Kerja', label: 'Kotak Masuk', table: 'inbox', href: 'inbox.html', icon: 'fa-inbox', branchCol: 'branch_location',
    metrics: [
      { id: 'ibx_mod',        label: 'Volume Pesan per Modul ERP',       ftype: 'cat',    chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.related_module || 'Umum' },
      { id: 'ibx_cat',        label: 'Pesan Berdasarkan Kategori',       ftype: 'cat',    chart: 'doughnut', agg: 'count', format: 'count', groupBy: r => r.category },
      { id: 'ibx_appr',       label: 'Status Persetujuan (Approval)',    ftype: 'status', chart: 'bar',   agg: 'count', format: 'count',  groupBy: r => r.approval_status || 'None' },
      { id: 'ibx_prio',       label: 'Pesan Berdasarkan Prioritas',      ftype: 'status', chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.priority },
      { id: 'ibx_month',      label: 'Tren Volume Pesan per Bulan',      ftype: 'time',   chart: 'line',  agg: 'count', format: 'count',  groupBy: r => (r.period_month || String(r.created_at || '').slice(0, 7)), isTime: true },
    ],
  },
  {
    id: 'calendar_events', group: 'Operasional & Ruang Kerja', label: 'Agenda Kalender', table: 'calendar_events', href: 'calendar.html', icon: 'fa-calendar-days', branchCol: 'branch',
    metrics: [
      { id: 'cal_kind',       label: 'Agenda: Rencana vs Deadline',      ftype: 'status', chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => (r.kind === 'deadline' ? 'Deadline' : 'Rencana (Plan)') },
      { id: 'cal_prio',       label: 'Agenda Kalender per Prioritas',    ftype: 'status', chart: 'bar',   agg: 'count', format: 'count',  groupBy: r => r.priority },
      { id: 'cal_month',      label: 'Agenda Kustom per Bulan',          ftype: 'time',   chart: 'line',  agg: 'count', format: 'count',  groupBy: r => String(r.event_date || '').slice(0, 7), isTime: true },
    ],
  },

  // ---------- CRM ----------
  {
    id: 'customers', group: 'CRM & Pelanggan', label: 'Pelanggan', table: 'customers', href: 'customers.html', icon: 'fa-address-book', branchCol: 'primary_branch',
    metrics: [
      { id: 'cust_inv',       label: 'Nilai Invoice H2 per Pelanggan',   ftype: 'num',    chart: 'bar_h', agg: 'sum',   format: 'rupiah', groupBy: r => r.customer_name,    valOf: r => r.total_invoice_h2_idr },
      { id: 'cust_seg',       label: 'Pelanggan Berdasarkan Segmen',     ftype: 'cat',    chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.customer_segment },
      { id: 'cust_ind',       label: 'Pelanggan Berdasarkan Industri',   ftype: 'cat',    chart: 'doughnut', agg: 'count', format: 'count', groupBy: r => r.industry },
      { id: 'cust_branch',    label: 'Nilai Invoice H2 per Cabang',      ftype: 'num',    chart: 'pie',   agg: 'sum',   format: 'rupiah', groupBy: r => r.primary_branch,   valOf: r => r.total_invoice_h2_idr },
      { id: 'cust_tier',      label: 'Distribusi Tier Pelanggan',        ftype: 'status', chart: 'bar',   agg: 'count', format: 'count',  groupBy: r => r.customer_tier },
    ],
  },
  {
    id: 'leads', group: 'CRM & Pelanggan', label: 'Peluang Penjualan', table: 'leadsopportunities', href: 'leads.html', icon: 'fa-filter-circle-dollar', branchCol: 'branch_location',
    metrics: [
      { id: 'lead_stage',     label: 'Nilai Pipeline per Stage',         ftype: 'num',    chart: 'bar',   agg: 'sum',   format: 'rupiah', groupBy: r => r.stage,            valOf: r => r.estimated_value_idr },
      { id: 'lead_seg',       label: 'Estimasi Deal per Segmen',         ftype: 'cat',    chart: 'pie',   agg: 'sum',   format: 'rupiah', groupBy: r => r.customer_segment, valOf: r => r.estimated_value_idr },
      { id: 'lead_src',       label: 'Jumlah Prospek per Lead Source',   ftype: 'cat',    chart: 'doughnut', agg: 'count', format: 'count', groupBy: r => r.lead_source },
      { id: 'lead_rep',       label: 'Nilai Pipeline per Sales Rep',     ftype: 'num',    chart: 'bar_h', agg: 'sum',   format: 'rupiah', groupBy: r => r.sales_rep_name,   valOf: r => r.estimated_value_idr },
      { id: 'lead_type',      label: 'Distribusi Deal Type',             ftype: 'status', chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.deal_type },
    ],
  },
  {
    id: 'tickets', group: 'CRM & Pelanggan', label: 'Tiket Bantuan', table: 'supporttickets', href: 'tickets.html', icon: 'fa-headset', branchCol: 'branch_location',
    metrics: [
      { id: 'tkt_cat',        label: 'Tiket per Kategori Masalah',       ftype: 'cat',    chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.ticket_category },
      { id: 'tkt_prio',       label: 'Tiket Berdasarkan Prioritas',      ftype: 'status', chart: 'bar',   agg: 'count', format: 'count',  groupBy: r => r.priority },
      { id: 'tkt_status',     label: 'Distribusi Status Tiket',          ftype: 'status', chart: 'doughnut', agg: 'count', format: 'count', groupBy: r => r.ticket_status },
      { id: 'tkt_sla',        label: 'Kepatuhan SLA (Met vs Breached)',  ftype: 'status', chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => (r.sla_breached === 'Yes' ? 'SLA Breached' : 'SLA Met') },
      { id: 'tkt_chan',       label: 'Tiket per Channel Masuk',          ftype: 'cat',    chart: 'bar',   agg: 'count', format: 'count',  groupBy: r => r.channel },
      { id: 'tkt_csat',       label: 'Rata-rata Skor CSAT per Cabang',   ftype: 'num',    chart: 'bar',   agg: 'avg',   format: 'score',  groupBy: r => r.branch_location, valOf: r => r.csat_score },
    ],
  },

  // ---------- RISK MANAGEMENT ----------
  {
    id: 'risk_register', group: 'Manajemen Risiko', label: 'Daftar Risiko', table: 'riskregister', href: 'risk-register.html', icon: 'fa-shield-halved', branchCol: 'branch_location',
    metrics: [
      { id: 'rreg_level',     label: 'Risiko per Level Residual',        ftype: 'status', chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.residual_risk_level },
      { id: 'rreg_exp',       label: 'Eksposur Tahunan per Kategori',    ftype: 'num',    chart: 'bar_h', agg: 'sum',   format: 'rupiah', groupBy: r => r.risk_category, valOf: r => r.estimated_annual_exposure_idr },
      { id: 'rreg_dept',      label: 'Jumlah Risiko per Departemen',     ftype: 'cat',    chart: 'bar',   agg: 'count', format: 'count',  groupBy: r => r.department },
      { id: 'rreg_status',    label: 'Distribusi Status Risiko',         ftype: 'status', chart: 'doughnut', agg: 'count', format: 'count', groupBy: r => r.risk_status },
    ],
  },
  {
    id: 'risk_incidents', group: 'Manajemen Risiko', label: 'Insiden Risiko', table: 'riskincidents', href: 'risk-incidents.html', icon: 'fa-bolt', branchCol: 'branch_location',
    metrics: [
      { id: 'rinc_loss_cat',  label: 'Net Financial Loss per Kategori',  ftype: 'num',    chart: 'pie',   agg: 'sum',   format: 'rupiah', groupBy: r => r.risk_category,   valOf: r => r.net_financial_loss_idr },
      { id: 'rinc_sev',       label: 'Insiden Berdasarkan Severity',     ftype: 'status', chart: 'doughnut', agg: 'count', format: 'count', groupBy: r => r.severity },
      { id: 'rinc_branch',    label: 'Net Financial Loss per Cabang',    ftype: 'num',    chart: 'bar',   agg: 'sum',   format: 'rupiah', groupBy: r => r.branch_location, valOf: r => r.net_financial_loss_idr },
      { id: 'rinc_status',    label: 'Status Penanganan Insiden',        ftype: 'status', chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.incident_status },
    ],
  },
  {
    id: 'risk_mitigations', group: 'Manajemen Risiko', label: 'Tindakan Mitigasi', table: 'riskmitigationactions', href: 'risk-mitigations.html', icon: 'fa-list-check', branchCol: 'branch_location',
    metrics: [
      { id: 'rmit_status',    label: 'Aksi Mitigasi per Status',         ftype: 'status', chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.action_status },
      { id: 'rmit_prio',      label: 'Aksi Mitigasi per Prioritas',      ftype: 'status', chart: 'bar',   agg: 'count', format: 'count',  groupBy: r => r.priority },
      { id: 'rmit_prog',      label: 'Rata-rata Progres (%) Departemen', ftype: 'num',    chart: 'bar_h', agg: 'avg',   format: 'pct',    groupBy: r => r.department, valOf: r => r.completion_pct },
      { id: 'rmit_branch',    label: 'Jumlah Aksi Mitigasi per Cabang',  ftype: 'cat',    chart: 'doughnut', agg: 'count', format: 'count', groupBy: r => r.branch_location },
    ],
  },
  {
    id: 'risk_kri', group: 'Manajemen Risiko', label: 'Pemantauan KRI', table: 'riskkrimonitoring', href: 'risk-kri.html', icon: 'fa-gauge', branchCol: 'branch_location',
    metrics: [
      { id: 'rkri_status',    label: 'Distribusi Status KRI (R/A/G)',    ftype: 'status', chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.kri_status },
      { id: 'rkri_breach',    label: 'Status Pelanggaran (Breach Flag)', ftype: 'status', chart: 'doughnut', agg: 'count', format: 'count', groupBy: r => (r.breach_flag === 'Yes' ? 'Breach (Melewati Batas)' : 'Normal (Aman)') },
      { id: 'rkri_cat',       label: 'Indikator KRI per Kategori Risiko',ftype: 'cat',    chart: 'bar',   agg: 'count', format: 'count',  groupBy: r => r.risk_category },
      { id: 'rkri_branch',    label: 'Pemantauan KRI per Cabang',        ftype: 'cat',    chart: 'bar_h', agg: 'count', format: 'count',  groupBy: r => r.branch_location },
    ],
  },
  {
    id: 'risk_audits', group: 'Manajemen Risiko', label: 'Audit Kepatuhan', table: 'riskcomplianceaudits', href: 'risk-audits.html', icon: 'fa-clipboard-check', branchCol: 'branch_location',
    metrics: [
      { id: 'raud_reg',       label: 'Skor Compliance (%) per Regulasi', ftype: 'num',    chart: 'bar_h', agg: 'avg',   format: 'pct',    groupBy: r => r.framework_regulation, valOf: r => r.compliance_score_pct },
      { id: 'raud_res',       label: 'Hasil Uji Kontrol (Control Test)', ftype: 'status', chart: 'pie',   agg: 'count', format: 'count',  groupBy: r => r.control_test_result },
      { id: 'raud_rem',       label: 'Status Remediasi Temuan Audit',    ftype: 'status', chart: 'doughnut', agg: 'count', format: 'count', groupBy: r => r.remediation_status },
      { id: 'raud_branch',    label: 'Rata-rata Skor Compliance Cabang', ftype: 'num',    chart: 'bar',   agg: 'avg',   format: 'pct',    groupBy: r => r.branch_location, valOf: r => r.compliance_score_pct },
    ],
  },
];

// ============================================================
// STATE & CACHE LIVE SUPABASE
// ============================================================
const AN_TABLE_CACHE = {}; // { tableName: [rows...] }
const AN_TABLE_COUNTS = {}; // { tableName: number }

const AN_STATE = {
  tabs: [],
  activeTabId: null,
  explorerOpen: true,
  explorerMode: 'fields', // 'fields' | 'saved'
  expandedDatasets: new Set(),
  search: '',
  ftype: 'all',
  chartInstance: null,
  lastAggregated: null, // { labels, values, colors, total, rowCount, format, labelHeading, valHeading }
  hiddenLabels: new Set(),
};

function anEsc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function findDatasetById(dsId) {
  return AN_DATASETS.find(d => d.id === dsId) || AN_DATASETS[0];
}

function findMetricById(dsId, metricId) {
  const ds = findDatasetById(dsId);
  return ds.metrics.find(m => m.id === metricId) || ds.metrics[0];
}

function getCompactUnitsForLang(lang) {
  switch (lang) {
    case 'id': return { t: 'T',  b: 'M',   m: 'jt',  dec: ',', loc: 'id-ID' };
    case 'zh': return { t: '万亿', b: '十亿', m: '百万', dec: '.', loc: 'zh-CN' };
    case 'es': return { t: 'B',  b: 'mil M', m: 'M',  dec: ',', loc: 'es-ES' };
    case 'ar': return { t: 'ت',  b: 'مليار', m: 'مليون', dec: '.', loc: 'ar-SA' };
    case 'fr': return { t: 'T',  b: 'Md',  m: 'M',   dec: ',', loc: 'fr-FR' };
    case 'pt': return { t: 'T',  b: 'bi',  m: 'mi',  dec: ',', loc: 'pt-BR' };
    case 'ru': return { t: 'трлн', b: 'млрд', m: 'млн', dec: ',', loc: 'ru-RU' };
    case 'de': return { t: 'Bio.', b: 'Mrd.', m: 'Mio.', dec: ',', loc: 'de-DE' };
    case 'ko': return { t: '조',  b: '십억', m: '백만', dec: '.', loc: 'ko-KR' };
    default:   return { t: 'T',  b: 'B',   m: 'M',   dec: '.', loc: 'en-US' };
  }
}

function formatMetricVal(val, format) {
  const n = Number(val || 0);
  if (!Number.isFinite(n)) return '-';
  const lang = typeof getActiveErpLanguage === 'function' ? getActiveErpLanguage() : 'id';
  const u = getCompactUnitsForLang(lang);
  if (format === 'rupiah') {
    const abs = Math.abs(n);
    if (abs >= 1e12) return `Rp ${(n / 1e12).toFixed(2).replace('.', u.dec)} ${u.t}`;
    if (abs >= 1e9)  return `Rp ${(n / 1e9).toFixed(2).replace('.', u.dec)} ${u.b}`;
    if (abs >= 1e6)  return `Rp ${(n / 1e6).toFixed(1).replace('.', u.dec)} ${u.m}`;
    return formatRupiah(Math.round(n));
  }
  if (format === 'pct') return `${n.toFixed(1).replace('.', u.dec)}%`;
  if (format === 'score') return `${n.toFixed(2)} / 5`;
  return Math.round(n).toLocaleString(u.loc);
}

function formatMetricValFull(val, format) {
  const n = Number(val || 0);
  if (!Number.isFinite(n)) return '-';
  const lang = typeof getActiveErpLanguage === 'function' ? getActiveErpLanguage() : 'id';
  const u = getCompactUnitsForLang(lang);
  if (format === 'rupiah') return formatRupiah(Math.round(n));
  if (format === 'pct') return `${n.toFixed(2).replace('.', u.dec)}%`;
  if (format === 'score') return `${n.toFixed(2)} / 5`;
  return Math.round(n).toLocaleString(u.loc);
}

function getActiveTab() {
  return AN_STATE.tabs.find(t => t.id === AN_STATE.activeTabId) || AN_STATE.tabs[0];
}

function createViewTab(dsId = 'sales', metricId = 'sales_branch', customCfg = null) {
  const ds = findDatasetById(dsId);
  const metric = customCfg ? null : findMetricById(dsId, metricId);
  return {
    id: 'TAB-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    kind: 'view',
    title: customCfg ? customCfg.title : `${ds.label}: ${metric.label}`,
    dsId: ds.id,
    metricId: metric ? metric.id : null,
    custom: customCfg || null,
    chartType: customCfg ? customCfg.chart : metric.chart,
    palette: 'corporate',
    sort: (metric && metric.isTime) ? 'alpha' : 'desc', // 'desc' | 'asc' | 'alpha'
    branch: '',
    topN: (metric && metric.isTime) ? 0 : 10,
    aggMode: 'auto', // 'auto' | 'sum' | 'count' | 'avg'
    showPct: true,
    showLegend: true,
    layout: 'chart', // 'chart' | 'split' | 'table'
  };
}

// ============================================================
// PENGAMBILAN DATA LIVE SUPABASE (PER TABEL + CACHE)
// ============================================================
async function ensureTableRows(table, force = false) {
  if (!force && Array.isArray(AN_TABLE_CACHE[table])) {
    return AN_TABLE_CACHE[table];
  }
  let rows = await fetchAllRows(table, { chunkSize: 1000, maxRows: 12000 });
  if (table === 'inbox' && typeof filterInboxMessagesForUser === 'function') {
    const meta = typeof getInboxMeta === 'function' ? getInboxMeta() : {};
    rows = filterInboxMessagesForUser(rows, null, meta.threadAssign);
  }
  AN_TABLE_CACHE[table] = rows;
  AN_TABLE_COUNTS[table] = rows.length;
  return rows;
}

async function fetchAllTableCountsBackground() {
  if (typeof db === 'undefined' || !isSupabaseConfigured()) return;
  await Promise.all(AN_DATASETS.map(async ds => {
    try {
      const { count, error } = await db.from(ds.table).select('*', { count: 'exact', head: true });
      if (!error && count != null) {
        AN_TABLE_COUNTS[ds.table] = Number(count);
      }
    } catch {}
  }));
  renderExplorerTree();
  const active = getActiveTab();
  if (active && active.kind === 'guide') renderGettingStarted();
}

// ============================================================
// AGREGASI DATA MENJADI SATU GRAFIK
// ============================================================
function aggregateForTab(tab, rows) {
  const ds = findDatasetById(tab.dsId);
  const metric = tab.custom ? null : findMetricById(tab.dsId, tab.metricId);

  // Filter cabang jika dipilih
  let working = rows;
  if (tab.branch && ds.branchCol) {
    working = rows.filter(r => String(r[ds.branchCol] || r.branch_location || r.primary_branch || r.branch || '').trim() === tab.branch);
  }

  const groupFn = tab.custom
    ? (r => r[tab.custom.groupCol])
    : metric.groupBy;
  const valFn = tab.custom
    ? (r => (tab.custom.valCol ? r[tab.custom.valCol] : 1))
    : (metric.valOf || (() => 1));

  const effAgg = tab.aggMode !== 'auto'
    ? tab.aggMode
    : (tab.custom ? tab.custom.agg : metric.agg);

  const effFormat = effAgg === 'count'
    ? 'count'
    : (tab.custom ? tab.custom.format : metric.format);

  const buckets = new Map();
  for (let i = 0; i < working.length; i++) {
    const r = working[i];
    let rawKey = groupFn(r);
    let label = String(rawKey ?? '').trim();
    if (!label || label === 'null' || label === 'undefined') label = 'Tidak Ditentukan';
    if ((metric && metric.isTime) && /^\d{4}-\d{2}$/.test(label)) {
      label = label; // simpan YYYY-MM dulu agar sort kronologis akurat
    }

    let b = buckets.get(label);
    if (!b) {
      b = { label, sum: 0, count: 0, validCount: 0 };
      buckets.set(label, b);
    }
    b.count += 1;
    const rawVal = valFn(r);
    if (rawVal !== null && rawVal !== '' && rawVal !== undefined && !isNaN(Number(rawVal))) {
      b.sum += Number(rawVal);
      b.validCount += 1;
    }
  }

  let entries = Array.from(buckets.values()).map(b => {
    let val = b.count;
    if (effAgg === 'sum') val = b.sum;
    else if (effAgg === 'avg') val = b.validCount > 0 ? (b.sum / b.validCount) : 0;
    return { rawLabel: b.label, label: /^\d{4}-\d{2}$/.test(b.label) ? formatPeriodMonth(b.label) : b.label, value: val, count: b.count };
  });

  // Sort
  if (tab.sort === 'alpha') {
    entries.sort((a, b) => a.rawLabel.localeCompare(b.rawLabel, 'id-ID'));
  } else if (tab.sort === 'asc') {
    entries.sort((a, b) => a.value - b.value);
  } else {
    entries.sort((a, b) => b.value - a.value);
  }

  // Batas Top-N (+ Lainnya)
  if (tab.topN > 0 && entries.length > tab.topN) {
    const head = entries.slice(0, tab.topN);
    const tail = entries.slice(tab.topN);
    const otherVal = effAgg === 'avg'
      ? (tail.reduce((s, x) => s + x.value, 0) / tail.length)
      : tail.reduce((s, x) => s + x.value, 0);
    head.push({ rawLabel: '__others__', label: `Lainnya (${tail.length})`, value: otherVal, count: tail.reduce((s, x) => s + x.count, 0) });
    entries = head;
  }

  const palette = AN_PALETTES[tab.palette] || AN_PALETTES.corporate;
  const colors = entries.map((_, idx) => palette[idx % palette.length]);
  const total = entries.reduce((s, e) => s + Math.max(0, Number(e.value) || 0), 0);

  return {
    entries,
    labels: entries.map(e => e.label),
    values: entries.map(e => e.value),
    colors,
    total,
    rowCount: working.length,
    totalTableRows: rows.length,
    format: effFormat,
    agg: effAgg,
    labelHeading: tab.custom ? tab.custom.groupCol.replace(/_/g, ' ') : 'Kategori / Kelompok',
    valHeading: effAgg === 'count' ? 'Jumlah Data' : (effAgg === 'avg' ? 'Rata-rata' : 'Total Nilai'),
  };
}

// ============================================================
// RENDER TABS, EXPLORER TREE & SAVED VIEWS
// ============================================================
function renderTabs() {
  const wrap = document.getElementById('an-tabs-list');
  if (!wrap) return;
  wrap.innerHTML = AN_STATE.tabs.map(t => {
    const active = t.id === AN_STATE.activeTabId ? 'active' : '';
    const icon = t.kind === 'guide' ? 'fa-house' : 'fa-bolt';
    const closeBtn = t.kind !== 'guide'
      ? `<span class="an-tab-close" data-close-tab="${anEsc(t.id)}" title="Tutup Tab">&times;</span>`
      : '';
    return `
      <button type="button" class="an-tab ${active}" data-tab-id="${anEsc(t.id)}" role="tab" aria-selected="${active ? 'true' : 'false'}" title="${anEsc(t.title)}">
        <i class="fa-solid ${icon}" style="font-size:0.7rem;"></i>
        <span class="an-tab-label">${anEsc(t.title)}</span>
        ${closeBtn}
      </button>`;
  }).join('');
}

function saveAnalyticsSessionTabs() {
  try {
    const curUser = JSON.parse(localStorage.getItem('erp_user') || '{}');
    sessionStorage.setItem(AN_SESSION_TABS_KEY, JSON.stringify({
      userKey: String(curUser.id || curUser.email || '').toLowerCase(),
      tabs: AN_STATE.tabs,
      activeTabId: AN_STATE.activeTabId,
    }));
  } catch {}
}

function loadAnalyticsSessionTabs(guideTab) {
  try {
    const curUser = JSON.parse(localStorage.getItem('erp_user') || '{}');
    const curKey = String(curUser.id || curUser.email || '').toLowerCase();
    const raw = sessionStorage.getItem(AN_SESSION_TABS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.userKey !== curKey || !Array.isArray(parsed.tabs) || !parsed.tabs.length) return null;
    const hasGuide = parsed.tabs.some(t => t.id === 'TAB-GUIDE');
    const tabs = hasGuide ? parsed.tabs : [...parsed.tabs, guideTab];
    const activeTabId = tabs.some(t => t.id === parsed.activeTabId) ? parsed.activeTabId : 'TAB-GUIDE';
    return { tabs, activeTabId };
  } catch {
    return null;
  }
}

function renderExplorerTree() {
  const treeEl = document.getElementById('an-tree');
  if (!treeEl) return;

  const activeTab = getActiveTab();
  const q = AN_STATE.search.trim().toLowerCase();
  const ftype = AN_STATE.ftype;
  const groups = [...new Set(AN_DATASETS.map(d => d.group))];

  let html = '';
  let totalVisible = 0;

  groups.forEach(grp => {
    const dsList = AN_DATASETS.filter(d => d.group === grp);
    let grpHtml = '';

    dsList.forEach(ds => {
      const dsMatch = !q || matchesSearchQuery(`${ds.label} ${ds.table} ${ds.group}`, q);
      const visibleMetrics = ds.metrics.filter(m => {
        if (ftype !== 'all' && m.ftype !== ftype) return false;
        if (!q) return true;
        return dsMatch || matchesSearchQuery(`${m.label} ${ds.label} ${ds.table}`, q);
      });

      if (!visibleMetrics.length) return;
      totalVisible += visibleMetrics.length;

      const expanded = q || ftype !== 'all' || AN_STATE.expandedDatasets.has(ds.id);
      const cnt = AN_TABLE_COUNTS[ds.table];
      const cntBadge = cnt != null ? `<span class="an-ds-cnt">${cnt.toLocaleString('id-ID')}</span>` : '';

      grpHtml += `
        <div class="an-ds-node ${expanded ? 'expanded' : ''}" data-ds="${anEsc(ds.id)}">
          <button type="button" class="an-ds-head" data-toggle-ds="${anEsc(ds.id)}">
            <i class="fa-solid fa-caret-right an-ds-caret"></i>
            <i class="fa-solid ${ds.icon} an-ds-icon"></i>
            <span class="an-ds-title">${anEsc(ds.label)}</span>
            ${cntBadge}
          </button>
          <div class="an-ds-children">
            ${visibleMetrics.map(m => {
              const isAct = activeTab && activeTab.kind === 'view' && !activeTab.custom && activeTab.dsId === ds.id && activeTab.metricId === m.id;
              const ic = m.chart === 'pie' || m.chart === 'doughnut' ? 'fa-chart-pie'
                : m.chart === 'line' || m.chart === 'area' ? 'fa-chart-line' : 'fa-chart-column';
              return `
                <button type="button" class="an-metric-btn ${isAct ? 'active' : ''}" data-pick-ds="${anEsc(ds.id)}" data-pick-metric="${anEsc(m.id)}" title="${anEsc(ds.label + ' — ' + m.label)}">
                  <i class="fa-solid ${ic}"></i>
                  <span class="an-metric-label">${anEsc(m.label)}</span>
                </button>`;
            }).join('')}
          </div>
        </div>`;
    });

    if (grpHtml) {
      html += `<div class="an-group-label">${anEsc(grp)}</div>${grpHtml}`;
    }
  });

  if (!totalVisible) {
    html = `<div style="padding:26px 12px;text-align:center;color:var(--text-muted);font-size:0.78rem;">Tidak ada sumber data atau grafik cocok untuk "${anEsc(AN_STATE.search)}".</div>`;
  }
  treeEl.innerHTML = html;
}

function getSavedViews() {
  try {
    const raw = localStorage.getItem(AN_SAVED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function renderSavedViews() {
  const el = document.getElementById('an-saved-list');
  if (!el) return;
  const saved = getSavedViews();
  if (!saved.length) {
    el.innerHTML = `<div style="padding:24px 12px;text-align:center;color:var(--text-muted);font-size:0.78rem;">Belum ada tampilan grafik tersimpan.<br>Klik ikon <i class="fa-regular fa-bookmark"></i> di toolbar untuk menyimpan grafik favorit.</div>`;
    return;
  }
  el.innerHTML = saved.map((sv, idx) => `
    <div class="an-saved-item" data-open-saved="${idx}">
      <div style="min-width:0;flex:1;">
        <div class="an-saved-title">${anEsc(sv.title)}</div>
        <div class="an-saved-sub">${anEsc(sv.chartType.toUpperCase())} • ${anEsc(sv.palette)}</div>
      </div>
      <button type="button" class="an-mini-icon-btn" data-del-saved="${idx}" title="Hapus Bookmark" aria-label="Hapus Bookmark">
        <i class="fa-regular fa-trash-can" style="color:var(--danger);"></i>
      </button>
    </div>`).join('');
}

// ============================================================
// RENDER AREA KANAN: SATU GRAFIK FOKUS + LEGENDA + TABEL
// ============================================================
async function renderActiveTab(forceRefresh = false) {
  saveAnalyticsSessionTabs();
  renderTabs();
  renderExplorerTree();

  const tab = getActiveTab();
  const toolbar = document.getElementById('an-toolbar');
  const metaBar = document.getElementById('an-chart-meta');
  const chartArea = document.getElementById('an-chart-area');
  const tableArea = document.getElementById('an-table-area');
  const guideArea = document.getElementById('an-guide-area');
  const statusBar = document.getElementById('an-status-metrics');

  if (!tab) return;

  if (tab.kind === 'guide') {
    const stageEl = document.getElementById('an-stage');
    if (stageEl) {
      stageEl.classList.remove('layout-chart', 'layout-split', 'layout-table');
      stageEl.classList.add('layout-guide');
    }
    if (toolbar) toolbar.style.display = 'none';
    if (metaBar) metaBar.style.display = 'none';
    if (chartArea) chartArea.style.display = 'none';
    if (tableArea) tableArea.style.display = 'none';
    if (guideArea) guideArea.style.display = 'block';
    const loadingEl = document.getElementById('an-loading');
    if (loadingEl) loadingEl.style.display = 'none';
    renderGettingStarted();
    if (statusBar) statusBar.innerHTML = `<span><strong>${AN_DATASETS.length}</strong> sumber data ERP tersinkronisasi live dari Supabase</span>`;
    return;
  }

  if (toolbar) toolbar.style.display = 'flex';
  if (metaBar) metaBar.style.display = 'flex';
  if (guideArea) guideArea.style.display = 'none';

  // Sinkronkan kontrol toolbar dengan state tab
  document.getElementById('an-palette').value = tab.palette;
  document.getElementById('an-f-topn').value = String(tab.topN);
  document.getElementById('an-f-agg').value = tab.aggMode;
  document.getElementById('an-f-pct').checked = !!tab.showPct;
  document.getElementById('an-tb-legend')?.classList.toggle('active', !!tab.showLegend);
  document.getElementById('an-tb-toggle-table')?.classList.toggle('active', tab.layout !== 'chart');
  document.getElementById('an-tb-filter')?.classList.toggle('active', !!(tab.branch || tab.aggMode !== 'auto'));
  syncBookmarkButton(tab);

  const sortBtn = document.getElementById('an-tb-sort');
  if (sortBtn) {
    if (tab.sort === 'desc') { sortBtn.innerHTML = '<i class="fa-solid fa-arrow-down-wide-short"></i>'; sortBtn.title = 'Urutkan: Tertinggi → Terendah'; }
    else if (tab.sort === 'asc') { sortBtn.innerHTML = '<i class="fa-solid fa-arrow-up-short-wide"></i>'; sortBtn.title = 'Urutkan: Terendah → Tertinggi'; }
    else { sortBtn.innerHTML = '<i class="fa-solid fa-arrow-down-a-z"></i>'; sortBtn.title = 'Urutkan: Alfabet / Kronologis'; }
  }

  // Apply layout mode (chart / split / table)
  const stageEl = document.getElementById('an-stage');
  if (stageEl) {
    stageEl.classList.remove('layout-guide', 'layout-chart', 'layout-split', 'layout-table');
    stageEl.classList.add(`layout-${tab.layout}`);
  }
  if (chartArea) chartArea.style.display = tab.layout === 'table' ? 'none' : 'flex';
  if (tableArea) tableArea.style.display = tab.layout === 'chart' ? 'none' : 'flex';

  const ds = findDatasetById(tab.dsId);
  const metric = tab.custom ? null : findMetricById(tab.dsId, tab.metricId);

  document.getElementById('an-chart-title').textContent = tab.custom ? tab.custom.title : `${ds.label} — ${metric.label}`;
  document.getElementById('an-source-chip').innerHTML = `<i class="fa-solid fa-table"></i> ${anEsc(ds.table)}`;
  const openLink = document.getElementById('an-open-mod-link');
  if (openLink) openLink.href = ds.href;

  // Muat data live dari Supabase
  const loadingEl = document.getElementById('an-loading');
  const loadingTxt = document.getElementById('an-loading-text');
  if (loadingEl && (forceRefresh || !AN_TABLE_CACHE[ds.table])) {
    if (loadingTxt) loadingTxt.textContent = `Mengambil data live tabel "${ds.table}" dari Supabase...`;
    loadingEl.style.display = 'flex';
  }

  try {
    const rows = await ensureTableRows(ds.table, forceRefresh);
    populateBranchFilterOptions(ds, rows, tab.branch);
    AN_STATE.hiddenLabels.clear();
    const agg = aggregateForTab(tab, rows);
    AN_STATE.lastAggregated = agg;

    document.getElementById('an-live-text').textContent = `Data Langsung · ${agg.rowCount.toLocaleString('id-ID')} baris`;
    document.getElementById('an-chart-sub').textContent = tab.branch
      ? `Filter cabang: ${tab.branch} • ${agg.labels.length} kelompok • Agregasi: ${agg.agg.toUpperCase()}`
      : `Seluruh cabang • ${agg.labels.length} kelompok dari ${agg.totalTableRows.toLocaleString('id-ID')} baris Supabase`;

    renderSingleChart(tab, agg);
    renderBreakdownTable(agg);
    renderBottomMetrics(agg);
  } catch (err) {
    console.error('Analytics load error:', err);
    showToast(`Gagal memuat tabel "${ds.table}": ${err?.message || err}`, 'error');
    document.getElementById('an-chart-sub').textContent = `Gagal memuat data: ${err?.message || 'Periksa koneksi Supabase'}`;
  } finally {
    if (loadingEl) loadingEl.style.display = 'none';
  }
}

function populateBranchFilterOptions(ds, rows, currentBranch) {
  const sel = document.getElementById('an-f-branch');
  if (!sel) return;
  const col = ds.branchCol;
  const branches = col
    ? [...new Set(rows.map(r => String(r[col] || '').trim()).filter(Boolean))].sort()
    : [];
  sel.innerHTML = `<option value="">Semua Cabang (${branches.length || 'Global'})</option>` +
    branches.map(b => `<option value="${anEsc(b)}" ${b === currentBranch ? 'selected' : ''}>${anEsc(b)}</option>`).join('');
  sel.disabled = branches.length === 0;
}

function renderSingleChart(tab, agg) {
  const canvas = document.getElementById('an-main-canvas');
  const legendEl = document.getElementById('an-side-legend');
  if (!canvas) return;

  if (AN_STATE.chartInstance) {
    AN_STATE.chartInstance.destroy();
    AN_STATE.chartInstance = null;
  }

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.08)';
  const tickColor = isDark ? '#94A3B8' : '#475569';

  const isRadial = tab.chartType === 'pie' || tab.chartType === 'doughnut' || tab.chartType === 'polarArea';
  const isHoriz = tab.chartType === 'bar_h';
  const isLine = tab.chartType === 'line' || tab.chartType === 'area';
  const chartJsType = isHoriz ? 'bar' : (tab.chartType === 'area' ? 'line' : tab.chartType);

  // Saring item yang disembunyikan oleh klik legenda
  const activeEntries = agg.entries.map((e, i) => ({ ...e, color: agg.colors[i], hidden: AN_STATE.hiddenLabels.has(e.label) }));
  const visible = activeEntries.filter(e => !e.hidden);
  const visibleTotal = visible.reduce((s, e) => s + Math.max(0, Number(e.value) || 0), 0);

  const primaryColor = (AN_PALETTES[tab.palette] || AN_PALETTES.corporate)[0];
  const dataset = {
    label: agg.valHeading,
    data: visible.map(e => e.value),
    backgroundColor: isLine
      ? (tab.chartType === 'area' ? primaryColor + '2E' : primaryColor)
      : visible.map(e => e.color),
    borderColor: isLine ? primaryColor : (isRadial ? (isDark ? '#0F172A' : '#FFFFFF') : visible.map(e => e.color)),
    borderWidth: isRadial ? 2 : (isLine ? 3 : 0),
    borderRadius: chartJsType === 'bar' ? 6 : 0,
    fill: tab.chartType === 'area',
    tension: 0.34,
    pointRadius: isLine ? 4 : 0,
    pointHoverRadius: isLine ? 6 : 0,
    hoverOffset: isRadial ? 10 : 0,
  };

  AN_STATE.chartInstance = new Chart(canvas.getContext('2d'), {
    type: chartJsType,
    data: {
      labels: visible.map(e => e.label),
      datasets: [dataset],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: isHoriz ? 'y' : 'x',
      animation: { duration: 420 },
      plugins: {
        legend: { display: false }, // Gunakan legenda kanan kustom ala Unanet ExpressView!
        tooltip: {
          backgroundColor: isDark ? '#1E293B' : '#0F172A',
          titleColor: '#F8FAFC',
          bodyColor: '#E2E8F0',
          padding: 11,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => {
              const v = Number(ctx.raw || 0);
              const pct = visibleTotal > 0 ? ((Math.max(0, v) / visibleTotal) * 100).toFixed(1) : '0.0';
              return ` ${formatMetricValFull(v, agg.format)} (${pct}%)`;
            },
          },
        },
      },
      scales: isRadial ? {} : {
        x: {
          grid: { color: isHoriz ? gridColor : 'transparent' },
          ticks: {
            color: tickColor,
            font: { size: 11 },
            callback: isHoriz ? (v) => formatMetricVal(v, agg.format) : undefined,
          },
        },
        y: {
          beginAtZero: true,
          grid: { color: isHoriz ? 'transparent' : gridColor },
          ticks: {
            color: tickColor,
            font: { size: 11 },
            callback: isHoriz ? undefined : (v) => formatMetricVal(v, agg.format),
          },
        },
      },
    },
  });

  // Render Legenda Kanan Interaktif (klik untuk sembunyikan/tampilkan slice!)
  if (legendEl) {
    if (!tab.showLegend) {
      legendEl.style.display = 'none';
    } else {
      legendEl.style.display = 'flex';
      legendEl.innerHTML = activeEntries.map(e => {
        const pct = visibleTotal > 0 && !e.hidden ? ((Math.max(0, Number(e.value) || 0) / visibleTotal) * 100).toFixed(1) : '0.0';
        const valText = tab.showPct
          ? `${formatMetricVal(e.value, agg.format)} (${pct}%)`
          : formatMetricVal(e.value, agg.format);
        return `
          <button type="button" class="an-leg-item ${e.hidden ? 'hidden-slice' : ''}" data-leg-label="${anEsc(e.label)}" title="Klik untuk sembunyikan / tampilkan ${anEsc(e.label)}">
            <span class="an-leg-dot" style="background:${e.color};"></span>
            <span class="an-leg-info">
              <div class="an-leg-name">${anEsc(e.label)}</div>
              <div class="an-leg-val">${anEsc(valText)}</div>
            </span>
          </button>`;
      }).join('');
    }
  }
}

function renderBreakdownTable(agg) {
  const tbody = document.getElementById('an-table-body');
  const thLbl = document.getElementById('an-th-label');
  const thVal = document.getElementById('an-th-val');
  const info = document.getElementById('an-table-row-info');
  if (!tbody) return;

  if (thLbl) thLbl.textContent = agg.labelHeading;
  if (thVal) thVal.textContent = agg.valHeading;
  if (info) info.textContent = `${agg.entries.length} kategori • ${agg.rowCount.toLocaleString('id-ID')} baris sumber`;

  const maxVal = Math.max(...agg.entries.map(e => Math.abs(Number(e.value) || 0)), 1);
  tbody.innerHTML = agg.entries.map((e, i) => {
    const pct = agg.total > 0 ? ((Math.max(0, Number(e.value) || 0) / agg.total) * 100).toFixed(1) : '0.0';
    const barW = Math.round((Math.abs(Number(e.value) || 0) / maxVal) * 100);
    return `
      <tr>
        <td style="color:var(--text-muted);">${i + 1}</td>
        <td>
          <span style="display:inline-flex;align-items:center;gap:8px;font-weight:600;">
            <span class="an-leg-dot" style="background:${agg.colors[i]};"></span>
            ${anEsc(e.label)}
          </span>
        </td>
        <td style="text-align:right;font-weight:700;font-variant-numeric:tabular-nums;">${anEsc(formatMetricValFull(e.value, agg.format))}</td>
        <td style="text-align:right;color:var(--text-secondary);">${pct}%</td>
        <td>
          <div class="an-bar-track"><div class="an-bar-fill" style="width:${barW}%;background:${agg.colors[i]};"></div></div>
        </td>
      </tr>`;
  }).join('');
}

function renderBottomMetrics(agg) {
  const el = document.getElementById('an-status-metrics');
  if (!el) return;
  const top = agg.entries.slice().sort((a, b) => b.value - a.value)[0];
  const totalTxt = agg.agg === 'avg'
    ? `Rata-rata: <strong>${anEsc(formatMetricVal(agg.entries.length ? agg.total / agg.entries.length : 0, agg.format))}</strong>`
    : `Total: <strong>${anEsc(formatMetricVal(agg.total, agg.format))}</strong>`;
  const topTxt = top ? `Tertinggi: <strong>${anEsc(top.label)}</strong> (${anEsc(formatMetricVal(top.value, agg.format))})` : '';
  el.innerHTML = `<span>${totalTxt}</span>${topTxt ? `<span>&bull;</span><span>${topTxt}</span>` : ''}<span>&bull;</span><span><strong>${agg.entries.length}</strong> kelompok</span>`;
}

function renderGettingStarted() {
  const el = document.getElementById('an-guide-area');
  if (!el) return;
  el.innerHTML = `
    <div class="an-guide-hero">
      <h3><i class="fa-solid fa-chart-pie" style="color:var(--primary);margin-right:8px;"></i>Selamat Datang di Studio Analitik ERP</h3>
      <p>Pilih salah satu dari <strong>${AN_DATASETS.length} sumber data ERP langsung</strong> di bawah ini (atau dari daftar data di sebelah kiri) untuk membuka grafik interaktif tunggal yang tersinkronisasi dengan Supabase.</p>
    </div>
    <div class="an-guide-grid">
      ${AN_DATASETS.map(ds => {
        const cnt = AN_TABLE_COUNTS[ds.table];
        return `
          <button type="button" class="an-guide-card" data-launch-ds="${anEsc(ds.id)}">
            <div class="an-guide-card-top">
              <i class="fa-solid ${ds.icon}"></i>
              <strong>${anEsc(ds.label)}</strong>
            </div>
            <div class="an-guide-card-meta">
              ${anEsc(ds.group)} &bull; ${ds.metrics.length} grafik${cnt != null ? ` &bull; ${cnt.toLocaleString('id-ID')} baris` : ''}
            </div>
          </button>`;
      }).join('')}
    </div>`;
}

// ============================================================
// EKSPOR PNG, EKSPOR PDF (PER GRAFIK & SEMUA GRAFIK), CSV & BOOKMARK
// ============================================================
function pdfSafeText(v) {
  return String(v ?? '')
    .replace(/[—–]/g, '-')
    .replace(/[•·]/g, '|')
    .replace(/→/g, '->')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x20-\xFF]/g, '');
}

function hexToRgbTuple(hex) {
  const clean = String(hex || '#2563EB').replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map(c => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [37, 99, 235];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function renderOffscreenChartPng(tabCfg, agg, opts = {}) {
  const width = opts.width || 960;
  const height = opts.height || 440;
  const isDark = !!opts.dark;
  const hiddenSet = opts.hiddenLabels instanceof Set ? opts.hiddenLabels : new Set();

  const offCanvas = document.createElement('canvas');
  offCanvas.width = width;
  offCanvas.height = height;
  const ctx = offCanvas.getContext('2d');

  const activeEntries = agg.entries.map((e, i) => ({
    ...e,
    color: agg.colors[i],
    hidden: hiddenSet.has(e.label),
  }));
  const visible = activeEntries.filter(e => !e.hidden);
  const visibleTotal = visible.reduce((s, e) => s + Math.max(0, Number(e.value) || 0), 0);

  const chartType = tabCfg.chartType || 'pie';
  const isRadial = chartType === 'pie' || chartType === 'doughnut' || chartType === 'polarArea';
  const isHoriz = chartType === 'bar_h';
  const isLine = chartType === 'line' || chartType === 'area';
  const chartJsType = isHoriz ? 'bar' : (chartType === 'area' ? 'line' : chartType);

  const bgColor = isDark ? '#0F172A' : '#FFFFFF';
  const textColor = isDark ? '#E2E8F0' : '#1E293B';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.08)';
  const primaryColor = (AN_PALETTES[tabCfg.palette] || AN_PALETTES.corporate)[0];

  const dataset = {
    label: agg.valHeading,
    data: visible.map(e => e.value),
    backgroundColor: isLine
      ? (chartType === 'area' ? primaryColor + '2E' : primaryColor)
      : visible.map(e => e.color),
    borderColor: isLine ? primaryColor : (isRadial ? bgColor : visible.map(e => e.color)),
    borderWidth: isRadial ? 2 : (isLine ? 3 : 0),
    borderRadius: chartJsType === 'bar' ? 6 : 0,
    fill: chartType === 'area',
    tension: 0.34,
    pointRadius: isLine ? 4 : 0,
  };

  const bgPlugin = {
    id: 'anExportBg',
    beforeDraw(c) {
      const cctx = c.ctx;
      cctx.save();
      cctx.fillStyle = bgColor;
      cctx.fillRect(0, 0, c.width, c.height);
      cctx.restore();
    },
  };

  const offChart = new Chart(ctx, {
    type: chartJsType,
    data: {
      labels: visible.map(e => {
        if (!isRadial) return e.label;
        const pct = visibleTotal > 0 ? ((Math.max(0, Number(e.value) || 0) / visibleTotal) * 100).toFixed(1) : '0.0';
        const shortLbl = e.label.length > 26 ? e.label.slice(0, 24) + '...' : e.label;
        return `${shortLbl} (${pct}%)`;
      }),
      datasets: [dataset],
    },
    options: {
      responsive: false,
      maintainAspectRatio: false,
      devicePixelRatio: 1,
      animation: false,
      indexAxis: isHoriz ? 'y' : 'x',
      layout: { padding: { top: 14, right: 18, bottom: 14, left: 16 } },
      plugins: {
        legend: {
          display: isRadial,
          position: 'right',
          labels: {
            color: textColor,
            boxWidth: 12,
            boxHeight: 12,
            padding: 12,
            font: { size: 12, family: 'Inter, Arial, sans-serif' },
          },
        },
        tooltip: { enabled: false },
      },
      scales: isRadial ? {} : {
        x: {
          grid: { color: isHoriz ? gridColor : 'transparent' },
          ticks: {
            color: textColor,
            font: { size: 11, family: 'Inter, Arial, sans-serif' },
            callback: isHoriz ? (v) => formatMetricVal(v, agg.format) : undefined,
          },
        },
        y: {
          beginAtZero: true,
          grid: { color: isHoriz ? 'transparent' : gridColor },
          ticks: {
            color: textColor,
            font: { size: 11, family: 'Inter, Arial, sans-serif' },
            callback: isHoriz ? undefined : (v) => formatMetricVal(v, agg.format),
          },
        },
      },
    },
    plugins: [bgPlugin],
  });

  const dataUrl = offCanvas.toDataURL('image/png', 0.96);
  offChart.destroy();
  offCanvas.width = 0;
  offCanvas.height = 0;
  return dataUrl;
}

function appendChartSectionToPdf(pdf, opts) {
  const {
    moduleGroup, dsLabel, tableName, title, subtitle,
    imgDataUrl, agg, isFirstPage, chartIndex, totalCharts,
  } = opts;

  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 14;
  const usableW = pageW - margin * 2;

  if (!isFirstPage) pdf.addPage();

  // Header strip modul & judul grafik
  let y = 13;
  pdf.setFillColor(241, 245, 249);
  pdf.roundedRect(margin, y, usableW, 20, 2, 2, 'F');
  pdf.setFillColor(10, 133, 224);
  pdf.rect(margin, y, 2.5, 20, 'F');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.5);
  pdf.setTextColor(10, 133, 224);
  const eyebrow = pdfSafeText(`${String(moduleGroup || 'ERP').toUpperCase()}  |  ${dsLabel} (${tableName})`);
  pdf.text(eyebrow, margin + 5.5, y + 5.2);

  if (chartIndex && totalCharts) {
    pdf.setTextColor(100, 116, 139);
    pdf.text(`Grafik ${chartIndex} / ${totalCharts}`, pageW - margin - 4, y + 5.2, { align: 'right' });
  }

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.setTextColor(15, 23, 42);
  const safeTitle = pdfSafeText(title);
  const clippedTitle = safeTitle.length > 74 ? safeTitle.slice(0, 72) + '...' : safeTitle;
  pdf.text(clippedTitle, margin + 5.5, y + 11.8);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(100, 116, 139);
  const safeSub = pdfSafeText(subtitle);
  const clippedSub = safeSub.length > 102 ? safeSub.slice(0, 100) + '...' : safeSub;
  pdf.text(clippedSub, margin + 5.5, y + 17.2);

  y += 24;

  // Gambar Grafik
  const imgH = 82;
  pdf.setDrawColor(226, 232, 240);
  pdf.setLineWidth(0.35);
  pdf.roundedRect(margin, y, usableW, imgH, 2, 2, 'S');
  if (imgDataUrl) {
    pdf.addImage(imgDataUrl, 'PNG', margin + 0.5, y + 0.5, usableW - 1, imgH - 1, undefined, 'FAST');
  }
  y += imgH + 7;

  // Subheading Breakdown Table
  const drawTableHeader = (startY) => {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    pdf.setTextColor(15, 23, 42);
    pdf.text('Rincian Data Grafik (Chart Data Breakdown)', margin, startY);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.text(
      pdfSafeText(`${agg.entries.length} kategori | ${agg.rowCount.toLocaleString('id-ID')} baris sumber`),
      pageW - margin,
      startY,
      { align: 'right' }
    );

    const hy = startY + 3;
    pdf.setFillColor(19, 60, 109);
    pdf.rect(margin, hy, usableW, 7.2, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(255, 255, 255);
    pdf.text('#', margin + 3, hy + 4.9);
    pdf.text(pdfSafeText(agg.labelHeading || 'Kategori / Kelompok'), margin + 14, hy + 4.9);
    pdf.text(pdfSafeText(agg.valHeading || 'Nilai'), margin + usableW - 32, hy + 4.9, { align: 'right' });
    pdf.text('Proporsi', margin + usableW - 3, hy + 4.9, { align: 'right' });
    return hy + 7.2;
  };

  y = drawTableHeader(y);

  const rowH = 6.6;
  const maxY = pageH - 22;

  if (!agg.entries.length) {
    pdf.setFont('helvetica', 'italic');
    pdf.setFontSize(8.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text('Tidak ada data untuk grafik ini.', margin + 4, y + 5);
    return;
  }

  for (let i = 0; i < agg.entries.length; i++) {
    if (y + rowH > maxY) {
      pdf.addPage();
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8.5);
      pdf.setTextColor(100, 116, 139);
      pdf.text(pdfSafeText(`${clippedTitle} (Lanjutan)`), margin, 14);
      y = drawTableHeader(19);
    }

    const e = agg.entries[i];
    const pct = agg.total > 0 ? ((Math.max(0, Number(e.value) || 0) / agg.total) * 100).toFixed(1) : '0.0';

    if (i % 2 === 1) {
      pdf.setFillColor(248, 250, 252);
      pdf.rect(margin, y, usableW, rowH, 'F');
    }

    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(0.2);
    pdf.line(margin, y + rowH, margin + usableW, y + rowH);

    // Nomor urut
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.text(String(i + 1), margin + 3, y + 4.5);

    // Titik warna kategori
    const [r, g, b] = hexToRgbTuple(agg.colors[i]);
    pdf.setFillColor(r, g, b);
    pdf.roundedRect(margin + 11, y + 2, 2.6, 2.6, 0.5, 0.5, 'F');

    // Label kategori
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(15, 23, 42);
    const lblText = pdfSafeText(e.label);
    const clippedLbl = lblText.length > 52 ? lblText.slice(0, 50) + '...' : lblText;
    pdf.text(clippedLbl, margin + 15.5, y + 4.5);

    // Nilai
    pdf.setFont('helvetica', 'bold');
    pdf.text(pdfSafeText(formatMetricValFull(e.value, agg.format)), margin + usableW - 32, y + 4.5, { align: 'right' });

    // Proporsi
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(71, 85, 105);
    pdf.text(`${pct}%`, margin + usableW - 3, y + 4.5, { align: 'right' });

    y += rowH;
  }

  // Baris ringkasan total / rata-rata
  if (y + 7.5 > maxY) {
    pdf.addPage();
    y = 18;
  }
  pdf.setFillColor(239, 246, 255);
  pdf.rect(margin, y, usableW, 7.4, 'F');
  pdf.setDrawColor(147, 197, 253);
  pdf.setLineWidth(0.35);
  pdf.line(margin, y, margin + usableW, y);
  pdf.line(margin, y + 7.4, margin + usableW, y + 7.4);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.2);
  pdf.setTextColor(15, 23, 42);
  const summaryLabel = agg.agg === 'avg' ? 'Rata-rata Keseluruhan' : 'Total Keseluruhan';
  const summaryVal = agg.agg === 'avg'
    ? formatMetricValFull(agg.entries.length ? agg.total / agg.entries.length : 0, agg.format)
    : formatMetricValFull(agg.total, agg.format);
  pdf.text(summaryLabel, margin + 14, y + 5);
  pdf.text(pdfSafeText(summaryVal), margin + usableW - 32, y + 5, { align: 'right' });
  pdf.text(agg.agg === 'avg' ? '-' : '100.0%', margin + usableW - 3, y + 5, { align: 'right' });
}

function stampPdfFooters(pdf) {
  const totalPages = pdf.getNumberOfPages();
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 14;
  const dateLabel = pdfSafeText(new Date().toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }));

  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(0.25);
    pdf.line(margin, pageH - 12, pageW - margin, pageH - 12);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor(148, 163, 184);
    pdf.text(`Sistem ERP - Laporan Analitik & Rincian Data | ${dateLabel}`, margin, pageH - 7.5);
    pdf.text(`Halaman ${p} / ${totalPages}`, pageW - margin, pageH - 7.5, { align: 'right' });
  }
}

function drawCanvasRoundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function exportChartPng() {
  const tab = getActiveTab();
  const agg = AN_STATE.lastAggregated;
  if (!tab || tab.kind !== 'view' || !agg || !agg.entries.length) {
    showToast('Tidak ada grafik aktif untuk diunduh.', 'warning');
    return;
  }

  const ds = findDatasetById(tab.dsId);
  const metric = tab.custom ? null : findMetricById(tab.dsId, tab.metricId);
  const title = tab.custom ? tab.custom.title : `${ds.label} - ${metric.label}`;
  const subtitle = tab.branch
    ? `Filter cabang: ${tab.branch} | ${agg.labels.length} kelompok | Agregasi: ${agg.agg.toUpperCase()}`
    : `Seluruh cabang | ${agg.labels.length} kelompok dari ${agg.totalTableRows.toLocaleString('id-ID')} baris Supabase | Agregasi: ${agg.agg.toUpperCase()}`;

  // Gunakan tata letak dokumen putih yang identik dengan versi PDF
  const chartW = 1040;
  const chartH = 470;
  const chartImgUrl = renderOffscreenChartPng(tab, agg, {
    width: chartW,
    height: chartH,
    dark: false,
    hiddenLabels: AN_STATE.hiddenLabels,
  });

  const img = new Image();
  img.onload = () => {
    const pageW = 1180;
    const margin = 70;
    const usableW = pageW - margin * 2; // 1040px
    const headerH = 114;
    const gapAfterHeader = 22;
    const gapAfterChart = 38;
    const tblSubheadH = 26;
    const tblHeadH = 42;
    const rowH = 38;
    const summaryH = 44;
    const footerSpace = 68;

    const totalH = margin + headerH + gapAfterHeader + chartH + gapAfterChart + tblSubheadH + tblHeadH + (agg.entries.length * rowH) + summaryH + footerSpace;

    const out = document.createElement('canvas');
    out.width = pageW;
    out.height = totalH;
    const ctx = out.getContext('2d');

    // Latar belakang putih bersih (identik dengan PDF)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, pageW, totalH);

    // 1. Header strip modul & judul grafik (sama persis dengan PDF)
    let y = margin;
    drawCanvasRoundRect(ctx, margin, y, usableW, headerH, 10);
    ctx.fillStyle = '#F1F5F9';
    ctx.fill();
    ctx.fillStyle = '#0A85E0';
    ctx.fillRect(margin, y, 14, headerH);

    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0A85E0';
    ctx.font = '700 16px Inter, Arial, sans-serif';
    ctx.fillText(`${String(ds.group || 'ERP').toUpperCase()}  |  ${ds.label} (${ds.table})`, margin + 30, y + 32);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 26px Inter, Arial, sans-serif';
    const clippedTitle = title.length > 74 ? title.slice(0, 72) + '...' : title;
    ctx.fillText(clippedTitle, margin + 30, y + 68);

    ctx.fillStyle = '#64748B';
    ctx.font = '400 17px Inter, Arial, sans-serif';
    const clippedSub = subtitle.length > 106 ? subtitle.slice(0, 104) + '...' : subtitle;
    ctx.fillText(clippedSub, margin + 30, y + 96);

    y += headerH + gapAfterHeader;

    // 2. Kotak Grafik dengan border tipis
    ctx.drawImage(img, margin, y, usableW, chartH);
    drawCanvasRoundRect(ctx, margin, y, usableW, chartH, 10);
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.stroke();

    y += chartH + gapAfterChart;

    // 3. Judul Rincian Data Grafik (Chart Data Breakdown)
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 20px Inter, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Rincian Data Grafik (Chart Data Breakdown)', margin, y);

    ctx.fillStyle = '#64748B';
    ctx.font = '400 16px Inter, Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${agg.entries.length} kategori | ${agg.rowCount.toLocaleString('id-ID')} baris sumber`, pageW - margin, y);

    y += tblSubheadH;

    // 4. Header Tabel (# | Kategori / Kelompok | Nilai | Proporsi)
    ctx.fillStyle = '#133C6D';
    ctx.fillRect(margin, y, usableW, tblHeadH);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 16px Inter, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('#', margin + 18, y + 27);
    ctx.fillText(agg.labelHeading || 'Kategori / Kelompok', margin + 78, y + 27);
    ctx.textAlign = 'right';
    ctx.fillText(agg.valHeading || 'Nilai', margin + usableW - 180, y + 27);
    ctx.fillText('Proporsi', margin + usableW - 18, y + 27);

    y += tblHeadH;

    // 5. Baris-baris Data Breakdown
    for (let i = 0; i < agg.entries.length; i++) {
      const e = agg.entries[i];
      const pct = agg.total > 0 ? ((Math.max(0, Number(e.value) || 0) / agg.total) * 100).toFixed(1) : '0.0';

      if (i % 2 === 1) {
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(margin, y, usableW, rowH);
      }

      // Garis pemisah tipis
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(margin, y + rowH);
      ctx.lineTo(margin + usableW, y + rowH);
      ctx.stroke();

      // Nomor urut
      ctx.textAlign = 'left';
      ctx.fillStyle = '#64748B';
      ctx.font = '400 16px Inter, Arial, sans-serif';
      ctx.fillText(String(i + 1), margin + 18, y + 25);

      // Titik warna kategori
      drawCanvasRoundRect(ctx, margin + 56, y + 12, 14, 14, 3);
      ctx.fillStyle = agg.colors[i] || '#2563EB';
      ctx.fill();

      // Label kategori
      ctx.fillStyle = '#0F172A';
      ctx.font = '400 16px Inter, Arial, sans-serif';
      const lbl = String(e.label || '');
      const clippedLbl = lbl.length > 52 ? lbl.slice(0, 50) + '...' : lbl;
      ctx.fillText(clippedLbl, margin + 82, y + 25);

      // Nilai
      ctx.textAlign = 'right';
      ctx.font = '700 16px Inter, Arial, sans-serif';
      ctx.fillText(formatMetricValFull(e.value, agg.format), margin + usableW - 180, y + 25);

      // Proporsi
      ctx.fillStyle = '#475569';
      ctx.font = '400 16px Inter, Arial, sans-serif';
      ctx.fillText(`${pct}%`, margin + usableW - 18, y + 25);

      y += rowH;
    }

    // 6. Baris Ringkasan Total / Rata-rata
    ctx.fillStyle = '#EFF6FF';
    ctx.fillRect(margin, y, usableW, summaryH);
    ctx.strokeStyle = '#93C5FD';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(margin, y);
    ctx.lineTo(margin + usableW, y);
    ctx.moveTo(margin, y + summaryH);
    ctx.lineTo(margin + usableW, y + summaryH);
    ctx.stroke();

    const summaryLabel = agg.agg === 'avg' ? 'Rata-rata Keseluruhan' : 'Total Keseluruhan';
    const summaryVal = agg.agg === 'avg'
      ? formatMetricValFull(agg.entries.length ? agg.total / agg.entries.length : 0, agg.format)
      : formatMetricValFull(agg.total, agg.format);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 17px Inter, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(summaryLabel, margin + 78, y + 28);
    ctx.textAlign = 'right';
    ctx.fillText(summaryVal, margin + usableW - 180, y + 28);
    ctx.fillText(agg.agg === 'avg' ? '-' : '100.0%', margin + usableW - 18, y + 28);

    // 7. Footer Dokumen (identik dengan PDF)
    const fy = totalH - 36;
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(margin, fy - 18);
    ctx.lineTo(margin + usableW, fy - 18);
    ctx.stroke();

    const dateLabel = new Date().toLocaleString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
    ctx.fillStyle = '#94A3B8';
    ctx.font = '400 15px Inter, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Sistem ERP - Laporan Analitik & Rincian Data | ${dateLabel}`, margin, fy + 6);
    ctx.textAlign = 'right';
    ctx.fillText('Halaman 1 / 1', pageW - margin, fy + 6);

    const a = document.createElement('a');
    a.href = out.toDataURL('image/png');
    a.download = `analytics-${(tab.dsId || 'chart')}-${(tab.metricId || 'custom')}-${new Date().toISOString().slice(0, 10)}.png`;
    a.click();
    showToast('Grafik & rincian data berhasil diunduh sebagai PNG.', 'success');
  };
  img.src = chartImgUrl;
}

function exportCurrentChartPdf() {
  const tab = getActiveTab();
  const agg = AN_STATE.lastAggregated;
  if (!tab || tab.kind !== 'view' || !agg || !agg.entries.length) {
    showToast('Tidak ada grafik aktif untuk diunduh.', 'warning');
    return;
  }
  if (!window.jspdf || !window.jspdf.jsPDF) {
    showToast('Pustaka PDF (jsPDF) belum termuat. Periksa koneksi internet Anda.', 'error');
    return;
  }

  try {
    const ds = findDatasetById(tab.dsId);
    const metric = tab.custom ? null : findMetricById(tab.dsId, tab.metricId);
    const pdf = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
    const imgDataUrl = renderOffscreenChartPng(tab, agg, {
      width: 960,
      height: 440,
      dark: false,
      hiddenLabels: AN_STATE.hiddenLabels,
    });

    const title = tab.custom ? tab.custom.title : `${ds.label} - ${metric.label}`;
    const subtitle = tab.branch
      ? `Filter cabang: ${tab.branch} | ${agg.labels.length} kelompok | Agregasi: ${agg.agg.toUpperCase()}`
      : `Seluruh cabang | ${agg.labels.length} kelompok dari ${agg.totalTableRows.toLocaleString('id-ID')} baris Supabase | Agregasi: ${agg.agg.toUpperCase()}`;

    appendChartSectionToPdf(pdf, {
      moduleGroup: ds.group,
      dsLabel: ds.label,
      tableName: ds.table,
      title,
      subtitle,
      imgDataUrl,
      agg,
      isFirstPage: true,
    });

    stampPdfFooters(pdf);
    const fileName = `analytics-${(tab.dsId || 'chart')}-${(tab.metricId || 'custom')}-${new Date().toISOString().slice(0, 10)}.pdf`;
    pdf.save(fileName);
    showToast('Grafik & rincian data berhasil diunduh sebagai PDF.', 'success');
  } catch (err) {
    console.error('Export chart PDF error:', err);
    showToast(`Gagal mengekspor PDF: ${err?.message || err}`, 'error');
  }
}

let _anExportCancelled = false;
let _anExportRunning = false;

async function exportAllChartsPdf() {
  if (_anExportRunning) return;
  if (!window.jspdf || !window.jspdf.jsPDF) {
    showToast('Pustaka PDF (jsPDF) belum termuat. Periksa koneksi internet Anda.', 'error');
    return;
  }

  _anExportRunning = true;
  _anExportCancelled = false;

  const modal = document.getElementById('an-export-modal');
  const statusEl = document.getElementById('an-export-status');
  const detailEl = document.getElementById('an-export-detail');
  const barEl = document.getElementById('an-export-bar');
  const pctEl = document.getElementById('an-export-pct');
  const exportBtn = document.getElementById('an-export-all-btn');

  const setProgress = (pct, statusText, detailText) => {
    const safePct = Math.max(0, Math.min(100, Math.round(pct)));
    if (barEl) barEl.style.width = `${safePct}%`;
    if (pctEl) pctEl.textContent = `${safePct}%`;
    if (statusEl && statusText) statusEl.textContent = statusText;
    if (detailEl && detailText) detailEl.textContent = detailText;
  };

  if (exportBtn) exportBtn.disabled = true;
  if (modal) {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  try {
    // Kumpulkan daftar semua grafik: seluruh metrik dari 20 sumber data + grafik kustom yang sedang dibuka
    const customJobs = AN_STATE.tabs
      .filter(t => t.kind === 'view' && t.custom)
      .map(t => ({ ds: findDatasetById(t.dsId), metric: null, tab: t }));

    const presetJobs = [];
    AN_DATASETS.forEach(ds => {
      ds.metrics.forEach(metric => {
        presetJobs.push({
          ds,
          metric,
          tab: {
            kind: 'view',
            dsId: ds.id,
            metricId: metric.id,
            custom: null,
            title: `${ds.label}: ${metric.label}`,
            chartType: metric.chart,
            palette: 'corporate',
            sort: metric.isTime ? 'alpha' : 'desc',
            branch: '',
            topN: metric.isTime ? 0 : 10,
            aggMode: 'auto',
            showPct: true,
            showLegend: true,
          },
        });
      });
    });

    const allJobs = [...presetJobs, ...customJobs];
    const totalCharts = allJobs.length;

    // FASE 1: Muat seluruh 20 tabel Supabase secara bertahap (batch paralel 4 tabel)
    setProgress(2, 'Memuat data terbaru dari seluruh 20 sumber tabel Supabase...', `0 / ${AN_DATASETS.length} tabel dimuat`);
    let loadedTables = 0;
    const batchSize = 4;
    for (let i = 0; i < AN_DATASETS.length; i += batchSize) {
      if (_anExportCancelled) throw new Error('__CANCELLED__');
      const slice = AN_DATASETS.slice(i, i + batchSize);
      await Promise.all(slice.map(async ds => {
        try {
          await ensureTableRows(ds.table, false);
        } catch (e) {
          console.warn(`Gagal memuat tabel ${ds.table} saat ekspor:`, e);
          if (!AN_TABLE_CACHE[ds.table]) AN_TABLE_CACHE[ds.table] = [];
        }
        loadedTables++;
        const p = 2 + (loadedTables / AN_DATASETS.length) * 23;
        setProgress(p, 'Memuat data terbaru dari seluruh 20 sumber tabel Supabase...', `${loadedTables} / ${AN_DATASETS.length} tabel (${ds.label})`);
      }));
    }

    if (_anExportCancelled) throw new Error('__CANCELLED__');

    // FASE 2: Buat satu file PDF lengkap (Cover + Daftar Isi + Seluruh Grafik & Breakdown)
    const pdf = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
    const pageW = pdf.internal.pageSize.getWidth();
    const margin = 14;
    const usableW = pageW - margin * 2;

    // Halaman Sampul & Ringkasan 20 Sumber Data
    pdf.setFillColor(19, 60, 109);
    pdf.rect(0, 0, pageW, 50, 'F');
    pdf.setFillColor(10, 133, 224);
    pdf.rect(0, 47, pageW, 3, 'F');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    pdf.setTextColor(147, 197, 253);
    pdf.text('SISTEM ERP  |  LAPORAN ANALITIK LENGKAP', margin, 17);

    pdf.setFontSize(20);
    pdf.setTextColor(255, 255, 255);
    pdf.text('Seluruh Grafik Data & Rincian Breakdown', margin, 29);

    const curUser = JSON.parse(localStorage.getItem('erp_user') || '{}');
    const nowLabel = pdfSafeText(new Date().toLocaleString('id-ID', {
      weekday: 'long', day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
    }));
    const totalRowsAll = AN_DATASETS.reduce((s, d) => s + (AN_TABLE_CACHE[d.table]?.length || 0), 0);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(226, 232, 240);
    pdf.text(pdfSafeText(`Dibuat: ${nowLabel}  |  Oleh: ${curUser.name || curUser.email || 'Administrator'}`), margin, 39);

    // 3 Kartu Ringkasan Eksekutif
    let cy = 58;
    const boxW = (usableW - 8) / 3;
    const stats = [
      { label: 'Sumber Data ERP', val: `${AN_DATASETS.length} Modul` },
      { label: 'Total Grafik & Breakdown', val: `${totalCharts} Grafik` },
      { label: 'Total Baris Data Live', val: totalRowsAll.toLocaleString('id-ID') },
    ];
    stats.forEach((st, idx) => {
      const bx = margin + idx * (boxW + 4);
      pdf.setFillColor(248, 250, 252);
      pdf.setDrawColor(203, 213, 225);
      pdf.roundedRect(bx, cy, boxW, 20, 2, 2, 'FD');
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(100, 116, 139);
      pdf.text(st.label, bx + 4, cy + 7);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(13);
      pdf.setTextColor(15, 23, 42);
      pdf.text(pdfSafeText(st.val), bx + 4, cy + 15.5);
    });

    // Daftar Isi 20 Sumber Data
    cy += 28;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10.5);
    pdf.setTextColor(15, 23, 42);
    pdf.text('Daftar Modul & Sumber Data Tercakup', margin, cy);
    cy += 4;

    pdf.setFillColor(19, 60, 109);
    pdf.rect(margin, cy, usableW, 7.2, 'F');
    pdf.setFontSize(8);
    pdf.setTextColor(255, 255, 255);
    pdf.text('#', margin + 3, cy + 4.9);
    pdf.text('Modul / Sumber Data', margin + 12, cy + 4.9);
    pdf.text('Kelompok', margin + 84, cy + 4.9);
    pdf.text('Grafik', margin + usableW - 34, cy + 4.9, { align: 'right' });
    pdf.text('Baris Data', margin + usableW - 3, cy + 4.9, { align: 'right' });
    cy += 7.2;

    AN_DATASETS.forEach((ds, idx) => {
      const rh = 6.9;
      if (idx % 2 === 1) {
        pdf.setFillColor(248, 250, 252);
        pdf.rect(margin, cy, usableW, rh, 'F');
      }
      pdf.setDrawColor(226, 232, 240);
      pdf.setLineWidth(0.2);
      pdf.line(margin, cy + rh, margin + usableW, cy + rh);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(100, 116, 139);
      pdf.text(String(idx + 1), margin + 3, cy + 4.7);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(15, 23, 42);
      pdf.text(pdfSafeText(`${ds.label} (${ds.table})`), margin + 12, cy + 4.7);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(71, 85, 105);
      pdf.text(pdfSafeText(ds.group), margin + 84, cy + 4.7);
      pdf.text(`${ds.metrics.length}`, margin + usableW - 34, cy + 4.7, { align: 'right' });
      pdf.setFont('helvetica', 'bold');
      pdf.text((AN_TABLE_CACHE[ds.table]?.length || 0).toLocaleString('id-ID'), margin + usableW - 3, cy + 4.7, { align: 'right' });
      cy += rh;
    });

    // FASE 3: Render tiap grafik + Chart Data Breakdown-nya ke dalam 1 file PDF
    for (let j = 0; j < allJobs.length; j++) {
      if (_anExportCancelled) throw new Error('__CANCELLED__');
      const job = allJobs[j];
      const rows = AN_TABLE_CACHE[job.ds.table] || [];
      const agg = aggregateForTab(job.tab, rows);
      const title = job.tab.custom ? job.tab.custom.title : `${job.ds.label} - ${job.metric.label}`;

      const pctNow = 25 + ((j + 1) / totalCharts) * 70;
      setProgress(pctNow, `Merender grafik & rincian data (${j + 1} / ${totalCharts})...`, title);

      // Yield 1 frame agar progress bar tetap halus dan tombol Batal responsif
      await new Promise(r => setTimeout(r, 0));
      if (_anExportCancelled) throw new Error('__CANCELLED__');

      const imgDataUrl = renderOffscreenChartPng(job.tab, agg, {
        width: 960,
        height: 440,
        dark: false,
      });

      const subtitle = `${agg.labels.length} kelompok dari ${agg.totalTableRows.toLocaleString('id-ID')} baris Supabase | Agregasi: ${agg.agg.toUpperCase()}`;
      appendChartSectionToPdf(pdf, {
        moduleGroup: job.ds.group,
        dsLabel: job.ds.label,
        tableName: job.ds.table,
        title,
        subtitle,
        imgDataUrl,
        agg,
        isFirstPage: false,
        chartIndex: j + 1,
        totalCharts,
      });
    }

    setProgress(98, 'Menyusun nomor halaman & menyimpan file PDF...', `Total ${pdf.getNumberOfPages()} halaman`);
    await new Promise(r => setTimeout(r, 15));

    stampPdfFooters(pdf);
    const fileName = `erp-analytics-semua-grafik-${new Date().toISOString().slice(0, 10)}.pdf`;
    pdf.save(fileName);

    setProgress(100, 'Ekspor selesai!', fileName);
    showToast(`Seluruh ${totalCharts} grafik & rincian data berhasil diekspor ke 1 file PDF.`, 'success');
    renderExplorerTree();
  } catch (err) {
    if (err && err.message === '__CANCELLED__') {
      showToast('Ekspor seluruh grafik dibatalkan.', 'info');
    } else {
      console.error('Export all charts PDF error:', err);
      showToast(`Gagal mengekspor seluruh grafik: ${err?.message || err}`, 'error');
    }
  } finally {
    _anExportRunning = false;
    if (exportBtn) exportBtn.disabled = false;
    if (modal) {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }
  }
}

function exportChartCsv() {
  const agg = AN_STATE.lastAggregated;
  const tab = getActiveTab();
  if (!agg || !agg.entries.length) {
    showToast('Tidak ada data grafik untuk diekspor.', 'warning');
    return;
  }
  const lines = [
    `"${agg.labelHeading}","${agg.valHeading}","Proporsi (%)"`,
    ...agg.entries.map(e => {
      const pct = agg.total > 0 ? ((Math.max(0, Number(e.value) || 0) / agg.total) * 100).toFixed(2) : '0.00';
      return `"${String(e.label).replace(/"/g, '""')}","${e.value}","${pct}"`;
    }),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `analytics-${(tab?.dsId || 'data')}-${Date.now()}.csv`;
  a.click();
  showToast('Data agregasi berhasil diekspor ke CSV.', 'success');
}

function findBookmarkIndexForTab(tab, list) {
  if (!tab || tab.kind !== 'view') return -1;
  const arr = list || getSavedViews();
  return arr.findIndex(sv =>
    sv.dsId === tab.dsId &&
    (sv.metricId || null) === (tab.metricId || null) &&
    sv.title === tab.title &&
    (sv.branch || '') === (tab.branch || '') &&
    (sv.aggMode || 'auto') === (tab.aggMode || 'auto')
  );
}

function syncBookmarkButton(tab) {
  const btn = document.getElementById('an-tb-save');
  if (!btn) return;
  const isSaved = findBookmarkIndexForTab(tab) >= 0;
  btn.classList.toggle('active', isSaved);
  btn.innerHTML = isSaved
    ? '<i class="fa-solid fa-bookmark"></i>'
    : '<i class="fa-regular fa-bookmark"></i>';
  btn.title = isSaved ? 'Hapus dari Bookmark' : 'Simpan ke Bookmark';
  btn.setAttribute('aria-label', btn.title);
  btn.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
}

function saveCurrentViewBookmark() {
  const tab = getActiveTab();
  if (!tab || tab.kind !== 'view') return;
  const list = getSavedViews();
  const existingIdx = findBookmarkIndexForTab(tab, list);
  if (existingIdx >= 0) {
    list.splice(existingIdx, 1);
    localStorage.setItem(AN_SAVED_KEY, JSON.stringify(list));
    syncBookmarkButton(tab);
    renderSavedViews();
    showToast(`"${tab.title}" dihapus dari Bookmark.`, 'info');
    return;
  }
  const entry = {
    title: tab.title,
    dsId: tab.dsId,
    metricId: tab.metricId,
    custom: tab.custom,
    chartType: tab.chartType,
    palette: tab.palette,
    sort: tab.sort,
    branch: tab.branch,
    topN: tab.topN,
    aggMode: tab.aggMode,
    savedAt: new Date().toISOString(),
  };
  list.unshift(entry);
  localStorage.setItem(AN_SAVED_KEY, JSON.stringify(list.slice(0, 30)));
  syncBookmarkButton(tab);
  renderSavedViews();
  showToast(`Tampilan "${tab.title}" disimpan ke Bookmark.`, 'success');
}

async function openCustomBuilderModal() {
  const tblSel = document.getElementById('an-b-table');
  if (tblSel && !tblSel.options.length) {
    tblSel.innerHTML = AN_DATASETS.map(ds =>
      `<option value="${anEsc(ds.id)}">${anEsc(ds.label)} (${anEsc(ds.table)})</option>`
    ).join('');
  }
  const active = getActiveTab();
  if (active && active.kind === 'view' && tblSel) tblSel.value = active.dsId;
  document.getElementById('an-builder-modal')?.classList.add('open');
  await refreshBuilderColumns();
}

async function refreshBuilderColumns() {
  const dsId = document.getElementById('an-b-table')?.value || 'sales';
  const ds = findDatasetById(dsId);
  const grpSel = document.getElementById('an-b-group');
  const valSel = document.getElementById('an-b-val');
  if (!grpSel || !valSel) return;

  grpSel.innerHTML = '<option value="">Memuat kolom...</option>';
  valSel.innerHTML = '<option value="">Memuat kolom...</option>';

  try {
    const rows = await ensureTableRows(ds.table, false);
    const sample = rows[0] || {};
    const keys = Object.keys(sample);
    const numKeys = keys.filter(k => {
      const s = rows.slice(0, 15).map(r => r[k]).filter(v => v !== null && v !== '' && v !== undefined);
      return s.length > 0 && s.every(v => !isNaN(Number(v)));
    });
    grpSel.innerHTML = keys.map(k => `<option value="${anEsc(k)}">${anEsc(k)}</option>`).join('');
    valSel.innerHTML = (numKeys.length ? numKeys : keys).map(k => `<option value="${anEsc(k)}">${anEsc(k)}</option>`).join('');
  } catch {
    grpSel.innerHTML = '<option value="">Gagal memuat kolom</option>';
  }
}

// ============================================================
// INISIALISASI & EVENT LISTENERS
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
  const session = await requireAuth();
  if (!session) return;

  // Default saat baru login: hanya tab Getting Started; tab yang dibuka dipertahankan selama sesi login ini
  const guideTab = { id: 'TAB-GUIDE', kind: 'guide', title: 'Mulai Cepat' };
  const restored = loadAnalyticsSessionTabs(guideTab);
  if (restored) {
    AN_STATE.tabs = restored.tabs;
    AN_STATE.activeTabId = restored.activeTabId;
  } else {
    AN_STATE.tabs = [guideTab];
    AN_STATE.activeTabId = 'TAB-GUIDE';
  }

  // 1. Left Rail Buttons
  document.getElementById('an-rail-new-tab')?.addEventListener('click', () => {
    const cur = getActiveTab();
    const t = createViewTab(cur?.dsId || 'finance', cur?.dsId === 'finance' ? 'fin_type' : 'sales_branch');
    AN_STATE.tabs.splice(AN_STATE.tabs.length - 1, 0, t);
    AN_STATE.activeTabId = t.id;
    renderActiveTab(false);
  });

  document.getElementById('an-rail-fields')?.addEventListener('click', () => {
    const split = document.getElementById('an-split');
    if (AN_STATE.explorerMode === 'fields' && AN_STATE.explorerOpen) {
      AN_STATE.explorerOpen = false;
      split?.classList.add('explorer-hidden');
      document.getElementById('an-rail-fields')?.classList.remove('active');
    } else {
      AN_STATE.explorerOpen = true;
      AN_STATE.explorerMode = 'fields';
      split?.classList.remove('explorer-hidden');
      document.getElementById('an-tree').style.display = 'block';
      document.getElementById('an-saved-list').style.display = 'none';
      document.getElementById('an-explorer-heading').textContent = 'Sumber Data & Kolom';
      document.getElementById('an-rail-fields')?.classList.add('active');
      document.getElementById('an-rail-saved')?.classList.remove('active');
    }
  });

  document.getElementById('an-rail-saved')?.addEventListener('click', () => {
    const split = document.getElementById('an-split');
    AN_STATE.explorerOpen = true;
    AN_STATE.explorerMode = 'saved';
    split?.classList.remove('explorer-hidden');
    document.getElementById('an-tree').style.display = 'none';
    document.getElementById('an-saved-list').style.display = 'block';
    document.getElementById('an-explorer-heading').textContent = 'Tampilan Tersimpan';
    document.getElementById('an-rail-saved')?.classList.add('active');
    document.getElementById('an-rail-fields')?.classList.remove('active');
    renderSavedViews();
  });

  // 2. Workspace Tab Clicks (Switch / Close)
  document.getElementById('an-tabs-list')?.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('[data-close-tab]');
    if (closeBtn) {
      e.stopPropagation();
      const cid = closeBtn.dataset.closeTab;
      const idx = AN_STATE.tabs.findIndex(t => t.id === cid);
      if (idx >= 0) {
        AN_STATE.tabs.splice(idx, 1);
        if (AN_STATE.activeTabId === cid) {
          const fallback = AN_STATE.tabs[Math.min(idx, AN_STATE.tabs.length - 1)] || AN_STATE.tabs[0];
          AN_STATE.activeTabId = fallback ? fallback.id : 'TAB-GUIDE';
        }
        renderActiveTab(false);
      }
      return;
    }
    const tabBtn = e.target.closest('[data-tab-id]');
    if (tabBtn) {
      AN_STATE.activeTabId = tabBtn.dataset.tabId;
      renderActiveTab(false);
    }
  });

  // 3. Expand / Collapse All Tree Folders
  let allExpanded = false;
  document.getElementById('an-expand-all-btn')?.addEventListener('click', () => {
    allExpanded = !allExpanded;
    if (allExpanded) AN_DATASETS.forEach(d => AN_STATE.expandedDatasets.add(d.id));
    else AN_STATE.expandedDatasets.clear();
    renderExplorerTree();
  });

  // 4. Explorer Search & Type Filters
  const searchIn = document.getElementById('an-field-search');
  const clearBtn = document.getElementById('an-search-clear');
  searchIn?.addEventListener('input', () => {
    AN_STATE.search = searchIn.value;
    if (clearBtn) clearBtn.style.display = searchIn.value ? 'inline-flex' : 'none';
    renderExplorerTree();
  });
  clearBtn?.addEventListener('click', () => {
    if (searchIn) searchIn.value = '';
    clearBtn.style.display = 'none';
    AN_STATE.search = '';
    renderExplorerTree();
    searchIn?.focus();
  });

  document.getElementById('an-type-bar')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ftype]');
    if (!btn) return;
    AN_STATE.ftype = btn.dataset.ftype;
    document.querySelectorAll('#an-type-bar .an-type-btn').forEach(b => b.classList.toggle('active', b === btn));
    renderExplorerTree();
  });

  // 5. Tree Dataset Toggle & Metric Selection
  document.getElementById('an-tree')?.addEventListener('click', (e) => {
    const mBtn = e.target.closest('[data-pick-metric]');
    if (mBtn) {
      const dsId = mBtn.dataset.pickDs;
      const metricId = mBtn.dataset.pickMetric;
      let tab = getActiveTab();
      if (!tab || tab.kind !== 'view') {
        tab = createViewTab(dsId, metricId);
        AN_STATE.tabs.splice(AN_STATE.tabs.length - 1, 0, tab);
        AN_STATE.activeTabId = tab.id;
      } else {
        const ds = findDatasetById(dsId);
        const m = findMetricById(dsId, metricId);
        tab.dsId = dsId;
        tab.metricId = metricId;
        tab.custom = null;
        tab.title = `${ds.label}: ${m.label}`;
        tab.chartType = m.chart;
        tab.sort = m.isTime ? 'alpha' : 'desc';
        tab.topN = m.isTime ? 0 : 10;
        tab.aggMode = 'auto';
        tab.branch = '';
      }
      renderActiveTab(false);
      return;
    }

    const headBtn = e.target.closest('[data-toggle-ds]');
    if (headBtn) {
      const dsId = headBtn.dataset.toggleDs;
      if (AN_STATE.expandedDatasets.has(dsId)) AN_STATE.expandedDatasets.delete(dsId);
      else AN_STATE.expandedDatasets.add(dsId);
      renderExplorerTree();
    }
  });

  // 6. Saved Views Click / Delete
  document.getElementById('an-saved-list')?.addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-del-saved]');
    if (delBtn) {
      e.stopPropagation();
      const idx = parseInt(delBtn.dataset.delSaved, 10);
      const list = getSavedViews();
      list.splice(idx, 1);
      localStorage.setItem(AN_SAVED_KEY, JSON.stringify(list));
      renderSavedViews();
      syncBookmarkButton(getActiveTab());
      showToast('Bookmark dihapus.', 'info');
      return;
    }
    const card = e.target.closest('[data-open-saved]');
    if (card) {
      const sv = getSavedViews()[parseInt(card.dataset.openSaved, 10)];
      if (!sv) return;
      const tab = createViewTab(sv.dsId, sv.metricId, sv.custom);
      Object.assign(tab, { title: sv.title, chartType: sv.chartType, palette: sv.palette, sort: sv.sort, branch: sv.branch, topN: sv.topN, aggMode: sv.aggMode });
      AN_STATE.tabs.splice(AN_STATE.tabs.length - 1, 0, tab);
      AN_STATE.activeTabId = tab.id;
      renderActiveTab(false);
    }
  });

  // 7. Getting Started Catalog Card Launch
  document.getElementById('an-guide-area')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-launch-ds]');
    if (!btn) return;
    const ds = findDatasetById(btn.dataset.launchDs);
    const tab = createViewTab(ds.id, ds.metrics[0].id);
    AN_STATE.expandedDatasets.add(ds.id);
    AN_STATE.tabs.splice(AN_STATE.tabs.length - 1, 0, tab);
    AN_STATE.activeTabId = tab.id;
    renderActiveTab(false);
  });

  // 8. Toolbar Controls & Header Export All
  document.getElementById('an-export-all-btn')?.addEventListener('click', exportAllChartsPdf);
  const cancelExportAll = () => { _anExportCancelled = true; };
  document.getElementById('an-export-cancel')?.addEventListener('click', cancelExportAll);
  document.getElementById('an-export-close')?.addEventListener('click', cancelExportAll);

  document.getElementById('an-tb-save')?.addEventListener('click', saveCurrentViewBookmark);

  // Download Dropdown (PNG Image / PDF)
  const dlBtn = document.getElementById('an-tb-download');
  const dlMenu = document.getElementById('an-download-menu');
  const closeDownloadMenu = () => {
    if (dlMenu) dlMenu.style.display = 'none';
    dlBtn?.setAttribute('aria-expanded', 'false');
    dlBtn?.classList.remove('active');
  };
  dlBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = dlMenu && dlMenu.style.display !== 'none';
    const fp = document.getElementById('an-filter-pop');
    if (fp) fp.style.display = 'none';
    if (dlMenu) dlMenu.style.display = isOpen ? 'none' : 'flex';
    dlBtn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
    dlBtn.classList.toggle('active', !isOpen);
  });
  dlMenu?.addEventListener('click', (e) => e.stopPropagation());
  document.getElementById('an-dl-png')?.addEventListener('click', () => {
    closeDownloadMenu();
    exportChartPng();
  });
  document.getElementById('an-dl-pdf')?.addEventListener('click', () => {
    closeDownloadMenu();
    exportCurrentChartPdf();
  });

  document.getElementById('an-tb-export-csv')?.addEventListener('click', exportChartCsv);
  document.getElementById('an-tb-refresh')?.addEventListener('click', () => {
    showToast('Menyegarkan data live dari Supabase...', 'info');
    renderActiveTab(true);
  });
  document.getElementById('an-refresh-all-btn')?.addEventListener('click', () => {
    Object.keys(AN_TABLE_CACHE).forEach(k => delete AN_TABLE_CACHE[k]);
    showToast('Cache dibersihkan — mengambil data terbaru dari Supabase...', 'info');
    fetchAllTableCountsBackground();
    renderActiveTab(true);
  });

  document.getElementById('an-tb-toggle-table')?.addEventListener('click', () => {
    const tab = getActiveTab();
    if (!tab || tab.kind !== 'view') return;
    tab.layout = tab.layout === 'chart' ? 'split' : 'chart';
    renderActiveTab(false);
  });

  document.getElementById('an-palette')?.addEventListener('change', (e) => {
    const tab = getActiveTab();
    if (!tab || tab.kind !== 'view') return;
    tab.palette = e.target.value;
    renderActiveTab(false);
  });

  document.getElementById('an-tb-sort')?.addEventListener('click', () => {
    const tab = getActiveTab();
    if (!tab || tab.kind !== 'view') return;
    tab.sort = tab.sort === 'desc' ? 'asc' : (tab.sort === 'asc' ? 'alpha' : 'desc');
    renderActiveTab(false);
  });

  document.getElementById('an-tb-legend')?.addEventListener('click', () => {
    const tab = getActiveTab();
    if (!tab || tab.kind !== 'view') return;
    tab.showLegend = !tab.showLegend;
    renderActiveTab(false);
  });

  // Filter Popover
  const fPop = document.getElementById('an-filter-pop');
  document.getElementById('an-tb-filter')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeDownloadMenu();
    if (fPop) fPop.style.display = fPop.style.display === 'none' ? 'flex' : 'none';
  });
  fPop?.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('click', () => {
    if (fPop) fPop.style.display = 'none';
    closeDownloadMenu();
  });

  const applyFilterControls = () => {
    const tab = getActiveTab();
    if (!tab || tab.kind !== 'view') return;
    tab.branch = document.getElementById('an-f-branch')?.value || '';
    tab.topN = parseInt(document.getElementById('an-f-topn')?.value || '10', 10);
    tab.aggMode = document.getElementById('an-f-agg')?.value || 'auto';
    tab.showPct = !!document.getElementById('an-f-pct')?.checked;
    renderActiveTab(false);
  };
  ['an-f-branch', 'an-f-topn', 'an-f-agg', 'an-f-pct'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', applyFilterControls);
  });
  document.getElementById('an-f-reset')?.addEventListener('click', () => {
    const tab = getActiveTab();
    if (!tab || tab.kind !== 'view') return;
    tab.branch = '';
    tab.topN = 10;
    tab.aggMode = 'auto';
    tab.showPct = true;
    renderActiveTab(false);
  });
  document.getElementById('an-f-close')?.addEventListener('click', () => { if (fPop) fPop.style.display = 'none'; });

  // Side Legend Interactive Slice Toggle
  document.getElementById('an-side-legend')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-leg-label]');
    if (!btn || !AN_STATE.lastAggregated) return;
    const lbl = btn.dataset.legLabel;
    if (AN_STATE.hiddenLabels.has(lbl)) AN_STATE.hiddenLabels.delete(lbl);
    else if (AN_STATE.hiddenLabels.size < AN_STATE.lastAggregated.entries.length - 1) AN_STATE.hiddenLabels.add(lbl);
    renderSingleChart(getActiveTab(), AN_STATE.lastAggregated);
  });

  // 9. Custom Chart Builder Modal
  document.getElementById('an-add-custom-link')?.addEventListener('click', openCustomBuilderModal);
  const closeBuilder = () => document.getElementById('an-builder-modal')?.classList.remove('open');
  document.getElementById('an-builder-close')?.addEventListener('click', closeBuilder);
  document.getElementById('an-builder-cancel')?.addEventListener('click', closeBuilder);
  document.getElementById('an-builder-modal')?.addEventListener('click', (e) => { if (e.target.id === 'an-builder-modal') closeBuilder(); });
  document.getElementById('an-b-table')?.addEventListener('change', refreshBuilderColumns);
  document.getElementById('an-b-agg')?.addEventListener('change', (e) => {
    document.getElementById('an-b-val-wrap').style.display = e.target.value === 'count' ? 'none' : 'block';
  });
  document.getElementById('an-builder-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = (document.getElementById('an-b-title')?.value || '').trim();
    const dsId = document.getElementById('an-b-table')?.value || 'sales';
    const groupCol = document.getElementById('an-b-group')?.value || '';
    const agg = document.getElementById('an-b-agg')?.value || 'count';
    const valCol = document.getElementById('an-b-val')?.value || '';
    const chart = document.getElementById('an-b-type')?.value || 'pie';
    if (!title || !groupCol) {
      showToast('Judul grafik dan kolom pengelompokan wajib diisi.', 'error');
      return;
    }
    const fmt = agg === 'count' ? 'count' : (valCol.includes('idr') || valCol.includes('salary') || valCol.includes('amount') ? 'rupiah' : (valCol.includes('pct') ? 'pct' : 'count'));
    const tab = createViewTab(dsId, null, { title, groupCol, valCol, agg, chart, format: fmt });
    AN_STATE.tabs.splice(AN_STATE.tabs.length - 1, 0, tab);
    AN_STATE.activeTabId = tab.id;
    closeBuilder();
    renderActiveTab(false);
    showToast(`Grafik kustom "${title}" berhasil dibuat!`, 'success');
  });

  // 10. Help Modal
  const closeHelp = () => document.getElementById('an-help-modal')?.classList.remove('open');
  document.getElementById('an-help-btn')?.addEventListener('click', () => document.getElementById('an-help-modal')?.classList.add('open'));
  document.getElementById('an-help-close')?.addEventListener('click', closeHelp);
  document.getElementById('an-help-modal')?.addEventListener('click', (e) => { if (e.target.id === 'an-help-modal') closeHelp(); });

  // Render grafik perdana & hitung jumlah baris seluruh 20 tabel di latar belakang
  renderActiveTab(false);
  fetchAllTableCountsBackground();
});
