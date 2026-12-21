// The Brass Study — game wiring: screens, hotspots, locks, inventory, hints, timer, win.
import { COUNTS, DIAL_CODE, KEYPAD_CODE, DIFFICULTIES, ITEMS, HINTS, formatClock } from './config.js';
import { freshState, difficultyOf, stageOf, locksOpened, addItem, hasItem, findClue, markProgress, hintReady, displaySeconds, loadDifficultyId, saveDifficultyId, saveBest, loadBest } from './state.js';
import { renderRoom, itemIcon } from './room.js';
import { initPanels, closePanel, panelOpen, shakePanel, examinePanel, dialPanel, refreshDials, keypadPanel, refreshKeypad, letterPanel, journalPanel, hintPanel, winPanel } from './panels.js';
import { setMuted, isMuted, playClick, playTick, playBeep, playPickup, playUnlock, playDeny, playScrew, playMatch, playMusicBox, playWin } from './audio.js';
import { applyShot } from './shots.js';

const $ = (id) => document.getElementById(id);
const els = {
  room: $('room'), title: $('titleScreen'), hud: $('hud'), timer: $('timer'), locksHud: $('locksHud'),
  cluesHud: $('cluesHud'), message: $('message'), inventory: $('inventory'), overlay: $('overlay'),
  bestLine: $('bestLine'), diffRow: $('diffRow'), hintBtn: $('btnHint'),
};

let state = freshState(loadDifficultyId());
let timerId = null;
let dialFocus = 0;
let shotMode = false;

function say(text) {
  state.message = text;
  els.message.textContent = text;
}

function render() {
  renderRoom(els.room, state, onHotspot);
  renderInventory();
  updateHud();
}

function updateHud() {
  const diff = difficultyOf(state);
  els.timer.textContent = (diff.countdown ? '⏳ ' : '⏱ ') + formatClock(displaySeconds(state));
  els.timer.classList.toggle('urgent', diff.countdown > 0 && displaySeconds(state) <= 60 && !state.won);
  els.locksHud.textContent = `🔓 ${locksOpened(state)}/4 locks`;
  els.cluesHud.textContent = `🔎 ${state.cluesFound.length}/5 clues`;
  els.hintBtn.classList.toggle('ready', state.screen === 'play' && hintReady(state) && !state.won);
  els.hintBtn.textContent = hintReady(state) ? '💡 Hint ready (H)' : '💡 Hint (H)';
}

function renderInventory() {
  els.inventory.innerHTML = '';
  const label = document.createElement('span');
  label.className = 'inv-label';
  label.textContent = 'INVENTORY';
  els.inventory.appendChild(label);
  if (!state.inventory.length) {
    const empty = document.createElement('span');
    empty.className = 'inv-empty';
    empty.textContent = 'Nothing yet — search the room.';
    els.inventory.appendChild(empty);
    return;
  }
  for (const id of state.inventory) {
    const item = ITEMS[id];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'inv-item' + (state.selected === id ? ' selected' : '');
    btn.dataset.item = id;
    btn.setAttribute('aria-label', item.name + (state.selected === id ? ' (selected)' : ''));
    btn.innerHTML = `${itemIcon(item.icon)}<span>${item.name}</span>`;
    btn.addEventListener('click', () => onItem(id));
    els.inventory.appendChild(btn);
  }
}

function onItem(id) {
  playClick();
  if (id === 'tornLetter') {
    const fine = state.selected === 'magnifier';
    state.selected = null;
    findClue(state, 'letter'); // reading the letter registers its clue (idempotent)
    letterPanel(state, fine);
    renderInventory();
    updateHud();
    return;
  }
  state.selected = state.selected === id ? null : id;
  say(state.selected ? `${ITEMS[id].name} in hand. ${ITEMS[id].hint} Tap where to use it.` : `${ITEMS[id].name} put away.`);
  renderInventory();
}

function gain(id, text) {
  addItem(state, id);
  playPickup();
  say(text);
  markProgress(state);
  render();
}

