// Altered Think ink engine. Everything on screen is drawn here: no image model, no stock.
// House rules: black ink, white paper, ONE yellow. Yellow is always "you" (your jumper, your head, your line).
const INK = '#16140f', PAPER = '#fbf9f2', YEL = '#ffd21f', GREY = '#b9b4a6';
let C, BOIL = 0, SEED = 1, STYLE = 'ink';
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, back = k => { k = clamp(k); const c = 1.6; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function rnd(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function noise(x, s) { const i = Math.floor(x), f = x - i; return lerp(rnd(i + s * 17.3), rnd(i + 1 + s * 17.3), f * f * (3 - 2 * f)) * 2 - 1; }

function spline(P, closed, n = 9) {
  const o = [], L = P.length, g = i => closed ? P[(i + L) % L] : P[clamp(i, 0, L - 1)];
  for (let i = 0; i < (closed ? L : L - 1); i++) { const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t, f = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3); o.push([f(0), f(1)]); } }
  if (!closed) o.push(P[L - 1]); return o;
}
// a brush stroke with a swelling, slightly dry width. It redraws ("boils") 6 times a second so a still scene is alive.
function brush(P, w = 7, o = {}) {
  const c = o.color || INK, S = o.raw ? P : spline(P, o.closed), s = (o.seed ?? (SEED++)) + BOIL * 31, J = (o.j ?? 1.3); let n = S.length; if (n < 2 || (o.k !== undefined && o.k < .06)) return;
  const k = o.k === undefined ? 1 : clamp(o.k); n = Math.max(2, Math.ceil(n * k)); const A = [], B = []; if (STYLE === 'line') w = 5;
  for (let i = 0; i < n; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
    const u = i / (n - 1), tp = o.closed ? .82 + .22 * noise(u * 7, s) : (o.flat ? 1 : .32 + .78 * Math.pow(Math.sin(Math.PI * clamp(u * .94 + .04)), .55)), W = w / 2 * tp * (1 + .16 * noise(u * 11, s + 5));
    const jx = J * noise(i * .23, s), jy = J * noise(i * .23, s + 9), x = S[i][0] + jx, y = S[i][1] + jy; A.push([x - dy * W, y + dx * W]); B.push([x + dy * W, y - dx * W]); }
  C.fillStyle = c; C.beginPath(); C.moveTo(...A[0]); for (const p of A) C.lineTo(...p); for (const p of B.reverse()) C.lineTo(...p); C.closePath(); C.fill();
  if (o.closed && k === 1) { C.beginPath(); C.arc(S[0][0], S[0][1], w * .42, 0, TAU); C.fill(); }
}
function trace(S) { C.beginPath(); C.moveTo(...S[0]); for (const p of S) C.lineTo(...p); C.closePath(); }
function shape(P, fill, w = 7, o = {}) { const S = spline(P, true);
  if (fill && STYLE !== 'line') { C.save(); if (fill === YEL && !o.reg) C.translate(5, 5); trace(S); C.fillStyle = fill; C.fill(); C.restore(); } else if (STYLE === 'line') { trace(S); C.fillStyle = fill === INK && o.keep ? INK : PAPER; C.fill(); }
  if (o.hatch && STYLE !== 'line') { C.save(); trace(S); C.clip(); hatch(o.hatch[0], o.hatch[1], o.hatch[2], o.hatch[3], o.gap || 15, o.hw || 3.4, o.ang ?? -.9); C.restore(); }
  if (w) brush([...S, S[0]], w, { closed: true, raw: true, color: o.color, seed: o.seed }); return S; }
function hatch(x, y, w, h, gap, lw, ang = -.9, col = INK) { const s = SEED++; const R = Math.hypot(w, h) / 2 + 20, cx = x + w / 2, cy = y + h / 2, c = Math.cos(ang), n = Math.sin(ang);
  for (let d = -R, i = 0; d < R; d += gap, i++) { const a = R * (.95 + .1 * rnd(i + s)); brush([[cx - n * d - c * a, cy + c * d - n * a], [cx - n * d, cy + c * d], [cx - n * d + c * a, cy + c * d + n * a]], lw, { color: col, seed: i + s, flat: 1 }); } }
