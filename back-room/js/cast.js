// The back-room cast. Every character is drawn here with ink.js: black ink, white, ONE yellow, one grey.
// Cast.draw(canvas, key, mood, boil)  mood: 'before' (the boring job is winning) | 'after' (chai time).
(() => {
'use strict';
const CX = 380, CY = 420, S = 1.28;

// ---------- drawing helpers ----------
const at = (x, y, s, r, f) => { C.save(); C.translate(x, y); C.rotate(r); C.scale(s, s); f(); C.restore(); };
const blob = (P, fill, w = 7) => shape(P, fill, w, { reg: 1, keep: 1 });
function edge(P, w, color) { const Q = []; for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14)); for (let j = 0; j < n; j++) Q.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]); } Q.push(P[P.length - 1]); brush(Q, w, { raw: 1, flat: 1, color }); }
function poly(P, fill, w = 7) { if (fill) { trace(P); C.fillStyle = fill; C.fill(); } if (w) edge([...P, P[0]], w); }
function box(x, y, w, h, fill = 'white', lw = 7, r = 10) { const a = x - w / 2, b = y - h / 2, c = x + w / 2, d = y + h / 2; r = Math.min(r, w / 2, h / 2); C.fillStyle = fill; C.beginPath(); C.roundRect(a, b, w, h, r); C.fill(); if (lw) { const q = r * .3; edge([[a + r, b], [c - r, b], [c - q, b + q], [c, b + r], [c, d - r], [c - q, d - q], [c - r, d], [a + r, d], [a + q, d - q], [a, d - r], [a, b + r], [a + q, b + q], [a + r, b]], lw); } }
const ln = (x1, y1, x2, y2, w = 6, color) => brush([[x1, y1], [(x1 + x2) / 2 + 1, (y1 + y2) / 2 + 1], [x2, y2]], w, { flat: 1, color });
const curve = (P, w = 6, color) => brush(P, w, { color });

// sleeve: ink outline starts a little way down so the shoulder melts into the body
function arm(P, fill = 'white', w = 52) {
  const Q = spline(P, false, 14), draw = (R, lw, col) => { C.strokeStyle = col; C.lineWidth = lw; C.beginPath(); C.moveTo(...R[0]); for (const p of R) C.lineTo(...p); C.stroke(); };
  C.lineCap = C.lineJoin = 'round';
  const cut = Q.slice(Math.floor(Q.length * .16));
  draw(cut, w + 13, fill === INK ? PAPER : INK); if (fill === INK) draw(Q, w + 4, INK);
  draw(Q, w, fill);
}
// hand(x,y): a mitten with a thumb. side = which way the thumb points
function hand(x, y, side = 1, r = 27) { oval(x - side * r * .8, y - r * .55, r * .42, r * .55, 'white', 5); oval(x, y, r, r * 1.02, 'white', 6); }
// fingers wrapped over an edge or a handle
function grip(x, y, side = 1) { oval(x, y, 27, 27, 'white', 6); for (const q of [-9, 6]) curve([[x - side * 24, y + q], [x - side * 8, y + q + 2], [x + side * 4, y + q]], 4); }
function openHand(x, y, r = 0) { at(x, y, 1, r, () => { for (const [a, l] of [[-.62, 62], [-.21, 72], [.2, 71], [.6, 58]]) { C.save(); C.rotate(a); limb([[0, -10], [0, -l]], 17, 'white'); C.restore(); } C.save(); C.rotate(-1.45); limb([[0, -8], [0, -54]], 17, 'white'); C.restore(); oval(0, 0, 31, 32, 'white', 6); }); }

// ---------- shared props ----------
function chai(x, y, s = 1) { at(x, y, s, 0, () => { SEED = 6120; curve([[30, -26], [60, -18], [58, 8], [26, 16]], 15); curve([[30, -26], [58, -17], [56, 6], [28, 14]], 5, PAPER);
  poly([[-36, -44], [36, -44], [27, 34], [-27, 34]], 'white', 7); poly([[-32, -18], [32, -18], [29, 6], [-29, 6]], YEL, 4);
  for (const q of [-14, 14]) { curve([[q, -58], [q + 9, -72], [q - 4, -86], [q + 4, -98]], 13, INK); curve([[q, -59], [q + 9, -72], [q - 4, -86], [q + 4, -96]], 5, PAPER); } }); }
function ring(x, y, r, a) { for (const [k, d] of [[1, 0], [1.34, 1]]) { const P = []; for (let i = 0; i < 6; i++) { const t = a - .55 + i * .22; P.push([x + Math.cos(t) * r * k, y + Math.sin(t) * r * k]); } curve(P, 11 - d * 2); } }
const DIG = { 9: [[[18, 10], [6, 16], [2, 6], [10, 0], [18, 6], [17, 20], [10, 30]]], '+': [[[2, 15], [20, 15]], [[11, 6], [11, 24]]] };
function badge(x, y, s = 1) { at(x, y, s, -.08, () => { SEED = 6210; box(0, 0, 100, 60, YEL, 6, 28); let o = -37; for (const c of ['9', '9', '+']) { for (const st of DIG[c]) brush(st.map(p => [p[0] + o, p[1] - 15]), 6, { flat: 1, j: .4 }); o += 26; } }); }
// ringing mobile, buzzing on the spot
function phone(x, y, s = 1, r = .2, count = 1) { at(x, y, s, r + (BOIL % 2 ? .05 : -.05), () => { SEED = 6300; box(0, 0, 82, 134, INK, 6, 16); box(0, -4, 60, 92, 'white', 0, 5);
  // a handset on the screen
  curve([[-16, -22], [-14, 6], [2, 20], [18, 18]], 11); dot(-15, -24, 9); dot(18, 16, 9); ln(-9, 52, 9, 52, 5, PAPER); });
  SEED = 6310; ring(x, y, 82 * s, Math.PI * 1.08); ring(x, y, 82 * s, -.1); if (count) badge(x + 26 * s, y - 80 * s, s); }
function drop(x, y, s = 1) { at(x, y + (BOIL % 3) * 5, s, 0, () => { blob([[0, -22], [10, -2], [11, 10], [0, 18], [-11, 10], [-10, -2]], 'white', 5); }); }
function stress(x, y, s = 1) { at(x, y, s, 0, () => { SEED = 6320; const P = []; for (let i = 0; i < 22; i++) { const a = i * 2.3, q = 14 + 34 * rnd(i + 4); P.push([Math.cos(a) * q * 1.35 + (i - 11) * 1.6, Math.sin(a) * q * .62]); } curve(P, 7); }); }
function spark(x, y, s = 20, fill = YEL) { SEED = 6330; blob([[x, y - s * 1.3], [x + s * .26, y - s * .26], [x + s, y], [x + s * .26, y + s * .26], [x, y + s * 1.3], [x - s * .26, y + s * .26], [x - s, y], [x - s * .26, y - s * .26]], fill, 4); }
function sheet(x, y, w, h, r = 0, n = 3, fill = 'white') { at(x, y, 1, r, () => { box(0, 0, w, h, fill, 6, 5); for (let i = 0; i < n; i++) ln(-w * .32, -h * .26 + i * h * .23, i === n - 1 ? w * .05 : w * .32, -h * .26 + i * h * .23, 5); }); }
// a leaning tower of files, bottom-centre at x,y
function stack(x, y, w, n, lean = 0, h = 30, seed = 1) { SEED = 6500 + seed * 40; for (let i = 0; i < n; i++) { const dx = lean * i * i / n + (rnd(i + seed) - .5) * 22, yy = y - i * h - h / 2, c = i % 4 === 2 ? GREY : i % 7 === 4 ? YEL : 'white';
  at(x + dx, yy, 1, (rnd(i * 3 + seed) - .5) * .09 + lean * .002, () => { box(0, 0, w, h + 3, c, 5, 5); ln(-w * .36, 2, -w * .08, 2, 4); }); } }
