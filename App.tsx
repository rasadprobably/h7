import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { AIMode, ChatSession, Message } from './types';
import { LOCALSTORAGE_KEY } from './constants';
import { geminiService } from './services/geminiService';

const fileToBase64 = (file: File): Promise<{ mimeType: string, data: string }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            const mimeType = result.split(',')[0].split(':')[1].split(';')[0];
            const data = result.split(',')[1];
            resolve({ mimeType, data });
        };
        reader.onerror = error => reject(error);
    });
};

function App() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [isChatFullscreen, setChatFullscreen] = useState(false);
  const [isFocusMode, setFocusMode] = useState(false);
  const [imageToSend, setImageToSend] = useState<File | null>(null);

  useEffect(() => {
    try {
      const savedSessions = localStorage.getItem(LOCALSTORAGE_KEY);
      if (savedSessions) {
        const parsedSessions: ChatSession[] = JSON.parse(savedSessions);
        setSessions(parsedSessions);
        if (parsedSessions.length > 0) {
            const sortedSessions = [...parsedSessions].sort((a,b) => b.createdAt - a.createdAt);
            setActiveSessionId(sortedSessions[0].id);
        }
      }
    } catch (error) {
        console.error("Failed to load sessions from localStorage", error);
    }
  }, []);

  useEffect(() => {
    try {
      if (sessions.length > 0) {
        localStorage.setItem(LOCALSTORAGE_KEY, JSON.stringify(sessions));
      } else if (localStorage.getItem(LOCALSTORAGE_KEY)) {
        localStorage.removeItem(LOCALSTORAGE_KEY);
      }
    } catch (error) {
        console.error("Failed to save sessions to localStorage", error);
    }
  }, [sessions]);

  const handleStartNewChat = () => {
    const newSession: ChatSession = {
      id: `session-${Date.now()}`,
      title: 'New Chat',
      messages: [],
      mode: AIMode.STANDARD,
      createdAt: Date.now(),
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };
  
  const handleSelectSession = (id: string) => {
    setActiveSessionId(id);
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const handleDeleteSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id));
    if (activeSessionId === id) {
      const remainingSessions = sessions.filter(s => s.id !== id);
      const sorted = remainingSessions.sort((a,b) => b.createdAt - a.createdAt);
      setActiveSessionId(sorted.length > 0 ? sorted[0].id : null);
    }
  };
  
  const handleRenameSession = (id: string, newTitle: string) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, title: newTitle } : s));
  };

  const handleChangeMode = (mode: AIMode) => {
    if (!activeSessionId || sessions.find(s=>s.id === activeSessionId)?.messages.length || 0 > 0) return;
    setSessions(prev => 
      prev.map(s => s.id === activeSessionId ? { ...s, mode } : s)
    );
  };
  
  const handleSendMessage = async (prompt: string, image?: File) => {
    if (!activeSessionId) return;

    const activeSession = sessions.find(s => s.id === activeSessionId);
    if (!activeSession) return;
    
    const userMessage: Message = { 
        role: 'user', 
        content: prompt,
        imageUrl: image ? URL.createObjectURL(image) : undefined,
    };
    
    const updatedSessions = sessions.map(s => 
        s.id === activeSessionId 
            ? { ...s, messages: [...s.messages, userMessage] } 
            : s
    );
    setSessions(updatedSessions);
    setIsLoading(true);

    if (activeSession.messages.length === 0) {
        geminiService.generateTitle(prompt || "Image Analysis").then(title => {
            handleRenameSession(activeSessionId, title);
        });
    }

    try {
        const imagePayload = image ? await fileToBase64(image) : undefined;
        const response = await geminiService.generateResponse(activeSession.messages, prompt, activeSession.mode, imagePayload);
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        
        let sources: { uri: string; title: string }[] = [];
        if (groundingChunks) {
          sources = groundingChunks
            .map((chunk: any) => chunk.web)
            .filter(Boolean)
            .map((web: any) => ({ uri: web.uri, title: web.title }));
        }

        const modelMessage: Message = { 
            role: 'model', 
            content: response.text,
            sources: sources.length > 0 ? sources : undefined
        };
        setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, messages: [...s.messages, modelMessage] } : s));

    } catch (error) {
        console.error("Error generating response:", error);
        const errorMessage: Message = { role: 'model', content: "Sorry, I encountered an error. Please try again." };
        setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, messages: [...s.messages, errorMessage] } : s));
    } finally {
        setIsLoading(false);
    }
  };

  const activeSession = sessions.find(session => session.id === activeSessionId) || null;

  const handleCloseChat = () => setActiveSessionId(null);
  const handleToggleFullscreen = () => setChatFullscreen(prev => !prev);
  const handleToggleSidebar = () => setSidebarOpen(prev => !prev);
  const handleToggleFocusMode = () => setFocusMode(prev => !prev);

  return (
    <div className="h-screen w-screen flex flex-col bg-bg-dark font-sans overflow-hidden">
      <div className={`transition-all duration-300 ease-in-out ${isFocusMode ? 'max-h-0 opacity-0 overflow-hidden' : 'max-h-12 opacity-100'}`}>
        <Navbar onToggleSidebar={handleToggleSidebar} />
      </div>
      <div className="flex flex-1 min-h-0">
        {!isChatFullscreen && (
          <Sidebar 
            sessions={sessions}
            activeSessionId={activeSessionId}
            onNewChat={handleStartNewChat}
            onSelectSession={handleSelectSession}
            onDeleteSession={handleDeleteSession}
            onRenameSession={handleRenameSession}
            isOpen={isSidebarOpen}
          />
        )}
        {!isChatFullscreen && isSidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/50 z-10 md:hidden" />}
        <main className="flex-1 flex flex-col min-w-0">
          <ChatWindow 
            session={activeSession}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            onChangeMode={handleChangeMode}
            onCloseChat={handleCloseChat}
            onMinimize={handleToggleFocusMode}
            onFullscreen={handleToggleFullscreen}
            isFocusMode={isFocusMode}
            image={imageToSend}
            setImage={setImageToSend}
          />
        </main>
      </div>
    </div>
  );
}

export default App;