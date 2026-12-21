// The room itself: a hand-drawn SVG Victorian study (deep green walls, brass, dark wood)
// with fourteen real hotspot buttons laid over it. One room, one frame.
import { HOTSPOTS } from './config.js';

function clockFace() {
  // Hands frozen at 7:25 — the drawer code, hiding in plain sight.
  const hourAngle = (7 + 25 / 60) * 30;
  const minuteAngle = 25 * 6;
  let numerals = '';
  for (let n = 1; n <= 12; n++) {
    const a = (n * 30 - 90) * Math.PI / 180;
    numerals += `<text x="${100 + Math.cos(a) * 34}" y="${92 + Math.sin(a) * 34 + 4}" class="num">${n}</text>`;
  }
  return `<g>
    <circle cx="100" cy="92" r="52" class="brass-ring"/><circle cx="100" cy="92" r="44" class="clock-face"/>
    ${numerals}
    <line x1="100" y1="92" x2="${100 + Math.sin(hourAngle * Math.PI / 180) * 24}" y2="${92 - Math.cos(hourAngle * Math.PI / 180) * 24}" class="hand thick"/>
    <line x1="100" y1="92" x2="${100 + Math.sin(minuteAngle * Math.PI / 180) * 34}" y2="${92 - Math.cos(minuteAngle * Math.PI / 180) * 34}" class="hand"/>
    <circle cx="100" cy="92" r="4" class="brass-dot"/>
    <text x="100" y="162" class="tiny-label">7:25</text>
  </g>`;
}

function paintingArt(state) {
  const digits = state.flags.lampLit ? '4 1' : '· ·';
  return `<g>
    <rect x="238" y="42" width="164" height="152" class="frame"/>
    <rect x="248" y="52" width="144" height="132" class="canvas"/>
    <path d="M248 150 Q300 105 345 138 T392 128 L392 184 L248 184 Z" class="moor"/>
    <circle cx="285" cy="82" r="13" class="moon-pale"/>
    <path d="M330 184 L352 118 L366 184 Z" class="tower"/>
    <rect x="346" y="128" width="9" height="12" class="tower-win"/>
    <text x="384" y="180" class="paint-digits">${digits}</text>
  </g>`;
}

function bookshelfArt() {
  const spine = (baseY, x, w, h, cls, label = '') =>
    `<rect x="${x}" y="${baseY - h}" width="${w}" height="${h}" class="spine ${cls}"/>${label ? `<text x="${x + w / 2}" y="${baseY - h + 16}" class="spine-num">${label}</text>` : ''}`;
  const row = (baseY, books) => books.map((b) => spine(baseY, b[0], b[1], b[2], b[3], b[4] || '')).join('');
  return `<g>
    <rect x="438" y="28" width="124" height="208" class="shelf-box"/>
    ${row(96, [[446, 12, 52, 'b-teal'], [460, 10, 46, 'b-red', '9'], [472, 13, 54, 'b-ochre'], [487, 10, 48, 'b-plum'], [499, 12, 52, 'b-teal'], [513, 10, 44, 'b-red', '6'], [525, 13, 50, 'b-ochre'], [540, 12, 47, 'b-plum']])}
    <rect x="442" y="96" width="116" height="7" class="shelf-board"/>
    ${row(156, [[446, 13, 50, 'b-ochre'], [461, 11, 44, 'b-teal'], [474, 12, 52, 'b-plum'], [488, 13, 47, 'b-ochre'], [503, 11, 51, 'b-teal'], [516, 12, 45, 'b-plum'], [530, 13, 50, 'b-ochre'], [545, 10, 46, 'b-teal']])}
    <rect x="442" y="156" width="116" height="7" class="shelf-board"/>
    ${row(216, [[446, 12, 48, 'b-plum'], [460, 13, 52, 'b-teal'], [475, 11, 45, 'b-ochre'], [488, 12, 50, 'b-plum'], [502, 13, 46, 'b-teal'], [517, 11, 52, 'b-ochre'], [530, 12, 47, 'b-plum'], [544, 11, 49, 'b-teal']])}
    <rect x="442" y="216" width="116" height="7" class="shelf-board"/>
  </g>`;
}

function ventArt(state) {
  if (state.locks.vent) {
    return `<g><rect x="408" y="212" width="78" height="68" class="vent-hole"/>
      <rect x="416" y="220" width="62" height="52" class="vent-dark"/>
      <rect x="398" y="278" width="70" height="14" class="vent-cover-fallen" transform="rotate(-8 432 285)"/></g>`;
  }
  let slats = '';
  for (let i = 0; i < 5; i++) slats += `<rect x="416" y="${222 + i * 11}" width="62" height="5" class="vent-slat"/>`;
  return `<g><rect x="408" y="212" width="78" height="68" class="vent-frame"/>${slats}
    <circle cx="416" cy="220" r="3" class="screw"/><circle cx="478" cy="220" r="3" class="screw"/>
    <circle cx="416" cy="272" r="3" class="screw"/><circle cx="478" cy="272" r="3" class="screw"/></g>`;
}

