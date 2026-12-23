/* The two start screens, Train and Trends, and the pages behind the menu. Training itself is in app.js. */
const today0 = () => { const p = P(), i = !p.days.length ? -1 : p.days[S.ui.day] ? S.ui.day : nextDay(), d = p.days[i]; return {p, i, d, t:d ? dayT(d.name) : [tx`No days yet`,'']}; };
/* a workout that is still open: go on, or end it from here */
const openSes = () => { const [a,b] = sesCount(); return `<section class="hcard go"><p><b>${tx`Workout in progress`}</b><span>${b ? tx`${a} of ${b} sets` : tx`No exercises yet`}</span>${S.ses.last ? `<span data-rest class="rst">${tx`Rest`} <b data-t></b></span>` : ''}</p>${btn('resume', tx`Continue workout`, {}, 'huge')}<div class="two2">${a ? btn('finish', tx`Finish and save`, {}, 'ghost') : ''}${btn('quit', tx`Discard`, {}, 'ghost bad')}</div></section>`; };
/* the round button starts the day on this screen. Only without a day there is something to do here first */
const noDay = () => today0().d ? '' : `<p class="lead">${tx`Add a training day in your plan first.`}</p>${btn('page', tx`Edit plan`, {p:'plan'}, 'huge')}`;
/* what a day trains, the most sets first: your own words when the day has them */
const BIG = {Quads:'Legs', Hamstrings:'Legs', Glutes:'Legs', Calves:'Legs', 'Rear delts':'Shoulders'};
const dayMus = d => { const n = {}; d.items.forEach(i => { const e = EX(i.ex).m, m = BIG[e] || e; n[m] = (n[m] || 0) + i.sets; }); return Object.keys(n).sort((a, b) => n[b] - n[a]); };
const dayWhat = d => dayT(d.name)[1] || (L => { const t = L.slice(0, 4).map((m, i) => i ? low(say(m)) : say(m)).join(zh() ? '、' : ', '); return L.length > 4 ? tx`${t} and more` : t; })(dayMus(d));
Object.assign(ZH, {'Last 7 days':'最近 7 天', 'On target means you hit both the weight and the reps.':'重量和次数都达到目标，才算达标。', 'Display':'显示', 'While you train':'训练时', 'About':'关于', 'For this exercise':'这个动作的设置'});
/* today in one card. A tap opens it where it is: each exercise with its weight and how it has been going */
let dayOpen = -1; A.dayMore = x => { dayOpen = dayOpen === +x.d ? -1 : +x.d; };
const dayCard = (d, i) => { const on = dayOpen === i, n = d.items.length, sets = d.items.reduce((a, x) => a + x.sets, 0), L = d.items.map(x => fact(EX(x.ex)).p);
  return `<section class="group dayc"><button type="button" class="rw" data-a="dayMore" data-d="${i}" aria-expanded="${on}"><span class="mini">${bodyPic('f', '96 60 532 1330', L, [])}${bodyPic('b', '96 60 532 1330', L, [])}</span><span class="tx"><b>${esc(dayWhat(d))}</b><small>${comma(n === 1 ? tx`${n} exercise` : tx`${n} exercises`, sets === 1 ? tx`${sets} set` : tx`${sets} sets`)}</small></span>${ic('down2')}</button><div class="fold${on ? ' on' : ''}" data-fold="day"${on ? '' : ' inert'}>${d.items.map(x => btn(rec(x.ex).good.length ? 'trend' : 'ex', `<span class="tx"><b>${esc(say(x.ex))}</b><small>${goalTxt(x)}</small></span>${spark(cut(liftPts(x.ex),'1y'), GREEN)}${ic('chev')}`, {n:x.ex}, 'rw')).join('')}</div></section>`; };
