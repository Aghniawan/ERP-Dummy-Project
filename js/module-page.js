// ============================================================
// MODULE-PAGE.JS
// Halaman data generik: kartu ringkasan, pencarian, filter,
// tabel, pagination, modal detail, dan CRUD (tambah/edit/hapus).
// Dipakai oleh finance.js, sales.js, purchasing.js, inventory.js
// ============================================================

function mpEsc(v) {
  return typeof erpEsc === 'function' ? erpEsc(v) : String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function mpFormat(v, type, badgeMap) {
  if (v === null || v === undefined || v === '') return '<span style="color:var(--text-muted)">-</span>';
  switch (type) {
    case 'rupiah': return formatRupiah(v);
    case 'date':   return formatDateShort(v);
    case 'period': return formatPeriodMonth(v);
    case 'number': return Number(v).toLocaleString('id-ID');
    case 'badge':  return `<span class="badge ${(badgeMap && badgeMap[v]) || 'badge-neutral'}">${mpEsc(v)}</span>`;
    default:       return mpEsc(v);
  }
}

function initModulePage(cfg) {
  const PAGE_SIZE = cfg.pageSize || 12;
  let allRows = [], filteredRows = [], page = 1;
  let currentDetailIdx = null;
  const hasCrud = Array.isArray(cfg.formFields) && cfg.formFields.length > 0;

  const $ = id => document.getElementById(id);

  // ---------- Pasang tombol Tambah + modal form jika belum ada ----------
  function setupCrudUI() {
    if (!hasCrud) return;
    const hdr = document.querySelector('.page-header');
    if (hdr && !$('mp-add-btn')) {
      const act = document.createElement('div');
      act.className = 'page-header-actions';
      act.innerHTML = `<button class="btn btn-primary" id="mp-add-btn" onclick="mpOpenAdd()"><i class="fa-solid fa-plus"></i> ${mpEsc(cfg.addLabel || 'Tambah Data')}</button>`;
      hdr.appendChild(act);
    }

    const detailFooter = document.querySelector('#mp-modal .modal-footer');
    if (detailFooter && !$('mp-detail-edit')) {
      detailFooter.innerHTML = `
        <button class="btn btn-danger" id="mp-detail-del" style="margin-right:auto" onclick="mpDeleteFromDetail()"><i class="fa-solid fa-trash"></i> Hapus</button>
        <button class="btn btn-secondary" onclick="mpCloseDetail()">Tutup</button>
        <button class="btn btn-primary" id="mp-detail-edit" onclick="mpEditFromDetail()"><i class="fa-solid fa-pen"></i> Edit</button>`;
    }

    if (!$('mp-form-modal')) {
      const wrap = document.createElement('div');
      wrap.className = 'modal-overlay';
      wrap.id = 'mp-form-modal';
      wrap.innerHTML = `
        <div class="modal" style="max-width:720px">
          <div class="modal-header">
            <h2 class="modal-title" id="mp-form-title">Tambah Data</h2>
            <button class="modal-close" onclick="mpCloseForm()"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div class="modal-body">
            <input type="hidden" id="mp-form-mode" value="add">
            <input type="hidden" id="mp-form-id">
            <div class="form-grid" id="mp-form-grid"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="mpCloseForm()">Batal</button>
            <button class="btn btn-primary" id="mp-form-save" onclick="mpSaveForm()">
              <i class="fa-solid fa-floppy-disk"></i> Simpan
            </button>
          </div>
        </div>`;
      document.body.appendChild(wrap);
    }

    $('mp-form-grid').innerHTML = cfg.formFields.map(f => {
      const span = f.full ? 'style="grid-column:span 2"' : '';
      const req = f.required ? ' *' : '';
      let input = '';
      if (f.type === 'select') {
        const opts = (f.options || []).map(o => `<option value="${mpEsc(o)}">${mpEsc(o)}</option>`).join('');
        input = `<select class="form-control" id="mpf-${f.key}" data-key="${f.key}">${f.required ? '' : '<option value="">-- Pilih --</option>'}${opts}</select>`;
      } else {
        const t = f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text';
        const step = f.step ? `step="${f.step}"` : '';
        input = `<input class="form-control" type="${t}" id="mpf-${f.key}" data-key="${f.key}" placeholder="${mpEsc(f.placeholder || '')}" ${step}>`;
      }
      return `<div class="form-group" ${span}><label class="form-label">${mpEsc(f.label)}${req}</label>${input}</div>`;
    }).join('');

    if (typeof cfg.onFormChange === 'function') {
      $('mp-form-grid').addEventListener('input', e => cfg.onFormChange(getFormValues, setFormValue, e.target?.dataset?.key));
      $('mp-form-grid').addEventListener('change', e => cfg.onFormChange(getFormValues, setFormValue, e.target?.dataset?.key));
    }
  }

  function getFormValues() {
    const out = {};
    (cfg.formFields || []).forEach(f => {
      const el = $('mpf-' + f.key);
      if (!el) return;
      if (f.type === 'number') out[f.key] = el.value === '' ? 0 : Number(el.value);
      else out[f.key] = el.value.trim();
    });
    return out;
  }
  function setFormValue(key, val) {
    const el = $('mpf-' + key);
    if (el) el.value = val ?? '';
  }

  // ---------- Header tabel ----------
  function renderHead() {
    $('mp-thead').innerHTML = '<tr>' + cfg.columns.map(c =>
      `<th class="${c.align === 'right' ? 'text-right' : ''}">${c.label}</th>`).join('') +
      (hasCrud ? '<th style="text-align:center">Aksi</th>' : '') + '</tr>';
  }

  // ---------- Kartu ringkasan ----------
  function renderSummary(rows) {
    $('mp-summary').innerHTML = cfg.summary(rows).map(s => `
      <div class="card stat-card">
        <div class="card-title"><i class="fa-solid ${s.icon}"></i> ${s.label}</div>
        <div class="stat-value"${s.color ? ` style="color:${s.color}"` : ''}>${s.value}</div>
      </div>`).join('');
  }

  // ---------- Filter dropdown ----------
  function renderFilters() {
    const wrap = $('mp-filters');
    const prev = {};
    (cfg.filters || []).forEach(f => { const el = $('mp-filter-' + f.key); if (el) prev[f.key] = el.value; });
    wrap.innerHTML = '';
    (cfg.filters || []).forEach(f => {
      const sel = document.createElement('select');
      sel.className = 'filter-select';
      sel.id = 'mp-filter-' + f.key;
      const values = [...new Set(allRows.map(r => r[f.key]))].filter(Boolean).sort();
      sel.innerHTML = `<option value="">${f.label}</option>` +
        values.map(v => `<option value="${mpEsc(v)}">${mpEsc(f.format ? f.format(v) : v)}</option>`).join('');
      if (prev[f.key] && values.includes(prev[f.key])) sel.value = prev[f.key];
      sel.addEventListener('change', applyFilters);
      wrap.appendChild(sel);
    });
  }

  // ---------- Terapkan pencarian + filter ----------
  function applyFilters() {
    const q = ($('mp-search').value || '').toLowerCase().trim();
    filteredRows = allRows.filter(r => {
      const hay = cfg.searchFields.map(k => String(r[k] ?? '')).join(' ');
      const matchQ = matchesSearchQuery(hay, q);
      const matchF = (cfg.filters || []).every(f => {
        const el = $('mp-filter-' + f.key);
        const v = el ? el.value : '';
        return !v || String(r[f.key] ?? '') === v;
      });
      return matchQ && matchF;
    });
    renderSummary(filteredRows);
    page = 1;
    renderTable();
  }

  // ---------- Tabel + pagination ----------
  function renderTable() {
    const total = filteredRows.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (page > totalPages) page = totalPages;
    const start = (page - 1) * PAGE_SIZE;
    const pageData = filteredRows.slice(start, start + PAGE_SIZE);
    const colSpan = cfg.columns.length + (hasCrud ? 1 : 0);

    $('mp-count').textContent = `${total.toLocaleString('id-ID')} record`;
    $('mp-pageinfo').textContent = total ? `${start + 1}–${Math.min(start + PAGE_SIZE, total)} dari ${total.toLocaleString('id-ID')}` : '0 dari 0';

    if (!pageData.length) {
      $('mp-tbody').innerHTML = `<tr><td colspan="${colSpan}"><div class="empty-state" style="padding:32px"><p>Tidak ada data ditemukan.</p></div></td></tr>`;
    } else {
      $('mp-tbody').innerHTML = pageData.map((r, i) => {
        const idx = start + i;
        return `
        <tr onclick="mpShowDetail(${idx})" style="cursor:pointer">
          ${cfg.columns.map(c => {
            const style = `font-size:0.82rem;${c.bold ? 'font-weight:600;' : ''}${c.color ? 'color:' + c.color + ';' : ''}`;
            const content = c.render ? c.render(r) : mpFormat(r[c.key], c.type, c.badgeMap);
            return `<td class="${c.align === 'right' ? 'text-right' : ''}" style="${style}">${content}</td>`;
          }).join('')}
          ${hasCrud ? `
          <td style="text-align:center">
            <div style="display:flex;gap:4px;justify-content:center">
              <button class="btn btn-sm btn-secondary btn-icon" onclick="event.stopPropagation();mpOpenEdit(${idx})" title="Edit"><i class="fa-solid fa-pen"></i></button>
              <button class="btn btn-sm btn-danger btn-icon" onclick="event.stopPropagation();mpDeleteRow(${idx})" title="Hapus"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>` : ''}
        </tr>`;
      }).join('');
    }

    renderPagination($('mp-pagebtns'), page, totalPages, newPage => {
      page = newPage;
      renderTable();
    });
  }

  // ---------- Modal detail ----------
  window.mpShowDetail = function (idx) {
    const r = filteredRows[idx];
    if (!r) return;
    currentDetailIdx = idx;
    $('mp-modal-title').textContent = cfg.detailTitle(r);
    $('mp-modal-body').innerHTML = cfg.detailFields.map(([label, key, type, map]) => `
      <div style="padding:9px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;gap:16px">
        <span style="font-size:0.84rem;color:var(--text-secondary)">${label}</span>
        <span style="font-size:0.84rem;font-weight:500;text-align:right">${mpFormat(r[key], type, map)}</span>
      </div>`).join('');
    $('mp-modal').classList.add('open');
  };
  window.mpCloseDetail = function () { $('mp-modal').classList.remove('open'); currentDetailIdx = null; };
  window.mpEditFromDetail = function () { const idx = currentDetailIdx; window.mpCloseDetail(); if (idx !== null) window.mpOpenEdit(idx); };
  window.mpDeleteFromDetail = function () { const idx = currentDetailIdx; window.mpCloseDetail(); if (idx !== null) window.mpDeleteRow(idx); };

  // ---------- Modal tambah / edit ----------
  window.mpOpenAdd = function () {
    $('mp-form-title').textContent = cfg.addLabel || `Tambah ${cfg.title}`;
    $('mp-form-mode').value = 'add';
    $('mp-form-id').value = '';
    const today = new Date().toISOString().split('T')[0];
    (cfg.formFields || []).forEach(f => {
      if (f.key === cfg.pkField && typeof cfg.nextId === 'function') {
        setFormValue(f.key, cfg.nextId(allRows));
      } else if (f.default !== undefined) {
        setFormValue(f.key, typeof f.default === 'function' ? f.default(allRows) : f.default);
      } else if (f.type === 'date') {
        setFormValue(f.key, f.required ? today : '');
      } else if (f.type === 'select' && f.required && f.options && f.options.length) {
        setFormValue(f.key, f.options[0]);
      } else {
        setFormValue(f.key, '');
      }
    });
    $('mp-form-modal').classList.add('open');
  };

  window.mpOpenEdit = function (idx) {
    const r = filteredRows[idx];
    if (!r) return;
    $('mp-form-title').textContent = `Edit ${cfg.detailTitle(r)}`;
    $('mp-form-mode').value = 'edit';
    $('mp-form-id').value = idx;
    (cfg.formFields || []).forEach(f => setFormValue(f.key, r[f.key]));
    $('mp-form-modal').classList.add('open');
  };

  window.mpCloseForm = function () {
    const m = $('mp-form-modal');
    if (m) m.classList.remove('open');
  };

  function rowMatchFilter(r) {
    if (r.id !== undefined && r.id !== null) return { col: tableCol(cfg.table, 'id'), val: r.id };
    const pk = cfg.pkField || (cfg.formFields && cfg.formFields[0] && cfg.formFields[0].key);
    return { col: tableCol(cfg.table, pk), val: r[pk] };
  }

  window.mpSaveForm = async function () {
    const mode = $('mp-form-mode').value;
    const rawPayload = {};
    for (const f of (cfg.formFields || [])) {
      const el = $('mpf-' + f.key);
      const raw = el ? el.value.trim() : '';
      if (f.required && !raw && raw !== '0') {
        showToast(`${f.label} wajib diisi.`, 'error');
        return;
      }
      if (f.type === 'number') {
        const val = raw === '' ? 0 : Number(raw);
        if (!Number.isFinite(val)) {
          showToast(`${f.label} harus berupa angka yang valid.`, 'error');
          return;
        }
        if (!f.allowNegative && val < 0) {
          showToast(`${f.label} tidak boleh bernilai negatif.`, 'error');
          return;
        }
        rawPayload[f.key] = val;
      } else {
        rawPayload[f.key] = raw === '' ? null : raw;
      }
    }
    const payload = mapTablePayload(cfg.table, rawPayload);

    const btn = $('mp-form-save');
    if (btn.disabled) return;
    btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';
    try {
      if (mode === 'add') {
        const { error } = await db.from(cfg.table).insert([payload]);
        if (error) throw error;
        if (typeof appendAuditLog === 'function') appendAuditLog(cfg.title || cfg.table, 'Tambah Data', String(rawPayload[cfg.pkField] || cfg.table));
        showToast('Data berhasil ditambahkan!', 'success');
      } else {
        const orig = filteredRows[parseInt($('mp-form-id').value, 10)];
        const m = rowMatchFilter(orig);
        const { error } = await db.from(cfg.table).update(payload).eq(m.col, m.val);
        if (error) throw error;
        if (typeof appendAuditLog === 'function') appendAuditLog(cfg.title || cfg.table, 'Perbarui Data', String(m.val));
        showToast('Data berhasil diperbarui!', 'success');
      }
      window.mpCloseForm();
      await load();
    } catch (err) {
      console.error(err);
      showToast(safeErrorMessage(err, 'Gagal menyimpan data.'), 'error');
    } finally {
      btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan';
    }
  };

  window.mpDeleteRow = async function (idx) {
    const r = filteredRows[idx];
    if (!r) return;
    if (!confirm(`Hapus "${cfg.detailTitle(r)}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      const m = rowMatchFilter(r);
      const { error } = await db.from(cfg.table).delete().eq(m.col, m.val);
      if (error) throw error;
      if (typeof appendAuditLog === 'function') appendAuditLog(cfg.title || cfg.table, 'Hapus Data', String(cfg.detailTitle(r) || m.val));
      showToast('Data berhasil dihapus.', 'success');
      await load();
    } catch (err) {
      console.error(err);
      showToast(safeErrorMessage(err, 'Gagal menghapus data.'), 'error');
    }
  };

  document.addEventListener('click', e => {
    if (e.target.id === 'mp-modal') window.mpCloseDetail();
    if (e.target.id === 'mp-form-modal') window.mpCloseForm();
  });

  // ---------- Muat seluruh data (mendukung > 1.000 baris) ----------
  async function load() {
    try {
      allRows = await fetchAllRows(cfg.table, {
        orderBy: cfg.orderBy,
        ascending: !!cfg.ascending,
        tieBreaker: cfg.pkField,
      });
      renderHead();
      renderFilters();
      applyFilters();
    } catch (err) {
      console.error(err);
      $('mp-tbody').innerHTML = `<tr><td colspan="${cfg.columns.length + (hasCrud ? 1 : 0)}"><div class="empty-state" style="padding:32px"><i class="fa-solid fa-triangle-exclamation" style="color:var(--danger);font-size:1.8rem;margin-bottom:12px"></i><p>Gagal memuat data: ${mpEsc(err.message || err)}</p></div></td></tr>`;
      showToast(`Gagal memuat data ${cfg.title}.`, 'error');
    }
  }

  let timer;
  $('mp-search').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(applyFilters, 300); });

  setupCrudUI();

  (async () => {
    const session = await requireAuth();
    if (!session) return;
    await load();
  })();
}
