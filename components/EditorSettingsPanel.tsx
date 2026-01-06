import React, { useRef } from 'react';
import { EditorConfig, Language } from '../types';
import { UI_LABELS } from '../constants';
import { X, ImagePlus, RotateCcw } from 'lucide-react';

interface EditorSettingsPanelProps {
  config: EditorConfig;
  onChange: (config: EditorConfig) => void;
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onCustomBgUpload: (file: File | null) => void;
  currentCustomBg: string | null;
}

const EditorSettingsPanel: React.FC<EditorSettingsPanelProps> = ({ 
  config, 
  onChange, 
  isOpen, 
  onClose, 
  language,
  onCustomBgUpload,
  currentCustomBg
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateConfig = (key: keyof EditorConfig, value: number) => {
    onChange({ ...config, [key]: value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onCustomBgUpload(e.target.files[0]);
    }
  };

  const handleResetBg = () => {
    onCustomBgUpload(null);
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  // Reusable Slider Component
  const SliderControl = ({ 
    label, 
    value, 
    min, 
    max, 
    step, 
    onValueChange, 
    displayValue,
    unit = '' 
  }: { 
    label: string, 
    value: number, 
    min: number, 
    max: number, 
    step: number, 
    onValueChange: (val: number) => void,
    displayValue?: string | number,
    unit?: string 
  }) => (
    <div className="group">
        <div className="flex justify-between items-center mb-1">
            <label className="text-[10px] font-magic text-amber-500/80 tracking-widest drop-shadow-[0_0_2px_rgba(245,158,11,0.5)]">
                {label}
            </label>
            <span className="text-[10px] font-mono text-amber-300 opacity-60">
                {displayValue ?? value}{unit}
            </span>
        </div>
        <input 
            type="range" 
            min={min} 
            max={max} 
            step={step} 
            value={isNaN(value) ? min : value}
            onChange={(e) => onValueChange(parseFloat(e.target.value))}
            onMouseDown={(e) => e.stopPropagation()} 
            onTouchStart={(e) => e.stopPropagation()} 
            className="w-full h-1 bg-amber-900/30 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber-400 [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(251,191,36,0.8)] [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-125 focus:outline-none"
        />
    </div>
  );

  return (
    <div 
      className={`
        absolute left-full top-0 ml-4 w-72 bg-black/60 backdrop-blur-xl border border-amber-500/30 rounded-lg shadow-[0_0_30px_rgba(0,0,0,0.5)] p-5
        transition-all duration-500 ease-out origin-top-left z-50 overflow-y-auto max-h-[80vh] scrollbar-thin scrollbar-thumb-amber-500/20
        ${isOpen ? 'opacity-100 scale-100 translate-x-0 pointer-events-auto' : 'opacity-0 scale-90 -translate-x-4 pointer-events-none'}
      `}
      onMouseDown={(e) => e.stopPropagation()} 
      onTouchStart={(e) => e.stopPropagation()}
    >
      <div className="flex justify-between items-center mb-4 border-b border-amber-500/20 pb-2 sticky top-0 bg-black/20 backdrop-blur-sm z-10">
        <h3 className="font-magic text-amber-400 drop-shadow-[0_0_5px_rgba(251,191,36,0.6)] text-sm tracking-[0.2em] uppercase">
            {UI_LABELS.settings.title[language]}
        </h3>
        <button onClick={onClose} className="text-amber-500/50 hover:text-amber-300 transition-colors">
            <X size={16} />
        </button>
      </div>

      <div className="space-y-6">
        
        {/* --- Category 1: Editor Window --- */}
        <div>
            <h4 className="text-[10px] uppercase text-silver/40 font-bold mb-3 border-l-2 border-amber-500/30 pl-2">
                {UI_LABELS.settings.catEditor[language]}
            </h4>
            <div className="space-y-4 pl-1">
                <SliderControl 
                    label={UI_LABELS.settings.fontSize[language]} 
                    value={config.fontSize} unit="px"
                    min={14} max={32} step={1}
                    onValueChange={(val) => updateConfig('fontSize', val)}
                />

                <SliderControl 
                    label={UI_LABELS.settings.textColor[language]} 
                    value={config.textHue} unit="°" 
                    min={0} max={360} step={1} 
                    onValueChange={(val) => updateConfig('textHue', val)} 
                />

                <SliderControl 
                    label={UI_LABELS.settings.lineHeight[language]} 
                    value={config.lineHeight} 
                    displayValue={config.lineHeight.toFixed(2)}
                    min={1.2} max={2.2} step={0.05} 
                    onValueChange={(val) => updateConfig('lineHeight', val)} 
                />

                {/* Opacity: Stored 0-1, Displayed 0-100 */}
                <SliderControl 
                    label={UI_LABELS.settings.opacity[language]} 
                    value={Math.round(config.opacity * 100)} 
                    displayValue={Math.round(config.opacity * 100)}
                    unit="%" 
                    min={0} max={100} step={1} 
                    onValueChange={(val) => updateConfig('opacity', val / 100)} 
                />
                
                <SliderControl 
                    label={UI_LABELS.settings.blur[language]} 
                    value={config.blur} unit="px" 
                    min={0} max={40} step={1} 
                    onValueChange={(val) => updateConfig('blur', val)} 
                />
                
                <SliderControl 
                    label={UI_LABELS.settings.shadow[language]} 
                    value={config.shadow} unit="px" 
                    min={0} max={100} step={1} 
                    onValueChange={(val) => updateConfig('shadow', val)} 
                />
                
                <SliderControl 
                    label={UI_LABELS.settings.saturation[language]} 
                    value={config.saturation} unit="%" 
                    min={0} max={200} step={5} 
                    onValueChange={(val) => updateConfig('saturation', val)} 
                />
                
                 <SliderControl 
                    label={UI_LABELS.settings.radius[language]} 
                    value={config.borderRadius} unit="px" 
                    min={0} max={50} step={1} 
                    onValueChange={(val) => updateConfig('borderRadius', val)} 
                />
            </div>
        </div>

        {/* --- Category 2: Background Image --- */}
        <div>
            <h4 className="text-[10px] uppercase text-silver/40 font-bold mb-3 border-l-2 border-amber-500/30 pl-2">
                {UI_LABELS.settings.catBg[language]}
            </h4>
            <div className="space-y-4 pl-1">
                <SliderControl 
                    label={UI_LABELS.settings.brightness[language]} 
                    value={config.bgBrightness} unit="%" 
                    min={20} max={200} step={5} 
                    onValueChange={(val) => updateConfig('bgBrightness', val)} 
                />
                <SliderControl 
                    label={UI_LABELS.settings.contrast[language]} 
                    value={config.bgContrast} unit="%" 
                    min={50} max={200} step={5} 
                    onValueChange={(val) => updateConfig('bgContrast', val)} 
                />

                {/* Upload Custom BG */}
                <div className="pt-2">
                    <input 
                        type="file" 
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                    />
                    
                    {!currentCustomBg ? (
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded bg-amber-900/20 border border-amber-500/30 text-amber-200/80 hover:bg-amber-900/40 hover:text-amber-100 hover:border-amber-400/50 transition-all text-xs"
                        >
                            <ImagePlus size={14} />
                            {UI_LABELS.settings.upload[language]}
                        </button>
                    ) : (
                        <div className="flex gap-2">
                             <button 
                                onClick={() => fileInputRef.current?.click()}
                                className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded bg-emerald-900/20 border border-emerald-500/30 text-emerald-200/80 hover:bg-emerald-900/40 hover:text-emerald-100 hover:border-emerald-400/50 transition-all text-xs"
                            >
                                <ImagePlus size={14} />
                                {UI_LABELS.settings.upload[language]}
                            </button>
                            <button 
                                onClick={handleResetBg}
                                className="flex items-center justify-center p-2 rounded bg-red-900/20 border border-red-500/30 text-red-200/80 hover:bg-red-900/40 hover:text-red-100 hover:border-red-400/50 transition-all"
                                title={UI_LABELS.settings.reset[language]}
                            >
                                <RotateCcw size={14} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* --- Category 3: Atmosphere --- */}
        <div>
            <h4 className="text-[10px] uppercase text-silver/40 font-bold mb-3 border-l-2 border-amber-500/30 pl-2">
                {UI_LABELS.settings.catAtmosphere[language]}
            </h4>
            <div className="space-y-4 pl-1">
                {/* Rain Opacity: Stored 0-1, Displayed 0-100 */}
                <SliderControl 
                    label={UI_LABELS.settings.rain[language]} 
                    value={Math.round(config.rainOpacity * 100)} 
                    displayValue={Math.round(config.rainOpacity * 100)}
                    unit="%" 
                    min={0} max={100} step={1} 
                    onValueChange={(val) => updateConfig('rainOpacity', val / 100)} 
                />
                
                <SliderControl 
                    label={UI_LABELS.settings.glassBlur[language]} 
                    value={config.glassBlur} unit="px" 
                    min={0} max={20} step={1} 
                    onValueChange={(val) => updateConfig('glassBlur', val)} 
                />
            </div>
        </div>

      </div>
    </div>
  );
};

export default EditorSettingsPanel;