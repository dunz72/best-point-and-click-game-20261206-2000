// dialogue.js — one job: the words Mara says, and the memory of what she
// has already done, so her lines change after each step of the story.

import { DIALOGUE_LINES } from './config.js';

export function createDialogue() {
  return {
    current: DIALOGUE_LINES.intro,
    speaker: 'Mara',
    // Everything Mara remembers, keyed by what happened. The game reads
    // these flags before choosing her next line.
    remembered: {
      logRead: false,
      valvesDone: false,
      lampLit: false,
      stairsUnlocked: false,
      endingReached: false,
    },
    logOpen: false,
  };
}

export function setDialogue(dialogue, lineKey) {
  dialogue.current = DIALOGUE_LINES[lineKey] || lineKey;
}

export function sayForHotspot(dialogue, hotspotId) {
  const r = dialogue.remembered;
  if (hotspotId === 'lamp') {
    if (r.lampLit) return 'lampLit';
    if (r.valvesDone) return 'lampValvesOpen';
    if (r.logRead) return 'lampBeforeLog';
    return 'lampBeforeLog';
  }
  if (hotspotId === 'logbook') {
    return r.logRead ? 'logbookRead' : 'logbookRead';
  }
  if (hotspotId === 'stairs') {
    if (r.endingReached) return 'ending';
    if (!r.lampLit) return 'stairsBeforeLamp';
    if (!r.stairsUnlocked) return 'stairsLocked';
    return 'ending';
  }
  return 'intro';
}
