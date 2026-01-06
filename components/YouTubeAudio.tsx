import React, { useEffect, useRef } from 'react';

interface YouTubeAudioProps {
  videoId: string;
  isMuted: boolean;
  volume?: number; // 0-100
}

declare global {
  interface Window {
    onYouTubeIframeAPIReady: () => void;
    YT: any;
  }
}

const YouTubeAudio: React.FC<YouTubeAudioProps> = ({ videoId, isMuted, volume = 50 }) => {
  const playerRef = useRef<any>(null);
  const containerId = useRef(`yt-player-${Math.random().toString(36).substr(2, 9)}`);

  // Initialize YouTube API
  useEffect(() => {
    // Load API if not already loaded
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }

    const initPlayer = () => {
      if (!window.YT) return;
      
      playerRef.current = new window.YT.Player(containerId.current, {
        height: '0',
        width: '0',
        videoId: videoId,
        playerVars: {
          'autoplay': 1,
          'controls': 0,
          'loop': 1,
          'playlist': videoId, // Required for loop to work
          'playsinline': 1,
          'start': 10, // Skip intro if any
        },
        events: {
          'onReady': (event: any) => {
            if (isMuted) {
                event.target.mute();
            } else {
                event.target.unMute();
                event.target.setVolume(volume);
                event.target.playVideo();
            }
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      if (playerRef.current) {
        try {
            playerRef.current.destroy();
        } catch (e) {
            console.warn("Player cleanup error", e);
        }
      }
    };
  }, []); // Only run once on mount, we handle videoId changes separately

  // Handle Video ID Change (Scene Change)
  useEffect(() => {
    if (playerRef.current && playerRef.current.loadVideoById) {
      playerRef.current.loadVideoById({
          videoId: videoId,
          startSeconds: 10
      });
      // Important: Ensure loop playlist is updated for the new video
      // Note: YouTube iframe API doesn't have a clean way to update 'playlist' param dynamically 
      // without reloading, but loadVideoById usually resets the queue. 
      // For true looping of a single new video, we might need to rely on 'onStateChange' logic,
      // but usually loadVideoById is sufficient for long ambience.
    }
  }, [videoId]);

  // Handle Mute/Volume Change
  useEffect(() => {
    if (playerRef.current && playerRef.current.setVolume) {
      if (isMuted) {
        playerRef.current.mute();
        // 确保在静音时暂停，避免无声播放浪费资源
        try {
          playerRef.current.pauseVideo();
        } catch (e) {
          // ignore
        }
      } else {
        playerRef.current.unMute();
        playerRef.current.setVolume(volume);
        // Sometimes browsers block audio if not interacted with.
        // If state is PAUSED (2) or CUED (5), try playing.
        const state = playerRef.current.getPlayerState();
        if (state !== 1 && state !== 3) {
            playerRef.current.playVideo();
        }
      }
    }
  }, [isMuted, volume]);

  return <div id={containerId.current} className="absolute top-0 left-0 w-0 h-0 opacity-0 pointer-events-none" />;
};

export default YouTubeAudio;