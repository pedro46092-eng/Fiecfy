import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { usePlayer } from '../Context/PlayerContext';
import { api } from '../services/api';

const FALLBACK_COVER = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80';
const OASIS_COVER = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8ejk9SrA1sReU7J5Bk47R-RwpJb-8q-z79bWyIsM-og&s=10';

const playlistsDatabase = {
  'gusttavo-lima': {
    id: 'gusttavo-lima',
    title: 'Gusttavo Lima',
    type: 'Artista',
    coverUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQo8D9mF6vnsxDydyKsSxB3P-4r5r3HJSsuItPCEX_xOg&s',
    tracks: [
      {
        id: 'gl-1',
        title: 'Termina Comigo Antes',
        artist: 'Gusttavo Lima',
        album: 'Single',
        duration: '03:07',
        coverUrl: 'https://i.ytimg.com/vi/rTJSWmgbVwA/maxresdefault.jpg',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
      },
      {
        id: 'gl-2',
        title: 'Bloqueado',
        artist: 'Gusttavo Lima',
        album: 'Buteco in Boston',
        duration: '03:15',
        coverUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQo8D9mF6vnsxDydyKsSxB3P-4r5r3HJSsuItPCEX_xOg&s',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
      },
      {
        id: 'gl-3',
        title: 'Desejo Imortal',
        artist: 'Gusttavo Lima',
        album: 'Single',
        duration: '03:00',
        coverUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQo8D9mF6vnsxDydyKsSxB3P-4r5r3HJSsuItPCEX_xOg&s',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
      }
    ]
  },
  'ana-castela': {
    id: 'ana-castela',
    title: 'Ana Castela',
    type: 'Artista',
    coverUrl: 'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c70089e8090d11dab7033d8fb',
    tracks: [
      {
        id: 'ac-1',
        title: 'Pipoco',
        artist: 'Ana Castela, Melody, DJ Chris no Beat',
        album: 'Boiadeira',
        duration: '03:20',
        coverUrl: 'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c70089e8090d11dab7033d8fb',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'
      },
      {
        id: 'ac-2',
        title: 'Solteiro Forçado',
        album: 'Boiadeira Internacional',
        artist: 'Ana Castela',
        duration: '03:10',
        coverUrl: 'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c70089e8090d11dab7033d8fb',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3'
      },
      {
        id: 'ac-3',
        title: 'Nosso Quadro',
        artist: 'Ana Castela',
        album: 'Single',
        duration: '02:54',
        coverUrl: 'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c70089e8090d11dab7033d8fb',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3'
      }
    ]
  },
  'top-brasil': {
    id: 'top-brasil',
    title: 'Top Brasil',
    type: 'Playlist',
    coverUrl: 'https://i.scdn.co/image/ab67706f00000002b58be9f503ac8aab0466f13f',
    tracks: [
      {
        id: 'tb-1',
        title: 'Nosso Quadro',
        artist: 'Ana Castela',
        album: 'Single',
        duration: '02:54',
        coverUrl: 'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c70089e8090d11dab7033d8fb',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3'
      },
      {
        id: 'tb-2',
        title: 'Termina Comigo Antes',
        artist: 'Gusttavo Lima',
        album: 'Single',
        duration: '03:07',
        coverUrl: 'https://i.ytimg.com/vi/rTJSWmgbVwA/maxresdefault.jpg',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
      }
    ]
  },
  'sertanejo-2026': {
    id: 'sertanejo-2026',
    title: 'Sertanejo 2026',
    type: 'Playlist',
    coverUrl: 'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c9eaf4b208effbf9c35a02c34',
    tracks: [
      {
        id: 'st-1',
        title: 'Bloqueado',
        artist: 'Gusttavo Lima',
        album: 'Buteco in Boston',
        duration: '03:15',
        coverUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQo8D9mF6vnsxDydyKsSxB3P-4r5r3HJSsuItPCEX_xOg&s',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
      },
      {
        id: 'st-2',
        title: 'Solteiro Forçado',
        artist: 'Ana Castela',
        album: 'Boiadeira Internacional',
        duration: '03:10',
        coverUrl: 'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c70089e8090d11dab7033d8fb',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3'
      }
    ]
  },
  'oasis': {
    id: 'oasis',
    title: 'Oasis',
    type: 'Artista',
    coverUrl: OASIS_COVER,
    tracks: [
      {
        id: 'oa-1',
        title: 'Wonderwall',
        artist: 'Oasis',
        album: "(What's the Story) Morning Glory?",
        duration: '04:18',
        coverUrl: OASIS_COVER,
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
      },
      {
        id: 'oa-2',
        title: "Don't Look Back In Anger",
        artist: 'Oasis',
        album: "(What's the Story) Morning Glory?",
        duration: '04:48',
        coverUrl: OASIS_COVER,
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
      },
      {
        id: 'oa-3',
        title: 'Champagne Supernova',
        artist: 'Oasis',
        album: "(What's the Story) Morning Glory?",
        duration: '07:27',
        coverUrl: OASIS_COVER,
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
      }
    ]
  }
};

