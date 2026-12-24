// ============================================================
// INBOX.JS - Single-Page Split-Pane ERP Inbox Workspace
// Terhubung langsung ke tabel `inbox` di Supabase + Realtime,
// Grouping Thread, Approval, Catatan Internal, Mention/Ref,
// Lampiran, Bulk Actions, Soft Delete, RBAC & Audit Trail.
// ============================================================

const IBX_STATE = {
  allMessages: [],
  threads: [],
  filteredThreads: [],
  tab: 'all',            // all | unread | mentions | approval | internal | documents | sent | starred | archived
  moduleFilters: new Set(),
  search: '',
  priority: '',
  readFilter: '',
  sourceCat: '',
  approvalFilter: '',
  dateFrom: '',
  dateTo: '',
  onlyAttach: false,
  pageSize: 60,
  visibleCount: 60,
  activeThreadId: null,
  selectedThreads: new Set(),
  docPanelOpen: true,
  composerInternal: false,
  quoteMsg: null,
  composerAttachments: [],
  composeRecipients: [],
  composeAttachments: [],
  editingMsgId: null,
  approvalDraft: null,
  directory: [],
  docRefs: [],
  acMode: null,          // '@' | '#' | null
  acItems: [],
  acIndex: 0,
  acStartPos: 0,
  loaded: false,
};

const IBX_ALLOWED_EXT = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'txt'];
const IBX_MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

const IBX_TEAM_DIRECTORY = [
  { name: 'Rina Kusuma', email: 'rina.finance@nusantara-erp.co.id', dept: 'Finance & Accounting' },
  { name: 'Citra Pratiwi (HR)', email: 'citra.hr@nusantara-erp.co.id', dept: 'HR Management' },
  { name: 'Budi Santoso (HR)', email: 'budi.hr@nusantara-erp.co.id', dept: 'HR Management' },
  { name: 'Yulia Panjaitan', email: 'yulia.sales@nusantara-erp.co.id', dept: 'Sales & CRM' },
  { name: 'Eka Santoso', email: 'eka.sales@nusantara-erp.co.id', dept: 'Sales & CRM' },
  { name: 'Raka Pratama (Support)', email: 'raka.support@nusantara-erp.co.id', dept: 'Customer Support' },
  { name: 'Dian Hakim', email: 'dian.purchasing@nusantara-erp.co.id', dept: 'Purchasing & Supply' },
  { name: 'Indah Lestari (Audit)', email: 'indah.audit@nusantara-erp.co.id', dept: 'Risk & Audit' },
  { name: 'Tim Finance', email: 'finance-team@nusantara-erp.co.id', dept: 'Departemen Finance' },
  { name: 'Tim Warehouse & Inventory', email: 'warehouse-team@nusantara-erp.co.id', dept: 'Departemen Logistik' },
  { name: 'Tim IT & Engineering', email: 'it-team@nusantara-erp.co.id', dept: 'Departemen IT' },
];

const IBX_MODULE_COLORS = {
  'Finance': '#2563EB',
  'Sales': '#16A34A',
  'Purchasing': '#0284C7',
  'Inventory': '#D97706',
  'Hiring': '#7C3AED',
  'Payroll': '#0D9488',
  'Attendance': '#4F46E5',
  'Employees': '#6366F1',
  'Customers': '#0EA5E9',
  'Lead Opportunities': '#10B981',
  'Support Tickets': '#EC4899',
  'Tasks': '#F59E0B',
  'Projects': '#8B5CF6',
  'Risk Register': '#DC2626',
  'Risk Incidents': '#E11D48',
  'Mitigation Actions': '#EA580C',
};

const IBX_MOBILE_TABS = [
  { id: 'all', label: 'Semua' },
  { id: 'unread', label: 'Belum Dibaca' },
  { id: 'mentions', label: '@Mention' },
  { id: 'approval', label: 'Persetujuan' },
  { id: 'internal', label: 'Internal' },
  { id: 'documents', label: 'Dokumen' },
  { id: 'sent', label: 'Terkirim' },
  { id: 'starred', label: 'Berbintang' },
  { id: 'archived', label: 'Arsip' },
];

// ============================================================
// HELPERS UMUM & SANITASI XSS
// ============================================================
function ibxEsc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function getCurrentErpUser() {
  try {
    const u = JSON.parse(localStorage.getItem('erp_user') || '{}');
    return {
      name: u.name || 'Muhammad Farhan Aghniawan',
      email: u.email || 'farhan.aghnia@gmail.com',
      role: u.role || 'Super Admin',
    };
  } catch {
    return { name: 'Muhammad Farhan Aghniawan', email: 'farhan.aghnia@gmail.com', role: 'Super Admin' };
  }
}

function getInitials(name) {
  const parts = String(name || '?').trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function getAvatarTone(cat, prio) {
  if (cat === 'Persetujuan') return 'tone-purple';
  if (prio === 'Urgent' || cat === 'Peringatan ERP') return 'tone-red';
  if (cat === 'CRM & Support') return 'tone-teal';
  if (prio === 'High') return 'tone-amber';
  return '';
}

function formatWibRelative(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso);
  const now = new Date();
  const diffSec = Math.floor((now - d) / 1000);
  if (diffSec >= 0 && diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin >= 0 && diffMin < 60) return `${diffMin} mnt lalu`;
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }) + ' WIB';
  }
  const sameYear = d.getFullYear() === now.getFullYear();
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: '2-digit' }),
    timeZone: 'Asia/Jakarta',
  });
}

function formatWibFull(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso);
  return d.toLocaleString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }) + ' WIB';
}

function formatFileSize(bytes) {
  const n = Number(bytes || 0);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function formatRichBody(rawText, fallbackMod) {
  let safe = ibxEsc(rawText || '');
  // Highlight @mention
  safe = safe.replace(/(^|\s)(@[A-Za-z0-9_.\-]+)/g, '$1<span class="ibx-mention-tok">$2</span>');
  // Highlight #REF-ID dokumen
  safe = safe.replace(/(^|\s)#([A-Z]{2,6}-[A-Z0-9\-]{2,})/g, (_, sp, ref) => {
    const href = mapInboxModuleRoute('', fallbackMod || '', ref);
    return `${sp}<a class="ibx-ref-tok" href="${ibxEsc(href)}" title="Buka dokumen ${ibxEsc(ref)}">#${ibxEsc(ref)}</a>`;
  });
  return safe;
}

function modToRbacId(modName) {
  const m = String(modName || '').toLowerCase();
  if (m.includes('finance')) return 'finance';
  if (m.includes('sales')) return 'sales';
  if (m.includes('purchas')) return 'purchasing';
  if (m.includes('invent')) return 'inventory';
  if (m.includes('employ')) return 'employees';
  if (m.includes('attend')) return 'attendance';
  if (m.includes('payroll')) return 'payroll';
  if (m.includes('hiring')) return 'hiring';
  if (m.includes('project')) return 'projects';
  if (m.includes('task')) return 'tasks';
  if (m.includes('custom')) return 'customers';
  if (m.includes('lead')) return 'leads';
  if (m.includes('ticket')) return 'tickets';
  if (m.includes('incident')) return 'risk-incidents';
  if (m.includes('mitigat')) return 'risk-mitigations';
  if (m.includes('risk')) return 'risk-register';
  return 'inbox';
}

// Persetujuan dokumen hanya ada di Kotak Masuk: butuh izin "Setujui / Tolak" Kotak Masuk
// dan peran harus dapat melihat modul asal dokumen tersebut.
function canApproveInboxThread(t) {
  if (!hasErpPermission('inbox', 'approve')) return false;
  const relMod = t ? modToRbacId(t.related_module) : 'inbox';
  return relMod === 'inbox' || hasErpPermission(relMod, 'view');
}

function makeMsgId() {
  const rnd = Math.floor(10000 + Math.random() * 89999);
  return `MSG-2026-${Date.now().toString().slice(-4)}${rnd.toString().slice(0, 2)}`;
}

function makeThreadId() {
  const rnd = Math.floor(10000 + Math.random() * 89999);
  return `THR-2026-${rnd}`;
}

