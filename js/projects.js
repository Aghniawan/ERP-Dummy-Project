// ============================================================
// PROJECTS.JS
// Papan Kanban proyek + halaman detail "Ringkasan Proyek"
// Sesuai skema erp_projects.csv terbaru (32 kolom)
// ============================================================

const PJ_STORE_KEY = 'erp_projects_prefs_v1';

const PJ_STAGES = [
  { id: 'planning',   label: 'Perencanaan' },
  { id: 'progress',   label: 'Dalam Pengerjaan' },
  { id: 'inspection', label: 'Inspeksi / Tahap Akhir' },
  { id: 'done',       label: 'Selesai' },
];
const PJ_HEALTH = {
  ontrack:   { label: 'Sesuai Jadwal',  color: '#16A34A', badge: 'badge-success' },
  review:    { label: 'Ditunda / Hold', color: '#0EA5E9', badge: 'badge-info' },
  late:      { label: 'Terlambat',      color: '#EF4444', badge: 'badge-danger' },
  none:      { label: 'Belum Dimulai',  color: '#CBD5E1', badge: 'badge-neutral' },
  cancelled: { label: 'Dibatalkan',     color: '#94A3B8', badge: 'badge-warning' },
};
const PJ_SWATCHES = [null, '#FF6B4A', '#FDAA5A', '#FFD400', '#5BC0F8', '#875A7B', '#F06A8A', '#1F849E', '#3D4F6E', '#F0114F', '#1EBE8E', '#9A6FC4'];
const PJ_PIE_COLORS = ['#1E9BEA', '#34D399', '#A78BFA', '#F59E0B', '#F87171', '#38BDF8'];
const PJ_AVATAR_COLORS = ['#2563EB', '#16A34A', '#D97706', '#7C3AED', '#0891B2', '#DC2626'];
const MONTHS_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// ---------- State ----------
let projects = [];
const pjState = { view: 'kanban', groupBy: 'stage', health: '', favOnly: false, q: '', year: 2026, detailId: null };
const pjCharts = {};

// ---------- Data dari Supabase (tabel "projects": 1 baris = 1 fase proyek) ----------
const pjNum = v => { const n = parseFloat(String(v ?? '').replace(/[^0-9.\-]/g, '')); return isNaN(n) ? 0 : n; };
const pjDate = v => { const m = String(v ?? '').match(/^\d{4}-\d{2}-\d{2}/); return m ? m[0] : ''; };
const pjCol = k => tableCol('projects', k);
const pjMapKeys = obj => mapTablePayload('projects', obj);

function pjHealthOf(status) {
  switch (String(status || '').toLowerCase()) {
    case 'delayed':     return 'late';
    case 'on hold':     return 'review';
    case 'not started':
    case 'planning':    return 'none';
    case 'cancelled':   return 'cancelled';
    default:            return 'ontrack'; // In Progress / Completed
  }
}
function pjStageOf(status, progress) {
  const s = String(status || '').toLowerCase();
  if (s === 'completed' || s === 'cancelled') return 'done';
  if (s === 'not started' || s === 'planning') return 'planning';
  return progress >= 85 ? 'inspection' : 'progress';
}

function buildProjects(rows) {
  const map = new Map();
  rows.forEach(r => {
    const id = r.project_id; if (!id) return;
    if (!map.has(id)) {
      map.set(id, {
        id,
        name: r.project_name || id,
        category: r.project_category || '-',
        customerId: r.customer_id || '',
        customer: r.customer_name || r.client_name || '-',
        branch: r.branch_location || '-',
        managerId: r.project_manager_id || '',
        manager: r.project_manager_name || r.project_manager || '-',
        start: pjDate(r.project_start_date),
        end: pjDate(r.project_target_end_date),
        status: r.project_status || 'In Progress',
        overallProgress: r.project_overall_progress_pct != null ? pjNum(r.project_overall_progress_pct) : null,
        contract: pjNum(r.project_contract_value_idr),
        totalBilled: pjNum(r.project_total_billed_idr),
        totalCost: pjNum(r.project_total_actual_cost_idr),
        totalProfit: pjNum(r.project_total_gross_profit_idr),
        invoiceDue: pjDate(r.overdue_invoice_due_date || r.ongoing_invoice_due_date),
        invoiceAmount: pjNum(r.project_overdue_invoice_idr ?? r.ongoing_invoice_due_amount_idr),
        daysOverdue: pjNum(r.days_overdue),
        invoiceStatus: r.overdue_invoice_status || r.ongoing_invoice_status || '',
        phases: []
      });
    }
    const val = pjNum(r.phase_contract_value_idr);
    const inv = pjNum(r.phase_billed_amount_idr ?? r.phase_invoiced_amount_idr);
    const cost = pjNum(r.phase_actual_cost_idr);
    const profit = r.phase_gross_profit_idr != null ? pjNum(r.phase_gross_profit_idr) : (inv - cost);
    map.get(id).phases.push({
      num: pjNum(r.phase_number),
      id: r.phase_id,
      name: r.phase_name || '-',
      start: pjDate(r.phase_start_date),
      end: pjDate(r.phase_end_date),
      value: val,
      invoiced: inv,
      cost,
      profit,
      margin: r.phase_gross_margin_pct != null ? pjNum(r.phase_gross_margin_pct) : (inv ? ((profit / inv) * 100) : 0),
      prog: Math.round(pjNum(r.phase_progress_pct)),
      status: r.phase_status || ''
    });
  });

  const prefs = loadPrefs();
  return [...map.values()].map(p => {
    p.phases.sort((a, b) => (a.num - b.num) || String(a.id).localeCompare(String(b.id)));
    const sumValue = p.phases.reduce((s, x) => s + x.value, 0);
    const sumInv = p.phases.reduce((s, x) => s + x.invoiced, 0);
    const sumCost = p.phases.reduce((s, x) => s + x.cost, 0);
    if (!p.contract && sumValue) p.contract = sumValue;
    p.totalBilled = sumInv;
    p.totalCost = sumCost;
    p.totalProfit = sumInv - sumCost;
    p.progress = p.overallProgress != null
      ? Math.round(p.overallProgress)
      : (sumValue ? Math.round(p.phases.reduce((s, x) => s + x.value * x.prog, 0) / sumValue) : 0);
    p.costRatio = sumInv ? sumCost / sumInv : 0.7;
    p.tasks = p.phases.length;
    p.health = pjHealthOf(p.status);
    p.stage = pjStageOf(p.status, p.progress);
    const pf = prefs[p.id] || {};
    p.starred = !!pf.starred;
    p.color = pf.color || 0;
    return p;
  });
}

