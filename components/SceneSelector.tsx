import React, { useState } from 'react';
import { SCENES, UI_LABELS } from '../constants';
import { SceneId, Language } from '../types';
import { Map, ChevronDown } from 'lucide-react';

interface SceneSelectorProps {
  currentSceneId: SceneId;
  onChange: (id: SceneId) => void;
  language: Language;
}

const SceneSelector: React.FC<SceneSelectorProps> = ({ currentSceneId, onChange, language }) => {
  const [isOpen, setIsOpen] = useState(false);
  const currentScene = SCENES[currentSceneId];

  return (
    <div className="fixed top-4 left-4 z-50">
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-3 px-5 py-3 bg-ebony/60 backdrop-blur-xl border border-silver/20 rounded-lg text-silver/80 hover:text-ivory hover:border-silver/50 hover:bg-ebony/80 transition-all duration-300 shadow-2xl group"
        >
          <Map size={18} className="text-silver group-hover:text-ivory transition-colors" />
          <div className="flex flex-col items-start text-left">
              <span className="text-[10px] text-silver/50 uppercase tracking-widest font-bold">{UI_LABELS.location[language]}</span>
              <span className="font-magic text-sm text-ivory">{currentScene.name[language]}</span>
          </div>
          <ChevronDown size={16} className={`ml-2 text-silver/50 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 mt-2 w-64 bg-ebony/80 backdrop-blur-xl border border-silver/20 rounded-lg shadow-2xl overflow-hidden py-1 animate-in fade-in zoom-in-95 duration-200">
            {Object.values(SCENES).map((scene) => (
              <button
                key={scene.id}
                onClick={() => {
                  onChange(scene.id);
                  setIsOpen(false);
                }}
                className={`
                  w-full px-4 py-3 flex items-start gap-3 transition-colors text-left
                  ${currentSceneId === scene.id ? 'bg-midnight/50 border-l-2 border-silver' : 'hover:bg-ebony/50 border-l-2 border-transparent'}
                `}
              >
                 {/* Dot color stays true to the scene logic, but we might want to mute it slightly if too bright? Keeping as is for identification. */}
                 <div className="w-2 h-2 rounded-full mt-2 shrink-0 opacity-80" style={{ backgroundColor: scene.primaryColor }} />
                 <div>
                    <div className={`font-magic text-sm ${currentSceneId === scene.id ? 'text-ivory' : 'text-silver/70'}`}>
                        {scene.name[language]}
                    </div>
                    <div className="text-xs text-silver/40 font-serif italic mt-0.5">
                        {scene.description[language]}
                    </div>
                 </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SceneSelector;