function flying(L) { for (const [x, y, r, s] of L) { SEED = 6600 + x; sheet(x, y, 62 * (s || 1), 78 * (s || 1), r, 3); ln(x - 34, y + 62, x - 14, y + 48, 6); } }

// ---------- faces ----------
const who = (p, st, x = CX, y = CY, s = S) => person({ ...p, x, y, s }, st);
const BEF = { eye: 'wide', mouth: 'wobble', brow: 1, lift: 3, py: .3 }, AFT = { eye: 'happy', mouth: 'laugh', lift: 7 };
// eye bags, sweat drops and a storm over the head
function tired(x = CX, y = CY, s = S, o = {}) { at(x, y, s, 0, () => { SEED = 6700; const ex = o.ex || 27; if (!o.glasses) for (const q of [-1, 1]) curve([[q * ex - 14, -103], [q * ex, -99], [q * ex + 14, -103]], 4); drop(96, -168, 1.05); drop(-102, -130, .8); if (o.storm !== 0) stress(o.sx ?? 0, o.sy ?? -300, .9); }); }
function blush(x = CX, y = CY, s = S) { at(x, y, s, 0, () => { SEED = 6710; for (const q of [-1, 1]) for (const d of [-7, 4]) ln(q * 52 + d, -88, q * 52 + d + 6, -101, 4); }); }
const stache = (x = CX, y = CY, s = S) => at(x, y, s, 0, () => { SEED = 6720; blob([[0, -76], [18, -82], [40, -72], [46, -62], [24, -66], [0, -66], [-24, -66], [-46, -62], [-40, -72], [-18, -82]], INK, 3); });
function collar(fill = 'white') { SEED = 6730; for (const q of [-1, 1]) poly([[CX, 420], [CX + q * 46, 392], [CX + q * 62, 430], [CX + q * 26, 454]], fill, 6); }
function buttons(n = 3, y = 480) { SEED = 6735; ln(CX, 440, CX, 760, 5); for (let i = 0; i < n; i++) dot(CX + 16, y + i * 66, 7); }

// ---------- the trades ----------
const R = [262, 520], L = [498, 520]; // shoulders: R is screen-left, L screen-right
const T = {};

T.hotel = m => { const b = m === 'before';
  who({ seed: 3100, hair: 'bald', top: 'black', nose: 30, browW: 9 }, b ? { ...BEF } : { ...AFT, mouth: 'smile' });
  SEED = 70; poly([[334, 398], [380, 470], [426, 398]], 'white', 5); blob([[380, 418], [330, 394], [328, 440]], YEL, 6); blob([[380, 418], [430, 394], [432, 440]], YEL, 6); oval(380, 418, 13, 14, YEL, 5, { reg: 1 });
  stache();
  if (b) { tired(); arm([R, [178, 590], [148, 470], [190, 356]], INK); arm([L, [590, 610], [520, 650]], INK); } else { arm([R, [180, 610], [196, 560]], INK); blush(); }
  // front desk
  SEED = 71; box(380, 718, 724, 112, 'white', 8, 8); box(380, 660, 744, 30, GREY, 7, 8); ln(60, 726, 700, 726, 5);
  SEED = 72; at(572, 628, 1, b ? -.06 : 0, () => { blob([[-74, 16], [-64, -28], [-34, -56], [0, -64], [34, -56], [64, -28], [74, 16]], YEL, 7); box(0, 20, 180, 18, INK, 4, 8); box(0, -74, 30, 22, INK, 4, 9); curve([[-44, -12], [-34, -34], [-14, -46]], 7, PAPER); });
  if (b) { // receiver jammed to the ear, the other line ringing
    SEED = 73; at(196, 312, 1, .5, () => { curve([[0, -66], [-28, -30], [-28, 30], [0, 66]], 34); box(14, -68, 56, 44, INK, 4, 18); box(14, 68, 56, 44, INK, 4, 18); }); grip(186, 350, -1);
    curve([[214, 376], [150, 420], [210, 460], [130, 490], [150, 560], [96, 620]], 7); phone(636, 270, .9, .25); sheet(232, 640, 140, 90, -.14, 2); sheet(250, 622, 140, 80, .1, 2); grip(520, 652, 1); }
  else { chai(196, 516); grip(200, 560, -1); SEED = 74; for (const q of [[632, 250, 22], [160, 250, 15], [668, 340, 12]]) spark(...q); }
};

T.export = m => { const b = m === 'before', y = 392;
  who({ seed: 4100, hair: 'bun', top: 'black', glasses: 1, ex: 30, nose: 22 }, b ? { ...BEF } : { ...AFT, mouth: 'smile' }, CX, y);
  SEED = 80; poly([[330, 372], [380, 440], [430, 372], [406, 366], [380, 392], [354, 366]], 'white', 6); for (let i = 0; i < 9; i++) { const a = .25 + i * .33; oval(380 + Math.cos(a) * 62, 384 + Math.sin(a) * 62, 10, 10, YEL, 4, { reg: 1 }); }
  if (b) tired(CX, y, S, { glasses: 1, sx: 108, sy: -266 }); else blush(CX, y);
  if (!b) arm([R, [178, 560], [166, 450]], INK); else { arm([R, [150, 520], [146, 410]], INK); arm([L, [612, 520], [606, 420]], INK); }
  // the shipping container
  SEED = 81; box(380, 668, 700, 224, GREY, 9, 6); box(380, 570, 700, 30, 'white', 7, 5); for (let x = 90; x < 700; x += 62) box(x, 676, 24, 150, 'white', 4, 8);
  for (const x of [52, 708]) for (const yy of [574, 758]) box(x, yy, 46, 36, INK, 4, 4);
  const stamp = (x, yy, r, s = 1) => at(x, yy, s, r, () => { SEED = 82 + x; box(0, 0, 148, 96, YEL, 8, 14); box(0, 0, 122, 70, YEL, 4, 6); ln(-44, -14, 44, -14, 11); ln(-44, 13, 6, 13, 7); curve([[18, 14], [27, 22], [44, 4]], 7); });
  stamp(232, 672, -.25); stamp(530, 690, .3, .82);
  if (b) { stack(592, 556, 116, 4, 8, 24, 2); phone(146, 300, .86, -.3); SEED = 83; at(606, 392, 1, .25, () => { box(0, 66, 104, 40, YEL, 7, 8); box(0, 24, 30, 66, GREY, 6, 6); oval(0, -40, 32, 28, INK, 6, { keep: 1 }); }); grip(604, 398, 1); grip(160, 410, -1); flying([[640, 200, .35], [150, 120, -.4, .8]]); }
  else { chai(166, 410); grip(168, 454, -1); SEED = 84; sheet(560, 512, 110, 96, .08, 2); oval(584, 530, 24, 24, YEL, 5, { reg: 1 }); curve([[574, 530], [582, 538], [596, 522]], 6);
    // a little cargo ship sailing off: the shipment left
    at(640, 250, 1, .02, () => { SEED = 85; box(-28, -20, 42, 34, YEL, 5, 3); box(18, -20, 42, 34, 'white', 5, 3); poly([[-70, -2], [72, -2], [50, 36], [-50, 36]], INK, 5); curve([[-84, 48], [-56, 40], [-28, 50], [0, 40], [28, 50], [56, 40], [84, 48]], 9); }); spark(128, 220, 18); }
};

