 import React from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlayer } from '../../Context/PlayerContext';

const DEFAULT_COVER = 'https://i.scdn.co/image/ab67706f00000002b58be9f503ac8aab0466f13f';
const DEFAULT_AUDIO = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';

export default function PlaylistCard({ playlist, title, description, imgUrl }) {
  const navigate = useNavigate();
  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayer();

  const safeTitle = title || playlist?.title || 'Playlist';
  const playlistId =
    playlist?.id || playlist?._id || safeTitle.toLowerCase().replace(/\s+/g, '-');

  const handleCardClick = () => {
    navigate(`/playlist/${playlistId}`);
  };

  const handlePlayButtonClick = (e) => {
    e.stopPropagation();

    const firstSong = playlist?.songs?.[0] || playlist?.tracks?.[0];

    const trackToPlay = firstSong || {
      id: playlistId,
      title: safeTitle,
      artist: description || 'Fiecfy',
      coverUrl: imgUrl || playlist?.cover_url || DEFAULT_COVER,
      audioUrl: playlist?.audio_url || playlist?.audioUrl || playlist?.url || DEFAULT_AUDIO,
    };

    const isCurrent =
      currentTrack &&
      (currentTrack.id === (trackToPlay.id || trackToPlay._id) ||
        currentTrack.title === trackToPlay.title);

    if (isCurrent) {
      togglePlay();
    } else {
      const queueList = playlist?.songs || playlist?.tracks || [trackToPlay];
      playTrack(trackToPlay, queueList);
    }
  };

  const isCurrentTrack =
    currentTrack &&
    (currentTrack.id === playlistId || currentTrack.title === safeTitle);

  return (
    <div
      onClick={handleCardClick}
      className="bg-zinc-900/40 hover:bg-zinc-800/80 p-3 rounded-md transition-all duration-200 group cursor-pointer flex flex-col relative select-none"
    >
      <div className="relative mb-3 w-full aspect-square">
        <img
          src={imgUrl || playlist?.cover_url || DEFAULT_COVER}
          alt={safeTitle}
          className="w-full h-full object-cover rounded-md shadow-md"
        />

        <button
          onClick={handlePlayButtonClick}
          className={`absolute bottom-2 right-2 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-black transition-all duration-200 shadow-xl hover:scale-105 active:scale-95 cursor-pointer ${
            isCurrentTrack
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0'
          }`}
          title={isCurrentTrack && isPlaying ? 'Pausar' : 'Reproduzir'}
        >
          {isCurrentTrack && isPlaying ? (
            <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
              <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
            </svg>
          ) : (
            <svg className="w-6 h-6 fill-current ml-0.5" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
      </div>

      <h3 className="font-bold text-white text-sm truncate mb-1">
        {safeTitle}
      </h3>
      <p className="text-zinc-400 text-xs truncate">
        {description || 'Playlist'}
      </p>
    </div>
  );
}