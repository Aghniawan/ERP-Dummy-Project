// ============================================================
// RISK.JS - Modul Risk Management (5 Halaman Terpisah)
// Tabel Supabase:
//   - riskregister (500)
//   - riskincidents (6.000)
//   - riskmitigationactions (4.500)
//   - riskkrimonitoring (13.000)
//   - riskcomplianceaudits (3.000)
// ============================================================

const RM_PAGE_SIZE = 25;

const RM_BADGES = {
  // Levels & Severity
  'Critical':             'badge-danger',
  'High':                 'badge-warning',
  'Medium':               'badge-info',
  'Low':                  'badge-success',
  // Risk Status
  'Open':                 'badge-primary',
  'Escalated':            'badge-danger',
  'Under Mitigation':     'badge-warning',
  'Monitored':            'badge-info',
  'Closed':               'badge-success',
  'Resolved':             'badge-info',
  // Mitigation Action Status
  'Completed':            'badge-success',
  'In Progress':          'badge-info',
  'Overdue':              'badge-danger',
  'Cancelled':            'badge-neutral',
  // Effectiveness
  'Effective':            'badge-success',
  'Partially Effective':  'badge-warning',
  'Ineffective':          'badge-danger',
  'Pending Review':       'badge-neutral',
  // KRI Traffic Lights & Trend
  'Green':                'badge-success',
  'Amber':                'badge-warning',
  'Red':                  'badge-danger',
  'Improving':            'badge-success',
  'Stable':               'badge-info',
  'Worsening':            'badge-danger',
  // Audit Control Results & Remediation
  'Pass':                 'badge-success',
  'Pass with Observation':'badge-info',
  'Fail - Minor':         'badge-warning',
  'Fail - Major':         'badge-danger',
  'Fail - Critical':      'badge-danger',
  'N/A - Compliant':      'badge-success',
  // Yes / No
  'Yes':                  'badge-danger',
  'No':                   'badge-success',
  // Appetite
  'Within Appetite':      'badge-success',
  'Near Tolerance':       'badge-warning',
  'Exceeds Appetite':     'badge-danger',
};

const RM_CATEGORIES = [
  'Compliance & Regulatory', 'Credit & Customer', 'Cybersecurity & IT',
  'Financial & Tax', 'HR & Workplace Safety (K3)', 'Operational',
  'Reputational', 'Strategic & Market', 'Supply Chain',
];
const RM_BRANCHES = [
  'All Branches', 'Jakarta HQ', 'Bandung', 'Surabaya', 'Medan',
  'Semarang', 'Makassar', 'Tangerang Selatan', 'Yogyakarta',
];
const RM_DEPTS = [
  'Supply Chain', 'Product', 'Human Resources', 'Finance', 'Operations',
  'Customer Support', 'Sales', 'IT & Security', 'Legal & Compliance',
];

function rmEsc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function rmBadge(val, labelOverride) {
  const txt = labelOverride ?? val ?? '-';
  const cls = RM_BADGES[val] || 'badge-neutral';
  return `<span class="badge ${cls}">${rmEsc(txt)}</span>`;
}
function rmNum(v) { return Number(v) || 0; }
function rmShortRp(n) {
  const a = Math.abs(n), sign = n < 0 ? '-' : '';
  if (a >= 1e12) return sign + 'Rp ' + (a / 1e12).toFixed(2).replace('.', ',') + ' T';
  if (a >= 1e9)  return sign + 'Rp ' + (a / 1e9).toFixed(2).replace('.', ',') + ' M';
  if (a >= 1e6)  return sign + 'Rp ' + (a / 1e6).toFixed(1).replace('.', ',') + ' jt';
  return formatRupiah(n);
}
function scoreToLevel(score) {
  if (score >= 16) return 'Critical';
  if (score >= 10) return 'High';
  if (score >= 5)  return 'Medium';
  return 'Low';
}

