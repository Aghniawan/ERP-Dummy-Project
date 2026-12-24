// ============================================================
// FINANCE.JS - Transaksi Keuangan & Buku Besar (erp_finance.csv terbaru)
// ============================================================
const FIN_TYPE_BADGE = {
  'Credit (Inflow)': 'badge-success',
  'Debit (Outflow)': 'badge-danger',
};
const FIN_STATUS_BADGE = {
  'Posted': 'badge-success',
  'Pending Settlement': 'badge-warning',
};

initModulePage({
  title: 'keuangan',
  table: 'finance',
  pkField: 'transaction_id',
  orderBy: 'transaction_date',
  ascending: false,
  searchFields: [
    'transaction_id', 'reference_id', 'account_name', 'account_code',
    'counterparty_name', 'description', 'approved_by_name'
  ],
  filters: [
    { key: 'transaction_type', label: 'Semua Tipe Transaksi' },
    { key: 'category',         label: 'Semua Kategori' },
    { key: 'reference_module', label: 'Semua Modul' },
    { key: 'branch_location',  label: 'Semua Cabang' },
    { key: 'status',           label: 'Semua Status' },
  ],
  summary: rows => {
    const inflow  = rows.filter(r => r.transaction_type === 'Credit (Inflow)').reduce((s, r) => s + (Number(r.total_idr) || 0), 0);
    const outflow = rows.filter(r => r.transaction_type === 'Debit (Outflow)').reduce((s, r) => s + (Number(r.total_idr) || 0), 0);
    const net = inflow - outflow;
    return [
      { label: 'Total Pemasukan (Inflow)',   icon: 'fa-arrow-trend-up',   value: formatRupiah(inflow),  color: 'var(--success)' },
      { label: 'Total Pengeluaran (Outflow)',icon: 'fa-arrow-trend-down', value: formatRupiah(outflow), color: 'var(--danger)' },
      { label: 'Arus Kas Bersih',            icon: 'fa-scale-balanced',   value: formatRupiah(net),     color: net >= 0 ? 'var(--primary)' : 'var(--danger)' },
      { label: 'Jumlah Transaksi',           icon: 'fa-book',             value: `${rows.length.toLocaleString('id-ID')} transaksi` },
    ];
  },
  columns: [
    { label: 'Transaksi', render: r => `<div class="td-primary">${mpEsc(r.transaction_id)}</div><div class="td-secondary">${formatDateShort(r.transaction_date)} • ${mpEsc(r.branch_location)}</div>` },
    { label: 'Akun & Kategori', render: r => `<div class="td-primary">${mpEsc(r.account_name)}</div><div class="td-secondary">${mpEsc(r.account_code)} • ${mpEsc(r.category)}</div>` },
    { label: 'Tipe', key: 'transaction_type', type: 'badge', badgeMap: FIN_TYPE_BADGE },
    { label: 'Pihak Terkait & Ref', render: r => `<div class="td-primary">${mpEsc(r.counterparty_name)}</div><div class="td-secondary">${mpEsc(r.reference_module)} • ${mpEsc(r.reference_id)}</div>` },
    { label: 'DPP (Amount)', key: 'amount_idr', type: 'rupiah', align: 'right' },
    { label: 'Total (+PPN)', key: 'total_idr', type: 'rupiah', align: 'right', bold: true },
    { label: 'Metode', key: 'payment_method' },
    { label: 'Status', key: 'status', type: 'badge', badgeMap: FIN_STATUS_BADGE },
  ],
  detailTitle: r => `Transaksi ${r.transaction_id}`,
  detailFields: [
    ['ID Transaksi', 'transaction_id'],
    ['Tanggal Transaksi', 'transaction_date', 'date'],
    ['Periode Bulan', 'period_month', 'period'],
    ['Lokasi Cabang', 'branch_location'],
    ['Kode Akun', 'account_code'],
    ['Nama Akun', 'account_name'],
    ['Kategori', 'category'],
    ['Tipe Transaksi', 'transaction_type', 'badge', FIN_TYPE_BADGE],
    ['Modul Referensi', 'reference_module'],
    ['ID Referensi', 'reference_id'],
    ['Pihak Terkait (Counterparty)', 'counterparty_name'],
    ['Deskripsi', 'description'],
    ['Nominal DPP', 'amount_idr', 'rupiah'],
    ['PPN', 'tax_ppn_idr', 'rupiah'],
    ['Total Transaksi', 'total_idr', 'rupiah'],
    ['Metode Pembayaran', 'payment_method'],
    ['Status', 'status', 'badge', FIN_STATUS_BADGE],
    ['Disetujui Oleh', 'approved_by_name'],
    ['ID Approver', 'approved_by_employee_id'],
  ],
  addLabel: 'Tambah Transaksi',
  nextId: rows => {
    let max = 0;
    rows.forEach(r => {
      const m = String(r.transaction_id || '').match(/(\d+)$/);
      if (m && +m[1] > max) max = +m[1];
    });
    return `TRX-${new Date().getFullYear()}-${String(max + 1).padStart(5, '0')}`;
  },
  formFields: [
    { key: 'transaction_id', label: 'ID Transaksi', required: true, placeholder: 'TRX-2026-03474' },
    { key: 'transaction_date', label: 'Tanggal Transaksi', type: 'date', required: true },
    { key: 'period_month', label: 'Periode Bulan (YYYY-MM)', required: true, default: () => new Date().toISOString().slice(0, 7) },
    { key: 'branch_location', label: 'Lokasi Cabang', type: 'select', required: true, options: ['Jakarta HQ', 'Bandung Office', 'Surabaya Branch', 'Medan Branch', 'Tangerang Hub'] },
    { key: 'account_code', label: 'Kode Akun', required: true, placeholder: '4100-REV / 5100-COGS / 6200-RENT' },
    { key: 'account_name', label: 'Nama Akun', required: true, placeholder: 'Sales Revenue' },
    { key: 'category', label: 'Kategori', type: 'select', required: true, options: ['Revenue', 'Cost of Goods Sold', 'Operating Expense (OPEX)'] },
    { key: 'transaction_type', label: 'Tipe Transaksi', type: 'select', required: true, options: ['Credit (Inflow)', 'Debit (Outflow)'] },
    { key: 'reference_module', label: 'Modul Referensi', type: 'select', required: true, options: ['Sales', 'Purchasing', 'Payroll', 'General Ledger'] },
    { key: 'reference_id', label: 'ID Referensi', placeholder: 'SO-2026-00001 / GL-...' },
    { key: 'counterparty_name', label: 'Pihak Terkait (Counterparty)', required: true, placeholder: 'PT ...' },
    { key: 'payment_method', label: 'Metode Pembayaran', type: 'select', required: true, options: ['Bank Transfer', 'Corporate Transfer', 'Accounts Receivable', 'Accounts Payable', 'Payroll Auto-Disbursement'] },
    { key: 'amount_idr', label: 'Nominal DPP (IDR)', type: 'number', default: 0 },
    { key: 'tax_ppn_idr', label: 'PPN (IDR)', type: 'number', default: 0 },
    { key: 'total_idr', label: 'Total Transaksi (IDR)', type: 'number', default: 0 },
    { key: 'status', label: 'Status', type: 'select', required: true, options: ['Posted', 'Pending Settlement'] },
    { key: 'approved_by_employee_id', label: 'ID Approver', placeholder: 'EMP-0010' },
    { key: 'approved_by_name', label: 'Nama Approver', placeholder: 'Bambang Cahyono' },
    { key: 'description', label: 'Deskripsi', full: true, placeholder: 'Keterangan transaksi...' },
  ],
  onFormChange: (get, set, changedKey) => {
    const v = get();
    if (changedKey === 'transaction_date' && v.transaction_date) {
      set('period_month', v.transaction_date.slice(0, 7));
    }
    if (changedKey === 'amount_idr') {
      const ppn = Math.round((v.amount_idr || 0) * 0.11);
      set('tax_ppn_idr', ppn);
      set('total_idr', (v.amount_idr || 0) + ppn);
    } else if (changedKey === 'tax_ppn_idr') {
      set('total_idr', (v.amount_idr || 0) + (v.tax_ppn_idr || 0));
    }
  },
});
