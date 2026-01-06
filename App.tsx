import React, { useState, useEffect, useRef } from 'react';
import { SCENES, DEFAULT_CONTENT, UI_LABELS, DEFAULT_EDITOR_CONFIG } from './constants';
import { SceneId, UserSettings, Language, EditorConfig } from './types';
import SnowEffect from './components/SnowEffect';
import FireEffect from './components/FireEffect';
import RainEffect from './components/RainEffect';
import Editor from './components/Editor';
import SceneSelector from './components/SceneSelector';
import YouTubeAudio from './components/YouTubeAudio';
import LocalAudio from './components/LocalAudio'; 


import { Volume2, VolumeX } from 'lucide-react';

const STORAGE_KEY = 'lumos_study_data_v1';

const App: React.FC = () => {
  // --- State Initialization ---
  
  // Load initial state or defaults
  const getInitialState = (): UserSettings => {
    const saved = localStorage.getItem(STORAGE_KEY);
    
    // Default structure for customBgImages
    const defaultCustomBgs: Record<SceneId, string | null> = {
        [SceneId.GREAT_HALL]: null,
        [SceneId.GRYFFINDOR]: null,
        [SceneId.RAVENCLAW]: null,
        [SceneId.HUFFLEPUFF]: null,
        [SceneId.SLYTHERIN]: null,
    };

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Migration: Ensure language exists if loading from old format
        if (!parsed.language) {
            parsed.language = Language.EN;
        }
        // Migration: master volume
        if (parsed.masterVolume === undefined) {
            parsed.masterVolume = 80;
        }
        // Migration: Check if saved sceneId actually exists in new enum, fallback if not
        if (!Object.values(SceneId).includes(parsed.sceneId)) {
            parsed.sceneId = SceneId.GREAT_HALL;
        }
        // Migration: Editor Config
        if (!parsed.editorConfig) {
            parsed.editorConfig = DEFAULT_EDITOR_CONFIG;
        } else {
            // Ensure new fields exist in old configs
            if (parsed.editorConfig.rainOpacity === undefined) parsed.editorConfig.rainOpacity = DEFAULT_EDITOR_CONFIG.rainOpacity;
            if (parsed.editorConfig.shadow === undefined) parsed.editorConfig.shadow = DEFAULT_EDITOR_CONFIG.shadow;
            if (parsed.editorConfig.saturation === undefined) parsed.editorConfig.saturation = DEFAULT_EDITOR_CONFIG.saturation;
            if (parsed.editorConfig.fontSize === undefined) parsed.editorConfig.fontSize = DEFAULT_EDITOR_CONFIG.fontSize;
            if (parsed.editorConfig.lineHeight === undefined) parsed.editorConfig.lineHeight = DEFAULT_EDITOR_CONFIG.lineHeight;
            if (parsed.editorConfig.textHue === undefined) parsed.editorConfig.textHue = DEFAULT_EDITOR_CONFIG.textHue;
            if (parsed.editorConfig.bgBrightness === undefined) parsed.editorConfig.bgBrightness = DEFAULT_EDITOR_CONFIG.bgBrightness;
            if (parsed.editorConfig.bgContrast === undefined) parsed.editorConfig.bgContrast = DEFAULT_EDITOR_CONFIG.bgContrast;
            if (parsed.editorConfig.glassBlur === undefined) parsed.editorConfig.glassBlur = DEFAULT_EDITOR_CONFIG.glassBlur;
        }
        // Migration: Author Name
        if (!parsed.authorName) {
            parsed.authorName = "";
        }
        // Migration: Custom Bg (Convert old single string to new object structure or reset)
        if (!parsed.customBgImages) {
             parsed.customBgImages = defaultCustomBgs;
        } else {
            // Ensure all keys exist
            parsed.customBgImages = { ...defaultCustomBgs, ...parsed.customBgImages };
        }
        
        return parsed;
      } catch (e) {
        console.error("Failed to parse saved state", e);
      }
    }
    
    // Detect browser language for default
    const browserLang = typeof navigator !== 'undefined' && navigator.language.startsWith('zh') ? Language.ZH : Language.EN;

    return {
      language: browserLang,
      sceneId: SceneId.GREAT_HALL,
      isMuted: true, // Default to muted to avoid autoplay issues
      masterVolume: 80,
      editorContent: DEFAULT_CONTENT,
      lastActive: Date.now(),
      editorConfig: DEFAULT_EDITOR_CONFIG,
      authorName: "",
      customBgImages: defaultCustomBgs,
    };
  };

  const [settings, setSettings] = useState<UserSettings>(getInitialState);
  const [isEditorExpanded, setIsEditorExpanded] = useState(false);
  const [showUI, setShowUI] = useState(true);
  const [showVolumePanel, setShowVolumePanel] = useState(false);
  const volumePopoverRef = useRef<HTMLDivElement | null>(null);

  // --- Effects ---

  // UI Hider Timer
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const resetTimer = () => {
      setShowUI(true);
      clearTimeout(timeout);
      if (isEditorExpanded) {
          timeout = setTimeout(() => setShowUI(false), 3000);
      }
    };

    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keypress', resetTimer);
    
    return () => {
        window.removeEventListener('mousemove', resetTimer);
        window.removeEventListener('keypress', resetTimer);
        clearTimeout(timeout);
    };
  }, [isEditorExpanded]);

  // Persistence
  useEffect(() => {
    // Note: We do NOT persist customBgImages (blob URLs) to localStorage because they expire.
    const { customBgImages, ...persistentSettings } = settings;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistentSettings));
  }, [settings]);


  // --- Handlers ---

  const handleSceneChange = (id: SceneId) => {
    setSettings(prev => ({ ...prev, sceneId: id }));
  };

  const toggleMute = () => {
    setSettings(prev => ({ ...prev, isMuted: !prev.isMuted }));
  };

  const handleVolumeChange = (val: number) => {
    const clamped = Math.max(0, Math.min(100, val));
    setSettings(prev => ({ ...prev, masterVolume: clamped }));
  };

  // 点击外部关闭音量面板
  useEffect(() => {
    if (!showVolumePanel) return;
    const handler = (e: MouseEvent) => {
      if (volumePopoverRef.current && !volumePopoverRef.current.contains(e.target as Node)) {
        setShowVolumePanel(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showVolumePanel]);

  const toggleLanguage = () => {
    setSettings(prev => ({
        ...prev,
        language: prev.language === Language.EN ? Language.ZH : Language.EN
    }));
  };

  const handleContentSave = (content: string) => {
    setSettings(prev => ({ ...prev, editorContent: content }));
  };
  
  const handleEditorConfigChange = (config: EditorConfig) => {
    setSettings(prev => ({ ...prev, editorConfig: config }));
  };

  const handleAuthorNameChange = (name: string) => {
    setSettings(prev => ({ ...prev, authorName: name }));
  };

  const handleCustomBgUpload = (file: File | null) => {
    setSettings(prev => {
        const newImages = { ...prev.customBgImages };
        if (file) {
            newImages[prev.sceneId] = URL.createObjectURL(file);
        } else {
            newImages[prev.sceneId] = null;
        }
        return { ...prev, customBgImages: newImages };
    });
  };

  // Derived
  const currentScene = SCENES[settings.sceneId];
  // Prefer custom background for the CURRENT scene if set
  const activeBgImage = settings.customBgImages[settings.sceneId] || currentScene.bgImage;
  // 将主音量为 0 时视为静音
  const isAudioMuted = settings.isMuted || settings.masterVolume === 0;

  // Background Styles derived from settings
  const backgroundStyle = {
    filter: `brightness(${settings.editorConfig.bgBrightness}%) contrast(${settings.editorConfig.bgContrast}%) blur(${settings.editorConfig.glassBlur}px)`,
  };

  return (
    <div className="relative w-full h-screen overflow-hidden text-ivory selection:bg-midnight selection:text-ivory">
      
      {/* --- Ambient Audio (YouTube) --- */}
      <YouTubeAudio 
        videoId={currentScene.youtubeId} 
        isMuted={isAudioMuted} 
        volume={settings.masterVolume} 
      />

  {/* --- Local White Noise Audio --- */}
      {/* 👇 新增本地音频播放器 */}
      {currentScene.audioPath && (
        <LocalAudio 
          audioPath={currentScene.audioPath}
          isMuted={isAudioMuted}
          volume={settings.masterVolume}
        />
      )}
      
      {/* --- Background Layer --- */}
      <div 
        className="absolute inset-0 bg-ebony transition-colors duration-1000"
        style={backgroundStyle}
      >
        
        {/* 1. Base Static Image Layer (Always Visible) */}
        <div 
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out z-0"
            style={{ backgroundImage: `url(${activeBgImage})`, opacity: 0.8 }} // Base opacity slightly dimmed
        />

        {/* 2. Rain Shader Overlay (Controls opacity) */}
        {currentScene.hasRain && (
          <div 
            className="absolute inset-0 z-0" 
            style={{ opacity: settings.editorConfig.rainOpacity }}
          >
             <RainEffect bgImage={activeBgImage} />
          </div>
        )}
        
        {/* Color Grading Overlay - Adjusted for darker aesthetic */}
        <div 
          className="absolute inset-0 transition-all duration-1000 mix-blend-multiply pointer-events-none z-0"
          style={{ background: currentScene.overlayGradient }}
        />
        <div className="absolute inset-0 bg-black/40 pointer-events-none z-0" /> {/* Heavier Vignette for night feel */}
      </div>

      {/* --- Particle Effects --- */}
      {currentScene.hasSnow && <SnowEffect />}
      {currentScene.hasFire && <FireEffect />}

      {/* --- Main Content Area --- */}
      <main className="relative z-30 h-full flex flex-col items-center justify-center p-4">
        
        {/* Editor with Internal Header */}
        <div className="z-40 mt-0">
            <Editor 
                initialContent={settings.editorContent} 
                onSave={handleContentSave}
                isExpanded={isEditorExpanded}
                toggleExpand={() => setIsEditorExpanded(!isEditorExpanded)}
                language={settings.language}
                config={settings.editorConfig}
                onConfigChange={handleEditorConfigChange}
                sceneName={currentScene.name[settings.language]}
                sceneSubtext={currentScene.subtext[settings.language]}
                authorName={settings.authorName}
                onAuthorNameChange={handleAuthorNameChange}
                onCustomBgUpload={handleCustomBgUpload}
                currentCustomBg={settings.customBgImages[settings.sceneId]}
            />
        </div>

      </main>

      {/* --- Controls --- */}
      <div className={`transition-opacity duration-500 ${showUI ? 'opacity-100' : 'opacity-0'}`}>
          <SceneSelector 
            currentSceneId={settings.sceneId} 
            onChange={handleSceneChange} 
            language={settings.language}
          />
          
          {/* Simple Global Mute Toggle (Replaces Mixer) */}
          <div className="fixed top-4 right-4 z-50">
             <div className="relative flex flex-col items-end gap-2" ref={volumePopoverRef}>
                <button 
                   onClick={() => setShowVolumePanel(v => !v)}
                   className="w-12 h-12 rounded-full bg-ebony/60 backdrop-blur-xl border border-silver/20 text-silver/80 flex items-center justify-center shadow-2xl hover:text-ivory hover:border-silver/50 hover:bg-ebony/80 hover:scale-105 transition-all duration-300 group"
                   title="音量与静音"
                 >
                   {isAudioMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                 </button>
                 <div 
                   className={`
                     absolute right-0 top-16 w-56 bg-ebony/90 backdrop-blur-xl border border-silver/20 rounded-xl p-3 shadow-2xl transition-all duration-200
                     ${showVolumePanel ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-2 pointer-events-none'}
                   `}
                 >
                   <div className="flex justify-between items-center text-xs text-silver/70 mb-1">
                     <span>音量</span>
                     <span>{Math.round(settings.masterVolume)}%</span>
                   </div>
                   <input
                     type="range"
                     min="0"
                     max="100"
                     step="1"
                     value={settings.masterVolume}
                     onChange={(e) => handleVolumeChange(Number(e.target.value))}
                     className="w-full h-1 bg-ebony/50 rounded-lg appearance-none cursor-pointer border border-silver/10
                       [&::-webkit-slider-thumb]:appearance-none
                       [&::-webkit-slider-thumb]:w-3
                       [&::-webkit-slider-thumb]:h-3
                       [&::-webkit-slider-thumb]:rounded-full
                       [&::-webkit-slider-thumb]:bg-silver
                       [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(192,192,192,0.5)]
                       [&::-webkit-slider-thumb]:transition-all
                       [&::-webkit-slider-thumb]:hover:scale-125
                       focus:outline-none"
                   />
                 </div>
             </div>
          </div>

          {/* Language Switcher Button (Top Right, left of Volume) */}
          <button 
             onClick={toggleLanguage}
             className="fixed top-4 right-20 z-50 w-12 h-12 rounded-full bg-ebony/60 backdrop-blur-xl border border-silver/20 text-silver/80 flex items-center justify-center shadow-2xl hover:text-ivory hover:border-silver/50 hover:bg-ebony/80 hover:scale-105 transition-all duration-300 group font-magic text-xs"
             title="Switch Language"
          >
             {settings.language === Language.EN ? 'EN' : '中'}
          </button>
      </div>

    </div>
  );
};

export default App;