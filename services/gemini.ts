
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { Scene, VideoStyle, AspectRatio, Project, SEOData } from "../types";

export const checkApiKey = async (): Promise<boolean> => {
  if (typeof (window as any).aistudio?.hasSelectedApiKey === 'function') {
    return await (window as any).aistudio.hasSelectedApiKey();
  }
  return false;
};

export const openApiKeySelection = async (): Promise<void> => {
  if (typeof (window as any).aistudio?.openSelectKey === 'function') {
    await (window as any).aistudio.openSelectKey();
  }
};

export class GeminiService {
  constructor() {}

  async magicPromptToProject(prompt: string): Promise<Partial<Project>> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Transform this user request into a high-level video project structure. Detect the desired language, style, and content. Request: ${prompt}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            style: { type: Type.STRING },
            aspectRatio: { type: Type.STRING },
            targetLanguage: { type: Type.STRING },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  visualPrompt: { type: Type.STRING },
                  duration: { type: Type.NUMBER }
                },
                required: ["text", "visualPrompt", "duration"]
              }
            }
          },
          required: ["title", "style", "aspectRatio", "targetLanguage", "scenes"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  }

  async generateSEO(project: Project): Promise<SEOData> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const scriptContent = project.scenes.map(s => s.text).join(' ');
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate professional SEO metadata (Title, Description, Tags) for a video with this script: ${scriptContent}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedTitle: { type: Type.STRING },
            description: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["suggestedTitle", "description", "tags"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  }

  async scriptToScenes(script: string, style: VideoStyle): Promise<Partial<Scene>[]> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Break this script into logical scenes for a ${style} video. For each scene, provide a descriptive visual prompt and the corresponding narration text. Script: ${script}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              visualPrompt: { type: Type.STRING },
              duration: { type: Type.NUMBER }
            },
            required: ["text", "visualPrompt", "duration"]
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  }

  async generateSceneVideo(prompt: string, aspectRatio: AspectRatio): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio as any
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  }

  async generateSpeech(text: string, voiceName: string = 'Kore'): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("Audio generation failed");

    const audioData = this.decodeBase64(base64Audio);
    const blob = new Blob([audioData], { type: 'audio/pcm' }); 
    return URL.createObjectURL(blob);
  }

  private decodeBase64(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }
}
