// ============================================================
// COMPONENTS.JS - Sidebar & Header yang dipakai di semua halaman
// ============================================================

function renderSidebar() {
  const sidebarEl = document.getElementById('sidebar');
  if (!sidebarEl) return;

  const currentPage = getCurrentPage();
  const user = JSON.parse(localStorage.getItem('erp_user') || '{"name":"Admin","email":"admin@erp.com"}');
  const settings = typeof getErpSettings === 'function' ? getErpSettings() : {};
  const modFlags = settings.modules || {};
  const brandName = settings.company?.brandName || settings.company?.legalName || 'Sistem ERP';
  const brandPlan = settings.subscription?.planName || 'Ruang Kerja Perusahaan';
  const brandLogo = settings.company?.logoDataUrl || 'assets/logo.png';

  // Menu tampil bila modul aktif DAN peran memiliki izin "Lihat"; Pengaturan selalu tampil (minimal Profil & Preferensi Client)
  const canSeeMenu = (id) => id === 'settings' || id === 'dashboard' || typeof hasErpPermission !== 'function' || hasErpPermission(id, 'view');
  const isModEnabled = (id) => modFlags[id] !== false && canSeeMenu(id);

  const inboxUnread = typeof getInboxUnreadCount === 'function' ? getInboxUnreadCount() : 0;

  const rawSections = [
    {
      label: 'Menu Utama',
      items: [
        { id: 'dashboard', label: 'Dasbor', icon: 'fa-gauge-high', href: 'dashboard.html' },
        { id: 'tasks', label: 'Tugas', icon: 'fa-list-check', href: 'tasks.html' },
        { id: 'inbox', label: 'Kotak Masuk', icon: 'fa-inbox', href: 'inbox.html', badge: inboxUnread > 0 ? String(inboxUnread) : '' },
        { id: 'calendar', label: 'Kalender', icon: 'fa-calendar-days', href: 'calendar.html' },
        { id: 'projects', label: 'Proyek', icon: 'fa-folder-open', href: 'projects.html' },
      ]
    },
    {
      label: 'Manajemen SDM',
      items: [
        { id: 'employees', label: 'Karyawan', icon: 'fa-users', href: 'employees.html' },
        { id: 'attendance', label: 'Absensi', icon: 'fa-clock', href: 'attendance.html' },
        { id: 'payroll', label: 'Penggajian', icon: 'fa-money-bill-wave', href: 'payroll.html' },
        { id: 'hiring', label: 'Rekrutmen', icon: 'fa-bullseye', href: 'hiring.html' },
      ]
    },
    {
      label: 'Operasional Bisnis',
      items: [
        { id: 'finance', label: 'Keuangan', icon: 'fa-wallet', href: 'finance.html' },
        { id: 'sales', label: 'Penjualan', icon: 'fa-chart-line', href: 'sales.html' },
        { id: 'purchasing', label: 'Pembelian', icon: 'fa-cart-shopping', href: 'purchasing.html' },
        { id: 'inventory', label: 'Inventori', icon: 'fa-boxes-stacked', href: 'inventory.html' },
      ]
    },
    {
      label: 'CRM & Pelanggan',
      items: [
        { id: 'customers', label: 'Pelanggan', icon: 'fa-address-book', href: 'customers.html' },
        { id: 'leads', label: 'Peluang Penjualan', icon: 'fa-filter-circle-dollar', href: 'leads.html' },
        { id: 'tickets', label: 'Tiket Bantuan', icon: 'fa-headset', href: 'tickets.html' },
      ]
    },
    {
      label: 'Manajemen Risiko',
      items: [
        { id: 'risk-register', label: 'Daftar Risiko', icon: 'fa-shield-halved', href: 'risk-register.html' },
        { id: 'risk-incidents', label: 'Insiden Risiko', icon: 'fa-bolt', href: 'risk-incidents.html' },
        { id: 'risk-mitigations', label: 'Tindakan Mitigasi', icon: 'fa-list-check', href: 'risk-mitigations.html' },
        { id: 'risk-kri', label: 'Pemantauan KRI', icon: 'fa-gauge', href: 'risk-kri.html' },
        { id: 'risk-audits', label: 'Audit Kepatuhan', icon: 'fa-clipboard-check', href: 'risk-audits.html' },
      ]
    },
    {
      label: 'Analitik & Laporan',
      items: [
        { id: 'analytics', label: 'Analitik', icon: 'fa-chart-bar', href: 'analytics.html' },
        { id: 'settings', label: 'Pengaturan', icon: 'fa-gear', href: 'settings.html' },
      ]
    }
  ];

  const navSections = rawSections
    .map(sec => ({ ...sec, items: sec.items.filter(it => isModEnabled(it.id)) }))
    .filter(sec => sec.items.length > 0);

  const navHTML = navSections.map((section, idx) => `
    <div class="nav-section ${idx === 0 ? 'nav-section-top' : ''}">
      ${idx === 0 ? '' : `
      <div class="nav-section-header" onclick="this.parentElement.classList.toggle('collapsed')">
        <span class="nav-section-label"><i class="fa-solid fa-caret-down nav-section-caret"></i> ${section.label}</span>
      </div>`}
      <div class="nav-section-items">
        ${section.items.map(item => {
          const isActive = currentPage === item.id;
          const badgeIdAttr = item.id === 'inbox' ? ' id="sidebar-inbox-badge"' : '';
          return `
          <a href="${item.href}" class="nav-item ${isActive ? 'active' : ''}" data-nav-id="${item.id}" title="${item.label}">
            <i class="fa-solid ${item.icon} nav-icon"></i>
            <span class="nav-label">${item.label}</span>
            ${item.badge ? `<span class="nav-badge"${badgeIdAttr}>${item.badge}</span>` : ''}
          </a>`;
        }).join('')}
      </div>
    </div>
  `).join('');

  sidebarEl.innerHTML = `
    <div class="sidebar-inner">
      <!-- Brand -->
      <div class="sidebar-brand">
        <img src="${brandLogo}" alt="Logo ERP" class="brand-logo-img">
        <div class="brand-text-wrap">
          <span class="brand-name">${brandName}</span>
          <span class="brand-plan">${brandPlan}</span>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="sidebar-nav">${navHTML}</nav>

      <!-- Footer -->
      <div class="sidebar-footer">
        <button class="nav-item nav-logout" onclick="handleLogout()">
          <i class="fa-solid fa-right-from-bracket nav-icon"></i>
          <span class="nav-label">Keluar</span>
        </button>
      </div>
    </div>
  `;
}

// Perbarui number badge Inbox di sidebar & counter lonceng notifikasi secara real-time
function updateInboxBadge(animate = false) {
  const unread = typeof getInboxUnreadCount === 'function' ? getInboxUnreadCount() : 0;
  const navItem = document.querySelector('#sidebar a[data-nav-id="inbox"]');
  if (navItem) {
    let badgeEl = document.getElementById('sidebar-inbox-badge') || navItem.querySelector('.nav-badge');
    if (unread > 0) {
      const nextText = String(unread);
      if (!badgeEl) {
        badgeEl = document.createElement('span');
        badgeEl.className = 'nav-badge';
        badgeEl.id = 'sidebar-inbox-badge';
        badgeEl.textContent = nextText;
        navItem.appendChild(badgeEl);
        if (animate) badgeEl.classList.add('nav-badge-pop');
      } else if (badgeEl.textContent !== nextText) {
        badgeEl.textContent = nextText;
        if (animate) {
          badgeEl.classList.remove('nav-badge-pop');
          void badgeEl.offsetWidth;
          badgeEl.classList.add('nav-badge-pop');
        }
      }
    } else if (badgeEl) {
      // Hilangkan tampilan number badge saat seluruh pesan sudah dibaca (0)
      badgeEl.remove();
    }
  }

  // Sinkronkan juga tombol lonceng notifikasi di top-bar
  const bellBtn = document.querySelector('.top-bar-actions .fa-bell')?.closest('button');
  if (bellBtn) {
    // Hapus titik lama bila masih ada dari HTML statis
    bellBtn.querySelectorAll('.notif-dot').forEach(el => el.remove());

    let cntBadge = bellBtn.querySelector('.notif-count-badge');
    if (unread > 0) {
      const bellText = unread > 99 ? '99+' : String(unread);
      if (!cntBadge) {
        cntBadge = document.createElement('span');
        cntBadge.className = 'notif-count-badge';
        cntBadge.textContent = bellText;
        bellBtn.appendChild(cntBadge);
        if (animate) cntBadge.classList.add('nav-badge-pop');
      } else if (cntBadge.textContent !== bellText) {
        cntBadge.textContent = bellText;
        if (animate) {
          cntBadge.classList.remove('nav-badge-pop');
          void cntBadge.offsetWidth;
          cntBadge.classList.add('nav-badge-pop');
        }
      }
      bellBtn.title = `Notifikasi (${unread} pesan belum dibaca)`;
    } else {
      if (cntBadge) cntBadge.remove();
      bellBtn.title = 'Notifikasi (Semua terbaca)';
    }

    if (!bellBtn.dataset.inboxBound) {
      bellBtn.dataset.inboxBound = '1';
      bellBtn.setAttribute('aria-haspopup', 'true');
      bellBtn.setAttribute('aria-expanded', 'false');
      bellBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleNotifPopover(bellBtn);
      });
    }
  }

  // Perbarui pill unread di dalam popover jika sedang terbuka
  const popUnreadPill = document.getElementById('erp-notif-unread-pill');
  if (popUnreadPill) {
    if (unread > 0) {
      popUnreadPill.style.display = 'inline-block';
      popUnreadPill.textContent = `${unread.toLocaleString('id-ID')} belum dibaca`;
    } else {
      popUnreadPill.style.display = 'none';
    }
  }
}
window.updateInboxBadge = updateInboxBadge;

// ============================================================
// TOP-BAR NOTIFICATION POPOVER (TERHUBUNG LANGSUNG KE INBOX)
// ============================================================
const ERP_NOTIF_STATE = {
  open: false,
  tab: 'all', // 'all' | 'unread' | 'approval'
  items: [],
  loading: false,
  anchorBtn: null,
};

function notifEsc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function notifFormatTime(iso) {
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
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta' });
}

