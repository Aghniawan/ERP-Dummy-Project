// ============================================================
// TASKS.JS - Manajemen Tugas Lintas Modul ERP (tabel: tasks)
// Mendukung tampilan Tabel + Kanban, pencarian, filter, pagination, dan CRUD
// ============================================================

const TSK_PAGE_SIZE = 25;

const TSK_BADGES = {
  // Status
  'To Do':       'badge-neutral',
  'In Progress': 'badge-info',
  'In Review':   'badge-purple',
  'Blocked':     'badge-danger',
  'Completed':   'badge-success',
  'Cancelled':   'badge-warning',
  // Priority
  'Urgent':      'badge-danger',
  'High':        'badge-warning',
  'Medium':      'badge-info',
  'Low':         'badge-success',
  // Overdue
  'Yes':         'badge-danger',
  'No':          'badge-success',
};

const TSK_STATUSES = ['To Do', 'In Progress', 'In Review', 'Blocked', 'Completed', 'Cancelled'];
const TSK_PRIORITIES = ['Urgent', 'High', 'Medium', 'Low'];
const TSK_MODULES = [
  'CRM & Support', 'Finance & Accounting', 'HR & General Affairs', 'Inventory',
  'IT & System Ops', 'Purchasing', 'Risk & Compliance', 'Sales', 'Shipments & Logistics',
];
const TSK_TYPES = [
  'Operational', 'Follow-Up', 'Audit & Review', 'Approval',
  'Investigation', 'Maintenance', 'Onboarding & Admin',
];
const TSK_BRANCHES = ['Jakarta HQ', 'Bandung Office', 'Surabaya Branch', 'Medan Branch', 'Tangerang Hub'];
const TSK_DEPTS = [
  'Customer Support', 'Finance & Accounting', 'Human Resources', 'IT & Engineering',
  'Logistics & Warehouse', 'Purchasing & Inventory', 'Risk & Compliance', 'Sales',
];

const TSK_FILTERS = [
  { key: 'task_status', label: 'Semua Status' },
  { key: 'priority',    label: 'Semua Prioritas' },
  { key: 'erp_module',  label: 'Semua Modul' },
  { key: 'is_overdue',  label: 'Overdue?' },
];

const TSK_SEARCH_FIELDS = [
  'task_id', 'task_code', 'task_title', 'task_description', 'erp_module', 'task_type',
  'project_or_board', 'branch_location', 'department', 'linked_reference_id',
  'assignee_name', 'assignee_employee_id', 'tags',
];

const TSK_STATE = {
  rows: [],
  filtered: [],
  view: 'table',
  search: '',
  filters: {},
  page: 1,
  kanbanLimit: 25,
  detailRow: null,
  editingRow: null,
  deletingRow: null,
};

function tskEsc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function tskBadge(val, labelOverride) {
  const txt = labelOverride ?? val ?? '-';
  return `<span class="badge ${TSK_BADGES[val] || 'badge-neutral'}">${tskEsc(txt)}</span>`;
}
function tskNum(v) { return Number(v) || 0; }
function tskTagsHtml(raw) {
  const list = String(raw || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!list.length) return '<span class="text-muted">-</span>';
  return list.map(t => `<span class="tsk-tag">#${tskEsc(t)}</span>`).join('');
}

// ============================================================
// LOAD DATA
// ============================================================
async function loadTasks() {
  const tbody = document.getElementById('tsk-tbody');
  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="10"><div class="empty-state" style="padding:36px"><i class="fa-solid fa-spinner fa-spin" style="font-size:1.6rem;margin-bottom:10px"></i><p>Memuat data Tasks dari Supabase...</p></div></td></tr>`;
  }
  try {
    TSK_STATE.rows = await fetchAllRows('tasks', { orderBy: 'created_date', ascending: false, tieBreaker: 'task_id' });
    renderSummary();
    renderFilterControls();
    renderTableHeader();
    applyTasksFilters();
  } catch (err) {
    console.error('Gagal memuat tasks:', err);
    showToast(`Gagal memuat Tasks: ${err.message}`, 'error');
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="10"><div class="empty-state" style="padding:36px"><i class="fa-solid fa-triangle-exclamation" style="font-size:1.8rem;color:var(--danger);margin-bottom:8px"></i><p>Gagal memuat data: ${tskEsc(err.message)}</p></div></td></tr>`;
    }
  }
}

