[![bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kreutzx/gull-rock-light/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kreutzx/gull-rock-light/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# Gull Rock Light

A point-and-click adventure in one evening. Pippa, the lantern-keeper's
granddaughter, must relight the lighthouse before the mail boat rounds the
point at dusk: fetch her grandpa's spectacles so he can read the tide note,
bribe Miso the cat off the parlour drawer with a mackerel, unlock the
garden shed, fill the oil can at the dock barrel — then oil, polish the
lens clear with Grandma's cloth, flame, and turn the lens. Four painted
scenes, nine things to find, eight puzzles, and two NPCs who remember
what you have done — plus a cat who follows you once she's been bribed.

Everything is original and procedural: the art is canvas painting code, the
music-box sound effects are synthesized WebAudio, and there are no assets
to load — the game is plain static files under `game/` and plays offline.

## Play it

```sh
node serve.ts   # then open http://localhost:8080
```

Click to walk and use · click an item in the strip, then where it belongs ·
`H` shows hotspot hints · `M` mutes · `Esc` puts an item away.

Screenshots are staged deterministically with the game's own shot
director: serve the game and open `?shot=cover`, `?shot=cottage`,
`?shot=garden` or `?shot=finale` (see `shots.json`).

## Hand it in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` there
with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page; `game/src/main.js` boots it.
- `game/src/engine.js` — walking, dialogue, inventory, the stage.
- `game/src/scenes/` — one module per scene (lamp room, cottage, garden, dock).
- `game/src/paint.js` — every painter: characters, icons, sea and stone.
- `game/src/dialogue.js` — the conversations, with NPC memory.
- `game/src/items.js`, `game/src/state.js`, `game/src/scenes.js` — the registries.
- `game/src/director.js` — the deterministic scenes behind the screenshots.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
