import React from 'react';
import { SoundTrack, SoundType, Language } from '../types';
import { SOUND_TRACKS, UI_LABELS } from '../constants';
import { Volume2, VolumeX, Music, CloudRain, Flame, Feather, Wind } from 'lucide-react';

interface MixerProps {
  volumes: Record<SoundType, number>;
  onVolumeChange: (id: SoundType, val: number) => void;
  isMuted: boolean;
  toggleMute: () => void;
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  language: Language;
}

const getIcon = (type: SoundType) => {
    switch (type) {
        case SoundType.FIRE: return <Flame size={18} />;
        case SoundType.RAIN: return <CloudRain size={18} />;
        case SoundType.MUSIC: return <Music size={18} />;
        case SoundType.QUILL: return <Feather size={18} />;
        case SoundType.WIND: return <Wind size={18} />;
        default: return <Volume2 size={18} />;
    }
}

const Mixer: React.FC<MixerProps> = ({ volumes, onVolumeChange, isMuted, toggleMute, isOpen, setIsOpen, language }) => {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col items-end">
      {/* Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 rounded-full bg-ebony/60 backdrop-blur-xl border border-silver/20 text-silver/80 flex items-center justify-center shadow-2xl hover:text-ivory hover:border-silver/50 hover:bg-ebony/80 hover:scale-105 transition-all duration-300 group"
        title="Audio Mixer"
      >
        {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </button>

      {/* Panel */}
      <div 
        className={`
          mt-4 bg-ebony/80 backdrop-blur-xl border border-silver/20 rounded-xl p-6 w-72 shadow-2xl origin-top-right transition-all duration-300 ease-out
          ${isOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 -translate-y-4 pointer-events-none'}
        `}
      >
        <div className="flex justify-between items-center mb-6 pb-2 border-b border-silver/10">
            <h3 className="text-silver font-magic text-sm tracking-widest uppercase">{UI_LABELS.atmosphere[language]}</h3>
            <button onClick={toggleMute} className="text-silver/50 hover:text-ivory text-xs uppercase font-bold tracking-wider transition-colors">
                {isMuted ? UI_LABELS.unmuteAll[language] : UI_LABELS.muteAll[language]}
            </button>
        </div>

        <div className="space-y-5">
            {SOUND_TRACKS.map((track) => (
                <div key={track.id} className="group">
                    <div className="flex items-center justify-between mb-2 text-ivory/80">
                        <div className="flex items-center gap-3">
                            <span className={`transition-colors duration-300 ${volumes[track.id] > 0 ? 'text-silver' : 'text-silver/30'}`}>
                                {getIcon(track.id)}
                            </span>
                            <span className="font-parchment text-lg leading-none mt-1 tracking-wide">{track.name[language]}</span>
                        </div>
                        <span className="text-xs font-mono text-silver/40 w-8 text-right">
                            {Math.round(volumes[track.id] * 100)}%
                        </span>
                    </div>
                    <input 
                        type="range" 
                        min="0" 
                        max="1" 
                        step="0.01"
                        value={volumes[track.id]}
                        onChange={(e) => onVolumeChange(track.id, parseFloat(e.target.value))}
                        disabled={isMuted}
                        className="
                          w-full h-1 bg-ebony/50 rounded-lg appearance-none cursor-pointer border border-silver/10
                          [&::-webkit-slider-thumb]:appearance-none
                          [&::-webkit-slider-thumb]:w-3
                          [&::-webkit-slider-thumb]:h-3
                          [&::-webkit-slider-thumb]:rounded-full
                          [&::-webkit-slider-thumb]:bg-silver
                          [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(192,192,192,0.5)]
                          [&::-webkit-slider-thumb]:transition-all
                          [&::-webkit-slider-thumb]:hover:scale-125
                          focus:outline-none
                        "
                    />
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Mixer;