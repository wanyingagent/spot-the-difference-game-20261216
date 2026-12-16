// Paper Garden Twins — scene artwork.
//
// Every picture is drawn by code as layered paper-cut shapes (inline SVG),
// so the game needs no image files and plays fully offline. Each scene is a
// pure function of a set of "altered" difference ids: the left picture is
// drawn with an empty set, the right picture with every difference of that
// scene switched on. A difference therefore always exists exactly where its
// marker coordinates say it does — the artwork and the answer key can never
// drift apart.
//
// Panel coordinate space: 600 x 450.

const n = (v) => Math.round(v * 10) / 10;

const circ = (x, y, r, fill, extra = '') =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${extra}/>`;
const ell = (x, y, rx, ry, fill, extra = '') =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`;
const rect = (x, y, w, h, fill, extra = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const rrect = (x, y, w, h, r, fill, extra = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${fill}" ${extra}/>`;
const poly = (pts, fill, extra = '') =>
  `<polygon points="${pts.map((p) => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="${fill}" ${extra}/>`;
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (x1, y1, x2, y2, stroke, w = 3, extra = '') =>
  `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const curve = (d, stroke, w = 3, extra = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const grp = (inner, transform = '', extra = '') =>
  `<g ${transform ? `transform="${transform}"` : ''} ${extra}>${inner}</g>`;

// A soft paper cloud: three overlapping ellipses on a flat base.
function cloud(x, y, s, fill, opacity = 0.95) {
  return grp(
    ell(0, 0, 46, 17, fill) + ell(-30, 6, 30, 13, fill) + ell(32, 6, 32, 14, fill) +
    ell(2, -13, 30, 16, fill),
    `translate(${x} ${y}) scale(${s})`, `opacity="${opacity}"`);
}

// A five-petal paper blossom.
function blossom(x, y, r, petal, heart) {
  let petals = '';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    petals += ell(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.62, petal);
  }
  return petals + circ(x, y, r * 0.42, heart);
}

// A round paper lantern with ribs and a tassel.
function lantern(x, y, r, body, rib, glow = false) {
  const halo = glow ? circ(x, y, r * 1.9, '#ffd98a', 'opacity="0.35"') : '';
  return halo +
    line(x, y - r - 14, x, y - r + 2, '#5b4636', 2.5) +
    ell(x, y, r, r * 0.86, body) +
    ell(x, y, r * 0.55, r * 0.86, 'none', `stroke="${rib}" stroke-width="2"`) +
    ell(x, y, r * 0.2, r * 0.86, 'none', `stroke="${rib}" stroke-width="2"`) +
    rect(x - r * 0.34, y - r * 0.98, r * 0.68, 6, '#8a5a33', 'rx="2"') +
    rect(x - r * 0.34, y + r * 0.86 - 3, r * 0.68, 6, '#8a5a33', 'rx="2"') +
    line(x, y + r * 0.86 + 3, x, y + r * 0.86 + 16, '#c94f4f', 3);
}

// A sitting cat silhouette with ears, tail and a collar bell.
function cat(x, y, s, fur, bell) {
  return grp(
    path('M-16 26 Q-30 10 -24 -8 Q-20 -20 -8 -24 L-10 -38 L0 -28 Q10 -32 18 -26 L26 -36 L26 -20 Q38 -8 34 12 Q32 26 18 28 Z', fur) +
    path('M30 24 Q52 22 54 4 Q55 -8 46 -14', 'none', `stroke="${fur}" stroke-width="8" stroke-linecap="round"`) +
    circ(6, -12, 3, '#2c2430') + circ(20, -12, 3, '#2c2430') +
    path('M-2 -2 Q12 4 26 -2 L24 6 Q12 11 0 6 Z', '#c94f4f') +
    circ(12, 9, 4.5, bell),
    `translate(${x} ${y}) scale(${s})`);
}

// A pine tree: layered scalloped canopy on a leaning trunk.
function pine(x, y, s, greens, snow = false) {
  const [dark, mid, light] = greens;
  const cap = snow ? ell(0, -118, 34, 10, '#ffffff', 'opacity="0.9"') + ell(-38, -88, 26, 8, '#ffffff', 'opacity="0.85"') : '';
  return grp(
    path('M-6 0 Q-2 -46 4 -84 L14 -82 Q10 -40 12 0 Z', '#6b4a2f') +
    ell(4, -92, 62, 30, dark) + ell(-40, -74, 42, 22, mid) + ell(48, -76, 44, 23, mid) +
    ell(2, -116, 44, 24, light) + cap,
    `translate(${x} ${y}) scale(${s})`);
}

// Distant layered hills with a paper edge highlight.
function hills(back, front, baseY = 450) {
  return path(`M0 300 Q120 238 250 282 Q390 326 600 258 L600 ${baseY} L0 ${baseY} Z`, back) +
    path(`M0 356 Q150 306 320 344 Q470 378 600 330 L600 ${baseY} L0 ${baseY} Z`, front);
}

function skyDef(id, stops) {
  const inner = stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
  return `<linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1">${inner}</linearGradient>`;
}

// ---------------------------------------------------------------- scene 1
function drawCranePond(alt) {
  const has = (id) => alt.has(id);
  let s = '';
  s += rect(0, 0, 600, 450, 'url(#sky-crane)');
  s += circ(414, 84, 40, '#fff3c4') + circ(414, 84, 30, has('sunface') ? '#ffb84d' : '#ffd166');
  if (has('sunface')) {
    s += circ(404, 78, 3.4, '#8a5a1d') + circ(424, 78, 3.4, '#8a5a1d') +
      curve('M402 92 Q414 101 426 92', '#8a5a1d', 3);
  }
  s += cloud(120, 70, 1, '#ffffff') + cloud(300, 48, 0.7, '#fff7ea', 0.9);
  // birds: the right picture gains a third bird
  const bird = (x, y, sc) => curve(`M${x - 14 * sc} ${y} Q${x - 5 * sc} ${y - 9 * sc} ${x} ${y} Q${x + 5 * sc} ${y - 9 * sc} ${x + 14 * sc} ${y}`, '#4a5a74', 3);
  s += bird(196, 112, 1) + bird(244, 92, 0.8);
  if (has('bird')) s += bird(150, 140, 0.9);
  s += hills('#a8c8a2', '#7fb069');
  // pagoda on the far shore
  s += grp(
    rect(-26, -64, 52, 64, '#f2e3c6') + rect(-18, -104, 36, 42, '#f7ecd4') +
    poly([[-40, -64], [40, -64], [26, -84], [-26, -84]], '#b5543f') +
    poly([[-32, -104], [32, -104], [18, -122], [-18, -122]], '#a34a36') +
    line(0, -122, 0, -140, '#8a5a33', 4) + circ(0, -144, 5, '#ffd166') +
    rect(-9, -38, 18, 38, '#7a4a2b') + rect(-8, -96, 16, 18, '#ffd98a'),
    'translate(96 318)');
  // pond
  s += path('M0 336 Q200 306 420 330 Q540 344 600 330 L600 450 L0 450 Z', '#7fc8bc');
  s += path('M0 366 Q220 340 600 362 L600 450 L0 450 Z', '#5fb3a5', 'opacity="0.75"');
  for (const [x, y, w] of [[70, 392, 54], [250, 414, 70], [430, 396, 58], [520, 428, 44], [160, 434, 48]]) {
    s += curve(`M${x} ${y} q${w / 2} -8 ${w} 0`, '#dff5ee', 3.5, 'opacity="0.8"');
  }
  // arched bridge with a flag
  s += path('M356 352 Q452 292 548 352 L548 368 Q452 314 356 368 Z', '#c96f4a');
  for (let i = 0; i < 6; i++) {
    const x = 378 + i * 30;
    const y = 352 - Math.sin((i / 5) * Math.PI) * 34;
    s += line(x, y + 8, x, y - 16, '#8a4a2b', 4);
  }
  s += curve('M362 330 Q452 276 542 330', '#8a4a2b', 5);
  s += line(452, 300, 452, 256, '#6b4a2f', 4);
  s += poly([[452, 256], [452, 278], [486, 267]], has('flag') ? '#3f7fbf' : '#e4572e');
  // crane standing in the shallows
  s += grp(
    line(-6, 30, -10, 74, '#4a4a55', 4) + line(14, 30, 22, 72, '#4a4a55', 4) +
    ell(0, 6, 52, 30, '#ffffff') +
    path('M-44 0 Q-70 -22 -88 -14 Q-64 8 -40 14 Z', '#e8eef4') +
    path('M-18 -14 Q22 -34 46 -8 Q18 12 -14 6 Z', has('wing') ? '#f2a65a' : '#dbe7f2') +
    curve('M40 -12 Q66 -44 58 -74', '#ffffff', 13) +
    circ(58, -78, 13, '#ffffff') + circ(58, -86, 7, '#e4572e') +
    poly([[68, -80], [96, -74], [68, -70]], '#f2a65a') + circ(62, -80, 3, '#2c2430'),
    'translate(196 336)');
  // lily pads, lotus, frog
  const pad = (x, y, r) => path(`M${x} ${y} m${-r} 0 a${r} ${r * 0.42} 0 1 0 ${r * 2} 0 a${r} ${r * 0.42} 0 1 0 ${-r * 2} 0 L${x} ${y} Z`, '#3e8e5a');
  s += pad(96, 402, 40) + pad(322, 428, 46) + pad(512, 410, 36);
  s += blossom(322, 414, 15, '#f7a8b8', '#ffd166');
  if (has('lotus')) s += blossom(512, 396, 13, '#f7a8b8', '#ffd166');
  if (!has('frog')) {
    s += grp(ell(0, 0, 17, 12, '#57a773') + circ(-8, -11, 6, '#57a773') + circ(8, -11, 6, '#57a773') +
      circ(-8, -12, 2.6, '#20301f') + circ(8, -12, 2.6, '#20301f') +
      curve('M-7 2 Q0 7 7 2', '#2f5d3a', 2.5), 'translate(96 394)');
  }
  // jumping koi
  if (!has('koi')) {
    s += grp(path('M-30 6 Q0 -26 34 -4 Q6 16 -30 6 Z', '#f4843c') +
      poly([[-30, 6], [-48, -8], [-46, 14]], '#e4572e') + circ(20, -6, 3.4, '#40260f') +
      path('M-6 -12 Q6 -22 16 -12 Q4 -6 -6 -12 Z', '#ffd166'),
      'translate(416 404) rotate(-14)');
    s += curve('M372 428 q22 -10 44 0', '#ffffff', 3.5, 'opacity="0.85"');
  }
  // reeds with cattails at the left bank
  const reed = (x, h, head) => curve(`M${x} 450 Q${x + 4} ${450 - h / 2} ${x + 10} ${450 - h}`, '#3e7a4a', 4) +
    (head ? rrect(x + 5, 450 - h - 26, 10, 30, 5, '#7a4a2b') : '');
  s += reed(18, 92, true) + reed(40, 116, true) + reed(64, 84, !has('cattail'));
  // hanging lantern from a branch, top right
  s += curve('M600 6 Q540 26 500 20', '#5b4636', 7);
  s += blossom(556, 22, 12, '#f7a8b8', '#fff1f4') + blossom(586, 34, 10, '#f9c3d0', '#fff1f4');
  s += lantern(512, 66, 21, has('lantern') ? '#7fc8bc' : '#e4572e', has('lantern') ? '#3f8f83' : '#a83a20');
  return s;
}

// ---------------------------------------------------------------- scene 2
function drawTeaHouse(alt) {
  const has = (id) => alt.has(id);
  let s = '';
  s += rect(0, 0, 600, 450, 'url(#sky-tea)');
  s += circ(92, 78, 34, '#fff3c4') + circ(92, 78, 25, '#ffd166');
  s += cloud(330, 60, 0.9, '#ffffff') + cloud(516, 96, 0.65, '#ffffff', 0.9);
  s += hills('#9db98a', '#749c5f');
  // bamboo grove behind the house
  const bamboo = (x, h, lean) => {
    let b = curve(`M${x} 450 Q${x + lean / 2} ${450 - h / 2} ${x + lean} ${450 - h}`, '#4e7a3a', 9);
    for (let i = 1; i < 5; i++) {
      const y = 450 - (h / 5) * i;
      b += line(x + lean * (i / 5) - 6, y, x + lean * (i / 5) + 6, y, '#3c612c', 3);
    }
    b += ell(x + lean - 16, 450 - h + 6, 24, 8, '#6fa653', `transform="rotate(-24 ${x + lean - 16} ${450 - h + 6})"`);
    b += ell(x + lean + 18, 450 - h + 18, 24, 8, '#5d9247', `transform="rotate(20 ${x + lean + 18} ${450 - h + 18})"`);
    return b;
  };
  s += bamboo(36, 330, 14) + bamboo(74, 380, -8) + bamboo(540, 360, -16) + bamboo(576, 310, 8);
  // tea house body
  s += rect(168, 236, 264, 150, '#f4e6c8');
  s += rect(168, 236, 264, 14, '#e3cda3');
  for (const x of [168, 250, 332, 418]) s += rect(x, 236, 14, 150, '#8a5a33');
  // roof with a ridge ornament
  s += poly([[138, 244], [462, 244], [404, 178], [196, 178]], '#5d6e7e');
  s += poly([[196, 178], [404, 178], [392, 162], [208, 162]], '#4c5b6a');
  for (let i = 0; i < 7; i++) {
    const x = 196 + i * 34;
    s += line(x, 182, x - 22, 240, '#43525f', 3, 'opacity="0.7"');
  }
  s += circ(300, 148, 13, has('ornament') ? '#e4572e' : '#ffd166') +
    line(300, 162, 300, 176, '#8a5a33', 5);
  // round window: lit or dark
  s += circ(216, 292, 30, '#8a5a33') + circ(216, 292, 24, has('window') ? '#3d4a5c' : '#ffd98a');
  s += line(192, 292, 240, 292, '#8a5a33', 4) + line(216, 268, 216, 316, '#8a5a33', 4);
  // doorway with a noren curtain
  s += rect(340, 262, 62, 124, '#6b4a2f');
  const curtain = has('curtain') ? '#7a5fa8' : '#3f7f7a';
  s += rect(340, 262, 20, 52, curtain) + rect(361, 262, 20, 52, curtain) + rect(382, 262, 20, 52, curtain);
  s += circ(371, 288, 9, '#f4e6c8');
  // hanging sign board beside the door
  s += line(428, 244, 428, 258, '#5b4636', 3) +
    rrect(408, 258, 40, 62, 5, has('sign') ? '#e4572e' : '#31556e') +
    circ(428, 278, 8, '#f7ecd4') + rect(420, 294, 16, 5, '#f7ecd4') + rect(420, 304, 16, 5, '#f7ecd4');
  // porch, teapot and steam
  s += rect(150, 386, 300, 16, '#a9764f');
  for (const x of [166, 230, 360, 424]) s += rect(x, 402, 12, 30, '#8a5a33');
  s += grp(
    ell(0, 0, 24, 17, '#31556e') + circ(0, -16, 6, '#31556e') +
    poly([[-22, -4], [-40, -14], [-24, 6]], '#31556e') +
    curve('M22 -8 Q38 -4 34 10', '#31556e', 6),
    'translate(288 368)');
  if (!has('steam')) {
    s += curve('M278 338 q-8 -14 0 -26 q8 -12 0 -24', '#ffffff', 4, 'opacity="0.9"') +
      curve('M298 338 q-8 -14 0 -26 q8 -12 0 -24', '#ffffff', 4, 'opacity="0.7"');
  }
  s += ell(246, 380, 13, 6, '#e4572e') + ell(332, 380, 13, 6, '#e4572e');
  // cat on the porch (right picture: the cat has wandered off)
  if (!has('cat')) s += cat(196, 352, 0.85, '#e8a15c', '#ffd166');
  // stone lantern in the garden, lit or unlit
  s += grp(
    poly([[-30, -58], [30, -58], [16, -78], [-16, -78]], '#8d99a6') + circ(0, -84, 7, '#77828e') +
    rect(-16, -58, 32, 30, '#a7b2bd') +
    rect(-9, -52, 18, 18, has('stonelight') ? '#5c6670' : '#ffd98a') +
    rect(-5, -28, 10, 34, '#8d99a6') + rect(-20, 6, 40, 10, '#77828e'),
    'translate(96 420)');
  // stepping stones and a bamboo shoot
  for (const [x, y, rx] of [[300, 430, 34], [372, 442, 28], [452, 428, 32], [214, 444, 26]]) {
    s += ell(x, y, rx, 10, '#b9c2b8');
  }
  if (has('shoot')) {
    s += path('M498 450 Q490 408 500 378 Q512 408 506 450 Z', '#7fb069') +
      curve('M500 392 q-20 -12 -34 -6', '#5d9247', 5) + curve('M502 404 q20 -14 34 -8', '#6fa653', 5);
  }
  s += blossom(120, 150, 13, '#f7a8b8', '#fff1f4') + blossom(96, 182, 10, '#f9c3d0', '#fff1f4') +
    blossom(486, 168, 12, '#f7a8b8', '#fff1f4');
  s += curve('M0 128 Q60 150 128 138', '#5b4636', 6) + curve('M600 140 Q540 162 478 154', '#5b4636', 6);
  return s;
}

// ---------------------------------------------------------------- scene 3
function drawKiteHill(alt) {
  const has = (id) => alt.has(id);
  let s = '';
  s += rect(0, 0, 600, 450, 'url(#sky-kite)');
  s += circ(528, 70, 32, '#fff3c4') + circ(528, 70, 24, '#ffd166');
  s += cloud(140, 66, 1, '#ffffff') + cloud(360, 44, 0.7, '#ffffff', 0.9);
  if (!has('cloud')) s += cloud(452, 128, 0.62, '#ffffff', 0.95);
  // big diamond kite with a bow tail
  s += curve('M268 150 Q300 250 330 356', '#7a6a55', 2.5, 'stroke-dasharray="1 0" opacity="0.8"');
  s += grp(
    poly([[0, -74], [52, 0], [0, 84], [-52, 0]], '#e4572e') +
    poly([[0, -74], [52, 0], [0, 0]], '#f2a65a') +
    poly([[0, 84], [-52, 0], [0, 0]], '#c94f4f') +
    line(0, -74, 0, 84, '#8a4a2b', 3) + line(-52, 0, 52, 0, '#8a4a2b', 3) +
    circ(0, 0, 9, '#ffd166'),
    'translate(268 150) rotate(10)');
  const bow = (x, y, c) => poly([[x, y], [x - 14, y - 8], [x - 14, y + 8]], c) +
    poly([[x, y], [x + 14, y - 8], [x + 14, y + 8]], c) + circ(x, y, 3.6, '#fff7ea');
  s += curve('M258 232 Q238 286 262 336 Q280 374 262 404', '#7a6a55', 2.5);
  s += bow(248, 268, '#3f7fbf') + bow(254, 312, '#ffd166');
  if (!has('bow')) s += bow(268, 362, '#57a773');
  // small second kite, far away
  s += grp(poly([[0, -30], [22, 0], [0, 36], [-22, 0]], has('kite2') ? '#7a5fa8' : '#3f9db8') +
    line(0, -30, 0, 36, '#31556e', 2), 'translate(96 168) rotate(-12)');
  s += curve('M96 204 Q84 240 98 272', '#7a6a55', 2);
  // rolling hill
  s += path('M0 318 Q180 258 360 300 Q500 332 600 292 L600 450 L0 450 Z', '#8fce6e');
  s += path('M0 382 Q220 336 600 376 L600 450 L0 450 Z', '#74bd57', 'opacity="0.8"');
  // windmill on the left rise
  s += grp(
    poly([[-26, 0], [26, 0], [16, -96], [-16, -96]], '#f4e6c8') +
    poly([[-22, -96], [22, -96], [0, -124]], '#b5543f') +
    rect(-9, -44, 18, 44, '#7a4a2b') + circ(0, -72, 9, '#ffd98a'),
    'translate(88 372)');
  const blade = (a) => grp(poly([[0, 0], [13, -16], [13, -62], [0, -70]], '#f7ecd4') +
    line(0, 0, 0, -70, '#8a5a33', 4), `rotate(${a})`);
  s += grp(blade(18) + blade(108) + blade(198) + (has('blade') ? '' : blade(288)) + circ(0, 0, 8, '#8a5a33'),
    'translate(88 268)');
  // apple tree
  s += grp(
    path('M-7 0 Q-4 -52 2 -84 L12 -82 Q9 -44 11 0 Z', '#6b4a2f') +
    circ(-38, -96, 40, '#4e8e4a') + circ(38, -100, 42, '#57a24e') + circ(0, -128, 46, '#65b356'),
    'translate(486 392)');
  const apple = (x, y) => circ(x, y, 7, '#e4572e') + curve(`M${x} ${y - 7} q3 -6 8 -7`, '#3c612c', 2.5);
  s += apple(452, 282) + apple(512, 268) + apple(486, 316);
  if (!has('apple')) s += apple(528, 306);
  // picnic blanket, umbrella and basket
  s += grp(
    poly([[-72, 26], [72, 26], [48, -12], [-48, -12]], '#f7ecd4') +
    poly([[-72, 26], [-24, 26], [-32, -12], [-48, -12]], '#e88ca0') +
    poly([[24, 26], [72, 26], [48, -12], [16, -12]], '#e88ca0'),
    'translate(322 414)');
  s += line(268, 404, 288, 330, '#7a6a55', 4);
  s += path('M214 338 Q288 268 362 338 Q325 320 288 338 Q251 320 214 338 Z',
    has('umbrella') ? '#3f7fbf' : '#e4572e');
  s += rrect(348, 398, 44, 30, 5, '#c99a5c') + curve('M354 398 Q370 378 386 398', '#8a5a33', 4) +
    rect(348, 410, 44, 6, '#a9764f');
  // sheep: one wears a spot, or not
  const sheep = (x, y, sc, spot) => grp(
    ell(0, 0, 34, 24, '#fffaf0') + circ(-24, -12, 15, '#fffaf0') + circ(0, -20, 17, '#fffaf0') +
    circ(24, -12, 15, '#fffaf0') + (spot ? ell(8, 2, 11, 8, '#8d99a6') : '') +
    ell(38, 2, 12, 10, '#5b4a3f') + circ(41, -1, 2.4, '#ffffff') +
    line(-16, 20, -16, 34, '#5b4a3f', 5) + line(16, 20, 16, 34, '#5b4a3f', 5),
    `translate(${x} ${y}) scale(${sc})`);
  s += sheep(168, 398, 0.9, !has('sheep'));
  s += sheep(540, 424, 0.66, false);
  // fence along the path
  for (let i = 0; i < 5; i++) {
    const x = 396 + i * 34;
    const y = 356 + Math.sin(i * 0.9) * 5;
    s += rect(x, y, 7, 34, '#a9764f', 'rx="3"');
  }
  s += curve('M392 368 Q470 352 548 366', '#a9764f', 5);
  // wildflowers
  for (const [x, y, c] of [[60, 428, '#f7a8b8'], [120, 442, '#ffd166'], [230, 436, '#ffffff'], [420, 440, '#f7a8b8'], [566, 398, '#ffd166']]) {
    s += blossom(x, y, 7, c, '#e4572e');
  }
  // a lost balloon drifting up
  if (has('balloon')) {
    s += ell(392, 196, 20, 25, '#e88ca0') + poly([[386, 220], [398, 220], [392, 230]], '#c96f8a') +
      curve('M392 230 q-8 18 2 34', '#7a6a55', 2);
  }
  return s;
}

// ---------------------------------------------------------------- scene 4
function drawFestival(alt) {
  const has = (id) => alt.has(id);
  let s = '';
  s += rect(0, 0, 600, 450, 'url(#sky-fest)');
  // crescent moon: the right picture shows it fuller
  s += circ(516, 74, 30, '#ffe9b8');
  s += circ(516 + (has('moon') ? 26 : 15), 66, 26, '#2e3a5c');
  for (const [x, y, r] of [[60, 52, 3], [150, 34, 2.4], [250, 64, 3], [350, 38, 2.4], [430, 92, 2.6], [96, 110, 2.2], [300, 108, 2.2]]) {
    s += circ(x, y, r, '#fff7d6');
  }
  // rooftops silhouette
  s += poly([[0, 210], [90, 168], [190, 210], [190, 450], [0, 450]], '#3a4468');
  s += poly([[410, 450], [410, 196], [505, 152], [600, 196], [600, 450]], '#333d60');
  s += poly([[150, 450], [150, 238], [300, 196], [450, 238], [450, 450]], '#46527a');
  for (const [x, y] of [[52, 250], [116, 286], [470, 246], [540, 292], [230, 282], [360, 282]]) {
    s += rect(x, y, 26, 34, '#ffd98a', 'rx="3"') + line(x + 13, y, x + 13, y + 34, '#8a5a33', 3);
  }
  // cat on the left roof: bell colour changes
  s += cat(96, 158, 0.8, '#a7b2bd', has('catbell') ? '#7fc8bc' : '#ffd166');
  // strings of festival lights across the street
  const stringLights = (y0, sag, missing) => {
    let out = curve(`M-6 ${y0} Q300 ${y0 + sag} 606 ${y0 - 8}`, '#1f2742', 3);
    const cols = ['#ffd166', '#f4843c', '#f7a8b8', '#7fc8bc', '#ffd166', '#f4843c', '#f7a8b8', '#7fc8bc', '#ffd166'];
    for (let i = 0; i < 9; i++) {
      if (i === missing) continue;
      const t = (i + 0.5) / 9;
      const x = -6 + t * 612;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag) + t * t * (y0 - 8);
      out += circ(x, y + 12, 11, cols[i], 'opacity="0.28"') + circ(x, y + 12, 6, cols[i]) +
        line(x, y, x, y + 6, '#1f2742', 2.5);
    }
    return out;
  };
  s += stringLights(120, 66, has('bulb') ? 2 : -1);
  s += stringLights(196, 54, -1);
  // big central lantern with a paper sun emblem
  s += lantern(300, 168, 44, has('biglantern') ? '#3f9db8' : '#e4572e', has('biglantern') ? '#256b7d' : '#a83a20', true);
  s += circ(300, 168, 15, '#ffe9b8') + circ(300, 168, 8, has('biglantern') ? '#3f9db8' : '#e4572e');
  s += lantern(120, 226, 26, '#f2a65a', '#b56a26', true);
  s += lantern(482, 220, 26, '#f7a8b8', '#c96f8a', true);
  // market stalls
  const stall = (x, awning, stripe) => {
    let out = rect(x, 348, 150, 76, '#6b4a2f') + rect(x + 8, 360, 134, 10, '#8a5a33');
    out += poly([[x - 12, 348], [x + 162, 348], [x + 138, 306], [x + 12, 306]], awning);
    for (let i = 0; i < 4; i++) {
      out += poly([[x + 12 + i * 38, 306], [x + 31 + i * 38, 306], [x + 43 + i * 38, 348], [x + 6 + i * 38, 348]], stripe, 'opacity="0.85"');
    }
    return out;
  };
  s += stall(28, '#c94f4f', '#f7ecd4');
  s += stall(422, has('awning') ? '#3f7fbf' : '#3f8f6e', '#f7ecd4');
  // goods on the counters: jars, fruit, a drum
  for (const [x, c] of [[58, '#f2a65a'], [92, '#e4572e'], [126, '#ffd166']]) {
    s += rrect(x, 372, 24, 30, 6, c) + rect(x + 4, 364, 16, 9, '#8a5a33', 'rx="3"');
  }
  for (const [x, c] of [[452, '#f4843c'], [486, '#ffd166'], [520, '#f4843c']]) {
    s += circ(x, 388, 15, c) + circ(x + 18, 394, 12, c);
  }
  s += grp(ell(0, 0, 30, 24, '#c94f4f') + ell(0, -20, 30, 10, '#f7ecd4') +
    line(-26, -8, 26, 12, '#f7ecd4', 4) + line(26, -8, -26, 12, '#f7ecd4', 4),
    'translate(300 402)');
  if (!has('drumstick')) {
    s += line(268, 352, 292, 380, '#c99a5c', 6) + circ(266, 350, 7, '#e4572e');
  }
  // child with a balloon, centre street
  s += grp(
    circ(0, -58, 15, '#f2c49b') + path('M-15 -62 Q0 -84 15 -62 L15 -54 Q0 -66 -15 -54 Z', '#2c2430') +
    path('M-13 -42 L13 -42 L17 6 L-17 6 Z', '#3f7fbf') +
    line(-11, -34, -30, -12, '#f2c49b', 8) + line(11, -34, 30, -52, '#f2c49b', 8) +
    line(-8, 6, -10, 34, '#31556e', 9) + line(8, 6, 12, 34, '#31556e', 9),
    'translate(214 402)');
  s += curve('M244 350 q14 -26 8 -52', '#f7ecd4', 2);
  s += ell(252, 282, 19, 24, has('balloon') ? '#7fc8bc' : '#f7a8b8') +
    poly([[246, 304], [258, 304], [252, 313]], '#c96f8a');
  // street and confetti
  s += path('M0 424 L600 424 L600 450 L0 450 Z', '#2a3352');
  for (const [x, y, c] of [[80, 436, '#ffd166'], [180, 442, '#f7a8b8'], [330, 438, '#7fc8bc'], [470, 442, '#f4843c'], [552, 434, '#ffd166']]) {
    s += rect(x, y, 12, 5, c, `rx="2" transform="rotate(24 ${x} ${y})"`);
  }
  // hanging sign over the centre stall gap
  s += line(386, 262, 386, 278, '#1f2742', 3) +
    rrect(362, 278, 48, 34, 6, has('sign') ? '#ffd166' : '#f7ecd4') +
    circ(386, 295, 9, '#c94f4f');
  return s;
}

