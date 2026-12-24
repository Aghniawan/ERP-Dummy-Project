// ============================================================
// PURCHASING.JS - Purchase Order (erp_purchasing.csv terbaru)
// ============================================================
const PO_STATUS_BADGE = {
  'Received':   'badge-success',
  'In Transit': 'badge-info',
  'Approved':   'badge-primary',
  'Cancelled':  'badge-danger',
};
const PO_PAY_BADGE = {
  'Paid':        'badge-success',
  'Unpaid (AP)': 'badge-warning',
};

initModulePage({
  title: 'pembelian',
  table: 'purchasing',
  pkField: 'po_id',
  orderBy: 'po_date',
  ascending: false,
  searchFields: ['po_id', 'supplier_name', 'supplier_id', 'product_name', 'sku', 'category', 'buyer_name', 'branch_location'],
  filters: [
    { key: 'po_status',       label: 'Semua Status PO' },
    { key: 'payment_status',  label: 'Semua Pembayaran' },
    { key: 'branch_location', label: 'Semua Cabang' },
    { key: 'supplier_name',   label: 'Semua Supplier' },
  ],
  summary: rows => {
    const sum = list => list.reduce((s, r) => s + (Number(r.total_amount_idr) || 0), 0);
    return [
      { label: 'Total Nilai PO',             icon: 'fa-file-invoice-dollar', value: formatRupiah(sum(rows)), color: 'var(--primary)' },
      { label: 'Sudah Dibayar (Paid)',       icon: 'fa-circle-check',        value: formatRupiah(sum(rows.filter(r => r.payment_status === 'Paid'))), color: 'var(--success)' },
      { label: 'Utang Usaha / Unpaid (AP)',  icon: 'fa-hourglass-half',      value: formatRupiah(sum(rows.filter(r => r.payment_status !== 'Paid'))), color: 'var(--warning)' },
      { label: 'Dalam Pengiriman',           icon: 'fa-truck-fast',          value: `${rows.filter(r => r.po_status === 'In Transit').length} dari ${rows.length} PO`, color: 'var(--info)' },
    ];
  },
  columns: [
    { label: 'No. PO', render: r => `<div class="td-primary">${mpEsc(r.po_id)}</div><div class="td-secondary">${mpEsc(r.branch_location)}</div>` },
    { label: 'Tgl PO', key: 'po_date', type: 'date' },
    { label: 'Supplier', render: r => `<div class="td-primary">${mpEsc(r.supplier_name)}</div><div class="td-secondary">${mpEsc(r.supplier_id)}</div>` },
    { label: 'Produk', render: r => `<div class="td-primary">${mpEsc(r.product_name)}</div><div class="td-secondary">${mpEsc(r.sku)} • ${mpEsc(r.category)}</div>` },
    { label: 'Qty', render: r => `${Number(r.quantity || 0).toLocaleString('id-ID')} ${mpEsc(r.unit)}` },
    { label: 'Total PO', key: 'total_amount_idr', type: 'rupiah', align: 'right', bold: true },
    { label: 'Termin', key: 'payment_terms' },
    { label: 'Status PO', key: 'po_status', type: 'badge', badgeMap: PO_STATUS_BADGE },
    { label: 'Pembayaran', key: 'payment_status', type: 'badge', badgeMap: PO_PAY_BADGE },
  ],
  detailTitle: r => `PO ${r.po_id}`,
  detailFields: [
    ['No. PO', 'po_id'],
    ['Tanggal PO', 'po_date', 'date'],
    ['Tanggal Diterima', 'received_date', 'date'],
    ['Lokasi Cabang', 'branch_location'],
    ['ID Supplier', 'supplier_id'],
    ['Nama Supplier', 'supplier_name'],
    ['SKU Produk', 'sku'],
    ['Nama Produk', 'product_name'],
    ['Kategori Produk', 'category'],
    ['Jumlah (Qty)', 'quantity', 'number'],
    ['Satuan (Unit)', 'unit'],
    ['Harga Beli Satuan', 'unit_cost_idr', 'rupiah'],
    ['Subtotal', 'subtotal_idr', 'rupiah'],
    ['PPN 11%', 'ppn_11_idr', 'rupiah'],
    ['Total Nilai PO', 'total_amount_idr', 'rupiah'],
    ['Termin Pembayaran', 'payment_terms'],
    ['Status PO', 'po_status', 'badge', PO_STATUS_BADGE],
    ['Status Pembayaran', 'payment_status', 'badge', PO_PAY_BADGE],
    ['ID Buyer', 'buyer_employee_id'],
    ['Nama Buyer', 'buyer_name'],
  ],
  addLabel: 'Tambah PO',
  nextId: rows => {
    let max = 0;
    rows.forEach(r => {
      const m = String(r.po_id || '').match(/(\d+)$/);
      if (m && +m[1] > max) max = +m[1];
    });
    return `PO-${new Date().getFullYear()}-${String(max + 1).padStart(5, '0')}`;
  },
  formFields: [
    { key: 'po_id', label: 'No. PO', required: true, placeholder: 'PO-2026-00664' },
    { key: 'po_date', label: 'Tanggal PO', type: 'date', required: true },
    { key: 'received_date', label: 'Tanggal Diterima', type: 'date' },
    { key: 'branch_location', label: 'Lokasi Cabang', type: 'select', required: true, options: ['Jakarta HQ', 'Bandung Office', 'Surabaya Branch', 'Medan Branch', 'Tangerang Hub'] },
    { key: 'supplier_id', label: 'ID Supplier', placeholder: 'SUP-001' },
    { key: 'supplier_name', label: 'Nama Supplier', required: true, placeholder: 'PT ...' },
    { key: 'sku', label: 'SKU Produk', placeholder: 'SKU-1001' },
    { key: 'product_name', label: 'Nama Produk', required: true, placeholder: 'Barcode Scanner 2D Wireless' },
    { key: 'category', label: 'Kategori Produk', placeholder: 'IT Hardware' },
    { key: 'quantity', label: 'Jumlah Dipesan', type: 'number', default: 1 },
    { key: 'unit', label: 'Satuan', default: 'Unit' },
    { key: 'unit_cost_idr', label: 'Harga Beli Satuan (IDR)', type: 'number', default: 0 },
    { key: 'subtotal_idr', label: 'Subtotal (IDR)', type: 'number', default: 0 },
    { key: 'ppn_11_idr', label: 'PPN 11% (IDR)', type: 'number', default: 0 },
    { key: 'total_amount_idr', label: 'Total Nilai PO (IDR)', type: 'number', default: 0 },
    { key: 'payment_terms', label: 'Termin Pembayaran', type: 'select', required: true, options: ['COD', 'NET 14', 'NET 30', 'NET 45'] },
    { key: 'po_status', label: 'Status PO', type: 'select', required: true, options: ['In Transit', 'Received'] },
    { key: 'payment_status', label: 'Status Pembayaran', type: 'select', required: true, options: ['Paid', 'Unpaid (AP)'] },
    { key: 'buyer_employee_id', label: 'ID Buyer', placeholder: 'EMP-0104' },
    { key: 'buyer_name', label: 'Nama Buyer', placeholder: 'Ilham Hakim' },
  ],
  onFormChange: (get, set, changedKey) => {
    if (['quantity', 'unit_cost_idr'].includes(changedKey)) {
      const v = get();
      const sub = Math.round((v.quantity || 0) * (v.unit_cost_idr || 0));
      const vat = Math.round(sub * 0.11);
      set('subtotal_idr', sub);
      set('ppn_11_idr', vat);
      set('total_amount_idr', sub + vat);
    }
  },
});
