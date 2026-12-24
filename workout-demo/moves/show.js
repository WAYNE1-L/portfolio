/* The moving figure on an exercise page: plays the exercise over and over, and turns when dragged sideways. ../moves.js puts the box on the page. */
import {stage} from './gl.js';
import {scene, at, box, view, plan} from './play.js';

let st = null, tries = 0, born = 0, el = null, raf = 0, was = 0, left = 0, seen = true, col = null, look = '';
const V = {n:'', t:0, yaw:0, tilt:0, spin:0, still:false, main:[], also:[]};
const rgb = s => { if (s.includes('(')) return s.match(/[\d.]+/g).slice(0, 3).map(x => x / 255); const h = s.trim().slice(1), w = h.length < 6 ? [...h].map(c => c + c) : h.match(/../g); return w.slice(0, 3).map(x => parseInt(x, 16) / 255); };
/* the muscles are in the colour of their part. Each look is read from the page once */
const looks = {}, mix = (a, b) => a.map((x, i) => (x + b[i]) / 2);
const colours = e => { const r = document.documentElement, t = r.dataset.theme; look = [t, e.closest('[data-z]')?.dataset.z, r.style.getPropertyValue('--z-chest')].join(); if (looks[look]) return col = looks[look]; const c = getComputedStyle(e), v = n => rgb(c.getPropertyValue('--' + n)), day = t === 'light', a = day ? .42 : .3, b = day ? .6 : .5;
  col = looks[look] = {body:v('fig'), cloth:v('figc'), hot:v('hot'), warm:mix(v('hot'), v('fig')), kit:[v('steel'), v('frame'), v('pads')], shade:[0,0,0], deep:day ? .3 : .8, lo:[a,a,a+.02], hi:[b,b,b+.02]}; };
/* the phone may take the drawing surface away while the app is in the background: make a new one, but give up after four that each lasted less than ten seconds */
const ready = () => { if (st || tries > 3) return !!st; tries++; try { st = stage(); } catch (e) { st = null; } if (st) { born = performance.now(); st.cv.addEventListener('webglcontextlost', () => { if (performance.now() - born > 1e4) tries = 0; st?.cv.remove(); st = null; wake(); }); } return !!st; };

function paint() {
  if (!el || !ready()) return el && fail(); colours(el); const w = el.clientWidth, h = el.clientHeight - 28; if (!w || !h) return; if (st.cv.parentNode !== el) el.prepend(st.cv);
  const r = Math.min(3, devicePixelRatio || 1), s = V.still && !V.t ? at(V.n, 0, 1, 1) : scene(V.n, V.t);   // standing still from the start: show the hard end of the move, not the easy one
  st.draw({...s, main:V.main, also:V.also, yaw:V.yaw, tilt:V.tilt, box:box(V.n, V.yaw, V.tilt), col}, Math.round(w*r), Math.round(h*r)); if (st) el.classList.add('on');
}
const off = () => { eye?.disconnect(); size.disconnect(); el = null; hold = null; stop(); };
const fail = () => { const e = el; off(); e.dispatchEvent(new Event('nofig', {bubbles:true})); };
const stop = () => { cancelAnimationFrame(raf); raf = was = 0; };
const under = () => { const d = document.querySelector('dialog[open]'); return !!d && !d.contains(el); };   // a sheet lies over it
const busy = () => el && seen && !under() && (!V.still || Math.abs(V.spin) > 1);
function step(now) { raf = 0; if (!el) return; const d = was ? Math.min(.05, (now - was) / 1000) : 0; was = now; if (!V.still) V.t += d; if (V.spin && !hold) { V.yaw += V.spin * d; V.spin *= Math.exp(-d * 5); if (Math.abs(V.spin) < 1) V.spin = 0; } paint(); if (busy()) raf = requestAnimationFrame(step); else was = 0; }
const wake = () => { if (!raf && el) raf = requestAnimationFrame(step); };
document.querySelector('#sheet')?.addEventListener('close', wake);