// ============================================================
// MUAT DATA DARI SUPABASE `inbox` & BENTUK THREAD
// ============================================================
async function loadInboxFromSupabase(silent = false) {
  const listEl = document.getElementById('ibx-list');
  if (!silent && listEl && !IBX_STATE.loaded) {
    listEl.innerHTML = `
      <div class="ibx-skeleton-list">
        ${Array(6).fill('<div class="ibx-skeleton-item"><div class="ibx-sk-av"></div><div class="ibx-sk-lines"><div class="ibx-sk-l w60"></div><div class="ibx-sk-l w90"></div><div class="ibx-sk-l w45"></div></div></div>').join('')}
      </div>`;
  }

  try {
    const [rows, , userStates] = await Promise.all([
      fetchAllRows('inbox', {
        orderBy: 'created_at',
        ascending: false,
        tieBreaker: 'message_id',
        chunkSize: 1000,
      }),
      typeof syncInboxMetaFromSupabase === 'function' ? syncInboxMetaFromSupabase() : Promise.resolve(),
      typeof syncInboxUserStatesFromSupabase === 'function' ? syncInboxUserStatesFromSupabase() : Promise.resolve({}),
    ]);

    const user = typeof getInboxCurrentUser === 'function' ? getInboxCurrentUser() : { isSuperAdmin: true };
    const meta = getInboxMeta();
    const visibleRows = typeof filterInboxMessagesForUser === 'function'
      ? filterInboxMessagesForUser(rows, user, meta.threadAssign)
      : rows;

    IBX_STATE.allMessages = visibleRows.map(r =>
      typeof applyUserStateToInboxRow === 'function' ? applyUserStateToInboxRow(r, userStates, user) : r
    );
    IBX_STATE.loaded = true;
    buildDirectoryAndDocRefs();
    rebuildThreadsAndRender();
    if (!silent) {
      // Baca parameter ?thread= bila dibuka dari tombol Notifikasi di halaman lain
      const params = new URLSearchParams(window.location.search);
      const initThread = (params.get('thread') || '').trim();
      if (initThread) {
        IBX_STATE.tab = 'all';
        document.querySelectorAll('#ibx-folder-list .ibx-folder-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === 'all'));
        applyThreadFiltersAndRender(true);
        openThread(initThread);
        setTimeout(() => {
          document.querySelector(`.ibx-item[data-tid="${CSS.escape(initThread)}"]`)?.scrollIntoView({ block: 'center' });
        }, 60);
      }

      // Baca parameter ?q= bila dibuka dari Global Search Dashboard
      const initQ = typeof getInitialUrlSearch === 'function' ? getInitialUrlSearch() : '';
      if (initQ) {
        const searchEl = document.getElementById('ibx-search');
        if (searchEl) searchEl.value = initQ;
        IBX_STATE.search = initQ;
        document.getElementById('ibx-search-clear').style.display = 'inline-flex';
        applyThreadFiltersAndRender();
      }
    }
  } catch (err) {
    console.error('Gagal memuat tabel inbox dari Supabase:', err);
    if (listEl) {
      listEl.innerHTML = `
        <div class="ibx-empty-reader" style="padding:36px 18px;">
          <div class="ibx-empty-icon" style="background:var(--danger-light);color:var(--danger);"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <h3>Gagal memuat data Inbox</h3>
          <p>${ibxEsc(err?.message || 'Periksa koneksi Supabase dan pastikan tabel inbox dapat diakses.')}</p>
          <button type="button" class="btn btn-primary btn-sm" style="margin-top:12px;" onclick="loadInboxFromSupabase(false)">
            <i class="fa-solid fa-rotate-right"></i> Coba Lagi
          </button>
        </div>`;
    }
    showToast('Gagal memuat data Inbox dari Supabase', 'error');
  }
}

function buildDirectoryAndDocRefs() {
  const dirMap = new Map();
  // 1. Sertakan akun pengguna aktif & seluruh akun terdaftar di Pengaturan agar bisa di-tag
  const curUser = getCurrentErpUser();
  if (curUser && curUser.email) {
    dirMap.set(String(curUser.email).toLowerCase(), {
      name: curUser.name,
      email: curUser.email,
      dept: curUser.role || 'ERP User',
    });
  }
  if (typeof getErpSettings === 'function') {
    const stUsers = getErpSettings().users;
    if (Array.isArray(stUsers)) {
      stUsers.forEach(u => {
        if (u && u.email && u.name && u.active !== false) {
          const k = String(u.email).toLowerCase();
          if (!dirMap.has(k)) {
            dirMap.set(k, { name: u.name, email: u.email, dept: u.role || 'Pengguna ERP' });
          }
        }
      });
    }
  }
  IBX_TEAM_DIRECTORY.forEach(p => {
    const k = p.email.toLowerCase();
    if (!dirMap.has(k)) dirMap.set(k, p);
  });
  const refMap = new Map();

  for (let i = 0; i < IBX_STATE.allMessages.length; i++) {
    const m = IBX_STATE.allMessages[i];
    if (m.sender_email && m.sender_name && dirMap.size < 80) {
      const k = String(m.sender_email).toLowerCase();
      if (!dirMap.has(k)) {
        dirMap.set(k, { name: m.sender_name, email: m.sender_email, dept: m.sender_role || m.related_module || 'Tim ERP' });
      }
    }
    if (m.related_ref_id && refMap.size < 120) {
      const rk = String(m.related_ref_id).trim();
      if (rk && !refMap.has(rk)) {
        refMap.set(rk, { ref: rk, module: m.related_module || 'ERP', subject: m.subject || '' });
      }
    }
  }

  IBX_STATE.directory = Array.from(dirMap.values());
  IBX_STATE.docRefs = Array.from(refMap.values());

  // Isi datalist & quick recipient chips pada modal Compose
  const dl = document.getElementById('ibx-directory-datalist');
  if (dl) {
    dl.innerHTML = IBX_STATE.directory.map(p =>
      `<option value="${ibxEsc(p.name)} <${ibxEsc(p.email)}>">${ibxEsc(p.dept)}</option>`
    ).join('');
  }
  const qr = document.getElementById('ibx-quick-recipients');
  if (qr) {
    qr.innerHTML = IBX_TEAM_DIRECTORY.slice(0, 6).map(p =>
      `<button type="button" class="ibx-qr-btn" data-rname="${ibxEsc(p.name)}" data-remail="${ibxEsc(p.email)}">+ ${ibxEsc(p.name)}</button>`
    ).join('');
  }
}

function syncExactUnreadBadge() {
  const meta = getInboxMeta();
  const del = meta.deletedIds || {};
  const user = typeof getInboxCurrentUser === 'function' ? getInboxCurrentUser() : { isSuperAdmin: true };
  let unread = 0;
  for (let i = 0; i < IBX_STATE.allMessages.length; i++) {
    const m = IBX_STATE.allMessages[i];
    if (del[m.message_id]) continue;
    const isIncoming = typeof isIncomingInboxMessageForUser === 'function'
      ? isIncomingInboxMessageForUser(m, user)
      : (m.folder === 'Kotak Masuk');
    if (isIncoming && !m.is_archived && !m.is_read) {
      unread++;
    }
  }
  setInboxUnreadCount(unread, true);
  return unread;
}

function buildThreads() {
  const meta = getInboxMeta();
  const del = meta.deletedIds || {};
  const curU = typeof getInboxCurrentUser === 'function' ? getInboxCurrentUser() : null;
  const user = getCurrentErpUser();
  const isSuperAdmin = curU ? curU.isSuperAdmin : (typeof isSuperAdminRole === 'function' ? isSuperAdminRole(user.role) : false);
  const nameTokens = String(user.name || '').trim().toLowerCase().split(/\s+/).filter(w => w.length >= 3);
  const fullNameLower = String(user.name || '').trim().toLowerCase();
  const userEmailLower = String(user.email || '').trim().toLowerCase();
  const emailPrefix = userEmailLower.includes('@') ? userEmailLower.split('@')[0] : '';
  const mentionNeedle = [];
  if (fullNameLower) mentionNeedle.push(`@${fullNameLower}`);
  nameTokens.forEach(tok => {
    mentionNeedle.push(`@${tok}`, `pak ${tok}`, `ibu ${tok}`);
  });
  if (emailPrefix && emailPrefix.length >= 3) mentionNeedle.push(`@${emailPrefix}`);
  if (userEmailLower) mentionNeedle.push(userEmailLower);
  if (isSuperAdmin) mentionNeedle.push('@admin');

  const map = new Map();

  for (let i = 0; i < IBX_STATE.allMessages.length; i++) {
    const m = IBX_STATE.allMessages[i];
    if (del[m.message_id]) continue;
    const tid = m.thread_id || m.message_id;
    let bucket = map.get(tid);
    if (!bucket) {
      bucket = [];
      map.set(tid, bucket);
    }
    bucket.push(m);
  }

  // Gabungkan catatan internal hanya untuk thread yang terlihat oleh akun ini
  Object.entries(meta.internalNotes || {}).forEach(([tid, notes]) => {
    if (!Array.isArray(notes) || !notes.length) return;
    if (!isSuperAdmin && !map.has(tid)) return;
    let bucket = map.get(tid);
    if (!bucket) {
      bucket = [];
      map.set(tid, bucket);
    }
    notes.forEach(n => {
      if (!del[n.message_id] && !bucket.some(x => x.message_id === n.message_id)) {
        bucket.push(n);
      }
    });
  });

  const threads = [];
  map.forEach((msgs, tid) => {
    // Urutkan kronologis (lama -> baru)
    msgs.sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')) || String(a.message_id || '').localeCompare(String(b.message_id || '')));
    const root = msgs[0];
    const latest = msgs[msgs.length - 1];

    let unreadCount = 0;
    let isStarred = false;
    let allArchived = true;
    let hasSent = false;
    let hasInbox = false;
    let isMention = false;
    let isInternal = false;
    let hasAttachments = false;
    let approvalMsg = null;

    for (let j = 0; j < msgs.length; j++) {
      const m = msgs[j];
      const mm = (meta.msgMeta && meta.msgMeta[m.message_id]) || {};
      const isIncoming = typeof isIncomingInboxMessageForUser === 'function'
        ? isIncomingInboxMessageForUser(m, curU)
        : (m.folder === 'Kotak Masuk');
      const senderLower = String(m.sender_email || '').trim().toLowerCase();
      const isSentByMe = (userEmailLower && senderLower === userEmailLower)
        || (isSuperAdmin && (m.folder === 'Terkirim' || m.source_type === 'user_sent'));

      if (isIncoming) hasInbox = true;
      if (isSentByMe) hasSent = true;
      if (isIncoming && !m.is_archived && !m.is_read) unreadCount++;
      if (m.is_starred) isStarred = true;
      if (!m.is_archived) allArchived = false;
      if (m.requires_approval) approvalMsg = m;
      if (m.category === 'Tim & Diskusi' || m.source_type === 'internal_note' || mm.isInternal) isInternal = true;
      if (Array.isArray(mm.attachments) && mm.attachments.length > 0) hasAttachments = true;

      if (!isMention && mentionNeedle.length) {
        const hay = `${m.subject || ''} ${m.body || ''}`.toLowerCase();
        if (mentionNeedle.some(tok => hay.includes(tok))) isMention = true;
      }
    }

    const wfOverride = meta.threadStatus && meta.threadStatus[tid];
    // Status arsip sepenuhnya per-user (tidak dipaksa oleh status workflow global)
    const isArchived = allArchived;
    const workflowStatus = wfOverride || (allArchived ? 'Resolved' : 'Open');
    const assignee = (meta.threadAssign && meta.threadAssign[tid]) || null;
    const isMuted = !!(meta.mutedThreads && meta.mutedThreads[tid]);

    let approvalStatus = 'None';
    if (approvalMsg) {
      const rev = meta.revisions && meta.revisions[approvalMsg.message_id];
      approvalStatus = (rev && rev.status) || approvalMsg.approval_status || 'Pending';
    }

    const prioRank = { Urgent: 4, High: 3, Normal: 2, Low: 1 };
    let topPriority = latest.priority || 'Normal';
    msgs.forEach(m => {
      if ((prioRank[m.priority] || 0) > (prioRank[topPriority] || 0)) topPriority = m.priority;
    });

    const refId = latest.related_ref_id || root.related_ref_id || '';
    const relatedModule = latest.related_module || root.related_module || '';
    const moduleRoute = latest.module_route || root.module_route || '';

    const searchBlob = msgs.map(m =>
      `${m.message_id || ''} ${m.thread_id || ''} ${m.subject || ''} ${m.body || ''} ${m.sender_name || ''} ${m.sender_email || ''} ${m.recipient_name || ''} ${m.related_module || ''} ${m.related_ref_id || ''} ${m.branch_location || ''} ${m.category || ''}`
    ).join(' ').toLowerCase();

    threads.push({
      thread_id: tid,
      messages: msgs,
      root,
      latest,
      subject: root.subject || latest.subject || '(Tanpa Subjek)',
      preview: latest.preview_text || String(latest.body || '').replace(/\s+/g, ' ').slice(0, 140),
      sender_name: latest.sender_name || root.sender_name || 'Sistem ERP',
      sender_email: latest.sender_email || root.sender_email || '',
      sender_role: latest.sender_role || root.sender_role || '',
      category: latest.category || root.category || 'Tim & Diskusi',
      priority: topPriority,
      created_at: latest.created_at || root.created_at || '',
      related_module: relatedModule,
      module_route: moduleRoute,
      related_ref_id: refId,
      branch_location: latest.branch_location || root.branch_location || '',
      module_action_title: latest.module_action_title || root.module_action_title || '',
      module_action_subtitle: latest.module_action_subtitle || root.module_action_subtitle || '',
      unreadCount,
      hasUnread: unreadCount > 0,
      isStarred,
      isArchived,
      isMuted,
      hasSent,
      hasInbox,
      isMention,
      isInternal,
      isDocument: !!String(refId).trim(),
      hasAttachments,
      approvalMsg,
      approvalStatus,
      approvalAmount: approvalMsg ? approvalMsg.approval_amount_idr : null,
      workflowStatus,
      assignee,
      searchBlob,
    });
  });

  threads.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
  IBX_STATE.threads = threads;
}

function rebuildThreadsAndRender() {
  buildThreads();
  const unreadTotal = syncExactUnreadBadge();
  renderKpisAndNavCounts(unreadTotal);
  applyThreadFiltersAndRender();
}

// ============================================================
// KPI CARDS, COUNTER NAVIGASI & FILTER MODUL
// ============================================================
function renderKpisAndNavCounts(unreadMsgCount) {
  const threads = IBX_STATE.threads;
  const activeThreads = threads.filter(t => !t.isArchived);

  let tabUnread = 0;
  let tabMentions = 0;
  let tabApproval = 0;
  let pendingApproval = 0;
  let pendingApprovalAmount = 0;
  let tabInternal = 0;
  let tabDocuments = 0;
  let tabSent = 0;
  let tabStarred = 0;
  let tabArchived = 0;
  let urgentActive = 0;
  const modCounts = {};

  for (let i = 0; i < threads.length; i++) {
    const t = threads[i];
    if (t.isArchived) {
      tabArchived++;
      continue;
    }
    if (t.hasUnread) tabUnread++;
    if (t.isMention) tabMentions++;
    if (t.approvalMsg) {
      tabApproval++;
      if (t.approvalStatus === 'Pending' || t.approvalStatus === 'Revision Requested') {
        pendingApproval++;
        const amt = Number(t.approvalAmount || 0);
        if (Number.isFinite(amt)) pendingApprovalAmount += amt;
      }
    }
    if (t.isInternal) tabInternal++;
    if (t.isDocument) tabDocuments++;
    if (t.hasSent) tabSent++;
    if (t.isStarred) tabStarred++;
    if (t.priority === 'Urgent') urgentActive++;
    if (t.related_module) {
      modCounts[t.related_module] = (modCounts[t.related_module] || 0) + 1;
    }
  }

  // Counter ringkas pada Header Inbox (dengan tooltip detail)
  const elU = document.getElementById('ibx-kpi-unread');
  const elA = document.getElementById('ibx-kpi-approval');
  const elUrg = document.getElementById('ibx-kpi-urgent');
  const elTot = document.getElementById('ibx-kpi-total');

  const btnU = document.getElementById('ibx-stat-btn-unread');
  const btnA = document.getElementById('ibx-stat-btn-approval');
  const btnUrg = document.getElementById('ibx-stat-btn-urgent');
  const btnTot = document.getElementById('ibx-stat-btn-total');

  if (elU) elU.textContent = unreadMsgCount.toLocaleString('id-ID');
  if (btnU) btnU.title = unreadMsgCount > 0
    ? `Belum Dibaca: ${unreadMsgCount.toLocaleString('id-ID')} pesan (${tabUnread.toLocaleString('id-ID')} thread aktif)`
    : 'Semua pesan sudah terbaca (badge sidebar tersembunyi)';

  if (elA) elA.textContent = pendingApproval.toLocaleString('id-ID');
  if (btnA) btnA.title = pendingApprovalAmount > 0
    ? `Menunggu Persetujuan: ${pendingApproval.toLocaleString('id-ID')} • Total nilai ${formatRupiah(pendingApprovalAmount)}`
    : `Menunggu Persetujuan: ${pendingApproval.toLocaleString('id-ID')} dari ${tabApproval.toLocaleString('id-ID')} thread`;

  if (elUrg) elUrg.textContent = urgentActive.toLocaleString('id-ID');
  if (btnUrg) btnUrg.title = `Prioritas Mendesak: ${urgentActive.toLocaleString('id-ID')} dari ${activeThreads.length.toLocaleString('id-ID')} thread aktif`;

  if (elTot) elTot.textContent = IBX_STATE.allMessages.length.toLocaleString('id-ID');
  if (btnTot) btnTot.title = `Total ${IBX_STATE.allMessages.length.toLocaleString('id-ID')} pesan • ${threads.length.toLocaleString('id-ID')} thread • ${tabArchived.toLocaleString('id-ID')} arsip`;

  // Counter di Panel Kiri
  const setCnt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val > 999 ? '999+' : String(val);
  };
  setCnt('cnt-tab-all', activeThreads.length);
  setCnt('cnt-tab-mentions', tabMentions);
  setCnt('cnt-tab-approval', pendingApproval || tabApproval);
  setCnt('cnt-tab-internal', tabInternal);
  setCnt('cnt-tab-documents', tabDocuments);
  setCnt('cnt-tab-sent', tabSent);
  setCnt('cnt-tab-starred', tabStarred);
  setCnt('cnt-tab-archived', tabArchived);

  // Badge Belum Dibaca di rail kiri: ikut hilang otomatis saat 0
  const unreadCntEl = document.getElementById('cnt-tab-unread');
  if (unreadCntEl) {
    if (unreadMsgCount > 0) {
      unreadCntEl.style.display = 'inline-block';
      unreadCntEl.textContent = String(unreadMsgCount);
    } else {
      unreadCntEl.style.display = 'none';
    }
  }

  // Mobile category strip
  const mTabs = document.getElementById('ibx-mobile-tabs');
  if (mTabs) {
    const cntMap = {
      all: activeThreads.length, unread: unreadMsgCount, mentions: tabMentions,
      approval: pendingApproval, internal: tabInternal, documents: tabDocuments,
      sent: tabSent, starred: tabStarred, archived: tabArchived,
    };
    mTabs.innerHTML = IBX_MOBILE_TABS.map(tab => {
      const c = cntMap[tab.id] || 0;
      return `<button type="button" class="ibx-mtab ${IBX_STATE.tab === tab.id ? 'active' : ''}" data-mtab="${tab.id}">
        ${ibxEsc(tab.label)}${c > 0 ? ` <span>(${c})</span>` : ''}
      </button>`;
    }).join('');
  }

  // Daftar Filter Modul ERP (mendukung pilihan lebih dari satu / multi-select)
  const modListEl = document.getElementById('ibx-mod-list');
  const clearModBtn = document.getElementById('ibx-clear-mod-btn');
  const selModCount = IBX_STATE.moduleFilters.size;
  if (clearModBtn) {
    clearModBtn.style.display = selModCount > 0 ? 'inline' : 'none';
    clearModBtn.textContent = selModCount > 1 ? `Reset (${selModCount})` : 'Reset';
  }
  if (modListEl) {
    const sortedMods = Object.entries(modCounts).sort((a, b) => b[1] - a[1]);
    modListEl.innerHTML = sortedMods.map(([mod, cnt]) => {
      const color = IBX_MODULE_COLORS[mod] || '#64748B';
      const isSelected = IBX_STATE.moduleFilters.has(mod);
      return `
        <button type="button" class="ibx-mod-btn ${isSelected ? 'active' : ''}" data-mod="${ibxEsc(mod)}" aria-pressed="${isSelected ? 'true' : 'false'}" title="Klik untuk menambah/melepas filter modul ${ibxEsc(mod)}">
          <span class="ibx-mod-name">
            <span class="ibx-mod-check"><i class="fa-solid fa-check"></i></span>
            <span class="ibx-mod-dot" style="background:${color};"></span>
            ${ibxEsc(mod)}
          </span>
          <span class="ibx-mod-cnt">${cnt}</span>
        </button>`;
    }).join('');
  }
}

// ============================================================
// FILTER & RENDER DAFTAR THREAD (PANEL TENGAH)
// ============================================================
function applyThreadFiltersAndRender(resetPage = false) {
  if (resetPage) IBX_STATE.visibleCount = IBX_STATE.pageSize;

  const q = IBX_STATE.search.trim();
  const filtered = IBX_STATE.threads.filter(t => {
    // 1. Tab filter
    if (IBX_STATE.tab === 'all') {
      if (t.isArchived) return false;
    } else if (IBX_STATE.tab === 'unread') {
      if (t.isArchived || !t.hasUnread) return false;
    } else if (IBX_STATE.tab === 'mentions') {
      if (t.isArchived || !t.isMention) return false;
    } else if (IBX_STATE.tab === 'approval') {
      if (t.isArchived || !t.approvalMsg) return false;
    } else if (IBX_STATE.tab === 'internal') {
      if (t.isArchived || !t.isInternal) return false;
    } else if (IBX_STATE.tab === 'documents') {
      if (t.isArchived || !t.isDocument) return false;
    } else if (IBX_STATE.tab === 'sent') {
      if (t.isArchived || !t.hasSent) return false;
    } else if (IBX_STATE.tab === 'starred') {
      if (t.isArchived || !t.isStarred) return false;
    } else if (IBX_STATE.tab === 'archived') {
      if (!t.isArchived) return false;
    }

    // 2. Modul ERP (multi-select)
    if (IBX_STATE.moduleFilters.size > 0 && !IBX_STATE.moduleFilters.has(t.related_module)) return false;

    // 3. Filter Lanjutan
    if (IBX_STATE.priority && t.priority !== IBX_STATE.priority) return false;
    if (IBX_STATE.readFilter === 'unread' && !t.hasUnread) return false;
    if (IBX_STATE.readFilter === 'read' && t.hasUnread) return false;
    if (IBX_STATE.sourceCat && t.category !== IBX_STATE.sourceCat) return false;
    if (IBX_STATE.approvalFilter && t.approvalStatus !== IBX_STATE.approvalFilter) return false;
    if (IBX_STATE.onlyAttach && !t.hasAttachments) return false;
    if (IBX_STATE.dateFrom) {
      const d = String(t.created_at || '').slice(0, 10);
      if (d < IBX_STATE.dateFrom) return false;
    }
    if (IBX_STATE.dateTo) {
      const d = String(t.created_at || '').slice(0, 10);
      if (d > IBX_STATE.dateTo) return false;
    }

    // 4. Pencarian Terpadu (multi-kata)
    if (q && !matchesSearchQuery(t.searchBlob, q)) return false;

    return true;
  });

  // Pada tab Persetujuan, prioritaskan Pending / Revision Requested di atas
  if (IBX_STATE.tab === 'approval') {
    const rank = { 'Pending': 3, 'Revision Requested': 2, 'Approved': 1, 'Rejected': 1 };
    filtered.sort((a, b) => (rank[b.approvalStatus] || 0) - (rank[a.approvalStatus] || 0) || String(b.created_at || '').localeCompare(String(a.created_at || '')));
  }

  IBX_STATE.filteredThreads = filtered;

  // Tandai tombol filter jika ada filter lanjutan aktif
  const hasAdv = !!(IBX_STATE.priority || IBX_STATE.readFilter || IBX_STATE.sourceCat || IBX_STATE.approvalFilter || IBX_STATE.dateFrom || IBX_STATE.dateTo || IBX_STATE.onlyAttach);
  document.getElementById('ibx-filter-toggle-btn')?.classList.toggle('active', hasAdv);

  renderThreadList();
  renderReader();
  updateBulkBar();
}