async function loadProjects() {
  try {
    const [rows] = await Promise.all([
      fetchAllRows('projects', { orderBy: 'project_id', ascending: true, tieBreaker: 'phase_id' }),
      syncProjectPrefsFromSupabase(),
    ]);
    projects = buildProjects(rows);
    // Pilih tahun default berdasarkan data proyek yang ada
    const years = [...new Set(projects.map(p => (p.start || '').slice(0, 4)).filter(Boolean))].map(Number).sort();
    if (years.length && !years.includes(pjState.year)) {
      pjState.year = years[years.length - 1];
    }
  } catch (error) {
    console.error(error);
    showToast('Gagal memuat data proyek: ' + (error.message || error), 'error');
    projects = [];
  }
}

// Favorit & warna kartu tersinkron ke Supabase `project_preferences` (+ cache lokal)
function loadPrefs() {
  try { return JSON.parse(localStorage.getItem(PJ_STORE_KEY)) || {}; } catch (e) { return {}; }
}

async function syncProjectPrefsFromSupabase() {
  if (typeof db === 'undefined' || !isSupabaseConfigured() || typeof getClientPrefsUserKey !== 'function') return;
  const userKey = getClientPrefsUserKey();
  if (!userKey || userKey === 'guest') return;
  try {
    const { data, error } = await db
      .from('project_preferences')
      .select('project_id,is_starred,card_color')
      .eq('user_key', userKey);
    if (error) return; // tabel belum dibuat, tetap pakai lokal

    if (Array.isArray(data) && data.length > 0) {
      const prefs = {};
      data.forEach(r => {
        if (r.is_starred || r.card_color) {
          prefs[r.project_id] = { starred: !!r.is_starred, color: Number(r.card_color || 0) };
        }
      });
      localStorage.setItem(PJ_STORE_KEY, JSON.stringify(prefs));
    } else {
      // Auto-migrasi preferensi lokal ke Supabase
      const local = loadPrefs();
      const entries = Object.entries(local);
      if (entries.length) {
        await db.from('project_preferences').upsert(
          entries.map(([pid, pf]) => ({
            user_key: userKey,
            project_id: pid,
            is_starred: !!pf.starred,
            card_color: Number(pf.color || 0),
            updated_at: new Date().toISOString(),
          })),
          { onConflict: 'user_key,project_id' }
        );
      }
    }
  } catch {}
}

function saveProjects() {
  const prefs = {};
  const cloudRows = [];
  const userKey = typeof getClientPrefsUserKey === 'function' ? getClientPrefsUserKey() : '';
  const nowIso = new Date().toISOString();

  projects.forEach(p => {
    if (p.starred || p.color) {
      prefs[p.id] = { starred: !!p.starred, color: Number(p.color || 0) };
    }
    if (userKey && userKey !== 'guest') {
      cloudRows.push({
        user_key: userKey,
        project_id: p.id,
        is_starred: !!p.starred,
        card_color: Number(p.color || 0),
        updated_at: nowIso,
      });
    }
  });
  localStorage.setItem(PJ_STORE_KEY, JSON.stringify(prefs));

  if (cloudRows.length && typeof db !== 'undefined' && isSupabaseConfigured()) {
    db.from('project_preferences').upsert(cloudRows, { onConflict: 'user_key,project_id' }).then(() => {}).catch(() => {});
  }
}

// ---------- Helper ----------
const $ = id => document.getElementById(id);
const pjEsc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pjInitial = n => (n || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 1).join('').toUpperCase();
const pjHash = s => [...String(s)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
const pjAvatarColor = n => PJ_AVATAR_COLORS[Math.abs(pjHash(n)) % PJ_AVATAR_COLORS.length];
const avatarHTML = (name, size) => `<span class="pj-avatar" title="${pjEsc(name)}" style="background:${pjAvatarColor(name)};${size ? `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.4)}px` : ''}">${pjEsc(pjInitial(name))}</span>`;
const getProject = id => projects.find(p => p.id === id);
const isoDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function shortRp(n) {
  const a = Math.abs(n);
  if (a >= 1e12) return 'Rp ' + (n / 1e12).toFixed(2).replace('.', ',') + ' T';
  if (a >= 1e9)  return 'Rp ' + (n / 1e9).toFixed(2).replace('.', ',') + ' M';
  if (a >= 1e6)  return 'Rp ' + (n / 1e6).toFixed(1).replace('.', ',') + ' jt';
  return formatRupiah(n);
}
function axisRp(v) {
  const a = Math.abs(v);
  if (a >= 1e9) return (v / 1e9).toFixed(1).replace('.0', '') + ' M';
  if (a >= 1e6) return Math.round(v / 1e6) + ' jt';
  return v;
}

// ---------- Data keuangan per proyek berdasarkan jadwal & tagihan fase asli ----------
function monthlyFinance(p, year) {
  const invoiced = Array(12).fill(0);
  const received = Array(12).fill(0);
  const totalBilled = p.phases.reduce((s, x) => s + x.invoiced, 0);
  const overdueRatio = totalBilled > 0 ? Math.min(1, Math.max(0, p.invoiceAmount / totalBilled)) : 0;

  p.phases.forEach(ph => {
    if (!ph.invoiced) return;
    const dStr = ph.end || ph.start || p.start;
    if (!dStr) return;
    const y = parseInt(dStr.slice(0, 4), 10);
    const m = parseInt(dStr.slice(5, 7), 10) - 1;
    if (y === year && m >= 0 && m < 12) {
      invoiced[m] += ph.invoiced;
      received[m] += Math.round(ph.invoiced * (1 - overdueRatio));
    }
  });
  return { invoiced, received };
}

// Pie: pendapatan tertagih per fase (jika belum ada tagihan, tampilkan porsi nilai kontrak fase)
function categoryRevenue(p) {
  const hasBilled = p.phases.some(x => x.invoiced > 0);
  return p.phases.map(x => ({
    name: x.name.split(':')[0].trim(),
    value: hasBilled ? x.invoiced : x.value,
  }));
}

function dueInvoices(p) {
  if (p.invoiceAmount <= 0) return [];
  return [{
    no: p.id,
    due: p.invoiceDue,
    daysOverdue: p.daysOverdue,
    amount: p.invoiceAmount,
    status: p.invoiceStatus || 'Overdue (Jatuh Tempo)',
    user: p.manager
  }];
}

function projectPhases(p) { return p.phases; }

// ============================================================
// KANBAN / LIST
// ============================================================
function visibleProjects() {
  const q = pjState.q.trim();
  return projects.filter(p => {
    if (pjState.favOnly && !p.starred) return false;
    if (pjState.health && p.health !== pjState.health) return false;
    if (!q) return true;
    const hay = [p.name, p.customer, p.manager, p.category, p.branch, p.status, p.id].join(' ');
    return matchesSearchQuery(hay, q);
  });
}