function failTry(note) {
  state.failedTries += 1;
  const penalty = difficultyOf(state).wrongPenalty;
  if (penalty) state.penalty += penalty;
  playDeny();
  shakePanel();
  return note + (penalty ? ` (+${penalty}s penalty)` : '');
}

function unlockDrawer() {
  state.locks.drawer = true;
  addItem(state, 'brassKey');
  addItem(state, 'tornLetter');
  playUnlock();
  markProgress(state);
  closePanel();
  say('The dials settle — 7, 2, 5 — and the drawer springs open. Inside: a Brass Key and a Torn Letter. LOCK 1 OPEN.');
  render();
}

function markDialFocus() {
  els.overlay.querySelectorAll('.dial').forEach((el, i) => el.classList.toggle('focused', i === dialFocus));
}

function onDial(i, dir) {
  dialFocus = i;
  state.dials[i] = (state.dials[i] + dir + 10) % 10;
  playTick();
  refreshDials(state, `Dials read ${state.dials.join(' · ')}.`);
  markDialFocus();
  renderRoomOnly();
}

function onDialTry() {
  if (state.dials.every((d, i) => d === DIAL_CODE[i])) { unlockDrawer(); return; }
  refreshDials(state, failTry('The drawer rattles but holds. Wrong combination.'));
  updateHud();
}

function renderRoomOnly() {
  renderRoom(els.room, state, onHotspot);
}

function fitFuse() {
  if (!hasItem(state, 'fuse')) {
    refreshKeypad(state, 'No fuse in hand. Something in this room keeps one — clockwork, perhaps.');
    return;
  }
  state.flags.fuseIn = true;
  state.selected = null;
  playUnlock();
  markProgress(state);
  say('The fuse clicks home. The keypad wakes, amber and waiting.');
  keypadPanel(state, keypadHandlers);
  render();
}

const keypadHandlers = {
  onDigit(d) {
    if (!state.flags.fuseIn || state.locks.keypad) return;
    if (state.keypadEntry.length >= 4) state.keypadEntry = '';
    state.keypadEntry += d;
    playBeep(Number(d));
    refreshKeypad(state, state.keypadEntry.length === 4 ? 'Four digits in. Press ⏎ to try the door.' : '…');
  },
  onClear() {
    state.keypadEntry = '';
    playTick();
    refreshKeypad(state, 'Cleared.');
  },
  onEnter() {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.locks.keypad = true;
      playUnlock();
      markProgress(state);
      refreshKeypad(state, '4-1-9-6. The bolt throws back with a brass clunk. LOCK 4 UNLOCKED — now the handle.');
      say('LOCK 4 UNLOCKED. The door only needs its handle turned.');
      render();
      // Auto-close only while the keypad panel itself is still up: if the player
      // already closed it and turned the handle, the win panel must not be killed.
      setTimeout(() => { if (!state.won && els.overlay.querySelector('[data-kp-screen]')) closePanel(); }, 900);
      return;
    }
    state.keypadEntry = '';
    refreshKeypad(state, failTry('A flat buzz. Wrong code.'));
    updateHud();
  },
  onFuse: fitFuse,
};

