// render.js — one job: draw one frame of the game — the painted room, Mara,
// the hotspot glows and labels, the dialogue line, the inventory strip, the
// valve panel and the ending, in that order.

import { CANVAS_HEIGHT, CANVAS_WIDTH, DIALOGUE_Y, HOTSPOTS, PALETTE } from './config.js';
import { drawMara } from './character.js';
import { drawInventory } from './inventory.js';
import { drawValvePanel } from './puzzles.js';
import { drawScene } from './scene.js';
import { pointInRect } from './input.js';

function drawHotspotGlows(ctx, state, t) {
  const pulse = 0.5 + Math.sin(t * 2.4) * 0.2;
  for (const spot of HOTSPOTS) {
    const hovered = state.input.hoverHotspot === spot.id;
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h / 2;
    ctx.save();
    ctx.strokeStyle = hovered ? PALETTE.brass : `rgba(217, 164, 65, ${pulse * 0.7})`;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.roundRect(spot.x, spot.y, spot.w, spot.h, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    // A small dot marks the exact place to click.
    ctx.fillStyle = hovered ? PALETTE.brass : 'rgba(217, 164, 65, 0.8)';
    ctx.beginPath();
    ctx.arc(cx, cy, hovered ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Labels: always on in the cover staging, on hover while playing.
    if (hovered || state.shotMode === 1) {
      ctx.save();
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'center';
      const label = spot.label;
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(10, 14, 26, 0.85)';
      ctx.beginPath();
      ctx.roundRect(cx - tw / 2 - 10, spot.y - 30, tw + 20, 24, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.text;
      ctx.fillText(label, cx, spot.y - 13);
      ctx.restore();
    }
  }
}

function drawDialoguePanel(ctx, state) {
  ctx.save();
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.beginPath();
  ctx.roundRect(24, DIALOGUE_Y, CANVAS_WIDTH - 48, 62, 10);
  ctx.fill();
  ctx.strokeStyle = '#2c3550';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.dialogue.speaker + ':', 44, DIALOGUE_Y + 24);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText(state.dialogue.current, 44, DIALOGUE_Y + 48);
  ctx.restore();
}

function drawCursorLabel(ctx, state) {
  if (!state.input.mouseInside || state.shotMode) return;
  const hovered = HOTSPOTS.find((spot) => state.input.hoverHotspot === spot.id);
  if (!hovered) return;
  const x = state.input.mouseX + 16;
  const y = state.input.mouseY - 8;
  ctx.save();
  ctx.font = 'bold 13px Georgia, serif';
  const word = hovered.verb + ' ' + hovered.label;
  const tw = ctx.measureText(word).width;
  ctx.fillStyle = 'rgba(10, 14, 26, 0.9)';
  ctx.beginPath();
  ctx.roundRect(x, y - 16, tw + 16, 22, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.textAlign = 'left';
  ctx.fillText(word, x + 8, y);
  ctx.restore();
}

function drawLogBookPanel(ctx, state) {
  if (!state.dialogue.logOpen) return;
  ctx.save();
  ctx.fillStyle = 'rgba(5, 8, 20, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#e8dcc0';
  ctx.strokeStyle = '#5a2e1e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(340, 150, 600, 380, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2a2118';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText("The Keeper's Log", 640, 196);
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'left';
  const lines = [
    'Night 214. The lamp went dark again.',
    'The valves stick when the sea air gets in.',
    'Old Tomas wrote the order in the margin:',
    '',
    '      RED, then GREEN, then BLUE.',
    '',
    'Turn them in that order, and the lamp',
    'will hold its flame through any storm.',
    '',
    '— M.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 390, 240 + i * 30));
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5a4a30';
  ctx.fillText('Click anywhere to close the log.', 640, 500);
  ctx.restore();
}

function drawEndingOverlay(ctx, state) {
  if (state.puzzle.step !== 'ending') return;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 26, 0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The light is back.', 640, 300);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('Mara climbs the last stair as the beam sweeps the sea —', 640, 344);
  ctx.fillText('and out in the dark, the ships turn toward home.', 640, 372);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText('Press R to play again.', 640, 420);
  ctx.restore();
}

export function renderFrame(ctx, state, t) {
  drawScene(ctx, state, t);
  drawHotspotGlows(ctx, state, t);
  drawMara(ctx, state.mara, t);
  drawDialoguePanel(ctx, state);
  drawInventory(ctx, state.inventory);
  drawLogBookPanel(ctx, state);
  drawValvePanel(ctx, state.puzzle);
  drawEndingOverlay(ctx, state);
  drawCursorLabel(ctx, state);

  // Title, small, in the corner — the game names itself.
  ctx.save();
  ctx.fillStyle = 'rgba(242, 234, 216, 0.75)';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText("THE LIGHTKEEPER'S LAST NIGHT", 24, 28);
  ctx.restore();
}

export function hotspotAt(x, y) {
  return HOTSPOTS.find((spot) => pointInRect(x, y, spot)) || null;
}
