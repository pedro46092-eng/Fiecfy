import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import PlaylistCard from './PlaylistCard';
import { usePlayer } from '../../Context/PlayerContext';
import { api } from '../../services/api';

const FALLBACK_COVER = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80';

const defaultPlaylists = [
  {
    id: 'gusttavo-lima',
    title: 'Gusttavo Lima',
    description: 'Os maiores sucessos do Embaixador.',
    coverUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQo8D9mF6vnsxDydyKsSxB3P-4r5r3HJSsuItPCEX_xOg&s',
  },
  {
    id: 'top-brasil',
    title: 'Top Brasil',
    description: 'As músicas mais tocadas do país.',
    coverUrl: 'https://i.scdn.co/image/ab67706f00000002b58be9f503ac8aab0466f13f',
  },
  {
    id: 'sertanejo-2026',
    title: 'Sertanejo 2026',
    description: 'Os principais lançamentos sertanejos.',
    coverUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ10FQZWPYU-03OjHWD5JSB5Gdcps8gtK6WK8e5tLLTmg&s=10',
  },
  {
    id: 'ana-castela',
    title: 'Ana Castela',
    description: 'As melhores da Boiadeira.',
    coverUrl: 'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c70089e8090d11dab7033d8fb',
  },
  {
    id: 'oasis',
    title: 'Oasis',
    description: 'Os maiores clássicos do Oasis.',
    coverUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8ejk9SrA1sReU7J5Bk47R-RwpJb-8q-z79bWyIsM-og&s=10',
  },
];

const DEFAULT_COVER = 'https://i.scdn.co/image/ab67706f00000002b58be9f503ac8aab0466f13f';

const formatDateBR = (isoDate) => {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('pt-BR');
};