function renderThreadList() {
  const listEl = document.getElementById('ibx-list');
  const countEl = document.getElementById('ibx-list-count');
  const loadMoreWrap = document.getElementById('ibx-load-more-wrap');
  const loadMoreBtn = document.getElementById('ibx-load-more-btn');
  if (!listEl) return;

  const total = IBX_STATE.filteredThreads.length;
  const shown = IBX_STATE.filteredThreads.slice(0, IBX_STATE.visibleCount);

  if (countEl) {
    countEl.textContent = total === 0
      ? '0 percakapan'
      : `Menampilkan ${shown.length.toLocaleString('id-ID')} dari ${total.toLocaleString('id-ID')} thread`;
  }

  if (total === 0) {
    listEl.innerHTML = `
      <div class="ibx-empty-reader" style="padding:44px 18px;">
        <div class="ibx-empty-icon"><i class="fa-regular fa-envelope-open"></i></div>
        <h3>Tidak ada percakapan</h3>
        <p>${IBX_STATE.search ? 'Tidak ada thread yang cocok dengan kata kunci atau filter aktif.' : 'Kotak pada kategori ini sedang bersih.'}</p>
      </div>`;
    if (loadMoreWrap) loadMoreWrap.style.display = 'none';
    return;
  }

  listEl.innerHTML = shown.map(t => {
    const isActive = t.thread_id === IBX_STATE.activeThreadId;
    const isSel = IBX_STATE.selectedThreads.has(t.thread_id);
    const avTone = getAvatarTone(t.category, t.priority);

    const prioBadge = t.priority === 'Urgent'
      ? '<span class="ibx-pill prio-urgent"><i class="fa-solid fa-fire"></i> Mendesak</span>'
      : t.priority === 'High'
        ? '<span class="ibx-pill prio-high">Tinggi</span>'
        : '';

    let apprBadge = '';
    if (t.approvalMsg) {
      if (t.approvalStatus === 'Pending') apprBadge = '<span class="ibx-pill appr-pending"><i class="fa-solid fa-clock"></i> Approval</span>';
      else if (t.approvalStatus === 'Approved') apprBadge = '<span class="ibx-pill appr-approved"><i class="fa-solid fa-check"></i> Disetujui</span>';
      else if (t.approvalStatus === 'Rejected') apprBadge = '<span class="ibx-pill appr-rejected"><i class="fa-solid fa-xmark"></i> Ditolak</span>';
      else if (t.approvalStatus === 'Revision Requested') apprBadge = '<span class="ibx-pill appr-revision"><i class="fa-solid fa-rotate-left"></i> Revisi</span>';
    }

    return `
      <div class="ibx-item ${t.hasUnread ? 'unread' : ''} ${isActive ? 'active' : ''} ${isSel ? 'selected' : ''}" data-tid="${ibxEsc(t.thread_id)}">
        <input type="checkbox" class="ibx-item-check" data-check-tid="${ibxEsc(t.thread_id)}" ${isSel ? 'checked' : ''} aria-label="Pilih thread">
        <div class="ibx-item-av ${avTone}">${ibxEsc(getInitials(t.sender_name))}</div>
        <div class="ibx-item-main">
          <div class="ibx-item-row1">
            <span class="ibx-item-sender">
              ${t.hasUnread ? '<span class="ibx-unread-dot" title="Belum dibaca"></span>' : ''}
              <span>${ibxEsc(t.sender_name)}</span>
              ${t.messages.length > 1 ? `<span class="ibx-thread-cnt" title="${t.messages.length} pesan dalam thread">${t.messages.length}</span>` : ''}
            </span>
            <span class="ibx-item-time">${ibxEsc(formatWibRelative(t.created_at))}</span>
          </div>
          <div class="ibx-item-subject">${ibxEsc(t.subject)}</div>
          <div class="ibx-item-preview">${ibxEsc(t.preview)}</div>
          <div class="ibx-item-tags">
            ${t.related_module ? `<span class="ibx-pill mod">${ibxEsc(t.related_module)}</span>` : ''}
            ${t.related_ref_id ? `<span class="ibx-pill ref">${ibxEsc(t.related_ref_id)}</span>` : ''}
            ${prioBadge}
            ${apprBadge}
            ${t.hasAttachments ? '<span class="ibx-pill" title="Memiliki lampiran"><i class="fa-solid fa-paperclip"></i></span>' : ''}
            ${t.isMuted ? '<span class="ibx-pill muted" title="Notifikasi dibisukan"><i class="fa-solid fa-bell-slash"></i></span>' : ''}
            ${t.isStarred ? '<span class="ibx-pill" style="color:var(--warning);border-color:rgba(217,119,6,0.3);"><i class="fa-solid fa-star"></i></span>' : ''}
          </div>
        </div>
        <div class="ibx-item-hover-actions">
          <button type="button" class="ibx-qbtn" data-qact="read" data-tid="${ibxEsc(t.thread_id)}" title="${t.hasUnread ? 'Tandai Dibaca' : 'Tandai Belum Dibaca'}" aria-label="Ubah Status Baca">
            <i class="fa-regular ${t.hasUnread ? 'fa-envelope-open' : 'fa-envelope'}"></i>
          </button>
          <button type="button" class="ibx-qbtn ${t.isStarred ? 'starred' : ''}" data-qact="star" data-tid="${ibxEsc(t.thread_id)}" title="${t.isStarred ? 'Hapus Bintang' : 'Bintangi / Sematkan'}" aria-label="Bintangi">
            <i class="${t.isStarred ? 'fa-solid' : 'fa-regular'} fa-star"></i>
          </button>
          <button type="button" class="ibx-qbtn" data-qact="archive" data-tid="${ibxEsc(t.thread_id)}" title="${t.isArchived ? 'Buka Kembali (Reopen)' : 'Arsipkan / Selesai'}" aria-label="Arsipkan">
            <i class="fa-solid ${t.isArchived ? 'fa-box-open' : 'fa-box-archive'}"></i>
          </button>
        </div>
      </div>`;
  }).join('');

  if (loadMoreWrap && loadMoreBtn) {
    const remaining = total - shown.length;
    if (remaining > 0) {
      loadMoreWrap.style.display = 'block';
      loadMoreBtn.innerHTML = `<i class="fa-solid fa-chevron-down"></i> Muat Lebih Banyak (${remaining.toLocaleString('id-ID')} tersisa)`;
    } else {
      loadMoreWrap.style.display = 'none';
    }
  }

  // Terapkan search highlight jika ada pencarian aktif
  if (IBX_STATE.search.trim() && typeof applySearchHighlights === 'function') {
    applySearchHighlights(IBX_STATE.search.trim());
  }
}

// ============================================================
// RENDER AREA DETAIL THREAD, COMPOSER & PANEL DOKUMEN (PANEL KANAN)
// ============================================================
function getActiveThread() {
  if (!IBX_STATE.activeThreadId) return null;
  return IBX_STATE.threads.find(t => t.thread_id === IBX_STATE.activeThreadId) || null;
}

