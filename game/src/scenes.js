// The scene registry: the four rooms of Gull Rock, in one list, with a
// startup cross-check that the facts the game quotes about itself (in
// config.js, and on the ending screen) are the facts of the registries —
// scenes, items and puzzles all counted from the code that runs.

import { GAME_FACTS } from './config.js';
import { ITEMS } from './items.js';
import { lampRoom } from './scenes/lamp-room.js';
import { cottage } from './scenes/cottage.js';
import { garden } from './scenes/garden.js';
import { dock } from './scenes/dock.js';

export const SCENES = {
  lamp: lampRoom,
  cottage,
  garden,
  dock,
};

/** Every puzzle id the game can solve; the ending screen counts against this list. */
export const PUZZLES = [
  'find-the-fish',
  'move-the-cat',
  'open-the-drawer',
  'open-the-shed',
  'fill-the-can',
  'polish-the-lens',
  'light-the-lamp',
  'fit-the-crank',
];

/** The scene definition for an id. */
export function sceneDef(id) {
  return SCENES[id];
}

/**
 * Cross-check GAME_FACTS against the registries. Returns a list of
 * complaints (empty when the game is honest about itself); main.js prints
 * them to the console, where a wrong number is caught before it ships.
 */
export function validateFacts() {
  const complaints = [];
  const sceneCount = Object.keys(SCENES).length;
  if (sceneCount !== GAME_FACTS.scenes) complaints.push(`GAME_FACTS.scenes is ${GAME_FACTS.scenes} but ${sceneCount} scenes are registered`);
  const itemCount = Object.keys(ITEMS).length;
  if (itemCount !== GAME_FACTS.items) complaints.push(`GAME_FACTS.items is ${GAME_FACTS.items} but ${itemCount} items are registered`);
  if (PUZZLES.length !== GAME_FACTS.puzzles) complaints.push(`GAME_FACTS.puzzles is ${GAME_FACTS.puzzles} but ${PUZZLES.length} puzzles are listed`);
  for (const [id, scene] of Object.entries(SCENES)) {
    if (typeof scene.draw !== 'function' || typeof scene.hotspots !== 'function') {
      complaints.push(`scene ${id} is missing its draw or hotspots`);
    }
  }
  return complaints;
}
