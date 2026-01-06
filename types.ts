

export enum SceneId {
  GREAT_HALL = 'GREAT_HALL',
  GRYFFINDOR = 'GRYFFINDOR',
  RAVENCLAW = 'RAVENCLAW',
  HUFFLEPUFF = 'HUFFLEPUFF',
  SLYTHERIN = 'SLYTHERIN',
}

export enum Language {
  EN = 'en',
  ZH = 'zh',
}

export enum SoundType {
  FIRE = 'FIRE',
  RAIN = 'RAIN',
  WIND = 'WIND',
  QUILL = 'QUILL',
  MUSIC = 'MUSIC',
}

export interface SoundTrack {
  id: SoundType;
  name: Record<Language, string>;
}

export interface SceneConfig {
  id: SceneId;
  name: Record<Language, string>;
  description: Record<Language, string>;
  subtext: Record<Language, string>;
  bgImage: string; // URL
  youtubeId: string; // New: YouTube Video ID for ambience
  primaryColor: string; // Tailwind class or hex
  accentColor: string;
  hasSnow: boolean;
  hasFire: boolean;
  hasRain: boolean; 
  overlayGradient: string;
  audioPath?: string; // 可选本地环境音
}

export interface EditorConfig {
  // --- Category 1: Editor Window ---
  opacity: number;      // Background opacity
  blur: number;         // Backdrop blur (glass effect)
  borderRadius: number; // Corner radius
  shadow: number;       // New: Box shadow intensity
  saturation: number;   // New: Backdrop saturation
  fontSize: number;     // Editor font size (px)
  lineHeight: number;   // Editor line height (unitless)
  textHue: number;      // Editor text hue (0-360)

  // --- Category 2: Background Image ---
  bgBrightness: number; // New: CSS brightness filter
  bgContrast: number;   // New: CSS contrast filter

  // --- Category 3: Atmosphere ---
  rainOpacity: number;  // Layer opacity for rain
  glassBlur: number;    // New: CSS blur for the background layer (foggy glass feel)
}

export interface UserSettings {
  language: Language;
  sceneId: SceneId;
  isMuted: boolean; // Simplified: Global mute only
  masterVolume: number; // 0-100 全局音量
  editorContent: string;
  lastActive: number;
  editorConfig: EditorConfig;
  authorName: string;
  customBgImages: Record<SceneId, string | null>;
}
