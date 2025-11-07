import React, { useState, useRef, useEffect } from 'react';
import { SendIcon, PaperclipIcon, XCircleIcon } from './Icons';

interface MessageInputProps {
  onSendMessage: (message: string, image?: File) => void;
  isLoading: boolean;
  image: File | null;
  setImage: (file: File | null) => void;
}

export const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage, isLoading, image, setImage }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 192)}px`;
    }
  }, [input]);

  const handleSend = () => {
    if ((input.trim() || image) && !isLoading) {
      onSendMessage(input.trim(), image || undefined);
      setInput('');
      setImage(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };

  return (
    <div className="px-4 pb-4 bg-bg-light">
       {image && (
        <div className="relative inline-block mb-2 animate-fade-in">
          <img src={URL.createObjectURL(image)} alt="Preview" className="w-24 h-24 object-cover rounded-md border border-border" />
          <button
            onClick={() => setImage(null)}
            className="absolute -top-2 -right-2 bg-bg-dark rounded-full text-text-secondary hover:text-text-primary transition-colors"
            aria-label="Remove image"
          >
            <XCircleIcon className="w-6 h-6" />
          </button>
        </div>
      )}
      <div className="flex items-end gap-2 p-2 bg-bg-dark rounded-md border border-border focus-within:border-primary transition-all">
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading}
          className="p-2 text-text-secondary hover:text-primary transition-colors disabled:opacity-50"
          aria-label="Attach image"
        >
          <PaperclipIcon className="w-5 h-5" />
        </button>
        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message Ink..."
          className="w-full bg-transparent border-none focus:ring-0 resize-none max-h-48 text-text-primary placeholder-text-secondary font-mono text-sm leading-6"
          rows={1}
          disabled={isLoading}
        />
        <button
          onClick={handleSend}
          disabled={isLoading || (!input.trim() && !image)}
          className="w-8 h-8 flex items-center justify-center rounded-md bg-primary text-white disabled:bg-bg-lighter disabled:text-text-secondary hover:bg-primary-focus transition-colors focus:outline-none focus:ring-2 focus:ring-primary-focus flex-shrink-0"
          aria-label="Send message"
        >
          <SendIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};