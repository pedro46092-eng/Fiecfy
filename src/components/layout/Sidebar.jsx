import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import SidebarItem from './SidebarItem';
import { api } from '../../services/api';

const menuItems = [
  {
    id: 1,
    label: "Início",
    to: "/",
    icon: (
      <svg className="w-6 h-6 shrink-0" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12.5 3.247a1 1 0 0 0-1 0L4 7.577V20h5v-6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6h5V7.577l-7.5-4.33z"/>
      </svg>
    ),
  },
  {
    id: 2,
    label: "Buscar",
    to: "/buscar",
    icon: (
      <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
      </svg>
    ),
  },
  {
    id: 3,
    label: "Estúdio (Upload)",
    to: "/studio",
    icon: (
      <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
      </svg>
    ),
  },
  {
    id: 4,
    label: "Meu Perfil",
    to: "/perfil",
    icon: (
      <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    ),
  },
];

const FALLBACK_COVER = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80';
const DEFAULT_COVER = 'https://community.spotify.com/t5/image/serverpage/image-id/103480i4783220FE6B37691/image-size/medium?v=v2&px=400';

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [notificacoes, setNotificacoes] = useState(0);
  const [isExpanded, setIsExpanded] = useState(true);
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    async function fetchUserPlaylists() {
      try {
        setLoading(true);
        const resposta = await api.getPlaylists();
        const lista = Array.isArray(resposta) ? resposta : (resposta?.data || []);
        setPlaylists(lista);
      } catch {
        toast.error('Não foi possível carregar suas playlists.');
        setPlaylists([]);
      } finally {
        setLoading(false);
      }
    }
    fetchUserPlaylists();
  }, []);

  const handleCreatePlaylist = async () => {
    if (creating) return;

    const tituloDigitado = window.prompt(
      'Nome da nova playlist:',
      `Minha Playlist nº ${playlists.length + 1}`
    );

    if (!tituloDigitado || !tituloDigitado.trim()) return;

    try {
      setCreating(true);
      const resposta = await api.createPlaylist(tituloDigitado.trim(), 'Criada no Fiecfy');
      const novaPlaylist = resposta?.data || resposta;

      setPlaylists((prev) => [novaPlaylist, ...prev]);
      toast.success(`Playlist "${novaPlaylist.title}" criada!`);
      navigate(`/playlist/${novaPlaylist.id}`);
    } catch (err) {
      toast.error(err?.message || 'Erro ao criar playlist no servidor.');
    } finally {
      setCreating(false);
    }
  };

  const handleDeletePlaylist = async (e, playlist) => {
    e.stopPropagation();
    if (deletingId) return;

    const confirmar = window.confirm(`Deseja realmente excluir "${playlist.title}"?`);
    if (!confirmar) return;

    try {
      setDeletingId(playlist.id);
      await api.deletePlaylist(playlist.id);

      setPlaylists((prev) => prev.filter((item) => item.id !== playlist.id));
      toast.success(`Playlist "${playlist.title}" removida!`);

      if (location.pathname === `/playlist/${playlist.id}`) {
        navigate('/');
      }
    } catch (err) {
      toast.error(err?.message || 'Erro ao remover playlist.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="w-full h-full bg-black p-2 flex flex-col gap-2 text-zinc-400 select-none overflow-hidden font-sans">
      <div className="bg-zinc-900 rounded-lg p-4 flex flex-col gap-4 shrink-0">
        <nav className="flex flex-col gap-3">
          {menuItems.map((item) => (
            <SidebarItem key={item.id} label={item.label} to={item.to}>
              {item.icon}
            </SidebarItem>
          ))}
        </nav>

        <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60">
          <button
            onClick={() => setNotificacoes(0)}
            className="flex items-center gap-2 text-xs font-semibold hover:text-white transition cursor-pointer"
          >
            <span>Notificações</span>
            {notificacoes > 0 && (
              <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                {notificacoes}
              </span>
            )}
          </button>

          {notificacoes > 0 && (
            <button
              onClick={() => setNotificacoes(0)}
              className="text-[11px] text-zinc-500 hover:text-zinc-300 underline cursor-pointer"
            >
              Limpar
            </button>
          )}
        </div>
      </div>

      <div className="bg-zinc-900 rounded-lg p-3 flex-1 flex flex-col overflow-hidden gap-3">
        <div className="flex items-center justify-between px-2 text-zinc-400 hover:text-white transition shrink-0">
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-3 font-bold text-sm cursor-pointer hover:text-white"
          >
            <svg className="w-6 h-6 shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 22a1 1 0 0 1-1-1V3a1 1 0 0 1 2 0v18a1 1 0 0 1-1 1zm4-1a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v18z"/>
            </svg>
            <span>Sua Biblioteca</span>
          </button>

          <button 
            onClick={handleCreatePlaylist}
            disabled={creating}
            title="Criar playlist"
            className="p-1 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition cursor-pointer disabled:opacity-50"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </button>
        </div>

        {isExpanded && (
          <div className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
            {loading ? (
              <div className="space-y-3 px-2 py-2">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="flex items-center gap-3 animate-pulse">
                    <div className="w-10 h-10 bg-zinc-800 rounded shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-zinc-800 rounded w-3/4" />
                      <div className="h-2 bg-zinc-800 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : playlists.length === 0 ? (
              <p className="text-xs text-zinc-500 px-2 py-4">Você ainda não criou nenhuma playlist.</p>
            ) : (
              playlists.map((playlist) => {
                const isActive = location.pathname === `/playlist/${playlist.id}`;

                return (
                  <div
                    key={playlist.id}
                    onClick={() => navigate(`/playlist/${playlist.id}`)}
                    className={`flex items-center justify-between gap-2 p-2 rounded-md hover:bg-zinc-800/60 cursor-pointer transition select-none group ${
                      isActive ? 'bg-zinc-800 text-white' : 'text-zinc-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <img 
                        src={playlist.cover_url || DEFAULT_COVER} 
                        alt={playlist.title} 
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_COVER;
                        }}
                        className="w-10 h-10 rounded object-cover shrink-0 shadow"
                      />
                      <div className="flex flex-col truncate">
                        <span className={`text-sm font-semibold truncate ${isActive ? 'text-green-500' : 'group-hover:text-white'}`}>
                          {playlist.title}
                        </span>
                        <span className="text-xs text-zinc-400 truncate">
                          Playlist • {playlist.songs?.length || 0} músicas
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      title="Excluir playlist"
                      disabled={deletingId === playlist.id}
                      onClick={(e) => handleDeletePlaylist(e, playlist)}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-full text-zinc-400 hover:text-red-400 hover:bg-zinc-700/70 transition cursor-pointer shrink-0 disabled:opacity-40"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}