const formatDuration = (seconds) => {
  if (!seconds || Number.isNaN(Number(seconds))) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export default function PlaylistGrid({ searchTerm = '' }) {
  const [playlists, setPlaylists] = useState(defaultPlaylists);
  const [userPlaylists, setUserPlaylists] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTrackForModal, setSelectedTrackForModal] = useState(null);

  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayer();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const [plRes, localMusicasRes, deezerRes] = await Promise.allSettled([
          api.getPlaylists(),
          api.getMusicas(searchTerm),
          searchTerm.trim() ? api.searchDeezer(searchTerm) : api.getDeezerChart(),// As funções não existem no api.js
        ]);

        if (plRes.status === 'fulfilled' && Array.isArray(plRes.value)) {
          setUserPlaylists(plRes.value);
          if (plRes.value.length > 0) {
            const formatted = plRes.value.map((pl) => ({
              ...pl,
              coverUrl: pl.cover_url || pl.coverUrl || pl.image || DEFAULT_COVER,
              description:
                pl.description ||
                (pl.created_at ? `Criada em ${formatDateBR(pl.created_at)}` : 'Playlist Fiecfy'),
            }));
            setPlaylists([...formatted, ...defaultPlaylists]);
          }
        }

        const localTracks =
          localMusicasRes.status === 'fulfilled' && Array.isArray(localMusicasRes.value)
            ? localMusicasRes.value.map((m) => ({
                ...m,
                id: m.id,
                title: m.title || m.nome || 'Sem título',
                artistName: m.artist?.name || m.artist?.nome || m.album?.artist?.name || 'Fiecfy Original',
                coverUrl: m.cover_url || m.album?.cover_url || DEFAULT_COVER,
                isLocal: true,
              }))
            : [];

        const deezerTracks =
          deezerRes.status === 'fulfilled' && Array.isArray(deezerRes.value)
            ? deezerRes.value.map((d) => ({
                ...d,
                id: `deezer-${d.id}`,
                rawDeezerId: d.id,
                title: d.title || d.nome,
                artistName: d.artist?.name || d.artist?.nome || 'Deezer',
                coverUrl: d.cover_url || d.album?.cover_url || DEFAULT_COVER,
                isLocal: false,
              }))
            : [];

        setTracks([...localTracks, ...deezerTracks]);
      } catch(error){
        console.error(error)
        toast.error('Erro ao carregar músicas e playlists.');
      } finally {
        setLoading(false);
      }
    };

    const delayDebounce = setTimeout(() => {
      fetchData();
    }, 350);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  const handleTrackPlay = (track) => {
    const isSame = currentTrack && currentTrack.id === track.id;
    if (isSame) {
      togglePlay();
    } else {
      playTrack(track, tracks);
    }
  };

  const handleSaveTrackToPlaylist = async (playlistId) => {
    if (!selectedTrackForModal) return;

    try {
      let musicaIdToAttach = selectedTrackForModal.id;

      if (!selectedTrackForModal.isLocal) {
        const created = await api.createMusica({
          title: selectedTrackForModal.title,
          nome: selectedTrackForModal.title,
          duration: selectedTrackForModal.duration || 30,
          audio_url: selectedTrackForModal.audio_url,
          cover_url: selectedTrackForModal.coverUrl,
        });
        musicaIdToAttach = created.id;
      }

      await api.addMusicaToPlaylist(playlistId, musicaIdToAttach);
      toast.success(`"${selectedTrackForModal.title}" adicionada à playlist!`);
      setSelectedTrackForModal(null);
    } catch (err) {
      toast.error(err?.message || 'Erro ao adicionar música à playlist.');
    }
  };

  const handleImageError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK_COVER;
  };

  const filteredPlaylists = playlists.filter((item) => {
    const name = item.title || item.name || '';
    const desc = item.description || '';
    const search = searchTerm.toLowerCase();

    return name.toLowerCase().includes(search) || desc.toLowerCase().includes(search);
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="bg-zinc-900/40 p-3 rounded-md animate-pulse flex flex-col">
              <div className="w-full aspect-square bg-zinc-800 rounded-md mb-3" />
              <div className="h-4 bg-zinc-800 rounded w-3/4 mb-2" />
              <div className="h-3 bg-zinc-800 rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {tracks.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-white mb-3">
            {searchTerm ? 'Músicas encontradas' : 'Músicas do Sistema & Em Alta'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {tracks.slice(0, 12).map((track) => {
              const isCurrent = currentTrack && currentTrack.id === track.id;

              return (
                <div
                  key={track.id}
                  onClick={() => handleTrackPlay(track)}
                  className={`flex items-center gap-3 p-2.5 rounded-md transition cursor-pointer group ${
                    isCurrent ? 'bg-zinc-800/90' : 'bg-zinc-900/60 hover:bg-zinc-800/70'
                  }`}
                >
                  <div className="relative w-12 h-12 shrink-0">
                    <img
                      src={track.coverUrl}
                      alt={track.title}
                      onError={handleImageError}
                      className="w-12 h-12 rounded object-cover"
                    />
                    <div
                      className={`absolute inset-0 bg-black/50 rounded flex items-center justify-center transition ${
                        isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      <span className="text-green-500 font-bold text-sm">
                        {isCurrent && isPlaying ? '⏸' : '▶'}
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p
                        className={`text-sm font-semibold truncate ${
                          isCurrent ? 'text-green-500' : 'text-white'
                        }`}
                      >
                        {track.title}
                      </p>
                      {track.isLocal && (
                        <span className="text-[10px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded font-bold shrink-0">
                          Fiecfy
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 truncate">{track.artistName}</p>
                  </div>

                  <span className="text-xs text-zinc-400 shrink-0">
                    {formatDuration(track.duration)}
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedTrackForModal(track);
                    }}
                    title="Adicionar à playlist"
                    className="w-7 h-7 rounded-full border border-zinc-700 hover:border-white text-zinc-300 hover:text-white flex items-center justify-center text-sm font-bold shrink-0 transition cursor-pointer"
                  >
                    +
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div>
        {filteredPlaylists.length === 0 ? (
          <div className="text-center py-10 bg-zinc-900/20 rounded-lg border border-zinc-800">
            <p className="text-zinc-400 text-sm">
              Nenhuma playlist encontrada com essa busca.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredPlaylists.map((item) => (
              <PlaylistCard
                key={item.id || item._id}
                playlist={item}
                title={item.title || item.name}
                description={item.description}
                imgUrl={item.coverUrl || item.cover_url || item.image || DEFAULT_COVER}
              />
            ))}
          </div>
        )}
      </div>

      {selectedTrackForModal && (
        <div
          onClick={() => setSelectedTrackForModal(null)}
          className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-sm p-5 shadow-2xl"
          >
            <h4 className="text-base font-bold text-white mb-1">Adicionar à playlist</h4>
            <p className="text-xs text-zinc-400 mb-4 truncate">
              {selectedTrackForModal.title} • {selectedTrackForModal.artistName}
            </p>

            {userPlaylists.length === 0 ? (
              <p className="text-xs text-zinc-400 py-4 text-center">
                Crie uma playlist na barra lateral primeiro.
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {userPlaylists.map((pl) => (
                  <button
                    key={pl.id}
                    onClick={() => handleSaveTrackToPlaylist(pl.id)}
                    className="w-full flex items-center gap-3 p-2 rounded-lg bg-zinc-800/60 hover:bg-zinc-800 text-left transition cursor-pointer"
                  >
                    <img
                      src={pl.cover_url || DEFAULT_COVER}
                      alt={pl.title}
                      onError={handleImageError}
                      className="w-10 h-10 rounded object-cover"
                    />
                    <span className="text-sm font-semibold text-white truncate">
                      {pl.title}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <button
              onClick={() => setSelectedTrackForModal(null)}
              className="mt-4 w-full py-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}