const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

function getHeaders(isAuth = true, isFormData = false) {
  const headers = {
    'Accept': 'application/json',
  };

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  if (isAuth) {
    const token = localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return headers;
}

async function handleResponse(res, isAuth = true) {
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && isAuth) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.replace('/login');
  }

  if (!res.ok) {
    throw data;
  }

  return data;
}

export const api = {
  async register(name, email, password) {
    const res = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: getHeaders(false),
      body: JSON.stringify({ name, email, password }),
    });
    return handleResponse(res, false);
  },

  async login(email, password) {
    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: getHeaders(false),
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(res, false);
  },

  async getMe() {
    const res = await fetch(`${API_URL}/me`, {
      headers: getHeaders(true),
    });
    const data = await handleResponse(res);
    return data.dados ?? data.data ?? data;
  },

  async logout() {
    try {
      await fetch(`${API_URL}/logout`, {
        method: 'POST',
        headers: getHeaders(true),
      });
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },

  async getDeezerChart() {
    const res = await fetch(`${API_URL}/deezer/chart`, {
      headers: getHeaders(false),
    });
    const data = await handleResponse(res, false);
    return data.dados ?? data.data ?? data;
  },

  async searchDeezer(query) {
    const res = await fetch(`${API_URL}/deezer/buscar?q=${encodeURIComponent(query)}`, {
      headers: getHeaders(false),
    });
    const data = await handleResponse(res, false);
    return data.dados ?? data.data ?? data;
  },

  async getPlaylists() {
    const res = await fetch(`${API_URL}/playlists`, {
      headers: getHeaders(true),
    });
    const data = await handleResponse(res);
    return data.dados ?? data.data ?? data;
  },

  async getPlaylistById(id) {
    const res = await fetch(`${API_URL}/playlists/${id}`, {
      headers: getHeaders(true),
    });
    const data = await handleResponse(res);
    return data.dados ?? data.data ?? data;
  },

  async createPlaylist(title, description = '') {
    const res = await fetch(`${API_URL}/playlists`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ title, description }),
    });
    const data = await handleResponse(res);
    return data.dados ?? data.data ?? data;
  },

  async deletePlaylist(id) {
    const res = await fetch(`${API_URL}/playlists/${id}`, {
      method: 'DELETE',
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  async getArtistas() {
    const res = await fetch(`${API_URL}/artistas`, {
      headers: getHeaders(true),
    });
    const data = await handleResponse(res);
    return data.dados ?? data.data ?? data;
  },

  async createArtista(payload) {
    const res = await fetch(`${API_URL}/artistas`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(payload),
    });
    const data = await handleResponse(res);
    return data.dados ?? data.data ?? data;
  },

  async getAlbuns() {
    const res = await fetch(`${API_URL}/albuns`, {
      headers: getHeaders(true),
    });
    const data = await handleResponse(res);
    return data.dados ?? data.data ?? data;
  },

  async createAlbum(formData) {
    const isForm = formData instanceof FormData;
    const res = await fetch(`${API_URL}/albuns`, {
      method: 'POST',
      headers: getHeaders(true, isForm),
      body: isForm ? formData : JSON.stringify(formData),
    });
    const data = await handleResponse(res);
    return data.dados ?? data.data ?? data;
  },

  async getMusicas(search = '') {
    const url = search ? `${API_URL}/musicas?search=${encodeURIComponent(search)}` : `${API_URL}/musicas`;
    const res = await fetch(url, {
      headers: getHeaders(true),
    });
    const data = await handleResponse(res);
    return data.dados ?? data.data ?? data;
  },

  async addMusicaToPlaylist(playlistId, musicaId) {
    const res = await fetch(`${API_URL}/playlists/${playlistId}/musicas`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ musica_id: musicaId }),
    });
    const data = await handleResponse(res);
    return data.dados ?? data.data ?? data;
  },

  async removeMusicaFromPlaylist(playlistId, musicaId) {
    const res = await fetch(`${API_URL}/playlists/${playlistId}/musicas/${musicaId}`, {
      method: 'DELETE',
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  async createMusica(payload) {
    const isForm = payload instanceof FormData;
    const res = await fetch(`${API_URL}/musicas`, {
      method: 'POST',
      headers: getHeaders(true, isForm),
      body: isForm ? payload : JSON.stringify(payload),
    });
    const data = await handleResponse(res);
    return data.dados ?? data.data ?? data;
  },
};