const line = (x1, y1, x2, y2, w, o) => brush([[x1, y1], [(x1 + x2) / 2 + 1, (y1 + y2) / 2 + 1], [x2, y2]], w, o);
function oval(x, y, rx, ry, fill, w = 6, o = {}) { const P = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; P.push([x + Math.cos(a) * rx, y + Math.sin(a) * ry]); } return shape(P, fill, w, o); }
function dot(x, y, r, c = INK) { C.fillStyle = c; C.beginPath(); C.ellipse(x, y, r, r * 1.12, 0, 0, TAU); C.fill(); }
function limb(P, w, fill) { const S = spline(P); C.lineCap = C.lineJoin = 'round'; for (const [W, c] of [[w + 11, INK], [w, STYLE === 'line' ? PAPER : fill]]) { C.strokeStyle = c; C.lineWidth = W; C.beginPath(); C.moveTo(...S[0]); for (const p of S) C.lineTo(...p); C.stroke(); } }
function text(t, x, y, size, o = {}) { C.save(); C.translate(x, y); C.rotate(o.r || 0); C.font = `${o.wt || 800} ${size}px ${o.f || 'Shantell'}`; C.textAlign = o.a || 'center'; C.textBaseline = 'middle'; C.lineJoin = 'round';
  if (o.halo) { C.strokeStyle = o.haloC || PAPER; C.lineWidth = o.halo; C.strokeText(t, 0, 0); } C.fillStyle = o.c || INK; C.fillText(t, 0, 0); const w = C.measureText(t).width; C.restore(); return w; }

