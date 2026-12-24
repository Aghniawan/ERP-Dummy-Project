// ============================================================
// ATTENDANCE.JS
// Sesuai skema erp_attendance.csv terbaru (mendukung >18.000 baris)
// ============================================================
let allAtt = [], filteredAtt = [];
let attPage = 1;
const ATT_PAGE_SIZE = 15;

const ATT_BADGE = {
  'Present':      'badge-success',
  'Remote / WFH': 'badge-info',
  'Late':         'badge-warning',
  'Annual Leave': 'badge-purple',
  'Sick Leave':   'badge-primary',
  'Absent':       'badge-danger',
};
const DAYS_EN = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

function getBadge(s) {
  return `<span class="badge ${ATT_BADGE[s] || 'badge-neutral'}">${erpEsc(s || '-')}</span>`;
}
function attMatchKey(a) {
  if (a.id !== undefined && a.id !== null) return { col: tableCol('attendance', 'id'), val: a.id };
  return { col: tableCol('attendance', 'attendance_id'), val: a.attendance_id };
}

async function loadAttendance() {
  try {
    allAtt = await fetchAllRows('attendance', { orderBy: 'date', ascending: false, tieBreaker: 'attendance_id' });
    filteredAtt = [...allAtt];

    // Populate department filter
    const deptSel = document.getElementById('att-dept-filter');
    if (deptSel) {
      const prevDept = deptSel.value;
      const depts = [...new Set(allAtt.map(a => a.department))].filter(Boolean).sort();
      deptSel.innerHTML = '<option value="">Semua Departemen</option>';
      depts.forEach(d => {
        const o = document.createElement('option');
        o.value = d; o.textContent = d;
        deptSel.appendChild(o);
      });
      if (depts.includes(prevDept)) deptSel.value = prevDept;
    }

    renderTrendChart();
    applyAttFilters();
  } catch (err) {
    console.error(err);
    showToast(safeErrorMessage(err, 'Gagal memuat data absensi.'), 'error');
    document.getElementById('att-tbody').innerHTML = `<tr><td colspan="10"><div class="empty-state"><p>Gagal memuat data absensi.</p></div></td></tr>`;
  }
}

function updateAttStats(rows) {
  document.getElementById('as-total').textContent = rows.length.toLocaleString('id-ID');
  document.getElementById('as-present').textContent = rows.filter(a => a.status === 'Present' || a.status === 'Remote / WFH').length.toLocaleString('id-ID');
  document.getElementById('as-absent').textContent = rows.filter(a => a.status === 'Absent' || a.status === 'Annual Leave' || a.status === 'Sick Leave').length.toLocaleString('id-ID');
  document.getElementById('as-late').textContent = rows.filter(a => a.status === 'Late').length.toLocaleString('id-ID');
}

function applyAttFilters() {
  const q = document.getElementById('att-search').value.toLowerCase().trim();
  const deptEl = document.getElementById('att-dept-filter');
  const dept = deptEl ? deptEl.value : '';
  const from = document.getElementById('att-date-from').value;
  const to = document.getElementById('att-date-to').value;
  const status = document.getElementById('att-status-filter').value;

  filteredAtt = allAtt.filter(a => {
    const hay = `${a.full_name || ''} ${a.employee_id || ''} ${a.attendance_id || ''} ${a.department || ''} ${a.status || ''} ${a.notes || ''} ${a.date || ''}`;
    const matchQ = matchesSearchQuery(hay, q);
    const matchDept = !dept || a.department === dept;
    const matchFrom = !from || a.date >= from;
    const matchTo = !to || a.date <= to;
    const matchS = !status || a.status === status;
    return matchQ && matchDept && matchFrom && matchTo && matchS;
  });
  updateAttStats(filteredAtt);
  attPage = 1;
  renderAttTable();
}

