const API_URL = 'http://127.0.0.1:8000/api';

function getHeaders(isAuth = true, isFormData = false) {
  const headers = {
    Accept: 'application/json',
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

// === HELPERS DEEZER (JSONP para evitar bloqueio de CORS no navegador) ===
const fetchDeezerJsonp = (endpoint) => {
  return new Promise((resolve, reject) => {
    const callbackName = `deezer_cb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement('script');
    const separator = endpoint.includes('?') ? '&' : '?';

    window[callbackName] = (response) => {
      delete window[callbackName];
      script.remove();
      if (response?.error) {
        reject(new Error(response.error.message || 'Erro na API do Deezer'));
      } else {
        resolve(response?.data || []);
      }
    };

    script.src = `https://api.deezer.com${endpoint}${separator}output=jsonp&callback=${callbackName}`;
    script.onerror = () => {
      delete window[callbackName];
      script.remove();
      reject(new Error('Falha ao conectar com o Deezer'));
    };

    document.body.appendChild(script);
  });
};

const formatDeezerTrack = (item) => ({
  id: item.id,
  title: item.title || item.title_short,
  nome: item.title || item.title_short,
  duration: item.duration || 30,
  audio_url: item.preview,
  audioUrl: item.preview,
  cover_url: item.album?.cover_medium || item.album?.cover || '',
  artist: {
    id: item.artist?.id,
    name: item.artist?.name || 'Artista Deezer',
  },
  album: {
    id: item.album?.id,
    title: item.album?.title || '',
    cover_url: item.album?.cover_medium || '',
  },
});

export const api = {
  // === AUTENTICAÇÃO ===
  async register(name, email, password) {
    const res = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: getHeaders(false),
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return data;
  },

  async login(email, password) {
    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: getHeaders(false),
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return data;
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

  // === PLAYLISTS ===
  async getPlaylists() {
    const res = await fetch(`${API_URL}/playlists`, {
      headers: getHeaders(true),
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return data.dados ?? data;
  },

  async getPlaylistById(id) {
    const res = await fetch(`${API_URL}/playlists/${id}`, {
      headers: getHeaders(true),
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return data.dados ?? data;
  },

  async createPlaylist(title, description = '') {
    const res = await fetch(`${API_URL}/playlists`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ title, description }),
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return data.dados ?? data;
  },

  async deletePlaylist(id) {
    const res = await fetch(`${API_URL}/playlists/${id}`, {
      method: 'DELETE',
      headers: getHeaders(true),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw data;
    return data;
  },

  // === ARTISTAS (ESTÚDIO) ===
  async getArtistas() {
    const res = await fetch(`${API_URL}/artistas`, {
      headers: getHeaders(true),
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return data.dados ?? data;
  },

  async createArtista(payload) {
    const isFormData = payload instanceof FormData;
    const res = await fetch(`${API_URL}/artistas`, {
      method: 'POST',
      headers: getHeaders(true, isFormData),
      body: isFormData ? payload : JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return data.dados ?? data;
  },

  // === ÁLBUNS (ESTÚDIO) ===
  async getAlbuns() {
    const res = await fetch(`${API_URL}/albuns`, {
      headers: getHeaders(true),
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return data.dados ?? data;
  },

  async createAlbum(payload) {
    const isFormData = payload instanceof FormData;
    const res = await fetch(`${API_URL}/albuns`, {
      method: 'POST',
      headers: getHeaders(true, isFormData),
      body: isFormData ? payload : JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return data.dados ?? data;
  },

  // === MÚSICAS LOCAIS (LARAVEL) ===
  async getMusicas(searchTerm = '') {
    const res = await fetch(`${API_URL}/musicas`, {
      headers: getHeaders(true),
    });
    const data = await res.json();
    if (!res.ok) throw data;

    const lista = Array.isArray(data.dados) ? data.dados : Array.isArray(data) ? data : [];
    if (!searchTerm || !searchTerm.trim()) return lista;

    const termo = searchTerm.toLowerCase();
    return lista.filter((m) => {
      const titulo = (m.title || m.nome || '').toLowerCase();
      const artista = (m.artist?.name || m.artist?.nome || '').toLowerCase();
      return titulo.includes(termo) || artista.includes(termo);
    });
  },

  async addMusicaToPlaylist(playlistId, musicaId) {
    const res = await fetch(`${API_URL}/playlists/${playlistId}/musicas`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ musica_id: musicaId }),
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return data.dados ?? data;
  },

  async createMusica(titleOrPayload, duration, audio_url = null) {
    const isFormData = titleOrPayload instanceof FormData;

    let body;
    if (isFormData) {
      body = titleOrPayload;
    } else {
      const payload =
        typeof titleOrPayload === 'object' && titleOrPayload !== null
          ? {
              title: titleOrPayload.title || titleOrPayload.nome,
              duration: Number(titleOrPayload.duration || 30),
              audio_url: titleOrPayload.audio_url || titleOrPayload.audioUrl || null,
              cover_url: titleOrPayload.cover_url || null,
              artist_id: titleOrPayload.artist_id || null,
              album_id: titleOrPayload.album_id || null,
            }
          : {
              title: titleOrPayload,
              duration: Number(duration),
              audio_url,
            };
      body = JSON.stringify(payload);
    }

    const res = await fetch(`${API_URL}/musicas`, {
      method: 'POST',
      headers: getHeaders(true, isFormData),
      body,
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return data.dados ?? data;
  },

  // === DEEZER ===
  async searchDeezer(query) {
    if (!query || !query.trim()) return [];
    const data = await fetchDeezerJsonp(`/search?q=${encodeURIComponent(query.trim())}&limit=15`);
    return data.filter((track) => track.preview).map(formatDeezerTrack);
  },

  async getDeezerChart() {
    const data = await fetchDeezerJsonp('/chart/0/tracks?limit=15');
    return data.filter((track) => track.preview).map(formatDeezerTrack);
  },
};

export default api;