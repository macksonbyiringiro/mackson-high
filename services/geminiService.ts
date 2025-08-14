
import { GoogleGenAI, Chat, GenerateContentResponse, Part } from "@google/genai";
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
  image: { base64: string; mimeType: string } | null,
  systemInstruction: string,
  onChunk: (text: string) => void
): Promise<void> {
  const chat = getChatInstance(systemInstruction);
  
  const messageParts: Part[] = [];

  if (image) {
    messageParts.push({
      inlineData: {
        data: image.base64,
        mimeType: image.mimeType,
      },
    });
  }
  
  // A text part is recommended for multimodal requests.
  messageParts.push({ text: message });
  
  const stream = await chat.sendMessageStream({ message: messageParts });
  
  let accumulatedText = "";
  for await (const chunk of stream) {
    const chunkText = chunk.text;
    accumulatedText += chunkText;
    onChunk(accumulatedText);
  }
}
