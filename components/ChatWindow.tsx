import React, { useEffect, useRef } from 'react';
import { ChatSession, AIMode } from '../types';
import { ChatMessage } from './ChatMessage';
import { MessageInput } from './MessageInput';
import { MenuIcon, SparklesIcon, CubeIcon, BrainIcon, GlobeIcon, MacControls } from './Icons';

interface ChatWindowProps {
  session: ChatSession | null;
  onSendMessage: (message: string, image?: File) => void;
  isLoading: boolean;
  onChangeMode: (mode: AIMode) => void;
  onCloseChat: () => void;
  onMinimize: () => void;
  onFullscreen: () => void;
  isFocusMode: boolean;
  image: File | null;
  setImage: (file: File | null) => void;
}

const modeConfig = {
    [AIMode.QUICK]: { text: 'Quick', Icon: SparklesIcon, color: 'text-sky-400' },
    [AIMode.STANDARD]: { text: 'Standard', Icon: CubeIcon, color: 'text-slate-400' },
    [AIMode.DEEP_THOUGHT]: { text: 'Deep Thought', Icon: BrainIcon, color: 'text-indigo-400' },
    [AIMode.WEB_SEARCH]: { text: 'Web Search', Icon: GlobeIcon, color: 'text-emerald-400' },
};

const AIModeSelector: React.FC<{ currentMode: AIMode, onChange: (mode: AIMode) => void, disabled: boolean }> = ({ currentMode, onChange, disabled }) => {
    return (
        <div className="px-4 pt-2 pb-2 bg-bg-light border-t border-border">
            <div className="flex items-center justify-center gap-2 md:gap-4 p-1 bg-bg-dark rounded-lg">
                {Object.values(AIMode).map(mode => {
                    const { text, Icon, color } = modeConfig[mode];
                    const isActive = currentMode === mode;
                    return (
                        <button
                            key={mode}
                            onClick={() => onChange(mode)}
                            disabled={disabled}
                            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 ease-in-out disabled:opacity-50 ${isActive ? `bg-primary text-white shadow-lg` : 'text-text-secondary hover:bg-bg-lighter hover:text-text-primary'}`}
                            aria-pressed={isActive}
                        >
                            <Icon className={`w-5 h-5 ${isActive ? 'text-white' : color}`} />
                            <span className="hidden md:inline">{text}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ session, onSendMessage, isLoading, onChangeMode, onCloseChat, onMinimize, onFullscreen, isFocusMode, image, setImage }) => {
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  }, [session?.messages, isLoading]);

  if (!session) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-4 bg-bg-light">
        <div className="animate-fade-in">
            <h1 className="text-4xl font-bold text-text-primary">Ink</h1>
            <p className="text-text-secondary mt-2">Your AI Co-founder.</p>
            <p className="text-text-secondary mt-8">Create a new chat to begin.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-bg-light">
      <header className={`flex items-center gap-4 p-4 border-b border-border bg-bg-light sticky top-0 z-10 transition-all duration-300 ease-in-out ${isFocusMode ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'}`}>
        <MacControls onClose={onCloseChat} onMinimize={onMinimize} onFullscreen={onFullscreen} />
        <h2 className="text-lg font-semibold text-text-primary truncate">{session.title}</h2>
      </header>
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y divide-border">
          {session.messages.map((msg, index) => (
            <ChatMessage key={`${session.id}-${index}`} message={msg} />
          ))}
          {isLoading && <ChatMessage message={{ role: 'model', content: 'loading...' }} />}
        </div>
        <div ref={chatEndRef} />
      </div>
      <div className={`mt-auto overflow-hidden transition-all duration-300 ease-in-out ${!isFocusMode ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
        <AIModeSelector currentMode={session.mode} onChange={onChangeMode} disabled={isLoading || session.messages.length > 0} />
        <MessageInput onSendMessage={onSendMessage} isLoading={isLoading} image={image} setImage={setImage} />
      </div>
    </div>
  );
};