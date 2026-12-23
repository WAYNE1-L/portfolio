/* Form check: pick a video of a set, see bones and working muscles on it, and what each rep did. Opened by film.js, over the app. */
import {load, find, scan, MOST} from './pose.js';
import {smooth, at, analyse, musclesOf, kindOf, ANG} from './moves.js';
import {bones, body, lines} from './skel.js';
import {words} from './text.js';
const el = (h, p = document) => p.querySelector(h), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css = new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./form.css', import.meta.url).href; l.onload = l.onerror = ok; document.head.append(l); });
const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`, X = I('<path d="M7 7l10 10M17 7L7 17"/>'), PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5.5" width="4" height="13" rx="1.2"/><rect x="13.5" y="5.5" width="4" height="13" rx="1.2"/></svg>';
const show = {bones:false, glow:true, slow:false}, SHOWN = {squat:'knee', lext:'knee', lcurl:'knee', hinge:'hip', abs:'hip', calf:'knee', hadd:'knee', habd:'knee', oly:'knee', none:'knee'};
let R = null;                            // what is open now: {root, v, c, name, m, kind, onReps, other, url, stop, T, A}
export const warm = () => { load().catch(() => {}); bones().catch(() => {}); };

export async function open(file, {name, ex = name, muscle, info, onReps, other}) {
  shut(true); const t = words(), root = document.createElement('section'); root.id = 'form'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', t.title); root.tabIndex = -1;
  root.innerHTML = `<header class="fbar"><button type="button" data-f="close" aria-label="${t.close}">${X}</button><p><span>${t.title}</span><b>${esc(name)}</b></p><span class="frest" data-rest hidden>${t.rest} <b data-t></b></span></header>
    <div class="fbody"><div class="fstage"><video muted playsinline webkit-playsinline preload="auto"></video><canvas></canvas><div class="fhud"></div><p class="fhint" hidden></p></div><div class="finfo"></div></div>`;
  const r = R = {root, v:el('video', root), c:el('canvas', root), stage:el('.fstage', root), info:el('.finfo', root), hud:el('.fhud', root), hint:el('.fhint', root), name, m:muscle, f:info, kind:kindOf(ex, muscle, info), onReps, other, t, url:URL.createObjectURL(file), from:document.activeElement};
  await css; if (R !== r) return; document.body.append(root); el('#app').inert = true; document.documentElement.classList.add('forming'); root.focus({preventScroll:true}); root.addEventListener('click', tap); addEventListener('keydown', key); addEventListener('resize', fit);
  wait(r, 0);
  try {
    r.v.src = r.url; await new Promise((ok, no) => { r.v.onloadeddata = ok; r.v.onerror = () => no(Error('video')); setTimeout(() => no(Error('slow')), 20000); r.v.muted = true; r.v.play().catch(() => {}); });   // an iPhone gives no picture until the video has started
    r.v.pause(); r.v.currentTime = 0;
    if (R !== r) return; r.v.onerror = null; r.stage.style.setProperty('--ar', r.v.videoWidth / r.v.videoHeight); r.root.classList.toggle('fwide', r.v.videoWidth > r.v.videoHeight * 1.05); fit(); if (tooLong(r.v)) return fail(r, t.long, t.longWhy, true);
    await Promise.all([load(), bones()]).catch(e => { throw Object.assign(Error(e), {tool:1}); }); if (R !== r) return; const box = await find(r.v); if (R !== r) return; await read(r, box);
  } catch (e) { broke(r, e); }
}
export function shut(now) {
  const r = R; if (!r) return; R = null; r.stop?.abort(); r.v.pause(); r.v.removeAttribute('src'); r.v.load(); URL.revokeObjectURL(r.url); removeEventListener('keydown', key); removeEventListener('resize', fit); el('#app').inert = false; document.documentElement.classList.remove('forming');
  if (now) r.root.remove(); else { r.root.classList.add('bye'); setTimeout(() => r.root.remove(), 280); } if (r.from?.isConnected) r.from.focus({preventScroll:true});
}
const fit = () => { const r = R; if (!r) return; const k = Math.min(2, devicePixelRatio || 1); r.c.width = Math.round(r.stage.clientWidth * k); r.c.height = Math.round(r.stage.clientHeight * k); r.k = r.c.width / (r.v.videoWidth || 1); if (r.A) draw(r, r.v.currentTime); };
const wait = (r, p) => { r.root.dataset.on = 'wait'; r.hud.innerHTML = ''; r.info.innerHTML = `<div class="fwait"><p><b>${p ? r.t.reading : r.t.first}</b><span data-pc></span></p><i><u style="transform:scaleX(0)"></u></i><p class="note">${r.t.stay}</p><button type="button" class="ghost wide" data-f="close">${r.t.cancel}</button></div>`; };
const tooLong = v => v.duration > MOST && v.duration < Infinity;   // some recordings don't know their length. Those are stopped while reading
const broke = (r, e) => { if (R !== r || e.name === 'AbortError') return; if (e.long) return fail(r, r.t.long, r.t.longWhy, true); console.warn(e); const net = e.tool && window.WEB; fail(r, net ? r.t.noTool : r.t.broken, net ? r.t.noToolWhy : r.t.brokenWhy); };   // on the web it has to be downloaded first
const fail = (r, a, b, long) => { r.root.dataset.on = 'fail'; r.hud.innerHTML = ''; r.info.innerHTML = `<h1>${a}</h1><p class="lead">${b}</p>${r.other ? `<button type="button" class="huge" data-f="other">${r.t.other}</button>` : ''}${r.v.videoWidth && !long ? `<button type="button" class="ghost wide" data-f="who">${r.t.someone}</button>` : ''}`; };

async function read(r, box) {
  r.A = null; r.stop?.abort(); r.stop = new AbortController(); wait(r, 1); const bar = el('.fwait u', r.info), pc = el('[data-pc]', r.info), g = r.c.getContext('2d'), mus = musclesOf(r.kind, r.m, r.f);
  const F = await scan(r.v, box, {signal:r.stop.signal, on(t, K) { const p = Math.min(1, t / r.v.duration); bar.style.transform = `scaleX(${p})`; pc.textContent = Math.round(p * 100) + '%'; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, r.c.width, r.c.height); if (K) { const Q = K.map(q => [q[0] * r.k, q[1] * r.k, q[2]]); lines(g, Q, {legs:!!SHOWN[r.kind], near:null, k:r.c.width / r.c.clientWidth}); } }});
  if (R !== r) return; const good = F.filter(f => (f.K[5][2] + f.K[6][2]) / 2 > .25); if (good.length < 10) return fail(r, r.t.noBody, SHOWN[r.kind] ? r.t.noBodyLeg : r.t.noBodyWhy);
  r.T = smooth(good); r.A = analyse(r.T, r.kind); r.mus = mus; result(r);
}

/* ---------- the result ---------- */
const s1 = v => (Math.round(v * 10) / 10).toFixed(1), whole = v => Math.round(v);
function says(A, t, kind) {                    // at most two plain facts, the most useful first
  const s = A.sum, L = [], d = lag(A); if (!s) return '';
  if (s.short.length && s.short.length < A.reps.length * .7) L.push(t.short(s.short)); if (s.slow > .2) L.push(t.slowed(whole(s.slow * 100))); if (A.both && A.ang && Math.abs(d) > 9) L.push(t.sides(d > 0 ? 1 : 0, Math.abs(d))); if (s.tilt != null && Math.abs(s.tilt) > 6) L.push(t.tilt(s.tilt > 0)); if (s.lower < s.lift * .7 && kind !== 'oly') L.push(t.drop);
  return L.slice(0, 2).join(' ') || (A.reps.length > 1 ? t.even : '');
}
const lag = A => A.sum?.diff == null ? 0 : Math.round(A.sum.diff * (A.sum.hi > A.sum.lo ? 1 : -1));   // above 0: the right side got less far
function result(r) {
  const {A, T, t, v} = r, s = A.sum, n = A.reps.length, top = s ? s.top : Math.max(...A.reps.map(q => q.range)), far = q => A.ang ? whole(q.range) + '°' : Math.min(100, whole(q.range / top * 100)) + '%', D = v.duration, x = i => ((T.t0 + i / 30) / D * 100).toFixed(2), tile = (a, b, c) => `<div><span>${a}</span><b>${b}</b><small>${c}</small></div>`, d = lag(A);
  r.root.dataset.on = 'result'; r.hud.innerHTML = `<div class="fc"><p class="fr"><span data-rl>${t.ready}</span><b data-rn></b><span data-ro></span></p><div class="fp">${t.phases.map(p => `<i>${p}</i>`).join('')}</div></div><div class="fc fa"><b data-an></b><span>${A.ang ? t.sig[A.sig] : t.far}</span></div>`; r.hud.hidden = !n;
  const line = (w, i) => `<path class="l${i}" d="M${w.map((p, k) => `${((T.t0 + k / 30) / D * 1000).toFixed(1)} ${(92 - p * 78).toFixed(1)}`).filter((_, k) => k % 2 === 0).join('L')}" vector-effect="non-scaling-stroke"/>`;
  r.info.innerHTML = `<div class="ftl" data-scrub role="slider" tabindex="0" aria-label="${t.scrub}" aria-valuemin="0" aria-valuemax="${whole(D)}" aria-valuenow="0">${A.reps.map((q, i) => `<i class="fb${s?.short.includes(i + 1) ? ' lo' : ''}" style="left:${x(q.a)}%;width:${x(q.b) - x(q.a)}%"><em>${i + 1}</em></i>`).join('')}<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">${A.lines.map(line).reverse().join('')}</svg><u data-head></u></div>
    ${A.both ? `<p class="fkey"><span class="k0">${t.L}</span><span class="k1">${t.R}</span></p>` : ''}
    <div class="fctl"><button type="button" class="fplay" data-f="play" aria-label="${t.pause}">${PAUSE}</button>${['slow','bones','glow'].map(k => `<button type="button" class="chip${show[k] ? ' on' : ''}" data-f="${k}" aria-pressed="${show[k]}">${t[k]}</button>`).join('')}</div>
    <h1>${n ? t.reps(n) : r.kind === 'none' ? t.noCount : t.noReps}</h1><p class="lead">${r.kind === 'none' ? t.noCountWhy : !n ? t.noRepsWhy : A.sure ? says(A, t, r.kind) : t.unsure}</p>${n && r.onReps ? `<button type="button" class="huge" data-f="use">${t.use(Math.min(50, n))}</button>` : ''}
    ${s ? `<div class="ftiles">${A.ang ? tile(t.range, whole(s.range) + '°', t.from(whole(s.lo) + '°', whole(s.hi) + '°')) : tile(t.least, whole(s.least / s.top * 100) + '%', t.ofBest)}${tile(t.tempo, `${s1(s.lift)} / ${s1(s.lower)}`, t.secs)}${A.both && A.ang ? tile(t.lr, Math.abs(d) < 5 ? t.same : t.behind(d > 0 ? 1 : 0, Math.abs(d)), t.atTop) : A.both || !A.ang ? '' : tile(t.lr, t.noLR, t.noLRWhy)}${s.slow == null ? '' : tile(t.last, s.slow > .2 ? t.slower(whole(s.slow * 100)) : t.asFast, s.slow > .2 ? t.vsBest : t.vsBest2)}</div>` : ''}
    ${n ? `<h2>${t.each}</h2><div class="group freps">${A.reps.map((q, i) => `<button type="button" class="rw" data-f="rep" data-i="${i}"><b>${i + 1}</b><i class="mbar"><u style="width:${Math.min(100, q.range / top * 100)}%"></u></i><span class="v">${far(q)}<small>${[q.lift, q.lower].map(v => v == null ? '–' : s1(v)).join(' / ')}</small></span></button>`).join('')}</div>` : ''}
    <h2>${t.works}</h2><p class="fmus">${Object.entries(r.mus).map(([k, w]) => `<span style="--w:${w}">${t.m[k]}</span>`).join('')}</p><p class="note">${t.worksWhy}</p>${n ? `<p class="note">${t.note}</p>` : ''}
    <div class="two2"><button type="button" class="ghost" data-f="who">${t.someone}</button>${r.other ? `<button type="button" class="ghost" data-f="other">${t.other}</button>` : ''}</div>`;
  r.ui = {head:el('[data-head]', r.info), bar:el('[data-scrub]', r.info), rl:el('[data-rl]', r.hud), rn:el('[data-rn]', r.hud), ro:el('[data-ro]', r.hud), an:el('[data-an]', r.hud), ph:[...r.hud.querySelectorAll('.fp i')], pb:el('.fplay', r.info)}; scrub(r);
  v.loop = true; v.onended = null; v.playbackRate = show.slow ? .5 : 1; v.onplay = v.onpause = () => { if (R !== r) return; const p = !v.paused; r.ui.pb.innerHTML = p ? PAUSE : PLAY; r.ui.pb.setAttribute('aria-label', p ? t.pause : t.play); }; v.onseeked = () => { if (R === r && r.A) { draw(r, v.currentTime); r.next?.(); } };
  r.loop = (r.loop || 0) + 1; const me = r.loop, turn = (_, m) => { if (R !== r || r.loop !== me) return; draw(r, m.mediaTime); v.requestVideoFrameCallback(turn); }; v.requestVideoFrameCallback(turn);
  v.currentTime = Math.max(0, n ? T.t0 + A.reps[0].a / 30 - .3 : 0); v.play().catch(() => v.onpause());
}
function draw(r, t) {
  const {A, T, c, ui} = r; if (!A) return; const g = c.getContext('2d'), out = t < T.t0 - .15 || t > T.t0 + T.dur + .15, i = Math.min(T.n - 1, Math.max(0, Math.round((t - T.t0) * 30))); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
  if (!out) { const K = at(T, t).map(p => [p[0] * r.k, p[1] * r.k, p[2]]); body(g, K, {facing:A.facing, near:A.view === 'side' ? A.clear : null, work:A.work[i], muscles:r.mus, bones:show.bones, glow:show.glow}); lines(g, K, {legs:!!SHOWN[r.kind], near:A.view === 'side' ? A.clear : null, k:c.width / c.clientWidth}); tags(g, K, A, r.kind, c.width / c.clientWidth); }
  ui.head.style.left = t / r.v.duration * 100 + '%'; ui.bar.setAttribute('aria-valuenow', Math.round(t));
  const k = A.reps.findIndex(q => i >= q.a && i < q.b), now = k < 0 ? '' : k + 1; if (ui.was !== now) { ui.was = now; ui.rl.textContent = now ? r.t.rep : r.t.ready; ui.rn.textContent = now; ui.ro.textContent = now ? r.t.of(A.reps.length) : ''; [...r.info.querySelectorAll('.fb')].forEach((b, j) => b.classList.toggle('on', j === k)); [...r.info.querySelectorAll('.freps .rw')].forEach((b, j) => b.classList.toggle('on', j === k)); }
  ui.an.textContent = A.ang ? Math.round(A.v[i]) + '°' : Math.round(A.work[i] * 100) + '%'; const ph = k < 0 ? -1 : A.phase[i]; if (ui.ph.at !== ph) { ui.ph.at = ph; ui.ph.forEach((e, j) => e.classList.toggle('on', j === ph)); }
}
/* the joint that matters, with its angle beside it, and a level line across the shoulders */
/* the angle at each working joint. Arms pointing at or away from the camera get none: the angle in the picture isn’t the real one */
function tags(g, K, A, kind, k) {
  if (!A.ang) return; const [a, b, c] = ANG[SHOWN[kind] || 'elbow'];
  for (const s of A.clear < 0 ? [0, 1] : [A.clear]) {
    const p = K[a + s], q = K[b + s], z = K[c + s], sure = Math.min(p[2], q[2], z[2]); if (sure < .3) continue; const al = Math.min(1, (sure - .25) / .15);
    let d = Math.atan2(z[1] - q[1], z[0] - q[0]) - Math.atan2(p[1] - q[1], p[0] - q[0]); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const txt = Math.round(Math.abs(d) * 180 / Math.PI) + '°';
    g.globalAlpha = al; g.font = `600 ${11 * k}px ui-rounded,-apple-system,system-ui,sans-serif`; const tw = g.measureText(txt).width + 9 * k, th = 16 * k, side = q[0] < (K[5][0] + K[6][0]) / 2 ? -1 : 1, tx = Math.max(4 * k, Math.min(g.canvas.width - tw - 4 * k, q[0] + side * 9 * k - (side < 0 ? tw : 0))), ty = Math.max(4 * k, Math.min(g.canvas.height - th - 4 * k, q[1] + 6 * k)); g.fillStyle = 'rgb(12 12 14/.66)'; g.beginPath(); g.roundRect(tx, ty, tw, th, 5 * k); g.fill(); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(txt, tx + tw / 2, ty + th / 2 + .5 * k);
  }
  g.globalAlpha = 1;
}
function scrub(r) {
  const b = r.ui.bar, v = r.v; let on = false, play = false, want = null; const go = t => { t = Math.min(v.duration - .02, Math.max(0, t)); r.ui.head.style.left = t / v.duration * 100 + '%'; if (v.seeking) want = t; else v.currentTime = t; }; r.next = () => { if (want != null) { const t = want; want = null; v.currentTime = t; } };
  const x = e => { const q = b.getBoundingClientRect(); go((e.clientX - q.left) / q.width * v.duration); };
  b.onpointerdown = e => { on = true; play = !v.paused; v.pause(); b.setPointerCapture(e.pointerId); x(e); }; b.onpointermove = e => { if (on) x(e); }; b.onpointerup = b.onpointercancel = () => { if (on && play) v.play().catch(() => {}); on = false; };
  b.onkeydown = e => { const d = {ArrowLeft:-.2, ArrowRight:.2}[e.key]; if (d) { e.preventDefault(); v.pause(); go(v.currentTime + d); } };
}
const key = e => { if (e.key === 'Escape') { e.stopPropagation(); R?.picking ? unpick(R) : shut(); } };
const unpick = r => { r.picking = false; r.hint.hidden = true; r.root.classList.remove('who'); };
async function tap(e) {
  const r = R; if (!r) return; const b = e.target.closest('[data-f]'), f = b?.dataset.f, v = r.v;
  if (r.picking && !b && e.target.closest('.fstage')) {
    const q = r.stage.getBoundingClientRect(), p = [(e.clientX - q.left) / q.width * v.videoWidth, (e.clientY - q.top) / q.height * v.videoHeight]; r.hint.textContent = r.t.first; const box = await find(v, p); if (R !== r) return; if (!box) { r.hint.textContent = r.t.noOne; return; }
    unpick(r); v.loop = false; r.loop = (r.loop || 0) + 1; v.onplay = v.onpause = v.onseeked = null; return read(r, box).catch(x => broke(r, x));
  }
  if (!b) { if (r.A && e.target.closest('.fstage')) v.paused ? v.play() : v.pause(); return; }
  if (f === 'close') shut(); else if (f === 'other') r.other(); else if (f === 'play') v.paused ? v.play() : v.pause(); else if (f === 'use') { const n = r.A.reps.length, g = r.onReps; shut(); g(n); }
  else if (f === 'rep') { v.currentTime = r.T.t0 + r.A.reps[+b.dataset.i].a / 30; v.play().catch(() => {}); r.root.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); }
  else if (f === 'who') { v.pause(); r.picking = true; r.hint.textContent = r.t.tapWho; r.hint.hidden = false; r.root.classList.add('who'); r.root.scrollTo({top:0}); }
  else if (f in show) { show[f] = !show[f]; b.classList.toggle('on', show[f]); b.setAttribute('aria-pressed', show[f]); if (f === 'slow') v.playbackRate = show.slow ? .5 : 1; else draw(r, v.currentTime); }
}
export const _state = () => R, _result = result;           // for checks
