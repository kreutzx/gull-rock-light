// The engine: it owns the state, walks Pippa to what was clicked, runs the
// conversations, keeps the inventory, and draws the whole stage each frame
// — scene, character, dialogue, ribbon and inventory strip — in the fixed
// 1280x720 coordinates of config.js.
//
// Scenes never import the engine. A hotspot's act/useWith receives an
// `api` object (built here) with everything an action is allowed to do:
// speak, give and take items, solve puzzles, change scene, finish the game.

import {
  GAME_FACTS, INVENTORY_Y, PALETTE, SCENE_NAMES, SLOT_GAP, SLOT_SIZE, SLOT_Y, VIEW_H, VIEW_W,
} from './config.js';
import { sfx, unlockAudio } from './audio.js';
import { itemDef } from './items.js';
import { drawItemIcon, drawPippa, fillRoundRect, roundRect } from './paint.js';
import { sceneDef } from './scenes.js';
import { giveItem, hasItem, newGameState, removeItem, solvePuzzle, solvedCount, visitedCount } from './state.js';

const WALK_SPEED = 300;
const FONT = 'Georgia, "Times New Roman", serif';

/** The one-line objective the ribbon shows, always the story's next need. */
function objectiveFor(state) {
  const f = state.flags;
  if (f.finished) return 'The light burns again — Gull Rock is safe for the night.';
  if (!f.spectaclesGiven) return 'Bring Grandpa Bram his spectacles — he left them in the lamp room.';
  if (!f.drawerOpened) return 'Open the parlour drawer. Mind Miso: she sleeps on it.';
  if (!f.shedOpened) return 'Unlock the garden shed with the iron key.';
  if (!f.canFilled) return 'Fill the oil can at the barrel down on the dock.';
  if (!f.lensPolished) return 'Polish the lens clear with Grandma\'s cloth — it hangs by the lamp.';
  if (!f.lampLit) return 'Light the lamp: oil, then a match, then turn the lens with the crank.';
  return 'The light burns again.';
}

