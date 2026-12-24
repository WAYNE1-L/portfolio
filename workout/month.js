/* History as a month: what you trained each day in the colour of the part, your weight, or what you ate. And a report of the month, that can be kept as a picture or a table. */
let MO = '', MK = 'train', PDAY = '';   // the month that is shown ('' is this one), what the days show, and the day a past workout or a measurement is added for
const moNow = () => today().slice(0, 6), moAt = () => MO || moNow(), moBy = (m, by) => ymd(new Date(+m.slice(0, 4), +m.slice(4, 6) - 1 + by, 1)).slice(0, 6), moDays = m => new Date(+m.slice(0, 4), +m.slice(4, 6), 0).getDate(), moAll = m => S.logs.filter(l => l.d.startsWith(m)), moLogs = m => moAll(m).filter(l => l.sets.length);   // one without sets, only a note, is in the list and counts for nothing
const moTo = d => { const m = d.slice(0, 6); MO = m === moNow() ? '' : m; };   // workouts brought in open on the month of the last one
const moVol = L => Math.round(L.reduce((a, l) => a + l.sets.reduce((b, s) => b + moved(s), 0), 0));
/* what was trained, the most sets first, like the name of a day in the plan */
const logMus = L => dayMus({items:L.flatMap(l => l.sets.map(s => ({ex:s.ex, sets:1})))});
/* the days the plan will probably fall on: the weekdays you have trained on at least twice in the last four weeks, and the days of the plan in their order */
function moPlan() {
  const n = P().days.length, W = {}; if (!n || !P().days.some(d => d.items.length)) return {};
  for (const d of new Set(S.logs.filter(l => l.d > back1(28) && l.sets.length).map(l => l.d))) W[toDate(d).getDay()] = (W[toDate(d).getDay()] || 0) + 1;
  const on = Object.keys(W).filter(k => W[k] > 1).sort((a, b) => W[b] - W[a]).slice(0, 7), out = {}, end = moBy(moNow(), 2); if (!on.length) return {};
  let i = nextDay(); for (let k = trained().has(today()) || S.ses ? 1 : 0; k < 62; k++) { const d = back1(-k); if (d.slice(0, 6) >= end) break; if (on.includes(String(toDate(d).getDay()))) out[d] = i++ % n; }
  return out;
}
/* one month, a circle for each day. Filled: something was done that day. A dot: planned. A gold corner: a new record. What it was opens when you tap it, and is said aloud */
function calGrid(m, kind = 'train') {
  const t = today(), first = zh() ? 1 : 0, off = (toDate(m + '01').getDay() - first + 7) % 7, L = kind === 'train' ? moAll(m) : [], F = kind === 'train' && m >= moNow() ? moPlan() : {}, B = kind === 'weight' ? new Map(bodyPts('weight').map(p => [p.d, p.v])) : 0;
  const cell = (d, i) => {
    let is = '', say1 = fmtD(d), can = d <= t; const mine = L.filter(l => l.d === d), M = logMus(mine), next = d in F && !mine.length && P().days[F[d]] ? dayMus(P().days[F[d]]) : [];
    if (mine.length) { const v = moVol(mine), pr = mine.some(l => l.sets.some(s => s.pr)); is = (M.length ? 'on' : 'nt') + (pr ? ' pr' : ''); say1 = comma(say1, M.length ? list(M.map(say)) : tx`Note`, v ? `${big(v)} ${tx(S.unit)}` : '', pr ? tx`New record` : ''); }
    else if (next.length) { is = 'nx'; can = 1; say1 = comma(say1, tx`planned: ${list(next.map(say))}`); }
    else if (kind === 'weight') { if (B.has(d)) { is = 'on'; say1 = comma(say1, `${B.get(d)} ${bUnit('weight')}`); } }
    else if (kind === 'food' && fMeals(d).length) { const v = fSum(d); is = 'on'; say1 = comma(say1, v[0] == null ? '' : tx`${kc(v[0])} kcal`, v[1] == null ? '' : tx`${g1(v[1])} g protein`); }
    const at = `style="grid-column:${(off + i) % 7 + 1}"`, no = `<b>${i + 1}</b>`, cls = (is + (d === t ? ' now' : '')).trim();
    return can || is ? btn('calDay', no, {d, ...(next.length ? {p:F[d]} : {})}, cls, say1).replace('<button', '<button ' + at) : `<div ${at} class="${cls}">${no}</div>`; };   // a day still to come opens too when there is something on it, like a workout logged with a wrong date
  return `<div class="cal"><div class="cwd" aria-hidden="true">${Array.from({length:7}, (_, i) => `<span>${zh() ? '日一二三四五六'[(i + first) % 7] : DAYS[(i + first) % 7].slice(0, 1)}</span>`).join('')}</div><div class="cdy">${Array.from({length:moDays(m)}, (_, i) => cell(m + String(i + 1).padStart(2, '0'), i)).join('')}</div></div>`;
}
/* the month in one number, and next to it what it is and how that compares. Tap it for the whole story */
const moHead = (v, what, more, a, d) => { const h = `${bigN(v)}<span>${more ? `<small>${more}</small>` : ''}<b>${what}</b></span>${a ? ic('chev') : ''}`; return a ? btn(a, h, d, 'moh', comma(v + ' ' + what, more)) : `<div class="moh">${h}</div>`; };
/* a month of numbers, drawn: a line, or a bar for each day */
const moPic = (m, P, col) => { const v = P.map(p => p.v), hi = Math.max(...v), lo = Math.min(...v), n = moDays(m), X = d => 5 + (+d.slice(6) - 1) / (n - 1) * 190, Y = x => 100 - (x - lo) / (hi - lo || 1) * 84;
  return `<svg viewBox="0 0 200 112" aria-hidden="true" class="mop">${col ? P.map(p => { const h = Math.max(6, p.v / (hi || 1) * 104); return `<rect x="${(X(p.d) - 2.4).toFixed(1)}" y="${(110 - h).toFixed(1)}" width="4.8" height="${h.toFixed(1)}" rx="2.4"/>`; }).join('') : `<path d="M${P.map(p => X(p.d).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join('L')}"/>${[P.at(-1)].map(p => `<circle cx="${X(p.d).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="4.5"/>`).join('')}`}</svg>`; };
