// Paper Garden Twins — game logic.
//
// Six paper-cut scenes, 51 differences in total. Click either picture (or
// drive the gold ring with the keyboard) to claim a difference; found ones
// are ringed in green on BOTH pictures, the counter and the pips track how
// many remain, and a hint pulses a gold ring around one you have missed.
// Everything runs from these static files: no network, no libraries.

import { SCENES, TOTAL_DIFFS, buildSceneSVG, markerSVG } from './scenes.js';

const LEVEL_SECONDS = 150;
const $ = (id) => document.getElementById(id);

const frames = [$('frameA'), $('frameB')];
const state = {
  level: 0,
  found: new Set(),
  score: 0,
  levelScoreStart: 0,
  combo: 0,
  mistakes: 0,
  hintsUsed: 0,
  timeLeft: LEVEL_SECONDS,
  paused: false,
  finished: false,
  hintId: null,
  sound: true,
  completed: new Set(),
  best: Number(localStorage.getItem('paper-garden-twins-best') || 0),
  cursor: { panel: 0, x: 300, y: 225, visible: false },
};

// Screenshot presets (?shot=1..4): a mid-game moment on four different
// levels, several differences already ringed and several still hiding.
const SHOTS = {
  1: { level: 0, found: ['sunface', 'wing', 'frog'], score: 1240, timeLeft: 102 },
  2: { level: 3, found: ['moon', 'catbell', 'biglantern', 'balloon'], score: 2860, timeLeft: 84 },
  3: { level: 2, found: ['kite2', 'blade', 'umbrella', 'sheep', 'balloon'], score: 1980, timeLeft: 67 },
  4: { level: 5, found: ['beam', 'sail', 'buoy'], score: 3410, timeLeft: 118, hintId: 'star' },
};

// ------------------------------------------------------------------ sound
let audio = null;
function tone(freq, dur = 0.14, type = 'sine', gain = 0.12, when = 0) {
  if (!state.sound) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime + when;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(amp).connect(audio.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}
const sfx = {
  found: () => { tone(880, 0.12); tone(1318, 0.18, 'sine', 0.12, 0.09); },
  wrong: () => tone(196, 0.2, 'triangle', 0.14),
  hint: () => tone(1046, 0.16, 'sine', 0.1),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'sine', 0.12, i * 0.13)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.24, 'triangle', 0.12, i * 0.16)),
};

// ------------------------------------------------------------------ render
function scene() { return SCENES[state.level]; }

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function render() {
  const sc = scene();
  frames.forEach((frame, variant) => {
    frame.querySelector('.scene').innerHTML = buildSceneSVG(sc, variant);
    const rings = sc.diffs
      .filter((d) => state.found.has(d.id))
      .map((d) => markerSVG(d))
      .join('');
    const hint = state.hintId && !state.found.has(state.hintId)
      ? markerSVG(sc.diffs.find((d) => d.id === state.hintId), true)
      : '';
    frame.querySelector('.rings').innerHTML =
      `<svg viewBox="0 0 600 450" xmlns="http://www.w3.org/2000/svg">${rings}${hint}</svg>`;
  });

  const left = sc.diffs.length - state.found.size;
  $('counterNum').textContent = `${left} of ${sc.diffs.length}`;
  $('counterBox').classList.toggle('low', left <= 2 && left > 0);
  $('levelSub').textContent =
    `Level ${state.level + 1} of ${SCENES.length} · ${sc.name} — ${sc.sub}`;
  $('pips').innerHTML = sc.diffs
    .map((d) => `<div class="pip${state.found.has(d.id) ? ' found' : ''}">${state.found.has(d.id) ? '✓' : '?'}</div>`)
    .join('');
  $('scoreBox').textContent = `Score ${state.score}`;
  const timeBox = $('timeBox');
  timeBox.textContent = state.paused ? 'Paused' : `Time ${fmtTime(state.timeLeft)}`;
  timeBox.classList.toggle('low', state.timeLeft <= 20 && !state.paused);
  $('levels').innerHTML = SCENES.map((s, i) =>
    `<button type="button" class="lvl${i === state.level ? ' now' : ''}${state.completed.has(i) ? ' done' : ''}" ` +
    `data-level="${i}" aria-label="Level ${i + 1}: ${s.name}">${i + 1}</button>`).join('');
  $('levels').querySelectorAll('.lvl').forEach((btn) => {
    btn.addEventListener('click', () => startLevel(Number(btn.dataset.level), true));
  });
  $('hintBtn').disabled = state.finished || left === 0;
  $('pauseBtn').textContent = state.paused ? 'Resume (P)' : 'Pause (P)';
  $('soundBtn').textContent = state.sound ? 'Sound on (M)' : 'Sound off (M)';
  drawCursor();
}