T.logistics = m => { const b = m === 'before';
  who({ seed: 5050, hair: 'curly', top: 'white', nose: 30, jaw: 1.1, browW: 10 }, b ? { ...BEF, mouth: 'flat', open: .55 } : { ...AFT });
  if (b) { arm([R, [156, 540], [174, 396], [206, 342]]); arm([L, [596, 556], [578, 600]]); } else arm([R, [170, 570], [150, 456]]);
  SEED = 90; collar(); buttons(1, 484); for (const q of [-1, 1]) poly([[380 + q * 54, 408], [380 + q * 82, 426], [380 + q * 88, 760], [380 + q * 42, 760]], GREY, 7); box(318, 540, 34, 40, 'white', 5, 5); ln(318, 506, 318, 540, 9);
  stache();
  if (b) tired(CX, CY, S, { storm: 0 }); else blush();
  // the little truck
  at(b ? 396 : 420, b ? 650 : 646, 1, b ? -.04 : 0, () => { SEED = 91; box(-90, -20, 300, 156, 'white', 9, 10); poly([[68, -54], [168, -54], [214, 6], [224, 58], [68, 58]], YEL, 9); poly([[92, -34], [156, -34], [188, 8], [92, 8]], 'white', 6); box(-22, 66, 500, 26, INK, 4, 10);
    for (const x of [-180, -80, 146]) { oval(x, 84, 44, 44, INK, 6, { keep: 1 }); oval(x, 84, 16, 16, 'white', 4); }
    box(-90, -34, 92, 66, GREY, 6, 6); ln(-90, -66, -90, -2, 9); box(216, 30, 18, 22, 'white', 4, 5);
    if (!b) for (const [x, yy, w] of [[-300, -40, 46], [-318, 4, 62], [-296, 46, 42]]) { ln(x, yy, x + w, yy, 14); } });
  if (b) { SEED = 92; at(206, 300, 1, -.35, () => { box(0, 0, 66, 122, INK, 6, 14); }); grip(208, 344, -1); ring(206, 292, 76, Math.PI * 1.1); grip(574, 590, 1);
    // where is the truck? a lost map pin
    at(610, 236, 1, .12, () => { SEED = 93; blob([[0, 76], [-40, 24], [-58, -18], [-38, -60], [0, -74], [38, -60], [58, -18], [40, 24]], YEL, 8); curve([[-20, -28], [-14, -48], [8, -52], [22, -36], [14, -20], [0, -10], [0, 4]], 11); dot(0, 28, 9); }); ring(610, 232, 80, -.1); flying([[120, 180, -.3, .8]]); }
  else { chai(150, 414); grip(152, 458, -1); SEED = 94; spark(612, 230, 24); spark(656, 312, 13); spark(118, 250, 14); }
};

T.garment = m => { const b = m === 'before';
  who({ seed: 6000, hair: 'long', top: 'white', nose: 20 }, b ? { ...BEF } : { ...AFT, mouth: 'smile' });
  if (b) { arm([R, [140, 540], [168, 430]]); arm([L, [606, 590], [540, 640]]); } else { arm([R, [160, 560], [150, 470]]); arm([L, [590, 590], [582, 500]]); }
  // blouse
  SEED = 100; poly([[312, 410], [338, 400], [380, 450], [422, 400], [448, 410], [466, 760], [294, 760]], GREY, 7);
  if (b) tired(CX, CY, S); else blush();
  // tape measure round the neck
  const tape = P => { const Q = spline(P, false, 16); C.lineCap = 'butt'; C.lineJoin = 'round'; for (const [w, c] of [[45, INK], [33, YEL]]) { C.strokeStyle = c; C.lineWidth = w; C.beginPath(); C.moveTo(...Q[0]); Q.forEach(p => C.lineTo(...p)); C.stroke(); }
    let d = 0; for (let i = 1; i < Q.length; i++) { d += Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]); if (d > 24) { d = 0; const a = Math.atan2(Q[i][1] - Q[i - 1][1], Q[i][0] - Q[i - 1][0]) + Math.PI / 2; ln(Q[i][0] + Math.cos(a) * 16, Q[i][1] + Math.sin(a) * 16, Q[i][0] + Math.cos(a) * 2, Q[i][1] + Math.sin(a) * 2, 4); } } };
  SEED = 101; tape([[318, 382], [304, 440], [296, 520], [318, 600], [300, 690]]); tape([[442, 382], [456, 440], [466, 520], [442, 590], [462, 660]]);
  const shirt = (x, y, s, r, fill) => at(x, y, s, r, () => { SEED = 102 + x; curve([[0, -92], [0, -112], [16, -122], [24, -108], [14, -100]], 9); poly([[0, -96], [78, -54], [-78, -54]], 'white', 7);
    poly([[-42, -68], [-96, -44], [-118, 26], [-78, 38], [-64, 4], [-66, 110], [66, 110], [64, 4], [78, 38], [118, 26], [96, -44], [42, -68], [0, -40]], fill, 8); for (const q of [-1, 1]) poly([[0, -40], [q * 40, -70], [q * 46, -30]], 'white', 5); for (let i = 0; i < 3; i++) dot(0, -6 + i * 34, 6); });
  if (b) {
    // heap of shirts to finish
    shirt(118, 706, .95, -.35, 'white'); shirt(640, 704, 1, .3, YEL); shirt(268, 728, 1, .14, INK); shirt(492, 720, 1.05, -.18, 'white');
    grip(540, 642, 1); phone(628, 270, .86, .25); grip(172, 418, -1);
    // tangled tape end in the raised fist
    SEED = 103; tape([[174, 414], [120, 350], [176, 300], [112, 262], [150, 210]]); grip(174, 418, -1); }
  else { shirt(590, 570, 1.06, .04, YEL); grip(590, 462, 1); chai(150, 426); grip(152, 470, -1); SEED = 104; spark(622, 250, 24); spark(578, 330, 12); spark(146, 240, 17); }
};

const carton = (x, y, w, h, r = 0) => at(x, y, 1, r, () => { box(0, 0, w, h, 'white', 7, 6); box(0, -h / 2 + 13, w - 8, 22, GREY, 4, 3); box(0, -h / 2 + 24, w * .2, h * .38, YEL, 4, 2); ln(-w * .34, h * .28, -w * .08, h * .28, 5); ln(w * .2, h * .3, w * .2, h * .06, 6); ln(w * .2, h * .06, w * .12, h * .16, 6); ln(w * .2, h * .06, w * .28, h * .16, 6); });
const sack = (x, y, s, r = 0) => at(x, y, s, r, () => { SEED = 111 + x; blob([[-34, -92], [-12, -78], [12, -78], [34, -92], [22, -62], [72, -26], [94, 40], [78, 86], [0, 96], [-78, 86], [-94, 40], [-72, -26], [-22, -62]], 'white', 8); box(0, -64, 58, 16, INK, 3, 7); oval(0, 22, 42, 38, YEL, 6, { reg: 1 }); curve([[-20, 30], [0, 6], [20, 30]], 6); ln(0, 6, 0, 46, 6); });

T.wholesale = m => { const b = m === 'before';
  who({ seed: 2600, hair: 'bald', top: 'stripe', beard: 1, nose: 28 }, b ? { ...BEF, my: 6 } : { ...AFT, my: 6 });
  stache(CX, CY + 4);
  if (b) { tired(CX, CY, S, { sx: -40 }); arm([R, [160, 570], [170, 650]]); arm([L, [610, 520], [594, 392]]);
    SEED = 112; sack(112, 682, 1.06, -.1); sack(330, 720, .92, .06);
    carton(590, 700, 210, 124); carton(604, 580, 182, 116, .07); carton(590, 468, 168, 112, -.1); carton(618, 366, 140, 100, .13); carton(600, 270, 128, 90, -.18);
    grip(532, 398, -1); grip(188, 642, -1); phone(146, 280, .8, -.3); }
  else { arm([R, [166, 580], [158, 462]]); arm([L, [592, 560], [596, 580]]); SEED = 113; carton(610, 704, 190, 120); carton(610, 590, 170, 108); sack(140, 700, 1.05, -.04);
    grip(596, 542, 1); chai(158, 420); grip(160, 464, -1); blush(); spark(612, 290, 22); spark(150, 250, 16); }
};

