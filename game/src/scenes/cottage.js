// The Cottage: Grandpa Bram in his armchair, Miso asleep on the parlour
// drawer, Hoot watching from the window, and a fire that keeps the dusk
// out. The story's diplomacy happens here.

import { PALETTE, SCENE_GARDEN, SCENE_LAMP } from '../config.js';
import { drawBram, drawHoot, drawMiso, fillRoundRect, paintWoodFloor } from '../paint.js';
import { bramSpectaclesGiven, bramTalk, hootTalk, misoTalk, PIPPA } from '../dialogue.js';
import { ITEM_FISH, ITEM_MATCHES, ITEM_SHED_KEY, ITEM_SPECTACLES } from '../items.js';

const FLOOR_Y = 548;

/** The fireplace: stone cheeks, a mantel with the keeper's photograph, and a living fire. */
function drawFireplace(ctx, t) {
  ctx.fillStyle = PALETTE.stone;
  ctx.fillRect(986, 268, 168, 214);
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(1004, 306, 132, 176);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(972, 252, 196, 18);
  // The photograph on the mantel: a young keeper and his lamp.
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(1040, 208, 56, 42);
  ctx.fillStyle = PALETTE.skyMid;
  ctx.fillRect(1045, 213, 46, 26);
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.beginPath();
  ctx.arc(1068, 222, 5, 0, Math.PI * 2);
  ctx.fill();
  // Logs and flame.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(1030, 448, 84, 12);
  ctx.fillRect(1040, 434, 66, 12);
  const flick = Math.sin(t * 9) * 4 + Math.sin(t * 23) * 2;
  ctx.fillStyle = '#e86a2a';
  ctx.beginPath();
  ctx.moveTo(1032, 452);
  ctx.quadraticCurveTo(1070, 380 + flick, 1108, 452);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7b733';
  ctx.beginPath();
  ctx.moveTo(1048, 452);
  ctx.quadraticCurveTo(1070, 404 - flick, 1092, 452);
  ctx.closePath();
  ctx.fill();
}