function groupColumns() {
  switch (pjState.groupBy) {
    case 'health':
      return Object.entries(PJ_HEALTH).map(([id, v]) => ({ id, label: v.label }));
    case 'category': {
      const cats = [...new Set(projects.map(p => p.category).filter(Boolean))].sort();
      return cats.map(c => ({ id: c, label: c }));
    }
    case 'branch': {
      const branches = [...new Set(projects.map(p => p.branch).filter(Boolean))].sort();
      return branches.map(b => ({ id: b, label: b }));
    }
    default:
      return PJ_STAGES;
  }
}
function groupKey(p) {
  if (pjState.groupBy === 'health') return p.health;
  if (pjState.groupBy === 'category') return p.category;
  if (pjState.groupBy === 'branch') return p.branch;
  return p.stage;
}

function cardHTML(p) {
  const h = PJ_HEALTH[p.health] || PJ_HEALTH.none;
  const stripe = PJ_SWATCHES[p.color] || 'var(--border)';
  return `
  <article class="pj-card" data-id="${p.id}" style="border-left-color:${stripe}">
    <div class="pj-card-top">
      <button class="pj-star ${p.starred ? 'on' : ''}" data-act="star" title="Favorit" aria-label="Favorit"><i class="fa-solid fa-star"></i></button>
      <div class="pj-card-name">${pjEsc(p.name)}</div>
      <button class="pj-card-menu" data-act="menu" title="Opsi" aria-label="Opsi proyek"><i class="fa-solid fa-ellipsis-vertical"></i></button>
    </div>
    <div class="pj-card-customer">${pjEsc(p.customer)} • ${pjEsc(p.branch)}</div>
    <div class="pj-card-progress">
      <div class="track"><div class="fill" style="width:${p.progress}%"></div></div><em>${p.progress}%</em>
    </div>
    <div class="pj-card-foot">
      <div class="pj-card-tasks"><span>${p.tasks} Fase</span><i class="fa-regular fa-clock"></i></div>
      <div class="pj-card-right"><span class="pj-dot" title="${h.label}" style="background:${h.color}"></span>${avatarHTML(p.manager)}</div>
    </div>
  </article>`;
}

function renderKanban() {
  const list = visibleProjects();
  const cols = groupColumns();
  $('pj-board').innerHTML = cols.map(c => {
    const items = list.filter(p => groupKey(p) === c.id);
    const counts = {};
    items.forEach(p => { counts[p.health] = (counts[p.health] || 0) + 1; });
    const segs = Object.entries(counts).map(([k, n]) => `<span style="flex:${n};background:${(PJ_HEALTH[k] || PJ_HEALTH.none).color}"></span>`).join('');
    return `
    <div class="pj-col" data-col="${pjEsc(c.id)}">
      <div class="pj-col-head">
        <div class="pj-col-title">${pjEsc(c.label)}</div>
        <button class="pj-col-add" data-add="${pjEsc(c.id)}" title="Tambah proyek" aria-label="Tambah proyek"><i class="fa-solid fa-plus"></i></button>
      </div>
      <div class="pj-col-progress"><div class="pj-bar">${segs}</div><span class="pj-col-count">${items.length}</span></div>
      <div class="pj-col-body">${items.length ? items.map(cardHTML).join('') : '<div class="pj-empty">Tidak ada proyek</div>'}</div>
    </div>`;
  }).join('');
}

function renderList() {
  const list = visibleProjects();
  $('pj-list').innerHTML = `
    <table>
      <thead><tr>
        <th>Proyek &amp; Kategori</th><th>Pelanggan &amp; Cabang</th><th>Status</th>
        <th class="text-right">Nilai Kontrak</th><th class="text-right">Tertagih</th><th>Progres</th><th>Manajer</th><th style="text-align:center">Aksi</th>
      </tr></thead>
      <tbody>${list.length ? list.map(p => {
        const h = PJ_HEALTH[p.health] || PJ_HEALTH.none;
        return `<tr data-id="${p.id}" style="cursor:pointer">
          <td>
            <div class="td-primary">${p.starred ? '<i class="fa-solid fa-star" style="color:#F59E0B;margin-right:6px;font-size:11px"></i>' : ''}${pjEsc(p.name)}</div>
            <div class="td-secondary">${p.id} • ${pjEsc(p.category)}</div>
          </td>
          <td>
            <div class="td-primary" style="font-size:0.82rem">${pjEsc(p.customer)}</div>
            <div class="td-secondary">${pjEsc(p.branch)}</div>
          </td>
          <td><span class="badge ${h.badge}">${pjEsc(p.status)}</span></td>
          <td class="text-right" style="font-size:0.82rem;font-weight:600">${formatRupiah(p.contract)}</td>
          <td class="text-right" style="font-size:0.82rem">${formatRupiah(p.totalBilled)}</td>
          <td><div class="pd-phase-bar"><div class="track"><div class="fill" style="width:${p.progress}%"></div></div><em>${p.progress}%</em></div></td>
          <td><div class="pd-user">${avatarHTML(p.manager)}<span style="font-size:0.82rem">${pjEsc(p.manager)}</span></div></td>
          <td style="text-align:center">
            <div style="display:flex;gap:4px;justify-content:center">
              <button class="btn btn-sm btn-secondary btn-icon" data-list-edit="${pjEsc(p.id)}" title="Edit"><i class="fa-solid fa-pen"></i></button>
              <button class="btn btn-sm btn-danger btn-icon" data-list-del="${pjEsc(p.id)}" title="Hapus"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>`;
      }).join('') : `<tr><td colspan="8"><div class="empty-state" style="padding:32px"><p>Tidak ada proyek ditemukan.</p></div></td></tr>`}</tbody>
    </table>`;
}

function renderBoard() {
  if (pjState.view === 'kanban') { $('pj-board').style.display = 'flex'; $('pj-list').style.display = 'none'; renderKanban(); }
  else { $('pj-board').style.display = 'none'; $('pj-list').style.display = 'block'; renderList(); }
}

