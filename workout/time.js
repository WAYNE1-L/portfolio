/* Exercises done for a time: planks, carries, cardio. The numbers are in core.js (TIMED, timeGoal); this is what you see and tap.
   Tap how long it was, or let the timer run: it starts with a tap, rings at the goal, keeps counting, and logs what it says when you stop it. Setting z.run is all that starting does, so closing the app doesn't stop it. */
Object.assign(ZH, {'{} to {} s':'{}–{} 秒', '{} to {} min':'{}–{} 分钟', 's':'秒', 'min':'分钟', 'Start the timer':'开始计时', 'Stop and log':'停下并记录', 'Don’t count this':'这次不算', 'Goal {}':'目标 {}', 'Add weight':'加重',
  'Or tap how many seconds it was':'或者直接点做了几秒', 'Or tap how many minutes it was':'或者直接点做了几分钟', 'Tap how long it was':'点这组做了多久', '{}, the goal for this set':'{}，这组的目标', 'Another time':'填别的时间', 'How long was it?':'做了多久？', 'Minutes':'分', 'Seconds':'秒', 'Enter how long it was':'填一下做了多久', 'That’s {}':'到 {} 了',
  'The set of {} you did is kept':'做完的 1 组{}留着了', 'The {} sets of {} you did are kept':'做完的 {} 组{}留着了',
  'Counted in':'按什么记', 'Counted in reps now':'改成按次数记了', 'Counted in seconds now':'改成按秒记了', 'Counted in minutes now':'改成按分钟记了', 'Longest':'最久', 'Longest at each weight':'每个重量的最久', 'Longest set':'最久的一组', 'Time a day':'每天一共多久', ', minutes : seconds':'，分 : 秒', 
  'With your body weight counted in, {}.':'把体重 {} 算进去了。', 'With your body weight counted in as {}. Add yours under Measurements to make this right.':'体重先按 {} 算。到「身体」里记一次体重，这里就准了。'});
Object.assign(NAMES, {'Longest ever':'时长新高'});
SAY.push([/^(\d+) s$/, '{} 秒'], [/^(\d+) min$/, '{} 分钟'], [/^Longest at (.+)$/, '{} 时长新高'], [/^(\+?[\d.]+ (?:lb|kg)(?: each)?) × (.+)$/, '{} × {}'], [/^Last time (.+), (.+)\. Aim for (.+)\.$/, '上次 {}，{}，这次争取 {}。'], [/^Last time ([^,]+)\. Aim for (.+)\.$/, '上次 {}，这次争取 {}。'], [/^Last time (.+), (.+)\.$/, '上次 {}，{}。'], [/^Last time ([^,]+)\.$/, '上次 {}。']);

const noKg = n => selfW(n) || tUnit(n) === 60;   // no weight is the usual thing
const goalT = (I, z) => z.t || I.lo * tUnit(I.ex);
/* what a set of the open workout is counted in. One that is done, or being timed, keeps to that, also when you want the exercise counted another way since */
const setU = (I, z) => z.done || z.run ? z.t || z.run ? tUnit(I.ex) || 1 : 0 : tUnit(I.ex);
const running = () => S.ses?.items.flatMap(I => I.sets.map(z => ({I, z}))).find(({z}) => z.run && !z.done);
/* never two at once, whatever was put back or read: the one that began last goes on */
const oneRun = (L = S.ses?.items || []) => { const R = L.flatMap(I => I.sets.filter(z => z.run)), on = R.filter(z => !z.done).reduce((a, z) => a?.run >= z.run ? a : z, null); R.forEach(z => { if (z !== on) delete z.run; }); };
const goalAt = () => { const r = running(), t = r ? r.z.run + goalT(r.I, r.z) * 1000 : 0; return t > Date.now() ? t : 0; };   // when the timer reaches the goal

