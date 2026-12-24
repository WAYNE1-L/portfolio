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
const inApp = () => !!window.webkit?.messageHandlers?.rest;
/* the sound when the rest is over, made here so there is nothing to load: pitch, when it starts, how long it rings. A phone only lets a page make a sound after a tap, so every tap of a workout gets it ready */
const BELLS = {ding:[[1568,0,1.3]], two:[[1175,0,.5],[1568,.17,1.2]]};
let ac = null;
const bellOn = () => { if (!BELLS[S.bell] || !window.AudioContext) return; ac ??= new AudioContext(); if (ac.state !== 'running') ac.resume().catch(() => {}); };
function bellRing() {
  bellOn(); if (!BELLS[S.bell] || !ac) return; const as = navigator.audioSession, loud = S.loud && as; if (loud) as.type = 'playback';   // over the silent switch. It stops music, so only when asked for
  ac.resume().then(() => { const t0 = ac.currentTime + .03; BELLS[S.bell].forEach(([f, at, len]) => [[1,.5],[2.76,.12],[5.4,.04]].forEach(([k, v]) => { const o = ac.createOscillator(), g = ac.createGain(), t = t0 + at; o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + len / k ** .5); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); })); }).catch(() => {});
  setTimeout(() => { if (loud) as.type = 'auto'; if (!(S.restEnd > Date.now())) ac.suspend().catch(() => {}); }, 1800);
}
const restCue = () => { feel('restEnd'); if (!inApp()) navigator.vibrate?.(250); bellRing(); };
/* the web page can't ring once the phone has locked itself, so the screen stays on while you rest. The app has a notification for that */
let lit = false, lamp = Promise.resolve();
const stayLit = () => { const on = !inApp() && !!S.ses && (S.restEnd > Date.now() || !!running()) && !document.hidden; if (on === lit) return; lit = on; lamp = lamp.then(l => on ? navigator.wakeLock?.request('screen') : l?.release()).catch(() => null); };
addEventListener('visibilitychange', () => stayLit());
addEventListener('click', () => { if (S.restEnd > Date.now() || running() || S.ui.hi > 3) bellOn(); });
const web = k => window.WEB?.[k]?.() || '';   // what only the web version says or does (web/web.js). Nothing in the iPhone app