const others = () => { const {p, i} = today0(); const row = (a, b, s, d, i) => btn(a, `<span class="tx"><b>${esc(b)}</b><small>${esc(s)}</small></span>${ic(i)}`, d, 'rw'); return `<h2>${tx`Do another day`}</h2>${group(p.days.map((y,j) => { return j === i ? '' : row('day', dayT(y.name)[0], y.items.length ? dayWhat(y) : tx`No exercises yet`, {d:j}, 'chev'); }).join('') + row('free', tx`Blank workout`, tx`Pick exercises as you go`, {}, 'plus'))}`; };
const goalTxt = x => { if (!rec(x.ex).good.length) return tx`${x.sets} × ${x.lo} to ${x.hi}, first time`; const g = suggest(x.ex, x.lo, x.hi, x.sets); return tx`${esc(wl(x.ex, g.w))}, ${x.sets} × ${x.lo} to ${x.hi}`; };
const ring = (t, w = 20) => `<div class="mring"><svg viewBox="0 0 200 200" role="img" aria-label="${tx`${t.pct} percent of sets on target`}">${arc(100 - w/2, t.pct/100, 'var(--ok)', w, `data-mo="ring" data-v="${t.pct}"`)}</svg><div><b><span data-mo="pct" data-v="${t.pct}">${t.pct}</span><small>%</small></b></div></div>`;
const TABS = [['train','Train','cal'],['trend','Trends','bars']], tabNow = () => S.ui.tab === 'trend' ? 'trend' : 'train';
/* between the two tabs: start today's workout, or go on with the open one. While you rest it counts down */
const mid = () => { const {i, d} = today0(), on = !!S.ses, rest = on && S.ses.last && S.restEnd > Date.now(); return btn(on ? 'resume' : d ? 'start' : 'free', `<i data-mo="mid" data-v="${rest ? 2 : +on}" data-pop>${rest ? '<span data-rest><b data-t></b></span>' : ic(on ? 'lift' : 'play')}</i>`, on || !d ? {} : {d:i}, 'mid', on ? tx`Continue workout` : d ? tx`Start ${say(d.name)}` : tx`Start a blank workout`); };
const nav = () => { const now = inSes() ? '' : tabNow(); return `<nav class="tabs" aria-label="${tx`Sections`}"><div class="glass" data-ind="tabs">${TABS.map(([k,n,i]) => `<button type="button" data-a="go" data-t="${k}" aria-current="${now === k}">${ic(i)}<span>${tx(n)}</span></button>`).join(mid())}</div></nav>`; };
const pages = {plan:() => plan(), records:() => records(), history:() => historyTab(), food:() => foodPage()};
/* change over a period. `odd` marks jumps too big to be training, where weights were probably counted another way (one side, or both). */
const chg = (P0, days) => { const Q = P0.filter(p => p.d >= back1(days)), v = Q.map(p => p.v); if (v.length < 2) return null; const x = r1(v.at(-1) - v[0]); return {x, odd:v.some((y,i) => i && (y > v[i-1] * 1.6 || y < v[i-1] / 1.6))}; };
IC.down2 = '<path d="M6 9.5l6 6 6-6"/>'; IC.pen = '<path d="M5 19l.9-3.7L15.6 5.6a1.9 1.9 0 0 1 2.7 2.7L8.7 18.1z"/>'; IC.down = '<path d="M12 4.5v10.3M7.8 10.6L12 14.8l4.2-4.2M5.5 19h13"/>';
/* the words on the screen, with the phone's own list over them: a long name can take two lines, which a list box cannot */
/* a name and its arrow: the arrow never stands on a line of its own, and a long name still breaks */
const nameI = t => { const s = say(t), k = [...new Intl.Segmenter().segment(s)].at(-1)?.segment ?? ''; return `${esc(s.slice(0, s.length - k.length))}<i>${esc(k)}${ic('down2')}</i>`; };
const picker = (id, v, L, cls = '') => `<span class="pk ${cls}"><span>${nameI(v)}</span><select id="${id}" data-c="${id}" aria-label="${tx`Choose a lift`}">${L.map(([g,O]) => O.length ? `<optgroup label="${g}">${O.map(n => `<option value="${esc(n)}"${n === v ? ' selected' : ''}>${esc(say(n))}</option>`).join('')}</optgroup>` : '').join('')}</select></span>`;
const metric = n => liftIsReps(n) || liftPts(n).length < 2 ? `<small>${liftWhat(n)}</small>` : `<span class="pk"><small>${liftWhat(n)}${ic('down2')}</small><select id="lmT" data-c="lmT" aria-label="${tx`What to show`}">${Object.entries(LM).map(([k,t]) => `<option value="${k}"${(S.ui.lm === 'top' ? 'top' : 'e1') === k ? ' selected' : ''}>${tx(t)}</option>`).join('')}</select></span>`;
const segs = (a, now, L, extra = '') => `<div class="segs" data-ind="${a}">${L.map(([k,n]) => `<button type="button" data-a="${a}" data-k="${k}" aria-current="${now === k}"${extra}>${n}</button>`).join('')}</div>`;
/* what you look at often, then the tools, then the settings */
const menuSheet = () => { const r = (a, n, i, d = {}) => btn(a, `<i class="gl">${ic(i)}</i><span class="tx"><b>${tx(n)}</b></span>${ic('chev')}`, d, 'rw'), p = (k, n, i = k) => r('page', n, i, {p:k});
  return `<h2>${tx`More`}</h2>${group(p('plan','Edit plan') + r('lib','Exercises','lib') + p('history','Past workouts') + p('records','Records'), 'mn')}${group(r('food','Food','food') + r('filmAny','Form check','film') + p('ai','Assistant') + r('plates','Plate calculator','plate'), 'mn')}${group(r('settings','Settings','gear'), 'mn')}`; };
