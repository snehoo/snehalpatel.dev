/* Homepage motion: the yellow line runs from Snehal's shoe to the door, then the door slowly opens. */
(() => {
  const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm) $('#stage').classList.add('is-open');
  const stage = $('#stage'), me = $('#me'), door = $('#door'), cord = $('#cord'), hero = $('.hero');

  // four jobs round him
  const JOBS = [['quote', 'Quote ready'], ['chat', 'Reply sent'], ['house', 'Plan in 3D'], ['video', 'Video made']];
  const icos = JOBS.map(([k, t], i) => {
    const e = document.createElement('div'), cv = document.createElement('canvas'), b = document.createElement('span'); e.className = 'ico'; e.setAttribute('aria-hidden', 'true'); e.style.setProperty('--n', i);
    cv.width = cv.height = 300; cv.dataset.s = k; cv.dataset.in = .8; b.textContent = t; e.append(cv, b); stage.append(e); return { k, e, cv, b };
  });

  // stickers: redrawn a few times a second, only while on screen
  const list = [...document.querySelectorAll('canvas[data-s]')].map(cv => ({ cv, vis: false }));
  let boil = 0; const paint = o => Stickers.draw(o.cv, o.cv.dataset.s, boil);
  const io = new IntersectionObserver(es => es.forEach(e => { const o = list.find(o => o.cv === e.target); o.vis = e.isIntersecting; if (o.vis && !o.done) { o.done = 1; paint(o); } }), { rootMargin: '15%' });
  list.forEach(o => io.observe(o.cv));
  if (!calm) setInterval(() => { if (document.hidden || document.documentElement.style.overflow === 'hidden') return; boil = (boil + 1) % 4; for (const o of list) if (o.vis && !o.cv.busy) paint(o); }, 210);

  // the line
  const [c0, c1] = cord.children; let len = 0, k = calm ? 1 : 0;
  // Phones and tablets: size everything once per screen width. Browsers hide their bars as you scroll, which changes
  // the height; if the layout followed that, he, the door and the icons would all jump about.
  const stacked = matchMedia('(max-width:900px),(max-width:1100px) and (orientation:portrait)'), touch = matchMedia('(pointer:coarse)'); let lockW = 0, row = null;
  function size() {
    const fixed = stacked.matches || touch.matches, root = document.documentElement;
    if (fixed && lockW === innerWidth) return false;
    lockW = fixed ? innerWidth : 0; fixed ? root.style.setProperty('--vh', innerHeight / 100 + 'px') : root.style.removeProperty('--vh');
    me.style.height = door.style.height = door.style.right = ''; row = null;
    if (!stacked.matches) return true;
    // a clear strip for the icons between the button and his head; he and the door take what is left
    const o = stage.getBoundingClientRect(), H = o.height, W = o.width, top = $('.hero__act .btn').getBoundingClientRect().bottom - o.top, big = W > 560, s = big ? Math.min(104, W * .125) : Math.max(50, Math.min(66, W * .165)), lh = icos[0].b.offsetHeight;
    const need = s * .9 + lh, from = top + (big ? 22 : 12), to = from + need + (big ? 16 : 10), sign = $('.door__sign').offsetHeight + (big ? 44 : 16), foot = parseFloat(getComputedStyle(me).bottom), sill = parseFloat(getComputedStyle(door).bottom);
    me.style.height = Math.min(me.offsetHeight, H - foot - to) + 'px'; door.style.height = Math.min(door.offsetHeight, H - sill - sign - to) + 'px';
    door.style.right = Math.max(parseFloat(getComputedStyle(door).right), $('.door__sign').offsetWidth / 2 + 12 - door.offsetWidth / 2) + 'px'; // the sign is wider than a small door
    const head = Math.min(H - foot - me.offsetHeight, H - sill - door.offsetHeight - sign); row = { s, y: from + Math.max(0, (head - (big ? 16 : 10) - from - need) / 2) };
    return true;
  }
  function lay() {
    if (!size() && len) return;
    const o = stage.getBoundingClientRect(), m = me.getBoundingClientRect(), d = door.getBoundingClientRect(), W = o.width;
    const x0 = m.left - o.left + m.width * .8, y0 = m.bottom - o.top - m.height * .02, x1 = d.left - o.left + d.width * .44, y1 = d.bottom - o.top - d.height * .03;
    const g = x1 - x0, low = Math.min(o.height - 16, y0 + o.height * .05), r = Math.min(30, g * .16), cx = x0 + g * .46;
    const p = `M ${x0} ${y0} C ${x0 + g * .12} ${low + 6}, ${cx - g * .2} ${low}, ${cx} ${low - 4} C ${cx + r * 1.5} ${low - 8}, ${cx + r * 1.3} ${low - r * 2.1}, ${cx} ${low - r * 2} C ${cx - r * 1.3} ${low - r * 1.9}, ${cx - r * 1.1} ${low - 2}, ${cx + r * .6} ${low} C ${cx + g * .34} ${low + 4}, ${x1 - g * .02} ${low - 6}, ${x1} ${y1}`;
    for (const e of [c0, c1]) e.setAttribute('d', p);
    len = c1.getTotalLength(); for (const e of [c0, c1]) e.style.strokeDasharray = len + ' ' + (len + 40); draw(); place();
  }
  function draw() { for (const e of [c0, c1]) e.style.strokeDashoffset = len * (1 - k); cord.style.visibility = k > .002 ? 'visible' : 'hidden'; }

  // Icons only go where there is room. Everything that matters (him, the door and its sign, the words, the
  // button, the line) is measured, then each icon takes the free spot nearest to where it would like to be.
  const box = (l, t, r, b) => ({ l, t, r, b }), hit = (a, b, g) => a.l < b.r + g && a.r > b.l - g && a.t < b.b + g && a.b > b.t - g;
  function place() {
    const o = stage.getBoundingClientRect(), W = o.width, H = o.height, rel = r => box(r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top), no = [];
    for (const e of document.querySelectorAll('.hero__copy > *:not(.hero__act), .hero__act > *')) { const g = document.createRange(); g.selectNodeContents(e); for (const r of e.matches('.btn') ? [e.getBoundingClientRect()] : g.getClientRects()) no.push(rel(r)); }
    const m = rel(me.getBoundingClientRect()), mw = m.r - m.l, mh = m.b - m.t;
    for (const [a, b, c, d] of [[.12, 0, .8, .32], [0, .28, 1, .64], [.12, .6, .82, .88], [0, .85, .92, 1]]) no.push(box(m.l + mw * a, m.t + mh * b, m.l + mw * c, m.t + mh * d));
    const d = rel(door.getBoundingClientRect()), dh = d.b - d.t; no.push(box(d.l, d.t - dh * .03, d.r, d.b + dh * .1), rel($('.door__sign').getBoundingClientRect()));
    for (let i = 0; i <= len; i += 14) { const q = c1.getPointAtLength(i); no.push(box(q.x - 9, q.y - 9, q.x + 9, q.y + 9)); }
    const small = W <= 560, pad = 13, gap = (m.r + d.l) / 2, low = H * .84, lw = icos.map(f => f.b.offsetWidth), lh = icos[0].b.offsetHeight; let best = null;
    if (row) { // one even row, always all four
      const edge = small ? 14 : W * .07, cell = (W - edge * 2) / icos.length;
      best = { s: row.s, put: icos.map((f, i) => { const w = Math.max(row.s, lw[i]), x = edge + cell * (i + .5) - w / 2; return { f, b: box(x, row.y, x + w, row.y + row.s * .9 + lh) }; }) };
    } else {
      // two on each side of him: level with his head, and lower down
      const want = { quote: [m.l - 30, m.t + mh * .03], chat: [gap, m.t + mh * .03], house: [gap, m.t + mh * .49], video: [m.l - 70, m.t + mh * .5] };
      for (let s = Math.min(126, Math.max(96, W * .08)); s >= 72; s *= .96) {
        const put = [];
        icos.forEach((f, i) => {
          const w = Math.max(s, lw[i]), h = s * .9 + lh, [wx, wy] = want[f.k]; let win = null, min = 1e9;
          for (let y = 14; y <= H - h - 14; y += 6) for (let x = 12; x <= W - w - 12; x += 6) {
            const c = Math.hypot((x + w / 2 - wx) * 1.5, y + h / 2 - wy); if (c >= min) continue;
            const b = box(x, y, x + w, y + h); if (no.some(n => hit(b, n, pad)) || put.some(n => hit(b, n.b, 14))) continue;
            min = c; win = { f, b, c };
          }
          if (win) put.push(win);
        });
        const far = Math.max(...put.map(q => q.c)), mid = (put.find(q => q.f.k === 'house') || { c: 1e9 }).c; // the house has the tightest spot, between his elbow and the door: shrink a little to fit it there
        if (put.length === icos.length && (!best || far < best.far - 40 || mid < best.mid - 25)) best = { s, put, far, mid };
        if (best && best.far < 130 && best.mid < 30) break;
      }
      best = best || { s: 64, put: [] };
    }
    for (const f of icos) { const w = best.put.find(q => q.f === f); f.e.classList.toggle('off', !w); if (w) Object.assign(f.e.style, { left: w.b.l + 'px', top: w.b.t + 'px', width: w.b.r - w.b.l + 'px' }); f.cv.style.width = best.s + 'px'; f.cv.style.marginBottom = -best.s * .1 + 'px'; }

    // plus signs in a few blues, scattered where nothing else is
    const sky = $('.hero__sky'), blue = ['#3D83F7', '#7FB2FF', '#2A5FC4', '#2DD4EE', '#A9CBFF', '#1F4796'], all = no.concat(best.put.map(q => q.b)); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; sky.textContent = '';
    for (let i = 0, tries = 0, n = Math.max(11, Math.min(20, W * H / 62000)); i < n && tries < 600; tries++) {
      const z = [15, 34, 21, 27, 13, 40, 18][i % 7] * (small ? .8 : 1), x = 6 + rnd() * (W - z - 12), y = 8 + rnd() * (low - z - 16), q = box(x, y, x + z * .6, y + z); if (all.some(n => hit(q, n, 7))) continue;
      all.push(box(x - 24, y - 24, x + z + 24, y + z + 24)); const e = document.createElement('i'); e.textContent = '+'; e.style.cssText = `left:${x}px;top:${y}px;font-size:${z}px;color:${blue[i % 6]};animation-delay:${-rnd() * 6}s;animation-duration:${3.4 + rnd() * 3}s`; sky.append(e); i++;
    }
  }

  // A tap squashes the icon, then it pops, bursts and does its job. It settles back on its own.
  function play(f) {
    if (f.cv.busy || f.e.classList.contains('off')) return; f.cv.busy = true; const t0 = performance.now(), HOLD = 3000; f.e.classList.add('did');
    (function step(now) {
      const t = Math.max(0, now - t0), end = t > HOLD, q = Math.min(1, Math.max(0, (t - 130) / 560));
      const z = calm ? 1 : t < 130 ? 1 - .24 * (t / 130) : 1 - .24 * Math.exp(-6 * q) * Math.cos(q * 11) , k = calm ? (end ? 0 : 1) : end ? Math.max(0, 1 - (t - HOLD) / 260) : Math.min(1, Math.max(0, (t - 150) / 950));
      if (end) f.e.classList.remove('did');
      if (t > HOLD + 270) { f.cv.busy = false; Stickers.draw(f.cv, f.k, boil); return; }
      Stickers.draw(f.cv, f.k, boil, { k, z, r: calm ? 0 : Math.sin(q * 15) * .13 * (1 - q), t: calm ? 0 : (t - 130) / 720 }); requestAnimationFrame(step);
    })(t0);
  }
  for (const f of icos) { f.e.addEventListener('click', () => { touched = performance.now(); play(f); }); }
  // now and then one does its job by itself, so nobody has to guess that they move
  let touched = 0, turn = 0;
  if (!calm) setInterval(() => { if (document.hidden || scrollY > innerHeight * .5 || document.documentElement.style.overflow === 'hidden' || performance.now() - touched < 9000 || performance.now() < 7000) return; const on = icos.filter(f => !f.e.classList.contains('off')); if (on.length) play(on[turn++ % on.length]); }, 5600);

  const start = performance.now() + 500, tag = $('#tag');
  function tick(now) {
    if (k < 1 && now > start) { const t = Math.min(1, (now - start) / 1500); k = t * t * (3 - 2 * t); draw(); if (t === 1) { k = 1; setTimeout(() => stage.classList.add('is-open'), 700); } }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  new IntersectionObserver(([e]) => { tag.classList.toggle('on', !e.isIntersecting); tag.tabIndex = e.isIntersecting ? -1 : 0; }, { rootMargin: '-30% 0px 0px' }).observe(hero);
  new ResizeObserver(lay).observe(stage); me.complete ? lay() : me.addEventListener('load', lay); document.fonts.ready.then(() => { lockW = 0; lay(); });
})();
