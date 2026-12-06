// scene.js — one job: paint the lighthouse interior — the storm window, the
// table with the oil lamp, the shelf with the log book, the stairs — plus the
// rain, the lightning and, at the end, the beam of light through the storm.

import { CANVAS_HEIGHT, CANVAS_WIDTH, FLOOR_Y, PALETTE, VALVE_COLOURS } from './config.js';
import { mulberry32 } from './random.js';

const RAIN_COUNT = 90;

function drawRain(ctx, t, seed) {
  const rng = mulberry32(seed);
  ctx.save();
  ctx.strokeStyle = 'rgba(143, 168, 216, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < RAIN_COUNT; i++) {
    const x = rng() * CANVAS_WIDTH;
    const y0 = rng() * CANVAS_HEIGHT;
    const speed = 420 + rng() * 180;
    const y = (y0 + t * speed) % CANVAS_HEIGHT;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16);
  }
  ctx.stroke();
  ctx.restore();
}

function drawStormWindow(ctx, t, lit) {
  // Arched window, centre-right: the focal point of the room.
  const x = 800;
  const y = 70;
  const w = 200;
  const h = 300;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 60);
  ctx.quadraticCurveTo(x + w / 2, y - 50, x + w, y + 60);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();

  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0a1230');
  sky.addColorStop(1, '#1d2c55');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h + 60);

  // Lightning flash, on a slow deterministic cycle.
  const flash = Math.max(0, Math.sin(t * 0.7)) ** 24;
  if (flash > 0.02) {
    ctx.fillStyle = `rgba(220, 230, 255, ${flash * 0.5})`;
    ctx.fillRect(x, y, w, h + 60);
  }

  // Sea: dark rolling bands.
  ctx.fillStyle = '#0d1a33';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 240 + i * 16, w / 2 + 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rain only inside the window, clipped to the arch.
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  drawRain(ctx, t, 7);
  ctx.restore();

  // The beam, once the lamp is lit: warm light cutting through the storm.
  if (lit) {
    const beam = ctx.createLinearGradient(x, y + 120, x + w, y + 120);
    beam.addColorStop(0, 'rgba(255, 210, 122, 0.05)');
    beam.addColorStop(0.5, 'rgba(255, 210, 122, 0.85)');
    beam.addColorStop(1, 'rgba(255, 210, 122, 0.05)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 14, y + 110);
    ctx.lineTo(x + w / 2 + 14, y + 110);
    ctx.lineTo(x + w + 60, y + 260);
    ctx.lineTo(x - 60, y + 260);
    ctx.closePath();
    ctx.fill();
  }

  // Window frame and crossbars.
  ctx.strokeStyle = '#4a3018';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 60);
  ctx.quadraticCurveTo(x + w / 2, y - 50, x + w, y + 60);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 10);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 180);
  ctx.lineTo(x + w, y + 180);
  ctx.stroke();
  ctx.restore();
}