function onHotspot(id) {
  if (state.screen !== 'play' || state.won) return;
  playClick();
  const sel = state.selected;
  switch (id) {
    case 'clock': {
      const clue = findClue(state, 'clock');
      examinePanel('The Wall Clock', `The pendulum is still. The hands stopped at <strong>7:25</strong> and never moved again. ${clue.text} Three dials somewhere want three digits…`);
      markProgress(state); render(); break;
    }
    case 'painting': {
      if (sel === 'magnifier' && state.flags.lampLit) {
        findClue(state, 'painting');
        examinePanel('The Painting, Closely', 'A moor, a tower, a pale moon — and in the lower corner, painted small under the varnish: <strong>4</strong> and <strong>1</strong>. A clue hiding in plain sight.');
        markProgress(state);
      } else if (sel === 'magnifier') {
        examinePanel('The Painting, Closely', 'Too dim. The corner holds something small, but the glass shows only gloom. Light the lamp first.');
      } else if (hasItem(state, 'magnifier')) {
        examinePanel('The Painting', 'A moor under a pale moon. Something is painted in the corner, too small to read bare-eyed. Select the Magnifying Glass, then look again — in good light.');
      } else {
        examinePanel('The Painting', 'A moor, a tower, a pale moon. In the lower corner, two marks too small to read. A lens would help.');
      }
      render(); break;
    }
    case 'bookshelf': {
      findClue(state, 'books');
      examinePanel('The Bookshelf', 'Leather spines in teal, ochre and plum. Two are <strong>red</strong>, and gold numbers ride their backs: <strong>9</strong>, then <strong>6</strong>, left to right.');
      markProgress(state); render(); break;
    }
    case 'window':
      examinePanel('The Window', 'Night presses against the glass. The latch is painted shut — this room has exactly one way out, and it has a keypad.');
      break;
    case 'drawer': {
      if (state.locks.drawer) {
        examinePanel('The Desk Drawer', 'Open. The Brass Key and the Torn Letter are yours now; the drawer keeps only dust and a smell of cedar.');
      } else {
        dialFocus = 0;
        dialPanel(state, { onDial, onTry: onDialTry });
        markDialFocus();
      }
      break;
    }
    case 'cabinet': {
      if (state.locks.cabinet) {
        examinePanel('The Glass Cabinet', 'Open. The Screwdriver and Magnifying Glass are in your hands; the shelves keep only rings in the dust.');
      } else if (sel === 'brassKey') {
        state.locks.cabinet = true;
        state.selected = null;
        addItem(state, 'screwdriver');
        addItem(state, 'magnifier');
        playUnlock(); markProgress(state);
        say('The Brass Key turns with a leaf-stamped click. Inside the cabinet: a Screwdriver and a Magnifying Glass. LOCK 2 OPEN.');
        render();
      } else {
        examinePanel('The Glass Cabinet', hasItem(state, 'brassKey')
          ? 'Locked, glass-fronted. A screwdriver and a magnifying glass wait inside. Select the Brass Key, then tap the cabinet.'
          : 'Locked, glass-fronted. Behind the glass: a screwdriver and a magnifying glass. The lock is small, brass, leaf-stamped.');
      }
      break;
    }
    case 'vent': {
      if (state.locks.vent) {
        examinePanel('The Vent', 'Open. The Winding Key is yours; the duct beyond is dark and empty.');
      } else if (sel === 'screwdriver') {
        state.locks.vent = true;
        state.selected = null;
        addItem(state, 'windingKey');
        playScrew(); setTimeout(playUnlock, 220); markProgress(state);
        say('Four screws sigh out. Behind the vent cover: a butterfly Winding Key. LOCK 3 OPEN.');
        render();
      } else {
        examinePanel('The Vent', hasItem(state, 'screwdriver')
          ? 'Four flat-head screws hold the cover. Select the Screwdriver, then tap the vent.'
          : 'A slatted vent, screwed shut with four flat-head screws. Something glints behind the slats.');
      }
      break;
    }
    case 'musicbox': {
      if (state.flags.musicPlayed) {
        playMusicBox();
        examinePanel('The Music Box', 'It sings again: four low notes, one high — <strong>4</strong>, then <strong>1</strong>. The painting’s pair, sung. The Fuse is already yours.');
      } else if (sel === 'windingKey') {
        state.flags.musicPlayed = true;
        state.selected = null;
        addItem(state, 'fuse');
        findClue(state, 'melody');
        playMusicBox(); markProgress(state);
        say('The Winding Key turns. The box sings four low notes and one high — 4, then 1 — and its lid lifts on a glass Fuse.');
        render();
      } else {
        examinePanel('The Music Box', hasItem(state, 'windingKey')
          ? 'A clockwork box with a butterfly socket. Select the Winding Key, then tap the box.'
          : 'A polished music box, silent. Its winding socket is empty — it wants a butterfly key.');
      }
      break;
    }
    case 'lamp': {
      if (state.flags.lampLit) {
        examinePanel('The Oil Lamp', 'Lit, and steady. Its amber pool reaches the painting’s corner now.');
      } else if (sel === 'matches') {
        state.flags.lampLit = true;
        state.selected = null;
        playMatch(); markProgress(state);
        say('A match flares; the lamp takes the flame. Warm light spills across the painting and the desk.');
        render();
      } else {
        examinePanel('The Oil Lamp', hasItem(state, 'matches')
          ? 'Unlit, but full of oil. Select the Matches, then tap the lamp.'
          : 'An oil lamp, unlit. The room’s corners stay dim without it. Something dry and flammable would help.');
      }
      break;
    }
    case 'fireplace':
      examinePanel('The Fireplace', sel === 'matches'
        ? 'Cold ash. A fire would be cheerful, but the lamp wants the match more — light that instead.'
        : 'Cold ash and two unlit candles. No fire has warmed this room in a long while.');
      break;
    case 'rug': {
      if (!state.flags.rugLifted) {
        state.flags.rugLifted = true;
        gain('matches', 'Under the rug’s corner: a dry box of Matches, hidden like a spare key.');
      } else {
        examinePanel('The Rug', 'Lifted once already. The Matches were its only secret.');
      }
      break;
    }
    case 'plant':
      examinePanel('The Plant Pot', 'A fern, thriving on neglect. The soil holds nothing but soil — this room hides its secrets in plainer sight.');
      break;
    case 'keypad': {
      if (state.locks.keypad) {
        examinePanel('The Door Keypad', 'Green-lit and satisfied. The bolt is back. Only the handle remains.');
      } else if (sel === 'fuse') {
        fitFuse();
      } else {
        keypadPanel(state, keypadHandlers);
      }
      break;
    }
    case 'handle': {
      if (state.locks.keypad) {
        winGame();
      } else {
        playDeny();
        examinePanel('The Door Handle', 'It turns a quarter-inch and stops. The keypad bolt holds the door fast. Four digits, and power for the keypad — that is the way out.');
      }
      break;
    }
    default:
      examinePanel('The Study', 'Green walls, brass, dark wood — and a locked door.');
  }
}