function ensureNotifPopover() {
  let pop = document.getElementById('erp-notif-popover');
  if (pop) return pop;

  pop = document.createElement('div');
  pop.id = 'erp-notif-popover';
  pop.className = 'erp-notif-popover';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', 'Panel Notifikasi Inbox');
  pop.innerHTML = `
    <div class="notif-pop-header">
      <div class="notif-pop-title-wrap">
        <span class="notif-pop-title">Notifikasi</span>
        <span class="notif-pop-unread-pill" id="erp-notif-unread-pill" style="display:none;">0 belum dibaca</span>
      </div>
      <div class="notif-pop-actions">
        <button type="button" class="notif-pop-icon-btn" id="erp-notif-refresh" title="Muat Ulang Notifikasi" aria-label="Muat Ulang Notifikasi">
          <i class="fa-solid fa-arrows-rotate"></i>
        </button>
        <button type="button" class="notif-pop-icon-btn" id="erp-notif-markall" title="Tandai Semua Dibaca" aria-label="Tandai Semua Dibaca">
          <i class="fa-solid fa-check-double"></i>
        </button>
        <button type="button" class="notif-pop-icon-btn" id="erp-notif-close" title="Tutup" aria-label="Tutup">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    </div>
    <div class="notif-pop-tabs" id="erp-notif-tabs">
      <button type="button" class="notif-pop-tab active" data-ntab="all">Semua</button>
      <button type="button" class="notif-pop-tab" data-ntab="unread">Belum Dibaca</button>
      <button type="button" class="notif-pop-tab" data-ntab="approval">Persetujuan</button>
    </div>
    <div class="notif-pop-list" id="erp-notif-list"></div>
    <div class="notif-pop-footer">
      <span class="notif-pop-sync"><span class="notif-pop-sync-dot"></span> Sinkron dengan Kotak Masuk</span>
      <a href="inbox.html" class="notif-pop-all-link">Buka Semua di Kotak Masuk <i class="fa-solid fa-arrow-right"></i></a>
    </div>
  `;
  document.body.appendChild(pop);

  // Event listeners di dalam popover
  pop.addEventListener('click', (e) => e.stopPropagation());

  document.getElementById('erp-notif-close')?.addEventListener('click', closeNotifPopover);
  document.getElementById('erp-notif-refresh')?.addEventListener('click', () => {
    if (typeof refreshInboxUnreadCountFromSupabase === 'function') refreshInboxUnreadCountFromSupabase();
    loadNotifPopoverItems();
  });
  document.getElementById('erp-notif-markall')?.addEventListener('click', markAllNotifAsRead);

  document.getElementById('erp-notif-tabs')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ntab]');
    if (!btn) return;
    ERP_NOTIF_STATE.tab = btn.dataset.ntab;
    pop.querySelectorAll('.notif-pop-tab').forEach(b => b.classList.toggle('active', b === btn));
    loadNotifPopoverItems();
  });

  document.getElementById('erp-notif-list')?.addEventListener('click', async (e) => {
    const toggleBtn = e.target.closest('[data-ntoggle]');
    if (toggleBtn) {
      e.stopPropagation();
      const mid = toggleBtn.dataset.ntoggle;
      await toggleSingleNotifRead(mid);
      return;
    }
    const rowEl = e.target.closest('.notif-pop-item');
    if (!rowEl) return;
    const mid = rowEl.dataset.mid;
    const tid = rowEl.dataset.tid;
    await openNotifInInbox(mid, tid);
  });

  // Tutup saat klik di luar atau tekan Escape
  document.addEventListener('click', (e) => {
    if (!ERP_NOTIF_STATE.open) return;
    if (pop.contains(e.target)) return;
    if (ERP_NOTIF_STATE.anchorBtn && ERP_NOTIF_STATE.anchorBtn.contains(e.target)) return;
    closeNotifPopover();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ERP_NOTIF_STATE.open) closeNotifPopover();
  });
  window.addEventListener('resize', () => {
    if (ERP_NOTIF_STATE.open) positionNotifPopover();
  });

  // Segarkan otomatis jika popover terbuka saat Inbox berubah / Realtime
  let notifSyncTimer = null;
  const syncIfOpen = () => {
    if (!ERP_NOTIF_STATE.open) return;
    clearTimeout(notifSyncTimer);
    notifSyncTimer = setTimeout(() => loadNotifPopoverItems(true), 250);
  };
  window.addEventListener('erp:inbox-updated', syncIfOpen);
  window.addEventListener('erp:inbox-realtime', syncIfOpen);
  window.addEventListener('erp:inbox-meta-updated', syncIfOpen);

  return pop;
}

function positionNotifPopover() {
  const pop = document.getElementById('erp-notif-popover');
  const btn = ERP_NOTIF_STATE.anchorBtn;
  if (!pop || !btn) return;
  const rect = btn.getBoundingClientRect();
  const top = Math.min(rect.bottom + 8, window.innerHeight - 200);
  const right = Math.max(12, window.innerWidth - rect.right);
  pop.style.top = `${top}px`;
  pop.style.right = `${right}px`;
}

function toggleNotifPopover(bellBtn) {
  ERP_NOTIF_STATE.anchorBtn = bellBtn;
  if (ERP_NOTIF_STATE.open) {
    closeNotifPopover();
  } else {
    openNotifPopover(bellBtn);
  }
}

function openNotifPopover(bellBtn) {
  if (typeof closeAccountPopover === 'function') closeAccountPopover();
  const pop = ensureNotifPopover();
  ERP_NOTIF_STATE.open = true;
  ERP_NOTIF_STATE.anchorBtn = bellBtn;
  positionNotifPopover();
  pop.classList.add('open');
  if (bellBtn) {
    bellBtn.classList.add('notif-open');
    bellBtn.setAttribute('aria-expanded', 'true');
  }
  updateInboxBadge(false);
  loadNotifPopoverItems();
}

function closeNotifPopover() {
  const pop = document.getElementById('erp-notif-popover');
  ERP_NOTIF_STATE.open = false;
  if (pop) pop.classList.remove('open');
  if (ERP_NOTIF_STATE.anchorBtn) {
    ERP_NOTIF_STATE.anchorBtn.classList.remove('notif-open');
    ERP_NOTIF_STATE.anchorBtn.setAttribute('aria-expanded', 'false');
  }
}

function getNotifEffectiveApprovalStatus(item, meta) {
  const rev = meta && meta.revisions && meta.revisions[item.message_id];
  return (rev && rev.status) || item.approval_status || 'None';
}

function isPendingApprovalNotif(item, meta) {
  if (!item || !item.requires_approval) return false;
  const st = getNotifEffectiveApprovalStatus(item, meta);
  return st !== 'Approved' && st !== 'Rejected' && st !== 'None';
}

async function loadNotifPopoverItems(silent = false) {
  const listEl = document.getElementById('erp-notif-list');
  if (!listEl) return;

  if (!silent) {
    listEl.innerHTML = `<div class="notif-pop-empty"><i class="fa-solid fa-spinner fa-spin"></i>Memuat notifikasi dari Inbox...</div>`;
  }

  if (typeof db === 'undefined' || !isSupabaseConfigured()) {
    listEl.innerHTML = `<div class="notif-pop-empty"><i class="fa-regular fa-bell-slash"></i>Supabase belum terhubung.</div>`;
    return;
  }

  try {
    const [userStates, rows] = await Promise.all([
      typeof syncInboxUserStatesFromSupabase === 'function' ? syncInboxUserStatesFromSupabase() : Promise.resolve({}),
      fetchAllRows('inbox', {
        select: 'message_id,thread_id,created_at,folder,category,priority,sender_name,sender_email,recipient_name,recipient_email,subject,body,is_read,read_at,is_starred,is_archived,related_module,related_ref_id,requires_approval,approval_status,source_type',
        orderBy: 'created_at',
        ascending: false,
        chunkSize: 1000,
        maxRows: 12000,
      }),
    ]);

    const user = typeof getInboxCurrentUser === 'function' ? getInboxCurrentUser() : { isSuperAdmin: true };
    const meta = typeof getInboxMeta === 'function' ? getInboxMeta() : { deletedIds: {}, mutedThreads: {}, revisions: {}, threadAssign: {} };
    const del = meta.deletedIds || {};
    const muted = meta.mutedThreads || {};

    const visibleRows = typeof filterInboxMessagesForUser === 'function'
      ? filterInboxMessagesForUser(rows, user, meta.threadAssign)
      : rows;

    ERP_NOTIF_STATE.items = visibleRows
      .map(r => (typeof applyUserStateToInboxRow === 'function' ? applyUserStateToInboxRow(r, userStates, user) : r))
      .filter(r => {
        if (del[r.message_id] || muted[r.thread_id] || r.is_archived) return false;
        if (typeof isIncomingInboxMessageForUser === 'function' && !isIncomingInboxMessageForUser(r, user)) return false;
        const pendingAppr = isPendingApprovalNotif(r, meta);
        if (ERP_NOTIF_STATE.tab === 'unread') return !r.is_read;
        if (ERP_NOTIF_STATE.tab === 'approval') return pendingAppr;
        return !r.is_read || pendingAppr;
      })
      .slice(0, 25);

    renderNotifPopoverList();
  } catch (err) {
    listEl.innerHTML = `<div class="notif-pop-empty"><i class="fa-solid fa-triangle-exclamation" style="color:var(--danger);"></i>Gagal memuat notifikasi.<br><small>${notifEsc(err?.message || '')}</small></div>`;
  }
}

function renderNotifPopoverList() {
  const listEl = document.getElementById('erp-notif-list');
  if (!listEl) return;

  const items = ERP_NOTIF_STATE.items;
  if (!items.length) {
    const emptyMsg = ERP_NOTIF_STATE.tab === 'unread'
      ? 'Semua pesan sudah terbaca!'
      : ERP_NOTIF_STATE.tab === 'approval'
        ? 'Tidak ada persetujuan yang menunggu keputusan.'
        : 'Tidak ada pesan belum dibaca atau persetujuan tertunda.';
    listEl.innerHTML = `<div class="notif-pop-empty"><i class="fa-regular fa-circle-check"></i>${emptyMsg}</div>`;
    return;
  }

  const meta = typeof getInboxMeta === 'function' ? getInboxMeta() : { revisions: {} };

  listEl.innerHTML = items.map(item => {
    const unread = !item.is_read;
    const effAppr = getNotifEffectiveApprovalStatus(item, meta);
    const pendingAppr = isPendingApprovalNotif(item, meta);

    let avCls = '';
    let avIcon = 'fa-comments';
    if (pendingAppr || item.category === 'Persetujuan') {
      avCls = 'cat-approval';
      avIcon = 'fa-file-signature';
    } else if (item.category === 'Peringatan ERP' || item.priority === 'Urgent') {
      avCls = 'cat-alert';
      avIcon = 'fa-triangle-exclamation';
    } else if (item.category === 'CRM & Support') {
      avCls = 'cat-crm';
      avIcon = 'fa-headset';
    }

    return `
      <div class="notif-pop-item ${unread ? 'unread' : ''}" data-mid="${notifEsc(item.message_id)}" data-tid="${notifEsc(item.thread_id || item.message_id)}">
        <div class="notif-pop-av ${avCls}"><i class="fa-solid ${avIcon}"></i></div>
        <div class="notif-pop-body">
          <div class="notif-pop-row1">
            <span class="notif-pop-sender">
              ${unread ? '<span class="notif-pop-dot" title="Belum dibaca"></span>' : ''}
              <span>${notifEsc(item.sender_name || 'Sistem ERP')}</span>
            </span>
            <span class="notif-pop-time">${notifEsc(notifFormatTime(item.created_at))}</span>
          </div>
          <div class="notif-pop-subj">${notifEsc(item.subject || '(Tanpa Subjek)')}</div>
          <div class="notif-pop-tags">
            ${item.related_module ? `<span class="notif-pop-tag mod">${notifEsc(item.related_module)}</span>` : ''}
            ${item.related_ref_id ? `<span class="notif-pop-tag">${notifEsc(item.related_ref_id)}</span>` : ''}
            ${item.priority === 'Urgent' ? '<span class="notif-pop-tag urgent">Mendesak</span>' : ''}
            ${pendingAppr ? `<span class="notif-pop-tag appr">${effAppr === 'Revision Requested' ? 'Perlu Revisi' : 'Menunggu Approval'}</span>` : ''}
          </div>
        </div>
        <button type="button" class="notif-pop-toggle-read" data-ntoggle="${notifEsc(item.message_id)}" title="${unread ? 'Tandai Dibaca' : 'Tandai Belum Dibaca'}" aria-label="${unread ? 'Tandai Dibaca' : 'Tandai Belum Dibaca'}">
          <i class="fa-regular ${unread ? 'fa-envelope-open' : 'fa-envelope'}"></i>
        </button>
      </div>`;
  }).join('');
}

async function toggleSingleNotifRead(msgId) {
  const item = ERP_NOTIF_STATE.items.find(x => x.message_id === msgId);
  if (!item) return;

  const meta = typeof getInboxMeta === 'function' ? getInboxMeta() : { revisions: {} };
  const nextRead = !item.is_read;
  const nowIso = nextRead ? new Date().toISOString() : null;
  item.is_read = nextRead;

  // Optimistic update counter di sidebar & lonceng
  const cur = typeof getInboxUnreadCount === 'function' ? getInboxUnreadCount() : 0;
  if (typeof setInboxUnreadCount === 'function') {
    setInboxUnreadCount(nextRead ? Math.max(0, cur - 1) : cur + 1, true);
  }
  // Hilangkan dari daftar notifikasi jika sudah dibaca & bukan persetujuan tertunda
  if (nextRead && (ERP_NOTIF_STATE.tab === 'unread' || !isPendingApprovalNotif(item, meta))) {
    ERP_NOTIF_STATE.items = ERP_NOTIF_STATE.items.filter(x => x.message_id !== msgId);
  }
  renderNotifPopoverList();
  window.dispatchEvent(new CustomEvent('erp:inbox-mutated', { detail: { type: 'read', ids: [msgId], is_read: nextRead, read_at: nowIso } }));

  try {
    if (typeof upsertInboxUserStatesToSupabase === 'function') {
      await upsertInboxUserStatesToSupabase([{ message_id: msgId, is_read: nextRead, read_at: nowIso }]);
    }
  } catch (e) {
    console.warn('Gagal update status baca notifikasi per-user:', e?.message || e);
  }
}

