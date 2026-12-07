// The painters: every visible thing in Gull Rock Light is drawn here or in
// a scene module from these helpers — flat shapes, soft gradients and a
// clear silhouette for each character, in the dusk palette from config.js.
// No images: the whole look is code, so the game loads instantly offline.

import { PALETTE } from './config.js';

/** A rounded rectangle path (not filled): the game's one soft shape. */
export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Fill a rounded rectangle in one colour. */
export function fillRoundRect(ctx, x, y, w, h, r, colour) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = colour;
  ctx.fill();
}

/** A vertical gradient band. */
export function gradientBand(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** The dusk sea through a window or over a parapet: sky, sun path, waves. */
export function paintSeaView(ctx, x, y, w, h, t) {
  gradientBand(ctx, x, y, w, h * 0.62, [
    [0, PALETTE.skyTop],
    [0.55, PALETTE.skyMid],
    [1, PALETTE.skyLow],
  ]);
  // The low sun and its road on the water.
  const sunX = x + w * 0.68;
  const sunY = y + h * 0.52;
  ctx.fillStyle = '#f7c873';
  ctx.beginPath();
  ctx.arc(sunX, sunY, h * 0.09, 0, Math.PI * 2);
  ctx.fill();
  gradientBand(ctx, x, y + h * 0.62, w, h * 0.38, [
    [0, PALETTE.sea],
    [1, PALETTE.seaDark],
  ]);
  ctx.strokeStyle = 'rgba(244,233,212,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const wy = y + h * (0.68 + i * 0.06);
    const off = Math.sin(t * 0.7 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(x + 8 + off, wy);
    ctx.lineTo(x + w - 8 + off, wy);
    ctx.stroke();
  }
  // The mail boat, small and far, with its own little lamp already lit.
  const boatX = x + w * 0.16 + Math.sin(t * 0.3) * 3;
  const boatY = y + h * 0.6;
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.moveTo(boatX - 26, boatY);
  ctx.lineTo(boatX + 26, boatY);
  ctx.lineTo(boatX + 16, boatY + 9);
  ctx.lineTo(boatX - 16, boatY + 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(boatX - 3, boatY - 14, 6, 14);
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.beginPath();
  ctx.arc(boatX, boatY - 17, 3, 0, Math.PI * 2);
  ctx.fill();
}

/** A stone wall with a hint of courses and a darker skirting. */
export function paintStoneWall(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.stone;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  const rowH = 46;
  for (let ry = y + rowH; ry < y + h; ry += rowH) {
    ctx.beginPath();
    ctx.moveTo(x, ry);
    ctx.lineTo(x + w, ry);
    ctx.stroke();
    for (let bx = x + ((ry / rowH) % 2) * 55; bx < x + w; bx += 110) {
      ctx.beginPath();
      ctx.moveTo(bx, ry - rowH);
      ctx.lineTo(bx, ry);
      ctx.stroke();
    }
  }
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(x, y + h - 26, w, 26);
}

/** Wooden floorboards running away in perspective lines. */
export function paintWoodFloor(ctx, x, y, w, h) {
  gradientBand(ctx, x, y, w, h, [
    [0, PALETTE.wood],
    [1, PALETTE.woodDark],
  ]);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let bx = x + 64; bx < x + w; bx += 64) {
    ctx.beginPath();
    ctx.moveTo(bx, y);
    ctx.lineTo(bx - 18, y + h);
    ctx.stroke();
  }
}

/**
 * Pippa, the lantern-keeper's granddaughter: yellow raincoat, brown bun,
 * red scarf, boots. Feet at (x, floorY); `phase` swings her legs and arms
 * while she walks; `facing` is 1 (right) or -1 (left).
 */
export function drawPippa(ctx, x, floorY, { facing = 1, phase = 0, scale = 1 } = {}) {
  ctx.save();
  ctx.translate(x, floorY);
  ctx.scale(facing * scale, scale);
  const stride = Math.sin(phase) * 7;
  // Boots and legs.
  ctx.fillStyle = '#3a3f46';
  ctx.fillRect(-13 + stride * 0.4, -26, 10, 26);
  ctx.fillRect(3 - stride * 0.4, -26, 10, 26);
  ctx.fillStyle = '#26292e';
  ctx.fillRect(-16 + stride * 0.4, -6, 15, 6);
  ctx.fillRect(2 - stride * 0.4, -6, 15, 6);
  // The raincoat: a bell of yellow with a shaded fold.
  ctx.fillStyle = PALETTE.coatYellow;
  ctx.beginPath();
  ctx.moveTo(0, -104);
  ctx.lineTo(20, -30);
  ctx.lineTo(24, -22);
  ctx.lineTo(-24, -22);
  ctx.lineTo(-20, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.coatShade;
  ctx.beginPath();
  ctx.moveTo(0, -104);
  ctx.lineTo(20, -30);
  ctx.lineTo(24, -22);
  ctx.lineTo(2, -22);
  ctx.closePath();
  ctx.fill();
  // Buttons and belt.
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(-24, -52, 48, 5);
  ctx.fillStyle = '#fff6e0';
  for (const by of [-88, -74]) {
    ctx.beginPath();
    ctx.arc(4, by, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Arm, swinging against the legs.
  ctx.strokeStyle = PALETTE.coatShade;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, -92);
  ctx.lineTo(22 - stride * 0.5, -58);
  ctx.stroke();
  // Head: face, hair and bun, a red scarf at the neck.
  ctx.fillStyle = '#8c3f2c';
  ctx.fillRect(-13, -108, 26, 7);
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(0, -122, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6e4525';
  ctx.beginPath();
  ctx.arc(0, -128, 15.5, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-13, -136, 6.5, 0, Math.PI * 2);
  ctx.fill();
  // Eye and smile, turned the way she faces.
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(6, -121, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(6, -115, 4.5, 0.15 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

/**
 * Grandpa Bram in his armchair: flat cap, white beard, teal sweater.
 * Seated, feet at floorY. When `spectacles` is true he wears them — the
 * whole story turns on the difference, so the painter makes it plain.
 */
export function drawBram(ctx, x, floorY, { spectacles = false } = {}) {
  // The armchair: high back, rolled arms, worn red.
  ctx.fillStyle = '#8c4a3a';
  fillRoundRect(ctx, x - 52, floorY - 148, 104, 148, 18, '#8c4a3a');
  ctx.fillStyle = '#a25947';
  fillRoundRect(ctx, x - 46, floorY - 142, 92, 96, 14, '#a25947');
  fillRoundRect(ctx, x - 60, floorY - 84, 26, 62, 12, '#8c4a3a');
  fillRoundRect(ctx, x + 34, floorY - 84, 26, 62, 12, '#8c4a3a');
  // Legs and slippers, stretched to the fire.
  ctx.fillStyle = '#4c4a44';
  ctx.fillRect(x - 26, floorY - 40, 16, 34);
  ctx.fillRect(x + 12, floorY - 40, 16, 34);
  ctx.fillStyle = '#5d3a24';
  ctx.fillRect(x - 30, floorY - 8, 22, 8);
  ctx.fillRect(x + 8, floorY - 8, 22, 8);
  // Torso in the teal sweater, arms resting.
  ctx.fillStyle = '#2f6f6a';
  ctx.beginPath();
  ctx.moveTo(x - 30, floorY - 62);
  ctx.quadraticCurveTo(x, floorY - 128, x + 30, floorY - 62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2f6f6a';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 28, floorY - 108);
  ctx.lineTo(x - 44, floorY - 70);
  ctx.moveTo(x + 28, floorY - 108);
  ctx.lineTo(x + 44, floorY - 70);
  ctx.stroke();
  // Head: bald crown, flat cap, and the great white beard.
  ctx.fillStyle = '#eec39a';
  ctx.beginPath();
  ctx.arc(x, floorY - 132, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.arc(x, floorY - 118, 17, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.lineTo(x + 12, floorY - 96);
  ctx.quadraticCurveTo(x, floorY - 88, x - 12, floorY - 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#71563a';
  ctx.beginPath();
  ctx.ellipse(x, floorY - 149, 21, 8, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 21, floorY - 151, 42, 4);
  // Eyes: gentle arcs; spectacles when he has them back.
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  for (const ex of [-7, 7]) {
    ctx.beginPath();
    ctx.arc(x + ex, floorY - 133, 3, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  if (spectacles) {
    ctx.strokeStyle = '#33383e';
    ctx.lineWidth = 2;
    for (const ex of [-8, 8]) {
      ctx.beginPath();
      ctx.arc(x + ex, floorY - 133, 7.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x - 1, floorY - 133);
    ctx.lineTo(x + 1, floorY - 133);
    ctx.stroke();
  }
}

/** Miso the cat, an orange comma of a cat. `awake` lifts her head. */
export function drawMiso(ctx, x, floorY, { awake = false } = {}) {
  ctx.fillStyle = PALETTE.catOrange;
  ctx.beginPath();
  ctx.ellipse(x, floorY - 13, 30, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stripes on the back.
  ctx.strokeStyle = '#a35f1d';
  ctx.lineWidth = 3.5;
  for (const sx of [-14, 0, 14]) {
    ctx.beginPath();
    ctx.moveTo(x + sx, floorY - 25);
    ctx.lineTo(x + sx + 3, floorY - 16);
    ctx.stroke();
  }
  // The tail, curled round the front.
  ctx.strokeStyle = PALETTE.catOrange;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x + 8, floorY - 8, 20, 0.2 * Math.PI, 1.05 * Math.PI);
  ctx.stroke();
  // Head, tucked or lifted.
  const hy = awake ? floorY - 30 : floorY - 20;
  ctx.fillStyle = PALETTE.catOrange;
  ctx.beginPath();
  ctx.arc(x - 24, hy, 12, 0, Math.PI * 2);
  ctx.fill();
  for (const ex of [-32, -17]) {
    ctx.beginPath();
    ctx.moveTo(x + ex, hy - 8);
    ctx.lineTo(x + ex + 4, hy - 17);
    ctx.lineTo(x + ex + 8, hy - 7);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (awake) {
    ctx.arc(x - 27, hy + 1, 2.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x - 19, hy + 1, 2.6, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.moveTo(x - 30, hy + 1);
    ctx.lineTo(x - 24, hy + 1);
    ctx.moveTo(x - 21, hy + 1);
    ctx.lineTo(x - 15, hy + 1);
    ctx.stroke();
  }
}

/** Hoot the owl: round, brown, and wide awake about everyone else's business. */
export function drawHoot(ctx, x, floorY, { blink = false } = {}) {
  ctx.fillStyle = PALETTE.owlBrown;
  ctx.beginPath();
  ctx.ellipse(x, floorY - 30, 24, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ear tufts.
  for (const ex of [-16, 16]) {
    ctx.beginPath();
    ctx.moveTo(x + ex - 5, floorY - 52);
    ctx.lineTo(x + ex, floorY - 66);
    ctx.lineTo(x + ex + 6, floorY - 52);
    ctx.closePath();
    ctx.fill();
  }
  // Cream belly and face discs.
  ctx.fillStyle = '#d9c39a';
  ctx.beginPath();
  ctx.ellipse(x, floorY - 20, 14, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 9, floorY - 44, 10, 0, Math.PI * 2);
  ctx.arc(x + 9, floorY - 44, 10, 0, Math.PI * 2);
  ctx.fill();
  // Eyes: great amber rings, or a blink.
  if (blink) {
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    for (const ex of [-9, 9]) {
      ctx.beginPath();
      ctx.moveTo(x + ex - 5, floorY - 44);
      ctx.lineTo(x + ex + 5, floorY - 44);
      ctx.stroke();
    }
  } else {
    for (const ex of [-9, 9]) {
      ctx.fillStyle = '#f4f0e4';
      ctx.beginPath();
      ctx.arc(x + ex, floorY - 44, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.beginPath();
      ctx.arc(x + ex, floorY - 44, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Beak and feet.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(x - 4, floorY - 36);
  ctx.lineTo(x + 4, floorY - 36);
  ctx.lineTo(x, floorY - 30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  for (const fx of [-8, 8]) {
    ctx.beginPath();
    ctx.moveTo(x + fx, floorY - 2);
    ctx.lineTo(x + fx, floorY + 2);
    ctx.stroke();
  }
}

/** Every inventory icon, painted in a box of `size` centred on (cx, cy). */
export function drawItemIcon(ctx, icon, cx, cy, size) {
  const s = size / 48;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (icon === 'spectacles') {
    ctx.strokeStyle = '#d7dde6';
    for (const ex of [-11, 11]) {
      ctx.beginPath();
      ctx.arc(ex, 0, 9, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-2, -2);
    ctx.quadraticCurveTo(0, -5, 2, -2);
    ctx.moveTo(-20, -2);
    ctx.lineTo(-24, -8);
    ctx.moveTo(20, -2);
    ctx.lineTo(24, -8);
    ctx.stroke();
  } else if (icon === 'drawer-key' || icon === 'shed-key') {
    ctx.strokeStyle = icon === 'drawer-key' ? PALETTE.brass : '#7d8894';
    ctx.fillStyle = ctx.strokeStyle;
    ctx.beginPath();
    ctx.arc(-10, -8, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.lineTo(14, 16);
    ctx.moveTo(8, 10);
    ctx.lineTo(14, 4);
    ctx.moveTo(13, 15);
    ctx.lineTo(19, 9);
    ctx.stroke();
  } else if (icon === 'matches') {
    ctx.fillStyle = '#b8492f';
    fillRoundRect(ctx, -17, -6, 34, 18, 3, '#b8492f');
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(-17, 0, 34, 4);
    ctx.strokeStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.moveTo(-6, 10);
    ctx.lineTo(8, -14);
    ctx.stroke();
    ctx.fillStyle = '#5d3a24';
    ctx.beginPath();
    ctx.arc(9, -15, 3.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'fish') {
    ctx.fillStyle = '#9fb6c4';
    ctx.beginPath();
    ctx.ellipse(-2, 0, 17, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(13, 0);
    ctx.lineTo(23, -8);
    ctx.lineTo(23, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(-11, -2, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#718794';
    ctx.beginPath();
    ctx.moveTo(2, -6);
    ctx.quadraticCurveTo(5, 0, 2, 6);
    ctx.stroke();
  } else if (icon === 'oil-can' || icon === 'oil-can-full') {
    ctx.fillStyle = icon === 'oil-can-full' ? '#54606c' : '#8a97a5';
    ctx.beginPath();
    ctx.moveTo(-13, 16);
    ctx.lineTo(-11, -8);
    ctx.lineTo(9, -8);
    ctx.lineTo(13, 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(6, -6);
    ctx.lineTo(19, -17);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(-4, -14, 9, 6);
    if (icon === 'oil-can-full') {
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.moveTo(21, -12);
      ctx.quadraticCurveTo(26, -4, 21, -1);
      ctx.quadraticCurveTo(16, -4, 21, -12);
      ctx.fill();
    }
  } else if (icon === 'lens-cloth') {
    // A folded polishing cloth: cream linen, one brass corner ring, and the
    // stitched initial of the grandmother who folded it last.
    ctx.fillStyle = PALETTE.paper;
    ctx.beginPath();
    ctx.moveTo(-16, -12);
    ctx.lineTo(14, -12);
    ctx.lineTo(18, 10);
    ctx.lineTo(-12, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c9b48c';
    ctx.beginPath();
    ctx.moveTo(-14, -2);
    ctx.lineTo(16, -3);
    ctx.moveTo(-13, 6);
    ctx.lineTo(17, 4);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(15, -14, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#9c4a3c';
    ctx.font = '700 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('G', -2, 8);
  } else if (icon === 'crank-handle') {
    ctx.strokeStyle = '#4c545e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-16, 14);
    ctx.lineTo(-16, -4);
    ctx.lineTo(4, -4);
    ctx.lineTo(4, -14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.wood;
    fillRoundRect(ctx, -1, -19, 10, 9, 4, PALETTE.wood);
    ctx.fillStyle = '#4c545e';
    ctx.beginPath();
    ctx.arc(-16, 14, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
