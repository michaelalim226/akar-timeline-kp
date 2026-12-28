const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));
app.use(express.static(PUBLIC_DIR));

function createId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
}

function getDefaultStore() {
  const now = new Date().toISOString();
  return {
    group: {
      name: 'KP Kelompok 4 — Nusantara Digital',
      company: 'PT Nusantara Digital Studio',
      division: 'Divisi Produk & Rekayasa Web',
      period: 'Desember 2026 – Februari 2027',
      startDate: '2026-12-14',
      description:
        'Jurnal akar kegiatan harian Kerja Praktik kami. Setiap tanggal dan progres tim terjalin menurun seperti akar yang terus tumbuh.'
    },
    members: [
      {
        id: 'mem_raka',
        name: 'Raka Pratama',
        role: 'Backend & API',
        color: '#B85636',
        initials: 'RP',
        joinedAt: '2026-12-14T08:00:00.000Z'
      },
      {
        id: 'mem_nadya',
        name: 'Nadya Kusuma',
        role: 'UI/UX & Frontend',
        color: '#56724B',
        initials: 'NK',
        joinedAt: '2026-12-14T08:00:00.000Z'
      },
      {
        id: 'mem_dimas',
        name: 'Dimas Saputra',
        role: 'Data & QA',
        color: '#B5802A',
        initials: 'DS',
        joinedAt: '2026-12-14T08:00:00.000Z'
      },
      {
        id: 'mem_sinta',
        name: 'Sinta Maharani',
        role: 'Analis & Laporan',
        color: '#7A5440',
        initials: 'SM',
        joinedAt: '2026-12-14T08:00:00.000Z'
      }
    ],
    notes: [
      {
        id: 'note_1',
        date: '2026-12-14',
        title: 'Hari Pertama KP: Onboarding & Setup Workspace Tim',
        content:
          'Kenalan dengan mentor lapangan (Kak Farhan) dan tim produk. Kami langsung setup repository Git bersama, akses staging server, serta menyepakati ritme standup singkat tiap pagi jam 09.00 WIB.\n\nTarget minggu pertama: pahami arsitektur aplikasi internal dan alur pencatatan operasional.',
        authorId: 'mem_raka',
        category: 'Rapat',
        mood: 'semangat',
        linkUrl: '',
        linkLabel: '',
        photoUrl: '',
        reactions: {
          '🔥': ['Nadya Kusuma', 'Dimas Saputra'],
          '🙌': ['Sinta Maharani']
        },
        comments: [
          {
            id: 'cmt_1',
            authorName: 'Nadya Kusuma',
            text: 'Mentornya asik banget, penjelasannya terstruktur rapi!',
            createdAt: '2026-12-14T10:15:00.000Z'
          }
        ],
        createdAt: '2026-12-14T09:30:00.000Z',
        updatedAt: '2026-12-14T09:30:00.000Z'
      },
      {
        id: 'note_2',
        date: '2026-12-14',
        title: 'Eksplorasi Design System & Audit Tampilan Lama',
        content:
          'Mengumpulkan screenshot modul lama dan mencatat pain points dari sisi pengguna internal. Mulai menyusun palet warna baru dan komponen form supaya konsisten di seluruh halaman.',
        authorId: 'mem_nadya',
        category: 'Riset',
        mood: 'produktif',
        linkUrl: 'https://www.figma.com',
        linkLabel: 'Board Audit UI KP',
        photoUrl: '',
        reactions: {
          '💡': ['Raka Pratama', 'Sinta Maharani']
        },
        comments: [],
        createdAt: '2026-12-14T14:20:00.000Z',
        updatedAt: '2026-12-14T14:20:00.000Z'
      },
      {
        id: 'note_3',
        date: '2026-12-17',
        title: 'Observasi Lapangan di Divisi Operasional & Wawancara User',
        content:
          'Turun langsung ke ruang operasional untuk melihat bagaimana staf mencatat distribusi harian. Ternyata masih banyak rekap manual di spreadsheet terpisah.\n\n• 3 bottleneck utama ditemukan di proses verifikasi\n• User butuh ringkasan harian yang cepat difilter per tanggal',
        authorId: 'mem_sinta',
        category: 'Lapangan',
        mood: 'kompak',
        linkUrl: '',
        linkLabel: '',
        photoUrl: '',
        reactions: {
          '👏': ['Raka Pratama', 'Nadya Kusuma', 'Dimas Saputra'],
          '🔥': ['Dimas Saputra']
        },
        comments: [
          {
            id: 'cmt_2',
            authorName: 'Dimas Saputra',
            text: 'Catatan wawancaranya nanti aku bantu rapihin jadi tabel kebutuhan sistem ya.',
            createdAt: '2026-12-17T16:05:00.000Z'
          }
        ],
        createdAt: '2026-12-17T15:10:00.000Z',
        updatedAt: '2026-12-17T15:10:00.000Z'
      },
      {
        id: 'note_4',
        date: '2026-12-21',
        title: 'Sprint 1: Membangun Endpoint Log Kegiatan & Skema Database',
        content:
          'Selesai merancang tabel `activity_logs`, `team_members`, dan `daily_notes`. Endpoint CRUD dasar sudah jalan di lokal lengkap dengan validasi input tanggal dan kategori kegiatan.',
        authorId: 'mem_raka',
        category: 'Project',
        mood: 'produktif',
        linkUrl: 'https://github.com',
        linkLabel: 'Pull Request #12 — API Log',
        photoUrl: '',
        reactions: {
          '🔥': ['Dimas Saputra', 'Nadya Kusuma'],
          '❤️': ['Sinta Maharani']
        },
        comments: [],
        createdAt: '2026-12-21T11:45:00.000Z',
        updatedAt: '2026-12-21T11:45:00.000Z'
      },
      {
        id: 'note_5',
        date: '2026-12-21',
        title: 'Slicing Halaman Dashboard & Filter Tanggal Interaktif',
        content:
          'Mengubah hasil wireframe menjadi komponen responsif. Menambahkan filter cepat berdasarkan anggota dan kategori, plus state kosong yang ramah ketika belum ada catatan.',
        authorId: 'mem_nadya',
        category: 'Project',
        mood: 'semangat',
        linkUrl: '',
        linkLabel: '',
        photoUrl: '',
        reactions: {
          '👏': ['Raka Pratama']
        },
        comments: [],
        createdAt: '2026-12-21T16:30:00.000Z',
        updatedAt: '2026-12-21T16:30:00.000Z'
      },
      {
        id: 'note_6',
        date: '2026-12-24',
        title: 'Debugging Sinkronisasi Data & Pengujian Skenario Batas',
        content:
          'Menemukan isu zona waktu UTC vs WIB saat pergantian hari pukul 00.00. Sudah diperbaiki dengan normalisasi tanggal lokal YYYY-MM-DD dan ditambah 14 kasus uji manual untuk filter ganda.',
        authorId: 'mem_dimas',
        category: 'Project',
        mood: 'problem_solving',
        linkUrl: '',
        linkLabel: '',
        photoUrl: '',
        reactions: {
          '💡': ['Raka Pratama'],
          '🔥': ['Sinta Maharani', 'Nadya Kusuma']
        },
        comments: [
          {
            id: 'cmt_3',
            authorName: 'Raka Pratama',
            text: 'Mantap Dim, untung ketahuan sebelum demo ke mentor!',
            createdAt: '2026-12-24T13:40:00.000Z'
          }
        ],
        createdAt: '2026-12-24T13:00:00.000Z',
        updatedAt: '2026-12-24T13:00:00.000Z'
      },
      {
        id: 'note_7',
        date: '2026-12-28',
        title: 'Demo Progres Bulanan ke Mentor & Mulai Menyusun Logbook Laporan',
        content:
          'Alhamdulillah demo alur pencatatan kegiatan harian berjalan lancar! Mentor memberi masukan untuk menambahkan ringkasan kontribusi tim dan fitur ekspor catatan supaya mempermudah penyusunan laporan akhir KP.\n\nLangkah selanjutnya:\n1. Rapikan dokumentasi API di Notion\n2. Susun Bab II & lampiran tangkapan layar aplikasi',
        authorId: 'mem_sinta',
        category: 'Presentasi',
        mood: 'kompak',
        linkUrl: 'https://notion.so',
        linkLabel: 'Notulensi Demo Mentor',
        photoUrl: '',
        reactions: {
          '🔥': ['Raka Pratama', 'Nadya Kusuma', 'Dimas Saputra'],
          '❤️': ['Nadya Kusuma']
        },
        comments: [],
        createdAt: '2026-12-28T04:15:00.000Z',
        updatedAt: '2026-12-28T04:15:00.000Z'
      }
    ]
  };
}