async function openNotifInInbox(msgId, threadId) {
  const item = ERP_NOTIF_STATE.items.find(x => x.message_id === msgId);
  const nowIso = new Date().toISOString();

  if (item && !item.is_read) {
    item.is_read = true;
    const cur = typeof getInboxUnreadCount === 'function' ? getInboxUnreadCount() : 0;
    if (typeof setInboxUnreadCount === 'function') {
      setInboxUnreadCount(Math.max(0, cur - 1), true);
    }
    try {
      if (typeof upsertInboxUserStatesToSupabase === 'function') {
        await upsertInboxUserStatesToSupabase([{ message_id: msgId, is_read: true, read_at: nowIso }]);
      }
    } catch {}
    window.dispatchEvent(new CustomEvent('erp:inbox-mutated', { detail: { type: 'read', ids: [msgId], is_read: true, read_at: nowIso } }));
  }

  closeNotifPopover();

  if (getCurrentPage() === 'inbox') {
    window.dispatchEvent(new CustomEvent('erp:open-inbox-thread', { detail: { threadId } }));
  } else {
    window.location.href = `inbox.html?thread=${encodeURIComponent(threadId)}`;
  }
}

async function markAllNotifAsRead() {
  const unread = typeof getInboxUnreadCount === 'function' ? getInboxUnreadCount() : 0;
  if (unread === 0) {
    if (typeof showToast === 'function') showToast('Semua notifikasi sudah terbaca', 'info');
    return;
  }

  const meta = typeof getInboxMeta === 'function' ? getInboxMeta() : { deletedIds: {}, revisions: {}, threadAssign: {} };
  const nowIso = new Date().toISOString();
  // Optimistic update: langsung hilangkan badge di sidebar & lonceng untuk akun ini
  if (typeof setInboxUnreadCount === 'function') setInboxUnreadCount(0, true);
  ERP_NOTIF_STATE.items.forEach(it => { it.is_read = true; });
  if (ERP_NOTIF_STATE.tab === 'unread') {
    ERP_NOTIF_STATE.items = [];
  } else {
    // Sisakan hanya persetujuan yang belum disetujui/ditolak
    ERP_NOTIF_STATE.items = ERP_NOTIF_STATE.items.filter(it => isPendingApprovalNotif(it, meta));
  }
  renderNotifPopoverList();
  window.dispatchEvent(new CustomEvent('erp:inbox-mutated', { detail: { type: 'mark-all-read', read_at: nowIso } }));
  if (typeof showToast === 'function') showToast('Semua notifikasi Inbox ditandai sudah dibaca', 'success');

  try {
    const [userStates, rows] = await Promise.all([
      typeof syncInboxUserStatesFromSupabase === 'function' ? syncInboxUserStatesFromSupabase() : Promise.resolve({}),
      fetchAllRows('inbox', {
        select: 'message_id,thread_id,folder,sender_email,sender_name,recipient_email,recipient_name,subject,body,is_read,is_archived,source_type',
        chunkSize: 1000,
        maxRows: 12000,
      }),
    ]);
    const user = typeof getInboxCurrentUser === 'function' ? getInboxCurrentUser() : { isSuperAdmin: true };
    const del = meta.deletedIds || {};
    const visible = typeof filterInboxMessagesForUser === 'function'
      ? filterInboxMessagesForUser(rows, user, meta.threadAssign)
      : rows;
    const patches = [];
    for (let i = 0; i < visible.length; i++) {
      const m = typeof applyUserStateToInboxRow === 'function' ? applyUserStateToInboxRow(visible[i], userStates, user) : visible[i];
      if (del[m.message_id] || m.is_archived || m.is_read) continue;
      if (typeof isIncomingInboxMessageForUser === 'function' && !isIncomingInboxMessageForUser(m, user)) continue;
      patches.push({ message_id: m.message_id, is_read: true, read_at: nowIso });
    }
    if (patches.length && typeof upsertInboxUserStatesToSupabase === 'function') {
      await upsertInboxUserStatesToSupabase(patches);
    }
  } catch (e) {
    console.warn('Gagal tandai semua dibaca per-user di Supabase:', e?.message || e);
  }
}

// Toggle sidebar collapse (mobile)
function toggleSidebar() {
  document.querySelector('.sidebar').classList.toggle('collapsed');
}

// Render page header dengan greeting
function renderPageHeader(title, subtitle) {
  const headerEl = document.getElementById('page-header');
  if (!headerEl) return;

  const user = JSON.parse(localStorage.getItem('erp_user') || '{"name":"Admin"}');
  const now = new Date();
  const dateStr = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  headerEl.innerHTML = `
    <div class="page-title-block">
      <h1 class="page-title">${title || `Halo, ${user.name}`}</h1>
      <p class="page-subtitle">${subtitle || dateStr}</p>
    </div>
    <div class="page-header-actions">
      <button class="btn btn-primary" onclick="window.print()">
        <i class="fa-solid fa-file-export"></i> Ekspor
      </button>
    </div>
  `;
}

// Render loading skeleton
function renderLoading(containerId, rows = 5) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = Array(rows).fill(`
    <div class="skeleton-row">
      <div class="skeleton skeleton-text"></div>
      <div class="skeleton skeleton-text short"></div>
      <div class="skeleton skeleton-text"></div>
      <div class="skeleton skeleton-badge"></div>
    </div>
  `).join('');
}

// Render error state
function renderError(containerId, message = 'Terjadi kesalahan saat memuat data.') {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `
    <div class="empty-state">
      <i class="fa-solid fa-triangle-exclamation" style="color:var(--danger);font-size:2rem;margin-bottom:12px;"></i>
      <p>${message}</p>
    </div>
  `;
}

// Render empty state
function renderEmpty(containerId, message = 'Tidak ada data ditemukan.') {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `
    <div class="empty-state">
      <i class="fa-solid fa-inbox" style="color:var(--text-muted);font-size:2.5rem;margin-bottom:12px;"></i>
      <p>${message}</p>
    </div>
  `;
}

// ============================================================
// SHARED PAGINATION COMPONENT
// Tampilan mirip referensi gambar: [<] [1] 2 3 .. 149 [>]
// ============================================================
function renderPagination(container, currentPage, totalPages, onPageChange) {
  if (typeof container === 'string') container = document.getElementById(container);
  if (!container) return;
  container.innerHTML = '';

  if (!totalPages || totalPages <= 0) return;

  // Tombol panah kiri (<)
  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'page-btn page-arrow';
  prevBtn.setAttribute('aria-label', 'Halaman sebelumnya');
  prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
  if (currentPage <= 1) {
    prevBtn.disabled = true;
  } else {
    prevBtn.onclick = () => onPageChange(currentPage - 1);
  }
  container.appendChild(prevBtn);

  // Buat urutan halaman dengan ellipsis agar tidak memenuhi bagian bawah
  const items = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) items.push(i);
  } else {
    items.push(1);
    if (currentPage <= 3) {
      items.push(2, 3);
      items.push('..');
      items.push(totalPages);
    } else if (currentPage >= totalPages - 2) {
      items.push('..');
      items.push(totalPages - 2, totalPages - 1, totalPages);
    } else {
      items.push('..');
      items.push(currentPage - 1, currentPage, currentPage + 1);
      items.push('..');
      items.push(totalPages);
    }
  }

  // Render nomor halaman dan ellipsis
  items.forEach(item => {
    if (item === '..') {
      const span = document.createElement('span');
      span.className = 'page-ellipsis';
      span.textContent = '..';
      container.appendChild(span);
    } else {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `page-btn page-num${item === currentPage ? ' active' : ''}`;
      btn.textContent = item;
      btn.setAttribute('aria-label', `Halaman ${item}`);
      if (item === currentPage) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.onclick = () => onPageChange(item);
      }
      container.appendChild(btn);
    }
  });

  // Tombol panah kanan (>)
  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'page-btn page-arrow';
  nextBtn.setAttribute('aria-label', 'Halaman selanjutnya');
  nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';
  if (currentPage >= totalPages) {
    nextBtn.disabled = true;
  } else {
    nextBtn.onclick = () => onPageChange(currentPage + 1);
  }
  container.appendChild(nextBtn);
}

// Render tampilan foto profil (bulat saja) di sisi kanan atas + popover akun ala Gmail
const ERP_ACCT_STATE = {
  open: false,
  anchorBtn: null,
};

function renderTopBarUser() {
  const actionsEl = document.querySelector('.top-bar-actions');
  if (!actionsEl) return;

  // Hapus icon kalender di top-bar jika ada
  const calBtn = actionsEl.querySelector('[title="Kalender"], .fa-calendar-days');
  if (calBtn) {
    const btn = calBtn.closest('button');
    if (btn) btn.remove();
  }

  const user = JSON.parse(localStorage.getItem('erp_user') || '{"name":"Admin","email":"admin@erp.com"}');
  const profile = typeof getPersonalProfile === 'function' ? getPersonalProfile() : null;
  const displayName = (profile && profile.displayName) || user.name || 'Admin';
  const workEmail = (profile && profile.workEmail) || user.email || '';
  const avatarSrc = profile && (profile.avatarThumbUrl || profile.avatarUrl);
  const initials = typeof getProfileInitials === 'function' ? getProfileInitials(displayName) : (displayName[0] || 'A').toUpperCase();
  const avBg = typeof getAvatarColorFromName === 'function' ? getAvatarColorFromName(displayName) : 'var(--primary)';

  // Hapus elemen profile lama jika ada agar tidak duplikat
  actionsEl.querySelectorAll('.topbar-user, .topbar-avatar-btn, .topbar-divider').forEach(el => el.remove());

  const safeName = notifEsc(displayName);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'topbar-avatar-btn' + (ERP_ACCT_STATE.open ? ' acct-open' : '');
  btn.id = 'erp-topbar-avatar-btn';
  btn.title = `${displayName} (${workEmail})`;
  btn.setAttribute('aria-label', 'Menu Akun Pribadi');
  btn.setAttribute('aria-haspopup', 'true');
  btn.setAttribute('aria-expanded', ERP_ACCT_STATE.open ? 'true' : 'false');
  btn.innerHTML = `
    <span class="topbar-avatar-inner" style="background:${avBg};">
      ${avatarSrc ? `<img src="${avatarSrc}" alt="${safeName}">` : notifEsc(initials)}
    </span>
  `;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleAccountPopover(btn);
  });
  actionsEl.appendChild(btn);

  if (ERP_ACCT_STATE.open) {
    ERP_ACCT_STATE.anchorBtn = btn;
    renderAccountPopoverContent();
  }
}
window.renderTopBarUser = renderTopBarUser;

function ensureAccountPopover() {
  let pop = document.getElementById('erp-acct-popover');
  if (pop) return pop;

  pop = document.createElement('div');
  pop.id = 'erp-acct-popover';
  pop.className = 'erp-acct-popover';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', 'Panel Akun Pribadi');
  document.body.appendChild(pop);

  pop.addEventListener('click', (e) => e.stopPropagation());

  document.addEventListener('click', (e) => {
    if (!ERP_ACCT_STATE.open) return;
    if (pop.contains(e.target)) return;
    if (ERP_ACCT_STATE.anchorBtn && ERP_ACCT_STATE.anchorBtn.contains(e.target)) return;
    closeAccountPopover();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ERP_ACCT_STATE.open) closeAccountPopover();
  });
  window.addEventListener('resize', () => {
    if (ERP_ACCT_STATE.open) positionAccountPopover();
  });

  return pop;
}

