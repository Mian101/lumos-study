import { SceneId, SceneConfig, Language, EditorConfig, SoundType, SoundTrack } from './types';

// --- 1. 导入本地图片资源 ---
import bgGreatHall from './大礼堂.png';
import bgGryffindor from './格兰芬多.png';
import bgRavenclaw from './拉文克劳.png';
import bgHufflepuff from './赫奇帕奇.png';
import bgSlytherin from './斯特莱林.png';

export const SCENES: Record<SceneId, SceneConfig> = {
  [SceneId.GREAT_HALL]: {
    id: SceneId.GREAT_HALL,
    name: {
      [Language.EN]: '🪄Hogwarts Great Hall',
      [Language.ZH]: '🪄霍格沃茨大礼堂',
    },
    // 本地大礼堂环境音路径（静态资源位于 /publicsounds）
    audioPath: '/publicsounds/大礼堂.mp3',
    description: {
      [Language.EN]: 'The High Table',
      [Language.ZH]: '长桌旁',
    },
    subtext: {
      [Language.EN]: 'People come and go. You sit in your own seat.',
      [Language.ZH]: '人来人往。你坐在自己的位置上。',
    },
    // 使用导入的本地图片
    bgImage: bgGreatHall,
    youtubeId: 'B7r9M3uYq9w', 
    primaryColor: '#B8860B',
    accentColor: '#DAA520',
    hasSnow: false,
    hasFire: true,
    hasRain: true,
    overlayGradient: 'linear-gradient(to bottom, rgba(30, 20, 10, 0.5), rgba(20, 10, 5, 0.3))',
  },
  [SceneId.GRYFFINDOR]: {
    id: SceneId.GRYFFINDOR,
    name: {
      [Language.EN]: '🦁 Gryffindor',
      [Language.ZH]: '🦁 格兰芬多',
    },
    description: {
      [Language.EN]: 'Common Room',
      [Language.ZH]: '塔楼休息室',
    },
    subtext: {
      [Language.EN]: 'It is noisy outside. It is just quiet enough here.',
      [Language.ZH]: '外面有点吵。这里刚好安静。',
    },
    bgImage: bgGryffindor,
    youtubeId: 'hvW67B7fKk8', 
    primaryColor: '#740001',
    accentColor: '#D3A625',
    hasSnow: false,
    hasFire: true,
    hasRain: true,
    overlayGradient: 'linear-gradient(to bottom, rgba(60, 10, 10, 0.5), rgba(40, 5, 5, 0.3))',
  },
  [SceneId.RAVENCLAW]: {
    id: SceneId.RAVENCLAW,
    name: {
      [Language.EN]: '🦅 Ravenclaw',
      [Language.ZH]: '🦅 拉文克劳',
    },
    description: {
      [Language.EN]: 'Astronomy Tower',
      [Language.ZH]: '天文塔',
    },
    subtext: {
      [Language.EN]: 'The lights are still on. You can take your time thinking.',
      [Language.ZH]: '灯还亮着。你可以慢慢想。',
    },
    bgImage: bgRavenclaw,
    youtubeId: '3L6lUa29Yk8', 
    primaryColor: '#0e1a40',
    accentColor: '#946b2d',
    hasSnow: false, 
    hasFire: false,
    hasRain: true,
    overlayGradient: 'linear-gradient(to bottom, rgba(14, 26, 64, 0.6), rgba(10, 20, 50, 0.4))',
  },
  [SceneId.HUFFLEPUFF]: {
    id: SceneId.HUFFLEPUFF,
    name: {
      [Language.EN]: '🦡 Hufflepuff',
      [Language.ZH]: '🦡 赫奇帕奇',
    },
    description: {
      [Language.EN]: 'The Basement',
      [Language.ZH]: '厨房走廊',
    },
    subtext: {
      [Language.EN]: 'No one is rushing you. Time will move forward.',
      [Language.ZH]: '没人催你。时间会往前走。',
    },
    bgImage: bgHufflepuff,
    youtubeId: 'StqI_kO0eYs', 
    primaryColor: '#ecb939',
    accentColor: '#372e29',
    hasSnow: false,
    hasFire: false,
    hasRain: true,
    overlayGradient: 'linear-gradient(to bottom, rgba(40, 30, 10, 0.4), rgba(30, 25, 5, 0.3))',
  },
  [SceneId.SLYTHERIN]: {
    id: SceneId.SLYTHERIN,
    name: {
      [Language.EN]: '🐍 Slytherin',
      [Language.ZH]: '🐍 斯莱特林',
    },
    description: {
      [Language.EN]: 'The Dungeon',
      [Language.ZH]: '黑湖底',
    },
    subtext: {
      [Language.EN]: 'The night is deep. Things are becoming clear.',
      [Language.ZH]: '夜很深了。事情在变清楚。',
    },
    // 注意：根据你的截图，文件名是“斯特莱林”而不是“斯莱特林”
    bgImage: bgSlytherin,
    youtubeId: 'wJ8FvS07jfk', 
    primaryColor: '#1a472a',
    accentColor: '#aaaaaa',
    hasSnow: false,
    hasFire: true,
    hasRain: true,
    overlayGradient: 'linear-gradient(to bottom, rgba(5, 20, 15, 0.7), rgba(0, 10, 5, 0.6))',
  },
};

