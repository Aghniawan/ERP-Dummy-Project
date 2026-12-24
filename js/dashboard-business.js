// ============================================================
// DASHBOARD-BUSINESS.JS
// Panel bisnis di Dashboard: Sales, Finance, Purchasing, Inventory
// Sesuai skema CSV terbaru (erp_sales, erp_finance, erp_purchasing, erp_inventory)
// ============================================================

const MONTHS_ID = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const PIE_COLORS = ['#60A5FA', '#C084FC', '#5EEAD4', '#FBBF24', '#F87171', '#94A3B8', '#34D399', '#F472B6', '#818CF8'];
const BP_PAGE_SIZE = 6;

const BIZ = { sales: [], inv: [], fin: [], po: [], months: [], month: '', bpMonth: '', bpCat: '', bpPage: 1, charts: {} };

// ---------- Helper ----------
const bizEsc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => Number(v) || 0;
const sumBy = (rows, fn) => rows.reduce((s, r) => s + fn(r), 0);
const inMonth = (dateStr, ym) => !ym || String(dateStr || '').startsWith(ym);
const byId = id => document.getElementById(id);

function ymLabel(ym) { const [y, m] = ym.split('-'); return `${MONTHS_ID[+m - 1]} ${y}`; }
function ymShort(ym) { const [y, m] = ym.split('-'); return `${MONTHS_SHORT[+m - 1]} ${y}`; }
function prevYm(ym) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
function shortRp(n) {
  const a = Math.abs(n), sign = n < 0 ? '-' : '';
  const lang = typeof getActiveErpLanguage === 'function' ? getActiveErpLanguage() : 'id';
  const unitMap = {
    id: { t: ' T', b: ' M', m: ' jt', k: ' rb', dec: ',' },
    en: { t: ' T', b: ' B', m: ' M',  k: ' K',  dec: '.' },
    zh: { t: ' 万亿', b: ' 十亿', m: ' 百万', k: ' 千', dec: '.' },
    es: { t: ' B', b: ' mil M', m: ' M', k: ' mil', dec: ',' },
    ar: { t: ' تريليون', b: ' مليار', m: ' مليون', k: ' ألف', dec: '.' },
    fr: { t: ' T', b: ' Md', m: ' M', k: ' k', dec: ',' },
    pt: { t: ' T', b: ' bi', m: ' mi', k: ' mil', dec: ',' },
    ru: { t: ' трлн', b: ' млрд', m: ' млн', k: ' тыс', dec: ',' },
    de: { t: ' Bio', b: ' Mrd', m: ' Mio', k: ' Tsd', dec: ',' },
    ko: { t: ' 조', b: ' 십억', m: ' 백만', k: ' 천', dec: '.' },
  };
  const u = unitMap[lang] || unitMap.en;
  if (a >= 1e12) return sign + (a / 1e12).toFixed(1).replace('.', u.dec) + u.t;
  if (a >= 1e9)  return sign + (a / 1e9).toFixed(1).replace('.', u.dec) + u.b;
  if (a >= 1e6)  return sign + Math.round(a / 1e6) + u.m;
  if (a >= 1e3)  return sign + Math.round(a / 1e3) + u.k;
  return String(n);
}
function destroyChart(name) {
  if (BIZ.charts[name]) { BIZ.charts[name].destroy(); delete BIZ.charts[name]; }
}
function setChart(name, chart) { BIZ.charts[name] = chart; }

// ---------- Aturan perhitungan (kompatibel skema baru & lama) ----------
const invSku = i => i.sku || i.product_sku || '';
const invWh  = i => i.branch_location || i.warehouse_location || '';
const invQty = i => num(i.closing_stock_dec_2026 ?? i.current_stock);
const invVal = i => i.stock_valuation_idr != null ? num(i.stock_valuation_idr) : invQty(i) * num(i.unit_cost_idr);
const invLow = i => (i.stock_status || i.inventory_status) === 'Low Stock';

