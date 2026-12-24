// ============================================================
// DASHBOARD.JS - Logika halaman Dashboard (HR)
// Sesuai skema CSV terbaru (employees, attendance, hiring, payroll)
// ============================================================

const STATUS_BADGE = {
  'Active': 'badge-success', 'Inactive': 'badge-danger',
  'Permanent': 'badge-success', 'Probation': 'badge-warning', 'Contract': 'badge-info',
  'Present': 'badge-success', 'Remote / WFH': 'badge-info', 'Absent': 'badge-danger',
  'Late': 'badge-warning', 'Annual Leave': 'badge-purple', 'Sick Leave': 'badge-primary',
  'Paid': 'badge-success', 'Pending': 'badge-warning',
  'Hired': 'badge-success', 'Accepted': 'badge-success',
  'Rejected': 'badge-danger', 'Withdrawn': 'badge-warning',
  'In Progress': 'badge-info', 'In Review': 'badge-info',
  'Offer Extended': 'badge-purple', 'Offered': 'badge-purple',
};

function getBadge(status) {
  const cls = STATUS_BADGE[status] || 'badge-neutral';
  return `<span class="badge ${cls}">${erpEsc(status || '-')}</span>`;
}

let _dashClockTimer = null;

function updateDashboardClock() {
  const widgetEl = document.getElementById('dash-clock-widget');
  const timeEl = document.getElementById('dash-clock-time');
  const dateEl = document.getElementById('dash-clock-date-text');
  if (!timeEl && !dateEl) return;

  if (typeof window.ErpClock !== 'undefined') {
    const parts = window.ErpClock.formatClockParts();
    const t = (s) => (typeof erpT === 'function' ? erpT(s) : s);
    if (timeEl) {
      timeEl.innerHTML =
        `${parts.main}` +
        (parts.sec ? `<span class="dash-clock-sec">${parts.sec}</span>` : '') +
        (parts.period ? `<span class="dash-clock-period">${parts.period}</span>` : '') +
        (parts.tzShort ? `<span class="dash-clock-tz">${parts.tzShort}</span>` : '');
    }
    if (dateEl) dateEl.textContent = parts.dateText;
    if (widgetEl) {
      const syncLabel = parts.source === 'hybrid'
        ? t('Sinkronisasi Jaringan + Perangkat')
        : t('Waktu Perangkat Lokal');
      widgetEl.title = `${syncLabel} • ${parts.timeZone}${parts.tzShort ? ' (' + parts.tzShort + ')' : ''}`;
    }
    return;
  }

  const now = new Date();
  if (timeEl) {
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    timeEl.innerHTML = `${hh}:${mm}<span class="dash-clock-sec">:${ss}</span>`;
  }
  if (dateEl) {
    dateEl.textContent = now.toLocaleDateString('id-ID', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
  }
}

function startDashboardClock() {
  updateDashboardClock();
  if (!_dashClockTimer) {
    _dashClockTimer = setInterval(updateDashboardClock, 1000);
    window.addEventListener('erp:language-changed', updateDashboardClock);
    window.addEventListener('erp:clock-prefs-changed', updateDashboardClock);
    window.addEventListener('erp:clock-synced', updateDashboardClock);
  }
}

// ============================================================
// MAIN LOAD
// ============================================================
async function loadDashboard() {
  const user = JSON.parse(localStorage.getItem('erp_user') || '{"name":"Admin"}');
  document.getElementById('greeting').textContent = `Halo, ${user.name}`;
  startDashboardClock();

  try {
    const [employees, attendance, hiring, payroll, customers, leads, tickets, riskReg, riskInc, riskMit, riskKri, riskAud] = await Promise.all([
      fetchAllRows('employees'),
      fetchAllRows('attendance', { serverOrder: 'date', ascending: false, maxRows: 4500 })
        .catch(() => fetchAllRows('attendance', { orderBy: 'date', ascending: false })),
      fetchAllRows('hiring', { orderBy: 'applied_date', ascending: false }),
      fetchAllRows('payroll', { orderBy: 'payroll_id', ascending: false }),
      fetchAllRows('customers', { select: 'customer_status,total_invoice_h2_idr' }).catch(() => []),
      fetchAllRows('leadsopportunities', { select: 'stage,estimated_value_idr,closed_value_idr' }).catch(() => []),
      fetchAllRows('supporttickets', { select: 'ticket_status,sla_breached,csat_score' }).catch(() => []),
      fetchAllRows('riskregister', { select: 'residual_risk_level,estimated_annual_exposure_idr' }).catch(() => []),
      fetchAllRows('riskincidents', { select: 'severity,net_financial_loss_idr' }).catch(() => []),
      fetchAllRows('riskmitigationactions', { select: 'action_status' }).catch(() => []),
      fetchAllRows('riskkrimonitoring', { select: 'kri_status,breach_flag' }).catch(() => []),
      fetchAllRows('riskcomplianceaudits', { select: 'compliance_score_pct,remediation_status' }).catch(() => []),
    ]);

    renderStatCards(employees, attendance, hiring, payroll);
    renderCrmKpiCards(customers, leads, tickets);
    renderRiskKpiCards(riskReg, riskInc, riskMit, riskKri, riskAud);
    renderDeptChart(employees);
    renderAttendanceChart(attendance);
    renderAttReportStats(attendance);
    renderRecentHiring(hiring);
    renderRecentPayroll(payroll);
    renderAttToday(attendance, employees);

  } catch (err) {
    console.error('Dashboard load error:', err);
    showToast('Gagal memuat data dashboard. Periksa koneksi / RLS Supabase.', 'error');
  }
}

function resolveAttMonth(attendance) {
  const curYm = new Date().toISOString().substring(0, 7);
  if (attendance.some(a => a.date && a.date.startsWith(curYm))) return curYm;
  const months = [...new Set(attendance.map(a => String(a.date || '').slice(0, 7)).filter(Boolean))].sort();
  return months[months.length - 1] || curYm;
}

// ============================================================
// STAT CARDS
// ============================================================
function renderStatCards(employees, attendance, hiring, payroll) {
  const totalEmp = employees.filter(e => e.status === 'Active').length;
  const totalApplicants = hiring.length;
  const activePipeline = hiring.filter(h => {
    const st = h.status || h.application_status;
    return st === 'In Progress' || st === 'Offer Extended' || st === 'In Review' || st === 'Offered';
  }).length;

  const targetYm = resolveAttMonth(attendance);
  const monthAtt = attendance.filter(a => a.date && a.date.startsWith(targetYm));
  const presentCount = monthAtt.filter(a => a.status === 'Present' || a.status === 'Remote / WFH' || a.status === 'Late').length;
  const attRate = monthAtt.length > 0 ? Math.round((presentCount / monthAtt.length) * 100) : 0;

  // Total payroll periode terbaru
  const payPeriods = [...new Set(payroll.map(p => p.period_month || p.period).filter(Boolean))].sort();
  const latestPayPeriod = payPeriods[payPeriods.length - 1] || '';
  const latestPayRows = latestPayPeriod
    ? payroll.filter(p => (p.period_month || p.period) === latestPayPeriod)
    : payroll;
  const lastPayroll = latestPayRows.reduce((sum, p) => sum + Number(p.net_pay_idr ?? p.net_salary_idr ?? 0), 0);

  const miniCard = (href, icon, bg, color, label, value, meta, metaCls = '') => `
    <a href="${href}" class="mini-card">
      <div class="mini-icon" style="background:${bg};color:${color}"><i class="fa-solid ${icon}"></i></div>
      <div class="mini-body">
        <div class="mini-label">${label}</div>
        <div class="mini-value">${value}</div>
        <div class="mini-meta ${metaCls}">${meta}</div>
      </div>
    </a>`;

  document.getElementById('stat-cards').innerHTML = [
    miniCard('employees.html', 'fa-users', 'var(--primary-light)', 'var(--primary)',
      'Total Karyawan', totalEmp, `Aktif dari ${employees.length} terdaftar`, 'up'),
    miniCard('hiring.html', 'fa-bullseye', 'var(--purple-bg)', 'var(--purple)',
      'Pelamar', totalApplicants, `${activePipeline} kandidat aktif diproses`),
    miniCard('attendance.html', 'fa-clock', attRate >= 80 ? 'var(--success-bg)' : 'var(--danger-bg)', attRate >= 80 ? 'var(--success)' : 'var(--danger)',
      'Tingkat Kehadiran', `${attRate}%`, `${presentCount.toLocaleString('id-ID')}/${monthAtt.length.toLocaleString('id-ID')} (${formatPeriodMonth(targetYm)})`, attRate >= 80 ? 'up' : 'down'),
    miniCard('payroll.html', 'fa-money-bill-wave', 'var(--warning-bg)', 'var(--warning)',
      'Total Penggajian', formatRupiah(lastPayroll), latestPayPeriod ? `${formatPeriodMonth(latestPayPeriod)} (${latestPayRows.length} slip)` : `${payroll.length} slip`),
  ].join('');
}

// ============================================================
// CRM KPI CARDS (Customers, Lead Opportunities, Support Tickets)
// ============================================================
function renderCrmKpiCards(customers, leads, tickets) {
  const wrap = document.getElementById('crm-kpi-cards');
  if (!wrap) return;

  const custActive = customers.filter(c => c.customer_status === 'Active').length;
  const custRev = customers.reduce((s, c) => s + (Number(c.total_invoice_h2_idr) || 0), 0);
  const custRevShort = custRev >= 1e9
    ? `Rp ${(custRev / 1e9).toFixed(1).replace('.', ',')} M`
    : formatRupiah(custRev);

  const wonLeads = leads.filter(l => l.stage === 'Closed Won');
  const closedLeads = leads.filter(l => l.stage === 'Closed Won' || l.stage === 'Closed Lost');
  const winRate = closedLeads.length ? Math.round((wonLeads.length / closedLeads.length) * 100) : 0;
  const wonVal = wonLeads.reduce((s, l) => s + (Number(l.closed_value_idr || l.estimated_value_idr) || 0), 0);
  const wonValShort = wonVal >= 1e9
    ? `Rp ${(wonVal / 1e9).toFixed(1).replace('.', ',')} M`
    : (wonVal >= 1e6 ? `Rp ${Math.round(wonVal / 1e6)} jt` : formatRupiah(wonVal));

  const escalated = tickets.filter(t => t.ticket_status === 'Escalated' || t.ticket_status === 'Open').length;
  const slaOk = tickets.filter(t => t.sla_breached === 'No').length;
  const slaPct = tickets.length ? Math.round((slaOk / tickets.length) * 100) : 0;

  const rated = tickets.filter(t => t.csat_score !== null && t.csat_score !== '' && !isNaN(Number(t.csat_score)));
  const avgCsat = rated.length ? (rated.reduce((s, t) => s + Number(t.csat_score), 0) / rated.length).toFixed(2) : '-';

  const miniCard = (href, icon, bg, color, label, value, meta, metaCls = '') => `
    <a href="${href}" class="mini-card">
      <div class="mini-icon" style="background:${bg};color:${color}"><i class="fa-solid ${icon}"></i></div>
      <div class="mini-body">
        <div class="mini-label">${label}</div>
        <div class="mini-value">${value}</div>
        <div class="mini-meta ${metaCls}">${meta}</div>
      </div>
    </a>`;

  wrap.innerHTML = [
    miniCard('customers.html', 'fa-address-book', 'var(--primary-light)', 'var(--primary)',
      'Pelanggan Aktif', custActive.toLocaleString('id-ID'), `Tagihan H2 ${custRevShort}`, 'up'),
    miniCard('leads.html', 'fa-filter-circle-dollar', 'var(--success-bg)', 'var(--success)',
      'Peluang Penjualan', leads.length.toLocaleString('id-ID'), `Rasio Menang ${winRate}% • Menang ${wonValShort}`, winRate >= 35 ? 'up' : ''),
    miniCard('tickets.html', 'fa-headset', slaPct >= 85 ? 'var(--info-bg)' : 'var(--danger-bg)', slaPct >= 85 ? 'var(--info)' : 'var(--danger)',
      'Tiket Bantuan', tickets.length.toLocaleString('id-ID'), `SLA ${slaPct}% • ${escalated} eskalasi`, slaPct >= 85 ? 'up' : 'down'),
    miniCard('tickets.html', 'fa-star', 'var(--warning-bg)', 'var(--warning)',
      'Skor CSAT Rata-rata', avgCsat !== '-' ? `${avgCsat} / 5` : '-', `Dari ${rated.length.toLocaleString('id-ID')} ulasan pelanggan`),
  ].join('');
}

// ============================================================
// RISK MANAGEMENT KPI CARDS
// ============================================================
function renderRiskKpiCards(riskReg, riskInc, riskMit, riskKri, riskAud) {
  const wrap = document.getElementById('risk-kpi-cards');
  if (!wrap) return;

  const shortMoney = (n) => {
    const a = Math.abs(n);
    if (a >= 1e12) return `Rp ${(n / 1e12).toFixed(1).replace('.', ',')} T`;
    if (a >= 1e9)  return `Rp ${(n / 1e9).toFixed(1).replace('.', ',')} M`;
    if (a >= 1e6)  return `Rp ${Math.round(n / 1e6)} jt`;
    return formatRupiah(n);
  };

  const critHighReg = riskReg.filter(r => r.residual_risk_level === 'Critical' || r.residual_risk_level === 'High').length;
  const totalNetLoss = riskInc.reduce((s, r) => s + (Number(r.net_financial_loss_idr) || 0), 0);

  const mitDone = riskMit.filter(r => r.action_status === 'Completed').length;
  const mitOverdue = riskMit.filter(r => r.action_status === 'Overdue').length;
  const mitPct = riskMit.length ? Math.round((mitDone / riskMit.length) * 100) : 0;

  const kriRed = riskKri.filter(r => r.kri_status === 'Red' || r.breach_flag === 'Yes').length;
  const avgComp = riskAud.length
    ? (riskAud.reduce((s, r) => s + (Number(r.compliance_score_pct) || 0), 0) / riskAud.length).toFixed(1)
    : '0';

  const miniCard = (href, icon, bg, color, label, value, meta, metaCls = '') => `
    <a href="${href}" class="mini-card">
      <div class="mini-icon" style="background:${bg};color:${color}"><i class="fa-solid ${icon}"></i></div>
      <div class="mini-body">
        <div class="mini-label">${label}</div>
        <div class="mini-value">${value}</div>
        <div class="mini-meta ${metaCls}">${meta}</div>
      </div>
    </a>`;

  wrap.innerHTML = [
    miniCard('risk-register.html', 'fa-shield-halved', 'var(--primary-light)', 'var(--primary)',
      'Daftar Risiko', riskReg.length.toLocaleString('id-ID'), `${critHighReg} risiko Kritis/Tinggi`, critHighReg > 0 ? 'down' : 'up'),
    miniCard('risk-incidents.html', 'fa-bolt', 'var(--danger-bg)', 'var(--danger)',
      'Insiden Risiko', riskInc.length.toLocaleString('id-ID'), `Kerugian Bersih ${shortMoney(totalNetLoss)}`, 'down'),
    miniCard('risk-mitigations.html', 'fa-list-check', mitPct >= 70 ? 'var(--success-bg)' : 'var(--warning-bg)', mitPct >= 70 ? 'var(--success)' : 'var(--warning)',
      'Tindakan Mitigasi', `${mitPct}%`, `${mitDone.toLocaleString('id-ID')} selesai • ${mitOverdue.toLocaleString('id-ID')} terlambat`, mitPct >= 70 ? 'up' : 'down'),
    miniCard('risk-audits.html', 'fa-clipboard-check', Number(avgComp) >= 80 ? 'var(--success-bg)' : 'var(--warning-bg)', Number(avgComp) >= 80 ? 'var(--success)' : 'var(--warning)',
      'Skor Kepatuhan', `${avgComp}%`, `${riskAud.length.toLocaleString('id-ID')} audit • ${kriRed.toLocaleString('id-ID')} KRI Merah`, Number(avgComp) >= 80 ? 'up' : ''),
  ].join('');
}

// ============================================================
// DEPARTMENT CHART (Doughnut)
// ============================================================
let deptChartInstance = null;
function renderDeptChart(employees) {
  const counts = {};
  employees.forEach(e => {
    const d = e.department || 'Lainnya';
    counts[d] = (counts[d] || 0) + 1;
  });
  const labels = Object.keys(counts);
  const data = Object.values(counts);
  const colors = ['#2563EB','#0EA5E9','#7C3AED','#16A34A','#D97706','#DC2626','#64748B','#0F172A'];

  const ctx = document.getElementById('deptChart');
  if (!ctx) return;
  if (deptChartInstance) deptChartInstance.destroy();

  deptChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{ data, backgroundColor: colors.slice(0, labels.length), borderWidth: 2, borderColor: '#fff' }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: { position: 'right', labels: { font: { size: 11, family: 'Inter' }, padding: 10, boxWidth: 11 } }
      }
    }
  });
}