/* where we are, as [key, depth, position]: decides whether to slide, and which way */
function place() {
  if (S.ui.hi === 6 || (!S.ui.hi && S.ui.page === 'lay')) { const [k, n] = layAt(); return ['lay:' + k, S.ui.hi ? 0 : 1, (S.ui.hi ? -4 : 0) + n]; }   // each step of it slides in after the one before
  if (S.ui.hi) { const t = S.ui.hi > 3 ? tuAt() : '', n = {plate:0, reps:0, rest:1, end:2}[t]; return ['hi' + S.ui.hi + (n || ''), 0, t ? n - 8 : S.ui.hi === 2 ? -5 : S.ui.hi - 10]; }
  if (S.ui.page === 'lib') return ['page:lib' + LV.g, LV.g ? 2 : 1, 0];
  if (S.ui.page) return ['page:' + S.ui.page, 1, 0];
  if (inSes()) { const {e, k} = at(), n = e * 100 + k * 2; return allDone() && S.ses.sel == null ? ['ses:end', 2, 1e4] : resting() ? ['ses:rest', 2, n - 1] : ['ses:set' + e + ':' + k, 2, n]; }
  if (tabNow() === 'plan') { const s = S.ui.w?.step || 0; return ['tab:plan' + s, s ? 1 : 0, 100 + s]; }
  if (tabNow() !== 'train') return ['tab:' + tabNow(), 0, tabNow() === 'trend' ? 200 : 300];
  const i = today0().i; return HE ? ['tab:train:edit', 1, i] : ['tab:train' + i, 0, i];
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
  const H = document.documentElement.dataset, inn = now[0] === 'ses:rest' && old[0].startsWith('ses:set'), out = old[0] === 'ses:rest' && now[0].startsWith('ses:set'), L = S.ses?.last; delete H.to;
  if (inn && L) { H.to = L.e === S.ses.cur ? 'in' : 'new'; const z = S.ses.items[L.e]?.sets[L.s], k = document.querySelector(z?.t ? `.reps [data-t="${z.t}"], .tmr b` : `.reps [data-r="${z?.r}"]`); if (k) k.style.viewTransitionName = 'clk'; } else if (out) H.to = 'out';
  wait = 120; vt?.skipTransition(); const v = vt = document.startViewTransition(render);
  v.ready.catch(() => {}); v.finished.finally(() => { if (vt === v) { vt = null; delete H.to; } document.querySelectorAll('.part .art').forEach(e => e.style.viewTransitionName = ''); });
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
  const pins = {}; document.querySelectorAll('.stk').forEach(e => { const u = e.querySelector('u'); pins[e.dataset.stk] = {at:+e.dataset.at, from:+e.dataset.from, y:u ? u.getBoundingClientRect().top - e.getBoundingClientRect().top : null}; });
  return {pins, cards:homeWas(), pill, rows, fold, plates, ring:ringNow(), sheet:d.open && !d.classList.contains('leaving') ? {top:d.getBoundingClientRect().top, h:d.offsetHeight} : null, key:lastKey};
}
const roll = (e, up) => e.animate([{transform:`translateY(${up ? 10 : -10}px)`, opacity:.25}, {transform:'none', opacity:1}], {duration:200, easing:OUT});
/* then move only what changed. `turned`: the sheet now shows something else */
function after(o, turned) {
  const key = place()[0], same = key === o.key, soft = calm.matches; lastKey = key;
  const late = {delay:wait, fill:'backwards', easing:OUT}, all = (s, f) => document.querySelectorAll(s).forEach(f);
  homeMoved(same ? o.cards : null);
  all('.days', e => e.addEventListener('touchmove', sortKeep, {passive:false}));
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
  if (S.ui.hi && S.ui.hi !== 6 && !same) introIn();
  const cheer = $('[data-cheer]'); if (cheer && was.cheer !== cheer.dataset.cheer) { was.cheer = cheer.dataset.cheer; cheer.animate([{opacity:0, transform:'scale(.9)'}, {opacity:1, transform:'none'}], {duration:520, ...late, easing:SPRING}); cheer.querySelector('svg').animate([{transform:'scale(.3) rotate(-24deg)'}, {transform:'none'}], {duration:620, ...late, delay:wait + 120, easing:SPRING}); }
  all('[data-plot]', e => { const k = 'plot:' + e.dataset.plot, s = e.querySelector('svg'), v = s.getAttribute('aria-label') + e.dataset.key; if (was[k] === v) return; was[k] = v; e.querySelectorAll('[data-line]').forEach(g => g.animate([{clipPath:'inset(-20px 100% -20px -10px)'}, {clipPath:'inset(-20px -10px -20px -10px)'}], {duration:520, ...late})); e.querySelector('[data-cur]').animate([{opacity:0}, {opacity:0, offset:.6}, {opacity:1}], {duration:520, ...late}); });
  const d = $('#sheet'); if (o.sheet && sheetFn && !drag && Math.abs(d.offsetHeight - o.sheet.h) > 1) sheetTo(0, null, o.sheet.top - d.getBoundingClientRect().top + sheetNow(d));   // the sheet grows or shrinks from where it was
  if (!same) return;
  const spot = $('.fig .on'); if (spot) { if (was.fig && was.fig !== spot.dataset.k) { spot.animate([{backgroundColor:'transparent'}, {}], {duration:220}); all('.fig .tape.lit', e => e.animate([{strokeWidth:6, strokeOpacity:.6}, {}], {duration:260, easing:OUT})); const L = $('.bz'), c = v => getComputedStyle(L).getPropertyValue(v).trim(); all('.bz', e => { const on = e.classList.contains('lit'), had = was.fig === 'weight' || was.fig === e.dataset.k; if (on !== had) e.animate([{fill:c(on ? '--b2' : '--bl')}, {}], {duration:260, easing:OUT}); }); } was.fig = spot.dataset.k; }
  /* a card opens or closes where it is, and what is below makes room */
  all('[data-fold]', e => { const f = o.fold[e.dataset.fold], h = e.offsetHeight; if (f == null || Math.abs(f - h) < 2 || (f && h)) return; e.animate([{height:f + 'px'}, {height:h + 'px'}], {duration:360, easing:OUT}); e.previousElementSibling.querySelector(':scope > svg').animate([{transform:`rotate(${h ? 0 : 180}deg)`}, {}], {duration:360, easing:OUT}); });
  const fade = e => e.animate([{opacity:0}, {opacity:1}], {duration:220});
  all('[data-row]', e => { if (fresh.some(x => x.contains(e))) return; const f = o.rows[e.dataset.row]; if (f == null) return Object.keys(o.rows).length && fade(e); const y = f - e.getBoundingClientRect().top - scrollY; if (Math.abs(y) > innerHeight) fade(e); else if (Math.abs(y) > 1) e.animate([{transform:`translateY(${y}px)`}, {transform:'none'}], {duration:320, easing:OUT}); });
  /* a machine: the pin slides to its new plate, the plates light up on the way, and further down the stack the plates move up */
  all('.stk', e => { const f = o.pins[e.dataset.stk], at = +e.dataset.at, by = +e.dataset.from - f?.from, u = e.querySelector('u'), P = [...e.querySelectorAll('.pls button')]; if (!f || f.at === at) return;
    if (u) u.animate([f.y == null ? {opacity:0, transform:'translateX(14px)'} : {transform:`translateY(${f.y - (u.getBoundingClientRect().top - e.getBoundingClientRect().top)}px)`}, {opacity:1, transform:'none'}], {duration:340, easing:OUT});
    if (by) P.forEach(b => b.animate([{transform:`translateY(${by * P[0].parentNode.offsetHeight / 10}px)`}, {transform:'none'}], {duration:340, easing:OUT}));
    P.forEach((b, i) => { const n = +e.dataset.from + i + 1; if (n > f.at && n <= at) b.animate([{opacity:.35}, {opacity:1}], {duration:200, delay:Math.min(120, (n - f.at - 1) * 25), fill:'backwards', easing:'ease-out'}); }); });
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

/* ---------- drag to a new place: an exercise by its handle, a day by holding it, because the row of days also scrolls ---------- */
const gripB = (k, d, name) => `<button type="button" class="hold" data-grip="${k}" ${Object.entries(d).map(([n, v]) => `data-${n}="${v}"`).join(' ')} aria-label="${esc(tx`Drag to move ${name}`)}">${ic('more')}</button>`;
const ids = new WeakMap(); let idN = 0; const idOf = o => ids.get(o) ?? (ids.set(o, ++idN), idN);   // the same day or exercise keeps its name when it moves, so it isn't drawn as a new one
let sort = null, sortEnd = 0;
const sortList = from => [...from.children].filter(e => e.matches('[data-grip=day],.pe'));
const sortScroll = s => s.x ? s.box.scrollLeft : s.in ? s.in.scrollTop : scrollY;   // in: the sheet, when the list is on one
const sortBoxes = s => s.L.map(e => s.x ? {a:e.offsetLeft, n:e.offsetWidth} : {a:e.offsetTop, n:e.offsetHeight});
const sortShift = (e, x) => { const m = new DOMMatrix(getComputedStyle(e).transform); return x ? m.m41 : m.m42; };
/* is the list still the one on screen? A backup that comes back can change it under your finger, and the page waits for the finger before it redraws */
const sortSame = s => s.L.map(e => e.dataset.row || e.dataset.id).join() === (s.x ? P().days.map(idOf) : (P().days[S.ui.g.d]?.items || []).map(x => 'pe:' + idOf(x))).join();
function sortHold(e) {
  if (sort) { if (e.isPrimary) sortDrop(); return; }   // a first finger while one is still held: the phone never told us that one was lifted
  const g = e.target.closest('[data-grip]'); if (!g || e.button) return;
  const x = g.dataset.grip === 'day', el = x ? g : g.closest('.pe'), box = el.parentNode, L = sortList(box), i = L.indexOf(el); if (L.length < 2) return;
  const p = x ? e.clientX : e.clientY; sort = {id:e.pointerId, k:g.dataset.grip, in:g.closest('#sheetin'), x, el, box, L, i, to:i, p0:p, p, t0:performance.now(), from:[e.clientX, e.clientY], far:0, d:0, on:0, mouse:e.pointerType === 'mouse'};
  if (!x) sortLift(); else if (!sort.mouse) sort.t = setTimeout(sortLift, 260);
}
function sortLift() {
  const s = sort; document.activeElement?.blur();   // a number half typed is kept before its row moves
  s.on = 1; s.r = sortBoxes(s); s.gap = s.r[1].a - s.r[0].a - s.r[0].n; s.sc = sortScroll(s); s.p0 = s.p;
  s.pill = s.x ? s.box.querySelector('.pill') : null; s.L.forEach(e => e.classList.add(e === s.el ? 'lift' : 'give')); s.pill?.classList.toggle('give', !s.el.classList.contains('on')); s.box.classList.add('sorting');
  feel('tap'); sortMove(); requestAnimationFrame(sortEdge);
}
function sortMove() {
  const s = sort, me = s.r[s.i], end = s.r.at(-1), put = (e, d, big = '') => e.style.transform = `translate${s.x ? 'X' : 'Y'}(${d}px)${big}`;
  s.lo = s.r[0].a - me.a; s.hi = end.a + end.n - me.a - me.n; s.d = Math.min(s.hi, Math.max(s.lo, s.p - s.p0 + sortScroll(s) - s.sc));
  const a = me.a + s.d, z = a + me.n, was = s.to; s.to = s.i;
  s.L.forEach((e, j) => { if (j === s.i) return; const r = s.r[j], mid = r.a + r.n / 2, by = j > s.i && z > mid ? -1 : j < s.i && a < mid ? 1 : 0; s.to -= by; e.classList.toggle('noline', j + by === 0); put(e, by * (me.n + s.gap)); if (e.classList.contains('on') && s.pill) put(s.pill, by * (me.n + s.gap)); });
  put(s.el, s.d, calm.matches ? '' : ' scale(1.02)'); if (s.pill && s.el.classList.contains('on')) put(s.pill, s.d);
  if (was !== s.to) feel('pick');
}
/* near an edge, the list scrolls along */
function sortEdge() {
  const s = sort; if (!s?.on) return; if (!s.el.isConnected) return sort = null;
  const b = (s.in || s.box).getBoundingClientRect(), lo = s.x ? b.left : s.in ? b.top + 60 : 70, hi = s.x ? b.right : s.in ? Math.min(b.bottom, innerHeight) - 20 : innerHeight - 110, near = s.x ? 34 : 60, v = s.p < lo + near && s.d > s.lo ? (s.p - lo - near) / near : s.p > hi - near && s.d < s.hi ? (s.p - hi + near) / near : 0;
  if (v) { const by = Math.max(-1, Math.min(1, v)) * 9; if (s.x) s.box.scrollLeft += by; else if (s.in) s.in.scrollTop += by; else scrollBy({top:by, behavior:'instant'}); sortMove(); }
  requestAnimationFrame(sortEdge);
}
function sortDrop(keep) {
  const s = sort; clearTimeout(s.t); if (!s.on || !s.el.isConnected) return sort = null;
  if (!sortSame(s)) { sort = null; return draw(); }
  const from = s.r.map((r, j) => r.a + (j === s.i ? s.d : sortShift(s.L[j], s.x))), to = keep ? s.to : s.i, order = s.L.map((_, j) => j); order.splice(to, 0, order.splice(s.i, 1)[0]);
  if (to !== s.i) { const by = to - s.i; if (s.x) { A.dayMv({d:s.i, by}); S.ui.g.d = mvd(s.i, to)(S.ui.g.d); S.ui.held = 1; } else A.itMv({d:S.ui.g.d, i:s.i, by}); }
  else if (keep && s.x && Math.abs(s.d) < 6) S.ui.g.d = s.i;   // held a little long but not moved: that was a tap
  else if (keep && s.k === 'ex' && s.far < 6 && performance.now() - s.t0 < 350) A.itSwap({d:S.ui.g.d, i:s.i});   // people tap here to change the exercise (2026-12-23)
  sort = null; feel('tap'); draw(); sortEnd = performance.now(); if (calm.matches) return;
  const at = $({day:'.days [data-grip]', ex:'.pe'}[s.k]); if (!at) return;
  const now = {...s, L:sortList(at.parentNode)}, r = sortBoxes(now);
  /* everything settles from where it was let go; the one you held stays on top until it lands */
  now.L.forEach((e, k) => { const d = from[order[k]] - r[k].a, t = `translate${s.x ? 'X' : 'Y'}(${d}px)`, top = k === to; if (!top && Math.abs(d) < 1) return; if (top) e.classList.add('land'); e.animate(top ? [{transform:t + ' scale(1.02)', boxShadow:'0 8px 26px rgb(0 0 0/.3)'}, {transform:'none', boxShadow:'0 0 0 transparent', ...(s.x ? {} : {backgroundColor:getComputedStyle(e.parentNode).backgroundColor})}] : [{transform:t}, {transform:'none'}], {duration:320, easing:OUT}).onfinish = () => e.classList.remove('land'); });
}
addEventListener('pointerdown', sortHold);
addEventListener('pointermove', e => { const s = sort; if (!s || e.pointerId !== s.id) return; s.far = Math.max(s.far, Math.hypot(e.clientX - s.from[0], e.clientY - s.from[1])); s.p = s.x ? e.clientX : e.clientY; if (s.on) return sortMove(); if (Math.abs(s.p - s.p0) > 6) { if (s.mouse) { const p0 = s.p0; sortLift(); s.p0 = p0; sortMove(); } else sortDrop(); } });
addEventListener('pointerup', e => { if (sort?.id === e.pointerId) sortDrop(1); });
addEventListener('pointercancel', e => { if (sort?.id === e.pointerId) sortDrop(); });
addEventListener('visibilitychange', () => { if (document.hidden && sort) sortDrop(); });   // a call, or the app put away
const sortKeep = e => { if (sort?.on) e.preventDefault(); };   // once a day is picked up, the row under it stops scrolling. Only that row listens (after), so scrolling anywhere else never waits for it
addEventListener('contextmenu', e => { if (sort) e.preventDefault(); });
addEventListener('click', e => { if (performance.now() - sortEnd < 80) { e.stopPropagation(); e.preventDefault(); } }, true);   // letting go is not a tap
addEventListener('keydown', e => { const g = e.target.closest?.('.hold'), by = {ArrowUp:-1, ArrowDown:1}[e.key]; if (!g || !by) return; e.preventDefault(); const k = g.dataset.grip, i = +g.dataset.i, j = i + by; if (j < 0 || j >= sortList(g.closest('.pe').parentNode).length) return; A.itMv({d:g.dataset.d, i, by}); focusNext = `[data-grip=${k}][data-i="${j}"]`; draw(); });