function renderAccountPopoverContent() {
  const pop = ensureAccountPopover();
  const user = JSON.parse(localStorage.getItem('erp_user') || '{"name":"Admin","email":"admin@erp.com"}');
  const profile = typeof getPersonalProfile === 'function' ? getPersonalProfile() : null;
  const displayName = (profile && profile.displayName) || user.name || 'Admin';
  const workEmail = (profile && profile.workEmail) || user.email || '';
  const avatarSrc = profile && (profile.avatarUrl || profile.avatarThumbUrl);
  const initials = typeof getProfileInitials === 'function' ? getProfileInitials(displayName) : (displayName[0] || 'A').toUpperCase();
  const avBg = typeof getAvatarColorFromName === 'function' ? getAvatarColorFromName(displayName) : 'var(--primary)';
  const role = typeof getCurrentUserRole === 'function' ? getCurrentUserRole() : (user.role || 'Super Admin');

  const goProfile = () => {
    closeAccountPopover();
    if (getCurrentPage() === 'settings' && typeof switchCategory === 'function') {
      switchCategory('profile');
    } else {
      window.location.href = 'settings.html?cat=profile';
    }
  };

  pop.innerHTML = `
    <div class="acct-pop-topbar">
      <span class="acct-pop-brand">Akun ERP</span>
      <button type="button" class="acct-pop-close" id="erp-acct-close" title="Tutup" aria-label="Tutup">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>
    <div class="acct-pop-card">
      <div class="acct-pop-profile-row">
        <div class="acct-pop-avatar-wrap">
          <div class="acct-pop-avatar" style="background:${avBg};">
            ${avatarSrc ? `<img src="${avatarSrc}" alt="${notifEsc(displayName)}">` : notifEsc(initials)}
          </div>
        </div>
        <div class="acct-pop-identity">
          <div class="acct-pop-name">${notifEsc(displayName)}</div>
          <div class="acct-pop-email">${notifEsc(workEmail)}</div>
          <span class="acct-pop-role-pill">${notifEsc(role)}</span>
        </div>
      </div>
      <button type="button" class="acct-pop-manage-btn" id="erp-acct-manage-btn">
        <i class="fa-solid fa-id-badge"></i>
        <span>Kelola Akun Pribadi</span>
      </button>
    </div>
  `;

  document.getElementById('erp-acct-close')?.addEventListener('click', closeAccountPopover);
  document.getElementById('erp-acct-manage-btn')?.addEventListener('click', goProfile);
}

function positionAccountPopover() {
  const pop = document.getElementById('erp-acct-popover');
  const btn = ERP_ACCT_STATE.anchorBtn;
  if (!pop || !btn) return;
  const rect = btn.getBoundingClientRect();
  const top = Math.min(rect.bottom + 8, window.innerHeight - 220);
  const right = Math.max(12, window.innerWidth - rect.right);
  pop.style.top = `${top}px`;
  pop.style.right = `${right}px`;
}

function toggleAccountPopover(btn) {
  ERP_ACCT_STATE.anchorBtn = btn;
  if (ERP_ACCT_STATE.open) closeAccountPopover();
  else openAccountPopover(btn);
}

function openAccountPopover(btn) {
  if (typeof closeNotifPopover === 'function') closeNotifPopover();
  const pop = ensureAccountPopover();
  ERP_ACCT_STATE.open = true;
  ERP_ACCT_STATE.anchorBtn = btn;
  renderAccountPopoverContent();
  positionAccountPopover();
  pop.classList.add('open');
  if (btn) {
    btn.classList.add('acct-open');
    btn.setAttribute('aria-expanded', 'true');
  }
}

function closeAccountPopover() {
  const pop = document.getElementById('erp-acct-popover');
  ERP_ACCT_STATE.open = false;
  if (pop) pop.classList.remove('open');
  if (ERP_ACCT_STATE.anchorBtn) {
    ERP_ACCT_STATE.anchorBtn.classList.remove('acct-open');
    ERP_ACCT_STATE.anchorBtn.setAttribute('aria-expanded', 'false');
  }
}

// Tambahkan breadcrumb kategori & badge Team ala Serenity di header halaman
function renderPageHeaderMeta() {
  const titleBlock = document.querySelector('.page-header .page-title-block');
  if (!titleBlock || titleBlock.querySelector('.page-breadcrumb')) return;

  const pageMeta = {
    dashboard:        { cat: 'Ringkasan',           tag: 'Ruang Kerja' },
    tasks:            { cat: 'Menu Utama',          tag: 'Operasional' },
    inbox:            { cat: 'Menu Utama',          tag: 'Pesan' },
    calendar:         { cat: 'Menu Utama',          tag: 'Jadwal' },
    projects:         { cat: 'Menu Utama',          tag: 'Tim' },
    employees:        { cat: 'Manajemen SDM',       tag: 'Tim' },
    attendance:       { cat: 'Manajemen SDM',       tag: 'Log Harian' },
    payroll:          { cat: 'Manajemen SDM',       tag: 'Keuangan SDM' },
    hiring:           { cat: 'Manajemen SDM',       tag: 'Rekrutmen' },
    finance:          { cat: 'Operasional Bisnis',  tag: 'Buku Besar' },
    sales:            { cat: 'Operasional Bisnis',  tag: 'Penjualan' },
    purchasing:       { cat: 'Operasional Bisnis',  tag: 'Pengadaan' },
    inventory:        { cat: 'Operasional Bisnis',  tag: 'Gudang' },
    customers:        { cat: 'CRM & Pelanggan',     tag: 'Akun' },
    leads:            { cat: 'CRM & Pelanggan',     tag: 'Prospek' },
    tickets:          { cat: 'CRM & Pelanggan',     tag: 'Layanan Bantuan' },
    'risk-register':  { cat: 'Manajemen Risiko',    tag: 'Daftar Risiko' },
    'risk-incidents': { cat: 'Manajemen Risiko',    tag: 'Insiden' },
    'risk-mitigations':{ cat: 'Manajemen Risiko',   tag: 'Mitigasi' },
    'risk-kri':       { cat: 'Manajemen Risiko',    tag: 'Indikator KRI' },
    'risk-audits':    { cat: 'Manajemen Risiko',    tag: 'Kepatuhan' },
    analytics:        { cat: 'Analitik & Laporan',  tag: 'Studio Analitik' },
    settings:         { cat: 'Administrasi Sistem', tag: 'Pengaturan' },
  };
  const meta = pageMeta[getCurrentPage()] || { cat: 'Ruang Kerja', tag: 'Tim' };

  const crumb = document.createElement('div');
  crumb.className = 'page-breadcrumb';
  crumb.textContent = meta.cat;
  titleBlock.prepend(crumb);

  const h1 = titleBlock.querySelector('.page-title');
  if (h1 && !h1.parentElement.classList.contains('page-title-row')) {
    const row = document.createElement('div');
    row.className = 'page-title-row';
    h1.parentNode.insertBefore(row, h1);
    row.appendChild(h1);

    const pill = document.createElement('span');
    pill.className = 'page-team-pill';
    pill.innerHTML = `<i class="fa-solid fa-user-group" style="font-size:10px"></i> ${meta.tag}`;
    row.appendChild(pill);
  }
}

// ============================================================
// GLOBAL ERP SEARCH (LIVE SUPABASE DATA + DETAILED HIGHLIGHTS)
// Serta Local Table Search Highlights (Hanya di Data, Bukan Menu)
// ============================================================
const ERP_SEARCH_PAGES = [
  { id: 'dashboard',        label: 'Dasbor',              group: 'Menu Utama',          icon: 'fa-gauge-high',           href: 'dashboard.html',        keys: 'dashboard ringkasan overview grafik laporan kpi' },
  { id: 'tasks',            label: 'Tugas',               group: 'Menu Utama',          icon: 'fa-list-check',           href: 'tasks.html',            keys: 'tasks tugas pekerjaan todo kanban tenggat overdue' },
  { id: 'inbox',            label: 'Kotak Masuk',         group: 'Menu Utama',          icon: 'fa-inbox',                href: 'inbox.html',            keys: 'inbox kotak masuk pesan notifikasi persetujuan approval email' },
  { id: 'calendar',         label: 'Kalender',            group: 'Menu Utama',          icon: 'fa-calendar-days',        href: 'calendar.html',         keys: 'calendar kalender jadwal rencana plan deadline bulan tahun' },
  { id: 'projects',         label: 'Proyek',              group: 'Menu Utama',          icon: 'fa-folder-open',          href: 'projects.html',         keys: 'projects proyek kanban tahap budget klien' },
  { id: 'employees',        label: 'Karyawan',            group: 'Manajemen SDM',       icon: 'fa-users',                href: 'employees.html',        keys: 'employees karyawan pegawai staff departemen jabatan' },
  { id: 'attendance',       label: 'Absensi',             group: 'Manajemen SDM',       icon: 'fa-clock',                href: 'attendance.html',       keys: 'attendance absensi kehadiran terlambat cuti lembur' },
  { id: 'payroll',          label: 'Penggajian',          group: 'Manajemen SDM',       icon: 'fa-money-bill-wave',      href: 'payroll.html',          keys: 'payroll gaji penggajian slip pph bpjs tunjangan' },
  { id: 'hiring',           label: 'Rekrutmen',           group: 'Manajemen SDM',       icon: 'fa-bullseye',             href: 'hiring.html',           keys: 'hiring rekrutmen pelamar kandidat lowongan' },
  { id: 'finance',          label: 'Keuangan',            group: 'Operasional Bisnis',  icon: 'fa-wallet',               href: 'finance.html',          keys: 'finance keuangan jurnal kas arus kas coa pajak' },
  { id: 'sales',            label: 'Penjualan',           group: 'Operasional Bisnis',  icon: 'fa-chart-line',           href: 'sales.html',            keys: 'sales penjualan pesanan order invoice omzet' },
  { id: 'purchasing',       label: 'Pembelian',           group: 'Operasional Bisnis',  icon: 'fa-cart-shopping',        href: 'purchasing.html',       keys: 'purchasing pembelian po vendor supplier pengadaan' },
  { id: 'inventory',        label: 'Inventori',           group: 'Operasional Bisnis',  icon: 'fa-boxes-stacked',        href: 'inventory.html',        keys: 'inventory inventori stok gudang sku produk barang' },
  { id: 'customers',        label: 'Pelanggan',           group: 'CRM & Pelanggan',     icon: 'fa-address-book',         href: 'customers.html',        keys: 'customers pelanggan klien akun piutang tier' },
  { id: 'leads',            label: 'Peluang Penjualan',   group: 'CRM & Pelanggan',     icon: 'fa-filter-circle-dollar', href: 'leads.html',            keys: 'leads lead prospek peluang pipeline deal' },
  { id: 'tickets',          label: 'Tiket Bantuan',       group: 'CRM & Pelanggan',     icon: 'fa-headset',              href: 'tickets.html',          keys: 'tickets tiket keluhan bantuan sla csat support' },
  { id: 'risk-register',    label: 'Daftar Risiko',       group: 'Manajemen Risiko',    icon: 'fa-shield-halved',        href: 'risk-register.html',    keys: 'risk register risiko daftar eksposur inherent residual' },
  { id: 'risk-incidents',   label: 'Insiden Risiko',      group: 'Manajemen Risiko',    icon: 'fa-bolt',                 href: 'risk-incidents.html',   keys: 'risk incidents insiden kerugian downtime root cause' },
  { id: 'risk-mitigations', label: 'Tindakan Mitigasi',   group: 'Manajemen Risiko',    icon: 'fa-list-check',           href: 'risk-mitigations.html', keys: 'mitigation mitigasi tindakan rencana efektivitas' },
  { id: 'risk-kri',         label: 'Pemantauan KRI',      group: 'Manajemen Risiko',    icon: 'fa-gauge',                href: 'risk-kri.html',         keys: 'kri indikator breach ambang batas pemantauan' },
  { id: 'risk-audits',      label: 'Audit Kepatuhan',     group: 'Manajemen Risiko',    icon: 'fa-clipboard-check',      href: 'risk-audits.html',      keys: 'audit kepatuhan compliance regulasi temuan remediasi' },
  { id: 'analytics',        label: 'Analitik',            group: 'Analitik & Laporan',  icon: 'fa-chart-bar',            href: 'analytics.html',        keys: 'analytics analitik grafik chart pie bar line laporan visualisasi bi' },
  { id: 'settings',         label: 'Pengaturan',          group: 'Administrasi Sistem', icon: 'fa-gear',                 href: 'settings.html',         keys: 'settings pengaturan konfigurasi rbac tema backup' },
];

