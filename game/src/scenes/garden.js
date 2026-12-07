// The Garden & Shed: between the cottage and the sea. A green shed with an
// iron lock, a herb patch, a rain barrel, Hoot on the fence — and, once the
// shed gives up its secrets, the oil can and the crank handle.

import { PALETTE, SCENE_COTTAGE, SCENE_DOCK } from '../config.js';
import { drawHoot, drawItemIcon, drawMiso, fillRoundRect, gradientBand, paintSeaView } from '../paint.js';
import { HOOT, MISO, PIPPA, hootTalk } from '../dialogue.js';
import { ITEM_CRANK, ITEM_OIL_CAN, ITEM_SHED_KEY } from '../items.js';

const FLOOR_Y = 556;

/** The shed: green boards, a corrugated roof, and a door that stands open or shut. */
function drawShed(ctx, state) {
  ctx.fillStyle = '#3f6247';
  ctx.fillRect(906, 262, 300, 286);
  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.lineWidth = 3;
  for (let bx = 936; bx < 1206; bx += 30) {
    ctx.beginPath();
    ctx.moveTo(bx, 262);
    ctx.lineTo(bx, 548);
    ctx.stroke();
  }
  ctx.fillStyle = '#37414b';
  ctx.beginPath();
  ctx.moveTo(890, 268);
  ctx.lineTo(1222, 268);
  ctx.lineTo(1190, 232);
  ctx.lineTo(922, 232);
  ctx.closePath();
  ctx.fill();
  // The door: swung wide when open, dark inside with the two treasures.
  if (state.flags.shedOpened) {
    ctx.fillStyle = '#141a17';
    ctx.fillRect(990, 330, 130, 218);
    ctx.fillStyle = '#2c4a36';
    ctx.save();
    ctx.translate(990, 330);
    ctx.transform(1, 0, -0.55, 1, 0, 0);
    ctx.fillRect(0, 0, 130, 218);
    ctx.restore();
    if (!state.flags.canTaken) drawItemIcon(ctx, 'oil-can', 1028, 470, 56);
    if (!state.flags.crankTaken) drawItemIcon(ctx, 'crank-handle', 1086, 470, 56);
  } else {
    ctx.fillStyle = '#2c4a36';
    ctx.fillRect(990, 330, 130, 218);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.strokeRect(990, 330, 130, 218);
    ctx.fillStyle = '#22282e';
    ctx.beginPath();
    ctx.arc(1055, 428, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(1051, 424, 8, 12);
  }
}

function draw(ctx, state, t) {
  // Dusk sky over the garden, and a slice of sea beyond the fence.
  gradientBand(ctx, 0, 0, 1280, 300, [
    [0, PALETTE.skyTop],
    [0.6, PALETTE.skyMid],
    [1, PALETTE.skyLow],
  ]);
  paintSeaView(ctx, 1080, 190, 200, 120, t);
  // The cottage's back wall and door, at the left.
  ctx.fillStyle = '#c8a06d';
  ctx.fillRect(0, 120, 300, 428);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(-10, 128);
  ctx.lineTo(310, 128);
  ctx.lineTo(270, 84);
  ctx.lineTo(30, 84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(96, 330, 96, 218);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(176, 442, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#31435c';
  ctx.fillRect(216, 200, 56, 66);
  // Grass: two greens and a path of packed earth to the shed and the gate.
  gradientBand(ctx, 0, 430, 1280, 190, [
    [0, '#4a6b46'],
    [1, '#33512f'],
  ]);
  ctx.fillStyle = '#8a7350';
  ctx.beginPath();
  ctx.moveTo(150, 620);
  ctx.lineTo(300, 500);
  ctx.lineTo(990, 500);
  ctx.lineTo(1280, 540);
  ctx.lineTo(1280, 620);
  ctx.closePath();
  ctx.fill();
  // The fence, with Hoot presiding.
  ctx.fillStyle = PALETTE.wood;
  for (let fx = 340; fx < 900; fx += 92) ctx.fillRect(fx, 402, 12, 66);
  ctx.fillRect(330, 420, 580, 9);
  ctx.fillRect(330, 446, 580, 9);
  drawHoot(ctx, 700, 420, { blink: Math.sin(t * 0.8 + 2) > 0.96 });
  // Grandma's flowerbed along the fence: marigolds and something purple
  // that has outlived three gardeners.
  for (let i = 0; i < 16; i += 1) {
    const fx = 352 + i * 34;
    const fy = 478 + ((i * 7) % 13);
    ctx.strokeStyle = '#3c5c36';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(fx, fy + 8);
    ctx.lineTo(fx, fy - 2);
    ctx.stroke();
    ctx.fillStyle = i % 3 === 0 ? '#8f7fc4' : '#e8a13c';
    ctx.beginPath();
    ctx.arc(fx, fy - 5, 4.4, 0, Math.PI * 2);
    ctx.fill();
  }
  drawShed(ctx, state);
  // Once bribed, Miso follows Pippa out — for the company, she says. The
  // fish is gone, but hope, like a cat, is persistent. She takes the rain
  // barrel for her garden throne: the warmest seat with a sea view.
  if (state.flags.catMoved) drawMiso(ctx, 763, 450, { awake: true });
  // The herb patch: rows of green commas in good brown earth.
  ctx.fillStyle = '#5d4630';
  fillRoundRect(ctx, 420, 512, 230, 66, 8, '#5d4630');
  ctx.strokeStyle = '#79a85e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i += 1) {
    const hx = 448 + i * 30;
    ctx.beginPath();
    ctx.moveTo(hx, 548);
    ctx.quadraticCurveTo(hx - 6, 528, hx - 10, 524);
    ctx.moveTo(hx, 548);
    ctx.quadraticCurveTo(hx + 6, 526, hx + 11, 522);
    ctx.stroke();
  }
  // The rain barrel.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(726, 452, 74, 96);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(726, 472, 74, 7);
  ctx.fillRect(726, 516, 74, 7);
  ctx.fillStyle = '#7fa8c4';
  ctx.beginPath();
  ctx.ellipse(763, 452, 37, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

function hotspots(state) {
  const f = state.flags;
  const list = [
    {
      id: 'cottage-door',
      label: 'Back into the cottage',
      x: 90, y: 324, w: 108, h: 228, standX: 240,
      act(api) { api.goto(SCENE_COTTAGE); },
    },
    {
      id: 'hoot-fence',
      label: 'Hoot on the fence',
      x: 664, y: 348, w: 76, h: 78, standX: 660,
      act(api) {
        state.met.hoot = true;
        api.sfx.hoot();
        api.say(hootTalk(state), () => { if (f.lampLit) state.hootSeenLit = true; });
      },
    },
    {
      id: 'herbs',
      label: 'The herb patch',
      x: 414, y: 500, w: 244, h: 84, standX: 540,
      act(api) {
        api.say([[PIPPA, 'Sage, thyme, and Grandpa\'s prize mint. Nothing here lights a lamp — but supper will be fine.']]);
      },
    },
    {
      id: 'rain-barrel',
      label: 'The rain barrel',
      x: 720, y: 440, w: 88, h: 112, standX: 700,
      act(api) {
        api.say([[PIPPA, 'Rain water, for the garden. The lamp wants oil, not weather.']]);
      },
    },
    {
      id: 'shed',
      label: 'The shed',
      x: 980, y: 320, w: 150, h: 232, standX: 950,
      act(api) {
        if (!f.shedOpened) {
          api.sfx.denied();
          api.say([[PIPPA, 'Locked with the great iron padlock. Grandpa\'s shed key — the one in the drawer — fits this.']]);
        } else if (!f.canTaken || !f.crankTaken) {
          api.say([[PIPPA, 'The shed stands open. In the gloom: the oil can on its hook, and the crank handle beside it.']]);
        } else {
          api.say([[PIPPA, 'Empty hooks and the smell of rope and tar. The shed has given all it has.']]);
        }
      },
      useWith(item, api) {
        if (item === ITEM_SHED_KEY && !f.shedOpened) {
          f.shedOpened = true;
          api.sfx.unlock();
          api.solve('open-the-shed');
          api.say([[PIPPA, 'The iron key turns with a clunk like a small bell. Open!']]);
          return true;
        }
        return false;
      },
    },
    {
      id: 'gate',
      label: 'Down to the dock',
      x: 1216, y: 380, w: 64, h: 180, standX: 1180,
      act(api) { api.goto(SCENE_DOCK); },
    },
  ];
  if (f.catMoved) {
    list.push({
      id: 'miso-garden',
      label: 'Miso, following',
      x: 716, y: 388, w: 96, h: 66, standX: 690,
      act(api) {
        state.met.miso = true;
        api.sfx.purr();
        api.say([
          [PIPPA, 'You followed me out, and you\'ve taken the barrel for a throne. The fish is gone, your majesty — it lives in you now.'],
          [MISO, 'Mrrp.'],
          [PIPPA, 'Company, then. Very well. But the lamp room is keepers only.'],
        ]);
      },
    });
  }
  if (f.shedOpened && !f.canTaken) {
    list.push({
      id: 'take-oil-can',
      label: 'Take the oil can',
      x: 994, y: 430, w: 68, h: 76, standX: 960,
      act(api) {
        f.canTaken = true;
        api.give(ITEM_OIL_CAN);
        api.sfx.pickup();
        api.say([[PIPPA, 'The oil can — light as a feather, which is exactly the problem. The dock barrel will fix that.']]);
      },
    });
  }
  if (f.shedOpened && !f.crankTaken) {
    list.push({
      id: 'take-crank',
      label: 'Take the crank handle',
      x: 1058, y: 430, w: 64, h: 76, standX: 1010,
      act(api) {
        f.crankTaken = true;
        api.give(ITEM_CRANK);
        api.sfx.pickup();
        api.say([[PIPPA, 'The crank handle, cold and heavy. The lens has missed this.']]);
      },
    });
  }
  return list;
}

export const garden = { id: 'garden', floorY: FLOOR_Y, draw, hotspots };
