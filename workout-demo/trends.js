/* The target meter, the days tracker, the body log and the trend plots. */

/* ---------- target meter ----------
   A finished set is on target when it met the weight suggested at the start of the workout and at least the bottom of its rep range.
   For assisted lifts, less help counts as more weight. */
const judge = s => s.tw == null || s.t ? null : {w: EX(s.ex).k === 'assist' ? s.w <= s.tw + .1 : s.w >= s.tw - .1, r: s.r >= s.lo};
const back1 = n => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d); };
const live0 = () => S.ses ? S.ses.items.flatMap(i => i.sets.filter(z => z.done).map(z => ({...z, ex:i.ex, lo:z.lo ?? i.lo}))) : [];
function tally(L) { const o = {n:0, ok:0, light:0, few:0, both:0}; L.forEach(s => { const j = judge(s); if (!j) return; o.n++; o[j.w && j.r ? 'ok' : j.w ? 'few' : j.r ? 'light' : 'both']++; }); o.pct = o.n ? Math.round(o.ok / o.n * 100) : 0; return o; }
const sesDay = () => ymd(new Date(S.ses.at));   // a workout belongs to the day it started, also past midnight
const setsIn = (from, to) => S.logs.filter(l => l.d >= from && l.d <= to).flatMap(l => l.sets).concat(S.ses && sesDay() >= from && sesDay() <= to ? live0() : []);
const meter = () => tally(setsIn(back1(6), today()));
const trained = () => new Set(S.logs.filter(l => l.sets.length).map(l => l.d).concat(live0().length ? [sesDay()] : []));
/* the last seven days, each in the colour of what you trained */
const dayRow = () => { const T = trained(); let n = 0; const h = Array.from({length:7}, (_,i) => { const k = back1(6-i), on = T.has(k); n += on; return `<i class="${on ? 'on' : ''}${i === 6 ? ' now' : ''}"${on ? ` data-z="${zoneOf(setsIn(k, k))}"` : ''}><span>${zh() ? '日一二三四五六'[toDate(k).getDay()] : DAYS[toDate(k).getDay()].slice(0,1)}</span><u></u></i>`; }).join(''); return {n, html:`<div class="days7" role="img" aria-label="${tx`Trained ${n} of the last 7 days`}">${h}</div>`}; };
const live = () => { const t = tally(live0()); return t.n ? `<div class="live"><span>${tx`${zh() ? `<b>${t.ok} / ${t.n}</b> ` : `<b>${t.ok} of ${t.n}</b>`} sets on target`}</span><i class="mbar"><u data-mo="live" data-v="${t.pct}" style="width:${t.pct}%"></u></i><b>${t.pct}%</b></div>` : ''; };

/* ---------- muscles ---------- */
const perMuscle = L => { const v = {}; L.forEach(s => { if (tUnit(s.ex) === 60) return; const m = EX(s.ex).m; v[m] = (v[m] || 0) + 1; }); return v; };
const muscleTxt = L => { const v = perMuscle(L); const c = L.reduce((a, s) => a + (tUnit(s.ex) === 60 && s.t || 0), 0); return [...MUSCLES.filter(m => v[m]).map(m => say(m) + ' ' + v[m]), ...(c ? [say('Cardio') + ' ' + dur(c)] : [])].join(zh() ? '，' : ', '); };
/* one bar for each, in the colour of the part: [name, how many, colour, out of, a word after it] */
const bars = L => { const mx = Math.max(1, ...L.map(x => Math.max(x[1], x[3] || 0))); return `<div class="bars">${L.map(([t, n, z, of, more = '']) => `<p data-z="${z}"><b>${t}</b><span><i style="--n:${(n / mx).toFixed(3)}"${of ? ` class="of"` : ''}><u></u></i><em>${n}${of ? `<small> / ${of}</small>` : ''}</em>${more}</span></p>`).join('')}</div>`; };
/* what each muscle got in the last 7 days, next to what the plan gives it, so one that keeps being missed shows up */
function muscleWeek() {
  const v = perMuscle(setsIn(back1(6), today())), plan = weekSets(P()), L = MUSCLES.filter(m => v[m] || plan[m]); if (!L.length) return '';
  return `<section><div class="ch h2"><h2>${tx`Sets in the last 7 days`}</h2><span>${L.some(m => plan[m]) ? tx`done / planned` : ''}</span></div>${bars(L.map(m => { const n = v[m] || 0, of = plan[m], d = !n && lastTrained(m), off = d ? daysAgo(d) : 0; return [say(m), n, zoneM(m), of, n ? '' : `<small class="${off > 9 || !d ? 'few' : ''}">${d ? off === 1 ? tx`${off} day ago` : tx`${off} days ago` : tx`Not trained yet`}</small>`]; }))}</section>`;
}