// Definisi sumber data live Supabase untuk Global Search (menampilkan detail field seperti Epicor)
const ERP_GLOBAL_DATA_SOURCES = [
  {
    modId: 'customers', cat: 'Pelanggan', entity: 'Pelanggan', tone: 't-crm', table: 'customers', href: 'customers.html',
    select: 'customer_id,customer_name,customer_segment,industry,primary_branch,city,pic_name,pic_email,pic_phone,customer_tier,customer_status',
    searchCols: ['customer_id', 'customer_name', 'pic_name', 'pic_email', 'city', 'industry', 'customer_segment', 'primary_branch'],
    idKey: 'customer_id', title: r => r.customer_name || r.customer_id,
    fields: r => [
      ['Email', r.pic_email], ['PIC', r.pic_name], ['Telepon', r.pic_phone],
      ['Kota', r.city], ['Cabang', r.primary_branch], ['Industri', r.industry],
      ['Segmen', r.customer_segment], ['Tingkat', r.customer_tier], ['Status', r.customer_status],
    ],
  },
  {
    modId: 'sales', cat: 'Penjualan', entity: 'Pesanan Penjualan', tone: 't-biz', table: 'sales', href: 'sales.html',
    select: 'sales_order_id,order_date,customer_id,customer_name,product_name,sku,category,branch_location,sales_rep_name,order_status,payment_status,total_invoice_idr',
    searchCols: ['sales_order_id', 'customer_name', 'customer_id', 'product_name', 'sku', 'branch_location', 'sales_rep_name'],
    idKey: 'sales_order_id', title: r => `${r.sales_order_id} (${r.customer_name || '-'})`,
    fields: r => [
      ['Produk', r.product_name], ['SKU', r.sku], ['Tanggal', r.order_date],
      ['Cabang', r.branch_location], ['Sales', r.sales_rep_name],
      ['Tagihan', typeof formatRupiah === 'function' ? formatRupiah(r.total_invoice_idr) : r.total_invoice_idr],
      ['Pesanan', r.order_status], ['Pembayaran', r.payment_status],
    ],
  },
  {
    modId: 'purchasing', cat: 'Pembelian', entity: 'Pesanan Pembelian', tone: 't-biz', table: 'purchasing', href: 'purchasing.html',
    select: 'po_id,po_date,supplier_id,supplier_name,product_name,sku,branch_location,buyer_name,po_status,payment_status,total_amount_idr',
    searchCols: ['po_id', 'supplier_name', 'supplier_id', 'product_name', 'sku', 'branch_location', 'buyer_name'],
    idKey: 'po_id', title: r => `${r.po_id} (${r.supplier_name || '-'})`,
    fields: r => [
      ['Pemasok', r.supplier_name], ['Produk', r.product_name], ['SKU', r.sku],
      ['Cabang', r.branch_location], ['Pembeli', r.buyer_name],
      ['Total PO', typeof formatRupiah === 'function' ? formatRupiah(r.total_amount_idr) : r.total_amount_idr],
      ['Status', r.po_status], ['Pembayaran', r.payment_status],
    ],
  },
  {
    modId: 'inventory', cat: 'Inventori', entity: 'Barang / SKU', tone: 't-biz', table: 'inventory', href: 'inventory.html',
    select: 'inventory_id,sku,product_name,category,branch_location,closing_stock_dec_2026,unit,stock_status,warehouse_pic_name',
    searchCols: ['inventory_id', 'sku', 'product_name', 'category', 'branch_location', 'warehouse_pic_name'],
    idKey: 'sku', title: r => `${r.product_name || r.sku} (${r.sku})`,
    fields: r => [
      ['ID Inv', r.inventory_id], ['SKU', r.sku], ['Kategori', r.category],
      ['Gudang', r.branch_location], ['Stok', `${r.closing_stock_dec_2026 ?? 0} ${r.unit || 'Unit'}`],
      ['PIC', r.warehouse_pic_name], ['Status', r.stock_status],
    ],
  },
  {
    modId: 'finance', cat: 'Keuangan', entity: 'Keuangan', tone: 't-biz', table: 'finance', href: 'finance.html',
    select: 'transaction_id,transaction_date,reference_id,account_code,account_name,counterparty_name,category,transaction_type,branch_location,total_idr,status',
    searchCols: ['transaction_id', 'reference_id', 'account_code', 'account_name', 'counterparty_name', 'category', 'branch_location'],
    idKey: 'transaction_id', title: r => `${r.transaction_id} — ${r.account_name || r.category || ''}`,
    fields: r => [
      ['Pihak Terkait', r.counterparty_name], ['Ref', r.reference_id], ['Akun', `${r.account_code || ''} ${r.account_name || ''}`.trim()],
      ['Tipe', r.transaction_type], ['Cabang', r.branch_location],
      ['Total', typeof formatRupiah === 'function' ? formatRupiah(r.total_idr) : r.total_idr],
      ['Status', r.status],
    ],
  },
  {
    modId: 'employees', cat: 'Karyawan', entity: 'Karyawan', tone: 't-hr', table: 'employees', href: 'employees.html',
    select: 'employee_id,full_name,email,department,job_title,branch_location,employment_type,status',
    searchCols: ['employee_id', 'full_name', 'email', 'department', 'job_title', 'branch_location'],
    idKey: 'employee_id', title: r => r.full_name || r.employee_id,
    fields: r => [
      ['Email', r.email], ['Dept', r.department], ['Jabatan', r.job_title],
      ['Cabang', r.branch_location], ['Tipe', r.employment_type], ['Status', r.status],
    ],
  },
  {
    modId: 'hiring', cat: 'Rekrutmen', entity: 'Kandidat', tone: 't-hr', table: 'hiring', href: 'hiring.html',
    select: 'application_id,candidate_name,job_title,department,stage,status,source,recruiter_name',
    searchCols: ['application_id', 'candidate_name', 'job_title', 'department', 'stage', 'source', 'recruiter_name'],
    idKey: 'application_id', title: r => `${r.candidate_name || r.application_id}`,
    fields: r => [
      ['Posisi', r.job_title], ['Dept', r.department], ['Tahap', r.stage],
      ['Sumber', r.source], ['Perekrut', r.recruiter_name], ['Status', r.status],
    ],
  },
  {
    modId: 'inbox', cat: 'Kotak Masuk', entity: 'Pesan', tone: 't-proj', table: 'inbox', href: 'inbox.html',
    select: 'message_id,thread_id,subject,sender_name,sender_email,recipient_name,recipient_email,folder,category,priority,related_module,related_ref_id,branch_location,approval_status,is_read,is_archived,source_type',
    searchCols: ['message_id', 'thread_id', 'subject', 'sender_name', 'related_module', 'related_ref_id', 'branch_location'],
    idKey: 'message_id', title: r => r.subject || r.message_id,
    fields: r => [
      ['Pengirim', r.sender_name], ['Kategori', r.category], ['Modul', r.related_module],
      ['Ref', r.related_ref_id], ['Prioritas', r.priority], ['Status', r.is_read ? 'Dibaca' : 'Belum Dibaca'],
    ],
  },
  {
    modId: 'tasks', cat: 'Tugas', entity: 'Tugas', tone: 't-proj', table: 'tasks', href: 'tasks.html',
    select: 'task_id,task_code,task_title,erp_module,task_type,branch_location,assignee_name,priority,task_status,due_date,is_overdue',
    searchCols: ['task_id', 'task_code', 'task_title', 'erp_module', 'assignee_name', 'branch_location', 'tags'],
    idKey: 'task_id', title: r => r.task_title || r.task_id,
    fields: r => [
      ['Kode', r.task_code], ['Modul', r.erp_module], ['PIC', r.assignee_name],
      ['Cabang', r.branch_location], ['Tenggat', r.due_date], ['Prioritas', r.priority], ['Status', r.task_status],
    ],
  },
  {
    modId: 'projects', cat: 'Proyek', entity: 'Proyek', tone: 't-proj', table: 'projects', href: 'projects.html',
    select: 'project_id,project_name,customer_name,project_category,branch_location,project_manager_name,project_status',
    searchCols: ['project_id', 'project_name', 'customer_name', 'project_category', 'branch_location', 'project_manager_name'],
    idKey: 'project_id', dedupeBy: 'project_id', title: r => r.project_name || r.project_id,
    fields: r => [
      ['Pelanggan', r.customer_name], ['Kategori', r.project_category], ['Cabang', r.branch_location],
      ['Manajer', r.project_manager_name], ['Status', r.project_status],
    ],
  },
  {
    modId: 'leads', cat: 'Peluang', entity: 'Peluang Penjualan', tone: 't-crm', table: 'leadsopportunities', href: 'leads.html',
    select: 'opportunity_id,company_name,contact_name,customer_segment,deal_type,lead_source,sales_rep_name,stage,estimated_value_idr',
    searchCols: ['opportunity_id', 'company_name', 'contact_name', 'deal_type', 'lead_source', 'sales_rep_name', 'stage'],
    idKey: 'opportunity_id', title: r => `${r.company_name || r.opportunity_id}`,
    fields: r => [
      ['Kontak', r.contact_name], ['Tahap', r.stage], ['Tipe Deal', r.deal_type],
      ['Sumber', r.lead_source], ['Sales', r.sales_rep_name],
      ['Est. Nilai', typeof formatRupiah === 'function' ? formatRupiah(r.estimated_value_idr) : r.estimated_value_idr],
    ],
  },
  {
    modId: 'tickets', cat: 'Tiket', entity: 'Tiket Bantuan', tone: 't-crm', table: 'supporttickets', href: 'tickets.html',
    select: 'ticket_id,customer_name,ticket_category,channel,priority,ticket_status,support_agent_name,branch_location',
    searchCols: ['ticket_id', 'customer_name', 'ticket_category', 'support_agent_name', 'channel', 'priority'],
    idKey: 'ticket_id', title: r => `${r.ticket_id} — ${r.customer_name || '-'}`,
    fields: r => [
      ['Kategori', r.ticket_category], ['Kanal', r.channel], ['Agen', r.support_agent_name],
      ['Cabang', r.branch_location], ['Prioritas', r.priority], ['Status', r.ticket_status],
    ],
  },
  {
    modId: 'risk-register', cat: 'Risiko', entity: 'Daftar Risiko', tone: 't-risk', table: 'riskregister', href: 'risk-register.html',
    select: 'risk_id,risk_code,risk_title,risk_category,department,branch_location,residual_risk_level,risk_status',
    searchCols: ['risk_id', 'risk_code', 'risk_title', 'risk_category', 'department', 'branch_location'],
    idKey: 'risk_id', title: r => r.risk_title || r.risk_id,
    fields: r => [
      ['Kode', r.risk_code], ['Kategori', r.risk_category], ['Dept', r.department],
      ['Cabang', r.branch_location], ['Residual', r.residual_risk_level], ['Status', r.risk_status],
    ],
  },
  {
    modId: 'risk-incidents', cat: 'Risiko', entity: 'Insiden', tone: 't-risk', table: 'riskincidents', href: 'risk-incidents.html',
    select: 'incident_id,risk_id,risk_category,root_cause,department,branch_location,severity,incident_status',
    searchCols: ['incident_id', 'risk_id', 'risk_category', 'root_cause', 'department', 'branch_location'],
    idKey: 'incident_id', title: r => `${r.incident_id} — ${r.root_cause || r.risk_category || ''}`,
    fields: r => [
      ['ID Risiko', r.risk_id], ['Kategori', r.risk_category], ['Dept', r.department],
      ['Cabang', r.branch_location], ['Tingkat', r.severity], ['Status', r.incident_status],
    ],
  },
  {
    modId: 'risk-mitigations', cat: 'Risiko', entity: 'Mitigasi', tone: 't-risk', table: 'riskmitigationactions', href: 'risk-mitigations.html',
    select: 'action_id,risk_id,action_title,department,branch_location,priority,action_status,completion_pct',
    searchCols: ['action_id', 'risk_id', 'action_title', 'department', 'branch_location'],
    idKey: 'action_id', title: r => r.action_title || r.action_id,
    fields: r => [
      ['ID Risiko', r.risk_id], ['Dept', r.department], ['Cabang', r.branch_location],
      ['Prioritas', r.priority], ['Progres', `${r.completion_pct ?? 0}%`], ['Status', r.action_status],
    ],
  },
  {
    modId: 'risk-kri', cat: 'Risiko', entity: 'KRI', tone: 't-risk', table: 'riskkrimonitoring', href: 'risk-kri.html',
    select: 'kri_log_id,kri_code,risk_id,kri_metric_name,risk_category,department,branch_location,actual_value,unit,kri_status,breach_flag',
    searchCols: ['kri_log_id', 'kri_code', 'risk_id', 'kri_metric_name', 'risk_category', 'branch_location'],
    idKey: 'kri_log_id', title: r => `${r.kri_metric_name || r.kri_code} (${r.kri_code || r.kri_log_id})`,
    fields: r => [
      ['ID Risiko', r.risk_id], ['Kategori', r.risk_category], ['Cabang', r.branch_location],
      ['Aktual', `${r.actual_value ?? '-'} ${r.unit || ''}`.trim()], ['Status', r.kri_status], ['Pelanggaran', r.breach_flag],
    ],
  },
  {
    modId: 'risk-audits', cat: 'Risiko', entity: 'Audit', tone: 't-risk', table: 'riskcomplianceaudits', href: 'risk-audits.html',
    select: 'audit_id,risk_id,framework_regulation,audit_type,department,branch_location,control_test_result,remediation_status',
    searchCols: ['audit_id', 'risk_id', 'framework_regulation', 'audit_type', 'department', 'branch_location'],
    idKey: 'audit_id', title: r => `${r.framework_regulation || r.audit_id}`,
    fields: r => [
      ['ID Risiko', r.risk_id], ['Tipe', r.audit_type], ['Dept', r.department],
      ['Cabang', r.branch_location], ['Hasil', r.control_test_result], ['Remediasi', r.remediation_status],
    ],
  },
];