function renderSummary() {
  const rows = TSK_STATE.rows;
  const completed = rows.filter(r => r.task_status === 'Completed').length;
  const active = rows.filter(r => ['To Do', 'In Progress', 'In Review'].includes(r.task_status)).length;
  const overdue = rows.filter(r => r.is_overdue === 'Yes').length;
  const donePct = rows.length ? Math.round((completed / rows.length) * 100) : 0;

  const cards = [
    { label: 'Total Tasks',                icon: 'fa-list-check',          value: rows.length.toLocaleString('id-ID') },
    { label: 'Aktif / In Progress',        icon: 'fa-spinner',             value: active.toLocaleString('id-ID') },
    { label: `Selesai (${donePct}%)`,      icon: 'fa-circle-check',        value: completed.toLocaleString('id-ID') },
    { label: 'Terlambat (Overdue)',        icon: 'fa-triangle-exclamation', value: overdue.toLocaleString('id-ID') },
  ];

  document.getElementById('tsk-summary').innerHTML = cards.map(c => `
    <div class="card stat-card">
      <div class="card-title"><i class="fa-solid ${c.icon}"></i> ${tskEsc(c.label)}</div>
      <div class="stat-value">${tskEsc(c.value)}</div>
    </div>
  `).join('');
}

function renderFilterControls() {
  const wrap = document.getElementById('tsk-filters');
  wrap.innerHTML = TSK_FILTERS.map(f => {
    const vals = [...new Set(TSK_STATE.rows.map(r => r[f.key]).filter(v => v !== null && v !== undefined && v !== ''))].sort();
    const cur = TSK_STATE.filters[f.key] || '';
    return `
      <select class="filter-select" data-tsk-filter="${f.key}" aria-label="${tskEsc(f.label)}">
        <option value="">${tskEsc(f.label)}</option>
        ${vals.map(v => `<option value="${tskEsc(v)}" ${cur === String(v) ? 'selected' : ''}>${tskEsc(v)}</option>`).join('')}
      </select>
    `;
  }).join('');

  wrap.querySelectorAll('[data-tsk-filter]').forEach(sel => {
    sel.addEventListener('change', () => {
      TSK_STATE.filters[sel.dataset.tskFilter] = sel.value;
      TSK_STATE.page = 1;
      applyTasksFilters();
    });
  });
}

function renderTableHeader() {
  document.getElementById('tsk-thead').innerHTML = `
    <tr>
      <th>Tugas</th>
      <th>Modul &amp; Papan</th>
      <th>Assignee &amp; Cabang</th>
      <th>Prioritas</th>
      <th>Tenggat</th>
      <th>Progres</th>
      <th>Overdue</th>
      <th>Status</th>
      <th style="width:104px;text-align:center">Aksi</th>
    </tr>
  `;
}

function applyTasksFilters() {
  const q = TSK_STATE.search.trim().toLowerCase();
  const filtered = TSK_STATE.rows.filter(r => {
    for (const [fk, fv] of Object.entries(TSK_STATE.filters)) {
      if (fv && String(r[fk] ?? '') !== fv) return false;
    }
    if (q) {
      const hay = TSK_SEARCH_FIELDS.map(k => String(r[k] ?? '')).join(' ');
      if (!matchesSearchQuery(hay, q)) return false;
    }
    return true;
  });

  TSK_STATE.filtered = filtered;
  document.getElementById('tsk-count').textContent = `${filtered.length.toLocaleString('id-ID')} tugas`;

  if (TSK_STATE.view === 'kanban') renderKanbanView();
  else renderTableView();
}