const demoCard = () => S.ui.demo ? `<div class="demo"><p><b>${tx`Sample data`}</b><span>${tx`Clears by itself when you start your first workout.`}</span></p>${btn('ownLog', tx`Clear now`, {}, 'chip')}</div>` : '';

/* after a workout that went another way than the plan: keep it that way, or not. Gone after two days, or with the next workout */
const chgDay = c => S.programs.find(p => p.id === c.pid)?.days.find((d, i) => i === c.di && d.name === c.day);
const chgNow = c => { const L = chgDay(c)?.items || [], has = n => L.find(i => i.ex === n); return c.L.filter(x => x.n ? has(x.ex)?.sets === x.n : !has(x.ex) && (!x.from || has(x.from))); };   // what the plan doesn't say yet. A line you have changed yourself since is left out
const chgCard = () => { const c = S.ui.chg, l = c && S.logs.find(l => l.id === c.log), L = l ? chgNow(c) : []; if (!L.length || S.ses || l.d < back1(2)) return '';
  return `<section class="hcard chg"><h2>${tx`Do it this way from now on?`}</h2>${L.map(x => `<p>${x.from ? `<span>${esc(say(x.from))}</span>${svg('<path d="M5 12h14M13 6l6 6-6 6"/>')}<b>${esc(say(x.ex))}</b>` : `<b>${esc(say(x.ex))}</b><span>${x.n ? tx`${x.n} → ${x.sets} sets` : tx`added, ${x.sets} sets`}</span>`}</p>`).join('')}<div class="two2">${btn('chgYes', tx`Update my plan`, {}, 'main')}${btn('chgNo', tx`Just this once`, {}, 'ghost')}</div></section>`; };