function winGame() {
  state.flags.doorOpen = true;
  state.won = true;
  state.screen = 'won';
  const diff = difficultyOf(state);
  let total = state.elapsed + state.penalty;
  if (diff.countdown && total > diff.countdown) total += 300;
  state.finalSeconds = total;
  state.isBest = saveBest(state.difficultyId, total);
  stopTimer();
  playWin();
  render();
  const body = winPanel(state);
  body.querySelector('[data-play-again]').addEventListener('click', () => { closePanel(); startRun(); });
}

function showHint() {
  if (state.screen !== 'play' || state.won) return;
  if (!hintReady(state)) {
    hintPanel('', 0, false);
    return;
  }
  state.hintLevel = Math.min(3, state.hintLevel + 1);
  state.hintsUsed += 1;
  playClick();
  hintPanel(HINTS[stageOf(state)][state.hintLevel - 1], state.hintLevel, true);
  updateHud();
}

function startTimer() {
  stopTimer();
  const t0 = performance.now() - state.elapsed * 1000;
  timerId = setInterval(() => {
    if (shotMode) return;
    state.elapsed = (performance.now() - t0) / 1000;
    updateHud();
  }, 200);
}

function stopTimer() {
  if (timerId) clearInterval(timerId);
  timerId = null;
}

function startRun() {
  const diffId = state.difficultyId;
  state = freshState(diffId);
  state.screen = 'play';
  els.title.hidden = true;
  els.hud.hidden = false;
  closePanel();
  say('Locked in. One room, four locks, and a door that wants four digits. Search the study — start with what keeps time.');
  render();
  startTimer();
}

function showTitle() {
  stopTimer();
  state.screen = 'title';
  els.title.hidden = false;
  els.hud.hidden = true;
  closePanel();
  renderTitleBits();
  render();
}