function gear(x, y, r, rot, fill = GREY) { at(x, y, 1, rot, () => { const P = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; for (const [d, q] of [[-.26, .8], [-.17, 1], [.17, 1], [.26, .8]]) P.push([Math.cos(a + d) * r * q, Math.sin(a + d) * r * q]); } poly(P, fill, 8); oval(0, 0, r * .34, r * .34, 'white', 7); dot(0, 0, r * .1); }); }
function spanner(x, y, s, r, fill = 'white') { at(x, y, s, r, () => { const P = [[-22, -56], [-50, -74], [-56, -112], [-36, -138], [-20, -142], [-20, -104], [0, -92], [20, -104], [20, -142], [36, -138], [56, -112], [50, -74], [22, -56], [22, 92], [34, 112], [30, 138], [0, 150], [-30, 138], [-34, 112], [-22, 92]]; poly(P, fill, 9); oval(0, 118, 11, 11, INK, 3, { keep: 1 }); }); }

T.engineering = m => { const b = m === 'before';
  who({ seed: 5300, hair: 'bun', top: 'black', nose: 22 }, b ? { ...BEF } : { ...AFT });
  SEED = 120; for (const q of [-1, 1]) { poly([[380 + q * 52, 396], [380 + q * 94, 416], [380 + q * 112, 760], [380 + q * 40, 760], [380 + q * 32, 440]], YEL, 7); poly([[380 + q * 43, 596], [380 + q * 103, 592], [380 + q * 106, 630], [380 + q * 42, 634]], 'white', 5); }
  if (b) tired(CX, CY, S, { storm: 0 }); else blush();
  // hard hat
  SEED = 121; blob([[256, 196], [262, 118], [312, 66], [380, 50], [448, 66], [498, 118], [504, 196], [380, 178]], YEL, 9); curve([[356, 58], [352, 120], [354, 176]], 7); curve([[404, 58], [408, 120], [406, 176]], 7); blob([[222, 208], [300, 180], [380, 172], [460, 180], [538, 208], [530, 222], [380, 198], [230, 222]], YEL, 8);
  if (b) { arm([R, [150, 560], [190, 650]], INK); arm([L, [614, 560], [566, 650]], INK);
    gear(120, 250, 84, .2 + BOIL * .05, 'white'); gear(652, 334, 60, -.1 - BOIL * .07);
    gear(380, 692, 170, .12);
    grip(226, 626, -1); grip(534, 626, 1);
    SEED = 122; flying([[644, 170, .4, .9]]); for (const [x, yy, r] of [[210, 122, .5], [556, 92, -.4]]) at(x, yy, 1, r, () => { poly([[-18, -14], [0, -24], [18, -14], [18, 14], [0, 24], [-18, 14]], 'white', 6); oval(0, 0, 8, 8, INK, 3, { keep: 1 }); }); }
  else { arm([R, [166, 570], [154, 466]], INK); arm([L, [600, 570], [584, 520]], INK); SEED = 123; spanner(584, 466, 1, .24, GREY); grip(580, 528, 1); gear(380, 752, 84, .3); chai(154, 424); grip(156, 468, -1); spark(130, 244, 22); spark(622, 252, 16); }
};

T.ca = m => { const b = m === 'before';
  who({ seed: 7300, hair: 'slick', top: 'white', jaw: 1.12, nose: 32, glasses: 1, ex: 30, browW: 9 }, b ? { ...BEF } : { ...AFT, mouth: 'smile' });
  SEED = 130; collar(); blob([[364, 424], [396, 424], [388, 446], [408, 560], [380, 596], [352, 560], [372, 446]], YEL, 6);
  SEED = 131; box(300, 540, 60, 50, 'white', 5, 4); ln(290, 500, 290, 536, 8); ln(310, 508, 310, 536, 8);
  if (b) { tired(CX, CY, S, { glasses: 1, storm: 0 }); SEED = 132; curve([[300, 142], [292, 96], [322, 108]], 7); curve([[452, 138], [478, 98], [444, 100]], 7);
    arm([R, [210, 590], [272, 620]]); arm([L, [556, 590], [490, 620]]);
    stack(122, 764, 176, 17, 62, 30, 3); stack(636, 764, 176, 19, -54, 30, 5); stack(380, 772, 236, 5, 4, 28, 7);
    grip(274, 628, -1); grip(488, 628, 1); flying([[232, 112, -.5, .75], [540, 82, .4, .7]]); }
  else { arm([R, [166, 580], [154, 468]]); arm([L, [590, 600], [560, 610]]);
    SEED = 133; box(380, 730, 724, 90, 'white', 8, 6); box(380, 684, 744, 26, GREY, 6, 6);
    stack(640, 672, 150, 4, 0, 28, 9); at(520, 614, 1, -.1, () => { SEED = 134; box(0, 0, 100, 122, INK, 5, 10); box(0, -36, 76, 28, 'white', 0, 4); for (let i = 0; i < 9; i++) box(-26 + (i % 3) * 26, 2 + Math.floor(i / 3) * 24, 18, 15, i === 8 ? YEL : 'white', 0, 3); });
    grip(556, 632, 1); chai(154, 426); grip(156, 470, -1); blush(); spark(146, 250, 20); spark(624, 270, 24); }
};

function steth() { SEED = 140; for (const [w, c] of [[18, INK], [5, GREY]]) { curve([[330, 394], [306, 440], [304, 506], [332, 548], [362, 508], [360, 450], [430, 394]], w, c); curve([[332, 548], [344, 610], [400, 628], [452, 596]], w, c); } oval(462, 586, 34, 34, GREY, 9); oval(462, 586, 15, 15, 'white', 5); dot(330, 394, 12); dot(430, 394, 12); }
T.clinic = m => { const b = m === 'before';
  who({ seed: 8100, hair: 'bob', top: 'white', nose: 20 }, b ? { ...BEF } : { ...AFT, mouth: 'smile' });
  SEED = 141; poly([[336, 396], [380, 520], [424, 396]], GREY, 6); for (const q of [-1, 1]) poly([[380 + q * 44, 392], [380 + q * 96, 430], [380 + q * 66, 462], [380 + q * 88, 476], [380, 560]], 'white', 7); ln(380, 560, 380, 760, 6); box(292, 640, 76, 64, 'white', 6, 6); ln(280, 610, 280, 648, 9, YEL); ln(304, 604, 304, 648, 9);
  steth();
  if (b) { tired(CX, CY, S); arm([R, [164, 530], [178, 396], [210, 340]]); arm([L, [600, 580], [562, 640]]);
    SEED = 142; at(206, 302, 1, -.32, () => box(0, 0, 66, 118, INK, 6, 14)); grip(210, 346, -1); ring(206, 292, 74, Math.PI * 1.1); phone(640, 280, .8, .25);
    stack(636, 764, 152, 6, -12, 28, 11); stack(126, 764, 150, 4, 8, 28, 12); grip(566, 644, 1); sheet(520, 690, 112, 130, -.12, 3); grip(566, 648, 1); }
  else { arm([R, [166, 570], [156, 466]]); arm([L, [586, 570], [592, 660], [520, 668]]); blush(); chai(156, 424); grip(158, 468, -1); SEED = 143; for (const [x, yy, s] of [[622, 250, 1.3], [666, 340, .75]]) at(x, yy, s, .12, () => blob([[0, 40], [-44, 0], [-38, -34], [-12, -36], [0, -16], [12, -36], [38, -34], [44, 0]], YEL, 7)); spark(146, 246, 18); }
};