/* ---------- train ---------- */
function trainHome() {
  const {t:t0, d, i:di} = today0(), m = meter(), t = S.ses ? dayT(S.ses.day) : t0;
  const part = (k, n, v, c) => `<p><span>${n}</span><b data-mo="${k}" data-v="${v}" style="color:${c}">${v}</b></p>`;
  const card = m.n ? `<div class="ch"><h2>${tx`Last 7 days`}</h2><span>${m.n === 1 ? tx`${m.n} set` : tx`${m.n} sets`}</span></div><div class="m4">${ring(m, 14)}<div>${part('p-ok', tx`On target`, m.ok, 'var(--mark)')}${part('p-few', tx`Too few reps`, m.few, 'var(--few)')}${part('p-light', tx`Too light`, m.light + m.both, 'var(--low)')}</div></div>` : `<p class="lead">${tx`After your first workout, this shows how many sets hit both the weight and the reps.`}</p>`, fresh = !S.logs.length && !S.ses && d?.items.length;   // nothing done yet: one clear way to begin instead of an empty chart
  const today = !S.ses && homeL().includes('today') && d?.items.length ? dayCard(d, di) : '';
  /* both in one card when they are next to each other */
  const target = both => (fresh ? `<section class="hcard one1"><h2>${tx`Your first workout`}</h2><p>${tx`It starts light. From the next one on, the weights follow what you did.`}</p>${btn('start', tx`Start`, {d:di}, 'main')}${S.ui.tut ? '' : btn('tuShow', tx`Learn to log a set first`, {}, 'quiet')}</section>` : `<section class="hcard tgt">${card}${both ? dayRow().html : ''}</section>`) + (m.n && (S.ui.demo || S.logs.length < 4) ? `<p class="cap">${tx`On target means you hit both the weight and the reps.`}</p>` : '');
  const week = () => fresh ? '' : `<section class="hcard wk7">${dayRow().html}</section>`;
  return `<main>${head(esc(t[0]), today ? '' : t[1] || (S.ses ? dayWhat({name:'', items:S.ses.items.map(i => ({ex:i.ex, sets:i.sets.length}))}) : d?.items.length ? dayWhat(d) : ''))}${demoCard()}${aiCard()}${S.ses ? openSes() : ''}${homeL()[0] === 'today' ? today : ''}${chgCard() || keepCard()}${homeCards({today:() => homeL()[0] === 'today' ? '' : today, target, week, days:() => S.ses ? '' : noDay() + others()})}${S.ses || homeL().includes('days') ? '' : noDay()}${stat()}</main>`;
}

