// config.js — one job: every fixed number, colour and piece of text the
// Lightkeeper game is built from, so no other file hard-codes a layout value.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const FLOOR_Y = 560;
export const DIALOGUE_Y = 566;
export const INVENTORY_Y = 640;

export const PALETTE = {
  wallTop: '#1c2340',
  wallBottom: '#12162c',
  floor: '#3a2c1e',
  floorLine: '#2c2115',
  wood: '#6b4a2b',
  woodDark: '#4a3018',
  brass: '#d9a441',
  brassDark: '#9c6f1e',
  scarfRed: '#c22f2f',
  coatNavy: '#2e3a5c',
  skin: '#e8b98a',
  hairGrey: '#c9c2b4',
  lampGlow: '#ffd27a',
  windowNight: '#0a1230',
  rain: '#8fa8d8',
  dialogueBg: '#10142acc',
  panelBg: '#1a2038f2',
  text: '#f2ead8',
  textDim: '#b9b09a',
};

// Hotspots the player can click. x/y/w/h are canvas pixels; verb is the
// cursor word the game shows over each one.
export const HOTSPOTS = [
  { id: 'lamp', label: 'Oil lamp', verb: 'Light', x: 250, y: 380, w: 150, h: 170 },
  { id: 'logbook', label: 'Log book', verb: 'Read', x: 70, y: 150, w: 190, h: 130 },
  { id: 'stairs', label: 'Stairs to the lamp', verb: 'Climb', x: 1060, y: 300, w: 180, h: 260 },
];

// The valve order the log book teaches. The puzzle is solved from the
// story, never by trying every combination.
export const VALVE_ORDER = ['red', 'green', 'blue'];
export const VALVE_COLOURS = { red: '#d84040', green: '#3fae5a', blue: '#3f7fd8' };

export const MARA_START_X = 640;
export const MARA_Y = 512;
export const WALK_SPEED = 260; // pixels per second

export const DIALOGUE_LINES = {
  intro: "The lamp's been dark for three nights. The ships won't wait for a fourth.",
  lampBeforeLog: 'The lamp is cold. The valves are out of order — the log book must say how they go.',
  lampValvesOpen: 'Three valves, red, green, blue. The log says the order. Turn them right.',
  logbookRead: 'The log says: red, then green, then blue. Old Tomas wrote it in the margin, twice.',
  valvesDone: 'The valves hum in the right order. Now the lamp only needs a flame.',
  lampLit: 'The flame catches. Warm light spills across the room — the lamp is alive again.',
  stairsLocked: 'The stair door is locked. The brass key in my pocket should open it.',
  stairsBeforeLamp: 'No point climbing yet. The lamp below is still dark.',
  ending: 'The light cuts through the storm. Out there, the ships will see it tonight.',
  wrongValve: 'Wrong turn — the pipes groan and settle back. The log says red, then green, then blue.',
  matchUsed: 'The match flares, hisses, and dies. The lamp needs its valves set first.',
  keyUsed: 'The brass key turns with a rusty click. The stair door stands open.',
};

export const INVENTORY_ITEMS = [
  { id: 'key', label: 'Brass key', detail: 'Opens the stair door' },
  { id: 'matches', label: 'Matches', detail: 'One box, nearly full' },
];