// ============================================================
// DEFINISI 5 MODUL RISK MANAGEMENT
// ============================================================
const RISK_MODES = {
  // 1. RISK REGISTER
  register: {
    table: 'riskregister',
    title: 'Data Risk Register',
    addLabel: 'Tambah Risiko',
    entityLabel: 'Risiko',
    pkField: 'risk_id',
    orderBy: 'risk_id',
    ascending: true,
    searchPlaceholder: 'Cari ID risiko, kode, judul, kategori, departemen, cabang...',
    searchFields: ['risk_id', 'risk_code', 'risk_title', 'risk_category', 'risk_subcategory', 'department', 'branch_location', 'risk_owner_id'],
    filters: [
      { key: 'risk_category',       label: 'Semua Kategori' },
      { key: 'residual_risk_level', label: 'Level Residual' },
      { key: 'risk_status',         label: 'Semua Status' },
      { key: 'branch_location',     label: 'Semua Cabang' },
    ],
    summary: (rows) => {
      const critHigh = rows.filter(r => r.residual_risk_level === 'Critical' || r.residual_risk_level === 'High').length;
      const activeMit = rows.filter(r => r.risk_status === 'Under Mitigation' || r.risk_status === 'Escalated' || r.risk_status === 'Open').length;
      const totalExp = rows.reduce((s, r) => s + rmNum(r.estimated_annual_exposure_idr), 0);
      return [
        { label: 'Total Risk Register', icon: 'fa-shield-halved', value: rows.length.toLocaleString('id-ID'), color: 'var(--primary)' },
        { label: 'Residual Critical / High', icon: 'fa-triangle-exclamation', value: critHigh.toLocaleString('id-ID'), color: 'var(--danger)' },
        { label: 'Aktif / Eskalasi / Mitigasi', icon: 'fa-list-check', value: activeMit.toLocaleString('id-ID'), color: 'var(--warning)' },
        { label: 'Total Estimasi Eksposur/Thn', icon: 'fa-sack-dollar', value: rmShortRp(totalExp), color: 'var(--purple)' },
      ];
    },
    columns: [
      { label: 'Risiko', render: r => `<div class="td-primary">${rmEsc(r.risk_id)} <span style="color:var(--text-muted);font-weight:500">(${rmEsc(r.risk_code)})</span></div><div class="td-secondary" style="max-width:260px;white-space:normal">${rmEsc(r.risk_title)}</div>` },
      { label: 'Kategori & Unit', render: r => `<div>${rmEsc(r.risk_category)}</div><div class="td-secondary">${rmEsc(r.department)} • ${rmEsc(r.branch_location)}</div>` },
      { label: 'Inherent', render: r => `<div><strong>${rmNum(r.inherent_risk_score)}</strong> <small class="text-muted">(${rmNum(r.inherent_likelihood)}×${rmNum(r.inherent_impact)})</small></div><div style="margin-top:3px">${rmBadge(r.inherent_risk_level)}</div>` },
      { label: 'Residual', render: r => `<div><strong>${rmNum(r.residual_risk_score)}</strong> <small class="text-muted">(${rmNum(r.residual_likelihood)}×${rmNum(r.residual_impact)})</small></div><div style="margin-top:3px">${rmBadge(r.residual_risk_level)}</div>` },
      { label: 'Strategi & Appetite', render: r => `<div>${rmEsc(r.risk_response_strategy)}</div><div style="margin-top:3px">${rmBadge(r.risk_appetite_status)}</div>` },
      { label: 'Eksposur / Thn', align: 'right', render: r => `<strong>${rmShortRp(rmNum(r.estimated_annual_exposure_idr))}</strong>` },
      { label: 'Status', render: r => rmBadge(r.risk_status) },
    ],
    detailTitle: r => `${r.risk_id} — ${r.risk_code}`,
    detailFields: [
      ['Risk ID', 'risk_id'],
      ['Kode Risiko', 'risk_code'],
      ['Judul Risiko', 'risk_title', 'full'],
      ['Kategori', 'risk_category'],
      ['Subkategori', 'risk_subcategory'],
      ['Departemen', 'department'],
      ['Cabang', 'branch_location'],
      ['Tanggal Identifikasi', 'identified_date', 'date'],
      ['Review Terakhir', 'last_reviewed_date', 'date'],
      ['Risk Owner ID', 'risk_owner_id'],
      ['Compliance Reviewer ID', 'compliance_reviewer_id'],
      ['Inherent (L × I = Skor)', r => `${rmNum(r.inherent_likelihood)} × ${rmNum(r.inherent_impact)} = ${rmNum(r.inherent_risk_score)}`],
      ['Level Inherent', 'inherent_risk_level', 'badge'],
      ['Efektivitas Kontrol', 'existing_control_effectiveness'],
      ['Residual (L × I = Skor)', r => `${rmNum(r.residual_likelihood)} × ${rmNum(r.residual_impact)} = ${rmNum(r.residual_risk_score)}`],
      ['Level Residual', 'residual_risk_level', 'badge'],
      ['Strategi Respon', 'risk_response_strategy'],
      ['Status Risk Appetite', 'risk_appetite_status', 'badge'],
      ['Estimasi Eksposur Tahunan', 'estimated_annual_exposure_idr', 'rupiah'],
      ['Frekuensi Review', 'review_frequency'],
      ['Status Risiko', 'risk_status', 'badge'],
    ],
    nextId: (rows) => {
      let max = 0;
      rows.forEach(r => { const m = String(r.risk_id || '').match(/(\d+)$/); if (m && +m[1] > max) max = +m[1]; });
      return `RSK-${String(max + 1).padStart(4, '0')}`;
    },
    formFields: [
      { key: 'risk_id', label: 'Risk ID', required: true, placeholder: 'RSK-0501' },
      { key: 'risk_code', label: 'Kode Risiko', required: true, placeholder: 'OPS-101' },
      { key: 'risk_title', label: 'Judul Risiko', required: true, full: true, placeholder: 'Deskripsi singkat risiko...' },
      { key: 'risk_category', label: 'Kategori Risiko', type: 'select', required: true, options: RM_CATEGORIES },
      { key: 'risk_subcategory', label: 'Subkategori', placeholder: 'Warehouse Stockout / API Abuse' },
      { key: 'department', label: 'Departemen', type: 'select', required: true, options: RM_DEPTS },
      { key: 'branch_location', label: 'Lokasi Cabang', type: 'select', required: true, options: RM_BRANCHES },
      { key: 'identified_date', label: 'Tanggal Identifikasi', type: 'date', required: true, default: () => new Date().toISOString().slice(0, 10) },
      { key: 'last_reviewed_date', label: 'Tanggal Review Terakhir', type: 'date', default: () => new Date().toISOString().slice(0, 10) },
      { key: 'risk_owner_id', label: 'Risk Owner (Emp ID)', placeholder: 'EMP-0033' },
      { key: 'compliance_reviewer_id', label: 'Compliance Reviewer (Emp ID)', placeholder: 'EMP-0086' },
      { key: 'inherent_likelihood', label: 'Inherent Likelihood (1–5)', type: 'number', min: 1, max: 5, default: 3 },
      { key: 'inherent_impact', label: 'Inherent Impact (1–5)', type: 'number', min: 1, max: 5, default: 3 },
      { key: 'inherent_risk_score', label: 'Inherent Risk Score', type: 'number', default: 9 },
      { key: 'inherent_risk_level', label: 'Level Inherent', type: 'select', options: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
      { key: 'existing_control_effectiveness', label: 'Efektivitas Kontrol', type: 'select', options: ['Strong', 'Adequate', 'Weak', 'None'], default: 'Adequate' },
      { key: 'residual_likelihood', label: 'Residual Likelihood (1–5)', type: 'number', min: 1, max: 5, default: 2 },
      { key: 'residual_impact', label: 'Residual Impact (1–5)', type: 'number', min: 1, max: 5, default: 3 },
      { key: 'residual_risk_score', label: 'Residual Risk Score', type: 'number', default: 6 },
      { key: 'residual_risk_level', label: 'Level Residual', type: 'select', options: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
      { key: 'risk_response_strategy', label: 'Strategi Respon', type: 'select', options: ['Mitigate', 'Accept', 'Transfer', 'Avoid'], default: 'Mitigate' },
      { key: 'risk_appetite_status', label: 'Status Risk Appetite', type: 'select', options: ['Within Appetite', 'Near Tolerance', 'Exceeds Appetite'], default: 'Near Tolerance' },
      { key: 'estimated_annual_exposure_idr', label: 'Estimasi Eksposur/Thn (IDR)', type: 'number', default: 100000000 },
      { key: 'review_frequency', label: 'Frekuensi Review', type: 'select', options: ['Monthly', 'Quarterly', 'Semi-Annual', 'Annual'], default: 'Quarterly' },
      { key: 'risk_status', label: 'Status Risiko', type: 'select', required: true, options: ['Open', 'Monitored', 'Under Mitigation', 'Escalated', 'Closed'], default: 'Monitored' },
    ],
    bindFormLogic: (form) => {
      const recalc = () => {
        const il = rmNum(form.querySelector('[name="inherent_likelihood"]').value);
        const ii = rmNum(form.querySelector('[name="inherent_impact"]').value);
        const isc = il * ii;
        form.querySelector('[name="inherent_risk_score"]').value = isc;
        form.querySelector('[name="inherent_risk_level"]').value = scoreToLevel(isc);

        const rl = rmNum(form.querySelector('[name="residual_likelihood"]').value);
        const ri = rmNum(form.querySelector('[name="residual_impact"]').value);
        const rsc = rl * ri;
        form.querySelector('[name="residual_risk_score"]').value = rsc;
        form.querySelector('[name="residual_risk_level"]').value = scoreToLevel(rsc);
      };
      ['inherent_likelihood', 'inherent_impact', 'residual_likelihood', 'residual_impact'].forEach(n => {
        form.querySelector(`[name="${n}"]`)?.addEventListener('input', recalc);
      });
    },
  },

  // 2. RISK INCIDENTS
  incidents: {
    table: 'riskincidents',
    title: 'Data Risk Incidents',
    addLabel: 'Tambah Insiden',
    entityLabel: 'Insiden',
    pkField: 'incident_id',
    orderBy: 'incident_date',
    ascending: false,
    searchPlaceholder: 'Cari ID insiden, risk ID, kategori, root cause, modul, cabang...',
    searchFields: ['incident_id', 'risk_id', 'risk_category', 'department', 'branch_location', 'linked_erp_module', 'linked_reference_id', 'root_cause', 'assigned_owner_id'],
    filters: [
      { key: 'severity',              label: 'Semua Severity' },
      { key: 'incident_status',       label: 'Semua Status' },
      { key: 'risk_category',         label: 'Semua Kategori' },
      { key: 'regulatory_reportable', label: 'Lapor Regulator?' },
    ],
    summary: (rows) => {
      const critHigh = rows.filter(r => r.severity === 'Critical' || r.severity === 'High').length;
      const netLoss = rows.reduce((s, r) => s + rmNum(r.net_financial_loss_idr), 0);
      const downtime = rows.reduce((s, r) => s + rmNum(r.operational_downtime_hours), 0);
      return [
        { label: 'Total Insiden Risiko', icon: 'fa-bolt', value: rows.length.toLocaleString('id-ID'), color: 'var(--primary)' },
        { label: 'Severity Critical / High', icon: 'fa-fire', value: critHigh.toLocaleString('id-ID'), color: 'var(--danger)' },
        { label: 'Total Kerugian Bersih', icon: 'fa-money-bill-trend-up', value: rmShortRp(netLoss), color: 'var(--warning)' },
        { label: 'Total Downtime Operasional', icon: 'fa-clock', value: `${Math.round(downtime).toLocaleString('id-ID')} jam`, color: 'var(--purple)' },
      ];
    },
    columns: [
      { label: 'Insiden', render: r => `<div class="td-primary">${rmEsc(r.incident_id)}</div><div class="td-secondary">${formatDateShort(r.incident_date)} • ${rmEsc(r.risk_id)}</div>` },
      { label: 'Kategori & Unit', render: r => `<div>${rmEsc(r.risk_category)}</div><div class="td-secondary">${rmEsc(r.department)} • ${rmEsc(r.branch_location)}</div>` },
      { label: 'Akar Penyebab & Modul', render: r => `<div class="td-primary">${rmEsc(r.root_cause)}</div><div class="td-secondary">${rmEsc(r.linked_erp_module || '-')}</div>` },
      { label: 'Severity', render: r => rmBadge(r.severity) },
      { label: 'Kerugian Bersih', align: 'right', render: r => `<strong style="color:var(--danger)">${rmShortRp(rmNum(r.net_financial_loss_idr))}</strong>` },
      { label: 'Downtime', align: 'right', render: r => `${rmNum(r.operational_downtime_hours)} jam` },
      { label: 'Regulator', render: r => rmBadge(r.regulatory_reportable) },
      { label: 'Status', render: r => rmBadge(r.incident_status) },
    ],
    detailTitle: r => `Insiden ${r.incident_id}`,
    detailFields: [
      ['ID Insiden', 'incident_id'],
      ['Risk ID Terkait', 'risk_id'],
      ['Tanggal Kejadian', 'incident_date', 'date'],
      ['Tanggal Deteksi', 'detection_date', 'date'],
      ['Periode', 'period_month'],
      ['Kategori Risiko', 'risk_category'],
      ['Departemen', 'department'],
      ['Cabang', 'branch_location'],
      ['Modul ERP Terkait', 'linked_erp_module'],
      ['Referensi Terkait', 'linked_reference_id'],
      ['Tingkat Keparahan', 'severity', 'badge'],
      ['Akar Penyebab (Root Cause)', 'root_cause'],
      ['Pelapor (Emp ID)', 'reported_by_employee_id'],
      ['Penanggung Jawab (Emp ID)', 'assigned_owner_id'],
      ['Kerugian Langsung', 'direct_financial_loss_idr', 'rupiah'],
      ['Asuransi / Recovery', 'insurance_or_recovery_idr', 'rupiah'],
      ['Kerugian Bersih (Net Loss)', 'net_financial_loss_idr', 'rupiah'],
      ['Downtime Operasional', r => `${rmNum(r.operational_downtime_hours)} jam`],
      ['Tanggal Selesai', 'resolution_date', 'date'],
      ['Durasi Penyelesaian', r => `${rmNum(r.resolution_days)} hari`],
      ['Wajib Lapor Regulator', 'regulatory_reportable', 'badge'],
      ['Status Insiden', 'incident_status', 'badge'],
    ],
    nextId: (rows) => {
      let max = 0;
      rows.forEach(r => { const m = String(r.incident_id || '').match(/(\d+)$/); if (m && +m[1] > max) max = +m[1]; });
      return `INC-${new Date().getFullYear()}-${String(max + 1).padStart(5, '0')}`;
    },
    formFields: [
      { key: 'incident_id', label: 'ID Insiden', required: true, placeholder: 'INC-2026-06001' },
      { key: 'risk_id', label: 'Risk ID Terkait', required: true, placeholder: 'RSK-0001' },
      { key: 'incident_date', label: 'Tanggal Kejadian', type: 'date', required: true, default: () => new Date().toISOString().slice(0, 10) },
      { key: 'detection_date', label: 'Tanggal Deteksi', type: 'date', default: () => new Date().toISOString().slice(0, 10) },
      { key: 'risk_category', label: 'Kategori Risiko', type: 'select', required: true, options: RM_CATEGORIES },
      { key: 'department', label: 'Departemen', type: 'select', required: true, options: RM_DEPTS },
      { key: 'branch_location', label: 'Cabang', type: 'select', required: true, options: RM_BRANCHES },
      { key: 'linked_erp_module', label: 'Modul ERP Terkait', placeholder: 'IT & Infrastructure / Finance' },
      { key: 'linked_reference_id', label: 'ID Referensi', placeholder: 'SEC-CLD-001' },
      { key: 'severity', label: 'Severity', type: 'select', required: true, options: ['Critical', 'High', 'Medium', 'Low'], default: 'Medium' },
      { key: 'root_cause', label: 'Root Cause', required: true, placeholder: 'System / IT Failure, Human Error, dll.' },
      { key: 'reported_by_employee_id', label: 'Pelapor (Emp ID)', placeholder: 'EMP-0072' },
      { key: 'assigned_owner_id', label: 'Owner (Emp ID)', placeholder: 'EMP-0005' },
      { key: 'direct_financial_loss_idr', label: 'Kerugian Langsung (IDR)', type: 'number', default: 0 },
      { key: 'insurance_or_recovery_idr', label: 'Recovery / Asuransi (IDR)', type: 'number', default: 0 },
      { key: 'net_financial_loss_idr', label: 'Kerugian Bersih (IDR)', type: 'number', default: 0 },
      { key: 'operational_downtime_hours', label: 'Downtime (Jam)', type: 'number', step: '0.1', default: 0 },
      { key: 'resolution_date', label: 'Tanggal Resolusi', type: 'date' },
      { key: 'resolution_days', label: 'Durasi Resolusi (Hari)', type: 'number', default: 0 },
      { key: 'regulatory_reportable', label: 'Wajib Lapor Regulator', type: 'select', options: ['No', 'Yes'], default: 'No' },
      { key: 'incident_status', label: 'Status Insiden', type: 'select', required: true, options: ['Escalated', 'Resolved', 'Closed'], default: 'Escalated' },
    ],
    bindFormLogic: (form) => {
      const recalc = () => {
        const dir = rmNum(form.querySelector('[name="direct_financial_loss_idr"]').value);
        const rec = rmNum(form.querySelector('[name="insurance_or_recovery_idr"]').value);
        form.querySelector('[name="net_financial_loss_idr"]').value = Math.max(0, dir - rec);
      };
      ['direct_financial_loss_idr', 'insurance_or_recovery_idr'].forEach(n => {
        form.querySelector(`[name="${n}"]`)?.addEventListener('input', recalc);
      });
    },
    beforeSave: (payload) => {
      if (payload.incident_date) payload.period_month = String(payload.incident_date).slice(0, 7);
    },
  },

  // 3. RISK MITIGATION ACTIONS
  mitigations: {
    table: 'riskmitigationactions',
    title: 'Data Risk Mitigation Actions',
    addLabel: 'Tambah Mitigasi',
    entityLabel: 'Aksi Mitigasi',
    pkField: 'action_id',
    orderBy: 'created_date',
    ascending: false,
    searchPlaceholder: 'Cari ID aksi, judul, risk ID, kategori, departemen, owner...',
    searchFields: ['action_id', 'risk_id', 'incident_id', 'action_title', 'risk_category', 'department', 'branch_location', 'action_owner_id'],
    filters: [
      { key: 'action_status',        label: 'Semua Status' },
      { key: 'priority',             label: 'Semua Prioritas' },
      { key: 'action_type',          label: 'Semua Tipe Aksi' },
      { key: 'effectiveness_rating', label: 'Semua Efektivitas' },
    ],
    summary: (rows) => {
      const done = rows.filter(r => r.action_status === 'Completed').length;
      const overdue = rows.filter(r => r.action_status === 'Overdue').length;
      const pctDone = rows.length ? Math.round((done / rows.length) * 100) : 0;
      const budget = rows.reduce((s, r) => s + rmNum(r.budget_allocated_idr), 0);
      const spend = rows.reduce((s, r) => s + rmNum(r.actual_spend_idr), 0);
      return [
        { label: 'Total Aksi Mitigasi', icon: 'fa-list-check', value: rows.length.toLocaleString('id-ID'), color: 'var(--primary)' },
        { label: `Selesai (${pctDone}%)`, icon: 'fa-circle-check', value: done.toLocaleString('id-ID'), color: 'var(--success)' },
        { label: 'Terlambat (Overdue)', icon: 'fa-clock', value: overdue.toLocaleString('id-ID'), color: 'var(--danger)' },
        { label: 'Realisasi / Anggaran', icon: 'fa-wallet', value: `${rmShortRp(spend)} / ${rmShortRp(budget)}`, color: 'var(--purple)' },
      ];
    },
    columns: [
      { label: 'Aksi Mitigasi', render: r => `<div class="td-primary">${rmEsc(r.action_id)} <span style="color:var(--text-muted);font-weight:500">(${rmEsc(r.risk_id)})</span></div><div class="td-secondary" style="max-width:250px;white-space:normal">${rmEsc(r.action_title)}</div>` },
      { label: 'Tipe & Unit', render: r => `<div>${rmEsc(r.action_type)}</div><div class="td-secondary">${rmEsc(r.department)} • ${rmEsc(r.branch_location)}</div>` },
      { label: 'Prioritas', render: r => rmBadge(r.priority) },
      { label: 'Progres', render: r => `<div class="crm-prob-wrap"><div class="crm-prob-bar"><span style="width:${Math.min(100, rmNum(r.completion_pct))}%"></span></div><span>${rmNum(r.completion_pct)}%</span></div>` },
      { label: 'Jatuh Tempo', render: r => formatDateShort(r.target_due_date) },
      { label: 'Realisasi Biaya', align: 'right', render: r => `<div><strong>${rmShortRp(rmNum(r.actual_spend_idr))}</strong></div><div class="td-secondary">Angg: ${rmShortRp(rmNum(r.budget_allocated_idr))}</div>` },
      { label: 'Efektivitas', render: r => rmBadge(r.effectiveness_rating) },
      { label: 'Status', render: r => rmBadge(r.action_status) },
    ],
    detailTitle: r => `Mitigasi ${r.action_id}`,
    detailFields: [
      ['ID Aksi', 'action_id'],
      ['Risk ID', 'risk_id'],
      ['Incident ID Terkait', 'incident_id'],
      ['Judul Aksi Mitigasi', 'action_title', 'full'],
      ['Kategori Risiko', 'risk_category'],
      ['Tipe Aksi', 'action_type'],
      ['Prioritas', 'priority', 'badge'],
      ['Departemen', 'department'],
      ['Cabang', 'branch_location'],
      ['Owner (Emp ID)', 'action_owner_id'],
      ['Tanggal Dibuat', 'created_date', 'date'],
      ['Target Jatuh Tempo', 'target_due_date', 'date'],
      ['Tanggal Selesai', 'completion_date', 'date'],
      ['Progres Penyelesaian', r => `${rmNum(r.completion_pct)}%`],
      ['Anggaran Dialokasikan', 'budget_allocated_idr', 'rupiah'],
      ['Realisasi Biaya', 'actual_spend_idr', 'rupiah'],
      ['Selisih Anggaran', 'budget_variance_idr', 'rupiah'],
      ['Status Aksi', 'action_status', 'badge'],
      ['Penilaian Efektivitas', 'effectiveness_rating', 'badge'],
    ],
    nextId: (rows) => {
      let max = 0;
      rows.forEach(r => { const m = String(r.action_id || '').match(/(\d+)$/); if (m && +m[1] > max) max = +m[1]; });
      return `MIT-${new Date().getFullYear()}-${String(max + 1).padStart(5, '0')}`;
    },
    formFields: [
      { key: 'action_id', label: 'ID Aksi Mitigasi', required: true, placeholder: 'MIT-2026-04501' },
      { key: 'risk_id', label: 'Risk ID', required: true, placeholder: 'RSK-0001' },
      { key: 'incident_id', label: 'Incident ID (Opsional)', placeholder: 'INC-2026-00001' },
      { key: 'action_title', label: 'Judul Aksi Mitigasi', required: true, full: true, placeholder: 'Langkah konkret mitigasi...' },
      { key: 'risk_category', label: 'Kategori Risiko', type: 'select', required: true, options: RM_CATEGORIES },
      { key: 'action_type', label: 'Tipe Aksi', type: 'select', required: true, options: ['Preventive', 'Detective', 'Corrective', 'Transfer / Insurance'] },
      { key: 'priority', label: 'Prioritas', type: 'select', required: true, options: ['Critical', 'High', 'Medium', 'Low'], default: 'High' },
      { key: 'department', label: 'Departemen', type: 'select', required: true, options: RM_DEPTS },
      { key: 'branch_location', label: 'Cabang', type: 'select', required: true, options: RM_BRANCHES },
      { key: 'action_owner_id', label: 'Owner (Emp ID)', placeholder: 'EMP-0127' },
      { key: 'created_date', label: 'Tanggal Dibuat', type: 'date', required: true, default: () => new Date().toISOString().slice(0, 10) },
      { key: 'target_due_date', label: 'Target Jatuh Tempo', type: 'date', required: true },
      { key: 'completion_date', label: 'Tanggal Selesai', type: 'date' },
      { key: 'completion_pct', label: 'Progres (%)', type: 'number', min: 0, max: 100, default: 0 },
      { key: 'budget_allocated_idr', label: 'Anggaran (IDR)', type: 'number', default: 50000000 },
      { key: 'actual_spend_idr', label: 'Realisasi Biaya (IDR)', type: 'number', default: 0 },
      { key: 'budget_variance_idr', label: 'Selisih Anggaran (IDR)', type: 'number', default: 50000000 },
      { key: 'action_status', label: 'Status Aksi', type: 'select', required: true, options: ['In Progress', 'Completed', 'Overdue', 'Cancelled'], default: 'In Progress' },
      { key: 'effectiveness_rating', label: 'Efektivitas', type: 'select', options: ['Pending Review', 'Effective', 'Partially Effective', 'Ineffective'], default: 'Pending Review' },
    ],
    bindFormLogic: (form) => {
      const recalc = () => {
        const bud = rmNum(form.querySelector('[name="budget_allocated_idr"]').value);
        const spd = rmNum(form.querySelector('[name="actual_spend_idr"]').value);
        form.querySelector('[name="budget_variance_idr"]').value = bud - spd;
      };
      ['budget_allocated_idr', 'actual_spend_idr'].forEach(n => {
        form.querySelector(`[name="${n}"]`)?.addEventListener('input', recalc);
      });
    },
    beforeSave: (payload) => {
      if (payload.created_date) payload.period_month = String(payload.created_date).slice(0, 7);
    },
  },

  // 4. RISK KRI MONITORING
  kri: {
    table: 'riskkrimonitoring',
    title: 'Data Risk KRI Monitoring',
    addLabel: 'Tambah Log KRI',
    entityLabel: 'Log KRI',
    pkField: 'kri_log_id',
    orderBy: 'measurement_date',
    ascending: false,
    searchPlaceholder: 'Cari ID log, kode KRI, nama metrik, risk ID, cabang...',
    searchFields: ['kri_log_id', 'kri_code', 'risk_id', 'kri_metric_name', 'risk_category', 'department', 'branch_location', 'monitored_by_employee_id'],
    filters: [
      { key: 'kri_status',          label: 'Semua Status KRI' },
      { key: 'breach_flag',         label: 'Status Breach' },
      { key: 'trend_vs_prior_week', label: 'Semua Tren' },
      { key: 'risk_category',       label: 'Semua Kategori' },
    ],
    summary: (rows) => {
      const red = rows.filter(r => r.kri_status === 'Red').length;
      const amber = rows.filter(r => r.kri_status === 'Amber').length;
      const green = rows.filter(r => r.kri_status === 'Green').length;
      const breach = rows.filter(r => r.breach_flag === 'Yes').length;
      return [
        { label: 'Total Pengukuran KRI', icon: 'fa-gauge', value: rows.length.toLocaleString('id-ID'), color: 'var(--primary)' },
        { label: 'Status Green (Normal)', icon: 'fa-circle-check', value: green.toLocaleString('id-ID'), color: 'var(--success)' },
        { label: 'Status Amber (Waspada)', icon: 'fa-triangle-exclamation', value: amber.toLocaleString('id-ID'), color: 'var(--warning)' },
        { label: `Status Red / Breach (${breach.toLocaleString('id-ID')})`, icon: 'fa-circle-exclamation', value: red.toLocaleString('id-ID'), color: 'var(--danger)' },
      ];
    },
    columns: [
      { label: 'Log KRI', render: r => `<div class="td-primary">${rmEsc(r.kri_log_id)}</div><div class="td-secondary">${formatDateShort(r.measurement_date)} • ${rmEsc(r.kri_code)}</div>` },
      { label: 'Metrik KRI', render: r => `<div class="td-primary">${rmEsc(r.kri_metric_name)}</div><div class="td-secondary">${rmEsc(r.risk_id)} • ${rmEsc(r.risk_category)}</div>` },
      { label: 'Unit & Cabang', render: r => `<div>${rmEsc(r.department)}</div><div class="td-secondary">${rmEsc(r.branch_location)}</div>` },
      { label: 'Nilai Aktual', align: 'right', render: r => `<strong>${rmEsc(r.actual_value)} ${rmEsc(r.unit || '')}</strong>` },
      { label: 'Ambang Batas (G/A/R)', render: r => `<span style="font-size:0.76rem;color:var(--text-secondary)">≤${rmEsc(r.threshold_green_max)} / ≤${rmEsc(r.threshold_amber_max)} / ≥${rmEsc(r.threshold_red_min)}</span>` },
      { label: 'Status KRI', render: r => rmBadge(r.kri_status) },
      { label: 'Tren', render: r => rmBadge(r.trend_vs_prior_week) },
      { label: 'Breach', render: r => rmBadge(r.breach_flag, r.breach_flag === 'Yes' ? 'Breach' : 'Normal') },
    ],
    detailTitle: r => `KRI ${r.kri_log_id} (${r.kri_code})`,
    detailFields: [
      ['KRI Log ID', 'kri_log_id'],
      ['Kode KRI', 'kri_code'],
      ['Risk ID', 'risk_id'],
      ['Nama Metrik KRI', 'kri_metric_name', 'full'],
      ['Kategori Risiko', 'risk_category'],
      ['Departemen', 'department'],
      ['Cabang', 'branch_location'],
      ['Tanggal Pengukuran', 'measurement_date', 'date'],
      ['Periode', 'period_month'],
      ['Nilai Aktual', r => `${r.actual_value ?? '-'} ${r.unit || ''}`],
      ['Ambang Green (Maks)', r => `${r.threshold_green_max ?? '-'} ${r.unit || ''}`],
      ['Ambang Amber (Maks)', r => `${r.threshold_amber_max ?? '-'} ${r.unit || ''}`],
      ['Ambang Red (Min)', r => `${r.threshold_red_min ?? '-'} ${r.unit || ''}`],
      ['Status KRI', 'kri_status', 'badge'],
      ['Tren vs Minggu Lalu', 'trend_vs_prior_week', 'badge'],
      ['Breach Flag', 'breach_flag', 'badge'],
      ['Dimonitor Oleh (Emp ID)', 'monitored_by_employee_id'],
    ],
    nextId: (rows) => {
      let max = 0;
      rows.forEach(r => { const m = String(r.kri_log_id || '').match(/(\d+)$/); if (m && +m[1] > max) max = +m[1]; });
      return `KRI-${new Date().getFullYear()}-${String(max + 1).padStart(5, '0')}`;
    },
    formFields: [
      { key: 'kri_log_id', label: 'KRI Log ID', required: true, placeholder: 'KRI-2026-13001' },
      { key: 'kri_code', label: 'Kode KRI', required: true, placeholder: 'KRI-0001' },
      { key: 'risk_id', label: 'Risk ID', required: true, placeholder: 'RSK-0001' },
      { key: 'kri_metric_name', label: 'Nama Metrik KRI', required: true, full: true, placeholder: 'Critical SKU Stockout Rate' },
      { key: 'risk_category', label: 'Kategori Risiko', type: 'select', required: true, options: RM_CATEGORIES },
      { key: 'department', label: 'Departemen', type: 'select', required: true, options: RM_DEPTS },
      { key: 'branch_location', label: 'Cabang', type: 'select', required: true, options: RM_BRANCHES },
      { key: 'measurement_date', label: 'Tanggal Pengukuran', type: 'date', required: true, default: () => new Date().toISOString().slice(0, 10) },
      { key: 'unit', label: 'Satuan', default: '%', placeholder: '% / jam / kasus' },
      { key: 'actual_value', label: 'Nilai Aktual', type: 'number', step: '0.01', required: true, default: 2.5 },
      { key: 'threshold_green_max', label: 'Batas Maks Green', type: 'number', step: '0.01', default: 3 },
      { key: 'threshold_amber_max', label: 'Batas Maks Amber', type: 'number', step: '0.01', default: 7 },
      { key: 'threshold_red_min', label: 'Batas Min Red', type: 'number', step: '0.01', default: 8 },
      { key: 'kri_status', label: 'Status KRI', type: 'select', required: true, options: ['Green', 'Amber', 'Red'], default: 'Green' },
      { key: 'trend_vs_prior_week', label: 'Tren Mingguan', type: 'select', options: ['Improving', 'Stable', 'Worsening'], default: 'Stable' },
      { key: 'breach_flag', label: 'Breach Flag', type: 'select', options: ['No', 'Yes'], default: 'No' },
      { key: 'monitored_by_employee_id', label: 'Dimonitor Oleh (Emp ID)', placeholder: 'EMP-0086' },
    ],
    bindFormLogic: (form) => {
      const recalc = () => {
        const val = rmNum(form.querySelector('[name="actual_value"]').value);
        const gMax = rmNum(form.querySelector('[name="threshold_green_max"]').value);
        const rMin = rmNum(form.querySelector('[name="threshold_red_min"]').value);
        const st = val >= rMin ? 'Red' : (val <= gMax ? 'Green' : 'Amber');
        form.querySelector('[name="kri_status"]').value = st;
        form.querySelector('[name="breach_flag"]').value = st === 'Red' ? 'Yes' : 'No';
      };
      ['actual_value', 'threshold_green_max', 'threshold_red_min'].forEach(n => {
        form.querySelector(`[name="${n}"]`)?.addEventListener('input', recalc);
      });
    },
    beforeSave: (payload) => {
      if (payload.measurement_date) payload.period_month = String(payload.measurement_date).slice(0, 7);
    },
  },

  // 5. RISK COMPLIANCE AUDITS
  audits: {
    table: 'riskcomplianceaudits',
    title: 'Data Risk Compliance Audits',
    addLabel: 'Tambah Audit',
    entityLabel: 'Audit Kepatuhan',
    pkField: 'audit_id',
    orderBy: 'audit_date',
    ascending: false,
    searchPlaceholder: 'Cari ID audit, framework, tipe audit, risk ID, departemen...',
    searchFields: ['audit_id', 'risk_id', 'framework_regulation', 'audit_type', 'department', 'branch_location', 'auditor_id', 'auditee_owner_id'],
    filters: [
      { key: 'control_test_result', label: 'Hasil Uji Kontrol' },
      { key: 'remediation_status',  label: 'Status Remediasi' },
      { key: 'audit_type',          label: 'Semua Tipe Audit' },
      { key: 'branch_location',     label: 'Semua Cabang' },
    ],
    summary: (rows) => {
      const avgScore = rows.length ? (rows.reduce((s, r) => s + rmNum(r.compliance_score_pct), 0) / rows.length).toFixed(1) : '0';
      const totalFindings = rows.reduce((s, r) => s + rmNum(r.findings_count), 0);
      const overdueRem = rows.filter(r => r.remediation_status === 'Overdue').length;
      const penalty = rows.reduce((s, r) => s + rmNum(r.potential_penalty_idr), 0);
      return [
        { label: 'Total Audit Kepatuhan', icon: 'fa-clipboard-check', value: rows.length.toLocaleString('id-ID'), color: 'var(--primary)' },
        { label: 'Rata-rata Skor Compliance', icon: 'fa-award', value: `${avgScore}%`, color: Number(avgScore) >= 80 ? 'var(--success)' : 'var(--warning)' },
        { label: `Total Temuan (${overdueRem} Overdue)`, icon: 'fa-magnifying-glass-chart', value: totalFindings.toLocaleString('id-ID'), color: 'var(--danger)' },
        { label: 'Potensi Penalti', icon: 'fa-scale-balanced', value: rmShortRp(penalty), color: 'var(--purple)' },
      ];
    },
    columns: [
      { label: 'Audit', render: r => `<div class="td-primary">${rmEsc(r.audit_id)}</div><div class="td-secondary">${formatDateShort(r.audit_date)} • ${rmEsc(r.risk_id)}</div>` },
      { label: 'Framework & Tipe', render: r => `<div class="td-primary">${rmEsc(r.framework_regulation)}</div><div class="td-secondary">${rmEsc(r.audit_type)}</div>` },
      { label: 'Unit & Cabang', render: r => `<div>${rmEsc(r.department)}</div><div class="td-secondary">${rmEsc(r.branch_location)}</div>` },
      { label: 'Hasil Uji Kontrol', render: r => rmBadge(r.control_test_result) },
      { label: 'Skor', align: 'right', render: r => `<strong>${rmNum(r.compliance_score_pct)}%</strong>` },
      { label: 'Temuan', align: 'right', render: r => rmNum(r.findings_count).toLocaleString('id-ID') },
      { label: 'Potensi Penalti', align: 'right', render: r => rmNum(r.potential_penalty_idr) > 0 ? `<span style="color:var(--danger);font-weight:600">${rmShortRp(rmNum(r.potential_penalty_idr))}</span>` : '<span class="text-muted">-</span>' },
      { label: 'Remediasi', render: r => rmBadge(r.remediation_status) },
    ],
    detailTitle: r => `Audit ${r.audit_id}`,
    detailFields: [
      ['ID Audit', 'audit_id'],
      ['Risk ID Terkait', 'risk_id'],
      ['Tanggal Audit', 'audit_date', 'date'],
      ['Periode', 'period_month'],
      ['Framework / Regulasi', 'framework_regulation', 'full'],
      ['Tipe Audit', 'audit_type'],
      ['Departemen', 'department'],
      ['Cabang', 'branch_location'],
      ['Auditor (Emp ID)', 'auditor_id'],
      ['Auditee Owner (Emp ID)', 'auditee_owner_id'],
      ['Hasil Uji Kontrol', 'control_test_result', 'badge'],
      ['Skor Kepatuhan', r => `${rmNum(r.compliance_score_pct)}%`],
      ['Jumlah Temuan', 'findings_count', 'number'],
      ['Potensi Penalti', 'potential_penalty_idr', 'rupiah'],
      ['Target Jatuh Tempo Remediasi', 'remediation_due_date', 'date'],
      ['Status Remediasi', 'remediation_status', 'badge'],
    ],
    nextId: (rows) => {
      let max = 0;
      rows.forEach(r => { const m = String(r.audit_id || '').match(/(\d+)$/); if (m && +m[1] > max) max = +m[1]; });
      return `AUD-${new Date().getFullYear()}-${String(max + 1).padStart(5, '0')}`;
    },
    formFields: [
      { key: 'audit_id', label: 'ID Audit', required: true, placeholder: 'AUD-2026-03001' },
      { key: 'risk_id', label: 'Risk ID', required: true, placeholder: 'RSK-0001' },
      { key: 'audit_date', label: 'Tanggal Audit', type: 'date', required: true, default: () => new Date().toISOString().slice(0, 10) },
      { key: 'framework_regulation', label: 'Framework / Regulasi', required: true, placeholder: 'ISO 9001 / ISO 27001 / UU PDP' },
      { key: 'audit_type', label: 'Tipe Audit', type: 'select', required: true, options: ['Scheduled Compliance Audit', 'Internal Control Test', 'IT Security Penetration Test', 'Surprise Branch Inspection', 'Vendor Compliance Review'] },
      { key: 'department', label: 'Departemen', type: 'select', required: true, options: RM_DEPTS },
      { key: 'branch_location', label: 'Cabang', type: 'select', required: true, options: RM_BRANCHES },
      { key: 'auditor_id', label: 'Auditor (Emp ID)', placeholder: 'EMP-0363' },
      { key: 'auditee_owner_id', label: 'Auditee Owner (Emp ID)', placeholder: 'EMP-0236' },
      { key: 'control_test_result', label: 'Hasil Uji Kontrol', type: 'select', required: true, options: ['Pass', 'Pass with Observation', 'Fail - Minor', 'Fail - Major', 'Fail - Critical'], default: 'Pass' },
      { key: 'compliance_score_pct', label: 'Skor Kepatuhan (%)', type: 'number', step: '0.1', min: 0, max: 100, default: 90 },
      { key: 'findings_count', label: 'Jumlah Temuan', type: 'number', min: 0, default: 0 },
      { key: 'potential_penalty_idr', label: 'Potensi Penalti (IDR)', type: 'number', min: 0, default: 0 },
      { key: 'remediation_due_date', label: 'Target Remediasi', type: 'date' },
      { key: 'remediation_status', label: 'Status Remediasi', type: 'select', required: true, options: ['N/A - Compliant', 'Closed', 'Overdue'], default: 'N/A - Compliant' },
    ],
    beforeSave: (payload) => {
      if (payload.audit_date) payload.period_month = String(payload.audit_date).slice(0, 7);
    },
  },
};

// ============================================================
// STATE & ENGINE
// ============================================================
const RM_STATE = {
  mode: 'register',
  rows: [],
  filtered: [],
  search: '',
  filters: {},
  page: 1,
  detailRow: null,
  editingRow: null,
  deletingRow: null,
};

function getRmCfg() {
  return RISK_MODES[RM_STATE.mode] || RISK_MODES.register;
}

async function loadRiskData() {
  const cfg = getRmCfg();
  const tbody = document.getElementById('rm-tbody');
  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="10"><div class="empty-state" style="padding:36px"><i class="fa-solid fa-spinner fa-spin" style="font-size:1.6rem;margin-bottom:10px"></i><p>Memuat ${rmEsc(cfg.title)} dari Supabase...</p></div></td></tr>`;
  }
  try {
    RM_STATE.rows = await fetchAllRows(cfg.table, { orderBy: cfg.orderBy, ascending: cfg.ascending });
    renderRiskPage();
  } catch (err) {
    console.error(`Gagal memuat ${cfg.table}:`, err);
    showToast(`Gagal memuat ${cfg.title}: ${err.message}`, 'error');
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="10"><div class="empty-state" style="padding:36px"><i class="fa-solid fa-triangle-exclamation" style="font-size:1.8rem;color:var(--danger);margin-bottom:8px"></i><p>Gagal memuat data: ${rmEsc(err.message)}</p></div></td></tr>`;
    }
  }
}

