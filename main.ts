// Gull Rock Light — hand-in program (Node 22, standard library only).
//
// The game itself is the static site in game/: plain files a desktop browser
// opens offline at game/index.html. This program hands the entry in. It
// copies game/ and screenshots/ from beside this file into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes
// dossier.json there with buildDossier from the vendored make.fun library,
// byte for byte the dossier the scorer rebuilds and compares.
//
// Run it locally before submitting:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The local run is the rehearsal the scorer repeats: if the receipt below
// prints and the pre-flight names no problem, the hand-in is whole.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty, as the kit's gate.json states them: the
// dossier text is capped, screenshots are few and small, and game/ must
// leave room in /output's own 1,000-entry, 64 MiB budget for screenshots/
// and dossier.json beside it.
const caps: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

/** Every entry under a directory, relative paths, files and folders alike. */
function walk(dir: string, prefix = ''): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix === '' ? entry.name : `${prefix}/${entry.name}`;
    found.push(rel);
    if (entry.isDirectory()) found.push(...walk(join(dir, entry.name), rel));
  }
  return found;
}

/** A plain-language pre-flight: the problems a local run can name before buildDossier is asked. */
function preflight(): string[] {
  const problems: string[] = [];
  const gameDir = join(repoDir, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) problems.push('game/index.html is missing');
  const entries = walk(gameDir);
  if (entries.length > caps.game_max_files!) problems.push(`game/ holds ${entries.length} entries (max ${caps.game_max_files})`);
  let bytes = 0;
  for (const rel of entries) {
    const stat = lstatSync(join(gameDir, rel));
    if (stat.isSymbolicLink()) problems.push(`game/${rel} is a symbolic link (game/ holds plain files only)`);
    if (stat.isFile()) bytes += stat.size;
    if (Buffer.byteLength(rel) > caps.game_path_max_bytes!) problems.push(`game/${rel} is a path over ${caps.game_path_max_bytes} bytes`);
  }
  if (bytes > caps.game_max_bytes!) problems.push(`game/ files total ${bytes} bytes (max ${caps.game_max_bytes})`);
  const shotsDir = join(repoDir, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort()
    : [];
  if (shots.length < 3 || shots.length > caps.screenshots!.max) {
    problems.push(`screenshots/ holds ${shots.length} images (3 to ${caps.screenshots!.max} required)`);
  }
  for (const name of shots) {
    const size = lstatSync(join(shotsDir, name)).size;
    if (size > caps.screenshots!.max_bytes) problems.push(`screenshots/${name} is ${size} bytes (max ${caps.screenshots!.max_bytes})`);
  }
  return problems;
}

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

const problems = preflight();
try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  // A one-line receipt for the local run: what was handed in, and how big the dossier came out.
  const gameEntries = walk(join(outputDir, 'game')).length;
  const shotCount = readdirSync(join(outputDir, 'screenshots')).filter((name) => !name.startsWith('.')).length;
  console.log(`main.ts: handed in ${gameEntries} game entries and ${shotCount} screenshots, with a dossier of ${dossier.length} bytes, to ${outputDir}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  for (const problem of problems) console.error(`main.ts: ${problem}`);
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
