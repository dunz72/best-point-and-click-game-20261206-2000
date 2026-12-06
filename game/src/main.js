// main.js — one job: own the game state, run the loop, and turn clicks and
// keys into Mara walking somewhere and something happening there.

import { CANVAS_HEIGHT, CANVAS_WIDTH, DIALOGUE_LINES, HOTSPOTS, MARA_START_X } from './config.js';
import { createMara, maraArrived, updateMara, walkMaraTo } from './character.js';
import { createDialogue, sayForHotspot, setDialogue } from './dialogue.js';
import { createInput, pointInRect } from './input.js';
import { createInventory, drawInventory, inventorySlots, markUsed, selectItem } from './inventory.js';
import { closeValvePanel, createPuzzle, openValvePanel, turnValve, valvePanelRects } from './puzzles.js';
import { hotspotAt, renderFrame } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  input: createInput(canvas),
  mara: createMara(MARA_START_X),
  dialogue: createDialogue(),
  inventory: createInventory(),
  puzzle: createPuzzle(),
  shotMode: 0, // 0 = playing; 1-4 = a staged screenshot
  pendingAction: null, // hotspot id Mara is walking toward
  startedAt: performance.now(),
};

function hotspotCentre(spot) {
  return { x: spot.x + spot.w / 2, y: spot.y + spot.h / 2 };
}

function startWalkingTo(spot) {
  const centre = hotspotCentre(spot);
  const standX = Math.max(120, Math.min(1160, centre.x - 90 * Math.sign(centre.x - state.mara.x || 1)));
  state.pendingAction = spot.id;
  walkMaraTo(state.mara, standX);
}

function runHotspotAction(spotId) {
  const dialogue = state.dialogue;
  const puzzle = state.puzzle;
  const remembered = dialogue.remembered;

  if (spotId === 'logbook') {
    dialogue.logOpen = true;
    if (!remembered.logRead) {
      remembered.logRead = true;
      if (puzzle.step === 'start') puzzle.step = 'logRead';
    }
    setDialogue(dialogue, 'logbookRead');
    return;
  }

  if (spotId === 'lamp') {
    if (remembered.lampLit) {
      setDialogue(dialogue, 'lampLit');
      return;
    }
    if (!remembered.logRead) {
      setDialogue(dialogue, 'lampBeforeLog');
      return;
    }
    if (puzzle.step === 'logRead') {
      openValvePanel(puzzle);
      setDialogue(dialogue, 'lampValvesOpen');
      return;
    }
    if (puzzle.step === 'valvesDone') {
      if (state.inventory.selectedId === 'matches') {
        remembered.lampLit = true;
        state.mara.lanternLit = true;
        puzzle.step = 'lampLit';
        markUsed(state.inventory, 'matches');
        state.inventory.selectedId = null;
        setDialogue(dialogue, 'lampLit');
      } else {
        setDialogue(dialogue, 'matchUsed');
      }
      return;
    }
    return;
  }

  if (spotId === 'stairs') {
    if (remembered.endingReached) {
      setDialogue(dialogue, 'ending');
      return;
    }
    if (!remembered.lampLit) {
      setDialogue(dialogue, 'stairsBeforeLamp');
      return;
    }
    if (!remembered.stairsUnlocked) {
      if (state.inventory.selectedId === 'key') {
        remembered.stairsUnlocked = true;
        markUsed(state.inventory, 'key');
        state.inventory.selectedId = null;
        setDialogue(dialogue, 'keyUsed');
      } else {
        setDialogue(dialogue, 'stairsLocked');
      }
      return;
    }
    remembered.endingReached = true;
    puzzle.step = 'ending';
    state.mara.lanternLit = true;
    setDialogue(dialogue, 'ending');
  }
}

