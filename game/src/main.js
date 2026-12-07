// Gull Rock Light — the boot. It finds the canvas, builds the engine,
// wires the pointer and keyboard to it in the game's fixed 1280x720
// coordinates (the canvas is scaled by CSS, so positions are converted),
// and runs the frame loop. With ?shot=<name> in the URL it stages the
// director's deterministic scene instead, for screenshots.

import { VIEW_H, VIEW_W } from './config.js';
import { setMuted } from './audio.js';
import { Engine } from './engine.js';
import { stageShot } from './director.js';
import { validateFacts } from './scenes.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const engine = new Engine(canvas);

for (const complaint of validateFacts()) console.warn(`Gull Rock Light: ${complaint}`);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot !== null) {
  stageShot(engine, shot);
  document.title = `Gull Rock Light — ${shot}`;
}

/** Pointer position in game coordinates, whatever size the canvas is shown at. */
function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toGameCoords(event);
  engine.pointerMove(x, y);
});

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toGameCoords(event);
  engine.pointerDown(x, y);
  const scene = engine.state.scene;
  if (status) status.textContent = `Scene: ${scene}. Items carried: ${engine.state.inventory.length}.`;
});

let muted = false;
window.addEventListener('keydown', (event) => {
  engine.keyDown(event.key);
  if (event.key === 'm' || event.key === 'M') {
    muted = !muted;
    setMuted(muted);
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  engine.update(dt);
  engine.draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screenshots and curious consoles alike: the staged frame is ready once
// two frames have drawn at the frozen time.
requestAnimationFrame(() => requestAnimationFrame(() => {
  window.__gullRockReady = true;
}));