// ============================================================
// MENU TITIK TIGA
// ============================================================
let pjMenuEl = null;
function closeMenu() {
  if (pjMenuEl) { pjMenuEl.remove(); pjMenuEl = null; }
  document.querySelectorAll('.pj-card-menu.open').forEach(b => b.classList.remove('open'));
}
function openMenu(btn, id) {
  closeMenu();
  const p = getProject(id); if (!p) return;
  btn.classList.add('open');
  const el = document.createElement('div');
  el.className = 'pk-menu';
  el.dataset.id = id;
  el.innerHTML = `
    <div class="pk-menu-cols">
      <div><h4>Lihat</h4>
        <a data-m="summary">Ringkasan Proyek</a><a data-m="tasks">Fase Proyek</a></div>
      <div><h4>Aksi</h4>
        <a data-m="edit">Edit Proyek</a><a data-m="delete" style="color:var(--danger)">Hapus Proyek</a></div>
    </div>
    <div class="pk-menu-bottom">
      <div class="pk-swatches">${PJ_SWATCHES.map((c, i) =>
        `<span class="pk-swatch ${c ? '' : 'none'} ${p.color === i ? 'sel' : ''}" data-color="${i}" style="${c ? 'background:' + c : ''}" title="Warna"></span>`).join('')}</div>
      <div class="pk-menu-actions"><a data-m="edit">Edit</a><a data-m="delete" class="danger">Hapus</a></div>
    </div>`;
  document.body.appendChild(el);
  const r = btn.getBoundingClientRect();
  const w = el.offsetWidth, h = el.offsetHeight;
  let left = Math.min(r.right - w + 10, window.innerWidth - w - 12); left = Math.max(12, left);
  let top = r.bottom + 6; if (top + h > window.innerHeight - 12) top = Math.max(12, r.top - h - 6);
  el.style.left = left + 'px'; el.style.top = top + 'px';
  pjMenuEl = el;
}
document.addEventListener('click', e => {
  if (pjMenuEl && !pjMenuEl.contains(e.target) && !e.target.closest('[data-act="menu"]')) closeMenu();
});
window.addEventListener('scroll', closeMenu, true);
window.addEventListener('resize', closeMenu);

document.addEventListener('click', e => {
  const m = e.target.closest('#pj-modal') ? null : e.target.closest('.pk-menu');
  if (!m) return;
  const id = m.dataset.id;
  const sw = e.target.closest('[data-color]');
  if (sw) {
    const p = getProject(id); p.color = +sw.dataset.color; saveProjects(); closeMenu(); renderBoard(); return;
  }
  const act = e.target.closest('[data-m]'); if (!act) return;
  const a = act.dataset.m;
  closeMenu();
  if (a === 'summary' || a === 'tasks') openDetail(id);
  else if (a === 'edit') openProjectModal(id);
  else if (a === 'delete') deleteProject(id);
});

// ============================================================
// EVENT PAPAN
// ============================================================
function bindBoard() {
  const board = $('pj-board');

  board.addEventListener('click', e => {
    const add = e.target.closest('[data-add]');
    if (add) { openProjectModal(null, add.dataset.add); return; }
    const card = e.target.closest('.pj-card'); if (!card) return;
    const id = card.dataset.id;
    const star = e.target.closest('[data-act="star"]');
    if (star) { const p = getProject(id); p.starred = !p.starred; saveProjects(); renderBoard(); return; }
    const menu = e.target.closest('[data-act="menu"]');
    if (menu) { e.stopPropagation(); pjMenuEl && pjMenuEl.dataset.id === id ? closeMenu() : openMenu(menu, id); return; }
    openDetail(id);
  });

  $('pj-list').addEventListener('click', e => {
    const editBtn = e.target.closest('[data-list-edit]');
    if (editBtn) { e.stopPropagation(); openProjectModal(editBtn.dataset.listEdit); return; }
    const delBtn = e.target.closest('[data-list-del]');
    if (delBtn) { e.stopPropagation(); deleteProject(delBtn.dataset.listDel); return; }
    const row = e.target.closest('tr[data-id]'); if (row) openDetail(row.dataset.id);
  });
}

// ============================================================
// MODAL TAMBAH / EDIT / HAPUS PROYEK & FASE (SUPABASE)
// ============================================================
function nextProjectId() {
  const nums = projects.map(p => {
    const m = String(p.id).match(/(\d+)$/);
    return m ? parseInt(m[1], 10) : 0;
  });
  const next = Math.max(0, ...nums) + 1;
  return `PRJ-${new Date().getFullYear()}-${String(next).padStart(3, '0')}`;
}

function openProjectModal(id, presetCol) {
  const p = id ? getProject(id) : null;
  $('pj-modal-title').textContent = p ? 'Edit Proyek' : 'Proyek Baru';
  $('pf-mode').value = p ? 'edit' : 'add';
  $('pj-delete-btn').style.display = p ? 'inline-flex' : 'none';
  $('pf-id').value = p ? p.id : nextProjectId();
  $('pf-id').disabled = !!p;
  $('pf-name').value = p ? p.name : '';
  $('pf-category').value = p ? p.category : 'ERP & Core System Implementation';
  $('pf-branch').value = p ? p.branch : 'Jakarta HQ';
  $('pf-cust-id').value = p ? p.customerId : 'CUST-001';
  $('pf-customer').value = p ? p.customer : '';
  $('pf-pm-id').value = p ? p.managerId : 'EMP-0143';
  $('pf-manager').value = p ? p.manager : '';

  let defStatus = 'Not Started';
  if (!p && presetCol) {
    if (presetCol === 'progress' || presetCol === 'inspection' || presetCol === 'ontrack') defStatus = 'In Progress';
    else if (presetCol === 'done') defStatus = 'Completed';
    else if (presetCol === 'late') defStatus = 'Delayed';
    else if (presetCol === 'review') defStatus = 'On Hold';
    else if (presetCol === 'cancelled') defStatus = 'Cancelled';
    if (pjState.groupBy === 'category') $('pf-category').value = presetCol;
    if (pjState.groupBy === 'branch') $('pf-branch').value = presetCol;
  }
  $('pf-status').value = p ? (p.status || 'In Progress') : defStatus;
  $('pf-contract').value = p ? p.contract : '';
  $('pf-start').value = p ? p.start : isoDate(new Date());
  $('pf-end').value = p ? p.end : isoDate(new Date(Date.now() + 1000 * 60 * 60 * 24 * 120));
  $('pf-inv-due').value = p ? p.invoiceDue : '';
  $('pf-inv-amount').value = p ? p.invoiceAmount : 0;
  $('pf-inv-status').value = p ? (p.invoiceStatus || 'Current (Tidak Ada Tunggakan)') : 'Current (Tidak Ada Tunggakan)';
  $('pj-modal').classList.add('open');
}
function closeProjectModal() { $('pj-modal').classList.remove('open'); }
window.closeProjectModal = closeProjectModal;