function house(x, y, s) { at(x, y, s, 0, () => { SEED = 151; box(34, -68, 30, 52, INK, 5, 3); box(0, 18, 128, 96, 'white', 8, 4); poly([[-86, -22], [0, -92], [86, -22]], YEL, 8); box(-24, 40, 34, 52, INK, 4, 3); box(30, 16, 34, 32, GREY, 5, 2); ln(30, 0, 30, 32, 4); }); }
function key(x, y, r, s = 1, fill = 'white') { at(x, y, s, r, () => { poly([[-9, 20], [9, 20], [9, 62], [26, 62], [26, 78], [9, 78], [9, 88], [24, 88], [24, 104], [-9, 104]], fill, 6); oval(0, 0, 30, 30, fill, 7, { reg: 1 }); oval(0, -6, 9, 9, INK, 3, { keep: 1 }); }); }
function keyring(x, y, s, swing) { SEED = 152; key(x - 18 * s, y + 40 * s, .34 + swing, s, YEL); key(x + 22 * s, y + 38 * s, -.3 + swing, s, 'white'); for (const [w, c] of [[17, INK], [6, GREY]]) { const P = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU; P.push([x + Math.cos(a) * 30 * s, y + Math.sin(a) * 30 * s]); } curve(P, w, c); } }
T.property = m => { const b = m === 'before';
  who({ seed: 2400, hair: 'slick', top: 'white', jaw: 1.08, nose: 26 }, b ? { ...BEF, mouth: 'flat', open: .6 } : { ...AFT });
  SEED = 150; for (const q of [-1, 1]) poly([[380 + q * 30, 398], [380 + q * 120, 440], [380 + q * 172, 600], [380 + q * 180, 760], [380 + q * 8, 760], [380 + q * 8, 560]], GREY, 7); collar(); dot(380, 610, 8); dot(380, 676, 8);
  stache(); // neat moustache
  if (b) { tired(CX, CY, S); arm([R, [160, 540], [176, 398], [210, 346]], GREY); arm([L, [604, 540], [584, 398], [550, 346]], GREY);
    SEED = 153; for (const q of [-1, 1]) { at(380 + q * 174, 302, 1, q * .32, () => box(0, 0, 66, 118, INK, 6, 14)); ring(380 + q * 174, 292, 74, q < 0 ? Math.PI * 1.1 : -.1); } grip(210, 350, -1); grip(550, 350, 1);
    house(636, 690, 1.05); keyring(122, 636, .9, .5); badge(132, 186, 1.05); }
  else { arm([R, [166, 580], [160, 476]], GREY); arm([L, [594, 540], [592, 430]], GREY); blush(); keyring(598, 438, 1.12, -.05 + (BOIL % 2) * .04); grip(592, 420, 1); chai(160, 434); grip(162, 478, -1); house(628, 692, 1.02); spark(138, 250, 20); spark(668, 340, 14); }
};

function ladle(x, y, r, s = 1) { at(x, y, s, r, () => { SEED = 161; for (const [w, c] of [[30, INK], [15, GREY]]) curve([[0, 70], [0, -60], [6, -112], [24, -124]], w, c); blob([[-54, 74], [54, 74], [42, 116], [0, 134], [-42, 116]], GREY, 8); oval(0, 74, 54, 17, 'white', 7); }); }
T.food = m => { const b = m === 'before', y = 436;
  who({ seed: 3600, hair: 'curly', top: 'white', nose: 30, jaw: 1.14 }, b ? { ...BEF, mouth: 'flat', open: .5 } : { ...AFT }, CX, y);
  SEED = 160; poly([[330, 416], [380, 466], [430, 416], [412, 408], [380, 426], [348, 408]], YEL, 6); poly([[374, 462], [344, 524], [372, 516]], YEL, 5); poly([[386, 462], [416, 526], [388, 518]], YEL, 5); oval(380, 464, 13, 12, YEL, 5, { reg: 1 }); curve([[438, 450], [448, 580], [452, 760]], 6); for (let i = 0; i < 4; i++) for (const x of [412, 478]) dot(x - i * 2, 494 + i * 52, 9);
  stache(CX, y);
  // chef hat
  SEED = 162; blob([[290, 180], [268, 140], [232, 116], [240, 66], [288, 46], [330, 58], [350, 24], [410, 22], [432, 56], [482, 46], [522, 74], [520, 124], [486, 142], [470, 180], [380, 172]], 'white', 8); box(380, 186, 196, 44, 'white', 8, 8); for (const x of [330, 380, 430]) curve([[x, 170], [x - 4, 128], [x + 2, 102]], 5);
  if (b) { tired(CX, y, S, { storm: 0 }); arm([R, [150, 550], [164, 436]]); arm([L, [620, 560], [580, 640]]);
    ladle(164, 390, -.2); grip(164, 444, -1); phone(642, 262, .84, .28);
    // order slips and a pot boiling over
    SEED = 163; ln(24, 130, 214, 108, 6); for (const [x, yy, r] of [[58, 166, .08], [120, 160, -.1], [182, 152, .12]]) { sheet(x, yy, 50, 76, r, 3); box(x, yy - 38, 18, 20, YEL, 4, 3); }
    at(562, 700, 1, -.04, () => { box(0, 14, 250, 140, GREY, 9, 16); for (const q of [-1, 1]) box(q * 140, -14, 40, 30, INK, 4, 9); blob([[-126, -50], [-100, -96], [-56, -82], [-20, -122], [30, -90], [72, -116], [100, -80], [128, -52], [96, -38], [86, 4], [66, -36], [-50, -40], [-70, -6], [-90, -44]], 'white', 7); }); grip(580, 640, 1); }
  else { arm([R, [166, 580], [164, 480]]); arm([L, [602, 570], [584, 540]]); blush(CX, y); ladle(590, 514, .34, 1.02); grip(582, 548, 1); chai(164, 438); grip(166, 482, -1);
    SEED = 164; at(520, 726, 1, 0, () => { box(0, 14, 200, 100, GREY, 9, 16); box(0, -40, 220, 22, 'white', 7, 10); oval(0, -62, 18, 14, INK, 4, { keep: 1 }); }); spark(140, 250, 20); spark(628, 278, 24); }
};

function ringProp(x, y, s, r = 0) { at(x, y, s, r, () => { SEED = 171; const P = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU; P.push([Math.cos(a) * 42, Math.sin(a) * 42]); } curve(P, 30, INK); curve(P, 16, YEL); poly([[-34, -62], [-18, -82], [18, -82], [34, -62], [0, -30]], 'white', 7); ln(-34, -62, 34, -62, 4); ln(-12, -62, 0, -36, 4); ln(12, -62, 0, -36, 4); }); }
function necklace(cx, cy, rx, ry, n, r) { SEED = 172; for (let i = 0; i <= n; i++) { const a = .12 + i / n * (Math.PI - .24); oval(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r, r, YEL, 4, { reg: 1 }); } blob([[cx, cy + ry + r - 2], [cx + 21, cy + ry + 28], [cx, cy + ry + 54], [cx - 21, cy + ry + 28]], YEL, 6); dot(cx, cy + ry + 28, 8); }
T.jeweller = m => { const b = m === 'before';
  who({ seed: 6400, hair: 'bun', top: 'black', nose: 22, glasses: 0 }, b ? { ...BEF } : { ...AFT, mouth: 'smile' });
  SEED = 170; necklace(380, 398, 80, 94, 9, 16); for (const q of [-1, 1]) { oval(380 + q * 98, 312, 10, 11, YEL, 4, { reg: 1 }); blob([[380 + q * 98, 322], [380 + q * 111, 348], [380 + q * 98, 362], [380 + q * 85, 348]], YEL, 5); }
  const bust = (x, y, s) => at(x, y, s, 0, () => { SEED = 173; blob([[-26, -112], [26, -112], [30, -68], [92, -46], [98, 10], [54, 74], [-54, 74], [-98, 10], [-92, -46], [-30, -68]], GREY, 8); box(0, 92, 150, 34, 'white', 7, 8); necklace(0, -76, 54, 70, 7, 12); });
  if (b) { tired(CX, CY, S, { sx: 112, sy: -282 }); arm([R, [160, 570], [180, 560]], INK); arm([L, [610, 540], [594, 444]], INK);
    SEED = 174; box(380, 736, 724, 76, 'white', 8, 6); stack(632, 700, 138, 5, -8, 26, 13); bust(136, 608, .9);
    // loupe in one hand, the other on the display
    SEED = 175; grip(196, 570, -1); curve([[594, 444], [590, 400]], 28); oval(586, 346, 56, 56, 'white', 13); curve([[556, 336], [566, 312], [590, 304]], 7, GREY); ringProp(586, 362, .46); grip(594, 448, 1); phone(128, 270, .8, -.3); }
  else { arm([R, [166, 570], [156, 466]], INK); arm([L, [600, 540], [590, 436]], INK); blush(); SEED = 176; box(380, 736, 724, 76, 'white', 8, 6); bust(628, 612, .86); chai(156, 424); grip(158, 468, -1); ringProp(590, 344, 1.04, .12); grip(590, 420, 1); spark(536, 252, 22); spark(656, 286, 15); spark(148, 246, 18); }
};