// ============================================================
// ATTENDANCE CHART (Bar)
// ============================================================
let attChartInstance = null;
function renderAttendanceChart(attendance) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const dateMap = {};
  attendance.forEach(a => {
    if (!a.date) return;
    if (!dateMap[a.date]) dateMap[a.date] = { present: 0, absent: 0, late: 0 };
    if (a.status === 'Present' || a.status === 'Remote / WFH') dateMap[a.date].present++;
    else if (a.status === 'Late') dateMap[a.date].late++;
    else dateMap[a.date].absent++;
  });

  const allDates = Object.keys(dateMap).sort();
  const upToToday = allDates.filter(d => d <= todayIso);
  const sortedDates = (upToToday.length ? upToToday : allDates).slice(-14);
  const labels = sortedDates.map(d => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }));
  const presentData = sortedDates.map(d => dateMap[d].present);
  const lateData = sortedDates.map(d => dateMap[d].late);
  const absentData = sortedDates.map(d => dateMap[d].absent);

  const ctx = document.getElementById('attendanceChart');
  if (!ctx) return;
  if (attChartInstance) attChartInstance.destroy();

  attChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: 'Hadir / WFH', data: presentData, backgroundColor: '#2563EB', borderRadius: 4, borderSkipped: false },
        { label: 'Terlambat', data: lateData, backgroundColor: '#FBBF24', borderRadius: 4, borderSkipped: false },
        { label: 'Izin / Absen', data: absentData, backgroundColor: '#FCA5A5', borderRadius: 4, borderSkipped: false },
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { mode: 'index' } },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 10, family: 'Inter' }, color: '#94A3B8' } },
        y: { grid: { color: '#F1F5F9' }, ticks: { font: { size: 10, family: 'Inter' }, color: '#94A3B8' }, beginAtZero: true }
      }
    }
  });
}