function renderRiskPage() {
  const cfg = getRmCfg();
  const rows = RM_STATE.rows;

  document.getElementById('rm-table-title').textContent = cfg.title;
  document.getElementById('rm-add-label').textContent = cfg.addLabel;
  const searchIn = document.getElementById('rm-search');
  if (searchIn) searchIn.placeholder = cfg.searchPlaceholder;

  // Summary cards (sesuai format card di Finance/Sales/Purchasing/Inventory)
  document.getElementById('rm-summary').innerHTML = cfg.summary(rows).map(c => `
    <div class="card stat-card">
      <div class="card-title"><i class="fa-solid ${c.icon}"></i> ${rmEsc(c.label)}</div>
      <div class="stat-value"${c.color ? ` style="color:${c.color}"` : ''}>${rmEsc(c.value)}</div>
    </div>
  `).join('');

  // Dynamic filters
  const filterWrap = document.getElementById('rm-filters');
  filterWrap.innerHTML = cfg.filters.map(f => {
    const vals = [...new Set(rows.map(r => r[f.key]).filter(v => v !== null && v !== undefined && v !== ''))].sort();
    const cur = RM_STATE.filters[f.key] || '';
    return `
      <select class="filter-select" data-rm-filter="${f.key}" aria-label="${rmEsc(f.label)}">
        <option value="">${rmEsc(f.label)}</option>
        ${vals.map(v => `<option value="${rmEsc(v)}" ${cur === String(v) ? 'selected' : ''}>${rmEsc(v)}</option>`).join('')}
      </select>
    `;
  }).join('');
  filterWrap.querySelectorAll('[data-rm-filter]').forEach(sel => {
    sel.addEventListener('change', () => {
      RM_STATE.filters[sel.dataset.rmFilter] = sel.value;
      RM_STATE.page = 1;
      renderRiskTable();
    });
  });

  // Table header
  document.getElementById('rm-thead').innerHTML = `
    <tr>
      ${cfg.columns.map(col => `<th class="${col.align === 'right' ? 'text-right' : ''}">${rmEsc(col.label)}</th>`).join('')}
      <th style="width:104px;text-align:center">Aksi</th>
    </tr>
  `;

  renderRiskTable();
}