const saleSku = s => s.sku || s.product_sku || '';
const saleQty = s => num(s.quantity ?? s.quantity_sold);
const saleUom = s => s.unit || s.uom || 'Unit';
const isValidSale = s => s.payment_status !== 'Void / Cancelled' && (s.order_status || s.delivery_status) !== 'Cancelled';
const saleNet = s => s.net_sales_idr != null
  ? num(s.net_sales_idr)
  : (s.gross_amount_idr != null ? num(s.gross_amount_idr) - num(s.discount_idr) : num(s.total_invoice_idr));
const costMap = () => Object.fromEntries(BIZ.inv.map(i => [invSku(i), num(i.unit_cost_idr)]));
const saleCost = (s, cm) => s.cogs_idr != null ? num(s.cogs_idr) : saleQty(s) * (cm[saleSku(s)] || 0);

// Finance (skema baru: transaction_type = 'Credit (Inflow)' / 'Debit (Outflow)', total_idr)
function finInflow(f) {
  if (f.transaction_type) return f.transaction_type === 'Credit (Inflow)' ? num(f.total_idr ?? f.amount_idr) : 0;
  return String(f.account_code) === '1110' ? num(f.debit_idr) : 0;
}
function finOutflow(f) {
  if (f.transaction_type) return f.transaction_type === 'Debit (Outflow)' ? num(f.total_idr ?? f.amount_idr) : 0;
  return String(f.account_code) === '1110' ? num(f.credit_idr) : 0;
}
function finOpex(f) {
  if (f.category === 'Operating Expense (OPEX)') return num(f.total_idr ?? f.amount_idr);
  if (!f.transaction_type && String(f.account_code).startsWith('6')) return num(f.debit_idr);
  return 0;
}

function salesMetrics(ym) {
  const cm = costMap();
  const rows = BIZ.sales.filter(s => isValidSale(s) && inMonth(s.order_date, ym));
  const vol = sumBy(rows, saleNet), cost = sumBy(rows, s => saleCost(s, cm));
  return { vol, cost, profit: vol - cost, margin: vol ? (vol - cost) / vol * 100 : 0, count: rows.length };
}
function cashMetrics(ym) {
  const rows = BIZ.fin.filter(f => inMonth(f.transaction_date, ym));
  const cin = sumBy(rows, finInflow), cout = sumBy(rows, finOutflow);
  return { cin, cout, net: cin - cout };
}
function poMetrics(ym) {
  const rows = BIZ.po.filter(p => p.po_status !== 'Cancelled' && inMonth(p.po_date, ym));
  return { total: sumBy(rows, p => num(p.total_amount_idr)), count: rows.length };
}

// ---------- KPI ----------
function trendHTML(cur, prev, invert) {
  if (!BIZ.month) return '<span>Seluruh periode</span>';
  if (!prev) return '<span class="t-flat">–</span><span>belum ada data bulan lalu</span>';
  const pct = (cur - prev) / Math.abs(prev) * 100;
  if (Math.abs(pct) < 0.5) return '<span class="t-flat">0%</span><span>dari bulan lalu</span>';
  const up = pct > 0, good = invert ? !up : up;
  return `<span class="${good ? 't-up' : 't-down'}"><i class="fa-solid fa-arrow-trend-${up ? 'up' : 'down'}"></i> ${up ? '+' : ''}${pct.toFixed(0)}%</span><span>dari bulan lalu</span>`;
}

function monthSelectHTML() {
  return `<select class="dash-select kpi-month-select" onchange="bizSetMonth(this.value)" aria-label="Pilih bulan">
    <option value="">Semua Bulan</option>
    ${BIZ.months.map(m => `<option value="${m}" ${m === BIZ.month ? 'selected' : ''}>${ymLabel(m)}</option>`).join('')}
  </select>`;
}

function kpiCard({ title, value, color, trend, select = true }) {
  return `
    <div class="kpi-card">
      <div class="kpi-head">
        <div class="kpi-title">${title}</div>
        ${select ? monthSelectHTML() : ''}
      </div>
      <div class="kpi-value" style="color:${color}">${value}</div>
      <div class="kpi-trend">${trend}</div>
    </div>`;
}

