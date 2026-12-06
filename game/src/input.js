// input.js — one job: mouse and keyboard state, translated into canvas
// coordinates, with a small queue of clicks the game loop consumes.

export function createInput(canvas) {
  const input = {
    mouseX: 0,
    mouseY: 0,
    mouseInside: false,
    clicks: [],
    keys: [],
    hoverHotspot: null,
  };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    input.mouseX = p.x;
    input.mouseY = p.y;
    input.mouseInside = true;
  });

  canvas.addEventListener('mouseleave', () => {
    input.mouseInside = false;
  });

  canvas.addEventListener('click', (event) => {
    const p = toCanvas(event);
    input.clicks.push({ x: p.x, y: p.y });
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    input.keys.push(event.key.toLowerCase());
  });

  input.consumeClick = function consumeClick() {
    return input.clicks.shift() || null;
  };

  input.consumeKey = function consumeKey() {
    return input.keys.shift() || null;
  };

  return input;
}

export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