/* ---------- training ---------- */
let wtOn = null;   // weight is being added to something done with your own weight
const timeCard = (e, k, I, z) => {
  const d = {e, s:k}, own = EX(I.ex).k === 'bw', u = setU(I, z), run = z.run && !z.done, secs = run ? Math.max(0, Math.floor((Date.now() - z.run) / 1000)) : goalT(I, z), t = mmss(secs), w = z.w || (u === 1 && (!own || wtOn === I));
  return `<div class="wt">${bigN(t, {cls:'clk', like:mmss(run ? Math.max(goalT(I, z), secs) : secs).replace(/\d/g, '0'), extra:run ? `data-run="${z.run}"` : ''})}</div>` + (run ? `<p class="goal1">${tx`Goal ${dur(goalT(I, z))}`}</p><div class="reps">${btn('tmEnd', `<b>${tx`Stop and log`}</b>`, d, 'aim say')}</div>${btn('tmNo', tx`Don’t count this`, d, 'quiet')}`
    : w ? adj(e, k, I, `<label class="mid1">${inp('sw', conv(z.w), d, tx`Weight`, num)}<span>${S.unit}</span></label>`) : own && u === 1 ? `<div class="adj one">${btn('tmW', tx`Add weight`, d)}</div>` : '');
};
/* the timer on the big key, and under it how long it can have been, for when you don't use the timer */
const LADDER = {1:[5,10,15,20,25,30,35,40,45,50,55,60,75,90,105,120,150,180,240,300], 60:[5,10,15,20,25,30,35,40,45,50,60,75,90,120,150,180]};
const timePad = (e, k, I, z) => {
  const u = setU(I, z), v0 = Math.max(1, Math.round(goalT(I, z) / u)), L = [...new Set([...LADDER[u], v0])].sort((a, b) => a - b), a = clamp(L.indexOf(v0) - 2, 0, L.length - 6);
  const b = v => btn('gotT', v, {e, s:k, t:v === v0 && z.done ? z.t : v * u}, v === v0 ? 'goal' : '', v === v0 && !z.done ? tx`${dur(v * u)}, the goal for this set` : dur(v * u));
  return `<div class="reps" role="group" aria-label="${tx`Tap how long it was`}">${z.done ? btn('log', `<b>${tx`Update this set`}</b>`, {e, s:k}, 'aim was say') : btn('tmGo', ic('play') + `<b>${tx`Start the timer`}</b>`, {e, s:k}, 'aim say')}<p>${u === 1 ? tx`Or tap how many seconds it was` : tx`Or tap how many minutes it was`}</p><div>${L.slice(a, a + 6).map(b).join('')}${btn('gotTN', tx`Other`, {e, s:k}, 'oth', tx`Another time`)}</div></div>`;
};
const timeSheet = (e, k) => Object.assign(() => { const z = S.ses?.items[e]?.sets[k]; if (!z) return ''; const t = z.done ? z.t : 0, f = (id, v, l) => `<input id="${id}" inputmode="numeric" value="${v}" aria-label="${l}" autocomplete="off"><span>${l}</span>`; return `<h2>${tx`How long was it?`}</h2><div class="quick">${f('i-tmm', t ? Math.floor(t / 60) : '', tx`Minutes`)}${f('i-tms', t ? t % 60 : '', tx`Seconds`)}</div>${btn('gotTS', tx`Log it`, {e, s:k}, 'main')}`; }, {out:1});

/* ---------- an exercise ---------- */
const timeBest = (n, R) => {
  const L = R.good.filter(s => s.t), b = L.reduce((a, s) => s.t > a.t ? s : a), week = L.filter(s => s.d >= back1(6)), box = (a, b, c) => `<div><span>${a}</span><b>${b}</b><small>${c}</small></div>`;
  return box(tx`Longest`, dur(b.t), comma(b.w ? esc(wl(n, b.w)) : '', fmtD(b.d, b.est))) + (R.top.w ? box(tx`Heaviest`, esc(wl(n, R.top.w)), comma(dur(R.top.t), fmtD(R.top.d, R.top.est))) : box(tx`Last 7 days`, dur(week.reduce((a, s) => a + s.t, 0)), week.length === 1 ? tx`${1} set` : tx`${week.length} sets`));
};
const countRow = n => setR(tx`Counted in`, segs('cnt', {0:'r', 1:'s', 60:'m'}[tUnit(n)], [['r', tx`Reps`], ['s', tx`Seconds`], ['m', tx`min`]], ` data-n="${esc(n)}"`));
/* counted another way: the range in the plan, and the sets of the open workout that are still to do, start again from the usual ones. What is done stays as it was */
function recount(f, L = S.programs, s = S.ses) {
  L.forEach(p => p.days.forEach(d => d.items.forEach(i => { if (f(i)) [i.lo, i.hi] = range(i.ex); })));
  s?.items.forEach(I => { if (!f(I)) return; const {sets:[g], ...J} = sesItem(it(I.ex, 1, ...range(I.ex))); ['alt','k','rw'].forEach(k => delete I[k]); Object.assign(I, J); I.sets = I.sets.map(z => z.done || z.run ? z : {...g}); });
}
/* plans and backups from before this could be done: a plank had 8 to 12 reps like everything else */
const oldCount = i => tUnit(i.ex) && [[6,10],[8,12],[10,15]].some(([a, b]) => i.lo === a && i.hi === b);

