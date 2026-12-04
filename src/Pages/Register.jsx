import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { api } from '../services/api';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.register(name, email, password);

      toast.success('Conta criada com sucesso! Faça login.');
      navigate('/login');
    } catch (err) {
      console.error('Erro no registro:', err);

      if (err && err.errors) {
        const firstError = Object.values(err.errors)[0][0];
        toast.error(firstError);
      } else if (err && err.message) {
        toast.error(err.message);
      } else {
        toast.error('Erro ao criar conta. Verifique se o servidor Laravel está rodando.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between items-center px-4 font-sans selection:bg-[#1DB954] selection:text-black">
      <header className="w-full max-w-7xl py-8 flex justify-start items-center border-b border-[#292929]/50">
        <div className="flex items-center gap-2">
          <svg className="h-10 w-auto fill-[#1DB954]" viewBox="0 0 167.5 167.5">
            <path d="M83.7 0C37.5 0 0 37.5 0 83.7c0 46.3 37.5 83.7 83.7 83.7 46.3 0 83.7-37.5 83.7-83.7C167.5 37.5 130 0 83.7 0zm38.4 121.6c-1.5 2.5-4.8 3.2-7.3 1.7-20-12.2-45.2-15-74.9-8.2-2.8.6-5.7-1.2-6.3-4-.6-2.8 1.2-5.7 4-6.3 32.6-7.5 60.5-4.2 82.8 9.5 2.5 1.5 3.3 4.8 1.7 7.3zm10.3-22.9c-1.9 3-5.9 4-8.9 2.1-22.9-14.1-57.8-18.2-84.9-10-3.4 1-6.9-1-7.9-4.3-1-3.4 1-6.9 4.3-7.9 30.9-9.4 69.4-4.8 95.3 11.2 3 1.9 4 5.9 2.1 8.9zm.9-23.8C105.8 58.7 60.5 57.2 34.1 65.2c-4.2 1.3-8.6-1.1-9.9-5.3-1.3-4.2 1.1-8.6 5.3-9.9 30.3-9.2 80.5-7.5 110.8 10.5 3.8 2.3 5 7.2 2.7 11-2.3 3.7-7.2 5-11 2.7z"/>
          </svg>
          <span className="text-2xl font-bold tracking-tight text-white">Fiecfy</span>
        </div>
      </header>

      <main className="w-full max-w-md bg-[#121212] p-8 md:p-12 rounded-xl my-8 shadow-2xl border border-[#282828]">
        <h1 className="text-3xl font-extrabold text-center mb-8">Criar Conta no Fiecfy</h1>

        <form onSubmit={handleRegister} className="space-y-6">
          <div>
            <label className="block text-xs font-bold uppercase mb-2 text-zinc-300">Nome</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Como quer ser chamado?"
              className="w-full bg-[#121212] text-white border border-zinc-600 rounded-md p-3 text-sm focus:outline-none focus:border-white transition hover:border-zinc-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-2 text-zinc-300">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Seu e-mail"
              className="w-full bg-[#121212] text-white border border-zinc-600 rounded-md p-3 text-sm focus:outline-none focus:border-white transition hover:border-zinc-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-2 text-zinc-300">Senha (mín. 6 caracteres)</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Crie uma senha"
              className="w-full bg-[#121212] text-white border border-zinc-600 rounded-md p-3 text-sm focus:outline-none focus:border-white transition hover:border-zinc-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold py-3.5 px-4 rounded-full transition duration-200 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-sm uppercase tracking-wider mt-4 cursor-pointer"
          >
            {loading ? (
              <span className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-black border-t-transparent" />
            ) : (
              'Inscrever-se'
            )}
          </button>
        </form>

        <div className="border-t border-zinc-800 my-8"></div>

        <p className="text-center text-zinc-400 text-sm">
          Já tem uma conta?{' '}
          <Link to="/login" className="text-white hover:text-[#1DB954] font-semibold underline">
            Faça Login
          </Link>
        </p>
      </main>

      <footer className="w-full py-6 text-center text-xs text-zinc-500">
        <p>Projeto FIECFY — Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}