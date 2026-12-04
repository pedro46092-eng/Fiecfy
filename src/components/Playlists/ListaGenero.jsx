import React from 'react';
import { useOutletContext } from 'react-router-dom';

const generosPadrao = ['Todos', 'Sertanejo', 'Funk', 'Oasis'];

export default function ListaGenero({ onSelectGenero }) {
  const outletContext = useOutletContext();
  const currentSearch = (outletContext?.searchTerm || '').trim().toLowerCase();

  const handleSelect = (genero) => {
    if (outletContext?.setSearchTerm) {
      outletContext.setSearchTerm(genero === 'Todos' ? '' : genero);
    }

    if (onSelectGenero) {
      onSelectGenero(genero);
    }
  };

  return (
    <div className="flex items-center gap-2 my-2 overflow-x-auto no-scrollbar py-1">
      {generosPadrao.map((genero) => {
        const isSelected =
          genero === 'Todos'
            ? currentSearch === ''
            : currentSearch === genero.toLowerCase();

        return (
          <button
            key={genero}
            onClick={() => handleSelect(genero)}
            className={`px-4 py-1.5 text-xs font-bold rounded-full transition cursor-pointer shrink-0 select-none ${
              isSelected
                ? 'bg-white text-black hover:scale-105'
                : 'bg-zinc-800 text-white hover:bg-zinc-700'
            }`}
          >
            {genero}
          </button>
        );
      })}
    </div>
  );
}