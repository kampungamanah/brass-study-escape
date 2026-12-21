// Close-up panels: the dial drawer, the door keypad, the torn letter, the clue journal,
// examine cards and the escape debrief. One overlay, swapped contents.
import { CLUES, formatClock, gradeFor } from './config.js';
import { difficultyOf, locksOpened, loadBest } from './state.js';

let overlay = null;
let onClose = null;

export function initPanels(el, closeHandler) {
  overlay = el;
  onClose = closeHandler;
  overlay.addEventListener('click', (ev) => {
    if (ev.target === overlay) closePanel();
  });
}

export function panelOpen() {
  return overlay && !overlay.hidden;
}

// A short, weighty shake when a lock refuses — the refusal should be felt, not just read.
export function shakePanel() {
  const panel = overlay && overlay.querySelector('.panel');
  if (!panel) return;
  panel.classList.remove('shake');
  void panel.offsetWidth;
  panel.classList.add('shake');
}

export function closePanel() {
  if (!overlay) return;
  overlay.hidden = true;
  overlay.innerHTML = '';
  if (onClose) onClose();
}

function shell(title, bodyHtml, wide = false) {
  overlay.hidden = false;
  overlay.innerHTML = `<div class="panel${wide ? ' wide' : ''}" role="dialog" aria-modal="true" aria-label="${title}">
    <div class="panel-head"><h2>${title}</h2><button type="button" class="panel-close" data-close aria-label="Close panel">✕</button></div>
    <div class="panel-body">${bodyHtml}</div>
  </div>`;
  overlay.querySelector('[data-close]').addEventListener('click', closePanel);
  return overlay.querySelector('.panel-body');
}

export function examinePanel(title, text, extraHtml = '') {
  const body = shell(title, `<p class="examine-text">${text}</p>${extraHtml}`);
  return body;
}

export function dialPanel(state, { onDial, onTry }) {
  const body = shell('LOCK 1 · Desk Drawer — Three Dials', `
    <p class="examine-text">Three brass dials guard the drawer. Each turns 0–9. Somewhere in this room, a stopped clock keeps the combination.</p>
    <div class="dial-row">${state.dials.map((d, i) => `
      <div class="dial" data-dial="${i}">
        <button type="button" class="dial-btn" data-dial-up="${i}" aria-label="Dial ${i + 1} up">▲</button>
        <div class="dial-face" data-dial-face="${i}">${d}</div>
        <button type="button" class="dial-btn" data-dial-down="${i}" aria-label="Dial ${i + 1} down">▼</button>
      </div>`).join('')}
    </div>
    <p class="panel-note" data-dial-note>Arrows and number keys work too. Press TRY THE DRAWER when the dials read true.</p>
    <button type="button" class="big-btn" data-dial-try>TRY THE DRAWER</button>`);
  body.querySelectorAll('[data-dial-up]').forEach((b) => b.addEventListener('click', () => onDial(Number(b.dataset.dialUp), 1)));
  body.querySelectorAll('[data-dial-down]').forEach((b) => b.addEventListener('click', () => onDial(Number(b.dataset.dialDown), -1)));
  body.querySelector('[data-dial-try]').addEventListener('click', onTry);
  return body;
}

export function refreshDials(state, note) {
  state.dials.forEach((d, i) => {
    const face = overlay.querySelector(`[data-dial-face="${i}"]`);
    if (face) face.textContent = d;
  });
  if (note) {
    const el = overlay.querySelector('[data-dial-note]');
    if (el) el.textContent = note;
  }
}