const moFacts = L => `<div class="mof">${L.map(([a, b]) => `<p>${a}<b>${b}</b></p>`).join('')}</div>`;
/* what the month did to the body: the more sets, the stronger the colour of the part */
const PART6 = ['chest','back','sho','leg','arm','abs'];
function moBody(m) {
  const C = {}, Z = {}; moLogs(m).forEach(l => l.sets.forEach(s => { const z = zoneEx(s.ex); if (z === 'cardio') return; Z[z] = (Z[z] || 0) + 1; const p = fact(EX(s.ex)).p; (SHOW[p] || [p]).forEach(x => C[x] = (C[x] || 0) + 1); })); const top = Math.max(...Object.values(C)), R = Object.entries(Z).sort((a, b) => b[1] - a[1]); if (!R.length) return '';
  const st = Object.entries(C).map(([p, n]) => `${mk(p)}:color-mix(in srgb,var(--z-${zoneM(p)}) ${Math.round(55 + 45 * n / top)}%,var(--b1))`).join(';'), side = s => `<svg viewBox="96 60 532 1330" aria-hidden="true"><use href="#bm-${s}" width="724" height="1448" style="${st}"/></svg>`, no = PART6.filter(z => !Z[z]), n = ([z, k]) => `${partT(z)} ${k === 1 ? tx`${k} set` : tx`${k} sets`}`;
  return `<section class="mob"><span class="mbs">${side('f')}${side('b')}</span>${moFacts([[tx`Most`, n(R[0])], no.length ? [tx`Not trained`, no.length > 4 ? tx`${list(no.slice(0, 3).map(partT))} and more` : list(no.map(partT))] : [tx`Least`, n(R.at(-1))]])}</section>`;
}
const dayNo = d => zh() ? `${+d.slice(6)} 日` : toDate(d).toLocaleDateString(loc(), {month:'short', day:'numeric'});
/* a finished workout in one line: the day, what it was, and what was moved */
const logLine = l => { const v = moVol([l]); return btn('log1', `<span class="dno">${dayNo(l.d)}</span><span class="tx"><b>${esc(l.sets.length ? rcName(l) : say(l.day))}${l.sets.some(s => s.pr) ? `<em>${ic('records')}</em>` : ''}</b></span><span class="v">${v ? big(v) : tx`${l.sets.length} sets`}</span>`, {id:l.id}, 'rw', comma(fmtD(l.d), l.sets.length ? rcName(l) : say(l.day), l.sets.some(s => s.pr) ? tx`New record` : '')); };
function calTab() {
  const m = moAt(), none = t => `<p class="lead">${t}</p>`; let top, under;
  const kinds = `<div class="ckd"><div class="segs bare" data-ind="mk">${[['train',tx`Training`],['weight',zh() ? bm('weight') : 'Weight'],['food',tx`Food`]].map(([k, t]) => `<button type="button" data-a="mk" data-k="${k}" aria-current="${MK === k}">${t}</button>`).join('')}</div></div>`;
  if (MK === 'train') {
    const n = moLogs(m).length, was = moLogs(moBy(m, -1)).filter(l => m !== moNow() || l.d.slice(6) <= today().slice(6)).length;
    top = moHead(n, n === 1 ? tx`workout` : tx`workouts`, was ? wasT(m, was === 1 ? tx`${1} time` : tx`${was} times`) : '', n ? 'page' : '', {p:'report'}); under = n ? moBody(m) : S.logs.length ? '' : none(tx`Your finished workouts will show up here.`);
  } else if (MK === 'weight') {
    const A = bodyPts('weight'), Q = A.filter(p => p.d.startsWith(m)), y = A.findLast(p => p.d.slice(0, 6) < m), v = Q.map(p => p.v), u = bUnit('weight');
    top = Q.length ? moHead(v.at(-1), u, y ? sinceM(m, y.d, sg(v.at(-1) - y.v)) : '', 'homeBm', {k:'weight'}) : moHead(0, tx`entries`, ''); under = Q.length > 1 ? `<section class="mob">${moPic(m, Q)}${moFacts([[tx`Highest`, `${Math.max(...v)} ${u}`], [tx`Lowest`, `${Math.min(...v)} ${u}`]])}</section>` : Q.length ? '' : none(tx`Tap a day to add your weight.`);
  } else {
    const Q = Object.keys(S.meals).filter(d => d.startsWith(m) && fMeals(d).length).sort().map(d => ({d, v:fSum(d)[0]})), known = i => Q.filter(x => fMeals(x.d).every(e => e.v[i] != null)).map(x => fSum(x.d)[i]), avg = L => Math.round(L.reduce((a, b) => a + b, 0) / L.length), K = known(0), R = known(1), D = Q.filter(x => x.v != null);   // an average only of days on which every food had that number, and it says of how many
    top = K.length ? moHead(avg(K), tx`kcal a day`, K.length < Q.length ? tx`From ${K.length} of ${Q.length} days logged` : Q.length === 1 ? tx`${1} day logged` : tx`${Q.length} days logged`, 'calFood', {d:Q.at(-1).d}) : Q.length ? moHead(Q.length, tx`days logged`, '', 'calFood', {d:Q.at(-1).d}) : moHead(0, tx`days logged`, ''); under = D.length ? `<section class="mob">${moPic(m, D, 1)}${moFacts([[tx`Most in a day`, Math.round(Math.max(...D.map(x => x.v)))], ...(R.length ? [[R.length < Q.length ? tx`Protein a day, from ${R.length} of ${Q.length} days` : tx`Protein a day`, `${avg(R)} ${tx`g`}`]] : [])])}</section>` : Q.length ? '' : none(tx`Tap a day to add what you ate.`);
  }
  return `${kinds}<div data-swap="mo" data-on="${m + MK}" data-pos="${m}">${top}${calGrid(m, MK)}${under}</div>${MK === 'train' ? group(btn('past', `<i class="gl">${ic('history')}</i><span class="tx"><b>${tx`Add past workouts`}</b></span>${ic('chev')}`, {}, 'rw'), 'mn') : ''}`;
}
const moTitle = m => zh() ? `${m.slice(0, 4) === today().slice(0, 4) ? '' : m.slice(0, 4) + ' 年 '}${+m.slice(4)} 月` : monthT(m);
const moArrows = () => { const m = moAt(), old = S.logs.length ? S.logs[0].d.slice(0, 6) : moNow(), from = [old, S.ui.body[0]?.[0].slice(0, 6) || old, Object.keys(S.meals).sort()[0]?.slice(0, 6) || old].sort()[0]; return dis(m <= from && m <= moBy(moNow(), -1), btn('moBy', ic('back'), {by:-1}, 'glass rnd', tx`The month before`)) + dis(m >= [S.logs.at(-1)?.d, S.ui.body.at(-1)?.[0], Object.keys(S.meals).sort().at(-1)].map(d => d?.slice(0, 6) || '').sort().at(-1) && (m > moNow() || m === moNow() && !Object.keys(moPlan()).some(d => d.slice(0, 6) > m)), btn('moBy', ic('chev'), {by:1}, 'glass rnd', tx`The month after`)); };