// ---------- Local Data-Only Highlighter (HANYA menyorot isi data, atau Settings saat di Settings) ----------
const ERP_HL_STATE = {
  query: '',
  isMutating: false,
  observer: null,
  rafTimer: null,
  getLiveQuery: null,
};

function escapeRegExpStr(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeHtmlSafe(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function highlightInlineHtml(text, query) {
  const safe = escapeHtmlSafe(text);
  const terms = [...new Set(String(query || '').trim().split(/\s+/).filter(t => t.length >= 1))];
  if (!terms.length) return safe;
  terms.sort((a, b) => b.length - a.length);
  const re = new RegExp('(' + terms.map(escapeRegExpStr).join('|') + ')', 'gi');
  return safe.replace(re, '<mark class="search-hl">$1</mark>');
}

function getDataHighlightContainers() {
  if (getCurrentPage() === 'settings') {
    const list = document.querySelectorAll('#settings-panel, .st-subnav-list');
    return Array.from(list).filter(el => el.offsetParent !== null);
  }
  if (getCurrentPage() === 'calendar') {
    const list = document.querySelectorAll('.cal-side-list, .cal-ev-pill');
    return Array.from(list).filter(el => el.offsetParent !== null);
  }
  if (getCurrentPage() === 'inbox') {
    const list = document.querySelectorAll('.ibx-list, .ibx-reader');
    return Array.from(list).filter(el => el.offsetParent !== null);
  }
  // Halaman lain: HANYA area data (baris tabel, kartu kanban proyek/hiring), BUKAN sidebar/menu/KPI/heading!
  const list = document.querySelectorAll('tbody, .pj-card, .kanban-card');
  return Array.from(list).filter(el => el.offsetParent !== null);
}

function clearSearchHighlights(resetQuery = true) {
  if (resetQuery) ERP_HL_STATE.query = '';
  const marks = document.querySelectorAll('.main-content mark.search-hl');
  const hlInputs = document.querySelectorAll('.main-content .search-input-hl');
  if (!marks.length && !hlInputs.length) return;
  ERP_HL_STATE.isMutating = true;
  if (ERP_HL_STATE.observer) ERP_HL_STATE.observer.disconnect();
  try {
    hlInputs.forEach(el => el.classList.remove('search-input-hl'));
    marks.forEach(mark => {
      const parent = mark.parentNode;
      if (!parent) return;
      parent.replaceChild(document.createTextNode(mark.textContent || ''), mark);
      parent.normalize();
    });
  } finally {
    ERP_HL_STATE.isMutating = false;
    attachHighlightObserver();
  }
}

function applySearchHighlights(query) {
  const clean = String(query || '').trim();
  ERP_HL_STATE.query = clean;
  clearSearchHighlights(false);
  if (!clean) return 0;

  const containers = getDataHighlightContainers();
  if (!containers.length) return 0;

  const terms = [...new Set(clean.split(/\s+/).filter(t => t.length >= 1))];
  if (!terms.length) return 0;
  terms.sort((a, b) => b.length - a.length);
  const regex = new RegExp('(' + terms.map(escapeRegExpStr).join('|') + ')', 'gi');
  const isSettingsPage = getCurrentPage() === 'settings';

  ERP_HL_STATE.isMutating = true;
  if (ERP_HL_STATE.observer) ERP_HL_STATE.observer.disconnect();

  let count = 0;
  const MAX_MARKS = 450;

  try {
    for (const box of containers) {
      if (count >= MAX_MARKS) break;
      const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          const el = node.parentElement;
          if (!el || el.offsetParent === null) return NodeFilter.FILTER_REJECT;
          if (['SCRIPT', 'STYLE', 'MARK', 'INPUT', 'TEXTAREA', 'SELECT', 'OPTION'].includes(el.tagName)) {
            return NodeFilter.FILTER_REJECT;
          }
          // Pada Settings, izinkan sorotan pada teks tab (.st-subtab, .st-theme-option, .st-nav-btn), tetapi tetap lewati tombol aksi
          if (el.tagName === 'BUTTON' && !(isSettingsPage && el.closest('.st-subtabs, .st-theme-grid, .st-subnav-list'))) {
            return NodeFilter.FILTER_REJECT;
          }
          if (el.closest('.crm-row-actions, .st-actions-cell, .st-icon-btn, .btn, .icon-btn, .empty-state, .skeleton, .skeleton-row')) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      const nodes = [];
      let cur;
      while ((cur = walker.nextNode())) {
        regex.lastIndex = 0;
        if (regex.test(cur.nodeValue)) nodes.push(cur);
      }

      for (const textNode of nodes) {
        if (count >= MAX_MARKS) break;
        const text = textNode.nodeValue;
        regex.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let lastIdx = 0;
        let m;
        let matched = false;
        while ((m = regex.exec(text)) !== null) {
          if (count >= MAX_MARKS) break;
          matched = true;
          if (m.index > lastIdx) frag.appendChild(document.createTextNode(text.slice(lastIdx, m.index)));
          const mark = document.createElement('mark');
          mark.className = 'search-hl';
          mark.textContent = m[0];
          frag.appendChild(mark);
          count++;
          lastIdx = m.index + m[0].length;
          if (m[0].length === 0) regex.lastIndex++;
        }
        if (matched) {
          if (lastIdx < text.length) frag.appendChild(document.createTextNode(text.slice(lastIdx)));
          if (textNode.parentNode) textNode.parentNode.replaceChild(frag, textNode);
        }
      }

      // Pada halaman Settings, tandai juga input/textarea yang isinya cocok dengan kata pencarian
      if (isSettingsPage && box.id === 'settings-panel') {
        box.querySelectorAll('input.form-control, textarea.form-control').forEach(inp => {
          if (inp.offsetParent === null || inp.id === 'st-audit-search') return;
          const v = String(inp.value || '').toLowerCase();
          if (v && terms.some(t => v.includes(t.toLowerCase()))) {
            inp.classList.add('search-input-hl');
            count++;
          }
        });
      }
    }
  } finally {
    ERP_HL_STATE.isMutating = false;
    attachHighlightObserver();
  }
  return count;
}

function scheduleHighlightRefresh() {
  if (ERP_HL_STATE.isMutating) return;
  const liveQ = typeof ERP_HL_STATE.getLiveQuery === 'function' ? ERP_HL_STATE.getLiveQuery() : ERP_HL_STATE.query;
  if (!liveQ) return;
  clearTimeout(ERP_HL_STATE.rafTimer);
  ERP_HL_STATE.rafTimer = setTimeout(() => {
    const qNow = typeof ERP_HL_STATE.getLiveQuery === 'function' ? ERP_HL_STATE.getLiveQuery() : ERP_HL_STATE.query;
    if (qNow && !ERP_HL_STATE.isMutating) {
      applySearchHighlights(qNow);
    }
  }, 70);
}

function attachHighlightObserver() {
  const root = document.querySelector('.main-content') || document.querySelector('.page-body');
  if (!root || typeof MutationObserver === 'undefined') return;
  if (!ERP_HL_STATE.observer) {
    ERP_HL_STATE.observer = new MutationObserver(() => scheduleHighlightRefresh());
  }
  ERP_HL_STATE.observer.observe(root, { childList: true, subtree: true });
}

// ---------- Live Global Supabase Search Engine (Mendukung Multi-Kata) ----------
async function queryGlobalErpData(rawQuery) {
  const safeTerm = String(rawQuery || '').trim().replace(/[,()*%]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!safeTerm || typeof db === 'undefined') return [];

  const settings = typeof getErpSettings === 'function' ? getErpSettings() : {};
  const modFlags = settings.modules || {};
  const curPage = getCurrentPage();

  const activeSources = ERP_GLOBAL_DATA_SOURCES.filter(src => modFlags[src.modId] !== false
    && (typeof hasErpPermission !== 'function' || hasErpPermission(src.modId, 'view')));
  // Prioritaskan modul yang sedang dibuka agar tampil lebih dulu
  activeSources.sort((a, b) => (a.modId === curPage ? -1 : b.modId === curPage ? 1 : 0));

  // Gunakan kata terpanjang untuk filter awal di Supabase, lalu saring multi-kata secara akurat di klien
  const tokens = safeTerm.split(/\s+/).filter(Boolean);
  const rawPrimary = tokens.slice().sort((a, b) => b.length - a.length)[0] || safeTerm;
  // Sanitasi karakter operator PostgREST (. , ( ) * % \) agar tidak memanipulasi klausa .or()
  const primaryToken = rawPrimary.replace(/[,.()*%\\]/g, '').trim();
  if (!primaryToken) return [];
  const pat = `%${primaryToken}%`;
  const isMultiWord = tokens.length > 1;

  const settled = await Promise.all(activeSources.map(async (src) => {
    try {
      const orClause = src.searchCols.map(col => `${col}.ilike.${pat}`).join(',');
      const isInboxSrc = src.table === 'inbox';
      const curInboxUser = isInboxSrc && typeof getInboxCurrentUser === 'function' ? getInboxCurrentUser() : null;
      const inboxStates = isInboxSrc && typeof getInboxUserStates === 'function' ? getInboxUserStates() : null;
      const inboxMeta = isInboxSrc && typeof getInboxMeta === 'function' ? getInboxMeta() : null;
      const { data, error } = await db
        .from(src.table)
        .select(src.select)
        .or(orClause)
        .limit(isInboxSrc && curInboxUser && !curInboxUser.isSuperAdmin ? 40 : (isMultiWord || src.dedupeBy ? 20 : 5));
      if (error || !data || !data.length) return [];

      const seen = new Set();
      const out = [];
      for (const row of data) {
        let norm = typeof normalizeRowKeys === 'function' ? normalizeRowKeys(row) : row;
        if (isInboxSrc) {
          if (typeof isInboxMessageDirectlyForUser === 'function' && !isInboxMessageDirectlyForUser(norm, curInboxUser, inboxMeta?.threadAssign)) {
            continue;
          }
          if (typeof applyUserStateToInboxRow === 'function') {
            norm = applyUserStateToInboxRow(norm, inboxStates, curInboxUser);
          }
        }
        const recId = String(norm[src.idKey] ?? '');
        if (src.dedupeBy) {
          const dk = String(norm[src.dedupeBy] ?? '');
          if (seen.has(dk)) continue;
          seen.add(dk);
        }
        const title = src.title(norm);
        const fields = src.fields(norm).filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== '' && String(v) !== '-');
        if (isMultiWord) {
          const combined = `${recId} ${title} ${fields.map(([, v]) => v).join(' ')}`.toLowerCase();
          if (!tokens.every(t => combined.includes(t.toLowerCase()))) continue;
        }
        out.push({
          cat: src.cat,
          modId: src.modId,
          entity: src.entity,
          tone: src.tone,
          id: recId,
          title,
          fields,
          href: src.href,
        });
        if (out.length >= 4) break;
      }
      return out;
    } catch {
      return [];
    }
  }));

  return settled.flat();
}

function initGlobalSearch() {
  const searchBar = document.querySelector('.top-bar .search-bar');
  const topInput = searchBar ? searchBar.querySelector('input') : null;

  const curPage = getCurrentPage();
  const isSettings = curPage === 'settings';

  // Temukan input pencarian lokal di toolbar halaman (jika ada)
  const localSelectors = [
    '#search-input', '#att-search', '#pay-search', '#hiring-search',
    '#pj-search', '#mp-search', '#crm-search', '#rm-search', '#tsk-search', '#cal-search', '#ibx-search',
  ];
  let localInput = null;
  for (const sel of localSelectors) {
    const el = document.querySelector(sel);
    if (el && el !== topInput) { localInput = el; break; }
  }

  // Input pencarian LOKAL tabel/papan: sorot HANYA pada sel data (tbody / kartu), BUKAN menu!
  let localHlTimer = null;
  if (localInput) {
    ERP_HL_STATE.getLiveQuery = () => localInput.value.trim();
    localInput.addEventListener('input', () => {
      const val = localInput.value.trim();
      ERP_HL_STATE.query = val;
      clearTimeout(localHlTimer);
      if (!val) {
        clearSearchHighlights(true);
        return;
      }
      localHlTimer = setTimeout(() => applySearchHighlights(localInput.value.trim()), 120);
    });
    localInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && localInput.value) {
        localInput.value = '';
        clearSearchHighlights(true);
        localInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    attachHighlightObserver();
  } else if (isSettings && topInput) {
    ERP_HL_STATE.getLiveQuery = () => topInput.value.trim() || document.getElementById('st-audit-search')?.value.trim() || '';
  }

  // Pintasan keyboard global Ctrl+K / Cmd+K (fokus ke search bar header atau search bar lokal)
  const shortcutTarget = topInput || localInput;
  if (shortcutTarget) {
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        shortcutTarget.focus();
        shortcutTarget.select();
      }
    });
  }

  // Tangani parameter URL ?q=... saat mendarat dari klik hasil Global Search di Dashboard
  const urlQ = new URLSearchParams(window.location.search).get('q');
  if (urlQ && urlQ.trim() && localInput) {
    const trimmed = urlQ.trim();
    localInput.value = trimmed;
    ERP_HL_STATE.query = trimmed;
    // Dispatch setelah seluruh listener DOMContentLoaded halaman selesai terpasang
    setTimeout(() => {
      localInput.dispatchEvent(new Event('input', { bubbles: true }));
      applySearchHighlights(trimmed);
    }, 50);
  }

  // Jika halaman tidak memiliki search bar di header (selain Dashboard & Settings), selesai di sini
  if (!searchBar || !topInput) return;

  // Pasang tombol clear (×) di dalam top search bar
  if (!document.getElementById('global-search-clear')) {
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.id = 'global-search-clear';
    clearBtn.className = 'search-clear-btn';
    clearBtn.title = 'Bersihkan pencarian (Esc)';
    clearBtn.setAttribute('aria-label', 'Bersihkan pencarian');
    clearBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    searchBar.appendChild(clearBtn);
  }
  const clearBtn = document.getElementById('global-search-clear');
  const shortcutEl = searchBar.querySelector('.search-shortcut');

  // Panel hasil pencarian global (tersedia di SEMUA halaman kecuali Settings yang khusus cari pengaturan)
  let dropdownEl = null;
  if (!isSettings) {
    dropdownEl = document.createElement('div');
    dropdownEl.className = 'search-dropdown';
    dropdownEl.id = 'global-search-dropdown';
    searchBar.appendChild(dropdownEl);
  }

  let reqSeq = 0;
  let searchDebounce = null;
  let lastQuery = '';
  let lastDataResults = [];
  let lastPageResults = [];
  let activeCatFilter = 'ALL';
  let activeItemIdx = -1;

  const updateTopChrome = (hasText) => {
    if (clearBtn) clearBtn.classList.toggle('visible', !!hasText);
    if (shortcutEl) shortcutEl.style.display = hasText ? 'none' : '';
  };

  const getMatchedPages = (q) => {
    const ql = q.toLowerCase();
    const settings = typeof getErpSettings === 'function' ? getErpSettings() : {};
    const modFlags = settings.modules || {};
    return ERP_SEARCH_PAGES.filter(p => {
      if (p.id !== 'settings' && p.id !== 'dashboard' && typeof hasErpPermission === 'function' && !hasErpPermission(p.id, 'view')) return false;
      if (modFlags[p.id] === false) return false;
      return `${p.label} ${p.group} ${p.keys}`.toLowerCase().includes(ql);
    }).slice(0, 5);
  };

  const renderGlobalDropdown = (isLoading = false) => {
    if (!dropdownEl) return;
    const q = lastQuery.trim();
    if (!q) {
      dropdownEl.classList.remove('open');
      dropdownEl.innerHTML = '';
      return;
    }

    // Hitung kategori yang memiliki hasil
    const catCounts = {};
    lastDataResults.forEach(item => { catCounts[item.cat] = (catCounts[item.cat] || 0) + 1; });
    const cats = Object.keys(catCounts);
    if (activeCatFilter !== 'ALL' && !catCounts[activeCatFilter]) {
      activeCatFilter = 'ALL';
    }

    const shownData = activeCatFilter === 'ALL'
      ? lastDataResults
      : lastDataResults.filter(it => it.cat === activeCatFilter);

    const totalCount = lastDataResults.length + lastPageResults.length;

    const filterChipsHtml = `
      <div class="gsearch-header">
        <div class="gsearch-filters">
          <button type="button" class="gsearch-filter-chip ${activeCatFilter === 'ALL' ? 'active' : ''}" data-gcat="ALL">
            All Results <span>(${lastDataResults.length})</span>
          </button>
          ${cats.map(c => `
            <button type="button" class="gsearch-filter-chip ${activeCatFilter === c ? 'active' : ''}" data-gcat="${escapeHtmlSafe(c)}">
              ${escapeHtmlSafe(c)} <span>(${catCounts[c]})</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    let bodyHtml = '';
    if (isLoading && !lastDataResults.length) {
      bodyHtml = `<div class="gsearch-loading"><i class="fa-solid fa-spinner fa-spin"></i> Mencari data "${escapeHtmlSafe(q)}" di seluruh modul ERP...</div>`;
    } else if (!shownData.length && !lastPageResults.length) {
      bodyHtml = `<div class="gsearch-empty">Tidak ditemukan data atau halaman untuk <strong>"${escapeHtmlSafe(q)}"</strong>.</div>`;
    } else {
      if (shownData.length) {
        bodyHtml += `<div class="search-dd-group">Hasil Data ERP (${shownData.length}${isLoading ? ' • memuat...' : ''})</div>`;
        bodyHtml += shownData.map(it => {
          const encId = encodeURIComponent(it.id || q);
          const detailsHtml = it.fields.map(([k, v]) =>
            `<span class="gsearch-field-key">${escapeHtmlSafe(k)} =</span> ${highlightInlineHtml(v, q)}`
          ).join(', ');
          return `
            <a class="gsearch-item" href="${it.href}?q=${encId}" data-gsearch-href="${it.href}" data-gsearch-q="${escapeHtmlSafe(it.id || q)}">
              <div class="gsearch-item-head">
                <span class="gsearch-entity ${it.tone}">${escapeHtmlSafe(it.entity)}</span>
                <span class="gsearch-item-title">${highlightInlineHtml(it.title, q)}</span>
                ${it.id ? `<span class="gsearch-item-id">${highlightInlineHtml(it.id, q)}</span>` : ''}
              </div>
              <div class="gsearch-item-details">${detailsHtml}</div>
            </a>
          `;
        }).join('');
      }

      if (activeCatFilter === 'ALL' && lastPageResults.length) {
        bodyHtml += `<div class="search-dd-group">Menu &amp; Halaman</div>`;
        bodyHtml += lastPageResults.map(p => `
          <a class="search-dd-item" href="${p.href}">
            <span class="search-dd-left"><i class="fa-solid ${p.icon}"></i><span>${highlightInlineHtml(p.label, q)}</span></span>
            <span class="search-dd-meta">${escapeHtmlSafe(p.group)}</span>
          </a>
        `).join('');
      }
    }

    dropdownEl.innerHTML = `
      ${filterChipsHtml}
      <div class="gsearch-body">${bodyHtml}</div>
      <div class="search-dd-hint">
        <span>${isLoading ? 'Memindai database...' : `${totalCount} hasil ditemukan`}</span>
        <span>↑↓ Pilih • Enter Buka • Esc Tutup</span>
      </div>
    `;
    dropdownEl.classList.add('open');
    activeItemIdx = -1;

    // Bind filter chip clicks
    dropdownEl.querySelectorAll('[data-gcat]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        activeCatFilter = btn.dataset.gcat;
        renderGlobalDropdown(false);
      });
    });

    // Jika klik hasil yang berada di halaman saat ini, langsung filter tabel lokal tanpa reload!
    const currentFile = window.location.pathname.split('/').pop() || 'dashboard.html';
    dropdownEl.querySelectorAll('[data-gsearch-href]').forEach(a => {
      a.addEventListener('click', (e) => {
        const targetHref = a.dataset.gsearchHref;
        const targetQ = a.dataset.gsearchQ;
        if (targetHref === currentFile && localInput) {
          e.preventDefault();
          dropdownEl.classList.remove('open');
          localInput.value = targetQ;
          localInput.dispatchEvent(new Event('input', { bubbles: true }));
          localInput.focus();
        }
      });
    });
  };

  // Handler input top search bar (HANYA tampilkan panel dropdown global, TIDAK menyorot menu/halaman!)
  if (!isSettings) {
    topInput.addEventListener('input', () => {
      const q = topInput.value.trim();
      lastQuery = q;
      activeCatFilter = 'ALL';
      updateTopChrome(!!q);

      if (!q) {
        reqSeq++;
        lastDataResults = [];
        lastPageResults = [];
        if (dropdownEl) {
          dropdownEl.classList.remove('open');
          dropdownEl.innerHTML = '';
        }
        return;
      }

      lastPageResults = getMatchedPages(q);
      const mySeq = ++reqSeq;
      renderGlobalDropdown(q.length >= 2);

      clearTimeout(searchDebounce);
      if (q.length < 2) {
        lastDataResults = [];
        renderGlobalDropdown(false);
        return;
      }

      searchDebounce = setTimeout(async () => {
        const rows = await queryGlobalErpData(q);
        if (mySeq !== reqSeq) return; // Abaikan hasil lama
        lastDataResults = rows;
        renderGlobalDropdown(false);
      }, 240);
    });

    // Navigasi keyboard di dalam dropdown global
    topInput.addEventListener('keydown', (e) => {
      if (!dropdownEl || !dropdownEl.classList.contains('open')) {
        if (e.key === 'Escape' && topInput.value) {
          topInput.value = '';
          lastQuery = '';
          updateTopChrome(false);
        }
        return;
      }
      const items = Array.from(dropdownEl.querySelectorAll('.gsearch-item, .search-dd-item'));
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!items.length) return;
        activeItemIdx = (activeItemIdx + 1) % items.length;
        items.forEach((el, idx) => el.classList.toggle('active', idx === activeItemIdx));
        items[activeItemIdx]?.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!items.length) return;
        activeItemIdx = (activeItemIdx - 1 + items.length) % items.length;
        items.forEach((el, idx) => el.classList.toggle('active', idx === activeItemIdx));
        items[activeItemIdx]?.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        if (items.length) {
          e.preventDefault();
          const chosen = items[activeItemIdx >= 0 ? activeItemIdx : 0];
          if (chosen) chosen.click();
        }
      } else if (e.key === 'Escape') {
        dropdownEl.classList.remove('open');
        topInput.blur();
      }
    });

    topInput.addEventListener('focus', () => {
      if (topInput.value.trim() && dropdownEl && (lastDataResults.length || lastPageResults.length)) {
        dropdownEl.classList.add('open');
      }
    });

    document.addEventListener('click', (e) => {
      if (dropdownEl && !searchBar.contains(e.target)) {
        dropdownEl.classList.remove('open');
      }
    });
  } else {
    // Halaman Settings: izinkan highlight pada tampilan menu & panel Settings saat mencari
    let stHlTimer = null;
    let stActiveIdx = -1;
    topInput.addEventListener('input', () => {
      const val = topInput.value.trim();
      ERP_HL_STATE.query = val;
      updateTopChrome(!!val);
      stActiveIdx = -1;
      clearTimeout(stHlTimer);
      if (!val) {
        clearSearchHighlights(true);
        return;
      }
      stHlTimer = setTimeout(() => applySearchHighlights(topInput.value.trim()), 60);
    });
    topInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && topInput.value.trim()) {
        const marks = Array.from(document.querySelectorAll('#settings-panel mark.search-hl, .st-subnav-list mark.search-hl, #settings-panel .search-input-hl'));
        if (!marks.length) return;
        e.preventDefault();
        marks.forEach(m => m.classList.remove('search-hl-active'));
        stActiveIdx = (stActiveIdx + (e.shiftKey ? -1 : 1) + marks.length) % marks.length;
        const active = marks[stActiveIdx];
        if (active) {
          active.classList.add('search-hl-active');
          active.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      } else if (e.key === 'Escape' && topInput.value) {
        topInput.value = '';
        updateTopChrome(false);
        clearSearchHighlights(true);
        topInput.dispatchEvent(new Event('input', { bubbles: true }));
        topInput.blur();
      }
    });
    attachHighlightObserver();
  }

  // Tombol clear (×)
  clearBtn?.addEventListener('click', () => {
    topInput.value = '';
    lastQuery = '';
    lastDataResults = [];
    lastPageResults = [];
    updateTopChrome(false);
    if (dropdownEl) {
      dropdownEl.classList.remove('open');
      dropdownEl.innerHTML = '';
    }
    if (isSettings) {
      clearSearchHighlights();
      topInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    topInput.focus();
  });
}

