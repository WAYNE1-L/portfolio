/* The four pages of the bar at the bottom: Today, Plan (app.js), Progress and More. Training itself is in app.js. */
const today0 = () => { const p = P(), i = !p.days.length ? -1 : p.days[S.ui.day] ? S.ui.day : nextDay(), d = p.days[i]; return {p, i, d, t:d ? dayT(d.name) : [tx`No days yet`,'']}; };
/* what a day is called: what it trains. Which day it is comes second. A name of your own stays the name */
const dayN = d => { const [a, b] = dayT(d.name), w = d.items.length ? dayWhat(d) : ''; return b ? {t:b, s:a} : w && /^Day \d+( copy)*$/.test(d.name) ? {t:w, s:a} : {t:a, s:w, own:1}; };
/* the number that says what to do: the weight, or the reps or the time when there is none. And what goes with it */
const bigOf = I => { const z = I.sets[0], u = tUnit(I.ex), n = I.sets.length, each = u ? dur(goalT(I, z)) : tx`${z.r} reps`; return {v:z.w ? conv(z.w) : u ? Math.round(goalT(I, z) / u) : z.r, s:n === 1 ? tx`1 set, ${each}` : tx`${n} sets, ${each} each`}; };
const loadOne = I => { const z = I.sets[0], r = tUnit(I.ex) ? dur(goalT(I, z)) : z.r; return z.w ? `${conv(z.w)} × ${r}` : tUnit(I.ex) ? r : `× ${r}`; };
/* a workout that is still open: go on, or end it from here */
const openSes = () => { const [a,b] = sesCount(), {k, I, z} = at(), Q = b ? `${a} / ${b}` : ''; return `<section class="blk go"><div class="ch"><b>${I ? esc(say(I.ex)) : tx`No exercises yet`}</b><span>${Q && tx`${Q} sets`}</span></div>${I ? bigN(bigOf({...I, sets:[z]}).v, {mo:'go'}) : ''}<p>${I ? allDone() ? tx`All sets done` : tx`Set ${k+1} of ${I.sets.length}` : tx`Workout in progress`}${S.ses.last ? `<span data-rest class="rst">${zh() ? '，' : ', '}${tx`Rest`} <b data-t></b></span>` : ''}</p>${btn('resume', tx`Continue workout`, {}, 'huge')}<div class="two2">${a ? btn('finish', tx`Finish and save`, {}, 'ghost') : ''}${btn('quit', tx`Discard`, {}, 'ghost bad')}</div></section>`; };
/* without a day there is something to do here first */
const noDay = () => today0().d ? '' : `<p class="lead">${tx`Add a training day in your plan first.`}</p>${btn('page', tx`Edit plan`, {p:'plan'}, 'huge')}`;
/* what a day trains, the most sets first: your own words when the day has them */
const BIG = {Quads:'Legs', Hamstrings:'Legs', Glutes:'Legs', Calves:'Legs', 'Rear delts':'Shoulders'};
const dayMus = d => { const n = {}; d.items.forEach(i => { const e = EX(i.ex).m, m = tUnit(i.ex) === 60 ? 'Cardio' : BIG[e] || e; n[m] = (n[m] || 0) + i.sets; }); return Object.keys(n).sort((a, b) => n[b] - n[a]); };
const dayWhat = d => dayT(d.name)[1] || (L => { const t = L.slice(0, 4).map((m, i) => i ? low(say(m)) : say(m)).join(zh() ? '、' : ', '); return L.length > 4 ? tx`${t} and more` : t; })(dayMus(d));
Object.assign(ZH, {'Last 7 days':'最近 7 天', 'On target means you hit both the weight and the reps.':'重量和次数都达到目标，才算达标。', 'Display':'显示', 'While you train':'训练时', 'About':'关于', 'For this exercise':'这个动作的设置'});
/* today: the first exercise big, and right under it the way to begin, so it is on the screen however many others follow. A tap on one opens how it has been going */
const exTo = n => rec(n).good.length ? 'trend' : 'ex', startB = i => btn('start', tx`Start`, {d:i}, 'huge go1');
const dayCard = (d, i, under = '') => { const L = d.items.map(sesItem), f = L[0], b = bigOf(f), F = fact(EX(f.ex)); return `<section class="dayc">${btn(exTo(f.ex), `<b>${esc(say(f.ex))}</b>${bigN(b.v, {mo:'d1'})}<span>${b.s}</span>${moveFig !== false && moveIn(f.ex) ? movePic(f.ex) : `<span class="mini">${['f','b'].map(s => bodyPic(s, '96 60 532 1330', [F.p], F.h)).join('')}</span>`}`, {n:f.ex}, 'blk day1')}${startB(i)}${under}${L.length > 1 ? group(L.slice(1).map(I => btn(exTo(I.ex), `${dot(zoneEx(I.ex))}<span class="tx"><b>${esc(say(I.ex))}</b></span><span class="v">${loadOne(I)}</span>`, {n:I.ex}, 'rw')).join(''), 'dl') : ''}</section>`; };
/* every day of the plan, and the two ways to train something else */
const dayRows = (L, now = -1) => L.map(([y, j]) => { const n = dayN(y); return btn('day', `${dot(dayZone(y))}<span class="tx"><b>${esc(n.t)}</b>${n.own ? `<small>${esc(n.s || tx`No exercises yet`)}</small>` : ''}</span>${j === now ? ic('ok') : n.own ? '' : `<span class="v">${esc(n.s)}</span>`}`, {d:j}, 'rw'); }).join('') + btn('free', `<span class="tx"><b>${tx`Blank workout`}</b></span>${ic('plus')}`, {}, 'rw') + btn('coSpeak', `<span class="tx"><b>${tx`Say it, the assistant plans it`}</b></span>${ic('ai')}`, {}, 'rw');
const others = () => { const {p, i} = today0(); return `<h2>${tx`Do another day`}</h2>${group(dayRows(p.days.map((y, j) => [y, j]).filter(x => x[1] !== i)), 'dl')}`; };
const daySheet = () => `<h2>${tx`What to train today`}</h2><div data-closes>${group(dayRows(P().days.map((y, j) => [y, j]), today0().i), 'dl')}${group(goR('go', tx`Edit plan`, {t:'plan'}))}</div>`;
Object.assign(ZH, {'1 set, {}':'1 组，{}', '{} sets, {} each':'{} 组，每组 {}', '{} sets':'{} 组', 'What to train today':'今天练哪天', '{}, choose another day':'{}，换一天', 'Workout open':'训练中', '{} days':'{} 天', '{} day':'{} 天'});
const goalTxt = x => { if (tUnit(x.ex)) return `${x.sets} × ${rangeT(x)}`; if (!rec(x.ex).good.length) return tx`${x.sets} × ${x.lo} to ${x.hi}, first time`; const g = suggest(x.ex, x.lo, x.hi, x.sets); return tx`${esc(wl(x.ex, g.w))}, ${x.sets} × ${x.lo} to ${x.hi}`; };
const tabNow = () => ['plan','trend','more'].includes(S.ui.tab) ? S.ui.tab : 'train';
/* four places, and the assistant. While a workout is open and you are looking something up, the way back to it is above them */
const back1B = () => !S.ses || (tabNow() === 'train' && !S.ui.page) ? '' : btn('resume', `${dot(zoneDay())}<span>${tx`Workout open`}</span><span data-rest><b data-t></b></span>`, {}, 'glass back1', tx`Continue workout`);
const pages = {records:() => records(), food:() => foodPage()};
/* change over a period. `odd` marks jumps too big to be training, where weights were probably counted another way (one side, or both). */
const chg = (P0, days) => { const Q = P0.filter(p => p.d >= back1(days)), v = Q.map(p => p.v); if (v.length < 2) return null; const x = r1(v.at(-1) - v[0]); return {x, odd:v.some((y,i) => i && (y > v[i-1] * 1.6 || y < v[i-1] / 1.6))}; };
IC.list = '<path d="M9.5 6.5H20M9.5 12H20M9.5 17.5H20" stroke-width="2.6"/><path d="M4.6 6.5h.1M4.6 12h.1M4.6 17.5h.1" stroke-width="3.4"/>'; IC.down2 = '<path d="M6 9.5l6 6 6-6"/>'; IC.pen = '<path d="M5 19l.9-3.7L15.6 5.6a1.9 1.9 0 0 1 2.7 2.7L8.7 18.1z"/>'; IC.down = '<path d="M12 4.5v10.3M7.8 10.6L12 14.8l4.2-4.2M5.5 19h13"/>';
/* the words on the screen, with the phone's own list over them: a long name can take two lines, which a list box cannot */
/* a name and its arrow: the arrow never stands on a line of its own, and a long name still breaks */
const nameI = t => { const s = say(t), k = [...new Intl.Segmenter().segment(s)].at(-1)?.segment ?? ''; return `${esc(s.slice(0, s.length - k.length))}<i>${esc(k)}${ic('down2')}</i>`; };
const picker = (id, v, L, cls = '') => `<span class="pk ${cls}"><span>${nameI(v)}</span><select id="${id}" data-c="${id}" aria-label="${tx`Choose a lift`}">${L.map(([g,O]) => O.length ? `<optgroup label="${g}">${O.map(n => `<option value="${esc(n)}"${n === v ? ' selected' : ''}>${esc(say(n))}</option>`).join('')}</optgroup>` : '').join('')}</select></span>`;
const metric = n => liftIsReps(n) || tUnit(n) || liftPts(n).length < 2 ? `<small>${liftWhat(n)}</small>` : `<span class="pk"><small>${liftWhat(n)}${ic('down2')}</small><select id="lmT" data-c="lmT" aria-label="${tx`What to show`}">${Object.entries(LM).map(([k,t]) => `<option value="${k}"${(S.ui.lm === 'top' ? 'top' : 'e1') === k ? ' selected' : ''}>${tx(t)}</option>`).join('')}</select></span>`;
const segs = (a, now, L, extra = '') => `<div class="segs" data-ind="${a}">${L.map(([k,n]) => `<button type="button" data-a="${a}" data-k="${k}" aria-current="${now === k}"${extra}>${n}</button>`).join('')}</div>`;
/* the last tab: what you can put in, what you can set your own way, and what else the app does. Each line says what it is for. Something new starts here, and moves to Today only once it is used every day */
const moreTab = () => { const r = (a, i, n, d = {}) => btn(a, `<i class="gl">${ic(i)}</i><span class="tx"><b>${n}</b></span>${ic('chev')}`, d, 'rw'), big = (a, i, n, z) => btn(a, `${ic(i)}<b>${n}</b>`, {z}, 'blk til');
  return `<main>${head(tx`More`)}<div class="til4">${big('food', 'food', tx`Food`, 'arm')}${big('lib', 'lib', tx`Exercises`, 'sho')}${big('filmAny', 'film', tx`Form check`, 'leg')}${big('plates', 'plate', tx`Plate calculator`, 'back')}</div>
  <h2>${tx`Put something in`}</h2>${group(r('bForm', 'body', tx`Weight and measurements`) + r('past', 'history', tx`A past workout`) + r('paste', 'pen', tx`Paste old workout notes`) + bringB(2))}
  <h2>${tx`Make it yours`}</h2>${group(r('home', 'home', tx`What the start screen shows`) + r('barEdit', 'bbar', tx`Bottom bar`) + r('exNew', 'plus', tx`An exercise of your own`) + r('settings', 'gear', tx`Settings`))}
  <h2>${tx`Help`}</h2>${group(r('page', 'ai', tx`Assistant`, {p:'ai'}) + r('tuShow', 'ok', tx`Learn to log a set`))}${stat()}</main>`; };
