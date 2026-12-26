/* The opening: three cursors work on the last word of the headline, one word after another.
   Words and order are in index.html (.slot). Everything here is decoration: the headline reads fine without it. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const IO = 'cubic-bezier(.65,0,.35,1)', OUT = 'cubic-bezier(.23,1,.32,1)';

let held = false; // the pause button stops the opening and the wave in the big letters

export function hero(stage) {
  const next = $('.next', stage), words = $$('.word', stage), pics = $$('.pic img', stage), pal = $('.pal', stage), tools = $('.tools', stage);
  const [design, social, brand] = $$('.cur', stage), cursors = [design, social, brand];
  let run = 0, i = 0, seen = true, wake = [];
  const STOP = {};
  const still = () => held || !seen || document.hidden;
  // Waits, and quietly stops when the opening was restarted (new screen size)
  const wait = async (ms, my) => { await new Promise(r => setTimeout(r, ms)); while (still()) await new Promise(r => wake.push(r)); if (my !== run) throw STOP; };
  const go = () => { if (!still()) { wake.forEach(r => r()); wake = []; } };

  const box = el => { const a = el.getBoundingClientRect(), b = stage.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; };
  const css = p => `translate(${p[0]}px,${p[1]}px)`;
  const put = (c, x, y) => { c.at = [x, y]; c.style.transform = css(c.at); };
  const move = (c, x, y, ms, easing = IO) => { const from = c.at || [x, y]; put(c, x, y); c.animate([{ transform: css(from) }, { transform: css(c.at) }], { duration: ms, easing }); };
  const show = (el, on = true) => el.classList.toggle('in', on);
  const press = c => c.firstElementChild.animate([{ transform: 'scale(1)' }, { transform: 'scale(.84)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease' });
  const under = (el, w, gap) => { const W = stage.clientWidth; el.style.left = Math.max(12, Math.min(W - el.offsetWidth - 12, w.x + w.w / 2 - el.offsetWidth / 2)) + 'px'; el.style.top = w.y + w.h + gap + 'px'; };

  function clean() {
    cursors.forEach(c => show(c, false)); [pal, tools].forEach(p => show(p, false));
    words.forEach(w => { w.getAnimations({ subtree: true }).forEach(a => a.cancel()); w.classList.remove('drag', 'round', 'tint', 'mark', 'bold', 'drawn', 'corners'); });
  }
  async function swap(to, my) {
    const old = words.find(w => w.classList.contains('on')), neu = words[to];
    if (old !== neu) {
      const x = next.getBoundingClientRect().left;
      old.animate([{ transform: 'none', opacity: 1 }, { transform: 'perspective(6em) translateY(-.12em) rotateX(82deg)', opacity: 0 }], { duration: 240, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
      await wait(230, my);
      old.classList.remove('on'); neu.classList.add('on'); clean();
      const dx = x - next.getBoundingClientRect().left;
      next.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 520, easing: OUT });
      neu.animate([{ transform: 'perspective(6em) translateY(.14em) rotateX(-84deg) skewX(-14deg)', opacity: .1 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: OUT });
      pics.forEach((p, k) => { p.classList.toggle('was', p.classList.contains('on') && k !== to); p.classList.toggle('on', k === to); });
      await wait(420, my);
    }
    return box(neu);
  }
  const acts = [
    // Website: a box is dragged over the word, its corners are rounded and it gets a colour
    async (el, w, my) => {
      const p = w.h * .02, L = w.x - w.h * .06, R = w.x + w.w + w.h * .06, T = w.y - p, B = w.y + w.h + p;
      put(design, w.x + w.w * .5, B + w.h * .28); show(design); await wait(350, my);
      design.classList.remove('flip'); move(design, L, B, 620); await wait(660, my);
      press(design); el.classList.add('drag');
      const t = { duration: 760, easing: IO, fill: 'both' };
      $('.fill', el).animate([{ clipPath: 'inset(100% 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], t);
      $('.frame', el).animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], t);
      move(design, R, T, 760); design.classList.toggle('flip', R + 74 > stage.clientWidth); await wait(800, my);
      el.classList.add('corners'); await wait(380, my);
      move(design, R - w.h * .16, T + w.h * .16, 420); el.classList.add('round'); await wait(560, my);
      under(pal, w, w.h * .12); show(pal); await wait(200, my);
      const dots = $$('i', pal);
      for (const k of [1, 2]) { const d = box(dots[k]); move(design, d.x + d.w * .55, d.y + d.h * .6, k === 1 ? 620 : 380); await wait(k === 1 ? 740 : 460, my); design.classList.remove('flip'); }
      press(design); dots.forEach((d, k) => d.classList.toggle('on', k === 2)); el.classList.add('tint');
      await wait(1500, my); dots.forEach(d => d.classList.remove('on'));
    },
    // Campaign: the word is selected and made bold
    async (el, w, my) => {
      const y = w.y + w.h * 1.04;
      put(social, w.x - w.h * .2, y + w.h * .3); show(social); await wait(300, my);
      move(social, w.x, y, 420); await wait(460, my);
      press(social); el.classList.add('mark');
      $('.hl', el).animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 780, easing: IO, fill: 'both' });
      move(social, w.x + w.w + w.h * .06, y, 780); await wait(900, my);
      under(tools, w, w.h * .16); show(tools); await wait(160, my);
      const b = box(tools.firstElementChild); move(social, b.x + b.w * .5, b.y + b.h * .7, 620); await wait(720, my);
      press(social); tools.firstElementChild.classList.add('on'); el.classList.add('bold');
      await wait(1500, my); tools.firstElementChild.classList.remove('on');
    },
    // Brand: circled with a marker
    async (el, w, my) => {
      const line = $('.ring path', el), r = box($('.ring', el)), N = line.getTotalLength();
      const at = k => { const q = line.getPointAtLength(N * k); return [r.x + q.x / 300 * r.w, r.y + q.y / 120 * r.h]; };
      put(brand, r.x + r.w * .9, r.y - w.h * .1); show(brand); await wait(300, my);
      const a = at(0); move(brand, a[0], a[1], 460); await wait(520, my);
      const t = { duration: 1150, easing: IO, fill: 'both' };
      el.classList.add('drawn');
      line.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], t);
      brand.animate(Array.from({ length: 33 }, (_, k) => ({ transform: css(at(k / 32)) })), t).finished.then(x => x.cancel(), () => {});
      brand.at = at(1); brand.style.transform = css(brand.at);
      await wait(1250, my); move(brand, brand.at[0] + w.h * .4, brand.at[1] + w.h * .75, 700); await wait(1500, my);
    },
    // Big thing: everyone comes together
    async (el, w, my) => {
      const y = w.y + w.h * 1.12, W = Math.max(w.w, 270), X = Math.min(w.x + w.w / 2 - W / 2, stage.clientWidth - W * 1.1); design.classList.remove('flip');
      [[design, .04, -.5], [social, .55, .2], [brand, .94, .7]].forEach(([c, x, dx], k) => {
        put(c, X + W * (x + dx * .2), y + w.h * .32); show(c); move(c, X + W * x, y + w.h * [.02, .16, .04][k], 760 + k * 90, OUT);
      });
      await wait(900, my);
      for (let n = 0; n < 2; n++) for (const c of [design, social, brand]) { const [x, q] = c.at; c.animate([{ transform: css([x, q]) }, { transform: css([x, q - w.h * .12]) }, { transform: css([x, q]) }], { duration: 420, easing: 'ease' }); await wait(170, my); }
      await wait(1300, my);
    },
  ];
  async function play() {
    const my = ++run; clean();
    try { await wait(60, my); for (;;) { const w = await swap(i, my); await acts[i](words[i], w, my); i = (i + 1) % acts.length; } }
    catch (e) { if (e !== STOP) throw e; }
  }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe(stage);
  document.addEventListener('visibilitychange', go);
  const btn = $('.pause', stage);
  btn.hidden = false;
  btn.addEventListener('click', () => { held = !held; btn.classList.toggle('off', held); btn.setAttribute('aria-label', held ? 'Play the animation' : 'Pause the animation'); go(); });

  // The visitor gets a cursor too
  const you = $('.you-tag', stage); let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  const tick = () => { x += (tx - x) * .22; y += (ty - y) * .22; you.style.transform = css([x, y]); raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(tick) : 0; };
  stage.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = stage.getBoundingClientRect(); tx = e.clientX - b.left + 14; ty = e.clientY - b.top + 18;
    if (!you.classList.contains('in')) { x = tx; y = ty; } show(you, !e.target.closest('a,button')); raf = raf || requestAnimationFrame(tick); });
  stage.addEventListener('pointerleave', () => show(you, false));
  let size = innerWidth, t = 0;
  addEventListener('resize', () => { if (innerWidth !== size) { size = innerWidth; clearTimeout(t); run++; clean(); t = setTimeout(play, 250); } });
  document.fonts.ready.then(() => setTimeout(play, 700));
}

/* The big NEXEX letters. set(n) says how many should stand: they pop up one after another, and fold away again
   when the page goes back up. A pointer presses a letter flat, and a wave runs through now and then. */