function renderReader() {
  const readerEl = document.getElementById('ibx-reader');
  const docEl = document.getElementById('ibx-doc-panel');
  if (!readerEl) return;

  const t = getActiveThread();
  if (!t) {
    readerEl.innerHTML = `
      <div class="ibx-empty-reader">
        <div class="ibx-empty-icon"><i class="fa-regular fa-comments"></i></div>
        <h3>Pilih percakapan untuk mulai membaca</h3>
        <p>Klik salah satu thread di panel tengah untuk membuka riwayat pesan kronologis, konteks dokumen ERP, atau tindakan persetujuan langsung.</p>
      </div>`;
    if (docEl) docEl.style.display = 'none';
    return;
  }

  const meta = getInboxMeta();
  const user = getCurrentErpUser();
  const hasDocContext = !!(t.related_module || t.related_ref_id);
  const canApprove = canApproveInboxThread(t);
  const canDelete = hasErpPermission('inbox', 'delete');
  const canCompose = hasErpPermission('inbox', 'compose');
  const draft = (meta.drafts && meta.drafts[t.thread_id]) || null;

  // Kartu Aksi Approval (hanya tampil jika thread membutuhkan approval)
  let approvalHTML = '';
  if (t.approvalMsg) {
    const amtText = t.approvalAmount ? ` • Nilai: <strong>${ibxEsc(formatRupiah(t.approvalAmount))}</strong>` : '';
    const refText = t.related_ref_id ? `Dokumen <strong>${ibxEsc(t.related_ref_id)}</strong>` : 'Permintaan Persetujuan ERP';
    const revNote = meta.revisions && meta.revisions[t.approvalMsg.message_id]?.reason;

    if (t.approvalStatus === 'Pending' || t.approvalStatus === 'Revision Requested') {
      const cardCls = t.approvalStatus === 'Revision Requested' ? 'done-revision' : '';
      const heading = t.approvalStatus === 'Revision Requested'
        ? 'Status: Menunggu Revisi Pemohon'
        : 'Memerlukan Persetujuan Anda';
      approvalHTML = `
        <div class="ibx-approval-card ${cardCls}">
          <div class="ibx-appr-info">
            <strong><i class="fa-solid fa-file-signature"></i> ${heading}</strong>
            <span>${refText}${amtText}${revNote ? ` — Catatan: "${ibxEsc(revNote)}"` : ''}</span>
          </div>
          <div class="ibx-appr-btns">
            ${canApprove ? `
              <button type="button" class="btn btn-primary btn-sm" id="ibx-btn-approve"><i class="fa-solid fa-check"></i> Setujui</button>
              <button type="button" class="btn btn-secondary btn-sm" id="ibx-btn-revision"><i class="fa-solid fa-rotate-left"></i> Minta Revisi</button>
              <button type="button" class="btn btn-danger btn-sm" id="ibx-btn-reject"><i class="fa-solid fa-xmark"></i> Tolak</button>
            ` : `<span class="ibx-pill">Peran Anda tidak memiliki izin Approval untuk modul ini</span>`}
          </div>
        </div>`;
    } else if (t.approvalStatus === 'Approved') {
      approvalHTML = `
        <div class="ibx-approval-card done-approved">
          <div class="ibx-appr-info">
            <strong><i class="fa-solid fa-circle-check" style="color:var(--success);"></i> Persetujuan Disetujui (Approved)</strong>
            <span>${refText}${amtText}${t.approvalMsg.approved_at ? ` • ${ibxEsc(formatWibFull(t.approvalMsg.approved_at))}` : ''}${revNote ? ` — "${ibxEsc(revNote)}"` : ''}</span>
          </div>
        </div>`;
    } else if (t.approvalStatus === 'Rejected') {
      approvalHTML = `
        <div class="ibx-approval-card done-rejected">
          <div class="ibx-appr-info">
            <strong><i class="fa-solid fa-circle-xmark" style="color:var(--danger);"></i> Persetujuan Ditolak (Rejected)</strong>
            <span>${refText}${amtText}${t.approvalMsg.approved_at ? ` • ${ibxEsc(formatWibFull(t.approvalMsg.approved_at))}` : ''}${revNote ? ` — Alasan: "${ibxEsc(revNote)}"` : ''}</span>
          </div>
        </div>`;
    }
  }

  // Timeline Pesan Kronologis
  const messagesHTML = t.messages.map(m => {
    const mm = (meta.msgMeta && meta.msgMeta[m.message_id]) || {};
    const isInternal = m.source_type === 'internal_note' || !!mm.isInternal;
    const isSystem = m.source_type === 'approval_log' || m.source_type === 'system_log';
    const isMine = m.folder === 'Terkirim' || m.source_type === 'user_sent' || String(m.sender_email || '').toLowerCase() === user.email.toLowerCase();

    if (isSystem) {
      return `
        <div class="ibx-msg-system">
          <i class="fa-solid fa-shield-halved" style="color:var(--primary);"></i>
          <span><strong>${ibxEsc(m.sender_name || 'Sistem')}</strong>: ${ibxEsc(m.body)}</span>
          <span style="color:var(--text-muted);">${ibxEsc(formatWibRelative(m.created_at))}</span>
        </div>`;
    }

    // Batas waktu edit 15 menit untuk pesan sendiri
    const ageMs = Date.now() - new Date(m.created_at || 0).getTime();
    const canEditThis = isMine && ageMs >= 0 && ageMs <= 15 * 60 * 1000;
    const attachments = Array.isArray(mm.attachments) ? mm.attachments : [];

    const quoteHTML = mm.replyTo ? `
      <div class="ibx-quote-block">
        <strong>Membalas ${ibxEsc(mm.replyTo.sender)}</strong>
        <div>${ibxEsc(mm.replyTo.snippet)}</div>
      </div>` : '';

    const attachHTML = attachments.length ? `
      <div class="ibx-msg-attachments">
        ${attachments.map(att => {
          const isImg = String(att.type || '').startsWith('image/') && att.dataUrl;
          const href = att.dataUrl || '#';
          return `
            <a class="ibx-att-card" href="${ibxEsc(href)}" ${att.dataUrl ? `download="${ibxEsc(att.name)}"` : 'onclick="return false;"'} title="Unduh ${ibxEsc(att.name)}">
              ${isImg ? `<img class="ibx-att-thumb" src="${att.dataUrl}" alt="${ibxEsc(att.name)}">` : '<i class="fa-regular fa-file-lines" style="font-size:1.25rem;color:var(--primary);"></i>'}
              <div class="ibx-att-meta">
                <span class="ibx-att-name">${ibxEsc(att.name)}</span>
                <span class="ibx-att-size">${ibxEsc(formatFileSize(att.size))}</span>
              </div>
            </a>`;
        }).join('')}
      </div>` : '';

    const editBodyHTML = IBX_STATE.editingMsgId === m.message_id ? `
      <div class="ibx-edit-box">
        <textarea id="ibx-inline-edit-ta" class="ibx-composer-textarea" rows="3">${ibxEsc(m.body)}</textarea>
        <div style="display:flex;gap:6px;margin-top:6px;justify-content:flex-end;">
          <button type="button" class="btn btn-secondary btn-sm" data-cancel-edit="${ibxEsc(m.message_id)}">Batal</button>
          <button type="button" class="btn btn-primary btn-sm" data-save-edit="${ibxEsc(m.message_id)}"><i class="fa-solid fa-check"></i> Simpan Perubahan</button>
        </div>
      </div>` : `<div class="ibx-msg-body">${formatRichBody(m.body, m.related_module || t.related_module)}</div>`;

    return `
      <article class="ibx-msg-card ${isMine ? 'is-mine' : ''} ${isInternal ? 'is-internal' : ''}" data-mid="${ibxEsc(m.message_id)}">
        <div class="ibx-msg-head">
          <div class="ibx-msg-sender-box">
            <div class="ibx-item-av ${getAvatarTone(m.category, m.priority)}" style="width:32px;height:32px;font-size:0.72rem;">
              ${ibxEsc(getInitials(m.sender_name))}
            </div>
            <div class="ibx-msg-sender-meta">
              <div class="ibx-msg-sender-name">
                <span>${ibxEsc(m.sender_name)}</span>
                ${m.sender_role ? `<span class="ibx-pill">${ibxEsc(m.sender_role)}</span>` : ''}
                ${isInternal ? '<span class="ibx-internal-badge"><i class="fa-solid fa-lock"></i> Catatan Internal</span>' : ''}
              </div>
              <div class="ibx-msg-sender-sub">${ibxEsc(m.sender_email || '')}${m.recipient_name ? ` → ${ibxEsc(m.recipient_name)}` : ''}</div>
            </div>
          </div>
          <div class="ibx-msg-right">
            <span class="ibx-msg-time" title="${ibxEsc(formatWibFull(m.created_at))}">${ibxEsc(formatWibFull(m.created_at))}</span>
            <div class="ibx-msg-actions">
              <button type="button" class="ibx-qbtn" data-mact="quote" data-mid="${ibxEsc(m.message_id)}" title="Balas Kutip Pesan Ini" aria-label="Balas Kutip">
                <i class="fa-solid fa-reply"></i>
              </button>
              ${canEditThis ? `
                <button type="button" class="ibx-qbtn" data-mact="edit" data-mid="${ibxEsc(m.message_id)}" title="Edit Pesan (batas 15 mnt)" aria-label="Edit Pesan">
                  <i class="fa-regular fa-pen-to-square"></i>
                </button>` : ''}
              ${canDelete ? `
                <button type="button" class="ibx-qbtn" data-mact="softdelete" data-mid="${ibxEsc(m.message_id)}" title="Sembunyikan / Soft Delete (Audit Trail)" aria-label="Soft Delete">
                  <i class="fa-regular fa-trash-can"></i>
                </button>` : ''}
            </div>
          </div>
        </div>
        ${quoteHTML}
        ${editBodyHTML}
        ${attachHTML}
        <div class="ibx-msg-foot">
          <span>ID: ${ibxEsc(m.message_id)}${mm.editedAt ? ` • <em>(diedit ${ibxEsc(formatWibRelative(mm.editedAt))})</em>` : ''}</span>
          <span class="ibx-read-receipt ${m.is_read ? 'read' : ''}">
            <i class="fa-solid ${m.is_read ? 'fa-check-double' : 'fa-check'}"></i>
            ${m.is_read ? (m.read_at ? `Dibaca ${ibxEsc(formatWibRelative(m.read_at))}` : 'Dibaca') : 'Terkirim'}
          </span>
        </div>
      </article>`;
  }).join('');

  // Dropdown Penugasan (Assign)
  const assignOptions = [
    '<option value="">Belum ditugaskan</option>',
    ...IBX_TEAM_DIRECTORY.map(p => {
      const sel = t.assignee && t.assignee.name === p.name ? 'selected' : '';
      return `<option value="${ibxEsc(p.name)}||${ibxEsc(p.dept)}" ${sel}>${ibxEsc(p.name)} (${ibxEsc(p.dept)})</option>`;
    }),
  ].join('');

  const initialDraftText = draft ? draft.text : '';
  const isInternalMode = IBX_STATE.composerInternal;

  readerEl.innerHTML = `
    <div class="ibx-reader-head">
      <div class="ibx-reader-top-row">
        <div class="ibx-reader-title-wrap">
          <button type="button" class="ibx-icon-btn ibx-mobile-back" id="ibx-mobile-back-btn" title="Kembali ke Daftar" aria-label="Kembali ke Daftar">
            <i class="fa-solid fa-arrow-left"></i>
          </button>
          <div>
            <h2 class="ibx-reader-subject">${ibxEsc(t.subject)}</h2>
          </div>
        </div>
        <div class="ibx-reader-toolbar">
          <button type="button" class="ibx-icon-btn" id="ibx-act-unread" title="${t.hasUnread ? 'Tandai Dibaca' : 'Tandai Belum Dibaca'}" aria-label="Tandai Belum Dibaca">
            <i class="fa-regular ${t.hasUnread ? 'fa-envelope-open' : 'fa-envelope'}"></i>
          </button>
          <button type="button" class="ibx-icon-btn ${t.isStarred ? 'starred' : ''}" id="ibx-act-star" title="${t.isStarred ? 'Hapus Bintang' : 'Bintangi / Sematkan'}" aria-label="Bintangi">
            <i class="${t.isStarred ? 'fa-solid' : 'fa-regular'} fa-star"></i>
          </button>
          <button type="button" class="ibx-icon-btn ${t.isMuted ? 'active' : ''}" id="ibx-act-mute" title="${t.isMuted ? 'Aktifkan Notifikasi Thread' : 'Bisukan Notifikasi Thread'}" aria-label="Bisukan Notifikasi">
            <i class="fa-solid ${t.isMuted ? 'fa-bell-slash' : 'fa-bell'}"></i>
          </button>
          <button type="button" class="ibx-icon-btn" id="ibx-act-archive" title="${t.isArchived ? 'Buka Kembali (Reopen)' : 'Arsipkan / Selesaikan'}" aria-label="Arsipkan">
            <i class="fa-solid ${t.isArchived ? 'fa-box-open' : 'fa-box-archive'}"></i>
          </button>
          ${hasDocContext ? `
            <button type="button" class="ibx-icon-btn ${IBX_STATE.docPanelOpen ? 'active' : ''}" id="ibx-act-docpanel" title="Tampilkan / Sembunyikan Panel Info Dokumen" aria-label="Panel Info Dokumen">
              <i class="fa-solid fa-circle-info"></i>
            </button>` : ''}
        </div>
      </div>

      <div class="ibx-reader-meta-row">
        <div class="ibx-reader-badges">
          <span class="ibx-pill">${ibxEsc(t.category)}</span>
          ${t.related_module ? `<span class="ibx-pill mod">${ibxEsc(t.related_module)}</span>` : ''}
          ${t.related_ref_id ? `<span class="ibx-pill ref">${ibxEsc(t.related_ref_id)}</span>` : ''}
          ${t.branch_location ? `<span class="ibx-pill"><i class="fa-solid fa-location-dot"></i> ${ibxEsc(t.branch_location)}</span>` : ''}
          <span class="ibx-pill">${t.messages.length} pesan</span>
        </div>
        <div class="ibx-reader-workflow">
          <select id="ibx-wf-status" class="ibx-wf-select" title="Status Penanganan Thread" aria-label="Status Penanganan">
            <option value="Open" ${t.workflowStatus === 'Open' ? 'selected' : ''}>Status: Open</option>
            <option value="In Progress" ${t.workflowStatus === 'In Progress' ? 'selected' : ''}>Status: In Progress</option>
            <option value="Resolved" ${t.workflowStatus === 'Resolved' ? 'selected' : ''}>Status: Resolved</option>
          </select>
          <select id="ibx-wf-assign" class="ibx-wf-select" title="Tugaskan ke Staf / Departemen" aria-label="Tugaskan Staf">
            ${assignOptions}
          </select>
        </div>
      </div>
    </div>

    ${approvalHTML}

    <div class="ibx-thread-scroll" id="ibx-thread-scroll">
      ${messagesHTML}
    </div>

    <!-- Composer Balasan & Catatan Internal -->
    ${canCompose ? '' : `
    <div class="ibx-composer ibx-composer-locked">
      <span class="ibx-pill"><i class="fa-solid fa-lock"></i> Peran Anda tidak memiliki izin Tulis & Balas di Kotak Masuk</span>
    </div>`}
    <div class="ibx-composer ${isInternalMode ? 'mode-internal' : ''}" id="ibx-composer" ${canCompose ? '' : 'style="display:none;"'}>
      <div class="ibx-composer-top">
        <div class="ibx-mode-switch" role="tablist" aria-label="Mode Pesan">
          <button type="button" class="ibx-mode-btn ${!isInternalMode ? 'active' : ''}" id="ibx-mode-public">
            <i class="fa-solid fa-reply"></i> Balasan / Pesan
          </button>
          <button type="button" class="ibx-mode-btn internal ${isInternalMode ? 'active' : ''}" id="ibx-mode-internal">
            <i class="fa-solid fa-lock"></i> Catatan Internal
          </button>
        </div>
        <span class="ibx-draft-status" id="ibx-draft-status">${draft ? `Draf tersimpan (${formatWibRelative(draft.updatedAt)})` : (isInternalMode ? 'Hanya terlihat oleh tim internal ERP' : 'Ketik @mention atau #NO-DOKUMEN')}</span>
      </div>

      ${IBX_STATE.quoteMsg ? `
        <div class="ibx-reply-quote-bar">
          <span class="ibx-reply-quote-text"><i class="fa-solid fa-quote-left" style="color:var(--primary);margin-right:6px;"></i>Membalas <strong>${ibxEsc(IBX_STATE.quoteMsg.sender)}</strong>: ${ibxEsc(IBX_STATE.quoteMsg.snippet)}</span>
          <button type="button" class="ibx-qbtn" id="ibx-cancel-quote" title="Batalkan Kutipan" aria-label="Batalkan Kutipan"><i class="fa-solid fa-xmark"></i></button>
        </div>` : ''}

      <div class="ibx-composer-input-wrap">
        <div class="ibx-ac-popup" id="ibx-ac-popup" style="display:none;"></div>
        <textarea id="ibx-reply-input" class="ibx-composer-textarea" placeholder="${isInternalMode ? 'Tulis catatan internal (latar kuning, khusus tim internal)...' : 'Tulis balasan Anda... (Enter kirim, Shift+Enter baris baru, @mention, #ref)'}">${ibxEsc(initialDraftText)}</textarea>
      </div>

      <div class="ibx-attach-chips" id="ibx-reply-attach-list" style="display:${IBX_STATE.composerAttachments.length ? 'flex' : 'none'};">
        ${IBX_STATE.composerAttachments.map((a, idx) => `
          <span class="ibx-achip">
            <i class="fa-solid fa-paperclip"></i>
            <span>${ibxEsc(a.name)} (${ibxEsc(formatFileSize(a.size))})</span>
            <button type="button" data-rm-reply-att="${idx}" aria-label="Hapus lampiran"><i class="fa-solid fa-xmark"></i></button>
          </span>`).join('')}
      </div>

      <div class="ibx-composer-foot">
        <div class="ibx-composer-tools">
          <label class="ibx-icon-btn" title="Lampirkan File (Maks 5 MB)" aria-label="Lampirkan File" style="cursor:pointer;">
            <i class="fa-solid fa-paperclip"></i>
            <input type="file" id="ibx-reply-files" multiple accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt" style="display:none;">
          </label>
          <button type="button" class="ibx-icon-btn" id="ibx-insert-mention" title="Sisipkan @Mention Pengguna" aria-label="Sisipkan Mention">
            <i class="fa-solid fa-at"></i>
          </button>
          <button type="button" class="ibx-icon-btn" id="ibx-insert-ref" title="Sisipkan #Referensi Dokumen ERP" aria-label="Sisipkan Referensi Dokumen">
            <i class="fa-solid fa-hashtag"></i>
          </button>
          <span class="ibx-composer-hint">Enter untuk kirim • Shift+Enter baris baru</span>
        </div>
        <button type="button" class="btn ${isInternalMode ? 'btn-secondary' : 'btn-primary'} btn-sm" id="ibx-send-reply-btn">
          <i class="fa-solid ${isInternalMode ? 'fa-lock' : 'fa-paper-plane'}"></i>
          ${isInternalMode ? 'Simpan Catatan Internal' : 'Kirim Balasan'}
        </button>
      </div>
    </div>`;

  // Render Panel Info Dokumen ERP (Collapsible & tersembunyi bila tidak ada dokumen terkait)
  if (docEl) {
    if (hasDocContext && IBX_STATE.docPanelOpen) {
      const modHref = mapInboxModuleRoute(t.module_route, t.related_module, t.related_ref_id);
      docEl.style.display = 'flex';
      docEl.innerHTML = `
        <div class="ibx-doc-head">
          <h4>Konteks Dokumen ERP</h4>
          <button type="button" class="ibx-qbtn" id="ibx-close-docpanel" title="Tutup Panel Dokumen" aria-label="Tutup Panel Dokumen">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div class="ibx-doc-card">
          <div class="ibx-doc-title">${ibxEsc(t.module_action_title || `Modul ${t.related_module}`)}</div>
          ${t.module_action_subtitle ? `<div class="ibx-doc-sub">${ibxEsc(t.module_action_subtitle)}</div>` : ''}
          <div class="ibx-doc-kv">
            ${t.related_module ? `<div class="ibx-doc-row"><span>Modul</span><strong>${ibxEsc(t.related_module)}</strong></div>` : ''}
            ${t.related_ref_id ? `<div class="ibx-doc-row"><span>No. Dokumen</span><strong>${ibxEsc(t.related_ref_id)}</strong></div>` : ''}
            ${t.branch_location ? `<div class="ibx-doc-row"><span>Cabang</span><strong>${ibxEsc(t.branch_location)}</strong></div>` : ''}
            <div class="ibx-doc-row"><span>Prioritas</span><strong>${ibxEsc(t.priority)}</strong></div>
            <div class="ibx-doc-row"><span>Workflow</span><strong>${ibxEsc(t.workflowStatus)}</strong></div>
            ${t.approvalMsg ? `<div class="ibx-doc-row"><span>Approval</span><strong>${ibxEsc(t.approvalStatus)}</strong></div>` : ''}
            ${t.approvalAmount ? `<div class="ibx-doc-row"><span>Nominal</span><strong>${ibxEsc(formatRupiah(t.approvalAmount))}</strong></div>` : ''}
            ${t.assignee ? `<div class="ibx-doc-row"><span>PIC Ditugaskan</span><strong>${ibxEsc(t.assignee.name)}</strong></div>` : ''}
          </div>
          <div class="ibx-doc-btns">
            ${t.related_ref_id ? `
              <button type="button" class="btn btn-secondary btn-sm" id="ibx-preview-doc-btn">
                <i class="fa-regular fa-eye"></i> Pratinjau Cepat Data
              </button>` : ''}
            <a href="${ibxEsc(modHref)}" class="btn btn-primary btn-sm">
              <i class="fa-solid fa-arrow-up-right-from-square"></i> Buka Dokumen
            </a>
          </div>
        </div>`;
    } else {
      docEl.style.display = 'none';
    }
  }

  // Scroll timeline ke pesan terbaru
  const scrollEl = document.getElementById('ibx-thread-scroll');
  if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;

  bindReaderEvents(t);

  if (IBX_STATE.search.trim() && typeof applySearchHighlights === 'function') {
    applySearchHighlights(IBX_STATE.search.trim());
  }
}

// ============================================================
// AKSI MUTASI SUPABASE + OPTIMISTIC UI + REAL-TIME BADGE
// ============================================================
async function openThread(threadId) {
  const t = IBX_STATE.threads.find(x => x.thread_id === threadId);
  if (!t) return;

  IBX_STATE.activeThreadId = threadId;
  IBX_STATE.quoteMsg = null;
  IBX_STATE.editingMsgId = null;
  IBX_STATE.composerAttachments = [];

  // Mobile stepped view: pindah ke panel detail
  document.getElementById('ibx-workspace')?.classList.add('mobile-detail');

  // Tandai pesan belum dibaca dalam thread ini sebagai sudah dibaca KHUSUS untuk akun aktif (real-time turun!)
  const curU = typeof getInboxCurrentUser === 'function' ? getInboxCurrentUser() : null;
  const unreadIds = t.messages
    .filter(m => {
      const isIncoming = typeof isIncomingInboxMessageForUser === 'function'
        ? isIncomingInboxMessageForUser(m, curU)
        : (m.folder === 'Kotak Masuk');
      return isIncoming && !m.is_archived && !m.is_read;
    })
    .map(m => m.message_id);

  if (unreadIds.length > 0) {
    const nowIso = new Date().toISOString();
    // Optimistic update langsung agar badge sidebar langsung turun seketika
    unreadIds.forEach(id => {
      const m = IBX_STATE.allMessages.find(x => x.message_id === id);
      if (m) {
        m.is_read = true;
        m.read_at = nowIso;
      }
    });
    rebuildThreadsAndRender();

    // Simpan status baca per-user ke tabel inbox_user_states (tidak mengubah user lain)
    try {
      if (typeof upsertInboxUserStatesToSupabase === 'function') {
        await upsertInboxUserStatesToSupabase(unreadIds.map(id => ({ message_id: id, is_read: true, read_at: nowIso })));
      }
    } catch (e) {
      console.warn('Gagal memperbarui status baca per-user di Supabase:', e?.message || e);
    }
  } else {
    renderThreadList();
    renderReader();
  }
}

async function toggleThreadRead(threadId) {
  const t = IBX_STATE.threads.find(x => x.thread_id === threadId);
  if (!t) return;

  const curU = typeof getInboxCurrentUser === 'function' ? getInboxCurrentUser() : null;
  const inboxMsgs = t.messages.filter(m => {
    const isIncoming = typeof isIncomingInboxMessageForUser === 'function'
      ? isIncomingInboxMessageForUser(m, curU)
      : (m.folder === 'Kotak Masuk');
    return isIncoming && !m.is_archived;
  });
  if (!inboxMsgs.length) {
    showToast('Status baca hanya berlaku untuk pesan aktif di Kotak Masuk', 'info');
    return;
  }

  const nextRead = t.hasUnread; // jika ada unread -> tandai semua read; jika sudah read -> tandai latest jadi unread
  const targetIds = nextRead
    ? inboxMsgs.filter(m => !m.is_read).map(m => m.message_id)
    : [inboxMsgs[inboxMsgs.length - 1].message_id];
  const nowIso = nextRead ? new Date().toISOString() : null;

  targetIds.forEach(id => {
    const m = IBX_STATE.allMessages.find(x => x.message_id === id);
    if (m) {
      m.is_read = nextRead;
      m.read_at = nowIso;
    }
  });
  rebuildThreadsAndRender();
  showToast(nextRead ? 'Ditandai sudah dibaca' : 'Ditandai belum dibaca — counter sidebar bertambah', 'info');

  try {
    if (typeof upsertInboxUserStatesToSupabase === 'function') {
      await upsertInboxUserStatesToSupabase(targetIds.map(id => ({ message_id: id, is_read: nextRead, read_at: nowIso })));
    }
  } catch (e) {
    showToast('Gagal menyimpan status baca ke Supabase', 'error');
  }
}

async function toggleThreadStar(threadId) {
  const t = IBX_STATE.threads.find(x => x.thread_id === threadId);
  if (!t) return;
  const nextStar = !t.isStarred;
  const ids = t.messages.filter(m => m.source_type !== 'internal_note').map(m => m.message_id);

  t.messages.forEach(m => { m.is_starred = nextStar; });
  rebuildThreadsAndRender();
  showToast(nextStar ? 'Thread disematkan / dibintangi' : 'Bintang dilepas', 'info');

  if (ids.length && typeof upsertInboxUserStatesToSupabase === 'function') {
    try {
      await upsertInboxUserStatesToSupabase(ids.map(id => ({ message_id: id, is_starred: nextStar })));
    } catch {}
  }
}

async function toggleThreadArchive(threadId, forceArchived = null) {
  const t = IBX_STATE.threads.find(x => x.thread_id === threadId);
  if (!t) return;
  const nextArch = forceArchived !== null ? forceArchived : !t.isArchived;
  const ids = t.messages.filter(m => m.source_type !== 'internal_note').map(m => m.message_id);

  t.messages.forEach(m => { m.is_archived = nextArch; });

  if (nextArch && IBX_STATE.activeThreadId === threadId && IBX_STATE.tab !== 'archived') {
    IBX_STATE.activeThreadId = null;
  }
  rebuildThreadsAndRender();
  showToast(nextArch ? 'Thread diarsipkan / ditandai selesai' : 'Thread dibuka kembali (Reopen)', 'success');

  if (ids.length && typeof upsertInboxUserStatesToSupabase === 'function') {
    try {
      await upsertInboxUserStatesToSupabase(ids.map(id => ({ message_id: id, is_archived: nextArch })));
    } catch {}
  }
}

