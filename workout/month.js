/* History as a month: what you trained each day in the colour of the part, your weight, or what you ate. And a report of the month, that can be kept as a picture or a table. */
let MO = '', MK = 'train', PDAY = '';   // the month that is shown ('' is this one), what the days show, and the day a past workout or a measurement is added for
const moNow = () => today().slice(0, 6), moAt = () => MO || moNow(), moBy = (m, by) => ymd(new Date(+m.slice(0, 4), +m.slice(4, 6) - 1 + by, 1)).slice(0, 6), moDays = m => new Date(+m.slice(0, 4), +m.slice(4, 6), 0).getDate(), moAll = m => S.logs.filter(l => l.d.startsWith(m)), moLogs = m => moAll(m).filter(l => l.sets.length);   // one without sets, only a note, is in the list and counts for nothing
const moTo = d => { const m = d.slice(0, 6); MO = m === moNow() ? '' : m; };   // workouts brought in open on the month of the last one
const moVol = L => Math.round(L.reduce((a, l) => a + l.sets.reduce((b, s) => b + moved(s), 0), 0));
/* what was trained, the most sets first, like the name of a day in the plan */
const logMus = L => dayMus({items:L.flatMap(l => l.sets.map(s => ({ex:s.ex, sets:1})))}), musZ = m => m === 'Cardio' ? 'cardio' : m === 'Legs' ? 'leg' : zoneM(m);
/* the days the plan will probably fall on: the weekdays you have trained on at least twice in the last four weeks, and the days of the plan in their order */
function moPlan() {
  const n = P().days.length, W = {}; if (!n || !P().days.some(d => d.items.length)) return {};
  for (const d of new Set(S.logs.filter(l => l.d > back1(28) && l.sets.length).map(l => l.d))) W[toDate(d).getDay()] = (W[toDate(d).getDay()] || 0) + 1;
  const on = Object.keys(W).filter(k => W[k] > 1).sort((a, b) => W[b] - W[a]).slice(0, 7), out = {}, end = moBy(moNow(), 2); if (!on.length) return {};
  let i = nextDay(); for (let k = trained().has(today()) || S.ses ? 1 : 0; k < 62; k++) { const d = back1(-k); if (d.slice(0, 6) >= end) break; if (on.includes(String(toDate(d).getDay()))) out[d] = i++ % n; }
  return out;
}
const MUSH = {Shoulders:'Delts', Forearms:'Forearm', 'Lower back':'Low back'}, mus1 = m => zh() ? say(m) : MUSH[m] || m;
const stripes = (L, cls = '') => L.slice(0, 3).map(m => `<i class="${cls}" data-z="${musZ(m)}">${mus1(m)}</i>`).join('');
/* one month. Every day that has something to open is a button */
function calGrid(m, kind = 'train') {
  const t = today(), first = zh() ? 1 : 0, off = (toDate(m + '01').getDay() - first + 7) % 7, L = kind === 'train' ? moLogs(m) : [], F = kind === 'train' && m >= moNow() ? moPlan() : {}, B = kind === 'weight' ? new Map(bodyPts('weight').map(p => [p.d, p.v])) : 0;
  const cell = (d, i) => {
    const mine = L.filter(l => l.d === d), at = `style="grid-column:${(off + i) % 7 + 1}"`, no = `<b${d === t ? ' class="now"' : ''}>${i + 1}</b>`; let h = '', say1 = fmtD(d), can = d <= t;
    if (kind === 'train') { if (mine.length) { const M = logMus(mine), v = moVol(mine); h = stripes(M) + (v ? `<small>${v}</small>` : ''); say1 = comma(say1, list(M.map(say)), v ? `${big(v)} ${tx(S.unit)}` : ''); } else if (d in F && P().days[F[d]]) { const M = dayMus(P().days[F[d]]); if (M.length) { h = stripes(M, 'nx'); can = 1; say1 = comma(say1, tx`planned: ${list(M.map(say))}`); } } }
    else if (kind === 'weight') { if (B.has(d)) { h = `<em data-z="body">${B.get(d)}</em>`; say1 = comma(say1, `${B.get(d)} ${bUnit('weight')}`); } }
    else { const v = fMeals(d).length ? fSum(d) : null; if (v) { h = `<em data-z="arm">${kc(v[0])}</em>${v[1] == null ? '' : `<small>${g1(v[1])} ${tx`g`}</small>`}`; say1 = comma(say1, tx`${kc(v[0])} kcal`, v[1] == null ? '' : tx`${g1(v[1])} g protein`); } }
    return can ? btn('calDay', no + h, {d, ...(d in F && !mine.length ? {p:F[d]} : {})}, '', say1).replace('<button', '<button ' + at) : `<div ${at}>${no}</div>`; };
  return `<div class="cal"><div class="cwd" aria-hidden="true">${Array.from({length:7}, (_, i) => `<span>${zh() ? '日一二三四五六'[(i + first) % 7] : DAYS[(i + first) % 7].slice(0, 1)}</span>`).join('')}</div><div class="cdy">${Array.from({length:moDays(m)}, (_, i) => cell(m + String(i + 1).padStart(2, '0'), i)).join('')}</div></div>`;
}
const dayNo = d => zh() ? `${+d.slice(6)} 日` : toDate(d).toLocaleDateString(loc(), {month:'short', day:'numeric'});
/* a finished workout in one line: the day, what it was, and what was moved */
const logLine = l => { const v = moVol([l]); return btn('log1', `<span class="dno">${dayNo(l.d)}</span><span class="tx"><b>${esc(l.sets.length ? rcName(l) : say(l.day))}${l.sets.some(s => s.pr) ? `<em>${ic('records')}</em>` : ''}</b></span><span class="v">${v ? big(v) : tx`${l.sets.length} sets`}</span>`, {id:l.id}, 'rw', comma(fmtD(l.d), l.sets.length ? rcName(l) : say(l.day), l.sets.some(s => s.pr) ? tx`New record` : '')); };
function calTab() {
  const m = moAt(), L = moLogs(m), all = moAll(m), n = L.reduce((a, l) => a + l.sets.length, 0), H = (a, b = '') => `<div class="ch h2"><h2>${a}</h2><span>${b}</span></div>`;
  const kinds = `<div class="ckd"><div class="segs bare" data-ind="mk">${[['train',tx`Training`],['weight',zh() ? bm('weight') : 'Weight'],['food',tx`Food`]].map(([k, t]) => `<button type="button" data-a="mk" data-k="${k}" aria-current="${MK === k}">${t}</button>`).join('')}</div>${btn('page', tx`Report`, {p:'report'}, 'chip on')}</div>`;
  const past = group(btn('past', `<i class="gl">${ic('history')}</i><span class="tx"><b>${tx`Add a past workout`}</b></span>${ic('chev')}`, {}, 'rw') + btn('paste', `<i class="gl">${ic('pen')}</i><span class="tx"><b>${tx`Paste old workout notes`}</b></span>${ic('chev')}`, {}, 'rw') + bringB(2), 'mn');
  const under = {
    train:() => S.logs.length ? all.length ? H(L.length === 1 ? tx`${1} workout` : tx`${L.length} workouts`, tx`${n} sets`) + group(all.reverse().map(logLine).join('')) : `<p class="lead">${tx`No workouts this month.`}</p>` : `<p class="lead">${tx`Your finished workouts will show up here.`}</p>`,
    weight:() => { const Q = S.ui.body.filter(b => b[1] === 'weight' && b[0].startsWith(m)); return Q.length ? H(tx`Entries`) + entRows(Q.reverse()) : `<p class="lead">${tx`Tap a day to add your weight.`}</p>`; },
    food:() => { const D = Object.keys(S.meals).filter(d => d.startsWith(m) && fMeals(d).length).sort().reverse(); return D.length ? H(tx`What you ate`, D.length === 1 ? tx`${D.length} day` : tx`${D.length} days`) + group(D.map(d => { const v = fSum(d); return btn('calDay', `<span class="dno">${dayNo(d)}</span><span class="tx"><b>${tx`${kc(v[0])} kcal`}</b></span><span class="v">${v[1] == null ? '' : tx`${g1(v[1])} g protein`}</span>`, {d}, 'rw'); }).join('')) : `<p class="lead">${tx`Tap a day to add what you ate.`}</p>`; }
  }[MK]();
  return `${kinds}<div data-swap="mo" data-on="${m + MK}" data-pos="${m}">${calGrid(m, MK)}${MK === 'train' && m === moNow() && Object.keys(moPlan()).some(d => d.startsWith(m)) ? `<p class="note">${tx`Outlined days are your plan, on the weekdays you usually train.`}</p>` : ''}${under}</div>${MK === 'train' ? past : ''}`;
}
const moTitle = m => zh() ? `${m.slice(0, 4) === today().slice(0, 4) ? '' : m.slice(0, 4) + ' 年 '}${+m.slice(4)} 月` : monthT(m);
const moArrows = () => { const m = moAt(), old = S.logs.length ? S.logs[0].d.slice(0, 6) : moNow(), from = [old, S.ui.body[0]?.[0].slice(0, 6) || old, Object.keys(S.meals).sort()[0]?.slice(0, 6) || old].sort()[0]; return dis(m <= from && m <= moBy(moNow(), -1), btn('moBy', ic('back'), {by:-1}, 'glass rnd', tx`The month before`)) + dis(m > moNow() || m === moNow() && !Object.keys(moPlan()).some(d => d.slice(0, 6) > m), btn('moBy', ic('chev'), {by:1}, 'glass rnd', tx`The month after`)); };

