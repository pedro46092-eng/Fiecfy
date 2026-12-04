import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlayer } from '../../Context/PlayerContext';
import { api } from '../../services/api';

const FALLBACK_COVER = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80';

const defaultItems = [
  {
    id: 'gusttavo-lima',
    title: 'Gusttavo Lima',
    artist: 'Gusttavo Lima',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQo8D9mF6vnsxDydyKsSxB3P-4r5r3HJSsuItPCEX_xOg&s',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    id: 'top-brasil',
    title: 'Top Brasil',
    artist: 'Vários Artistas',
    image: 'https://i.scdn.co/image/ab67706f00000002b58be9f503ac8aab0466f13f',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
  {
    id: 'sertanejo-2026',
    title: 'Sertanejo 2026',
    artist: 'Vários Artistas',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ10FQZWPYU-03OjHWD5JSB5Gdcps8gtK6WK8e5tLLTmg&s=10',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  },
  {
    id: 'ana-castela',
    title: 'Ana Castela',
    artist: 'Ana Castela',
    image: 'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c70089e8090d11dab7033d8fb',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
  },
  {
    id: 'oasis',
    title: 'Oasis',
    artist: 'Oasis',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8ejk9SrA1sReU7J5Bk47R-RwpJb-8q-z79bWyIsM-og&s=10',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
  },
  {
    id: 'musicas-curtidas',
    title: 'Músicas Curtidas',
    artist: 'Sua Coleção',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQf0OWl5ZzytOGBldxIALzH4WdhIy2PnI6LUceXlO1Fqg&s=10',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
  },
];

const DEFAULT_COVER = 'https://i.scdn.co/image/ab67706f00000002b58be9f503ac8aab0466f13f';

export default function RecentGrid({ searchTerm = '' }) {
  const [items, setItems] = useState(defaultItems);
  const [loading, setLoading] = useState(true);
  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayer();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchRecent() {
      try {
        setLoading(true);
        const playlists = await api.getPlaylists();

        if (Array.isArray(playlists) && playlists.length > 0) {
          const formattedPlaylists = playlists.slice(0, 6).map((pl) => ({
            id: pl.id,
            title: pl.title || pl.name || 'Playlist',
            artist: 'Sua Playlist',
            image: pl.cover_url || pl.coverUrl || DEFAULT_COVER,
            audioUrl: pl.songs?.[0]?.audio_url || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
          }));

          const combined = [...formattedPlaylists, ...defaultItems].slice(0, 6);
          setItems(combined);
        } else {
          setItems(defaultItems);
        }
      } catch (error) {
        console.warn('Usando atalhos padrão:', error);
        setItems(defaultItems);
      } finally {
        setLoading(false);
      }
    }

    fetchRecent();
  }, []);

  const filteredItems = items.filter((item) => {
    const title = item.title || item.name || '';
    return title.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleCardClick = (itemId) => {
    navigate(`/playlist/${itemId}`);
  };

  const handlePlay = (e, item) => {
    e.stopPropagation();
    const itemId = item.id || item._id;
    const isSameTrack = currentTrack && (currentTrack.id === itemId || currentTrack._id === itemId);

    if (isSameTrack) {
      togglePlay();
    } else {
      playTrack(
        {
          id: itemId,
          title: item.title || item.name,
          artist: item.artist || item.artistName || 'Fiecfy',
          coverUrl: item.image || item.coverUrl || DEFAULT_COVER,
          audioUrl: item.audioUrl || item.audio_url || item.url || item.preview_url,
        },
        filteredItems.map((i) => ({
          id: i.id || i._id,
          title: i.title || i.name,
          artist: i.artist || 'Fiecfy',
          coverUrl: i.image || i.coverUrl || DEFAULT_COVER,
          audioUrl: i.audioUrl || i.audio_url,
        }))
      );
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div
            key={n}
            className="bg-white/5 rounded-md flex items-center gap-4 h-16 overflow-hidden animate-pulse"
          >
            <div className="w-16 h-16 bg-zinc-800 shrink-0" />
            <div className="h-4 bg-zinc-800 rounded w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (filteredItems.length === 0) {
    return (
      <p className="text-sm text-zinc-400 mb-4">
        Nenhum atalho encontrado para "{searchTerm}".
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
      {filteredItems.map((item) => {
        const itemId = item.id || item._id;
        const isCurrent = currentTrack && currentTrack.id === itemId;

        return (
          <div
            key={itemId}
            onClick={() => handleCardClick(itemId)}
            className="bg-white/10 hover:bg-white/20 transition-colors rounded-md flex items-center gap-4 overflow-hidden group cursor-pointer h-16 select-none"
          >
            <img
              src={item.image || item.coverUrl || DEFAULT_COVER}
              alt={item.title || item.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_COVER;
              }}
              className="w-16 h-16 object-cover shrink-0"
            />

            <span className="font-bold text-sm text-white truncate flex-1">
              {item.title || item.name}
            </span>

            <button
              onClick={(e) => handlePlay(e, item)}
              className={`w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-black shadow-lg transition-all mr-4 shrink-0 hover:scale-105 active:scale-95 cursor-pointer ${
                isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}
              title={isCurrent && isPlaying ? 'Pausar' : 'Reproduzir'}
            >
              {isCurrent && isPlaying ? (
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                </svg>
              ) : (
                <svg className="w-4 h-4 fill-current ml-0.5" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}