import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { api } from '../services/api';
import styles from './StudioButton.module.css';

const extractErrorMessage = (err, fallback) => {
  if (!err) return fallback;
  if (err.errors && typeof err.errors === 'object') {
    const firstFieldErrors = Object.values(err.errors)[0];
    if (Array.isArray(firstFieldErrors) && firstFieldErrors[0]) {
      return firstFieldErrors[0];
    }
  }
  return err.message || fallback;
};

export default function Studio() {
  const [activeTab, setActiveTab] = useState('musica');
  const [artistas, setArtistas] = useState([]);
  const [albuns, setAlbuns] = useState([]);
  const [loadingCatalogo, setLoadingCatalogo] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const albumFileRef = useRef(null);
  const musicaFileRef = useRef(null);

  // Estados Artista
  const [artistaNome, setArtistaNome] = useState('');
  const [artistaGenero, setArtistaGenero] = useState('');

  // Estados Álbum
  const [albumTitulo, setAlbumTitulo] = useState('');
  const [albumAno, setAlbumAno] = useState('2026');
  const [albumArtistaId, setAlbumArtistaId] = useState('');
  const [albumCapa, setAlbumCapa] = useState(null);

  // Estados Música
  const [musicaTitulo, setMusicaTitulo] = useState('');
  const [musicaDuracao, setMusicaDuracao] = useState('180');
  const [musicaArtistaId, setMusicaArtistaId] = useState('');
  const [musicaAlbumId, setMusicaAlbumId] = useState('');
  const [musicaArquivo, setMusicaArquivo] = useState(null);
  const [musicaUrlExterna, setMusicaUrlExterna] = useState('');

  const loadCatalogo = async () => {
    setLoadingCatalogo(true);
    const [artRes, albRes] = await Promise.allSettled([
      api.getArtistas(),
      api.getAlbuns(),
    ]);

    if (artRes.status === 'fulfilled' && Array.isArray(artRes.value)) {
      setArtistas(artRes.value);
    }
    if (albRes.status === 'fulfilled' && Array.isArray(albRes.value)) {
      setAlbuns(albRes.value);
    }
    setLoadingCatalogo(false);
  };

  useEffect(() => {
    loadCatalogo();
  }, []);

  const handleSelectAlbumMusica = (albumId) => {
    setMusicaAlbumId(albumId);
    if (albumId) {
      const albumSelecionado = albuns.find((a) => String(a.id) === String(albumId));
      const artistaDoAlbum = albumSelecionado?.artist_id || albumSelecionado?.artista_id;
      if (artistaDoAlbum) {
        setMusicaArtistaId(String(artistaDoAlbum));
      }
    }
  };

  const handleQuickSelectArtista = (artistaId) => {
    setMusicaArtistaId(String(artistaId));
    setAlbumArtistaId(String(artistaId));
    setActiveTab('musica');
    toast.info('Artista selecionado para nova música.');
  };

  const handleCreateArtista = async (e) => {
    e.preventDefault();
    if (!artistaNome.trim()) return;

    try {
      setSubmitting(true);
      await api.createArtista({
        name: artistaNome.trim(),
        nome: artistaNome.trim(),
        genre: artistaGenero.trim() || 'Pop',
        genero: artistaGenero.trim() || 'Pop',
      });
      toast.success('Artista cadastrado com sucesso!');
      setArtistaNome('');
      setArtistaGenero('');
      await loadCatalogo();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Erro ao cadastrar artista.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateAlbum = async (e) => {
    e.preventDefault();
    if (!albumTitulo.trim()) return;

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('title', albumTitulo.trim());
      formData.append('titulo', albumTitulo.trim());
      formData.append('release_year', albumAno);

      if (albumArtistaId) {
        formData.append('artista_id', albumArtistaId);
        formData.append('artist_id', albumArtistaId);
      }
      if (albumCapa) {
        formData.append('cover', albumCapa);
        formData.append('capa', albumCapa);
      }

      await api.createAlbum(formData);
      toast.success('Álbum criado com sucesso!');
      setAlbumTitulo('');
      setAlbumArtistaId('');
      setAlbumCapa(null);
      if (albumFileRef.current) albumFileRef.current.value = '';
      await loadCatalogo();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Erro ao cadastrar álbum.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateMusica = async (e) => {
    e.preventDefault();
    if (!musicaTitulo.trim()) return;

    if (!musicaArquivo && !musicaUrlExterna.trim()) {
      toast.warning('Selecione um arquivo MP3 ou informe uma URL externa.');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('title', musicaTitulo.trim());
      formData.append('nome', musicaTitulo.trim());
      formData.append('duration', Number(musicaDuracao) || 180);
      formData.append('duracao', Number(musicaDuracao) || 180);

      if (musicaArtistaId) {
        formData.append('artist_id', musicaArtistaId);
        formData.append('artista_id', musicaArtistaId);
      }
      if (musicaAlbumId) {
        formData.append('album_id', musicaAlbumId);
      }
      if (musicaArquivo) {
        formData.append('audio', musicaArquivo);
        formData.append('arquivo', musicaArquivo);
      } else if (musicaUrlExterna.trim()) {
        formData.append('audio_url', musicaUrlExterna.trim());
      }

      await api.createMusica(formData);
      toast.success('Música publicada no Fiecfy!');
      setMusicaTitulo('');
      setMusicaAlbumId('');
      setMusicaArtistaId('');
      setMusicaArquivo(null);
      setMusicaUrlExterna('');
      if (musicaFileRef.current) musicaFileRef.current.value = '';
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Erro ao publicar música.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl flex flex-col gap-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-green-500">
          Fiecfy for Artists
        </span>
        <h1 className="text-2xl md:text-3xl font-black text-white mt-1">
          Estúdio de Criação e Upload
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Cadastre artistas, álbuns com capa e faixas MP3 diretamente no servidor.
        </p>
      </div>

      {/* ABAS */}
      <div className="flex gap-2 border-b border-zinc-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('musica')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
            activeTab === 'musica'
              ? 'bg-white text-black'
              : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
          }`}
        >
          Nova Música
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('album')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
            activeTab === 'album'
              ? 'bg-white text-black'
              : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
          }`}
        >
          Novo Álbum
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('artista')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
            activeTab === 'artista'
              ? 'bg-white text-black'
              : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
          }`}
        >
          Novo Artista
        </button>
      </div>

      {/* FORMULÁRIO: NOVA MÚSICA */}
      {activeTab === 'musica' && (
        <form
          onSubmit={handleCreateMusica}
          className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-6 flex flex-col gap-4"
        >
          <h2 className="text-lg font-bold text-white">Publicar Música</h2>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-300">Título da Música *</label>
            <input
              type="text"
              required
              value={musicaTitulo}
              onChange={(e) => setMusicaTitulo(e.target.value)}
              placeholder="Ex: Evidências"
              className="bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-300">Duração (segundos)</label>
              <input
                type="number"
                min="1"
                value={musicaDuracao}
                onChange={(e) => setMusicaDuracao(e.target.value)}
                className="bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-300">Artista (opcional)</label>
              <select
                value={musicaArtistaId}
                onChange={(e) => setMusicaArtistaId(e.target.value)}
                className="bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
              >
                <option value="">Sem artista vinculado</option>
                {artistas.map((art) => (
                  <option key={art.id} value={art.id}>
                    {art.name || art.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-300">Álbum (opcional)</label>
              <select
                value={musicaAlbumId}
                onChange={(e) => handleSelectAlbumMusica(e.target.value)}
                className="bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
              >
                <option value="">Sem álbum vinculado</option>
                {albuns.map((alb) => (
                  <option key={alb.id} value={alb.id}>
                    {alb.title || alb.titulo}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-300">Arquivo MP3 (Upload Storage)</label>
            <input
              ref={musicaFileRef}
              type="file"
              accept="audio/*"
              onChange={(e) => setMusicaArquivo(e.target.files?.[0] || null)}
              className="bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-xs text-zinc-300 file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-green-500 file:text-black cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-300">Ou URL externa do MP3 (opcional)</label>
            <input
              type="url"
              value={musicaUrlExterna}
              onChange={(e) => setMusicaUrlExterna(e.target.value)}
              placeholder="https://..."
              className="bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
            />
          </div>

          <div className="pt-2">
            <button type="submit" disabled={submitting} className={styles.spotifyBtn}>
              {submitting ? 'Enviando...' : 'Publicar Música'}
            </button>
          </div>
        </form>
      )}

      {/* FORMULÁRIO: NOVO ÁLBUM */}
      {activeTab === 'album' && (
        <form
          onSubmit={handleCreateAlbum}
          className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-6 flex flex-col gap-4"
        >
          <h2 className="text-lg font-bold text-white">Cadastrar Álbum</h2>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-300">Título do Álbum *</label>
            <input
              type="text"
              required
              value={albumTitulo}
              onChange={(e) => setAlbumTitulo(e.target.value)}
              placeholder="Ex: Ao Vivo em Goiânia"
              className="bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-300">Artista</label>
              <select
                value={albumArtistaId}
                onChange={(e) => setAlbumArtistaId(e.target.value)}
                className="bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
              >
                <option value="">Selecione um artista</option>
                {artistas.map((art) => (
                  <option key={art.id} value={art.id}>
                    {art.name || art.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-300">Ano de Lançamento</label>
              <input
                type="number"
                value={albumAno}
                onChange={(e) => setAlbumAno(e.target.value)}
                className="bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-300">Capa do Álbum (Imagem)</label>
            <input
              ref={albumFileRef}
              type="file"
              accept="image/*"
              onChange={(e) => setAlbumCapa(e.target.files?.[0] || null)}
              className="bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-xs text-zinc-300 file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-green-500 file:text-black cursor-pointer"
            />
          </div>

          <div className="pt-2">
            <button type="submit" disabled={submitting} className={styles.spotifyBtn}>
              {submitting ? 'Salvando...' : 'Salvar Álbum'}
            </button>
          </div>
        </form>
      )}

      {/* FORMULÁRIO: NOVO ARTISTA */}
      {activeTab === 'artista' && (
        <form
          onSubmit={handleCreateArtista}
          className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-6 flex flex-col gap-4"
        >
          <h2 className="text-lg font-bold text-white">Cadastrar Artista</h2>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-300">Nome do Artista *</label>
            <input
              type="text"
              required
              value={artistaNome}
              onChange={(e) => setArtistaNome(e.target.value)}
              placeholder="Ex: Henrique & Juliano"
              className="bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-300">Gênero Musical</label>
            <input
              type="text"
              value={artistaGenero}
              onChange={(e) => setArtistaGenero(e.target.value)}
              placeholder="Ex: Sertanejo, Rock, Pop..."
              className="bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
            />
          </div>

          <div className="pt-2">
            <button type="submit" disabled={submitting} className={styles.spotifyBtn}>
              {submitting ? 'Cadastrando...' : 'Cadastrar Artista'}
            </button>
          </div>
        </form>
      )}

      {/* LISTAGEM DO CATÁLOGO CADASTRADO */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {/* Lista de Artistas */}
        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">
              Artistas Cadastrados ({artistas.length})
            </h3>
            <span className="text-[11px] text-zinc-400">Clique para lançar faixa</span>
          </div>

          {loadingCatalogo ? (
            <p className="text-xs text-zinc-500">Carregando artistas...</p>
          ) : artistas.length === 0 ? (
            <p className="text-xs text-zinc-500">Nenhum artista cadastrado ainda.</p>
          ) : (
            <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
              {artistas.map((art) => {
                const nome = art.name || art.nome || 'Sem nome';
                const genero = art.genre || art.genero || 'Geral';
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => handleQuickSelectArtista(art.id)}
                    className="flex items-center gap-3 p-2 rounded-lg bg-zinc-800/60 hover:bg-zinc-800 transition text-left cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-full bg-green-500/20 text-green-400 font-bold text-sm flex items-center justify-center shrink-0">
                      {nome.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white truncate">{nome}</p>
                      <p className="text-xs text-zinc-400 truncate">{genero}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Lista de Álbuns */}
        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-5 flex flex-col gap-3">
          <h3 className="text-sm font-bold text-white">
            Álbuns Cadastrados ({albuns.length})
          </h3>

          {loadingCatalogo ? (
            <p className="text-xs text-zinc-500">Carregando álbuns...</p>
          ) : albuns.length === 0 ? (
            <p className="text-xs text-zinc-500">Nenhum álbum cadastrado ainda.</p>
          ) : (
            <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
              {albuns.map((alb) => {
                const titulo = alb.title || alb.titulo || 'Sem título';
                const capa = alb.cover_url || alb.capa_url || alb.cover;
                const ano = alb.release_year || alb.ano || '';
                return (
                  <div
                    key={alb.id}
                    className="flex items-center gap-3 p-2 rounded-lg bg-zinc-800/60"
                  >
                    {capa ? (
                      <img
                        src={capa}
                        alt={titulo}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="w-9 h-9 rounded object-cover shrink-0 bg-zinc-700"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded bg-zinc-700 text-zinc-300 font-bold text-xs flex items-center justify-center shrink-0">
                        CD
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white truncate">{titulo}</p>
                      <p className="text-xs text-zinc-400 truncate">
                        {ano ? `Lançamento: ${ano}` : `ID #${alb.id}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}