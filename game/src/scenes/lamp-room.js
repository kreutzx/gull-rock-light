// The Lamp Room: the top of the lighthouse, where the story starts and
// ends. A great lens in a brass lamp, a round window on the dusk sea, the
// spectacles Grandpa Bram left behind, and the stairs down to his cottage.

import { PALETTE, SCENE_COTTAGE } from '../config.js';
import { drawItemIcon, fillRoundRect, paintSeaView, paintStoneWall, paintWoodFloor } from '../paint.js';
import { ITEM_CRANK, ITEM_LENS_CLOTH, ITEM_MATCHES, ITEM_OIL_CAN_FULL, ITEM_SPECTACLES } from '../items.js';
import { PIPPA } from '../dialogue.js';

const FLOOR_Y = 548;

/** The lamp itself: pedestal, housing, lens — dark, fueled, or burning. */
function drawLamp(ctx, state, t) {
  const cx = 905;
  // Pedestal.
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(cx - 62, 330, 124, 150);
  ctx.fillStyle = PALETTE.stone;
  ctx.fillRect(cx - 70, 318, 140, 16);
  // The crank socket, and the crank when it is fitted.
  ctx.fillStyle = '#2c3138';
  ctx.beginPath();
  ctx.arc(cx + 84, 420, 13, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.crankFitted) drawItemIcon(ctx, 'crank-handle', cx + 104, 420, 52);
  // Housing: brass frame and glass.
  const glow = state.flags.lampLit;
  if (glow) {
    const pulse = 0.85 + Math.sin(t * 2.2) * 0.15;
    const g = ctx.createRadialGradient(cx, 218, 10, cx, 218, 190);
    g.addColorStop(0, `rgba(255,217,122,${0.75 * pulse})`);
    g.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 200, 20, 400, 400);
  }
  ctx.fillStyle = PALETTE.brass;
  fillRoundRect(ctx, cx - 58, 128, 116, 178, 10, PALETTE.brass);
  ctx.fillStyle = glow ? '#ffe9a8' : '#3d4a56';
  fillRoundRect(ctx, cx - 46, 140, 92, 154, 8, glow ? '#ffe9a8' : '#3d4a56');
  // Lens ridges.
  ctx.strokeStyle = glow ? '#e8b64c' : '#2c363f';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx - 46, 168 + i * 34);
    ctx.lineTo(cx + 46, 168 + i * 34);
    ctx.stroke();
  }
  // Cap and finial.
  ctx.fillStyle = '#37414b';
  ctx.beginPath();
  ctx.moveTo(cx - 66, 128);
  ctx.lineTo(cx + 66, 128);
  ctx.lineTo(cx, 92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, 86, 6, 0, Math.PI * 2);
  ctx.fill();
  // The beam, once the lens turns: a slow sweep of light across the room.
  if (glow && state.flags.crankFitted) {
    const a = t * 0.45;
    ctx.save();
    ctx.translate(cx, 218);
    ctx.rotate(Math.sin(a) * 0.16);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255,225,140,0.5)');
    beam.addColorStop(1, 'rgba(255,225,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(-560, -64);
    ctx.lineTo(-560, 40);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // A fuel gauge of the story: the little oil window fills when fueled.
  ctx.fillStyle = state.flags.lampFueled ? PALETTE.brass : '#2c3138';
  ctx.beginPath();
  ctx.arc(cx - 84, 420, 9, 0, Math.PI * 2);
  ctx.fill();
}

