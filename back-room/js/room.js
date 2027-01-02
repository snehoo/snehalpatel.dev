/* The Back Room. Page behaviour on top of the scrollcraft engine.
   Signature: one pen line runs through every room (see wires). */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
  const smooth = (v, a, b) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 900px)');
  // Only the pop-up on the main site counts as embedded. A phone previewer or any other frame does not.
  const embedded = (() => { try { return window.parent !== window && !!parent.BackRoom; } catch (_) { return false; } })();
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  const rooms = $$('.room');
  let vh = innerHeight, vw = innerWidth;
  const P = {};
  function progress(e) {
    const r = e.getBoundingClientRect(), seen = r.top < vh * 1.2 && r.bottom > -vh * .2;
    return e.hasAttribute('data-sc-span')
      ? { p: clamp(-r.top / Math.max(1, r.height - vh)), enter: clamp((vh - r.top) / vh), seen, r }
      : { p: clamp((vh - r.top) / (r.height + vh)), enter: clamp((vh * .78 - r.top) / r.height), seen, r };
  }

  /* ---------- the one line ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const wires = $$('.wire').map(svg => {
    const a = document.createElementNS(NS, 'path'), b = document.createElementNS(NS, 'path');
    a.setAttribute('class', 'w0'); b.setAttribute('class', 'w1'); svg.append(a, b);
    return { svg, a, b, room: svg.closest('.room'), len: 1, gone: svg.hasAttribute('data-wire-gone'), late: svg.hasAttribute('data-wire-late') };
  });
  // Neighbouring rooms draw the SAME curve across their border and each clips it to itself,
  // so the line never breaks where the colour changes. In a path: t60 = 60px from the top, b60 = 60px from the bottom.
  const at = (pts, k) => pts.map((v, i) => v.toFixed(1) + (i % 2 ? (i < pts.length - 1 ? ', ' : '') : ' ')).join('') + (k || '');
  // The line takes a new route on every visit. Text only leaves room at the two margins and in the gaps between blocks,
  // so at each gap it rolls a dice: cross over, cross with a loop, wander out and come back, or carry on down.
  const SEED = +new URLSearchParams(location.search).get('line') || Math.floor(Math.random() * 1e9);
  const dice = n => { let t = (SEED + n * 0x9E3779B1) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let lastKind = '';
  function wander(w, wi, spec, W, H, o) {
    const [list, tail] = spec.slice(1).split('|'), h = small.matches ? 32 : 40, L = W * .025, R = W * .975, edge = small.matches ? 55 : 60;
    let x = dice(wi * 50) < .5 ? L : R, d = '', y = edge; w.from = [x, y]; d = 'M ' + at([x, y]);
    const C = (...p) => { d += ' C ' + at(p); };
    list.split(';').map(v => v.trim()).forEach((sel, si) => {
      const n = wi * 50 + si * 5 + 1; let m, g = 0, want = '';
      if (sel.endsWith(':R')) { want = 'R'; sel = sel.slice(0, -2); }
      if (sel.endsWith('%')) m = parseFloat(sel) * H / 100;
      else {
        const e = $(sel, w.room); let nx = e.nextElementSibling; while (nx && nx.hidden) nx = nx.nextElementSibling;
        const u = e.getBoundingClientRect().bottom, v = nx ? nx.getBoundingClientRect().top : u + 60; m = (u + v) / 2 - o.top; g = v - u;
      }
      const far = x === L ? R : L; let kinds = g >= 44 ? ['cross', 'loop', 'loop', 'hook', 'down'] : ['cross', 'cross', 'down'];
      if (want) kinds = x === R ? ['down', 'hook'] : ['cross', 'loop'];
      kinds = kinds.filter(k => k !== lastKind).length ? kinds.filter(k => k !== lastKind) : kinds;
      const kind = kinds[Math.floor(dice(n) * kinds.length)], dir = far > x ? 1 : -1, a = dice(n + 1), r = Math.min(small.matches ? 24 : 34, g * .3); lastKind = kind;
      if (kind === 'down') return;
      d += ' L ' + at([x, m - h]);
      if (kind === 'cross') { const q = h * (.05 + a * .3); C(x, m + q, far, m - q, far, m + h); x = far; }
      else if (kind === 'loop') {
        const cx = W * (.24 + a * .52), k = r * .5523, b = Math.abs(cx - x) * .45, f = Math.abs(far - cx) * .45;
        C(x, m + r, cx - dir * b, m + r, cx, m + r);
        C(cx + dir * k, m + r, cx + dir * r, m + k, cx + dir * r, m); C(cx + dir * r, m - k, cx + dir * k, m - r, cx, m - r);
        C(cx - dir * k, m - r, cx - dir * r, m - k, cx - dir * r, m); C(cx - dir * r, m + k, cx - dir * k, m + r, cx, m + r);
        C(cx + dir * f, m + r, far, m + r * .4, far, m + h); x = far;
      } else {
        const q = r * .8, tip = x + dir * W * (.25 + a * .5), b = Math.abs(tip - x);
        C(x, m - q, x + dir * b * .3, m - q, tip, m - q); C(tip + dir * q * 1.4, m - q, tip + dir * q * 1.4, m + q, tip, m + q); C(x + dir * b * .3, m + q, x, m + q * .6, x, m + h);
      }
    });
    if (!tail) d += ' L ' + at([x, H - edge]);
    w.to = [x, H - edge]; return [d, tail || ''];
  }
  function layWires() {
    lastKind = '';
    const sr = $('#sign').getBoundingClientRect();
    for (const w of wires) {
      const W = w.svg.clientWidth, H = w.svg.clientHeight, o = w.svg.getBoundingClientRect(); let i = 0; const q = [];
      const src = (small.matches && w.svg.dataset.wireM) || w.svg.dataset.wire;
      w.H = H;
      let raw = src, head = '';
      const wi = wires.indexOf(w);
      if (src[0] === '~') [head, raw] = wander(w, wi, src, W, H, o);
      else { const all = src.split('||'); raw = all[Math.floor(dice(wi * 50) * all.length)].trim(); }
      w.body = head + ' ' + raw.replace(/SX|SY|[tb]?-?\d+(\.\d+)?/g, n => {
        const y = i++ % 2;
        const v = n === 'SX' ? sr.left - o.left + sr.width * 92 / 520 : n === 'SY' ? sr.top - o.top + sr.height * 96 / 160
          : n[0] === 't' ? +n.slice(1) : n[0] === 'b' ? H - n.slice(1) : n * (y ? H : W) / 100;
        q.push(v); return v.toFixed(1);
      });
      if (!head) w.from = q.slice(0, 2);
      if (q.length) w.to = q.slice(-2);
    }
    wires.forEach((w, i) => {
      const prev = w.late ? null : wires[i - 1], next = w.gone ? null : wires[i + 1];
      const curve = (p, n) => { const y0 = p.to[1] - p.H, y1 = n.from[1], h = (y1 - y0) * .6; return [p.to[0], y0, p.to[0], y0 + h, n.from[0], y1 - h, n.from[0], y1]; };
      let d = w.body; w.pre = 0;
      if (prev) { const c = curve(prev, w); d = 'M ' + at(c.slice(0, 2)) + ' C ' + at(c.slice(2)) + d.replace(/^\s*M \S+ \S+/, ''); }
      if (next) { const c = curve(w, next).map((v, k) => k % 2 ? v + w.H : v); d += ' C ' + at(c.slice(2)); }
      for (const p of [w.a, w.b]) p.setAttribute('d', d);
      w.len = w.b.getTotalLength(); w.last = -1;
      if (prev) { let a = 0, z = Math.min(w.len, innerWidth * 1.3); for (let k = 0; k < 16; k++) { const m = (a + z) / 2; w.b.getPointAtLength(m).y < 0 ? a = m : z = m; } w.pre = a; }
      // In rooms that scroll past, the pen keeps level with your scroll, even on the long sideways sweeps.
      w.map = null;
      if (!w.room.hasAttribute('data-sc-span')) { w.map = []; let top = -1e9; for (let k = 0; k <= 200; k++) { const l = w.len * k / 200; top = Math.max(top, w.b.getPointAtLength(l).y); w.map.push([l, top]); } }
      for (const p of [w.a, w.b]) p.style.strokeDasharray = w.len + ' ' + (w.len + 40);
    });
  }
  function drawWires() {
    for (const w of wires) {
      const s = P[w.room.id]; if (!s.seen) continue;
      const pinned = w.room.hasAttribute('data-sc-span'), q = clamp((vh - s.r.top) / s.r.height);
      let t = pinned ? (w.room.id === 'hello' ? .16 + .84 * smooth(s.p, .1, .95) : .3 * s.enter + .7 * s.p)
        : w.room.id === 'tell' ? clamp(q / .62) : clamp((vh * (1 - .2 * Math.sin(Math.PI * q)) - s.r.top) / s.r.height);
      if (w.late) t = smooth(s.p, .9, 1);
      if (w.gone) { t = s.enter; w.svg.style.opacity = 1 - smooth(s.p, .02, .1); }
      if (w.map && w.room.id !== 'tell' && !calm) {
        const y = vh * (1 - .2 * Math.sin(Math.PI * q)) - s.r.top; let k = w.map.findIndex(m => m[1] >= y), goal = w.len;
        if (k > 0) { const [l0, y0] = w.map[k - 1], [l1, y1] = w.map[k]; goal = l0 + (l1 - l0) * clamp((y - y0) / Math.max(.01, y1 - y0)); }
        if (q >= 1) goal = w.len;
        goal = clamp((goal - w.pre) / (w.len - w.pre)); w.cur = w.cur == null ? goal : w.cur + (goal - w.cur) * .2; t = Math.abs(goal - w.cur) < .002 ? (w.cur = goal) : w.cur;
      }
      if (calm) t = 1;
      if (Math.abs(t - w.last) < .0005 && t !== 1) continue;
      w.last = t;
      w.a.style.strokeDashoffset = w.b.style.strokeDashoffset = (w.len - w.pre) * (1 - t);
      w.svg.style.visibility = t <= .001 ? 'hidden' : 'visible';
    }
  }

  /* ---------- ink drawings, redrawn a few times a second so they breathe ---------- */
  const casts = $$('canvas[data-cast]').map(cv => ({ cv, vis: false, drawn: '' }));
  const castIO = new IntersectionObserver(es => es.forEach(e => { casts.find(c => c.cv === e.target).vis = e.isIntersecting; }), { rootMargin: '10%' });
  casts.forEach(c => castIO.observe(c.cv));
  const paint = (cv, key, mood, b) => { try { window.Cast && Cast.draw(cv, key, mood, b); } catch (e) { console.warn('cast', key, e); } };
  let boil = 0;
  setInterval(() => {
    if (document.hidden) return;
    if (!calm) boil = (boil + 1) % 4;
    for (const c of casts) if (c.vis) {
      const k = c.cv.dataset.cast + c.cv.dataset.mood + boil;
      if (k !== c.drawn) { c.drawn = k; paint(c.cv, c.cv.dataset.cast, c.cv.dataset.mood, boil); }
    }
  }, 190);

  /* ---------- 1 hello: papers at different depths, pulled away along the line ---------- */
  const cols = ['#3D83F7', '#2DD4EE', '#E44AD4', '#4ADE80', '#FBAB2C', '#9745E1'];
  [[6, 14, 34], [21, 8, 22], [38, 19, 26], [55, 9, 40], [71, 22, 24], [88, 10, 36], [94, 41, 22], [48, 44, 20], [4, 82, 28], [39, 90, 24], [62, 70, 20]].forEach(([x, y, s], i) => {
    const e = el('i', '', '+');
    e.style.cssText = `--x:${x}%;--y:${y}%;--s:${s}px;--c:${cols[i % 6]};--d:${-i * .7}s;--a:${i % 3 ? 0 : 20}deg`;
    $('.stars').append(e);
  });
  const FAR = [[58, 12, 54, -14], [70, 6, 46, 9], [83, 15, 58, 22], [94, 30, 48, -8], [50, 32, 40, 16], [64, 28, 44, -20], [90, 58, 50, 12]];
  const NEAR = [[53, 66, 120, -16, 1], [93, 72, 150, 14], [77, -5, 104, 24]];
  const FARM = [[12, 47, 38, -14], [80, 45, 44, 12], [55, 50, 34, 20], [32, 54, 36, -8]], NEARM = [[-3, 60, 70, -14, 1], [84, 62, 82, 12]];
  let sheets = [];
  function laySheets() {
    sheets = [];
    for (const [sel, set] of [['.papers--far', small.matches ? FARM : FAR], ['.papers--near', small.matches ? NEARM : NEAR]]) {
      const box = $(sel); box.textContent = '';
      set.forEach(([x, y, w, r, yel]) => {
        const e = el('div', 'sheet' + (yel ? ' sheet--y' : '')); e.style.setProperty('--w', w + 'px'); box.append(e);
        sheets.push({ e, x, y, r, depth: +box.dataset.depth, ph: sheets.length * 1.7 });
      });
    }
  }
  let mx = 0, my = 0, tx = 0, ty = 0;
  if (matchMedia('(hover:hover)').matches && !calm) addEventListener('pointermove', e => { tx = e.clientX / vw * 2 - 1; ty = e.clientY / vh * 2 - 1; });
  const owner = $('.hello__owner');
  function hello(now) {
    const s = P.hello; if (!s.seen) return;
    mx += (tx - mx) * .06; my += (ty - my) * .06;
    const ex = .24 * vw, ey = 1.04 * vh, n = sheets.length;
    sheets.forEach((q, i) => {
      const k = smooth(s.p, .06 + .5 * i / n, .4 + .5 * i / n), bob = calm ? 0 : Math.sin(now / 1500 + q.ph) * q.depth * .28;
      const x = mix(q.x / 100 * vw - mx * q.depth, ex, k), y = mix(q.y / 100 * vh - my * q.depth + bob, ey, k * k) - Math.sin(k * Math.PI) * vh * .12;
      const turn = q.r + k * 260 + (calm ? 0 : Math.sin(now / 2100 + q.ph) * 4);
      q.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${turn.toFixed(1)}deg) scale(${(1 - k * .82).toFixed(3)})`;
      q.e.style.opacity = k > .97 ? 0 : 1;
    });
    if (!small.matches) owner.style.transform = `translate(${(mx * -7).toFixed(1)}px,${Math.max(0, my * 5).toFixed(1)}px)`;
    owner.dataset.mood = s.p > .66 ? 'after' : 'before';
  }

  /* ---------- 2 website ---------- */
  const siteLi = $$('#siteSteps li'), view = $('.browser__view'), url = $('#siteUrl');
  function site() {
    const s = P.website; if (!s.seen) return;
    const w = smooth(s.p, .1, .38);
    view.style.setProperty('--wipe', w.toFixed(4)); view.style.setProperty('--sq', w > .001 && w < .999 ? 1 : 0);
    url.textContent = w > .5 ? 'your-new-website' : 'your-old-website';
    const at = s.p < .16 ? 0 : s.p < .66 ? 1 : 2;
    siteLi.forEach((l, i) => l.classList.toggle('on', small.matches ? i === at : i <= at));
  }

  /* ---------- 3 the boring job ---------- */
  const st = $$('.st'), jobEnd = $('#jobEnd');
  // Plays by itself once it is on screen, so it never waits on a scroll. Scrolling on hurries it along, but every step
  // still gets time to finish. It only ever moves forward: a small scroll back must not undo a step. Starts afresh once
  // the room is fully off screen. Step 4 is the closing line.
  const DWELL = small.matches ? [2600, 3000, 2600, 1900] : [1700, 2100, 1900, 1700], QUICK = [650, 800, 750, 600];
  let step = -1, since = 0;
  function job(now) {
    const s = P.job, was = step, gone = now - since; if (!s.seen) { if (s.r.top > 0) step = -1; else return; }
    else if (step < 0) { if (s.enter >= .7) step = 0; }
    else if (step < 4) { const want = s.p < .14 ? 0 : s.p < .3 ? 1 : s.p < .46 ? 2 : s.p < .62 ? 3 : 4; if (gone > (want > step ? QUICK[step] : DWELL[step])) step++; }
    if (step === was) return;
    since = now; const at = Math.min(step, 3);
    st.forEach((e, i) => { e.classList.toggle('on', small.matches ? i === at : i <= at); e.classList.toggle('past', i < at); });
    jobEnd.classList.toggle('on', step > 3);
  }

  /* ---------- 4 trades ---------- */
  const T = window.TRADES || [], faces = $('#faces'), tCast = $('#tCast');
  let tr = 0, mood = 'before', open = 0;
  const tc = { cv: tCast, vis: false, drawn: '' }; casts.push(tc); castIO.observe(tCast);
  T.forEach((t, i) => {
    const b = el('button', 'face'); b.type = 'button'; b.id = 'face-' + t.key; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'tPanel');
    const c = el('canvas'); c.width = c.height = 200; c.setAttribute('aria-hidden', 'true'); b.append(c, t.name);
    b.onclick = () => pick(i);
    b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + T.length) % T.length); faces.children[tr].focus(); } };
    faces.append(b);
  });
  function showTrade() {
    const t = T[tr]; if (!t) return;
    [...faces.children].forEach((f, i) => { f.setAttribute('aria-selected', i === tr); f.tabIndex = i === tr ? 0 : -1; });
    $('#tPain').textContent = mood === 'before' ? t.pain : 'Now I only check and say yes.';
    tCast.dataset.cast = t.key; tCast.dataset.mood = mood; tCast.setAttribute('aria-label', 'Ink drawing of ' + t.person); tc.drawn = '';
    $('#tKeep').textContent = t.keep; $('#tPanel').setAttribute('aria-labelledby', 'face-' + t.key);
    $$('.flip button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mood === mood));
    const ul = $('#tJobs'); ul.textContent = '';
    t.jobs.forEach((j, i) => {
      const li = el('li'), b = el('button', '', j.title); b.type = 'button'; b.setAttribute('aria-expanded', i === open);
      b.onclick = () => { open = open === i ? -1 : i; showTrade(); $$('#tJobs>li>button')[i].focus(); };
      li.append(b);
      if (i === open) {
        const m = el('div', 'jobs__more'); m.append(el('p', '', mood === 'before' ? j.before : j.after));
        if (mood === 'after') { const ol = el('ol', 'chain'); j.steps.forEach((x, n) => { const c = el('li', '', x); c.style.setProperty('--i', n); ol.append(c); }); m.append(ol); }
        li.append(m);
      }
      ul.append(li);
    });
  }
  // A small hand taps Clinics a few times, so people see the wall is not just a picture. Gone for good after the first pick.
  const hintOn = faces.children[T.findIndex(t => t.key === 'clinic')]; let hinting = 0;
  if (hintOn) {
    hintOn.insertAdjacentHTML('beforeend', '<svg class="tap" viewBox="0 0 80 100" aria-hidden="true"><path d="M28 96 C14 80 8 66 6 56 C5 48 13 46 17 53 L24 64 L24 14 C24 4 38 4 38 14 L38 42 C46 38 72 42 72 56 C72 76 66 86 62 96 Z" fill="#fff" stroke="#16140f" stroke-width="6" stroke-linejoin="round"/></svg>');
    new IntersectionObserver(([e], io) => { if (hinting < 0) return io.disconnect(); clearTimeout(hinting); hinting = 0; if (e.isIntersecting) hinting = setTimeout(() => hintOn.classList.add('hint'), 1400); else hintOn.classList.remove('hint'); }, { threshold: .9 }).observe(hintOn);
  }
  function pick(i) {
    clearTimeout(hinting); hinting = -1; if (hintOn) hintOn.classList.remove('hint');
    tr = i; open = 0; showTrade();
    if (small.matches) faces.scrollTo({ left: faces.children[i].offsetLeft - vw / 2 + 41, behavior: calm ? 'auto' : 'smooth' });
  }
  $$('.flip button').forEach(b => { b.onclick = () => { mood = b.dataset.mood; if (open < 0) open = 0; showTrade(); }; });
  showTrade();
  const faceIO = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    faceIO.disconnect(); let i = 0;
    (function next() { if (i >= T.length) return; paint(faces.children[i].firstChild, T[i].key, 'after', 0); i++; setTimeout(next, 16); })();
  }, { rootMargin: '60%' });
  faceIO.observe(faces);

  /* ---------- 5 house ---------- */
  let H = null, houseAsked = false; const hv = $('#houseCv');
  function house() {
    const s = P.house, r = s.r;
    // start while people read "Which one is you?", so the house is ready before the boring job plays
    if (!houseAsked && (P.trades.enter > .3 || r.top < vh * 4.4) && r.bottom > -vh) {
      houseAsked = true;
      import('./house.js?v=2').then(m => m.mountHouse(hv, {})).then(h => { H = h; H.resize(); H.setProgress(P.house.p); })
        .catch(e => { $('#house').classList.add('house--flat'); console.warn('house', e); });
    }
    if (H && s.seen) { H.setProgress(s.p); H.setPointer(tx, ty); }
  }

  /* ---------- 6 rolodex ---------- */
  const LOOKS = [
    ['puppet', 'Shadow puppets', 'Old stories, writers, culture'], ['ink', 'Ink cartoon', 'Tips, advice, a bit of humour'],
    ['music', 'A drawing that sings', 'Musicians, festivals, greetings'], ['map', 'Map story', 'Travel, places, history'],
    ['riso', 'Print poster', 'Health and science, made friendly'], ['mystery', 'Retro mystery', 'Puzzles and guessing games'],
    ['stickman', 'Stick figures', 'Office jokes, quick lessons'], ['archive', 'Old film, new notes', 'How things used to be'],
    ['whatif', 'What if', 'Suspense, big ideas'], ['decide', 'You decide', 'Choices, quizzes, safety tips'],
    ['collage', 'Paper collage', 'Memories, family, old brands'], ['kinetic', 'Moving type', 'Product launches and offers']];
  const dex = $('#dex'), N = LOOKS.length;
  const cards = LOOKS.map(([k, name], i) => {
    const c = el('div', 'card'); c.style.setProperty('--tx', (6 + (i % 3) * 31) + '%'); c.style.setProperty('--tc', ['#ffd21f', '#2DD4EE', '#4ADE80', '#FBAB2C'][i % 4]);
    const f = el('div', 'card__face'), im = el('img'), v = el('video');
    im.alt = ''; im.dataset.src = `clips/${k}.jpg`;
    v.muted = v.loop = v.playsInline = true; v.preload = 'none'; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    f.append(im, v, el('div', 'dim')); c.append(el('div', 'card__tab', name), f, el('div', 'card__back')); $('#dexSpin').append(c);
    const li = el('li'), b = el('button', '', name); b.type = 'button'; b.onclick = () => goCard(i); li.append(b); $('#dexTabs').append(li);
    return { c, im, v, k, b };
  });
  function goCard(i) { const e = $('#shorts'), top = e.getBoundingClientRect().top + scrollY; scrollTo({ top: top + (e.offsetHeight - vh) * i / (N - 1), behavior: calm ? 'auto' : 'smooth' }); }
  let dexAt = -1;
  function rolodex() {
    const s = P.shorts;
    if (!s.seen) { if (dexAt >= 0) { cards[dexAt].v.pause(); dexAt = -1; } return; }
    const raw = s.p * (N - 1), i0 = Math.floor(raw), pos = calm ? Math.round(raw) : i0 + smooth(raw - i0, .22, .78), at = Math.min(N - 1, Math.round(pos + (small.matches && !calm ? .15 : 0)));
    const lift = small.matches ? 9 : 15;
    cards.forEach((q, i) => {
      const d = i - pos, cs = q.c.style;
      if (d < -1.02 || d > 4.6) { cs.visibility = 'hidden'; return; }
      cs.visibility = 'visible'; cs.zIndex = d < 0 ? 60 : 50 - i;
      if (!q.im.src) q.im.src = q.im.dataset.src;
      if (d <= 0) { cs.transform = `rotateX(${(d * 178).toFixed(2)}deg)`; cs.opacity = small.matches ? clamp((.42 + d) / .2) : d < -.86 ? clamp((1.02 + d) / .16) : 1; cs.setProperty('--dim', 0); }
      else { cs.transform = `translate3d(0,${(-d * lift).toFixed(1)}px,${(-d * 46).toFixed(1)}px) rotateX(${(d * 1.6).toFixed(2)}deg)`; cs.opacity = clamp(4.6 - d); cs.setProperty('--dim', clamp(d * .16, 0, .6)); }
    });
    if (at === dexAt) return;
    if (dexAt >= 0) cards[dexAt].v.pause();
    dexAt = at;
    if (!calm) {
      for (const j of [at, at + 1]) if (cards[j] && !cards[j].v.src) { cards[j].v.src = `clips/${cards[j].k}.mp4`; cards[j].v.preload = 'auto'; }
      cards[at].v.play().catch(() => {});
    }
    $('#lookName').textContent = LOOKS[at][1]; $('#lookFor').textContent = LOOKS[at][2];
    cards.forEach((c, j) => c.b.setAttribute('aria-current', j === at));
  }
  dex.addEventListener('click', () => goCard((dexAt + 1) % N));

  /* ---------- 7 one long film cut into shorts ---------- */
  const FILMS = [['long-1', 'Ink cartoon'], ['long-2', 'Explainer'], ['long-3', 'Music film']], fc = $('#filmCv'), fx = fc.getContext('2d'), reels = $('#reels');
  const fv = el('video'); fv.muted = fv.loop = fv.playsInline = true; fv.preload = 'none';
  const fp = new Image(); let fOn = false, fk = -1, filmReady = false;
  FILMS.forEach(([, n], i) => { const b = el('button', '', n); b.type = 'button'; b.onclick = () => pickFilm(i); reels.append(b); });
  function pickFilm(i) {
    [...reels.children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    fp.src = `clips/${FILMS[i][0]}.jpg`; fv.pause(); fk = -1;
    if (!calm) { fv.src = `clips/${FILMS[i][0]}.mp4`; if (fOn) fv.play().catch(() => {}); }
  }
  fp.onload = () => { fk = -1; };
  function film() {
    if (P.film.r.top < vh * 2 && !filmReady) { filmReady = true; pickFilm(0); }
    const r = fc.getBoundingClientRect(), on = r.top < vh && r.bottom > 0;
    if (on !== fOn) { fOn = on; if (on && !calm) fv.play().catch(() => {}); else fv.pause(); }
    if (!on) return;
    const k = smooth((vh - r.top) / (vh + r.height), .34, .56), src = fv.readyState >= 2 ? fv : fp.complete && fp.naturalWidth ? fp : null;
    if (!src || (src === fp && k === fk)) return;
    fk = k;
    const W = fc.width, Hh = fc.height, sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight;
    const fh = Math.min(Hh - 8, (W - 8) * 9 / 16), fw = fh * 16 / 9, gap = W * .018, ew = (W - 8 - gap * 4) / 5, eh = ew * 16 / 9;
    fx.clearRect(0, 0, W, Hh);
    for (let i = 0; i < 5; i++) {
      const w = mix(fw / 5, ew, k), h = mix(fh, eh, k), x = mix((W - fw) / 2 + i * fw / 5, 4 + i * (ew + gap), k);
      const y = (Hh - h) / 2 + k * (i % 2 ? 1 : -1) * Math.max(0, Math.min(12, (Hh - eh) / 2 - 4));
      const cw = Math.min(sw, sh * w / h), cx = clamp((i + .5) * sw / 5 - cw / 2, 0, sw - cw);
      fx.save(); fx.beginPath(); fx.roundRect(x - .5, y, w + 1, h, k * 14); fx.clip(); fx.drawImage(src, cx, 0, cw, sh, x - 1, y, w + 2, h); fx.restore();
      if (k > .02) { fx.globalAlpha = clamp(k * 3); fx.lineWidth = 5; fx.strokeStyle = '#ffd21f'; fx.beginPath(); fx.roundRect(x, y, w, h, k * 14); fx.stroke(); fx.globalAlpha = 1; }
    }
  }

  /* ---------- 8 a week of posts ---------- */
  const WEEK = [['Monday', 'LinkedIn', 'A client asked me why good plywood costs more. I cut two pieces and showed them.'],
    ['Tuesday', 'X', 'cheap plywood is cheap twice. once when you buy it, once when it swells'],
    ['Wednesday', 'LinkedIn', 'Three things I check before I say yes to a kitchen. The third one is the tap.'],
    ['Thursday', 'X', 'client: can we skip the sample? me: no. every regret i have started there'],
    ['Friday', 'LinkedIn', 'A photo of the corner nobody notices, and why it took two days.']];
  const days = $('#days'), say = $('#weekSay'), wave = $('#wave');
  for (let i = 0; i < 46; i++) { const b = el('i'); b.style.setProperty('--h', (18 + 74 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .43))).toFixed(0) + '%'); wave.append(b); }
  WEEK.forEach(([d, where, txt], i) => {
    const li = el('li', 'day'), p = el('div', 'post'), b = el('button', '', 'Yes, post it');
    p.style.setProperty('--i', i); p.style.setProperty('--t', [-1.4, 1, -.6, 1.5, -1][i] + 'deg');
    b.type = 'button'; b.setAttribute('aria-pressed', 'false');
    b.onclick = () => {
      const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? 'Lined up' : 'Yes, post it';
      const n = $$('[aria-pressed=true]', days).length;
      say.textContent = n === 5 ? 'That is your week done. Back to work.' : n ? `${n} lined up. The rest wait for you.` : 'Nothing goes out until you press yes.';
    };
    p.append(el('b', '', where), el('p', '', txt), b); li.append(el('h3', '', d), p); days.append(li);
  });
  let weekRun = false, weekT;
  function runWeek() {
    if (weekRun) return; weekRun = true; const bars = [...wave.children];
    if (calm) { bars.forEach(b => b.classList.add('on')); days.classList.add('filled'); return; }
    bars.forEach((b, i) => setTimeout(() => b.classList.add('on'), i * 26)); setTimeout(() => days.classList.add('filled'), 1250);
  }
  $('#noteBtn').onclick = runWeek;
  new IntersectionObserver(es => { clearTimeout(weekT); if (es[0].isIntersecting) weekT = setTimeout(runWeek, 1400); }, { threshold: .45 }).observe(days);

  /* ---------- 10 where to start ---------- */
  const sign = $('#sign'), sp = document.createElementNS(NS, 'path');
  sp.setAttribute('d', 'M92 96C78 84 50 94 50 120C50 146 82 144 94 104L108 34C100 80 94 124 98 136C102 146 118 138 130 120C136 100 156 90 170 98C186 108 180 142 158 142C138 142 134 108 156 96C172 104 188 108 204 100C212 96 210 124 207 141C213 112 229 90 241 94C253 98 243 126 247 136C251 144 264 138 276 122C290 118 305 108 300 96C295 84 275 94 275 116C275 142 300 146 320 122C360 90 420 118 500 92');
  sign.append(sp); const sl = sp.getTotalLength(); sp.style.strokeDasharray = sl + ' ' + sl;
  function tell() {
    if (!P.tell.seen) return; const r = sign.getBoundingClientRect();
    const end = scrollY + vh >= document.documentElement.scrollHeight - 4;
    sp.style.strokeDashoffset = calm || end ? 0 : sl * (1 - smooth(P.tell.enter / .78, .55, 1));
  }
  // Opened from the main site there is a contact form behind this page. Shared on its own, there is not.
  // Phones open this as a full page instead of a pop-up, so the browser bars can shrink and give it the whole screen.
  let from = ''; try { from = sessionStorage.getItem('backroom-from') || ''; } catch (_) {}
  const visiting = !embedded && !!from, steps = history.length;
  function leave() { if (from === 'tap' && history.length === steps) history.back(); else location.href = '/'; }
  if (!embedded && (visiting || small.matches)) { $('#shut').hidden = false; $('#shut').onclick = leave; }
  if (embedded || visiting) { $('#tellForm').hidden = false; $('#tellAsk').hidden = true; }
  $('#tellForm').onsubmit = e => {
    e.preventDefault(); const v = $('#tellJob').value.trim();
    const msg = v ? 'The job I would hand over first: ' + v : '';
    if (embedded && parent.BackRoom) parent.BackRoom.contact(msg);
    else if (visiting) { try { sessionStorage.setItem('backroom-msg', msg); } catch (_) {} location.href = '/#write'; }
  };

  /* ---------- chrome ---------- */
  const rb = $('#roomsBtn'), nav = $('#rooms');
  const setNav = on => { nav.hidden = !on; rb.setAttribute('aria-expanded', on); };
  rb.onclick = () => setNav(nav.hidden);
  nav.onclick = e => {
    const a = e.target.closest('a'); if (!a) return; e.preventDefault(); setNav(false);
    const t = $(a.getAttribute('href')); scrollTo({ top: t.getBoundingClientRect().top + scrollY + 1, behavior: 'instant' });
    const h = $('h1,h2', t); h.tabIndex = -1; h.focus({ preventScroll: true });
  };
  document.addEventListener('click', e => { if (!nav.hidden && !e.target.closest('.rooms,.rooms-btn')) setNav(false); });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!nav.hidden) { setNav(false); rb.focus(); } else if (embedded && parent.BackRoom) parent.BackRoom.close();
  });
  // Opened at a room (/back-room/#house): the page grows after the browser's own jump, so land again once it has settled.
  { const t = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); let moved = false; for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, () => { moved = true; }, { once: true, passive: true });
    if (t && t.matches('.room')) { const land = () => { if (!moved) scrollTo({ top: t.getBoundingClientRect().top + scrollY + 1, behavior: 'instant' }); }; addEventListener('load', () => { land(); document.fonts.ready.then(() => requestAnimationFrame(land)); }); } }
  let nowRoom = '';
  function whereAmI() {
    const c = rooms.find(r => { const b = P[r.id].r; return b.top <= vh * .5 && b.bottom > vh * .5; });
    if (!c || c.id === nowRoom) return;
    nowRoom = c.id; $('#roomsNow').textContent = c.dataset.room;
    const bg = getComputedStyle(c).backgroundColor; if (bg !== 'rgba(0, 0, 0, 0)') { $('meta[name=theme-color]').content = bg; document.body.style.backgroundColor = bg; }
    $$('a', nav).forEach(a => a.getAttribute('href') === '#' + c.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }

  /* ---------- loop ---------- */
  function layout() {
    vh = innerHeight; vw = innerWidth; fc.width = small.matches ? 900 : 1600; fc.height = small.matches ? 512 : 640; fk = -1;
    layWires(); laySheets(); if (H) H.resize();
  }
  function frame(now) {
    if (!document.hidden) { for (const r of rooms) P[r.id] = progress(r); drawWires(); hello(now); site(); job(now); house(); rolodex(); film(); tell(); whereAmI(); }
    requestAnimationFrame(frame);
  }
  if (!small.matches) $('[data-sc-src-mobile]').removeAttribute('data-sc-src-mobile'); else { const v = $('[data-sc-src-mobile]'); v.dataset.scSrc = v.dataset.scSrcMobile; $('.browser__poster').src = 'clips/site-new-m.jpg'; }
  ScrollCraft.mount(document.body);
  layout();
  let lw = innerWidth, rt;
  addEventListener('resize', () => { if (innerWidth === lw && small.matches) return; lw = innerWidth; clearTimeout(rt); rt = setTimeout(layout, 120); });
  new ResizeObserver(layWires).observe($('main'));
  document.fonts.ready.then(layWires);
  requestAnimationFrame(frame);
})();