/** Wrap a line of dialogue to a width, in the given font. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line !== '') lines.push(line);
  return lines;
}

export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = newGameState();
    this.state.startedAt = performance.now();
    this.pippa = { x: 620, facing: 1, phase: 0, targetX: null, pending: null };
    this.dialogue = null; // { lines, index, onDone }
    this.hover = null; // hotspot under the pointer
    this.mouse = { x: 0, y: 0 };
    this.time = 0;
    this.frozenTime = null; // director mode: draw at this exact time
    this.showHints = false;
    this.started = false; // title screen dismissed
    this.everHeld = new Set();
    this.api = this.buildApi();
  }

  /** Everything a hotspot action may do, in one object. */
  buildApi() {
    const engine = this;
    return {
      get state() { return engine.state; },
      say(lines, onDone = null) { engine.startDialogue(lines, onDone); },
      give(id) { giveItem(engine.state, id); engine.everHeld.add(id); },
      consume(id) { removeItem(engine.state, id); },
      has(id) { return hasItem(engine.state, id); },
      solve(id) { if (solvePuzzle(engine.state, id)) sfx.chime(); },
      goto(sceneId) { engine.changeScene(sceneId); },
      sfx,
      finish() { engine.finishGame(); },
    };
  }

  /** The hotspots of the current scene, fresh from its definition. */
  hotspots() {
    return sceneDef(this.state.scene).hotspots(this.state);
  }

  changeScene(sceneId) {
    this.state.scene = sceneId;
    this.state.visited[sceneId] = true;
    this.state.selected = null;
    this.hover = null;
    // Pippa enters from the side she travelled toward.
    this.pippa.x = this.pippa.x < VIEW_W / 2 ? 150 : VIEW_W - 150;
    this.pippa.targetX = null;
    this.pippa.pending = null;
    sfx.step();
  }

  startDialogue(lines, onDone = null) {
    if (!lines || lines.length === 0) {
      if (onDone) onDone();
      return;
    }
    this.dialogue = { lines, index: 0, onDone };
  }

  advanceDialogue() {
    if (!this.dialogue) return;
    sfx.click();
    this.dialogue.index += 1;
    if (this.dialogue.index >= this.dialogue.lines.length) {
      const done = this.dialogue.onDone;
      this.dialogue = null;
      if (done) done();
    }
  }

  finishGame() {
    if (this.state.flags.finished) return;
    this.state.flags.finished = true;
    this.state.finishedAt = performance.now();
    sfx.horn();
    sfx.chime();
  }

  /** The hotspot at a point, the last drawn being the most specific. */
  hotspotAt(x, y) {
    const list = this.hotspots();
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const hs = list[i];
      if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
    }
    return null;
  }

  /** Walk Pippa to a hotspot's standing spot, then run its action. */
  walkTo(hotspot, run) {
    const standX = hotspot.standX ?? hotspot.x + hotspot.w / 2;
    if (Math.abs(this.pippa.x - standX) < 12) {
      run();
      return;
    }
    this.pippa.targetX = standX;
    this.pippa.pending = run;
  }

  /** A click on the stage: talk, take, use, travel. */
  pressStage(x, y) {
    const hotspot = this.hotspotAt(x, y);
    this.hover = hotspot;
    if (!hotspot) {
      // Bare floor: walk there, and drop any selected item back in the pocket.
      this.state.selected = null;
      this.pippa.targetX = Math.max(40, Math.min(VIEW_W - 40, x));
      this.pippa.pending = null;
      return;
    }
    const selected = this.state.selected;
    if (selected && typeof hotspot.useWith === 'function') {
      this.walkTo(hotspot, () => {
        if (!hotspot.useWith(selected, this.api)) {
          sfx.denied();
          this.startDialogue([['Pippa', `The ${itemDef(selected).name.toLowerCase()} does nothing there. Think, Pippa.`]]);
        }
        this.state.selected = null;
      });
      return;
    }
    if (selected) {
      sfx.denied();
      this.startDialogue([['Pippa', 'Not there. Think, Pippa — what does the story need?']]);
      this.state.selected = null;
      return;
    }
    this.walkTo(hotspot, () => hotspot.act(this.api));
  }

  /** A click in the inventory strip: select, deselect, or look closely. */
  pressInventory(x) {
    const slot = this.slotAt(x);
    if (slot === null) {
      this.state.selected = null;
      return;
    }
    const id = this.state.inventory[slot];
    if (this.state.selected === id) {
      const def = itemDef(id);
      this.startDialogue([['Pippa', def.blurb]]);
      this.state.selected = null;
    } else {
      this.state.selected = id;
      sfx.click();
    }
  }

  /** The inventory slot under an x coordinate, or null. */
  slotAt(x) {
    const total = this.state.inventory.length * (SLOT_SIZE + SLOT_GAP) - SLOT_GAP;
    const startX = (VIEW_W - total) / 2;
    for (let i = 0; i < this.state.inventory.length; i += 1) {
      const sx = startX + i * (SLOT_SIZE + SLOT_GAP);
      if (x >= sx && x <= sx + SLOT_SIZE) return i;
    }
    return null;
  }

  pointerMove(x, y) {
    this.mouse = { x, y };
    this.hover = y < INVENTORY_Y ? this.hotspotAt(x, y) : null;
    this.canvas.style.cursor = this.hover ? 'pointer' : 'default';
  }

  pointerDown(x, y) {
    unlockAudio();
    if (!this.started) {
      this.started = true;
      sfx.click();
      return;
    }
    if (this.state.flags.finished) return;
    if (this.dialogue) {
      this.advanceDialogue();
      return;
    }
    if (y >= INVENTORY_Y) this.pressInventory(x);
    else this.pressStage(x, y);
  }

  keyDown(key) {
    if (key === 'Escape') {
      this.state.selected = null;
      if (this.dialogue) this.dialogue = null;
    } else if (key === 'h' || key === 'H') this.showHints = !this.showHints;
    else if (key === ' ' || key === 'Enter') {
      if (this.dialogue) this.advanceDialogue();
    }
  }

  update(dt) {
    if (this.frozenTime === null) this.time += dt;
    const p = this.pippa;
    if (p.targetX !== null) {
      const dx = p.targetX - p.x;
      const step = Math.sign(dx) * Math.min(Math.abs(dx), WALK_SPEED * dt);
      p.x += step;
      p.facing = dx > 0 ? 1 : -1;
      p.phase += dt * 11;
      this.state.steps += Math.abs(step);
      if (Math.abs(p.targetX - p.x) < 2) {
        p.x = p.targetX;
        p.targetX = null;
        const run = p.pending;
        p.pending = null;
        if (run) run();
      }
    } else p.phase = 0;
  }

  // ---- drawing ------------------------------------------------------------

  draw() {
    const ctx = this.ctx;
    const t = this.frozenTime ?? this.time;
    const scene = sceneDef(this.state.scene);
    scene.draw(ctx, this.state, t);
    if (this.showHints) this.drawHints(ctx, t);
    // Pippa, on the scene's floor line.
    drawPippa(ctx, this.pippa.x, scene.floorY, {
      facing: this.pippa.facing,
      phase: this.pippa.phase,
    });
    this.drawRibbon(ctx);
    this.drawInventory(ctx, t);
    if (this.hover && !this.dialogue) this.drawHoverLabel(ctx);
    if (this.dialogue) this.drawDialogue(ctx);
    if (this.state.flags.finished) this.drawEnding(ctx);
    if (!this.started) this.drawTitle(ctx);
  }

  /** Pulsing markers on every hotspot — the H key, and the screenshots, use these. */
  drawHints(ctx, t) {
    const pulse = 0.6 + Math.sin(t * 3) * 0.4;
    for (const hs of this.hotspots()) {
      const cx = hs.x + hs.w / 2;
      const cy = hs.y + hs.h / 2;
      ctx.strokeStyle = `rgba(255,217,122,${pulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 15 + Math.sin(t * 3) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = PALETTE.lampGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** The top ribbon: where Pippa is, and what the story needs next. */
  drawRibbon(ctx) {
    ctx.fillStyle = 'rgba(29,39,51,0.82)';
    ctx.fillRect(0, 0, VIEW_W, 38);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = '600 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(SCENE_NAMES[this.state.scene], 16, 25);
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(objectiveFor(this.state), VIEW_W - 16, 25);
    ctx.textAlign = 'left';
  }

  /** The inventory strip: slots, icons, names, and the selected item raised. */
  drawInventory(ctx, t) {
    ctx.fillStyle = '#141a21';
    ctx.fillRect(0, INVENTORY_Y, VIEW_W, VIEW_H - INVENTORY_Y);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(0, INVENTORY_Y, VIEW_W, 3);
    const items = this.state.inventory;
    if (items.length === 0) {
      ctx.fillStyle = 'rgba(244,233,212,0.5)';
      ctx.font = 'italic 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Pippa\'s pockets are empty — for now.', VIEW_W / 2, INVENTORY_Y + 58);
      ctx.textAlign = 'left';
      return;
    }
    const total = items.length * (SLOT_SIZE + SLOT_GAP) - SLOT_GAP;
    const startX = (VIEW_W - total) / 2;
    items.forEach((id, i) => {
      const sx = startX + i * (SLOT_SIZE + SLOT_GAP);
      const selected = this.state.selected === id;
      const sy = SLOT_Y - (selected ? 6 : 0);
      ctx.fillStyle = selected ? '#3a4656' : '#232c36';
      fillRoundRect(ctx, sx, sy, SLOT_SIZE, SLOT_SIZE, 8, selected ? '#3a4656' : '#232c36');
      ctx.strokeStyle = selected ? PALETTE.lampGlow : 'rgba(244,233,212,0.25)';
      ctx.lineWidth = selected ? 3 : 1.5;
      roundRect(ctx, sx, sy, SLOT_SIZE, SLOT_SIZE, 8);
      ctx.stroke();
      drawItemIcon(ctx, itemDef(id).icon, sx + SLOT_SIZE / 2, sy + SLOT_SIZE / 2 - 6, 46);
      ctx.fillStyle = PALETTE.paper;
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      const name = itemDef(id).name.replace("Grandpa's ", '');
      ctx.fillText(name, sx + SLOT_SIZE / 2, sy + SLOT_SIZE - 7);
    });
    ctx.textAlign = 'left';
    if (this.state.selected) {
      ctx.fillStyle = PALETTE.lampGlow;
      ctx.font = 'italic 14px Georgia, serif';
      const def = itemDef(this.state.selected);
      ctx.fillText(`Using: ${def.name} — click where it belongs.`, 16, INVENTORY_Y + 24);
    }
  }

  /** The floating verb label that follows the pointer over a hotspot. */
  drawHoverLabel(ctx) {
    const label = this.hover.label;
    ctx.font = '600 15px Georgia, serif';
    const w = ctx.measureText(label).width + 20;
    const x = Math.min(VIEW_W - w - 8, this.mouse.x + 14);
    const y = Math.max(46, this.mouse.y - 34);
    ctx.fillStyle = 'rgba(29,39,51,0.9)';
    fillRoundRect(ctx, x, y, w, 26, 6, 'rgba(29,39,51,0.9)');
    ctx.fillStyle = PALETTE.paper;
    ctx.fillText(label, x + 10, y + 18);
  }

  /** The dialogue box: a name plate and the current line, wrapped. */
  drawDialogue(ctx) {
    const { lines, index } = this.dialogue;
    const [speaker, text] = lines[index];
    ctx.font = '19px Georgia, serif';
    const wrapped = wrapText(ctx, text, 1060);
    const boxH = 44 + wrapped.length * 26 + 14;
    const boxY = 606 - boxH;
    ctx.fillStyle = 'rgba(20,26,33,0.92)';
    fillRoundRect(ctx, 90, boxY, 1100, boxH, 12, 'rgba(20,26,33,0.92)');
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    roundRect(ctx, 90, boxY, 1100, boxH, 12);
    ctx.stroke();
    if (speaker) {
      ctx.fillStyle = PALETTE.brass;
      fillRoundRect(ctx, 114, boxY - 15, ctx.measureText(speaker).width + 66, 30, 8, PALETTE.brass);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '700 16px Georgia, serif';
      ctx.fillText(speaker, 130, boxY + 6);
    }
    ctx.fillStyle = PALETTE.paper;
    ctx.font = speaker ? '19px Georgia, serif' : 'italic 19px Georgia, serif';
    wrapped.forEach((line, i) => ctx.fillText(line, 118, boxY + 44 + i * 26));
    ctx.fillStyle = 'rgba(244,233,212,0.55)';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(index + 1 < lines.length ? 'click ▸' : 'click to close ▸', 1162, 592);
    ctx.textAlign = 'left';
  }

  /** The ending: the light lit, the boat safe, and the game's own counts as the score. */
  drawEnding(ctx) {
    ctx.fillStyle = 'rgba(16,22,29,0.78)';
    ctx.fillRect(0, 38, VIEW_W, 582);
    const px = 340;
    const py = 150;
    const pw = 600;
    const ph = 330;
    ctx.fillStyle = '#1d2733';
    fillRoundRect(ctx, px, py, pw, ph, 16, '#1d2733');
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    roundRect(ctx, px, py, pw, ph, 16);
    ctx.stroke();
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.font = '700 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The Light Burns Again', VIEW_W / 2, py + 66);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText('The mail boat rounds the point, safe in the beam.', VIEW_W / 2, py + 100);
    ctx.font = '20px Georgia, serif';
    const rows = [
      ['Scenes explored', `${visitedCount(this.state)} of ${GAME_FACTS.scenes}`],
      ['Things found', `${this.everHeld.size} of ${GAME_FACTS.items}`],
      ['Puzzles solved', `${solvedCount(this.state)} of ${GAME_FACTS.puzzles}`],
      ['Steps Pippa walked', `${Math.round(this.state.steps)}`],
    ];
    rows.forEach(([label, value], i) => {
      const y = py + 152 + i * 40;
      ctx.textAlign = 'left';
      ctx.fillText(label, px + 70, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = PALETTE.lampGlow;
      ctx.fillText(value, px + pw - 70, y);
      ctx.fillStyle = PALETTE.paper;
    });
    ctx.textAlign = 'center';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText('Gull Rock Light — thank you for keeping the light.', VIEW_W / 2, py + ph - 28);
    ctx.textAlign = 'left';
  }

  /** The title card a player first sees. */
  drawTitle(ctx) {
    ctx.fillStyle = 'rgba(16,22,29,0.88)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.font = '700 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Gull Rock Light', VIEW_W / 2, 268);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = 'italic 21px Georgia, serif';
    ctx.fillText('A point-and-click story in one evening.', VIEW_W / 2, 312);
    ctx.font = '19px Georgia, serif';
    ctx.fillText(
      `${GAME_FACTS.scenes} scenes · ${GAME_FACTS.items} things to find · ${GAME_FACTS.puzzles} puzzles · one cat to bribe`,
      VIEW_W / 2, 356,
    );
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.fillText('The lamp is dark and the mail boat is coming. Click to begin.', VIEW_W / 2, 420);
    ctx.fillStyle = 'rgba(244,233,212,0.6)';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Click to walk and use · click an item, then where it belongs · H for hints · Esc to put an item away', VIEW_W / 2, 470);
    ctx.textAlign = 'left';
  }
}
