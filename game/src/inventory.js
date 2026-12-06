// inventory.js — one job: the inventory strip at the bottom of the screen:
// the brass key and the box of matches, which one is selected, and drawing
// both so the player can see them at a glance.

import { INVENTORY_ITEMS, INVENTORY_Y, PALETTE } from './config.js';

export function createInventory() {
  return {
    items: INVENTORY_ITEMS.map((item) => ({ ...item, used: false })),
    selectedId: null,
  };
}

export function inventorySlots() {
  // Two slots, centred in the strip.
  return [
    { id: 'key', x: 560, y: INVENTORY_Y + 8, w: 72, h: 56 },
    { id: 'matches', x: 648, y: INVENTORY_Y + 8, w: 72, h: 56 },
  ];
}

export function selectItem(inventory, id) {
  inventory.selectedId = inventory.selectedId === id ? null : id;
}

export function markUsed(inventory, id) {
  const item = inventory.items.find((entry) => entry.id === id);
  if (item) item.used = true;
}

function drawBrassKey(ctx, cx, cy) {
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx - 12, cy, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 4, cy);
  ctx.lineTo(cx + 18, cy);
  ctx.moveTo(cx + 12, cy);
  ctx.lineTo(cx + 12, cy + 7);
  ctx.moveTo(cx + 18, cy);
  ctx.lineTo(cx + 18, cy + 7);
  ctx.stroke();
}

function drawMatches(ctx, cx, cy) {
  ctx.fillStyle = '#b8452e';
  ctx.fillRect(cx - 16, cy - 10, 32, 20);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(cx - 16, cy - 10, 32, 5);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MATCHES', cx, cy + 4);
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy + 12);
  ctx.lineTo(cx + 10, cy + 12);
  ctx.stroke();
}

export function drawInventory(ctx, inventory) {
  const slots = inventorySlots();
  ctx.save();
  ctx.fillStyle = '#0d1020';
  ctx.fillRect(0, INVENTORY_Y, 1280, 80);
  ctx.strokeStyle = '#2c3550';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, INVENTORY_Y + 0.5);
  ctx.lineTo(1280, INVENTORY_Y + 0.5);
  ctx.stroke();

  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 24, INVENTORY_Y + 32);
  ctx.fillText('Click an object, then click where to use it.', 24, INVENTORY_Y + 52);

  for (const slot of slots) {
    const item = inventory.items.find((entry) => entry.id === slot.id);
    const selected = inventory.selectedId === slot.id;
    ctx.fillStyle = selected ? '#2c3550' : '#171c30';
    ctx.strokeStyle = selected ? PALETTE.brass : '#3a4260';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.stroke();
    if (item.id === 'key') drawBrassKey(ctx, slot.x + slot.w / 2, slot.y + 24);
    else drawMatches(ctx, slot.x + slot.w / 2, slot.y + 24);
    ctx.fillStyle = item.used ? PALETTE.textDim : PALETTE.text;
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.label + (item.used ? ' ✓' : ''), slot.x + slot.w / 2, slot.y + slot.h - 6);
  }

  const selected = inventory.items.find((entry) => entry.id === inventory.selectedId);
  if (selected) {
    ctx.fillStyle = PALETTE.brass;
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${selected.label} — ${selected.detail}`, 760, INVENTORY_Y + 40);
  }
  ctx.restore();
}
