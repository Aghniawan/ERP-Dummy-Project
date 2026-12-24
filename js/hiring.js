// ============================================================
// HIRING.JS
// Sesuai skema erp_hiring.csv terbaru
// ============================================================
let allApplicants = [], filteredApplicants = [];
let hiringPage = 1;
const HIRING_PAGE_SIZE = 12;
let currentView = 'kanban';
let currentDetailIdx = null;

const STATUS_CONFIG = {
  'In Progress':    { badge: 'badge-info',    dot: 'var(--info)'    },
  'Offer Extended': { badge: 'badge-purple',  dot: 'var(--purple)'  },
  'Hired':          { badge: 'badge-success', dot: 'var(--success)' },
  'Rejected':       { badge: 'badge-danger',  dot: 'var(--danger)'  },
  'Withdrawn':      { badge: 'badge-warning', dot: 'var(--warning)' },
  // Fallback skema lama
  'In Review':      { badge: 'badge-info',    dot: 'var(--info)'    },
  'Offered':        { badge: 'badge-purple',  dot: 'var(--purple)'  },
  'Accepted':       { badge: 'badge-success', dot: 'var(--success)' },
};

const DEPT_TAGS = {
  'Finance & Accounting':      { cls: 'badge-info',    label: 'Finance'    },
  'IT & Infrastructure':       { cls: 'badge-primary', label: 'IT & Infra' },
  'Engineering':               { cls: 'badge-primary', label: 'Engineering'},
  'Product':                   { cls: 'badge-purple',  label: 'Product'    },
  'Sales & Marketing':         { cls: 'badge-warning', label: 'Sales & Mkt'},
  'Customer Support':          { cls: 'badge-info',    label: 'Support'    },
  'Operations & Supply Chain': { cls: 'badge-success', label: 'Operations' },
  'Human Resources':           { cls: 'badge-purple',  label: 'HR'         },
};

const hirAppId     = a => a.application_id || a.applicant_id || '';
const hirJob       = a => a.job_title || a.position_applied || '';
const hirEmail     = a => a.candidate_email || a.email || '';
const hirPhone     = a => a.candidate_phone || a.phone_number || '';
const hirDate      = a => a.applied_date || a.application_date || '';
const hirStage     = a => a.stage || a.current_stage || '';
const hirStatus    = a => a.status || a.application_status || '';
const hirRecruiter = a => a.recruiter_name || a.assigned_recruiter || '';

function getBadge(s) {
  const cfg = STATUS_CONFIG[s];
  return `<span class="badge ${cfg ? cfg.badge : 'badge-neutral'}">${erpEsc(s || '-')}</span>`;
}
function hirMatchKey(a) {
  if (a.id !== undefined && a.id !== null) return { col: tableCol('hiring', 'id'), val: a.id };
  return { col: tableCol('hiring', 'application_id'), val: hirAppId(a) };
}

// ============================================================
// LOAD DATA
// ============================================================
async function loadHiring() {
  try {
    allApplicants = await fetchAllRows('hiring', { orderBy: 'applied_date', ascending: false, tieBreaker: 'application_id' });
    filteredApplicants = [...allApplicants];

    const depts = [...new Set(allApplicants.map(a => a.department))].filter(Boolean).sort();
    const sources = [...new Set(allApplicants.map(a => a.source))].filter(Boolean).sort();
    const recruiters = [...new Set(allApplicants.map(hirRecruiter))].filter(Boolean).sort();

    const fillFilter = (id, label, items) => {
      const sel = document.getElementById(id);
      if (!sel) return;
      const prev = sel.value;
      sel.innerHTML = `<option value="">${label}</option>`;
      items.forEach(v => { const o = document.createElement('option'); o.value = v; o.textContent = v; sel.appendChild(o); });
      if (items.includes(prev)) sel.value = prev;
    };
    fillFilter('hiring-dept-filter', 'Semua Departemen', depts);
    fillFilter('hiring-source-filter', 'Semua Sumber', sources);
    fillFilter('hiring-recruiter-filter', 'Semua Rekruter', recruiters);

    applyHiringFilters();
  } catch (err) {
    console.error(err);
    showToast('Gagal memuat data rekrutmen: ' + (err.message || ''), 'error');
    document.getElementById('kanban-board').innerHTML = `<div style="grid-column:span 5"><div class="empty-state"><p>Gagal memuat data rekrutmen.</p></div></div>`;
  }
}