function renderKpis() {
  const ym = BIZ.month, py = ym ? prevYm(ym) : null;
  const s = salesMetrics(ym), sp = py ? salesMetrics(py) : null;
  const c = cashMetrics(ym), cp = py ? cashMetrics(py) : null;
  const p = poMetrics(ym), pp = py ? poMetrics(py) : null;

  const stockValue = sumBy(BIZ.inv, invVal);
  const lowStock = BIZ.inv.filter(invLow).length;
  const uniqueSkuCount = new Set(BIZ.inv.map(invSku)).size;

  byId('biz-kpis').innerHTML = [
    kpiCard({ title: 'Volume Penjualan (Net)', value: formatRupiah(s.vol), color: 'var(--text-primary)',
      trend: trendHTML(s.vol, sp && sp.vol) }),
    kpiCard({ title: 'Profit Margin', value: formatRupiah(s.profit), color: 'var(--success)',
      trend: `<span class="t-up">${s.margin.toFixed(1)}%</span><span>margin</span> · ` + trendHTML(s.profit, sp && sp.profit) }),
    kpiCard({ title: 'Biaya Pokok Penjualan (COGS)', value: formatRupiah(s.cost), color: 'var(--danger)',
      trend: trendHTML(s.cost, sp && sp.cost, true) }),
    kpiCard({ title: 'Arus Kas Bersih (Finance)', value: formatRupiah(c.net), color: c.net >= 0 ? 'var(--primary)' : 'var(--danger)',
      trend: `<span>Inflow ${shortRp(c.cin)} · Outflow ${shortRp(c.cout)}</span>` }),
    kpiCard({ title: 'Total Pembelian (PO)', value: formatRupiah(p.total), color: 'var(--text-primary)',
      trend: `<span>${p.count} PO</span> · ` + trendHTML(p.total, pp && pp.total, true) }),
    kpiCard({ title: 'Nilai Persediaan', value: formatRupiah(stockValue), color: 'var(--purple)', select: false,
      trend: `<span>${BIZ.inv.length} item (${uniqueSkuCount} SKU)</span> · <span class="${lowStock ? 't-down' : 't-up'}">${lowStock} stok rendah</span>` }),
  ].join('');
}

// ---------- Chart 1: Volume penjualan & profit ----------
function renderSalesChart() {
  const mode = byId('sv-mode').value;
  const cm = costMap(), bucket = {};
  BIZ.sales.filter(isValidSale).forEach(s => {
    if (!s.order_date) return;
    let key;
    if (mode === 'week') {
      const d = new Date(s.order_date);
      d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
      key = d.toISOString().slice(0, 10);
    } else key = s.order_date.slice(0, 7);
    const b = bucket[key] || (bucket[key] = { vol: 0, cost: 0 });
    b.vol += saleNet(s); b.cost += saleCost(s, cm);
  });
  const keys = Object.keys(bucket).sort();
  const labels = keys.map(k => mode === 'week'
    ? new Date(k).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' })
    : ymShort(k));

  destroyChart('sales');
  setChart('sales', new Chart(byId('salesProfitChart'), {
    data: {
      labels,
      datasets: [
        { type: 'line', label: 'Profit', data: keys.map(k => bucket[k].vol - bucket[k].cost), borderColor: '#2563EB', backgroundColor: '#2563EB',
          borderWidth: 2, tension: 0.35, pointRadius: 4, pointBackgroundColor: '#fff', pointBorderWidth: 2, order: 0 },
        { type: 'bar', label: 'Penjualan', data: keys.map(k => bucket[k].vol), backgroundColor: '#FDDCAB', borderRadius: 4, maxBarThickness: 46, order: 1 },
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, font: { size: 11, family: 'Inter' } } },
        tooltip: { callbacks: { label: c => ` ${c.dataset.label}: ${formatRupiah(c.parsed.y)}` } }
      },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 10, family: 'Inter' }, color: '#94A3B8' } },
        y: { beginAtZero: true, grid: { color: '#F1F5F9' }, ticks: { font: { size: 10, family: 'Inter' }, color: '#94A3B8', callback: v => shortRp(v) } }
      }
    }
  }));
}