/* ---------- the report of a month ---------- */
const partT = z => z === 'arm' ? tx`Arms` : say(PARTN[z]), PARTN = {chest:'Chest', back:'Back', leg:'Legs', sho:'Shoulders', arm:'Arms', abs:'Abs', cardio:'Cardio'};
/* while the month isn't over, it is put next to the same days of the month before */
function repOf(m) {
  const open = m === moNow(), day = open ? today().slice(6) : '31', pm = moBy(m, -1), A = moLogs(m), B = moLogs(pm).filter(l => l.d.slice(6) <= day), sets = L => L.flatMap(l => l.sets), Z = {}, X = new Map();
  sets(A).forEach(s => { const z = zoneEx(s.ex), by = EX(s.ex).k === 'assist' ? -1 : 1, x = X.get(s.ex) || {n:s.ex, c:0}; Z[z] = (Z[z] || 0) + 1; x.c += moved(s) + 1; if (!x.top || (s.t || 0) > (x.top.t || 0) || !s.t && (s.w * by > x.top.w * by || s.w === x.top.w && s.r > x.top.r)) x.top = s; X.set(s.ex, x); });
  const was = t => open ? tx`${t} by this day last month` : tx`${t} the month before`, a = tally(sets(A)), b = tally(sets(B)), va = moVol(A), vb = moVol(B), rows = [[tx`Trained`, A.length === 1 ? tx`${1} time` : tx`${A.length} times`, B.length && was(B.length === 1 ? tx`${1} time` : tx`${B.length} times`)]];
  if (va) rows.push([tx`Lifted in all`, `${big(va)} ${tx(S.unit)}`, vb && was(big(vb))]);
  if (a.n) rows.push([tx`On target`, a.pct + '%', b.n && was(b.pct + '%')]);
  for (const k of ['weight', 'waist']) { const Q = bodyPts(k), x = Q.findLast(p => p.d.startsWith(m)), y = Q.findLast(p => p.d.slice(0, 6) < m); if (x) rows.push([bm(k), `${x.v} ${bUnit(k)}`, y && tx`${sg(x.v - y.v)} since last month`]); }
  return {m, Z:Object.entries(Z).sort((p, q) => q[1] - p[1]), rows, top:[...X.values()].sort((p, q) => q.c - p.c).slice(0, 5), n:A.length};
}
/* the parts as blocks: the more sets, the bigger. The first two on one line, then three, then the rest */
const tileRows = Z => [Z.slice(0, 2), Z.slice(2, 5), Z.slice(5)].filter(r => r.length), tileW = r => { const t = r.reduce((a, x) => a + x[1], 0); return r.map(x => Math.max(x[1] / t, .24)); }, tileH = (R, h) => { const s = R.map(r => r.reduce((a, x) => a + x[1], 0)), t = s.reduce((a, b) => a + b); return s.map(x => Math.max(112, Math.round(h * x / t))); };
const setTop = s => s.t || EX(s.ex).k === 'assist' ? setOf(s.ex, s) : s.w ? `${conv(s.w)} × ${s.r}` : tx`${s.r} reps`;
function report() {
  const R = repOf(moAt()), T = tileRows(R.Z), H = R.n ? tileH(T, 400) : []; if (!R.n) return `${head(tx`${moTitle(R.m)} report`)}<p class="lead">${tx`No workouts this month.`}</p>`;
  return `${head(tx`${moTitle(R.m)} report`)}<div class="tmap">${T.map((r, i) => { const w = tileW(r); return `<div style="height:${H[i]}px">${r.map(([z, n], j) => `<section class="blk" data-z="${z}" style="flex:${w[j].toFixed(3)}" aria-label="${partT(z)}, ${tx`${n} sets`}"><p><b>${partT(z)}</b><span>${tx`sets`}</span></p>${bigN(n)}</section>`).join('')}</div>`; }).join('')}</div>
    ${group(R.rows.map(([a, b, c]) => `<div class="rw rpr"><span class="tx">${a}</span><p><b>${b}</b>${c ? `<small>${c}</small>` : ''}</p></div>`).join(''))}
    <h2>${tx`Heaviest this month`}</h2>${group(R.top.map(x => btn('ex', `${dot(zoneEx(x.n))}<span class="tx"><b>${esc(say(x.n))}</b></span><span class="v">${setTop(x.top)}</span>`, {n:x.n}, 'rw')).join(''), 'dl')}
    <div class="two2 rpb">${btn('repCsv', tx`Export a table`, {}, 'ghost')}${btn('repPng', tx`Share picture`, {}, 'main')}</div>`;
}
/* the same as a picture, in the colours that are on the screen */
function drawReport(m) {
  const R = repOf(m), W = 402, G = 24, c = document.createElement('canvas'), g = c.getContext('2d'), css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n).trim(), INK = v('--ink'), KK = v('--k'), T = tileRows(R.Z), H = tileH(T, 400), F = '-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif', ops = [];
  const put = (t, x, y, px, b, col, o = 1, al = 'left') => ops.push(() => { g.font = `${b} ${px}px ${F}`; g.fillStyle = col; g.globalAlpha = o; g.textAlign = al; g.fillText(t, x, y); g.globalAlpha = 1; });
  let y = 62; put(tx`${moTitle(m)} report`, G, y, 34, 800, INK); y += 26;
  T.forEach((r, i) => { const w = tileW(r), s = w.reduce((a, b) => a + b); let x = 0; r.forEach(([z, n], j) => { const ww = W * w[j] / s, x0 = x, y0 = y; ops.push(() => { g.fillStyle = v('--z-' + z); g.fillRect(x0, y0, ww + .5, H[i] + .5); }); put(partT(z), x0 + 18, y0 + 34, 20, 750, KK); put(String(n), x0 + 16, y0 + H[i] - 20, 60, 800, KK); x += ww; }); y += H[i]; });
  const line = yy => ops.push(() => { g.globalAlpha = .19; g.fillStyle = INK; g.fillRect(G, yy, W - 2 * G, 1); g.globalAlpha = 1; });
  R.rows.forEach(([a, b, d], i) => { if (i) line(y); put(a, G, y + 46, 18, 600, INK, .64); put(b, W - G, y + (d ? 40 : 48), 26, 800, INK, 1, 'right'); if (d) put(d, W - G, y + 62, 14, 500, INK, .64, 'right'); y += 80; });
  y += 34; put(tx`Heaviest this month`, G, y, 20, 750, INK); y += 14;
  R.top.forEach((x, i) => { if (i) line(y); const yy = y; ops.push(() => { g.fillStyle = v('--z-' + zoneEx(x.n)); g.beginPath(); g.arc(G + 4, yy + 26, 4.5, 0, 7); g.fill(); }); put(say(x.n), G + 20, y + 33, 18, 650, INK); put(setTop(x.top), W - G, y + 33, 18, 700, INK, 1, 'right'); y += 52; });
  y += 34; put(zh() ? '健身记录' : 'Workout', W / 2, y, 13, 600, INK, .5, 'center'); y += 26;
  c.width = W * 3; c.height = y * 3; g.scale(3, 3); g.fillStyle = v('--bg'); g.fillRect(0, 0, W, y); ops.forEach(f => f()); return c;
}
pages.report = report;
Object.assign(A, {
  moBy(x) { const m = moBy(moAt(), +x.by); moTo(m); }, mk(x) { MK = x.k; },
  /* a day: what you did, or put something in. One that is still to come opens its day in the plan */
  calDay(x) {
    const k = S.ui.page || S.ui.tab !== 'trend' ? 'train' : MK, L = S.logs.filter(l => l.d === x.d); if (k === 'food') { FD = x.d === today() ? '' : x.d; FQ = ''; return A.page({p:'food'}); }
    if (k === 'weight') { PDAY = x.d; return sheet(bodyForm); }
    if (L.length === 1) return A.log1({id:L[0].id}); if (L.length) return sheet(() => `<h2>${fmtD(x.d)}</h2>${group(S.logs.filter(l => l.d === x.d).map(logLine).join(''))}`);
    if (x.p != null) { A.go({t:'plan'}); S.ui.g.d = +x.p; return; }
    PDAY = x.d; sheet(pastSheet);
  },
  repCsv() { const m = moAt(), text = '\ufeff' + csvOf(moLogs(m)); return sendOut(new File([text], `workout-${m}.csv`, {type:'text/csv'}), {text}); },
  repPng() { let png; try { png = drawReport(moAt()).toDataURL('image/png').split(',')[1]; } catch (e) { console.error(e); } if (!png) return toast(tx`The picture couldn’t be made. Close this and try again.`); return sendOut(new File([Uint8Array.from(atob(png), x => x.charCodeAt(0))], `workout-${moAt()}.png`, {type:'image/png'}), {png}); }
});
Object.assign(ZH, {'{}\nsince {}':'{1}以来\n{0}', 'Training':'训练', 'Report':'报告', '{} report':'{}报告', 'planned: {}':'计划练{}', 'No workouts this month.':'这个月还没有训练。', 'Tap a day to add your weight.':'点哪天，就记哪天的体重。', 'Tap a day to add what you ate.':'点哪天，就记哪天吃的。', 'What you ate':'吃了什么', 'Outlined days are your plan, on the weekdays you usually train.':'描边的是接下来的计划，按你平时练的星期几排的。', 'The month before':'上个月', 'The month after':'下个月',
  'Trained':'练了', '{} times':'{} 次', '{} time':'{} 次', 'Lifted in all':'一共举了', '{} by this day last month':'上月同期 {}', '{} the month before':'上个月 {}', '{} since last month':'比上月 {}', 'Heaviest this month':'这个月最重', 'Export a table':'导出表格', 'Share picture':'分享图片'});