function updateHiringStats(rows) {
  document.getElementById('hs-total').textContent    = rows.length;
  document.getElementById('hs-progress').textContent = rows.filter(a => hirStatus(a) === 'In Progress' || hirStatus(a) === 'In Review').length;
  document.getElementById('hs-offered').textContent  = rows.filter(a => hirStatus(a) === 'Offer Extended' || hirStatus(a) === 'Offered').length;
  document.getElementById('hs-hired').textContent    = rows.filter(a => hirStatus(a) === 'Hired' || hirStatus(a) === 'Accepted').length;
  document.getElementById('hs-rejected').textContent = rows.filter(a => hirStatus(a) === 'Rejected' || hirStatus(a) === 'Withdrawn').length;
}

function applyHiringFilters() {
  const q = document.getElementById('hiring-search').value.toLowerCase().trim();
  const dept = document.getElementById('hiring-dept-filter').value;
  const srcEl = document.getElementById('hiring-source-filter');
  const src = srcEl ? srcEl.value : '';
  const rec = document.getElementById('hiring-recruiter-filter').value;

  filteredApplicants = allApplicants.filter(a => {
    const hay = `${a.candidate_name || ''} ${hirJob(a)} ${hirAppId(a)} ${a.job_requisition_id || ''} ${a.department || ''} ${a.source || ''} ${hirStage(a)} ${hirStatus(a)} ${hirRecruiter(a)}`;
    const matchQ = matchesSearchQuery(hay, q);
    const matchD = !dept || a.department === dept;
    const matchS = !src  || a.source === src;
    const matchR = !rec  || hirRecruiter(a) === rec;
    return matchQ && matchD && matchS && matchR;
  });
  updateHiringStats(filteredApplicants);
  hiringPage = 1;
  renderCurrentView();
}

// ============================================================
// VIEW SWITCH
// ============================================================
function switchView(view) {
  currentView = view;
  document.getElementById('btn-kanban').classList.toggle('active', view === 'kanban');
  document.getElementById('btn-table').classList.toggle('active', view === 'table');
  document.getElementById('kanban-view').classList.toggle('hidden', view !== 'kanban');
  document.getElementById('table-view').classList.toggle('active', view === 'table');
  renderCurrentView();
}

function renderCurrentView() {
  if (currentView === 'kanban') renderKanban();
  else renderHiringTable();
}

// ============================================================
// KANBAN VIEW
// ============================================================
function renderKanban() {
  const columns = [
    { key: 'In Progress',    alt: 'In Review', label: 'In Progress',    dot: 'var(--info)'    },
    { key: 'Offer Extended', alt: 'Offered',   label: 'Offer Extended', dot: 'var(--purple)'  },
    { key: 'Hired',          alt: 'Accepted',  label: 'Hired',          dot: 'var(--success)' },
    { key: 'Rejected',       alt: '',          label: 'Rejected',       dot: 'var(--danger)'  },
    { key: 'Withdrawn',      alt: '',          label: 'Withdrawn',      dot: 'var(--warning)' },
  ];

  const board = document.getElementById('kanban-board');
  board.innerHTML = columns.map(col => {
    const cards = [];
    filteredApplicants.forEach((a, idx) => {
      const st = hirStatus(a);
      if (st === col.key || (col.alt && st === col.alt)) cards.push({ a, idx });
    });
    return `
      <div class="kanban-col">
        <div class="kanban-col-header">
          <div class="kanban-dot" style="background:${col.dot}"></div>
          <span class="kanban-col-title">${col.label}</span>
          <span class="kanban-count">${cards.length}</span>
        </div>
        <div class="kanban-cards">
          ${cards.length === 0
            ? `<div style="text-align:center;padding:24px 0;color:var(--text-muted);font-size:0.8rem">Tidak ada pelamar</div>`
            : cards.map(({ a, idx }) => renderKanbanCard(a, idx)).join('')
          }
        </div>
      </div>
    `;
  }).join('');
}

function shortSal(n) {
  const v = Number(n);
  if (!v) return '';
  return 'Rp ' + (v / 1e6).toFixed(1).replace('.0', '') + ' jt';
}

