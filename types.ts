
export enum VideoStyle {
  CORPORATE = 'corporate',
  EDUCATIONAL = 'educational',
  CINEMATIC = 'cinematic',
  EXPLAINER = 'explainer',
  SOCIAL_SHORT = 'social_short'
}

export enum AspectRatio {
  LANDSCAPE = '16:9',
  PORTRAIT = '9:16',
  SQUARE = '1:1'
}

export enum Resolution {
  DRAFT_720P = '720p',
  STANDARD_1080P = '1080p',
  ULTRA_4K = '4K'
}

export interface SEOData {
  suggestedTitle: string;
  description: string;
  tags: string[];
}

export interface Scene {
  id: string;
  text: string;
  visualPrompt: string;
  videoUrl?: string;
  audioUrl?: string;
  status: 'empty' | 'generating' | 'ready' | 'error';
  duration: number; // in seconds
}

export interface Project {
  id: string;
  title: string;
  style: VideoStyle;
  aspectRatio: AspectRatio;
  resolution: Resolution;
  targetLanguage: string;
  brandKitEnabled: boolean;
  scenes: Scene[];
  seoData?: SEOData;
}

export interface VoiceOption {
  id: string;
  name: string;
  gender: 'male' | 'female';
  category: 'Hype' | 'Educational' | 'Corporate';
}