function drawShelfAndLogbook(ctx, t, logOpen) {
  // Shelf on the left wall, holding the old log book.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(60, 270, 210, 12);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(60, 150, 14, 132);
  ctx.fillRect(256, 150, 14, 132);

  // The log book: worn leather, brass clasp.
  ctx.save();
  ctx.translate(165, 215);
  ctx.rotate(-0.06);
  ctx.fillStyle = '#5a2e1e';
  ctx.beginPath();
  ctx.roundRect(-52, -38, 104, 76, 6);
  ctx.fill();
  ctx.fillStyle = '#7a3a24';
  ctx.beginPath();
  ctx.roundRect(-46, -32, 92, 64, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-6, -38, 12, 14);
  ctx.fillRect(-6, 24, 12, 14);
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = '#e8dcc0';
  ctx.textAlign = 'center';
  ctx.fillText('LOG', 0, 5);
  ctx.restore();

  // Candles on the shelf, one flickering.
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(228, 238, 10, 30);
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.ellipse(233, 232 + Math.sin(t * 6) * 1.5, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTableAndLamp(ctx, t, lit, valvesDone) {
  // Heavy wooden table, centre-left, with the oil lamp on it.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(235, 520, 180, 14);
  ctx.fillRect(250, 534, 14, 40);
  ctx.fillRect(386, 534, 14, 40);
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath();
  ctx.roundRect(225, 486, 200, 36, 6);
  ctx.fill();

  // Oil lamp: brass base, glass chimney, flame when lit.
  const cx = 325;
  const cy = 470;
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 16, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 22, cy - 6, 44, 22);
  ctx.fillStyle = 'rgba(200, 220, 240, 0.35)';
  ctx.beginPath();
  ctx.moveTo(cx - 14, cy - 6);
  ctx.lineTo(cx - 9, cy - 34);
  ctx.lineTo(cx + 9, cy - 34);
  ctx.lineTo(cx + 14, cy - 6);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    const flicker = 1 + Math.sin(t * 11) * 0.08 + Math.sin(t * 23) * 0.05;
    const glow = ctx.createRadialGradient(cx, cy - 20, 4, cx, cy - 20, 150 * flicker);
    glow.addColorStop(0, 'rgba(255, 210, 122, 0.55)');
    glow.addColorStop(1, 'rgba(255, 210, 122, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 160, cy - 180, 320, 320);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 20, 7 * flicker, 13 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#5a4a30';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 18, 4, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // The three valves under the table edge, once the log has been read.
  if (valvesDone !== null) {
    const colours = ['red', 'green', 'blue'];
    colours.forEach((colour, i) => {
      const vx = 260 + i * 55;
      const turned = valvesDone.includes(colour);
      ctx.fillStyle = VALVE_COLOURS[colour];
      ctx.beginPath();
      ctx.arc(vx, 540, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = turned ? '#ffd27a' : '#0b0e1a';
      ctx.lineWidth = turned ? 3 : 2;
      ctx.stroke();
    });
  }
}

function drawStairs(ctx, unlocked) {
  // Wooden stairs climbing to the lamp room, right side.
  ctx.save();
  ctx.fillStyle = PALETTE.woodDark;
  for (let i = 0; i < 6; i++) {
    const stepY = 540 - i * 34;
    const stepW = 150 - i * 14;
    ctx.fillRect(1100, stepY, stepW, 14);
  }
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(1100, 540);
  ctx.lineTo(1100, 340);
  ctx.moveTo(1100, 340);
  ctx.lineTo(1230, 340);
  ctx.stroke();
  // Door at the top, locked until the brass key turns.
  ctx.fillStyle = unlocked ? '#3a2c1e' : '#241a10';
  ctx.fillRect(1110, 250, 90, 92);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 4;
  ctx.strokeRect(1110, 250, 90, 92);
  ctx.fillStyle = unlocked ? PALETTE.brass : '#6a5a3a';
  ctx.beginPath();
  ctx.arc(1188, 300, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, state, t) {
  const lit = state.puzzle.step === 'lampLit' || state.puzzle.step === 'ending';
  const ending = state.puzzle.step === 'ending';

  // Walls and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_WIDTH, FLOOR_Y);
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, CANVAS_HEIGHT - FLOOR_Y);
  ctx.strokeStyle = PALETTE.floorLine;
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y + 24 + i * 26);
    ctx.lineTo(CANVAS_WIDTH, FLOOR_Y + 24 + i * 26);
    ctx.stroke();
  }

  // Framed chart of the coast on the wall.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(480, 90, 180, 120);
  ctx.fillStyle = '#d8cba8';
  ctx.fillRect(490, 100, 160, 100);
  ctx.strokeStyle = '#3f6a8a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(500, 180);
  ctx.quadraticCurveTo(560, 130, 640, 170);
  ctx.stroke();
  ctx.fillStyle = '#3f6a8a';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TORNBAY COAST', 500, 118);

  drawStormWindow(ctx, t, lit);
  drawShelfAndLogbook(ctx, t, state.dialogue.logOpen);
  drawTableAndLamp(ctx, t, lit, state.dialogue.remembered.logRead ? state.puzzle.valvesTurned : null);
  drawStairs(ctx, state.dialogue.remembered.stairsUnlocked);

  // Warm wash over the whole room once the lamp burns.
  if (lit) {
    const wash = ctx.createRadialGradient(325, 450, 40, 325, 450, 620);
    wash.addColorStop(0, 'rgba(255, 200, 110, 0.20)');
    wash.addColorStop(1, 'rgba(255, 200, 110, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  // Ending: the beam fills the room and the storm answers.
  if (ending) {
    const beam = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, 0);
    beam.addColorStop(0, 'rgba(255, 220, 140, 0)');
    beam.addColorStop(0.5, 'rgba(255, 220, 140, 0.28)');
    beam.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }
}
