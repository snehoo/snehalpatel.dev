/* Homepage motion: stickers that breathe and drift, and the yellow line from Snehal's shoe to the door. */
(() => {
  const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = $('#stage'), me = $('#me'), door = $('#door'), cord = $('#cord'), hero = $('.hero');

  // stars
  const cols = ['#3D83F7', '#2DD4EE', '#E44AD4', '#4ADE80', '#FBAB2C', '#9745E1'];
  [[5, 9, 30], [18, 5, 20], [35, 12, 24], [52, 6, 34], [74, 24, 22], [96, 30, 30], [3, 74, 24], [31, 78, 28], [80, 14, 18], [49, 30, 16]].forEach(([x, y, s], i) => {
    const e = document.createElement('i'); e.textContent = '+'; e.style.cssText = `--x:${x}%;--y:${y}%;--s:${s}px;--c:${cols[i % 6]};--d:${-i * .7}s`; $('.hero__sky').append(e);
  });

  // stickers: redrawn a few times a second, only while on screen
  const list = [...document.querySelectorAll('canvas[data-s]')].map(cv => ({ cv, vis: false }));
  let boil = 0; const paint = o => Stickers.draw(o.cv, o.cv.dataset.s, boil);
  const io = new IntersectionObserver(es => es.forEach(e => { const o = list.find(o => o.cv === e.target); o.vis = e.isIntersecting; if (o.vis && !o.done) { o.done = 1; paint(o); } }), { rootMargin: '15%' });
  list.forEach(o => io.observe(o.cv));
  if (!calm) setInterval(() => { if (document.hidden || document.documentElement.style.overflow === 'hidden') return; boil = (boil + 1) % 4; for (const o of list) if (o.vis) paint(o); }, 210);

  // the line
  const [c0, c1] = cord.children; let len = 0, k = calm ? 1 : 0;
  function lay() {
    const o = stage.getBoundingClientRect(), m = me.getBoundingClientRect(), d = door.getBoundingClientRect(), W = o.width;
    const x0 = m.left - o.left + m.width * .8, y0 = m.bottom - o.top - m.height * .02, x1 = d.left - o.left + d.width * .44, y1 = d.bottom - o.top - d.height * .03;
    const g = x1 - x0, low = Math.min(o.height - 16, y0 + o.height * .05), r = Math.min(30, g * .16), cx = x0 + g * .46;
    const p = `M ${x0} ${y0} C ${x0 + g * .12} ${low + 6}, ${cx - g * .2} ${low}, ${cx} ${low - 4} C ${cx + r * 1.5} ${low - 8}, ${cx + r * 1.3} ${low - r * 2.1}, ${cx} ${low - r * 2} C ${cx - r * 1.3} ${low - r * 1.9}, ${cx - r * 1.1} ${low - 2}, ${cx + r * .6} ${low} C ${cx + g * .34} ${low + 4}, ${x1 - g * .02} ${low - 6}, ${x1} ${y1}`;
    for (const e of [c0, c1]) e.setAttribute('d', p);
    len = c1.getTotalLength(); for (const e of [c0, c1]) e.style.strokeDasharray = len + ' ' + (len + 40); draw(); place();
  }
  function draw() { for (const e of [c0, c1]) e.style.strokeDashoffset = len * (1 - k); cord.style.visibility = k > .002 ? 'visible' : 'hidden'; }

  // Stickers only go where there is room. Everything that matters (him, the door and its sign, the words, the
  // button, the line) is measured, then each sticker takes the free spot nearest to where it would like to be.
  const box = (l, t, r, b) => ({ l, t, r, b }), hit = (a, b, g) => a.l < b.r + g && a.r > b.l - g && a.t < b.b + g && a.b > b.t - g;
  function place() {
    const o = stage.getBoundingClientRect(), W = o.width, H = o.height, rel = r => box(r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top), no = [];
    for (const e of document.querySelectorAll('.hero__copy > *:not(.hero__act), .hero__act > *')) { const g = document.createRange(); g.selectNodeContents(e); for (const r of e.matches('.btn') ? [e.getBoundingClientRect()] : g.getClientRects()) no.push(rel(r)); }
    const m = rel(me.getBoundingClientRect()), mw = m.r - m.l, mh = m.b - m.t;
    for (const [a, b, c, d] of [[.12, 0, .8, .32], [0, .28, 1, .64], [.12, .6, .82, .88], [0, .85, .92, 1]]) no.push(box(m.l + mw * a, m.t + mh * b, m.l + mw * c, m.t + mh * d));
    const d = rel(door.getBoundingClientRect()), dh = d.b - d.t; no.push(box(d.l, d.t - dh * .03, d.r, d.b + dh * .1), rel($('.door__sign').getBoundingClientRect()));
    for (let i = 0; i <= len; i += 14) { const q = c1.getPointAtLength(i); no.push(box(q.x - 9, q.y - 9, q.x + 9, q.y + 9)); }
    const small = W <= 560, pad = small ? 9 : 18, cx = (m.l + m.r) / 2, gap = (m.r + d.l) / 2;
    const want = { quote: [m.l - 30, m.t + mh * .02], video: [m.l - 30, m.t + mh * .42], star: [gap, m.t - mh * .02], house: [gap, m.t + mh * .4], chat: [d.r, d.t - dh * .25] };
    let best = null;
    for (let s = Math.min(150, Math.max(small ? 70 : 104, W * .096)); s >= 44; s *= .92) {
      const put = [];
      for (const f of fl) {
        const [wx, wy] = want[f.k]; let win = null, low = 1e9;
        for (let y = 24; y <= H - s - 24; y += 6) for (let x = 14; x <= W - s - 14; x += 6) {
          const c = Math.hypot(x + s / 2 - wx, y + s / 2 - wy); if (c >= low) continue;
          const b = box(x, y, x + s, y + s); if (no.some(n => hit(b, n, pad)) || put.some(n => hit(b, n.b, pad))) continue;
          low = c; win = { f, b };
        }
        if (win) put.push(win);
      }
      if (!best || put.length > best.put.length) best = { s, put };
      if (put.length === fl.length) break;
    }
    for (const f of fl) { const w = best.put.find(q => q.f === f); f.e.hidden = !w; if (w) f.e.style.cssText += `;left:${w.b.l}px;top:${w.b.t}px;width:${best.s}px`; }
  }

  // drift: pointer on a computer, scroll on a phone
  const fl = [...document.querySelectorAll('.fl')].map(e => ({ e, d: +e.dataset.depth, k: e.querySelector('canvas').dataset.s })); let tx = 0, ty = 0, x = 0, y = 0;
  if (!calm && matchMedia('(hover: hover)').matches) hero.addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
  const start = performance.now() + 500, tag = $('#tag');
  function tick(now) {
    if (k < 1 && now > start) { const t = Math.min(1, (now - start) / 1500); k = t * t * (3 - 2 * t); draw(); if (t === 1) { k = 1; stage.classList.add('is-open'); setTimeout(() => stage.classList.remove('is-open'), 900); } }
    if (!calm && scrollY < innerHeight * 1.2) { x += (tx - x) * .07; y += (ty - y) * .07; for (const f of fl) { f.e.style.setProperty('--mx', (-x * f.d * .4).toFixed(1) + 'px'); f.e.style.setProperty('--my', (-y * f.d * .4).toFixed(1) + 'px'); } }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  new IntersectionObserver(([e]) => { tag.classList.toggle('on', !e.isIntersecting); tag.tabIndex = e.isIntersecting ? -1 : 0; }, { rootMargin: '-30% 0px 0px' }).observe(hero);
  new ResizeObserver(lay).observe(stage); me.complete ? lay() : me.addEventListener('load', lay); document.fonts.ready.then(lay);
})();
