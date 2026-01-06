import { Howl } from 'howler';
import { SoundType } from '../types';

// In a real implementation, you would use actual audio files.
// For this demo, since we cannot host files, we will simulate the behavior logic.
// The placeholders below would be replaced with `/assets/sounds/fire.mp3`, etc.
const SOUND_URLS: Record<SoundType, string> = {
  [SoundType.FIRE]: 'https://assets.mixkit.co/active_storage/sfx/2045/2045-preview.mp3', // Placeholder: crackling
  [SoundType.RAIN]: 'https://assets.mixkit.co/active_storage/sfx/2493/2493-preview.mp3', // Placeholder: rain
  [SoundType.WIND]: 'https://assets.mixkit.co/active_storage/sfx/1393/1393-preview.mp3', // Placeholder: wind
  [SoundType.QUILL]: 'https://assets.mixkit.co/active_storage/sfx/2387/2387-preview.mp3', // Placeholder: scratching (might need loop fix)
  [SoundType.MUSIC]: 'https://assets.mixkit.co/active_storage/sfx/125/125-preview.mp3', // Placeholder: ambient drone
};

class AudioService {
  private tracks: Record<string, Howl> = {};
  private globalMute: boolean = false;

  constructor() {
    // Initialize tracks
    Object.entries(SOUND_URLS).forEach(([key, src]) => {
      this.tracks[key] = new Howl({
        src: [src],
        loop: true,
        volume: 0, // Start silent, allow UI to fade in
        html5: true, // Good for large background files
        preload: true,
      });
    });
  }

  setVolume(id: SoundType, volume: number) {
    if (this.tracks[id]) {
      this.tracks[id].volume(this.globalMute ? 0 : volume);
      
      // If setting volume > 0 and not playing, play it
      if (volume > 0 && !this.tracks[id].playing()) {
         this.tracks[id].play();
      }
      // If volume is 0, we can pause to save resources, or keep playing silent
      if (volume === 0 && this.tracks[id].playing()) {
         this.tracks[id].pause();
      }
    }
  }

  toggleGlobalMute(mute: boolean, currentVolumes: Record<SoundType, number>) {
    this.globalMute = mute;
    Object.keys(this.tracks).forEach((key) => {
      const type = key as SoundType;
      const vol = currentVolumes[type] || 0;
      this.tracks[type].volume(mute ? 0 : vol);
      
      // Re-trigger play if unmuting and volume was > 0
      if (!mute && vol > 0 && !this.tracks[type].playing()) {
          this.tracks[type].play();
      }
    });
  }

  // To sync initially saved state
  initializeVolumes(volumes: Record<SoundType, number>) {
    Object.entries(volumes).forEach(([key, vol]) => {
      this.setVolume(key as SoundType, vol);
    });
  }
}

export const audioService = new AudioService();