Object.assign(A, {
  gotT(x) { Object.assign(S.ses.items[+x.e].sets[+x.s], {t:+x.t, r:1}); A.log(x); },
  gotTN(x) { sheet(timeSheet(+x.e, +x.s)); focusNext = setU(S.ses.items[+x.e], S.ses.items[+x.e].sets[+x.s]) === 60 ? '#i-tmm' : '#i-tms'; },
  gotTS(x) { const v = id => Math.round(+$(id).value || 0), t = v('#i-tmm') * 60 + v('#i-tms'); if (!(t > 0 && t <= 86400) || v('#i-tmm') < 0 || v('#i-tms') < 0) return toast(tx`Enter how long it was`); document.activeElement.blur(); sheetFn = null; A.gotT({...x, t}); },
  tmGo(x) { const s = S.ses, z = s.items[+x.e].sets[+x.s], o = running()?.z, run = o?.run; if (o === z) return; cutRest(); if (o) { delete o.run; undoable(tx`Timer stopped`, () => { const r = running()?.z; if (o.done || (r && r !== z)) return; delete z.run; o.run = run; }); } else noUndo(); z.run = s.t = Date.now(); s.own = 1; feel('tap'); toTop(); },
  tmEnd(x) { const z = S.ses?.items[+x.e]?.sets[+x.s]; if (!z?.run || z.done) return; A.gotT({...x, t:clamp(Math.round((Date.now() - z.run) / 1000), 1, 86400)}); },
  tmNo(x) { const I = S.ses.items[+x.e], z = I.sets[+x.s], was = {...z}; undoable(tx`Timer stopped`, () => { if (!z.done && !running()) Object.assign(z, was); }); delete z.run; if (!tUnit(I.ex)) { delete z.t; z.r = I.lo; } },
  tmW(x) { wtOn = S.ses.items[+x.e]; },
  cnt(x) { const n = x.n; if ({r:0, s:1, m:60}[x.k] === tUnit(n)) return; undoable({r:tx`Counted in reps now`, s:tx`Counted in seconds now`, m:tx`Counted in minutes now`}[x.k], asWasSes(() => { const {[n]:_, ...rest} = S.timed; S.timed = x.k === usualUnit(n) ? rest : {...rest, [n]:x.k}; dirtyRec(); recount(i => i.ex === n); }, ['timed'], undefined, () => { dirtyRec(); recount(i => i.ex === n); })); }
});
/* the last sets of an exercise before that day, counted the way it is now */
const lastAs = (n, d = '9') => sessionsOf(n).filter(L => L[0].d < d).map(L => L.filter(s => !s.t === !tUnit(n))).findLast(L => L.length) || [];
/* sets that come in from a file or your notes: an exercise that is new here and only ever has a time in them is counted that way from now on */
const onlyTimed = (L, used) => { const by = new Map(), out = {}; L.forEach(s => by.set(s.ex, [...(by.get(s.ex) || []), s.t || 0])); by.forEach((T, n) => { if (!tUnit(n) && !S.timed[n] && !used.has(n) && T.every(Boolean)) out[n] = T.some(t => t >= 600) ? 'm' : 's'; }); return out; };
/* a logged set, put right */
const logTime = (x, f) => { const l = logOf(x.id), s = l?.sets[+x.k], t = s?.t ? f(s.t) : 0; if (t > 0) { s.t = Math.min(86400, t); dirtyRec(); } };
C.ltm = (v, x) => { if (v !== '' && +v >= 0) logTime(x, t => Math.round(+v) * 60 + t % 60); };
C.lts = (v, x) => { if (v !== '' && +v >= 0) logTime(x, t => Math.floor(t / 60) * 60 + clamp(Math.round(+v), 0, 59)); };
Object.assign(ZH, {'Timer stopped':'计时停了，这次没记', 'The set that was being timed isn’t logged':'正在计时的那组没有记'});
