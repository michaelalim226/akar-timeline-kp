import { api, connectLiveEvents, compressImageFile } from './api.js';
import { renderRootSystem, highlightBranch } from './rootSvg.js';
import {
  CATEGORIES,
  MOODS,
  MEMBER_COLOR_SWATCHES,
  escapeHtml,
  getTodayYMD,
  formatDateIndonesian,
  calculateKpDay,
  groupNotesByDate,
  renderHeroStats,
  renderTeamStatsDrawer,
  renderFilterChips,
  renderTimeline,
  buildMarkdownReport
} from './render.js';

const STORAGE_MEMBER_KEY = 'akar_kp_active_member_id';

const state = {
  group: {},
  members: [],
  notes: [],
  dateHighlights: {},
  activeMemberId: localStorage.getItem(STORAGE_MEMBER_KEY) || '',
  filters: {
    memberId: 'all',
    category: 'all',
    search: '',
    dateFrom: '',
    dateTo: '',
    order: 'asc'
  },
  statsOpen: true,
  expandedComments: new Set(),
  newlyCreatedId: '',
  selectedFormCategory: 'Project',
  selectedFormMood: 'produktif',
  pendingNotePhotosAdd: [],
  pendingNotePhotosRemove: [],
  activeDateDetail: '',
  pendingDatePhotosAdd: [],
  pendingDatePhotosRemove: [],
  selectedMemberColor: MEMBER_COLOR_SWATCHES[0]
};

// DOM references
const dom = {
  syncPill: document.getElementById('syncPill'),
  memberSwitcherBtn: document.getElementById('memberSwitcherBtn'),
  memberDropdown: document.getElementById('memberDropdown'),
  memberDropdownList: document.getElementById('memberDropdownList'),
  activeMemberAvatar: document.getElementById('activeMemberAvatar'),
  activeMemberName: document.getElementById('activeMemberName'),
  openAddMemberFromMenu: document.getElementById('openAddMemberFromMenu'),
  quickAddMemberBtn: document.getElementById('quickAddMemberBtn'),

  groupPeriodBadge: document.getElementById('groupPeriodBadge'),
  groupNameTitle: document.getElementById('groupNameTitle'),
  groupCompanyText: document.getElementById('groupCompanyText'),
  groupDivisionText: document.getElementById('groupDivisionText'),
  groupDescText: document.getElementById('groupDescText'),
  heroStatsGrid: document.getElementById('heroStatsGrid'),
  teamAvatarStack: document.getElementById('teamAvatarStack'),
  toggleStatsBtn: document.getElementById('toggleStatsBtn'),
  statsDrawer: document.getElementById('statsDrawer'),
  memberContributionBars: document.getElementById('memberContributionBars'),
  categoryDistribution: document.getElementById('categoryDistribution'),
  moodDistribution: document.getElementById('moodDistribution'),

  memberFilterChips: document.getElementById('memberFilterChips'),
  categoryFilterChips: document.getElementById('categoryFilterChips'),
  searchInput: document.getElementById('searchInput'),
  toggleDateFilterBtn: document.getElementById('toggleDateFilterBtn'),
  dateFilterPanel: document.getElementById('dateFilterPanel'),
  filterDateFrom: document.getElementById('filterDateFrom'),
  filterDateTo: document.getElementById('filterDateTo'),
  clearFiltersBtn: document.getElementById('clearFiltersBtn'),
  activeFilterStatus: document.getElementById('activeFilterStatus'),
  orderAscBtn: document.getElementById('orderAscBtn'),
  orderDescBtn: document.getElementById('orderDescBtn'),

  timelineStage: document.getElementById('timelineStage'),
  rootCanvasSvg: document.getElementById('rootCanvasSvg'),
  timelineNodes: document.getElementById('timelineNodes'),
  crownCaption: document.getElementById('crownCaption'),
  bottomAddNoteBtn: document.getElementById('bottomAddNoteBtn'),
  openNewNoteBtn: document.getElementById('openNewNoteBtn'),
  fabAddBtn: document.getElementById('fabAddBtn'),
  jumpEdgeBtn: document.getElementById('jumpEdgeBtn'),

  shareBtn: document.getElementById('shareBtn'),
  exportMdBtn: document.getElementById('exportMdBtn'),
  editGroupBtn: document.getElementById('editGroupBtn'),

  // Note Modal
  noteModalBackdrop: document.getElementById('noteModalBackdrop'),
  noteModalTitle: document.getElementById('noteModalTitle'),
  noteForm: document.getElementById('noteForm'),
  noteEditId: document.getElementById('noteEditId'),
  noteDateInput: document.getElementById('noteDateInput'),
  setTodayBtn: document.getElementById('setTodayBtn'),
  noteAuthorSelect: document.getElementById('noteAuthorSelect'),
  quickNewAuthorRow: document.getElementById('quickNewAuthorRow'),
  quickNewAuthorName: document.getElementById('quickNewAuthorName'),
  quickNewAuthorRole: document.getElementById('quickNewAuthorRole'),
  noteTitleInput: document.getElementById('noteTitleInput'),
  noteContentInput: document.getElementById('noteContentInput'),
  categoryPicker: document.getElementById('categoryPicker'),
  moodPicker: document.getElementById('moodPicker'),
  noteLinkUrlInput: document.getElementById('noteLinkUrlInput'),
  noteLinkLabelInput: document.getElementById('noteLinkLabelInput'),
  notePhotoInput: document.getElementById('notePhotoInput'),
  triggerPhotoUploadBtn: document.getElementById('triggerPhotoUploadBtn'),
  notePhotosPreviewGrid: document.getElementById('notePhotosPreviewGrid'),
  photoUploadEmpty: document.getElementById('photoUploadEmpty'),
  saveNoteSubmitBtn: document.getElementById('saveNoteSubmitBtn'),

  // Member Modal
  memberModalBackdrop: document.getElementById('memberModalBackdrop'),
  memberForm: document.getElementById('memberForm'),
  memberNameInput: document.getElementById('memberNameInput'),
  memberRoleInput: document.getElementById('memberRoleInput'),
  memberColorSwatches: document.getElementById('memberColorSwatches'),

  // Group Modal
  groupModalBackdrop: document.getElementById('groupModalBackdrop'),
  groupForm: document.getElementById('groupForm'),
  groupNameInput: document.getElementById('groupNameInput'),
  groupCompanyInput: document.getElementById('groupCompanyInput'),
  groupDivisionInput: document.getElementById('groupDivisionInput'),
  groupPeriodInput: document.getElementById('groupPeriodInput'),
  groupStartDateInput: document.getElementById('groupStartDateInput'),
  groupDescInput: document.getElementById('groupDescInput'),
  clearAllNotesBtn: document.getElementById('clearAllNotesBtn'),
  restoreDemoBtn: document.getElementById('restoreDemoBtn'),

  // Share Modal
  shareModalBackdrop: document.getElementById('shareModalBackdrop'),
  shareUrlInput: document.getElementById('shareUrlInput'),
  copyShareUrlBtn: document.getElementById('copyShareUrlBtn'),

  // Date Knot Detail Modal
  dateModalBackdrop: document.getElementById('dateModalBackdrop'),
  dateModalEyebrow: document.getElementById('dateModalEyebrow'),
  dateModalTitle: document.getElementById('dateModalTitle'),
  dateViewSection: document.getElementById('dateViewSection'),
  dateDetailPhotoWrap: document.getElementById('dateDetailPhotoWrap'),
  dateDetailPhotoImg: document.getElementById('dateDetailPhotoImg'),
  dateHighlightGalleryGrid: document.getElementById('dateHighlightGalleryGrid'),
  dateDetailSummary: document.getElementById('dateDetailSummary'),
  dateDetailNotesMeta: document.getElementById('dateDetailNotesMeta'),
  dateGalleryBlock: document.getElementById('dateGalleryBlock'),
  dateGalleryGrid: document.getElementById('dateGalleryGrid'),
  dateAddNoteBtn: document.getElementById('dateAddNoteBtn'),
  openDateEditBtn: document.getElementById('openDateEditBtn'),
  dateEditForm: document.getElementById('dateEditForm'),
  dateSummaryInput: document.getElementById('dateSummaryInput'),
  datePhotoInput: document.getElementById('datePhotoInput'),
  triggerDatePhotoUploadBtn: document.getElementById('triggerDatePhotoUploadBtn'),
  datePhotosPreviewGrid: document.getElementById('datePhotosPreviewGrid'),
  datePhotoUploadEmpty: document.getElementById('datePhotoUploadEmpty'),
  cancelDateEditBtn: document.getElementById('cancelDateEditBtn'),
  saveDateHighlightBtn: document.getElementById('saveDateHighlightBtn'),

  // Lightbox & Toast
  lightboxBackdrop: document.getElementById('lightboxBackdrop'),
  lightboxImg: document.getElementById('lightboxImg'),
  lightboxCaption: document.getElementById('lightboxCaption'),
  lightboxCloseBtn: document.getElementById('lightboxCloseBtn'),
  toastStack: document.getElementById('toastStack')
};