// --- 以下内容保持不变 ---
export const SOUND_TRACKS: SoundTrack[] = [
  { id: SoundType.FIRE, name: { [Language.EN]: 'Fire', [Language.ZH]: '火焰' } },
  { id: SoundType.RAIN, name: { [Language.EN]: 'Rain', [Language.ZH]: '雨声' } },
  { id: SoundType.WIND, name: { [Language.EN]: 'Wind', [Language.ZH]: '风声' } },
  { id: SoundType.QUILL, name: { [Language.EN]: 'Quill', [Language.ZH]: '书写' } },
  { id: SoundType.MUSIC, name: { [Language.EN]: 'Music', [Language.ZH]: '音乐' } },
];

export const UI_LABELS = {
  drafting: { [Language.EN]: 'Drafting', [Language.ZH]: '撰写中' },
  words: { [Language.EN]: 'Words', [Language.ZH]: '字数' },
  autosaved: { [Language.EN]: 'Autosaved', [Language.ZH]: '已保存' },
  placeholder: { [Language.EN]: 'Start writing your magical adventure...', [Language.ZH]: '开始书写你的魔法冒险...' },
  atmosphere: { [Language.EN]: 'Atmosphere', [Language.ZH]: '环境音效' },
  muteAll: { [Language.EN]: 'Mute All', [Language.ZH]: '全部静音' },
  unmuteAll: { [Language.EN]: 'Unmute All', [Language.ZH]: '取消静音' },
  location: { [Language.EN]: 'Location', [Language.ZH]: '场景地点' },
  footer: { [Language.EN]: 'Lumos Study v1.0 • Immersive Environment', [Language.ZH]: 'Lumos Study v1.0 • 沉浸式魔法自习室' },
  settings: {
    title: { [Language.EN]: 'Visuals', [Language.ZH]: '视觉设置' },
    catEditor: { [Language.EN]: 'Editor Window', [Language.ZH]: '编辑器' },
    catBg: { [Language.EN]: 'Background Image', [Language.ZH]: '背景图形' },
    catAtmosphere: { [Language.EN]: 'Atmosphere', [Language.ZH]: '氛围' },
    opacity: { [Language.EN]: 'OPACITY', [Language.ZH]: '不透明度' },
    blur: { [Language.EN]: 'BLUR', [Language.ZH]: '模糊' },
    shadow: { [Language.EN]: 'SHADOW', [Language.ZH]: '阴影' },
    saturation: { [Language.EN]: 'SATURATION', [Language.ZH]: '饱和度' },
    fontSize: { [Language.EN]: 'FONT SIZE', [Language.ZH]: '字体大小' },
    textColor: { [Language.EN]: 'TEXT COLOR', [Language.ZH]: '字体颜色' },
    lineHeight: { [Language.EN]: 'LINE HEIGHT', [Language.ZH]: '行间距' },
    radius: { [Language.EN]: 'CORNER', [Language.ZH]: '圆角' },
    brightness: { [Language.EN]: 'BRIGHTNESS', [Language.ZH]: '亮度' },
    contrast: { [Language.EN]: 'CONTRAST', [Language.ZH]: '对比度' },
    upload: { [Language.EN]: 'Upload Image', [Language.ZH]: '上传图片' },
    reset: { [Language.EN]: 'Reset', [Language.ZH]: '重置' },
    rain: { [Language.EN]: 'RAIN INTENSITY', [Language.ZH]: '降雨强度' },
    glassBlur: { [Language.EN]: 'GLASS BLUR', [Language.ZH]: '玻璃雾气' },
  },
  defaultAuthor: { [Language.EN]: 'Unknown Wizard', [Language.ZH]: '无名巫师' }
};

export const DEFAULT_EDITOR_CONFIG: EditorConfig = {
  opacity: 0.1,
  blur: 20,
  borderRadius: 4,
  shadow: 0,
  saturation: 100,
  fontSize: 22,
  lineHeight: 1.6,
  textHue: 45,
  bgBrightness: 100,
  bgContrast: 100,
  rainOpacity: 0.7, 
  glassBlur: 0,
};

export const DEFAULT_CONTENT = `Day 1 at Hogwarts\n\nThe ceiling of the Great Hall was particularly beautiful tonight...`;