/* Motion. One language for the whole app:
   - Moving somewhere else (tab, page, next exercise, rest): a short slide in the direction you went.
   - Something on this screen changed (a number, a bar, a plate, a row): only that thing moves, from where it was.
   - Language or colours change: the whole screen fades over, nothing moves.
   - A part of the screen, or the sheet, turns to something else: that part slides in, the rest stays put.
   Everything can be interrupted: a new change starts from what is on screen now. "Reduce Motion" keeps fades and drops movement. */
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const OUT = 'cubic-bezier(.22,1,.36,1)', SPRING = 'linear(0,.009,.035 2.1%,.141,.281 6.7%,.723 12.9%,.938 16.7%,1.017,1.043 24%,1.045,1.037 30%,1.008 40%,.998 50%,1)';
const was = {};                      // last shown value of each data-mo item, kept across screens so nothing replays
let topNext = false, lastKey = '', vt = null;
const toTop = y => { topNext = y ? {y} : true; };   // y: back to where you were on the page
const native = (k, v) => { const h = window.webkit?.messageHandlers?.[k]; if (h) h.postMessage(v); return !!h; };   // only inside the iPhone app
const feel = k => native('feel', k);
const web = k => window.WEB?.[k]?.() || '';   // what only the web version says or does (web/web.js). Nothing in the iPhone app

/* where we are, as [key, depth, position]: decides whether to slide, and which way */
function place() {
  if (S.ui.hi) return ['hi' + S.ui.hi, 0, S.ui.hi - 10];
  if (S.ui.page === 'lib') return ['page:lib' + LV.g, LV.g ? 2 : 1, 0];
  if (S.ui.page) { const s = S.ui.page === 'plan' && S.ui.w?.step || 0; return ['page:' + S.ui.page + s, 1, s]; }
  if (inSes()) { const {e, k} = at(), n = e * 100 + k * 2; return allDone() && S.ses.sel == null ? ['ses:end', 2, 1e4] : resting() ? ['ses:rest', 2, n - 1] : ['ses:set' + e + ':' + k, 2, n]; }
  if (tabNow() === 'trend') return ['tab:trend', 0, 100];
  const i = today0().i; return ['tab:train' + i, 0, i];
}
let fadeAll = false;                 // the next draw changes the language or the colours
let lastPlace = null, wait = 0;      // wait: while a page slides in, its numbers and bars hold back a moment so they can be seen
function show(render) {
  const now = place(), old = lastPlace; lastPlace = now; wait = 0;
  if (fadeAll) {
    fadeAll = false; const paint = () => { setTheme(S.theme); render(); }; if (!document.startViewTransition || document.hidden) return paint();
    document.documentElement.dataset.nav = 'all'; vt?.skipTransition(); const v = vt = document.startViewTransition(paint); v.ready.catch(() => {}); v.finished.finally(() => { if (vt === v) vt = null; }); return;
  }
  const moved = old && old[0] !== now[0], sheetBusy = sheetFn || $('#sheet').open;
  if (!moved || !document.startViewTransition || sheetBusy || document.hidden) return render();
  document.documentElement.dataset.nav = now[1] !== old[1] ? (now[1] > old[1] ? 'in' : 'out') : now[2] >= old[2] ? 'next' : 'prev';
  wait = 120; vt?.skipTransition(); const v = vt = document.startViewTransition(render);
  v.ready.catch(() => {}); v.finished.finally(() => { if (vt === v) vt = null; document.querySelectorAll('.part .art').forEach(e => e.style.viewTransitionName = ''); });
}

/* the plates on one side, innermost first, named by weight and count: 45#1, 45#2, 10#1 */
const sidePlates = s => { const n = {}, L = [...s.querySelectorAll('.pl')]; if (s.classList.contains('l')) L.reverse(); return L.map(p => { const v = p.textContent; n[v] = (n[v] || 0) + 1; return [v + '#' + n[v], p]; }); };
const ringNow = () => { const c = $('[data-ring]'); return c ? parseFloat(getComputedStyle(c).strokeDasharray) : null; };

