
export enum AIMode {
  QUICK = 'QUICK',
  STANDARD = 'STANDARD',
  DEEP_THOUGHT = 'DEEP_THOUGHT',
  WEB_SEARCH = 'WEB_SEARCH',
}

export interface Message {
  role: 'user' | 'model';
  content: string;
  sources?: { uri: string; title: string }[];
  imageUrl?: string; // Added to store URL for uploaded images
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  mode: AIMode;
  createdAt: number;
}