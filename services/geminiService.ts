import { GoogleGenAI, GenerateContentResponse, Content } from "@google/genai";
import { AIMode, Message } from '../types';
import { AI_MODELS, AI_SYSTEM_INSTRUCTION, AI_TITLE_PROMPT } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const generateResponse = async (history: Message[], prompt: string, mode: AIMode, image?: { mimeType: string; data: string }): Promise<GenerateContentResponse> => {
  const modelName = AI_MODELS[mode];
  
  const contents: Content[] = history.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.content }],
  }));

  // Fix: Explicitly type `userParts` to allow both text and inlineData parts, resolving a TypeScript error.
  const userParts: Content['parts'] = [{ text: prompt }];
  if (image) {
      userParts.push({
          inlineData: {
              mimeType: image.mimeType,
              data: image.data,
          },
      });
  }
  contents.push({ role: 'user', parts: userParts });

  const config: any = {
    systemInstruction: AI_SYSTEM_INSTRUCTION,
  };
  const tools: any[] = [];
  
  if (mode === AIMode.DEEP_THOUGHT) {
    config.thinkingConfig = { thinkingBudget: 32768 };
  }
  
  if (mode === AIMode.WEB_SEARCH) {
    tools.push({ googleSearch: {} });
  }

  const response = await ai.models.generateContent({
    model: modelName,
    contents: contents,
    config,
    tools,
  });

  return response;
};

const generateTitle = async (firstMessage: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: AI_TITLE_PROMPT(firstMessage),
        });
        const title = response.text.replace(/"/g, '').trim();
        return title || "New Chat";
    } catch (error) {
        console.error("Error generating title:", error);
        return "New Chat";
    }
};

export const geminiService = {
  generateResponse,
  generateTitle,
};