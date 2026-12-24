// ============================================================
// INVENTORY.JS - Stok Barang per Cabang (erp_inventory.csv terbaru)
// ============================================================
const INV_BADGE = {
  'In Stock':  'badge-success',
  'Low Stock': 'badge-danger',
};

initModulePage({
  title: 'inventori',
  table: 'inventory',
  pkField: 'inventory_id',
  orderBy: 'inventory_id',
  ascending: true,
  searchFields: ['inventory_id', 'sku', 'product_name', 'category', 'branch_location', 'warehouse_pic_name'],
  filters: [
    { key: 'category',        label: 'Semua Kategori' },
    { key: 'branch_location', label: 'Semua Cabang / Gudang' },
    { key: 'stock_status',    label: 'Semua Status' },
  ],
  summary: rows => {
    const value = rows.reduce((s, r) => s + (Number(r.stock_valuation_idr) || (Number(r.closing_stock_dec_2026) || 0) * (Number(r.unit_cost_idr) || 0)), 0);
    const totalUnits = rows.reduce((s, r) => s + (Number(r.closing_stock_dec_2026) || 0), 0);
    const uniqueSkus = new Set(rows.map(r => r.sku)).size;
    return [
      { label: 'Item & SKU',        icon: 'fa-boxes-stacked',        value: `${rows.length} item (${uniqueSkus} SKU)` },
      { label: 'Nilai Persediaan',  icon: 'fa-sack-dollar',          value: formatRupiah(value), color: 'var(--primary)' },
      { label: 'Stok Rendah',       icon: 'fa-triangle-exclamation', value: `${rows.filter(r => r.stock_status === 'Low Stock').length} item`, color: 'var(--danger)' },
      { label: 'Total Stok Akhir',  icon: 'fa-cubes',                value: `${totalUnits.toLocaleString('id-ID')} unit`, color: 'var(--success)' },
    ];
  },
  columns: [
    { label: 'Produk', render: r => `<div class="td-primary">${mpEsc(r.product_name)}</div><div class="td-secondary">${mpEsc(r.inventory_id)} • ${mpEsc(r.sku)}</div>` },
    { label: 'Kategori', key: 'category' },
    { label: 'Cabang & PIC', render: r => `<div class="td-primary">${mpEsc(r.branch_location)}</div><div class="td-secondary">${mpEsc(r.warehouse_pic_name || '-')}</div>` },
    { label: 'Stok Akhir', render: r => `<strong>${Number(r.closing_stock_dec_2026 || 0).toLocaleString('id-ID')}</strong> ${mpEsc(r.unit)}`, align: 'right' },
    { label: 'Reorder', key: 'reorder_level', type: 'number', align: 'right' },
    { label: 'HPP / Unit', key: 'unit_cost_idr', type: 'rupiah', align: 'right' },
    { label: 'Harga Jual', key: 'unit_selling_price_idr', type: 'rupiah', align: 'right' },
    { label: 'Valuasi Stok', key: 'stock_valuation_idr', type: 'rupiah', align: 'right', bold: true },
    { label: 'Status', key: 'stock_status', type: 'badge', badgeMap: INV_BADGE },
  ],
  detailTitle: r => `${r.product_name} (${r.inventory_id})`,
  detailFields: [
    ['Inventory ID', 'inventory_id'],
    ['SKU Produk', 'sku'],
    ['Nama Produk', 'product_name'],
    ['Kategori', 'category'],
    ['Satuan (Unit)', 'unit'],
    ['Lokasi Cabang / Gudang', 'branch_location'],
    ['Stok Awal (Jul 2026)', 'opening_stock_jul_2026', 'number'],
    ['Total Pembelian (Qty)', 'total_purchased_qty', 'number'],
    ['Total Terjual (Qty)', 'total_sold_qty', 'number'],
    ['Stok Akhir (Des 2026)', 'closing_stock_dec_2026', 'number'],
    ['Batas Reorder', 'reorder_level', 'number'],
    ['HPP / Unit', 'unit_cost_idr', 'rupiah'],
    ['Harga Jual / Unit', 'unit_selling_price_idr', 'rupiah'],
    ['Nilai Valuasi Stok', 'stock_valuation_idr', 'rupiah'],
    ['Status Stok', 'stock_status', 'badge', INV_BADGE],
    ['ID PIC Gudang', 'warehouse_pic_id'],
    ['Nama PIC Gudang', 'warehouse_pic_name'],
    ['Pergerakan Terakhir', 'last_movement_date', 'date'],
  ],
  addLabel: 'Tambah Barang',
  nextId: rows => {
    let max = 0;
    rows.forEach(r => {
      const m = String(r.inventory_id || '').match(/(\d+)$/);
      if (m && +m[1] > max) max = +m[1];
    });
    return `INV-${String(max + 1).padStart(4, '0')}`;
  },
  formFields: [
    { key: 'inventory_id', label: 'Inventory ID', required: true, placeholder: 'INV-0251' },
    { key: 'sku', label: 'SKU Produk', required: true, placeholder: 'SKU-1001' },
    { key: 'product_name', label: 'Nama Produk', required: true, placeholder: 'Laptop Business Pro 14"' },
    { key: 'category', label: 'Kategori', type: 'select', required: true, options: ['IT Hardware', 'IT Accessories', 'Networking', 'Server & Storage', 'Office Equipment', 'Office Furniture', 'POS & Warehouse', 'Packaging & Warehouse', 'Stationery & Consumables'] },
    { key: 'unit', label: 'Satuan', type: 'select', required: true, options: ['Unit', 'Box', 'Set', 'Roll'] },
    { key: 'branch_location', label: 'Lokasi Cabang / Gudang', type: 'select', required: true, options: ['Jakarta HQ', 'Bandung Office', 'Surabaya Branch', 'Medan Branch', 'Tangerang Hub'] },
    { key: 'unit_cost_idr', label: 'HPP / Unit (IDR)', type: 'number', default: 0 },
    { key: 'unit_selling_price_idr', label: 'Harga Jual / Unit (IDR)', type: 'number', default: 0 },
    { key: 'opening_stock_jul_2026', label: 'Stok Awal', type: 'number', default: 0 },
    { key: 'total_purchased_qty', label: 'Total Dibeli (Qty)', type: 'number', default: 0 },
    { key: 'total_sold_qty', label: 'Total Terjual (Qty)', type: 'number', default: 0 },
    { key: 'closing_stock_dec_2026', label: 'Stok Akhir Saat Ini', type: 'number', default: 0 },
    { key: 'reorder_level', label: 'Reorder Level', type: 'number', default: 10 },
    { key: 'stock_valuation_idr', label: 'Nilai Valuasi Stok (IDR)', type: 'number', default: 0 },
    { key: 'stock_status', label: 'Status Stok', type: 'select', required: true, options: ['In Stock', 'Low Stock'] },
    { key: 'warehouse_pic_id', label: 'ID PIC Gudang', placeholder: 'EMP-0037' },
    { key: 'warehouse_pic_name', label: 'Nama PIC Gudang', placeholder: 'Dian Hakim' },
    { key: 'last_movement_date', label: 'Pergerakan Terakhir', type: 'date', required: true },
  ],
  onFormChange: (get, set, changedKey) => {
    const v = get();
    let closing = v.closing_stock_dec_2026 || 0;
    if (['opening_stock_jul_2026', 'total_purchased_qty', 'total_sold_qty'].includes(changedKey)) {
      closing = Math.max(0, (v.opening_stock_jul_2026 || 0) + (v.total_purchased_qty || 0) - (v.total_sold_qty || 0));
      set('closing_stock_dec_2026', closing);
    }
    if (['opening_stock_jul_2026', 'total_purchased_qty', 'total_sold_qty', 'closing_stock_dec_2026', 'unit_cost_idr', 'reorder_level'].includes(changedKey)) {
      set('stock_valuation_idr', Math.round(closing * (v.unit_cost_idr || 0)));
      set('stock_status', closing <= (v.reorder_level || 0) ? 'Low Stock' : 'In Stock');
    }
  },
});