const DEFAULT_COVER = 'https://i.scdn.co/image/ab67706f00000002b58be9f503ac8aab0466f13f';
const DEFAULT_AUDIO = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';

const formatDuration = (dur) => {
  if (!dur) return '03:00';
  if (typeof dur === 'string' && dur.includes(':')) return dur;
  const totalSeconds = Number(dur);
  if (Number.isNaN(totalSeconds)) return '03:00';
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
};

const normalizeTrack = (m) => ({
  id: m.id,
  title: m.title || m.nome || m.name || 'Sem título',
  artist: typeof m.artist === 'object' ? m.artist?.name || m.artist?.nome : m.artist || 'Fiecfy Artist',
  album: typeof m.album === 'object' ? m.album?.title || m.album?.titulo : m.album || 'Single',
  duration: formatDuration(m.duration || m.duracao),
  coverUrl: m.cover_url || m.coverUrl || DEFAULT_COVER,
  audioUrl: m.audio_url || m.audioUrl || m.preview || DEFAULT_AUDIO,
  isDeezer: Boolean(m.isDeezer || String(m.id).startsWith('deezer-'))
});

export default function PlaylistDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayer();

  const [data, setData] = useState(null);
  const [isRealPlaylist, setIsRealPlaylist] = useState(false);
  const [availableMusicas, setAvailableMusicas] = useState([]);
  const [deezerResults, setDeezerResults] = useState([]);
  const [searchingDeezer, setSearchingDeezer] = useState(false);
  const [loading, setLoading] = useState(true);

  const [addSongQuery, setAddSongQuery] = useState('');
  const [addingTrackId, setAddingTrackId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const performSearch = async (query) => {
    if (!query) return playlistsDatabase['gusttavo-lima'];
    const cleanQuery = query.toLowerCase().trim();

    if (playlistsDatabase[cleanQuery]) {
      return playlistsDatabase[cleanQuery];
    }

    try {
      const deezerTracks = await api.searchDeezer(query);
      if (Array.isArray(deezerTracks) && deezerTracks.length > 0) {
        const normalized = deezerTracks.map((t) => normalizeTrack({ ...t, isDeezer: true }));
        return {
          id: 'search-results',
          title: `Resultados para "${query}"`,
          type: 'Pesquisa Deezer',
          coverUrl: normalized[0].coverUrl,
          tracks: normalized
        };
      }
    } catch {
    }

    const foundTracks = [];
    Object.values(playlistsDatabase).forEach((item) => {
      item.tracks.forEach((track) => {
        if (
          (track.title.toLowerCase().includes(cleanQuery) ||
            track.artist.toLowerCase().includes(cleanQuery)) &&
          !foundTracks.some((t) => t.id === track.id)
        ) {
          foundTracks.push(track);
        }
      });
    });

    if (foundTracks.length > 0) {
      return {
        id: 'search-results',
        title: `Resultados para "${query}"`,
        type: 'Pesquisa',
        coverUrl: foundTracks[0].coverUrl,
        tracks: foundTracks
      };
    }

    return playlistsDatabase['gusttavo-lima'];
  };

  const loadData = async (targetId) => {
    setLoading(true);
    try {
      const playlist = await api.getPlaylistById(targetId);
      const rawTracks = playlist.musicas || playlist.tracks || playlist.songs || [];
      const normalizedTracks = rawTracks.map(normalizeTrack);

      setData({
        id: playlist.id,
        title: playlist.title || playlist.titulo || playlist.name || 'Minha Playlist',
        description: playlist.description || playlist.descricao || '',
        type: 'Playlist',
        coverUrl: playlist.cover_url || playlist.coverUrl || normalizedTracks[0]?.coverUrl || DEFAULT_COVER,
        tracks: normalizedTracks
      });
      setIsRealPlaylist(true);

      try {
        const musicas = await api.getMusicas();
        setAvailableMusicas((musicas || []).map(normalizeTrack));
      } catch {
        setAvailableMusicas([]);
      }
    } catch {
      const fallbackData = await performSearch(targetId);
      setData(fallbackData);
      setIsRealPlaylist(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(id);
  }, [id]);

  useEffect(() => {
    if (!isRealPlaylist) return;

    const term = addSongQuery.trim();
    if (term.length < 2) {
      setDeezerResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchingDeezer(true);
      try {
        const results = await api.searchDeezer(term);
        if (Array.isArray(results)) {
          setDeezerResults(results.map((t) => normalizeTrack({ ...t, isDeezer: true })));
        }
      } catch {
        setDeezerResults([]);
      } finally {
        setSearchingDeezer(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [addSongQuery, isRealPlaylist]);

  const handleAddTrackToPlaylist = async (track) => {
    if (!isRealPlaylist || !data?.id) return;
    setAddingTrackId(track.id);

    try {
      let targetMusicaId = track.id;

      if (track.isDeezer) {
        const formData = new FormData();
        formData.append('title', track.title);
        formData.append('nome', track.title);
        formData.append('duration', 30);
        formData.append('duracao', 30);
        formData.append('audio_url', track.audioUrl);
        formData.append('cover_url', track.coverUrl);

        const created = await api.createMusica(formData);
        targetMusicaId = created?.id || created?.data?.id;
      }

      await api.addMusicaToPlaylist(data.id, targetMusicaId);
      toast.success(`"${track.title}" adicionada à playlist!`);
      await loadData(data.id);
    } catch (error) {
      toast.error(error?.message || 'Não foi possível adicionar a música à playlist.');
    } finally {
      setAddingTrackId(null);
    }
  };

  const handleRemoveTrackFromPlaylist = async (e, track) => {
    e.stopPropagation();
    if (!isRealPlaylist || !data?.id) return;

    try {
      await api.removeMusicaFromPlaylist(data.id, track.id);
      toast.success(`"${track.title}" removida da playlist.`);
      await loadData(data.id);
    } catch (error) {
      toast.error(error?.message || 'Erro ao remover música da playlist.');
    }
  };

  const handleDeletePlaylist = async () => {
    if (!isRealPlaylist || !data?.id) return;

    const confirmed = window.confirm(`Tem certeza que deseja excluir a playlist "${data.title}"?`);
    if (!confirmed) return;

    setDeleting(true);
    try {
      await api.deletePlaylist(data.id);
      toast.success(`Playlist "${data.title}" excluída.`);
      window.dispatchEvent(new Event('playlistsUpdated'));
      navigate('/');
    } catch (error) {
      toast.error(error?.message || 'Não foi possível excluir a playlist.');
    } finally {
      setDeleting(false);
    }
  };

  const handlePlayTrack = (track) => {
    const isCurrent = currentTrack && (currentTrack.id === track.id || currentTrack._id === track._id);
    if (isCurrent) {
      togglePlay();
    } else {
      playTrack(track, data.tracks);
    }
  };

  const handlePlayAll = () => {
    if (data?.tracks && data.tracks.length > 0) {
      playTrack(data.tracks[0], data.tracks);
    }
  };

  const localFiltered = availableMusicas.filter((musica) => {
    const alreadyInPlaylist = data?.tracks?.some((t) => String(t.id) === String(musica.id));
    if (alreadyInPlaylist) return false;

    if (!addSongQuery.trim()) return true;
    const q = addSongQuery.toLowerCase();
    return (
      musica.title.toLowerCase().includes(q) ||
      musica.artist.toLowerCase().includes(q)
    );
  });

  const combinedSuggestions = [
    ...localFiltered,
    ...deezerResults.filter(
      (dz) => !data?.tracks?.some((t) => t.title.toLowerCase() === dz.title.toLowerCase())
    ),
  ];

  const handleImageError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK_COVER;
  };

  if (loading) {
    return (
      <div className="p-8 bg-zinc-900 min-h-screen animate-pulse space-y-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6">
          <div className="w-44 h-44 sm:w-52 sm:h-52 bg-zinc-800 rounded-md shrink-0" />
          <div className="space-y-3 w-full max-w-md">
            <div className="h-3 bg-zinc-800 rounded w-20" />
            <div className="h-10 bg-zinc-800 rounded w-3/4" />
            <div className="h-4 bg-zinc-800 rounded w-1/3" />
          </div>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-14 bg-zinc-800/60 rounded-md" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="p-8 text-zinc-400 bg-zinc-900 min-h-screen">Playlist não encontrada.</div>;
  }

  return (
    <div className="flex-1 bg-gradient-to-b from-zinc-800 to-zinc-900 text-white min-h-screen overflow-y-auto">
      <div className="p-6 md:p-8 flex flex-col sm:flex-row items-center sm:items-end gap-6 bg-black/20 text-center sm:text-left">
        <img
          src={data.coverUrl}
          alt={data.title}
          onError={handleImageError}
          className="w-40 h-40 md:w-52 md:h-52 object-cover shadow-2xl rounded-md shrink-0"
        />
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-wider">{data.type}</span>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight">{data.title}</h1>
          {data.description && (
            <p className="text-sm text-zinc-400">{data.description}</p>
          )}
          <p className="text-sm text-zinc-300 mt-1">{data.tracks?.length || 0} músicas</p>
        </div>
      </div>

      <div className="px-6 md:px-8 py-6 flex items-center justify-between">
        <button
          onClick={handlePlayAll}
          disabled={!data.tracks || data.tracks.length === 0}
          className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center text-black hover:scale-105 active:scale-95 transition shadow-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg className="w-7 h-7 fill-current ml-1" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>

        {isRealPlaylist && (
          <button
            onClick={handleDeletePlaylist}
            disabled={deleting}
            className="px-4 py-2 rounded-full border border-red-500/50 text-red-400 text-sm font-semibold hover:bg-red-500/10 hover:text-red-300 transition cursor-pointer disabled:opacity-50"
          >
            {deleting ? 'Excluindo...' : 'Excluir Playlist'}
          </button>
        )}
      </div>

      <div className="px-4 md:px-8 pb-8">
        {data.tracks && data.tracks.length > 0 ? (
          <>
            <div className="grid grid-cols-[16px_1fr_90px] sm:grid-cols-[16px_1fr_1fr_110px] gap-4 px-4 py-2 text-xs font-bold text-zinc-400 border-b border-zinc-800 uppercase tracking-wider mb-4">
              <span>#</span>
              <span>Título</span>
              <span className="hidden sm:block">Álbum</span>
              <span className="text-right">Duração</span>
            </div>

            <div className="flex flex-col gap-1">
              {data.tracks.map((track, index) => {
                const isCurrent = currentTrack && (currentTrack.id === track.id || currentTrack._id === track._id);

                return (
                  <div
                    key={track.id || track._id || index}
                    onClick={() => handlePlayTrack(track)}
                    className={`grid grid-cols-[16px_1fr_90px] sm:grid-cols-[16px_1fr_1fr_110px] gap-4 px-4 py-3 rounded-md items-center hover:bg-white/10 transition group cursor-pointer select-none ${
                      isCurrent ? 'bg-white/10 text-green-500' : 'text-zinc-300'
                    }`}
                  >
                    <span className="text-sm font-semibold text-zinc-400 group-hover:text-white">
                      {isCurrent && isPlaying ? '🔊' : index + 1}
                    </span>

                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={track.coverUrl || data.coverUrl}
                        alt={track.title}
                        onError={handleImageError}
                        className="w-10 h-10 rounded object-cover shrink-0"
                      />
                      <div className="flex flex-col truncate">
                        <span className={`text-sm font-semibold truncate ${isCurrent ? 'text-green-500' : 'text-white'}`}>
                          {track.title}
                        </span>
                        <span className="text-xs text-zinc-400 truncate">{track.artist}</span>
                      </div>
                    </div>

                    <span className="hidden sm:block text-sm text-zinc-400 truncate">{track.album || 'Single'}</span>

                    <div className="flex items-center justify-end gap-3">
                      <span className="text-sm text-zinc-400">{track.duration}</span>
                      {isRealPlaylist && (
                        <button
                          onClick={(e) => handleRemoveTrackFromPlaylist(e, track)}
                          title="Remover da playlist"
                          className="text-zinc-500 hover:text-red-400 text-xs font-bold opacity-0 group-hover:opacity-100 transition cursor-pointer"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="py-10 text-center border border-dashed border-zinc-700 rounded-lg text-zinc-400">
            Esta playlist ainda não possui músicas. Adicione algumas faixas abaixo!
          </div>
        )}
      </div>

      {isRealPlaylist && (
        <div className="px-4 md:px-8 pb-16 pt-6 border-t border-zinc-800">
          <h2 className="text-xl font-bold mb-1">Adicionar músicas à playlist</h2>
          <p className="text-sm text-zinc-400 mb-4">
            Busque faixas no catálogo do sistema ou direto no Deezer
          </p>

          <input
            type="text"
            placeholder="Buscar música ou artista para adicionar..."
            value={addSongQuery}
            onChange={(e) => setAddSongQuery(e.target.value)}
            className="w-full max-w-md bg-zinc-800 text-sm text-white px-4 py-2.5 rounded-md mb-6 focus:outline-none focus:ring-2 focus:ring-green-500 placeholder-zinc-400"
          />

          {searchingDeezer && (
            <p className="text-xs text-zinc-400 mb-4">Buscando no Deezer...</p>
          )}

          <div className="flex flex-col gap-2">
            {combinedSuggestions.map((track) => (
              <div
                key={track.id}
                onClick={() => handlePlayTrack(track)}
                className="flex items-center justify-between px-4 py-2.5 rounded-md hover:bg-white/5 transition cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={track.coverUrl}
                    alt={track.title}
                    onError={handleImageError}
                    className="w-10 h-10 rounded object-cover shrink-0"
                  />
                  <div className="flex flex-col truncate">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white truncate">{track.title}</span>
                      {track.isDeezer && (
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-purple-600/30 text-purple-300">
                          Deezer
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-zinc-400 truncate">
                      {track.artist} • {track.duration}
                    </span>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddTrackToPlaylist(track);
                  }}
                  disabled={addingTrackId === track.id}
                  className="px-4 py-1.5 rounded-full border border-zinc-500 text-xs font-bold text-white hover:border-white hover:scale-105 transition cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {addingTrackId === track.id ? 'Adicionando...' : 'Adicionar'}
                </button>
              </div>
            ))}

            {combinedSuggestions.length === 0 && !searchingDeezer && (
              <p className="text-sm text-zinc-500">
                {addSongQuery.trim()
                  ? 'Nenhuma música encontrada para essa busca.'
                  : 'Digite o nome de uma música ou artista acima para buscar no Deezer.'}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}