export function keypadPanel(state, { onDigit, onClear, onEnter, onFuse }) {
  const dead = !state.flags.fuseIn;
  const body = shell('LOCK 4 · Door Keypad', `
    <div class="keypad-wrap">
      <div class="keypad-unit">
        <div class="kp-screen ${dead ? 'dead' : ''}" data-kp-screen>${dead ? 'NO POWER' : (state.keypadEntry || '····')}</div>
        <div class="kp-grid">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="kp-btn" data-kp="${n}" ${dead ? 'disabled' : ''}>${n}</button>`).join('')}
          <button type="button" class="kp-btn kp-clear" data-kp-clear ${dead ? 'disabled' : ''}>C</button>
          <button type="button" class="kp-btn" data-kp="0" ${dead ? 'disabled' : ''}>0</button>
          <button type="button" class="kp-btn kp-enter" data-kp-enter ${dead ? 'disabled' : ''}>⏎</button>
        </div>
        <p class="panel-note" data-kp-note>${dead ? 'The keypad is dark. Its fuse socket gapes empty beside the screen.' : 'Four digits. The painting’s pair first, then the red books.'}</p>
        ${dead ? '<button type="button" class="big-btn" data-kp-fuse>FIT THE FUSE</button>' : ''}
      </div>
      <div class="letter-mini">
        <h3>The torn letter</h3>
        <p>“…the door takes four digits: the painting’s pair first, then the red books, left to right. The keypad sleeps until its fuse is home…”</p>
        <h3>Clues in hand</h3>
        <ul>${state.cluesFound.length ? state.cluesFound.map((id) => `<li>${CLUES.find((c) => c.id === id).name}</li>`).join('') : '<li>None yet — search the room.</li>'}</ul>
      </div>
    </div>`, true);
  body.querySelectorAll('[data-kp]').forEach((b) => b.addEventListener('click', () => onDigit(b.dataset.kp)));
  const clear = body.querySelector('[data-kp-clear]');
  if (clear) clear.addEventListener('click', onClear);
  const enter = body.querySelector('[data-kp-enter]');
  if (enter) enter.addEventListener('click', onEnter);
  const fuse = body.querySelector('[data-kp-fuse]');
  if (fuse) fuse.addEventListener('click', onFuse);
  return body;
}

export function refreshKeypad(state, note) {
  const screen = overlay.querySelector('[data-kp-screen]');
  if (screen) screen.textContent = state.flags.fuseIn ? (state.keypadEntry || '····') : 'NO POWER';
  if (note) {
    const el = overlay.querySelector('[data-kp-note]');
    if (el) el.textContent = note;
  }
}

export function letterPanel(state, finePrint) {
  return shell('The Torn Letter', `
    <div class="letter-paper">
      <p>“…the door takes four digits: the painting’s pair first, then the red books, left to right.</p>
      <p>The keypad sleeps until its fuse is home. The box that sings keeps what the door needs — wind it, and listen: it hums the painting’s pair for those who doubt their eyes.</p>
      <p>— E.”</p>
      ${finePrint ? '<p class="fine-print">Fine print, under the glass: “The drawer keeps the clock’s hour. 7:25. Nothing in this room is decoration.”</p>' : '<p class="panel-note">There is fainter writing below. A lens would help.</p>'}
    </div>`);
}

export function journalPanel(state) {
  const rows = CLUES.map((c) => {
    const found = state.cluesFound.includes(c.id);
    return `<li class="${found ? 'found' : 'missing'}"><strong>${found ? c.name : '— undiscovered clue —'}</strong>${found ? `<span>${c.text}</span>` : ''}</li>`;
  }).join('');
  return shell('Clue Journal', `<p class="examine-text">${state.cluesFound.length} of 5 clues found. Every lock in this room answers to one of them.</p><ul class="journal">${rows}</ul>`);
}

export function hintPanel(text, level, ready) {
  return shell('A Whisper from the Study', ready
    ? `<p class="examine-text hint-text">${text}</p><p class="panel-note">Hint level ${level} of 3. Ask again for a plainer whisper.</p>`
    : `<p class="examine-text">The study is quiet. Hints wake only once the room has stalled — keep searching a little longer.</p>`);
}

export function winPanel(state) {
  const diff = difficultyOf(state);
  const best = loadBest()[state.difficultyId];
  return shell('You Are Out', `
    <div class="win-door">🚪</div>
    <p class="examine-text">The door swings wide on cold night air. Behind you, the Brass Study keeps its green dark — and its clock, still stopped at 7:25.</p>
    <div class="win-stats">
      <div><span>Escape time</span><strong>${formatClock(state.finalSeconds)}</strong></div>
      <div><span>Best (${diff.name})</span><strong>${best !== undefined ? formatClock(best) : '—'}${state.isBest ? ' · NEW BEST' : ''}</strong></div>
      <div><span>Locks opened</span><strong>${locksOpened(state)} of 4</strong></div>
      <div><span>Clues found</span><strong>${state.cluesFound.length} of 5</strong></div>
      <div><span>Hints used</span><strong>${state.hintsUsed}</strong></div>
      <div><span>Grade</span><strong>${gradeFor(state.finalSeconds, state.hintsUsed, state.difficultyId)}</strong></div>
    </div>
    <button type="button" class="big-btn" data-play-again>PLAY AGAIN</button>`, true);
}