function renderRiskTable() {
  const cfg = getRmCfg();
  const q = RM_STATE.search.trim().toLowerCase();

  const filtered = RM_STATE.rows.filter(r => {
    for (const [fk, fv] of Object.entries(RM_STATE.filters)) {
      if (fv && String(r[fk] ?? '') !== fv) return false;
    }
    if (q) {
      const hay = cfg.searchFields.map(k => String(r[k] ?? '')).join(' ');
      if (!matchesSearchQuery(hay, q)) return false;
    }
    return true;
  });

  RM_STATE.filtered = filtered;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / RM_PAGE_SIZE));
  if (RM_STATE.page > totalPages) RM_STATE.page = totalPages;

  const start = (RM_STATE.page - 1) * RM_PAGE_SIZE;
  const pageRows = filtered.slice(start, start + RM_PAGE_SIZE);

  document.getElementById('rm-count').textContent = `${total.toLocaleString('id-ID')} data`;
  document.getElementById('rm-pageinfo').textContent = total
    ? `Menampilkan ${(start + 1).toLocaleString('id-ID')}–${Math.min(start + RM_PAGE_SIZE, total).toLocaleString('id-ID')} dari ${total.toLocaleString('id-ID')} data`
    : '0 data';

  const tbody = document.getElementById('rm-tbody');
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
              <button type="button" class="crm-act-btn" data-rm-view="${globalIdx}" title="Lihat Detail"><i class="fa-solid fa-eye"></i></button>
              <button type="button" class="crm-act-btn" data-rm-edit="${globalIdx}" title="Edit"><i class="fa-solid fa-pen"></i></button>
              <button type="button" class="crm-act-btn danger" data-rm-del="${globalIdx}" title="Hapus"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-rm-view]').forEach(b => b.addEventListener('click', () => openRmDetail(RM_STATE.filtered[Number(b.dataset.rmView)])));
    tbody.querySelectorAll('[data-rm-edit]').forEach(b => b.addEventListener('click', () => openRmForm(RM_STATE.filtered[Number(b.dataset.rmEdit)])));
    tbody.querySelectorAll('[data-rm-del]').forEach(b => b.addEventListener('click', () => openRmDelete(RM_STATE.filtered[Number(b.dataset.rmDel)])));
  }

  renderPagination('rm-pagebtns', RM_STATE.page, totalPages, (nextPage) => {
    RM_STATE.page = nextPage;
    renderRiskTable();
  });
}