function renderTitleBits() {
  els.diffRow.innerHTML = '';
  for (const d of DIFFICULTIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diff-btn' + (state.difficultyId === d.id ? ' chosen' : '');
    btn.dataset.diff = d.id;
    btn.innerHTML = `<strong>${d.name}</strong><span>${d.blurb}</span>`;
    btn.addEventListener('click', () => {
      state.difficultyId = d.id;
      saveDifficultyId(d.id);
      playClick();
      renderTitleBits();
    });
    els.diffRow.appendChild(btn);
  }
  const best = loadBest();
  const parts = DIFFICULTIES.map((d) => `${d.name}: ${best[d.id] !== undefined ? formatClock(best[d.id]) : '—'}`);
  els.bestLine.textContent = 'Best escapes — ' + parts.join(' · ');
  $('titleCounts').textContent = `${COUNTS.locks} LOCKS · ${COUNTS.hotspots} HOTSPOTS · ${COUNTS.items} ITEMS · ${COUNTS.clues} CLUES`;
}

function onKey(ev) {
  if (ev.key === 'Escape') { closePanel(); return; }
  if (state.screen !== 'play') return;
  const k = ev.key.toLowerCase();
  if (k === 'h') { showHint(); return; }
  if (k === 'r') { startRun(); return; }
  if (k === 'm') { toggleMute(); return; }
  if (k === 'j') { journalPanel(state); return; }
  if (panelOpen()) {
    if (/^[0-9]$/.test(ev.key)) {
      if (els.overlay.querySelector('[data-kp-screen]')) keypadHandlers.onDigit(ev.key);
      else if (els.overlay.querySelector('[data-dial-face]')) {
        state.dials[dialFocus] = Number(ev.key);
        playTick();
        refreshDials(state, `Dials read ${state.dials.join(' · ')}.`);
        renderRoomOnly();
      }
    } else if (ev.key === 'Enter') {
      if (els.overlay.querySelector('[data-kp-screen]')) keypadHandlers.onEnter();
      else if (els.overlay.querySelector('[data-dial-try]')) onDialTry();
    } else if (ev.key === 'Backspace') {
      if (els.overlay.querySelector('[data-kp-screen]')) keypadHandlers.onClear();
    } else if (ev.key === 'ArrowUp') onDial(dialFocus, 1);
    else if (ev.key === 'ArrowDown') onDial(dialFocus, -1);
    else if (ev.key === 'ArrowLeft') { dialFocus = (dialFocus + 2) % 3; playTick(); }
    else if (ev.key === 'ArrowRight') { dialFocus = (dialFocus + 1) % 3; playTick(); }
  }
}

function toggleMute() {
  setMuted(!isMuted());
  $('btnMute').textContent = isMuted() ? '🔇 Sound off' : '🔊 Sound on';
  if (!isMuted()) playClick();
}

function wireChrome() {
  $('btnStart').addEventListener('click', () => { playClick(); startRun(); });
  $('btnHow').addEventListener('click', () => {
    playClick();
    examinePanel('How to Escape', 'Tap anything in the room to examine it. Items you find go to your inventory — <strong>select an item, then tap where to use it</strong>. Four locks chain together: each one feeds the next. The keypad’s code is assembled from clues, never guessed. Hints (H) wake only once the room has stalled. Keys: Esc closes a panel, H hint, J journal, R restart, M mute; arrows and number keys work the dials and keypad.');
  });
  els.hintBtn.addEventListener('click', showHint);
  $('btnJournal').addEventListener('click', () => { playClick(); journalPanel(state); });
  $('btnMute').addEventListener('click', toggleMute);
  $('btnRestart').addEventListener('click', () => { playClick(); startRun(); });
  $('btnTitle').addEventListener('click', () => { playClick(); showTitle(); });
  document.addEventListener('keydown', onKey);
}

function boot() {
  initPanels(els.overlay, () => {});
  wireChrome();
  renderTitleBits();
  render();
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot) {
    shotMode = true;
    applyShot(shot, { get state() { return state; }, setState(s) { state = s; }, startRun, render, say, keypadPanel, keypadHandlers, winPanel, closePanel, els });
  }
  window.__brass = {
    get state() { return state; },
    counts: COUNTS,
    startRun, onHotspot, onItem, showHint,
    dial: onDial, dialTry: onDialTry, keypad: keypadHandlers,
    stage: () => stageOf(state),
  };
}

boot();