function draw(ctx, state, t) {
  // Plaster walls the colour of weak tea, a beam across the top.
  ctx.fillStyle = '#c8a06d';
  ctx.fillRect(0, 0, 1280, 482);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 0, 1280, 26);
  for (const bx of [210, 520, 830, 1140]) ctx.fillRect(bx, 0, 18, 90);
  // The window, dusk outside, and Hoot upon the sill.
  ctx.fillStyle = '#31435c';
  fillRoundRect(ctx, 806, 96, 168, 196, 8, '#31435c');
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 7;
  ctx.strokeRect(806, 96, 168, 196);
  ctx.beginPath();
  ctx.moveTo(890, 96);
  ctx.lineTo(890, 292);
  ctx.moveTo(806, 194);
  ctx.lineTo(974, 194);
  ctx.stroke();
  ctx.fillStyle = '#22303c';
  ctx.fillRect(796, 288, 188, 12);
  drawHoot(ctx, 890, 288, { blink: Math.sin(t * 0.8) > 0.96 });
  paintWoodFloor(ctx, 0, 482, 1280, 138);
  // The parlour wall, dressed: Grandma's preserve shelf, two framed
  // sketches, and the clock that has kept Gull Rock time for fifty years.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(452, 168, 268, 10);
  ctx.fillRect(470, 178, 8, 14);
  ctx.fillRect(694, 178, 8, 14);
  for (const [jx, jar] of [[492, '#9c4a3c'], [556, '#d9a441'], [620, '#5d7a3a']]) {
    ctx.fillStyle = jar;
    fillRoundRect(ctx, jx, 128, 38, 40, 6, jar);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(jx + 4, 120, 30, 9);
    ctx.fillStyle = 'rgba(244,233,212,0.75)';
    ctx.fillRect(jx + 8, 140, 22, 12);
  }
  // The sketches: the lighthouse in a gale, and Old Sorrel under sail.
  for (const [px, py] of [[470, 216], [586, 208]]) {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(px - 5, py - 5, 84, 62);
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(px, py, 74, 52);
  }
  ctx.fillStyle = PALETTE.skyMid;
  ctx.fillRect(478, 246, 58, 14);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(498, 222, 8, 26);
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.beginPath();
  ctx.arc(502, 226, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fa8c4';
  ctx.fillRect(594, 244, 58, 16);
  ctx.fillStyle = '#7a3f2a';
  ctx.beginPath();
  ctx.moveTo(606, 244);
  ctx.lineTo(640, 244);
  ctx.lineTo(632, 254);
  ctx.lineTo(612, 254);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.moveTo(622, 242);
  ctx.lineTo(622, 222);
  ctx.lineTo(636, 242);
  ctx.closePath();
  ctx.fill();
  // The pendulum clock, ticking the dusk away.
  ctx.fillStyle = PALETTE.woodDark;
  fillRoundRect(ctx, 176, 118, 62, 176, 6, PALETTE.woodDark);
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.arc(207, 152, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(207, 152);
  ctx.lineTo(207, 136);
  ctx.moveTo(207, 152);
  ctx.lineTo(219, 158);
  ctx.stroke();
  const swing = Math.sin(t * 1.8) * 9;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(207, 190);
  ctx.lineTo(207 + swing, 262);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(207 + swing, 268, 9, 0, Math.PI * 2);
  ctx.fill();
  // A rag rug under the middle of the room.
  ctx.fillStyle = '#9c4a3c';
  ctx.beginPath();
  ctx.ellipse(560, 566, 240, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b8624e';
  ctx.beginPath();
  ctx.ellipse(560, 566, 170, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  // The stairs up, at the left.
  ctx.fillStyle = '#232a31';
  fillRoundRect(ctx, 30, 268, 112, 214, 8, '#232a31');
  ctx.fillStyle = PALETTE.stoneDark;
  for (let i = 0; i < 3; i += 1) ctx.fillRect(42 + i * 22, 300 + i * 20, 88 - i * 20, 10);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '600 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('up to the lamp', 86, 258);
  // The garden door, at the right.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(1170, 300, 84, 182);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(1178, 312, 30, 74);
  ctx.fillRect(1216, 312, 30, 74);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1186, 402, 5, 0, Math.PI * 2);
  ctx.fill();
  drawFireplace(ctx, t);
  // Bram in his chair, spectacles or no spectacles.
  drawBram(ctx, 330, FLOOR_Y, { spectacles: state.flags.spectaclesGiven });
  // The parlour drawer, and its furry garrison.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(596, 396, 168, 86);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(606, 406, 148, 30);
  ctx.fillRect(606, 442, 148, 30);
  ctx.fillStyle = PALETTE.brass;
  for (const ky of [421, 457]) {
    ctx.beginPath();
    ctx.arc(680, ky, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillRect(604, 482, 10, 30);
  ctx.fillRect(746, 482, 10, 30);
  if (!state.flags.catMoved) drawMiso(ctx, 680, 398, { awake: false });
  else drawMiso(ctx, 1010, 560, { awake: true });
}

function hotspots(state) {
  const f = state.flags;
  return [
    {
      id: 'stairs-up',
      label: 'Up to the lamp room',
      x: 24, y: 260, w: 124, h: 224, standX: 130,
      act(api) { api.goto(SCENE_LAMP); },
    },
    {
      id: 'bram',
      label: 'Grandpa Bram',
      x: 262, y: 372, w: 140, h: 176, standX: 440,
      act(api) {
        state.met.bram = true;
        if (state.inventory.includes(ITEM_FISH)) state.bramSeenWithFish = true;
        api.say(bramTalk(state));
      },
      useWith(item, api) {
        if (item === ITEM_SPECTACLES && !f.spectaclesGiven) {
          api.consume(item);
          f.spectaclesGiven = true;
          api.sfx.give();
          api.say(bramSpectaclesGiven(state), () => {
            api.give('drawer-key');
            api.sfx.pickup();
          });
          return true;
        }
        return false;
      },
    },
    {
      id: 'drawer',
      label: 'The parlour drawer',
      x: 590, y: 360, w: 180, h: 130, standX: 690,
      act(api) {
        if (f.drawerOpened) {
          api.say([[PIPPA, 'Empty but for dust and one bent pin. The matches and the shed key are in my pockets.']]);
          return;
        }
        if (!f.catMoved) {
          api.say([
            [PIPPA, 'The drawer is under six pounds of sleeping cat.'],
            [PIPPA, 'I could pull... no. Diplomacy, Pippa. Something smellier.'],
          ]);
          return;
        }
        if (!f.spectaclesGiven) {
          api.say([[PIPPA, 'Locked tight. Grandpa keeps the key — and Grandpa can\'t read his own tide note without his spectacles.']]);
          return;
        }
        f.drawerOpened = true;
        api.sfx.unlock();
        api.solve('open-the-drawer');
        api.say([[PIPPA, 'The little brass key turns like it was oiled yesterday. Matches — and the great iron shed key!']], () => {
          api.give(ITEM_MATCHES);
          api.give(ITEM_SHED_KEY);
          api.sfx.pickup();
        });
      },
    },
    {
      id: 'miso',
      label: 'Miso the cat',
      x: f.catMoved ? 968 : 636, y: f.catMoved ? 500 : 340, w: 96, h: 66, standX: f.catMoved ? 940 : 700,
      act(api) {
        state.met.miso = true;
        api.say(misoTalk(state));
        if (f.catMoved) api.sfx.purr();
      },
      useWith(item, api) {
        if (item === ITEM_FISH && !f.catMoved) {
          api.consume(item);
          f.catMoved = true;
          api.sfx.purr();
          api.solve('move-the-cat');
          api.say([
            [PIPPA, 'Your majesty — a mackerel, still flapping, by the warm fire.'],
            ['Miso', 'Mrrp!'],
            [PIPPA, 'The throne is mine. Well — the drawer is.'],
          ]);
          return true;
        }
        return false;
      },
    },
    {
      id: 'hoot-window',
      label: 'Hoot at the window',
      x: 806, y: 96, w: 168, h: 204, standX: 880,
      act(api) {
        state.met.hoot = true;
        api.sfx.hoot();
        api.say(hootTalk(state), () => { if (f.lampLit) state.hootSeenLit = true; });
      },
    },
    {
      id: 'shelf',
      label: 'Grandma\'s preserve shelf',
      x: 448, y: 112, w: 280, h: 74, standX: 560,
      act(api) {
        api.say([
          [PIPPA, 'Grandma\'s preserves. Plum. Quince. And one jar labelled DO NOT in her sternest hand.'],
          [PIPPA, 'Nobody remembers what is in it. Grandpa says some jars are load-bearing.'],
        ]);
      },
    },
    {
      id: 'fireplace',
      label: 'The fire',
      x: 980, y: 250, w: 180, h: 240, standX: 950,
      act(api) {
        api.say([[PIPPA, 'Grandpa\'s fire, and Grandma\'s photograph above it — a young keeper with his lamp lit. That\'s the family trade.']]);
      },
    },
    {
      id: 'garden-door',
      label: 'Out to the garden',
      x: 1164, y: 296, w: 96, h: 190, standX: 1150,
      act(api) { api.goto(SCENE_GARDEN); },
    },
  ];
}

export const cottage = { id: 'cottage', floorY: FLOOR_Y, draw, hotspots };