const demoCard = () => S.ui.demo ? `<div class="demo"><p><b>${tx`Sample data`}</b><span>${tx`Clears by itself when you start your first workout.`}</span></p>${btn('ownLog', tx`Clear now`, {}, 'chip')}</div>` : '';

/* after a workout that went another way than the plan: keep it that way, or not. Gone after two days, or with the next workout */
const chgDay = c => S.programs.find(p => p.id === c.pid)?.days.find((d, i) => i === c.di && d.name === c.day);
const chgNow = c => { const L = chgDay(c)?.items || [], all = n => L.filter(i => i.ex === n), one = n => all(n).length === 1 && all(n)[0]; return c.L.filter(x => x.n ? one(x.ex).sets === x.n : !all(x.ex).length && (!x.from || one(x.from))); };   // what the plan doesn't say yet. Twice on that day by now: no telling which line, so it isn't asked. A line you have changed yourself since is left out
const chgCard = () => { const c = S.ui.chg, l = c && S.logs.find(l => l.id === c.log), L = l ? chgNow(c) : []; if (!L.length || S.ses || l.d < back1(2)) return '';
  return `<section class="hcard chg"><h2>${tx`Do it this way from now on?`}</h2>${L.map(x => `<p>${x.from ? `<span>${esc(say(x.from))}</span>${svg('<path d="M5 12h14M13 6l6 6-6 6"/>')}<b>${esc(say(x.ex))}</b>` : `<b>${esc(say(x.ex))}</b><span>${x.n ? tx`${x.n} → ${x.sets} sets` : tx`added, ${x.sets} sets`}</span>`}</p>`).join('')}<div class="two2">${btn('chgYes', tx`Update my plan`, {}, 'main')}${btn('chgNo', tx`Just this once`, {}, 'ghost')}</div></section>`; };

