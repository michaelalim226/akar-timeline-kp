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
  resetEmpty() {
    return request('/api/reset-empty', { method: 'POST' });
  },
  resetDemo() {
    return request('/api/reset-demo', { method: 'POST' });
  }
};

export function connectLiveEvents({ onSync, onConnectionChange }) {
  let es = null;
  let retryTimer = null;

  function open() {
    if (es) {
      es.close();
    }
    es = new EventSource('/api/events');
    es.onopen = () => onConnectionChange?.(true);
    es.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.type === 'sync') {
          onSync?.(msg);
        }
      } catch {
        // ignore malformed heartbeat
      }
    };
    es.onerror = () => {
      onConnectionChange?.(false);
      es.close();
      clearTimeout(retryTimer);
      retryTimer = setTimeout(open, 4000);
    };
  }

  open();
  return () => {
    clearTimeout(retryTimer);
    if (es) es.close();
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
