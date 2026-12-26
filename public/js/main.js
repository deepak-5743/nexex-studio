import { hero, letters } from './hero.js';
import { projects } from './projects.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
$('#yr').textContent = new Date().getFullYear();

/* ---------- Work: built from work/projects.js ---------- */
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const saver = navigator.connection?.saveData;
function fill(kind) {
  const list = projects.filter(p => p.kind === kind), el = $('#' + kind);
  el.classList.add(...(kind === 'previous' && list.length <= 4 ? ['wide'] : list.length > 8 ? ['grid', 'many'] : ['grid']));
  el.innerHTML = list.map(p => `<article class="job" data-type="${esc(p.type)}">
    <div class="shots"><div class="lap"><img src="work/${esc(p.pictures)}-laptop.webp" width="1200" height="750" loading="lazy" decoding="async" alt="${esc(p.title)} on a laptop">${p.video && !calm && !saver ? `<video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-src="work/${esc(p.pictures)}.mp4"></video>` : ''}</div>
    <div class="pho"><img src="work/${esc(p.pictures)}-phone.webp" width="480" height="1039" loading="lazy" decoding="async" alt="${esc(p.title)} on a phone"></div></div>
    <div class="txt"><h3>${esc(p.title)}</h3>${kind === 'concept' || p.area ? `<p class="meta">${esc(kind === 'concept' ? 'Concept project' : p.area)}</p>` : ''}<p class="line">${esc(p.line)}</p><a class="btn like" href="#start" data-ref="${esc(p.title + (kind === 'concept' ? ' (concept project)' : ''))}" data-clip="${esc(p.pictures)}" data-video="${p.video ? 1 : ''}" aria-label="Build something like this: ${esc(p.title)}"><span>Build something like this</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a></div></article>`).join('');
  return list;
}
const previous = fill('previous'); fill('concept');
const types = [...new Set(previous.map(p => p.type))];
if (previous.length > 8 && types.length > 1) {
  const f = $('#filter'); f.hidden = false;
  f.innerHTML = ['All', ...types].map((t, i) => `<button type="button" aria-pressed="${!i}">${esc(t)}</button>`).join('');
  f.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', f).forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.job', $('#previous')).forEach(j => { j.hidden = b !== f.firstChild && j.dataset.type !== b.textContent; });
    measure(); frame();
  });
}
const play = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
  clearTimeout(v.soon); if (!on) return v.pause();
  // Wait until someone stops here. Starting videos while the page flies past makes scrolling stick
  v.soon = setTimeout(() => {
    if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); }
    v.play().catch(() => {});
  }, 450);
}), { threshold: .35 });
$$('.lap video').forEach(v => play.observe(v));

/* ---------- Search: every time it comes into view, someone searches and your business climbs to the top ---------- */
{
  const box = $('.d-find'), input = $('input', box), text = input.value;
  let id = 0, own = false; // own: the visitor has typed something
  const stop = () => { clearInterval(id); clearTimeout(id); };
  const climb = () => { stop(); id = setTimeout(() => box.classList.add('go'), 380); };
  const search = () => { stop(); box.classList.remove('go'); let i = 0; input.value = '';
    id = setInterval(() => { input.value = text.slice(0, ++i); if (i === text.length) climb(); }, 55); };
  if (calm) box.classList.add('go');
  else new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) { if (!own) { stop(); box.classList.remove('go'); } }
    else if (e.intersectionRatio >= .4 && !own && !box.classList.contains('go')) search();
  }, { threshold: [0, .4] }).observe(box);
  input.addEventListener('focus', () => { stop(); if (!own) { input.value = ''; box.classList.remove('go'); } });
  input.addEventListener('input', () => { own = !!input.value; stop(); box.classList.remove('go'); if (own) climb(); });
  input.addEventListener('blur', () => { if (!input.value.trim()) { own = false; input.value = text; climb(); } });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
}
/* The X is drawn every time it comes into view */
new IntersectionObserver(([e]) => { const d = e.target; if (e.intersectionRatio >= .4 || calm) d.classList.add('go'); else if (!e.isIntersecting) d.classList.remove('go'); }, { threshold: [0, .4] }).observe($('.d-brand'));

