// Small ink stickers for the homepage, drawn live with the same pen as The Back Room (back-room/js/ink.js).
// Every sticker is drawn in a 300 x 300 box.
(() => {
'use strict';
const at = (x, y, s, r, f) => { C.save(); C.translate(x, y); C.rotate(r); C.scale(s, s); f(); C.restore(); };
const blob = (P, fill, w = 7) => shape(P, fill, w, { reg: 1, keep: 1 });
function edge(P, w, color) { const Q = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14)); for (let j = 0; j < n; j++) Q.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]); } Q.push(P[P.length - 1]); brush(Q, w, { raw: 1, flat: 1, color }); }
function poly(P, fill, w = 7) { if (fill) { trace(P); C.fillStyle = fill; C.fill(); } if (w) edge([...P, P[0]], w); }
function box(x, y, w, h, fill = 'white', lw = 7, r = 10) { const a = x - w / 2, b = y - h / 2, c = x + w / 2, d = y + h / 2; C.fillStyle = fill; C.beginPath(); C.roundRect(a, b, w, h, r); C.fill(); if (lw) { const q = r * .3; edge([[a + r, b], [c - r, b], [c - q, b + q], [c, b + r], [c, d - r], [c - q, d - q], [c - r, d], [a + r, d], [a + q, d - q], [a, d - r], [a, b + r], [a + q, b + q], [a + r, b]], lw); } }
const ln = (x1, y1, x2, y2, w = 6, color) => brush([[x1, y1], [(x1 + x2) / 2 + 1, (y1 + y2) / 2 + 1], [x2, y2]], w, { flat: 1, color });
const curve = (P, w = 6, color) => brush(P, w, { color, flat: 1 });
const star = (x, y, r, fill = YEL, w = 7) => { const P = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; P.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } poly(P, fill, w); };

const BLUE = '#3D83F7', TEAL = '#2DD4EE', PINK = '#E44AD4', GREEN = '#4ADE80', ORANGE = '#FBAB2C';
const seg = (k, a, b) => ease(clamp((k - a) / (b - a)));

