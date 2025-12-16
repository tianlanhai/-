export interface FileData {
  file: File;
  previewUrl: string;
  base64: string;
  mimeType: string;
}

export enum AppMode {
  EDIT_IMAGE = 'EDIT_IMAGE',
  ANIMATE_VIDEO = 'ANIMATE_VIDEO',
}

export interface GeneratedContent {
  type: 'image' | 'video';
  url: string;
}

export interface VeoConfig {
  aspectRatio: '16:9' | '9:16';
  resolution: '720p' | '1080p';
}

// Extend Window interface for AI Studio specific methods
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}