function passport(x, y, s, r) { at(x, y, s, r, () => { SEED = 181; box(0, 0, 100, 134, GREY, 8, 10); oval(0, -16, 27, 27, YEL, 5, { reg: 1 }); curve([[-26, -16], [26, -16]], 4); curve([[0, -42], [-13, -16], [0, 10]], 4); curve([[0, -42], [13, -16], [0, 10]], 4); ln(-24, 36, 24, 36, 7); }); }
function plane(x, y, s, r) { at(x, y, s, r, () => { SEED = 182; poly([[-8, -20], [-44, -76], [-14, -76], [32, -20]], 'white', 7); poly([[-70, -10], [-98, -48], [-74, -48], [-40, -14]], YEL, 6); blob([[-78, -12], [0, -24], [62, -20], [92, -2], [64, 18], [0, 20], [-60, 12]], 'white', 7); poly([[-8, 12], [-40, 66], [-12, 66], [32, 12]], 'white', 7); for (const q of [14, 36, 58]) dot(q, -4, 6); }); }
function suitcase(x, y, s, r) { at(x, y, s, r, () => { SEED = 183; for (const [w, c] of [[30, INK], [12, GREY]]) curve([[-42, -74], [-38, -122], [0, -130], [38, -122], [42, -74]], w, c); box(0, 8, 210, 176, YEL, 9, 24); for (const q of [-60, 60]) box(q, 8, 22, 172, 'white', 5, 5); oval(0, -22, 30, 28, 'white', 6); poly([[-14, -16], [0, -38], [14, -16]], INK, 3); box(4, 46, 50, 32, GREY, 5, 4); for (const q of [-62, 62]) oval(q, 106, 16, 14, INK, 4, { keep: 1 }); }); }
T.travel = m => { const b = m === 'before';
  who({ seed: 6900, hair: 'long', top: 'black', nose: 20, collar: 1 }, b ? { ...BEF } : { ...AFT });
  SEED = 180; blob([[322, 398], [380, 420], [438, 398], [446, 432], [380, 456], [314, 432]], YEL, 6); blob([[386, 444], [426, 462], [440, 530], [406, 516]], YEL, 6);
  if (b) { tired(CX, CY, S); arm([R, [152, 540], [162, 448]], INK); arm([L, [608, 540], [598, 436]], INK);
    suitcase(130, 672, 1, -.08); suitcase(640, 694, .84, .12); stack(384, 772, 190, 4, 6, 28, 15);
    passport(146, 392, .86, -.34); passport(180, 384, .86, .02); passport(202, 408, .86, .36); grip(164, 452, -1); phone(604, 338, .86, .24); grip(598, 420, 1); flying([[146, 156, -.4, .8]]); plane(628, 130, .72, .9); }
  else { arm([R, [166, 570], [156, 466]], INK); arm([L, [600, 570], [580, 526]], INK); blush(); suitcase(580, 652, 1.06, 0); grip(580, 516, 1); chai(156, 424); grip(158, 468, -1); plane(626, 188, 1, -.3);
    SEED = 184; for (const [x, yy] of [[520, 244], [488, 262]]) dot(x, yy, 9); spark(150, 250, 18); }
};

function roller(x, y, r, s = 1) { at(x, y, s, r, () => { SEED = 191; box(0, 46, 34, 108, INK, 5, 12); for (const [w, c] of [[22, INK], [9, GREY]]) curve([[0, 0], [0, -34], [76, -44], [80, -92], [58, -94]], w, c); box(-4, -96, 152, 74, YEL, 8, 30); ln(-52, -110, 24, -110, 7, PAPER); }); }
function plan(x, y, w, h, r) { at(x, y, 1, r, () => { SEED = 192; box(0, 0, w, h, 'white', 8, 6); const a = w * .38, b = h * .34; edge([[-a, -b], [a, -b], [a, b], [-a, b], [-a, -b]], 9); ln(-a * .1, -b, -a * .1, b * .2, 8); ln(-a * .1, b * .2, a, b * .2, 8); curve([[-a, b * .1], [-a * .6, b * .2], [-a * .5, b]], 4); box(a * .5, -b * .35, a * .45, b * .5, YEL, 4, 3); }); }
T.interiors = m => { const b = m === 'before';
  who({ seed: 7700, hair: 'curly', top: 'stripe', nose: 24 }, b ? { ...BEF } : { ...AFT, mouth: 'smile' });
  SEED = 190; poly([[292, 462], [468, 462], [506, 760], [254, 760]], GREY, 8); ln(300, 466, 336, 396, 13); ln(460, 466, 424, 396, 13); box(380, 560, 112, 66, 'white', 6, 8); ln(358, 508, 358, 552, 10, YEL); ln(398, 514, 398, 552, 10);
  // headscarf tied up
  SEED = 193; blob([[272, 196], [280, 132], [330, 98], [388, 90], [448, 104], [488, 146], [492, 196], [440, 170], [380, 164], [320, 172]], YEL, 8); blob([[462, 130], [518, 84], [526, 132], [492, 150]], YEL, 7); blob([[470, 144], [538, 150], [516, 188], [486, 166]], YEL, 7);
  if (b) { tired(CX, CY, S, { storm: 0 }); SEED = 194; blob([[300, 292], [322, 284], [340, 296], [330, 310], [308, 308]], YEL, 4); arm([R, [150, 560], [160, 468]]); arm([L, [610, 560], [590, 620]]);
    roller(170, 402, -.22); grip(160, 470, -1);
    plan(540, 672, 250, 170, .1); grip(596, 614, 1);
    // too many colour samples
    SEED = 195; const fan = ['white', YEL, GREY, INK, 'white']; fan.forEach((c, i) => at(640, 430, 1, -.9 + i * .45, () => { box(0, -74, 44, 118, c, 6, 7); dot(0, -24, 6, c === INK ? PAPER : INK); }));
    phone(634, 232, .76, .3); flying([[130, 170, -.4, .85]]); }
  else { arm([R, [166, 570], [156, 466]]); arm([L, [604, 570], [580, 530]]); blush(); roller(566, 484, .26); grip(578, 530, 1); plan(590, 690, 200, 126, -.06); chai(156, 424); grip(158, 468, -1); SEED = 196; spark(140, 246, 20); spark(660, 244, 15); }
};

function toolbox(x, y, s, open) { at(x, y, s, 0, () => { SEED = 201; if (open) { spanner(-66, -72, .5, -.5); at(42, -74, 1, .4, () => { box(0, 0, 18, 80, YEL, 5, 7); box(0, -60, 9, 46, GREY, 4, 3); }); poly([[-118, -52], [-138, -130], [98, -138], [118, -52]], GREY, 7); spanner(-60, -66, .48, -.4); }
  else for (const [w, c] of [[30, INK], [12, GREY]]) curve([[-56, -46], [-50, -94], [0, -100], [50, -94], [56, -46]], w, c);
  box(0, 14, 254, 124, INK, 7, 14); box(0, -30, 260, 28, YEL, 6, 7); box(0, 6, 40, 40, 'white', 5, 6); ln(-106, 46, 106, 46, 6, GREY); }); }
