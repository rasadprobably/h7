import React, { useState, useRef, useEffect } from 'react';
import { ChatSession } from '../types';
import { PlusIcon, PencilIcon, TrashIcon, SearchIcon, CheckIcon } from './Icons';

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onRenameSession: (id: string, newTitle: string) => void;
  isOpen: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ sessions, activeSessionId, onNewChat, onSelectSession, onDeleteSession, onRenameSession, isOpen }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingId]);

  const handleStartEditing = (session: ChatSession) => {
    setEditingId(session.id);
    setEditingTitle(session.title);
  };

  const handleFinishEditing = () => {
    if (editingId && editingTitle.trim()) {
      onRenameSession(editingId, editingTitle.trim());
    }
    setEditingId(null);
  };

  const filteredSessions = sessions
    .filter(session => session.title.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <aside className={`absolute md:relative z-20 h-full w-72 bg-bg-dark flex-shrink-0 flex flex-col transition-transform duration-300 ease-in-out border-r border-border ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
      <div className="p-3 pt-4">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-focus focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-dark focus:ring-primary-focus transition-all duration-200 ease-in-out transform hover:scale-105"
        >
          <PlusIcon className="w-5 h-5" />
          New Chat
        </button>
      </div>
       <div className="p-3 pt-0">
        <div className="relative">
          <SearchIcon className="w-5 h-5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2"/>
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-bg-light border border-border rounded-md pl-10 pr-4 py-2 text-sm text-text-primary focus:ring-1 focus:ring-primary focus:border-primary transition-colors"
          />
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto p-2">
        <ul className="space-y-1">
          {filteredSessions.map(session => {
            const isEditing = session.id === editingId;

            return (
              <li key={session.id} className="group relative">
                <div
                  onClick={() => onSelectSession(session.id)}
                  className="w-full text-left flex items-center justify-between px-3 py-2 text-sm rounded-md truncate transition-all duration-200 ease-in-out cursor-pointer text-text-secondary hover:bg-bg-lighter hover:text-text-primary"
                >
                  {isEditing ? (
                     <input
                        ref={inputRef}
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onBlur={handleFinishEditing}
                        onKeyDown={(e) => e.key === 'Enter' && handleFinishEditing()}
                        className="w-full bg-transparent border-b border-primary focus:outline-none text-text-primary"
                        onClick={(e) => e.stopPropagation()}
                      />
                  ) : (
                    <span className="truncate">{session.title}</span>
                  )}

                  {!isEditing && (
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <button onClick={(e) => {e.stopPropagation(); handleStartEditing(session)}} className="p-1 text-text-secondary hover:text-text-primary"><PencilIcon className="w-4 h-4" /></button>
                          <button onClick={(e) => {e.stopPropagation(); onDeleteSession(session.id)}} className="p-1 text-text-secondary hover:text-red-400"><TrashIcon className="w-4 h-4" /></button>
                      </div>
                  )}
                  {isEditing && (
                      <button onClick={(e) => {e.stopPropagation(); handleFinishEditing()}} className="p-1 text-green-400 hover:text-green-300"><CheckIcon className="w-4 h-4" /></button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};