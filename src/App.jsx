import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useOutletContext, NavLink } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import Player from './components/Player/Player';
import RecentGrid from './components/Playlists/RecentGrid';
import ListaGenero from './components/Playlists/ListaGenero';
import PlaylistGrid from './components/Playlists/PlaylistGrid';
import Login from './Pages/Login';
import Register from './Pages/Register';
import PlaylistDetails from './Pages/PlaylistDetails';
import Studio from './Pages/Studio';
import Profile from './Pages/Profile';
import { PlayerProvider } from './Context/PlayerContext.jsx';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function MainLayout() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="h-screen w-screen bg-black text-white flex flex-col overflow-hidden font-sans">
      <div className="flex flex-1 overflow-hidden p-2 gap-2">
        <aside className="hidden md:flex w-64 bg-zinc-900 rounded-lg flex-col shrink-0 overflow-hidden">
          <Sidebar />
        </aside>

        <main className="flex-1 bg-zinc-900 rounded-lg overflow-y-auto flex flex-col relative">
          <Header
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
          />

          <Outlet context={{ searchTerm, setSearchTerm }} />
        </main>
      </div>

      <nav className="flex md:hidden justify-around items-center bg-zinc-950 border-t border-zinc-800 py-2 text-xs font-semibold shrink-0">
        <NavLink
          to="/"
          className={({ isActive }) => (isActive ? 'text-white' : 'text-zinc-400')}
        >
          Início
        </NavLink>
        <NavLink
          to="/buscar"
          className={({ isActive }) => (isActive ? 'text-white' : 'text-zinc-400')}
        >
          Buscar
        </NavLink>
        <NavLink
          to="/studio"
          className={({ isActive }) => (isActive ? 'text-white' : 'text-zinc-400')}
        >
          Estúdio
        </NavLink>
        <NavLink
          to="/perfil"
          className={({ isActive }) => (isActive ? 'text-white' : 'text-zinc-400')}
        >
          Perfil
        </NavLink>
      </nav>

      <footer className="h-20 bg-black border-t border-zinc-900 px-4 flex items-center shrink-0 z-20">
        <Player />
      </footer>
    </div>
  );
}

function HomeContent() {
  const { searchTerm } = useOutletContext();

  return (
    <div className="p-4 md:p-6 flex flex-col gap-6">
      <section>
        <h2 className="text-2xl font-bold tracking-tight mb-4">
          {searchTerm ? `Resultados para "${searchTerm}"` : 'Boa tarde'}
        </h2>
        <RecentGrid searchTerm={searchTerm} />
      </section>

      <section>
        <ListaGenero />
      </section>

      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold tracking-tight hover:underline cursor-pointer">
            Focado para você
          </h2>
          <span className="text-xs font-bold text-zinc-400 hover:underline cursor-pointer">
            Mostrar tudo
          </span>
        </div>
        <PlaylistGrid searchTerm={searchTerm} />
      </section>
    </div>
  );
}

export default function App() {
  return (
    <PlayerProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<HomeContent />} />
            <Route path="/buscar" element={<HomeContent />} />
            <Route path="/playlist/:id" element={<PlaylistDetails />} />
            <Route path="/studio" element={<Studio />} />
            <Route path="/perfil" element={<Profile />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
      <ToastContainer theme="dark" position="top-right" autoClose={3000} />
    </PlayerProvider>
  );
}