function renderKanbanCard(a, idx) {
  const deptTag = DEPT_TAGS[a.department] || { cls: 'badge-neutral', label: a.department || 'Umum' };
  const initial = erpEsc((a.candidate_name || 'X')[0].toUpperCase());
  const sal = a.offered_salary_idr || a.expected_salary_idr;
  return `
    <div class="kanban-card" onclick="showDetail(${idx})">
      <div class="kanban-tags">
        <span class="kanban-tag badge ${deptTag.cls}">${erpEsc(deptTag.label)}</span>
        ${hirStage(a) ? `<span class="kanban-tag badge-neutral">${erpEsc(hirStage(a))}</span>` : ''}
      </div>
      <div class="kanban-card-title">${erpEsc(a.candidate_name || '-')}</div>
      <div class="kanban-card-sub">${erpEsc(hirJob(a) || '-')}${a.branch_location ? ' • ' + erpEsc(a.branch_location) : ''}</div>
      <div class="kanban-card-footer">
        <div style="display:flex;align-items:center;gap:6px">
          <div style="width:22px;height:22px;border-radius:6px;background:var(--primary);color:white;display:flex;align-items:center;justify-content:center;font-size:0.65rem;font-weight:700">${initial}</div>
          <span style="font-size:0.72rem;color:var(--text-muted)">${erpEsc(hirRecruiter(a) || '-')}</span>
        </div>
        ${sal ? `<span class="kanban-score">${shortSal(sal)}</span>` : ''}
      </div>
    </div>
  `;
}

