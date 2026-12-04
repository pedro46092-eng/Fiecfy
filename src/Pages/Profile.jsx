import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { api } from '../services/api';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [playlistCount, setPlaylistCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        const [userData, playlistsData] = await Promise.all([
          api.getMe(),
          api.getPlaylists(),
        ]);

        setUser(userData);
        if (Array.isArray(playlistsData)) {
          setPlaylistCount(playlistsData.length);
        }
      } catch {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        } else {
          toast.error('Não foi possível carregar os dados do perfil.');
        }
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const handleLogout = async () => {
    await api.logout();
    toast.info('Você saiu da sua conta.');
    navigate('/login', { replace: true });
  };

  const formatDate = (isoDate) => {
    if (!isoDate) return 'Recente';
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return 'Recente';
    return d.toLocaleDateString('pt-BR');
  };

  if (loading) {
    return (
      <div className="p-6 flex flex-col gap-6 animate-pulse">
        <div className="flex items-center gap-6">
          <div className="w-32 h-32 rounded-full bg-zinc-800" />
          <div className="space-y-3 flex-1">
            <div className="h-4 bg-zinc-800 rounded w-24" />
            <div className="h-10 bg-zinc-800 rounded w-64" />
            <div className="h-4 bg-zinc-800 rounded w-48" />
          </div>
        </div>
      </div>
    );
  }

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="flex-1 flex flex-col">
      <div className="bg-gradient-to-b from-emerald-800/70 to-zinc-900 p-6 md:p-8 flex flex-col sm:flex-row items-center sm:items-end gap-6">
        <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-zinc-800 shadow-2xl flex items-center justify-center text-5xl font-black text-green-500 border-2 border-zinc-700 shrink-0">
          {initial}
        </div>

        <div className="flex flex-col text-center sm:text-left">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
            Perfil
          </span>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white mt-1 mb-3">
            {user?.name || 'Usuário Fiecfy'}
          </h1>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-zinc-300 font-medium">
            <span>{user?.email || 'email@fiecfy.com'}</span>
            <span>•</span>
            <span>{playlistCount} playlists criadas</span>
            <span>•</span>
            <span>Membro desde {formatDate(user?.created_at)}</span>
          </div>
        </div>
      </div>

      <div className="p-6 md:p-8 flex flex-col gap-6 max-w-2xl">
        <div className="bg-zinc-800/40 border border-zinc-800 rounded-xl p-5 flex flex-col gap-4">
          <h2 className="text-lg font-bold text-white">Detalhes da Conta</h2>

          <div className="flex justify-between items-center py-2 border-b border-zinc-800 text-sm">
            <span className="text-zinc-400">Nome completo</span>
            <span className="font-semibold text-white">{user?.name || '-'}</span>
          </div>

          <div className="flex justify-between items-center py-2 border-b border-zinc-800 text-sm">
            <span className="text-zinc-400">E-mail cadastrado</span>
            <span className="font-semibold text-white">{user?.email || '-'}</span>
          </div>

          <div className="flex justify-between items-center py-2 text-sm">
            <span className="text-zinc-400">Plano atual</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-500/20 text-green-400">
              Fiecfy Free
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate('/studio')}
            className="px-6 py-2.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-bold transition cursor-pointer"
          >
            Abrir Estúdio de Upload
          </button>

          <button
            onClick={handleLogout}
            className="px-6 py-2.5 rounded-full bg-red-600/90 hover:bg-red-600 text-white text-sm font-bold transition cursor-pointer"
          >
            Sair da Conta
          </button>
        </div>
      </div>
    </div>
  );
}