/* dragging. Up and down still scrolls the page */
let hold = null;
const grab = e => { if (e.target.closest('button') || hold) return; hold = {id:e.pointerId, x:e.clientX, t:e.timeStamp, go:0}; V.spin = 0; };
const move = e => { if (hold?.id !== e.pointerId) return; const dx = e.clientX - hold.x; if (!hold.go) { if (Math.abs(dx) < 5) return; hold.go = 1; hold.x = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); return; } const a = -dx * .55, d = Math.max(1, e.timeStamp - hold.t); V.yaw += a; V.spin = .5 * V.spin + .5 * a / d * 1000; hold.x = e.clientX; hold.t = e.timeStamp; wake(); };
const drop = e => { if (hold?.id !== e.pointerId) return; const {go, t} = hold; hold = null; if (!go) return; if (e.timeStamp - t > 80 || e.type === 'pointercancel') V.spin = 0; V.spin = Math.max(-360, Math.min(360, V.spin)); wake(); e.currentTarget.dispatchEvent(new Event('turned', {bubbles:true})); };
const eye = typeof IntersectionObserver === 'function' ? new IntersectionObserver(L => { seen = L.at(-1).isIntersecting; if (seen) wake(); }) : null, size = new ResizeObserver(() => wake());

/* o: {n, main, also, still}. The page is redrawn on every tap, so the same exercise coming straight back carries on where it was */
export function seat(e, o) {
  const same = o.n === V.n && (el || performance.now() - left < 60); el = e; seen = true; Object.assign(V, {main:plan(o.n).m.main || o.main, also:o.also, still:o.still}); if (!same) { const v = view(o.n); Object.assign(V, {n:o.n, t:0, yaw:v.yaw, tilt:v.tilt, spin:0}); hold = null; }
  e.addEventListener('pointerdown', grab); e.addEventListener('pointermove', move); ['pointerup','pointercancel'].forEach(t => e.addEventListener(t, drop)); for (const w of [eye, size]) { w?.disconnect(); w?.observe(e); } paint(); wake();
}
export function leave(e) { if (e === el) { left = performance.now(); off(); } }
/* small still pictures for the list of exercises: drawn once each, a few per frame, and only those that come into view */
const pics = new Map(), line = new Set(); let due = 0;
const put = (e, c) => { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); e.replaceChildren(k); };
const near = typeof IntersectionObserver === 'function' ? new IntersectionObserver(L => { for (const x of L) if (x.isIntersecting) { near.unobserve(x.target); line.add(x.target); } if (line.size && !due) due = requestAnimationFrame(some); }, {rootMargin:'160px'}) : null;
function some() { due = 0; const t = performance.now(); for (const e of line) { line.delete(e); if (e.isConnected && !snap(e)) return line.clear(), e.dispatchEvent(new Event('nofig', {bubbles:true})); if (performance.now() - t > 6) break; } if (el) paint();   // they are drawn on the same surface: put the big one back
  if (line.size) due = requestAnimationFrame(some); }
function snap(e) {
  if (!ready()) return false; colours(e); const {n, main, also} = e.o, v = view(n), w = Math.round(e.clientWidth * Math.min(3, devicePixelRatio || 1)); if (!w) return true;
  st.draw({...at(n, 0, 1, 1), main:plan(n).m.main || main, also, yaw:v.yaw, tilt:v.tilt, box:box(n, v.yaw, v.tilt), col}, w, w); const c = document.createElement('canvas'); c.width = c.height = w; c.getContext('2d').drawImage(st.cv, 0, 0); pics.set(name(e), c); put(e, c); return true;
}
const name = e => e.o.n + look + e.clientWidth;
export function pic(e, o) { colours(e); e.o = o; const c = pics.get(name(e)); c ? put(e, c) : near?.observe(e); }
export function unpic(e) { near?.unobserve(e); line.delete(e); }
export const now = () => ({...V, on:!!raf, ok:!!st});