// ---------------------------------------------------------------- scene 5
function drawSnowShrine(alt) {
  const has = (id) => alt.has(id);
  let s = '';
  s += rect(0, 0, 600, 450, 'url(#sky-snow)');
  s += circ(96, 76, 30, '#ffffff', 'opacity="0.85"') + circ(96, 76, 22, '#f7e8c8');
  s += cloud(330, 58, 0.9, '#ffffff', 0.95) + cloud(520, 104, 0.65, '#ffffff', 0.9);
  // snowy mountains
  s += poly([[0, 300], [140, 170], [290, 300]], '#aebfd4');
  s += poly([[104, 206], [140, 170], [178, 208], [156, 196], [140, 210], [122, 196]], '#ffffff');
  s += poly([[300, 300], [470, 150], [600, 300]], '#9db1c9');
  s += poly([[424, 192], [470, 150], [518, 194], [492, 180], [470, 198], [448, 180]], '#ffffff');
  s += path('M0 318 Q200 282 420 308 Q530 322 600 306 L600 450 L0 450 Z', '#f4f8fc');
  s += path('M0 386 Q240 352 600 380 L600 450 L0 450 Z', '#e6eff8');
  // shrine hall
  s += rect(226, 252, 148, 104, '#a34a36');
  s += poly([[196, 258], [404, 258], [362, 204], [238, 204]], '#5d6e7e');
  s += poly([[238, 204], [362, 204], [352, 190], [248, 190]], '#ffffff');
  s += rect(196, 252, 208, 10, '#ffffff', 'rx="5"');
  s += rect(276, 288, 48, 68, '#5c3a26');
  s += rect(240, 282, 26, 34, '#ffd98a') + rect(334, 282, 26, 34, '#ffd98a');
  // sacred rope with paper streamers; one streamer may vanish
  s += curve('M252 272 Q300 290 348 272', '#d9b96a', 7);
  const streamer = (x, y) => poly([[x, y], [x + 12, y + 2], [x + 6, y + 16], [x + 12, y + 28], [x, y + 30], [x + 5, y + 16]], '#ffffff');
  s += streamer(264, 280) + streamer(294, 286);
  if (!has('streamer')) s += streamer(324, 280);
  // torii gate in front, with a ribbon
  s += rect(120, 300, 16, 128, '#c94f4f') + rect(464, 300, 16, 128, '#c94f4f');
  s += path('M84 288 Q300 262 516 288 L516 308 Q300 284 84 308 Z', '#b5443c');
  s += rect(84, 282, 432, 9, '#ffffff', 'rx="4"');
  s += rect(120, 332, 360, 13, '#c94f4f');
  s += rect(292, 306, 16, 28, '#b5443c');
  if (!has('ribbon')) {
    s += poly([[300, 345], [272, 330], [274, 360]], '#ffd166') +
      poly([[300, 345], [328, 330], [326, 360]], '#f2a65a') + circ(300, 345, 7, '#e4572e');
  }
  // stone fox statues flanking the path
  const fox = (x, flip, ear) => grp(
    path('M-20 30 Q-26 -6 -10 -24 L-14 -44 L0 -32 Q14 -36 24 -26 L34 -42 L34 -20 Q44 -2 36 30 Z', '#a7b2bd') +
    path('M30 28 Q56 24 58 2 Q58 -12 46 -18', 'none', 'stroke="#98a5b1" stroke-width="10" stroke-linecap="round"') +
    circ(10, -16, 3, '#3d4652') + circ(26, -16, 3, '#3d4652') +
    rect(-22, 30, 62, 10, '#8d99a6') +
    (ear ? poly([[24, -26], [34, -42], [36, -24]], '#c94f4f') : '') +
    ell(2, -34, 18, 6, '#ffffff'),
    `translate(${x} 392) scale(${flip} 1)`);
  s += fox(196, 1, has('foxear'));
  s += fox(404, -1, false);
  // pines with snow
  s += pine(66, 404, 1.05, ['#2f5d46', '#3c7355', '#4c8a66'], true);
  s += pine(540, 396, 0.95, ['#2f5d46', '#3c7355', '#4c8a66'], true);
  // snowman with a scarf
  s += grp(
    circ(0, 18, 30, '#ffffff') + circ(0, -26, 21, '#ffffff') +
    circ(-7, -30, 2.8, '#2c2430') + circ(7, -30, 2.8, '#2c2430') +
    poly([[0, -24], [24, -20], [0, -17]], '#f4843c') +
    circ(0, 8, 3.4, '#2c2430') + circ(0, 22, 3.4, '#2c2430') +
    line(-26, 4, -52, -18, '#7a4a2b', 5) + line(26, 4, 50, -10, '#7a4a2b', 5) +
    rect(-19, -12, 38, 11, has('scarf') ? '#3f7fbf' : '#c94f4f', 'rx="5"') +
    rect(8, -4, 12, 30, has('scarf') ? '#356aa3' : '#a83a20', 'rx="4"'),
    'translate(104 398)');
  // crow on the torii
  if (!has('crow')) {
    s += grp(ell(0, 0, 17, 11, '#2c3242') + circ(15, -8, 8, '#2c3242') +
      poly([[22, -9], [34, -6], [22, -3]], '#f2a65a') + circ(17, -9, 2, '#ffffff') +
      poly([[-15, -2], [-34, 6], [-14, 8]], '#232936') +
      line(-2, 10, -2, 18, '#2c3242', 3) + line(7, 10, 7, 18, '#2c3242', 3),
      'translate(428 262)');
  }
  // stone lantern, flame lit or out
  s += grp(
    poly([[-26, -50], [26, -50], [14, -68], [-14, -68]], '#8d99a6') +
    ell(0, -68, 18, 6, '#ffffff') +
    rect(-14, -50, 28, 26, '#a7b2bd') +
    rect(-8, -45, 16, 16, has('flame') ? '#5c6670' : '#ffd98a') +
    rect(-4, -24, 8, 30, '#8d99a6') + rect(-17, 6, 34, 9, '#77828e'),
    'translate(508 424)');
  // icicles under the shrine eaves
  const icicle = (x, len) => poly([[x, 262], [x + 8, 262], [x + 4, 262 + len]], '#cfe6f5');
  s += icicle(214, 22) + icicle(372, 26);
  if (!has('icicle')) s += icicle(244, 18);
  // footprints in the snow
  const print = (x, y, r) => ell(x, y, 7, 10, '#c9d9ea', `transform="rotate(${r} ${x} ${y})"`);
  s += print(282, 432, -12) + print(306, 444, 10);
  if (has('prints')) s += print(258, 420, -8) + print(330, 430, 14);
  // falling snow
  for (const [x, y] of [[40, 150], [180, 90], [260, 140], [420, 80], [560, 180], [140, 210], [480, 230], [60, 260]]) {
    s += circ(x, y, 3.4, '#ffffff', 'opacity="0.9"');
  }
  return s;
}