/* ---------- the report of a month ---------- */
const partT = z => z === 'arm' ? tx`Arms` : say(PARTN[z]), PARTN = {chest:'Chest', back:'Back', leg:'Legs', sho:'Shoulders', arm:'Arms', abs:'Abs', cardio:'Cardio'};
/* a measurement next to the one before it, which can be older than last month */
const sinceM = (m, d, x) => d.slice(0, 6) === moBy(m, -1) ? tx`${x} since last month` : tx`${x} since ${moTitle(d.slice(0, 6))}`;
/* while the month isn't over, it is put next to the same days of the month before */
const wasT = (m, t) => m === moNow() ? tx`${t} by this day last month` : tx`${t} the month before`;
function repOf(m) {
  const open = m === moNow(), day = open ? today().slice(6) : '31', pm = moBy(m, -1), A = moLogs(m), B = moLogs(pm).filter(l => l.d.slice(6) <= day), sets = L => L.flatMap(l => l.sets), Z = {}, X = new Map();
  sets(A).forEach(s => { const z = zoneEx(s.ex), by = EX(s.ex).k === 'assist' ? -1 : 1, x = X.get(s.ex) || {n:s.ex, c:0}; Z[z] = (Z[z] || 0) + 1; x.c += moved(s) + 1; if (!x.top || (s.t || 0) > (x.top.t || 0) || !s.t && (s.w * by > x.top.w * by || s.w === x.top.w && s.r > x.top.r)) x.top = s; X.set(s.ex, x); });
  const was = t => wasT(m, t), a = tally(sets(A)), b = tally(sets(B)), va = moVol(A), vb = moVol(B), rows = [[tx`Trained`, A.length === 1 ? tx`${1} time` : tx`${A.length} times`, B.length && was(B.length === 1 ? tx`${1} time` : tx`${B.length} times`)]];
  if (va) rows.push([tx`Lifted in all`, `${big(va)} ${tx(S.unit)}`, vb && was(big(vb))]);
  if (a.n) rows.push([tx`On target`, a.pct + '%', b.n && was(b.pct + '%')]);
  for (const k of ['weight', 'waist']) { const Q = bodyPts(k), x = Q.findLast(p => p.d.startsWith(m)), y = Q.findLast(p => p.d.slice(0, 6) < m); if (x) rows.push([bm(k), `${x.v} ${bUnit(k)}`, y && sinceM(m, y.d, sg(x.v - y.v))]); }
  return {m, Z:Object.entries(Z).sort((p, q) => q[1] - p[1]), rows, top:[...X.values()].sort((p, q) => q.c - p.c).slice(0, 5), n:A.length};
}
/* the parts as blocks: the more sets, the bigger. The first two on one line, then three, then the rest */
const tileRows = Z => [Z.slice(0, 2), Z.slice(2, 5), Z.slice(5)].filter(r => r.length), tileW = r => { const t = r.reduce((a, x) => a + x[1], 0); return r.map(x => Math.max(x[1] / t, .24)); }, tileH = (R, h) => { const s = R.map(r => r.reduce((a, x) => a + x[1], 0)), t = s.reduce((a, b) => a + b); return s.map(x => Math.max(112, Math.round(h * x / t))); };
const setTop = s => s.t || EX(s.ex).k === 'assist' ? setOf(s.ex, s) : s.w ? `${conv(s.w)} × ${s.r}` : tx`${s.r} reps`;
function report() {
  const R = repOf(moAt()), T = tileRows(R.Z), H = R.n ? tileH(T, 400) : []; if (!R.n) return `${head(tx`${moTitle(R.m)} report`)}<p class="lead">${S.logs.length ? tx`No workouts this month.` : tx`After your first workout you’ll see here how often you trained, how much you lifted, and how many sets each muscle got.`}</p>`;
  return `${head(tx`${moTitle(R.m)} report`)}<div class="tmap">${T.map((r, i) => { const w = tileW(r); return `<div style="height:${H[i]}px">${r.map(([z, n], j) => `<section class="blk" data-z="${z}" style="flex:${w[j].toFixed(3)}" aria-label="${partT(z)}, ${tx`${n} sets`}"><p><b>${partT(z)}</b>${i || j ? '' : `<span>${tx`sets`}</span>`}</p>${bigN(n)}</section>`).join('')}</div>`; }).join('')}</div>
    ${group(R.rows.map(([a, b, c]) => `<div class="rw rpr"><span class="tx">${a}</span><p><b>${b}</b>${c ? `<small>${c}</small>` : ''}</p></div>`).join(''))}
    <h2>${tx`Heaviest this month`}</h2>${group(R.top.map(x => btn('ex', `${dot(zoneEx(x.n))}<span class="tx"><b>${esc(say(x.n))}</b></span><span class="v">${setTop(x.top)}</span>`, {n:x.n}, 'rw')).join(''), 'dl')}
    <div class="two2 rpb">${btn('repCsv', tx`Export a table`, {}, 'ghost')}${btn('repPng', tx`Share picture`, {}, 'main')}</div>`;
}
/* the same as a picture, in the colours that are on the screen */
function drawReport(m) {
  const R = repOf(m), W = 402, G = 24, c = document.createElement('canvas'), g = c.getContext('2d'), css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n).trim(), INK = v('--ink'), KK = v('--k'), T = tileRows(R.Z), H = tileH(T, 400), F = '-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif', ops = [];
  const put = (t, x, y, px, b, col, o = 1, al = 'left') => ops.push(() => { g.font = `${b} ${px}px ${F}`; g.fillStyle = col; g.globalAlpha = o; g.textAlign = al; g.fillText(t, x, y); g.globalAlpha = 1; });
  let y = 62; put(tx`${moTitle(m)} report`, G, y, 34, 800, INK); y += 26;
  T.forEach((r, i) => { const w = tileW(r), s = w.reduce((a, b) => a + b); let x = 0; r.forEach(([z, n], j) => { const ww = W * w[j] / s, x0 = x, y0 = y; ops.push(() => { g.fillStyle = v('--z-' + z); const a = S.mono && j ? 2 : 0, b = S.mono && i ? 2 : 0; g.fillRect(x0 + a, y0 + b, ww + .5 - a, H[i] + .5 - b); }); put(partT(z), x0 + 18, y0 + 34, 20, 750, KK); put(String(n), x0 + 16, y0 + H[i] - 20, 60, 800, KK); x += ww; }); y += H[i]; });
  const line = yy => ops.push(() => { g.globalAlpha = .19; g.fillStyle = INK; g.fillRect(G, yy, W - 2 * G, 1); g.globalAlpha = 1; });
  R.rows.forEach(([a, b, d], i) => { if (i) line(y); put(a, G, y + 46, 18, 600, INK, .64); put(b, W - G, y + (d ? 40 : 48), 26, 800, INK, 1, 'right'); if (d) put(d, W - G, y + 62, 14, 500, INK, .64, 'right'); y += 80; });
  y += 34; put(tx`Heaviest this month`, G, y, 20, 750, INK); y += 14;
  R.top.forEach((x, i) => { if (i) line(y); const yy = y; ops.push(() => { g.fillStyle = v('--z-' + zoneEx(x.n)); g.beginPath(); g.arc(G + 4, yy + 26, 4.5, 0, 7); g.fill(); }); put(say(x.n), G + 20, y + 33, 18, 650, INK); put(setTop(x.top), W - G, y + 33, 18, 700, INK, 1, 'right'); y += 52; });
  y += 34; put(zh() ? '健身记录' : 'Workout', W / 2, y, 13, 600, INK, .5, 'center'); y += 26;
  c.width = W * 3; c.height = y * 3; g.scale(3, 3); g.fillStyle = v('--bg'); g.fillRect(0, 0, W, y); ops.forEach(f => f()); return c;
}
pages.report = report;
Object.assign(A, {
  moBy(x) { const m = moBy(moAt(), +x.by); moTo(m); }, mk(x) { MK = x.k; }, calFood(x) { FD = x.d === today() ? '' : x.d; FQ = ''; A.page({p:'food'}); },
  /* a day: what you did, or put something in. One that is still to come opens its day in the plan */
  calDay(x) {
    const k = S.ui.page || S.ui.tab !== 'trend' ? 'train' : MK, L = S.logs.filter(l => l.d === x.d); if (k === 'food') return A.calFood(x);
    if (k === 'weight') return A.bEnt({m:'weight', d:x.d});
    if (L.length === 1) return A.log1({id:L[0].id}); if (L.length) return sheet(() => `<h2>${fmtD(x.d)}</h2>${group(S.logs.filter(l => l.d === x.d).map(logLine).join(''))}`);
    if (x.p != null) { A.go({t:'plan'}); S.ui.g.d = +x.p; return; }
    PDAY = x.d; sheet(pastSheet);
  },
  repCsv() { const m = moAt(), text = '\ufeff' + csvOf(moLogs(m)); return sendOut(new File([text], `workout-${m}.csv`, {type:'text/csv'}), {text}); },
  repPng() { let png; try { png = drawReport(moAt()).toDataURL('image/png').split(',')[1]; } catch (e) { console.error(e); } if (!png) return toast(tx`The picture couldn’t be made. Close this and try again.`); return sendOut(new File([Uint8Array.from(atob(png), x => x.charCodeAt(0))], `workout-${moAt()}.png`, {type:'image/png'}), {png}); }
});
Object.assign(ZH, {'{}\nsince {}':'{1}以来\n{0}', 'Training':'训练', 'workout':'次训练', 'workouts':'次训练', 'entries':'次记录', 'days logged':'天记录', 'kcal a day':'千卡，平均每天', '{} days logged':'记了 {} 天', '{} day logged':'记了 {} 天', 'Most in a day':'最多一天', 'Protein a day':'蛋白质，平均每天', 'Protein a day, from {} of {} days':'蛋白质，按记全的 {} 天平均（共 {} 天）', 'From {} of {} days logged':'按记全的 {} 天算（共 {} 天）', '{} since {}':'比 {1} {0}', 'Highest':'最高', 'Lowest':'最低', 'Most':'最多', 'Least':'最少', 'Not trained':'没练到', '{} and more':'{}等', '{} report':'{}报告', 'planned: {}':'计划练{}', 'No workouts this month.':'这个月还没有训练。', 'After your first workout you’ll see here how often you trained, how much you lifted, and how many sets each muscle got.':'练完第一次，这里会写：练了几次、一共举了多少、每个部位练了几组。', 'Tap a day to add your weight.':'点哪天，就记哪天的体重。', 'Tap a day to add what you ate.':'点哪天，就记哪天吃的。', 'The month before':'上个月', 'The month after':'下个月',
  'Trained':'练了', '{} times':'{} 次', '{} time':'{} 次', 'Lifted in all':'一共举了', '{} by this day last month':'上月同期 {}', '{} the month before':'上个月 {}', '{} since last month':'比上月 {}', 'Heaviest this month':'这个月最重', 'Export a table':'导出表格', 'Share picture':'分享图片'});
