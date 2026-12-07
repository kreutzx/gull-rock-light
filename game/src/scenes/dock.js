// The Dock: the bottom of Gull Rock, where the sea does the talking. A
// crate of the morning's catch, the great oil barrel, a rowboat riding the
// swell, and the path back up to the garden.

import { PALETTE, SCENE_GARDEN } from '../config.js';
import { gradientBand, paintSeaView } from '../paint.js';
import { PIPPA } from '../dialogue.js';
import { ITEM_FISH, ITEM_OIL_CAN, ITEM_OIL_CAN_FULL } from '../items.js';

const FLOOR_Y = 562;

/** The rowboat, bobbing on its rope. */
function drawBoat(ctx, t) {
  const bob = Math.sin(t * 1.3) * 4;
  ctx.save();
  ctx.translate(1096, 396 + bob);
  // The mast and a furled sail, so she reads as a boat and not a bench.
  ctx.strokeStyle = '#54381f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(10, -6);
  ctx.lineTo(10, -72);
  ctx.stroke();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.moveTo(14, -70);
  ctx.lineTo(44, -14);
  ctx.lineTo(14, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a3f2a';
  ctx.beginPath();
  ctx.moveTo(-96, 0);
  ctx.lineTo(96, 0);
  ctx.lineTo(66, 30);
  ctx.lineTo(-66, 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#96604a';
  ctx.fillRect(-96, -8, 192, 10);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(-40, 8, 80, 7);
  ctx.strokeStyle = '#54381f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-70, -6);
  ctx.lineTo(-118, -64);
  ctx.stroke();
  ctx.restore();
}

/** The fish crates, lids askew. */
function drawCrates(ctx, state) {
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(118, 452, 120, 92);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(118, 476, 120, 8);
  ctx.fillRect(118, 512, 120, 8);
  ctx.fillStyle = '#8a6544';
  ctx.fillRect(96, 428, 120, 20);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(238, 478, 88, 66);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(238, 498, 88, 7);
  if (!state.flags.fishTaken) {
    // One mackerel, silver in the dusk, still indignant.
    ctx.fillStyle = '#9fb6c4';
    ctx.beginPath();
    ctx.ellipse(172, 440, 26, 10, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(194, 436);
    ctx.lineTo(210, 426);
    ctx.lineTo(210, 448);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(154, 436, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function draw(ctx, state, t) {
  // Sky and sea fill the top of the stage; the pier takes the bottom.
  paintSeaView(ctx, 0, 0, 1280, 420, t);
  ctx.fillStyle = PALETTE.seaDark;
  ctx.fillRect(0, 400, 1280, 30);
  // Gulls, heading home.
  ctx.strokeStyle = 'rgba(29,39,51,0.8)';
  ctx.lineWidth = 2.4;
  for (const [gx, gy, ph] of [[240, 90, 0], [300, 118, 1.4], [1050, 74, 2.6]]) {
    const flap = Math.sin(t * 3 + ph) * 4;
    ctx.beginPath();
    ctx.moveTo(gx - 12, gy + flap);
    ctx.quadraticCurveTo(gx, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx, gy - 5, gx + 12, gy + flap);
    ctx.stroke();
  }
  // The pier: planks running to the water, posts with rope.
  gradientBand(ctx, 0, 430, 1280, 190, [
    [0, '#8a6544'],
    [1, PALETTE.woodDark],
  ]);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 3;
  for (let px = 60; px < 1280; px += 92) {
    ctx.beginPath();
    ctx.moveTo(px, 430);
    ctx.lineTo(px - 26, 620);
    ctx.stroke();
  }
  for (const px of [420, 760, 1140]) {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(px, 402, 18, 60);
  }
  // The tide gauge: a tarred post in the water, banded in brass, that
  // three generations of keepers have read their evenings by.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(596, 288, 16, 152);
  ctx.fillStyle = PALETTE.brass;
  for (const by of [316, 352, 388]) ctx.fillRect(594, by, 20, 5);
  ctx.fillStyle = 'rgba(244,233,212,0.85)';
  ctx.font = '700 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIDE', 604, 282);
  drawBoat(ctx, t);
  drawCrates(ctx, state);
  // The great oil barrel, stencilled for the lighthouse.
  ctx.fillStyle = '#37414b';
  ctx.beginPath();
  ctx.ellipse(852, 452, 52, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(800, 452, 104, 96);
  ctx.beginPath();
  ctx.ellipse(852, 548, 52, 12, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#4a555f';
  ctx.fillRect(800, 478, 104, 9);
  ctx.fillRect(800, 518, 104, 9);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAMP OIL', 852, 442);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(838, 486, 28, 10);
}

function hotspots(state) {
  const f = state.flags;
  return [
    {
      id: 'path',
      label: 'Back up to the garden',
      x: 0, y: 380, w: 74, h: 190, standX: 120,
      act(api) { api.goto(SCENE_GARDEN); },
    },
    {
      id: 'crate',
      label: 'The fish crates',
      x: 96, y: 420, w: 236, h: 128, standX: 300,
      act(api) {
        if (!f.fishTaken) {
          f.fishTaken = true;
          api.give(ITEM_FISH);
          api.sfx.pickup();
          api.solve('find-the-fish');
          api.say([[PIPPA, 'The morning\'s catch — and one mackerel still flapping on top. Your majesty Miso awaits, little fish.']]);
        } else {
          api.say([[PIPPA, 'Rope, corks and fish scales. The mackerel has a higher calling now.']]);
        }
      },
    },
    {
      id: 'barrel',
      label: 'The lamp-oil barrel',
      x: 792, y: 430, w: 120, h: 126, standX: 760,
      act(api) {
        if (f.canFilled) api.say([[PIPPA, 'The barrel will keep. The lamp has what it needs.']]);
        else api.say([[PIPPA, 'Lamp oil, smelling of ships and storms. It fills cans, not pockets — I need the oil can from the shed.']]);
      },
      useWith(item, api) {
        if (item === ITEM_OIL_CAN && !f.canFilled) {
          api.consume(item);
          api.give(ITEM_OIL_CAN_FULL);
          f.canFilled = true;
          api.sfx.pour();
          api.solve('fill-the-can');
          api.say([[PIPPA, 'Glug, glug, glug — full to the brim and heavy as a secret. To the lamp!']]);
          return true;
        }
        return false;
      },
    },
    {
      id: 'boat',
      label: 'The rowboat',
      x: 980, y: 360, w: 240, h: 90, standX: 940,
      act(api) {
        api.say([[PIPPA, 'Old Sorrel, Grandpa\'s boat. She\'ll take the mail out in the morning — once the light shows her the way home tonight.']]);
      },
    },
    {
      id: 'sea',
      label: 'The sea',
      x: 380, y: 60, w: 480, h: 260, standX: 560,
      act(api) {
        if (f.lampLit) api.say([[PIPPA, 'The beam walks the water, round and round. Somewhere out there, a captain is glad of it.']]);
        else api.say([[PIPPA, 'Grey-green and getting darker. The point is out there — and the boat, coming round it. Hurry, Pippa.']]);
      },
    },
    {
      id: 'tide-gauge',
      label: 'The tide gauge',
      x: 578, y: 272, w: 52, h: 168, standX: 545,
      act(api) {
        if (f.lampLit) api.say([[PIPPA, 'The gauge reads falling, and falling easy. A calm night for a lit rock. Grandpa will want it in the log.']]);
        else api.say([[PIPPA, 'The gauge reads two bands down and falling. Low water by full dark — the mail boat will feel her way in by our light, or not at all.']]);
      },
    },
  ];
}

export const dock = { id: 'dock', floorY: FLOOR_Y, draw, hotspots };