// ============================================================
// ATTENDANCE REPORT STATS
// ============================================================
function renderAttReportStats(attendance) {
  const targetYm = resolveAttMonth(attendance);
  const periodEl = document.getElementById('att-period');
  if (periodEl) periodEl.textContent = formatPeriodMonth(targetYm);

  const monthAtt = attendance.filter(a => a.date && a.date.startsWith(targetYm));
  const totalEmpMonth = [...new Set(monthAtt.map(a => a.employee_id))].length;
  const onTime = monthAtt.filter(a => a.status === 'Present' || a.status === 'Remote / WFH').length;
  const absent = monthAtt.filter(a => a.status === 'Absent' || a.status === 'Annual Leave' || a.status === 'Sick Leave').length;
  const late = monthAtt.filter(a => a.status === 'Late').length;

  document.getElementById('att-report-stats').innerHTML = `
    <div class="att-report-stat">
      <div class="att-report-num">${totalEmpMonth}</div>
      <div class="att-report-label">Total Karyawan</div>
    </div>
    <div class="att-report-stat">
      <div class="att-report-num" style="color:var(--primary)">${onTime.toLocaleString('id-ID')}</div>
      <div class="att-report-label">Hadir / WFH</div>
    </div>
    <div class="att-report-stat">
      <div class="att-report-num" style="color:var(--danger)">${absent.toLocaleString('id-ID')}</div>
      <div class="att-report-label">Izin / Absen</div>
    </div>
    <div class="att-report-stat">
      <div class="att-report-num" style="color:var(--warning)">${late.toLocaleString('id-ID')}</div>
      <div class="att-report-label">Terlambat</div>
    </div>
  `;
}