function projectHeaderPayload(pData) {
  let daysOver = 0;
  if (pData.invoiceDue && pData.invoiceAmount > 0) {
    const diff = Math.floor((Date.now() - new Date(pData.invoiceDue).getTime()) / (1000 * 60 * 60 * 24));
    daysOver = Math.max(0, diff);
  }
  return {
    project_id: pData.id,
    project_name: pData.name,
    project_category: pData.category,
    customer_id: pData.customerId || null,
    customer_name: pData.customer,
    branch_location: pData.branch,
    project_manager_id: pData.managerId || null,
    project_manager_name: pData.manager,
    project_start_date: pData.start || null,
    project_target_end_date: pData.end || null,
    project_status: pData.status,
    project_overall_progress_pct: pData.progress ?? (pData.status === 'Completed' ? 100 : 0),
    project_contract_value_idr: pData.contract,
    project_total_billed_idr: pData.totalBilled ?? 0,
    project_total_actual_cost_idr: pData.totalCost ?? 0,
    project_total_gross_profit_idr: pData.totalProfit ?? 0,
    project_overdue_invoice_idr: pData.invoiceAmount || 0,
    overdue_invoice_due_date: pData.invoiceDue || null,
    days_overdue: daysOver,
    overdue_invoice_status: pData.invoiceStatus || (pData.invoiceAmount > 0 ? 'Overdue (Jatuh Tempo)' : 'Current (Tidak Ada Tunggakan)'),
  };
}

async function saveProjectForm() {
  const mode = $('pf-mode').value;
  const id = $('pf-id').value.trim();
  const name = $('pf-name').value.trim();
  const customer = $('pf-customer').value.trim();
  const manager = $('pf-manager').value.trim();
  if (!id || !name || !customer || !manager) {
    showToast('ID, Nama Proyek, Pelanggan, dan Manajer wajib diisi.', 'error');
    return;
  }
  const existing = mode === 'edit' ? getProject(id) : null;
  const contractVal = Math.max(0, parseInt($('pf-contract').value, 10) || 0);
  const statusVal = $('pf-status').value;
  const isDone = statusVal === 'Completed';

  const pData = {
    id, name,
    category: $('pf-category').value,
    branch: $('pf-branch').value,
    customerId: $('pf-cust-id').value.trim(),
    customer,
    managerId: $('pf-pm-id').value.trim(),
    manager,
    status: statusVal,
    contract: contractVal,
    progress: existing ? existing.progress : (isDone ? 100 : 0),
    totalBilled: existing ? existing.totalBilled : (isDone ? contractVal : 0),
    totalCost: existing ? existing.totalCost : (isDone ? Math.round(contractVal * 0.68) : 0),
    totalProfit: existing ? existing.totalProfit : (isDone ? contractVal - Math.round(contractVal * 0.68) : 0),
    start: $('pf-start').value,
    end: $('pf-end').value,
    invoiceDue: $('pf-inv-due').value,
    invoiceAmount: Math.max(0, parseInt($('pf-inv-amount').value, 10) || 0),
    invoiceStatus: $('pf-inv-status').value,
  };

  const btn = $('pj-save-btn');
  btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';
  try {
    const hdr = projectHeaderPayload(pData);
    if (mode === 'add') {
      if (getProject(id)) { showToast('Project ID sudah digunakan.', 'error'); return; }
      const defaultPhases = [
        [1, 'PH1', 'Fase 1: Initiation & Business Blueprint', 0.15],
        [2, 'PH2', 'Fase 2: System Configuration & Customization', 0.30],
        [3, 'PH3', 'Fase 3: Data Migration & System Integration', 0.20],
        [4, 'PH4', 'Fase 4: User Acceptance Testing (UAT) & Training', 0.20],
        [5, 'PH5', 'Fase 5: Go-Live & Hypercare Support', 0.15],
      ];
      const rows = defaultPhases.map(([num, code, phName, weight]) => {
        const val = Math.round(contractVal * weight);
        const inv = isDone ? val : 0;
        const cost = isDone ? Math.round(val * 0.68) : 0;
        const profit = inv - cost;
        return pjMapKeys({
          ...hdr,
          phase_number: num,
          phase_id: `${id}-${code}`,
          phase_name: phName,
          phase_start_date: pData.start || null,
          phase_end_date: pData.end || null,
          phase_contract_value_idr: val,
          phase_billed_amount_idr: inv,
          phase_actual_cost_idr: cost,
          phase_gross_profit_idr: profit,
          phase_gross_margin_pct: inv ? Number(((profit / inv) * 100).toFixed(2)) : 0,
          phase_progress_pct: isDone ? 100 : 0,
          phase_status: isDone ? 'Completed' : 'Not Started',
        });
      });
      const { error } = await db.from('projects').insert(rows);
      if (error) throw error;
      showToast('Proyek baru berhasil ditambahkan!', 'success');
    } else {
      const { error } = await db.from('projects').update(pjMapKeys(hdr)).eq(pjCol('project_id'), id);
      if (error) throw error;
      showToast('Proyek berhasil diperbarui!', 'success');
    }
    closeProjectModal();
    await loadProjects();
    if (pjState.detailId) renderDetail(); else renderBoard();
  } catch (err) {
    console.error(err);
    showToast('Gagal menyimpan proyek: ' + (err.message || err), 'error');
  } finally {
    btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan';
  }
}

async function deleteProject(id) {
  const p = getProject(id); if (!p) return;
  if (!confirm(`Hapus proyek "${p.name}" beserta seluruh fasenya?`)) return;
  try {
    const { error } = await db.from('projects').delete().eq(pjCol('project_id'), id);
    if (error) throw error;
    closeProjectModal();
    await loadProjects();
    if (pjState.detailId === id) closeDetail(); else renderBoard();
    showToast('Proyek berhasil dihapus.', 'success');
  } catch (err) {
    console.error(err);
    showToast('Gagal menghapus proyek: ' + (err.message || err), 'error');
  }
}

function openPhaseModal(phaseId) {
  const p = getProject(pjState.detailId); if (!p) return;
  const ph = phaseId ? p.phases.find(x => x.id === phaseId) : null;
  $('pj-phase-modal-title').textContent = ph ? 'Edit Fase Proyek' : 'Tambah Fase Proyek';
  $('phf-mode').value = ph ? 'edit' : 'add';
  $('phf-orig-id').value = ph ? ph.id : '';
  const nextIdx = p.phases.length + 1;
  $('phf-id').value = ph ? ph.id : `${p.id}-PH${nextIdx}`;
  $('phf-id').disabled = !!ph;
  $('phf-name').value = ph ? ph.name : `Fase ${nextIdx}: `;
  $('phf-status').value = ph ? (ph.status || 'Not Started') : 'Not Started';
  $('phf-start').value = ph ? ph.start : (p.start || '');
  $('phf-end').value = ph ? ph.end : (p.end || '');
  $('phf-value').value = ph ? ph.value : 0;
  $('phf-invoiced').value = ph ? ph.invoiced : 0;
  $('phf-cost').value = ph ? ph.cost : 0;
  $('phf-prog').value = ph ? ph.prog : 0;
  $('pj-phase-modal').classList.add('open');
}
function closePhaseModal() { $('pj-phase-modal').classList.remove('open'); }
window.closePhaseModal = closePhaseModal;