/* ---------- body log: S.ui.body holds [date, metric, value, 1 if sample] ---------- */
const BM = {weight:'Body weight', waist:'Waist', armR:'Right arm', armL:'Left arm', chest:'Chest', thigh:'Thigh', fore:'Forearm', calf:'Calf'};
const bUnit = m => m === 'weight' ? S.unit : tx(S.len), bShow = (m, v) => m === 'weight' ? conv(v) : S.len === 'in' ? Math.round(v / 2.54 * 10) / 10 : r1(v), bBack = (m, v) => m === 'weight' ? back(v) : S.len === 'in' ? v * 2.54 : +v;
const bodyPts = m => S.ui.body.filter(b => b[1] === m).map(b => ({d:b[0], v:bShow(m, b[2])}));
const bodyLast = m => bodyPts(m).at(-1);
/* a number in a field, as it is kept. EXACT: what it was before the unit changed under it, as long as nobody typed over it, or going back and forth would round it away */
const EXACT = {}, typedB = (e, m) => EXACT[e.id]?.[0] === e.value ? EXACT[e.id][1] : r1(bBack(m, e.value.trim().replace(',', '.')));
function addBody(m, n, d = today()) { if (!(n > 0 && n < 1500)) return false; realNow(); if (S.ses) S.ses.demo = 0; S.ui.body = S.ui.body.filter(b => !(b[0] === d && b[1] === m)).concat([[d, m, n]]).sort((a,b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0); return true; }
/* changing units while a number is typed but not added yet: the number changes with them */
const reunit = f => { const L = [...document.querySelectorAll('[id^=i-q-],[id^=i-b-],#i-ent')].filter(e => +e.value.replace(',', '.') > 0).map(e => [e, e.dataset.m || e.id.slice(4)]).map(([e, m]) => [e, m, typedB(e, m)]); f(); L.forEach(([e, m, v]) => { e.value = bShow(m, v); EXACT[e.id] = [e.value, v]; }); };
addEventListener('input', e => { delete EXACT[e.target.id]; });
let QM = '';   // the measurement whose number you are about to type
const quick = m => `<div class="quick"><label for="i-q-${m}">${tx`Today`}</label><input id="i-q-${m}" inputmode="decimal" placeholder="${bodyLast(m)?.v ?? ''}" aria-label="${tx`${bm(m)} today, ${bUnit(m)}`}" autocomplete="off"><span>${bUnit(m)}</span>${btn('bAdd', tx`Add`, {m}, 'main')}</div>${btn('bForm', tx`Several at once`, {}, 'quiet')}`;
const bodyForm = () => `<h2>${tx`New measurements`}</h2><label class="f">${tx`Date`}<input type="date" id="i-bd" max="${today().replace(/(....)(..)(..)/,'$1-$2-$3')}" value="${(PDAY || today()).replace(/(....)(..)(..)/,'$1-$2-$3')}"></label><div class="group">${Object.keys(BM).map(m => `<label class="rw bf"><span class="tx"><b>${bm(m)}</b></span><input id="i-b-${m}" data-bm="${m}" inputmode="decimal" autocomplete="off" placeholder="${bodyLast(m)?.v ?? ''}"><span class="u">${bUnit(m)}</span></label>`).join('')}</div>${btn('bSave', tx`Save`, {}, 'huge')}`;
bodyForm.out = 1;
const entRows = L => group(L.map(([d, m, v]) => btn('bEnt', `<span class="tx">${fmtD(d)}</span><b>${bShow(m, v)}</b>`, {m, d}, 'rw ent', tx`${fmtD(d)}, ${bShow(m, v)}. Change it`).replace('<button', `<button data-row="en:${m}:${d}"`)).join(''));
/* one entry, to put right or take out. For a day without one: put it in */
/* the entry as it was when you opened it. When a backup came in or was taken back since, you are told first, and only the next tap changes it */
let ENT = ''; const entNow = x => JSON.stringify(S.ui.body.find(b => b[0] === x.d && b[1] === x.m)) || '', entMoved = x => { const n = entNow(x); if (n === ENT) return false; ENT = n; toast(tx`This entry just changed`, tx`Tap again to change it anyway`); return true; };
const entSheet = (m, d) => Object.assign(() => { const b = S.ui.body.find(b => b[0] === d && b[1] === m); return `<h2>${bm(m)}</h2><p class="sub">${fmtD(d)}</p><div class="quick"><input id="i-ent" data-m="${m}" inputmode="decimal" autocomplete="off" value="${b ? bShow(m, b[2]) : ''}" placeholder="${bodyLast(m)?.v ?? ''}" aria-label="${bm(m)}"><span>${bUnit(m)}</span>${btn('bSet', tx`Save`, {m, d}, 'main')}</div>${b ? btn('bDel', tx`Delete`, {m, d}, 'ghost wide bad') : ''}`; }, {out:1});
const entries = (m, n = 6) => entRows(S.ui.body.filter(b => b[1] === m).slice(-n).reverse());

/* ---------- trend plots ---------- */
const CH = {};
/* what an exercise is followed by: the time, your reps when it is only ever your own weight, or else the weight. Pull ups with weight on, or with help, count your own weight in: less help, more weight and more reps all go up */
const liftIsReps = n => selfW(n) && !tUnit(n) && !rec(n).good.some(s => s.w);
const liftUnit = n => { const u = tUnit(n); return u ? u === 1 ? tx`s` : tx`min` : liftIsReps(n) ? tx`reps` : S.unit; };
function liftPts(n) {
  const by = new Map(), u = tUnit(n), reps = liftIsReps(n), top = S.ui.lm === 'top';
  rec(n).good.forEach(s => { if (!s.t === !!u) return; const w = loadOf(n, s.w), v = u ? s.t : reps ? s.r : top ? w : e1rm(w, s.r), had = by.get(s.d) || 0; if (v) by.set(s.d, u === 60 ? had + v : Math.max(had, v)); });   // cardio: all of it that day
  return [...by.entries()].sort((a,b) => a[0] < b[0] ? -1 : 1).map(([d,v]) => ({d, v:u ? Math.round(v / u * 10) / 10 : reps ? v : top ? Math.round(conv(v) * 2) / 2 : Math.round(conv(v))}));
}
const RG = [['1m','1M','1 month',31],['3m','3M','3 months',92],['6m','6M','6 months',183],['1y','1Y','1 year',366],['all','All','All',1e5]];
const cut = (P, k) => { const n = RG.find(r => r[0] === k)[3], from = n > 9999 ? '0' : back1(n); return P.filter(p => p.d >= from); };
const dShort = (d, yr) => toDate(d).toLocaleDateString(loc(), yr && yearOf(d).year ? {month:'short', year:'numeric'} : {month:'short', day:'numeric'});
const sg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(r1(v));
function spark(P, c) { P = P.slice(-16); if (P.length < 2) return '<svg class="sp" viewBox="0 0 70 26" aria-hidden="true"></svg>'; const v = P.map(p => p.v), lo = Math.min(...v), hi = Math.max(...v), t = P.map(p => +toDate(p.d)), X = i => 3 + (t[i]-t[0]) / Math.max(1, t.at(-1)-t[0]) * 62, Y = i => 22 - (v[i]-lo) / (hi-lo || 1) * 18; return `<svg class="sp" viewBox="0 0 70 26" aria-hidden="true"><path d="M${v.map((_,i) => X(i).toFixed(1) + ' ' + Y(i).toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(v.length-1).toFixed(1)}" cy="${Y(v.length-1).toFixed(1)}" r="2.8" fill="${c}"/></svg>`; }
/* what stands under the plot: months, years on a long one, and the first and last day on a short one */
function dateTicks(t0, t1, X, W) {
  const a = new Date(t0), months = (t1 - t0) / 2.63e9, end = [[X(t0), 'start', fmtD(ymd(a))], [X(t1), 'end', fmtD(ymd(new Date(t1)))]]; if (months < 2) return end;
  const by = months > 30 ? 12 : [1,2,3,6].find(n => months / n <= 6.5), out = [];
  for (let m = new Date(a.getFullYear(), by === 12 ? 12 : a.getMonth() + 1, 1); +m <= t1; m.setMonth(m.getMonth() + by)) if (X(+m) < W - 24) out.push([X(+m), 'start', m.toLocaleDateString(loc(), by === 12 ? {year:'numeric'} : {month:'short'})]);
  const f = out[0]; if (by < 12 && f && f[0] - X(t0) > 40) out.unshift([X(t0), 'start', a.toLocaleDateString(loc(), {month:'short'})]);
  return out.length > 1 ? out : end;
}
/* one line, one scale. Touch or drag it to read any point. */
function plot(id, all, o) {
  const key = 'rg' + (o.kind || ''), rg = S.ui[key] || (o.kind === 'b' ? '3m' : '6m'); let P = cut(all, rg), note = '';
  if (P.length < 2 && all.length > 1) { P = all.slice(-8); note = tx`Few points in this range, so these are the latest 8.`; }
  const top = v => `<div class="ph"><div>${o.head || ''}<p>${o.sub || ''}<small>${o.unit}</small></p></div>${o.act || ''}</div>${v == null ? '' : `<div class="pv">${bigN(v, {like:P.map(p => String(p.v)).sort((a, b) => ink(b).w - ink(a).w)[0], extra:'data-rv'})}`}`, box = (h, at = '') => `<section class="sec plot" data-z="${o.z || 'body'}"${at}>${h}</section>`;
  if (P.length < 2) return box(`${P.length ? top(P[0].v) + `<span>${fmtD(P[0].d)}</span></div>` : top()}${o.under || ''}<p class="pn">${tx`The trend shows up after two entries.`}</p>`);
  const seg = `<div class="segs bare rg" data-ind="${key}">${RG.map(([k,n,long]) => `<button type="button" data-a="rg" data-key="${key}" data-k="${k}" aria-current="${rg === k}" aria-label="${tx(long)}">${tx(n)}</button>`).join('')}</div>`;
  const w = 402, h = o.h || 200, L = 20, R = 30, T = 18, B = 44, v = P.map(p => p.v), pad = Math.max((Math.max(...v) - Math.min(...v)) * .06, .2), lo = Math.min(...v) - pad, hi = Math.max(...v) + pad;
  const t0 = +toDate(P[0].d), t1 = +toDate(P.at(-1).d), Xt = t => L + (t - t0) / Math.max(1, t1 - t0) * (w - L - R), Y = y => T + (hi - y) / (hi - lo) * (h - T - B), long = t1 - t0 > 2e10;
  const xy = P.map(p => [Xt(+toDate(p.d)), Y(p.v)]), line = xy.map(q => q.map(z => z.toFixed(1)).join(' ')).join('L'), last = xy.at(-1), up = P.at(-1).v - P[0].v;
  CH[id] = {P, xy, unit:o.unit, w};
  return box(`${top(P.at(-1).v)}<span data-rd>${tx`${sg(up) + ' ' + o.unit}
since ${dShort(P[0].d, long)}`}</span></div>${o.under || ''}${seg}
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${tx`From ${P[0].v} to ${P.at(-1).v + ' ' + o.unit}, ${P.length} points`}"><g data-line><path d="M0 ${xy[0][1].toFixed(1)}L${line}L${w} ${last[1].toFixed(1)}V${h}H0Z" fill="currentColor" opacity=".1"/><path d="M${line}" fill="none" stroke="currentColor" stroke-width="${P.length > 60 ? 3.5 : 5}" stroke-linejoin="round" stroke-linecap="round"/></g>
    <g data-cur transform="translate(${last[0].toFixed(1)} 0)"><path d="M0 0V${h}" stroke="currentColor" stroke-width="2" stroke-opacity="0"/><circle cy="${last[1].toFixed(1)}" r="9" fill="currentColor"/></g>
    ${dateTicks(t0, t1, Xt, w - R).map(([x,a,s]) => `<text x="${x.toFixed(1)}" y="${h - 14}" text-anchor="${a}">${s}</text>`).join('')}</svg>${note ? `<p class="pn">${note}</p>` : ''}`, ` data-plot="${id}" data-key="${esc(o.name || '')}"`);
}
const scrub = e => { const s = e.target.closest?.('[data-plot] svg'); if (!s || (e.type === 'pointermove' && !e.buttons && e.pointerType !== 'mouse')) return; const box = s.closest('[data-plot]'), c = CH[box.dataset.plot], r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * c.w; let k = 0; c.xy.forEach((q,i) => { if (Math.abs(q[0]-x) < Math.abs(c.xy[k][0]-x)) k = i; }); if (c.k !== k) { if (c.k != null) feel('pick'); c.k = k; } const g = s.querySelector('[data-cur]'), v = box.querySelector('[data-rv]'), d = box.querySelector('[data-rd]'); g.setAttribute('transform', `translate(${c.xy[k][0].toFixed(1)} 0)`); g.children[0].setAttribute('stroke-opacity', '.35'); g.children[1].setAttribute('cy', c.xy[k][1].toFixed(1)); if (v) { v.firstChild.nodeValue = c.P[k].v; d.dataset.rest ??= d.textContent; d.textContent = fmtD(c.P[k].d); } };
/* let go, and the plot returns to the latest value */
const unscrub = e => document.querySelectorAll('[data-plot]').forEach(b => { const d = b.querySelector('[data-rd]'); if (!d?.dataset.rest || (e.type === 'pointerout' && b.contains(e.relatedTarget))) return; const c = CH[b.dataset.plot], L = c.xy.at(-1), g = b.querySelector('[data-cur]'); if (!calm.matches && c.k != null) g.animate([{transform:`translate(${c.xy[c.k][0]}px,${c.xy[c.k][1] - L[1]}px)`}, {transform:`translate(${L[0]}px,0)`}], {duration:260, easing:OUT}); c.k = null; b.querySelector('[data-rv]').firstChild.nodeValue = c.P.at(-1).v; d.textContent = d.dataset.rest; delete d.dataset.rest; g.setAttribute('transform', `translate(${L[0].toFixed(1)} 0)`); g.children[0].setAttribute('stroke-opacity', 0); g.children[1].setAttribute('cy', L[1].toFixed(1)); });
['pointerup','pointercancel','pointerout'].forEach(t => addEventListener(t, unscrub));
['pointerdown','pointermove'].forEach(t => addEventListener(t, scrub));
const GREEN = 'var(--mark)', CYAN = 'var(--cy)';
const liftPlot = (n, id, o = {}) => plot('l' + id, liftPts(n), {unit:liftUnit(n), z:zoneEx(n), kind:'l', name:n, ...o}) + liftOwn(n);
const bodyPlot = (m, id = '', o = {}) => plot('b' + id, bodyPts(m), {unit:bUnit(m), kind:'b', name:m, head:`<h2>${bm(m)}</h2>`, act:QM === m ? '' : btn('bNow', tx`Add today’s`, {m}, 'chip'), under:QM === m ? quick(m) : '', ...o});
const LM = {e1:'Estimated max', top:'Heaviest set'}, liftWhat = n => { const u = tUnit(n); return u ? u === 1 ? tx`Longest set` : tx`Time a day` : liftIsReps(n) ? tx`Most reps` : tx(LM[S.ui.lm] || LM.e1); };
/* under the plot of pull ups with weight or help: what was counted as your own weight */
const liftOwn = n => !selfW(n) || tUnit(n) || liftIsReps(n) ? '' : `<p class="note">${bodyLast('weight') ? tx`With your body weight counted in, ${W(bodyLb())}.` : tx`With your body weight counted in as ${W(bodyLb())}. Add yours under Measurements to make this right.`}</p>`;

Object.assign(A, {
  rg(x) { S.ui[x.key] = x.k; },
  bAdd(x) { const e = $('#i-q-' + x.m), v = e.value.trim(); if (!v) return e.focus(); if (!addBody(x.m, typedB(e, x.m))) return toast(tx`Enter a number, like ${bodyLast(x.m)?.v ?? 80}`); e.value = ''; e.blur(); QM = ''; toast(tx`${bm(x.m)} saved`, v + ' ' + bUnit(x.m)); },
  bNow(x) { QM = x.m; focusNext = '#i-q-' + x.m; }, bForm() { PDAY = ''; sheet(bodyForm); },
  bSave() { const d = $('#i-bd').value.replace(/-/g, '') || today(), L = [...document.querySelectorAll('[data-bm]')].filter(e => e.value.trim()); if (!L.length) return toast(tx`Nothing filled in yet`); const n = L.filter(e => addBody(e.dataset.bm, typedB(e, e.dataset.bm), d)).length; sheetFn = null; document.activeElement?.blur(); toast(n === 1 ? tx`${n} measurement saved` : tx`${n} measurements saved`, n < L.length ? tx`The others weren’t numbers` : ''); },
  bEnt(x) { delete EXACT['i-ent']; ENT = entNow(x); sheet(entSheet(x.m, x.d)); if (!S.ui.body.some(b => b[0] === x.d && b[1] === x.m)) focusNext = '#i-ent'; },
  bSet(x) { if (entMoved(x)) return; const v = $('#i-ent').value.trim(), was = S.ui.body, b = was.find(b => b[0] === x.d && b[1] === x.m); if (b && v === String(bShow(x.m, b[2]))) { sheetFn = null; return; } if (!addBody(x.m, typedB($('#i-ent'), x.m), x.d)) return toast(tx`Enter a number, like ${bodyLast(x.m)?.v ?? 80}`); const now = S.ui.body; sheetFn = null; undoable(tx`${bm(x.m)} saved`, () => { S.ui.body = now === S.ui.body ? was : S.ui.body.filter(q => !(q[0] === x.d && q[1] === x.m)).concat(b ? [b] : []).sort((p, q) => p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : 0); }); },
  bDel(x) { if (entMoved(x)) return; sheetFn = null; const i = S.ui.body.findIndex(b => b[0] === x.d && b[1] === x.m), b = S.ui.body[i]; if (!b) return; undoable(tx`Measurement deleted`, () => { S.ui.body.splice(i, 0, b); S.ui.body.sort((p, q) => p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : 0); }); S.ui.body = S.ui.body.filter(q => q !== b); }
});
