import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { usePlayer } from '../../Context/PlayerContext';

const DEFAULT_COVER = 'https://i.scdn.co/image/ab67706f00000002b58be9f503ac8aab0466f13f';

export default function Player() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    changeVolume,
    toggleMute,
  } = usePlayer();

  const [curtido, setCurtido] = useState(false);

  useEffect(() => {
    setCurtido(false);
  }, [currentTrack?.id, currentTrack?._id]);

  const formatTime = (timeInSeconds) => {
    if (!timeInSeconds || isNaN(timeInSeconds)) return '00:00';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const handleSeekChange = (e) => {
    seek(Number(e.target.value));
  };

  const handleVolumeChange = (e) => {
    changeVolume(Number(e.target.value));
  };

  const handleToggleLike = () => {
    const novoEstado = !curtido;
    setCurtido(novoEstado);
    if (novoEstado) {
      toast.success('Adicionada às Músicas Curtidas');
    }
  };

  if (!currentTrack) {
    return (
      <div className="h-full w-full bg-black px-2 md:px-4 flex items-center justify-between text-zinc-500 text-xs select-none">
        <span>Escolha uma música para começar a ouvir</span>
      </div>
    );
  }

  const coverSrc =
    currentTrack.cover_url ||
    currentTrack.coverUrl ||
    currentTrack.album?.cover_url ||
    currentTrack.albumCover ||
    DEFAULT_COVER;

  const artistName =
    typeof currentTrack.artist === 'object'
      ? currentTrack.artist?.name || currentTrack.artist?.nome
      : currentTrack.artist || currentTrack.artistName || 'Artista Desconhecido';

  const trackTitle = currentTrack.title || currentTrack.nome || currentTrack.name || 'Título Desconhecido';

  return (
    <div className="h-full w-full bg-black px-2 md:px-4 flex items-center justify-between text-white select-none gap-2">
      <div className="flex items-center gap-3 w-1/2 md:w-1/3 min-w-0">
        <img
          src={coverSrc}
          alt={trackTitle}
          className="w-12 h-12 md:w-14 md:h-14 rounded object-cover shrink-0 shadow"
        />

        <div className="flex flex-col truncate min-w-0">
          <span className="text-sm font-semibold truncate hover:underline cursor-pointer">
            {trackTitle}
          </span>
          <span className="text-xs text-zinc-400 truncate hover:underline cursor-pointer">
            {artistName}
          </span>
        </div>

        <button
          onClick={handleToggleLike}
          className={`hidden sm:inline-flex ml-2 px-3 py-1 rounded-full text-xs font-semibold shrink-0 transition cursor-pointer ${
            curtido
              ? 'bg-green-500 text-black hover:scale-105'
              : 'text-zinc-400 border border-zinc-700 hover:border-white hover:text-white'
          }`}
        >
          {curtido ? 'Curtiu' : 'Curtir'}
        </button>
      </div>

      <div className="flex flex-col items-center gap-1.5 w-1/2 md:w-1/3 max-w-[600px]">
        <div className="flex items-center gap-5">
          <button
            onClick={prevTrack}
            className="text-zinc-400 hover:text-white transition text-sm cursor-pointer"
            title="Anterior"
          >
            ⏮
          </button>

          <button
            onClick={togglePlay}
            className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition font-bold cursor-pointer"
            title={isPlaying ? 'Pausar' : 'Reproduzir'}
          >
            {isPlaying ? '⏸' : '▶'}
          </button>

          <button
            onClick={nextTrack}
            className="text-zinc-400 hover:text-white transition text-sm cursor-pointer"
            title="Próxima"
          >
            ⏭
          </button>
        </div>

        <div className="flex items-center gap-2 w-full">
          <span className="text-[11px] text-zinc-400 min-w-[35px] text-right">
            {formatTime(currentTime)}
          </span>

          <input
            type="range"
            min="0"
            max={duration || currentTrack.duration || 0}
            value={currentTime || 0}
            onChange={handleSeekChange}
            className="flex-1 h-1 bg-zinc-700 rounded-full appearance-none cursor-pointer accent-white hover:accent-green-500"
          />

          <span className="text-[11px] text-zinc-400 min-w-[35px]">
            {formatTime(duration || currentTrack.duration)}
          </span>
        </div>
      </div>

      <div className="hidden md:flex items-center justify-end gap-2 w-1/3 text-zinc-400">
        <button
          onClick={toggleMute}
          className="text-xs hover:text-white transition cursor-pointer"
          title={isMuted ? 'Desmutar' : 'Mutar'}
        >
          {isMuted || volume === 0 ? '🔇' : '🔊'}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={handleVolumeChange}
          className="w-24 h-1 bg-zinc-700 rounded-full appearance-none cursor-pointer accent-white hover:accent-green-500"
        />
      </div>
    </div>
  );
}