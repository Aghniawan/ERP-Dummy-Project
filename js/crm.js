// ============================================================
// CRM.JS - Halaman CRM (3 Tab: Customers, Lead Opportunities, Support Tickets)
// Terhubung langsung ke Supabase: customers, leadsopportunities, supporttickets
// ============================================================

const CRM_PAGE_SIZE = 25;

const CRM_BADGES = {
  // Customer status & tier
  'Active':      'badge-success',
  'Inactive':    'badge-danger',
  'Platinum':    'badge-tier-platinum',
  'Gold':        'badge-tier-gold',
  'Silver':      'badge-tier-silver',
  // Lead stages
  'Closed Won':  'badge-success',
  'Closed Lost': 'badge-danger',
  'Proposal':    'badge-info',
  'Negotiation': 'badge-purple',
  'Qualification': 'badge-warning',
  'Prospecting': 'badge-neutral',
  // Ticket status
  'Closed':      'badge-success',
  'Resolved':    'badge-info',
  'Escalated':   'badge-danger',
  'In Progress': 'badge-warning',
  'Open':        'badge-primary',
  // Ticket priority
  'Critical':    'badge-danger',
  'High':        'badge-warning',
  'Medium':      'badge-info',
  'Low':         'badge-neutral',
  // SLA
  'No':          'badge-success',
  'Yes':         'badge-danger',
};

const BRANCH_OPTIONS = ['Jakarta HQ', 'Bandung Office', 'Surabaya Branch', 'Medan Branch', 'Tangerang Hub'];
const SEGMENT_OPTIONS = ['Enterprise', 'Corporate', 'SMB', 'Education', 'Healthcare'];

function crmEsc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function crmBadge(val, labelOverride) {
  const txt = labelOverride ?? val ?? '-';
  const cls = CRM_BADGES[val] || 'badge-neutral';
  return `<span class="badge ${cls}">${crmEsc(txt)}</span>`;
}
function crmNum(v) { return Number(v) || 0; }
function crmShortRp(n) {
  const a = Math.abs(n), sign = n < 0 ? '-' : '';
  if (a >= 1e9) return sign + 'Rp ' + (a / 1e9).toFixed(2).replace('.', ',') + ' M';
  if (a >= 1e6) return sign + 'Rp ' + (a / 1e6).toFixed(1).replace('.', ',') + ' jt';
  return formatRupiah(n);
}