// ---------- people ----------
const ST = { ink: 1 };
function person(p, st = {}) {
  const s = p.s || 1, look = st.look ?? p.look ?? 0, L = look * 27, dir = look >= 0 ? 1 : -1; SEED = p.seed || 10;
  C.save(); C.translate(p.x, p.y + (st.dy || 0)); C.scale(s, s);
  // body
  const top = p.top || 'white', B = [[-36, -14], [-92, 16], [-124, 84], [-140, 190], [-142, 300], [142, 300], [140, 190], [124, 84], [92, 16], [36, -14]];
  const H = [-150, -20, 300, 330];
  if (p.hair === 'long') shape([[0, -262], [84, -232], [112, -150], [116, -40], [122, 60], [84, 84], [0, 70], [-84, 84], [-122, 60], [-116, -40], [-112, -150], [-84, -232]], INK, 6, { keep: 1 });
  if (p.hair === 'bob') { C.save(); C.rotate((st.tilt || 0) * .7); shape([[0, -262], [86, -234], [116, -150], [112, -66], [96, -26], [40, -20], [-40, -20], [-96, -26], [-112, -66], [-116, -150], [-86, -234]], INK, 6, { keep: 1 }); C.restore(); }
  shape(B, top === 'yellow' ? YEL : top === 'black' ? INK : 'white', 8, top === 'hatch' ? { hatch: H } : top === 'stripe' ? { hatch: H, ang: 0, gap: 34, hw: 13 } : {});
  if (p.collar) { brush([[-40, -12], [-14, 36], [0, 60]], 6, { color: top === 'black' ? PAPER : INK }); brush([[40, -12], [14, 36], [0, 60]], 6, { color: top === 'black' ? PAPER : INK }); }
  if (top === 'yellow') { brush([[-46, -4], [0, 24], [46, -4]], 6); brush([[-46, 10], [0, 40], [46, 10]], 4); }
  limb([[0, 6], [0, -40]], 50, 'white');
  if (st.arms) st.arms(p);
  C.rotate(st.tilt || 0); if (st.hx) C.translate(st.hx, 0);
  // ear, head
  const j = p.jaw || 1; if (p.hair !== 'bob' && p.hair !== 'long') oval(-dir * 74 - L * .1, -116, 15, 22, 'white', 5);
  shape([[0, -222], [54, -204], [77, -152], [74, -96], [56 * j, -50], [0, -24 - (j - 1) * 20], [-56 * j, -50], [-74, -96], [-77, -152], [-54, -204]], 'white', 7);
  // brows, eyes
  const ex = p.ex || 27, ey = -128 + (st.ey || 0), eye = st.eye || 'dot', bl = st.blink && eye !== 'closed'; const br = st.brow || 0;
  for (const q of [-1, 1]) { const x = q * ex + L;
    if (bl || eye === 'closed') brush([[x - 12, ey], [x, ey + 6], [x + 12, ey]], 5);
    else if (eye === 'wide') { oval(x, ey, 17, 19, 'white', 5); dot(x + look * 7 + (st.px || 0) * 8, ey + (st.py || 0) * 8, 6); }
    else if (eye === 'happy') brush([[x - 13, ey + 5], [x, ey - 8], [x + 13, ey + 5]], 6);
    else dot(x + (st.px || 0) * 7, ey + (st.py || 0) * 6, 8);
    if (p.glasses) oval(x, ey, 24, 22, null, 5);
    const by = ey - 32 - (st.lift || 0); brush([[x - 17, by - q * br * 9], [x, by - 4], [x + 17, by + q * br * 9]], p.browW || 7); }
  if (p.glasses) line(-3 + L, ey - 3, 3 + L, ey - 3, 5);
  // nose
  const nx = L * 1.25, N = p.nose || 24; brush([[nx - dir * 2, -124], [nx + dir * N, -92], [nx + dir * N * .5, -82], [nx - dir * 5, -84]], 6);
  // mouth
  const mx = L * 1.1, my = -56 + (p.my || 0), m = st.mouth || 'flat', open = st.open || 0;
  if (p.beard) shape([[-70, -98], [-50 + mx * .5, -78], [mx * .7, -72], [50 + mx * .5, -78], [70, -98], [66, -40], [34, 6], [0, 18], [-34, 6], [-66, -40]], 'white', 6, { hatch: [-80, -110, 160, 140], gap: 10, hw: 4 });
  if (open > .06) { const h = 5 + 21 * open, w = 19 + 7 * open; shape([[mx - w, my - 3], [mx, my - h * .45], [mx + w, my - 3], [mx + w * .6, my + h * .7], [mx, my + h], [mx - w * .6, my + h * .7]], INK, 4, { keep: 1 }); if (open > .4) { C.fillStyle = PAPER; C.fillRect(mx - w * .5, my - h * .3, w, 6); } }
  else if (m === 'smile') brush([[mx - 26, my - 5], [mx, my + 9], [mx + 26, my - 5]], 6);
  else if (m === 'laugh') { shape([[mx - 32, my - 12], [mx, my - 8], [mx + 32, my - 12], [mx + 20, my + 16], [mx, my + 23], [mx - 20, my + 16]], INK, 5, { keep: 1 }); C.fillStyle = PAPER; C.fillRect(mx - 20, my - 8, 40, 8); }
  else if (m === 'wobble') brush([[mx - 26, my], [mx - 13, my - 7], [mx, my + 3], [mx + 13, my - 6], [mx + 26, my + 2]], 6);
  else if (m === 'smirk') brush([[mx - 20, my + 3], [mx + 4, my + 4], [mx + 26, my - 10]], 6);
  else brush([[mx - 18, my], [mx, my + 1], [mx + 18, my]], 6);
  // hair in front
  const hi = (a) => STYLE === 'ink' && brush(a, 4, { color: PAPER });
  if (p.hair === 'bob') { shape([[-86, -128], [-90, -200], [-40, -250], [34, -252], [88, -206], [88, -126], [74 + L * .3, -176], [20 + L, -192], [-40 + L * .6, -178], [-70 + L * .3, -158]], INK, 5, { keep: 1 }); hi([[-34, -232], [6, -240], [46, -226]]); hi([[-98, -120], [-100, -84], [-92, -52]]); }
  if (p.hair === 'long') { shape([[-86, -118], [-92, -200], [-36, -254], [40, -252], [90, -200], [86, -118], [66, -178], [4 + L, -214], [-62, -174]], INK, 5, { keep: 1 }); hi([[30, -236], [60, -220], [78, -188]]); }
  if (p.hair === 'slick') { shape([[-80, -122], [-92, -196], [-44, -250], [40, -262], [100, -222], [84, -122], [74, -172], [30, -196], [-36, -186], [-72, -168]], INK, 5, { keep: 1 }); hi([[-40, -226], [10, -240], [66, -226]]); hi([[-30, -210], [20, -222], [70, -204]]); }
  if (p.hair === 'bun') { oval(-dir * 14, -262, 38, 34, INK, 5, { keep: 1 }); shape([[-80, -118], [-86, -196], [-40, -236], [40, -236], [86, -196], [80, -118], [68, -176], [0 + L, -204], [-68, -176]], INK, 5, { keep: 1 }); hi([[-dir * 32, -272], [-dir * 14, -282], [dir * 6, -274]]); }
  if (p.hair === 'curly') for (let i = 0; i < 11; i++) { const a = Math.PI * (1.02 + .96 * i / 10); oval(Math.cos(a) * 80, -160 + Math.sin(a) * 66, 25, 24, INK, 4, { keep: 1 }); }
  if (p.hair === 'bald') { shape([[-78, -112], [-94, -140], [-86, -170], [-72, -150]], 'white', 5, { hatch: [-100, -180, 40, 80], gap: 8 }); shape([[78, -112], [94, -140], [86, -170], [72, -150]], 'white', 5, { hatch: [66, -180, 40, 80], gap: 8 }); }
  if (st.sweat) { const k = st.sweat % 1; shape([[92, -186 + k * 60], [103, -164 + k * 60], [92, -152 + k * 60], [81, -164 + k * 60]], 'white', 4); }
  if (st.after) st.after(p); C.restore();
}
// ---------- the open head ----------
const PROF = [[-112, 345], [-128, 205], [-205, 78], [-228, -72], [-168, -214], [-14, -284], [128, -240], [184, -136], [176, -84], [206, -30], [248, 22], [192, 42], [208, 70], [184, 88], [200, 116], [176, 142], [184, 192], [112, 236], [70, 262], [78, 345]];
function profile(x, y, s, dir, o = {}, inside) {
  SEED = o.seed || 400; C.save(); C.translate(x, y); C.scale(s * dir, s); const S = spline(PROF, false, 10);
  C.beginPath(); C.moveTo(...S[0]); S.forEach(p => C.lineTo(...p)); C.closePath(); C.fillStyle = STYLE === 'line' ? PAPER : (o.fill || 'white'); C.fill();
  if (o.hair) o.hair();
  if (inside) { C.save(); const R = o.room || [[-176, 40], [-200, -76], [-148, -194], [-20, -256], [88, -218], [116, -136], [94, -50], [66, 20], [0, 66], [-90, 80]]; const T = spline(R, true); trace(T); C.fillStyle = o.in || PAPER; C.fill(); C.save(); trace(T); C.clip(); C.scale(dir, 1); inside(); C.restore(); brush([...T, T[0]], 6, { closed: true, raw: true }); C.restore(); }
  brush(S, 11 / Math.sqrt(s), { raw: true, flat: 1 }); brush([[-116, 343], [-20, 352], [82, 343]], 11 / Math.sqrt(s), { flat: 1 });
  if (o.ear !== 0) { const ex = -62, ey = 120; brush([[ex, ey - 22], [ex - 24, ey - 30], [ex - 34, ey], [ex - 14, ey + 30], [ex, ey + 18]], 6); }
  if (o.eye === 'closed') brush([[112, -26], [134, -18], [156, -26]], 7); else if (o.eye !== 0) { oval(136, -30, 17, 19, 'white', 5); dot(142, -30, 7); }
  brush([[104, -74 - (o.lift || 0)], [138, -84 - (o.lift || 0)], [166, -70]], 9);
  C.restore();
}
function eyeball(x, y, r, lx, ly) { oval(x, y, r * 1.35, r, 'white', 5); dot(x + lx * r * .55, y + ly * r * .4, r * .42); }
function scribble(x, y, r, n = 60, w = 5, k = 1, col = INK) { const P = [], s = SEED++; for (let i = 0; i < n; i++) { const a = i * 2.05 + noise(i * .4, s) * 1.6, q = r * (.35 + .65 * rnd(i + s)); P.push([x + Math.cos(a) * q, y + Math.sin(a) * q * .82]); } brush(P, w, { flat: 1, k, color: col, seed: s }); }
let GR; function grain(w, h) { if (!GR) { GR = document.createElement('canvas'); GR.width = GR.height = 420; const g = GR.getContext('2d'), d = g.createImageData(420, 420); for (let i = 0; i < d.data.length; i += 4) { const v = rnd(i * .37 + 3); d.data[i] = 70; d.data[i + 1] = 60; d.data[i + 2] = 40; d.data[i + 3] = v > .93 ? 26 : v * 9; } g.putImageData(d, 0, 0); } C.save(); C.setTransform(1, 0, 0, 1, 0, 0); C.fillStyle = C.createPattern(GR, 'repeat'); C.fillRect(0, 0, w, h); C.restore(); }

// ---------- the cast ----------
const YOU = { seed: 1000, hair: 'bob', top: 'yellow', nose: 20 }, ROB = { seed: 2000, hair: 'slick', top: 'black', collar: 1, jaw: 1.16, nose: 32, browW: 10 },
  OLD = { seed: 3000, hair: 'bald', top: 'stripe', beard: 1, nose: 28 }, BUN = { seed: 4000, hair: 'bun', top: 'white', collar: 1, glasses: 1, ex: 30 },
  CURL = { seed: 5000, hair: 'curly', top: 'hatch', nose: 27 }, LONG = { seed: 6000, hair: 'long', top: 'white', nose: 22 };