// ---------- Chart 2: Stok inventori (pie) ----------
const pctLabelPlugin = {
  id: 'pctLabels',
  afterDatasetsDraw(chart) {
    const { ctx } = chart, ds = chart.data.datasets[0];
    const total = ds.data.reduce((a, b) => a + b, 0);
    chart.getDatasetMeta(0).data.forEach((arc, i) => {
      if (!total || ds.data[i] / total < 0.05) return;
      const p = arc.tooltipPosition();
      ctx.save();
      ctx.fillStyle = '#fff'; ctx.font = '700 11px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(Math.round(ds.data[i] / total * 100) + '%', p.x, p.y);
      ctx.restore();
    });
  }
};

function renderInvPie() {
  const wh = byId('inv-wh').value;
  const rows = BIZ.inv.filter(i => !wh || invWh(i) === wh);
  const cat = {};
  rows.forEach(i => {
    const c = i.category || 'Lainnya';
    cat[c] = (cat[c] || 0) + invVal(i);
  });
  const entries = Object.entries(cat).sort((a, b) => b[1] - a[1]);
  const labels = entries.map(e => e[0]), data = entries.map(e => e[1]), total = data.reduce((a, b) => a + b, 0);

  destroyChart('inv');
  setChart('inv', new Chart(byId('invPieChart'), {
    type: 'pie',
    data: { labels, datasets: [{ data, backgroundColor: labels.map((_, i) => PIE_COLORS[i % PIE_COLORS.length]), borderColor: '#fff', borderWidth: 2 }] },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: c => ` ${c.label}: ${formatRupiah(c.parsed)} (${total ? Math.round(c.parsed / total * 100) : 0}%)` } }
      }
    },
    plugins: [pctLabelPlugin]
  }));

  byId('inv-caption').textContent = wh || 'Semua Cabang / Gudang';
  byId('inv-legend').innerHTML = labels.map((l, i) => `
    <span class="pie-legend-item"><span class="pie-legend-dot" style="background:${PIE_COLORS[i % PIE_COLORS.length]}"></span>${bizEsc(l)}</span>`).join('');
}

// ---------- Chart 3: Arus kas (Finance) ----------
function renderCashChart() {
  const months = [...new Set(BIZ.fin.map(f => String(f.transaction_date || '').slice(0, 7)).filter(Boolean))].sort();
  const m = months.map(ym => {
    const rows = BIZ.fin.filter(f => String(f.transaction_date || '').startsWith(ym));
    return {
      cin: sumBy(rows, finInflow),
      cout: sumBy(rows, finOutflow),
      exp: sumBy(rows, finOpex),
    };
  });
  destroyChart('cash');
  setChart('cash', new Chart(byId('cashChart'), {
    type: 'bar',
    data: {
      labels: months.map(ymShort),
      datasets: [
        { label: 'Kas Masuk (Inflow)', data: m.map(x => x.cin), backgroundColor: '#86EFAC', borderRadius: 4 },
        { label: 'Kas Keluar (Outflow)', data: m.map(x => x.cout), backgroundColor: '#FCA5A5', borderRadius: 4 },
        { label: 'Beban Operasional (OPEX)', data: m.map(x => x.exp), backgroundColor: '#93C5FD', borderRadius: 4 },
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, font: { size: 11, family: 'Inter' } } },
        tooltip: { callbacks: { label: c => ` ${c.dataset.label}: ${formatRupiah(c.parsed.y)}` } }
      },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 10, family: 'Inter' }, color: '#94A3B8' } },
        y: { beginAtZero: true, grid: { color: '#F1F5F9' }, ticks: { font: { size: 10, family: 'Inter' }, color: '#94A3B8', callback: v => shortRp(v) } }
      }
    }
  }));
}