async function savePhaseForm() {
  const p = getProject(pjState.detailId); if (!p) return;
  const mode = $('phf-mode').value;
  const phaseId = $('phf-id').value.trim();
  const name = $('phf-name').value.trim();
  if (!phaseId || !name) { showToast('Phase ID dan Nama Fase wajib diisi.', 'error'); return; }
  const val = Math.max(0, parseInt($('phf-value').value, 10) || 0);
  const inv = Math.max(0, parseInt($('phf-invoiced').value, 10) || 0);
  const cost = Math.max(0, parseInt($('phf-cost').value, 10) || 0);
  const profit = inv - cost;
  const prog = Math.max(0, Math.min(100, parseFloat($('phf-prog').value) || 0));
  const status = $('phf-status').value;

  const btn = $('pj-phase-save-btn');
  btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';
  try {
    const phaseFields = {
      phase_id: phaseId,
      phase_name: name,
      phase_start_date: $('phf-start').value || null,
      phase_end_date: $('phf-end').value || null,
      phase_contract_value_idr: val,
      phase_billed_amount_idr: inv,
      phase_actual_cost_idr: cost,
      phase_gross_profit_idr: profit,
      phase_gross_margin_pct: inv ? Number(((profit / inv) * 100).toFixed(2)) : 0,
      phase_progress_pct: prog,
      phase_status: status,
    };
    if (mode === 'add') {
      const hdr = projectHeaderPayload(p);
      phaseFields.phase_number = p.phases.length + 1;
      const { error } = await db.from('projects').insert([pjMapKeys({ ...hdr, ...phaseFields })]);
      if (error) throw error;
      showToast('Fase berhasil ditambahkan!', 'success');
    } else {
      const origId = $('phf-orig-id').value;
      const { error } = await db.from('projects').update(pjMapKeys(phaseFields)).eq(pjCol('phase_id'), origId);
      if (error) throw error;
      showToast('Fase berhasil diperbarui!', 'success');
    }
    closePhaseModal();
    await loadProjects();
    renderDetail();
  } catch (err) {
    console.error(err);
    showToast('Gagal menyimpan fase: ' + (err.message || err), 'error');
  } finally {
    btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan Fase';
  }
}

async function deletePhase(phaseId) {
  const p = getProject(pjState.detailId); if (!p) return;
  if (p.phases.length <= 1) {
    showToast('Proyek harus memiliki minimal 1 fase. Gunakan Hapus Proyek jika ingin menghapus seluruh proyek.', 'error');
    return;
  }
  const ph = p.phases.find(x => x.id === phaseId);
  if (!ph || !confirm(`Hapus "${ph.name}"?`)) return;
  try {
    const { error } = await db.from('projects').delete().eq(pjCol('phase_id'), phaseId);
    if (error) throw error;
    await loadProjects();
    renderDetail();
    showToast('Fase berhasil dihapus.', 'success');
  } catch (err) {
    console.error(err);
    showToast('Gagal menghapus fase: ' + (err.message || err), 'error');
  }
}

// ============================================================
// DETAIL PROYEK
// ============================================================
function destroyChart(name) { if (pjCharts[name]) { pjCharts[name].destroy(); delete pjCharts[name]; } }