function normalizeStore(raw) {
  const fallback = getDefaultStore();
  if (!raw || typeof raw !== 'object') return fallback;
  return {
    group: { ...fallback.group, ...(raw.group || {}) },
    members: Array.isArray(raw.members) ? raw.members : fallback.members,
    notes: Array.isArray(raw.notes) ? raw.notes : []
  };
}

function loadStore() {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const initial = getDefaultStore();
      saveStore(initial);
      return initial;
    }
    const content = fs.readFileSync(STORE_PATH, 'utf8');
    return normalizeStore(JSON.parse(content));
  } catch (err) {
    console.error('Failed to read store, recreating default:', err);
    const fallback = getDefaultStore();
    saveStore(fallback);
    return fallback;
  }
}

function saveStore(data) {
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

let store = loadStore();

// Real-time SSE clients
const sseClients = new Set();

function broadcastUpdate(action, meta = {}) {
  const payload = JSON.stringify({
    type: 'sync',
    action,
    meta,
    timestamp: Date.now()
  });
  for (const res of sseClients) {
    try {
      res.write(`data: ${payload}\n\n`);
    } catch {
      sseClients.delete(res);
    }
  }
}

const ALLOWED_CATEGORIES = new Set([
  'Project',
  'Lapangan',
  'Laporan',
  'Rapat',
  'Riset',
  'Presentasi',
  'Lainnya'
]);

const ALLOWED_MOODS = new Set([
  'produktif',
  'semangat',
  'kompak',
  'problem_solving',
  'santai',
  'lembur'
]);

const MEMBER_COLORS = [
  '#B85636', // terracotta
  '#56724B', // sage
  '#B5802A', // ochre
  '#7A5440', // mahogany bark
  '#496A70', // deep teal slate
  '#8F4F5E', // dried rose clay
  '#6B6043', // warm olive umber
  '#9B6536'  // cinnamon soil
];

function sanitizeText(value, maxLen = 2000) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeUrl(value) {
  const v = sanitizeText(value, 500);
  if (!v) return '';
  if (/^https?:\/\//i.test(v)) return v;
  return `https://${v}`;
}

function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function savePhotoFromDataUrl(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return '';
  // Already a local upload path
  if (dataUrl.startsWith('/uploads/')) return dataUrl;
  const match = dataUrl.match(/^data:(image\/(png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) {
    throw new Error('Format gambar tidak didukung. Gunakan JPG, PNG, WEBP, atau GIF.');
  }
  const ext = match[2] === 'jpeg' ? 'jpg' : match[2];
  const buffer = Buffer.from(match[3].replace(/\s/g, ''), 'base64');
  if (buffer.length > 5 * 1024 * 1024) {
    throw new Error('Ukuran foto maksimal 5 MB.');
  }
  const filename = `kp_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
  return `/uploads/${filename}`;
}

// SSE endpoint
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  res.write(`data: ${JSON.stringify({ type: 'connected', timestamp: Date.now() })}\n\n`);
  sseClients.add(res);

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(heartbeat);
      sseClients.delete(res);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    sseClients.delete(res);
  });
});

// State endpoint
app.get('/api/state', (req, res) => {
  res.json({
    ...store,
    serverTime: new Date().toISOString()
  });
});

// Update group info
app.put('/api/group', (req, res) => {
  const name = sanitizeText(req.body.name, 120);
  if (!name) {
    return res.status(400).json({ error: 'Nama grup KP tidak boleh kosong.' });
  }
  store.group = {
    name,
    company: sanitizeText(req.body.company, 120),
    division: sanitizeText(req.body.division, 120),
    period: sanitizeText(req.body.period, 80),
    startDate: /^\d{4}-\d{2}-\d{2}$/.test(req.body.startDate || '')
      ? req.body.startDate
      : store.group.startDate,
    description: sanitizeText(req.body.description, 400)
  };
  saveStore(store);
  broadcastUpdate('group_updated');
  res.json(store.group);
});

// Add or get member
app.post('/api/members', (req, res) => {
  const name = sanitizeText(req.body.name, 60);
  if (!name) {
    return res.status(400).json({ error: 'Nama anggota harus diisi.' });
  }
  const existing = store.members.find((m) => m.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    if (req.body.role) {
      existing.role = sanitizeText(req.body.role, 50);
      saveStore(store);
      broadcastUpdate('member_updated');
    }
    return res.json(existing);
  }

  const color =
    typeof req.body.color === 'string' && /^#[0-9A-Fa-f]{6}$/.test(req.body.color)
      ? req.body.color
      : MEMBER_COLORS[store.members.length % MEMBER_COLORS.length];

  const member = {
    id: createId('mem'),
    name,
    role: sanitizeText(req.body.role, 50) || 'Anggota KP',
    color,
    initials: getInitials(name),
    joinedAt: new Date().toISOString()
  };

  store.members.push(member);
  saveStore(store);
  broadcastUpdate('member_added', { memberId: member.id });
  res.status(201).json(member);
});

// Create note
app.post('/api/notes', (req, res) => {
  try {
    const date = sanitizeText(req.body.date, 10);
    const title = sanitizeText(req.body.title, 140);
    const content = sanitizeText(req.body.content, 4000);
    const authorId = sanitizeText(req.body.authorId, 60);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Tanggal kegiatan tidak valid (gunakan YYYY-MM-DD).' });
    }
    if (!title) {
      return res.status(400).json({ error: 'Judul kegiatan wajib diisi.' });
    }
    if (!content) {
      return res.status(400).json({ error: 'Isi catatan kegiatan wajib diisi.' });
    }

    let member = store.members.find((m) => m.id === authorId);
    if (!member && req.body.authorName) {
      const authorName = sanitizeText(req.body.authorName, 60);
      member = store.members.find((m) => m.name.toLowerCase() === authorName.toLowerCase());
      if (!member && authorName) {
        member = {
          id: createId('mem'),
          name: authorName,
          role: 'Anggota KP',
          color: MEMBER_COLORS[store.members.length % MEMBER_COLORS.length],
          initials: getInitials(authorName),
          joinedAt: new Date().toISOString()
        };
        store.members.push(member);
      }
    }
    if (!member) {
      return res.status(400).json({ error: 'Pilih atau isi nama penulis catatan.' });
    }

    const category = ALLOWED_CATEGORIES.has(req.body.category) ? req.body.category : 'Project';
    const mood = ALLOWED_MOODS.has(req.body.mood) ? req.body.mood : 'produktif';
    const linkUrl = req.body.linkUrl ? sanitizeUrl(req.body.linkUrl) : '';
    const linkLabel = req.body.linkLabel ? sanitizeText(req.body.linkLabel, 80) : '';
    const photoUrl = req.body.photoData ? savePhotoFromDataUrl(req.body.photoData) : '';

    const now = new Date().toISOString();
    const note = {
      id: createId('note'),
      date,
      title,
      content,
      authorId: member.id,
      category,
      mood,
      linkUrl,
      linkLabel,
      photoUrl,
      reactions: {},
      comments: [],
      createdAt: now,
      updatedAt: now
    };

    store.notes.push(note);
    saveStore(store);
    broadcastUpdate('note_created', { noteId: note.id });
    res.status(201).json({ note, member });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Gagal menyimpan catatan.' });
  }
});

// Update note
app.put('/api/notes/:id', (req, res) => {
  try {
    const note = store.notes.find((n) => n.id === req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Catatan tidak ditemukan.' });
    }

    const date = sanitizeText(req.body.date, 10);
    const title = sanitizeText(req.body.title, 140);
    const content = sanitizeText(req.body.content, 4000);

    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Format tanggal tidak valid.' });
    }
    if (title) note.title = title;
    if (content) note.content = content;
    if (date) note.date = date;
    if (req.body.authorId && store.members.some((m) => m.id === req.body.authorId)) {
      note.authorId = req.body.authorId;
    }
    if (ALLOWED_CATEGORIES.has(req.body.category)) {
      note.category = req.body.category;
    }
    if (ALLOWED_MOODS.has(req.body.mood)) {
      note.mood = req.body.mood;
    }
    if (req.body.linkUrl !== undefined) {
      note.linkUrl = req.body.linkUrl ? sanitizeUrl(req.body.linkUrl) : '';
    }
    if (req.body.linkLabel !== undefined) {
      note.linkLabel = sanitizeText(req.body.linkLabel, 80);
    }
    if (req.body.removePhoto === true) {
      note.photoUrl = '';
    } else if (req.body.photoData) {
      note.photoUrl = savePhotoFromDataUrl(req.body.photoData);
    }

    note.updatedAt = new Date().toISOString();
    saveStore(store);
    broadcastUpdate('note_updated', { noteId: note.id });
    res.json(note);
  } catch (err) {
    res.status(400).json({ error: err.message || 'Gagal memperbarui catatan.' });
  }
});

// Delete note
app.delete('/api/notes/:id', (req, res) => {
  const idx = store.notes.findIndex((n) => n.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Catatan tidak ditemukan.' });
  }
  const [removed] = store.notes.splice(idx, 1);
  saveStore(store);
  broadcastUpdate('note_deleted', { noteId: removed.id });
  res.json({ ok: true, id: removed.id });
});

// Toggle reaction
app.post('/api/notes/:id/react', (req, res) => {
  const note = store.notes.find((n) => n.id === req.params.id);
  if (!note) {
    return res.status(404).json({ error: 'Catatan tidak ditemukan.' });
  }
  const emoji = sanitizeText(req.body.emoji, 12);
  const memberName = sanitizeText(req.body.memberName, 60);
  if (!emoji || !memberName) {
    return res.status(400).json({ error: 'Emoji dan nama anggota diperlukan.' });
  }

  if (!note.reactions || typeof note.reactions !== 'object') {
    note.reactions = {};
  }
  const list = Array.isArray(note.reactions[emoji]) ? note.reactions[emoji] : [];
  const existingIdx = list.findIndex((n) => n.toLowerCase() === memberName.toLowerCase());
  if (existingIdx >= 0) {
    list.splice(existingIdx, 1);
  } else {
    list.push(memberName);
  }

  if (list.length === 0) {
    delete note.reactions[emoji];
  } else {
    note.reactions[emoji] = list;
  }

  saveStore(store);
  broadcastUpdate('reaction_updated', { noteId: note.id });
  res.json(note.reactions);
});

// Add comment
app.post('/api/notes/:id/comments', (req, res) => {
  const note = store.notes.find((n) => n.id === req.params.id);
  if (!note) {
    return res.status(404).json({ error: 'Catatan tidak ditemukan.' });
  }
  const authorName = sanitizeText(req.body.authorName, 60);
  const text = sanitizeText(req.body.text, 500);
  if (!authorName || !text) {
    return res.status(400).json({ error: 'Nama dan isi balasan tidak boleh kosong.' });
  }

  if (!Array.isArray(note.comments)) note.comments = [];
  const comment = {
    id: createId('cmt'),
    authorName,
    text,
    createdAt: new Date().toISOString()
  };
  note.comments.push(comment);
  saveStore(store);
  broadcastUpdate('comment_added', { noteId: note.id });
  res.status(201).json(comment);
});

// Delete comment
app.delete('/api/notes/:id/comments/:commentId', (req, res) => {
  const note = store.notes.find((n) => n.id === req.params.id);
  if (!note || !Array.isArray(note.comments)) {
    return res.status(404).json({ error: 'Komentar tidak ditemukan.' });
  }
  const idx = note.comments.findIndex((c) => c.id === req.params.commentId);
  if (idx === -1) {
    return res.status(404).json({ error: 'Komentar tidak ditemukan.' });
  }
  note.comments.splice(idx, 1);
  saveStore(store);
  broadcastUpdate('comment_deleted', { noteId: note.id });
  res.json({ ok: true });
});

// Reset to empty journal for fresh real group
app.post('/api/reset-empty', (req, res) => {
  store = {
    group: { ...store.group },
    members: [...store.members],
    notes: []
  };
  saveStore(store);
  broadcastUpdate('reset_empty');
  res.json(store);
});

// Restore starter demo data
app.post('/api/reset-demo', (req, res) => {
  store = getDefaultStore();
  saveStore(store);
  broadcastUpdate('reset_demo');
  res.json(store);
});

// Fallback to index.html for SPA routes
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
  }
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Akar KP server berjalan di http://${HOST}:${PORT}`);
});
