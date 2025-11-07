import React from 'react';
import { APP_NAME } from '../constants';
import { MenuIcon } from './Icons';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  return (
    <header className="bg-bg-dark border-b border-border px-4 py-2 flex items-center justify-between flex-shrink-0 z-30">
      <div className="flex items-center gap-4">
        <button onClick={onToggleSidebar} className="text-text-secondary hover:text-text-primary md:hidden">
          <MenuIcon className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold text-text-primary tracking-wider">{APP_NAME}</h1>
      </div>
    </header>
  );
};