// ============================================================
// MODALS: DETAIL, FORM (ADD/EDIT), DELETE
// ============================================================
function openRmDetail(row) {
  if (!row) return;
  const cfg = getRmCfg();
  RM_STATE.detailRow = row;
  document.getElementById('rm-detail-title').textContent = cfg.detailTitle(row);
  document.getElementById('rm-detail-body').innerHTML = `
    <div class="crm-detail-grid">
      ${cfg.detailFields.map(([label, getter, type]) => {
        const raw = typeof getter === 'function' ? getter(row) : row[getter];
        let rendered = '-';
        if (type === 'badge') rendered = rmBadge(raw);
        else if (type === 'rupiah') rendered = formatRupiah(raw);
        else if (type === 'date') rendered = formatDate(raw);
        else if (type === 'number') rendered = raw !== null && raw !== undefined && raw !== '' ? Number(raw).toLocaleString('id-ID') : '-';
        else rendered = raw !== null && raw !== undefined && raw !== '' ? rmEsc(raw) : '-';
        return `
          <div class="crm-detail-item ${type === 'full' ? 'full' : ''}">
            <div class="crm-detail-label">${rmEsc(label)}</div>
            <div class="crm-detail-val">${rendered}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
  document.getElementById('rm-detail-modal').classList.add('open');
}

