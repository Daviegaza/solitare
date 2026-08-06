export interface CardBackStyle {
  background: string;
  frameColor: string;
  iconColor: string;
}

/** Visual treatment per shop `pattern` id — keyed to src/data/shop.ts CARD_BACKS. */
export const CARD_BACK_STYLES: Record<string, CardBackStyle> = {
  'classic-red': {
    background: 'linear-gradient(45deg, transparent 46%, rgba(255,214,214,.14) 47%, transparent 54%), linear-gradient(-45deg, transparent 46%, rgba(255,214,214,.1) 47%, transparent 54%), #5a0e14',
    frameColor: '#5a0e14',
    iconColor: '#f0c9c9',
  },
  'classic-blue': {
    background: 'linear-gradient(45deg, transparent 46%, rgba(206,229,239,.12) 47%, transparent 54%), linear-gradient(-45deg, transparent 46%, rgba(206,229,239,.09) 47%, transparent 54%), #07335a',
    frameColor: '#07335a',
    iconColor: '#c4d9de',
  },
  wood: {
    background: 'repeating-linear-gradient(100deg, #6b4423 0 6px, #7a4f2a 6px 12px, #5f3b1e 12px 18px)',
    frameColor: '#4a2f18',
    iconColor: '#e8c99a',
  },
  'royal-crown': {
    background: 'radial-gradient(circle at 50% 30%, rgba(224,174,52,.35), transparent 60%), linear-gradient(160deg, #2d0f45, #150726)',
    frameColor: '#e0ae34',
    iconColor: '#f4d778',
  },
  floral: {
    background: 'radial-gradient(circle at 25% 25%, rgba(255,180,210,.3) 0 6px, transparent 8px), radial-gradient(circle at 75% 65%, rgba(255,180,210,.25) 0 5px, transparent 7px), linear-gradient(135deg, #7a2d4a, #3e1526)',
    frameColor: '#7a2d4a',
    iconColor: '#ffd6e5',
  },
  'ocean-wave': {
    background: 'linear-gradient(120deg, #063a4a 0%, #0a5c73 45%, #063a4a 100%)',
    frameColor: '#0a5c73',
    iconColor: '#a6e8f2',
  },
  fire: {
    background: 'linear-gradient(160deg, #ff8a00 0%, #c81e0f 55%, #4a0a05 100%)',
    frameColor: '#c81e0f',
    iconColor: '#ffdca0',
  },
  'ice-crystal': {
    background: 'linear-gradient(140deg, #0e2a3d 0%, #1c5878 50%, #0e2a3d 100%)',
    frameColor: '#3d8ab0',
    iconColor: '#d6f3ff',
  },
  neon: {
    background: 'linear-gradient(135deg, #1a0033 0%, #3d0057 50%, #1a0033 100%)',
    frameColor: '#ff2fd6',
    iconColor: '#5ef2ff',
  },
  galaxy: {
    background: 'radial-gradient(circle at 30% 20%, rgba(255,255,255,.5) 0 1px, transparent 1.5px), radial-gradient(circle at 70% 60%, rgba(255,255,255,.4) 0 1px, transparent 1.5px), radial-gradient(circle at 45% 80%, rgba(255,255,255,.35) 0 1px, transparent 1.5px), linear-gradient(160deg, #100a2e, #2a1150 60%, #100a2e)',
    frameColor: '#5a3fa0',
    iconColor: '#c9b8ff',
  },
  kenyan: {
    background: 'repeating-linear-gradient(45deg, #b4261d 0 8px, #171714 8px 16px, #1f7a3d 16px 24px, #d9a441 24px 32px)',
    frameColor: '#171714',
    iconColor: '#f4e4c1',
  },
  'champion-gold': {
    background: 'linear-gradient(150deg, #fff3c4 0%, #e0ae34 35%, #8a5f10 100%)',
    frameColor: '#8a5f10',
    iconColor: '#4a2f00',
  },
};

export const DEFAULT_CARD_BACK_PATTERN = 'classic-blue';