window.applySearchHighlights = applySearchHighlights;
window.clearSearchHighlights = clearSearchHighlights;

// ============================================================
// TOP-BAR REAL-TIME CLOCK (SEMUA MENU SELAIN DASHBOARD)
// Menampilkan hari, tanggal, dan jam digital hibrida (jaringan + perangkat)
// di sisi kiri top-bar (tepat di atas header halaman).
// ============================================================
let _erpTopBarClockTimer = null;

function renderTopBarClockTick() {
  const host = document.getElementById('erp-topbar-clock');
  if (!host || typeof window.ErpClock === 'undefined') return;
  const parts = window.ErpClock.formatClockParts();
  const t = (s) => (typeof erpT === 'function' ? erpT(s) : s);

  const timeEl = host.querySelector('.topbar-clock-time');
  const dateEl = host.querySelector('.topbar-clock-date-text');
  const tzEl = host.querySelector('.topbar-clock-tz');
  const dotEl = host.querySelector('.topbar-clock-dot');

  if (timeEl) {
    timeEl.innerHTML =
      `${parts.main}` +
      (parts.sec ? `<span class="topbar-clock-sec">${parts.sec}</span>` : '') +
      (parts.period ? `<span class="topbar-clock-period">${parts.period}</span>` : '');
  }
  if (dateEl) dateEl.textContent = parts.dateText;
  if (tzEl) {
    tzEl.textContent = parts.tzShort || '';
    tzEl.style.display = parts.tzShort ? 'inline-block' : 'none';
  }
  if (dotEl) {
    dotEl.classList.toggle('is-hybrid', parts.source === 'hybrid');
  }
  const syncLabel = parts.source === 'hybrid'
    ? t('Sinkronisasi Jaringan + Perangkat')
    : t('Waktu Perangkat Lokal');
  host.title = `${syncLabel} • ${parts.timeZone}${parts.tzShort ? ' (' + parts.tzShort + ')' : ''}`;
}

