// Shared constants for The Last Lantern: canvas size, layout and palette.
// The game paints everything on one 1280x720 canvas, scaled by CSS to fit the
// browser window, so a screenshot is always the same frame on any screen.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

// The scene itself lives above the dialogue bar and the inventory strip.
export const SCENE_HEIGHT = 596;
export const DIALOGUE_Y = 600;
export const DIALOGUE_HEIGHT = 58;
export const INVENTORY_Y = 664;
export const INVENTORY_HEIGHT = 52;

// A dusk palette: indigo night, amber lamplight, sea green. Every scene paints
// from these so the three rooms feel like one place at one hour.
export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#3a3f6e',
  skyLow: '#c96f3f',
  horizon: '#e8a35c',
  seaDeep: '#16283d',
  seaLight: '#2e5a6e',
  cliffDark: '#23202b',
  cliffLight: '#4a3f3a',
  grass: '#3d5230',
  grassLight: '#5d7a44',
  stone: '#8d8578',
  stoneDark: '#5d564c',
  wood: '#6b4a2f',
  woodDark: '#4a3018',
  woodLight: '#8a6238',
  brass: '#d9a441',
  brassLight: '#f2c96b',
  glass: '#bfe3ea',
  cream: '#f4e8c8',
  ink: '#241f1a',
  amber: '#ffb347',
  ember: '#ff7a2f',
};

// How long a dialogue line stays on screen before fading back to the hint.
export const DIALOGUE_HOLD_MS = 5200;
