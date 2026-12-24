// ============================================================
// CALENDAR.JS - Kalender ERP (Per Bulan & Per Tahun)
// Sinkronisasi langsung dengan tabel Supabase `tasks` +
// dukungan Rencana (Plan), Tugas (Tasks), dan Deadline di tiap tanggal.
// ============================================================

const CAL_STORAGE_KEY = 'erp_calendar_events_v1';

const CAL_MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const CAL_DAYS_SHORT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function toIsoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getTodayIso() {
  return toIsoDate(new Date());
}

function calEsc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function formatFullDateId(iso) {
  if (!iso) return '-';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  if (isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

// ============================================================
// STATE
// ============================================================
const TODAY_OBJ = new Date();
const CAL_STATE = {
  view: 'month', // default: tampilan per bulan ('month' | 'year')
  year: TODAY_OBJ.getFullYear(),
  month: TODAY_OBJ.getMonth(), // 0-11
  selectedDate: getTodayIso(),
  sideTypeFilter: '',
  search: '',
  typeFilter: '',
  moduleFilter: '',
  hideCompleted: false,
  supabaseTasks: [],
  customEvents: [],
  editingItem: null,
  detailItem: null,
};

// ============================================================
// CUSTOM EVENTS STORAGE (Supabase `calendar_events` + fallback lokal)
// ============================================================
function loadCustomEvents() {
  try {
    const raw = localStorage.getItem(CAL_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    CAL_STATE.customEvents = Array.isArray(parsed) ? parsed : [];
  } catch {
    CAL_STATE.customEvents = [];
  }
}

function saveCustomEvents() {
  try {
    localStorage.setItem(CAL_STORAGE_KEY, JSON.stringify(CAL_STATE.customEvents));
  } catch (e) {
    console.error('Gagal menyimpan cache event kalender:', e);
  }
}

async function syncCalendarEventsFromSupabase() {
  if (typeof db === 'undefined' || !isSupabaseConfigured()) return;
  try {
    const { data, error } = await db
      .from('calendar_events')
      .select('*')
      .order('event_date', { ascending: true });
    if (error) return; // tabel belum dibuat, tetap pakai lokal

    if (Array.isArray(data) && data.length > 0) {
      CAL_STATE.customEvents = data.map(r => ({
        id: r.id,
        kind: r.kind || 'plan',
        title: r.title,
        date: String(r.event_date || '').slice(0, 10),
        time: r.event_time || '',
        priority: r.priority || 'Medium',
        status: r.status || 'To Do',
        module: r.module_name || '-',
        assignee: r.assignee || '-',
        branch: r.branch || 'Jakarta HQ',
        description: r.description || '',
      }));
      saveCustomEvents();
    } else if (CAL_STATE.customEvents.length > 0) {
      // Auto-migrasi event kustom lokal ke Supabase calendar_events
      const curUser = JSON.parse(localStorage.getItem('erp_user') || '{}');
      const rows = CAL_STATE.customEvents.map(ev => ({
        id: ev.id,
        kind: ev.kind || 'plan',
        title: ev.title,
        event_date: ev.date,
        event_time: ev.time || null,
        priority: ev.priority || 'Medium',
        status: ev.status || 'To Do',
        module_name: ev.module || null,
        assignee: ev.assignee || null,
        branch: ev.branch || 'Jakarta HQ',
        description: ev.description || null,
        created_by: curUser.email || curUser.name || 'Administrator',
      }));
      await db.from('calendar_events').upsert(rows, { onConflict: 'id' });
    }
    renderCalendarAll();
  } catch {}
}

// ============================================================
// NORMALISASI & PENGGABUNGAN EVENT (Tasks Supabase + Custom Plans/Deadlines)
// ============================================================
function classifyTaskKind(t) {
  const tags = String(t.tags || '').toLowerCase();
  if (tags.includes('deadline')) return 'deadline';
  if (tags.includes('plan') || tags.includes('rencana')) return 'plan';
  if (t.is_overdue === 'Yes' || t.priority === 'Urgent') return 'deadline';
  return 'task';
}

function getAllUnifiedEvents() {
  const todayIso = getTodayIso();

  // 1. Tugas dari Supabase `tasks` (disinkronkan berdasarkan due_date / start_date)
  const taskItems = CAL_STATE.supabaseTasks.map(t => {
    const date = String(t.due_date || t.start_date || t.created_date || '').slice(0, 10);
    const kind = classifyTaskKind(t);
    const done = t.task_status === 'Completed' || t.task_status === 'Cancelled';
    const overdue = !done && (t.is_overdue === 'Yes' || (date && date < todayIso));
    return {
      uid: `task:${t.task_id}`,
      source: 'supabase',
      id: t.task_id,
      code: t.task_code || '',
      kind, // 'task' | 'deadline' | 'plan'
      title: t.task_title || t.task_id,
      description: t.task_description || '',
      date,
      time: '',
      priority: t.priority || 'Medium',
      status: t.task_status || 'To Do',
      module: t.erp_module || '-',
      assignee: t.assignee_name || '-',
      branch: t.branch_location || '-',
      progress: Number(t.progress_pct) || 0,
      tags: t.tags || '',
      done,
      overdue,
      raw: t,
    };
  }).filter(it => it.date);

  // 2. Rencana / Deadline kustom dari kalender (localStorage)
  const customItems = CAL_STATE.customEvents.map(c => {
    const done = c.status === 'Completed';
    const overdue = !done && c.date && c.date < todayIso;
    return {
      uid: `local:${c.id}`,
      source: 'local',
      id: c.id,
      code: c.kind === 'plan' ? 'PLAN' : 'DLN',
      kind: c.kind || 'plan',
      title: c.title,
      description: c.description || '',
      date: c.date,
      time: c.time || '',
      priority: c.priority || 'Medium',
      status: c.status || 'To Do',
      module: c.module || 'General',
      assignee: c.assignee || '-',
      branch: c.branch || 'Jakarta HQ',
      progress: done ? 100 : 0,
      tags: c.kind,
      done,
      overdue,
      raw: c,
    };
  }).filter(it => it.date);

  return [...customItems, ...taskItems];
}

function getFilteredEvents() {
  const all = getAllUnifiedEvents();
  const q = CAL_STATE.search.trim().toLowerCase();
  return all.filter(ev => {
    if (CAL_STATE.typeFilter && ev.kind !== CAL_STATE.typeFilter) return false;
    if (CAL_STATE.moduleFilter && ev.module !== CAL_STATE.moduleFilter) return false;
    if (CAL_STATE.hideCompleted && ev.done) return false;
    if (q) {
      const hay = `${ev.id} ${ev.code} ${ev.title} ${ev.description} ${ev.module} ${ev.assignee} ${ev.branch} ${ev.tags}`;
      if (!matchesSearchQuery(hay, q)) return false;
    }
    return true;
  });
}

function groupByDate(events) {
  const map = new Map();
  // Urutkan agar item kustom (Plan/Deadline), item aktif, dan prioritas tinggi tampil lebih atas di sel
  const prioWeight = { Urgent: 0, High: 1, Medium: 2, Low: 3 };
  const kindWeight = { plan: 0, deadline: 1, task: 2 };
  const sorted = events.slice().sort((a, b) => {
    if (a.source !== b.source) return a.source === 'local' ? -1 : 1;
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (kindWeight[a.kind] !== kindWeight[b.kind]) return kindWeight[a.kind] - kindWeight[b.kind];
    return (prioWeight[a.priority] ?? 2) - (prioWeight[b.priority] ?? 2);
  });

  sorted.forEach(ev => {
    if (!map.has(ev.date)) map.set(ev.date, []);
    map.get(ev.date).push(ev);
  });
  return map;
}

// ============================================================
// LOAD SUPABASE TASKS
// ============================================================
async function syncTasksFromSupabase() {
  const syncEl = document.getElementById('cal-sync-status');
  if (syncEl) syncEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyinkronkan Tasks...';
  try {
    CAL_STATE.supabaseTasks = await fetchAllRows('tasks', { orderBy: 'due_date', ascending: true });
    populateModuleFilter();
    if (syncEl) {
      syncEl.innerHTML = `<i class="fa-solid fa-circle-check" style="color:var(--success)"></i> Tersinkron: ${CAL_STATE.supabaseTasks.length.toLocaleString('id-ID')} Tasks + ${CAL_STATE.customEvents.length} Agenda`;
    }
    renderCalendarAll();
  } catch (err) {
    console.error('Gagal sinkron Tasks ke kalender:', err);
    if (syncEl) {
      syncEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="color:var(--danger)"></i> Gagal memuat Tasks`;
    }
    showToast(`Gagal sinkronisasi Tasks: ${err.message}`, 'error');
    renderCalendarAll();
  }
}

function populateModuleFilter() {
  const sel = document.getElementById('cal-module-filter');
  if (!sel) return;
  const prev = sel.value;
  const mods = [...new Set(getAllUnifiedEvents().map(e => e.module).filter(Boolean))].sort();
  sel.innerHTML = '<option value="">Semua Modul</option>' +
    mods.map(m => `<option value="${calEsc(m)}" data-i18n-ignore="true" ${prev === m ? 'selected' : ''}>${calEsc(m)}</option>`).join('');
}

// ============================================================
// RENDER SUMMARY CARDS (4 KARTU KPI ATAS)
// ============================================================
function renderSummaryCards(filteredEvents) {
  const todayIso = getTodayIso();
  const in7 = new Date();
  in7.setDate(in7.getDate() + 7);
  const in7Iso = toIsoDate(in7);

  const ymPrefix = `${CAL_STATE.year}-${String(CAL_STATE.month + 1).padStart(2, '0')}`;
  const yrPrefix = `${CAL_STATE.year}-`;

  const todayCount = filteredEvents.filter(e => e.date === todayIso).length;
  const periodEvents = filteredEvents.filter(e =>
    CAL_STATE.view === 'month' ? e.date.startsWith(ymPrefix) : e.date.startsWith(yrPrefix)
  );
  const upcoming7 = filteredEvents.filter(e => !e.done && e.date >= todayIso && e.date <= in7Iso).length;
  const overdueCount = filteredEvents.filter(e => e.overdue).length;

  const periodLabel = CAL_STATE.view === 'month'
    ? `Agenda ${CAL_MONTHS_ID[CAL_STATE.month]} ${CAL_STATE.year}`
    : `Agenda Tahun ${CAL_STATE.year}`;

  const cards = [
    { label: 'Agenda Hari Ini (Present)', icon: 'fa-calendar-day',        value: todayCount.toLocaleString('id-ID') },
    { label: periodLabel,                 icon: 'fa-calendar-days',       value: periodEvents.length.toLocaleString('id-ID') },
    { label: 'Deadline 7 Hari Ke Depan',  icon: 'fa-hourglass-half',      value: upcoming7.toLocaleString('id-ID') },
    { label: 'Terlambat (Overdue)',       icon: 'fa-triangle-exclamation', value: overdueCount.toLocaleString('id-ID') },
  ];

  document.getElementById('cal-summary').innerHTML = cards.map(c => `
    <div class="card stat-card">
      <div class="card-title"><i class="fa-solid ${c.icon}"></i> ${calEsc(c.label)}</div>
      <div class="stat-value">${calEsc(c.value)}</div>
    </div>
  `).join('');
}

// ============================================================
// RENDER MONTH VIEW (DEFAULT)
// ============================================================
function renderMonthView(dateMap) {
  const year = CAL_STATE.year;
  const month = CAL_STATE.month;
  const todayIso = getTodayIso();

  document.getElementById('cal-period-title').textContent = `${CAL_MONTHS_ID[month]} ${year}`;

  // Senin = 0 .. Minggu = 6
  const firstOfMonth = new Date(year, month, 1);
  const startDow = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((startDow + daysInMonth) / 7) * 7;

  const cellsHtml = [];
  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, month, 1 - startDow + i);
    const iso = toIsoDate(cellDate);
    const inMonth = cellDate.getMonth() === month;
    const dow = i % 7;
    const isWeekend = dow === 5 || dow === 6;
    const isToday = iso === todayIso;
    const isSelected = iso === CAL_STATE.selectedDate;

    const evs = dateMap.get(iso) || [];
    const maxPills = 3;
    const shown = evs.slice(0, maxPills);
    const extra = evs.length - shown.length;

    const pillsHtml = shown.map(ev => {
      const cls = `cal-ev-pill kind-${ev.kind}${ev.done ? ' is-done' : ''}`;
      const prefix = ev.time ? `${ev.time} ` : '';
      return `<div class="${cls}" data-ev-uid="${calEsc(ev.uid)}" title="${calEsc(ev.title)} (${calEsc(ev.kind.toUpperCase())} • ${calEsc(ev.status)})">${calEsc(prefix + ev.title)}</div>`;
    }).join('');

    const moreHtml = extra > 0
      ? `<div class="cal-more-pill" data-select-date="${iso}">+${extra} lainnya</div>`
      : '';

    const classes = [
      'cal-cell',
      !inMonth ? 'is-other-month' : '',
      isWeekend ? 'is-weekend' : '',
      isToday ? 'is-today' : '',
      isSelected ? 'is-selected' : '',
    ].filter(Boolean).join(' ');

    cellsHtml.push(`
      <div class="${classes}" data-cell-date="${iso}">
        <div class="cal-cell-top">
          <span class="cal-day-left">
            <span class="cal-day-num">${cellDate.getDate()}</span>
            ${isToday ? '<span class="cal-today-tag">Hari Ini</span>' : ''}
          </span>
          <button type="button" class="cal-cell-add" data-quick-add="${iso}" title="Tambah rencana / tugas / deadline di ${iso}" aria-label="Tambah agenda">
            <i class="fa-solid fa-plus"></i>
          </button>
        </div>
        ${pillsHtml}
        ${moreHtml}
      </div>
    `);
  }

  const gridEl = document.getElementById('cal-days-grid');
  gridEl.innerHTML = cellsHtml.join('');

  // Bind cell clicks
  gridEl.querySelectorAll('[data-cell-date]').forEach(cell => {
    cell.addEventListener('click', (e) => {
      const quickBtn = e.target.closest('[data-quick-add]');
      if (quickBtn) {
        e.stopPropagation();
        selectDate(quickBtn.dataset.quickAdd);
        openEventForm(null, quickBtn.dataset.quickAdd);
        return;
      }
      const evEl = e.target.closest('[data-ev-uid]');
      if (evEl) {
        e.stopPropagation();
        const item = getAllUnifiedEvents().find(x => x.uid === evEl.dataset.evUid);
        if (item) openDetailModal(item);
        return;
      }
      selectDate(cell.dataset.cellDate);
    });
  });

  renderSelectedDayPanel(dateMap);
}

// ============================================================
// RENDER SELECTED DAY SIDE PANEL
// ============================================================
function selectDate(iso) {
  CAL_STATE.selectedDate = iso;
  // Jika tanggal yang dipilih ada di bulan berbeda, tetap sorot di grid aktif
  document.querySelectorAll('.cal-cell').forEach(el => {
    el.classList.toggle('is-selected', el.dataset.cellDate === iso);
  });
  const dateMap = groupByDate(getFilteredEvents());
  renderSelectedDayPanel(dateMap);
}

function renderSelectedDayPanel(dateMap) {
  const iso = CAL_STATE.selectedDate;
  const isToday = iso === getTodayIso();

  document.getElementById('cal-side-eyebrow').innerHTML = isToday
    ? '<i class="fa-solid fa-circle-dot"></i> Hari Ini (Present)'
    : 'Agenda Tanggal Terpilih';
  document.getElementById('cal-side-date').textContent = formatFullDateId(iso);

  const allForDay = dateMap.get(iso) || [];
  const shown = CAL_STATE.sideTypeFilter
    ? allForDay.filter(e => e.kind === CAL_STATE.sideTypeFilter)
    : allForDay;

  const listEl = document.getElementById('cal-side-list');
  if (!shown.length) {
    listEl.innerHTML = `
      <div class="empty-state" style="padding:28px 12px;">
        <i class="fa-regular fa-calendar-plus" style="font-size:1.8rem;color:var(--text-muted);margin-bottom:8px;"></i>
        <p style="margin-bottom:10px;">Belum ada agenda pada tanggal ini.</p>
        <button type="button" class="btn btn-secondary btn-sm" id="cal-empty-add-btn">
          <i class="fa-solid fa-plus"></i> Tambah Rencana / Tugas / Deadline
        </button>
      </div>
    `;
    document.getElementById('cal-empty-add-btn')?.addEventListener('click', () => openEventForm(null, iso));
    return;
  }

  const kindLabel = { plan: 'Rencana', task: 'Tugas', deadline: 'Deadline' };
  const kindBadge = { plan: 'badge-purple', task: 'badge-info', deadline: 'badge-danger' };

  listEl.innerHTML = shown.map(ev => `
    <div class="cal-side-item kind-${ev.kind}${ev.done ? ' is-done' : ''}" data-side-uid="${calEsc(ev.uid)}">
      <div class="cal-si-top">
        <span class="badge ${ev.done ? 'badge-success' : kindBadge[ev.kind]}">${kindLabel[ev.kind] || 'Agenda'}</span>
        <span style="font-size:0.7rem;color:var(--text-muted);font-weight:600">${calEsc(ev.time || ev.priority)}</span>
      </div>
      <div class="cal-si-title">${calEsc(ev.title)}</div>
      <div class="cal-si-meta">
        <span><i class="fa-regular fa-user"></i> ${calEsc(ev.assignee)}</span>
        <span>${calEsc(ev.status)}</span>
      </div>
    </div>
  `).join('');

  listEl.querySelectorAll('[data-side-uid]').forEach(el => {
    el.addEventListener('click', () => {
      const item = getAllUnifiedEvents().find(x => x.uid === el.dataset.sideUid);
      if (item) openDetailModal(item);
    });
  });
}

// ============================================================
// RENDER YEAR VIEW (12 BULAN DALAM 1 LAYAR)
// ============================================================
function renderYearView(dateMap) {
  const year = CAL_STATE.year;
  const todayIso = getTodayIso();
  const todayNow = new Date();

  document.getElementById('cal-period-title').textContent = `Tahun ${year}`;

  const monthsHtml = [];
  for (let m = 0; m < 12; m++) {
    const first = new Date(year, m, 1);
    const startDow = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(year, m + 1, 0).getDate();
    const isCurMonth = year === todayNow.getFullYear() && m === todayNow.getMonth();

    let monthEvCount = 0;
    const dayCells = [];

    for (let e = 0; e < startDow; e++) {
      dayCells.push('<div class="cal-mm-day is-empty"></div>');
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const evs = dateMap.get(iso) || [];
      monthEvCount += evs.length;

      const isToday = iso === todayIso;
      const hasPlan = evs.some(x => x.kind === 'plan' && !x.done);
      const hasTask = evs.some(x => x.kind === 'task' && !x.done);
      const hasDeadline = evs.some(x => x.kind === 'deadline' && !x.done);
      const hasDone = evs.length > 0 && !hasPlan && !hasTask && !hasDeadline;

      const dots = [];
      if (hasPlan) dots.push('<i style="background:#7C3AED"></i>');
      if (hasTask) dots.push('<i style="background:#0284C7"></i>');
      if (hasDeadline) dots.push('<i style="background:#DC2626"></i>');
      if (hasDone) dots.push('<i style="background:#16A34A"></i>');

      const tooltip = `${d} ${CAL_MONTHS_ID[m]} ${year}${isToday ? ' (Hari Ini)' : ''} — ${evs.length} agenda`;

      dayCells.push(`
        <div class="cal-mm-day ${isToday ? 'is-today' : ''} ${evs.length ? 'has-ev' : ''}" data-yr-date="${iso}" title="${calEsc(tooltip)}">
          <span>${d}</span>
          ${dots.length ? `<span class="cal-mm-dots">${dots.join('')}</span>` : ''}
        </div>
      `);
    }

    monthsHtml.push(`
      <div class="cal-mini-month ${isCurMonth ? 'is-current-month' : ''}">
        <div class="cal-mm-head">
          <span class="cal-mm-title" data-jump-month="${m}">${CAL_MONTHS_ID[m]}${isCurMonth ? ' • Bulan Ini' : ''}</span>
          <span class="cal-mm-count">${monthEvCount.toLocaleString('id-ID')}</span>
        </div>
        <div class="cal-mm-weekdays">
          ${CAL_DAYS_SHORT.map(dn => `<div>${dn[0]}</div>`).join('')}
        </div>
        <div class="cal-mm-days">${dayCells.join('')}</div>
      </div>
    `);
  }

  const yearGrid = document.getElementById('cal-year-grid');
  yearGrid.innerHTML = monthsHtml.join('');

  // Klik nama bulan -> pindah ke tampilan Per Bulan di bulan tsb
  yearGrid.querySelectorAll('[data-jump-month]').forEach(el => {
    el.addEventListener('click', () => {
      CAL_STATE.month = Number(el.dataset.jumpMonth);
      switchCalendarView('month');
    });
  });

  // Klik tanggal di Year View -> pindah ke Per Bulan tepat pada tanggal tsb agar bisa lihat/isi agenda
  yearGrid.querySelectorAll('[data-yr-date]').forEach(el => {
    el.addEventListener('click', () => {
      const iso = el.dataset.yrDate;
      const [y, m] = iso.split('-').map(Number);
      CAL_STATE.year = y;
      CAL_STATE.month = m - 1;
      CAL_STATE.selectedDate = iso;
      switchCalendarView('month');
    });
  });
}

// ============================================================
// MASTER RENDER & VIEW SWITCH
// ============================================================
function renderCalendarAll() {
  const filtered = getFilteredEvents();
  const dateMap = groupByDate(filtered);
  renderSummaryCards(filtered);

  if (CAL_STATE.view === 'year') {
    document.getElementById('cal-month-view').style.display = 'none';
    document.getElementById('cal-year-view').style.display = 'block';
    renderYearView(dateMap);
  } else {
    document.getElementById('cal-month-view').style.display = 'grid';
    document.getElementById('cal-year-view').style.display = 'none';
    renderMonthView(dateMap);
  }
}

function switchCalendarView(mode) {
  CAL_STATE.view = mode === 'year' ? 'year' : 'month';
  const mBtn = document.getElementById('cal-view-month');
  const yBtn = document.getElementById('cal-view-year');
  mBtn.classList.toggle('active', CAL_STATE.view === 'month');
  yBtn.classList.toggle('active', CAL_STATE.view === 'year');
  mBtn.setAttribute('aria-selected', String(CAL_STATE.view === 'month'));
  yBtn.setAttribute('aria-selected', String(CAL_STATE.view === 'year'));
  renderCalendarAll();
}

// ============================================================
// MODAL DETAIL & MODAL TAMBAH/EDIT (RENCANA / TUGAS / DEADLINE)
// ============================================================
function openDetailModal(item) {
  if (!item) return;
  CAL_STATE.detailItem = item;
  const kindMap = { plan: 'Rencana / Plan', task: 'Tugas (Tasks)', deadline: 'Deadline' };
  document.getElementById('cal-detail-title').textContent = `${kindMap[item.kind] || 'Agenda'} — ${item.id}`;

  const rows = [
    ['Judul', item.title, true],
    ['Jenis', kindMap[item.kind] || item.kind],
    ['Sumber Data', item.source === 'supabase' ? 'Supabase Tasks (Tersinkron)' : 'Kalender ERP'],
    ['Tanggal / Tenggat', formatFullDateId(item.date)],
    ['Waktu', item.time || '-'],
    ['Prioritas', item.priority],
    ['Status', item.status],
    ['Modul ERP', item.module],
    ['Penanggung Jawab', item.assignee],
    ['Cabang', item.branch],
    ['Progres', `${item.progress}%`],
    ['Catatan / Deskripsi', item.description || '-', true],
  ];

  document.getElementById('cal-detail-body').innerHTML = `
    <div class="crm-detail-grid">
      ${rows.map(([lbl, val, full]) => `
        <div class="crm-detail-item ${full ? 'full' : ''}">
          <div class="crm-detail-label">${calEsc(lbl)}</div>
          <div class="crm-detail-val">${calEsc(val)}</div>
        </div>
      `).join('')}
    </div>
  `;
  document.getElementById('cal-detail-modal').classList.add('open');
}

function setFormKind(kind) {
  document.getElementById('cf-kind').value = kind;
  document.querySelectorAll('[data-pick-type]').forEach(b => {
    b.classList.toggle('active', b.dataset.pickType === kind);
  });
  const syncCb = document.getElementById('cf-sync-supabase');
  const syncWrap = document.getElementById('cf-sync-wrap');
  const prioSel = document.getElementById('cf-priority');

  if (kind === 'task') {
    syncCb.checked = true;
    syncCb.disabled = true;
    syncWrap.style.opacity = '0.8';
  } else {
    syncCb.disabled = false;
    syncWrap.style.opacity = '1';
    if (kind === 'deadline' && !CAL_STATE.editingItem) {
      prioSel.value = 'Urgent';
    }
  }
}

function openEventForm(editItem = null, defaultDate = null) {
  CAL_STATE.editingItem = editItem;
  const curUser = JSON.parse(localStorage.getItem('erp_user') || '{"name":"Administrator"}');

  document.getElementById('cal-form-title').textContent = editItem ? `Edit Agenda (${editItem.id})` : 'Tambah Agenda Kalender';
  document.getElementById('cal-form-del-btn').style.display = editItem ? 'inline-flex' : 'none';

  const kind = editItem ? editItem.kind : 'plan';
  setFormKind(kind);

  document.getElementById('cf-title').value = editItem ? editItem.title : '';
  document.getElementById('cf-date').value = editItem ? editItem.date : (defaultDate || CAL_STATE.selectedDate || getTodayIso());
  document.getElementById('cf-time').value = editItem ? (editItem.time || '') : '';
  document.getElementById('cf-priority').value = editItem ? editItem.priority : (kind === 'deadline' ? 'Urgent' : 'Medium');
  document.getElementById('cf-status').value = editItem ? editItem.status : 'To Do';
  document.getElementById('cf-module').value = editItem ? editItem.module : 'CRM & Support';
  document.getElementById('cf-assignee').value = editItem ? (editItem.assignee === '-' ? '' : editItem.assignee) : (curUser.name || '');
  document.getElementById('cf-branch').value = editItem ? editItem.branch : 'Jakarta HQ';
  document.getElementById('cf-desc').value = editItem ? (editItem.description || '') : '';
  document.getElementById('cf-sync-supabase').checked = editItem ? (editItem.source === 'supabase') : (kind === 'task');

  document.getElementById('cal-form-modal').classList.add('open');
}

function nextSupabaseTaskId() {
  let max = 0;
  CAL_STATE.supabaseTasks.forEach(t => {
    const m = String(t.task_id || '').match(/(\d+)$/);
    if (m && +m[1] > max) max = +m[1];
  });
  return `TSK-${new Date().getFullYear()}-${String(max + 1).padStart(5, '0')}`;
}

async function handleEventFormSubmit(e) {
  e.preventDefault();
  const btn = document.getElementById('cal-form-submit');
  const kind = document.getElementById('cf-kind').value;
  const title = document.getElementById('cf-title').value.trim();
  const date = document.getElementById('cf-date').value;
  const time = document.getElementById('cf-time').value;
  const priority = document.getElementById('cf-priority').value;
  const status = document.getElementById('cf-status').value;
  const moduleName = document.getElementById('cf-module').value;
  const assignee = document.getElementById('cf-assignee').value.trim() || 'Administrator';
  const branch = document.getElementById('cf-branch').value;
  const desc = document.getElementById('cf-desc').value.trim();
  const saveToSupabase = kind === 'task' || document.getElementById('cf-sync-supabase').checked;

  if (!title || !date) {
    showToast('Judul dan tanggal wajib diisi.', 'error');
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';

  try {
    const editing = CAL_STATE.editingItem;
    const todayIso = getTodayIso();
    const isOverdue = status !== 'Completed' && date < todayIso ? 'Yes' : 'No';
    const curUser = JSON.parse(localStorage.getItem('erp_user') || '{"name":"Administrator"}');

    if (saveToSupabase || (editing && editing.source === 'supabase')) {
      const tagSet = new Set(String(editing?.tags || '').split(',').map(s => s.trim()).filter(Boolean));
      if (kind === 'deadline') tagSet.add('deadline');
      if (kind === 'plan') tagSet.add('plan');

      const payload = {
        task_title: title,
        task_description: desc || (time ? `Jadwal pukul ${time}` : '-'),
        erp_module: moduleName,
        task_type: kind === 'plan' ? 'Follow-Up' : (kind === 'deadline' ? 'Audit & Review' : 'Operational'),
        project_or_board: 'Calendar Schedule',
        branch_location: branch,
        department: moduleName,
        assignee_name: assignee,
        priority,
        task_status: status,
        due_date: date,
        period_month: date.slice(0, 7),
        progress_pct: status === 'Completed' ? 100 : (editing?.progress || 0),
        completed_date: status === 'Completed' ? todayIso : null,
        is_overdue: isOverdue,
        tags: Array.from(tagSet).join(',') || kind,
      };

      if (editing && editing.source === 'supabase') {
        const mapped = mapTablePayload('tasks', payload);
        const pkCol = tableCol('tasks', 'task_id');
        const { error } = await db.from('tasks').update(mapped).eq(pkCol, editing.id);
        if (error) throw error;
        if (typeof appendAuditLog === 'function') appendAuditLog('Calendar', 'Edit Task', `${editing.id} (${date})`);
        showToast(`Tugas ${editing.id} diperbarui & tersinkron ke Tasks.`, 'success');
      } else {
        const newId = nextSupabaseTaskId();
        payload.task_id = newId;
        payload.task_code = `CAL-${newId.slice(-4)}`;
        payload.created_date = todayIso;
        payload.start_date = todayIso;
        payload.created_by_name = curUser.name || 'Administrator';
        payload.estimated_hours = 2;
        payload.actual_hours = 0;
        const mapped = mapTablePayload('tasks', payload);
        const { error } = await db.from('tasks').insert([mapped]);
        if (error) throw error;
        if (typeof appendAuditLog === 'function') appendAuditLog('Calendar', 'Tambah Task', `${newId} (${date})`);
        showToast(`Agenda ${newId} disimpan & tersinkron ke Supabase Tasks.`, 'success');
      }
      document.getElementById('cal-form-modal').classList.remove('open');
      CAL_STATE.editingItem = null;
      CAL_STATE.selectedDate = date;
      await syncTasksFromSupabase();
    } else {
      // Simpan sebagai Rencana / Deadline Kalender ke Supabase `calendar_events` (+ cache lokal)
      const evId = (editing && editing.source === 'local')
        ? editing.id
        : ((kind === 'plan' ? 'PLN-' : 'DLN-') + Date.now().toString(36).toUpperCase());
      const evObj = { id: evId, kind, title, date, time, priority, status, module: moduleName, assignee, branch, description: desc };

      if (editing && editing.source === 'local') {
        const idx = CAL_STATE.customEvents.findIndex(x => x.id === editing.id);
        if (idx >= 0) CAL_STATE.customEvents[idx] = evObj;
      } else {
        CAL_STATE.customEvents.push(evObj);
      }
      saveCustomEvents();

      try {
        await db.from('calendar_events').upsert({
          id: evId,
          kind,
          title,
          event_date: date,
          event_time: time || null,
          priority,
          status,
          module_name: moduleName,
          assignee,
          branch,
          description: desc || null,
          created_by: curUser.email || curUser.name || 'Administrator',
          updated_at: new Date().toISOString(),
        }, { onConflict: 'id' });
      } catch {}

      if (typeof appendAuditLog === 'function') {
        appendAuditLog('Calendar', editing ? 'Edit Agenda' : 'Tambah Agenda', `${title} (${date})`);
      }
      showToast(editing ? 'Agenda kalender diperbarui di Supabase.' : `${kind === 'plan' ? 'Rencana' : 'Deadline'} disimpan pada ${formatDateShort(date)}.`, 'success');
      document.getElementById('cal-form-modal').classList.remove('open');
      CAL_STATE.editingItem = null;
      CAL_STATE.selectedDate = date;
      renderCalendarAll();
    }
  } catch (err) {
    console.error('Calendar save error:', err);
    showToast(`Gagal menyimpan agenda: ${err.message}`, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan';
  }
}

async function deleteCalendarItem(item) {
  if (!item) return;
  if (!confirm(`Hapus agenda "${item.title}" (${item.id})?`)) return;
  try {
    if (item.source === 'supabase') {
      const pkCol = tableCol('tasks', 'task_id');
      const { error } = await db.from('tasks').delete().eq(pkCol, item.id);
      if (error) throw error;
      if (typeof appendAuditLog === 'function') appendAuditLog('Calendar', 'Hapus Task', item.id);
      showToast(`Tugas ${item.id} dihapus dari Supabase Tasks.`, 'info');
      await syncTasksFromSupabase();
    } else {
      CAL_STATE.customEvents = CAL_STATE.customEvents.filter(x => x.id !== item.id);
      saveCustomEvents();
      try { await db.from('calendar_events').delete().eq('id', item.id); } catch {}
      if (typeof appendAuditLog === 'function') appendAuditLog('Calendar', 'Hapus Agenda', item.title);
      showToast('Agenda kalender dihapus.', 'info');
      renderCalendarAll();
    }
    document.getElementById('cal-detail-modal').classList.remove('open');
    document.getElementById('cal-form-modal').classList.remove('open');
  } catch (err) {
    showToast(`Gagal menghapus agenda: ${err.message}`, 'error');
  }
}

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
  const session = await requireAuth();
  if (!session) return;

  loadCustomEvents();

  // Tampilkan info hari ini di subjudul header
  const todayBanner = document.getElementById('cal-today-banner');
  if (todayBanner) {
    todayBanner.textContent = `Hari ini: ${formatFullDateId(getTodayIso())} • Sinkronisasi rencana, tugas (Tasks), dan deadline`;
  }

  // View switch (default: Per Bulan)
  document.getElementById('cal-view-month')?.addEventListener('click', () => switchCalendarView('month'));
  document.getElementById('cal-view-year')?.addEventListener('click', () => switchCalendarView('year'));

  // Prev / Today / Next navigation
  document.getElementById('cal-prev-btn')?.addEventListener('click', () => {
    if (CAL_STATE.view === 'year') {
      CAL_STATE.year -= 1;
    } else {
      CAL_STATE.month -= 1;
      if (CAL_STATE.month < 0) { CAL_STATE.month = 11; CAL_STATE.year -= 1; }
    }
    renderCalendarAll();
  });
  document.getElementById('cal-next-btn')?.addEventListener('click', () => {
    if (CAL_STATE.view === 'year') {
      CAL_STATE.year += 1;
    } else {
      CAL_STATE.month += 1;
      if (CAL_STATE.month > 11) { CAL_STATE.month = 0; CAL_STATE.year += 1; }
    }
    renderCalendarAll();
  });
  document.getElementById('cal-today-btn')?.addEventListener('click', () => {
    const now = new Date();
    CAL_STATE.year = now.getFullYear();
    CAL_STATE.month = now.getMonth();
    CAL_STATE.selectedDate = toIsoDate(now);
    renderCalendarAll();
  });

  // Search & filters
  let searchTimer = null;
  const calSearchIn = document.getElementById('cal-search');
  const initQ = (calSearchIn && calSearchIn.value) || (typeof getInitialUrlSearch === 'function' ? getInitialUrlSearch() : '');
  if (initQ) {
    CAL_STATE.search = initQ;
    if (calSearchIn) calSearchIn.value = initQ;
  }
  calSearchIn?.addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      CAL_STATE.search = e.target.value;
      renderCalendarAll();
    }, 150);
  });
  document.getElementById('cal-type-filter')?.addEventListener('change', (e) => {
    CAL_STATE.typeFilter = e.target.value;
    renderCalendarAll();
  });
  document.getElementById('cal-module-filter')?.addEventListener('change', (e) => {
    CAL_STATE.moduleFilter = e.target.value;
    renderCalendarAll();
  });
  document.getElementById('cal-hide-completed')?.addEventListener('change', (e) => {
    CAL_STATE.hideCompleted = e.target.checked;
    renderCalendarAll();
  });

  // Side panel filter tabs
  document.querySelectorAll('[data-side-type]').forEach(btn => {
    btn.addEventListener('click', () => {
      CAL_STATE.sideTypeFilter = btn.dataset.sideType;
      document.querySelectorAll('[data-side-type]').forEach(b => b.classList.toggle('active', b === btn));
      renderSelectedDayPanel(groupByDate(getFilteredEvents()));
    });
  });

  // Add buttons & refresh
  document.getElementById('cal-refresh-btn')?.addEventListener('click', () => {
    syncTasksFromSupabase();
    syncCalendarEventsFromSupabase();
  });
  document.getElementById('cal-add-btn')?.addEventListener('click', () => openEventForm(null, CAL_STATE.selectedDate));
  document.getElementById('cal-side-add-btn')?.addEventListener('click', () => openEventForm(null, CAL_STATE.selectedDate));

  // Form type picker
  document.querySelectorAll('[data-pick-type]').forEach(btn => {
    btn.addEventListener('click', () => setFormKind(btn.dataset.pickType));
  });

  // Form modal events
  const closeForm = () => { document.getElementById('cal-form-modal').classList.remove('open'); CAL_STATE.editingItem = null; };
  document.getElementById('cal-form-close')?.addEventListener('click', closeForm);
  document.getElementById('cal-form-cancel')?.addEventListener('click', closeForm);
  document.getElementById('cal-form')?.addEventListener('submit', handleEventFormSubmit);
  document.getElementById('cal-form-del-btn')?.addEventListener('click', () => deleteCalendarItem(CAL_STATE.editingItem));

  // Detail modal events
  const closeDetail = () => document.getElementById('cal-detail-modal').classList.remove('open');
  document.getElementById('cal-detail-close')?.addEventListener('click', closeDetail);
  document.getElementById('cal-detail-close-btn')?.addEventListener('click', closeDetail);
  document.getElementById('cal-detail-edit-btn')?.addEventListener('click', () => {
    const it = CAL_STATE.detailItem;
    closeDetail();
    openEventForm(it);
  });
  document.getElementById('cal-detail-del-btn')?.addEventListener('click', () => deleteCalendarItem(CAL_STATE.detailItem));

  ['cal-form-modal', 'cal-detail-modal'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', (e) => {
      if (e.target.id === id) e.target.classList.remove('open');
    });
  });

  renderCalendarAll();
  await Promise.all([syncTasksFromSupabase(), syncCalendarEventsFromSupabase()]);
});