function initTopBarClock() {
  if (typeof getCurrentPage === 'function' && getCurrentPage() === 'dashboard') return;
  const topBar = document.querySelector('.top-bar');
  if (!topBar || document.getElementById('erp-topbar-clock')) return;

  const el = document.createElement('div');
  el.id = 'erp-topbar-clock';
  el.className = 'topbar-clock';
  el.setAttribute('data-i18n-ignore', 'true');
  el.setAttribute('aria-live', 'off');
  el.innerHTML = `
    <span class="topbar-clock-dot" aria-hidden="true"></span>
    <span class="topbar-clock-time">--:--<span class="topbar-clock-sec">:00</span></span>
    <span class="topbar-clock-tz"></span>
    <span class="topbar-clock-sep" aria-hidden="true"></span>
    <span class="topbar-clock-date">
      <i class="fa-regular fa-calendar" aria-hidden="true"></i>
      <span class="topbar-clock-date-text">-</span>
    </span>
  `;

  // Pada halaman yang memiliki search-bar di kiri (seperti Settings), tempatkan tepat di samping search-bar
  const searchBar = topBar.querySelector('.search-bar');
  if (searchBar) {
    searchBar.insertAdjacentElement('afterend', el);
  } else {
    topBar.insertBefore(el, topBar.firstChild);
  }

  renderTopBarClockTick();
  if (!_erpTopBarClockTimer) {
    _erpTopBarClockTimer = setInterval(renderTopBarClockTick, 1000);
    window.addEventListener('erp:language-changed', renderTopBarClockTick);
    window.addEventListener('erp:clock-prefs-changed', renderTopBarClockTick);
    window.addEventListener('erp:clock-synced', renderTopBarClockTick);
  }
}

// ============================================================
// PENEGAKAN HAK AKSES PER MENU (RBAC) DI SISI ANTARMUKA
// - Tanpa izin "Lihat": diarahkan kembali ke Dasbor
// - Tanpa izin Buat/Ubah/Hapus/Kustomisasi/Ekspor: tombol terkait disembunyikan & diblokir
// ============================================================
const ERP_ACTION_GUARD_SELECTORS = {
  create: [
    '#mp-add-btn', '[onclick*="mpOpenAdd"]', '#tsk-add-btn', '#crm-add-btn', '#rm-add-btn',
    '#cal-add-btn', '#cal-side-add-btn', '[data-quick-add]', '#pj-new-btn', '[data-add]',
    '[onclick*="openAddModal"]', '[onclick*="openAddAttModal"]', '[onclick*="openAddPayModal"]', '[onclick*="openAddApplicantModal"]',
  ].join(', '),
  edit: [
    '[data-crm-edit]', '[data-rm-edit]', '[data-tsk-edit]', '[data-list-edit]', '[data-ph-edit]',
    '#tsk-detail-edit-btn', '#crm-detail-edit-btn', '#rm-detail-edit-btn', '#cal-detail-edit-btn', '#detail-edit-btn', '#mp-detail-edit',
    '[onclick*="mpOpenEdit"]', '[onclick*="openEditModal"]', '[onclick*="openEditAttModal"]', '[onclick*="openEditPayModal"]',
    '[onclick*="editFromDetail"]', '[onclick*="EditFromDetail"]', '[onclick*="editPayFromDetail"]',
  ].join(', '),
  delete: [
    '[data-crm-del]', '[data-rm-del]', '[data-tsk-del]', '[data-list-del]', '[data-ph-del]',
    '#pj-delete-btn', '#cal-form-del-btn', '#cal-detail-del-btn', '#mp-detail-del',
    '[onclick*="mpDeleteRow"]', '[onclick*="DeleteFromDetail"]', '[onclick*="deleteFromDetail"]',
    '[onclick*="deleteEmployee"]', '[onclick*="deleteAttendance"]', '[onclick*="deletePayroll"]', '[onclick*="deleteApplicant"]',
  ].join(', '),
  customize: '#an-add-custom-link, #an-tb-save',
  export: '#an-export-all-btn, #an-tb-download, #an-dl-png, #an-dl-pdf, #an-tb-export-csv',
};
const ERP_ACTION_GUARD_LABELS = { create: 'menambah data', edit: 'mengubah data', delete: 'menghapus data', customize: 'mengkustomisasi analitik', export: 'mengekspor laporan' };
let _erpDeniedActions = [];
let _erpActionGuardBound = false;

function applyErpActionGuards(modId) {
  if (modId === 'inbox' || modId === 'settings' || modId === 'dashboard') return; // ditangani langsung oleh modulnya
  const mod = typeof getErpPermissionModule === 'function' ? getErpPermissionModule(modId) : null;
  if (!mod) return;
  _erpDeniedActions = mod.actions
    .filter(a => a.key !== 'view' && ERP_ACTION_GUARD_SELECTORS[a.key] && !hasErpPermission(modId, a.key))
    .map(a => a.key);

  let styleEl = document.getElementById('erp-perm-guard-style');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'erp-perm-guard-style';
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = _erpDeniedActions
    .map(act => `:is(${ERP_ACTION_GUARD_SELECTORS[act]}) { display: none !important; }`)
    .join('\n');
  document.body.classList.toggle('erp-perm-readonly', _erpDeniedActions.includes('edit'));

  if (_erpActionGuardBound) return;
  _erpActionGuardBound = true;
  // Lapisan kedua: blokir klik (termasuk handler inline/delegasi) sebelum mencapai target
  document.addEventListener('click', (e) => {
    if (!_erpDeniedActions.length || !e.target || !e.target.closest) return;
    const act = _erpDeniedActions.find(a => e.target.closest(ERP_ACTION_GUARD_SELECTORS[a]));
    if (!act) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    showToast(`Peran Anda tidak memiliki izin ${ERP_ACTION_GUARD_LABELS[act] || act} di menu ini.`, 'error');
  }, true);
  // Tanpa izin Ubah: cegah perubahan status lewat drag & drop kanban
  document.addEventListener('dragstart', (e) => {
    if (_erpDeniedActions.includes('edit') && e.target && e.target.closest && e.target.closest('[draggable="true"]')) {
      e.preventDefault();
    }
  }, true);
}

function enforceErpPageAccess() {
  if (typeof hasErpPermission !== 'function') return true;
  const page = getCurrentPage();
  if (page !== 'dashboard' && page !== 'settings' && !hasErpPermission(page, 'view')) {
    const mod = typeof getErpPermissionModule === 'function' ? getErpPermissionModule(page) : null;
    try { sessionStorage.setItem('erp_access_denied_menu', mod ? mod.label : page); } catch {}
    window.location.replace('dashboard.html');
    return false;
  }
  applyErpActionGuards(page);
  return true;
}

function showErpAccessDeniedNotice() {
  try {
    const label = sessionStorage.getItem('erp_access_denied_menu');
    if (!label) return;
    sessionStorage.removeItem('erp_access_denied_menu');
    setTimeout(() => showToast(`Akses ke menu "${label}" tidak diizinkan untuk peran Anda.`, 'error'), 400);
  } catch {}
}

// Init: terapkan tema, render sidebar, topbar user, header meta, badge inbox real-time, jam top-bar, dan pencarian global
document.addEventListener('DOMContentLoaded', () => {
  if (typeof applyAppearanceSettings === 'function') applyAppearanceSettings();
  if (!enforceErpPageAccess()) return;
  showErpAccessDeniedNotice();
  renderSidebar();
  renderTopBarUser();
  renderPageHeaderMeta();
  updateInboxBadge(false);
  initGlobalSearch();
  initTopBarClock();

  // Sinkronkan jumlah unread live dari tabel Supabase `inbox` & aktifkan Realtime
  if (typeof refreshInboxUnreadCountFromSupabase === 'function') {
    refreshInboxUnreadCountFromSupabase();
  }
  if (typeof subscribeInboxRealtime === 'function') {
    subscribeInboxRealtime();
  }

  // Sinkronkan Pengaturan Sistem & Profil Pribadi (avatar, nama tampilan, sesi) dari Supabase
  if (typeof syncSettingsFromSupabase === 'function') {
    syncSettingsFromSupabase().then(synced => {
      if (synced) {
        // Matriks RBAC terbaru dari Supabase → periksa ulang izin halaman & tombol aksi
        if (!enforceErpPageAccess()) return;
        renderSidebar();
      }
    });
  }
  if (typeof syncPersonalProfileFromSupabase === 'function') {
    syncPersonalProfileFromSupabase().then(prof => {
      if (prof) renderTopBarUser();
    });
  }

  // Sinkronisasi badge Inbox secara real-time di dalam tab & antar tab browser
  window.addEventListener('erp:inbox-updated', () => updateInboxBadge(true));
  window.addEventListener('storage', (e) => {
    if (typeof ERP_INBOX_KEY !== 'undefined' && (e.key === ERP_INBOX_KEY || e.key === ERP_INBOX_META_KEY)) {
      updateInboxBadge(true);
    }
  });
});