function toggleThreadMute(threadId) {
  const meta = getInboxMeta();
  const next = !meta.mutedThreads[threadId];
  if (next) meta.mutedThreads[threadId] = true;
  else delete meta.mutedThreads[threadId];
  saveInboxMeta(meta);
  if (typeof upsertInboxThreadMetaToSupabase === 'function') upsertInboxThreadMetaToSupabase(threadId, meta);
  rebuildThreadsAndRender();
  showToast(next ? 'Notifikasi untuk thread ini dibisukan' : 'Notifikasi thread diaktifkan kembali', 'info');
}

function softDeleteMessage(msgId) {
  if (!hasErpPermission('inbox', 'delete')) {
    showToast('Peran Anda tidak memiliki izin untuk menyembunyikan pesan.', 'error');
    return;
  }
  const meta = getInboxMeta();
  const user = getCurrentErpUser();
  meta.deletedIds[msgId] = { at: new Date().toISOString(), by: user.name };
  saveInboxMeta(meta);
  if (IBX_STATE.activeThreadId && typeof upsertInboxThreadMetaToSupabase === 'function') {
    upsertInboxThreadMetaToSupabase(IBX_STATE.activeThreadId, meta);
  }
  if (typeof appendAuditLog === 'function') {
    appendAuditLog('Inbox', 'Soft Delete Pesan', `Pesan ${msgId} disembunyikan oleh ${user.name} (non-permanen)`);
  }
  rebuildThreadsAndRender();
  showToast('Pesan disembunyikan (Soft Delete tercatat di Audit Trail)', 'info');
}

async function markVisibleAsRead() {
  const curU = typeof getInboxCurrentUser === 'function' ? getInboxCurrentUser() : null;
  const unreadIds = [];
  IBX_STATE.filteredThreads.forEach(t => {
    t.messages.forEach(m => {
      const isIncoming = typeof isIncomingInboxMessageForUser === 'function'
        ? isIncomingInboxMessageForUser(m, curU)
        : (m.folder === 'Kotak Masuk');
      if (isIncoming && !m.is_archived && !m.is_read) {
        unreadIds.push(m.message_id);
      }
    });
  });

  if (!unreadIds.length) {
    showToast('Seluruh pesan pada tampilan ini sudah dibaca', 'info');
    return;
  }

  const nowIso = new Date().toISOString();
  const idSet = new Set(unreadIds);
  IBX_STATE.allMessages.forEach(m => {
    if (idSet.has(m.message_id)) {
      m.is_read = true;
      m.read_at = nowIso;
    }
  });
  rebuildThreadsAndRender();
  showToast(`${unreadIds.length} pesan ditandai sudah dibaca`, 'success');

  // Simpan status baca per-user ke Supabase inbox_user_states
  try {
    if (typeof upsertInboxUserStatesToSupabase === 'function') {
      await upsertInboxUserStatesToSupabase(unreadIds.map(id => ({ message_id: id, is_read: true, read_at: nowIso })));
    }
  } catch (e) {
    console.warn('Sebagian update mark-all per-user gagal:', e?.message || e);
  }
}

// ============================================================
// BULK ACTIONS
// ============================================================
function updateBulkBar() {
  const bar = document.getElementById('ibx-bulk-bar');
  const cnt = document.getElementById('ibx-bulk-count');
  const selAll = document.getElementById('ibx-select-all');
  const n = IBX_STATE.selectedThreads.size;
  if (bar) bar.style.display = n > 0 ? 'flex' : 'none';
  if (cnt) cnt.textContent = `${n} thread dipilih`;
  if (selAll) {
    const shownCount = Math.min(IBX_STATE.filteredThreads.length, IBX_STATE.visibleCount);
    selAll.checked = n > 0 && shownCount > 0 && n >= shownCount;
  }
}

async function runBulkAction(action) {
  const tids = Array.from(IBX_STATE.selectedThreads);
  if (!tids.length) return;
  const targets = IBX_STATE.threads.filter(t => tids.includes(t.thread_id));
  const curU = typeof getInboxCurrentUser === 'function' ? getInboxCurrentUser() : null;
  const patches = [];
  const nowIso = new Date().toISOString();

  targets.forEach(t => {
    t.messages.forEach(m => {
      if (m.source_type === 'internal_note') return;
      const isIncoming = typeof isIncomingInboxMessageForUser === 'function'
        ? isIncomingInboxMessageForUser(m, curU)
        : (m.folder === 'Kotak Masuk');
      if (action === 'read' && isIncoming && !m.is_read) {
        m.is_read = true; m.read_at = nowIso;
        patches.push({ message_id: m.message_id, is_read: true, read_at: nowIso });
      } else if (action === 'unread' && isIncoming && m.is_read) {
        m.is_read = false; m.read_at = null;
        patches.push({ message_id: m.message_id, is_read: false, read_at: null });
      } else if (action === 'star') {
        m.is_starred = true;
        patches.push({ message_id: m.message_id, is_starred: true });
      } else if (action === 'archive') {
        m.is_archived = true;
        patches.push({ message_id: m.message_id, is_archived: true });
      }
    });
  });

  IBX_STATE.selectedThreads.clear();
  rebuildThreadsAndRender();

  const labelMap = {
    read: 'ditandai sudah dibaca',
    unread: 'ditandai belum dibaca',
    star: 'dibintangi',
    archive: 'diarsipkan / ditandai selesai',
  };
  showToast(`${targets.length} thread ${labelMap[action] || 'diperbarui'}`, 'success');

  if (!patches.length || typeof upsertInboxUserStatesToSupabase !== 'function') return;
  try {
    await upsertInboxUserStatesToSupabase(patches);
  } catch (e) {
    console.warn('Bulk per-user update error:', e?.message || e);
  }
}

// ============================================================
// BALAS PESAN, CATATAN INTERNAL, EDIT & APPROVAL
// ============================================================
let _ibxReplyInFlight = false;
async function sendReplyToThread(thread) {
  if (_ibxReplyInFlight) return;
  if (!hasErpPermission('inbox', 'compose')) {
    showToast('Peran Anda tidak memiliki izin Tulis & Balas di Kotak Masuk.', 'error');
    return;
  }
  const ta = document.getElementById('ibx-reply-input');
  const body = (ta?.value || '').trim();
  if (!body && !IBX_STATE.composerAttachments.length) {
    showToast('Tulis pesan atau tambahkan lampiran terlebih dahulu', 'warning');
    return;
  }
  _ibxReplyInFlight = true;
  const sendBtn = document.getElementById('ibx-reply-send-btn');
  if (sendBtn) sendBtn.disabled = true;
  try {
    return await _sendReplyToThreadInner(thread, body);
  } finally {
    _ibxReplyInFlight = false;
    if (sendBtn) sendBtn.disabled = false;
  }
}

async function _sendReplyToThreadInner(thread, body) {

  const user = getCurrentErpUser();
  const nowIso = new Date().toISOString();
  const msgId = makeMsgId();
  const isInternal = IBX_STATE.composerInternal;
  const nextReplyCount = (Number(thread.latest.reply_count || 0) + 1);

  const rootSenderLower = String(thread.root.sender_email || '').trim().toLowerCase();
  const userEmailLower = String(user.email || '').trim().toLowerCase();
  const replyTargetName = isInternal
    ? 'Tim Internal ERP'
    : (rootSenderLower && rootSenderLower === userEmailLower
      ? (thread.root.recipient_name || 'Tim ERP')
      : (thread.root.sender_name || 'Tim ERP'));
  const replyTargetEmail = isInternal
    ? 'internal@nusantara-erp.co.id'
    : (rootSenderLower && rootSenderLower === userEmailLower
      ? (thread.root.recipient_email || '')
      : (thread.root.sender_email || ''));

  const newRow = {
    message_id: msgId,
    thread_id: thread.thread_id,
    created_at: nowIso,
    period_month: nowIso.slice(0, 7),
    folder: 'Terkirim',
    category: thread.category || 'Tim & Diskusi',
    priority: thread.priority || 'Normal',
    sender_name: user.name,
    sender_email: user.email,
    sender_initial: getInitials(user.name).slice(0, 1),
    sender_role: user.role,
    recipient_name: replyTargetName,
    recipient_email: replyTargetEmail,
    subject: thread.subject.startsWith('Re:') ? thread.subject : `Re: ${thread.subject}`,
    preview_text: body.replace(/\s+/g, ' ').slice(0, 118),
    body: body || '(Lampiran file)',
    is_read: true,
    read_at: nowIso,
    is_starred: thread.isStarred,
    is_archived: false,
    is_urgent_or_approval: thread.priority === 'Urgent' || !!thread.approvalMsg,
    related_module: thread.related_module || null,
    module_action_title: thread.module_action_title || null,
    module_action_subtitle: thread.module_action_subtitle || null,
    module_route: thread.module_route || null,
    related_ref_id: thread.related_ref_id || null,
    branch_location: thread.branch_location || 'Jakarta HQ',
    requires_approval: false,
    approval_status: 'None',
    approval_amount_idr: null,
    approved_at: null,
    source_type: isInternal ? 'internal_note' : 'user_sent',
    reply_count: nextReplyCount,
  };

  // Unggah lampiran nyata ke Supabase Storage `erp-assets/inbox-attachments/` sebelum menyimpan
  const uploadedAttachments = [];
  for (let i = 0; i < IBX_STATE.composerAttachments.length; i++) {
    const att = IBX_STATE.composerAttachments[i];
    let fileUrl = att.dataUrl || null;
    let storagePath = null;
    if (att.fileObj && typeof uploadErpStorageFile === 'function') {
      const randName = att.safeName || (typeof generateSafeRandomFileName === 'function' ? generateSafeRandomFileName((att.name || 'bin').split('.').pop()) : `${Date.now()}-${String(att.name || 'file').replace(/[^a-zA-Z0-9._-]/g, '_')}`);
      const res = await uploadErpStorageFile(`inbox-attachments/${thread.thread_id}/${randName}`, att.fileObj, att.type);
      if (res && res.url) { fileUrl = res.url; storagePath = res.path; }
    }
    uploadedAttachments.push({ name: att.name, size: att.size, type: att.type, dataUrl: fileUrl, storagePath });
  }

  // Simpan metadata kutipan, lampiran, & flag catatan internal + bersihkan draf
  const meta = getInboxMeta();
  const msgMetaEntry = {
    isInternal,
    replyTo: IBX_STATE.quoteMsg ? { ...IBX_STATE.quoteMsg } : null,
    attachments: uploadedAttachments,
  };
  meta.msgMeta[msgId] = msgMetaEntry;
  delete meta.drafts[thread.thread_id];

  // Reset composer state
  IBX_STATE.quoteMsg = null;
  IBX_STATE.composerAttachments = [];

  if (isInternal) {
    // Simpan catatan internal ke Supabase `inbox_internal_notes` + cache lokal
    if (!meta.internalNotes[thread.thread_id]) meta.internalNotes[thread.thread_id] = [];
    meta.internalNotes[thread.thread_id].push(newRow);
    saveInboxMeta(meta);
    rebuildThreadsAndRender();
    if (typeof insertInboxInternalNoteToSupabase === 'function') {
      insertInboxInternalNoteToSupabase(newRow, msgMetaEntry);
    }
    if (uploadedAttachments.length && typeof insertInboxAttachmentsToSupabase === 'function') {
      insertInboxAttachmentsToSupabase(msgId, thread.thread_id, uploadedAttachments, msgMetaEntry);
    }
    showToast('Catatan internal disimpan pada thread', 'success');
    if (typeof appendAuditLog === 'function') {
      appendAuditLog('Inbox', 'Catatan Internal', `Menambahkan catatan internal di thread ${thread.thread_id}`);
    }
    return;
  }

  // Optimistic UI update untuk balasan normal
  saveInboxMeta(meta);
  IBX_STATE.allMessages.unshift(newRow);
  rebuildThreadsAndRender();
  showToast('Balasan terkirim', 'success');

  try {
    // Simpan ke tabel inbox dengan is_read:false agar penerima menerimanya sebagai Belum Dibaca,
    // sementara untuk pengirim disimpan is_read:true pada tabel per-user inbox_user_states.
    const dbReplyRow = { ...newRow, is_read: false, read_at: null, is_starred: false, is_archived: false };
    const { error } = await db.from('inbox').insert([mapTablePayload('inbox', dbReplyRow)]);
    if (error) throw error;
    if (typeof upsertInboxUserStatesToSupabase === 'function') {
      await upsertInboxUserStatesToSupabase([{ message_id: msgId, is_read: true, read_at: nowIso, is_starred: !!thread.isStarred, is_archived: false }]);
    }
    // Update reply_count pada root message + simpan lampiran & kutipan ke Supabase
    await db.from('inbox').update({ reply_count: nextReplyCount }).eq('message_id', thread.root.message_id);
    if (typeof insertInboxAttachmentsToSupabase === 'function') {
      await insertInboxAttachmentsToSupabase(msgId, thread.thread_id, uploadedAttachments, msgMetaEntry);
    }
  } catch (e) {
    console.warn('Gagal insert balasan ke Supabase:', e?.message || e);
    showToast('Balasan tampil lokal, namun gagal sinkron ke Supabase: ' + (e?.message || ''), 'warning');
  }
}

async function saveEditedMessage(msgId, newBody) {
  const clean = String(newBody || '').trim();
  if (!clean) {
    showToast('Isi pesan tidak boleh kosong', 'warning');
    return;
  }
  const msg = IBX_STATE.allMessages.find(m => m.message_id === msgId);
  const meta = getInboxMeta();
  const prevBody = msg ? msg.body : '';

  if (msg) {
    msg.body = clean;
    msg.preview_text = clean.replace(/\s+/g, ' ').slice(0, 118);
  } else {
    // Cek di internalNotes
    Object.values(meta.internalNotes || {}).forEach(arr => {
      const f = arr.find(x => x.message_id === msgId);
      if (f) { f.body = clean; f.preview_text = clean.replace(/\s+/g, ' ').slice(0, 118); }
    });
  }

  const mm = meta.msgMeta[msgId] || {};
  mm.editedAt = new Date().toISOString();
  mm.editHistory = Array.isArray(mm.editHistory) ? mm.editHistory : [];
  mm.editHistory.push({ at: mm.editedAt, previous: prevBody });
  meta.msgMeta[msgId] = mm;
  saveInboxMeta(meta);

  IBX_STATE.editingMsgId = null;
  rebuildThreadsAndRender();
  showToast('Pesan diperbarui (riwayat edit tersimpan)', 'success');

  if (msg && msg.source_type !== 'internal_note') {
    try {
      await db.from('inbox').update({ body: clean, preview_text: msg.preview_text }).eq('message_id', msgId);
      if (typeof insertInboxAttachmentsToSupabase === 'function') {
        await insertInboxAttachmentsToSupabase(msgId, msg.thread_id || '', mm.attachments || [], mm);
      }
    } catch {}
  } else if (typeof insertInboxInternalNoteToSupabase === 'function') {
    let noteRow = null;
    Object.values(meta.internalNotes || {}).forEach(arr => {
      const f = arr.find(x => x.message_id === msgId);
      if (f) noteRow = f;
    });
    if (noteRow) insertInboxInternalNoteToSupabase(noteRow, mm);
  }
}

function openApprovalModal(thread, decision) {
  if (!canApproveInboxThread(thread)) {
    showToast('Peran Anda tidak memiliki izin Approval untuk modul ini', 'error');
    return;
  }
  IBX_STATE.approvalDraft = { thread, decision };
  const titleMap = {
    Approved: 'Konfirmasi Setujui Dokumen',
    Rejected: 'Konfirmasi Tolak Persetujuan',
    'Revision Requested': 'Minta Revisi Dokumen',
  };
  const labelMap = {
    Approved: 'Catatan Persetujuan (Opsional)',
    Rejected: 'Alasan Penolakan (Wajib diisi) *',
    'Revision Requested': 'Detail Revisi yang Diminta (Wajib diisi) *',
  };
  const btnMap = {
    Approved: 'Setujui Sekarang',
    Rejected: 'Tolak Persetujuan',
    'Revision Requested': 'Kirim Permintaan Revisi',
  };

  document.getElementById('ibx-appr-modal-title').textContent = titleMap[decision] || 'Konfirmasi';
  document.getElementById('ibx-appr-reason-label').textContent = labelMap[decision] || 'Catatan';
  const submitBtn = document.getElementById('ibx-appr-submit');
  submitBtn.textContent = btnMap[decision] || 'Konfirmasi';
  submitBtn.className = decision === 'Rejected' ? 'btn btn-danger' : 'btn btn-primary';
  document.getElementById('ibx-appr-reason').value = '';

  const amt = thread.approvalAmount ? `<br>Nilai Nominal: <strong>${ibxEsc(formatRupiah(thread.approvalAmount))}</strong>` : '';
  document.getElementById('ibx-appr-summary').innerHTML = `
    <strong>${ibxEsc(thread.subject)}</strong><br>
    Modul: <strong>${ibxEsc(thread.related_module || '-')}</strong> • Ref: <strong>${ibxEsc(thread.related_ref_id || '-')}</strong>${amt}`;

  document.getElementById('ibx-approval-modal').classList.add('open');
  setTimeout(() => document.getElementById('ibx-appr-reason')?.focus(), 50);
}

