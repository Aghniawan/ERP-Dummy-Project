// ============================================================
// SALES.JS - Pesanan & Invoice Penjualan (erp_sales.csv terbaru)
// ============================================================
const SALES_ORDER_BADGE = {
  'Delivered':  'badge-success',
  'Shipped':    'badge-info',
  'Processing': 'badge-warning',
  'Cancelled':  'badge-danger',
};
const SALES_PAY_BADGE = {
  'Paid':        'badge-success',
  'Unpaid (AR)': 'badge-warning',
  'Overdue':     'badge-danger',
};

initModulePage({
  title: 'penjualan',
  table: 'sales',
  pkField: 'sales_order_id',
  orderBy: 'order_date',
  ascending: false,
  searchFields: ['sales_order_id', 'customer_name', 'customer_id', 'product_name', 'sku', 'category', 'sales_rep_name', 'branch_location'],
  filters: [
    { key: 'order_status',     label: 'Semua Status Order' },
    { key: 'payment_status',   label: 'Semua Pembayaran' },
    { key: 'customer_segment', label: 'Semua Segmen' },
    { key: 'branch_location',  label: 'Semua Cabang' },
  ],
  summary: rows => {
    const sum = (list, k = 'total_invoice_idr') => list.reduce((s, r) => s + (Number(r[k]) || 0), 0);
    return [
      { label: 'Total Penjualan (Invoice)', icon: 'fa-sack-dollar',          value: formatRupiah(sum(rows)), color: 'var(--primary)' },
      { label: 'Total Laba Kotor',          icon: 'fa-chart-line',           value: formatRupiah(sum(rows, 'gross_profit_idr')), color: 'var(--success)' },
      { label: 'Sudah Dibayar (Paid)',      icon: 'fa-circle-check',         value: formatRupiah(sum(rows.filter(r => r.payment_status === 'Paid'))), color: 'var(--success)' },
      { label: 'Piutang / Unpaid (AR)',     icon: 'fa-file-invoice-dollar',  value: formatRupiah(sum(rows.filter(r => r.payment_status !== 'Paid'))), color: 'var(--warning)' },
    ];
  },
  columns: [
    { label: 'No. Pesanan', render: r => `<div class="td-primary">${mpEsc(r.sales_order_id)}</div><div class="td-secondary">${mpEsc(r.branch_location)}</div>` },
    { label: 'Tanggal', key: 'order_date', type: 'date' },
    { label: 'Pelanggan', render: r => `<div class="td-primary">${mpEsc(r.customer_name)}</div><div class="td-secondary">${mpEsc(r.customer_id)} • ${mpEsc(r.customer_segment)}</div>` },
    { label: 'Produk', render: r => `<div class="td-primary">${mpEsc(r.product_name)}</div><div class="td-secondary">${mpEsc(r.sku)} • ${mpEsc(r.category)}</div>` },
    { label: 'Qty', render: r => `${Number(r.quantity || 0).toLocaleString('id-ID')} ${mpEsc(r.unit)}` },
    { label: 'Total Invoice', key: 'total_invoice_idr', type: 'rupiah', align: 'right', bold: true },
    { label: 'Laba Kotor', key: 'gross_profit_idr', type: 'rupiah', align: 'right', color: 'var(--success)' },
    { label: 'Sales Rep', key: 'sales_rep_name' },
    { label: 'Order', key: 'order_status', type: 'badge', badgeMap: SALES_ORDER_BADGE },
    { label: 'Pembayaran', key: 'payment_status', type: 'badge', badgeMap: SALES_PAY_BADGE },
  ],
  detailTitle: r => `Pesanan ${r.sales_order_id}`,
  detailFields: [
    ['No. Pesanan', 'sales_order_id'],
    ['Tanggal Pesanan', 'order_date', 'date'],
    ['Lokasi Cabang', 'branch_location'],
    ['ID Pelanggan', 'customer_id'],
    ['Nama Pelanggan', 'customer_name'],
    ['Segmen Pelanggan', 'customer_segment'],
    ['SKU Produk', 'sku'],
    ['Nama Produk', 'product_name'],
    ['Kategori Produk', 'category'],
    ['Jumlah (Qty)', 'quantity', 'number'],
    ['Satuan (Unit)', 'unit'],
    ['Harga Satuan', 'unit_price_idr', 'rupiah'],
    ['Diskon', 'discount_idr', 'rupiah'],
    ['Penjualan Bersih (Net Sales)', 'net_sales_idr', 'rupiah'],
    ['PPN 11%', 'ppn_11_idr', 'rupiah'],
    ['Total Invoice', 'total_invoice_idr', 'rupiah'],
    ['HPP (COGS)', 'cogs_idr', 'rupiah'],
    ['Laba Kotor (Gross Profit)', 'gross_profit_idr', 'rupiah'],
    ['Status Order', 'order_status', 'badge', SALES_ORDER_BADGE],
    ['Status Pembayaran', 'payment_status', 'badge', SALES_PAY_BADGE],
    ['ID Sales Rep', 'sales_rep_employee_id'],
    ['Nama Sales Rep', 'sales_rep_name'],
  ],
  addLabel: 'Tambah Penjualan',
  nextId: rows => {
    let max = 0;
    rows.forEach(r => {
      const m = String(r.sales_order_id || '').match(/(\d+)$/);
      if (m && +m[1] > max) max = +m[1];
    });
    return `SO-${new Date().getFullYear()}-${String(max + 1).padStart(5, '0')}`;
  },
  formFields: [
    { key: 'sales_order_id', label: 'No. Pesanan', required: true, placeholder: 'SO-2026-02601' },
    { key: 'order_date', label: 'Tanggal Pesanan', type: 'date', required: true },
    { key: 'branch_location', label: 'Lokasi Cabang', type: 'select', required: true, options: ['Jakarta HQ', 'Bandung Office', 'Surabaya Branch', 'Medan Branch', 'Tangerang Hub'] },
    { key: 'customer_id', label: 'ID Pelanggan', placeholder: 'CUST-001' },
    { key: 'customer_name', label: 'Nama Pelanggan', required: true, placeholder: 'PT ...' },
    { key: 'customer_segment', label: 'Segmen Pelanggan', type: 'select', required: true, options: ['Enterprise', 'Corporate', 'SMB', 'Education', 'Healthcare'] },
    { key: 'sku', label: 'SKU Produk', placeholder: 'SKU-1001' },
    { key: 'product_name', label: 'Nama Produk', required: true, placeholder: 'Laptop Business Pro 14"' },
    { key: 'category', label: 'Kategori Produk', placeholder: 'IT Hardware' },
    { key: 'quantity', label: 'Jumlah (Qty)', type: 'number', default: 1 },
    { key: 'unit', label: 'Satuan', default: 'Unit' },
    { key: 'unit_price_idr', label: 'Harga Satuan (IDR)', type: 'number', default: 0 },
    { key: 'discount_idr', label: 'Diskon (IDR)', type: 'number', default: 0 },
    { key: 'net_sales_idr', label: 'Net Sales (IDR)', type: 'number', default: 0 },
    { key: 'ppn_11_idr', label: 'PPN 11% (IDR)', type: 'number', default: 0 },
    { key: 'total_invoice_idr', label: 'Total Invoice (IDR)', type: 'number', default: 0 },
    { key: 'cogs_idr', label: 'HPP / COGS (IDR)', type: 'number', default: 0 },
    { key: 'gross_profit_idr', label: 'Laba Kotor (IDR)', type: 'number', default: 0 },
    { key: 'sales_rep_employee_id', label: 'ID Sales Rep', placeholder: 'EMP-0041' },
    { key: 'sales_rep_name', label: 'Nama Sales Rep', placeholder: 'Nia Hartati' },
    { key: 'order_status', label: 'Status Order', type: 'select', required: true, options: ['Processing', 'Shipped', 'Delivered'] },
    { key: 'payment_status', label: 'Status Pembayaran', type: 'select', required: true, options: ['Paid', 'Unpaid (AR)'] },
  ],
  onFormChange: (get, set, changedKey) => {
    if (['quantity', 'unit_price_idr', 'discount_idr', 'cogs_idr'].includes(changedKey)) {
      const v = get();
      const gross = Math.round((v.quantity || 0) * (v.unit_price_idr || 0));
      const net = Math.max(0, gross - (v.discount_idr || 0));
      const vat = Math.round(net * 0.11);
      set('net_sales_idr', net);
      set('ppn_11_idr', vat);
      set('total_invoice_idr', net + vat);
      set('gross_profit_idr', net - (v.cogs_idr || 0));
    }
  },
});