// ============================================================
// DEFINISI 3 TAB CRM
// ============================================================
const CRM_TABS = {
  customers: {
    key: 'customers',
    table: 'customers',
    title: 'Data Customers',
    addLabel: 'Tambah Pelanggan',
    entityLabel: 'Pelanggan',
    pkField: 'customer_id',
    orderBy: 'customer_id',
    ascending: true,
    searchPlaceholder: 'Cari ID, nama perusahaan, industri, PIC, kota...',
    searchFields: ['customer_id', 'customer_name', 'industry', 'pic_name', 'pic_email', 'city', 'primary_branch', 'account_manager_name'],
    filters: [
      { key: 'customer_segment', label: 'Semua Segmen' },
      { key: 'customer_tier',    label: 'Semua Tier' },
      { key: 'primary_branch',   label: 'Semua Cabang' },
      { key: 'customer_status',  label: 'Semua Status' },
    ],
    summary: (rows) => {
      const activeCount = rows.filter(r => r.customer_status === 'Active').length;
      const totalInv = rows.reduce((s, r) => s + crmNum(r.total_invoice_h2_idr), 0);
      const totalAr = rows.reduce((s, r) => s + crmNum(r.unpaid_ar_balance_idr), 0);
      const avgOrder = rows.length ? rows.reduce((s, r) => s + crmNum(r.avg_order_value_idr), 0) / rows.length : 0;
      return [
        { label: 'Pelanggan Aktif', icon: 'fa-address-book', value: `${activeCount} / ${rows.length}`, color: 'var(--primary)' },
        { label: 'Total Invoice (H2)', icon: 'fa-sack-dollar', value: crmShortRp(totalInv), color: 'var(--success)' },
        { label: 'Piutang Belum Bayar (AR)', icon: 'fa-file-invoice-dollar', value: crmShortRp(totalAr), color: 'var(--warning)' },
        { label: 'Rata-rata Order (AOV)', icon: 'fa-chart-line', value: crmShortRp(avgOrder), color: 'var(--purple)' },
      ];
    },
    columns: [
      { label: 'Pelanggan', render: r => `<div class="td-primary">${crmEsc(r.customer_name)}</div><div class="td-secondary">${crmEsc(r.customer_id)} • ${crmEsc(r.industry)}</div>` },
      { label: 'Segmen & Tier', render: r => `<div>${crmEsc(r.customer_segment)}</div><div style="margin-top:3px">${crmBadge(r.customer_tier)}</div>` },
      { label: 'PIC / Kontak', render: r => `<div class="td-primary">${crmEsc(r.pic_name)}</div><div class="td-secondary">${crmEsc(r.pic_email)}</div>` },
      { label: 'Cabang & Kota', render: r => `<div>${crmEsc(r.primary_branch)}</div><div class="td-secondary">${crmEsc(r.city)}</div>` },
      { label: 'Account Manager', render: r => `<div class="td-primary">${crmEsc(r.account_manager_name || '-')}</div><div class="td-secondary">${crmEsc(r.payment_terms || '-')}</div>` },
      { label: 'Order (H2)', align: 'right', render: r => `<strong>${crmNum(r.total_orders_h2).toLocaleString('id-ID')}</strong>` },
      { label: 'Total Invoice (H2)', align: 'right', render: r => `<strong>${crmShortRp(crmNum(r.total_invoice_h2_idr))}</strong>` },
      { label: 'Piutang (AR)', align: 'right', render: r => `<span style="color:var(--warning);font-weight:600">${crmShortRp(crmNum(r.unpaid_ar_balance_idr))}</span>` },
      { label: 'Status', render: r => crmBadge(r.customer_status) },
    ],
    detailTitle: r => `${r.customer_name} (${r.customer_id})`,
    detailFields: [
      ['ID Pelanggan', 'customer_id'],
      ['Nama Perusahaan', 'customer_name'],
      ['Segmen', 'customer_segment'],
      ['Tier Pelanggan', 'customer_tier', 'badge'],
      ['Status', 'customer_status', 'badge'],
      ['Industri', 'industry'],
      ['Cabang Utama', 'primary_branch'],
      ['Kota / Provinsi', r => `${r.city || '-'}, ${r.province || '-'}`],
      ['Alamat Lengkap', 'address', 'full'],
      ['NPWP', 'npwp'],
      ['Nama PIC', 'pic_name'],
      ['Email PIC', 'pic_email'],
      ['Telepon PIC', 'pic_phone'],
      ['Tanggal Registrasi', 'registration_date', 'date'],
      ['Channel Akuisisi', 'acquisition_channel'],
      ['Termin Pembayaran', 'payment_terms'],
      ['Batas Kredit', 'credit_limit_idr', 'rupiah'],
      ['Account Manager', r => `${r.account_manager_name || '-'} (${r.account_manager_id || '-'})`],
      ['Total Order H2', 'total_orders_h2', 'number'],
      ['Total Qty H2', 'total_qty_purchased_h2', 'number'],
      ['Net Sales H2', 'total_net_sales_h2_idr', 'rupiah'],
      ['Total Invoice H2', 'total_invoice_h2_idr', 'rupiah'],
      ['Laba Kotor H2', 'total_gross_profit_h2_idr', 'rupiah'],
      ['Rata-rata Order (AOV)', 'avg_order_value_idr', 'rupiah'],
      ['Saldo Piutang (AR)', 'unpaid_ar_balance_idr', 'rupiah'],
      ['Order Terakhir', 'last_order_date_h2', 'date'],
    ],
    nextId: (rows) => {
      let max = 0;
      rows.forEach(r => { const m = String(r.customer_id || '').match(/(\d+)$/); if (m && +m[1] > max) max = +m[1]; });
      return `CUST-${String(max + 1).padStart(3, '0')}`;
    },
    formFields: [
      { key: 'customer_id', label: 'ID Pelanggan', required: true, placeholder: 'CUST-021' },
      { key: 'customer_name', label: 'Nama Perusahaan', required: true, placeholder: 'PT ...' },
      { key: 'customer_segment', label: 'Segmen', type: 'select', required: true, options: SEGMENT_OPTIONS },
      { key: 'customer_tier', label: 'Tier', type: 'select', required: true, options: ['Platinum', 'Gold', 'Silver'] },
      { key: 'industry', label: 'Industri', placeholder: 'Banking & Financial Services' },
      { key: 'primary_branch', label: 'Cabang Utama', type: 'select', required: true, options: BRANCH_OPTIONS },
      { key: 'city', label: 'Kota', placeholder: 'Jakarta Selatan' },
      { key: 'province', label: 'Provinsi', placeholder: 'DKI Jakarta' },
      { key: 'region', label: 'Wilayah', default: 'Java' },
      { key: 'npwp', label: 'NPWP', placeholder: '01.102.334.5-091.000' },
      { key: 'address', label: 'Alamat Lengkap', full: true, placeholder: 'Jl. ...' },
      { key: 'pic_name', label: 'Nama PIC', required: true, placeholder: 'Budi Prasetyo' },
      { key: 'pic_email', label: 'Email PIC', type: 'email', placeholder: 'pic@perusahaan.co.id' },
      { key: 'pic_phone', label: 'Telepon PIC', placeholder: '+6221-5081-2201' },
      { key: 'registration_date', label: 'Tanggal Registrasi', type: 'date', default: () => new Date().toISOString().slice(0, 10) },
      { key: 'acquisition_channel', label: 'Channel Akuisisi', type: 'select', options: ['Direct Sales', 'Referral', 'Partner Channel', 'LinkedIn', 'Trade Show', 'Website Inbound'] },
      { key: 'payment_terms', label: 'Termin Pembayaran', type: 'select', options: ['COD', 'NET 14', 'NET 30', 'NET 45', 'NET 60'], default: 'NET 30' },
      { key: 'credit_limit_idr', label: 'Batas Kredit (IDR)', type: 'number', default: 500000000 },
      { key: 'account_manager_name', label: 'Account Manager', placeholder: 'Yulia Panjaitan' },
      { key: 'customer_status', label: 'Status', type: 'select', required: true, options: ['Active', 'Inactive'], default: 'Active' },
    ],
  },

  leads: {
    key: 'leads',
    table: 'leadsopportunities',
    title: 'Data Lead Opportunities',
    addLabel: 'Tambah Opportunity',
    entityLabel: 'Opportunity',
    pkField: 'opportunity_id',
    orderBy: 'lead_created_date',
    ascending: false,
    searchPlaceholder: 'Cari ID, perusahaan, kontak, sales rep, sumber, SKU...',
    searchFields: ['opportunity_id', 'company_name', 'contact_name', 'customer_id', 'sales_rep_name', 'product_category', 'lead_source', 'branch_location'],
    filters: [
      { key: 'stage',            label: 'Semua Stage' },
      { key: 'deal_type',        label: 'Semua Tipe Deal' },
      { key: 'lead_source',      label: 'Semua Sumber Lead' },
      { key: 'branch_location',  label: 'Semua Cabang' },
    ],
    summary: (rows) => {
      const won = rows.filter(r => r.stage === 'Closed Won');
      const closed = rows.filter(r => r.stage === 'Closed Won' || r.stage === 'Closed Lost');
      const open = rows.filter(r => r.stage !== 'Closed Won' && r.stage !== 'Closed Lost');
      const wonVal = won.reduce((s, r) => s + crmNum(r.closed_value_idr || r.estimated_value_idr), 0);
      const openVal = open.reduce((s, r) => s + crmNum(r.estimated_value_idr), 0);
      const winRate = closed.length ? Math.round((won.length / closed.length) * 100) : 0;
      const avgCycle = rows.length ? Math.round(rows.reduce((s, r) => s + crmNum(r.sales_cycle_days), 0) / rows.length) : 0;
      return [
        { label: 'Total Opportunities', icon: 'fa-filter-circle-dollar', value: rows.length.toLocaleString('id-ID'), color: 'var(--primary)' },
        { label: `Pipeline Aktif (${open.length})`, icon: 'fa-briefcase', value: crmShortRp(openVal), color: 'var(--info)' },
        { label: `Closed Won (Win Rate ${winRate}%)`, icon: 'fa-trophy', value: crmShortRp(wonVal), color: 'var(--success)' },
        { label: 'Rata-rata Siklus Sales', icon: 'fa-clock', value: `${avgCycle} hari`, color: 'var(--purple)' },
      ];
    },
    columns: [
      { label: 'Opportunity', render: r => `<div class="td-primary">${crmEsc(r.opportunity_id)}</div><div class="td-secondary">${formatDateShort(r.lead_created_date)} • ${crmEsc(r.branch_location)}</div>` },
      { label: 'Perusahaan & Kontak', render: r => `<div class="td-primary">${crmEsc(r.company_name)}</div><div class="td-secondary">${crmEsc(r.contact_name)} • ${crmEsc(r.customer_segment)}</div>` },
      { label: 'Tipe & Sumber', render: r => `<div>${crmEsc(r.deal_type)}</div><div class="td-secondary">${crmEsc(r.lead_source)}</div>` },
      { label: 'Produk', render: r => `<div>${crmEsc(r.product_category)}</div><div class="td-secondary">${crmEsc(r.primary_sku || '-')}</div>` },
      { label: 'Sales Rep', render: r => crmEsc(r.sales_rep_name || '-') },
      { label: 'Stage', render: r => crmBadge(r.stage) },
      { label: 'Prob.', render: r => `<div class="crm-prob-wrap"><div class="crm-prob-bar"><span style="width:${Math.min(100, crmNum(r.probability_pct))}%"></span></div><span>${crmNum(r.probability_pct)}%</span></div>` },
      { label: 'Estimasi Nilai', align: 'right', render: r => `<strong>${crmShortRp(crmNum(r.estimated_value_idr))}</strong>` },
      { label: 'Nilai Closed', align: 'right', render: r => crmNum(r.closed_value_idr) > 0 ? `<span style="color:var(--success);font-weight:700">${crmShortRp(crmNum(r.closed_value_idr))}</span>` : '<span class="text-muted">-</span>' },
    ],
    detailTitle: r => `Opportunity ${r.opportunity_id}`,
    detailFields: [
      ['ID Opportunity', 'opportunity_id'],
      ['Tanggal Dibuat', 'lead_created_date', 'date'],
      ['Periode', 'period_month'],
      ['Cabang', 'branch_location'],
      ['ID Pelanggan', 'customer_id'],
      ['Nama Perusahaan', 'company_name'],
      ['Nama Kontak', 'contact_name'],
      ['Segmen', 'customer_segment'],
      ['Industri', 'industry'],
      ['Tipe Deal', 'deal_type'],
      ['Sumber Lead', 'lead_source'],
      ['Sales Rep', r => `${r.sales_rep_name || '-'} (${r.sales_rep_employee_id || '-'})`],
      ['Kategori Produk', 'product_category'],
      ['SKU Utama', 'primary_sku'],
      ['Stage', 'stage', 'badge'],
      ['Probabilitas', r => `${crmNum(r.probability_pct)}%`],
      ['Estimasi Nilai', 'estimated_value_idr', 'rupiah'],
      ['Nilai Closed', 'closed_value_idr', 'rupiah'],
      ['Target Close', 'expected_close_date', 'date'],
      ['Aktual Close', 'actual_close_date', 'date'],
      ['Siklus Penjualan', r => `${crmNum(r.sales_cycle_days)} hari`],
      ['Alasan Kalah (Loss Reason)', 'loss_reason'],
      ['No. Sales Order Terkait', 'linked_sales_order_id'],
    ],
    nextId: (rows) => {
      let max = 0;
      rows.forEach(r => { const m = String(r.opportunity_id || '').match(/(\d+)$/); if (m && +m[1] > max) max = +m[1]; });
      return `OPP-${new Date().getFullYear()}-${String(max + 1).padStart(5, '0')}`;
    },
    formFields: [
      { key: 'opportunity_id', label: 'ID Opportunity', required: true, placeholder: 'OPP-2026-01801' },
      { key: 'lead_created_date', label: 'Tanggal Dibuat', type: 'date', required: true, default: () => new Date().toISOString().slice(0, 10) },
      { key: 'branch_location', label: 'Cabang', type: 'select', required: true, options: BRANCH_OPTIONS },
      { key: 'customer_id', label: 'ID Pelanggan', placeholder: 'CUST-001' },
      { key: 'company_name', label: 'Nama Perusahaan', required: true, placeholder: 'PT ...' },
      { key: 'contact_name', label: 'Nama Kontak', required: true, placeholder: 'Nama PIC' },
      { key: 'customer_segment', label: 'Segmen', type: 'select', required: true, options: SEGMENT_OPTIONS },
      { key: 'industry', label: 'Industri', placeholder: 'Technology / Retail' },
      { key: 'deal_type', label: 'Tipe Deal', type: 'select', required: true, options: ['New Business', 'Contract Renewal', 'Cross-Sell', 'Existing Account Expansion', 'Repeat Order Deal'] },
      { key: 'lead_source', label: 'Sumber Lead', type: 'select', required: true, options: ['Direct Sales', 'Google Ads', 'LinkedIn', 'Partner Channel', 'Referral', 'Trade Show', 'Website Inbound'] },
      { key: 'sales_rep_name', label: 'Sales Rep', required: true, placeholder: 'Nama Sales Rep' },
      { key: 'product_category', label: 'Kategori Produk', placeholder: 'IT Hardware / Office Furniture' },
      { key: 'primary_sku', label: 'SKU Utama', placeholder: 'SKU-1001' },
      { key: 'stage', label: 'Stage', type: 'select', required: true, options: ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'], default: 'Proposal' },
      { key: 'probability_pct', label: 'Probabilitas (%)', type: 'number', default: 50 },
      { key: 'estimated_value_idr', label: 'Estimasi Nilai (IDR)', type: 'number', required: true, default: 25000000 },
      { key: 'closed_value_idr', label: 'Nilai Closed (IDR)', type: 'number', default: 0 },
      { key: 'expected_close_date', label: 'Target Close Date', type: 'date' },
      { key: 'actual_close_date', label: 'Aktual Close Date', type: 'date' },
      { key: 'sales_cycle_days', label: 'Siklus Sales (Hari)', type: 'number', default: 14 },
      { key: 'loss_reason', label: 'Alasan Lost (jika Closed Lost)', full: true, placeholder: 'Opsional' },
    ],
  },

  tickets: {
    key: 'tickets',
    table: 'supporttickets',
    title: 'Data Support Tickets',
    addLabel: 'Tambah Tiket',
    entityLabel: 'Tiket',
    pkField: 'ticket_id',
    orderBy: 'created_date',
    ascending: false,
    searchPlaceholder: 'Cari ID tiket, pelanggan, kategori, agen, produk...',
    searchFields: ['ticket_id', 'customer_name', 'customer_id', 'ticket_category', 'support_agent_name', 'sales_rep_name', 'product_name', 'branch_location', 'sales_order_id'],
    filters: [
      { key: 'ticket_status', label: 'Semua Status' },
      { key: 'priority',      label: 'Semua Prioritas' },
      { key: 'channel',       label: 'Semua Channel' },
      { key: 'sla_breached',  label: 'Semua Status SLA' },
    ],
    summary: (rows) => {
      const escalated = rows.filter(r => r.ticket_status === 'Escalated' || r.ticket_status === 'Open' || r.ticket_status === 'In Progress').length;
      const slaOk = rows.filter(r => r.sla_breached === 'No').length;
      const slaPct = rows.length ? Math.round((slaOk / rows.length) * 100) : 0;
      const rated = rows.filter(r => r.csat_score !== null && r.csat_score !== '' && !isNaN(Number(r.csat_score)));
      const avgCsat = rated.length ? (rated.reduce((s, r) => s + Number(r.csat_score), 0) / rated.length).toFixed(2) : '-';
      return [
        { label: 'Total Support Tickets', icon: 'fa-headset', value: rows.length.toLocaleString('id-ID'), color: 'var(--primary)' },
        { label: 'Eskalasi / Aktif', icon: 'fa-triangle-exclamation', value: escalated.toLocaleString('id-ID'), color: 'var(--danger)' },
        { label: 'Kepatuhan SLA', icon: 'fa-shield-check', value: `${slaPct}%`, color: slaPct >= 85 ? 'var(--success)' : 'var(--warning)' },
        { label: `Rata-rata CSAT (${rated.length})`, icon: 'fa-star', value: avgCsat !== '-' ? `${avgCsat} / 5.0` : '-', color: 'var(--warning)' },
      ];
    },
    columns: [
      { label: 'No. Tiket', render: r => `<div class="td-primary">${crmEsc(r.ticket_id)}</div><div class="td-secondary">${formatDateShort(r.created_date)} • ${crmEsc(r.branch_location)}</div>` },
      { label: 'Pelanggan', render: r => `<div class="td-primary">${crmEsc(r.customer_name)}</div><div class="td-secondary">${crmEsc(r.customer_id)} • ${crmEsc(r.customer_segment)}</div>` },
      { label: 'Kategori & Channel', render: r => `<div class="td-primary">${crmEsc(r.ticket_category)}</div><div class="td-secondary">${crmEsc(r.channel)}</div>` },
      { label: 'Agen Support', render: r => crmEsc(r.support_agent_name || '-') },
      { label: 'Prioritas', render: r => crmBadge(r.priority) },
      { label: 'Status', render: r => crmBadge(r.ticket_status) },
      { label: 'Respon / Resolusi', render: r => `<div>${crmNum(r.first_response_minutes)} mnt</div><div class="td-secondary">${r.resolution_hours != null && r.resolution_hours !== '' ? r.resolution_hours + ' jam' : '-'} (SLA ${crmNum(r.sla_target_hours)}j)</div>` },
      { label: 'SLA', render: r => crmBadge(r.sla_breached, r.sla_breached === 'Yes' ? 'Breached' : 'On SLA') },
      { label: 'CSAT', render: r => r.csat_score ? `<span class="crm-csat"><i class="fa-solid fa-star"></i> ${crmEsc(r.csat_score)}</span>` : '<span class="text-muted">-</span>' },
    ],
    detailTitle: r => `Support Ticket ${r.ticket_id}`,
    detailFields: [
      ['ID Tiket', 'ticket_id'],
      ['Tanggal Dibuat', 'created_date', 'date'],
      ['Periode', 'period_month'],
      ['Cabang', 'branch_location'],
      ['ID Pelanggan', 'customer_id'],
      ['Nama Pelanggan', 'customer_name'],
      ['Segmen', 'customer_segment'],
      ['Channel', 'channel'],
      ['Kategori Tiket', 'ticket_category'],
      ['Prioritas', 'priority', 'badge'],
      ['Status Tiket', 'ticket_status', 'badge'],
      ['Agen Support', r => `${r.support_agent_name || '-'} (${r.support_agent_id || '-'})`],
      ['Sales Rep', r => `${r.sales_rep_name || '-'} (${r.sales_rep_employee_id || '-'})`],
      ['No. Sales Order', 'sales_order_id'],
      ['SKU / Produk', r => r.product_name ? `${r.product_name} (${r.sku || '-'})` : '-'],
      ['First Response', r => `${crmNum(r.first_response_minutes)} menit`],
      ['Waktu Resolusi', r => r.resolution_hours ? `${r.resolution_hours} jam` : '-'],
      ['Target SLA', r => `${crmNum(r.sla_target_hours)} jam`],
      ['SLA Breached', 'sla_breached', 'badge'],
      ['CSAT Score', r => r.csat_score ? `${r.csat_score} / 5` : '-'],
    ],
    nextId: (rows) => {
      let max = 0;
      rows.forEach(r => { const m = String(r.ticket_id || '').match(/(\d+)$/); if (m && +m[1] > max) max = +m[1]; });
      return `TKT-${new Date().getFullYear()}-${String(max + 1).padStart(5, '0')}`;
    },
    formFields: [
      { key: 'ticket_id', label: 'ID Tiket', required: true, placeholder: 'TKT-2026-03201' },
      { key: 'created_date', label: 'Tanggal Dibuat', type: 'date', required: true, default: () => new Date().toISOString().slice(0, 10) },
      { key: 'branch_location', label: 'Cabang', type: 'select', required: true, options: BRANCH_OPTIONS },
      { key: 'customer_id', label: 'ID Pelanggan', placeholder: 'CUST-001' },
      { key: 'customer_name', label: 'Nama Pelanggan', required: true, placeholder: 'PT ...' },
      { key: 'customer_segment', label: 'Segmen', type: 'select', required: true, options: SEGMENT_OPTIONS },
      { key: 'channel', label: 'Channel', type: 'select', required: true, options: ['Email', 'Live Chat', 'Phone', 'Web Portal', 'WhatsApp Business'] },
      { key: 'ticket_category', label: 'Kategori Tiket', type: 'select', required: true, options: [
        'Product & Stock Inquiry', 'Billing & Invoice', 'Delivery Tracking & Delay', 'Technical & Setup Support',
        'Warranty / Defective Unit', 'Return / Replacement Request', 'Quotation & Pricing Request',
        'Contract & Credit Limit Inquiry', 'Payment Confirmation', 'Tax Invoice (Faktur Pajak)',
        'Damaged Packaging / Short Qty', 'Account & Portal Access'
      ] },
      { key: 'priority', label: 'Prioritas', type: 'select', required: true, options: ['Critical', 'High', 'Medium', 'Low'], default: 'Medium' },
      { key: 'ticket_status', label: 'Status Tiket', type: 'select', required: true, options: ['Open', 'In Progress', 'Escalated', 'Resolved', 'Closed'], default: 'Open' },
      { key: 'support_agent_name', label: 'Agen Support', required: true, placeholder: 'Raka Pratama' },
      { key: 'sales_order_id', label: 'No. Sales Order (Opsional)', placeholder: 'SO-2026-...' },
      { key: 'first_response_minutes', label: 'First Response (Menit)', type: 'number', default: 30 },
      { key: 'resolution_hours', label: 'Waktu Resolusi (Jam)', type: 'number', step: '0.1', default: 4 },
      { key: 'sla_target_hours', label: 'Target SLA (Jam)', type: 'number', default: 24 },
      { key: 'sla_breached', label: 'SLA Breached', type: 'select', options: ['No', 'Yes'], default: 'No' },
      { key: 'csat_score', label: 'Skor CSAT (1–5, opsional)', type: 'number', min: 1, max: 5, placeholder: '1 - 5' },
    ],
  },
};

// ============================================================
// STATE & DATA LOADER
// ============================================================
const CRM_STATE = {
  tab: 'customers',
  data: { customers: [], leads: [], tickets: [] },
  loaded: { customers: false, leads: false, tickets: false },
  search: '',
  filters: {},
  page: 1,
  filtered: [],
  editingRow: null,
  detailRow: null,
  deletingRow: null,
};

async function loadAllCrmCounts() {
  const fixedMode = document.body?.dataset?.crmMode;
  const targets = (fixedMode && CRM_TABS[fixedMode]) ? [fixedMode] : ['customers', 'leads', 'tickets'];

  const loadTab = async (tabKey) => {
    const cfg = CRM_TABS[tabKey];
    try {
      const rows = await fetchAllRows(cfg.table, { orderBy: cfg.orderBy, ascending: cfg.ascending });
      CRM_STATE.data[tabKey] = rows;
      CRM_STATE.loaded[tabKey] = true;
      const badge = document.getElementById(`crm-badge-${tabKey}`);
      if (badge) badge.textContent = rows.length.toLocaleString('id-ID');
    } catch (err) {
      console.error(`Gagal memuat ${cfg.table}:`, err);
      const badge = document.getElementById(`crm-badge-${tabKey}`);
      if (badge) badge.textContent = '!';
      if (CRM_STATE.tab === tabKey) {
        showToast(`Gagal memuat ${cfg.title}: ${err.message}`, 'error');
      }
    }
  };

  await Promise.all(targets.map(loadTab));
  renderActiveTab();
}

// ============================================================
// TAB RENDERING & FILTERING
// ============================================================
function switchCrmTab(tabKey) {
  if (!CRM_TABS[tabKey]) tabKey = 'customers';
  CRM_STATE.tab = tabKey;
  CRM_STATE.search = '';
  CRM_STATE.filters = {};
  CRM_STATE.page = 1;

  document.querySelectorAll('.crm-tab').forEach(btn => {
    const active = btn.dataset.tab === tabKey;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  const searchIn = document.getElementById('crm-search');
  if (searchIn) {
    searchIn.value = '';
    searchIn.placeholder = CRM_TABS[tabKey].searchPlaceholder;
  }

  renderActiveTab();
}

function renderActiveTab() {
  const cfg = CRM_TABS[CRM_STATE.tab];
  const rows = CRM_STATE.data[CRM_STATE.tab] || [];

  document.getElementById('crm-table-title').textContent = cfg.title;
  document.getElementById('crm-add-label').textContent = cfg.addLabel;

  // Render summary cards (sesuai format card di Finance/Sales/Purchasing/Inventory)
  const summaryEl = document.getElementById('crm-summary');
  summaryEl.innerHTML = cfg.summary(rows).map(c => `
    <div class="card stat-card">
      <div class="card-title"><i class="fa-solid ${c.icon}"></i> ${crmEsc(c.label)}</div>
      <div class="stat-value"${c.color ? ` style="color:${c.color}"` : ''}>${crmEsc(c.value)}</div>
    </div>
  `).join('');

  // Render dynamic filter dropdowns
  const filterWrap = document.getElementById('crm-filters');
  filterWrap.innerHTML = cfg.filters.map(f => {
    const vals = [...new Set(rows.map(r => r[f.key]).filter(v => v !== null && v !== undefined && v !== ''))].sort();
    const cur = CRM_STATE.filters[f.key] || '';
    return `
      <select class="filter-select" data-crm-filter="${f.key}" aria-label="${crmEsc(f.label)}">
        <option value="">${crmEsc(f.label)}</option>
        ${vals.map(v => `<option value="${crmEsc(v)}" ${cur === String(v) ? 'selected' : ''}>${crmEsc(v)}</option>`).join('')}
      </select>
    `;
  }).join('');

  filterWrap.querySelectorAll('[data-crm-filter]').forEach(sel => {
    sel.addEventListener('change', () => {
      CRM_STATE.filters[sel.dataset.crmFilter] = sel.value;
      CRM_STATE.page = 1;
      applyFiltersAndRenderTable();
    });
  });

  // Render table header
  document.getElementById('crm-thead').innerHTML = `
    <tr>
      ${cfg.columns.map(col => `<th class="${col.align === 'right' ? 'text-right' : ''}">${crmEsc(col.label)}</th>`).join('')}
      <th style="width:104px;text-align:center">Aksi</th>
    </tr>
  `;

  applyFiltersAndRenderTable();
}

function applyFiltersAndRenderTable() {
  const cfg = CRM_TABS[CRM_STATE.tab];
  const rows = CRM_STATE.data[CRM_STATE.tab] || [];
  const q = CRM_STATE.search.trim().toLowerCase();

  const filtered = rows.filter(r => {
    for (const [fk, fv] of Object.entries(CRM_STATE.filters)) {
      if (fv && String(r[fk] ?? '') !== fv) return false;
    }
    if (q) {
      const hay = cfg.searchFields.map(k => String(r[k] ?? '')).join(' ');
      if (!matchesSearchQuery(hay, q)) return false;
    }
    return true;
  });

  CRM_STATE.filtered = filtered;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / CRM_PAGE_SIZE));
  if (CRM_STATE.page > totalPages) CRM_STATE.page = totalPages;

  const start = (CRM_STATE.page - 1) * CRM_PAGE_SIZE;
  const pageRows = filtered.slice(start, start + CRM_PAGE_SIZE);

  document.getElementById('crm-count').textContent = `${total.toLocaleString('id-ID')} data`;
  document.getElementById('crm-pageinfo').textContent = total
    ? `Menampilkan ${start + 1}–${Math.min(start + CRM_PAGE_SIZE, total)} dari ${total.toLocaleString('id-ID')} data`
    : '0 data';

  const tbody = document.getElementById('crm-tbody');
  if (!pageRows.length) {
    tbody.innerHTML = `<tr><td colspan="${cfg.columns.length + 1}"><div class="empty-state" style="padding:36px"><i class="fa-solid fa-inbox" style="font-size:2rem;margin-bottom:8px;color:var(--text-muted)"></i><p>Tidak ada data ditemukan.</p></div></td></tr>`;
  } else {
    tbody.innerHTML = pageRows.map((row, idx) => {
      const globalIdx = start + idx;
      return `
        <tr>
          ${cfg.columns.map(col => `<td class="${col.align === 'right' ? 'text-right' : ''}">${col.render(row)}</td>`).join('')}
          <td style="text-align:center">
            <div class="crm-row-actions">
              <button type="button" class="crm-act-btn" data-crm-view="${globalIdx}" title="Lihat Detail"><i class="fa-solid fa-eye"></i></button>
              <button type="button" class="crm-act-btn" data-crm-edit="${globalIdx}" title="Edit"><i class="fa-solid fa-pen"></i></button>
              <button type="button" class="crm-act-btn danger" data-crm-del="${globalIdx}" title="Hapus"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-crm-view]').forEach(b => b.addEventListener('click', () => openDetailModal(CRM_STATE.filtered[Number(b.dataset.crmView)])));
    tbody.querySelectorAll('[data-crm-edit]').forEach(b => b.addEventListener('click', () => openFormModal(CRM_STATE.filtered[Number(b.dataset.crmEdit)])));
    tbody.querySelectorAll('[data-crm-del]').forEach(b => b.addEventListener('click', () => openDeleteModal(CRM_STATE.filtered[Number(b.dataset.crmDel)])));
  }

  renderPagination('crm-pagebtns', CRM_STATE.page, totalPages, (nextPage) => {
    CRM_STATE.page = nextPage;
    applyFiltersAndRenderTable();
  });
}

// ============================================================
// DETAIL MODAL
// ============================================================
function openDetailModal(row) {
  if (!row) return;
  const cfg = CRM_TABS[CRM_STATE.tab];
  CRM_STATE.detailRow = row;
  document.getElementById('crm-detail-title').textContent = cfg.detailTitle(row);

  document.getElementById('crm-detail-body').innerHTML = `
    <div class="crm-detail-grid">
      ${cfg.detailFields.map(([label, getter, type]) => {
        const raw = typeof getter === 'function' ? getter(row) : row[getter];
        let rendered = '-';
        if (type === 'badge') rendered = crmBadge(raw);
        else if (type === 'rupiah') rendered = formatRupiah(raw);
        else if (type === 'date') rendered = formatDate(raw);
        else if (type === 'number') rendered = raw !== null && raw !== undefined && raw !== '' ? Number(raw).toLocaleString('id-ID') : '-';
        else rendered = raw !== null && raw !== undefined && raw !== '' ? crmEsc(raw) : '-';
        return `
          <div class="crm-detail-item ${type === 'full' ? 'full' : ''}">
            <div class="crm-detail-label">${crmEsc(label)}</div>
            <div class="crm-detail-val">${rendered}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
  document.getElementById('crm-detail-modal').classList.add('open');
}

function closeDetailModal() {
  document.getElementById('crm-detail-modal').classList.remove('open');
}

// ============================================================
// ADD / EDIT MODAL (CRUD)
// ============================================================
function openFormModal(editRow = null) {
  const cfg = CRM_TABS[CRM_STATE.tab];
  CRM_STATE.editingRow = editRow;
  document.getElementById('crm-form-title').textContent = editRow
    ? `Edit ${cfg.entityLabel} (${editRow[cfg.pkField]})`
    : cfg.addLabel;

  const autoId = editRow ? editRow[cfg.pkField] : cfg.nextId(CRM_STATE.data[CRM_STATE.tab]);

  document.getElementById('crm-form-fields').innerHTML = cfg.formFields.map(f => {
    const isPk = f.key === cfg.pkField;
    let val = editRow ? (editRow[f.key] ?? '') : (isPk ? autoId : (typeof f.default === 'function' ? f.default() : (f.default ?? '')));
    const reqAttr = f.required ? 'required' : '';
    const roAttr = editRow && isPk ? 'readonly style="opacity:0.75;cursor:not-allowed"' : '';

    let control = '';
    if (f.type === 'select') {
      const opts = f.options.includes(String(val)) || !val ? f.options : [String(val), ...f.options];
      control = `
        <select class="form-control" name="${f.key}" ${reqAttr}>
          ${opts.map(o => `<option value="${crmEsc(o)}" ${String(val) === String(o) ? 'selected' : ''}>${crmEsc(o)}</option>`).join('')}
        </select>
      `;
    } else {
      const t = f.type || 'text';
      const stepAttr = f.step ? `step="${f.step}"` : '';
      const minAttr = f.min !== undefined ? `min="${f.min}"` : '';
      const maxAttr = f.max !== undefined ? `max="${f.max}"` : '';
      control = `<input type="${t}" class="form-control" name="${f.key}" value="${crmEsc(val)}" placeholder="${crmEsc(f.placeholder || '')}" ${reqAttr} ${roAttr} ${stepAttr} ${minAttr} ${maxAttr}>`;
    }

    return `
      <div class="form-group ${f.full ? 'full' : ''}">
        <label class="form-label">${crmEsc(f.label)}${f.required ? ' <span style="color:var(--danger)">*</span>' : ''}</label>
        ${control}
      </div>
    `;
  }).join('');

  // Auto-sync probability & closed_value on Leads stage change
  if (CRM_STATE.tab === 'leads') {
    const stageSel = document.querySelector('#crm-form [name="stage"]');
    const probIn = document.querySelector('#crm-form [name="probability_pct"]');
    const estIn = document.querySelector('#crm-form [name="estimated_value_idr"]');
    const clsIn = document.querySelector('#crm-form [name="closed_value_idr"]');
    stageSel?.addEventListener('change', () => {
      const s = stageSel.value;
      if (s === 'Closed Won') { probIn.value = 100; clsIn.value = estIn.value || 0; }
      else if (s === 'Closed Lost') { probIn.value = 0; clsIn.value = 0; }
      else if (s === 'Negotiation') { probIn.value = 75; }
      else if (s === 'Proposal') { probIn.value = 50; }
      else if (s === 'Qualification') { probIn.value = 25; }
      else { probIn.value = 10; }
    });
  }

  document.getElementById('crm-form-modal').classList.add('open');
}

function closeFormModal() {
  document.getElementById('crm-form-modal').classList.remove('open');
  CRM_STATE.editingRow = null;
}

async function handleFormSubmit(e) {
  e.preventDefault();
  const cfg = CRM_TABS[CRM_STATE.tab];
  const form = document.getElementById('crm-form');
  const submitBtn = document.getElementById('crm-form-submit');

  const payload = {};
  cfg.formFields.forEach(f => {
    const el = form.querySelector(`[name="${f.key}"]`);
    if (!el) return;
    let raw = el.value.trim();
    if (f.type === 'number') {
      payload[f.key] = raw === '' ? null : Number(raw);
    } else {
      payload[f.key] = raw === '' ? null : raw;
    }
  });

  // Otomatis isi period_month untuk tabel leads & tickets jika tanggal ada
  if (CRM_STATE.tab === 'leads' && payload.lead_created_date) {
    payload.period_month = String(payload.lead_created_date).slice(0, 7);
  }
  if (CRM_STATE.tab === 'tickets' && payload.created_date) {
    payload.period_month = String(payload.created_date).slice(0, 7);
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';

  try {
    const mapped = mapTablePayload(cfg.table, payload);
    if (CRM_STATE.editingRow) {
      const pkCol = tableCol(cfg.table, cfg.pkField);
      const pkVal = CRM_STATE.editingRow[cfg.pkField];
      const { error } = await db.from(cfg.table).update(mapped).eq(pkCol, pkVal);
      if (error) throw error;
      if (typeof appendAuditLog === 'function') appendAuditLog('CRM', `Edit ${cfg.entityLabel}`, `${pkVal}`);
      showToast(`${cfg.entityLabel} ${pkVal} berhasil diperbarui.`, 'success');
    } else {
      const { error } = await db.from(cfg.table).insert([mapped]);
      if (error) throw error;
      if (typeof appendAuditLog === 'function') appendAuditLog('CRM', `Tambah ${cfg.entityLabel}`, `${payload[cfg.pkField]}`);
      showToast(`${cfg.entityLabel} ${payload[cfg.pkField]} berhasil ditambahkan.`, 'success');
    }
    closeFormModal();
    await loadAllCrmCounts();
  } catch (err) {
    console.error('CRM save error:', err);
    showToast(`Gagal menyimpan ${cfg.entityLabel}: ${err.message}`, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan';
  }
}

// ============================================================
// DELETE MODAL
// ============================================================
function openDeleteModal(row) {
  if (!row) return;
  const cfg = CRM_TABS[CRM_STATE.tab];
  CRM_STATE.deletingRow = row;
  document.getElementById('crm-del-text').innerHTML =
    `Anda yakin ingin menghapus ${cfg.entityLabel.toLowerCase()} <strong>${crmEsc(row[cfg.pkField])}</strong>? Tindakan ini tidak dapat dibatalkan.`;
  document.getElementById('crm-del-modal').classList.add('open');
}

function closeDeleteModal() {
  document.getElementById('crm-del-modal').classList.remove('open');
  CRM_STATE.deletingRow = null;
}

async function handleDeleteConfirm() {
  const row = CRM_STATE.deletingRow;
  if (!row) return;
  const cfg = CRM_TABS[CRM_STATE.tab];
  const btn = document.getElementById('crm-del-confirm');
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menghapus...';

  try {
    const pkCol = tableCol(cfg.table, cfg.pkField);
    const pkVal = row[cfg.pkField];
    const { error } = await db.from(cfg.table).delete().eq(pkCol, pkVal);
    if (error) throw error;
    if (typeof appendAuditLog === 'function') appendAuditLog('CRM', `Hapus ${cfg.entityLabel}`, `${pkVal}`);
    showToast(`${cfg.entityLabel} ${pkVal} berhasil dihapus.`, 'info');
    closeDeleteModal();
    await loadAllCrmCounts();
  } catch (err) {
    console.error('CRM delete error:', err);
    showToast(`Gagal menghapus data: ${err.message}`, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-trash"></i> Hapus';
  }
}

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
  const session = await requireAuth();
  if (!session) return;

  // Deteksi mode halaman tunggal (customers.html / leads.html / tickets.html) atau hash di crm.html
  const fixedMode = document.body?.dataset?.crmMode;
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (fixedMode && CRM_TABS[fixedMode]) CRM_STATE.tab = fixedMode;
  else if (CRM_TABS[hash]) CRM_STATE.tab = hash;

  document.querySelectorAll('.crm-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      window.history.replaceState(null, '', '#' + btn.dataset.tab);
      switchCrmTab(btn.dataset.tab);
    });
  });

  // Search input lokal tabel (search bar atas dikelola Global Search di components.js)
  const searchIn = document.getElementById('crm-search');
  const initQ = (searchIn && searchIn.value) || (typeof getInitialUrlSearch === 'function' ? getInitialUrlSearch() : '');
  searchIn?.addEventListener('input', () => {
    CRM_STATE.search = searchIn.value;
    CRM_STATE.page = 1;
    applyFiltersAndRenderTable();
  });

  document.getElementById('crm-refresh-btn')?.addEventListener('click', loadAllCrmCounts);
  document.getElementById('crm-add-btn')?.addEventListener('click', () => openFormModal(null));

  // Detail modal
  document.getElementById('crm-detail-close')?.addEventListener('click', closeDetailModal);
  document.getElementById('crm-detail-close-btn')?.addEventListener('click', closeDetailModal);
  document.getElementById('crm-detail-edit-btn')?.addEventListener('click', () => {
    const row = CRM_STATE.detailRow;
    closeDetailModal();
    openFormModal(row);
  });

  // Form modal
  document.getElementById('crm-form-close')?.addEventListener('click', closeFormModal);
  document.getElementById('crm-form-cancel')?.addEventListener('click', closeFormModal);
  document.getElementById('crm-form')?.addEventListener('submit', handleFormSubmit);

  // Delete modal
  document.getElementById('crm-del-close')?.addEventListener('click', closeDeleteModal);
  document.getElementById('crm-del-cancel')?.addEventListener('click', closeDeleteModal);
  document.getElementById('crm-del-confirm')?.addEventListener('click', handleDeleteConfirm);

  // Close modal when clicking backdrop
  ['crm-detail-modal', 'crm-form-modal', 'crm-del-modal'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', (e) => {
      if (e.target.id === id) e.target.classList.remove('open');
    });
  });

  switchCrmTab(CRM_STATE.tab);
  if (initQ) {
    CRM_STATE.search = initQ;
    if (searchIn) searchIn.value = initQ;
  }
  await loadAllCrmCounts();
});