// ============================================================
// TABLE VIEW
// ============================================================
function renderHiringTable() {
  const total = filteredApplicants.length;
  const totalPages = Math.max(1, Math.ceil(total / HIRING_PAGE_SIZE));
  if (hiringPage > totalPages) hiringPage = totalPages;
  const start = (hiringPage - 1) * HIRING_PAGE_SIZE;
  const pageData = filteredApplicants.slice(start, start + HIRING_PAGE_SIZE);

  document.getElementById('hiring-count').textContent = `${total} pelamar`;
  document.getElementById('hiring-pagination-info').textContent = total ? `${start + 1}–${Math.min(start + HIRING_PAGE_SIZE, total)} dari ${total}` : '0 dari 0';

  if (!pageData.length) {
    document.getElementById('hiring-tbody').innerHTML = `<tr><td colspan="10"><div class="empty-state" style="padding:32px"><p>Tidak ada pelamar ditemukan.</p></div></td></tr>`;
  } else {
    document.getElementById('hiring-tbody').innerHTML = pageData.map((a, i) => {
      const idx = start + i;
      const initial = erpEsc((a.candidate_name || 'X')[0]);
      return `
        <tr onclick="showDetail(${idx})" style="cursor:pointer">
          <td>
            <div class="td-name">
              <div class="table-avatar" style="background:var(--primary-light);color:var(--primary)">${initial}</div>
              <div>
                <div class="td-primary">${erpEsc(a.candidate_name || '-')}</div>
                <div class="td-secondary">${erpEsc(hirAppId(a))} • ${erpEsc(hirEmail(a))}</div>
              </div>
            </div>
          </td>
          <td>
            <div class="td-primary" style="font-size:0.82rem">${erpEsc(hirJob(a) || '-')}</div>
            ${a.job_requisition_id ? `<div class="td-secondary">${erpEsc(a.job_requisition_id)}</div>` : ''}
          </td>
          <td>
            <div style="font-size:0.8rem">${erpEsc(a.department || '-')}</div>
            ${a.branch_location ? `<div class="td-secondary">${erpEsc(a.branch_location)}</div>` : ''}
          </td>
          <td style="font-size:0.8rem">${erpEsc(a.source || '-')}</td>
          <td style="font-size:0.8rem">${formatDateShort(hirDate(a))}</td>
          <td><span class="badge badge-neutral">${erpEsc(hirStage(a) || '-')}</span></td>
          <td class="text-right" style="font-size:0.82rem;font-weight:600">${formatRupiah(a.expected_salary_idr)}</td>
          <td style="font-size:0.8rem">${erpEsc(hirRecruiter(a) || '-')}</td>
          <td>${getBadge(hirStatus(a))}</td>
          <td style="text-align:center">
            <div style="display:flex;gap:4px;justify-content:center">
              <button class="btn btn-sm btn-secondary btn-icon" onclick="event.stopPropagation();openEditModal(${idx})" title="Edit"><i class="fa-solid fa-pen"></i></button>
              <button class="btn btn-sm btn-danger btn-icon" onclick="event.stopPropagation();deleteApplicant(${idx})" title="Hapus"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  renderPagination('hiring-pagination-btns', hiringPage, totalPages, newPage => {
    hiringPage = newPage;
    renderHiringTable();
  });
}

// ============================================================
// DETAIL MODAL
// ============================================================
function showDetail(idx) {
  const a = filteredApplicants[idx];
  if (!a) return;
  currentDetailIdx = idx;
  const initial = erpEsc((a.candidate_name || 'X')[0].toUpperCase());

  document.getElementById('hiring-detail-body').innerHTML = `
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px;padding-bottom:16px;border-bottom:1px solid var(--border)">
      <div class="user-avatar" style="width:52px;height:52px;font-size:1.3rem;background:var(--primary)">${initial}</div>
      <div style="flex:1">
        <div style="font-size:1.1rem;font-weight:700">${erpEsc(a.candidate_name)}</div>
        <div style="color:var(--text-muted);font-size:0.84rem">${erpEsc(hirJob(a) || '-')} ${a.branch_location ? '• ' + erpEsc(a.branch_location) : ''}</div>
        <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
          ${getBadge(hirStatus(a))}
          <span class="badge badge-neutral">${erpEsc(hirStage(a) || '-')}</span>
        </div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
      ${[
        ['Application ID', hirAppId(a)],
        ['Job Requisition', a.job_requisition_id],
        ['Email', hirEmail(a)],
        ['Telepon', hirPhone(a)],
        ['Departemen', a.department],
        ['Sumber Lamaran', a.source],
        ['Rekruter', hirRecruiter(a)],
        ['Tanggal Melamar', formatDate(hirDate(a))],
        ['Tanggal Interview', formatDate(a.interview_date)],
        ['Tanggal Offer / Hire', (a.offer_date || a.hire_date) ? `${formatDateShort(a.offer_date)} / ${formatDateShort(a.hire_date)}` : '-'],
        ['Ekspektasi Gaji', formatRupiah(a.expected_salary_idr)],
        ['Gaji Ditawarkan', a.offered_salary_idr ? formatRupiah(a.offered_salary_idr) : '-'],
        ['Hired Employee ID', a.hired_employee_id],
      ].map(([l, v]) => `
        <div>
          <div style="font-size:0.72rem;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--text-muted);margin-bottom:3px">${erpEsc(l)}</div>
          <div style="font-size:0.84rem;font-weight:500">${erpEsc(v || '-')}</div>
        </div>
      `).join('')}
    </div>
  `;
  document.getElementById('hiring-detail-modal').classList.add('open');
}

function closeDetailModal() {
  document.getElementById('hiring-detail-modal').classList.remove('open');
  currentDetailIdx = null;
}

function editFromDetail() {
  const idx = currentDetailIdx;
  closeDetailModal();
  if (idx !== null) openEditModal(idx);
}
function deleteFromDetail() {
  const idx = currentDetailIdx;
  closeDetailModal();
  if (idx !== null) deleteApplicant(idx);
}

// ============================================================
// ADD / EDIT MODAL
// ============================================================
function nextApplicationId() {
  const nums = allApplicants.map(a => {
    const m = String(hirAppId(a)).match(/(\d+)$/);
    return m ? parseInt(m[1], 10) : 0;
  });
  return `APP-${new Date().getFullYear()}-${String(Math.max(0, ...nums) + 1).padStart(4, '0')}`;
}

function openAddApplicantModal() {
  document.getElementById('hiring-modal-title').textContent = 'Tambah Pelamar';
  document.getElementById('hm-mode').value = 'add';
  document.getElementById('hm-idx').value = '';
  document.getElementById('hf-app-id').value = nextApplicationId();
  ['req-id','name','position','email','phone','recruiter','interview-date','offer-date','hire-date','hired-emp','expected-sal','offered-sal'].forEach(f => {
    const el = document.getElementById(`hf-${f}`);
    if (el) el.value = '';
  });
  document.getElementById('hf-department').value = '';
  document.getElementById('hf-branch').value = 'Jakarta HQ';
  document.getElementById('hf-source').value = 'LinkedIn';
  document.getElementById('hf-stage').value = 'Application Review';
  document.getElementById('hf-status').value = 'In Progress';
  document.getElementById('hf-applied-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('hiring-modal').classList.add('open');
}

function openEditModal(idx) {
  const a = filteredApplicants[idx];
  if (!a) return;
  document.getElementById('hiring-modal-title').textContent = 'Edit Pelamar';
  document.getElementById('hm-mode').value = 'edit';
  document.getElementById('hm-idx').value = idx;
  document.getElementById('hf-app-id').value = hirAppId(a);
  document.getElementById('hf-req-id').value = a.job_requisition_id || '';
  document.getElementById('hf-name').value = a.candidate_name || '';
  document.getElementById('hf-position').value = hirJob(a);
  document.getElementById('hf-email').value = hirEmail(a);
  document.getElementById('hf-phone').value = hirPhone(a);
  document.getElementById('hf-department').value = a.department || '';
  document.getElementById('hf-branch').value = a.branch_location || 'Jakarta HQ';
  document.getElementById('hf-source').value = a.source || 'LinkedIn';
  document.getElementById('hf-recruiter').value = hirRecruiter(a);
  document.getElementById('hf-stage').value = hirStage(a) || 'Application Review';
  document.getElementById('hf-status').value = hirStatus(a) || 'In Progress';
  document.getElementById('hf-applied-date').value = hirDate(a);
  document.getElementById('hf-interview-date').value = a.interview_date || '';
  document.getElementById('hf-offer-date').value = a.offer_date || '';
  document.getElementById('hf-hire-date').value = a.hire_date || '';
  document.getElementById('hf-hired-emp').value = a.hired_employee_id || '';
  document.getElementById('hf-expected-sal').value = a.expected_salary_idr ?? '';
  document.getElementById('hf-offered-sal').value = a.offered_salary_idr ?? '';
  document.getElementById('hiring-modal').classList.add('open');
}

function closeHiringModal() { document.getElementById('hiring-modal').classList.remove('open'); }

async function saveApplicant() {
  const mode = document.getElementById('hm-mode').value;
  const appId = document.getElementById('hf-app-id').value.trim();
  const name  = document.getElementById('hf-name').value.trim();
  const pos   = document.getElementById('hf-position').value.trim();
  if (!appId) { showToast('Application ID harus diisi.', 'error'); return; }
  if (!name)  { showToast('Nama kandidat harus diisi.', 'error'); return; }
  if (!pos)   { showToast('Posisi dilamar harus diisi.', 'error'); return; }

  const expSal = document.getElementById('hf-expected-sal').value;
  const offSal = document.getElementById('hf-offered-sal').value;

  const rawPayload = {
    application_id:      appId,
    job_requisition_id:  document.getElementById('hf-req-id').value.trim() || null,
    candidate_name:      name,
    job_title:           pos,
    candidate_email:     document.getElementById('hf-email').value.trim() || null,
    candidate_phone:     document.getElementById('hf-phone').value.trim() || null,
    department:          document.getElementById('hf-department').value || null,
    branch_location:     document.getElementById('hf-branch').value || null,
    source:              document.getElementById('hf-source').value || null,
    recruiter_name:      document.getElementById('hf-recruiter').value.trim() || null,
    stage:               document.getElementById('hf-stage').value,
    status:              document.getElementById('hf-status').value,
    applied_date:        document.getElementById('hf-applied-date').value || null,
    interview_date:      document.getElementById('hf-interview-date').value || null,
    offer_date:          document.getElementById('hf-offer-date').value || null,
    hire_date:           document.getElementById('hf-hire-date').value || null,
    hired_employee_id:   document.getElementById('hf-hired-emp').value.trim() || null,
    expected_salary_idr: expSal !== '' ? Math.max(0, parseInt(expSal, 10) || 0) : null,
    offered_salary_idr:  offSal !== '' ? Math.max(0, parseInt(offSal, 10) || 0) : null,
  };
  const payload = mapTablePayload('hiring', rawPayload);

  const btn = document.getElementById('hm-save-btn');
  if (btn.disabled) return;
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';

  try {
    if (mode === 'add') {
      const { error } = await db.from('hiring').insert([payload]);
      if (error) throw error;
      showToast('Pelamar berhasil ditambahkan!', 'success');
    } else {
      const orig = filteredApplicants[parseInt(document.getElementById('hm-idx').value, 10)];
      const m = hirMatchKey(orig);
      const { error } = await db.from('hiring').update(payload).eq(m.col, m.val);
      if (error) throw error;
      showToast('Data pelamar berhasil diperbarui!', 'success');
    }
    closeHiringModal();
    await loadHiring();
  } catch (err) {
    console.error(err);
    showToast(safeErrorMessage(err, 'Gagal menyimpan data pelamar.'), 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan';
  }
}

async function deleteApplicant(idx) {
  const a = filteredApplicants[idx];
  if (!a) return;
  if (!confirm(`Hapus pelamar "${a.candidate_name}" (${hirAppId(a)})?`)) return;
  try {
    const m = hirMatchKey(a);
    const { error } = await db.from('hiring').delete().eq(m.col, m.val);
    if (error) throw error;
    showToast('Pelamar berhasil dihapus.', 'success');
    await loadHiring();
  } catch (err) {
    showToast(safeErrorMessage(err, 'Gagal menghapus data pelamar.'), 'error');
  }
}

document.addEventListener('click', e => {
  if (e.target.id === 'hiring-modal') closeHiringModal();
  if (e.target.id === 'hiring-detail-modal') closeDetailModal();
});

let hiringSearchTimer;
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('hiring-search').addEventListener('input', () => {
    clearTimeout(hiringSearchTimer);
    hiringSearchTimer = setTimeout(applyHiringFilters, 300);
  });
});

(async () => {
  const session = await requireAuth();
  if (!session) return;
  await loadHiring();
})();
