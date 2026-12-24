// ============================================================
// PAYROLL.JS
// Sesuai skema erp_payroll.csv terbaru
// ============================================================
let allPayroll = [], filteredPayroll = [];
let payPage = 1;
const PAY_PAGE_SIZE = 12;
let currentPayDetailIdx = null;

const PAY_BADGE = { 'Paid': 'badge-success', 'Pending': 'badge-warning' };
function getBadge(s) { return `<span class="badge ${PAY_BADGE[s] || 'badge-neutral'}">${erpEsc(s || '-')}</span>`; }

const payPeriod = p => p.period_month || p.period || '';
const payBasic  = p => Number(p.base_salary_idr ?? p.basic_salary_idr ?? 0);
const payAllow  = p => Number(p.allowances_idr ?? p.allowance_idr ?? 0);
const payOt     = p => Number(p.overtime_pay_idr ?? 0);
const payBonus  = p => Number(p.bonus_idr ?? 0);
const payGross  = p => Number(p.gross_pay_idr ?? p.gross_salary_idr ?? 0);
const payLateDed= p => Number(p.late_and_absent_deduction_idr ?? 0);
const payTax    = p => Number(p.pph21_tax_idr ?? p.tax_pph21_idr ?? 0);
const payDeduct = p => Number(p.total_deductions_idr ?? 0);
const payNet    = p => Number(p.net_pay_idr ?? p.net_salary_idr ?? 0);

function payMatchKey(p) {
  if (p.id !== undefined && p.id !== null) return { col: tableCol('payroll', 'id'), val: p.id };
  return { col: tableCol('payroll', 'payroll_id'), val: p.payroll_id };
}

async function loadPayroll(keepFilters) {
  try {
    allPayroll = await fetchAllRows('payroll', { orderBy: 'payroll_id', ascending: true });
    filteredPayroll = [...allPayroll];

    // Populate filters
    const periods = [...new Set(allPayroll.map(payPeriod))].filter(Boolean).sort();
    const depts = [...new Set(allPayroll.map(p => p.department))].filter(Boolean).sort();
    const periodSel = document.getElementById('pay-period-filter');
    const deptSel = document.getElementById('pay-dept-filter');
    const prevPeriod = periodSel.value, prevDept = deptSel.value;
    periodSel.innerHTML = '<option value="">Semua Periode</option>';
    deptSel.innerHTML = '<option value="">Semua Departemen</option>';
    periods.forEach(p => {
      const o = document.createElement('option');
      o.value = p;
      o.textContent = formatPeriodMonth(p);
      periodSel.appendChild(o);
    });
    depts.forEach(d => {
      const o = document.createElement('option');
      o.value = d;
      o.textContent = d;
      deptSel.appendChild(o);
    });

    if (keepFilters) {
      periodSel.value = periods.includes(prevPeriod) ? prevPeriod : '';
      deptSel.value = depts.includes(prevDept) ? prevDept : '';
    } else if (periods.length) {
      periodSel.value = periods[periods.length - 1];
    }
    applyPayFilters();
  } catch (err) {
    console.error(err);
    showToast('Gagal memuat data penggajian: ' + (err.message || ''), 'error');
    document.getElementById('pay-tbody').innerHTML = `<tr><td colspan="12"><div class="empty-state"><p>Gagal memuat data penggajian.</p></div></td></tr>`;
  }
}

function applyPayFilters() {
  const q = document.getElementById('pay-search').value.toLowerCase().trim();
  const period = document.getElementById('pay-period-filter').value;
  const dept = document.getElementById('pay-dept-filter').value;
  const status = document.getElementById('pay-status-filter').value;

  filteredPayroll = allPayroll.filter(p => {
    const hay = `${p.full_name || ''} ${p.employee_id || ''} ${p.payroll_id || ''} ${p.job_title || ''} ${p.department || ''} ${p.payment_status || ''} ${payPeriod(p)}`;
    const matchQ = matchesSearchQuery(hay, q);
    const matchP = !period || payPeriod(p) === period;
    const matchD = !dept || p.department === dept;
    const matchS = !status || p.payment_status === status;
    return matchQ && matchP && matchD && matchS;
  });

  const fNet = filteredPayroll.reduce((s, p) => s + payNet(p), 0);
  const fGross = filteredPayroll.reduce((s, p) => s + payGross(p), 0);
  const fDeduct = filteredPayroll.reduce((s, p) => s + payDeduct(p), 0);
  document.getElementById('ps-net').textContent = formatRupiah(fNet);
  document.getElementById('ps-gross').textContent = formatRupiah(fGross);
  document.getElementById('ps-deduct').textContent = formatRupiah(fDeduct);

  payPage = 1;
  renderPayTable();
}