/* ---------- Scroll ---------- */
const open = $('.open'), name = $('.name'), say = $('.say h2'), build = $('#build'), bar = $('#bar'), line = $('.p1'), path = $('.path');
const laps = $$('.lap'), phos = $$('.pho'), posts = $$('.d-post span'), toned = $$('[data-tone]');
const TONE = { dark: '#161817', light: '#ffffff', cream: '#f1f2f0' };
say.innerHTML = say.textContent.split(' ').map(w => `<span>${esc(w)}</span>`).join(' ');
const sayWords = $$('span', say);
let pos = new Map(), VH = innerHeight, VW = innerWidth, lastY = scrollY;
function measure() {
  VH = innerHeight; VW = innerWidth; pos = new Map();
  for (const e of [open, name, say, build, path, ...toned, ...laps.map(l => l.parentElement), ...posts.map(p => p.parentElement)]) {
    const r = e.getBoundingClientRect(); pos.set(e, { t: r.top + scrollY, h: r.height });
  }
}
const seen = (e, m = 0) => { const p = pos.get(e); return p.h && p.t - scrollY < VH + m && p.t + p.h - scrollY > -m; };
const rise = (e, from = 1, to = .25) => { const p = pos.get(e); return clamp((VH * from - (p.t - scrollY)) / (VH * (from - to))); };
const smooth = t => t * t * (3 - 2 * t);

function frame() {
  const y = scrollY;
  // Menu: colour follows the section under it, hides on the way down
  let tone = 'light'; for (const s of toned) { const p = pos.get(s); if (p.t <= y + 34 && p.t + p.h > y + 34) tone = s.dataset.tone; }
  bar.classList.toggle('light', tone !== 'dark');
  bar.style.setProperty('--under', TONE[tone]);
  bar.classList.toggle('solid', y > 60);
  if (Math.abs(y - lastY) > 6) { bar.classList.toggle('up', y > lastY && y > VH * .3 && !bar.classList.contains('menu')); lastY = y; }

  // The big NEXEX: when its foot is well on the screen all five letters pop up, one after another.
  // They fold away only when the foot has left the screen again, so the word is never left half finished
  if (!calm) { const p = pos.get(name), foot = (p.t + p.h - y) / VH; if (first || foot < .92 || foot > 1) nexex.set(foot < (first ? 1 : .92) ? 5 : 0, first); first = false; }
  // The message comes in after that, once NEXEX has reached the middle of the screen. Its last word lights up in the middle too
  { const p = pos.get(say), q = pos.get(name), from = q.t + q.h / 2 - VH * .52, to = p.t + p.h / 2 - VH * .52, n = calm ? 1 : clamp((y - from) / (to - from));
    say.classList.toggle('in', calm || (y > from && (nexex.ready || n > .8))); sayWords.forEach((w, i) => w.classList.toggle('lit', n * sayWords.length > i)); }
  if (!calm) {
    // Phones and laptops settle into place
    laps.forEach((l, i) => { const e = l.parentElement; if (!seen(e, 200)) return; const t = 1 - smooth(rise(e, 1.05, .35)); l.style.transform = `rotateX(${t * 16}deg) translateY(${t * 40}px)`;
      const q = pos.get(e); phos[i].style.transform = `translateY(${clamp((q.t + q.h / 2 - y - VH / 2) / VH, -1, 1) * 70}px)`; });
    posts.forEach((s, i) => { const q = pos.get(s.parentElement); if (seen(s.parentElement, 200)) s.style.transform = `translateY(${clamp((q.t + q.h / 2 - y - VH / 2) / VH, -1, 1) * [90, -50, 150][i] * (VW <= 800 ? .3 : 1)}px)`; });
  }
  if (seen(build, 100)) build.dataset.step = calm ? 4 : Math.min(4, Math.floor(rise(build, .92, .12) * 5));
  const h = pos.get(path); line.style.strokeDashoffset = calm ? 0 : 1 - clamp((VH * .72 - (h.t - y)) / h.h);
}
let queued = 0, first = true;
const ask = () => { queued = queued || requestAnimationFrame(() => { queued = 0; frame(); }); };
const nexex = calm ? null : letters(name, ask);
measure(); frame();
addEventListener('scroll', ask, { passive: true });
addEventListener('resize', () => { measure(); frame(); });
document.fonts?.ready.then(() => { measure(); frame(); });
addEventListener('load', () => { measure(); frame(); });
new ResizeObserver(() => { measure(); ask(); }).observe($('#main'));
if (calm) open.classList.add('calm'); else hero(open);