function say(text) {
  $('message').textContent = text;
  $('status').textContent = text;
}

// ------------------------------------------------------------------ flow
function startLevel(level, keepScore = false) {
  state.level = Math.min(Math.max(level, 0), SCENES.length - 1);
  state.found = new Set();
  state.combo = 0;
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.timeLeft = LEVEL_SECONDS;
  state.paused = false;
  state.finished = false;
  state.hintId = null;
  if (!keepScore) state.score = 0;
  state.levelScoreStart = state.score;
  $('overlay').classList.remove('on');
  say(`Find all ${scene().diffs.length} differences in ${scene().name}.`);
  render();
}

function finishLevel(won) {
  state.finished = true;
  state.hintId = null;
  if (won) {
    const bonus = Math.ceil(state.timeLeft) * 5;
    state.score += bonus;
    state.completed.add(state.level);
    sfx.win();
    const stars = state.mistakes === 0 && state.hintsUsed === 0 ? 3
      : (state.mistakes + state.hintsUsed <= 3 ? 2 : 1);
    const last = state.level === SCENES.length - 1;
    if (last && state.score > state.best) {
      state.best = state.score;
      localStorage.setItem('paper-garden-twins-best', String(state.best));
    }
    $('ovTitle').textContent = last ? 'The whole garden, solved!' : `${scene().name} complete!`;
    $('ovStars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    $('ovText').textContent =
      `All ${scene().diffs.length} differences found with ${fmtTime(state.timeLeft)} to spare ` +
      `(+${bonus} time bonus). Score ${state.score}` +
      (last ? ` · Best ${state.best} · ${TOTAL_DIFFS} differences across ${SCENES.length} scenes.` : '.');
    $('ovNext').textContent = last ? 'Play the garden again' : 'Next level';
    say('Level complete. Every difference is ringed in green.');
  } else {
    sfx.lose();
    const left = scene().diffs.filter((d) => !state.found.has(d.id));
    // Reveal what was hiding so the player learns the scene.
    left.forEach((d) => state.found.add(d.id));
    $('ovTitle').textContent = 'Out of time';
    $('ovStars').textContent = '☆☆☆';
    $('ovText').textContent =
      `${left.length} difference${left.length === 1 ? '' : 's'} stayed hidden: ` +
      left.map((d) => d.label).join('; ') + '. They are ringed on the pictures now.';
    $('ovNext').textContent = 'Try this level again';
    say('Time is up. The missed differences are ringed now.');
  }
  render();
  $('overlay').classList.add('on');
  $('ovNext').focus();
}

function guess(x, y, panel) {
  if (state.paused || state.finished) return;
  const sc = scene();
  const hit = sc.diffs.find((d) => !state.found.has(d.id) &&
    Math.hypot(d.x - x, d.y - y) <= Math.max(30, d.r + 8));
  if (hit) {
    state.found.add(hit.id);
    state.combo += 1;
    const gained = 100 + (state.combo - 1) * 20;
    state.score += gained;
    if (state.hintId === hit.id) state.hintId = null;
    sfx.found();
    const left = sc.diffs.length - state.found.size;
    say(left === 0
      ? `Found: ${hit.label}. That was the last one!`
      : `Found: ${hit.label} (+${gained}). ${left} still hiding.`);
    render();
    if (left === 0) finishLevel(true);
    return;
  }
  const already = sc.diffs.some((d) => state.found.has(d.id) &&
    Math.hypot(d.x - x, d.y - y) <= Math.max(30, d.r + 8));
  if (already) { say('That one is already ringed. Keep looking.'); return; }
  state.combo = 0;
  state.mistakes += 1;
  state.score = Math.max(0, state.score - 25);
  state.timeLeft = Math.max(0, state.timeLeft - 3);
  sfx.wrong();
  say('Not there — that part is identical. −25 points, −3 seconds.');
  const frame = frames[panel];
  const mark = document.createElement('div');
  mark.className = 'wrongmark';
  mark.style.left = `${(x / 600) * 100}%`;
  mark.style.top = `${(y / 450) * 100}%`;
  frame.appendChild(mark);
  setTimeout(() => mark.remove(), 800);
  frame.classList.remove('shake');
  void frame.offsetWidth;
  frame.classList.add('shake');
  render();
  if (state.timeLeft <= 0) finishLevel(false);
}

function useHint() {
  if (state.paused || state.finished) return;
  const missing = scene().diffs.filter((d) => !state.found.has(d.id));
  if (!missing.length) return;
  const pick = missing[Math.floor(Math.random() * missing.length)];
  state.hintId = pick.id;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  sfx.hint();
  say('A gold ring pulses around one hiding difference. −50 points.');
  render();
}

// ------------------------------------------------------------------ input
function panelPoint(frame, event) {
  const box = frame.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * 600,
    y: ((event.clientY - box.top) / box.height) * 450,
  };
}

