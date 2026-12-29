export const CATEGORIES = [
  { id: 'Project', label: 'Project', icon: '⚒️', cls: 'cat-project' },
  { id: 'Lapangan', label: 'Lapangan', icon: '🧭', cls: 'cat-lapangan' },
  { id: 'Laporan', label: 'Laporan', icon: '📝', cls: 'cat-laporan' },
  { id: 'Rapat', label: 'Rapat', icon: '🗣️', cls: 'cat-rapat' },
  { id: 'Riset', label: 'Riset', icon: '🔍', cls: 'cat-riset' },
  { id: 'Presentasi', label: 'Presentasi', icon: '🎯', cls: 'cat-presentasi' },
  { id: 'Lainnya', label: 'Lainnya', icon: '🌿', cls: 'cat-lainnya' }
];

export const MOODS = [
  { id: 'produktif', label: 'Produktif', emoji: '🔥' },
  { id: 'semangat', label: 'Semangat', emoji: '🌱' },
  { id: 'kompak', label: 'Kompak', emoji: '🤝' },
  { id: 'problem_solving', label: 'Problem Solving', emoji: '🧩' },
  { id: 'santai', label: 'Mengalir', emoji: '☕' },
  { id: 'lembur', label: 'Ngebut / Lembur', emoji: '🌙' }
];

export const QUICK_REACTIONS = ['👍', '🔥', '💡', '👏', '❤️', '🙌'];

export const MEMBER_COLOR_SWATCHES = [
  '#B85636',
  '#56724B',
  '#B5802A',
  '#7A5440',
  '#496A70',
  '#8F4F5E',
  '#6B6043',
  '#9B6536'
];