/* ---------- Content: the focus follows the pointer ---------- */
{
  const box = $('.d-shoot'), sharp = $('.sharp', box), ring = $('.focus', box), S = .36;
  let x = .5, y = .55, tx = .5, ty = .55, held = false, on = false, raf = 0;
  const put = () => { const q = S * box.clientWidth / box.clientHeight, l = clamp(x - S / 2, 0, 1 - S), t = clamp(y - q / 2, 0, 1 - q);
    sharp.style.clipPath = `inset(${t * 100}% ${(1 - l - S) * 100}% ${(1 - t - q) * 100}% ${l * 100}%)`; ring.style.transform = `translate(${l * box.clientWidth}px,${t * box.clientHeight}px)`; };
  const tick = n => { raf = 0; if (!held) { tx = .5 + Math.sin(n / 1900) * .2; ty = .56 + Math.sin(n / 1300) * .12; } x += (tx - x) * .1; y += (ty - y) * .1; put(); if (on && !calm) raf = requestAnimationFrame(tick); };
  const at = e => { const r = box.getBoundingClientRect(); held = true; tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; };
  box.addEventListener('pointermove', at); box.addEventListener('pointerdown', at); ['pointerleave', 'pointercancel'].forEach(n => box.addEventListener(n, () => { held = false; }));
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(box); put();
}

/* ---------- Menu ---------- */
const pill = $('.pill');
const menu = o => { bar.classList.toggle('menu', o); pill.setAttribute('aria-expanded', o); };
pill.addEventListener('click', () => menu(!bar.classList.contains('menu')));
$('#menu').addEventListener('click', e => e.target.closest('a') && menu(false));
addEventListener('pointerdown', e => { if (!e.target.closest('.links,.pill')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('menu')) { menu(false); pill.focus(); } });
bar.addEventListener('focusout', e => { if (e.relatedTarget && !e.relatedTarget.closest('.links,.pill')) menu(false); });

/* ---------- The big orange button opens the list of services ---------- */
const listBox = $('#list-box');
if (listBox.showModal) {
  $$('[data-open]').forEach(a => { a.setAttribute('role', 'button'); a.setAttribute('aria-haspopup', 'dialog');
    a.addEventListener('click', e => { e.preventDefault(); menu(false); listBox.showModal(); });
    a.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); a.click(); } }); });
  $('.x-btn', listBox).addEventListener('click', () => listBox.close());
  listBox.addEventListener('click', e => { if (e.target === listBox) { const r = listBox.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) listBox.close(); }
    // close first, so the page can move to the part that was chosen
    const a = e.target.closest('a'); if (a) { e.preventDefault(); listBox.close(); const to = $(a.hash); history.pushState(null, '', a.hash); if (a.hash === '#start') fresh(); to.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); to.tabIndex = -1; to.focus({ preventScroll: true }); to.addEventListener('blur', () => to.removeAttribute('tabindex'), { once: true }); } });
}