/* the first pages ask nothing, so this says once where everything can be changed */
const tipCard = () => S.ui.tip && !S.ses ? `<section class="hcard chg"><h2>${tx`You can change things in Settings`}</h2><p class="mut">${tx`Language (中文), units, days a week. You can also learn to log a set there.`}</p><div class="two2">${btn('tipGo', tx`Open Settings`, {}, 'ghost')}${btn('tipNo', tx`Got it`, {}, 'ghost')}</div></section>` : '';

/* ---------- train ---------- */
function trainHome() {
  const {d, i:di} = today0(), m = meter(), N = S.ses ? dayN({name:S.ses.day, items:S.ses.items.map(i => ({ex:i.ex, sets:i.sets.length}))}) : d ? dayN(d) : {t:tx`No days yet`, s:''};
  const part = (k, n, v) => `<p><span>${n}</span><b data-mo="${k}" data-v="${v}">${v}</b></p>`, H = t => `<div class="ch"><h2>${tx`Last 7 days`}</h2><span>${t}</span></div>`;
  const card = m.n ? `<div class="m4">${bigN(m.pct, {mo:'pct', u:'%', extra:`role="img" aria-label="${tx`${m.pct} percent of sets on target`}"`})}<div>${part('p-ok', tx`On target`, m.ok)}${part('p-few', tx`Too few reps`, m.few)}${part('p-light', tx`Too light`, m.light + m.both)}</div></div>` : `<p class="lead">${tx`After your first workout, this shows how many sets hit both the weight and the reps.`}</p>`, fresh = !S.logs.length && !S.ses && d?.items.length;   // nothing done yet: one clear way to begin instead of an empty chart
  const after = HE ? '' : rcRow(), in1 = after && d?.items.length && homeL()[0] === 'today';   // what is said after a workout goes right under Start: seen at once, and Start stays where it is
  const day = !S.ses && d?.items.length ? dayCard(d, di, in1 ? after : '') : '', today = homeL().includes('today') ? day : day && startB(di);
  /* both in one card when they are next to each other */
  const target = both => (fresh ? `<section class="one1"><p>${tx`It starts light. From the next one on, the weights follow what you did.`}</p></section>${tipCard()}` : `<section class="tgt">${H(m.n === 1 ? tx`${m.n} set` : tx`${m.n} sets`)}${both ? dayRow().html : ''}${card}</section>`) + (m.n && (S.ui.demo || S.logs.length < 4) ? `<p class="cap">${tx`On target means you hit both the weight and the reps.`}</p>` : '');
  const week = () => { const R = dayRow(); return fresh ? '' : `<section class="tgt wk7">${H(R.n === 1 ? tx`${R.n} day` : tx`${R.n} days`)}${R.html}</section>`; };
  const one = {today:() => day, target, week, days:() => S.ses ? '' : noDay() + others()}; if (HE) return homeEdit(one);
  return `<main>${head(S.ses || !d ? esc(N.t) : btn('days', nameI(N.t), {}, 'dayb', tx`${N.t}, choose another day`), N.own ? N.s : '', (barHas('more') ? '' : btn('go', ic('dots'), {t:'more'}, 'glass rnd', tx`More`)) + btn('home', ic('pen'), {}, 'glass rnd hedb', tx`Edit this page`))}${demoCard()}${aiCard()}${S.ses ? openSes() : ''}${homeL()[0] === 'today' ? hid('today', today) : homeL().includes('today') ? '' : today}${in1 ? '' : after}${chgCard() || (fresh && homeL().includes('target') ? '' : tipCard()) || keepCard()}${homeCards({...one, today:() => homeL()[0] === 'today' ? '' : today})}${S.ses || homeL().includes('days') ? '' : noDay()}${stat()}</main>`;
}

