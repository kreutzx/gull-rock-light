// The shot director: the deterministic scenes behind ?shot=<name>, used to
// take the game's screenshots. Each setup plays the real rules into a real
// state — items genuinely in the inventory, flags genuinely set, a genuine
// dialogue open — then freezes time, so the frame is the game as a player
// would find it, and the same shot always renders the same frame.
//
//   cover   — the lamp room: Pippa mid-errand, spectacles and drawer key in
//             her pockets, the dark lamp waiting, hotspot hints showing.
//   cottage — Bram with his spectacles back, Miso enthroned on the drawer,
//             matches and shed key in hand, Bram mid-sentence.
//   dock    — the dock: a mackerel and the empty oil can carried, the great
//             barrel waiting, Pippa thinking aloud.
//   finale  — the lamp lit and turning, the ending card with its counts.

import { ITEM_CRANK, ITEM_DRAWER_KEY, ITEM_FISH, ITEM_MATCHES, ITEM_OIL_CAN, ITEM_OIL_CAN_FULL, ITEM_SHED_KEY, ITEM_SPECTACLES } from './items.js';
import { PUZZLES } from './scenes.js';

const SHOT_TIME = 2.0;

/** Put the engine into the named shot's state. Unknown names stage the cover. */
export function stageShot(engine, name) {
  const state = engine.state;
  engine.started = true;
  engine.frozenTime = SHOT_TIME;
  engine.showHints = true;
  if (name === 'cottage') stageCottage(engine);
  else if (name === 'dock') stageDock(engine);
  else if (name === 'finale') stageFinale(engine);
  else stageCover(engine);
}

function stageCover(engine) {
  const state = engine.state;
  state.flags.spectaclesTaken = true;
  engine.api.give(ITEM_SPECTACLES);
  engine.api.give(ITEM_DRAWER_KEY);
  engine.pippa.x = 668;
  engine.pippa.facing = 1;
  engine.startDialogue([
    ['Pippa', 'The mail boat rounds the point at dusk, Grandpa — and the lamp is dark.'],
    ['Pippa', 'Your spectacles first. Then we light her, I promise.'],
  ]);
}

function stageCottage(engine) {
  const state = engine.state;
  state.scene = 'cottage';
  state.visited.cottage = true;
  state.met.bram = true;
  state.flags.spectaclesGiven = true;
  engine.api.give(ITEM_MATCHES);
  engine.api.give(ITEM_SHED_KEY);
  engine.pippa.x = 520;
  engine.pippa.facing = -1;
  engine.startDialogue([
    ['Grandpa Bram', 'Matches and the shed key — good girl. Remember: the lamp wants oil before flame.'],
  ]);
}

function stageDock(engine) {
  const state = engine.state;
  state.scene = 'dock';
  state.visited.dock = true;
  state.visited.garden = true;
  state.flags.spectaclesGiven = true;
  state.flags.drawerOpened = true;
  state.flags.shedOpened = true;
  state.flags.fishTaken = true;
  engine.api.give(ITEM_FISH);
  engine.api.give(ITEM_OIL_CAN);
  engine.pippa.x = 690;
  engine.pippa.facing = 1;
  engine.startDialogue([
    ['Pippa', 'One mackerel for a cat, one empty can for a barrel. The dock provides, Grandpa says.'],
  ]);
}

function stageFinale(engine) {
  const state = engine.state;
  state.flags.spectaclesTaken = true;
  state.flags.spectaclesGiven = true;
  state.flags.drawerOpened = true;
  state.flags.catMoved = true;
  state.flags.shedOpened = true;
  state.flags.canTaken = true;
  state.flags.crankTaken = true;
  state.flags.fishTaken = true;
  state.flags.canFilled = true;
  state.flags.lampFueled = true;
  state.flags.lampLit = true;
  state.flags.crankFitted = true;
  state.visited = { lamp: true, cottage: true, garden: true, dock: true };
  for (const id of PUZZLES) state.solved[id] = true;
  for (const id of [ITEM_SPECTACLES, ITEM_DRAWER_KEY, ITEM_MATCHES, ITEM_SHED_KEY, ITEM_FISH, ITEM_OIL_CAN, ITEM_OIL_CAN_FULL, ITEM_CRANK]) {
    engine.everHeld.add(id);
  }
  state.steps = 1240;
  engine.pippa.x = 620;
  engine.finishGame();
}