/* ---------- Form ---------- */
const start = $('#start'), form = $('#form'), fail = $('#fail'), btn = $('button[type=submit]', form), label = $('span', btn), began = Date.now();
let ticket = ''; // stays the same if someone presses send twice, so a query is never saved twice
const count = s => (s.trim().match(/\S+/g) || []).length;
const pick = $('#pick'), services = $$('input', pick), guide = services.at(-1);
const checks = {
  name: v => v.trim() ? '' : 'Please type your name or business name.',
  email: v => !v.trim() ? 'Please type your email address so we can reply.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'This email address does not look right. Try something like you@example.com.',
  phone: v => !v.trim() ? 'Please type your phone number.' : /^[+()\d\s.-]+$/.test(v) && v.replace(/\D/g, '').length >= 7 ? '' : 'Please check this number. It looks too short or has letters in it.',
  service: () => services.some(s => s.checked) ? '' : 'Please choose at least one. If you are not sure, choose the last one.',
  project: v => count(v) > 200 ? `You have a lot to tell us, and we like that. Please make it ${count(v) - 200} ${count(v) === 201 ? 'word' : 'words'} shorter. Everything you typed is still here.` : v.length > 10000 ? 'This is too long to send. Please make it a little shorter.' : '',
};
const box = k => k === 'service' ? $('summary', pick) : form.elements[k];
const test = k => { const i = box(k), m = checks[k](i.value), f = i.closest('.f'); f.classList.toggle('bad', !!m); $('.err', f).textContent = m; m ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); return !m; };
Object.keys(checks).filter(k => k !== 'service').forEach(k => { const i = form.elements[k]; i.addEventListener('blur', () => i.value && test(k)); i.addEventListener('input', () => i.closest('.bad') && test(k)); });
// "Not sure yet" stands on its own: choosing it clears the others, and choosing a service clears it
services.forEach(s => s.addEventListener('change', () => { if (s.checked) services.forEach(o => { if (o !== s && (s === guide || o === guide)) o.checked = false; }); shown(); if (s.closest('.bad')) test('service'); }));
const shown = () => { const c = services.filter(s => s.checked).map(s => s.value); $('#service-v').textContent = c.join(', ') || 'Choose from the list'; pick.classList.toggle('has', !!c.length); };
const want = v => { const s = services.find(x => x.value === v); if (s) { guide.checked = false; s.checked = true; shown(); if (s.closest('.bad')) test('service'); } };
$('.done', pick).addEventListener('click', () => { pick.open = false; $('summary', pick).focus({ preventScroll: true }); });
addEventListener('pointerdown', e => { if (!pick.contains(e.target)) pick.open = false; });
pick.addEventListener('keydown', e => { if (e.key === 'Escape' && pick.open) { pick.open = false; $('summary', pick).focus(); } });
pick.addEventListener('focusout', e => { const to = e.relatedTarget; if (to && !pick.contains(to) && !to.contains(pick)) pick.open = false; });
shown();
pick.addEventListener('toggle', () => { if (pick.open) $('.opts', pick).scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); });
// A service that was clicked on the page is already chosen in the form
const fresh = () => { start.classList.remove('sent'); $('#thanks').hidden = true; };
$$('[data-service]').forEach(a => a.addEventListener('click', () => { fresh(); want(a.dataset.service); }));
// Someone who comes from a project brings its name along
const refBox = $('#refbox'), ref = $('#ref');
const setRef = (v, clip = '', video) => { ref.value = v; $('#clip').value = clip; refBox.hidden = !v;
  $('#ref-pic').innerHTML = !v ? '' : video && !calm && !saver ? `<video src="work/${esc(clip)}.mp4" poster="work/${esc(clip)}-laptop.webp" autoplay muted loop playsinline aria-hidden="true" tabindex="-1"></video>` : `<img src="work/${esc(clip)}-laptop.webp" width="1200" height="750" alt="">`; };
$$('.like').forEach(a => a.addEventListener('click', () => {
  fresh(); want('Website design');
  setRef(a.dataset.ref, a.dataset.clip, a.dataset.video);
}));
$('#ref-x').addEventListener('click', () => { setRef(''); $('summary', pick).focus({ preventScroll: true }); });
form.elements.project.addEventListener('input', e => { const n = count(e.target.value), c = $('.count'); c.firstElementChild.textContent = n; c.classList.toggle('over', n > 200); if (n > 200) test('project'); });
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (btn.getAttribute('aria-busy') === 'true') return;
  fail.textContent = '';
  const wrong = Object.keys(checks).filter(k => !test(k));
  if (wrong.length) return box(wrong[0]).focus();
  btn.setAttribute('aria-busy', 'true'); label.textContent = 'Sending';
  const data = Object.fromEntries(new FormData(form)); data.service = services.filter(s => s.checked).map(s => s.value); data.seconds = Math.round((Date.now() - began) / 1000); data.id = ticket = ticket || Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  let reply = null;
  try {
    const r = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: AbortSignal.timeout(30000) });
    reply = await r.json(); if (!r.ok || reply.saved !== true) reply = null;
  } catch { reply = null; }
  btn.removeAttribute('aria-busy'); label.textContent = 'Send my enquiry';
  if (!reply) { fail.innerHTML = 'Your enquiry was not sent. Please try again, or write to us at <a href="mailto:contact@nexex.co">contact@nexex.co</a>.'; return; }
  // Only now, after the query is really saved, do we say so
  const done = $('#thanks'); $('p', done).textContent = `Thank you, ${data.name.trim()}. Our team will contact you soon.${reply.replied ? ` We also sent a note to ${data.email.trim()}.` : ''}`;
  done.hidden = false; done.offsetWidth; start.classList.add('sent');
  start.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); done.focus({ preventScroll: true }); form.reset(); shown(); setRef(''); ticket = ''; $('.count span').textContent = 0;
});
