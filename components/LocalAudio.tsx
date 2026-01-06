import React, { useEffect, useRef } from 'react';

interface LocalAudioProps {
  audioPath: string;
  isMuted: boolean;
  volume: number;
}

const LocalAudio: React.FC<LocalAudioProps> = ({ audioPath, isMuted, volume }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
      audioRef.current.preload = 'auto';
    }

    const audio = audioRef.current;

    // 仅当音源路径变更时才重新加载，避免调节音量时卡顿
    const currentSrc = audio.src;
    const isSameSrc = currentSrc.endsWith(audioPath) || currentSrc === audioPath;

    if (!isSameSrc) {
      const wasPlaying = !audio.paused;
      audio.src = audioPath;
      audio.load();
      
      if (!isMuted && volume > 0 && wasPlaying) {
        audio.play().catch(err => {
          console.log('Audio play prevented:', err);
        });
      }
    }

    return () => {
      // 不在这里停止，让音频可以在组件重渲染时继续播放
    };
  }, [audioPath]);

  useEffect(() => {
    if (!audioRef.current) return;

    if (isMuted || volume <= 0) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(err => {
        console.log('Audio play prevented:', err);
      });
    }
  }, [isMuted]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = Math.max(0, Math.min(1, volume / 100));
    }
  }, [volume]);

  return null;
};

export default LocalAudio;