import { useEffect, useRef, useState } from 'react';

interface AudioPlayerProps {
  sceneName: string;
  volume?: number;
}

const SCENE_SOUNDS: Record<string, string> = {
  '大礼堂': '/publicsounds/大礼堂.mp3',
  '格兰芬多': '/publicsounds/library.mp3',
  '赫奇帕奇': '/publicsounds/common-room.mp3',
  '拉文克劳': '/publicsounds/common-room.mp3',
  '斯莱特林': '/publicsounds/common-room.mp3',
  // 添加更多场景...
};

export default function AudioPlayer({ sceneName, volume = 0.5 }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    // 场景切换时更换音频
    const soundUrl = SCENE_SOUNDS[sceneName];
    if (soundUrl && audioRef.current) {
      audioRef.current.src = soundUrl;
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play();
      }
    }
  }, [sceneName]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="audio-control">
      <audio ref={audioRef} loop />
      <button onClick={togglePlay}>
        {isPlaying ? '🔇 静音' : '🔊 播放'}
      </button>
    </div>
  );
}