/* read what is on screen before a redraw */
function before() {
  const pill = {}, rows = {}, fold = {}, d = $('#sheet'); document.querySelectorAll('[data-fold]').forEach(e => fold[e.dataset.fold] = e.offsetHeight);
  document.querySelectorAll('[data-ind]').forEach(e => { const p = e.querySelector('.pill'); if (p) { const r = p.getBoundingClientRect(); pill[e.dataset.ind] = [r.left - e.getBoundingClientRect().left + e.scrollLeft, r.width]; } });
  document.querySelectorAll('[data-row]').forEach(e => rows[e.dataset.row] = e.getBoundingClientRect().top + scrollY);
  const plates = [...document.querySelectorAll('.bb')].map(b => { const R = b.getBoundingClientRect(); return [...b.querySelectorAll('.sl')].map(s => new Map(sidePlates(s).map(([k, el]) => { const r = el.getBoundingClientRect(); return [k, {el, x:r.left - R.left, y:r.top - R.top, w:r.width, h:r.height}]; }))); });
  return {pill, rows, fold, plates, ring:ringNow(), sheet:d.open && !d.classList.contains('leaving') ? {top:d.getBoundingClientRect().top, h:d.offsetHeight} : null, key:lastKey};
}
const roll = (e, up) => e.animate([{transform:`translateY(${up ? 10 : -10}px)`, opacity:.25}, {transform:'none', opacity:1}], {duration:200, easing:OUT});
/* then move only what changed. `turned`: the sheet now shows something else */
function after(o, turned) {
  const key = place()[0], same = key === o.key, soft = calm.matches; lastKey = key;
  const late = {delay:wait, fill:'backwards', easing:OUT}, all = (s, f) => document.querySelectorAll(s).forEach(f);
  all('[data-ind]', e => {
    const on = e.querySelector('[aria-current=true],.on'); if (!on) return;
    const p = document.createElement('i'); p.className = 'pill'; p.style.cssText = `left:${on.offsetLeft}px;width:${on.offsetWidth}px`; e.prepend(p);
    const f = o.pill[e.dataset.ind]; if ((same || e.dataset.ind === 'tabs') && !soft && f && Math.abs(f[0] - on.offsetLeft) > 1) p.animate([{left:f[0] + 'px', width:f[1] + 'px'}, {left:on.offsetLeft + 'px', width:on.offsetWidth + 'px'}], {duration:320, easing:OUT});
  });
  /* a part of this screen now shows something else: it comes in from the side you moved to */
  const fresh = [];
  all('[data-swap]', e => {
    const k = 'swap:' + e.dataset.swap, v = e.dataset.on, n = +e.dataset.pos || 0, f = was[k]; was[k] = {v, n}; if (!same || !f || f.v === v) return;
    fresh.push(e); const x = Math.sign(n - f.n) * 24; e.animate([{opacity:0, transform:soft ? 'none' : x ? `translateX(${x}px)` : 'translateY(8px)'}, {opacity:1, transform:'none'}], {duration:soft ? 160 : 300, easing:OUT});
  });
  if (o.sheet && turned && sheetFn) all('.sbody,.shead h2', e => e.animate([{opacity:0, transform:soft ? 'none' : `translateX(${sheetGo * 24}px)`}, {opacity:1, transform:'none'}], {duration:soft ? 160 : 300, easing:OUT}));
  sheetGo = 1;
  all('[data-mo]', e => {
    const k = e.dataset.mo, v = +e.dataset.v, f = was[k]; was[k] = v; if (f === v || soft || (f == null && !['ring','pct'].includes(k) && !k.startsWith('p-'))) return; const a = f ?? 0;
    if (k === 'ring') e.animate([{strokeDasharray:a + ' 100'}, {strokeDasharray:v + ' 100'}], {duration:700, ...late});
    else if (e.tagName === 'U') e.animate([{transform:`scaleX(${v ? Math.min(3, a / v) : 0})`}, {transform:'none'}], {duration:500, ...late});
    else if (e.dataset.pop != null) e.animate([{transform:'scale(.82)'}, {transform:'none'}], {duration:420, ...late, easing:SPRING});
    else if (e.dataset.roll != null) { if (same) roll(e, v > a); }
    else count(e, a, v);
  });
  const rg = $('[data-ring]'), end = was.restEnd; was.restEnd = S.restEnd;
  if (rg && !soft) {     // the rest ring fills when a rest starts, and glides when you add or take time
    const v = parseFloat(rg.getAttribute('stroke-dasharray')), f = same ? o.ring : end === S.restEnd ? v : 0;
    if (f != null && Math.abs(f - v) > .5) rg.animate([{strokeDasharray:f + ' 100'}, {strokeDasharray:v + ' 100'}], {duration:600, ...late});
    if (same && end !== S.restEnd) roll($('[data-t]'), S.restEnd > end);
  }
  /* the muscles light up once, when the picture first shows */
  all('[data-lit]', e => { const k = 'lit:' + e.dataset.lit, v = sheetFn && e.dataset.v; if (was[k] !== v) e.animate([{opacity:0}, {opacity:1}], {duration:soft ? 160 : 700, delay:soft ? 0 : 180, easing:'ease-out', fill:'backwards'}); was[k] = v; }); if (!sheetFn) was['lit:f'] = was['lit:b'] = '';
  if (soft) return;
  if (S.ui.hi && !same) introIn();
  const cheer = $('[data-cheer]'); if (cheer && was.cheer !== cheer.dataset.cheer) { was.cheer = cheer.dataset.cheer; cheer.animate([{opacity:0, transform:'scale(.9)'}, {opacity:1, transform:'none'}], {duration:520, ...late, easing:SPRING}); cheer.querySelector('svg').animate([{transform:'scale(.3) rotate(-24deg)'}, {transform:'none'}], {duration:620, ...late, delay:wait + 120, easing:SPRING}); }
  all('[data-plot]', e => { const k = 'plot:' + e.dataset.plot, s = e.querySelector('svg'), v = s.getAttribute('aria-label') + e.dataset.key; if (was[k] === v) return; was[k] = v; e.querySelectorAll('[data-line]').forEach(g => g.animate([{clipPath:'inset(-20px 100% -20px -10px)'}, {clipPath:'inset(-20px -10px -20px -10px)'}], {duration:520, ...late})); e.querySelector('[data-cur]').animate([{opacity:0}, {opacity:0, offset:.6}, {opacity:1}], {duration:520, ...late}); });
  const d = $('#sheet'); if (o.sheet && sheetFn && !drag && Math.abs(d.offsetHeight - o.sheet.h) > 1) sheetTo(0, null, o.sheet.top - d.getBoundingClientRect().top + sheetNow(d));   // the sheet grows or shrinks from where it was
  if (!same) return;
  const spot = $('.fig .on'); if (spot) { if (was.fig && was.fig !== spot.dataset.k) { spot.animate([{backgroundColor:'transparent'}, {}], {duration:220}); all('.fig .tape.lit', e => e.animate([{strokeWidth:6, strokeOpacity:.6}, {}], {duration:260, easing:OUT})); const L = $('.bz'), c = v => getComputedStyle(L).getPropertyValue(v).trim(); all('.bz', e => { const on = e.classList.contains('lit'), had = was.fig === 'weight' || was.fig === e.dataset.k; if (on !== had) e.animate([{fill:c(on ? '--b2' : '--bl')}, {}], {duration:260, easing:OUT}); }); } was.fig = spot.dataset.k; }
  /* a card opens or closes where it is, and what is below makes room */
  all('[data-fold]', e => { const f = o.fold[e.dataset.fold], h = e.offsetHeight; if (f == null || Math.abs(f - h) < 2 || (f && h)) return; e.animate([{height:f + 'px'}, {height:h + 'px'}], {duration:360, easing:OUT}); e.previousElementSibling.querySelector(':scope > svg').animate([{transform:`rotate(${h ? 0 : 180}deg)`}, {}], {duration:360, easing:OUT}); });
  const fade = e => e.animate([{opacity:0}, {opacity:1}], {duration:220});
  all('[data-row]', e => { if (fresh.some(x => x.contains(e))) return; const f = o.rows[e.dataset.row]; if (f == null) return Object.keys(o.rows).length && fade(e); const y = f - e.getBoundingClientRect().top - scrollY; if (Math.abs(y) > innerHeight) fade(e); else if (Math.abs(y) > 1) e.animate([{transform:`translateY(${y}px)`}, {transform:'none'}], {duration:320, easing:OUT}); });
  /* plates: a new one slides on from the outside, the others make room, one taken off slides away */
  all('.bb', (b, n) => { const R = b.getBoundingClientRect(); b.querySelectorAll('.sl').forEach((s, m) => { const old = o.plates[n]?.[m], out = s.classList.contains('l') ? -34 : 34; if (!old) return;
    sidePlates(s).forEach(([k, p]) => { const q = old.get(k); old.delete(k); if (!q) return p.animate([{transform:`translateX(${out}px)`, opacity:0}, {transform:'none', opacity:1}], {duration:340, easing:OUT}); const x = q.x - p.getBoundingClientRect().left + R.left; if (Math.abs(x) > 1) p.animate([{transform:`translateX(${x}px)`}, {transform:'none'}], {duration:320, easing:OUT}); });
    old.forEach(({el, x, y, w, h}) => { el.removeAttribute('data-a'); el.tabIndex = -1; el.style.cssText = `position:absolute;margin:0;pointer-events:none;left:${x}px;top:${y}px;width:${w}px;height:${h}px`; b.append(el); el.animate([{transform:'none', opacity:1}, {transform:`translateX(${out}px)`, opacity:0}], {duration:220, easing:'cubic-bezier(.4,0,.7,1)', fill:'forwards'}).onfinish = () => el.remove(); }); }); });
}
function count(e, a, b) {
  const t0 = performance.now() + wait, dec = Math.max(...[a, b].map(v => (String(v).split('.')[1] || '').length)), step = t => { if (!e.isConnected) return; const p = Math.min(1, Math.max(0, (t - t0) / 300)), q = 1 - (1 - p) ** 3; e.textContent = p < 1 ? (a + (b - a) * q).toFixed(dec) : b; if (p < 1) requestAnimationFrame(step); };
  e.textContent = a; requestAnimationFrame(step);
}