function handleClick(click) {
  const { x, y } = click;

  // The log book panel eats the click and closes.
  if (state.dialogue.logOpen) {
    state.dialogue.logOpen = false;
    return;
  }

  // The valve panel eats clicks on its valves.
  if (state.puzzle.valvePanelOpen) {
    for (const valve of valvePanelRects()) {
      const dx = x - valve.x;
      const dy = y - valve.y;
      if (dx * dx + dy * dy <= valve.r * valve.r) {
        const result = turnValve(state.puzzle, valve.colour);
        if (result === 'wrong') setDialogue(state.dialogue, 'wrongValve');
        else if (result === 'done') {
          state.dialogue.remembered.valvesDone = true;
          setDialogue(state.dialogue, 'valvesDone');
        }
        return;
      }
    }
    closeValvePanel(state.puzzle);
    return;
  }

  // Inventory slots select an object.
  for (const slot of inventorySlots()) {
    if (pointInRect(x, y, slot)) {
      selectItem(state.inventory, slot.id);
      return;
    }
  }

  // A hotspot: Mara walks there first, then the action runs.
  const spot = hotspotAt(x, y);
  if (spot) {
    startWalkingTo(spot);
  }
}

function handleKey(key) {
  if (key === 'escape') {
    state.dialogue.logOpen = false;
    closeValvePanel(state.puzzle);
    state.inventory.selectedId = null;
    return;
  }
  if (key === 'r' && state.puzzle.step === 'ending') {
    state.puzzle = createPuzzle();
    state.dialogue = createDialogue();
    state.inventory = createInventory();
    state.mara = createMara(MARA_START_X);
    state.pendingAction = null;
    return;
  }
  const byNumber = { 1: 'lamp', 2: 'logbook', 3: 'stairs' }[key];
  if (byNumber) {
    const spot = HOTSPOTS.find((entry) => entry.id === byNumber);
    if (spot) startWalkingTo(spot);
  }
  if (key === 'tab') {
    const order = ['lamp', 'logbook', 'stairs'];
    const current = order.indexOf(state.input.hoverHotspot || '');
    const next = order[(current + 1) % order.length];
    const spot = HOTSPOTS.find((entry) => entry.id === next);
    if (spot) {
      state.input.hoverHotspot = next;
      state.input.mouseX = spot.x + spot.w / 2;
      state.input.mouseY = spot.y + spot.h / 2;
      state.input.mouseInside = true;
    }
  }
}

function updateHover() {
  const input = state.input;
  if (!input.mouseInside) {
    input.hoverHotspot = null;
    canvas.style.cursor = 'default';
    return;
  }
  const spot = hotspotAt(input.mouseX, input.mouseY);
  input.hoverHotspot = spot ? spot.id : null;
  canvas.style.cursor = spot ? 'pointer' : 'default';
}

function tick(now) {
  const dt = Math.min(0.05, (now - state.startedAt) / 1000);
  state.startedAt = now;
  const t = now / 1000;

  let click;
  while ((click = state.input.consumeClick())) handleClick(click);
  let key;
  while ((key = state.input.consumeKey())) handleKey(key);

  updateHover();
  updateMara(state.mara, dt);
  if (state.pendingAction && maraArrived(state.mara)) {
    const action = state.pendingAction;
    state.pendingAction = null;
    runHotspotAction(action);
  }

  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  renderFrame(ctx, state, t);
  requestAnimationFrame(tick);
}

function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = Number(params.get('shot') || 0);
  if (shot >= 1 && shot <= 4) {
    // A staged screenshot: fixed state, fixed time, one frozen frame.
    state.shotMode = shot;
    applyShot(state, shot);
    const frozenT = 1.7;
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    renderFrame(ctx, state, frozenT);
    window.__shotReady = true;
    document.title = `shot-${shot}`;
    return;
  }
  requestAnimationFrame(tick);
}

boot();

// Exposed for the headless sims: the puzzle and dialogue state, read-only.
window.__lightkeeper = {
  state,
  dialogueLines: DIALOGUE_LINES,
};
