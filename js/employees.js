// ============================================================
// EMPLOYEES.JS
// Sesuai skema erp_employees.csv terbaru
// ============================================================
let allEmployees = [];
let filteredEmployees = [];
let currentPage = 1;
const PAGE_SIZE = 12;

const STATUS_BADGE = {
  'Active': 'badge-success', 'Inactive': 'badge-danger',
  'Permanent': 'badge-success', 'Probation': 'badge-warning', 'Contract': 'badge-info',
};
function getBadge(status) {
  return `<span class="badge ${STATUS_BADGE[status] || 'badge-neutral'}">${erpEsc(status || '-')}</span>`;
}
function empBranch(e) { return e.branch_location || e.branch_office || ''; }
function empPhone(e) { return e.phone || e.phone_number || ''; }
function empHireDate(e) { return e.hire_date || e.join_date || ''; }
function empMatchKey(e) {
  if (e.id !== undefined && e.id !== null) return { col: tableCol('employees', 'id'), val: e.id };
  return { col: tableCol('employees', 'employee_id'), val: e.employee_id };
}

async function loadEmployees() {
  try {
    allEmployees = await fetchAllRows('employees', { orderBy: 'employee_id', ascending: true });
    filteredEmployees = [...allEmployees];

    const depts = [...new Set(allEmployees.map(e => e.department))].filter(Boolean).sort();
    const branches = [...new Set(allEmployees.map(empBranch))].filter(Boolean).sort();
    document.getElementById('s-total').textContent = allEmployees.length;
    document.getElementById('s-active').textContent = allEmployees.filter(e => e.status === 'Active').length;
    document.getElementById('s-dept').textContent = depts.length;
    document.getElementById('s-branch').textContent = branches.length;

    const deptSel = document.getElementById('filter-dept');
    const prevDept = deptSel.value;
    deptSel.innerHTML = '<option value="">Semua Departemen</option>';
    depts.forEach(d => {
      const opt = document.createElement('option');
      opt.value = d; opt.textContent = d;
      deptSel.appendChild(opt);
    });
    if (depts.includes(prevDept)) deptSel.value = prevDept;

    const branchSel = document.getElementById('filter-branch');
    if (branchSel) {
      const prevBranch = branchSel.value;
      branchSel.innerHTML = '<option value="">Semua Cabang</option>';
      branches.forEach(b => {
        const opt = document.createElement('option');
        opt.value = b; opt.textContent = b;
        branchSel.appendChild(opt);
      });
      if (branches.includes(prevBranch)) branchSel.value = prevBranch;
    }

    applyFilters();
  } catch (err) {
    console.error(err);
    showToast('Gagal memuat data karyawan: ' + (err.message || ''), 'error');
    document.getElementById('emp-tbody').innerHTML = `<tr><td colspan="9"><div class="empty-state"><p>Gagal memuat data. Periksa koneksi / RLS Supabase.</p></div></td></tr>`;
  }
}

function applyFilters() {
  const q = document.getElementById('search-input').value.toLowerCase().trim();
  const dept = document.getElementById('filter-dept').value;
  const branchEl = document.getElementById('filter-branch');
  const branch = branchEl ? branchEl.value : '';
  const type = document.getElementById('filter-type').value;
  const status = document.getElementById('filter-status').value;

  filteredEmployees = allEmployees.filter(e => {
    const hay = `${e.full_name || ''} ${e.employee_id || ''} ${e.email || ''} ${e.job_title || ''} ${e.department || ''} ${empBranch(e)} ${e.status || ''} ${e.employment_type || ''}`;
    const matchQ = matchesSearchQuery(hay, q);
    const matchDept = !dept || e.department === dept;
    const matchBranch = !branch || empBranch(e) === branch;
    const matchType = !type || e.employment_type === type;
    const matchStatus = !status || e.status === status;
    return matchQ && matchDept && matchBranch && matchType && matchStatus;
  });
  currentPage = 1;
  renderTable();
}

