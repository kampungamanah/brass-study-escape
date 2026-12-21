// The Brass Study — counted content: locks, hotspots, items, clues, difficulties, hints.
// Every number the title screen and README advertise is counted from these tables.

export const COUNTS = { locks: 4, hotspots: 14, items: 7, clues: 5, difficulties: 3 };

export const DIAL_CODE = [7, 2, 5];        // the stopped clock: 7:25
export const KEYPAD_CODE = '4196';         // painting pair 41, then the red book spines 9 and 6

export const DIFFICULTIES = [
  { id: 'lamplight', name: 'Lamplight', blurb: 'Guided. Hints wake after 20s of stalling. No penalties.', hintStall: 20, wrongPenalty: 0, countdown: 0 },
  { id: 'dusk', name: 'Dusk', blurb: 'Hints after 60s or 3 failed tries. A wrong code costs 15s.', hintStall: 60, wrongPenalty: 15, countdown: 0 },
  { id: 'midnight', name: 'Midnight', blurb: 'Hints after 120s. 12:00 on the clock; a wrong code costs 30s.', hintStall: 120, wrongPenalty: 30, countdown: 720 },
];

export const ITEMS = {
  brassKey:   { name: 'Brass Key', icon: 'key', hint: 'Small, heavy, stamped with a leaf.' },
  tornLetter: { name: 'Torn Letter', icon: 'letter', hint: 'Half a page, in a careful hand.' },
  screwdriver:{ name: 'Screwdriver', icon: 'driver', hint: 'Flat head, worn grip.' },
  magnifier:  { name: 'Magnifying Glass', icon: 'lens', hint: 'Brass-rimmed. For small print and smaller paint.' },
  matches:    { name: 'Matches', icon: 'match', hint: 'A dry box of safety matches.' },
  windingKey: { name: 'Winding Key', icon: 'wind', hint: 'A butterfly key for clockwork.' },
  fuse:       { name: 'Fuse', icon: 'fuse', hint: 'A glass cartridge fuse, unblown.' },
};

// The five clues, in the order a careful player meets them.
export const CLUES = [
  { id: 'clock', name: 'The stopped clock', text: 'The wall clock died at 7:25. Its hands have not moved since.' },
  { id: 'letter', name: 'The torn letter', text: '“…the door takes four digits: the painting’s pair first, then the red books, left to right. The keypad sleeps until its fuse is home…”' },
  { id: 'painting', name: 'The painting’s corner', text: 'Under the varnish, two painted digits: 4 and 1.' },
  { id: 'books', name: 'The red spines', text: 'Two red book spines carry gold numbers: 9, then 6.' },
  { id: 'melody', name: 'The music-box tune', text: 'Four low notes, one high — 4, then 1. The painting’s pair, sung.' },
];

// Three hint levels per puzzle stage. A hint only wakes once the room has stalled.
export const HINTS = [
  ['Something in this room keeps a number in plain sight.', 'The clock stopped at a time. Three dials, three digits.', 'Set the drawer dials to 7, 2, 5 — the clock’s 7:25.'],
  ['The drawer’s brass key fits one lock in this room.', 'Look for glass and brass: the cabinet by the fireplace.', 'Select the Brass Key, then tap the cabinet.'],
  ['Something flat-headed opens what is screwed shut.', 'The vent high on the wall is held by four screws.', 'Select the Screwdriver, then tap the vent.'],
  ['Clockwork wants winding; darkness wants a flame.', 'Wind the music box. Light the lamp, then read the painting closely.', 'Winding Key on the music box; Matches on the lamp; Magnifying Glass on the painting.'],
  ['The keypad is dead until its fuse is home.', 'Four digits: the painting’s pair, then the red books. The letter says so.', 'Fit the Fuse in the keypad panel, then enter 4 1 9 6.'],
  ['The door is unlocked. It still needs a hand.', 'The handle, on the right of the door.', 'Tap the door handle to walk out.'],
];

export const HOTSPOTS = [
  { id: 'clock', label: 'Clock', plaque: 'CLUE · CLOCK', x: 8, y: 6, w: 13, h: 20 },
  { id: 'painting', label: 'Painting', plaque: 'CLUE · PAINTING', x: 30, y: 7, w: 20, h: 26 },
  { id: 'bookshelf', label: 'Bookshelf', plaque: 'CLUE · BOOKS', x: 55, y: 5, w: 15, h: 34 },
  { id: 'window', label: 'Window', plaque: 'WINDOW', x: 72, y: 6, w: 12, h: 26 },
  { id: 'drawer', label: 'Desk drawer', plaque: 'LOCK 1 · DRAWER DIALS', x: 6, y: 52, w: 20, h: 16 },
  { id: 'cabinet', label: 'Glass cabinet', plaque: 'LOCK 2 · CABINET', x: 30, y: 44, w: 14, h: 26 },
  { id: 'vent', label: 'Vent', plaque: 'LOCK 3 · VENT', x: 51, y: 35, w: 10, h: 12 },
  { id: 'musicbox', label: 'Music box', plaque: 'MUSIC BOX', x: 47, y: 56, w: 12, h: 13 },
  { id: 'lamp', label: 'Oil lamp', plaque: 'LAMP', x: 62, y: 50, w: 9, h: 18 },
  { id: 'fireplace', label: 'Fireplace', plaque: 'FIREPLACE', x: 72, y: 48, w: 14, h: 24 },
  { id: 'rug', label: 'Rug', plaque: 'RUG', x: 30, y: 82, w: 22, h: 13 },
  { id: 'plant', label: 'Plant pot', plaque: 'PLANT', x: 79, y: 68, w: 7, h: 16 },
  { id: 'keypad', label: 'Door keypad', plaque: 'LOCK 4 · KEYPAD', x: 87, y: 34, w: 11, h: 16 },
  { id: 'handle', label: 'Door handle', plaque: 'DOOR', x: 87, y: 54, w: 11, h: 12 },
];

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m + ':' + String(r).padStart(2, '0');
}

export function gradeFor(seconds, hintsUsed, difficultyId) {
  let score = 100 - Math.min(40, Math.floor(seconds / 30)) - hintsUsed * 4;
  if (difficultyId === 'midnight') score += 10;
  if (score >= 90) return 'S — Master of the Study';
  if (score >= 75) return 'A — Sharp-eyed guest';
  if (score >= 55) return 'B — Patient investigator';
  if (score >= 35) return 'C — Out, eventually';
  return 'D — The study nearly kept you';
}