frames.forEach((frame, panel) => {
  frame.addEventListener('click', (event) => {
    const p = panelPoint(frame, event);
    state.cursor = { panel, x: p.x, y: p.y, visible: state.cursor.visible };
    guess(p.x, p.y, panel);
  });
  frame.addEventListener('focus', () => {
    state.cursor.panel = panel;
    state.cursor.visible = true;
    drawCursor();
  });
});

function drawCursor() {
  frames.forEach((frame, panel) => {
    const ring = frame.querySelector('.crosshair');
    const on = state.cursor.visible && state.cursor.panel === panel;
    ring.classList.toggle('on', on);
    if (on) {
      ring.style.left = `${(state.cursor.x / 600) * 100}%`;
      ring.style.top = `${(state.cursor.y / 450) * 100}%`;
    }
  });
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 6 : 22;
  if (key === 'arrowleft' || key === 'a') { state.cursor.x = Math.max(8, state.cursor.x - step); }
  else if (key === 'arrowright' || key === 'd') { state.cursor.x = Math.min(592, state.cursor.x + step); }
  else if (key === 'arrowup' || key === 'w') { state.cursor.y = Math.max(8, state.cursor.y - step); }
  else if (key === 'arrowdown' || key === 's') { state.cursor.y = Math.min(442, state.cursor.y + step); }
  else if (key === 'tab') {
    event.preventDefault();
    state.cursor.panel = 1 - state.cursor.panel;
    state.cursor.visible = true;
    frames[state.cursor.panel].focus();
    drawCursor();
    return;
  } else if (key === 'enter' || key === ' ') {
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
    event.preventDefault();
    state.cursor.visible = true;
    guess(state.cursor.x, state.cursor.y, state.cursor.panel);
    drawCursor();
    return;
  } else if (key === 'h') { useHint(); return; }
  else if (key === 'p') { togglePause(); return; }
  else if (key === 'm') { state.sound = !state.sound; render(); return; }
  else if (key === 'r') { state.score = state.levelScoreStart; startLevel(state.level, true); return; }
  else if (key >= '1' && key <= String(SCENES.length)) {
    startLevel(Number(key) - 1, true);
    return;
  } else return;
  event.preventDefault();
  state.cursor.visible = true;
  drawCursor();
});

function togglePause() {
  if (state.finished) return;
  state.paused = !state.paused;
  say(state.paused ? 'Paused. Press P to keep hunting.' : 'Back to the hunt.');
  render();
}

$('hintBtn').addEventListener('click', useHint);
$('pauseBtn').addEventListener('click', togglePause);
$('soundBtn').addEventListener('click', () => { state.sound = !state.sound; render(); });
$('ovNext').addEventListener('click', () => {
  const won = $('ovTitle').textContent !== 'Out of time';
  if (!won) { state.score = state.levelScoreStart; startLevel(state.level, true); }
  else if (state.level === SCENES.length - 1) startLevel(0, false);
  else startLevel(state.level + 1, true);
});
$('ovReplay').addEventListener('click', () => {
  state.score = state.levelScoreStart;
  startLevel(state.level, true);
});

// ------------------------------------------------------------------ clock
setInterval(() => {
  if (state.paused || state.finished) return;
  state.timeLeft -= 0.25;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    render();
    finishLevel(false);
    return;
  }
  // Refresh only the clock face four times a second; a full render would
  // restart the hint pulse animation.
  $('timeBox').textContent = `Time ${fmtTime(state.timeLeft)}`;
  $('timeBox').classList.toggle('low', state.timeLeft <= 20);
}, 250);

// ------------------------------------------------------------------ boot
const shot = new URLSearchParams(location.search).get('shot');
if (shot && SHOTS[shot]) {
  const preset = SHOTS[shot];
  startLevel(preset.level, true);
  state.found = new Set(preset.found);
  state.score = preset.score;
  state.timeLeft = preset.timeLeft;
  state.hintId = preset.hintId || null;
  state.paused = true; // freeze the clock for the screenshot
  say(`${scene().diffs.length - state.found.size} differences still hiding in ${scene().name}.`);
  render();
  $('timeBox').textContent = `Time ${fmtTime(state.timeLeft)}`;
} else {
  startLevel(0, false);
}
