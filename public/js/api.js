async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Permintaan gagal (${res.status})`);
  }
  return data;
}

export const api = {
  getState() {
    return request('/api/state');
  },
  updateGroup(payload) {
    return request('/api/group', { method: 'PUT', body: JSON.stringify(payload) });
  },
  addMember(payload) {
    return request('/api/members', { method: 'POST', body: JSON.stringify(payload) });
  },
  createNote(payload) {
    return request('/api/notes', { method: 'POST', body: JSON.stringify(payload) });
  },
  updateNote(id, payload) {
    return request(`/api/notes/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },
  deleteNote(id) {
    return request(`/api/notes/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
  toggleReaction(id, emoji, memberName) {
    return request(`/api/notes/${encodeURIComponent(id)}/react`, {
      method: 'POST',
      body: JSON.stringify({ emoji, memberName })
    });
  },
  addComment(id, authorName, text) {
    return request(`/api/notes/${encodeURIComponent(id)}/comments`, {
      method: 'POST',
      body: JSON.stringify({ authorName, text })
    });
  },
  deleteComment(noteId, commentId) {
    return request(
      `/api/notes/${encodeURIComponent(noteId)}/comments/${encodeURIComponent(commentId)}`,
      { method: 'DELETE' }
    );
  },
  updateDateHighlight(date, payload) {
    return request(`/api/dates/${encodeURIComponent(date)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },
  resetEmpty() {
    return request('/api/reset-empty', { method: 'POST' });
  },
  resetDemo() {
    return request('/api/reset-demo', { method: 'POST' });
  }
};

/**
 * Polling sync (Vercel serverless tidak mendukung SSE).
 * Cek /api/state tiap ±12 detik + saat tab kembali fokus/terlihat.
 */
export function connectLiveEvents({ onSync, onConnectionChange }) {
  const POLL_MS = 12000;
  let timer = null;
  let stopped = false;
  let polling = false;
  let lastSig = null;
  let lastData = null;

  const signature = (data) => JSON.stringify([data.group, data.members, data.notes, data.dateHighlights || {}]);

  function detectAction(prev, next) {
    if (!prev) return '';
    if (next.notes.length > prev.notes.length) return 'note_created';
    if (next.notes.length < prev.notes.length) return 'note_deleted';
    if (next.members.length > prev.members.length) return 'member_added';
    if (JSON.stringify(prev.group) !== JSON.stringify(next.group)) return 'group_updated';
    if (JSON.stringify(prev.dateHighlights || {}) !== JSON.stringify(next.dateHighlights || {})) return 'date_updated';
    const countComments = (d) => d.notes.reduce((n, x) => n + (x.comments?.length || 0), 0);
    if (countComments(next) > countComments(prev)) return 'comment_added';
    const reactSig = (d) => JSON.stringify(d.notes.map((x) => x.reactions || {}));
    if (reactSig(prev) !== reactSig(next)) return 'reaction_updated';
    return 'note_updated';
  }

  async function poll() {
    if (stopped || polling) return;
    polling = true;
    try {
      const res = await fetch('/api/state', {
        headers: { 'Content-Type': 'application/json' }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      onConnectionChange?.(true, data.storageMode);
      const sig = signature(data);
      if (lastSig !== null && sig !== lastSig) {
        onSync?.({ type: 'sync', action: detectAction(lastData, data) }, data);
      }
      lastSig = sig;
      lastData = data;
    } catch {
      onConnectionChange?.(false);
    } finally {
      polling = false;
    }
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      await poll();
      if (!stopped) schedule();
    }, POLL_MS);
  }

  const onVisible = () => {
    if (document.visibilityState === 'visible') poll();
  };
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('focus', onVisible);

  poll();
  schedule();

  return {
    refreshNow: poll,
    stop() {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    }
  };
}

/**
 * Compress uploaded image in browser to keep files small & crisp (max 1100px width).
 */
export function compressImageFile(file, maxDim = 1100, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      return reject(new Error('File harus berupa gambar (JPG, PNG, WEBP).'));
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file foto.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak dapat dimuat.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(outputType, quality);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