function deskArt(state) {
  const dials = state.dials.map((d, i) =>
    `<circle cx="${86 + i * 34}" cy="352" r="12" class="dial-mini"/><text x="${86 + i * 34}" y="357" class="dial-num">${d}</text>`).join('');
  const drawerBody = state.locks.drawer
    ? `<rect x="58" y="330" width="150" height="46" class="drawer-open"/><rect x="58" y="330" width="150" height="10" class="drawer-lip"/>
       <rect x="96" y="338" width="34" height="7" class="paper"/><rect x="140" y="340" width="22" height="5" class="paper"/>`
    : `<rect x="58" y="330" width="150" height="46" class="drawer-front"/>${dials}`;
  return `<g>
    <rect x="44" y="316" width="178" height="14" class="desk-top"/>
    <rect x="52" y="330" width="12" height="96" class="desk-leg"/><rect x="202" y="330" width="12" height="96" class="desk-leg"/>
    ${drawerBody}
    <rect x="66" y="392" width="134" height="34" class="desk-panel"/>
    <rect x="160" y="292" width="46" height="24" class="desk-book"/>
  </g>`;
}

function cabinetArt(state) {
  const inside = state.locks.cabinet
    ? `<rect x="252" y="282" width="86" height="132" class="cab-inside"/>
       <rect x="262" y="330" width="10" height="52" class="tool-sil"/><circle cx="296" cy="352" r="17" class="lens-sil"/>
       <path d="M240 276 L252 282 L252 414 L240 420 Z" class="cab-door-open"/>
       <path d="M350 276 L338 282 L338 414 L350 420 Z" class="cab-door-open"/>`
    : `<rect x="252" y="282" width="86" height="132" class="cab-glass"/>
       <rect x="262" y="330" width="10" height="52" class="tool-sil dim"/><circle cx="296" cy="352" r="17" class="lens-sil dim"/>
       <line x1="295" y1="282" x2="295" y2="414" class="cab-mullion"/>
       <circle cx="295" cy="352" r="7" class="cab-lock"/><rect x="292" y="352" width="6" height="9" class="cab-lock"/>`;
  return `<g><rect x="240" y="264" width="110" height="162" class="cab-box"/>${inside}
    <rect x="240" y="264" width="110" height="10" class="cab-crown"/></g>`;
}

function musicBoxArt(state) {
  const lid = state.flags.musicPlayed
    ? `<path d="M378 344 L452 344 L462 318 L388 318 Z" class="mbox-lid-open"/><rect x="404" y="330" width="22" height="10" class="fuse-glint"/>`
    : `<rect x="378" y="332" width="74" height="12" class="mbox-lid"/>`;
  return `<g><rect x="372" y="344" width="86" height="52" class="mbox"/>${lid}
    <circle cx="466" cy="366" r="9" class="crank"/><line x1="458" y1="366" x2="450" y2="366" class="crank-arm"/>
    <text x="415" y="374" class="mbox-notes">♪ ♪ ♪ ♪ ♫</text></g>`;
}

function lampArt(state) {
  const flame = state.flags.lampLit
    ? `<ellipse cx="530" cy="322" rx="34" ry="46" class="lamp-glow"/><path d="M530 306 Q540 326 530 340 Q520 326 530 306Z" class="flame"/>`
    : '';
  return `<g>${flame}<path d="M518 344 L542 344 L536 306 L524 306 Z" class="lamp-shade"/>
    <rect x="526" y="344" width="8" height="26" class="lamp-stem"/><ellipse cx="530" cy="376" rx="20" ry="6" class="lamp-base"/></g>`;
}

function fireplaceArt() {
  return `<g><rect x="576" y="288" width="112" height="12" class="mantel"/>
    <rect x="584" y="300" width="96" height="126" class="fire-box"/>
    <path d="M604 426 L604 348 Q632 322 660 348 L660 426 Z" class="fire-mouth"/>
    <rect x="614" y="404" width="36" height="9" class="log" transform="rotate(-6 632 408)"/>
    <rect x="616" y="412" width="34" height="8" class="log" transform="rotate(5 633 416)"/>
    <rect x="594" y="262" width="14" height="26" class="candle"/><rect x="656" y="262" width="14" height="26" class="candle"/></g>`;
}

