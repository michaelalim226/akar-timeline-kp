const express = require('express');
const path = require('path');
const crypto = require('crypto');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');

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

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function createId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
}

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

async function savePhotoFromDataUrl(storage, dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return '';
  if (dataUrl.startsWith('/uploads/')) return dataUrl;
  const match = dataUrl.match(/^data:(image\/(png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) {
    throw new HttpError(400, 'Format gambar tidak didukung. Gunakan JPG, PNG, WEBP, atau GIF.');
  }
  const ext = match[2] === 'jpeg' ? 'jpg' : match[2];
  const buffer = Buffer.from(match[3].replace(/\s/g, ''), 'base64');
  if (buffer.length > 5 * 1024 * 1024) {
    throw new HttpError(400, 'Ukuran foto maksimal 5 MB.');
  }
  return storage.savePhoto(buffer, ext);
}

function getStoredPhotos(item) {
  if (!item || typeof item !== 'object') return [];
  if (Array.isArray(item.photos)) return item.photos.filter((u) => typeof u === 'string' && u);
  return item.photoUrl ? [item.photoUrl] : [];
}

async function uploadPhotoBatch(storage, body) {
  const incomingDataUrls = [];
  if (Array.isArray(body.addPhotos)) {
    for (const item of body.addPhotos) {
      if (typeof item === 'string' && item) incomingDataUrls.push(item);
    }
  } else if (body.removePhoto !== true && body.photoData) {
    incomingDataUrls.push(body.photoData);
  }
  if (incomingDataUrls.length > 10) {
    throw new HttpError(400, 'Maksimal 10 foto sekaligus dalam sekali simpan.');
  }
  const uploadedUrls = [];
  for (const dataUrl of incomingDataUrls) {
    const savedUrl = await savePhotoFromDataUrl(storage, dataUrl);
    if (savedUrl) uploadedUrls.push(savedUrl);
  }
  return uploadedUrls;
}

function buildApp(storage) {
  const app = express();
  app.disable('x-powered-by');

  app.use(express.json({ limit: '10mb' }));
  if (storage.mode === 'file') {
    app.use('/uploads', express.static(storage.UPLOADS_DIR, { maxAge: '7d' }));
  }
  app.use(express.static(PUBLIC_DIR));

  const handle = (fn) => async (req, res) => {
    try {
      await fn(req, res);
    } catch (err) {
      const status = err instanceof HttpError ? err.status : 500;
      if (status === 500) console.error(err);
      res.status(status).json({ error: err.message || 'Terjadi kesalahan di server.' });
    }
  };

  // State endpoint
  app.get('/api/state', handle(async (req, res) => {
    const store = await storage.readStore();
    res.json({
      ...store,
      serverTime: new Date().toISOString(),
      storageMode: storage.mode
    });
  }));

  // Photo delivery (GitHub mode; file mode dilayani express.static)
  app.get('/uploads/:filename', handle(async (req, res) => {
    const photo = await storage.readPhoto(req.params.filename);
    if (!photo) {
      return res.status(404).json({ error: 'Foto tidak ditemukan.' });
    }
    res.set('Content-Type', photo.contentType);
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(photo.buffer);
  }));

  // Update group info
  app.put('/api/group', handle(async (req, res) => {
    const name = sanitizeText(req.body.name, 120);
    if (!name) {
      throw new HttpError(400, 'Nama grup KP tidak boleh kosong.');
    }
    const group = await storage.mutate((store) => {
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
      return store.group;
    }, 'perbarui info kelompok');
    res.json(group);
  }));

  // Add or get member
  app.post('/api/members', handle(async (req, res) => {
    const name = sanitizeText(req.body.name, 60);
    if (!name) {
      throw new HttpError(400, 'Nama anggota harus diisi.');
    }
    const role = sanitizeText(req.body.role, 50);
    const color =
      typeof req.body.color === 'string' && /^#[0-9A-Fa-f]{6}$/.test(req.body.color)
        ? req.body.color
        : null;
    const newMember = {
      id: createId('mem'),
      name,
      role: role || 'Anggota KP',
      initials: getInitials(name),
      joinedAt: new Date().toISOString()
    };
    const { member, created } = await storage.mutate((store) => {
      const existing = store.members.find((m) => m.name.toLowerCase() === name.toLowerCase());
      if (existing) {
        if (role) existing.role = role;
        return { member: existing, created: false };
      }
      const member = {
        ...newMember,
        color: color || MEMBER_COLORS[store.members.length % MEMBER_COLORS.length]
      };
      store.members.push(member);
      return { member, created: true };
    }, `anggota ${name}`);
    res.status(created ? 201 : 200).json(member);
  }));

  // Create note
  app.post('/api/notes', handle(async (req, res) => {
    const date = sanitizeText(req.body.date, 10);
    const title = sanitizeText(req.body.title, 140);
    const content = sanitizeText(req.body.content, 4000);
    const authorId = sanitizeText(req.body.authorId, 60);
    const authorName = sanitizeText(req.body.authorName, 60);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new HttpError(400, 'Tanggal kegiatan tidak valid (gunakan YYYY-MM-DD).');
    }
    if (!title) {
      throw new HttpError(400, 'Judul kegiatan wajib diisi.');
    }
    if (!content) {
      throw new HttpError(400, 'Isi catatan kegiatan wajib diisi.');
    }

    const category = ALLOWED_CATEGORIES.has(req.body.category) ? req.body.category : 'Project';
    const mood = ALLOWED_MOODS.has(req.body.mood) ? req.body.mood : 'produktif';
    const linkUrl = req.body.linkUrl ? sanitizeUrl(req.body.linkUrl) : '';
    const linkLabel = req.body.linkLabel ? sanitizeText(req.body.linkLabel, 80) : '';
    const uploadedPhotos = await uploadPhotoBatch(storage, req.body);

    const noteId = createId('note');
    const fallbackMemberId = createId('mem');
    const now = new Date().toISOString();

    const result = await storage.mutate((store) => {
      let member = store.members.find((m) => m.id === authorId);
      if (!member && authorName) {
        member = store.members.find((m) => m.name.toLowerCase() === authorName.toLowerCase());
        if (!member) {
          member = {
            id: fallbackMemberId,
            name: authorName,
            role: 'Anggota KP',
            color: MEMBER_COLORS[store.members.length % MEMBER_COLORS.length],
            initials: getInitials(authorName),
            joinedAt: now
          };
          store.members.push(member);
        }
      }
      if (!member) {
        throw new HttpError(400, 'Pilih atau isi nama penulis catatan.');
      }
      const note = {
        id: noteId,
        date,
        title,
        content,
        authorId: member.id,
        category,
        mood,
        linkUrl,
        linkLabel,
        photos: uploadedPhotos,
        photoUrl: uploadedPhotos[0] || '',
        reactions: {},
        comments: [],
        createdAt: now,
        updatedAt: now
      };
      store.notes.push(note);
      return { note, member };
    }, `catatan "${title.slice(0, 60)}"`);
    res.status(201).json(result);
  }));

  // Update note
  app.put('/api/notes/:id', handle(async (req, res) => {
    const date = sanitizeText(req.body.date, 10);
    const title = sanitizeText(req.body.title, 140);
    const content = sanitizeText(req.body.content, 4000);
    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new HttpError(400, 'Format tanggal tidak valid.');
    }
    const removeUrls = new Set(
      Array.isArray(req.body.removePhotoUrls)
        ? req.body.removePhotoUrls.filter((u) => typeof u === 'string' && u.startsWith('/uploads/'))
        : []
    );
    const uploadedPhotos = await uploadPhotoBatch(storage, req.body);
    const note = await storage.mutate((store) => {
      const note = store.notes.find((n) => n.id === req.params.id);
      if (!note) {
        throw new HttpError(404, 'Catatan tidak ditemukan.');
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
      const existingPhotos = getStoredPhotos(note);
      const nextPhotos = req.body.removePhoto === true
        ? []
        : [...existingPhotos.filter((u) => !removeUrls.has(u)), ...uploadedPhotos];
      note.photos = nextPhotos;
      note.photoUrl = nextPhotos[0] || '';
      note.updatedAt = new Date().toISOString();
      return note;
    }, `perbarui catatan ${req.params.id}`);
    res.json(note);
  }));

  // Delete note
  app.delete('/api/notes/:id', handle(async (req, res) => {
    const result = await storage.mutate((store) => {
      const idx = store.notes.findIndex((n) => n.id === req.params.id);
      if (idx === -1) {
        throw new HttpError(404, 'Catatan tidak ditemukan.');
      }
      const [removed] = store.notes.splice(idx, 1);
      return { ok: true, id: removed.id };
    }, `hapus catatan ${req.params.id}`);
    res.json(result);
  }));

  // Toggle reaction
  app.post('/api/notes/:id/react', handle(async (req, res) => {
    const emoji = sanitizeText(req.body.emoji, 12);
    const memberName = sanitizeText(req.body.memberName, 60);
    if (!emoji || !memberName) {
      throw new HttpError(400, 'Emoji dan nama anggota diperlukan.');
    }
    const reactions = await storage.mutate((store) => {
      const note = store.notes.find((n) => n.id === req.params.id);
      if (!note) {
        throw new HttpError(404, 'Catatan tidak ditemukan.');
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
      return note.reactions;
    }, `reaksi ${emoji} pada ${req.params.id}`);
    res.json(reactions);
  }));

  // Add comment
  app.post('/api/notes/:id/comments', handle(async (req, res) => {
    const authorName = sanitizeText(req.body.authorName, 60);
    const text = sanitizeText(req.body.text, 500);
    if (!authorName || !text) {
      throw new HttpError(400, 'Nama dan isi balasan tidak boleh kosong.');
    }
    const comment = {
      id: createId('cmt'),
      authorName,
      text,
      createdAt: new Date().toISOString()
    };
    await storage.mutate((store) => {
      const note = store.notes.find((n) => n.id === req.params.id);
      if (!note) {
        throw new HttpError(404, 'Catatan tidak ditemukan.');
      }
      if (!Array.isArray(note.comments)) note.comments = [];
      note.comments.push(comment);
    }, `balasan pada ${req.params.id}`);
    res.status(201).json(comment);
  }));

  // Delete comment
  app.delete('/api/notes/:id/comments/:commentId', handle(async (req, res) => {
    await storage.mutate((store) => {
      const note = store.notes.find((n) => n.id === req.params.id);
      if (!note || !Array.isArray(note.comments)) {
        throw new HttpError(404, 'Komentar tidak ditemukan.');
      }
      const idx = note.comments.findIndex((c) => c.id === req.params.commentId);
      if (idx === -1) {
        throw new HttpError(404, 'Komentar tidak ditemukan.');
      }
      note.comments.splice(idx, 1);
    }, `hapus balasan ${req.params.commentId}`);
    res.json({ ok: true });
  }));

  // Update date knot highlight (summary + multiple photos for a specific date)
  app.put('/api/dates/:date', handle(async (req, res) => {
    const date = sanitizeText(req.params.date, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new HttpError(400, 'Format tanggal tidak valid (gunakan YYYY-MM-DD).');
    }
    const summary = req.body.summary !== undefined ? sanitizeText(req.body.summary, 1000) : undefined;
    const removeUrls = new Set(
      Array.isArray(req.body.removePhotoUrls)
        ? req.body.removePhotoUrls.filter((u) => typeof u === 'string' && u.startsWith('/uploads/'))
        : []
    );

    // Upload any new photos (supports array addPhotos or legacy single photoData)
    const incomingDataUrls = [];
    if (Array.isArray(req.body.addPhotos)) {
      for (const item of req.body.addPhotos) {
        if (typeof item === 'string' && item) incomingDataUrls.push(item);
      }
    } else if (req.body.removePhoto !== true && req.body.photoData) {
      incomingDataUrls.push(req.body.photoData);
    }

    if (incomingDataUrls.length > 10) {
      throw new HttpError(400, 'Maksimal 10 foto sekaligus dalam sekali simpan.');
    }

    const uploadedUrls = [];
    for (const dataUrl of incomingDataUrls) {
      const savedUrl = await savePhotoFromDataUrl(storage, dataUrl);
      if (savedUrl) uploadedUrls.push(savedUrl);
    }

    const highlight = await storage.mutate((store) => {
      if (!store.dateHighlights || typeof store.dateHighlights !== 'object' || Array.isArray(store.dateHighlights)) {
        store.dateHighlights = {};
      }
      const existing = store.dateHighlights[date] || {};
      const existingPhotos = Array.isArray(existing.photos)
        ? existing.photos.filter((u) => typeof u === 'string' && u)
        : (existing.photoUrl ? [existing.photoUrl] : []);

      let nextPhotos = req.body.removePhoto === true
        ? []
        : existingPhotos.filter((u) => !removeUrls.has(u));
      nextPhotos = [...nextPhotos, ...uploadedUrls];

      const next = {
        summary: summary !== undefined ? summary : (existing.summary || ''),
        photos: nextPhotos,
        photoUrl: nextPhotos[0] || '',
        updatedAt: new Date().toISOString()
      };
      if (!next.summary && next.photos.length === 0) {
        delete store.dateHighlights[date];
        return null;
      }
      store.dateHighlights[date] = next;
      return next;
    }, `ringkasan tanggal ${date}`);
    res.json({ date, highlight });
  }));

  // Reset to empty journal for fresh real group
  app.post('/api/reset-empty', handle(async (req, res) => {
    const store = await storage.mutate((store) => {
      store.notes = [];
      store.dateHighlights = {};
      return store;
    }, 'kosongkan jurnal');
    res.json(store);
  }));

  // Restore starter demo data
  app.post('/api/reset-demo', handle(async (req, res) => {
    const store = await storage.mutate((store) => {
      const demo = storage.getDefaultStore();
      store.group = demo.group;
      store.members = demo.members;
      store.notes = demo.notes;
      store.dateHighlights = demo.dateHighlights || {};
      return store;
    }, 'muat ulang data contoh');
    res.json(store);
  }));

  // Fallback to index.html for SPA routes
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
    }
    res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
  });

  return app;
}

module.exports = buildApp;