const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember'
];

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getTodayYMD() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseYMD(ymd) {
  const [y, m, d] = (ymd || '').split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function formatDateIndonesian(ymd) {
  const dt = parseYMD(ymd);
  if (!dt) return ymd || '-';
  const dayName = DAY_NAMES[dt.getDay()];
  const day = dt.getDate();
  const month = MONTH_NAMES[dt.getMonth()];
  const year = dt.getFullYear();
  return `${dayName}, ${day} ${month} ${year}`;
}

export function formatShortDateIndonesian(ymd) {
  const dt = parseYMD(ymd);
  if (!dt) return ymd || '-';
  return `${dt.getDate()} ${MONTH_NAMES[dt.getMonth()].slice(0, 3)} ${dt.getFullYear()}`;
}

export function calculateKpDay(startDateYmd, targetYmd) {
  const s = parseYMD(startDateYmd);
  const t = parseYMD(targetYmd);
  if (!s || !t) return null;
  const diffDays = Math.round((t - s) / (1000 * 60 * 60 * 24)) + 1;
  return diffDays;
}

export function formatTimeShort(isoString) {
  if (!isoString) return '';
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return '';
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function getCategoryMeta(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function getMoodMeta(id) {
  return MOODS.find((m) => m.id === id) || MOODS[0];
}

export function groupNotesByDate(notes, order = 'asc') {
  const map = new Map();
  for (const note of notes) {
    if (!map.has(note.date)) map.set(note.date, []);
    map.get(note.date).push(note);
  }
  const dates = Array.from(map.keys()).sort((a, b) =>
    order === 'asc' ? a.localeCompare(b) : b.localeCompare(a)
  );
  return dates.map((date) => {
    const items = map.get(date).sort((a, b) =>
      order === 'asc'
        ? (a.createdAt || '').localeCompare(b.createdAt || '')
        : (b.createdAt || '').localeCompare(a.createdAt || '')
    );
    return { date, notes: items };
  });
}

export function renderHeroStats(container, state) {
  const totalNotes = state.notes.length;
  const uniqueDays = new Set(state.notes.map((n) => n.date)).size;

  // Calculate span of KP days
  const latestDate = state.notes.reduce((acc, n) => (!acc || n.date > acc ? n.date : acc), '');
  const refDate = latestDate || getTodayYMD();
  const kpDayNum = calculateKpDay(state.group.startDate, refDate);
  const kpDayDisplay = kpDayNum && kpDayNum > 0 ? `Hari ke-${kpDayNum}` : `${uniqueDays} hari`;

  // Dominant mood
  const moodCounts = {};
  for (const n of state.notes) {
    moodCounts[n.mood] = (moodCounts[n.mood] || 0) + 1;
  }
  const topMoodId = Object.keys(moodCounts).sort((a, b) => moodCounts[b] - moodCounts[a])[0];
  const topMood = topMoodId ? getMoodMeta(topMoodId) : null;

  // Total reactions + comments
  let totalReactions = 0;
  let totalComments = 0;
  for (const n of state.notes) {
    if (n.reactions) {
      for (const arr of Object.values(n.reactions)) {
        totalReactions += arr.length;
      }
    }
    totalComments += (n.comments || []).length;
  }

  container.innerHTML = `
    <div class="stat-mini-card">
      <span class="stat-mini-label">🌿 Total Catatan</span>
      <span class="stat-mini-value">${totalNotes}</span>
      <span class="stat-mini-sub">di ${uniqueDays} tanggal KP</span>
    </div>
    <div class="stat-mini-card">
      <span class="stat-mini-label">📅 Usia KP</span>
      <span class="stat-mini-value">${escapeHtml(kpDayDisplay)}</span>
      <span class="stat-mini-sub">sejak ${escapeHtml(formatShortDateIndonesian(state.group.startDate))}</span>
    </div>
    <div class="stat-mini-card">
      <span class="stat-mini-label">🤝 Anggota Tim</span>
      <span class="stat-mini-value">${state.members.length}</span>
      <span class="stat-mini-sub">kolaborator aktif</span>
    </div>
    <div class="stat-mini-card">
      <span class="stat-mini-label">✨ Suasana & Interaksi</span>
      <span class="stat-mini-value">${topMood ? `${topMood.emoji} ${escapeHtml(topMood.label)}` : '🌱 Baru'}</span>
      <span class="stat-mini-sub">${totalReactions} reaksi · ${totalComments} balasan</span>
    </div>
  `;
}

export function renderTeamStatsDrawer(membersBarsEl, categoryDistEl, moodDistEl, state) {
  const total = state.notes.length || 1;
  const countByAuthor = new Map();
  const countByCategory = new Map();
  const countByMood = new Map();

  for (const note of state.notes) {
    countByAuthor.set(note.authorId, (countByAuthor.get(note.authorId) || 0) + 1);
    countByCategory.set(note.category, (countByCategory.get(note.category) || 0) + 1);
    countByMood.set(note.mood, (countByMood.get(note.mood) || 0) + 1);
  }

  // Member contribution bars
  const sortedMembers = [...state.members].sort(
    (a, b) => (countByAuthor.get(b.id) || 0) - (countByAuthor.get(a.id) || 0)
  );
  const maxMemberNotes = Math.max(1, ...sortedMembers.map((m) => countByAuthor.get(m.id) || 0));

  membersBarsEl.innerHTML = sortedMembers
    .map((m) => {
      const c = countByAuthor.get(m.id) || 0;
      const pct = Math.round((c / maxMemberNotes) * 100);
      return `
        <div class="member-bar-row">
          <div class="member-bar-head">
            <span class="member-bar-name">
              <span class="member-bar-dot" style="background:${escapeHtml(m.color)}"></span>
              ${escapeHtml(m.name)}
            </span>
            <span class="member-bar-count">${c} catatan</span>
          </div>
          <div class="member-bar-track">
            <div class="member-bar-fill" style="width:${c === 0 ? 0 : Math.max(10, pct)}%; background:${escapeHtml(m.color)}"></div>
          </div>
        </div>
      `;
    })
    .join('');

  // Category distribution
  const sortedCats = CATEGORIES.filter((c) => countByCategory.has(c.id)).sort(
    (a, b) => (countByCategory.get(b.id) || 0) - (countByCategory.get(a.id) || 0)
  );
  if (sortedCats.length === 0) {
    categoryDistEl.innerHTML = '<span class="stat-mini-sub">Belum ada catatan kegiatan.</span>';
  } else {
    categoryDistEl.innerHTML = sortedCats
      .map((c) => {
        const cnt = countByCategory.get(c.id) || 0;
        const pct = Math.round((cnt / total) * 100);
        return `
          <div class="dist-pill">
            <span>${c.icon} ${escapeHtml(c.label)}</span>
            <span class="dist-pill-count">${cnt} (${pct}%)</span>
          </div>
        `;
      })
      .join('');
  }

  // Mood distribution
  const sortedMoods = MOODS.filter((m) => countByMood.has(m.id)).sort(
    (a, b) => (countByMood.get(b.id) || 0) - (countByMood.get(a.id) || 0)
  );
  if (sortedMoods.length === 0) {
    moodDistEl.innerHTML = '<span class="stat-mini-sub">Belum ada suasana tercatat.</span>';
  } else {
    moodDistEl.innerHTML = sortedMoods
      .map((m) => {
        const cnt = countByMood.get(m.id) || 0;
        return `
          <div class="dist-pill">
            <span>${m.emoji} ${escapeHtml(m.label)}</span>
            <span class="dist-pill-count">${cnt}x</span>
          </div>
        `;
      })
      .join('');
  }
}

export function renderFilterChips(memberWrap, categoryWrap, state, filters) {
  const countByMember = new Map();
  const countByCat = new Map();
  for (const n of state.notes) {
    countByMember.set(n.authorId, (countByMember.get(n.authorId) || 0) + 1);
    countByCat.set(n.category, (countByCat.get(n.category) || 0) + 1);
  }

  memberWrap.innerHTML = [
    `<button type="button" class="filter-chip ${filters.memberId === 'all' ? 'active' : ''}" data-filter-member="all">
      Semua Anggota <span class="filter-chip-count">${state.notes.length}</span>
    </button>`,
    ...state.members.map((m) => {
      const cnt = countByMember.get(m.id) || 0;
      return `
        <button type="button" class="filter-chip ${filters.memberId === m.id ? 'active' : ''}" data-filter-member="${escapeHtml(m.id)}">
          <span class="member-bar-dot" style="background:${escapeHtml(m.color)}"></span>
          ${escapeHtml(m.name.split(' ')[0])}
          <span class="filter-chip-count">${cnt}</span>
        </button>
      `;
    })
  ].join('');

  categoryWrap.innerHTML = [
    `<button type="button" class="filter-chip ${filters.category === 'all' ? 'active' : ''}" data-filter-category="all">
      Semua Kategori
    </button>`,
    ...CATEGORIES.map((c) => {
      const cnt = countByCat.get(c.id) || 0;
      if (cnt === 0 && filters.category !== c.id) return '';
      return `
        <button type="button" class="filter-chip ${filters.category === c.id ? 'active' : ''}" data-filter-category="${escapeHtml(c.id)}">
          ${c.icon} ${escapeHtml(c.label)} <span class="filter-chip-count">${cnt}</span>
        </button>
      `;
    })
  ].join('');
}

export function renderTimeline(container, state, groupedDates, options) {
  const { activeMemberName, expandedComments, newlyCreatedId, hasActiveFilters } = options;
  const memberMap = new Map(state.members.map((m) => [m.id, m]));

  if (groupedDates.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🌱</div>
        <h3>${hasActiveFilters ? 'Tidak ada catatan yang cocok' : 'Akar KP masih kosong'}</h3>
        <p>${
          hasActiveFilters
            ? 'Coba ubah kata kunci pencarian, anggota, atau rentang tanggal untuk melihat catatan lainnya.'
            : 'Mulai catat kegiatan Kerja Praktik pertamamu hari ini. Setiap catatan akan bertumbuh menjadi jalinan akar tim.'
        }</p>
        ${
          hasActiveFilters
            ? `<button type="button" class="btn btn-soft" id="emptyResetFilterBtn">Reset Filter</button>`
            : `<button type="button" class="btn btn-primary" id="emptyAddFirstBtn">+ Tambah Catatan Pertama</button>`
        }
      </div>
    `;
    return;
  }

  let globalIndex = 0;
  const html = groupedDates
    .map((group) => {
      const kpDay = calculateKpDay(state.group.startDate, group.date);
      const dayBadge = kpDay && kpDay > 0 ? `Hari ke-${kpDay} KP` : formatShortDateIndonesian(group.date);
      const noteWord = group.notes.length === 1 ? '1 catatan' : `${group.notes.length} catatan`;
      const highlight = state.dateHighlights?.[group.date];
      const highlightPhotos = Array.isArray(highlight?.photos)
        ? highlight.photos.filter(Boolean)
        : (highlight?.photoUrl ? [highlight.photoUrl] : []);
      const notePhotosCount = group.notes.reduce((sum, n) => {
        const list = Array.isArray(n.photos) ? n.photos.filter(Boolean) : (n.photoUrl ? [n.photoUrl] : []);
        return sum + list.length;
      }, 0);
      const totalDatePhotos = highlightPhotos.length + notePhotosCount;
      const hasDatePhoto = totalDatePhotos > 0;
      const hasDateSummary = Boolean(highlight?.summary);
      const hasDateExtra = hasDatePhoto || hasDateSummary;
      const dateIndicatorHtml = hasDateExtra
        ? `<span class="date-knot-indicator" title="${hasDatePhoto ? `Ada ${totalDatePhotos} foto — klik untuk melihat` : 'Ada penjelasan tanggal — klik untuk melihat'}">${hasDatePhoto ? (totalDatePhotos > 1 ? `📷 ${totalDatePhotos}` : '📷') : '📝'}</span>`
        : '';

      const notesHtml = group.notes
        .map((note) => {
          const author = memberMap.get(note.authorId) || {
            name: 'Anggota Tim',
            role: 'KP',
            color: '#7A5440',
            initials: 'KP'
          };
          const cat = getCategoryMeta(note.category);
          const mood = getMoodMeta(note.mood);
          const sideClass = globalIndex % 2 === 0 ? 'side-left' : 'side-right';
          globalIndex += 1;

          const commentCount = (note.comments || []).length;
          const isCommentsOpen = expandedComments.has(note.id) || commentCount > 0;

          // Active reactions first
          const reactionEntries = Object.entries(note.reactions || {}).filter(
            ([, arr]) => Array.isArray(arr) && arr.length > 0
          );
          const reactedSet = new Set();

          const existingReactionsHtml = reactionEntries
            .map(([emoji, names]) => {
              const iReacted = names.some(
                (n) => n.toLowerCase() === (activeMemberName || '').toLowerCase()
              );
              if (iReacted) reactedSet.add(emoji);
              const titleText = `Bereaksi: ${names.join(', ')}`;
              return `
                <button
                  type="button"
                  class="reaction-pill ${iReacted ? 'reacted' : ''}"
                  data-action="react"
                  data-note-id="${escapeHtml(note.id)}"
                  data-emoji="${escapeHtml(emoji)}"
                  title="${escapeHtml(titleText)}"
                >
                  <span>${escapeHtml(emoji)}</span>
                  <span>${names.length}</span>
                </button>
              `;
            })
            .join('');

          const quickReactionsHtml = QUICK_REACTIONS.filter((em) => !reactionEntries.some(([k]) => k === em))
            .slice(0, 4)
            .map(
              (em) => `
              <button
                type="button"
                class="reaction-quick-btn"
                data-action="react"
                data-note-id="${escapeHtml(note.id)}"
                data-emoji="${escapeHtml(em)}"
                title="Beri reaksi ${em}"
              >${em}</button>
            `
            )
            .join('');

          const commentsHtml = (note.comments || [])
            .map(
              (c) => `
              <div class="comment-item">
                <div class="comment-body">
                  <strong>${escapeHtml(c.authorName)}</strong>
                  <span>${escapeHtml(c.text)}</span>
                </div>
                <button
                  type="button"
                  class="comment-del-btn"
                  data-action="delete-comment"
                  data-note-id="${escapeHtml(note.id)}"
                  data-comment-id="${escapeHtml(c.id)}"
                  title="Hapus balasan"
                >&times;</button>
              </div>
            `
            )
            .join('');

          const linkHtml = note.linkUrl
            ? `
              <a class="note-link-chip" href="${escapeHtml(note.linkUrl)}" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 20 20" width="14" height="14" fill="none">
                  <path d="M8.5 11.5l3-3M6.8 9.2L5.2 10.8a2.8 2.8 0 0 0 4 4l1.6-1.6M13.2 10.8l1.6-1.6a2.8 2.8 0 0 0-4-4L9.2 6.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                </svg>
                <span>${escapeHtml(note.linkLabel || 'Buka Lampiran')}</span>
              </a>
            `
            : '';

          const notePhotos = Array.isArray(note.photos)
            ? note.photos.filter(Boolean)
            : (note.photoUrl ? [note.photoUrl] : []);
          const photoHtml = notePhotos.length > 0
            ? `
              <div class="note-photo-wrap" data-action="lightbox" data-photo-url="${escapeHtml(notePhotos[0])}" data-caption="${escapeHtml(note.title)}">
                <img src="${escapeHtml(notePhotos[0])}" alt="${escapeHtml(note.title)}" loading="lazy" />
              </div>
              ${
                notePhotos.length > 1
                  ? `<div class="note-photo-gallery-grid">
                      ${notePhotos
                        .map(
                          (url, idx) => `
                          <button type="button" class="date-gallery-thumb" data-action="lightbox" data-photo-url="${escapeHtml(url)}" data-caption="${escapeHtml(note.title)} (${idx + 1}/${notePhotos.length})">
                            <img src="${escapeHtml(url)}" alt="${escapeHtml(note.title)} ${idx + 1}" loading="lazy" />
                          </button>
                        `
                        )
                        .join('')}
                    </div>`
                  : ''
              }
            `
            : '';

          return `
            <div class="note-branch-row ${sideClass}">
              <article class="note-card ${note.id === newlyCreatedId ? 'just-created' : ''}" data-note-id="${escapeHtml(note.id)}">
                <span class="root-anchor" aria-hidden="true"></span>
                <div class="note-card-accent" style="background:${escapeHtml(author.color)}"></div>

                <div class="note-card-header">
                  <div class="note-author-block">
                    <span class="avatar-dot" style="background:${escapeHtml(author.color)}">${escapeHtml(author.initials)}</span>
                    <div class="note-author-info">
                      <span class="note-author-name">${escapeHtml(author.name)}</span>
                      <span class="note-author-sub">${escapeHtml(author.role)} · ${escapeHtml(formatTimeShort(note.createdAt))}</span>
                    </div>
                  </div>

                  <div class="note-badges">
                    <span class="badge-pill ${cat.cls}">${cat.icon} ${escapeHtml(cat.label)}</span>
                    <span class="badge-pill mood-badge">${mood.emoji} ${escapeHtml(mood.label)}</span>
                  </div>
                </div>

                <h3 class="note-title">${escapeHtml(note.title)}</h3>
                <p class="note-content">${escapeHtml(note.content)}</p>

                ${linkHtml}
                ${photoHtml}

                <div class="note-footer">
                  <div class="reactions-bar">
                    ${existingReactionsHtml}
                    <div class="reaction-quick-group">
                      ${quickReactionsHtml}
                    </div>
                  </div>

                  <div class="card-actions-group">
                    <button
                      type="button"
                      class="card-action-btn"
                      data-action="toggle-comments"
                      data-note-id="${escapeHtml(note.id)}"
                    >
                      💬 ${commentCount > 0 ? commentCount : 'Balas'}
                    </button>
                    <button
                      type="button"
                      class="card-action-btn"
                      data-action="edit-note"
                      data-note-id="${escapeHtml(note.id)}"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      class="card-action-btn danger"
                      data-action="delete-note"
                      data-note-id="${escapeHtml(note.id)}"
                    >
                      Hapus
                    </button>
                  </div>
                </div>

                <div class="comments-section" data-comments-for="${escapeHtml(note.id)}" ${isCommentsOpen ? '' : 'hidden'}>
                  ${commentsHtml}
                  <form class="comment-form" data-comment-form="${escapeHtml(note.id)}">
                    <input
                      type="text"
                      placeholder="Tulis balasan sebagai ${escapeHtml(activeMemberName || 'Anggota')}..."
                      maxlength="500"
                      required
                    />
                    <button type="submit">Kirim</button>
                  </form>
                </div>
              </article>
            </div>
          `;
        })
        .join('');

      return `
        <div class="date-knot-group" data-date="${escapeHtml(group.date)}">
          <div class="date-knot-row">
            <div class="date-knot-pill ${hasDateExtra ? 'has-highlight' : ''}">
              <button
                type="button"
                class="date-knot-trigger"
                data-action="open-date-detail"
                data-date="${escapeHtml(group.date)}"
                title="Klik untuk lihat ringkasan & foto tanggal ${escapeHtml(formatDateIndonesian(group.date))}"
              >
                <span class="knot-seed" aria-hidden="true"></span>
                <span class="date-knot-text">${escapeHtml(formatDateIndonesian(group.date))}</span>
                <span class="date-knot-day">${escapeHtml(dayBadge)}</span>
                <span class="date-knot-count">· ${noteWord}</span>
                ${dateIndicatorHtml}
              </button>
              <button
                type="button"
                class="date-quick-add"
                data-action="add-on-date"
                data-date="${escapeHtml(group.date)}"
                title="Tambah catatan di tanggal ${escapeHtml(formatDateIndonesian(group.date))}"
              >+</button>
            </div>
          </div>

          <div class="date-notes-list">
            ${notesHtml}
          </div>
        </div>
      `;
    })
    .join('');

  container.innerHTML = html;
}

export function buildMarkdownReport(state) {
  const grouped = groupNotesByDate(state.notes, 'asc');
  const memberMap = new Map(state.members.map((m) => [m.id, m]));
  const lines = [];

  lines.push(`# ${state.group.name}`);
  if (state.group.company || state.group.division) {
    lines.push(`**Lokasi KP:** ${[state.group.company, state.group.division].filter(Boolean).join(' — ')}`);
  }
  if (state.group.period) {
    lines.push(`**Periode:** ${state.group.period}`);
  }
  lines.push(`**Daftar Anggota:** ${state.members.map((m) => `${m.name} (${m.role})`).join(', ')}`);
  lines.push('');
  lines.push('---');
  lines.push('');

  for (const group of grouped) {
    const kpDay = calculateKpDay(state.group.startDate, group.date);
    const dayLabel = kpDay && kpDay > 0 ? ` (Hari ke-${kpDay} KP)` : '';
    lines.push(`## ${formatDateIndonesian(group.date)}${dayLabel}`);
    const highlight = state.dateHighlights?.[group.date];
    if (highlight?.summary) {
      lines.push('');
      lines.push(`> ${highlight.summary.replace(/\n/g, '\n> ')}`);
    }
    lines.push('');
    for (const note of group.notes) {
      const author = memberMap.get(note.authorId);
      const mood = getMoodMeta(note.mood);
      lines.push(`### ${note.title}`);
      lines.push(
        `- **Penulis:** ${author ? author.name : 'Anggota'} | **Kategori:** ${note.category} | **Mood:** ${mood.emoji} ${mood.label}`
      );
      lines.push('');
      lines.push(note.content);
      if (note.linkUrl) {
        lines.push('');
        lines.push(`Lampiran: [${note.linkLabel || note.linkUrl}](${note.linkUrl})`);
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}