/* ---------- trends ---------- */
const planLifts = () => [...new Set(P().days.flatMap(d => d.items.map(i => i.ex)))];
function trends() {
  const k = S.ui.tk === 'lift' ? 'lift' : 'body', top = `${head(tx`Trends`)}${segs('tk', k, [['body',tx`Body`],['lift',tx`Lifts`]])}`;
  if (k === 'body') { const m = S.ui.bm || 'waist', L = entries(m, S.ui.moreE ? 1e4 : 6); return `<main>${top}<div data-swap="tk" data-on="body" data-pos="0"><section class="hcard fig">${figure(m)}</section><div data-swap="bm" data-on="${m}"><section class="hcard big">${bodyPlot(m, 'b', {h:190, head:`<h2>${bm(m)}</h2>`})}${quick(m)}${btn('bForm', tx`Add several at once` + ic('chev'), {}, 'more body')}</section>${L ? `<h2>${tx`Entries`}</h2>${L}${!S.ui.moreE && bodyPts(m).length > 6 ? btn('moreE', tx`Show older`, {}, 'ghost wide') : ''}` : ''}</div>${stat()}</div></main>`; }
  const mine = planLifts(), other = exAll().map(e => e.n).filter(n => !mine.includes(n) && rec(n).good.length), n = S.ui.tr && EX(S.ui.tr) ? S.ui.tr : mine[0] || other[0];
  if (!exAll().some(e => rec(e.n).good.length)) return `<main>${top}<div data-swap="tk" data-on="lift" data-pos="1"><p class="lead">${tx`After your first workout, each lift shows its trend here.`}</p></div></main>`;
  const row = n => { const Q = liftPts(n), q = Q.at(-1), x = chg(Q, 366), u = liftUnit(n); return btn('trend', `<span class="tx"><b>${esc(say(n))}</b><small>${!x ? (q ? fmtD(q.d) : tx`No sets yet`) : x.odd ? tx`Check these weights` : tx`${sg(x.x) + ' ' + u} since ${dShort(Q.filter(p => p.d >= back1(366))[0].d, 1)}`}</small></span>${spark(cut(Q,'1y'), GREEN)}<span class="v">${q ? q.v + `<small> ${u}</small>` : ''}</span>`, {n}, 'rw'); };
  return `<main>${top}<div data-swap="tk" data-on="lift" data-pos="1"><section class="hcard big" data-swap="tr" data-on="${esc(n)}">${liftPlot(n, 'l', {h:206, head:picker('pkT', n, [[tx`In your plan`, mine], [tx`Other lifts`, other]], 'name'), sub:metric(n)})}${btn('ex', tx`Records for this lift` + ic('chev'), {n}, 'more')}</section>
    ${muscleWeek()}${mine.length ? `<h2>${tx`In your plan`}</h2>${group(mine.map(row).join(''), 'lifts')}` : ''}${other.length ? `<h2>${tx`Other lifts`}</h2>${group(other.map(row).join(''), 'lifts')}` : ''}${stat()}</div></main>`;
}
/* front view: a label button at each measuring spot, the tape line where it goes round, and the part itself lights up. Tapping the part works too */
const SPOT = {chest:[250,'l'], armR:[450,'l'], fore:[650,'l'], calf:[1060,'l'], weight:[250,'r'], armL:[450,'r'], waist:[650,'r'], thigh:[880,'r']};
const TAPE = {chest:'M236 398Q362 436 488 398', waist:'M263 556Q362 586 461 556', armR:'M177 428Q205 450 240 452', armL:'M547 428Q519 450 484 452', fore:'M121 568Q146 590 182 592', thigh:'M374 802Q430 826 489 796', calf:'M243 1056Q282 1076 322 1056'};
const figure = sel => { const lit = k => k === sel || sel === 'weight' ? ' lit' : ''; return `<div><svg viewBox="-179 88 1082 1270" aria-hidden="true"><path class="b0" d="${BODY.base}"/><path class="b1" d="${BODY.plain}"/><path class="bz${lit('')}" data-a="bm" data-k="weight" d="${BODY.other}"/>${Object.keys(TAPE).map(k => `<path class="bz${lit(k)}" data-a="bm" data-k="${k}" d="${BODY[k]}"/>`).join('')}${Object.entries(TAPE).map(([k,d]) => `<path class="tape${k === sel ? ' lit' : ''}" data-tape="${k}" d="${d}"/>`).join('')}</svg>${Object.entries(SPOT).map(([k,[y,side]]) => { const L = bodyLast(k); return btn('bm', `<span>${bm(k)}</span><b>${L ? `${L.v}<small> ${bUnit(k)}</small>` : tx`Add`}</b>`, {k}, side + (k === sel ? ' on' : '')).replace('type="button"', `type="button" style="top:${((y-88)/12.7).toFixed(1)}%" aria-pressed="${k === sel}"`); }).join('')}</div>`; };

const screen = () => S.ui.hi ? intro() : S.ui.page ? `<main>${pages[S.ui.page]()}</main>` : (inSes() ? `<main class="ses">${training()}</main>` : tabNow() === 'trend' ? trends() : trainHome()) + nav();
C.pkT = v => { S.ui.tr = v; }; C.lmT = v => { S.ui.lm = v; };
Object.assign(A, {
  day(x) { S.ui.day = +x.d; toTop(); },
  go(x) { if (inSes()) A.leave(); S.ui.tab = x.t; toTop(); }, page(x) { S.ui.page = x.p; sheetFn = null; toTop(); }, menu() { sheet(menuSheet); },
  moreE() { S.ui.moreE = 1; }, tk(x) { S.ui.tk = x.k; }, trend(x) { S.ui.tr = x.n; S.ui.tk = 'lift'; S.ui.tab = 'trend'; toTop(); }, bm(x) { S.ui.bm = x.k; S.ui.moreE = 0; if (!bodyLast(x.k)) focusNext = '#i-q-' + x.k; },
  ownLog() { undoable(tx`Samples cleared`, asWas(ownLog)); }
});