function openDetail(id) {
  if (!getProject(id)) return;
  closeMenu();
  if (location.hash !== '#project=' + id) location.hash = 'project=' + id;
  else showDetailView(id);
}
function closeDetail() {
  if (location.hash) history.pushState('', document.title, location.pathname + location.search);
  showBoardView();
}
function showBoardView() {
  pjState.detailId = null;
  destroyChart('invoice'); destroyChart('pie');
  $('pj-detail').style.display = 'none';
  $('pj-board-wrap').style.display = 'block';
  renderBoard();
  window.scrollTo(0, 0);
}
function showDetailView(id) {
  const p = getProject(id);
  if (!p) { showBoardView(); return; }
  pjState.detailId = id;
  // Auto-pilih tahun yang memiliki data fase agar grafik faktur tidak kosong
  const phYears = [...new Set(p.phases.map(ph => parseInt((ph.end || ph.start || p.start || '').slice(0, 4), 10)).filter(Boolean))];
  if (phYears.length && !phYears.includes(pjState.year)) pjState.year = phYears[0];
  $('pj-board-wrap').style.display = 'none';
  $('pj-detail').style.display = 'block';
  renderDetail();
  window.scrollTo(0, 0);
}
function onHashChange() {
  const m = location.hash.match(/^#project=(.+)$/);
  if (m) showDetailView(decodeURIComponent(m[1])); else showBoardView();
}

function renderDetail() {
  const p = getProject(pjState.detailId); if (!p) return;
  const year = pjState.year;
  const { invoiced, received } = monthlyFinance(p, year);
  const cats = categoryRevenue(p);
  const dues = dueInvoices(p);
  const phases = projectPhases(p);
  const h = PJ_HEALTH[p.health] || PJ_HEALTH.none;
  const stage = PJ_STAGES.find(s => s.id === p.stage);

  const availYears = [...new Set([2027, 2026, 2025, ...p.phases.map(ph => parseInt((ph.end || ph.start || '').slice(0, 4), 10)).filter(Boolean)])].sort((a, b) => b - a);
  const yearOpts = availYears.map(y => `<option value="${y}" ${y === year ? 'selected' : ''}>${y}</option>`).join('');

  const totalAmount = dues.reduce((s, d) => s + d.amount, 0);
  const sumValue = phases.reduce((s, x) => s + x.value, 0);
  const sumInv = phases.reduce((s, x) => s + x.invoiced, 0);
  const sumCost = phases.reduce((s, x) => s + x.cost, 0);
  const sumProfit = sumInv - sumCost;

  $('pj-detail').innerHTML = `
    <div class="pd-top">
      <a class="pd-back" id="pd-back" href="#"><i class="fa-solid fa-arrow-left"></i> Semua Proyek</a>
      <div style="display:flex;gap:8px;align-items:center">
        <button class="btn btn-secondary btn-sm" id="pd-edit"><i class="fa-solid fa-pen"></i> Edit Proyek</button>
        <button class="btn btn-danger btn-sm" id="pd-del"><i class="fa-solid fa-trash"></i> Hapus</button>
        <select class="pd-year" id="pd-year-top" aria-label="Pilih tahun">${yearOpts}</select>
      </div>
    </div>
    <div class="pd-head">
      <div>
        <h1 class="pd-title">Ringkasan Proyek: ${pjEsc(p.name)}</h1>
        <div class="pd-sub">${p.id} • ${pjEsc(p.category)} • ${pjEsc(p.branch)}</div>
        <div class="pd-meta">
          <span><i class="fa-regular fa-building"></i> ${pjEsc(p.customer)}${p.customerId ? ' (' + pjEsc(p.customerId) + ')' : ''}</span>
          <span>${avatarHTML(p.manager, 22)} ${pjEsc(p.manager)}</span>
          <span><i class="fa-regular fa-calendar"></i> ${formatDateShort(p.start)} – ${formatDateShort(p.end)}</span>
          <span><i class="fa-solid fa-layer-group"></i> ${stage ? stage.label : '-'}</span>
          <span class="badge ${h.badge}">${pjEsc(p.status)}</span>
        </div>
      </div>
      <div class="pd-progress">
        <div class="lbl"><span>Progres Keseluruhan</span><span>${p.progress}%</span></div>
        <div class="track"><div class="fill" style="width:${p.progress}%"></div></div>
        <div style="font-size:0.74rem;color:var(--text-muted);margin-top:6px">Nilai kontrak <strong>${formatRupiah(p.contract)}</strong></div>
      </div>
    </div>

    <div class="pd-body">
      <div class="pd-grid">
        <div class="pd-panel">
          <div class="pd-kpis">
            <div class="pd-kpi">
              <div class="pd-kpi-icon" style="background:#DBEEFE;color:#1E9BEA"><i class="fa-solid fa-file-invoice-dollar"></i></div>
              <div>
                <div class="pd-kpi-value">${shortRp(sumInv)}</div>
                <div class="pd-kpi-label">Total Tertagih (Billed) • Kontrak ${shortRp(p.contract)}</div>
              </div>
            </div>
            <div class="pd-kpi">
              <div class="pd-kpi-icon" style="background:#D9F7E8;color:#16A34A"><i class="fa-solid fa-coins"></i></div>
              <div>
                <div class="pd-kpi-value">${shortRp(sumCost)}</div>
                <div class="pd-kpi-label">Biaya Aktual • Laba Kotor <strong style="color:var(--success)">${shortRp(sumProfit)}</strong></div>
              </div>
            </div>
          </div>
          <div class="pd-chart-wrap">
            <div class="pd-chart-head">
              <h3>Tagihan Fase per Bulan (${year})</h3>
              <select class="pd-year" id="pd-year-chart" aria-label="Tahun grafik" style="padding:4px 8px">${yearOpts}</select>
            </div>
            <div class="pd-chart"><canvas id="pdInvoiceChart"></canvas></div>
          </div>
        </div>

        <div class="pd-panel pd-pie-wrap">
          <h3>Distribusi Nilai / Tagihan per Fase</h3>
          <div class="pd-pie"><canvas id="pdPieChart"></canvas></div>
          <div class="pd-legend">${cats.map((c, i) => `<span><i style="background:${PJ_PIE_COLORS[i % PJ_PIE_COLORS.length]}"></i>${pjEsc(c.name)}</span>`).join('')}</div>
        </div>
      </div>

      <div class="pd-panel pd-table-panel">
        <div class="pd-table-head"><h2 class="pd-section-title" style="margin:0">Faktur Jatuh Tempo (Overdue Invoice)</h2></div>
        <table>
          <thead><tr>
            <th>Proyek</th><th>Pelanggan</th><th>Status Faktur</th><th>Jatuh Tempo</th>
            <th class="text-right">Jumlah Tertunggak</th><th>Manajer Proyek</th>
          </tr></thead>
          <tbody>${dues.length ? dues.map(d => {
            return `<tr>
              <td><div class="pd-user"><span class="pj-avatar" style="background:#DC2626;width:26px;height:26px">P</span>${pjEsc(p.name)}</div></td>
              <td>${pjEsc(p.customer)}</td>
              <td style="font-size:0.82rem"><span class="badge badge-danger">${pjEsc(d.status)}</span></td>
              <td>${formatDateShort(d.due)} ${d.daysOverdue > 0 ? `<span class="badge badge-danger" style="margin-left:4px">${d.daysOverdue} hari</span>` : ''}</td>
              <td class="text-right" style="font-weight:700;color:var(--danger)">${formatRupiah(d.amount)}</td>
              <td><div class="pd-user">${avatarHTML(d.user, 28)}<div style="font-size:0.8rem;font-weight:600">${pjEsc(d.user)}</div></div></td>
            </tr>`;
          }).join('') + `<tr class="pd-total-row"><td colspan="4">TOTAL TUNGGAKAN</td><td class="text-right">${formatRupiah(totalAmount)}</td><td></td></tr>`
          : `<tr><td colspan="6"><div class="empty-state" style="padding:24px"><p>${pjEsc(p.invoiceStatus || 'Tidak ada faktur tertunggak untuk proyek ini.')}</p></div></td></tr>`}</tbody>
        </table>
      </div>

      <div class="pd-panel pd-table-panel">
        <div class="pd-table-head" style="display:flex;justify-content:space-between;align-items:center">
          <h2 class="pd-section-title" style="margin:0">Ringkasan Fase Proyek</h2>
          <button class="btn btn-primary btn-sm" id="pd-add-phase"><i class="fa-solid fa-plus"></i> Tambah Fase</button>
        </div>
        <table>
          <thead><tr>
            <th>Fase &amp; Jadwal</th><th class="text-right">Nilai Kontrak</th><th class="text-right">Tertagih</th>
            <th class="text-right">Biaya Aktual</th><th class="text-right">Laba Kotor</th><th>Progres</th><th>Status</th><th style="text-align:center">Aksi</th>
          </tr></thead>
          <tbody>${phases.map(x => {
            const st = ({
              'Completed':   ['Selesai', 'badge-success'],
              'In Progress': ['Berjalan', 'badge-info'],
              'Not Started': ['Belum Mulai', 'badge-neutral'],
              'Pending':     ['Belum Mulai', 'badge-neutral'],
              'Delayed':     ['Terlambat', 'badge-danger'],
              'On Hold':     ['Ditunda', 'badge-warning'],
              'Cancelled':   ['Dibatalkan', 'badge-danger'],
            })[x.status] || [x.status || '-', 'badge-neutral'];
            return `<tr>
              <td>
                <div style="font-weight:600">${pjEsc(x.name)}</div>
                ${(x.start || x.end) ? `<div class="td-secondary">${formatDateShort(x.start)} – ${formatDateShort(x.end)}</div>` : ''}
              </td>
              <td class="text-right">${formatRupiah(x.value)}</td>
              <td class="text-right">${formatRupiah(x.invoiced)}</td>
              <td class="text-right" style="color:var(--danger)">${formatRupiah(x.cost)}</td>
              <td class="text-right" style="color:var(--success);font-weight:600">
                ${formatRupiah(x.profit)}
                ${x.margin ? `<div class="td-secondary">${Number(x.margin).toFixed(1)}%</div>` : ''}
              </td>
              <td><div class="pd-phase-bar"><div class="track"><div class="fill" style="width:${x.prog}%"></div></div><em>${x.prog}%</em></div></td>
              <td><span class="badge ${st[1]}">${st[0]}</span></td>
              <td style="text-align:center">
                <div style="display:flex;gap:4px;justify-content:center">
                  <button class="btn btn-sm btn-secondary btn-icon" data-ph-edit="${pjEsc(x.id)}" title="Edit Fase"><i class="fa-solid fa-pen"></i></button>
                  <button class="btn btn-sm btn-danger btn-icon" data-ph-del="${pjEsc(x.id)}" title="Hapus Fase"><i class="fa-solid fa-trash"></i></button>
                </div>
              </td>
            </tr>`;
          }).join('')}
          <tr class="pd-total-row"><td>TOTAL</td><td class="text-right">${formatRupiah(sumValue)}</td><td class="text-right">${formatRupiah(sumInv)}</td>
            <td class="text-right">${formatRupiah(sumCost)}</td><td class="text-right">${formatRupiah(sumProfit)}</td><td colspan="3"></td></tr>
          </tbody>
        </table>
      </div>
    </div>`;

  // Event
  $('pd-back').addEventListener('click', e => { e.preventDefault(); closeDetail(); });
  $('pd-edit').addEventListener('click', () => openProjectModal(p.id));
  $('pd-del').addEventListener('click', () => deleteProject(p.id));
  $('pd-add-phase').addEventListener('click', () => openPhaseModal(null));
  $('pj-detail').querySelectorAll('[data-ph-edit]').forEach(b => b.addEventListener('click', () => openPhaseModal(b.dataset.phEdit)));
  $('pj-detail').querySelectorAll('[data-ph-del]').forEach(b => b.addEventListener('click', () => deletePhase(b.dataset.phDel)));
  const setYear = e => { pjState.year = +e.target.value; renderDetail(); };
  $('pd-year-top').addEventListener('change', setYear);
  $('pd-year-chart').addEventListener('change', setYear);

  drawInvoiceChart(invoiced, received);
  drawPieChart(cats);
}

function drawInvoiceChart(invoiced, received) {
  destroyChart('invoice');
  pjCharts.invoice = new Chart($('pdInvoiceChart'), {
    type: 'bar',
    data: {
      labels: MONTHS_ABBR,
      datasets: [
        { label: 'Ditagih (Billed)', data: invoiced, backgroundColor: '#1E9BEA', borderRadius: 3, maxBarThickness: 22 },
        { label: 'Terbayar (Est.)',  data: received, backgroundColor: '#34D399', borderRadius: 3, maxBarThickness: 22 },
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
        y: { beginAtZero: true, grid: { color: '#F1F5F9' }, ticks: { font: { size: 10, family: 'Inter' }, color: '#94A3B8', callback: axisRp } }
      }
    }
  });
}

const pjPctPlugin = {
  id: 'pjPct',
  afterDatasetsDraw(chart) {
    const { ctx } = chart, ds = chart.data.datasets[0], total = ds.data.reduce((a, b) => a + b, 0);
    chart.getDatasetMeta(0).data.forEach((arc, i) => {
      if (!total || ds.data[i] / total < 0.05) return;
      const pos = arc.tooltipPosition();
      ctx.save(); ctx.fillStyle = '#fff'; ctx.font = '700 12px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText((ds.data[i] / total * 100).toFixed(1) + '%', pos.x, pos.y); ctx.restore();
    });
  }
};

function drawPieChart(cats) {
  destroyChart('pie');
  const total = cats.reduce((s, c) => s + c.value, 0);
  pjCharts.pie = new Chart($('pdPieChart'), {
    type: 'pie',
    data: { labels: cats.map(c => c.name), datasets: [{ data: cats.map(c => c.value), backgroundColor: PJ_PIE_COLORS.slice(0, cats.length), borderColor: '#fff', borderWidth: 2 }] },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: c => ` ${c.label}: ${formatRupiah(c.parsed)} (${total ? (c.parsed / total * 100).toFixed(1) : 0}%)` } }
      }
    },
    plugins: [pjPctPlugin]
  });
}

