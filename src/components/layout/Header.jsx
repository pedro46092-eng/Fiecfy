import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';

export default function Header({ searchTerm, setSearchTerm }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  let user = { name: 'Usuário' };
  try {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      user = JSON.parse(storedUser);
    }
  } catch {
    user = { name: 'Usuário' };
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.info('Você saiu da sua conta.');
    navigate('/login', { replace: true });
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (value.trim() && location.pathname !== '/' && location.pathname !== '/buscar') {
      navigate('/buscar');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (location.pathname !== '/' && location.pathname !== '/buscar') {
        navigate('/buscar');
      }
    }
  };

  return (
    <header className="flex items-center justify-between p-4 bg-[#121212] sticky top-0 z-20 gap-4">
      <div className="hidden sm:flex items-center gap-2 shrink-0">
        <button
          onClick={() => navigate(-1)}
          title="Voltar"
          className="w-8 h-8 rounded-full bg-black/70 flex items-center justify-center text-zinc-400 hover:text-white transition hover:scale-105 cursor-pointer"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          onClick={() => navigate(1)}
          title="Avançar"
          className="w-8 h-8 rounded-full bg-black/70 flex items-center justify-center text-zinc-400 hover:text-white transition hover:scale-105 cursor-pointer"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="flex-1 max-w-md relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>
        <input
          type="text"
          value={searchTerm || ''}
          onChange={handleSearchChange}
          onKeyDown={handleKeyDown}
          placeholder="O que você quer ouvir?"
          className="w-full bg-[#242424] text-white text-sm rounded-full pl-10 pr-9 py-2.5 focus:outline-none focus:ring-2 focus:ring-white/20 transition placeholder-zinc-400 hover:bg-[#2a2a2a]"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => setSearchTerm('')}
            title="Limpar busca"
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-white cursor-pointer"
          >
            ✕
          </button>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={() => navigate('/studio')}
          className="hidden lg:inline-block bg-white text-black text-xs font-extrabold px-4 py-2 rounded-full hover:scale-105 transition cursor-pointer"
        >
          Publicar Música
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 bg-black/70 hover:scale-105 p-1 pr-3 rounded-full transition cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-green-500 text-black flex items-center justify-center font-bold text-xs">
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <span className="hidden sm:inline text-sm font-bold text-white truncate max-w-[100px]">
              {user.name}
            </span>
            <svg
              className={`w-4 h-4 text-white transition-transform ${menuOpen ? 'rotate-180' : ''}`}
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M7 10l5 5 5-5z" />
            </svg>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-[#282828] rounded-md shadow-2xl p-1 z-30 border border-zinc-700/50">
              <div className="px-3 py-2 text-xs text-zinc-400 border-b border-zinc-700/50">
                Conta de <strong className="text-white">{user.name}</strong>
              </div>

              <button
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/perfil');
                }}
                className="w-full text-left px-3 py-2 text-sm text-zinc-200 hover:bg-[#3e3e3e] hover:text-white rounded transition flex items-center justify-between mt-1 cursor-pointer"
              >
                <span>Perfil</span>
              </button>

              <button
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/studio');
                }}
                className="w-full text-left px-3 py-2 text-sm text-zinc-200 hover:bg-[#3e3e3e] hover:text-white rounded transition flex items-center justify-between cursor-pointer"
              >
                <span>Estúdio / Upload</span>
              </button>

              <div className="border-t border-zinc-700/50 my-1" />

              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 text-sm text-zinc-200 hover:bg-[#3e3e3e] hover:text-white rounded transition flex items-center justify-between cursor-pointer"
              >
                <span>Sair</span>
                <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}