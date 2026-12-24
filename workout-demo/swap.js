/* Swapping an exercise, the way a coach would: why, and where you train, then a few that do the same job. No AI and no connection needed.
   What loads a sore place is decided in plan.js (LOBAD), so this and the workouts it lays out leave out the same exercises. The full list is one tap away. */
Object.assign(ZH, {
  'Just not today':'随便换个', 'It’s taken':'器械有人用', 'Gym':'健身房', 'Machines':'纯器械', 'At home':'在家',
  'Sore lower back':'腰不舒服', 'Sore knee':'膝盖疼', 'Sore shoulder':'肩膀疼', 'Sore elbow':'手肘疼', 'Sore wrist':'手腕疼', 'Sore ankle':'脚踝疼', 'Sore neck':'脖子疼', 'Sore hip':'髋部疼',
  'Does the same job':'练法差不多', 'Another way to train {}':'换个角度练{}', 'What loads this most is left out: {}. If it hurts a lot, stop and see a doctor.':'最压{}的动作已经避开。疼得厉害就先停，去看医生。',
  'Avoid it in future workouts too':'以后排训练也避开', 'Saved. Change it under About me':'记住了，以后都避开。想改就去助手页的「我的情况」', 'Everything for {} loads it. Leave it for today and do one of these:':'练{}都会用到这里。今天先放一放，换成这些：', 'Nothing here fits. Change the choices below, or look through all exercises.':'这样选没有合适的。改一下下面的选择，或者看全部动作。', 'Taken, or something hurts?':'器械有人用，或者哪里疼？', 'Something hurts, or at home?':'哪里疼，或者在家练？', 'All exercises':'看全部动作', 'Swap {}':'换掉{}', 'Changed in this workout too':'正在练的这次也换了', 'This one is done':'这个动作已经做完了', 'Add an exercise if you want to do more':'想多练，就加一个动作', 'There is no room left for it':'那一条写满了，记不下', 'Shorten what it says under About me first':'先去助手页的「我的情况」删短一点', 'Done sets can’t be skipped':'做完的不用跳过', 'They stay in this workout':'会留在这次训练里'
});
IC.swap = '<path d="M4.500 8.500h14M15 5l3.500 3.500L15 12M19.500 15.500h-14M9 12l-3.500 3.500L9 19"/>';
const SWSORE = {'lower back':'Sore lower back', knee:'Sore knee', shoulder:'Sore shoulder', elbow:'Sore elbow', wrist:'Sore wrist', ankle:'Sore ankle', neck:'Sore neck', hip:'Sore hip'}, SWGEAR = {gym:null, mach:['mach','plate','smith','cable'], home:['db','bw','band']};
const swKnown = () => loHurt(loClear(coMe('limits')));   // told before: always left out, unless you take it off here
/* where: what you chose last time, or what you said you have */
const swWhere = () => S.ui.sww || (g => !g ? 'gym' : g.includes('mach') ? 'gym' : 'home')(loGear(coMe('equipment')));
function swapFind(n, {hurt, where, busy, used}) {
  const f = fact(EX(n)), m = partOf(f), o = {hurt, gear:SWGEAR[where], skip:[n, ...used], fresh:!S.logs.length}, J = LOJOB[m] || [], job = J.findIndex(re => re.test(n)), same = e => job >= 0 && J.findIndex(re => re.test(e.n)) === job;
  const free = e => !(busy && gearOf(fact(e)) === gearOf(f)), L = loPool(m, o).filter(free); if (L.length) { const a = L.filter(same).slice(0, 5); return {m, same:a, other:L.filter(e => !same(e)).slice(0, 8 - a.length)}; }
  /* the sore place is used by everything for this muscle: another one, so there is still something to do */
  const G = hurt.length ? [['Back','Biceps'], ['Hamstrings','Glutes','Calves'], ['Chest','Triceps'], ['Abs']].map(g => g.includes(m) ? [] : loPick({...o, parts:g}, 6).filter(free)).find(L => L.length > 2) : 0;
  return {m, same:[], other:G || [], away:!!G};
}
/* a few that fit come first, one tap and it is done. Why and where are behind one line, and what is already left out stays in sight */
const swapSheet = () => {
  const w = PK.sw, R = swapFind(w.n, w), known = swKnown(), all = [...R.same, ...R.other], open = w.more || !all.length, chip = (k, t, on) => btn('swWhy', tx(t), {k}, 'chip' + (on ? ' on' : ''));
  const rows = L => group(exRows(L, R.away ? '' : R.m, 'pick', 1), 'exs'), now = [w.busy ? tx`It’s taken` : '', ...w.hurt.map(k => tx(SWSORE[k])), {mach:tx`Machines`, home:tx`At home`}[w.where]].filter(Boolean);
  return `<h2>${tx`Swap ${esc(say(w.n))}`}</h2>${w.hurt.length ? `<p class="note">${tx`What loads this most is left out: ${list(w.hurt.map(k => tx(k)))}. If it hurts a lot, stop and see a doctor.`}</p>` : ''}
  ${!all.length ? `<p class="lead">${tx`Nothing here fits. Change the choices below, or look through all exercises.`}</p>` : R.away ? `<p class="lead">${tx`Everything for ${low(say(R.m))} loads it. Leave it for today and do one of these:`}</p>${rows(R.other)}` : open ? (R.same.length ? `<h3>${tx`Does the same job`}</h3>${rows(R.same)}` : '') + (R.other.length ? `<h3>${tx`Another way to train ${low(say(R.m))}`}</h3>${rows(R.other)}` : '') : rows(all.slice(0, 4))}
  ${group(`<button type="button" class="rw swm" data-a="swMore" aria-expanded="${!!open}"><span class="tx"><b>${w.live ? tx`Taken, or something hurts?` : tx`Something hurts, or at home?`}</b>${now.length ? `<small>${esc(list(now))}</small>` : ''}</span>${ic('down2')}</button>`)}${open ? `<div class="chips wrap">${chip('', 'Just not today', !w.busy && w.hurt.every(k => known.includes(k)))}${w.live ? chip('busy', 'It’s taken', w.busy) : ''}${Object.entries(SWSORE).filter(([k], i) => i < 5 || known.includes(k)).map(([k, t]) => chip(k, t, w.hurt.includes(k))).join('')}</div>${w.hurt.some(k => !known.includes(k)) ? btn('swKeep', tx`Avoid it in future workouts too`, {}, 'chip swk') : ''}${segs('swWhere', w.where, [['gym', tx`Gym`], ['mach', tx`Machines`], ['home', tx`At home`]])}` : ''}${btn('swAll', tx`All exercises`, {}, 'ghost wide')}`;
};
swapSheet.out = 1;
/* live: in the workout, where a machine can be taken. used: what is on that day already */
const openSwap = (cb, n, used, live) => { openPick(cb, EX(n).m); if (!coCan(n) || tUnit(n) === 60) return; PK.sw = {n, used, live, busy:0, hurt:swKnown(), where:swWhere()}; sheet(swapSheet); };
Object.assign(A, {
  swMore() { PK.sw.more = PK.sw.more ? 0 : 1; },
  swWhy({k}) { const w = PK.sw; if (!k) { w.busy = 0; w.hurt = swKnown(); } else if (k === 'busy') w.busy = w.busy ? 0 : 1; else w.hurt = w.hurt.includes(k) ? w.hurt.filter(x => x !== k) : [...w.hurt, k]; feel('pick'); },
  swWhere({k}) { PK.sw.where = S.ui.sww = k; feel('pick'); },
  swKeep() { const was = S.me.limits, now = [coMe('limits'), ...PK.sw.hurt.filter(k => !swKnown().includes(k)).map(k => tx(SWSORE[k]))].filter(Boolean).join(zh() ? '，' : ', '); if (now.length > 200) return toast(tx`There is no room left for it`, tx`Shorten what it says under About me first`);
    coPut('limits', now); undoable(tx`Saved. Change it under About me`, () => { if (coMe('limits') !== now) return; const {limits, ...rest} = S.me; S.me = was ? {...rest, limits:was} : rest; }); },
  swAll() { pickSheet.back = 1; sheet(pickSheet); },
  /* changed in the plan while that day is being trained: the open workout goes along, when it is certain which line that is and none of it is done */
  itSwap(x) { const L = D(x).items, i = +x.i, o = L[i], day = D(x), p = P(), one = Q => Q.filter(y => y.ex === o.ex || y.was === o.ex).length === 1; openSwap(n => { if (L[i] !== o) return; const s = S.ses, sure = one(L) && s?.pid === p.id && p.days[s.di] === day && s.day === day.name && p.days.filter(d => d.name === day.name).length === 1 && one(s.items); const N = L[i] = it(n, o.sets, ...range(n)); const k = sure ? s.items.findIndex(I => I.ex === o.ex && !I.was && !I.add && !I.two && !I.cut && !aiHas(I)) : -1; let was, M; if (k >= 0) { was = s.items[k]; M = s.items[k] = sesItem(it(n, was.sets.length, ...range(n))); } undoable(tx`Exercise swapped`, () => { const j = L.indexOf(N), at = M && S.ses === s ? s.items.indexOf(M) : -1; if (j >= 0) L[j] = o; if (at >= 0 && !aiHas(M)) s.items[at] = was; }); if (k >= 0) toast(tx`Exercise swapped`, tx`Changed in this workout too`, 1); }, o.ex, L.map(y => y.ex)); },
  /* the sets already done stay with the exercise they were done on, the rest go to the new one. */
  sesSwap(x) { const s = S.ses, I = s.items[+x.e]; if (I.sets.every(z => z.done)) return toast(tx`This one is done`, tx`Add an exercise if you want to do more`); openSwap(n => {
    const e = s.items.indexOf(I); if (S.ses !== s || e < 0) return; const all = I.sets, did = all.filter(z => z.done), left = all.length - did.length, run = all.some(z => z.run && !z.done), same = tUnit(n) === tUnit(I.ex), {cur, sel} = s, N = {...sesItem(same ? it(n, left, I.lo, I.hi) : it(n, tUnit(n) === 60 ? 1 : tUnit(I.ex) === 60 ? 3 : left, ...range(n))), ...swapOf(I, did.length)}, size = N.sets.length; s.own = 1;   // counted another way: the usual range of that one
    if (!did.length) { const w0 = s.warm, w = warmDid(I); if (w.length) s.warm = [...(w0 || []), ...w]; s.items[e] = N; if (!w.length && !run) return noUndo();
      undoable('', () => { const k = s.items.indexOf(N); if (S.ses !== s || k < 0 || aiHas(N)) return; s.items[k] = I; if (w0) s.warm = w0; else delete s.warm; }); return toast(tx`Exercise swapped`, keptT(I, 0, run), 1); }
    keepLast(() => { I.sets = did; s.items.splice(e + 1, 0, N); }); if (cur === e) s.sel = null; if (cur >= e) s.cur++;
    undoable('', () => { const k = s.items.indexOf(N); if (S.ses !== s || k < 0 || aiHas(N)) return; let by = N.sets.length - size; keepLast(() => { s.items.splice(k, 1); I.sets = [...all, ...I.sets.filter(z => !all.includes(z))]; });
      for (; by > 0; by--) { const {w, tw, r, t, lo, b} = I.sets.at(-1); I.sets.push({w, tw, r, ...(t ? {t} : {}), ...(lo ? {lo} : {}), ...(b ? {b:{...b}} : {}), x:0, done:0}); } for (; by < 0 && !I.sets.at(-1).done; by++) I.sets.pop(); easeSet(I);   // a set added or taken off since stays that way
      if (s.cur === k) { s.cur = k - 1; s.sel = cur === e ? sel : null; } else if (s.cur > k) s.cur--; }); toast(tx`Exercise swapped`, keptT(I, did.length, run), 1);
  }, I.ex, s.items.map(y => y.ex), 1); }
});