// ============================================================
// INIT
// ============================================================
function initProjects() {
  $('pj-filter').innerHTML = '<option value="">Filters: Semua Status</option>' +
    Object.entries(PJ_HEALTH).map(([id, v]) => `<option value="${id}">Status: ${v.label}</option>`).join('');

  const pjSearchEl = $('pj-search');
  const initQ = (pjSearchEl && pjSearchEl.value) || (typeof getInitialUrlSearch === 'function' ? getInitialUrlSearch() : '');
  if (initQ) {
    pjState.q = initQ;
    if (pjSearchEl) pjSearchEl.value = initQ;
  }
  pjSearchEl.addEventListener('input', e => { pjState.q = e.target.value; renderBoard(); });
  $('pj-filter').addEventListener('change', e => { pjState.health = e.target.value; renderBoard(); });
  $('pj-group').addEventListener('change', e => { pjState.groupBy = e.target.value; renderBoard(); });
  $('pj-fav').addEventListener('click', e => {
    pjState.favOnly = !pjState.favOnly;
    e.currentTarget.classList.toggle('active', pjState.favOnly);
    e.currentTarget.setAttribute('aria-pressed', pjState.favOnly);
    renderBoard();
  });
  const setView = v => {
    pjState.view = v;
    $('pj-view-kanban').classList.toggle('active', v === 'kanban');
    $('pj-view-list').classList.toggle('active', v === 'list');
    renderBoard();
  };
  $('pj-view-kanban').addEventListener('click', () => setView('kanban'));
  $('pj-view-list').addEventListener('click', () => setView('list'));
  $('pj-new-btn').addEventListener('click', () => openProjectModal(null));
  $('pj-save-btn').addEventListener('click', saveProjectForm);
  $('pj-delete-btn').addEventListener('click', () => deleteProject($('pf-id').value));
  $('pj-phase-save-btn').addEventListener('click', savePhaseForm);
  document.addEventListener('click', e => {
    if (e.target.id === 'pj-modal') closeProjectModal();
    if (e.target.id === 'pj-phase-modal') closePhaseModal();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeProjectModal(); closePhaseModal(); closeMenu(); } });

  bindBoard();
  window.addEventListener('hashchange', onHashChange);
  onHashChange();
}

(async () => {
  const session = await requireAuth();
  if (!session) return;
  await loadProjects();
  initProjects();
})();