const D = {
  quote(k) { at(150, 150, 1, -.07, () => { box(0, 0, 176, 226, 'white', 8, 8); box(0, -84, 176, 44, YEL, 7, 8); ln(-62, -84, 10, -84, 9);
      [-36, 0, 36].forEach((y, i) => { ln(-62, y, 62, y, 5, GREY); const q = seg(k, .05 + i * .16, .26 + i * .16); if (q > .04) { ln(-62, y, -62 + 72 * q, y, 9); if (q > .9) ln(34, y, 62, y, 9); } });
      ln(-66, 62, 66, 62, 5); if (k > .6) ln(14, 86, 62, 86, 12); });
    const t = back(clamp((k - .62) / .3)); if (k > .62) at(222, 212, t, .2, () => { oval(0, 0, 42, 42, YEL, 7, { reg: 1 }); curve([[-18, 2], [-4, 16], [20, -15]], 11); }); },
  star(k) { at(150, 132, 1, .06, () => { blob([[-116, -78], [0, -88], [116, -78], [126, 0], [112, 66], [10, 76], [-30, 118], [-38, 76], [-112, 66], [-126, 0]], 'white', 8);
      [-66, 0, 66].forEach((x, i) => { const q = clamp((k - .08 - i * .22) / .3); star(x, -8, 34 * (q > 0 && q < 1 ? .7 + .3 * back(q) : 1), q > 0 ? YEL : 'white', 7); }); ln(-70, 44, 30, 44, 6); }); },
  house(k) { const h = 8 + 74 * back(clamp((k - .05) / .7)), o = 34 - h * .42; at(150, 150 + o, 1, -.03, () => { // a flat plan that stands up into a home
      poly([[0, 66 + 34], [-124, 34], [-124, 34 - h], [0, 100 - h]], 'white', 8); poly([[0, 100], [124, 34], [124, 34 - h], [0, 100 - h]], GREY, 8);
      C.save(); C.translate(0, 64 - h); poly([[-124, -30], [0, -98], [124, -30], [0, 36]], YEL, 8); ln(-62, -64, 62, 3, 7); ln(28, -14, 72, -40, 7); box(-34, -30, 44, 24, 'white', 5, 5); C.restore();
      if (h > 56) { poly([[-84, 56], [-84, 10], [-50, 28], [-50, 74]], INK, 4); poly([[44, 34], [92, 9], [92, 36], [44, 61]], 'white', 6); } }); },
  video(k) { const q = back(clamp((k - .35) / .45)); // one film, three cuts
    if (q > .03) for (const d of [-1, 1]) at(150 + d * 58 * q, 156, .8, d * .24 * q, () => { box(0, 0, 150, 226, INK, 8, 20); box(0, -4, 124, 186, d < 0 ? TEAL : PINK, 0, 10); });
    at(150, 150, 1 - .1 * q, .07 * (1 - k), () => { box(0, 0, 158, 240, INK, 8, 22); box(0, -6, 132, 196, YEL, 0, 10); blob([[-66, 92], [-66, 40], [-30, 10], [4, 44], [34, 22], [66, 54], [66, 92]], 'white', 6); oval(0, -22, 40, 40, 'white', 7);
      if (k < .2) poly([[-12, -44], [-12, 0], [24, -22]], INK, 3); else curve([[-18, -22], [-5, -7], [20, -38]], 11); ln(-52, 74, 52, 74, 5, INK); if (k > .05) ln(-52, 74, -52 + 104 * k, 74, 12, PINK); }); },
  chat(k) { at(146, 138, 1, -.05, () => { blob([[-116, -70], [0, -80], [112, -70], [120, 0], [106, 58], [-20, 64], [-64, 108], [-66, 60], [-112, 52], [-122, -6]], k > .3 ? 'white' : YEL, 8);
      if (k <= .3) for (const x of [-52, 0, 52]) dot(x, -8 + (BOIL === ((x + 52) / 52) ? -8 : 0), 13);
      else { ln(-82, -36, -82 + 160 * seg(k, .3, .55), -36, 10); if (k > .5) ln(-82, -4, -82 + 104 * seg(k, .5, .7), -4, 10); for (const d of [0, 24]) if (k > .72 + d / 200) curve([[34 + d, 24], [46 + d, 38], [70 + d, 8]], 10, BLUE); } }); },
  bell(k) { const r = k > 0 && k < 1 ? Math.sin(k * 24) * .42 * (1 - k) : 0; at(150, 52, 1, r, () => { oval(0, 196, 22, 20, INK, 5, { keep: 1 }); blob([[0, 10], [44, 24], [66, 74], [74, 138], [104, 176], [0, 186], [-104, 176], [-74, 138], [-66, 74], [-44, 24]], YEL, 9); ln(-70, 144, 70, 144, 6); oval(0, 4, 14, 12, 'white', 6); });
    if (k > .1) for (const d of [-1, 1]) { curve([[150 + d * 104, 62], [150 + d * 124, 92], [150 + d * 122, 128]], 8); }
    if (k > .6) at(214, 88, back(clamp((k - .6) / .3)), .1, () => { oval(0, 0, 34, 34, 'white', 7); curve([[-14, 2], [-3, 13], [16, -12]], 9); }); },
  site(k) { at(150, 150, 1, .04, () => { box(0, 0, 252, 196, GREY, 8, 12);
      curve([[-118, -50], [-70, -38], [-62, 10]], 5); curve([[-118, -20], [-88, -14], [-82, 18]], 5); ln(-120, -56, -50, 20, 5); ln(-10, -10, 96, -10, 9); ln(-10, 20, 60, 20, 9); ln(-10, 50, 84, 50, 9);
      const x = -126 + 252 * seg(k, .08, .8); if (k > .08) { C.save(); C.beginPath(); C.rect(-130, -98, x + 130, 200); C.clip(); box(0, 0, 252, 196, 'white', 8, 12); box(-56, 22, 112, 112, TEAL, 6, 8); blob([[-110, 74], [-84, 28], [-54, 52], [-30, 22], [-4, 74]], YEL, 5); ln(18, -14, 104, -14, 14); ln(18, 16, 88, 16, 7); box(52, 54, 72, 32, YEL, 6, 7); C.restore(); if (k < .8) ln(x, -92, x, 92, 12, YEL); }
      box(0, -76, 252, 44, 'white', 8, 12); for (const [q, c] of [[-102, k > .8 ? PINK : 'white'], [-76, k > .8 ? YEL : 'white'], [-50, k > .8 ? GREEN : 'white']]) oval(q, -76, 9, 9, c, 5, { reg: 1 }); }); },
  posts(k) { at(150, 156, 1, -.04, () => { box(0, 0, 232, 204, 'white', 8, 12); box(0, -80, 232, 46, YEL, 8, 10); ln(-62, -118, -62, -84, 11); ln(62, -118, 62, -84, 11);
      const c = [BLUE, PINK, TEAL, ORANGE, GREEN, YEL]; for (let i = 0; i < 6; i++) { const x = -70 + (i % 3) * 70, y = -18 + (i > 2 ? 66 : 0), q = clamp((k - .06 - i * .12) / .22); box(x, y, 50, 46, 'white', 5, 7); if (q > .05) box(x, y, 50 * Math.min(1.12, back(q)), 46 * Math.min(1.12, back(q)), c[i], 6, 7); } }); },
  camera() { at(150, 158, 1, -.05, () => { box(-34, -84, 84, 44, GREY, 7, 8); box(0, 0, 240, 150, 'white', 8, 18); box(0, -34, 240, 34, INK, 4, 4); oval(0, 6, 60, 60, YEL, 8, { reg: 1 }); oval(0, 6, 34, 34, INK, 5, { keep: 1 }); oval(-11, -6, 9, 9, 'white', 0); box(88, -56, 34, 20, YEL, 5, 5); }); },
  bird() { at(150, 146, 1, 0, () => { ln(-120, 100, 126, 88, 11); blob([[-60, -44], [-20, -78], [30, -66], [52, -20], [92, 14], [136, 24], [84, 56], [20, 74], [-44, 52], [-70, 4]], 'white', 8); blob([[-6, -8], [40, 0], [78, 34], [24, 48], [-10, 28]], YEL, 7); poly([[-62, -34], [-108, -20], [-64, -8]], YEL, 6); dot(-24, -36, 8); ln(4, 72, 2, 96, 7); ln(32, 70, 34, 94, 7); }); },
  ball() { oval(150, 150, 104, 104, 'white', 9); const P = []; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; P.push([150 + Math.cos(a) * 40, 150 + Math.sin(a) * 40]); ln(150 + Math.cos(a) * 40, 150 + Math.sin(a) * 40, 150 + Math.cos(a) * 74, 150 + Math.sin(a) * 74, 7); const o = []; for (const [d, r] of [[-.33, 97], [-.22, 80], [0, 68], [.22, 80], [.33, 97]]) o.push([150 + Math.cos(a + d) * r, 150 + Math.sin(a + d) * r]); poly(o, INK, 3); } poly(P, YEL, 7); },
  beach() { at(150, 150, 1, 0, () => { oval(66, -72, 34, 34, YEL, 7, { reg: 1 }); poly([[-120, 96], [120, 96], [84, 62], [-88, 62]], GREY, 7); at(-14, 66, 1, -.18, () => { ln(0, 0, 0, -112, 9); blob([[-104, -92], [-78, -140], [0, -168], [78, -140], [104, -92], [52, -104], [0, -92], [-52, -104]], 'white', 8); blob([[-34, -99], [-26, -146], [0, -166], [26, -146], [34, -99], [0, -92]], YEL, 6); }); curve([[52, 28], [72, 18], [92, 28], [112, 18], [128, 26]], 7, INK); }); },
  music() { at(150, 154, 1, 0, () => { curve([[-88, 22], [-92, -50], [-48, -100], [0, -108], [48, -100], [92, -50], [88, 22]], 20); for (const q of [-1, 1]) { box(q * 88, 46, 54, 92, YEL, 8, 20); } curve([[-18, 40], [-18, -20], [30, -34], [30, 26]], 8); dot(-30, 42, 14); dot(18, 28, 14); }); },
  pen() { at(150, 158, 1, 0, () => { poly([[-122, -34], [-8, -10], [-8, 92], [-122, 66]], 'white', 8); poly([[122, -34], [8, -10], [8, 92], [122, 66]], 'white', 8); ln(0, -8, 0, 94, 9); for (const y of [0, 22, 44]) { ln(-100, y - 12, -32, y + 2, 5); } ln(32, 24, 78, 14, 5); at(66, -26, 1, .6, () => { box(0, -40, 28, 104, YEL, 7, 6); poly([[-14, 12], [14, 12], [0, 44]], 'white', 6); dot(0, 36, 5); }); star(-62, -78, 22); }); },
  book() { at(150, 150, 1, -.08, () => { box(8, 6, 164, 222, GREY, 8, 8); box(-4, -4, 164, 222, YEL, 8, 8); ln(-62, -110, -62, 102, 7); oval(12, -26, 38, 38, 'white', 7); curve([[-6, -26], [6, -14], [30, -40]], 7); ln(-24, 46, 50, 46, 9); ln(-10, 70, 36, 70, 6); }); },
  calm() { at(150, 150, 1, .07, () => { box(-8, 6, 164, 222, GREY, 8, 8); box(4, -4, 164, 222, 'white', 8, 8); ln(-54, -110, -54, 102, 7); oval(20, -26, 42, 42, YEL, 7, { reg: 1 }); dot(6, -34, 5); dot(34, -34, 5); curve([[2, -16], [20, -4], [38, -16]], 7); ln(-16, 46, 58, 46, 9); ln(-2, 70, 44, 70, 6); }); },
  calc() { at(150, 150, 1, -.06, () => { box(0, 0, 168, 228, 'white', 8, 16); box(0, -70, 128, 50, YEL, 7, 8); ln(10, -70, 48, -70, 9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) box(-44 + c * 44, -14 + r * 42, 30, 28, r === 2 && c === 2 ? INK : GREY, 5, 6); }); },
  cake() { at(150, 156, 1, 0, () => { box(0, 46, 210, 84, 'white', 8, 12); blob([[-106, 6], [-60, -4], [0, 2], [60, -4], [106, 6], [102, 34], [70, 26], [46, 46], [14, 28], [-18, 44], [-50, 28], [-78, 42], [-102, 30]], YEL, 7); for (const x of [-52, 0, 52]) { box(x, -34, 18, 62, 'white', 6, 5); blob([[x, -104 - (BOIL % 2) * 4], [x + 13, -80], [x, -68], [x - 13, -80]], YEL, 5); } }); },
};