function openRmForm(editRow = null) {
  const cfg = getRmCfg();
  RM_STATE.editingRow = editRow;
  document.getElementById('rm-form-title').textContent = editRow
    ? `Edit ${cfg.entityLabel} (${editRow[cfg.pkField]})`
    : cfg.addLabel;

  const autoId = editRow ? editRow[cfg.pkField] : cfg.nextId(RM_STATE.rows);

  document.getElementById('rm-form-fields').innerHTML = cfg.formFields.map(f => {
    const isPk = f.key === cfg.pkField;
    const val = editRow ? (editRow[f.key] ?? '') : (isPk ? autoId : (typeof f.default === 'function' ? f.default() : (f.default ?? '')));
    const reqAttr = f.required ? 'required' : '';
    const roAttr = editRow && isPk ? 'readonly style="opacity:0.75;cursor:not-allowed"' : '';

    let control = '';
    if (f.type === 'select') {
      const opts = f.options.includes(String(val)) || !val ? f.options : [String(val), ...f.options];
      control = `
        <select class="form-control" name="${f.key}" ${reqAttr}>
          ${opts.map(o => `<option value="${rmEsc(o)}" ${String(val) === String(o) ? 'selected' : ''}>${rmEsc(o)}</option>`).join('')}
        </select>
      `;
    } else {
      const t = f.type || 'text';
      const stepAttr = f.step ? `step="${f.step}"` : '';
      const minAttr = f.min !== undefined ? `min="${f.min}"` : '';
      const maxAttr = f.max !== undefined ? `max="${f.max}"` : '';
      control = `<input type="${t}" class="form-control" name="${f.key}" value="${rmEsc(val)}" placeholder="${rmEsc(f.placeholder || '')}" ${reqAttr} ${roAttr} ${stepAttr} ${minAttr} ${maxAttr}>`;
    }

    return `
      <div class="form-group ${f.full ? 'full' : ''}">
        <label class="form-label">${rmEsc(f.label)}${f.required ? ' <span style="color:var(--danger)">*</span>' : ''}</label>
        ${control}
      </div>
    `;
  }).join('');

  if (typeof cfg.bindFormLogic === 'function') {
    cfg.bindFormLogic(document.getElementById('rm-form'));
  }
  document.getElementById('rm-form-modal').classList.add('open');
}

