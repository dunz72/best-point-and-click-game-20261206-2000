// shots.js — one job: stage the four screenshots deterministically. Each
// shot sets the exact game state a real play-through would reach, with Mara
// standing where the story puts her, so the screenshots are real renders of
// the game's own code at a frozen time.

import { DIALOGUE_LINES } from './config.js';

export function applyShot(state, shot) {
  const dialogue = state.dialogue;
  const puzzle = state.puzzle;
  const remembered = dialogue.remembered;

  if (shot === 1) {
    // Cover: the full scene — Mara mid-room, all three hotspots glowing,
    // the opening dialogue line, inventory holding key and matches.
    state.mara.x = 640;
    state.mara.facing = -1;
    dialogue.current = DIALOGUE_LINES.intro;
    return;
  }

  if (shot === 2) {
    // The log book open: Mara at the shelf, the clue on the page.
    state.mara.x = 300;
    state.mara.facing = -1;
    remembered.logRead = true;
    puzzle.step = 'logRead';
    dialogue.logOpen = true;
    dialogue.current = DIALOGUE_LINES.logbookRead;
    return;
  }

  if (shot === 3) {
    // The lamp lit: Mara at the table, warm light spilling out.
    state.mara.x = 430;
    state.mara.facing = 1;
    state.mara.lanternLit = true;
    remembered.logRead = true;
    remembered.valvesDone = true;
    remembered.lampLit = true;
    puzzle.step = 'lampLit';
    puzzle.valvesTurned = ['red', 'green', 'blue'];
    dialogue.current = DIALOGUE_LINES.lampLit;
    return;
  }

  if (shot === 4) {
    // Ending: the beam cuts through the storm, Mara at the stairs.
    state.mara.x = 1080;
    state.mara.facing = 1;
    state.mara.lanternLit = true;
    remembered.logRead = true;
    remembered.valvesDone = true;
    remembered.lampLit = true;
    remembered.stairsUnlocked = true;
    remembered.endingReached = true;
    puzzle.step = 'ending';
    puzzle.valvesTurned = ['red', 'green', 'blue'];
    dialogue.current = DIALOGUE_LINES.ending;
  }
}