function renderTable() {
  const total = filteredEmployees.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (currentPage > totalPages) currentPage = totalPages;
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageData = filteredEmployees.slice(start, start + PAGE_SIZE);

  document.getElementById('emp-count').textContent = `${total} karyawan`;
  document.getElementById('pagination-info').textContent = total ? `${start + 1}–${Math.min(start + PAGE_SIZE, total)} dari ${total}` : '0 dari 0';

  if (!pageData.length) {
    document.getElementById('emp-tbody').innerHTML = `<tr><td colspan="9"><div class="empty-state" style="padding:32px"><i class="fa-solid fa-users" style="font-size:2rem;margin-bottom:12px;color:var(--text-muted)"></i><p>Tidak ada karyawan ditemukan.</p></div></td></tr>`;
  } else {
    document.getElementById('emp-tbody').innerHTML = pageData.map((e, i) => {
      const idx = start + i;
      const initial = erpEsc((e.full_name || 'X')[0].toUpperCase());
      const colors = ['#2563EB','#7C3AED','#16A34A','#D97706','#DC2626','#0891B2'];
      const colorIdx = e.full_name ? e.full_name.charCodeAt(0) % colors.length : 0;
      return `
        <tr onclick="showDetail(${idx})" style="cursor:pointer">
          <td>
            <div class="td-name">
              <div class="table-avatar" style="background:${colors[colorIdx]};color:white">${initial}</div>
              <div>
                <div class="td-primary">${erpEsc(e.full_name || '-')}</div>
                <div class="td-secondary">${erpEsc(e.employee_id || '')} • ${erpEsc(e.email || '')}</div>
              </div>
            </div>
          </td>
          <td><span style="font-size:0.8rem">${erpEsc(e.department || '-')}</span></td>
          <td><span style="font-size:0.8rem">${erpEsc(e.job_title || '-')}</span></td>
          <td>${getBadge(e.employment_type)}</td>
          <td><span style="font-size:0.8rem">${erpEsc(empBranch(e) || '-')}</span></td>
          <td><span style="font-size:0.8rem">${formatDateShort(empHireDate(e))}</span></td>
          <td class="text-right"><span style="font-weight:600;font-size:0.82rem">${formatRupiah(e.base_salary_idr)}</span></td>
          <td>${getBadge(e.status)}</td>
          <td style="text-align:center">
            <div style="display:flex;gap:4px;justify-content:center">
              <button class="btn btn-sm btn-secondary btn-icon" onclick="event.stopPropagation();showDetail(${idx})" title="Detail"><i class="fa-solid fa-eye"></i></button>
              <button class="btn btn-sm btn-secondary btn-icon" onclick="event.stopPropagation();openEditModal(${idx})" title="Edit"><i class="fa-solid fa-pen"></i></button>
              <button class="btn btn-sm btn-danger btn-icon" onclick="event.stopPropagation();deleteEmployee(${idx})" title="Hapus"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  renderPagination('pagination-btns', currentPage, totalPages, newPage => {
    currentPage = newPage;
    renderTable();
  });
}

function nextEmployeeId() {
  const nums = allEmployees.map(e => {
    const m = String(e.employee_id || '').match(/(\d+)$/);
    return m ? parseInt(m[1], 10) : 0;
  });
  return 'EMP-' + String(Math.max(0, ...nums) + 1).padStart(4, '0');
}

// --- MODAL ADD / EDIT ---
function openAddModal() {
  document.getElementById('modal-title').textContent = 'Tambah Karyawan';
  document.getElementById('modal-mode').value = 'add';
  document.getElementById('modal-emp-idx').value = '';
  document.getElementById('f-employee-id').value = nextEmployeeId();
  ['full-name','email','phone','job-title','manager-id','salary','bank-acc','npwp'].forEach(f => {
    const el = document.getElementById(`f-${f}`);
    if (el) el.value = '';
  });
  document.getElementById('f-gender').value = 'Male';
  document.getElementById('f-department').value = '';
  document.getElementById('f-employment-type').value = 'Permanent';
  document.getElementById('f-branch').value = 'Jakarta HQ';
  document.getElementById('f-status').value = 'Active';
  document.getElementById('f-bank-name').value = 'BCA';
  document.getElementById('f-hire-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('emp-modal').classList.add('open');
}

function openEditModal(idx) {
  const e = filteredEmployees[idx];
  if (!e) return;
  document.getElementById('modal-title').textContent = 'Edit Karyawan';
  document.getElementById('modal-mode').value = 'edit';
  document.getElementById('modal-emp-idx').value = idx;
  document.getElementById('f-employee-id').value = e.employee_id || '';
  document.getElementById('f-full-name').value = e.full_name || '';
  document.getElementById('f-gender').value = e.gender || 'Male';
  document.getElementById('f-email').value = e.email || '';
  document.getElementById('f-phone').value = empPhone(e);
  document.getElementById('f-department').value = e.department || '';
  document.getElementById('f-job-title').value = e.job_title || '';
  document.getElementById('f-employment-type').value = e.employment_type || 'Permanent';
  document.getElementById('f-branch').value = empBranch(e) || 'Jakarta HQ';
  document.getElementById('f-hire-date').value = empHireDate(e);
  document.getElementById('f-status').value = e.status || 'Active';
  document.getElementById('f-manager-id').value = e.manager_id || '';
  document.getElementById('f-salary').value = e.base_salary_idr ?? '';
  document.getElementById('f-bank-name').value = e.bank_name || '';
  document.getElementById('f-bank-acc').value = e.bank_account_number || '';
  document.getElementById('f-npwp').value = e.tax_id_npwp || '';
  document.getElementById('emp-modal').classList.add('open');
}

function closeModal() { document.getElementById('emp-modal').classList.remove('open'); }

async function saveEmployee() {
  const mode = document.getElementById('modal-mode').value;
  const empId = document.getElementById('f-employee-id').value.trim();
  const fullName = document.getElementById('f-full-name').value.trim();
  const dept = document.getElementById('f-department').value;
  if (!empId) { showToast('Employee ID harus diisi.', 'error'); return; }
  if (!fullName) { showToast('Nama lengkap harus diisi.', 'error'); return; }
  if (!dept) { showToast('Departemen harus dipilih.', 'error'); return; }

  const emailVal = document.getElementById('f-email').value.trim();
  if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
    showToast('Format email karyawan tidak valid.', 'error');
    return;
  }
  const salaryVal = parseInt(document.getElementById('f-salary').value, 10) || 0;
  if (salaryVal < 0) {
    showToast('Gaji pokok tidak boleh bernilai negatif.', 'error');
    return;
  }

  const rawPayload = {
    employee_id: empId,
    full_name: fullName,
    gender: document.getElementById('f-gender').value || null,
    email: emailVal || null,
    phone: document.getElementById('f-phone').value.trim() || null,
    department: dept,
    job_title: document.getElementById('f-job-title').value.trim() || null,
    employment_type: document.getElementById('f-employment-type').value,
    branch_location: document.getElementById('f-branch').value,
    hire_date: document.getElementById('f-hire-date').value || null,
    status: document.getElementById('f-status').value,
    manager_id: document.getElementById('f-manager-id').value.trim() || null,
    base_salary_idr: salaryVal,
    bank_name: document.getElementById('f-bank-name').value || null,
    bank_account_number: document.getElementById('f-bank-acc').value.trim() || null,
    tax_id_npwp: document.getElementById('f-npwp').value.trim() || null,
  };
  const payload = mapTablePayload('employees', rawPayload);

  const btn = document.getElementById('btn-save');
  if (btn.disabled) return;
  btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';

  try {
    if (mode === 'add') {
      const { error } = await db.from('employees').insert([payload]);
      if (error) throw error;
      if (typeof appendAuditLog === 'function') appendAuditLog('Employees', 'Tambah Karyawan', `${empId} — ${fullName}`);
      showToast('Karyawan berhasil ditambahkan!', 'success');
    } else {
      const orig = filteredEmployees[parseInt(document.getElementById('modal-emp-idx').value, 10)];
      const m = empMatchKey(orig);
      const { error } = await db.from('employees').update(payload).eq(m.col, m.val);
      if (error) throw error;
      if (typeof appendAuditLog === 'function') appendAuditLog('Employees', 'Perbarui Karyawan', `${empId} — ${fullName}`);
      showToast('Data karyawan berhasil diperbarui!', 'success');
    }
    closeModal();
    await loadEmployees();
  } catch (err) {
    console.error(err);
    showToast(safeErrorMessage(err, 'Gagal menyimpan data karyawan.'), 'error');
  } finally {
    btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan';
  }
}

async function deleteEmployee(idx) {
  const emp = filteredEmployees[idx];
  if (!emp) return;
  if (!confirm(`Hapus karyawan "${emp.full_name}" (${emp.employee_id})? Tindakan ini tidak bisa dibatalkan.`)) return;
  try {
    const m = empMatchKey(emp);
    const { error } = await db.from('employees').delete().eq(m.col, m.val);
    if (error) throw error;
    if (typeof appendAuditLog === 'function') appendAuditLog('Employees', 'Hapus Karyawan', `${emp.employee_id} — ${emp.full_name}`);
    showToast('Karyawan berhasil dihapus.', 'success');
    await loadEmployees();
  } catch (err) {
    showToast(safeErrorMessage(err, 'Gagal menghapus data karyawan.'), 'error');
  }
}

function showDetail(idx) {
  const e = filteredEmployees[idx];
  if (!e) return;
  const initial = erpEsc((e.full_name || 'X')[0].toUpperCase());
  document.getElementById('detail-modal-body').innerHTML = `
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px;padding-bottom:16px;border-bottom:1px solid var(--border)">
      <div class="user-avatar" style="width:52px;height:52px;font-size:1.3rem;background:var(--primary)">${initial}</div>
      <div>
        <div style="font-size:1.1rem;font-weight:700">${erpEsc(e.full_name)}</div>
        <div style="color:var(--text-muted);font-size:0.84rem">${erpEsc(e.job_title || '-')} • ${erpEsc(e.department || '-')}</div>
        <div style="margin-top:6px;display:flex;gap:6px">${getBadge(e.status)} ${getBadge(e.employment_type)}</div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
      ${[
        ['Employee ID', e.employee_id],
        ['Gender', e.gender],
        ['Email', e.email],
        ['Telepon', empPhone(e)],
        ['Lokasi Cabang', empBranch(e)],
        ['Tanggal Masuk', formatDate(empHireDate(e))],
        ['Manager ID', e.manager_id],
        ['Gaji Pokok', formatRupiah(e.base_salary_idr)],
        ['Bank & Rekening', e.bank_name ? `${e.bank_name} • ${e.bank_account_number || '-'}` : '-'],
        ['NPWP', e.tax_id_npwp],
      ].map(([l,v]) => `
        <div>
          <div style="font-size:0.72rem;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--text-muted);margin-bottom:3px">${erpEsc(l)}</div>
          <div style="font-size:0.84rem;font-weight:500">${erpEsc(v || '-')}</div>
        </div>
      `).join('')}
    </div>
  `;
  document.getElementById('detail-modal').classList.add('open');
}
function closeDetailModal() { document.getElementById('detail-modal').classList.remove('open'); }

let searchTimer;
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('search-input').addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(applyFilters, 300);
  });
});

document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    closeModal(); closeDetailModal();
  }
});

(async () => {
  const session = await requireAuth();
  if (!session) return;
  await loadEmployees();
})();