async function handleRmFormSubmit(e) {
  e.preventDefault();
  const cfg = getRmCfg();
  const form = document.getElementById('rm-form');
  const btn = document.getElementById('rm-form-submit');

  const payload = {};
  cfg.formFields.forEach(f => {
    const el = form.querySelector(`[name="${f.key}"]`);
    if (!el) return;
    const raw = el.value.trim();
    payload[f.key] = f.type === 'number' ? (raw === '' ? null : Number(raw)) : (raw === '' ? null : raw);
  });
  if (typeof cfg.beforeSave === 'function') cfg.beforeSave(payload);

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';
  try {
    const mapped = mapTablePayload(cfg.table, payload);
    if (RM_STATE.editingRow) {
      const pkCol = tableCol(cfg.table, cfg.pkField);
      const pkVal = RM_STATE.editingRow[cfg.pkField];
      const { error } = await db.from(cfg.table).update(mapped).eq(pkCol, pkVal);
      if (error) throw error;
      if (typeof appendAuditLog === 'function') appendAuditLog('Risk Management', `Edit ${cfg.entityLabel}`, `${pkVal}`);
      showToast(`${cfg.entityLabel} ${pkVal} berhasil diperbarui.`, 'success');
    } else {
      const { error } = await db.from(cfg.table).insert([mapped]);
      if (error) throw error;
      if (typeof appendAuditLog === 'function') appendAuditLog('Risk Management', `Tambah ${cfg.entityLabel}`, `${payload[cfg.pkField]}`);
      showToast(`${cfg.entityLabel} ${payload[cfg.pkField]} berhasil ditambahkan.`, 'success');
    }
    document.getElementById('rm-form-modal').classList.remove('open');
    RM_STATE.editingRow = null;
    await loadRiskData();
  } catch (err) {
    console.error('Risk save error:', err);
    showToast(`Gagal menyimpan ${cfg.entityLabel}: ${err.message}`, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan';
  }
}

function openRmDelete(row) {
  if (!row) return;
  const cfg = getRmCfg();
  RM_STATE.deletingRow = row;
  document.getElementById('rm-del-text').innerHTML =
    `Anda yakin ingin menghapus ${cfg.entityLabel.toLowerCase()} <strong>${rmEsc(row[cfg.pkField])}</strong>? Tindakan ini tidak dapat dibatalkan.`;
  document.getElementById('rm-del-modal').classList.add('open');
}

async function handleRmDeleteConfirm() {
  const row = RM_STATE.deletingRow;
  if (!row) return;
  const cfg = getRmCfg();
  const btn = document.getElementById('rm-del-confirm');
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menghapus...';
  try {
    const pkCol = tableCol(cfg.table, cfg.pkField);
    const pkVal = row[cfg.pkField];
    const { error } = await db.from(cfg.table).delete().eq(pkCol, pkVal);
    if (error) throw error;
    if (typeof appendAuditLog === 'function') appendAuditLog('Risk Management', `Hapus ${cfg.entityLabel}`, `${pkVal}`);
    showToast(`${cfg.entityLabel} ${pkVal} berhasil dihapus.`, 'info');
    document.getElementById('rm-del-modal').classList.remove('open');
    RM_STATE.deletingRow = null;
    await loadRiskData();
  } catch (err) {
    console.error('Risk delete error:', err);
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

  const mode = document.body?.dataset?.riskMode;
  if (mode && RISK_MODES[mode]) RM_STATE.mode = mode;

  // Debounced search lokal tabel (search bar atas dikelola Global Search di components.js)
  let searchTimer = null;
  const searchIn = document.getElementById('rm-search');
  const initQ = (searchIn && searchIn.value) || (typeof getInitialUrlSearch === 'function' ? getInitialUrlSearch() : '');
  if (initQ) {
    RM_STATE.search = initQ;
    if (searchIn) searchIn.value = initQ;
  }
  searchIn?.addEventListener('input', () => {
    const val = searchIn.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      RM_STATE.search = val;
      RM_STATE.page = 1;
      renderRiskTable();
    }, 150);
  });

  document.getElementById('rm-refresh-btn')?.addEventListener('click', loadRiskData);
  document.getElementById('rm-add-btn')?.addEventListener('click', () => openRmForm(null));

  // Detail modal
  const closeDetail = () => document.getElementById('rm-detail-modal').classList.remove('open');
  document.getElementById('rm-detail-close')?.addEventListener('click', closeDetail);
  document.getElementById('rm-detail-close-btn')?.addEventListener('click', closeDetail);
  document.getElementById('rm-detail-edit-btn')?.addEventListener('click', () => {
    const row = RM_STATE.detailRow;
    closeDetail();
    openRmForm(row);
  });

  // Form modal
  const closeForm = () => { document.getElementById('rm-form-modal').classList.remove('open'); RM_STATE.editingRow = null; };
  document.getElementById('rm-form-close')?.addEventListener('click', closeForm);
  document.getElementById('rm-form-cancel')?.addEventListener('click', closeForm);
  document.getElementById('rm-form')?.addEventListener('submit', handleRmFormSubmit);

  // Delete modal
  const closeDel = () => { document.getElementById('rm-del-modal').classList.remove('open'); RM_STATE.deletingRow = null; };
  document.getElementById('rm-del-close')?.addEventListener('click', closeDel);
  document.getElementById('rm-del-cancel')?.addEventListener('click', closeDel);
  document.getElementById('rm-del-confirm')?.addEventListener('click', handleRmDeleteConfirm);

  ['rm-detail-modal', 'rm-form-modal', 'rm-del-modal'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', (e) => {
      if (e.target.id === id) e.target.classList.remove('open');
    });
  });

  await loadRiskData();
});
