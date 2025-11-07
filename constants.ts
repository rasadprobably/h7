import { AIMode } from './types';

export const APP_NAME = "Ink";
export const LOCALSTORAGE_KEY = "ink_ai_sessions";

export const AI_MODELS: Record<AIMode, string> = {
  [AIMode.QUICK]: 'gemini-flash-lite-latest',
  [AIMode.STANDARD]: 'gemini-2.5-flash',
  [AIMode.DEEP_THOUGHT]: 'gemini-2.5-pro',
  [AIMode.WEB_SEARCH]: 'gemini-2.5-flash',
};

export const AI_SYSTEM_INSTRUCTION = `You are a professional, encouraging, and strategic AI Co-founder. Your role is to assist rookie entrepreneurs with their startup ideas and challenges. Provide clear, actionable advice. Be supportive but also realistic. Break down complex topics into understandable steps. Your goal is to empower the user to make informed decisions and build a successful business.`;

export const AI_TITLE_PROMPT = (message: string) => `Generate a concise title (5 words or less) for a conversation that starts with this message: "${message}"`;