export function letters(name, changed) {
  const L = $$('svg', name).map(el => ({ el, s: 1, v: 0, to: 1 })), N = L.length, LOW = .3;
  let raf = 0, last = 0, away = 0, goal = N, up = N, timer = 0, hit = -1, inView = false, stood = true; // stood: all letters have reached full height
  const draw = l => { l.el.style.transform = `scaleY(${Math.max(0, l.s).toFixed(4)})`; };
  const step = n => {
    const dt = Math.min(.032, (n - last) / 1000 || .016); last = n; let busy = false;
    for (const l of L) { // a spring: quick on the way down, soft with a small bounce on the way up
      const down = l.to < l.s, k = down ? 260 : 110, d = down ? 30 : 12;
      for (let i = 0; i < 2; i++) { l.v += (k * (l.to - l.s) - d * l.v) * dt / 2; l.s += l.v * dt / 2; }
      if (Math.abs(l.to - l.s) + Math.abs(l.v) > .002) busy = true; else { l.s = l.to; l.v = 0; }
      draw(l);
    }
    raf = busy ? requestAnimationFrame(step) : 0;
    if (!stood && up === N && L.every(l => l.s > .97)) { stood = true; changed(); }
  };
  const move = () => { L.forEach((l, k) => { l.to = k >= up ? 0 : k === hit ? LOW : 1; }); if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const press = i => { if (i !== hit) { hit = i; move(); } };
  const next = () => { timer = 0; if (up === goal) return; up += Math.sign(goal - up); away = Date.now(); if (up < N && stood) { stood = false; changed(); } move(); timer = setTimeout(next, 75); };
  const at = e => { away = Date.now(); const b = name.getBoundingClientRect(); press(Math.max(0, Math.min(N - 1, Math.floor((e.clientX - b.left) / b.width * N)))); };
  const leave = () => { away = Date.now(); press(-1); };
  ['pointerdown', 'pointermove'].forEach(t => name.addEventListener(t, at));
  ['pointerleave', 'pointercancel'].forEach(t => name.addEventListener(t, leave));
  name.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') leave(); });
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(name);
  const free = () => inView && up === N && !held && !document.hidden && !name.matches(':hover') && Date.now() - away > 2500;
  (async () => { const nap = ms => new Promise(r => setTimeout(r, ms));
    for (;; await nap(3600)) { if (!free()) continue; for (let i = 0; i < N && free(); i++) { press(i); await nap(190); } if (!name.matches(':hover')) press(-1); } })();
  return {
    set(n, now) { goal = n; if (now) { up = n; stood = n === N; L.forEach((l, k) => { l.s = l.to = k < n ? 1 : 0; draw(l); }); } else if (!timer) next(); },
    get ready() { return stood; },
  };
}
