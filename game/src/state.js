// Game state for The Brass Study: one room, four chained locks, seven items, five clues.
import { DIFFICULTIES, ITEMS, CLUES } from './config.js';

const BEST_KEY = 'brass-study-best';
const DIFF_KEY = 'brass-study-difficulty';

export function loadDifficultyId() {
  try {
    const saved = localStorage.getItem(DIFF_KEY);
    return DIFFICULTIES.some((d) => d.id === saved) ? saved : 'lamplight';
  } catch { return 'lamplight'; }
}

export function saveDifficultyId(id) {
  try { localStorage.setItem(DIFF_KEY, id); } catch { /* private mode: play on */ }
}

export function loadBest() {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

export function saveBest(difficultyId, seconds) {
  const best = loadBest();
  if (best[difficultyId] === undefined || seconds < best[difficultyId]) {
    best[difficultyId] = Math.floor(seconds);
    try { localStorage.setItem(BEST_KEY, JSON.stringify(best)); } catch { /* ignore */ }
    return true;
  }
  return false;
}

export function freshState(difficultyId) {
  return {
    screen: 'title',
    difficultyId,
    elapsed: 0,
    penalty: 0,
    startedAt: 0,
    locks: { drawer: false, cabinet: false, vent: false, keypad: false },
    flags: { lampLit: false, musicPlayed: false, fuseIn: false, rugLifted: false, doorOpen: false },
    inventory: [],
    selected: null,
    cluesFound: [],
    dials: [0, 0, 0],
    keypadEntry: '',
    failedTries: 0,
    lastProgressAt: 0,
    hintsUsed: 0,
    hintLevel: 0,
    message: '',
    won: false,
    finalSeconds: 0,
    isBest: false,
  };
}

export function difficultyOf(state) {
  return DIFFICULTIES.find((d) => d.id === state.difficultyId) || DIFFICULTIES[0];
}

export function stageOf(state) {
  if (!state.locks.drawer) return 0;
  if (!state.locks.cabinet) return 1;
  if (!state.locks.vent) return 2;
  if (!state.flags.fuseIn || !state.cluesFound.includes('painting') || !state.cluesFound.includes('books')) return 3;
  if (!state.locks.keypad) return 4;
  return 5;
}

export function locksOpened(state) {
  return Object.values(state.locks).filter(Boolean).length;
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  return ITEMS[id];
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function findClue(state, id) {
  if (!state.cluesFound.includes(id)) state.cluesFound.push(id);
  return CLUES.find((c) => c.id === id);
}

export function markProgress(state) {
  state.lastProgressAt = state.elapsed;
  state.failedTries = 0;
  state.hintLevel = 0;
}

export function hintReady(state) {
  const diff = difficultyOf(state);
  const stalledFor = state.elapsed - state.lastProgressAt;
  return stalledFor >= diff.hintStall || state.failedTries >= 3;
}

export function displaySeconds(state) {
  const diff = difficultyOf(state);
  const total = state.elapsed + state.penalty;
  return diff.countdown ? Math.max(0, diff.countdown - total) : total;
}
