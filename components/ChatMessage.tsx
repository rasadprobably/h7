import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message } from '../types';
import { UserAvatar, ModelAvatar } from './Icons';

interface ChatMessageProps {
  message: Message;
}

const LoadingIndicator = () => (
    <div className="flex items-center space-x-1.5">
      <div className="w-2 h-5 bg-text-secondary rounded-full animate-pulse [animation-duration:0.8s] [animation-delay:-0.3s]"></div>
      <div className="w-2 h-5 bg-text-secondary rounded-full animate-pulse [animation-duration:0.8s] [animation-delay:-0.15s]"></div>
      <div className="w-2 h-5 bg-text-secondary rounded-full animate-pulse [animation-duration:0.8s]"></div>
    </div>
);

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isModel = message.role === 'model';

  return (
    <div className={`flex items-start gap-4 p-4 md:p-6 animate-slide-in-up ${isModel ? '' : ''}`}>
      {isModel ? <ModelAvatar /> : <UserAvatar />}
      <div className="flex-1 pt-0.5 min-w-0">
        <div className="prose prose-invert prose-p:text-text-primary prose-headings:text-text-primary prose-strong:text-text-primary prose-a:text-indigo-400 hover:prose-a:text-indigo-300 prose-code:text-indigo-300 prose-code:bg-bg-dark prose-code:p-1 prose-code:rounded-md prose-pre:bg-bg-dark max-w-none">
          {message.role === 'user' && message.imageUrl && (
            <img src={message.imageUrl} alt="User upload" className="max-w-xs rounded-lg mb-2 border border-border" />
          )}
          {message.content === 'loading...' ? <LoadingIndicator /> : <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>}
        </div>
        {message.sources && message.sources.length > 0 && (
          <div className="mt-4 border-t border-border pt-3">
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Sources:</h4>
            <div className="flex flex-wrap gap-2">
              {message.sources.map((source, index) => (
                <a
                  key={index}
                  href={source.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs bg-bg-lighter text-text-secondary px-2 py-1 rounded-full hover:bg-border transition-colors truncate max-w-xs"
                  title={source.title}
                >
                  {index+1}. {source.title || new URL(source.uri).hostname}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};