function draw(ctx, state, t) {
  paintStoneWall(ctx, 0, 0, 1280, 480);
  // The round window, with the whole dusk in it.
  ctx.save();
  ctx.beginPath();
  ctx.arc(320, 238, 148, 0, Math.PI * 2);
  ctx.clip();
  paintSeaView(ctx, 172, 90, 296, 296, t);
  ctx.restore();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(320, 238, 148, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(172, 238);
  ctx.lineTo(468, 238);
  ctx.moveTo(320, 90);
  ctx.lineTo(320, 386);
  ctx.stroke();
  paintWoodFloor(ctx, 0, 480, 1280, 140);
  // The stairs down: a dark doorway with three steps.
  ctx.fillStyle = '#232a31';
  fillRoundRect(ctx, 36, 268, 118, 212, 8, '#232a31');
  ctx.fillStyle = PALETTE.stoneDark;
  for (let i = 0; i < 3; i += 1) ctx.fillRect(48, 424 + i * 18, 94 - i * 22, 10);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '600 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('down to the cottage', 95, 258);
  drawLamp(ctx, state, t);
  // Grandma's lens cloth, on its brass hook beside the pedestal.
  if (!state.flags.clothTaken) {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(796, 322, 6, 0, Math.PI * 2);
    ctx.stroke();
    drawItemIcon(ctx, 'lens-cloth', 796, 356, 56);
  }
  // The ledge where Bram left his spectacles.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(492, 436, 128, 12);
  ctx.fillRect(504, 448, 10, 34);
  ctx.fillRect(598, 448, 10, 34);
  if (!state.flags.spectaclesTaken) {
    drawItemIcon(ctx, 'spectacles', 556, 424, 54);
  }
  // A coil of rope and the log book, for dressing.
  ctx.strokeStyle = '#9a7c50';
  ctx.lineWidth = 6;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(1120, 500 - i * 9, 26, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d3a24';
  fillRoundRect(ctx, 620, 452, 74, 12, 3, '#5d3a24');
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(626, 442, 62, 10);
}

function hotspots(state) {
  const f = state.flags;
  const list = [
    {
      id: 'stairs',
      label: 'Down to the cottage',
      x: 30, y: 260, w: 130, h: 224, standX: 130,
      act(api) { api.goto(SCENE_COTTAGE); },
    },
    {
      id: 'window',
      label: 'Look out to sea',
      x: 180, y: 100, w: 280, h: 280, standX: 330,
      act(api) {
        if (f.lampLit) api.say([[PIPPA, 'There — the mail boat, rounding the point with her lamp lit, answering ours.']]);
        else if (f.lampFueled) api.say([[PIPPA, 'The mail boat is coming round the point. The lamp has oil — now it needs flame, and a turn.']]);
        else api.say([[PIPPA, 'The mail boat rounds the point at dusk, and our light is dark. Not for long.']]);
      },
    },
    {
      id: 'lamp',
      label: 'The great lamp',
      x: 800, y: 92, w: 220, h: 300, standX: 800,
      act(api) {
        if (f.lampLit) api.say([[PIPPA, 'She burns. Steady and gold, the way Grandpa taught me.']]);
        else if (f.lampFueled && !f.lensPolished) api.say([[PIPPA, 'Full of oil — but the lens wears a film of salt you could write your name in. Grandma\'s cloth first, then the match.']]);
        else if (f.lampFueled) api.say([[PIPPA, 'Full of oil and polished clear. Now: a match to light her, and the crank to turn her.']]);
        else if (!f.lensPolished) api.say([[PIPPA, 'The lamp is dry as a bone, and her lens is filmed with salt. Oil, a polish, a match — then the crank to turn her.']]);
        else api.say([[PIPPA, 'Polished clear and waiting. Oil first — then a match, then the crank to turn the lens.']]);
      },
      useWith(item, api) {
        if (item === ITEM_LENS_CLOTH && !f.lensPolished && !f.lampLit) {
          f.lensPolished = true;
          api.sfx.pickup();
          api.solve('polish-the-lens');
          api.say([
            [PIPPA, 'Round and round, the way Grandma taught me — never scrub a lens, persuade it.'],
            [PIPPA, 'There. Clear as the first day of spring. Now she\'ll shine properly.'],
          ]);
          return true;
        }
        if (item === ITEM_OIL_CAN_FULL && !f.lampFueled) {
          api.consume(item);
          api.give('oil-can');
          f.lampFueled = true;
          api.sfx.pour();
          api.say([[PIPPA, 'In it goes — every drop. The lamp drinks deep.']]);
          return true;
        }
        if (item === ITEM_MATCHES && !f.lampLit) {
          if (!f.lampFueled) {
            api.sfx.denied();
            api.say([[PIPPA, 'No — a match in a dry lamp is a wasted match. Oil first.']]);
            return true;
          }
          if (!f.lensPolished) {
            api.sfx.denied();
            api.say([[PIPPA, 'She\'d burn dim and sulky through that salt film. Grandma\'s rule: polish first, then flame. The cloth, Pippa.']]);
            return true;
          }
          f.lampLit = true;
          api.sfx.strike();
          api.solve('light-the-lamp');
          api.say([
            [PIPPA, 'One strike... there! Oh, look at her.'],
            [PIPPA, f.crankFitted ? 'And the lens is already turning. Gull Rock is lit!' : 'She burns — but the lens stands still. The crank, Pippa. The crank!'],
          ]);
          if (f.crankFitted) api.finish();
          return true;
        }
        if (item === ITEM_CRANK && !f.crankFitted) {
          api.consume(item);
          f.crankFitted = true;
          api.sfx.unlock();
          api.solve('fit-the-crank');
          api.say([
            [PIPPA, 'The crank seats home — click — and the lens begins to turn.'],
            [PIPPA, f.lampLit ? 'Light, and turning light! That is a lighthouse again!' : 'It turns... but a turning dark lens warns nobody. Flame next.'],
          ]);
          if (f.lampLit) api.finish();
          return true;
        }
        return false;
      },
    },
  ];
  list.push({
    id: 'log-book',
    label: 'The keeper\'s log book',
    x: 614, y: 430, w: 86, h: 40, standX: 640,
    act(api) {
      if (f.lampLit) {
        api.say([
          [PIPPA, 'Tonight\'s entry, in my best hand: "Lamp dark at dusk. Relit by P. — spectacles, one cat (bribed), lens polished. Boat safe."'],
          [PIPPA, 'Grandpa will pretend he could have read it without his spectacles. I shall pretend to believe him.'],
        ]);
      } else {
        api.say([
          [PIPPA, 'The log book. Forty years of Grandma\'s hand, then Grandpa\'s, getting bigger as his eyes got worse.'],
          [PIPPA, 'Last entry, in letters an inch tall: "LENS WANTS POLISHING. OIL LOW. CAT ON DRAWER AGAIN." He knew. He always knows.'],
        ]);
      }
    },
  });
  if (!f.clothTaken) {
    list.push({
      id: 'take-cloth',
      label: "Take Grandma's lens cloth",
      x: 762, y: 316, w: 68, h: 76, standX: 780,
      act(api) {
        f.clothTaken = true;
        api.give(ITEM_LENS_CLOTH);
        api.sfx.pickup();
        api.say([[PIPPA, 'Grandma\'s lens cloth, off its hook. Forty years of salt, seen off by this one square of linen.']]);
      },
    });
  }
  if (!f.spectaclesTaken) {
    list.push({
      id: 'spectacles',
      label: "Take Grandpa's spectacles",
      x: 492, y: 388, w: 128, h: 58, standX: 560,
      act(api) {
        f.spectaclesTaken = true;
        api.give(ITEM_SPECTACLES);
        api.sfx.pickup();
        api.say([[PIPPA, 'Brass and tortoiseshell, right where he left them. Down to Grandpa they go.']]);
      },
    });
  }
  return list;
}

export const lampRoom = { id: 'lamp', floorY: FLOOR_Y, draw, hotspots };