T.repair = m => { const b = m === 'before';
  who({ seed: 2900, hair: 'slick', top: 'white', nose: 30, jaw: 1.12, browW: 10 }, b ? { ...BEF } : { ...AFT });
  SEED = 200; poly([[284, 476], [476, 476], [492, 760], [268, 760]], INK, 7); for (const q of [-1, 1]) { poly([[380 + q * 84, 484], [380 + q * 56, 484], [380 + q * 62, 400], [380 + q * 92, 412]], INK, 5); oval(380 + q * 74, 494, 10, 10, YEL, 4, { reg: 1 }); } box(380, 540, 96, 54, 'white', 5, 6); collar();
  stache();
  // cap
  SEED = 202; blob([[268, 190], [272, 122], [318, 80], [386, 70], [452, 88], [490, 134], [492, 190], [380, 176]], INK, 7); blob([[266, 178], [380, 160], [492, 176], [560, 196], [548, 214], [470, 204], [380, 194], [268, 208]], YEL, 7); oval(380, 118, 25, 24, 'white', 5); spanner(380, 118, .14, .8, INK);
  if (b) { tired(CX, CY, S, { storm: 0 }); arm([R, [150, 560], [160, 462]]); arm([L, [612, 570], [592, 600]]);
    // a broken table fan on the bench, a bent spanner in hand
    spanner(160, 398, .86, -.32, GREY); grip(160, 464, -1);
    at(600, 672, 1, .06, () => { SEED = 203; box(0, 84, 150, 26, GREY, 6, 8); box(0, 44, 30, 70, GREY, 6, 6); oval(0, -50, 104, 104, 'white', 10); for (let i = 0; i < 3; i++) { C.save(); C.translate(0, -50); C.rotate(i * 2.1 + .4); blob([[0, -10], [34, -74], [-12, -82], [-22, -40]], GREY, 5); C.restore(); } dot(0, -50, 17); for (let i = 0; i < 6; i++) ln(0, -50, Math.cos(i * 1.047) * 102, -50 + Math.sin(i * 1.047) * 102, 4); curve([[50, -138], [36, -92], [66, -78]], 8); });
    toolbox(220, 706, .92, true); grip(572, 560, 1); phone(640, 280, .82, .26); SEED = 204; for (const [x, yy, r] of [[152, 180, .7], [560, 106, -.5]]) at(x, yy, 1, r, () => { box(0, 16, 16, 44, GREY, 5, 3); box(0, -12, 46, 20, 'white', 6, 4); }); }
  else { arm([R, [166, 570], [156, 466]]); arm([L, [600, 570], [588, 510]]); blush(); spanner(590, 456, .96, .22, GREY); grip(586, 518, 1); toolbox(530, 708, .92, false); chai(156, 424); grip(158, 468, -1); SEED = 205; spark(142, 250, 20); spark(636, 244, 17); }
};

// ---------- scenes ----------
const ME = { seed: 2000, hair: 'slick', top: 'black', jaw: 1.1, nose: 28, glasses: 1, ex: 30 };
const FR = { seed: 1000, hair: 'curly', top: 'yellow', nose: 22 };

T.owner = m => { const b = m === 'before', p = { seed: 8800, hair: 'slick', top: 'white', jaw: 1.14, nose: 30, browW: 10 };
  const desk = () => { SEED = 210; box(450, 732, 880, 90, 'white', 8, 8); box(450, 678, 894, 32, GREY, 8, 8); ln(120, 738, 780, 738, 5); };
  const shirt = () => { SEED = 211; for (const q of [-1, 1]) poly([[0, -12], [q * 36, -36], [q * 50, -6], [q * 20, 14]].map(([x, y]) => [x, y]), 'white', 5); };
  if (b) { const x = 450, y = 432, s = 1.32;
    who(p, { eye: 'wide', brow: 1.2, lift: 2, mouth: 'flat', py: .2 }, x, y, s);
    at(x, y, s, 0, shirt); stache(x, y, s);
    at(x, y, s, 0, () => { SEED = 212; curve([[-30, -252], [-44, -292], [-12, -286]], 6); drop(100, -172, 1.1); drop(-106, -150, .9); drop(-124, -104, .65); });
    desk();
    stack(196, 664, 214, 12, 40, 31, 21); stack(704, 664, 214, 13, -44, 31, 23); stack(446, 666, 260, 11, 14, 32, 25);
    for (const q of [-1, 1]) { const hx = 450 + q * 108 + 8; arm([[450 + q * 190, 470], [450 + q * 176, 396], [hx + q * 24, 336]], 'white', 44); SEED = 213; grip(hx + q * 10, 332, q); }
    phone(790, 160, 1, .28); SEED = 214; flying([[120, 120, -.45], [250, 90, .3, .7], [664, 70, -.2, .75]]); stress(450, 46, 1); }
  else { const x = 440, y = 466, s = 1.3, r = -.09;
    // chair back
    SEED = 215; box(424, 560, 420, 330, GREY, 9, 80);
    C.save(); C.translate(450, 660); C.rotate(r); C.translate(-450, -660);
    SEED = 216; arm([[x - 110, y + 90], [x - 252, y + 4], [x - 214, y - 124], [x - 92, y - 150]], 'white', 54);
    who(p, { ...AFT, mouth: 'smile' }, x, y, s); at(x, y, s, 0, shirt); stache(x, y, s); blush(x, y, s);
    arm([[x + 120, y + 100], [x + 214, y + 160], [x + 226, y + 60]], 'white', 52); chai(x + 228, y + 12, 1.12); grip(x + 232, y + 62, 1);
    C.restore();
    desk(); SEED = 217;
    // one tiny plant, one phone lying quiet
    box(132, 634, 84, 62, YEL, 7, 10); for (const [a, l] of [[-.7, 66], [0, 86], [.7, 64]]) at(132, 602, 1, a, () => blob([[0, 4], [-22, -l * .55], [0, -l], [22, -l * .55]], 'white', 6));
    at(742, 652, 1, -.05, () => box(0, 0, 124, 30, INK, 5, 10)); spark(190, 200, 22); spark(700, 180, 28); spark(746, 280, 13); }
};

T.me = m => { const b = m === 'before';
  if (b) { who(ME, { eye: 'dot', mouth: 'flat', brow: .35, lift: 8, tilt: .08, look: -.45 });
    SEED = 220; arm([R, [176, 610], [240, 640]], INK); arm([L, [610, 600], [586, 484]], INK);
    at(268, 628, 1, -.14, () => { SEED = 221; box(0, 0, 150, 190, 'white', 8, 8); box(0, -86, 80, 24, GREY, 5, 6); for (let i = 0; i < 4; i++) ln(-48, -40 + i * 34, i === 3 ? 0 : 48, -40 + i * 34, 6); }); grip(214, 656, -1);
    at(566, 440, 1, -.42, () => { SEED = 222; poly([[-13, 56], [-13, -76], [13, -76], [13, 56], [0, 90]], YEL, 6); box(0, -84, 30, 24, INK, 4, 5); poly([[-7, 74], [7, 74], [0, 90]], INK, 2); }); grip(586, 482, 1);
    // the ear is open
    SEED = 223; for (const k of [0, 1, 2]) curve([[176 - k * 34, 232 - k * 14], [160 - k * 36, 270], [176 - k * 34, 308 + k * 14]], 11 - k * 2); }
  else { who(ME, { eye: 'happy', mouth: 'laugh', lift: 8, tilt: -.05 }); blush();
    arm([L, [606, 520], [590, 392]], INK); openHand(592, 356, .2 + (BOIL % 2 ? .12 : -.08));
    SEED = 224; for (const k of [0, 1]) { curve([[660 + k * 30, 296 - k * 14], [686 + k * 34, 344], [668 + k * 30, 396 + k * 10]], 10 - k * 3); curve([[516 - k * 8, 292 - k * 24], [528 - k * 12, 272 - k * 30], [552 - k * 14, 260 - k * 36]], 10 - k * 3); } }
};

