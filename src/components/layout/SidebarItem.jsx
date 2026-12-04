import React from 'react';
import { NavLink } from 'react-router-dom';

export default function SidebarItem({ label, to = '/', children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-4 text-sm font-bold transition-colors group whitespace-nowrap overflow-hidden ${
          isActive ? 'text-white' : 'text-zinc-400 hover:text-white'
        }`
      }
    >
      {children}
      <span className="truncate">{label}</span>
    </NavLink>
  );
}