// ---------- Chart 4: Pembelian per Supplier / Vendor ----------
function renderVendorChart() {
  const rows = BIZ.po.filter(p => p.po_status !== 'Cancelled' && inMonth(p.po_date, BIZ.month));
  const map = {};
  rows.forEach(p => {
    const sup = p.supplier_name || p.vendor_name || 'Supplier';
    map[sup] = (map[sup] || 0) + num(p.total_amount_idr);
  });
  const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);
  byId('vendor-sub').textContent = BIZ.month ? ymLabel(BIZ.month) : 'Seluruh periode';

  destroyChart('vendor');
  setChart('vendor', new Chart(byId('vendorChart'), {
    type: 'bar',
    data: { labels: entries.map(e => e[0]), datasets: [{ label: 'Total PO', data: entries.map(e => e[1]), backgroundColor: '#C4B5FD', borderRadius: 4, maxBarThickness: 22 }] },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ${formatRupiah(c.parsed.x)}` } } },
      scales: {
        x: { beginAtZero: true, grid: { color: '#F1F5F9' }, ticks: { font: { size: 10, family: 'Inter' }, color: '#94A3B8', callback: v => shortRp(v) } },
        y: { grid: { display: false }, ticks: { font: { size: 10, family: 'Inter' }, color: '#475569' } }
      }
    }
  }));
}

// ---------- Tabel produk terlaris ----------
function bpAggregate() {
  // Akumulasi stok total per SKU di seluruh cabang
  const invBySku = {};
  BIZ.inv.forEach(i => {
    const k = invSku(i);
    if (!k) return;
    if (!invBySku[k]) invBySku[k] = { category: i.category || '-', stock: 0 };
    invBySku[k].stock += invQty(i);
  });

  const map = {};
  BIZ.sales.filter(s => isValidSale(s) && inMonth(s.order_date, BIZ.bpMonth)).forEach(s => {
    const k = saleSku(s);
    const m = map[k] || (map[k] = { sku: k, name: s.product_name, uom: saleUom(s), cat: s.category || '', qty: 0, amount: 0, price: 0, last: '' });
    m.qty += saleQty(s);
    m.amount += num(s.total_invoice_idr);
    if ((s.order_date || '') >= m.last) { m.last = s.order_date || ''; m.price = num(s.unit_price_idr); }
  });
  return Object.values(map)
    .map(r => ({
      ...r,
      category: r.cat || (invBySku[r.sku] && invBySku[r.sku].category) || '-',
      stock: invBySku[r.sku] ? invBySku[r.sku].stock : null
    }))
    .filter(r => !BIZ.bpCat || r.category === BIZ.bpCat)
    .sort((a, b) => b.amount - a.amount);
}

function renderBestProducts() {
  const rows = bpAggregate();
  const total = rows.length, totalPages = Math.max(1, Math.ceil(total / BP_PAGE_SIZE));
  if (BIZ.bpPage > totalPages) BIZ.bpPage = totalPages;
  const start = (BIZ.bpPage - 1) * BP_PAGE_SIZE;
  const page = rows.slice(start, start + BP_PAGE_SIZE);

  byId('bp-count').textContent = `${total} produk`;
  byId('bp-pageinfo').textContent = total ? `${start + 1}–${Math.min(start + BP_PAGE_SIZE, total)} dari ${total}` : '0 dari 0';

  byId('bp-tbody').innerHTML = page.length ? page.map((r, i) => {
    const rank = start + i + 1;
    return `<tr>
      <td style="font-size:0.8rem;font-weight:600">${bizEsc(r.sku)}</td>
      <td><span class="bp-rank ${rank <= 3 ? 'top' : ''}">${rank}</span><span style="font-size:0.82rem;font-weight:600">${bizEsc(r.name)}</span></td>
      <td style="font-size:0.8rem">${bizEsc(r.category)}</td>
      <td class="text-right" style="font-size:0.8rem">${formatRupiah(r.price)}</td>
      <td class="text-right" style="font-size:0.8rem">${r.qty.toLocaleString('id-ID')} ${bizEsc(r.uom)}</td>
      <td class="text-right" style="font-size:0.82rem;font-weight:700;color:var(--success)">${formatRupiah(r.amount)}</td>
      <td class="text-right" style="font-size:0.8rem">${r.stock == null ? '-' : Number(r.stock).toLocaleString('id-ID')}</td>
    </tr>`;
  }).join('') : `<tr><td colspan="7"><div class="empty-state" style="padding:28px"><p>Tidak ada penjualan pada filter ini.</p></div></td></tr>`;

  renderPagination(byId('bp-pagebtns'), BIZ.bpPage, totalPages, newPage => {
    BIZ.bpPage = newPage;
    renderBestProducts();
  });
}

// ---------- Event handler ----------
function bizSetMonth(ym) {
  BIZ.month = ym;
  BIZ.bpMonth = ym; BIZ.bpPage = 1;
  byId('bp-month').value = ym;
  renderKpis();
  renderVendorChart();
  renderBestProducts();
}

// ---------- Muat seluruh data bisnis (> 1.000 baris didukung penuh) ----------
async function loadBusinessDashboard() {
  try {
    const tables = ['sales', 'inventory', 'finance', 'purchasing'];
    const settled = await Promise.allSettled(tables.map(t => fetchAllRows(t)));
    const failed = tables.filter((_, i) => settled[i].status === 'rejected');

    byId('biz-notice').innerHTML = failed.length ? `
      <div class="notice-banner" style="margin:0 0 14px;background:var(--warning-bg);color:var(--warning);border-color:#FDE68A">
        <i class="fa-solid fa-triangle-exclamation" style="color:var(--warning)"></i>
        <span>Tabel <b>${failed.join(', ')}</b> belum bisa dimuat (${bizEsc(settled[tables.indexOf(failed[0])].reason?.message || '')}).
        Jalankan <b>sql/fix_new_tables.sql</b> di Supabase SQL Editor.</span>
      </div>` : '';

    BIZ.sales = settled[0].status === 'fulfilled' ? settled[0].value : [];
    BIZ.inv   = settled[1].status === 'fulfilled' ? settled[1].value : [];
    BIZ.fin   = settled[2].status === 'fulfilled' ? settled[2].value : [];
    BIZ.po    = settled[3].status === 'fulfilled' ? settled[3].value : [];

    const ymOf = d => String(d || '').slice(0, 7);
    const all = [...BIZ.sales.map(s => ymOf(s.order_date)), ...BIZ.fin.map(f => ymOf(f.transaction_date)), ...BIZ.po.map(p => ymOf(p.po_date))];
    BIZ.months = [...new Set(all)].filter(m => /^\d{4}-\d{2}$/.test(m)).sort();

    const salesMonths = [...new Set(BIZ.sales.map(s => ymOf(s.order_date)))].filter(Boolean).sort();
    BIZ.month = salesMonths.length ? salesMonths[salesMonths.length - 1] : (BIZ.months[BIZ.months.length - 1] || '');
    BIZ.bpMonth = BIZ.month; BIZ.bpCat = ''; BIZ.bpPage = 1;

    // Isi dropdown
    const allCats = [...new Set([...BIZ.inv.map(i => i.category), ...BIZ.sales.map(s => s.category)])].filter(Boolean).sort();
    byId('bp-month').innerHTML = '<option value="">Semua Bulan</option>' +
      BIZ.months.map(m => `<option value="${m}">${ymLabel(m)}</option>`).join('');
    byId('bp-month').value = BIZ.bpMonth;
    byId('bp-cat').innerHTML = '<option value="">Semua Kategori</option>' +
      allCats.map(c => `<option value="${bizEsc(c)}">${bizEsc(c)}</option>`).join('');
    byId('inv-wh').innerHTML = '<option value="">Semua Cabang / Gudang</option>' +
      [...new Set(BIZ.inv.map(invWh))].filter(Boolean).sort().map(w => `<option value="${bizEsc(w)}">${bizEsc(w)}</option>`).join('');

    renderKpis();
    renderSalesChart();
    renderInvPie();
    renderCashChart();
    renderVendorChart();
    renderBestProducts();
  } catch (err) {
    console.error('Business dashboard error:', err);
    showToast('Gagal memuat panel bisnis dashboard.', 'error');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  byId('sv-mode').addEventListener('change', renderSalesChart);
  byId('inv-wh').addEventListener('change', renderInvPie);
  byId('bp-month').addEventListener('change', e => { BIZ.bpMonth = e.target.value; BIZ.bpPage = 1; renderBestProducts(); });
  byId('bp-cat').addEventListener('change', e => { BIZ.bpCat = e.target.value; BIZ.bpPage = 1; renderBestProducts(); });
});

(async () => {
  const session = await requireAuth();
  if (!session) return;
  await loadBusinessDashboard();
})();