let _ibxApprovalInFlight = false;
async function submitApprovalDecision(e) {
  e.preventDefault();
  if (_ibxApprovalInFlight) return;
  const draft = IBX_STATE.approvalDraft;
  if (!draft || !draft.thread || !draft.thread.approvalMsg) return;
  if (!canApproveInboxThread(draft.thread)) {
    showToast('Peran Anda tidak memiliki izin Approval untuk modul ini', 'error');
    return;
  }

  const reason = (document.getElementById('ibx-appr-reason')?.value || '').trim();
  if ((draft.decision === 'Rejected' || draft.decision === 'Revision Requested') && !reason) {
    showToast('Alasan wajib diisi untuk penolakan atau permintaan revisi.', 'error');
    return;
  }
  _ibxApprovalInFlight = true;
  const subBtn = document.getElementById('ibx-appr-submit');
  if (subBtn) subBtn.disabled = true;
  try {
    return await _submitApprovalDecisionInner(draft, reason);
  } finally {
    _ibxApprovalInFlight = false;
    if (subBtn) subBtn.disabled = false;
  }
}

async function _submitApprovalDecisionInner(draft, reason) {

  const { thread, decision } = draft;
  const apprMsg = thread.approvalMsg;
  const user = getCurrentErpUser();
  const nowIso = new Date().toISOString();

  // Optimistic update
  apprMsg.approval_status = decision;
  apprMsg.approved_at = nowIso;

  const meta = getInboxMeta();
  meta.revisions[apprMsg.message_id] = { status: decision, reason, by: user.name, at: nowIso };
  if (decision === 'Approved') meta.threadStatus[thread.thread_id] = 'Resolved';
  else if (decision === 'Revision Requested') meta.threadStatus[thread.thread_id] = 'In Progress';

  // Tambahkan log persetujuan ke riwayat thread
  const logId = makeMsgId();
  const actionLabel = decision === 'Approved' ? 'MENYETUJUI' : decision === 'Rejected' ? 'MENOLAK' : 'MEMINTA REVISI';
  const logText = `${actionLabel} ${thread.related_ref_id || 'dokumen ini'}${reason ? ` — "${reason}"` : ''}`;
  const logRow = {
    message_id: logId,
    thread_id: thread.thread_id,
    created_at: nowIso,
    period_month: nowIso.slice(0, 7),
    folder: 'Terkirim',
    category: 'Persetujuan',
    priority: thread.priority,
    sender_name: user.name,
    sender_email: user.email,
    sender_role: user.role,
    subject: thread.subject,
    preview_text: logText,
    body: logText,
    is_read: true,
    is_starred: false,
    is_archived: false,
    source_type: 'approval_log',
  };
  if (!meta.internalNotes[thread.thread_id]) meta.internalNotes[thread.thread_id] = [];
  meta.internalNotes[thread.thread_id].push(logRow);
  saveInboxMeta(meta);
  if (typeof upsertInboxThreadMetaToSupabase === 'function') upsertInboxThreadMetaToSupabase(thread.thread_id, meta);
  if (typeof insertInboxInternalNoteToSupabase === 'function') insertInboxInternalNoteToSupabase(logRow, null);

  document.getElementById('ibx-approval-modal').classList.remove('open');
  IBX_STATE.approvalDraft = null;
  rebuildThreadsAndRender();

  if (typeof appendAuditLog === 'function') {
    appendAuditLog(thread.related_module || 'Inbox', `Approval: ${decision}`, `${thread.related_ref_id || thread.thread_id} — ${reason || 'Disetujui'}`);
  }
  showToast(`Keputusan "${decision}" berhasil disimpan`, 'success');

  // Persist ke Supabase `inbox`
  try {
    const { error } = await db
      .from('inbox')
      .update({ approval_status: decision, approved_at: nowIso })
      .eq('message_id', apprMsg.message_id);
    if (error && decision === 'Revision Requested') {
      // Fallback jika kolom punya check constraint hanya Pending/Approved/Rejected
      await db.from('inbox').update({ approval_status: 'Pending' }).eq('message_id', apprMsg.message_id);
    }
  } catch (err) {
    console.warn('Gagal update approval_status di Supabase:', err?.message || err);
  }
}

