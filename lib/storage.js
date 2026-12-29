const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { getDefaultStore, normalizeStore } = require('./defaults');

const DATA_DIR = path.join(__dirname, '..', 'data');
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';
const GITHUB_REPO = process.env.GITHUB_REPO || 'michaelalim226/akar-timeline-kp';
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || 'main';

const mode = GITHUB_TOKEN ? 'github' : 'file';

const API_BASE = `https://api.github.com/repos/${GITHUB_REPO}/contents`;
const GH_HEADERS = {
  Authorization: `Bearer ${GITHUB_TOKEN}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'akar-kp-journal',
  'Content-Type': 'application/json'
};

const PHOTO_CONTENT_TYPES = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif'
};

/* ---------- File mode (lokal) ---------- */

function loadFileStore() {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const initial = getDefaultStore();
      saveFileStore(initial);
      return initial;
    }
    return normalizeStore(JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')));
  } catch (err) {
    console.error('Failed to read store, recreating default:', err);
    const fallback = getDefaultStore();
    saveFileStore(fallback);
    return fallback;
  }
}

function saveFileStore(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

/* ---------- GitHub mode (Vercel) ---------- */

let cachedStore = null;
let cachedSha = null;
let cachedAt = 0;
const CACHE_MS = 2000;

async function ghReadStore(force = false) {
  if (!force && cachedStore && Date.now() - cachedAt < CACHE_MS) {
    return { store: cachedStore, sha: cachedSha };
  }
  const res = await fetch(`${API_BASE}/data/store.json?ref=${encodeURIComponent(GITHUB_BRANCH)}`, {
    headers: GH_HEADERS
  });
  if (res.status === 404) {
    return { store: getDefaultStore(), sha: null };
  }
  if (!res.ok) {
    throw new Error(`Gagal membaca data dari GitHub (${res.status}).`);
  }
  const json = await res.json();
  const store = normalizeStore(JSON.parse(Buffer.from(json.content, 'base64').toString('utf8')));
  cachedStore = store;
  cachedSha = json.sha;
  cachedAt = Date.now();
  return { store, sha: json.sha };
}

async function ghWriteStore(store, sha, message) {
  const res = await fetch(`${API_BASE}/data/store.json`, {
    method: 'PUT',
    headers: GH_HEADERS,
    body: JSON.stringify({
      message,
      content: Buffer.from(JSON.stringify(store, null, 2), 'utf8').toString('base64'),
      branch: GITHUB_BRANCH,
      ...(sha ? { sha } : {})
    })
  });
  if (res.ok) {
    const json = await res.json();
    cachedStore = store;
    cachedSha = json.content.sha;
    cachedAt = Date.now();
    return;
  }
  if (res.status === 409 || res.status === 422) {
    const err = new Error('Bentrok commit GitHub (ada teman yang menyimpan bersamaan).');
    err.conflict = true;
    throw err;
  }
  const detail = await res.text().catch(() => '');
  throw new Error(`Gagal menyimpan ke GitHub (${res.status}): ${detail.slice(0, 200)}`);
}

/* ---------- Public API ---------- */

async function readStore() {
  if (mode === 'file') return loadFileStore();
  const { store } = await ghReadStore();
  return store;
}

// Serialize mutations within one process; retry read-modify-write on SHA conflicts.
let mutationQueue = Promise.resolve();

function mutate(mutator, commitMessage) {
  const run = async () => {
    if (mode === 'file') {
      const store = loadFileStore();
      const result = mutator(store);
      saveFileStore(store);
      return result;
    }
    const maxAttempts = 5;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const { store, sha } = await ghReadStore(true);
      const draft = JSON.parse(JSON.stringify(store));
      const result = mutator(draft);
      try {
        await ghWriteStore(draft, sha, `Akar KP: ${commitMessage}`);
        return result;
      } catch (err) {
        if (err.conflict && attempt < maxAttempts - 1) continue;
        throw err;
      }
    }
    throw new Error('Gagal menyimpan setelah beberapa percobaan. Coba lagi.');
  };
  const pending = mutationQueue.then(run, run);
  mutationQueue = pending.catch(() => {});
  return pending;
}

async function savePhoto(buffer, ext) {
  const filename = `kp_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
  if (mode === 'file') {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
    return `/uploads/${filename}`;
  }
  const res = await fetch(`${API_BASE}/uploads/${filename}`, {
    method: 'PUT',
    headers: GH_HEADERS,
    body: JSON.stringify({
      message: `Akar KP: foto dokumentasi ${filename}`,
      content: buffer.toString('base64'),
      branch: GITHUB_BRANCH
    })
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Gagal mengunggah foto ke GitHub (${res.status}): ${detail.slice(0, 200)}`);
  }
  return `/uploads/${filename}`;
}

async function readPhoto(filename) {
  if (!/^kp_[a-z0-9_]+\.(jpg|png|webp|gif)$/.test(filename)) return null;
  const ext = filename.split('.').pop();
  if (mode === 'file') {
    const filePath = path.join(UPLOADS_DIR, filename);
    if (!fs.existsSync(filePath)) return null;
    return { buffer: fs.readFileSync(filePath), contentType: PHOTO_CONTENT_TYPES[ext] };
  }
  const res = await fetch(`${API_BASE}/uploads/${filename}?ref=${encodeURIComponent(GITHUB_BRANCH)}`, {
    headers: { ...GH_HEADERS, Accept: 'application/vnd.github.raw' }
  });
  if (!res.ok) return null;
  return {
    buffer: Buffer.from(await res.arrayBuffer()),
    contentType: PHOTO_CONTENT_TYPES[ext]
  };
}

module.exports = {
  mode,
  readStore,
  mutate,
  savePhoto,
  readPhoto,
  getDefaultStore,
  UPLOADS_DIR
};