import React, { useState, useEffect, useRef, useCallback } from 'react';
import { DEFAULT_CONTENT, UI_LABELS } from '../constants';
import { Language, EditorConfig } from '../types';
import EditorSettingsPanel from './EditorSettingsPanel';
import { Settings2, Maximize2, Minimize2, Edit3 } from 'lucide-react';

interface EditorProps {
  initialContent: string;
  onSave: (content: string) => void;
  isExpanded: boolean;
  toggleExpand: () => void;
  language: Language;
  config: EditorConfig;
  onConfigChange: (config: EditorConfig) => void;
  sceneName: string;
  sceneSubtext: string;
  authorName: string;
  onAuthorNameChange: (name: string) => void;
  onCustomBgUpload: (file: File | null) => void;
  currentCustomBg: string | null;
}

const SNAP_THRESHOLD = 25; 
const SNAP_MARGIN = 24; 

const Editor: React.FC<EditorProps> = ({ 
  initialContent, 
  onSave, 
  isExpanded, 
  toggleExpand, 
  language,
  config,
  onConfigChange,
  sceneName,
  sceneSubtext,
  authorName,
  onAuthorNameChange,
  onCustomBgUpload,
  currentCustomBg
}) => {
  const [content, setContent] = useState(initialContent || DEFAULT_CONTENT);
  const [lastSaved, setLastSaved] = useState<Date>(new Date());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // --- Dragging (Position) State ---
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const startPos = useRef({ x: 0, y: 0 });
  const [isSnapped, setIsSnapped] = useState(false); 

  // --- Resizing (Size) State ---
  const [customSize, setCustomSize] = useState<{ width: number; height: number } | null>(null);
  const [isResizing, setIsResizing] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const resizeStart = useRef({ x: 0, y: 0 });
  const startSize = useRef({ width: 0, height: 0 });

  const textColor = `hsl(${config.textHue}, 80%, 85%)`;

  const authorInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleDragMove);
      document.removeEventListener('mouseup', handleDragEnd);
      document.removeEventListener('touchmove', handleDragMove);
      document.removeEventListener('touchend', handleDragEnd);
      
      document.removeEventListener('mousemove', handleResizeMove);
      document.removeEventListener('mouseup', handleResizeEnd);
      document.removeEventListener('touchmove', handleResizeMove);
      document.removeEventListener('touchend', handleResizeEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setContent(newText);
    onSave(newText);
    setLastSaved(new Date());
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleToggleMode = () => {
    setCustomSize(null); 
    setPosition({ x: 0, y: 0 }); 
    setIsSnapped(false);
    toggleExpand();
  };

  // --- Drag Handlers (Position) ---

  const handleDragMove = useCallback((e: MouseEvent | TouchEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;

    const dx = clientX - dragStart.current.x;
    const dy = clientY - dragStart.current.y;

    let nextY = startPos.current.y + dy;
    const currentHeight = editorRef.current?.offsetHeight || 0;
    
    const topEdgeY = (window.innerHeight / 2) + nextY - (currentHeight / 2);

    let snapped = false;
    if (Math.abs(topEdgeY - SNAP_MARGIN) < SNAP_THRESHOLD) {
        nextY = SNAP_MARGIN - (window.innerHeight / 2) + (currentHeight / 2);
        snapped = true;
    }
    
    setIsSnapped(snapped);
    setPosition({
      x: startPos.current.x + dx,
      y: nextY
    });
  }, []);

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
    setTimeout(() => setIsSnapped(false), 500); 

    document.removeEventListener('mousemove', handleDragMove);
    document.removeEventListener('mouseup', handleDragEnd);
    document.removeEventListener('touchmove', handleDragMove);
    document.removeEventListener('touchend', handleDragEnd);
  }, [handleDragMove]);

  const handleDragStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if ((e.target as HTMLElement).closest('input, button, .resize-handle')) return;

    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    setIsDragging(true);
    dragStart.current = { x: clientX, y: clientY };
    startPos.current = { ...position };

    document.addEventListener('mousemove', handleDragMove);
    document.addEventListener('mouseup', handleDragEnd);
    document.addEventListener('touchmove', handleDragMove);
    document.addEventListener('touchend', handleDragEnd);
  }, [position, handleDragMove, handleDragEnd]);

  // --- Resize Handlers (Size) ---

  const handleResizeMove = useCallback((e: MouseEvent | TouchEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;

    const dx = clientX - resizeStart.current.x;
    const dy = clientY - resizeStart.current.y;

    const nextWidth = Math.max(300, startSize.current.width + dx);
    const nextHeight = Math.max(200, startSize.current.height + dy);
    
    const effectiveDx = nextWidth - startSize.current.width;
    const effectiveDy = nextHeight - startSize.current.height;

    let nextX = startPos.current.x + (effectiveDx / 2);
    let nextY = startPos.current.y + (effectiveDy / 2);

    const topEdgeY = (window.innerHeight / 2) + nextY - (nextHeight / 2);
    
    let snapped = false;
    if (Math.abs(topEdgeY - SNAP_MARGIN) < SNAP_THRESHOLD) {
        nextY = SNAP_MARGIN - (window.innerHeight / 2) + (nextHeight / 2);
        snapped = true;
    }

    setIsSnapped(snapped);
    setCustomSize({ width: nextWidth, height: nextHeight });
    setPosition({ x: nextX, y: nextY });

  }, []);

  const handleResizeEnd = useCallback(() => {
    setIsResizing(false);
    setTimeout(() => setIsSnapped(false), 500); 
    document.removeEventListener('mousemove', handleResizeMove);
    document.removeEventListener('mouseup', handleResizeEnd);
    document.removeEventListener('touchmove', handleResizeMove);
    document.removeEventListener('touchend', handleResizeEnd);
  }, [handleResizeMove]);

  const handleResizeStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    if (!editorRef.current) return;

    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    setIsResizing(true);
    resizeStart.current = { x: clientX, y: clientY };
    startSize.current = { 
      width: editorRef.current.offsetWidth, 
      height: editorRef.current.offsetHeight 
    };
    startPos.current = { ...position }; 

    document.addEventListener('mousemove', handleResizeMove);
    document.addEventListener('mouseup', handleResizeEnd);
    document.addEventListener('touchmove', handleResizeMove);
    document.addEventListener('touchend', handleResizeEnd);
  }, [position, handleResizeMove, handleResizeEnd]);


  return (
    <div 
      className={`
        fixed left-1/2 top-1/2 z-50 flex items-start gap-6 justify-center
        ${isDragging || isResizing ? 'select-none' : ''}
        ${isDragging ? 'cursor-grabbing' : ''}
      `}
      style={{
        transform: `translate(calc(-50% + ${position.x}px), calc(-50% + ${position.y}px))`,
        // IMPORTANT: Only transition layout properties (transform). 
        // Do NOT transition "all" or inline styles like blur/opacity, otherwise sliders will feel laggy.
        transitionProperty: isDragging || isResizing ? 'none' : 'transform',
        transitionDuration: '700ms',
        transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)'
      }}
    >
      
      {/* --- Frosted Glass Editor Container --- */}
      <div 
        ref={editorRef}
        className={`
          relative flex flex-col border overflow-hidden
          ${isSnapped ? 'border-amber-400/50' : 'border-white/20'}
          ${customSize ? '' : (isExpanded ? 'w-[85vw] md:w-[600px] h-[85vh]' : 'w-[85vw] md:w-[480px] h-[70vh]')}
        `}
        style={{
          width: customSize ? `${customSize.width}px` : undefined,
          height: customSize ? `${customSize.height}px` : undefined,
          backgroundColor: `rgba(255, 255, 255, ${config.opacity})`,
          // Combine Blur and Saturation in backdrop-filter
          backdropFilter: `blur(${config.blur}px) saturate(${config.saturation}%)`,
          WebkitBackdropFilter: `blur(${config.blur}px) saturate(${config.saturation}%)`,
          borderRadius: `${config.borderRadius}px`,
          // Add Shadow
          boxShadow: `0 0 ${config.shadow}px rgba(0,0,0,0.5), inset 0 0 15px rgba(255,255,255,0.05)`,
          // IMPORTANT: Only transition layout sizes. 
          // Do NOT transition filter/background/radius/shadow to allow instant preview.
          transitionProperty: isDragging || isResizing ? 'none' : 'width, height',
          transitionDuration: '700ms',
          transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)'
        }}
      >
        <div className="absolute inset-0 pointer-events-none rounded-[inherit] ring-1 ring-inset ring-white/10" />

        {/* --- Draggable Handle (Top) --- */}
        <div 
          className="w-full flex justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing touch-none z-30 hover:bg-white/5 transition-colors"
          onMouseDown={handleDragStart}
          onTouchStart={handleDragStart}
        >
           <div className={`w-12 h-1 rounded-full transition-colors ${isSnapped ? 'bg-amber-400/80' : 'bg-white/20 group-hover:bg-white/40'} pointer-events-none`} />
        </div>

        {/* --- Internal Header Section --- */}
        <header className="flex-shrink-0 px-8 py-2 z-20 flex flex-col gap-1 pointer-events-none">
            
            {/* Row 1: Metadata (Signature + Tools) */}
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.15em] font-bold text-white/60 mb-2 pointer-events-auto">
                
                {/* Editable Signature */}
                <div className="group flex items-center gap-2 relative">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/50"></span>
                    <input 
                      ref={authorInputRef}
                      type="text" 
                      value={authorName}
                      onChange={(e) => onAuthorNameChange(e.target.value)}
                      className="bg-transparent border-b border-transparent hover:border-white/20 focus:border-white/40 focus:outline-none text-white/70 focus:text-white transition-all w-32 placeholder-white/20"
                      placeholder={UI_LABELS.defaultAuthor[language]}
                    />
                    <Edit3 size={10} className="opacity-0 group-hover:opacity-30 transition-opacity absolute -right-4" />
                </div>

                {/* Right Side Tools */}
                <div className="flex items-center gap-4 opacity-80">
                    <span className="italic font-serif normal-case tracking-normal hidden md:inline">
                        {UI_LABELS.autosaved[language]} {formatTime(lastSaved)}
                    </span>
                    <button 
                      onClick={handleToggleMode}
                      className="hover:text-white transition-colors"
                      title={isExpanded ? "Restore Default" : "Maximize"}
                    >
                       {isExpanded ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
                    </button>
                </div>
            </div>

            {/* Row 2: Slogan Only (Centered) */}
            <p className="text-center font-serif text-sm text-white/50 leading-tight tracking-widest mt-1">
                {sceneSubtext}
            </p>
            
            {/* Divider */}
            <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mt-3"></div>
        </header>

        {/* --- Text Area --- */}
        <div className="relative flex-1 w-full h-full">
            <textarea
            value={content}
            onChange={handleChange}
            className="w-full h-full px-8 py-6 bg-transparent resize-none focus:outline-none font-parchment scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent z-10 relative placeholder-white/20 selection:bg-white/20 selection:text-white"
            placeholder={UI_LABELS.placeholder[language]}
            spellCheck={false}
            style={{ 
              textShadow: '0 1px 2px rgba(0,0,0,0.5)',
              color: textColor,
              caretColor: textColor,
              fontSize: `${config.fontSize}px`,
              lineHeight: config.lineHeight,
            }}
            />
            <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
        </div>

        {/* --- Resize Handle (Bottom Right) --- */}
        <div 
           className="resize-handle absolute bottom-0 right-0 w-8 h-8 cursor-nwse-resize z-50 flex items-end justify-end p-1 group"
           onMouseDown={handleResizeStart}
           onTouchStart={handleResizeStart}
        >
            <div className="w-2 h-2 border-r-2 border-b-2 border-white/30 group-hover:border-white/60 transition-colors rounded-br-[2px]" />
        </div>

      </div>

      {/* --- Settings Panel Toggle & Container --- */}
      <div className="relative pt-8">
        <button 
          onClick={() => setIsSettingsOpen(!isSettingsOpen)}
          className={`
            w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300
            ${isSettingsOpen 
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50 shadow-[0_0_15px_rgba(251,191,36,0.3)]' 
                : 'bg-white/5 text-white/30 border border-white/10 hover:bg-white/10 hover:text-white/70'}
          `}
          title="Visual Settings"
        >
            <Settings2 size={18} />
        </button>
        
        <EditorSettingsPanel 
            config={config} 
            onChange={onConfigChange} 
            isOpen={isSettingsOpen} 
            onClose={() => setIsSettingsOpen(false)}
            language={language}
            onCustomBgUpload={onCustomBgUpload}
            currentCustomBg={currentCustomBg}
        />
      </div>

    </div>
  );
};

export default Editor;