// ---------------------------------------------------------------- scene 6
function drawLighthouse(alt) {
  const has = (id) => alt.has(id);
  let s = '';
  s += rect(0, 0, 600, 450, 'url(#sky-light)');
  s += circ(112, 300, 44, '#ffb84d', 'opacity="0.5"') + circ(112, 300, 32, '#ffcf87');
  for (const [x, y, r] of [[70, 60, 2.6], [190, 40, 2.2], [320, 70, 2.6], [470, 44, 2.2], [552, 96, 2.6]]) {
    s += circ(x, y, r, '#fff7d6');
  }
  if (has('star')) {
    s += poly([[404, 108], [410, 124], [427, 124], [413, 134], [418, 151], [404, 141], [390, 151], [395, 134], [381, 124], [398, 124]], '#ffe9b8');
  }
  s += cloud(210, 92, 0.8, '#f7c8a8', 0.85) + cloud(478, 140, 0.62, '#eeb49a', 0.8);
  // sea
  s += path('M0 318 Q200 300 600 316 L600 450 L0 450 Z', '#2e6e8e');
  s += path('M0 356 Q240 338 600 354 L600 450 L0 450 Z', '#25607e', 'opacity="0.85"');
  for (const [x, y, w] of [[40, 348, 60], [180, 384, 74], [330, 362, 56], [452, 398, 70], [90, 420, 66], [520, 350, 48]]) {
    s += curve(`M${x} ${y} q${w / 2} -9 ${w} 0`, '#bfe3f2', 3.5, 'opacity="0.75"');
  }
  // sun glitter path
  for (let i = 0; i < 5; i++) {
    s += rect(86 + (i % 2) * 22, 332 + i * 22, 34 - i * 3, 5, '#ffcf87', 'rx="2.5" opacity="0.8"');
  }
  // rocky point and lighthouse
  s += poly([[356, 450], [392, 352], [470, 330], [548, 356], [600, 450]], '#5c6670');
  s += poly([[392, 352], [470, 330], [520, 372], [430, 392]], '#6e7a85');
  s += grp(
    poly([[-34, 0], [34, 0], [24, -168], [-24, -168]], '#f7ecd4') +
    poly([[-30, -56], [30, -56], [27, -104], [-27, -104]], '#c94f4f') +
    poly([[-25, -140], [25, -140], [24, -168], [-24, -168]], '#c94f4f') +
    rect(-30, -182, 60, 14, '#3d4652', 'rx="4"') +
    rect(-19, -212, 38, 30, has('lamp') ? '#5c6670' : '#ffd98a') +
    line(-19, -212, -19, -182, '#3d4652', 4) + line(19, -212, 19, -182, '#3d4652', 4) +
    line(0, -212, 0, -182, '#3d4652', 3) +
    poly([[-26, -212], [26, -212], [0, -240]], '#b5443c') +
    rect(-11, -44, 22, 44, '#5c3a26', 'rx="9"') +
    rect(-8, -128, 16, 20, has('window') ? '#3d4a5c' : '#ffd98a', 'rx="3"'),
    'translate(466 356)');
  // light beam sweeping left, or switched off
  if (!has('beam')) {
    s += poly([[447, 152], [120, 96], [120, 176]], '#ffe9b8', 'opacity="0.34"');
  }
  // flag on the keeper's cottage
  s += grp(
    rect(-52, -44, 104, 44, '#f4e6c8') +
    poly([[-64, -44], [64, -44], [38, -78], [-38, -78]], '#7a4a2b') +
    rect(-12, -30, 24, 30, '#5c3a26') + rect(24, -34, 20, 18, '#ffd98a') +
    line(-44, -78, -44, -116, '#5b4636', 4) +
    poly([[-44, -116], [-44, -98], [-12, -107]], has('flag') ? '#3f8f6e' : '#e4572e'),
    'translate(540 420)');
  // sailboat with a striped sail
  s += grp(
    poly([[-44, 0], [48, 0], [32, 22], [-28, 22]], '#7a4a2b') +
    line(0, 0, 0, -88, '#5b4636', 5) +
    poly([[4, -86], [4, -6], [44, -6]], '#fffaf0') +
    poly([[4, -62], [4, -38], [30, -38]], has('sail') ? '#3f7fbf' : '#e4572e') +
    poly([[-4, -78], [-4, -6], [-36, -6]], '#f7e3c2') +
    circ(-14, -16, 8, '#f2c49b') + path('M-22 -18 Q-14 -30 -6 -18 Z', '#31556e'),
    'translate(196 372)');
  s += curve('M138 404 q58 12 118 0', '#bfe3f2', 3.5, 'opacity="0.8"');
  // buoy bobbing near the rocks
  s += grp(
    poly([[-16, 12], [16, 12], [9, -14], [-9, -14]], has('buoy') ? '#3f8f6e' : '#e4572e') +
    rect(-16, 0, 32, 7, '#f7ecd4') + circ(0, -20, 6, '#ffd166'),
    'translate(338 414)');
  // gulls: one may join the flock
  const gull = (x, y, sc) => curve(`M${x - 16 * sc} ${y} Q${x - 6 * sc} ${y - 10 * sc} ${x} ${y} Q${x + 6 * sc} ${y - 10 * sc} ${x + 16 * sc} ${y}`, '#f4f8fc', 3.5);
  s += gull(150, 150, 1) + gull(212, 124, 0.8);
  if (has('gull')) s += gull(96, 196, 0.9);
  // shells on the shore strip
  s += path('M0 432 Q160 418 340 430 L340 450 L0 450 Z', '#e8d3ac');
  const shell = (x, y, c) => path(`M${x - 13} ${y} a13 11 0 0 1 26 0 Z`, c) +
    line(x, y - 11, x - 8, y, '#c9a86a', 2) + line(x, y - 11, x + 8, y, '#c9a86a', 2);
  s += shell(64, 442, '#f7a8b8') + shell(150, 446, '#f2a65a');
  if (!has('shell')) s += shell(238, 440, '#f9c3d0');
  // crab at the waterline
  if (has('crab')) {
    s += grp(ell(0, 0, 17, 11, '#e4572e') + circ(-7, -11, 3, '#40260f') + circ(7, -11, 3, '#40260f') +
      circ(-24, -8, 8, '#c94f4f') + circ(24, -8, 8, '#c94f4f') +
      curve('M-16 6 q-12 4 -18 12', '#c94f4f', 4) + curve('M16 6 q12 4 18 12', '#c94f4f', 4),
      'translate(300 428)');
  }
  return s;
}

