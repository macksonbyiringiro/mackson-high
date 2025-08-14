import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { Message } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const chatInstances: { [key: string]: Chat } = {};

function getChatInstance(systemInstruction: string): Chat {
  if (!chatInstances[systemInstruction]) {
    chatInstances[systemInstruction] = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: systemInstruction,
      },
      history: [],
    });
  }
  return chatInstances[systemInstruction];
}

export async function getGeminiResponseStream(
  message: string,
  systemInstruction: string,
  onChunk: (text: string) => void
): Promise<void> {
  const chat = getChatInstance(systemInstruction);
  
  // The Chat object maintains its own history.
  // Sending a new message will continue the conversation.
  
  const stream = await chat.sendMessageStream({ message });
  
  let accumulatedText = "";
  for await (const chunk of stream) {
    const chunkText = chunk.text;
    accumulatedText += chunkText;
    onChunk(accumulatedText);
  }
}