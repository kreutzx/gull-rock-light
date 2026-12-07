// Gull Rock Light — shared constants: the stage, the layout and the palette.
//
// The stage is a fixed 1280x720 canvas. The painted scene fills the top
// 620 px; the inventory strip owns the bottom 100 px. Everything in the
// game draws in these coordinates and index.html scales the canvas to fit
// the window, so a screenshot is always the same composition.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SCENE_H = 620;
export const INVENTORY_Y = 620;
export const SLOT_SIZE = 76;
export const SLOT_GAP = 10;
export const SLOT_Y = INVENTORY_Y + 12;

/** The four rooms of the game, in story order. */
export const SCENE_LAMP = 'lamp';
export const SCENE_COTTAGE = 'cottage';
export const SCENE_GARDEN = 'garden';
export const SCENE_DOCK = 'dock';

/** Scene display names, shown on the ribbon at the top of the stage. */
export const SCENE_NAMES = {
  lamp: 'The Lamp Room',
  cottage: "Grandpa Bram's Cottage",
  garden: 'The Garden & Shed',
  dock: 'The Dock',
};

/**
 * The registry counts the ending screen and the title ribbon quote. They
 * are cross-checked against the real registries at startup (scenes.js), so
 * the numbers the player sees are the numbers the game is built from.
 */
export const GAME_FACTS = {
  scenes: 4,
  items: 9,
  puzzles: 8,
};

/** Dusk over Gull Rock: deep sea blues against lamp-warm ambers. */
export const PALETTE = {
  ink: '#1d2733',
  paper: '#f4e9d4',
  skyTop: '#274b73',
  skyMid: '#7d6a8f',
  skyLow: '#e8906b',
  sea: '#2c5d7c',
  seaDark: '#1d4258',
  stone: '#6b7078',
  stoneDark: '#4a4e55',
  wood: '#7a5230',
  woodDark: '#54381f',
  brass: '#d9a441',
  lampGlow: '#ffd97a',
  coatYellow: '#f2b63c',
  coatShade: '#d99a26',
  catOrange: '#e08a3c',
  owlBrown: '#6e4f30',
};
