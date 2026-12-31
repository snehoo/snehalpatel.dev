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
    len = c1.getTotalLength(); for (const e of [c0, c1]) e.style.strokeDasharray = len + ' ' + (len + 40); draw();
  }
  function draw() { for (const e of [c0, c1]) e.style.strokeDashoffset = len * (1 - k); cord.style.visibility = k > .002 ? 'visible' : 'hidden'; }

  // drift: pointer on a computer, scroll on a phone
  const fl = [...document.querySelectorAll('.fl')].map(e => ({ e, d: +e.dataset.depth })); let tx = 0, ty = 0, x = 0, y = 0;
  if (!calm && matchMedia('(hover: hover)').matches) hero.addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
  const start = performance.now() + 500, tag = $('#tag');
  function tick(now) {
    if (k < 1 && now > start) { const t = Math.min(1, (now - start) / 1500); k = t * t * (3 - 2 * t); draw(); if (t === 1) { k = 1; stage.classList.add('is-open'); setTimeout(() => stage.classList.remove('is-open'), 900); } }
    if (!calm && scrollY < innerHeight * 1.2) { x += (tx - x) * .07; y += (ty - y) * .07; for (const f of fl) { f.e.style.setProperty('--mx', (-x * f.d).toFixed(1) + 'px'); f.e.style.setProperty('--my', (-y * f.d - scrollY * f.d * .006).toFixed(1) + 'px'); } }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  new IntersectionObserver(([e]) => { tag.classList.toggle('on', !e.isIntersecting); tag.tabIndex = e.isIntersecting ? -1 : 0; }, { rootMargin: '-30% 0px 0px' }).observe(hero);
  new ResizeObserver(lay).observe(stage); me.complete ? lay() : me.addEventListener('load', lay);
})();