// ============================================================
// TABLE VIEW
// ============================================================
function renderTableView() {
  const filtered = TSK_STATE.filtered;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / TSK_PAGE_SIZE));
  if (TSK_STATE.page > totalPages) TSK_STATE.page = totalPages;

  const start = (TSK_STATE.page - 1) * TSK_PAGE_SIZE;
  const pageRows = filtered.slice(start, start + TSK_PAGE_SIZE);

  document.getElementById('tsk-pageinfo').textContent = total
    ? `Menampilkan ${(start + 1).toLocaleString('id-ID')}–${Math.min(start + TSK_PAGE_SIZE, total).toLocaleString('id-ID')} dari ${total.toLocaleString('id-ID')} tugas`
    : '0 tugas';

  const tbody = document.getElementById('tsk-tbody');
  if (!pageRows.length) {
    tbody.innerHTML = `<tr><td colspan="9"><div class="empty-state" style="padding:36px"><i class="fa-solid fa-list-check" style="font-size:2rem;margin-bottom:8px;color:var(--text-muted)"></i><p>Tidak ada tugas ditemukan.</p></div></td></tr>`;
  } else {
    tbody.innerHTML = pageRows.map((r, idx) => {
      const gIdx = start + idx;
      return `
        <tr>
          <td>
            <div class="td-primary" style="max-width:260px;white-space:normal">${tskEsc(r.task_title)}</div>
            <div class="td-secondary">${tskEsc(r.task_id)} • ${tskEsc(r.task_code || '-')}</div>
          </td>
          <td>
            <div>${tskEsc(r.erp_module)}</div>
            <div class="td-secondary">${tskEsc(r.project_or_board || r.task_type || '-')}</div>
          </td>
          <td>
            <div class="td-primary">${tskEsc(r.assignee_name || '-')}</div>
            <div class="td-secondary">${tskEsc(r.branch_location || '-')} • ${tskEsc(r.department || '-')}</div>
          </td>
          <td>${tskBadge(r.priority)}</td>
          <td style="white-space:nowrap">
            <div>${formatDateShort(r.due_date)}</div>
            <div class="td-secondary">${tskNum(r.actual_hours)}/${tskNum(r.estimated_hours)} jam</div>
          </td>
          <td>
            <div class="crm-prob-wrap">
              <div class="crm-prob-bar"><span style="width:${Math.min(100, tskNum(r.progress_pct))}%"></span></div>
              <span>${tskNum(r.progress_pct)}%</span>
            </div>
          </td>
          <td>${tskBadge(r.is_overdue, r.is_overdue === 'Yes' ? 'Overdue' : 'On Time')}</td>
          <td>${tskBadge(r.task_status)}</td>
          <td style="text-align:center">
            <div class="crm-row-actions">
              <button type="button" class="crm-act-btn" data-tsk-view="${gIdx}" title="Lihat Detail"><i class="fa-solid fa-eye"></i></button>
              <button type="button" class="crm-act-btn" data-tsk-edit="${gIdx}" title="Edit"><i class="fa-solid fa-pen"></i></button>
              <button type="button" class="crm-act-btn danger" data-tsk-del="${gIdx}" title="Hapus"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-tsk-view]').forEach(b => b.addEventListener('click', () => openDetailModal(TSK_STATE.filtered[Number(b.dataset.tskView)])));
    tbody.querySelectorAll('[data-tsk-edit]').forEach(b => b.addEventListener('click', () => openFormModal(TSK_STATE.filtered[Number(b.dataset.tskEdit)])));
    tbody.querySelectorAll('[data-tsk-del]').forEach(b => b.addEventListener('click', () => openDeleteModal(TSK_STATE.filtered[Number(b.dataset.tskDel)])));
  }

  renderPagination('tsk-pagebtns', TSK_STATE.page, totalPages, (nextPage) => {
    TSK_STATE.page = nextPage;
    renderTableView();
  });
}

// ============================================================
// KANBAN VIEW
// ============================================================
function renderKanbanView() {
  const cols = [
    { key: 'To Do',       dot: '#64748B' },
    { key: 'In Progress', dot: '#2563EB' },
    { key: 'In Review',   dot: '#7C3AED' },
    { key: 'Blocked',     dot: '#DC2626' },
    { key: 'Completed',   dot: '#16A34A' },
  ];

  const board = document.getElementById('tsk-kanban-board');
  board.innerHTML = cols.map(col => {
    const items = [];
    TSK_STATE.filtered.forEach((r, idx) => {
      if (r.task_status === col.key) items.push({ r, idx });
    });
    const shown = items.slice(0, TSK_STATE.kanbanLimit);
    return `
      <div class="tsk-kcol">
        <div class="tsk-kcol-head">
          <span><span class="tsk-kcol-dot" style="background:${col.dot}"></span>${col.key}</span>
          <span class="badge badge-neutral">${items.length.toLocaleString('id-ID')}</span>
        </div>
        <div>
          ${shown.length ? shown.map(({ r, idx }) => `
            <div class="tsk-kcard kanban-card" data-kcard-idx="${idx}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span style="font-size:0.7rem;color:var(--text-muted);font-family:monospace">${tskEsc(r.task_code || r.task_id)}</span>
                ${tskBadge(r.priority)}
              </div>
              <div class="tsk-kcard-title">${tskEsc(r.task_title)}</div>
              <div style="font-size:0.72rem;color:var(--text-secondary)">${tskEsc(r.erp_module)}</div>
              <div class="tsk-kcard-meta">
                <span><i class="fa-regular fa-user"></i> ${tskEsc(r.assignee_name || '-')}</span>
                <span>${formatDateShort(r.due_date)}</span>
              </div>
            </div>
          `).join('') : `<div class="empty-state" style="padding:20px 8px"><p>Kosong</p></div>`}
          ${items.length > shown.length ? `<p style="text-align:center;font-size:0.72rem;color:var(--text-muted);padding-top:4px;">+${(items.length - shown.length).toLocaleString('id-ID')} lainnya (gunakan filter/tabel)</p>` : ''}
        </div>
      </div>
    `;
  }).join('');

  board.querySelectorAll('[data-kcard-idx]').forEach(card => {
    card.addEventListener('click', () => openDetailModal(TSK_STATE.filtered[Number(card.dataset.kcardIdx)]));
  });
}

function switchView(mode) {
  TSK_STATE.view = mode;
  document.getElementById('tsk-view-table').classList.toggle('active', mode === 'table');
  document.getElementById('tsk-view-kanban').classList.toggle('active', mode === 'kanban');
  document.getElementById('tsk-table-wrap').querySelector('.crm-table-scroll').style.display = mode === 'table' ? '' : 'none';
  document.getElementById('tsk-table-wrap').querySelector('.table-pagination').style.display = mode === 'table' ? '' : 'none';
  document.getElementById('tsk-kanban-wrap').style.display = mode === 'kanban' ? 'block' : 'none';
  applyTasksFilters();
}

// ============================================================
// MODALS: DETAIL, FORM (ADD/EDIT), DELETE
// ============================================================
function openDetailModal(row) {
  if (!row) return;
  TSK_STATE.detailRow = row;
  document.getElementById('tsk-detail-title').textContent = `${row.task_id} — ${row.task_code || ''}`;
  const fields = [
    ['Task ID', row.task_id],
    ['Task Code', row.task_code],
    ['Judul Tugas', row.task_title, 'full'],
    ['Deskripsi', row.task_description, 'full'],
    ['Modul ERP', row.erp_module],
    ['Tipe Tugas', row.task_type],
    ['Proyek / Papan', row.project_or_board],
    ['Cabang & Departemen', `${row.branch_location || '-'} • ${row.department || '-'}`],
    ['Referensi Terkait', row.linked_reference_id ? `${row.linked_reference_type || ''}: ${row.linked_reference_id}` : '-'],
    ['Assignee', `${row.assignee_name || '-'} (${row.assignee_employee_id || '-'})`],
    ['Dibuat Oleh', `${row.created_by_name || '-'} (${row.created_by_id || '-'})`],
    ['Prioritas', row.priority, 'badge'],
    ['Status', row.task_status, 'badge'],
    ['Overdue', row.is_overdue, 'badge'],
    ['Progres', `${tskNum(row.progress_pct)}%`],
    ['Jam (Aktual / Estimasi)', `${tskNum(row.actual_hours)} / ${tskNum(row.estimated_hours)} jam`],
    ['Tanggal Dibuat', formatDate(row.created_date)],
    ['Tanggal Mulai', formatDate(row.start_date)],
    ['Tenggat Waktu (Due)', formatDate(row.due_date)],
    ['Tanggal Selesai', formatDate(row.completed_date)],
    ['Tags', row.tags, 'tags'],
  ];

  document.getElementById('tsk-detail-body').innerHTML = `
    <div class="crm-detail-grid">
      ${fields.map(([label, val, type]) => {
        let html = '-';
        if (type === 'badge') html = tskBadge(val);
        else if (type === 'tags') html = tskTagsHtml(val);
        else html = val !== null && val !== undefined && val !== '' ? tskEsc(val) : '-';
        return `
          <div class="crm-detail-item ${type === 'full' || type === 'tags' ? 'full' : ''}">
            <div class="crm-detail-label">${tskEsc(label)}</div>
            <div class="crm-detail-val">${html}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
  document.getElementById('tsk-detail-modal').classList.add('open');
}

function nextTaskId() {
  let max = 0;
  TSK_STATE.rows.forEach(r => {
    const m = String(r.task_id || '').match(/(\d+)$/);
    if (m && +m[1] > max) max = +m[1];
  });
  return `TSK-${new Date().getFullYear()}-${String(max + 1).padStart(5, '0')}`;
}

const TSK_FORM_FIELDS = [
  { key: 'task_id', label: 'Task ID', required: true, placeholder: 'TSK-2026-06001' },
  { key: 'task_code', label: 'Task Code', required: true, placeholder: 'OPS-0001' },
  { key: 'task_title', label: 'Judul Tugas', required: true, full: true, placeholder: 'Judul singkat tugas...' },
  { key: 'task_description', label: 'Deskripsi', full: true, placeholder: 'Detail langkah kerja...' },
  { key: 'erp_module', label: 'Modul ERP', type: 'select', required: true, options: TSK_MODULES },
  { key: 'task_type', label: 'Tipe Tugas', type: 'select', required: true, options: TSK_TYPES },
  { key: 'project_or_board', label: 'Proyek / Board', placeholder: 'Customer Care & Pipeline' },
  { key: 'branch_location', label: 'Cabang', type: 'select', required: true, options: TSK_BRANCHES },
  { key: 'department', label: 'Departemen', type: 'select', required: true, options: TSK_DEPTS },
  { key: 'linked_reference_type', label: 'Jenis Referensi', placeholder: 'Customer Account / PO / Internal Project' },
  { key: 'linked_reference_id', label: 'ID Referensi', placeholder: 'CUST-001' },
  { key: 'assignee_employee_id', label: 'ID Assignee', placeholder: 'EMP-0110' },
  { key: 'assignee_name', label: 'Nama Assignee', required: true, placeholder: 'Muhammad Firmansyah' },
  { key: 'priority', label: 'Prioritas', type: 'select', required: true, options: TSK_PRIORITIES, default: 'Medium' },
  { key: 'task_status', label: 'Status Tugas', type: 'select', required: true, options: TSK_STATUSES, default: 'To Do' },
  { key: 'created_date', label: 'Tanggal Dibuat', type: 'date', required: true, default: () => new Date().toISOString().slice(0, 10) },
  { key: 'start_date', label: 'Tanggal Mulai', type: 'date', default: () => new Date().toISOString().slice(0, 10) },
  { key: 'due_date', label: 'Tenggat Waktu (Due)', type: 'date', required: true },
  { key: 'completed_date', label: 'Tanggal Selesai', type: 'date' },
  { key: 'estimated_hours', label: 'Estimasi Jam', type: 'number', step: '0.5', default: 4 },
  { key: 'actual_hours', label: 'Jam Aktual', type: 'number', step: '0.1', default: 0 },
  { key: 'progress_pct', label: 'Progres (%)', type: 'number', min: 0, max: 100, default: 0 },
  { key: 'is_overdue', label: 'Overdue', type: 'select', options: ['No', 'Yes'], default: 'No' },
  { key: 'tags', label: 'Tags (pisahkan koma)', full: true, placeholder: 'qbr,compliance,urgent' },
];

function openFormModal(editRow = null) {
  TSK_STATE.editingRow = editRow;
  document.getElementById('tsk-form-title').textContent = editRow ? `Edit Tugas (${editRow.task_id})` : 'Tambah Tugas';
  const autoId = editRow ? editRow.task_id : nextTaskId();

  document.getElementById('tsk-form-fields').innerHTML = TSK_FORM_FIELDS.map(f => {
    const isPk = f.key === 'task_id';
    const val = editRow ? (editRow[f.key] ?? '') : (isPk ? autoId : (typeof f.default === 'function' ? f.default() : (f.default ?? '')));
    const reqAttr = f.required ? 'required' : '';
    const roAttr = editRow && isPk ? 'readonly style="opacity:0.75;cursor:not-allowed"' : '';

    let control = '';
    if (f.type === 'select') {
      const opts = f.options.includes(String(val)) || !val ? f.options : [String(val), ...f.options];
      control = `
        <select class="form-control" name="${f.key}" ${reqAttr}>
          ${opts.map(o => `<option value="${tskEsc(o)}" ${String(val) === String(o) ? 'selected' : ''}>${tskEsc(o)}</option>`).join('')}
        </select>
      `;
    } else {
      const t = f.type || 'text';
      const stepAttr = f.step ? `step="${f.step}"` : '';
      const minAttr = f.min !== undefined ? `min="${f.min}"` : '';
      const maxAttr = f.max !== undefined ? `max="${f.max}"` : '';
      control = `<input type="${t}" class="form-control" name="${f.key}" value="${tskEsc(val)}" placeholder="${tskEsc(f.placeholder || '')}" ${reqAttr} ${roAttr} ${stepAttr} ${minAttr} ${maxAttr}>`;
    }
    return `
      <div class="form-group ${f.full ? 'full' : ''}">
        <label class="form-label">${tskEsc(f.label)}${f.required ? ' <span style="color:var(--danger)">*</span>' : ''}</label>
        ${control}
      </div>
    `;
  }).join('');

  // Auto-sync progress & completed_date saat status berubah ke Completed
  const form = document.getElementById('tsk-form');
  const stSel = form.querySelector('[name="task_status"]');
  const pctIn = form.querySelector('[name="progress_pct"]');
  const cmpIn = form.querySelector('[name="completed_date"]');
  stSel?.addEventListener('change', () => {
    if (stSel.value === 'Completed') {
      pctIn.value = 100;
      if (!cmpIn.value) cmpIn.value = new Date().toISOString().slice(0, 10);
    } else if (stSel.value === 'To Do') {
      pctIn.value = 0;
    }
  });

  document.getElementById('tsk-form-modal').classList.add('open');
}

async function handleFormSubmit(e) {
  e.preventDefault();
  const form = document.getElementById('tsk-form');
  const btn = document.getElementById('tsk-form-submit');
  const payload = {};

  TSK_FORM_FIELDS.forEach(f => {
    const el = form.querySelector(`[name="${f.key}"]`);
    if (!el) return;
    const raw = el.value.trim();
    payload[f.key] = f.type === 'number' ? (raw === '' ? null : Number(raw)) : (raw === '' ? null : raw);
  });

  if (payload.created_date) payload.period_month = String(payload.created_date).slice(0, 7);
  if (!TSK_STATE.editingRow) {
    const curUser = JSON.parse(localStorage.getItem('erp_user') || '{"name":"Administrator"}');
    payload.created_by_name = curUser.name || 'Administrator';
  }

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';
  try {
    const mapped = mapTablePayload('tasks', payload);
    if (TSK_STATE.editingRow) {
      const pkCol = tableCol('tasks', 'task_id');
      const pkVal = TSK_STATE.editingRow.task_id;
      const { error } = await db.from('tasks').update(mapped).eq(pkCol, pkVal);
      if (error) throw error;
      if (typeof appendAuditLog === 'function') appendAuditLog('Tasks', 'Edit Tugas', pkVal);
      showToast(`Tugas ${pkVal} berhasil diperbarui.`, 'success');
    } else {
      const { error } = await db.from('tasks').insert([mapped]);
      if (error) throw error;
      if (typeof appendAuditLog === 'function') appendAuditLog('Tasks', 'Tambah Tugas', payload.task_id);
      showToast(`Tugas ${payload.task_id} berhasil ditambahkan.`, 'success');
    }
    document.getElementById('tsk-form-modal').classList.remove('open');
    TSK_STATE.editingRow = null;
    await loadTasks();
  } catch (err) {
    console.error('Task save error:', err);
    showToast(`Gagal menyimpan tugas: ${err.message}`, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan';
  }
}

function openDeleteModal(row) {
  if (!row) return;
  TSK_STATE.deletingRow = row;
  document.getElementById('tsk-del-text').innerHTML =
    `Anda yakin ingin menghapus tugas <strong>${tskEsc(row.task_id)}</strong> (${tskEsc(row.task_title)})? Tindakan ini tidak dapat dibatalkan.`;
  document.getElementById('tsk-del-modal').classList.add('open');
}

async function handleDeleteConfirm() {
  const row = TSK_STATE.deletingRow;
  if (!row) return;
  const btn = document.getElementById('tsk-del-confirm');
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menghapus...';
  try {
    const pkCol = tableCol('tasks', 'task_id');
    const { error } = await db.from('tasks').delete().eq(pkCol, row.task_id);
    if (error) throw error;
    if (typeof appendAuditLog === 'function') appendAuditLog('Tasks', 'Hapus Tugas', row.task_id);
    showToast(`Tugas ${row.task_id} berhasil dihapus.`, 'info');
    document.getElementById('tsk-del-modal').classList.remove('open');
    TSK_STATE.deletingRow = null;
    await loadTasks();
  } catch (err) {
    console.error('Task delete error:', err);
    showToast(`Gagal menghapus tugas: ${err.message}`, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-trash"></i> Hapus';
  }
}

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
  const session = await requireAuth();
  if (!session) return;

  let searchTimer = null;
  const searchIn = document.getElementById('tsk-search');
  const initQ = (searchIn && searchIn.value) || (typeof getInitialUrlSearch === 'function' ? getInitialUrlSearch() : '');
  if (initQ) {
    TSK_STATE.search = initQ;
    if (searchIn) searchIn.value = initQ;
  }
  searchIn?.addEventListener('input', () => {
    const val = searchIn.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      TSK_STATE.search = val;
      TSK_STATE.page = 1;
      applyTasksFilters();
    }, 150);
  });

  document.getElementById('tsk-view-table')?.addEventListener('click', () => switchView('table'));
  document.getElementById('tsk-view-kanban')?.addEventListener('click', () => switchView('kanban'));
  document.getElementById('tsk-refresh-btn')?.addEventListener('click', loadTasks);
  document.getElementById('tsk-add-btn')?.addEventListener('click', () => openFormModal(null));

  const closeDetail = () => document.getElementById('tsk-detail-modal').classList.remove('open');
  document.getElementById('tsk-detail-close')?.addEventListener('click', closeDetail);
  document.getElementById('tsk-detail-close-btn')?.addEventListener('click', closeDetail);
  document.getElementById('tsk-detail-edit-btn')?.addEventListener('click', () => {
    const row = TSK_STATE.detailRow;
    closeDetail();
    openFormModal(row);
  });

  const closeForm = () => { document.getElementById('tsk-form-modal').classList.remove('open'); TSK_STATE.editingRow = null; };
  document.getElementById('tsk-form-close')?.addEventListener('click', closeForm);
  document.getElementById('tsk-form-cancel')?.addEventListener('click', closeForm);
  document.getElementById('tsk-form')?.addEventListener('submit', handleFormSubmit);

  const closeDel = () => { document.getElementById('tsk-del-modal').classList.remove('open'); TSK_STATE.deletingRow = null; };
  document.getElementById('tsk-del-close')?.addEventListener('click', closeDel);
  document.getElementById('tsk-del-cancel')?.addEventListener('click', closeDel);
  document.getElementById('tsk-del-confirm')?.addEventListener('click', handleDeleteConfirm);

  ['tsk-detail-modal', 'tsk-form-modal', 'tsk-del-modal'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', (e) => {
      if (e.target.id === id) e.target.classList.remove('open');
    });
  });

  await loadTasks();
});