let rootDrawFrame = null;

function showToast(message, duration = 3000) {
  const item = document.createElement('div');
  item.className = 'toast-item';
  item.textContent = message;
  dom.toastStack.appendChild(item);
  setTimeout(() => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(6px)';
    item.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    setTimeout(() => item.remove(), 260);
  }, duration);
}

function getActiveMember() {
  const found = state.members.find((m) => m.id === state.activeMemberId);
  if (found) return found;
  return state.members[0] || null;
}

function setActiveMember(memberId, notify = false) {
  state.activeMemberId = memberId;
  localStorage.setItem(STORAGE_MEMBER_KEY, memberId);
  renderActiveMemberUI();
  renderCurrentTimelineOnly();
  if (notify) {
    const m = getActiveMember();
    if (m) showToast(`Kamu sekarang aktif sebagai ${m.name}`);
  }
}

function renderActiveMemberUI() {
  const active = getActiveMember();
  if (active) {
    dom.activeMemberAvatar.textContent = active.initials;
    dom.activeMemberAvatar.style.background = active.color;
    dom.activeMemberName.textContent = active.name;
  } else {
    dom.activeMemberAvatar.textContent = '?';
    dom.activeMemberName.textContent = 'Pilih Nama';
  }

  dom.memberDropdownList.innerHTML = state.members
    .map((m) => {
      const isSelected = active && m.id === active.id;
      return `
        <button type="button" class="dropdown-member-item ${isSelected ? 'active' : ''}" data-select-member="${escapeHtml(m.id)}">
          <span class="avatar-dot" style="background:${escapeHtml(m.color)}">${escapeHtml(m.initials)}</span>
          <span class="dropdown-member-meta">
            <strong>${escapeHtml(m.name)}</strong>
            <span>${escapeHtml(m.role)}</span>
          </span>
          ${isSelected ? '<span class="dropdown-check">Aktif</span>' : ''}
        </button>
      `;
    })
    .join('');
}