function doorArt(state) {
  const light = state.locks.keypad ? 'kp-green' : (state.flags.fuseIn ? 'kp-amber' : 'kp-dead');
  const doorLeaf = state.flags.doorOpen
    ? `<path d="M692 120 L716 132 L716 540 L692 552 Z" class="door-leaf-open"/><rect x="716" y="132" width="76" height="408" class="doorway-light"/>`
    : `<rect x="692" y="120" width="100" height="432" class="door-leaf"/>
       <rect x="706" y="150" width="72" height="130" class="door-panel"/><rect x="706" y="310" width="72" height="130" class="door-panel"/>`;
  return `<g><rect x="684" y="108" width="116" height="452" class="door-frame"/>${doorLeaf}
    <rect x="700" y="196" width="52" height="72" class="keypad-box"/>
    <circle cx="712" cy="210" r="5" class="${light}"/>
    ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${706 + c * 15}" y="${222 + r * 14}" width="11" height="10" class="kp-key"/>`).join('')).join('')}
    <circle cx="716" cy="330" r="10" class="handle-ring"/><circle cx="716" cy="330" r="4" class="brass-dot"/></g>`;
}

function roomSvg(state) {
  return `<svg id="roomSvg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <rect x="0" y="0" width="800" height="600" class="wall"/>
    <path d="M0 0 L64 34 L64 470 L0 600 Z" class="wall-left"/>
    <rect x="64" y="34" width="736" height="436" class="wall-back"/>
    <path d="M64 470 L800 470 L800 600 L0 600 Z" class="floor"/>
    <path d="M64 470 L800 470" class="skirting"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${140 + i * 170} 470 L${90 + i * 190} 600" class="plank"/>`).join('')}
    <rect x="576" y="36" width="96" height="156" class="win-frame"/>
    <rect x="584" y="44" width="80" height="140" class="win-night"/>
    <circle cx="646" cy="72" r="11" class="moon-pale"/>
    <line x1="624" y1="44" x2="624" y2="184" class="win-bar"/><line x1="584" y1="114" x2="664" y2="114" class="win-bar"/>
    ${clockFace()}${paintingArt(state)}${bookshelfArt()}${ventArt(state)}
    ${deskArt(state)}${cabinetArt(state)}${musicBoxArt(state)}${lampArt(state)}${fireplaceArt()}${doorArt(state)}
    <ellipse cx="322" cy="528" rx="118" ry="34" class="rug"/>
    <ellipse cx="322" cy="528" rx="86" ry="23" class="rug-inner"/>
    ${state.flags.rugLifted ? '<path d="M232 540 Q322 512 412 540 L412 552 Q322 526 232 552 Z" class="rug-fold"/>' : ''}
    <g><path d="M648 452 L684 452 L676 492 L656 492 Z" class="pot"/>
    <path d="M666 452 Q640 414 622 420 Q646 436 660 452 Q664 412 648 396 Q670 418 672 452 Q686 414 704 408 Q686 434 676 452 Z" class="leaves"/></g>
    <rect x="0" y="0" width="800" height="600" class="vignette"/>
  </svg>`;
}

const PLAQUE_DONE = { drawer: 'OPEN', cabinet: 'OPEN', vent: 'OPEN', keypad: 'UNLOCKED', handle: 'OPEN' };

export function plaqueFor(state, spot) {
  if (spot.id === 'drawer' && state.locks.drawer) return 'LOCK 1 · OPEN';
  if (spot.id === 'cabinet' && state.locks.cabinet) return 'LOCK 2 · OPEN';
  if (spot.id === 'vent' && state.locks.vent) return 'LOCK 3 · OPEN';
  if (spot.id === 'keypad' && state.locks.keypad) return 'LOCK 4 · UNLOCKED';
  if (spot.id === 'handle' && state.flags.doorOpen) return 'DOOR · OPEN';
  if (spot.id === 'lamp' && state.flags.lampLit) return 'LAMP · LIT';
  return spot.plaque;
}

export function renderRoom(container, state, onHotspot) {
  container.innerHTML = roomSvg(state);
  for (const spot of HOTSPOTS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot';
    btn.dataset.spot = spot.id;
    btn.setAttribute('aria-label', spot.label);
    btn.style.left = spot.x + '%';
    btn.style.top = spot.y + '%';
    btn.style.width = spot.w + '%';
    btn.style.height = spot.h + '%';
    const plaque = document.createElement('span');
    plaque.className = 'plaque';
    plaque.textContent = plaqueFor(state, spot);
    btn.appendChild(plaque);
    btn.addEventListener('click', () => onHotspot(spot.id));
    container.appendChild(btn);
  }
}

export function itemIcon(kind) {
  const paths = {
    key: '<circle cx="9" cy="9" r="5"/><path d="M12 12 L21 21 M17 17 L21 14 M19 19 L22 16"/>',
    letter: '<rect x="3" y="6" width="18" height="13"/><path d="M3 7 L12 13 L21 7"/>',
    driver: '<path d="M4 20 L13 11 M13 11 L18 6 M16 4 L20 8 M14 10 L19 5"/>',
    lens: '<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5 L21 21"/>',
    match: '<path d="M6 21 L15 6"/><circle cx="16" cy="5" r="2.4"/>',
    wind: '<circle cx="7" cy="12" r="3.4"/><circle cx="17" cy="12" r="3.4"/><path d="M10 12 L14 12 M12 12 L12 20"/>',
    fuse: '<rect x="4" y="9" width="16" height="6"/><path d="M8 12 L16 12 M4 12 L2 12 M22 12 L20 12"/>',
  };
  return `<svg viewBox="0 0 24 24" class="item-icon" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[kind] || paths.key}</g></svg>`;
}