function renderAttTable() {
  const total = filteredAtt.length;
  const totalPages = Math.max(1, Math.ceil(total / ATT_PAGE_SIZE));
  if (attPage > totalPages) attPage = totalPages;
  const start = (attPage - 1) * ATT_PAGE_SIZE;
  const pageData = filteredAtt.slice(start, start + ATT_PAGE_SIZE);

  document.getElementById('att-count').textContent = `${total.toLocaleString('id-ID')} record`;
  document.getElementById('att-pagination-info').textContent = total ? `${start + 1}–${Math.min(start + ATT_PAGE_SIZE, total)} dari ${total.toLocaleString('id-ID')}` : '0 dari 0';

  if (!pageData.length) {
    document.getElementById('att-tbody').innerHTML = `<tr><td colspan="10"><div class="empty-state" style="padding:32px"><p>Tidak ada data absensi ditemukan.</p></div></td></tr>`;
  } else {
    document.getElementById('att-tbody').innerHTML = pageData.map((a, i) => {
      const idx = start + i;
      const initial = erpEsc((a.full_name || 'X')[0]);
      const whNum = Number(a.work_hours || 0);
      const otNum = Number(a.overtime_hours || 0);
      const wh = whNum > 0 ? `${whNum} jam` : '-';
      const otBadge = otNum > 0 ? `<div class="td-secondary" style="color:var(--primary)">+${otNum}j lembur</div>` : '';
      const rowCls = a.status === 'Absent' ? ' class="att-row-absent"' : '';
      return `
        <tr${rowCls}>
          <td style="font-size:0.75rem;color:var(--text-muted);font-family:monospace">${erpEsc(a.attendance_id || '-')}</td>
          <td>
            <div class="td-name">
              <div class="table-avatar" style="background:var(--primary-light);color:var(--primary)">${initial}</div>
              <div>
                <div class="td-primary">${erpEsc(a.full_name || '-')}</div>
                <div class="td-secondary">${erpEsc(a.employee_id || '')}</div>
              </div>
            </div>
          </td>
          <td style="font-size:0.8rem">${erpEsc(a.department || '-')}</td>
          <td>
            <div style="font-size:0.82rem;font-weight:500">${formatDateShort(a.date)}</div>
            ${a.day_of_week ? `<div class="td-secondary">${erpEsc(a.day_of_week)}</div>` : ''}
          </td>
          <td>${a.clock_in ? erpEsc(a.clock_in) : '<span style="color:var(--text-muted)">-</span>'}</td>
          <td>${a.clock_out ? erpEsc(a.clock_out) : '<span style="color:var(--text-muted)">-</span>'}</td>
          <td><strong>${wh}</strong>${otBadge}</td>
          <td>${getBadge(a.status)}</td>
          <td style="font-size:0.8rem;color:var(--text-muted)">${erpEsc(a.notes || '-')}</td>
          <td style="text-align:center">
            <div style="display:flex;gap:4px;justify-content:center">
              <button class="btn btn-sm btn-secondary btn-icon" onclick="openEditAttModal(${idx})" title="Edit"><i class="fa-solid fa-pen"></i></button>
              <button class="btn btn-sm btn-danger btn-icon" onclick="deleteAttendance(${idx})" title="Hapus"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  renderPagination('att-pagination-btns', attPage, totalPages, newPage => {
    attPage = newPage;
    renderAttTable();
  });
}

let trendChart = null;
function renderTrendChart() {
  const dateMap = {};
  allAtt.forEach(a => {
    if (!a.date) return;
    if (!dateMap[a.date]) dateMap[a.date] = { present: 0, late: 0, leave: 0, absent: 0 };
    if (a.status === 'Present' || a.status === 'Remote / WFH') dateMap[a.date].present++;
    else if (a.status === 'Late') dateMap[a.date].late++;
    else if (a.status === 'Annual Leave' || a.status === 'Sick Leave') dateMap[a.date].leave++;
    else if (a.status === 'Absent') dateMap[a.date].absent++;
  });
  const sortedDates = Object.keys(dateMap).sort().slice(-14);
  const labels = sortedDates.map(d => new Date(d).toLocaleDateString('id-ID', { day:'numeric', month:'short' }));

  const ctx = document.getElementById('att-trend-chart');
  if (!ctx) return;
  if (trendChart) trendChart.destroy();

  trendChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: 'Hadir / WFH', data: sortedDates.map(d => dateMap[d].present), backgroundColor: '#2563EB', borderRadius: 4 },
        { label: 'Terlambat', data: sortedDates.map(d => dateMap[d].late), backgroundColor: '#FBBF24', borderRadius: 4 },
        { label: 'Cuti / Sakit', data: sortedDates.map(d => dateMap[d].leave), backgroundColor: '#A78BFA', borderRadius: 4 },
        { label: 'Absen', data: sortedDates.map(d => dateMap[d].absent), backgroundColor: '#F87171', borderRadius: 4 },
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'top', labels: { font: { size: 11, family: 'Inter' }, padding: 12, boxWidth: 10 } } },
      scales: {
        x: { stacked: true, grid: { display: false }, ticks: { font: { size: 10, family: 'Inter' }, color: '#94A3B8' } },
        y: { stacked: true, grid: { color: '#F1F5F9' }, ticks: { font: { size: 10, family: 'Inter' }, color: '#94A3B8' }, beginAtZero: true }
      }
    }
  });
}

function nextAttendanceId() {
  let maxNum = 0;
  for (let i = 0; i < allAtt.length; i++) {
    const m = String(allAtt[i].attendance_id || '').match(/(\d+)$/);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return 'ATT-' + String(maxNum + 1).padStart(6, '0');
}

// --- MODAL ADD / EDIT / DELETE ---
function openAddAttModal() {
  document.getElementById('att-modal-title').textContent = 'Tambah Absensi';
  document.getElementById('att-mode').value = 'add';
  document.getElementById('att-idx').value = '';
  document.getElementById('af-att-id').value = nextAttendanceId();
  ['emp-id','name','in','out','notes'].forEach(f => document.getElementById(`af-${f}`).value = '');
  document.getElementById('af-dept').value = '';
  document.getElementById('af-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('af-shift').value = 'Regular (08:00-17:00)';
  document.getElementById('af-hours').value = '8.0';
  document.getElementById('af-overtime').value = '0.0';
  document.getElementById('af-status').value = 'Present';
  document.getElementById('att-modal').classList.add('open');
}

function openEditAttModal(idx) {
  const a = filteredAtt[idx];
  if (!a) return;
  document.getElementById('att-modal-title').textContent = 'Edit Absensi';
  document.getElementById('att-mode').value = 'edit';
  document.getElementById('att-idx').value = idx;
  document.getElementById('af-att-id').value = a.attendance_id || '';
  document.getElementById('af-emp-id').value = a.employee_id || '';
  document.getElementById('af-name').value = a.full_name || '';
  document.getElementById('af-dept').value = a.department || '';
  document.getElementById('af-date').value = a.date || '';
  document.getElementById('af-shift').value = a.shift || 'Regular (08:00-17:00)';
  document.getElementById('af-in').value = a.clock_in || '';
  document.getElementById('af-out').value = a.clock_out || '';
  document.getElementById('af-hours').value = a.work_hours ?? '';
  document.getElementById('af-overtime').value = a.overtime_hours ?? 0;
  document.getElementById('af-status').value = a.status || 'Present';
  document.getElementById('af-notes').value = a.notes || '';
  document.getElementById('att-modal').classList.add('open');
}

function closeAttModal() { document.getElementById('att-modal').classList.remove('open'); }

async function saveAttendance() {
  const mode = document.getElementById('att-mode').value;
  const attId = document.getElementById('af-att-id').value.trim();
  const name = document.getElementById('af-name').value.trim();
  const date = document.getElementById('af-date').value;
  if (!attId) { showToast('ID Absensi harus diisi.', 'error'); return; }
  if (!name) { showToast('Nama karyawan harus diisi.', 'error'); return; }
  if (!date) { showToast('Tanggal harus diisi.', 'error'); return; }

  const dt = new Date(date + 'T00:00:00');
  const dayOfWeek = isNaN(dt.getTime()) ? null : DAYS_EN[dt.getDay()];

  const rawPayload = {
    attendance_id:  attId,
    employee_id:    document.getElementById('af-emp-id').value.trim() || null,
    full_name:      name,
    department:     document.getElementById('af-dept').value || null,
    date:           date,
    day_of_week:    dayOfWeek,
    shift:          document.getElementById('af-shift').value.trim() || 'Regular (08:00-17:00)',
    clock_in:       document.getElementById('af-in').value || null,
    clock_out:      document.getElementById('af-out').value || null,
    work_hours:     Math.max(0, document.getElementById('af-hours').value !== '' ? (parseFloat(document.getElementById('af-hours').value) || 0) : 0),
    overtime_hours: Math.max(0, document.getElementById('af-overtime').value !== '' ? (parseFloat(document.getElementById('af-overtime').value) || 0) : 0),
    status:         document.getElementById('af-status').value,
    notes:          document.getElementById('af-notes').value.trim() || null,
  };
  const payload = mapTablePayload('attendance', rawPayload);

  const btn = document.getElementById('att-save-btn');
  if (btn.disabled) return;
  btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';

  try {
    if (mode === 'add') {
      const { error } = await db.from('attendance').insert([payload]);
      if (error) throw error;
      showToast('Absensi berhasil ditambahkan!', 'success');
    } else {
      const orig = filteredAtt[parseInt(document.getElementById('att-idx').value, 10)];
      const m = attMatchKey(orig);
      const { error } = await db.from('attendance').update(payload).eq(m.col, m.val);
      if (error) throw error;
      showToast('Data absensi berhasil diperbarui!', 'success');
    }
    closeAttModal();
    await loadAttendance();
  } catch (err) {
    console.error(err);
    showToast(safeErrorMessage(err, 'Gagal menyimpan data absensi.'), 'error');
  } finally {
    btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan';
  }
}

async function deleteAttendance(idx) {
  const a = filteredAtt[idx];
  if (!a) return;
  if (!confirm(`Hapus data absensi "${a.full_name}" (${formatDateShort(a.date)})?`)) return;
  try {
    const m = attMatchKey(a);
    const { error } = await db.from('attendance').delete().eq(m.col, m.val);
    if (error) throw error;
    showToast('Data absensi berhasil dihapus.', 'success');
    await loadAttendance();
  } catch (err) {
    showToast(safeErrorMessage(err, 'Gagal menghapus data absensi.'), 'error');
  }
}

document.addEventListener('click', e => {
  if (e.target.id === 'att-modal') closeAttModal();
});

let searchTimer;
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('att-search').addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(applyAttFilters, 300);
  });
});

(async () => {
  const session = await requireAuth();
  if (!session) return;
  await loadAttendance();
})();
