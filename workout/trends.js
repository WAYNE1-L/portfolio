/* The target meter, the days tracker, the body log and the trend plots. */

/* ---------- target meter ----------
   A finished set is on target when it met the weight suggested at the start of the workout and at least the bottom of its rep range.
   For assisted lifts, less help counts as more weight. */
const judge = s => s.tw == null || s.t ? null : {w: EX(s.ex).k === 'assist' ? s.w <= s.tw + .1 : s.w >= s.tw - .1, r: s.r >= s.lo};
const back1 = n => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d); };
const live0 = () => S.ses ? S.ses.items.flatMap(i => i.sets.filter(z => z.done).map(z => ({...z, ex:i.ex, lo:i.lo}))) : [];
function tally(L) { const o = {n:0, ok:0, light:0, few:0, both:0}; L.forEach(s => { const j = judge(s); if (!j) return; o.n++; o[j.w && j.r ? 'ok' : j.w ? 'few' : j.r ? 'light' : 'both']++; }); o.pct = o.n ? Math.round(o.ok / o.n * 100) : 0; return o; }
const sesDay = () => ymd(new Date(S.ses.at));   // a workout belongs to the day it started, also past midnight
const setsIn = (from, to) => S.logs.filter(l => l.d >= from && l.d <= to).flatMap(l => l.sets).concat(S.ses && sesDay() >= from && sesDay() <= to ? live0() : []);
const meter = () => tally(setsIn(back1(6), today()));
const trained = () => new Set(S.logs.filter(l => l.sets.length).map(l => l.d).concat(live0().length ? [sesDay()] : []));
const dayRow = () => { const T = trained(); let n = 0; const h = Array.from({length:7}, (_,i) => { const k = back1(6-i), on = T.has(k); n += on; return `<i class="${on ? 'on' : ''}${i === 6 ? ' now' : ''}"><span>${zh() ? '日一二三四五六'[toDate(k).getDay()] : DAYS[toDate(k).getDay()].slice(0,1)}</span><u>${on ? svg('<path d="M6.5 12.5l3.8 3.8 7.2-8"/>') : ''}</u></i>`; }).join(''); return {n, html:`<div class="days7" role="img" aria-label="${tx`Trained ${n} of the last 7 days`}">${h}</div>`}; };
const live = () => { const t = tally(live0()); return t.n ? `<div class="live"><span>${tx`${zh() ? `<b>${t.ok} / ${t.n}</b> ` : `<b>${t.ok} of ${t.n}</b>`} sets on target`}</span><i class="mbar"><u data-mo="live" data-v="${t.pct}" style="width:${t.pct}%"></u></i><b>${t.pct}%</b></div>` : ''; };

/* ---------- muscles ---------- */
const perMuscle = L => { const v = {}; L.forEach(s => { if (tUnit(s.ex) === 60) return; const m = EX(s.ex).m; v[m] = (v[m] || 0) + 1; }); return v; };
const muscleTxt = L => { const v = perMuscle(L); const c = L.reduce((a, s) => a + (tUnit(s.ex) === 60 && s.t || 0), 0); return [...MUSCLES.filter(m => v[m]).map(m => say(m) + ' ' + v[m]), ...(c ? [say('Cardio') + ' ' + dur(c)] : [])].join(zh() ? '，' : ', '); };
/* what each muscle got in the last 7 days, next to what the plan gives it, so one that keeps being missed shows up */
function muscleWeek() {
  const v = perMuscle(setsIn(back1(6), today())), plan = weekSets(P()), L = MUSCLES.filter(m => v[m] || plan[m]); if (!L.length) return '';
  return `<h2>${tx`Sets in the last 7 days`}</h2>${group(L.map(m => { const n = v[m] || 0, of = plan[m], d = !n && lastTrained(m), off = d ? daysAgo(d) : 0; return `<div class="rw ms mw"><span class="tx"><b>${say(m)}</b>${n ? '' : `<small class="${off > 9 || !d ? 'few' : ''}">${d ? off === 1 ? tx`${off} day ago` : tx`${off} days ago` : tx`Not trained yet`}</small>`}</span><i class="mbar"><u style="width:${Math.min(100, n / (of || n) * 100)}%"></u></i><span class="v">${n}${of ? `<small> / ${of}</small>` : ''}</span></div>`; }).join(''))}<p class="note">${tx`The second number is what your plan has for a week.`}</p>`;
}