// ============================================================
// PRATINJAU CEPAT DOKUMEN ERP DARI SUPABASE
// ============================================================
async function openDocQuickPreview(thread) {
  const modal = document.getElementById('ibx-doc-preview-modal');
  const titleEl = document.getElementById('ibx-doc-prev-title');
  const bodyEl = document.getElementById('ibx-doc-prev-body');
  const linkEl = document.getElementById('ibx-doc-prev-open-link');
  if (!modal || !bodyEl) return;

  const ref = String(thread.related_ref_id || '').trim();
  const mod = String(thread.related_module || '');
  const href = mapInboxModuleRoute(thread.module_route, mod, ref);

  titleEl.textContent = `Pratinjau ${mod || 'Dokumen ERP'} — ${ref}`;
  linkEl.href = href;
  bodyEl.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text-muted);"><i class="fa-solid fa-spinner fa-spin"></i> Mengambil data live dari Supabase...</div>';
  modal.classList.add('open');

  const tableMap = {
    'Finance': { table: 'finance', cols: ['transaction_id', 'reference_id'] },
    'Sales': { table: 'sales', cols: ['order_id', 'invoice_number'] },
    'Purchasing': { table: 'purchasing', cols: ['po_number', 'po_id'] },
    'Inventory': { table: 'inventory', cols: ['item_id', 'sku'] },
    'Hiring': { table: 'hiring', cols: ['application_id'] },
    'Tasks': { table: 'tasks', cols: ['task_code', 'task_id'] },
    'Support Tickets': { table: 'supporttickets', cols: ['ticket_id'] },
    'Lead Opportunities': { table: 'leadsopportunities', cols: ['opportunity_id'] },
    'Customers': { table: 'customers', cols: ['customer_id'] },
    'Risk Register': { table: 'riskregister', cols: ['risk_id'] },
    'Risk Incidents': { table: 'riskincidents', cols: ['incident_id'] },
    'Mitigation Actions': { table: 'riskmitigationactions', cols: ['action_id', 'mitigation_id'] },
    'Employees': { table: 'employees', cols: ['employee_id'] },
    'Payroll': { table: 'payroll', cols: ['payroll_id'] },
    'Attendance': { table: 'attendance', cols: ['attendance_id'] },
  };

  const cfg = tableMap[mod];
  let record = null;
  if (cfg && ref) {
    for (const col of cfg.cols) {
      try {
        const { data, error } = await db.from(cfg.table).select('*').ilike(col, ref).limit(1);
        if (!error && data && data.length) {
          record = data[0];
          break;
        }
      } catch {}
    }
  }

  if (!record) {
    bodyEl.innerHTML = `
      <div class="ibx-appr-summary">
        <strong>${ibxEsc(thread.module_action_title || mod)}</strong><br>
        Referensi: <strong>${ibxEsc(ref)}</strong> • Cabang: <strong>${ibxEsc(thread.branch_location || '-')}</strong><br>
        ${thread.approvalAmount ? `Nominal: <strong>${ibxEsc(formatRupiah(thread.approvalAmount))}</strong><br>` : ''}
        <p style="margin-top:8px;color:var(--text-secondary);">Ringkasan lengkap dapat dibuka langsung pada halaman modul <strong>${ibxEsc(mod)}</strong>.</p>
      </div>`;
    return;
  }

  const entries = Object.entries(record).filter(([, v]) => v !== null && v !== '' && v !== undefined).slice(0, 16);
  bodyEl.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;">
      ${entries.map(([k, v]) => `
        <div style="padding:8px 10px;border:1px solid var(--border);border-radius:8px;background:var(--bg-subtle);">
          <div style="font-size:0.68rem;text-transform:uppercase;color:var(--text-muted);font-weight:700;">${ibxEsc(k.replace(/_/g, ' '))}</div>
          <div style="font-size:0.8rem;font-weight:600;color:var(--text-primary);margin-top:2px;word-break:break-word;">${ibxEsc(k.includes('idr') || k.includes('salary') || k.includes('amount') ? formatRupiah(v) : String(v))}</div>
        </div>`).join('')}
    </div>`;
}

// ============================================================
// LAMPIRAN FILE (VALIDASI MIME/EKSTENSI & UKURAN 5 MB)
// ============================================================
async function readAttachmentsFromInput(fileList, targetArr, onDone) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  let pending = 0;

  for (const file of files) {
    let verifiedMime = file.type || '';
    let safeName = '';
    if (typeof validateUploadedFile === 'function') {
      const check = await validateUploadedFile(file, {
        maxBytes: IBX_MAX_FILE_BYTES,
        allowedExts: IBX_ALLOWED_EXT,
      });
      if (!check.ok) {
        showToast(check.error, 'error');
        continue;
      }
      verifiedMime = check.mime;
      safeName = check.safeName;
    } else {
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      if (file.size === 0) { showToast(`File "${file.name}" kosong dan ditolak.`, 'error'); continue; }
      if (!IBX_ALLOWED_EXT.includes(ext)) { showToast(`Format file "${file.name}" tidak diizinkan.`, 'error'); continue; }
      if (file.size > IBX_MAX_FILE_BYTES) { showToast(`File "${file.name}" melebihi batas maksimal 5 MB.`, 'error'); continue; }
    }

    const item = { name: file.name, safeName, size: file.size, type: verifiedMime || file.type || 'application/octet-stream', dataUrl: null, fileObj: file };
    if (verifiedMime.startsWith('image/') && file.size <= 600 * 1024) {
      pending++;
      const reader = new FileReader();
      reader.onload = () => {
        item.dataUrl = reader.result;
        targetArr.push(item);
        pending--;
        if (pending === 0) onDone();
      };
      reader.onerror = () => {
        targetArr.push(item);
        pending--;
        if (pending === 0) onDone();
      };
      reader.readAsDataURL(file);
    } else {
      targetArr.push(item);
    }
  }

  if (pending === 0) onDone();
}

// ============================================================
// AUTOCOMPLETE @MENTION & #DOKUMEN (BALASAN & PESAN BARU)
// ============================================================
function updateAutocomplete(ta, popupId = 'ibx-ac-popup') {
  const popup = document.getElementById(popupId);
  if (!ta || !popup) return;

  const pos = ta.selectionStart || 0;
  const before = ta.value.slice(0, pos);
  const m = before.match(/(^|\s)([@#])([A-Za-z0-9_.\-]*)$/);

  if (!m) {
    IBX_STATE.acMode = null;
    IBX_STATE.acPopupId = null;
    IBX_STATE.acTargetId = null;
    popup.style.display = 'none';
    return;
  }

  const trigger = m[2];
  const term = (m[3] || '').toLowerCase();
  IBX_STATE.acMode = trigger;
  IBX_STATE.acPopupId = popupId;
  IBX_STATE.acTargetId = ta.id;
  IBX_STATE.acStartPos = pos - m[3].length - 1;
  IBX_STATE.acIndex = 0;

  if (trigger === '@') {
    IBX_STATE.acItems = IBX_STATE.directory
      .filter(p => !term || p.name.toLowerCase().includes(term) || p.email.toLowerCase().includes(term) || (p.dept || '').toLowerCase().includes(term))
      .slice(0, 8)
      .map(p => ({
        insert: '@' + p.name.split(/\s+/)[0].replace(/[^A-Za-z0-9_.-]/g, ''),
        label: p.name,
        sub: p.dept || p.email,
      }));
  } else {
    IBX_STATE.acItems = IBX_STATE.docRefs
      .filter(d => !term || d.ref.toLowerCase().includes(term) || d.module.toLowerCase().includes(term))
      .slice(0, 8)
      .map(d => ({
        insert: '#' + d.ref,
        label: d.ref,
        sub: d.module,
      }));
  }

  if (!IBX_STATE.acItems.length) {
    IBX_STATE.acMode = null;
    popup.style.display = 'none';
    return;
  }

  renderAutocompletePopup(popupId);
}

function renderAutocompletePopup(popupId) {
  const pid = popupId || IBX_STATE.acPopupId || 'ibx-ac-popup';
  const popup = document.getElementById(pid);
  if (!popup || !IBX_STATE.acMode) return;
  popup.style.display = 'block';
  popup.innerHTML = IBX_STATE.acItems.map((it, idx) => `
    <button type="button" class="ibx-ac-item ${idx === IBX_STATE.acIndex ? 'active' : ''}" data-ac-idx="${idx}">
      <strong>${ibxEsc(it.label)}</strong>
      <span class="ibx-ac-sub">${ibxEsc(it.sub)}</span>
    </button>`).join('');
}

function applyAutocompleteItem(idx, taOverride, popupIdOverride) {
  const ta = taOverride || document.getElementById(IBX_STATE.acTargetId || 'ibx-reply-input');
  const pid = popupIdOverride || IBX_STATE.acPopupId || 'ibx-ac-popup';
  const popup = document.getElementById(pid);
  const it = IBX_STATE.acItems[idx];
  if (!ta || !it) return;

  const pos = ta.selectionStart || 0;
  const before = ta.value.slice(0, IBX_STATE.acStartPos);
  const after = ta.value.slice(pos);
  ta.value = `${before}${it.insert} ${after}`;
  const newPos = before.length + it.insert.length + 1;
  ta.focus();
  ta.setSelectionRange(newPos, newPos);
  IBX_STATE.acMode = null;
  IBX_STATE.acPopupId = null;
  IBX_STATE.acTargetId = null;
  if (popup) popup.style.display = 'none';
}

function insertTriggerIntoTextarea(ta, triggerChar, popupId) {
  if (!ta) return;
  const pos = ta.selectionStart || ta.value.length;
  const before = ta.value.slice(0, pos);
  const after = ta.value.slice(pos);
  const needsSpace = before.length > 0 && !/\s$/.test(before);
  const ins = (needsSpace ? ' ' : '') + triggerChar;
  ta.value = before + ins + after;
  const nextPos = pos + ins.length;
  ta.focus();
  ta.setSelectionRange(nextPos, nextPos);
  updateAutocomplete(ta, popupId);
}

// ============================================================
// EVENT BINDINGS AREA READER & COMPOSER
// ============================================================
function bindReaderEvents(thread) {
  document.getElementById('ibx-mobile-back-btn')?.addEventListener('click', () => {
    document.getElementById('ibx-workspace')?.classList.remove('mobile-detail');
  });

  document.getElementById('ibx-act-unread')?.addEventListener('click', () => toggleThreadRead(thread.thread_id));
  document.getElementById('ibx-act-star')?.addEventListener('click', () => toggleThreadStar(thread.thread_id));
  document.getElementById('ibx-act-mute')?.addEventListener('click', () => toggleThreadMute(thread.thread_id));
  document.getElementById('ibx-act-archive')?.addEventListener('click', () => toggleThreadArchive(thread.thread_id));
  document.getElementById('ibx-act-docpanel')?.addEventListener('click', () => {
    IBX_STATE.docPanelOpen = !IBX_STATE.docPanelOpen;
    renderReader();
  });
  document.getElementById('ibx-close-docpanel')?.addEventListener('click', () => {
    IBX_STATE.docPanelOpen = false;
    renderReader();
  });
  document.getElementById('ibx-preview-doc-btn')?.addEventListener('click', () => openDocQuickPreview(thread));

  // Status workflow & Penugasan
  document.getElementById('ibx-wf-status')?.addEventListener('change', (e) => {
    const val = e.target.value;
    if (val === 'Resolved') {
      toggleThreadArchive(thread.thread_id, true);
    } else {
      const meta = getInboxMeta();
      meta.threadStatus[thread.thread_id] = val;
      saveInboxMeta(meta);
      if (typeof upsertInboxThreadMetaToSupabase === 'function') upsertInboxThreadMetaToSupabase(thread.thread_id, meta);
      if (thread.isArchived) toggleThreadArchive(thread.thread_id, false);
      else rebuildThreadsAndRender();
      showToast(`Status thread diubah menjadi ${val}`, 'info');
    }
  });

  document.getElementById('ibx-wf-assign')?.addEventListener('change', (e) => {
    const raw = e.target.value;
    const meta = getInboxMeta();
    const user = getCurrentErpUser();
    if (!raw) {
      delete meta.threadAssign[thread.thread_id];
      showToast('Penugasan thread dilepas', 'info');
    } else {
      const [name, dept] = raw.split('||');
      meta.threadAssign[thread.thread_id] = { name, dept, by: user.name, at: new Date().toISOString() };
      showToast(`Ditugaskan ke ${name}`, 'success');
      if (typeof appendAuditLog === 'function') {
        appendAuditLog('Inbox', 'Penugasan Thread', `Thread ${thread.thread_id} ditugaskan ke ${name} (${dept})`);
      }
    }
    saveInboxMeta(meta);
    if (typeof upsertInboxThreadMetaToSupabase === 'function') upsertInboxThreadMetaToSupabase(thread.thread_id, meta);
    rebuildThreadsAndRender();
  });

  // Tombol Approval
  document.getElementById('ibx-btn-approve')?.addEventListener('click', () => openApprovalModal(thread, 'Approved'));
  document.getElementById('ibx-btn-revision')?.addEventListener('click', () => openApprovalModal(thread, 'Revision Requested'));
  document.getElementById('ibx-btn-reject')?.addEventListener('click', () => openApprovalModal(thread, 'Rejected'));

  // Aksi per pesan (Quote / Edit / Soft Delete)
  document.getElementById('ibx-thread-scroll')?.addEventListener('click', (e) => {
    const cancelBtn = e.target.closest('[data-cancel-edit]');
    if (cancelBtn) {
      IBX_STATE.editingMsgId = null;
      renderReader();
      return;
    }
    const saveBtn = e.target.closest('[data-save-edit]');
    if (saveBtn) {
      const mid = saveBtn.dataset.saveEdit;
      const val = document.getElementById('ibx-inline-edit-ta')?.value || '';
      saveEditedMessage(mid, val);
      return;
    }
    const btn = e.target.closest('[data-mact]');
    if (!btn) return;
    const act = btn.dataset.mact;
    const mid = btn.dataset.mid;
    const msg = thread.messages.find(x => x.message_id === mid);
    if (!msg) return;

    if (act === 'quote') {
      IBX_STATE.quoteMsg = {
        id: mid,
        sender: msg.sender_name,
        snippet: String(msg.body || '').replace(/\s+/g, ' ').slice(0, 100),
      };
      renderReader();
      document.getElementById('ibx-reply-input')?.focus();
    } else if (act === 'edit') {
      IBX_STATE.editingMsgId = mid;
      renderReader();
      document.getElementById('ibx-inline-edit-ta')?.focus();
    } else if (act === 'softdelete') {
      softDeleteMessage(mid);
    }
  });

  // Mode Switch: Balasan Biasa vs Catatan Internal
  document.getElementById('ibx-mode-public')?.addEventListener('click', () => {
    IBX_STATE.composerInternal = false;
    renderReader();
    document.getElementById('ibx-reply-input')?.focus();
  });
  document.getElementById('ibx-mode-internal')?.addEventListener('click', () => {
    IBX_STATE.composerInternal = true;
    renderReader();
    document.getElementById('ibx-reply-input')?.focus();
  });

  document.getElementById('ibx-cancel-quote')?.addEventListener('click', () => {
    IBX_STATE.quoteMsg = null;
    renderReader();
  });

  // Composer Textarea (Enter kirim, Shift+Enter baris baru, auto-save draf, autocomplete)
  const ta = document.getElementById('ibx-reply-input');
  let draftTimer = null;
  ta?.addEventListener('input', () => {
    updateAutocomplete(ta);
    clearTimeout(draftTimer);
    draftTimer = setTimeout(() => {
      const meta = getInboxMeta();
      const val = ta.value;
      if (val.trim()) {
        meta.drafts[thread.thread_id] = { text: val, isInternal: IBX_STATE.composerInternal, updatedAt: new Date().toISOString() };
        const st = document.getElementById('ibx-draft-status');
        if (st) st.textContent = 'Draf tersimpan otomatis';
      } else {
        delete meta.drafts[thread.thread_id];
      }
      saveInboxMeta(meta);
    }, 350);
  });

  ta?.addEventListener('keydown', (e) => {
    if (IBX_STATE.acMode && IBX_STATE.acItems.length) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        IBX_STATE.acIndex = (IBX_STATE.acIndex + 1) % IBX_STATE.acItems.length;
        renderAutocompletePopup();
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        IBX_STATE.acIndex = (IBX_STATE.acIndex - 1 + IBX_STATE.acItems.length) % IBX_STATE.acItems.length;
        renderAutocompletePopup();
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        applyAutocompleteItem(IBX_STATE.acIndex);
        return;
      }
      if (e.key === 'Escape') {
        IBX_STATE.acMode = null;
        document.getElementById('ibx-ac-popup').style.display = 'none';
        return;
      }
    }
    if (e.key === 'Enter' && (!e.shiftKey || e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      sendReplyToThread(thread);
    }
  });

  document.getElementById('ibx-ac-popup')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ac-idx]');
    if (!btn) return;
    applyAutocompleteItem(parseInt(btn.dataset.acIdx, 10));
  });

  document.getElementById('ibx-insert-mention')?.addEventListener('click', () => {
    if (!ta) return;
    ta.value += (ta.value && !ta.value.endsWith(' ') ? ' ' : '') + '@';
    ta.focus();
    updateAutocomplete(ta);
  });
  document.getElementById('ibx-insert-ref')?.addEventListener('click', () => {
    if (!ta) return;
    ta.value += (ta.value && !ta.value.endsWith(' ') ? ' ' : '') + '#';
    ta.focus();
    updateAutocomplete(ta);
  });

  document.getElementById('ibx-reply-files')?.addEventListener('change', (e) => {
    readAttachmentsFromInput(e.target.files, IBX_STATE.composerAttachments, () => renderReader());
    e.target.value = '';
  });

  document.getElementById('ibx-reply-attach-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rm-reply-att]');
    if (!btn) return;
    IBX_STATE.composerAttachments.splice(parseInt(btn.dataset.rmReplyAtt, 10), 1);
    renderReader();
  });

  document.getElementById('ibx-send-reply-btn')?.addEventListener('click', () => sendReplyToThread(thread));
}

// ============================================================
// MODAL COMPOSE PESAN BARU (MULTI-PENERIMA & SUPABASE INSERT)
// ============================================================
function renderComposeRecipients() {
  const wrap = document.getElementById('ibx-recipient-chips');
  if (!wrap) return;
  wrap.innerHTML = IBX_STATE.composeRecipients.map((r, idx) => `
    <span class="ibx-rchip">
      <span>${ibxEsc(r.name)}</span>
      <button type="button" data-rm-rec="${idx}" aria-label="Hapus penerima"><i class="fa-solid fa-xmark"></i></button>
    </span>`).join('');
}

function addComposeRecipient(name, email) {
  const cleanName = String(name || '').trim();
  if (!cleanName) return;
  const cleanEmail = String(email || '').trim() || (cleanName.includes('@') ? cleanName : `${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@nusantara-erp.co.id`);
  if (IBX_STATE.composeRecipients.some(r => r.email.toLowerCase() === cleanEmail.toLowerCase())) return;
  IBX_STATE.composeRecipients.push({ name: cleanName, email: cleanEmail });
  renderComposeRecipients();
}

function renderComposeAttachments() {
  const wrap = document.getElementById('ibx-c-attach-list');
  if (!wrap) return;
  if (!IBX_STATE.composeAttachments.length) {
    wrap.style.display = 'none';
    wrap.innerHTML = '';
    return;
  }
  wrap.style.display = 'flex';
  wrap.innerHTML = IBX_STATE.composeAttachments.map((a, idx) => `
    <span class="ibx-achip">
      <i class="fa-solid fa-paperclip"></i>
      <span>${ibxEsc(a.name)} (${ibxEsc(formatFileSize(a.size))})</span>
      <button type="button" data-rm-c-att="${idx}" aria-label="Hapus lampiran"><i class="fa-solid fa-xmark"></i></button>
    </span>`).join('');
}

function openComposeModal() {
  if (!hasErpPermission('inbox', 'compose')) {
    showToast('Peran Anda tidak memiliki izin Tulis & Balas di Kotak Masuk.', 'error');
    return;
  }
  document.getElementById('ibx-compose-form')?.reset();
  IBX_STATE.composeRecipients = [];
  IBX_STATE.composeAttachments = [];
  renderComposeRecipients();
  renderComposeAttachments();
  document.getElementById('ibx-c-approval-extra').style.display = 'none';
  document.getElementById('ibx-compose-modal')?.classList.add('open');
  setTimeout(() => document.getElementById('ibx-c-to-input')?.focus(), 50);
}

function closeComposeModal() {
  document.getElementById('ibx-compose-modal')?.classList.remove('open');
}

let _ibxComposeInFlight = false;
async function handleComposeSubmit(e) {
  e.preventDefault();
  if (_ibxComposeInFlight) return;
  if (!hasErpPermission('inbox', 'compose')) {
    showToast('Peran Anda tidak memiliki izin Tulis & Balas di Kotak Masuk.', 'error');
    return;
  }
  const subBtn = document.querySelector('#ibx-compose-form button[type="submit"]');
  _ibxComposeInFlight = true;
  if (subBtn) subBtn.disabled = true;
  try {
    return await _handleComposeSubmitInner();
  } finally {
    _ibxComposeInFlight = false;
    if (subBtn) subBtn.disabled = false;
  }
}

async function _handleComposeSubmitInner() {
  const toInput = document.getElementById('ibx-c-to-input');
  if (toInput && toInput.value.trim()) {
    const m = toInput.value.trim().match(/^(.+?)\s*<([^>]+)>$/);
    if (m) addComposeRecipient(m[1], m[2]);
    else addComposeRecipient(toInput.value.trim(), '');
    toInput.value = '';
  }

  if (!IBX_STATE.composeRecipients.length) {
    showToast('Tambahkan minimal satu penerima pesan.', 'error');
    toInput?.focus();
    return;
  }

  const subject = (document.getElementById('ibx-c-subject')?.value || '').trim();
  const body = (document.getElementById('ibx-c-body')?.value || '').trim();
  const category = document.getElementById('ibx-c-cat')?.value || 'Tim & Diskusi';
  const priority = document.getElementById('ibx-c-prio')?.value || 'Normal';
  const mod = document.getElementById('ibx-c-module')?.value || '';
  const ref = (document.getElementById('ibx-c-ref')?.value || '').trim();
  const amount = document.getElementById('ibx-c-amount')?.value || '';
  const branch = (document.getElementById('ibx-c-branch')?.value || 'Jakarta HQ').trim();
  const alsoInbox = !!document.getElementById('ibx-c-also-inbox')?.checked;

  if (!subject || !body) {
    showToast('Subjek dan isi pesan wajib diisi.', 'error');
    return;
  }

  const user = getCurrentErpUser();
  const nowIso = new Date().toISOString();
  const tid = makeThreadId();
  const recNames = IBX_STATE.composeRecipients.map(r => r.name).join(', ');
  const recEmail = IBX_STATE.composeRecipients.map(r => r.email).filter(Boolean).join(', ');
  const reqApproval = category === 'Persetujuan';
  const routeMap = {
    'Finance': '/finance', 'Sales': '/sales', 'Purchasing': '/purchasing',
    'Inventory': '/inventory', 'Hiring': '/hiring', 'Payroll': '/payroll',
    'Attendance': '/attendance', 'Employees': '/employees', 'Customers': '/customers',
    'Lead Opportunities': '/lead-opportunities', 'Support Tickets': '/support-tickets',
    'Tasks': '/tasks', 'Risk Register': '/risk-register', 'Risk Incidents': '/risk-incidents',
    'Mitigation Actions': '/mitigation-actions',
  };

  const rowsToInsert = [];
  const sentId = makeMsgId();
  // Di tabel inbox utama selalu mulai dengan is_read:false agar penerima menerimanya sebagai Belum Dibaca;
  // untuk pengirim langsung ditandai is_read:true pada tabel per-user inbox_user_states.
  const baseRow = {
    message_id: sentId,
    thread_id: tid,
    created_at: nowIso,
    period_month: nowIso.slice(0, 7),
    folder: alsoInbox ? 'Kotak Masuk' : 'Terkirim',
    category,
    priority,
    sender_name: alsoInbox ? recNames : user.name,
    sender_email: alsoInbox ? recEmail : user.email,
    sender_initial: getInitials(alsoInbox ? recNames : user.name).slice(0, 1),
    sender_role: alsoInbox ? 'Tim Internal' : user.role,
    recipient_name: alsoInbox ? user.name : recNames,
    recipient_email: alsoInbox ? user.email : recEmail,
    subject,
    preview_text: body.replace(/\s+/g, ' ').slice(0, 118),
    body,
    is_read: false,
    read_at: null,
    is_starred: false,
    is_archived: false,
    is_urgent_or_approval: priority === 'Urgent' || reqApproval,
    related_module: mod || null,
    module_action_title: mod ? `Modul ${mod} • ${category}` : null,
    module_action_subtitle: mod ? 'Tinjau detail transaksi atau dokumen terkait pada modul ERP.' : null,
    module_route: routeMap[mod] || null,
    related_ref_id: ref || null,
    branch_location: branch || 'Jakarta HQ',
    requires_approval: reqApproval,
    approval_status: reqApproval ? 'Pending' : 'None',
    approval_amount_idr: reqApproval && amount ? String(amount) : null,
    approved_at: null,
    source_type: reqApproval ? 'workflow_approval' : 'user_sent',
    reply_count: 0,
  };
  rowsToInsert.push(baseRow);

  // Unggah lampiran ke Supabase Storage bila ada
  const uploadedComposeAtts = [];
  if (IBX_STATE.composeAttachments.length) {
    for (let i = 0; i < IBX_STATE.composeAttachments.length; i++) {
      const att = IBX_STATE.composeAttachments[i];
      let fileUrl = att.dataUrl || null;
      let storagePath = null;
      if (att.fileObj && typeof uploadErpStorageFile === 'function') {
        const randName = att.safeName || (typeof generateSafeRandomFileName === 'function' ? generateSafeRandomFileName((att.name || 'bin').split('.').pop()) : `${Date.now()}-${String(att.name || 'file').replace(/[^a-zA-Z0-9._-]/g, '_')}`);
        const res = await uploadErpStorageFile(`inbox-attachments/${tid}/${randName}`, att.fileObj, att.type);
        if (res && res.url) { fileUrl = res.url; storagePath = res.path; }
      }
      uploadedComposeAtts.push({ name: att.name, size: att.size, type: att.type, dataUrl: fileUrl, storagePath });
    }
    const meta = getInboxMeta();
    meta.msgMeta[sentId] = { attachments: uploadedComposeAtts };
    saveInboxMeta(meta);
  }

  // Optimistic UI update (untuk pengirim tandai sudah dibaca bila bukan salinan masuk)
  const localRow = alsoInbox ? baseRow : { ...baseRow, is_read: true, read_at: nowIso };
  IBX_STATE.allMessages.unshift(localRow);
  IBX_STATE.tab = alsoInbox ? 'all' : 'sent';
  IBX_STATE.activeThreadId = tid;
  closeComposeModal();
  document.querySelectorAll('#ibx-folder-list .ibx-folder-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === IBX_STATE.tab));
  rebuildThreadsAndRender();
  showToast(alsoInbox ? 'Pesan terkirim & masuk ke Kotak Masuk (Belum Dibaca)' : 'Pesan baru berhasil dikirim ke Supabase', 'success');

  try {
    const { error } = await db.from('inbox').insert(rowsToInsert.map(r => mapTablePayload('inbox', r)));
    if (error) throw error;
    if (!alsoInbox && typeof upsertInboxUserStatesToSupabase === 'function') {
      await upsertInboxUserStatesToSupabase([{ message_id: sentId, is_read: true, read_at: nowIso, is_starred: false, is_archived: false }]);
    }
    if (uploadedComposeAtts.length && typeof insertInboxAttachmentsToSupabase === 'function') {
      await insertInboxAttachmentsToSupabase(sentId, tid, uploadedComposeAtts, null);
    }
    if (typeof appendAuditLog === 'function') {
      appendAuditLog('Inbox', 'Kirim Pesan Baru', `Kepada: ${recNames} — ${subject}`);
    }
  } catch (err) {
    console.warn('Gagal insert pesan baru ke Supabase:', err);
    showToast(safeErrorMessage(err, 'Pesan tampil lokal, namun gagal sinkronisasi ke server.'), 'warning');
  }
}

// ============================================================
// INISIALISASI HALAMAN & GLOBAL EVENT LISTENERS
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  // 1. Toggle Collapse Panel Kiri
  document.getElementById('ibx-collapse-nav-btn')?.addEventListener('click', () => {
    document.getElementById('ibx-workspace')?.classList.toggle('nav-collapsed');
  });

  // 2. Klik Kategori Tab (Desktop Rail)
  document.getElementById('ibx-folder-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.ibx-folder-btn');
    if (!btn) return;
    IBX_STATE.tab = btn.dataset.tab;
    document.querySelectorAll('#ibx-folder-list .ibx-folder-btn').forEach(b => b.classList.toggle('active', b === btn));
    IBX_STATE.selectedThreads.clear();
    applyThreadFiltersAndRender(true);
    renderKpisAndNavCounts(getInboxUnreadCount());
  });

  // 3. Klik Kategori Tab (Mobile Strip)
  document.getElementById('ibx-mobile-tabs')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mtab]');
    if (!btn) return;
    IBX_STATE.tab = btn.dataset.mtab;
    document.querySelectorAll('#ibx-folder-list .ibx-folder-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === IBX_STATE.tab));
    document.getElementById('ibx-workspace')?.classList.remove('mobile-detail');
    applyThreadFiltersAndRender(true);
    renderKpisAndNavCounts(getInboxUnreadCount());
  });

  // 4. Filter Modul ERP (Multi-Select + Reset Semua)
  document.getElementById('ibx-mod-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.ibx-mod-btn');
    if (!btn) return;
    const mod = btn.dataset.mod;
    if (IBX_STATE.moduleFilters.has(mod)) IBX_STATE.moduleFilters.delete(mod);
    else IBX_STATE.moduleFilters.add(mod);
    applyThreadFiltersAndRender(true);
    renderKpisAndNavCounts(getInboxUnreadCount());
  });
  document.getElementById('ibx-clear-mod-btn')?.addEventListener('click', () => {
    IBX_STATE.moduleFilters.clear();
    applyThreadFiltersAndRender(true);
    renderKpisAndNavCounts(getInboxUnreadCount());
  });

  // 5. Pencarian Terpadu (Debounced)
  let searchTimer = null;
  const searchEl = document.getElementById('ibx-search');
  const clearSearchBtn = document.getElementById('ibx-search-clear');
  searchEl?.addEventListener('input', () => {
    const val = searchEl.value;
    if (clearSearchBtn) clearSearchBtn.style.display = val ? 'inline-flex' : 'none';
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      IBX_STATE.search = val;
      applyThreadFiltersAndRender(true);
    }, 140);
  });
  clearSearchBtn?.addEventListener('click', () => {
    if (searchEl) searchEl.value = '';
    clearSearchBtn.style.display = 'none';
    IBX_STATE.search = '';
    applyThreadFiltersAndRender(true);
    if (typeof clearSearchHighlights === 'function') clearSearchHighlights(true);
    searchEl?.focus();
  });

  // 6. Toggle & Input Filter Lanjutan
  document.getElementById('ibx-filter-toggle-btn')?.addEventListener('click', () => {
    const box = document.getElementById('ibx-adv-filters');
    if (!box) return;
    box.style.display = box.style.display === 'none' ? 'flex' : 'none';
  });

  const bindFilter = (id, key, isCheck = false) => {
    document.getElementById(id)?.addEventListener('change', (e) => {
      IBX_STATE[key] = isCheck ? e.target.checked : e.target.value;
      applyThreadFiltersAndRender(true);
    });
  };
  bindFilter('ibx-f-priority', 'priority');
  bindFilter('ibx-f-read', 'readFilter');
  bindFilter('ibx-f-source', 'sourceCat');
  bindFilter('ibx-f-approval', 'approvalFilter');
  bindFilter('ibx-f-date-from', 'dateFrom');
  bindFilter('ibx-f-date-to', 'dateTo');
  bindFilter('ibx-f-attach', 'onlyAttach', true);

  document.getElementById('ibx-f-reset')?.addEventListener('click', () => {
    IBX_STATE.priority = '';
    IBX_STATE.readFilter = '';
    IBX_STATE.sourceCat = '';
    IBX_STATE.approvalFilter = '';
    IBX_STATE.dateFrom = '';
    IBX_STATE.dateTo = '';
    IBX_STATE.onlyAttach = false;
    ['ibx-f-priority', 'ibx-f-read', 'ibx-f-source', 'ibx-f-approval', 'ibx-f-date-from', 'ibx-f-date-to'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    const att = document.getElementById('ibx-f-attach');
    if (att) att.checked = false;
    applyThreadFiltersAndRender(true);
  });

  // 7. Klik Item Thread, Checkbox Massal & Hover Quick Actions
  document.getElementById('ibx-list')?.addEventListener('click', (e) => {
    const chk = e.target.closest('.ibx-item-check');
    if (chk) {
      e.stopPropagation();
      const tid = chk.dataset.checkTid;
      if (chk.checked) IBX_STATE.selectedThreads.add(tid);
      else IBX_STATE.selectedThreads.delete(tid);
      chk.closest('.ibx-item')?.classList.toggle('selected', chk.checked);
      updateBulkBar();
      return;
    }

    const qbtn = e.target.closest('[data-qact]');
    if (qbtn) {
      e.stopPropagation();
      const act = qbtn.dataset.qact;
      const tid = qbtn.dataset.tid;
      if (act === 'read') toggleThreadRead(tid);
      else if (act === 'star') toggleThreadStar(tid);
      else if (act === 'archive') toggleThreadArchive(tid);
      return;
    }

    const item = e.target.closest('.ibx-item');
    if (item && item.dataset.tid) {
      openThread(item.dataset.tid);
    }
  });

  // 8. Select All & Bulk Actions
  document.getElementById('ibx-select-all')?.addEventListener('change', (e) => {
    const shown = IBX_STATE.filteredThreads.slice(0, IBX_STATE.visibleCount);
    if (e.target.checked) shown.forEach(t => IBX_STATE.selectedThreads.add(t.thread_id));
    else IBX_STATE.selectedThreads.clear();
    renderThreadList();
    updateBulkBar();
  });
  document.getElementById('ibx-bulk-read')?.addEventListener('click', () => runBulkAction('read'));
  document.getElementById('ibx-bulk-unread')?.addEventListener('click', () => runBulkAction('unread'));
  document.getElementById('ibx-bulk-star')?.addEventListener('click', () => runBulkAction('star'));
  document.getElementById('ibx-bulk-archive')?.addEventListener('click', () => runBulkAction('archive'));
  document.getElementById('ibx-bulk-clear')?.addEventListener('click', () => {
    IBX_STATE.selectedThreads.clear();
    renderThreadList();
    updateBulkBar();
  });

  // 9. Muat Lebih Banyak (Pagination)
  document.getElementById('ibx-load-more-btn')?.addEventListener('click', () => {
    IBX_STATE.visibleCount += IBX_STATE.pageSize;
    renderThreadList();
  });

  // 10. Tombol Header: Counter Cepat, Refresh, Tandai Semua Dibaca, Compose, Shortcuts
  document.getElementById('ibx-hdr-counters')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-stat-filter]');
    if (!btn) return;
    const f = btn.dataset.statFilter;
    if (f === 'urgent') {
      IBX_STATE.tab = 'all';
      IBX_STATE.priority = IBX_STATE.priority === 'Urgent' ? '' : 'Urgent';
      const pEl = document.getElementById('ibx-f-priority');
      if (pEl) pEl.value = IBX_STATE.priority;
    } else {
      IBX_STATE.tab = f;
      IBX_STATE.priority = '';
      const pEl = document.getElementById('ibx-f-priority');
      if (pEl) pEl.value = '';
    }
    document.querySelectorAll('#ibx-folder-list .ibx-folder-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === IBX_STATE.tab));
    document.getElementById('ibx-workspace')?.classList.remove('mobile-detail');
    applyThreadFiltersAndRender(true);
    renderKpisAndNavCounts(getInboxUnreadCount());
  });
  document.getElementById('ibx-refresh-btn')?.addEventListener('click', () => {
    showToast('Menyinkronkan data terbaru dari Supabase...', 'info');
    loadInboxFromSupabase(true);
  });
  document.getElementById('ibx-mark-all-btn')?.addEventListener('click', markVisibleAsRead);
  const composeRailBtn = document.getElementById('ibx-compose-rail-btn');
  if (composeRailBtn && !hasErpPermission('inbox', 'compose')) composeRailBtn.style.display = 'none';
  composeRailBtn?.addEventListener('click', openComposeModal);
  document.getElementById('ibx-shortcuts-btn')?.addEventListener('click', () => {
    document.getElementById('ibx-shortcuts-modal')?.classList.add('open');
  });

  // 11. Modal Compose Events
  document.getElementById('ibx-compose-close')?.addEventListener('click', closeComposeModal);
  document.getElementById('ibx-compose-cancel')?.addEventListener('click', closeComposeModal);
  document.getElementById('ibx-compose-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'ibx-compose-modal') closeComposeModal();
  });
  document.getElementById('ibx-c-cat')?.addEventListener('change', (e) => {
    document.getElementById('ibx-c-approval-extra').style.display = e.target.value === 'Persetujuan' ? 'grid' : 'none';
  });

  const recInput = document.getElementById('ibx-c-to-input');
  recInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const v = recInput.value.trim().replace(/,$/, '');
      if (!v) return;
      const m = v.match(/^(.+?)\s*<([^>]+)>$/);
      if (m) addComposeRecipient(m[1], m[2]);
      else addComposeRecipient(v, '');
      recInput.value = '';
    }
  });
  document.getElementById('ibx-recipient-chips')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rm-rec]');
    if (!btn) return;
    IBX_STATE.composeRecipients.splice(parseInt(btn.dataset.rmRec, 10), 1);
    renderComposeRecipients();
  });
  document.getElementById('ibx-quick-recipients')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rname]');
    if (!btn) return;
    addComposeRecipient(btn.dataset.rname, btn.dataset.remail);
  });
  document.getElementById('ibx-c-files')?.addEventListener('change', (e) => {
    readAttachmentsFromInput(e.target.files, IBX_STATE.composeAttachments, renderComposeAttachments);
    e.target.value = '';
  });
  document.getElementById('ibx-c-attach-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rm-c-att]');
    if (!btn) return;
    IBX_STATE.composeAttachments.splice(parseInt(btn.dataset.rmCAtt, 10), 1);
    renderComposeAttachments();
  });

  // Autocomplete @Tag Seseorang & #Ref Dokumen pada Isi Pesan Baru
  const composeBody = document.getElementById('ibx-c-body');
  const composeAcPopup = document.getElementById('ibx-c-ac-popup');
  composeBody?.addEventListener('input', () => updateAutocomplete(composeBody, 'ibx-c-ac-popup'));
  composeBody?.addEventListener('keydown', (e) => {
    if (IBX_STATE.acMode && IBX_STATE.acPopupId === 'ibx-c-ac-popup' && IBX_STATE.acItems.length) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        IBX_STATE.acIndex = (IBX_STATE.acIndex + 1) % IBX_STATE.acItems.length;
        renderAutocompletePopup('ibx-c-ac-popup');
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        IBX_STATE.acIndex = (IBX_STATE.acIndex - 1 + IBX_STATE.acItems.length) % IBX_STATE.acItems.length;
        renderAutocompletePopup('ibx-c-ac-popup');
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        applyAutocompleteItem(IBX_STATE.acIndex, composeBody, 'ibx-c-ac-popup');
        return;
      }
      if (e.key === 'Escape') {
        e.stopPropagation();
        IBX_STATE.acMode = null;
        if (composeAcPopup) composeAcPopup.style.display = 'none';
        return;
      }
    }
  });
  composeAcPopup?.addEventListener('mousedown', (e) => {
    const btn = e.target.closest('[data-ac-idx]');
    if (!btn) return;
    e.preventDefault();
    applyAutocompleteItem(parseInt(btn.dataset.acIdx, 10), composeBody, 'ibx-c-ac-popup');
  });
  document.getElementById('ibx-c-btn-mention')?.addEventListener('click', () => {
    insertTriggerIntoTextarea(composeBody, '@', 'ibx-c-ac-popup');
  });
  document.getElementById('ibx-c-btn-ref')?.addEventListener('click', () => {
    insertTriggerIntoTextarea(composeBody, '#', 'ibx-c-ac-popup');
  });

  document.getElementById('ibx-compose-form')?.addEventListener('submit', handleComposeSubmit);

  // 12. Modal Approval, Doc Preview & Shortcuts
  const closeAppr = () => document.getElementById('ibx-approval-modal')?.classList.remove('open');
  document.getElementById('ibx-appr-close')?.addEventListener('click', closeAppr);
  document.getElementById('ibx-appr-cancel')?.addEventListener('click', closeAppr);
  document.getElementById('ibx-approval-modal')?.addEventListener('click', (e) => { if (e.target.id === 'ibx-approval-modal') closeAppr(); });
  document.getElementById('ibx-appr-form')?.addEventListener('submit', submitApprovalDecision);

  const closeDocPrev = () => document.getElementById('ibx-doc-preview-modal')?.classList.remove('open');
  document.getElementById('ibx-doc-prev-close')?.addEventListener('click', closeDocPrev);
  document.getElementById('ibx-doc-prev-cancel')?.addEventListener('click', closeDocPrev);
  document.getElementById('ibx-doc-preview-modal')?.addEventListener('click', (e) => { if (e.target.id === 'ibx-doc-preview-modal') closeDocPrev(); });

  const closeSc = () => document.getElementById('ibx-shortcuts-modal')?.classList.remove('open');
  document.getElementById('ibx-sc-close')?.addEventListener('click', closeSc);
  document.getElementById('ibx-shortcuts-modal')?.addEventListener('click', (e) => { if (e.target.id === 'ibx-shortcuts-modal') closeSc(); });

  // 13. Pintasan Keyboard Global
  document.addEventListener('keydown', (e) => {
    const tag = (e.target?.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;

    if (e.key === 'Escape') {
      closeComposeModal();
      closeAppr();
      closeDocPrev();
      closeSc();
      if (IBX_STATE.quoteMsg) {
        IBX_STATE.quoteMsg = null;
        renderReader();
      }
      return;
    }
    if (typing) return;

    if (e.key === '/') {
      e.preventDefault();
      document.getElementById('ibx-search')?.focus();
    } else if (e.key === 'c' || e.key === 'C') {
      e.preventDefault();
      openComposeModal();
    } else if (e.key === '?') {
      e.preventDefault();
      document.getElementById('ibx-shortcuts-modal')?.classList.add('open');
    } else if (e.key === 'r' || e.key === 'R') {
      if (IBX_STATE.activeThreadId) {
        e.preventDefault();
        document.getElementById('ibx-reply-input')?.focus();
      }
    } else if (e.key === 'j' || e.key === 'k') {
      const list = IBX_STATE.filteredThreads.slice(0, IBX_STATE.visibleCount);
      if (!list.length) return;
      e.preventDefault();
      const idx = list.findIndex(t => t.thread_id === IBX_STATE.activeThreadId);
      const next = e.key === 'j'
        ? (idx < 0 ? 0 : Math.min(list.length - 1, idx + 1))
        : (idx <= 0 ? 0 : idx - 1);
      openThread(list[next].thread_id);
      document.querySelector(`.ibx-item[data-tid="${CSS.escape(list[next].thread_id)}"]`)?.scrollIntoView({ block: 'nearest' });
    }
  });

  // 14. Sinkronisasi Real-Time dari Supabase Realtime & Popover Notifikasi Top-Bar
  let rtTimer = null;
  window.addEventListener('erp:inbox-realtime', () => {
    clearTimeout(rtTimer);
    rtTimer = setTimeout(() => loadInboxFromSupabase(true), 700);
  });

  // Buka thread langsung ketika item diklik dari Popover Notifikasi di halaman Inbox
  window.addEventListener('erp:open-inbox-thread', (e) => {
    const tid = e.detail && e.detail.threadId;
    if (!tid) return;
    if (IBX_STATE.tab !== 'all') {
      IBX_STATE.tab = 'all';
      document.querySelectorAll('#ibx-folder-list .ibx-folder-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === 'all'));
      applyThreadFiltersAndRender(true);
    }
    openThread(tid);
    setTimeout(() => {
      document.querySelector(`.ibx-item[data-tid="${CSS.escape(tid)}"]`)?.scrollIntoView({ block: 'center' });
    }, 60);
  });

  // Sinkronkan mutasi dari Popover Notifikasi (baca/belum dibaca/tandai semua dibaca per-user)
  window.addEventListener('erp:inbox-mutated', (e) => {
    const d = e.detail || {};
    const curU = typeof getInboxCurrentUser === 'function' ? getInboxCurrentUser() : null;
    if (d.type === 'mark-all-read') {
      const nowIso = d.read_at || new Date().toISOString();
      IBX_STATE.allMessages.forEach(m => {
        const isIncoming = typeof isIncomingInboxMessageForUser === 'function'
          ? isIncomingInboxMessageForUser(m, curU)
          : (m.folder === 'Kotak Masuk');
        if (isIncoming && !m.is_archived && !m.is_read) {
          m.is_read = true;
          m.read_at = nowIso;
        }
      });
      rebuildThreadsAndRender();
    } else if (d.type === 'read' && Array.isArray(d.ids)) {
      const idSet = new Set(d.ids);
      IBX_STATE.allMessages.forEach(m => {
        if (idSet.has(m.message_id)) {
          m.is_read = !!d.is_read;
          m.read_at = d.read_at || null;
        }
      });
      rebuildThreadsAndRender();
    }
  });

  // Muat awal dari Supabase `inbox`
  loadInboxFromSupabase(false);
});