/* ---------- the sheet: slides up, follows the finger down, and can be caught halfway ---------- */
let sheetAn = null, sheetGo = 1, drag = null, sheetIs = [];   // sheetGo: -1 when going back to the sheet before
/* did the sheet turn to something else since the last draw? */
const sheetTurned = () => { const now = [sheetFn, PK?.adding || logEdit], t = now.some((v, i) => v !== sheetIs[i]); sheetIs = now; return t; };
const sheetNow = d => { const m = new DOMMatrix(getComputedStyle(d).transform); return m.m42 || 0; };
function sheetTo(y, then, from = sheetNow($('#sheet'))) {
  const d = $('#sheet'); sheetAn?.cancel(); d.style.transform = y ? `translateY(${y}px)` : '';
  d.classList.toggle('leaving', y > 0);
  if (calm.matches) { sheetAn = d.animate([{transform:'none', opacity:y ? 1 : 0}, {transform:'none', opacity:y ? 0 : 1}], {duration:160}); }
  else sheetAn = d.animate([{transform:`translateY(${from}px)`}, {transform:`translateY(${y}px)`}], {duration:y ? 240 : 420, easing:y ? 'cubic-bezier(.4,0,.7,1)' : OUT});
  const me = sheetAn; me.onfinish = () => { if (sheetAn === me) { sheetAn = null; then?.(); } };
}
function openSheet() { const d = $('#sheet'); if (d.open && !d.classList.contains('leaving')) return; const fresh = !d.open; if (fresh) { d.showModal(); d.style.transform = `translateY(${d.offsetHeight}px)`; } sheetTo(0); }
function closeSheet() { const d = $('#sheet'); if (!d.open || d.classList.contains('leaving')) return; sheetTo(d.offsetHeight, () => { d.close(); d.classList.remove('leaving'); d.style.transform = ''; $('#sheetin').innerHTML = ''; }); }
{
  const d = $('#sheet');
  d.addEventListener('pointerdown', e => { if (!e.target.closest('.shead') || e.target.closest('button') || d.classList.contains('leaving')) return; const y = sheetNow(d); sheetAn?.cancel(); sheetAn = null; d.style.transform = `translateY(${y}px)`; drag = {y0:e.clientY - y, y, t:e.timeStamp, v:0}; e.target.closest('.shead').setPointerCapture(e.pointerId); });
  d.addEventListener('pointermove', e => { if (!drag) return; const raw = e.clientY - drag.y0, y = raw < 0 ? raw / 6 : raw, dt = e.timeStamp - drag.t; if (dt > 0) drag.v = .6 * (y - drag.y) / dt + .4 * drag.v; drag.y = y; drag.t = e.timeStamp; d.style.transform = `translateY(${y}px)`; });
  const up = () => { if (!drag) return; const {y, v} = drag; drag = null; if (v > .5 || (y > d.offsetHeight * .35 && v > -.2)) { A.close(); draw(); } else sheetTo(0); };
  ['pointerup','pointercancel','lostpointercapture'].forEach(t => d.addEventListener(t, up));
  d.addEventListener('cancel', e => { e.preventDefault(); A.close(); draw(); });
}