// ============================================================
// RECENT HIRING
// ============================================================
function renderRecentHiring(hiring) {
  if (!hiring.length) { renderEmpty('recent-hiring', 'Belum ada data pelamar.'); return; }
  document.getElementById('recent-hiring').innerHTML = hiring.slice(0, 5).map(h => `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border);">
      <div>
        <div style="font-size:0.83rem;font-weight:600">${erpEsc(h.candidate_name || '-')}</div>
        <div style="font-size:0.75rem;color:var(--text-muted)">${erpEsc(h.job_title || h.position_applied || '-')}${h.department ? ' • ' + erpEsc(h.department) : ''}</div>
      </div>
      ${getBadge(h.status || h.application_status)}
    </div>
  `).join('');
}

// ============================================================
// RECENT PAYROLL
// ============================================================
function renderRecentPayroll(payroll) {
  if (!payroll.length) { renderEmpty('recent-payroll', 'Belum ada data penggajian.'); return; }
  document.getElementById('recent-payroll').innerHTML = payroll.slice(0, 5).map(p => `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border);">
      <div>
        <div style="font-size:0.83rem;font-weight:600">${erpEsc(p.full_name || '-')}</div>
        <div style="font-size:0.75rem;color:var(--text-muted)">${formatPeriodMonth(p.period_month || p.period)}${p.department ? ' • ' + erpEsc(p.department) : ''}</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:0.82rem;font-weight:700;color:var(--text-primary)">${formatRupiah(p.net_pay_idr ?? p.net_salary_idr)}</div>
        ${getBadge(p.payment_status)}
      </div>
    </div>
  `).join('');
}