function renderPayTable() {
  const total = filteredPayroll.length;
  const totalPages = Math.max(1, Math.ceil(total / PAY_PAGE_SIZE));
  if (payPage > totalPages) payPage = totalPages;
  const start = (payPage - 1) * PAY_PAGE_SIZE;
  const pageData = filteredPayroll.slice(start, start + PAY_PAGE_SIZE);

  document.getElementById('pay-count').textContent = `${total} record`;
  document.getElementById('pay-pagination-info').textContent = total ? `${start + 1}–${Math.min(start + PAY_PAGE_SIZE, total)} dari ${total}` : '0 dari 0';

  if (!pageData.length) {
    document.getElementById('pay-tbody').innerHTML = `<tr><td colspan="12"><div class="empty-state" style="padding:32px"><p>Tidak ada data penggajian ditemukan.</p></div></td></tr>`;
  } else {
    document.getElementById('pay-tbody').innerHTML = pageData.map((p, i) => {
      const idx = start + i;
      const initial = erpEsc((p.full_name || 'X')[0]);
      return `
        <tr onclick="showPayDetail(${idx})" style="cursor:pointer">
          <td>
            <div class="td-name">
              <div class="table-avatar" style="background:var(--primary-light);color:var(--primary)">${initial}</div>
              <div>
                <div class="td-primary">${erpEsc(p.full_name || '-')}</div>
                <div class="td-secondary">${erpEsc(p.employee_id || '')}${p.job_title ? ' • ' + erpEsc(p.job_title) : ''}</div>
              </div>
            </div>
          </td>
          <td style="font-size:0.8rem">${erpEsc(p.department || '-')}</td>
          <td style="font-size:0.8rem">${formatPeriodMonth(payPeriod(p))}</td>
          <td class="text-right" style="font-size:0.82rem">${formatRupiah(payBasic(p))}</td>
          <td class="text-right" style="font-size:0.82rem">${formatRupiah(payAllow(p))}</td>
          <td class="text-right" style="font-size:0.82rem">${formatRupiah(payOt(p) + payBonus(p))}</td>
          <td class="text-right" style="font-size:0.82rem;font-weight:600">${formatRupiah(payGross(p))}</td>
          <td class="text-right" style="font-size:0.82rem;color:var(--danger)">${formatRupiah(payDeduct(p))}</td>
          <td class="text-right" style="font-size:0.85rem;font-weight:700;color:var(--success)">${formatRupiah(payNet(p))}</td>
          <td>${getBadge(p.payment_status)}</td>
          <td style="font-size:0.8rem">${formatDateShort(p.payment_date)}</td>
          <td style="text-align:center">
            <div style="display:flex;gap:4px;justify-content:center">
              <button class="btn btn-sm btn-secondary btn-icon" onclick="event.stopPropagation();openEditPayModal(${idx})" title="Edit"><i class="fa-solid fa-pen"></i></button>
              <button class="btn btn-sm btn-danger btn-icon" onclick="event.stopPropagation();deletePayroll(${idx})" title="Hapus"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  renderPagination('pay-pagination-btns', payPage, totalPages, newPage => {
    payPage = newPage;
    renderPayTable();
  });
}

function showPayDetail(idx) {
  const p = filteredPayroll[idx];
  if (!p) return;
  currentPayDetailIdx = idx;
  const hasAttSummary = p.scheduled_work_days !== undefined && p.scheduled_work_days !== null;

  document.getElementById('pay-detail-body').innerHTML = `
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid var(--border)">
      <div class="user-avatar" style="width:48px;height:48px;font-size:1.2rem;background:var(--primary)">${erpEsc((p.full_name || 'X')[0])}</div>
      <div>
        <div style="font-size:1.08rem;font-weight:700">${erpEsc(p.full_name)}</div>
        <div style="color:var(--text-muted);font-size:0.82rem">${p.job_title ? erpEsc(p.job_title) + ' • ' : ''}${erpEsc(p.department)} • ${formatPeriodMonth(payPeriod(p))}</div>
        <div style="margin-top:6px;display:flex;gap:6px;align-items:center">
          ${getBadge(p.payment_status)}
          <span style="font-size:0.74rem;color:var(--text-muted)">${erpEsc(p.payroll_id || '')}</span>
        </div>
      </div>
      <div style="margin-left:auto;text-align:right">
        <div style="font-size:0.72rem;text-transform:uppercase;letter-spacing:.06em;color:var(--text-muted)">Gaji Bersih</div>
        <div style="font-size:1.35rem;font-weight:800;color:var(--success)">${formatRupiah(payNet(p))}</div>
      </div>
    </div>
    ${hasAttSummary ? `
    <div style="display:flex;gap:10px;flex-wrap:wrap;padding:10px 12px;background:var(--bg-hover);border:1px solid var(--border);border-radius:var(--radius-sm);margin-bottom:14px;font-size:0.78rem">
      <span><strong>Hadir:</strong> ${p.present_days ?? 0}/${p.scheduled_work_days ?? 0} hr</span>
      <span>•</span>
      <span><strong>Telat:</strong> ${p.late_days ?? 0} hr</span>
      <span>•</span>
      <span><strong>Cuti/Izin:</strong> ${p.leave_days ?? 0} hr</span>
      <span>•</span>
      <span><strong>Absen:</strong> ${p.absent_days ?? 0} hr</span>
      <span>•</span>
      <span><strong>Lembur:</strong> ${p.overtime_hours ?? 0} jam</span>
    </div>` : ''}
    <div>
      ${[
        ['Gaji Pokok', payBasic(p), 'var(--text-primary)', false],
        ['Tunjangan', payAllow(p), 'var(--primary)', false],
        ['Upah Lembur', payOt(p), 'var(--primary)', false],
        ['Bonus', payBonus(p), 'var(--primary)', false],
        ['Gaji Kotor', payGross(p), 'var(--text-primary)', true],
        ['BPJS Kesehatan', Number(p.bpjs_kesehatan_idr || 0), 'var(--danger)', false],
        ['BPJS Ketenagakerjaan', Number(p.bpjs_ketenagakerjaan_idr || 0), 'var(--danger)', false],
        ['Potongan Telat & Absen', payLateDed(p), 'var(--danger)', false],
        ['PPh 21', payTax(p), 'var(--danger)', false],
        ['Total Potongan', payDeduct(p), 'var(--danger)', true],
      ].map(([l, v, color, bold]) => `
        <div style="padding:8px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between">
          <span style="font-size:0.84rem;color:var(--text-secondary)">${l}</span>
          <span style="font-size:0.84rem;font-weight:${bold ? '700' : '500'};color:${color}">${formatRupiah(v)}</span>
        </div>
      `).join('')}
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:14px;border-top:2px solid var(--border)">
      <span style="font-size:0.98rem;font-weight:700">Gaji Bersih (Take Home Pay)</span>
      <span style="font-size:1.18rem;font-weight:800;color:var(--success)">${formatRupiah(payNet(p))}</span>
    </div>
    ${p.payment_date ? `<div style="margin-top:10px;font-size:0.78rem;color:var(--text-muted)">Tanggal Pembayaran: ${formatDate(p.payment_date)}</div>` : ''}
  `;
  document.getElementById('pay-detail-modal').classList.add('open');
}

function closePayDetail() { document.getElementById('pay-detail-modal').classList.remove('open'); currentPayDetailIdx = null; }
function editPayFromDetail() { const idx = currentPayDetailIdx; closePayDetail(); if (idx !== null) openEditPayModal(idx); }

function recalcPayForm() {
  const n = id => parseInt(document.getElementById(id).value, 10) || 0;
  const gross = n('pf-basic') + n('pf-allowance') + n('pf-overtime') + n('pf-bonus');
  const deduct = n('pf-bpjs-kes') + n('pf-bpjs-tk') + n('pf-late-deduct') + n('pf-tax');
  document.getElementById('pf-gross').value = gross;
  document.getElementById('pf-deduct').value = deduct;
  document.getElementById('pf-net').value = gross - deduct;
}

function nextPayrollId(period) {
  const ymClean = (period || new Date().toISOString().slice(0, 7)).replace('-', '');
  const prefix = `PAY-${ymClean}-`;
  const nums = allPayroll
    .filter(p => String(p.payroll_id || '').startsWith(prefix))
    .map(p => parseInt(String(p.payroll_id).slice(prefix.length), 10) || 0);
  return prefix + String(Math.max(0, ...nums) + 1).padStart(4, '0');
}

function openAddPayModal() {
  const curPeriod = document.getElementById('pay-period-filter').value || new Date().toISOString().slice(0, 7);
  document.getElementById('pay-modal-title').textContent = 'Tambah Penggajian';
  document.getElementById('pay-mode').value = 'add';
  document.getElementById('pay-idx').value = '';
  document.getElementById('pf-period').value = curPeriod;
  document.getElementById('pf-pay-id').value = nextPayrollId(curPeriod);
  ['emp-id','name','job-title','basic','allowance','overtime','bonus','gross','bpjs-kes','bpjs-tk','late-deduct','tax','deduct','net'].forEach(f => {
    const el = document.getElementById(`pf-${f}`);
    if (el) el.value = '';
  });
  document.getElementById('pf-dept').value = '';
  document.getElementById('pf-sched-days').value = 22;
  document.getElementById('pf-present-days').value = 22;
  document.getElementById('pf-late-days').value = 0;
  document.getElementById('pf-leave-days').value = 0;
  document.getElementById('pf-absent-days').value = 0;
  document.getElementById('pf-ot-hours').value = 0;
  document.getElementById('pf-status').value = 'Paid';
  document.getElementById('pf-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('pay-modal').classList.add('open');
}

function openEditPayModal(idx) {
  const p = filteredPayroll[idx];
  if (!p) return;
  document.getElementById('pay-modal-title').textContent = 'Edit Penggajian';
  document.getElementById('pay-mode').value = 'edit';
  document.getElementById('pay-idx').value = idx;
  document.getElementById('pf-pay-id').value = p.payroll_id || '';
  document.getElementById('pf-period').value = payPeriod(p);
  document.getElementById('pf-emp-id').value = p.employee_id || '';
  document.getElementById('pf-name').value = p.full_name || '';
  document.getElementById('pf-dept').value = p.department || '';
  document.getElementById('pf-job-title').value = p.job_title || '';
  document.getElementById('pf-sched-days').value = p.scheduled_work_days ?? 22;
  document.getElementById('pf-present-days').value = p.present_days ?? 22;
  document.getElementById('pf-late-days').value = p.late_days ?? 0;
  document.getElementById('pf-leave-days').value = p.leave_days ?? 0;
  document.getElementById('pf-absent-days').value = p.absent_days ?? 0;
  document.getElementById('pf-ot-hours').value = p.overtime_hours ?? 0;
  document.getElementById('pf-basic').value = payBasic(p);
  document.getElementById('pf-allowance').value = payAllow(p);
  document.getElementById('pf-overtime').value = payOt(p);
  document.getElementById('pf-bonus').value = payBonus(p);
  document.getElementById('pf-gross').value = payGross(p);
  document.getElementById('pf-bpjs-kes').value = p.bpjs_kesehatan_idr ?? 0;
  document.getElementById('pf-bpjs-tk').value = p.bpjs_ketenagakerjaan_idr ?? 0;
  document.getElementById('pf-late-deduct').value = payLateDed(p);
  document.getElementById('pf-tax').value = payTax(p);
  document.getElementById('pf-deduct').value = payDeduct(p);
  document.getElementById('pf-net').value = payNet(p);
  document.getElementById('pf-status').value = p.payment_status || 'Paid';
  document.getElementById('pf-date').value = p.payment_date || '';
  document.getElementById('pay-modal').classList.add('open');
}

function closePayModal() { document.getElementById('pay-modal').classList.remove('open'); }

async function savePayroll() {
  const mode = document.getElementById('pay-mode').value;
  const payId = document.getElementById('pf-pay-id').value.trim();
  const name = document.getElementById('pf-name').value.trim();
  const dept = document.getElementById('pf-dept').value;
  const period = document.getElementById('pf-period').value.trim();
  if (!payId) { showToast('Payroll ID harus diisi.', 'error'); return; }
  if (!name) { showToast('Nama karyawan harus diisi.', 'error'); return; }
  if (!dept) { showToast('Departemen harus dipilih.', 'error'); return; }
  if (!period) { showToast('Periode harus diisi.', 'error'); return; }

  const num = id => Math.max(0, parseInt(document.getElementById(id).value, 10) || 0);
  const rawPayload = {
    payroll_id:                    payId,
    period_month:                  period,
    employee_id:                   document.getElementById('pf-emp-id').value.trim() || null,
    full_name:                     name,
    department:                    dept,
    job_title:                     document.getElementById('pf-job-title').value.trim() || null,
    scheduled_work_days:           num('pf-sched-days'),
    present_days:                  num('pf-present-days'),
    late_days:                     num('pf-late-days'),
    leave_days:                    num('pf-leave-days'),
    absent_days:                   num('pf-absent-days'),
    overtime_hours:                Math.max(0, parseFloat(document.getElementById('pf-ot-hours').value) || 0),
    base_salary_idr:               num('pf-basic'),
    allowances_idr:                num('pf-allowance'),
    overtime_pay_idr:              num('pf-overtime'),
    bonus_idr:                     num('pf-bonus'),
    gross_pay_idr:                 num('pf-gross'),
    bpjs_kesehatan_idr:            num('pf-bpjs-kes'),
    bpjs_ketenagakerjaan_idr:      num('pf-bpjs-tk'),
    late_and_absent_deduction_idr: num('pf-late-deduct'),
    pph21_tax_idr:                 num('pf-tax'),
    total_deductions_idr:          num('pf-deduct'),
    net_pay_idr:                   num('pf-net'),
    payment_status:                document.getElementById('pf-status').value,
    payment_date:                  document.getElementById('pf-date').value || null,
  };
  const payload = mapTablePayload('payroll', rawPayload);

  const btn = document.getElementById('pay-save-btn');
  if (btn.disabled) return;
  btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';

  try {
    if (mode === 'add') {
      const { error } = await db.from('payroll').insert([payload]);
      if (error) throw error;
      if (typeof appendAuditLog === 'function') appendAuditLog('Payroll', 'Tambah Slip Gaji', `${payId} — ${name} (${period})`);
      showToast('Data penggajian berhasil ditambahkan!', 'success');
    } else {
      const orig = filteredPayroll[parseInt(document.getElementById('pay-idx').value, 10)];
      const m = payMatchKey(orig);
      const { error } = await db.from('payroll').update(payload).eq(m.col, m.val);
      if (error) throw error;
      if (typeof appendAuditLog === 'function') appendAuditLog('Payroll', 'Perbarui Slip Gaji', `${payId} — ${name} (${period})`);
      showToast('Data penggajian berhasil diperbarui!', 'success');
    }
    closePayModal();
    await loadPayroll(true);
  } catch (err) {
    console.error(err);
    showToast(safeErrorMessage(err, 'Gagal menyimpan data penggajian.'), 'error');
  } finally {
    btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan';
  }
}

async function deletePayroll(idx) {
  const p = filteredPayroll[idx];
  if (!p) return;
  if (!confirm(`Hapus data penggajian "${p.full_name}" (${formatPeriodMonth(payPeriod(p))})?`)) return;
  try {
    const m = payMatchKey(p);
    const { error } = await db.from('payroll').delete().eq(m.col, m.val);
    if (error) throw error;
    if (typeof appendAuditLog === 'function') appendAuditLog('Payroll', 'Hapus Slip Gaji', `${p.payroll_id || '-'} — ${p.full_name}`);
    showToast('Data penggajian berhasil dihapus.', 'success');
    await loadPayroll(true);
  } catch (err) {
    showToast(safeErrorMessage(err, 'Gagal menghapus data penggajian.'), 'error');
  }
}

document.addEventListener('click', e => {
  if (e.target.id === 'pay-detail-modal') closePayDetail();
  if (e.target.id === 'pay-modal') closePayModal();
});

let paySearchTimer;
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('pay-search').addEventListener('input', () => {
    clearTimeout(paySearchTimer);
    paySearchTimer = setTimeout(applyPayFilters, 300);
  });
});

(async () => {
  const session = await requireAuth();
  if (!session) return;
  await loadPayroll();
})();