function applyFilters() {
  const { memberId, category, search, dateFrom, dateTo } = state.filters;
  const q = search.trim().toLowerCase();
  const memberMap = new Map(state.members.map((m) => [m.id, m]));

  return state.notes.filter((note) => {
    if (memberId !== 'all' && note.authorId !== memberId) return false;
    if (category !== 'all' && note.category !== category) return false;
    if (dateFrom && note.date < dateFrom) return false;
    if (dateTo && note.date > dateTo) return false;
    if (q) {
      const authorName = (memberMap.get(note.authorId)?.name || '').toLowerCase();
      const haystack = `${note.title} ${note.content} ${note.date} ${note.category} ${authorName}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

function hasAnyFilter() {
  const f = state.filters;
  return Boolean(
    f.memberId !== 'all' || f.category !== 'all' || f.search.trim() || f.dateFrom || f.dateTo
  );
}

function scheduleRootDraw() {
  if (rootDrawFrame) cancelAnimationFrame(rootDrawFrame);
  rootDrawFrame = requestAnimationFrame(() => {
    rootDrawFrame = null;
    renderRootSystem(dom.timelineStage, dom.rootCanvasSvg);
  });
}

function renderAll() {
  // Group metadata
  dom.groupNameTitle.textContent = state.group.name || 'Jurnal Akar KP';
  dom.groupPeriodBadge.textContent = state.group.period || 'Kerja Praktik';
  dom.groupCompanyText.textContent = state.group.company || 'Lokasi KP';
  dom.groupDivisionText.textContent = state.group.division || 'Tim KP';
  dom.groupDescText.textContent = state.group.description || '';

  // Active member
  if (!state.members.some((m) => m.id === state.activeMemberId) && state.members.length > 0) {
    state.activeMemberId = state.members[0].id;
    localStorage.setItem(STORAGE_MEMBER_KEY, state.activeMemberId);
  }
  renderActiveMemberUI();

  // Hero stats
  renderHeroStats(dom.heroStatsGrid, state);

  // Team avatar strip
  dom.teamAvatarStack.innerHTML = state.members
    .map(
      (m) => `
      <span class="team-member-pill" title="${escapeHtml(m.name)} — ${escapeHtml(m.role)}">
        <span class="avatar-dot" style="background:${escapeHtml(m.color)}">${escapeHtml(m.initials)}</span>
        <span>${escapeHtml(m.name.split(' ')[0])}</span>
      </span>
    `
    )
    .join('');

  // Stats drawer
  renderTeamStatsDrawer(
    dom.memberContributionBars,
    dom.categoryDistribution,
    dom.moodDistribution,
    state
  );

  // Filter chips
  renderFilterChips(dom.memberFilterChips, dom.categoryFilterChips, state, state.filters);

  // Timeline
  renderCurrentTimelineOnly();
}

function renderCurrentTimelineOnly() {
  const filtered = applyFilters();
  const grouped = groupNotesByDate(filtered, state.filters.order);
  const active = getActiveMember();

  const uniqueDates = grouped.length;
  dom.crownCaption.textContent =
    filtered.length > 0
      ? `Pangkal Akar · ${filtered.length} catatan dalam ${uniqueDates} tanggal KP`
      : 'Pangkal Akar Kegiatan KP';

  // Update active filter banner
  if (hasAnyFilter()) {
    dom.activeFilterStatus.hidden = false;
    dom.activeFilterStatus.innerHTML = `
      <span>Menampilkan <strong>${filtered.length}</strong> dari ${state.notes.length} catatan KP</span>
      <button type="button" class="icon-link-btn" id="bannerResetFiltersBtn">Reset Filter</button>
    `;
  } else {
    dom.activeFilterStatus.hidden = true;
  }

  // Update jump button direction label
  const latestNote = [...state.notes].sort((a, b) => b.date.localeCompare(a.date))[0];
  dom.jumpEdgeBtn.hidden = filtered.length < 4;
  dom.jumpEdgeBtn.innerHTML =
    state.filters.order === 'asc' ? '↓ Ke Terbaru' : '↑ Ke Atas';
  dom.jumpEdgeBtn.dataset.targetId = latestNote ? latestNote.id : '';

  renderTimeline(dom.timelineNodes, state, grouped, {
    activeMemberName: active?.name || 'Anggota Tim',
    expandedComments: state.expandedComments,
    newlyCreatedId: state.newlyCreatedId,
    hasActiveFilters: hasAnyFilter()
  });

  // Wait for images or fonts to settle, then draw the dynamic hanging root
  scheduleRootDraw();
  dom.timelineNodes.querySelectorAll('img').forEach((img) => {
    if (!img.complete) {
      img.addEventListener('load', scheduleRootDraw, { once: true });
      img.addEventListener('error', scheduleRootDraw, { once: true });
    }
  });
}

function applyFreshState(fresh) {
  state.group = fresh.group;
  state.members = fresh.members;
  state.notes = fresh.notes;
  state.dateHighlights = fresh.dateHighlights || {};
  renderAll();
}

function showSyncToast(syncAction) {
  const mapMsg = {
    note_created: 'Teman menambahkan catatan baru ke akar KP!',
    note_updated: 'Catatan kegiatan diperbarui.',
    note_deleted: 'Sebuah catatan dihapus.',
    reaction_updated: 'Reaksi tim diperbarui.',
    comment_added: 'Ada balasan baru dari teman tim!',
    member_added: 'Anggota baru bergabung ke jurnal KP.',
    group_updated: 'Info kelompok KP diperbarui.',
    date_updated: 'Foto & penjelasan tanggal diperbarui.'
  };
  if (mapMsg[syncAction]) showToast(mapMsg[syncAction], 2400);
}

// Jangan re-render linimasa saat user sedang mengetik balasan di kartu.
function isTypingInTimeline() {
  const el = document.activeElement;
  return Boolean(
    el &&
    dom.timelineNodes.contains(el) &&
    /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)
  );
}

async function refreshFromServer(showToastOnSync = false, syncAction = '') {
  try {
    const fresh = await api.getState();
    applyFreshState(fresh);
    if (showToastOnSync) showSyncToast(syncAction);
  } catch (err) {
    console.error('Failed to fetch state:', err);
  }
}

/* =========================================================
   MODAL HELPERS
   ========================================================= */
function openModal(backdropEl) {
  backdropEl.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeModal(backdropEl) {
  backdropEl.hidden = true;
  const anyOpen = Array.from(document.querySelectorAll('.modal-backdrop, .lightbox-backdrop')).some(
    (el) => !el.hidden
  );
  if (!anyOpen) document.body.style.overflow = '';
}

function renderNoteModalPickers() {
  dom.categoryPicker.innerHTML = CATEGORIES.map(
    (c) => `
      <button
        type="button"
        class="pick-chip ${state.selectedFormCategory === c.id ? 'selected' : ''}"
        data-pick-category="${escapeHtml(c.id)}"
      >${c.icon} ${escapeHtml(c.label)}</button>
    `
  ).join('');

  dom.moodPicker.innerHTML = MOODS.map(
    (m) => `
      <button
        type="button"
        class="pick-chip ${state.selectedFormMood === m.id ? 'selected' : ''}"
        data-pick-mood="${escapeHtml(m.id)}"
      >${m.emoji} ${escapeHtml(m.label)}</button>
    `
  ).join('');
}

function populateAuthorSelect(selectedId) {
  const active = getActiveMember();
  const chosen = selectedId || active?.id || state.members[0]?.id || '__new__';
  dom.noteAuthorSelect.innerHTML = [
    ...state.members.map(
      (m) => `<option value="${escapeHtml(m.id)}" ${m.id === chosen ? 'selected' : ''}>${escapeHtml(m.name)} (${escapeHtml(m.role)})</option>`
    ),
    `<option value="__new__">+ Tulis nama teman baru...</option>`
  ].join('');
  dom.quickNewAuthorRow.hidden = dom.noteAuthorSelect.value !== '__new__';
}

function renderNotePhotosPreviewGrid() {
  const editId = dom.noteEditId.value;
  const note = editId ? state.notes.find((n) => n.id === editId) : null;
  const removedSet = new Set(state.pendingNotePhotosRemove);
  const existingUrls = getHighlightPhotos(note).filter((u) => !removedSet.has(u));
  const items = [
    ...existingUrls.map((url) => ({ kind: 'existing', url, src: url })),
    ...state.pendingNotePhotosAdd.map((src, idx) => ({ kind: 'new', idx, src }))
  ];

  if (items.length === 0) {
    dom.notePhotosPreviewGrid.hidden = true;
    dom.notePhotosPreviewGrid.innerHTML = '';
    return;
  }

  dom.notePhotosPreviewGrid.hidden = false;
  dom.notePhotosPreviewGrid.innerHTML = items
    .map((item) => {
      const attrs = item.kind === 'existing'
        ? `data-note-remove-url="${escapeHtml(item.url)}"`
        : `data-note-remove-idx="${item.idx}"`;
      return `
        <div class="date-photo-preview-item">
          <img src="${escapeHtml(item.src)}" alt="Preview foto kegiatan" />
          <button type="button" class="date-photo-remove-btn" ${attrs} title="Hapus foto ini">&times;</button>
        </div>
      `;
    })
    .join('');
}

function openNewNoteModal(presetDate = '') {
  dom.noteModalTitle.textContent = 'Tambah Catatan Kegiatan KP';
  dom.saveNoteSubmitBtn.textContent = 'Simpan ke Akar KP';
  dom.noteEditId.value = '';
  dom.noteDateInput.value = presetDate || getTodayYMD();
  populateAuthorSelect(getActiveMember()?.id);
  dom.quickNewAuthorName.value = '';
  dom.quickNewAuthorRole.value = '';
  dom.noteTitleInput.value = '';
  dom.noteContentInput.value = '';
  dom.noteLinkUrlInput.value = '';
  dom.noteLinkLabelInput.value = '';
  state.selectedFormCategory = 'Project';
  state.selectedFormMood = 'produktif';
  state.pendingNotePhotosAdd = [];
  state.pendingNotePhotosRemove = [];
  dom.notePhotoInput.value = '';
  renderNotePhotosPreviewGrid();
  renderNoteModalPickers();
  openModal(dom.noteModalBackdrop);
  setTimeout(() => dom.noteTitleInput.focus(), 60);
}

function openEditNoteModal(noteId) {
  const note = state.notes.find((n) => n.id === noteId);
  if (!note) return;
  dom.noteModalTitle.textContent = 'Edit Catatan Kegiatan KP';
  dom.saveNoteSubmitBtn.textContent = 'Perbarui Catatan';
  dom.noteEditId.value = note.id;
  dom.noteDateInput.value = note.date;
  populateAuthorSelect(note.authorId);
  dom.noteTitleInput.value = note.title;
  dom.noteContentInput.value = note.content;
  dom.noteLinkUrlInput.value = note.linkUrl || '';
  dom.noteLinkLabelInput.value = note.linkLabel || '';
  state.selectedFormCategory = note.category || 'Project';
  state.selectedFormMood = note.mood || 'produktif';
  state.pendingNotePhotosAdd = [];
  state.pendingNotePhotosRemove = [];
  dom.notePhotoInput.value = '';
  renderNotePhotosPreviewGrid();
  renderNoteModalPickers();
  openModal(dom.noteModalBackdrop);
}

function openMemberModal() {
  dom.memberNameInput.value = '';
  dom.memberRoleInput.value = '';
  state.selectedMemberColor =
    MEMBER_COLOR_SWATCHES[state.members.length % MEMBER_COLOR_SWATCHES.length];
  dom.memberColorSwatches.innerHTML = MEMBER_COLOR_SWATCHES.map(
    (c) => `
      <button
        type="button"
        class="color-swatch ${state.selectedMemberColor === c ? 'selected' : ''}"
        style="background:${c}"
        data-pick-color="${c}"
        aria-label="Pilih warna ${c}"
      ></button>
    `
  ).join('');
  openModal(dom.memberModalBackdrop);
  setTimeout(() => dom.memberNameInput.focus(), 60);
}

function openGroupModal() {
  dom.groupNameInput.value = state.group.name || '';
  dom.groupCompanyInput.value = state.group.company || '';
  dom.groupDivisionInput.value = state.group.division || '';
  dom.groupPeriodInput.value = state.group.period || '';
  dom.groupStartDateInput.value = state.group.startDate || getTodayYMD();
  dom.groupDescInput.value = state.group.description || '';
  openModal(dom.groupModalBackdrop);
}

function openShareModal() {
  dom.shareUrlInput.value = window.location.href;
  openModal(dom.shareModalBackdrop);
}

function openLightbox(url, caption = '') {
  dom.lightboxImg.src = url;
  dom.lightboxCaption.textContent = caption;
  dom.lightboxBackdrop.hidden = false;
  document.body.style.overflow = 'hidden';
}

function getHighlightPhotos(highlight) {
  if (!highlight || typeof highlight !== 'object') return [];
  if (Array.isArray(highlight.photos)) return highlight.photos.filter(Boolean);
  return highlight.photoUrl ? [highlight.photoUrl] : [];
}

function renderDatePhotosPreviewGrid() {
  const highlight = state.dateHighlights?.[state.activeDateDetail] || {};
  const removedSet = new Set(state.pendingDatePhotosRemove);
  const existingUrls = getHighlightPhotos(highlight).filter((u) => !removedSet.has(u));
  const items = [
    ...existingUrls.map((url) => ({ kind: 'existing', url, src: url })),
    ...state.pendingDatePhotosAdd.map((src, idx) => ({ kind: 'new', idx, src }))
  ];

  if (items.length === 0) {
    dom.datePhotosPreviewGrid.hidden = true;
    dom.datePhotosPreviewGrid.innerHTML = '';
    return;
  }

  dom.datePhotosPreviewGrid.hidden = false;
  dom.datePhotosPreviewGrid.innerHTML = items
    .map((item) => {
      const attrs = item.kind === 'existing'
        ? `data-remove-existing-url="${escapeHtml(item.url)}"`
        : `data-remove-new-idx="${item.idx}"`;
      return `
        <div class="date-photo-preview-item">
          <img src="${escapeHtml(item.src)}" alt="Preview foto tanggal" />
          <button type="button" class="date-photo-remove-btn" ${attrs} title="Hapus foto ini">&times;</button>
        </div>
      `;
    })
    .join('');
}

function renderDateModalView(dateYmd) {
  const kpDay = calculateKpDay(state.group.startDate, dateYmd);
  const highlight = state.dateHighlights?.[dateYmd] || {};
  const highlightPhotos = getHighlightPhotos(highlight);
  const dayNotes = state.notes.filter((n) => n.date === dateYmd);
  const notePhotos = [];
  for (const n of dayNotes) {
    for (const url of getHighlightPhotos(n)) {
      notePhotos.push({ url, title: n.title });
    }
  }

  dom.dateModalEyebrow.textContent = kpDay && kpDay > 0 ? `Simpul Akar · Hari ke-${kpDay} KP` : 'Simpul Tanggal KP';
  dom.dateModalTitle.textContent = formatDateIndonesian(dateYmd);

  if (highlightPhotos.length > 0) {
    dom.dateDetailPhotoWrap.hidden = false;
    dom.dateDetailPhotoImg.src = highlightPhotos[0];
    dom.dateDetailPhotoImg.alt = `Foto tanggal ${formatDateIndonesian(dateYmd)}`;
  } else {
    dom.dateDetailPhotoWrap.hidden = true;
    dom.dateDetailPhotoImg.removeAttribute('src');
  }

  if (highlightPhotos.length > 1) {
    dom.dateHighlightGalleryGrid.hidden = false;
    dom.dateHighlightGalleryGrid.innerHTML = highlightPhotos
      .map(
        (url, i) => `
        <button type="button" class="date-gallery-thumb" data-highlight-url="${escapeHtml(url)}" data-highlight-caption="${escapeHtml(formatDateIndonesian(dateYmd))} (Foto ${i + 1})">
          <img src="${escapeHtml(url)}" alt="Foto ${i + 1} tanggal ${escapeHtml(formatDateIndonesian(dateYmd))}" loading="lazy" />
        </button>
      `
      )
      .join('');
  } else {
    dom.dateHighlightGalleryGrid.hidden = true;
    dom.dateHighlightGalleryGrid.innerHTML = '';
  }

  if (highlight.summary) {
    dom.dateDetailSummary.textContent = highlight.summary;
    dom.dateDetailSummary.classList.remove('is-empty');
  } else if (dayNotes.length > 0) {
    dom.dateDetailSummary.textContent = `Belum ada penjelasan singkat khusus untuk tanggal ini. Klik "Atur Foto & Penjelasan" untuk menambahkan ringkasan atau foto tanggal.`;
    dom.dateDetailSummary.classList.add('is-empty');
  } else {
    dom.dateDetailSummary.textContent = 'Belum ada catatan atau ringkasan di tanggal ini.';
    dom.dateDetailSummary.classList.add('is-empty');
  }

  const noteWord = dayNotes.length === 1 ? '1 catatan kegiatan' : `${dayNotes.length} catatan kegiatan`;
  const photoWord = highlightPhotos.length > 0 ? ` · ${highlightPhotos.length} foto tanggal` : '';
  dom.dateDetailNotesMeta.textContent = `Tercatat ${noteWord} di tanggal ini${photoWord}.`;

  if (notePhotos.length > 0) {
    dom.dateGalleryBlock.hidden = false;
    dom.dateGalleryGrid.innerHTML = notePhotos
      .map(
        (p) => `
        <button type="button" class="date-gallery-thumb" data-gallery-url="${escapeHtml(p.url)}" data-gallery-caption="${escapeHtml(p.title)}" title="${escapeHtml(p.title)}">
          <img src="${escapeHtml(p.url)}" alt="${escapeHtml(p.title)}" loading="lazy" />
        </button>
      `
      )
      .join('');
  } else {
    dom.dateGalleryBlock.hidden = true;
    dom.dateGalleryGrid.innerHTML = '';
  }
}

function toggleDateEditMode(editing) {
  dom.dateViewSection.hidden = editing;
  dom.dateEditForm.hidden = !editing;
  if (editing) {
    const highlight = state.dateHighlights?.[state.activeDateDetail] || {};
    dom.dateSummaryInput.value = highlight.summary || '';
    state.pendingDatePhotosAdd = [];
    state.pendingDatePhotosRemove = [];
    dom.datePhotoInput.value = '';
    renderDatePhotosPreviewGrid();
    setTimeout(() => dom.dateSummaryInput.focus(), 60);
  }
}

function openDateModal(dateYmd) {
  state.activeDateDetail = dateYmd;
  state.pendingDatePhotosAdd = [];
  state.pendingDatePhotosRemove = [];
  renderDateModalView(dateYmd);
  toggleDateEditMode(false);
  openModal(dom.dateModalBackdrop);
}

/* =========================================================
   EVENT WIRING
   ========================================================= */
function bindEvents() {
  // Member Switcher Dropdown
  dom.memberSwitcherBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = dom.memberDropdown.hidden;
    dom.memberDropdown.hidden = !willOpen;
    dom.memberSwitcherBtn.setAttribute('aria-expanded', String(willOpen));
  });

  dom.memberDropdownList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-select-member]');
    if (!btn) return;
    setActiveMember(btn.dataset.selectMember, true);
    dom.memberDropdown.hidden = true;
    dom.memberSwitcherBtn.setAttribute('aria-expanded', 'false');
  });

  document.addEventListener('click', (e) => {
    if (!dom.memberDropdown.hidden && !e.target.closest('.member-switcher-wrap')) {
      dom.memberDropdown.hidden = true;
      dom.memberSwitcherBtn.setAttribute('aria-expanded', 'false');
    }
  });

  dom.openAddMemberFromMenu.addEventListener('click', () => {
    dom.memberDropdown.hidden = true;
    openMemberModal();
  });
  dom.quickAddMemberBtn.addEventListener('click', openMemberModal);

  // Top CTA & Share & Export & Group Edit
  dom.openNewNoteBtn.addEventListener('click', () => openNewNoteModal());
  dom.fabAddBtn.addEventListener('click', () => openNewNoteModal());
  dom.bottomAddNoteBtn.addEventListener('click', () => openNewNoteModal());
  dom.shareBtn.addEventListener('click', openShareModal);
  dom.editGroupBtn.addEventListener('click', openGroupModal);

  dom.exportMdBtn.addEventListener('click', () => {
    const md = buildMarkdownReport(state);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = (state.group.name || 'jurnal-kp')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    a.href = url;
    a.download = `${slug || 'jurnal-kp'}-logbook.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Logbook KP (.md) berhasil diunduh!');
  });

  // Stats drawer toggle
  dom.toggleStatsBtn.addEventListener('click', () => {
    state.statsOpen = !state.statsOpen;
    dom.statsDrawer.hidden = !state.statsOpen;
    dom.toggleStatsBtn.setAttribute('aria-expanded', String(state.statsOpen));
    dom.toggleStatsBtn.querySelector('span').textContent = state.statsOpen
      ? 'Sembunyikan Statistik'
      : 'Ringkasan & Statistik Tim';
    scheduleRootDraw();
  });

  // Filter chips
  dom.memberFilterChips.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-filter-member]');
    if (!chip) return;
    state.filters.memberId = chip.dataset.filterMember;
    renderFilterChips(dom.memberFilterChips, dom.categoryFilterChips, state, state.filters);
    renderCurrentTimelineOnly();
  });

  dom.categoryFilterChips.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-filter-category]');
    if (!chip) return;
    state.filters.category = chip.dataset.filterCategory;
    renderFilterChips(dom.memberFilterChips, dom.categoryFilterChips, state, state.filters);
    renderCurrentTimelineOnly();
  });

  dom.searchInput.addEventListener('input', () => {
    state.filters.search = dom.searchInput.value;
    renderCurrentTimelineOnly();
  });

  dom.toggleDateFilterBtn.addEventListener('click', () => {
    dom.dateFilterPanel.hidden = !dom.dateFilterPanel.hidden;
  });

  dom.filterDateFrom.addEventListener('change', () => {
    state.filters.dateFrom = dom.filterDateFrom.value;
    renderCurrentTimelineOnly();
  });

  dom.filterDateTo.addEventListener('change', () => {
    state.filters.dateTo = dom.filterDateTo.value;
    renderCurrentTimelineOnly();
  });

  function resetAllFilters() {
    state.filters.memberId = 'all';
    state.filters.category = 'all';
    state.filters.search = '';
    state.filters.dateFrom = '';
    state.filters.dateTo = '';
    dom.searchInput.value = '';
    dom.filterDateFrom.value = '';
    dom.filterDateTo.value = '';
    renderAll();
  }

  dom.clearFiltersBtn.addEventListener('click', resetAllFilters);
  dom.activeFilterStatus.addEventListener('click', (e) => {
    if (e.target.id === 'bannerResetFiltersBtn') resetAllFilters();
  });

  // Root growth direction toggle
  dom.orderAscBtn.addEventListener('click', () => {
    state.filters.order = 'asc';
    dom.orderAscBtn.classList.add('active');
    dom.orderDescBtn.classList.remove('active');
    renderCurrentTimelineOnly();
  });

  dom.orderDescBtn.addEventListener('click', () => {
    state.filters.order = 'desc';
    dom.orderDescBtn.classList.add('active');
    dom.orderAscBtn.classList.remove('active');
    renderCurrentTimelineOnly();
  });

  // Floating jump button
  dom.jumpEdgeBtn.addEventListener('click', () => {
    const targetId = dom.jumpEdgeBtn.dataset.targetId;
    if (state.filters.order === 'desc') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (targetId) {
      const card = dom.timelineNodes.querySelector(`[data-note-id="${CSS.escape(targetId)}"]`);
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.remove('just-created');
        void card.offsetWidth;
        card.classList.add('just-created');
        return;
      }
    }
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  });

  // Timeline delegation (hover root highlight, reactions, comments, edit, delete, lightbox, add-on-date)
  dom.timelineNodes.addEventListener('mouseover', (e) => {
    const card = e.target.closest('.note-card');
    if (card) highlightBranch(dom.rootCanvasSvg, card.dataset.noteId, true);
  });
  dom.timelineNodes.addEventListener('mouseout', (e) => {
    const card = e.target.closest('.note-card');
    if (card && !card.contains(e.relatedTarget)) {
      highlightBranch(dom.rootCanvasSvg, card.dataset.noteId, false);
    }
  });

  dom.timelineNodes.addEventListener('click', async (e) => {
    if (e.target.id === 'emptyResetFilterBtn') {
      resetAllFilters();
      return;
    }
    if (e.target.id === 'emptyAddFirstBtn') {
      openNewNoteModal();
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;
    const noteId = actionEl.dataset.noteId;

    if (action === 'add-on-date') {
      openNewNoteModal(actionEl.dataset.date);
      return;
    }

    if (action === 'open-date-detail') {
      openDateModal(actionEl.dataset.date);
      return;
    }

    if (action === 'lightbox') {
      openLightbox(actionEl.dataset.photoUrl, actionEl.dataset.caption || '');
      return;
    }

    if (action === 'toggle-comments') {
      const section = dom.timelineNodes.querySelector(`[data-comments-for="${CSS.escape(noteId)}"]`);
      if (section) {
        section.hidden = !section.hidden;
        if (!section.hidden) {
          state.expandedComments.add(noteId);
          section.querySelector('input')?.focus();
        } else {
          state.expandedComments.delete(noteId);
        }
        scheduleRootDraw();
      }
      return;
    }

    if (action === 'edit-note') {
      openEditNoteModal(noteId);
      return;
    }

    if (action === 'delete-note') {
      const note = state.notes.find((n) => n.id === noteId);
      if (!note) return;
      if (!window.confirm(`Hapus catatan "${note.title}" dari akar KP?`)) return;
      try {
        await api.deleteNote(noteId);
        showToast('Catatan dihapus dari akar KP.');
        await refreshFromServer();
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (action === 'react') {
      const active = getActiveMember();
      if (!active) {
        showToast('Pilih namamu dulu di kanan atas ya!');
        return;
      }
      try {
        await api.toggleReaction(noteId, actionEl.dataset.emoji, active.name);
        await refreshFromServer();
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (action === 'delete-comment') {
      try {
        await api.deleteComment(noteId, actionEl.dataset.commentId);
        await refreshFromServer();
      } catch (err) {
        showToast(err.message);
      }
    }
  });

  // Inline comment form submit
  dom.timelineNodes.addEventListener('submit', async (e) => {
    const form = e.target.closest('[data-comment-form]');
    if (!form) return;
    e.preventDefault();
    const noteId = form.dataset.commentForm;
    const input = form.querySelector('input');
    const text = input.value.trim();
    const active = getActiveMember();
    if (!text || !active) return;

    try {
      await api.addComment(noteId, active.name, text);
      input.value = '';
      state.expandedComments.add(noteId);
      await refreshFromServer();
      showToast('Balasan terkirim!');
    } catch (err) {
      showToast(err.message);
    }
  });

  // Note Modal interactions
  dom.setTodayBtn.addEventListener('click', () => {
    dom.noteDateInput.value = getTodayYMD();
  });

  dom.noteAuthorSelect.addEventListener('change', () => {
    dom.quickNewAuthorRow.hidden = dom.noteAuthorSelect.value !== '__new__';
    if (dom.noteAuthorSelect.value === '__new__') {
      dom.quickNewAuthorName.focus();
    }
  });

  dom.categoryPicker.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick-category]');
    if (!btn) return;
    state.selectedFormCategory = btn.dataset.pickCategory;
    renderNoteModalPickers();
  });

  dom.moodPicker.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick-mood]');
    if (!btn) return;
    state.selectedFormMood = btn.dataset.pickMood;
    renderNoteModalPickers();
  });

  dom.triggerPhotoUploadBtn.addEventListener('click', () => dom.notePhotoInput.click());

  dom.notePhotoInput.addEventListener('change', async () => {
    const files = Array.from(dom.notePhotoInput.files || []);
    if (files.length === 0) return;
    const remainingSlots = Math.max(0, 10 - state.pendingNotePhotosAdd.length);
    if (files.length > remainingSlots) {
      showToast(`Maksimal 10 foto baru sekali simpan (dipilih ${remainingSlots} pertama).`);
    }
    for (const file of files.slice(0, remainingSlots)) {
      try {
        const compressed = await compressImageFile(file);
        state.pendingNotePhotosAdd.push(compressed);
      } catch (err) {
        showToast(err.message);
      }
    }
    dom.notePhotoInput.value = '';
    renderNotePhotosPreviewGrid();
  });

  dom.notePhotosPreviewGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-note-remove-url], [data-note-remove-idx]');
    if (!btn) return;
    if (btn.dataset.noteRemoveUrl) {
      state.pendingNotePhotosRemove.push(btn.dataset.noteRemoveUrl);
    } else if (btn.dataset.noteRemoveIdx !== undefined) {
      const idx = Number(btn.dataset.noteRemoveIdx);
      if (!Number.isNaN(idx)) state.pendingNotePhotosAdd.splice(idx, 1);
    }
    renderNotePhotosPreviewGrid();
  });

  dom.noteForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    dom.saveNoteSubmitBtn.disabled = true;
    const origText = dom.saveNoteSubmitBtn.textContent;
    dom.saveNoteSubmitBtn.textContent = 'Menyimpan...';

    try {
      let authorId = dom.noteAuthorSelect.value;
      if (authorId === '__new__') {
        const newName = dom.quickNewAuthorName.value.trim();
        if (!newName) throw new Error('Nama teman baru wajib diisi.');
        const createdMember = await api.addMember({
          name: newName,
          role: dom.quickNewAuthorRole.value.trim() || 'Anggota KP'
        });
        authorId = createdMember.id;
        setActiveMember(createdMember.id, false);
      }

      const payload = {
        date: dom.noteDateInput.value,
        authorId,
        title: dom.noteTitleInput.value.trim(),
        content: dom.noteContentInput.value.trim(),
        category: state.selectedFormCategory,
        mood: state.selectedFormMood,
        linkUrl: dom.noteLinkUrlInput.value.trim(),
        linkLabel: dom.noteLinkLabelInput.value.trim(),
        addPhotos: state.pendingNotePhotosAdd,
        removePhotoUrls: state.pendingNotePhotosRemove
      };

      const editId = dom.noteEditId.value;
      let savedId = editId;
      if (editId) {
        await api.updateNote(editId, payload);
        showToast('Catatan berhasil diperbarui!');
      } else {
        const res = await api.createNote(payload);
        savedId = res.note.id;
        state.newlyCreatedId = savedId;
        showToast('Catatan baru tumbuh di akar KP!');
      }

      closeModal(dom.noteModalBackdrop);
      await refreshFromServer();

      // Scroll smoothly to newly added/updated note
      if (savedId) {
        setTimeout(() => {
          const card = dom.timelineNodes.querySelector(`[data-note-id="${CSS.escape(savedId)}"]`);
          if (card) {
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          setTimeout(() => {
            state.newlyCreatedId = '';
          }, 1700);
        }, 100);
      }
    } catch (err) {
      showToast(err.message);
    } finally {
      dom.saveNoteSubmitBtn.disabled = false;
      dom.saveNoteSubmitBtn.textContent = origText;
    }
  });

  // Member Modal
  dom.memberColorSwatches.addEventListener('click', (e) => {
    const sw = e.target.closest('[data-pick-color]');
    if (!sw) return;
    state.selectedMemberColor = sw.dataset.pickColor;
    dom.memberColorSwatches.querySelectorAll('.color-swatch').forEach((el) => {
      el.classList.toggle('selected', el.dataset.pickColor === state.selectedMemberColor);
    });
  });

  dom.memberForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const created = await api.addMember({
        name: dom.memberNameInput.value.trim(),
        role: dom.memberRoleInput.value.trim() || 'Anggota KP',
        color: state.selectedMemberColor
      });
      closeModal(dom.memberModalBackdrop);
      await refreshFromServer();
      setActiveMember(created.id, true);
    } catch (err) {
      showToast(err.message);
    }
  });

  // Group Modal
  dom.groupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api.updateGroup({
        name: dom.groupNameInput.value.trim(),
        company: dom.groupCompanyInput.value.trim(),
        division: dom.groupDivisionInput.value.trim(),
        period: dom.groupPeriodInput.value.trim(),
        startDate: dom.groupStartDateInput.value,
        description: dom.groupDescInput.value.trim()
      });
      closeModal(dom.groupModalBackdrop);
      await refreshFromServer();
      showToast('Info kelompok KP disimpan!');
    } catch (err) {
      showToast(err.message);
    }
  });

  dom.clearAllNotesBtn.addEventListener('click', async () => {
    if (!window.confirm('Kosongkan semua catatan contoh agar kelompokmu bisa mulai dari awal?')) return;
    try {
      await api.resetEmpty();
      closeModal(dom.groupModalBackdrop);
      await refreshFromServer();
      showToast('Jurnal dikosongkan. Siap diisi kelompokmu!');
    } catch (err) {
      showToast(err.message);
    }
  });

  dom.restoreDemoBtn.addEventListener('click', async () => {
    if (!window.confirm('Muat ulang data contoh awal? Data saat ini akan diganti.')) return;
    try {
      await api.resetDemo();
      closeModal(dom.groupModalBackdrop);
      await refreshFromServer();
      showToast('Data contoh berhasil dimuat ulang.');
    } catch (err) {
      showToast(err.message);
    }
  });

  // Share Modal Copy
  dom.copyShareUrlBtn.addEventListener('click', async () => {
    const url = dom.shareUrlInput.value;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Link jurnal berhasil disalin! Kirim ke temanmu ya.');
    } catch {
      dom.shareUrlInput.select();
      document.execCommand('copy');
      showToast('Link jurnal disalin!');
    }
  });

  // Date Knot Detail Modal interactions
  dom.dateDetailPhotoWrap.addEventListener('click', () => {
    const src = dom.dateDetailPhotoImg.src;
    if (src) openLightbox(src, formatDateIndonesian(state.activeDateDetail));
  });

  dom.dateHighlightGalleryGrid.addEventListener('click', (e) => {
    const thumb = e.target.closest('[data-highlight-url]');
    if (!thumb) return;
    openLightbox(thumb.dataset.highlightUrl, thumb.dataset.highlightCaption || '');
  });

  dom.dateGalleryGrid.addEventListener('click', (e) => {
    const thumb = e.target.closest('[data-gallery-url]');
    if (!thumb) return;
    openLightbox(thumb.dataset.galleryUrl, thumb.dataset.galleryCaption || '');
  });

  dom.dateAddNoteBtn.addEventListener('click', () => {
    const dateYmd = state.activeDateDetail;
    closeModal(dom.dateModalBackdrop);
    openNewNoteModal(dateYmd);
  });

  dom.openDateEditBtn.addEventListener('click', () => toggleDateEditMode(true));
  dom.cancelDateEditBtn.addEventListener('click', () => toggleDateEditMode(false));

  dom.triggerDatePhotoUploadBtn.addEventListener('click', () => dom.datePhotoInput.click());

  dom.datePhotoInput.addEventListener('change', async () => {
    const files = Array.from(dom.datePhotoInput.files || []);
    if (files.length === 0) return;
    const remainingSlots = Math.max(0, 10 - state.pendingDatePhotosAdd.length);
    if (files.length > remainingSlots) {
      showToast(`Maksimal 10 foto baru sekali simpan (dipilih ${remainingSlots} pertama).`);
    }
    const batch = files.slice(0, remainingSlots);
    for (const file of batch) {
      try {
        const compressed = await compressImageFile(file);
        state.pendingDatePhotosAdd.push(compressed);
      } catch (err) {
        showToast(err.message);
      }
    }
    dom.datePhotoInput.value = '';
    renderDatePhotosPreviewGrid();
  });

  dom.datePhotosPreviewGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-existing-url], [data-remove-new-idx]');
    if (!btn) return;
    if (btn.dataset.removeExistingUrl) {
      state.pendingDatePhotosRemove.push(btn.dataset.removeExistingUrl);
    } else if (btn.dataset.removeNewIdx !== undefined) {
      const idx = Number(btn.dataset.removeNewIdx);
      if (!Number.isNaN(idx)) state.pendingDatePhotosAdd.splice(idx, 1);
    }
    renderDatePhotosPreviewGrid();
  });

  dom.dateEditForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const dateYmd = state.activeDateDetail;
    if (!dateYmd) return;

    dom.saveDateHighlightBtn.disabled = true;
    const origText = dom.saveDateHighlightBtn.textContent;
    dom.saveDateHighlightBtn.textContent = 'Menyimpan...';

    try {
      const payload = {
        summary: dom.dateSummaryInput.value.trim(),
        addPhotos: state.pendingDatePhotosAdd,
        removePhotoUrls: state.pendingDatePhotosRemove
      };

      await api.updateDateHighlight(dateYmd, payload);
      state.pendingDatePhotosAdd = [];
      state.pendingDatePhotosRemove = [];
      await refreshFromServer();
      renderDateModalView(dateYmd);
      toggleDateEditMode(false);
      showToast('Foto & penjelasan tanggal disimpan!');
    } catch (err) {
      showToast(err.message);
    } finally {
      dom.saveDateHighlightBtn.disabled = false;
      dom.saveDateHighlightBtn.textContent = origText;
    }
  });

  // Close modals via button / backdrop / Escape
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.closeModal);
      if (target) closeModal(target);
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  dom.lightboxCloseBtn.addEventListener('click', () => closeModal(dom.lightboxBackdrop));
  dom.lightboxBackdrop.addEventListener('click', (e) => {
    if (e.target === dom.lightboxBackdrop) closeModal(dom.lightboxBackdrop);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop, .lightbox-backdrop').forEach((el) => {
        if (!el.hidden) closeModal(el);
      });
    }
  });

  // Keep SVG root synced on resize, font load, and container mutations
  window.addEventListener('resize', scheduleRootDraw);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(scheduleRootDraw);
  }
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => scheduleRootDraw());
    ro.observe(dom.timelineStage);
  }
}

async function init() {
  bindEvents();
  await refreshFromServer(false);

  connectLiveEvents({
    onSync: (msg, fresh) => {
      if (isTypingInTimeline()) return;
      if (fresh) {
        applyFreshState(fresh);
        showSyncToast(msg.action);
      } else {
        refreshFromServer(true, msg.action);
      }
    },
    onConnectionChange: (connected, storageMode) => {
      dom.syncPill.classList.toggle('offline', !connected);
      dom.syncPill.querySelector('.sync-label').textContent = connected
        ? (storageMode === 'github' ? 'GitHub Sync' : 'Lokal')
        : 'Menyambung...';
    }
  });

  const manualSync = async () => {
    await refreshFromServer();
    showToast('Jurnal disinkronkan ulang.');
  };
  dom.syncPill.addEventListener('click', manualSync);
  dom.syncPill.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      manualSync();
    }
  });
}

init();