const tint = document.createElement('canvas');
// fx (only while an icon is doing its job): { k: how done, z: size, r: tilt, t: 0..1 burst }
function draw(cv, key, boil, fx) {
  const g = cv.getContext('2d'), w = cv.width, h = cv.height, k = w / 300;
  tint.width = w; tint.height = h; const keep = [C, BOIL, SEED];
  C = tint.getContext('2d'); BOIL = boil; SEED = 40; C.save(); C.scale(k, k);
  if (cv.dataset.in) { const z = +cv.dataset.in * (fx ? fx.z : 1); C.translate(150, 150); C.rotate(fx ? fx.r : 0); C.scale(z, z); C.translate(-150, -150); }
  D[key](fx ? fx.k : 0); C.restore(); [C, BOIL, SEED] = keep;
  // paper edge, stamped round a circle; kept while the shape is at rest
  let rim = !fx && cv._rim;
  if (!rim) { rim = fx && cv._fx || document.createElement('canvas'); rim.width = w; rim.height = h; const q = rim.getContext('2d'), r = (cv.dataset.in ? 7 : 9) * k; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; q.drawImage(tint, Math.cos(a) * r, Math.sin(a) * r); } q.globalCompositeOperation = 'source-in'; q.fillStyle = PAPER; q.fillRect(0, 0, w, h); if (fx) cv._fx = rim; else cv._rim = rim; }
  g.clearRect(0, 0, w, h);
  if (fx && fx.t > 0 && fx.t < 1) { const t = 1 - Math.pow(1 - fx.t, 3), m = w / 2; g.strokeStyle = BLUE; g.globalAlpha = 1 - t; g.lineWidth = 26 * k * (1 - t) + .1; g.beginPath(); g.arc(m, m, (40 + 92 * t) * k, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  g.drawImage(rim, 0, 0); g.drawImage(tint, 0, 0);
  if (fx && fx.t > 0 && fx.t < 1) { const t = 1 - Math.pow(1 - fx.t, 3), m = w / 2, c = [BLUE, PINK, TEAL, YEL, GREEN, ORANGE];
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .2, r = (74 + (i % 2 ? 66 : 50) * t) * k, q = (i % 2 ? 7 : 10) * k * (1 - fx.t * fx.t), x = m + Math.cos(a) * r, y = m + Math.sin(a) * r; g.fillStyle = c[i % 6]; if (i % 2) { g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); } else { g.fillRect(x - q, y - q / 3, q * 2, q / 1.5); g.fillRect(x - q / 3, y - q, q / 1.5, q * 2); } } }
}
window.Stickers = { draw, keys: Object.keys(D) };
})();