/* ---------- trends ---------- */
const planLifts = () => [...new Set(P().days.flatMap(d => d.items.map(i => i.ex)))];
function trends() {
  const k = ['lift','log'].includes(S.ui.tk) ? S.ui.tk : 'body', top = `${k === 'log' ? head(moTitle(moAt()), '', moArrows()) : head(tx`Progress`)}${segs('tk', k, [['body',tx`Body`],['lift',tx`Lifts`],['log',tx`History`]])}`;
  if (k === 'log') return `<main>${top}<div data-swap="tk" data-on="log" data-pos="2">${calTab()}${stat()}</div></main>`;
  if (k === 'body') { const m = S.ui.bm || 'waist', L = entries(m, S.ui.moreE ? 1e4 : 6); return `<main>${top}<div data-swap="tk" data-on="body" data-pos="0"><section class="fig">${figure(m)}</section><div data-swap="bm" data-on="${m}">${bodyPlot(m, 'b')}<div class="ch h2"><h2>${tx`Entries`}</h2>${btn('bForm', tx`Add several at once`, {}, 'chip')}</div>${L}${!S.ui.moreE && bodyPts(m).length > 6 ? btn('moreE', tx`Show older`, {}, 'ghost wide') : ''}</div>${stat()}</div></main>`; }
  const mine = planLifts(), other = exAll().map(e => e.n).filter(n => !mine.includes(n) && rec(n).good.length), n = trLift();
  if (!exAll().some(e => rec(e.n).good.length)) return `<main>${top}<div data-swap="tk" data-on="lift" data-pos="1"><p class="lead">${tx`After your first workout, each lift shows its trend here.`}</p></div></main>`;
  const row = n => { const Q = liftPts(n), q = Q.at(-1), x = chg(Q, 366), u = liftUnit(n); return btn('trend', `<span class="tx"><b>${esc(say(n))}</b><small>${!x ? (q ? fmtD(q.d) : tx`No sets yet`) : x.odd ? tx`Check these weights` : tx`${sg(x.x) + ' ' + u} since ${dShort(Q.filter(p => p.d >= back1(366))[0].d, 1)}`}</small></span>${spark(cut(Q,'1y'), GREEN)}<span class="v">${q ? q.v + `<small> ${u}</small>` : ''}</span>`, {n}, 'rw').replace('<button', `<button data-z="${zoneEx(n)}"`); };
  return `<main>${top}<div data-swap="tk" data-on="lift" data-pos="1"><div data-swap="tr" data-on="${esc(n)}">${liftPlot(n, 'l', {head:picker('pkT', n, [[tx`In your plan`, mine], [tx`Other lifts`, other]], 'name'), sub:metric(n)})}</div>
    ${group(btn('ex', `<span class="tx"><b>${tx`Records for this lift`}</b></span>${ic('chev')}`, {n}, 'rw') + btn('page', `<span class="tx"><b>${tx`Records of all lifts`}</b></span>${ic('chev')}`, {p:'records'}, 'rw'))}${muscleWeek()}${mine.length ? `<h2>${tx`In your plan`}</h2>${group(mine.map(row).join(''), 'lifts')}` : ''}${other.length ? `<h2>${tx`Other lifts`}</h2>${group(other.map(row).join(''), 'lifts')}` : ''}${stat()}</div></main>`;
}
/* the exercise whose trend is open */
const trLift = () => { const mine = planLifts(); return S.ui.tr && EX(S.ui.tr) ? S.ui.tr : mine[0] || exAll().map(e => e.n).find(n => rec(n).good.length); };
/* front view: a label button at each measuring spot, the tape line where it goes round, and the part itself lights up. Tapping the part works too */
const SPOT = {chest:[250,'l'], armR:[450,'l'], fore:[650,'l'], calf:[1060,'l'], weight:[250,'r'], armL:[450,'r'], waist:[650,'r'], thigh:[880,'r']};
const TAPE = {chest:'M236 398Q362 436 488 398', waist:'M263 556Q362 586 461 556', armR:'M177 428Q205 450 240 452', armL:'M547 428Q519 450 484 452', fore:'M121 568Q146 590 182 592', thigh:'M374 802Q430 826 489 796', calf:'M243 1056Q282 1076 322 1056'};
const figure = sel => { const lit = k => k === sel || sel === 'weight' ? ' lit' : ''; return `<div><svg viewBox="-179 88 1082 1270" aria-hidden="true"><path class="b0" d="${BODY.base}"/><path class="b1" d="${BODY.plain}"/><path class="bz${lit('')}" data-a="bm" data-k="weight" d="${BODY.other}"/>${Object.keys(TAPE).map(k => `<path class="bz${lit(k)}" data-a="bm" data-k="${k}" d="${BODY[k]}"/>`).join('')}${Object.entries(TAPE).map(([k,d]) => `<path class="tape${k === sel ? ' lit' : ''}" data-tape="${k}" d="${d}"/>`).join('')}</svg>${Object.entries(SPOT).map(([k,[y,side]]) => { const L = bodyLast(k); return btn('bm', `<span>${bm(k)}</span><b>${L ? `${L.v}<small> ${bUnit(k)}</small>` : tx`Add`}</b>`, {k}, side + (k === sel ? ' on' : '')).replace('type="button"', `type="button" style="top:${((y-88)/12.7).toFixed(1)}%" aria-pressed="${k === sel}"`); }).join('')}</div>`; };