// ============================================================
// ATTENDANCE TODAY
// ============================================================
function renderAttToday(attendance, employees) {
  const empDept = {};
  (employees || []).forEach(e => { if (e.employee_id) empDept[e.employee_id] = e.department; });

  const todayIso = new Date().toISOString().slice(0, 10);
  const dates = [...new Set(attendance.map(a => a.date).filter(Boolean))].sort();
  const upToToday = dates.filter(d => d <= todayIso);
  const latestDate = upToToday.length ? upToToday[upToToday.length - 1] : dates[dates.length - 1];
  const todayData = attendance.filter(a => a.date === latestDate).slice(0, 10);

  document.getElementById('att-today-count').textContent = latestDate ? `${formatDateShort(latestDate)} • ${todayData.length} ditampilkan` : '0 data';

  if (!todayData.length) {
    document.getElementById('att-today-tbody').innerHTML = `
      <tr><td colspan="6"><div class="empty-state" style="padding:24px"><p>Belum ada data absensi.</p></div></td></tr>
    `;
    return;
  }

  document.getElementById('att-today-tbody').innerHTML = todayData.map(a => {
    const initial = erpEsc((a.full_name || 'X')[0]);
    const whNum = Number(a.work_hours || 0);
    const workH = whNum > 0 ? `${whNum} jam` : '-';
    const dept = a.department || empDept[a.employee_id] || '-';
    return `
      <tr>
        <td>
          <div class="td-name">
            <div class="table-avatar">${initial}</div>
            <div>
              <div class="td-primary">${erpEsc(a.full_name || '-')}</div>
              <div class="td-secondary">${erpEsc(a.employee_id || '')}</div>
            </div>
          </div>
        </td>
        <td><span style="font-size:0.8rem">${erpEsc(dept)}</span></td>
        <td>${erpEsc(a.clock_in || '-')}</td>
        <td>${erpEsc(a.clock_out || '-')}</td>
        <td>${workH}</td>
        <td>${getBadge(a.status)}</td>
      </tr>
    `;
  }).join('');
}

function exportReport() {
  window.print();
}

// ============================================================
// INIT
// ============================================================
(async () => {
  const session = await requireAuth();
  if (!session) return;
  await loadDashboard();
})();