// ---------------------------------------------------------------- registry
export const SCENES = [
  {
    id: 'crane', name: 'Crane Pond at Dawn', sub: 'A quiet pond, a proud crane, nine small lies.',
    accent: '#2e8b74', sky: [[0, '#ffe9c9'], [0.55, '#cdeeda'], [1, '#a8d8c8']], draw: drawCranePond,
    diffs: [
      { id: 'sunface', x: 414, y: 84, r: 34, label: 'the sun grew a face' },
      { id: 'bird', x: 150, y: 140, r: 26, label: 'a third bird joined' },
      { id: 'lantern', x: 512, y: 66, r: 30, label: 'the lantern turned teal' },
      { id: 'flag', x: 468, y: 267, r: 28, label: 'the bridge flag changed colour' },
      { id: 'wing', x: 196, y: 322, r: 36, label: "the crane's wing turned amber" },
      { id: 'frog', x: 96, y: 394, r: 28, label: 'the frog hopped away' },
      { id: 'lotus', x: 512, y: 396, r: 28, label: 'a new lotus bloomed' },
      { id: 'koi', x: 416, y: 404, r: 34, label: 'the koi stopped jumping' },
      { id: 'cattail', x: 74, y: 340, r: 30, label: 'a cattail lost its head' },
    ],
  },
  {
    id: 'tea', name: 'Bamboo Tea House', sub: 'Steam, a cat, and a garden that will not sit still.',
    accent: '#4e7a3a', sky: [[0, '#dff2fb'], [0.6, '#eaf6e3'], [1, '#d8ecc8']], draw: drawTeaHouse,
    diffs: [
      { id: 'ornament', x: 300, y: 148, r: 28, label: 'the roof ornament turned red' },
      { id: 'window', x: 216, y: 292, r: 34, label: 'the round window went dark' },
      { id: 'curtain', x: 371, y: 288, r: 34, label: 'the curtain turned violet' },
      { id: 'sign', x: 428, y: 289, r: 34, label: 'the sign board turned red' },
      { id: 'steam', x: 288, y: 314, r: 34, label: 'the teapot steam vanished' },
      { id: 'cat', x: 196, y: 352, r: 38, label: 'the porch cat wandered off' },
      { id: 'stonelight', x: 96, y: 376, r: 32, label: 'the stone lantern went out' },
      { id: 'shoot', x: 500, y: 404, r: 34, label: 'a bamboo shoot sprouted' },
    ],
  },
  {
    id: 'kite', name: 'Kite Hill Picnic', sub: 'Wind, sheep and one very unreliable kite tail.',
    accent: '#d96f32', sky: [[0, '#cdeffb'], [0.6, '#e8f8e8'], [1, '#fdf3d8']], draw: drawKiteHill,
    diffs: [
      { id: 'cloud', x: 452, y: 128, r: 38, label: 'a cloud drifted away' },
      { id: 'bow', x: 268, y: 362, r: 30, label: 'a tail bow came loose' },
      { id: 'kite2', x: 96, y: 168, r: 34, label: 'the far kite turned violet' },
      { id: 'blade', x: 88, y: 268, r: 44, label: 'the windmill lost a blade' },
      { id: 'apple', x: 528, y: 306, r: 28, label: 'an apple was picked' },
      { id: 'umbrella', x: 288, y: 312, r: 42, label: 'the umbrella turned blue' },
      { id: 'sheep', x: 176, y: 400, r: 36, label: "the sheep's spot faded" },
      { id: 'balloon', x: 392, y: 196, r: 34, label: 'a lost balloon floated by' },
    ],
  },
  {
    id: 'fest', name: 'Lantern Festival Street', sub: 'Night market lights — count them twice.',
    accent: '#c94f4f', sky: [[0, '#232c4e'], [0.6, '#2e3a5c'], [1, '#3a4468']], draw: drawFestival,
    diffs: [
      { id: 'moon', x: 516, y: 74, r: 36, label: 'the moon grew fuller' },
      { id: 'catbell', x: 106, y: 166, r: 32, label: "the roof cat's bell changed" },
      { id: 'bulb', x: 164, y: 158, r: 34, label: 'a string bulb went missing' },
      { id: 'biglantern', x: 300, y: 168, r: 50, label: 'the great lantern turned blue' },
      { id: 'awning', x: 497, y: 328, r: 44, label: 'the stall awning turned blue' },
      { id: 'drumstick', x: 280, y: 366, r: 30, label: 'a drumstick was dropped' },
      { id: 'balloon', x: 252, y: 282, r: 34, label: "the child's balloon turned teal" },
      { id: 'sign', x: 386, y: 295, r: 32, label: 'the hanging sign turned gold' },
    ],
  },
  {
    id: 'snow', name: 'Snow Shrine Morning', sub: 'Fresh snow hides everything — almost.',
    accent: '#5b7fa6', sky: [[0, '#dcebf7'], [0.6, '#eef5fb'], [1, '#ffffff']], draw: drawSnowShrine,
    diffs: [
      { id: 'streamer', x: 330, y: 294, r: 28, label: 'a paper streamer fell' },
      { id: 'ribbon', x: 300, y: 345, r: 34, label: 'the torii ribbon untied' },
      { id: 'foxear', x: 230, y: 356, r: 32, label: 'the fox gained a red ear' },
      { id: 'scarf', x: 104, y: 386, r: 36, label: "the snowman's scarf turned blue" },
      { id: 'crow', x: 428, y: 262, r: 34, label: 'the crow flew off' },
      { id: 'flame', x: 508, y: 386, r: 32, label: 'the lantern flame went out' },
      { id: 'icicle', x: 248, y: 270, r: 26, label: 'an icicle melted' },
      { id: 'prints', x: 294, y: 430, r: 38, label: 'more footprints appeared' },
    ],
  },
  {
    id: 'light', name: 'Lighthouse at Dusk', sub: 'Last light, first stars, and a beam that blinks.',
    accent: '#b5543f', sky: [[0, '#3a4468'], [0.55, '#8a6a8e'], [1, '#f2a65a']], draw: drawLighthouse,
    diffs: [
      { id: 'star', x: 404, y: 130, r: 32, label: 'a bright star appeared' },
      { id: 'beam', x: 290, y: 132, r: 48, label: 'the light beam switched off' },
      { id: 'lamp', x: 466, y: 159, r: 34, label: 'the lamp room went dark' },
      { id: 'window', x: 466, y: 238, r: 28, label: 'a tower window went dark' },
      { id: 'flag', x: 512, y: 313, r: 30, label: 'the cottage flag turned green' },
      { id: 'sail', x: 213, y: 322, r: 36, label: 'the sail stripe turned blue' },
      { id: 'buoy', x: 338, y: 414, r: 32, label: 'the buoy turned green' },
      { id: 'gull', x: 96, y: 196, r: 32, label: 'another gull arrived' },
      { id: 'shell', x: 238, y: 440, r: 28, label: 'a shell was collected' },
      { id: 'crab', x: 300, y: 428, r: 34, label: 'a crab scuttled in' },
    ],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((sum, s) => sum + s.diffs.length, 0);

// One picture of a scene. variant 0 = the original, variant 1 = every
// difference of the scene switched on.
export function buildSceneSVG(scene, variant) {
  const alt = variant === 1 ? new Set(scene.diffs.map((d) => d.id)) : new Set();
  return `<svg viewBox="0 0 600 450" xmlns="http://www.w3.org/2000/svg" role="img" ` +
    `aria-label="${scene.name} picture ${variant === 0 ? 'A' : 'B'}">` +
    `<defs>${skyDef(scene.id, scene.sky)}</defs>${scene.draw(alt)}</svg>`;
}

// A found-difference ring, drawn over both pictures at the same spot.
export function markerSVG(diff, pulse = false) {
  const ring = `<circle cx="${diff.x}" cy="${diff.y}" r="${Math.max(20, diff.r)}" fill="none" ` +
    `stroke="#2fbf71" stroke-width="5" stroke-dasharray="10 6" stroke-linecap="round"/>` +
    `<circle cx="${diff.x}" cy="${diff.y}" r="${Math.max(20, diff.r) + 7}" fill="none" ` +
    `stroke="#ffffff" stroke-width="2.5" opacity="0.85"/>`;
  if (!pulse) return ring;
  return ring + `<circle cx="${diff.x}" cy="${diff.y}" r="${Math.max(20, diff.r)}" fill="none" ` +
    `stroke="#ffd166" stroke-width="4" opacity="0.9"><animate attributeName="r" ` +
    `values="${Math.max(20, diff.r)};${Math.max(20, diff.r) + 26}" dur="0.9s" repeatCount="indefinite"/>` +
    `<animate attributeName="opacity" values="0.9;0" dur="0.9s" repeatCount="indefinite"/></circle>`;
}

// The whole game screen as one SVG (1280 x 800). The browser UI mirrors this
// layout in HTML; the screenshot renderer draws this exact composition from
// the same scene code, so a screenshot is a real render of the game's own
// artwork and state.
export function buildPosterSVG(state) {
  const scene = SCENES[state.level];
  const found = new Set(state.found);
  const left = scene.diffs.length - found.size;
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const panel = (variant, x) => {
    const alt = variant === 1 ? new Set(scene.diffs.map((d) => d.id)) : new Set();
    const rings = scene.diffs.filter((d) => found.has(d.id)).map((d) => markerSVG(d)).join('');
    const hint = state.hint && !found.has(state.hint)
      ? markerSVG(scene.diffs.find((d) => d.id === state.hint), true) : '';
    return grp(
      `<defs>${skyDef(scene.id, scene.sky)}<clipPath id="clip-${variant}">` +
      `<rect x="0" y="0" width="600" height="450" rx="18"/></clipPath></defs>` +
      `<g clip-path="url(#clip-${variant})">${scene.draw(alt)}${rings}${hint}</g>` +
      `<rect x="0" y="0" width="600" height="450" rx="18" fill="none" stroke="#ffffff" stroke-width="4"/>` +
      `<rect x="14" y="14" width="44" height="34" rx="17" fill="#22303c" opacity="0.82"/>` +
      `<text x="36" y="38" font-family="Verdana, sans-serif" font-size="20" font-weight="bold" fill="#ffffff" text-anchor="middle">${variant === 0 ? 'A' : 'B'}</text>`,
      `translate(${x} 168)`);
  };
  const dots = SCENES.map((sc, i) => {
    const cx = 490 + i * 60;
    const fill = i === state.level ? '#ffd166' : (i < state.level ? '#2fbf71' : '#5a6b7a');
    return circ(cx, 724, i === state.level ? 17 : 13, fill) +
      `<text x="${cx}" y="730" font-family="Verdana, sans-serif" font-size="16" font-weight="bold" fill="#22303c" text-anchor="middle">${i + 1}</text>`;
  }).join('');
  const pips = scene.diffs.map((d, i) => {
    const cx = 640 - (scene.diffs.length - 1) * 17 + i * 34;
    return circ(cx, 128, 11, found.has(d.id) ? '#2fbf71' : '#46586a') +
      (found.has(d.id)
        ? `<path d="M${cx - 5} 128 l4 4 l7 -8" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>`
        : `<text x="${cx}" y="133" font-family="Verdana, sans-serif" font-size="13" font-weight="bold" fill="#cfe0ee" text-anchor="middle">?</text>`);
  }).join('');
  return `<svg viewBox="0 0 1280 800" xmlns="http://www.w3.org/2000/svg">` +
    `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#22303c"/><stop offset="1" stop-color="#31485c"/></linearGradient></defs>` +
    rect(0, 0, 1280, 800, 'url(#bg)') +
    `<text x="40" y="58" font-family="Georgia, serif" font-size="40" font-weight="bold" fill="#fdf6e3">Paper Garden Twins</text>` +
    `<text x="42" y="94" font-family="Verdana, sans-serif" font-size="19" fill="#bcd3e4">Level ${state.level + 1} of ${SCENES.length} · ${esc(scene.name)} — ${esc(scene.sub)}</text>` +
    rrect(918, 24, 322, 78, 20, '#ffd166') +
    `<text x="1079" y="60" font-family="Verdana, sans-serif" font-size="21" font-weight="bold" fill="#5c4310" text-anchor="middle">DIFFERENCES LEFT</text>` +
    `<text x="1079" y="96" font-family="Verdana, sans-serif" font-size="34" font-weight="bold" fill="#22303c" text-anchor="middle">${left} of ${scene.diffs.length}</text>` +
    pips +
    panel(0, 25) + panel(1, 655) +
    rrect(40, 648, 300, 56, 16, '#2fbf71') +
    `<text x="190" y="685" font-family="Verdana, sans-serif" font-size="22" font-weight="bold" fill="#ffffff" text-anchor="middle">Score ${state.score}</text>` +
    rrect(940, 648, 300, 56, 16, '#46586a') +
    `<text x="1090" y="685" font-family="Verdana, sans-serif" font-size="22" font-weight="bold" fill="#ffffff" text-anchor="middle">Time ${state.time}</text>` +
    dots +
    `<text x="640" y="772" font-family="Verdana, sans-serif" font-size="17" fill="#bcd3e4" text-anchor="middle">Click either picture where they differ · Arrow keys + Enter work too · H for a hint</text>` +
    `</svg>`;
}