T.chai = m => { const b = m === 'before', y = 420, lx = 330, rx = 970;
  if (b) {
    who(FR, { look: .5, ...BEF, mouth: 'wobble', brow: 1.1 }, lx, y); who(ME, { look: -.5, eye: 'dot', mouth: 'flat', lift: 8, brow: .2 }, rx, y);
    tired(lx, y, S, { sy: -298 });
    // client arrives with a pile of papers; two chais are ready
    SEED = 230; arm([[lx - 118, 520], [lx - 158, 644], [lx - 72, 650]], YEL); arm([[lx + 118, 520], [lx + 178, 640], [lx + 128, 640]], YEL);
    stack(lx + 30, 784, 240, 6, 10, 30, 31); grip(lx - 66, 640, -1); grip(lx + 134, 630, 1); flying([[96, 190, -.4], [590, 130, .35, .9]]);
    arm([[rx - 118, 520], [rx - 200, 600], [rx - 250, 520]], INK); chai(rx - 250, 476, 1.15); grip(rx - 246, 528, -1);
    SEED = 231; box(rx + 224, 750, 40, 70, GREY, 6, 4); box(rx + 224, 712, 170, 30, 'white', 7, 10); chai(rx + 224, 660, 1.05); }
  else {
    who(FR, { look: .5, mouth: 'smile', eye: 'happy', tilt: .05 }, lx, y); who(ME, { look: -.5, mouth: 'smile', lift: 5 }, rx, y); blush(lx, y);
    SEED = 232; arm([[lx + 118, 520], [lx + 220, 610], [lx + 236, 470]], YEL); chai(lx + 236, 420, 1.2); grip(lx + 232, 476, 1);
    arm([[rx - 118, 520], [rx - 220, 610], [rx - 236, 470]], INK); chai(rx - 236, 420, 1.2); grip(rx - 232, 476, -1);
    spark(650, 280, 34); spark(590, 220, 16); spark(712, 214, 20); }
};

function web(x, y, r, a0, a1) { for (let i = 0; i < 5; i++) { const a = lerp(a0, a1, i / 4); ln(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 4); } for (let q = 1; q < 5; q++) { const P = []; for (let i = 0; i < 5; i++) { const a = lerp(a0, a1, i / 4); P.push([x + Math.cos(a) * r * q / 5, y + Math.sin(a) * r * q / 5]); if (i < 4) { const c = lerp(a0, a1, (i + .5) / 4); P.push([x + Math.cos(c) * r * q / 5 * .86, y + Math.sin(c) * r * q / 5 * .86]); } } brush(P, 4, { flat: 1 }); } }
T.cobweb = () => {
  SEED = 240; box(500, 344, 940, 620, 'white', 13, 14); C.fillStyle = GREY; C.fillRect(40, 44, 920, 70); ln(34, 118, 966, 118, 8); for (const x of [82, 122, 162]) oval(x, 80, 13, 13, 'white', 6); box(500, 80, 420, 38, 'white', 6, 16); ln(320, 80, 500, 80, 6);
  // a loud old headline, as blocks
  SEED = 241; let x = 172; for (const w of [150, 56, 82, 190]) { box(x + w / 2, 180, w, 46, INK, 4, 8); x += w + 24; } for (const q of [0, 30, 60]) { poly([[x + q - 6, 152], [x + q + 12, 152], [x + q + 7, 188], [x + q, 188]], INK, 3); dot(x + q + 3, 202, 8); }
  SEED = 242; [480, 452, 480, 400, 300].forEach((e, i) => ln(92, 262 + i * 36, e, 262 + i * 36, 8));
  // broken picture
  box(732, 338, 330, 200, GREY, 8, 4); poly([[590, 420], [660, 326], [704, 374], [722, 354], [712, 384], [740, 420]], 'white', 6); oval(822, 290, 24, 24, YEL, 6, { reg: 1 }); brush([[752, 238], [730, 290], [772, 330], [740, 372], [766, 438]], 22, { color: PAPER, flat: 1 }); curve([[752, 238], [730, 290], [772, 330], [740, 372], [766, 438]], 6);
  // page not found box and an old calendar
  SEED = 243; box(290, 516, 390, 100, 'white', 8, 8); poly([[140, 544], [172, 486], [204, 544]], YEL, 6); ln(172, 506, 172, 524, 7); dot(172, 535, 4); ln(232, 504, 444, 504, 9); ln(232, 532, 372, 532, 9);
  box(742, 528, 190, 140, 'white', 8, 10); box(742, 476, 190, 38, INK, 4, 8); for (let i = 0; i < 12; i++) box(680 + (i % 4) * 41, 518 + Math.floor(i / 4) * 30, 22, 18, i === 6 ? YEL : GREY, 0, 3); ln(660, 572, 826, 500, 9);
  SEED = 244; web(958, 34, 232, 1.62, 3.12); web(34, 650, 176, -1.55, -.02); web(34, 34, 110, 0, 1.57);
  // the tenant
  const sy = 392 + (BOIL % 4) * 5; ln(882, 140, 884, sy, 4); SEED = 245; for (const q of [-1, 1]) for (let i = 0; i < 4; i++) curve([[884, sy + 24], [884 + q * 34, sy + 2 + i * 16], [884 + q * 48, sy + 22 + i * 18]], 7); oval(884, sy + 28, 27, 30, INK, 4, { keep: 1 }); for (const q of [-10, 10]) { dot(884 + q, sy + 30, 8, PAPER); dot(884 + q, sy + 32, 4); }
};

// ---------- public ----------
const SIZE = { owner: [900, 760], chai: [1300, 760], cobweb: [1000, 700] };
const KEYS = ['hotel', 'export', 'logistics', 'garment', 'wholesale', 'engineering', 'ca', 'clinic', 'property', 'food', 'jeweller', 'travel', 'interiors', 'repair', 'owner', 'me', 'chai', 'cobweb'];
const RIMS = new Map(); let layer, tint;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// the white sticker edge: the silhouette stamped round a circle. Built once per key, mood and size.
function rim(src, r) {
  const { width: w, height: h } = src; if (!tint) tint = canvas(w, h); if (tint.width !== w || tint.height !== h) { tint.width = w; tint.height = h; }
  const t = tint.getContext('2d'); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, w, h); t.drawImage(src, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = '#fff'; t.fillRect(0, 0, w, h);
  // four short smears (flat, diagonal, upright, diagonal) add up to a round-enough edge in a dozen stamps
  const o = canvas(w, h), g = o.getContext('2d'), p = canvas(w, h), h2 = p.getContext('2d'), d = r / 2.414; let from = tint, to = o, ctx = g;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4, x = Math.cos(a) * d, y = Math.sin(a) * d; ctx.clearRect(0, 0, w, h); for (const q of [-1, 0, 1]) ctx.drawImage(from, x * q, y * q); from = to; to = to === o ? p : o; ctx = ctx === g ? h2 : g; }
  return from;
}
function draw(cv, key, mood = 'before', boil = 0) {
  if (!T[key]) return; const g = cv.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  const [W, H] = SIZE[key] || [760, 760], k = Math.min(cv.width / W, cv.height / H), w = Math.round(W * k), h = Math.round(H * k);
  if (w < 1 || h < 1) return g.restore();
  if (!layer) layer = canvas(w, h); if (layer.width !== w || layer.height !== h) { layer.width = w; layer.height = h; }
  const keep = [C, BOIL, SEED]; C = layer.getContext('2d'); C.setTransform(1, 0, 0, 1, 0, 0); C.clearRect(0, 0, w, h); C.save(); C.scale(k, k); BOIL = boil | 0; SEED = 1;
  try { T[key](mood === 'after' ? 'after' : 'before'); } finally { C.restore(); [C, BOIL, SEED] = keep; }
  const id = [key, key === 'cobweb' ? '' : mood, w, h].join('|'); let o = RIMS.get(id);
  if (!o) { o = rim(layer, Math.max(4.5, 11 * k)); RIMS.set(id, o); if (RIMS.size > 48) RIMS.delete(RIMS.keys().next().value); }
  const x = Math.round((cv.width - w) / 2), y = key === 'owner' ? cv.height - h : Math.round((cv.height - h) / 2);
  g.drawImage(o, x, y); g.drawImage(layer, x, y); g.restore();
}
window.Cast = { draw, keys: KEYS, aspect: key => { const [w, h] = SIZE[key] || [760, 760]; return w / h; } };
})();
