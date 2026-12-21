// Screenshot scenes behind ?shot=cover|room|keypad|win&seed=1. Each stages a real game
// state through the same state the player reaches — no mock art, no composites.
import { addItem, findClue, saveBest } from './state.js';

function midGame(api) {
  api.startRun();
  const s = api.state;
  s.elapsed = 214;
  s.lastProgressAt = 200;
  s.locks.drawer = true;
  s.dials = [7, 2, 5];
  s.locks.cabinet = true;
  addItem(s, 'brassKey');
  addItem(s, 'tornLetter');
  addItem(s, 'screwdriver');
  addItem(s, 'magnifier');
  addItem(s, 'matches');
  s.flags.rugLifted = true;
  s.flags.lampLit = true;
  findClue(s, 'clock');
  findClue(s, 'letter');
  api.say('Two locks open. The vent’s four screws are next — the Screwdriver is already in hand.');
  api.render();
}

export function applyShot(name, api) {
  const s = api.state;
  if (name === 'cover') {
    s.flags.lampLit = true;
    s.dials = [7, 2, 5];
    api.render();
    return;
  }
  if (name === 'room') {
    midGame(api);
    return;
  }
  if (name === 'keypad') {
    midGame(api);
    const st = api.state;
    st.elapsed = 486;
    st.locks.vent = true;
    addItem(st, 'windingKey');
    st.flags.musicPlayed = true;
    addItem(st, 'fuse');
    st.flags.fuseIn = true;
    findClue(st, 'painting');
    findClue(st, 'books');
    findClue(st, 'melody');
    st.keypadEntry = '41';
    api.say('The fuse is home and the keypad glows amber. Painting’s pair first: 4, 1…');
    api.render();
    api.keypadPanel(st, api.keypadHandlers);
    return;
  }
  if (name === 'win') {
    midGame(api);
    const st = api.state;
    st.elapsed = 612;
    st.locks.vent = true;
    addItem(st, 'windingKey');
    st.flags.musicPlayed = true;
    addItem(st, 'fuse');
    st.flags.fuseIn = true;
    findClue(st, 'painting');
    findClue(st, 'books');
    findClue(st, 'melody');
    st.locks.keypad = true;
    st.flags.doorOpen = true;
    st.won = true;
    st.screen = 'won';
    st.hintsUsed = 2;
    st.finalSeconds = 612;
    st.isBest = saveBest(st.difficultyId, 612);
    api.say('Out. The study keeps its green dark behind you.');
    api.render();
    api.winPanel(st);
  }
}
