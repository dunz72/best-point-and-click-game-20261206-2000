// character.js — one job: Mara, the lighthouse keeper. How she looks, how
// she walks to a hotspot, and how she stands while an action plays out.

import { MARA_Y, PALETTE, WALK_SPEED } from './config.js';

export function createMara(startX) {
  return {
    x: startX,
    y: MARA_Y,
    targetX: startX,
    facing: 1, // 1 faces right, -1 faces left
    walking: false,
    walkPhase: 0,
    lanternLit: false,
  };
}

export function walkMaraTo(mara, targetX) {
  mara.targetX = targetX;
  mara.facing = targetX >= mara.x ? 1 : -1;
  mara.walking = true;
}

export function updateMara(mara, dt) {
  if (!mara.walking) return;
  const dx = mara.targetX - mara.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    mara.x = mara.targetX;
    mara.walking = false;
    return;
  }
  mara.x += Math.sign(dx) * step;
  mara.walkPhase += dt * 9;
}

export function maraArrived(mara) {
  return !mara.walking;
}

// Mara reads by silhouette: grey bun, long red scarf, navy coat, and the
// small hand lantern she carries everywhere.
export function drawMara(ctx, mara, t) {
  const bob = mara.walking ? Math.sin(mara.walkPhase) * 3 : Math.sin(t * 1.4) * 1.2;
  const x = mara.x;
  const y = mara.y + bob * 0.4;
  const f = mara.facing;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(f, 1);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 46, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Coat: long navy shape, wider at the hem.
  ctx.fillStyle = PALETTE.coatNavy;
  ctx.beginPath();
  ctx.moveTo(-16, -58);
  ctx.quadraticCurveTo(0, -66, 16, -58);
  ctx.lineTo(22, 42);
  ctx.quadraticCurveTo(0, 48, -22, 42);
  ctx.closePath();
  ctx.fill();

  // Coat buttons.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, -38, 2.5, 0, Math.PI * 2);
  ctx.arc(0, -22, 2.5, 0, Math.PI * 2);
  ctx.arc(0, -6, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Legs: two short steps while walking.
  const legSwing = mara.walking ? Math.sin(mara.walkPhase) * 7 : 0;
  ctx.strokeStyle = '#1d2438';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 40);
  ctx.lineTo(-6 + legSwing, 46);
  ctx.moveTo(6, 40);
  ctx.lineTo(6 - legSwing, 46);
  ctx.stroke();

  // Head and grey bun.
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(2, -72, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hairGrey;
  ctx.beginPath();
  ctx.arc(-2, -78, 12, Math.PI * 0.9, Math.PI * 1.9);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-11, -82, 6, 0, Math.PI * 2);
  ctx.fill();

  // Red scarf: the long tail flutters behind her.
  ctx.strokeStyle = PALETTE.scarfRed;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, -60);
  ctx.quadraticCurveTo(-16, -56, -26 - Math.sin(t * 2.2) * 3, -48 + bob);
  ctx.stroke();
  ctx.fillStyle = PALETTE.scarfRed;
  ctx.beginPath();
  ctx.ellipse(0, -60, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hand lantern, swinging gently at her side.
  const swing = Math.sin(t * 1.8) * 4;
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -30);
  ctx.lineTo(20 + swing, -12);
  ctx.stroke();
  ctx.fillStyle = '#3a2f1e';
  ctx.fillRect(14 + swing, -14, 12, 16);
  if (mara.lanternLit) {
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.beginPath();
    ctx.arc(20 + swing, -6, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#8a7a5a';
    ctx.beginPath();
    ctx.arc(20 + swing, -6, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
