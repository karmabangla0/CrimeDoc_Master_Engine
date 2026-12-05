export const VIDEO_CONFIG = {
  width: 1920,
  height: 1080,
  fps: 30,
  preRollFrames: 6, // 0.2s pre-roll sync before spoken word
  watermarkCropScale: 1.08, // Cleanly hides corner AI generator logos
};

export const THEME = {
  charcoalBg: '#0D0F12',
  navyBoard: '#131822',
  inkBlack: '#1A1A1A',
  hotRed: '#D62E1F',
  mustard: '#D9A441',
  teal: '#19E3B1',
  amber: '#FFB020',
  royalBlue: '#2F6BFF',
  gold: '#FFD43B',
  offWhite: '#F2EFE9',
};

export const AUDIO_LEVELS = {
  voiceover: 1.0, // 0 dB
  bgmDucked: 0.065, // ~ -24 dB under narration
  sfx: 0.28, // 28% punchy mix
};
