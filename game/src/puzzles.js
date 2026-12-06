// puzzles.js — one job: the story's puzzle state machine. Reading the log
// book teaches the valve order; turning the valves in that order readies the
// lamp; a match lights it; the brass key opens the stairs. Nothing is solved
// by combining everything with everything — each step follows from the story.

import { VALVE_COLOURS, VALVE_ORDER } from './config.js';

export function createPuzzle() {
  return {
    step: 'start', // start -> logRead -> valvesDone -> lampLit -> ending
    valvesTurned: [],
    valvePanelOpen: false,
    wrongValve: false,
  };
}

export function valvePanelRects() {
  return VALVE_ORDER.map((colour, i) => ({
    colour,
    x: 500 + i * 100,
    y: 300,
    r: 34,
  }));
}

export function openValvePanel(puzzle) {
  puzzle.valvePanelOpen = true;
  puzzle.wrongValve = false;
}

export function closeValvePanel(puzzle) {
  puzzle.valvePanelOpen = false;
  puzzle.wrongValve = false;
}

// A valve click returns 'right', 'wrong' or 'done'.
export function turnValve(puzzle, colour) {
  const expected = VALVE_ORDER[puzzle.valvesTurned.length];
  if (colour !== expected) {
    puzzle.valvesTurned = [];
    puzzle.wrongValve = true;
    return 'wrong';
  }
  puzzle.valvesTurned.push(colour);
  puzzle.wrongValve = false;
  if (puzzle.valvesTurned.length === VALVE_ORDER.length) {
    puzzle.step = 'valvesDone';
    puzzle.valvePanelOpen = false;
    return 'done';
  }
  return 'right';
}

export function drawValvePanel(ctx, puzzle) {
  if (!puzzle.valvePanelOpen) return;
  ctx.save();
  ctx.fillStyle = 'rgba(5, 8, 20, 0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#1a2038';
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(400, 210, 480, 260, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The lamp valves', 640, 248);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#b9b09a';
  ctx.fillText('The log says the order. Turn them right.', 640, 274);

  for (const valve of valvePanelRects()) {
    const turned = puzzle.valvesTurned.includes(valve.colour);
    ctx.fillStyle = VALVE_COLOURS[valve.colour];
    ctx.beginPath();
    ctx.arc(valve.x, valve.y, valve.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = turned ? '#ffd27a' : '#0b0e1a';
    ctx.lineWidth = turned ? 5 : 3;
    ctx.stroke();
    if (turned) {
      ctx.fillStyle = '#0b0e1a';
      ctx.font = 'bold 22px Georgia, serif';
      ctx.fillText('✓', valve.x, valve.y + 8);
    }
    ctx.fillStyle = '#f2ead8';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(valve.colour, valve.x, valve.y + 58);
  }

  if (puzzle.wrongValve) {
    ctx.fillStyle = '#e06a5a';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Wrong turn — the pipes groan and settle back.', 640, 430);
  }
  ctx.fillStyle = '#b9b09a';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Click a valve to turn it. Esc closes.', 640, 452);
  ctx.restore();
}
