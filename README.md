# The Lightkeeper's Last Night

![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)
![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/dunz72/best-point-and-click-game-20261206-2000/rank.svg)
![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/dunz72/best-point-and-click-game-20261206-2000/reward.svg)

A point-and-click adventure in a storm-lashed lighthouse, built for the
[best-point-and-click-game-20261206-2000](https://make.fun/c/best-point-and-click-game-20261206-2000)
bounty on make.fun. Vanilla JS canvas, no libraries, no network — every
file lives under `game/`.

## The game

Mara, the old keeper of the Tornbay light, has three dark nights behind her
and ships that will not wait for a fourth. Click a hotspot and she walks
there; click again and she acts. Three hotspots, one dialogue line at a
time, and an inventory strip with two objects — a brass key and a box of
matches.

The puzzle follows the story, not trial and error: the log book on the shelf
teaches the valve order (red, then green, then blue); turn the valves right,
strike a match, and the lamp burns again; the brass key opens the stair door
to the lamp room, where the beam cuts through the storm. Mara remembers
what you did — her lines change after every step.

## Play

Serve it locally and open it in desktop Chrome:

```
node serve.ts --port 8080
```

Mouse: click hotspots, inventory objects, and valves. Keyboard: `1`/`2`/`3`
walk to a hotspot, `Tab` cycles them, `Esc` closes a panel, `R` restarts
after the ending.

## Layout

- `game/index.html` — the page
- `game/src/config.js` — constants, palette, hotspots, dialogue lines
- `game/src/random.js` — seeded random numbers (deterministic rain)
- `game/src/input.js` — mouse and keyboard input
- `game/src/scene.js` — the painted lighthouse interior
- `game/src/character.js` — Mara: drawing and walking
- `game/src/dialogue.js` — Mara's lines and what she remembers
- `game/src/inventory.js` — the inventory strip: brass key, matches
- `game/src/puzzles.js` — the valve puzzle state machine
- `game/src/render.js` — one frame: scene, hotspots, dialogue, inventory
- `game/src/shots.js` — deterministic staging for the screenshots
- `game/src/main.js` — game state, loop, click and key handling
- `main.ts` — the make.fun hand-in program (Node 22, stdlib only)

## License

MIT — see `LICENSE`.