/* ---------- body log: S.ui.body holds [date, metric, value, 1 if sample] ---------- */
const BM = {weight:'Body weight', waist:'Waist', armR:'Right arm', armL:'Left arm', chest:'Chest', thigh:'Thigh', fore:'Forearm', calf:'Calf'};
const bUnit = m => m === 'weight' ? S.unit : tx(S.len), bShow = (m, v) => m === 'weight' ? conv(v) : S.len === 'in' ? Math.round(v / 2.54 * 10) / 10 : r1(v), bBack = (m, v) => m === 'weight' ? back(v) : S.len === 'in' ? v * 2.54 : +v;
const bodyPts = m => S.ui.body.filter(b => b[1] === m).map(b => ({d:b[0], v:bShow(m, b[2])}));
const bodyLast = m => bodyPts(m).at(-1);
function addBody(m, v, d = today()) { const n = bBack(m, String(v).replace(',', '.')); if (!(n > 0 && n < 1500)) return false; realNow(); if (S.ses) S.ses.demo = 0; S.ui.body = S.ui.body.filter(b => !(b[0] === d && b[1] === m)).concat([[d, m, r1(n)]]).sort((a,b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0); return true; }
/* changing units while a number is typed but not added yet: the number changes with them */
const reunit = f => { const L = [...document.querySelectorAll('[id^=i-q-]')].filter(e => +e.value.replace(',', '.') > 0).map(e => [e, bBack(e.id.slice(4), e.value.replace(',', '.'))]); f(); L.forEach(([e, v]) => e.value = bShow(e.id.slice(4), v)); };
const quick = m => `<div class="quick"><label for="i-q-${m}">${tx`Today`}</label><input id="i-q-${m}" inputmode="decimal" placeholder="${bodyLast(m)?.v ?? ''}" aria-label="${tx`${bm(m)} today, ${bUnit(m)}`}" autocomplete="off"><span>${bUnit(m)}</span>${btn('bAdd', tx`Add`, {m}, 'main')}</div>`;
const bodyForm = () => `<h2>${tx`New measurements`}</h2><p class="note">${tx`Fill in only what you measured.`}</p><label class="f">${tx`Date`}<input type="date" id="i-bd" max="${today().replace(/(....)(..)(..)/,'$1-$2-$3')}" value="${today().replace(/(....)(..)(..)/,'$1-$2-$3')}"></label><div class="group">${Object.keys(BM).map(m => `<label class="rw bf"><span class="tx"><b>${bm(m)}</b></span><input id="i-b-${m}" data-bm="${m}" inputmode="decimal" autocomplete="off" placeholder="${bodyLast(m)?.v ?? ''}"><span class="u">${bUnit(m)}</span></label>`).join('')}</div>${btn('bSave', tx`Save`, {}, 'huge body')}`;
bodyForm.out = 1;
const entries = (m, n = 6) => { const L = S.ui.body.filter(b => b[1] === m).slice(-n).reverse(); return group(L.map(b => `<div class="rw" data-row="en:${m}:${b[0]}"><span class="tx"><b>${bShow(m, b[2])} ${bUnit(m)}</b><small>${fmtD(b[0])}${b[3] ? tx`, sample` : ''}</small></span>${btn('bDel', ic('x'), {m, d:b[0]}, 'del', tx`Delete ${fmtD(b[0])}`)}</div>`).join('')); };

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
function niceTicks(lo, hi) { const raw = (hi - lo) / 2.2 || 1, p = 10 ** Math.floor(Math.log10(raw)), s = [1,2,2.5,5,10].map(x => x*p).find(x => x >= raw), T = []; for (let v = Math.ceil(lo/s - 1e-9)*s; v <= hi + 1e-9; v += s) T.push(r1(v)); return T; }
/* one line, one scale. Touch or drag it to read any point. */
function plot(id, all, o) {
  const key = 'rg' + (o.kind || ''), rg = S.ui[key] || (o.kind === 'b' ? '3m' : '6m'); let P = cut(all, rg), note = '';
  if (P.length < 2 && all.length > 1) { P = all.slice(-8); note = tx`Few points in this range, so these are the latest 8.`; }
  const top = (v, d, live = 1) => `<div class="rd"><div>${o.head || ''}<b${live ? ' data-rv' : ''}>${v}<small> ${o.unit}</small></b></div><div>${o.sub || ''}<span${live ? ' data-rd' : ''}>${d}</span></div></div>`;
  if (P.length < 2) return `<div class="plot">${P.length ? top(P[0].v, fmtD(P[0].d), 0) : o.head ? `<div class="rd"><div>${o.head}</div><div>${o.sub || ''}</div></div>` : ''}<p class="note">${tx`The trend shows up after two entries.`}</p></div>`;
  const seg = `<div class="segs rg" data-ind="${key}">${RG.map(([k,n,long]) => `<button type="button" data-a="rg" data-key="${key}" data-k="${k}" aria-current="${rg === k}" aria-label="${tx(long)}">${tx(n)}</button>`).join('')}</div>`;
  const w = 340, h = o.h || 170, L = 2, R = 40, T = 12, B = 30, v = P.map(p => p.v), pad = Math.max((Math.max(...v) - Math.min(...v)) * .12, .5), lo = Math.min(...v) - pad, hi = Math.max(...v) + pad;
  const t0 = +toDate(P[0].d), t1 = +toDate(P.at(-1).d), Xt = t => L + (t - t0) / Math.max(1, t1 - t0) * (w - L - R), X = d => Xt(+toDate(d)), Y = y => T + (hi - y) / (hi - lo) * (h - T - B), long = t1 - t0 > 2e10;
  const xy = P.map(p => [X(p.d), Y(p.v)]), line = xy.map(q => q.map(z => z.toFixed(1)).join(' ')).join('L'), last = xy.at(-1);
  CH[id] = {P, xy, unit:o.unit, w};
  return `<div class="plot" style="--pc:${o.c}" data-plot="${id}" data-key="${esc(o.name || '')}">${top(P.at(-1).v, tx`${sg(P.at(-1).v - P[0].v) + ' ' + o.unit} since ${dShort(P[0].d, long)}`)}${seg}
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${tx`From ${P[0].v} to ${P.at(-1).v + ' ' + o.unit}, ${P.length} points`}"><defs><linearGradient id="g-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.c}" stop-opacity=".26"/><stop offset="1" stop-color="${o.c}" stop-opacity="0"/></linearGradient></defs>${niceTicks(lo, hi).map(y => `<path d="M${L} ${Y(y).toFixed(1)}H${w-R}" stroke="var(--line)"/><text x="${w-R+10}" y="${(Y(y)+4.5).toFixed(1)}">${y}</text>`).join('')}
    <g data-line><path d="M${line}L${last[0].toFixed(1)} ${h-B}L${xy[0][0].toFixed(1)} ${h-B}Z" fill="url(#g-${id})"/><path d="M${line}" fill="none" stroke="${o.c}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>${P.length < 16 ? xy.map(q => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2.6" fill="${o.c}"/>`).join('') : ''}</g>
    <g data-cur transform="translate(${last[0].toFixed(1)} 0)"><path d="M0 ${T}V${h-B}" stroke="var(--ink)" stroke-opacity="0"/><circle cy="${last[1].toFixed(1)}" r="5" fill="${o.c}" stroke="var(--card)" stroke-width="2"/></g>
    ${dateTicks(t0, t1, Xt, w - R).map(([x,a,s]) => `<text x="${x.toFixed(1)}" y="${h-6}" text-anchor="${a}">${s}</text>`).join('')}</svg>${note ? `<p class="note">${note}</p>` : ''}</div>`;
}
const scrub = e => { const s = e.target.closest?.('[data-plot] svg'); if (!s || (e.type === 'pointermove' && !e.buttons && e.pointerType !== 'mouse')) return; const box = s.closest('[data-plot]'), c = CH[box.dataset.plot], r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * c.w; let k = 0; c.xy.forEach((q,i) => { if (Math.abs(q[0]-x) < Math.abs(c.xy[k][0]-x)) k = i; }); if (c.k !== k) { if (c.k != null) feel('pick'); c.k = k; } const g = s.querySelector('[data-cur]'), v = box.querySelector('[data-rv]'), d = box.querySelector('[data-rd]'); g.setAttribute('transform', `translate(${c.xy[k][0].toFixed(1)} 0)`); g.children[0].setAttribute('stroke-opacity', '.5'); g.children[1].setAttribute('cy', c.xy[k][1].toFixed(1)); if (v) { v.firstChild.nodeValue = c.P[k].v; d.dataset.rest ??= d.textContent; d.textContent = fmtD(c.P[k].d); } };
/* let go, and the plot returns to the latest value */
const unscrub = e => document.querySelectorAll('[data-plot]').forEach(b => { const d = b.querySelector('[data-rd]'); if (!d?.dataset.rest || (e.type === 'pointerout' && b.contains(e.relatedTarget))) return; const c = CH[b.dataset.plot], L = c.xy.at(-1), g = b.querySelector('[data-cur]'); if (!calm.matches && c.k != null) g.animate([{transform:`translate(${c.xy[c.k][0]}px,${c.xy[c.k][1] - L[1]}px)`}, {transform:`translate(${L[0]}px,0)`}], {duration:260, easing:OUT}); c.k = null; b.querySelector('[data-rv]').firstChild.nodeValue = c.P.at(-1).v; d.textContent = d.dataset.rest; delete d.dataset.rest; g.setAttribute('transform', `translate(${L[0].toFixed(1)} 0)`); g.children[0].setAttribute('stroke-opacity', 0); g.children[1].setAttribute('cy', L[1].toFixed(1)); });
['pointerup','pointercancel','pointerout'].forEach(t => addEventListener(t, unscrub));
['pointerdown','pointermove'].forEach(t => addEventListener(t, scrub));
const GREEN = 'var(--mark)', CYAN = 'var(--cy)';
const liftPlot = (n, id, o = {}) => plot('l' + id, liftPts(n), {unit:liftUnit(n), c:GREEN, kind:'l', name:n, ...o}) + liftOwn(n);
const bodyPlot = (m, id = '', o = {}) => plot('b' + id, bodyPts(m), {unit:bUnit(m), c:CYAN, kind:'b', name:m, ...o});
const LM = {e1:'Estimated max', top:'Heaviest set'}, liftWhat = n => { const u = tUnit(n); return u ? u === 1 ? tx`Longest set` : tx`Time a day` : liftIsReps(n) ? tx`Most reps` : tx(LM[S.ui.lm] || LM.e1); };
/* under the plot of pull ups with weight or help: what was counted as your own weight */
const liftOwn = n => !selfW(n) || tUnit(n) || liftIsReps(n) ? '' : `<p class="note">${bodyLast('weight') ? tx`With your body weight counted in, ${W(bodyLb())}.` : tx`With your body weight counted in as ${W(bodyLb())}. Add yours under Measurements to make this right.`}</p>`;

Object.assign(A, {
  rg(x) { S.ui[x.key] = x.k; },
  bAdd(x) { const e = $('#i-q-' + x.m), v = e.value.trim(); if (!v) return e.focus(); if (!addBody(x.m, v)) return toast(tx`Enter a number, like ${bodyLast(x.m)?.v ?? 80}`); e.value = ''; e.blur(); toast(tx`${bm(x.m)} saved`, v + ' ' + bUnit(x.m)); },
  bForm() { sheet(bodyForm); },
  bSave() { const d = $('#i-bd').value.replace(/-/g, '') || today(), L = [...document.querySelectorAll('[data-bm]')].filter(e => e.value.trim()); if (!L.length) return toast(tx`Nothing filled in yet`); const n = L.filter(e => addBody(e.dataset.bm, e.value.trim(), d)).length; sheetFn = null; document.activeElement?.blur(); toast(n === 1 ? tx`${n} measurement saved` : tx`${n} measurements saved`, n < L.length ? tx`The others weren’t numbers` : ''); },
  bDel(x) { const i = S.ui.body.findIndex(b => b[0] === x.d && b[1] === x.m), b = S.ui.body[i]; undoable(tx`Measurement deleted`, () => { S.ui.body.splice(i, 0, b); S.ui.body.sort((p, q) => p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : 0); }); S.ui.body = S.ui.body.filter(q => q !== b); }
});