const screen = () => { if (S.ui.hi || S.ui.page || inSes() || tabNow() !== 'train') HE = 0; return S.ui.hi ? intro() : S.ui.page ? `<main>${pages[S.ui.page]()}</main>${['ai','lay'].includes(S.ui.page) ? '' : nav()}` : (inSes() ? `<main class="ses">${training()}</main>` : {trend:trends, plan:() => `<main>${plan()}</main>`, more:moreTab, train:trainHome}[tabNow()]()) + (inSes() ? sesBar() : nav()); };
C.pkT = v => { S.ui.tr = v; }; C.lmT = v => { S.ui.lm = v; };
Object.assign(A, {
  days() { sheet(daySheet); }, day(x) { S.ui.day = +x.d; toTop(); },
  go(x) { if (BARE[x.t][2]) return BARE[x.t][2](); HE = 0; if (x.t === 'trend' && S.ui.tk === 'log' && barHas('hist')) S.ui.tk = 'body'; const was = inSes() ? '' : tabNow(); if (S.ses) { if (x.t === 'train') A.leave(); else S.ui.away = 1; } S.ui.page = '';   // looking something up keeps the workout where it is. Going to Today is leaving it: an untouched one closes
    if (x.t === 'plan' && was !== 'plan') { ui('g', {d:0, sort:'use', q:''}).d = Math.max(0, today0().i); if (S.ui.w) S.ui.w.step = 0; } S.ui.tab = x.t; toTop(); },
  page(x) { sheetFn = null; if (x.p === 'plan') return A.go({t:'plan'}); if (x.p === 'history') { A.go({t:'trend'}); S.ui.tk = 'log'; if (x.d) { moTo(x.d); MK = 'train'; } return; } S.ui.page = x.p; toTop(); }, exNew() { openPick(n => A.ex({n})); PK.adding = 1; },
  moreE() { S.ui.moreE = 1; }, tk(x) { S.ui.tk = x.k; }, trend(x) { S.ui.tr = x.n; S.ui.tk = 'lift'; S.ui.tab = 'trend'; toTop(); }, bm(x) { S.ui.bm = x.k; S.ui.moreE = 0; QM = ''; if (!bodyLast(x.k)) A.bNow({m:x.k}); },
  ownLog() { undoable(tx`Samples cleared`, asWas(ownLog)); }
});
