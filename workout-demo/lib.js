/* The exercise library: every exercise by body part, what it trains, and how to do it. The list itself is in lib-data.js, the figure in bodymap.js.
   Only what you use is saved: the first time you pick one from here it joins your own exercises, so older versions and backups know it too. */
const LX = new Map(), LIB = [];      // LX: what is known about an exercise, by name. LIB: the ones data.js doesn't have
const HOME_M = {Traps:'Back', 'Lower back':'Back', Forearms:'Biceps', Neck:'Shoulders', 'Inner thighs':'Quads', 'Outer hips':'Glutes'};   // where its sets count in a week
/* the ones from before, and the ones people make: worked out from how they are loaded */
const eqOf = e => ({bar:'bar', ez:'ez', smith:'smith', db:'db', plate:'plate', bw:'bw', assist:'mach'}[e.k] || (/Cable|Pulldown|Rope|Upright Row$|Straight-Arm|Face Pull/.test(e.n) ? 'cable' : 'mach'));
LIB_T.split('\n').forEach((line, i) => {
  const [a, cn, c] = line.split('|'), at = (L, k) => L[parseInt(c[k], 36)], had = a[0] === '=', p = at(LIB_P, 0), e = {n:had ? a.slice(1) : a, i, p, e:at(LIB_E, 1), k:at(LIB_K, 2), l:+c[3], t:c[4] === '-' ? '' : c[4], h:[...c.slice(5)].map(x => LIB_P[parseInt(x, 36)])};
  if (had) { const o = EX(e.n); if ((HOME_M[p] || p) !== o.m) { e.h = [p, ...e.h.filter(m => m !== o.m)]; e.p = o.m; } if (e.k !== o.k && o.k !== 'stack') e.e = eqOf(o); }   // ours say how you load them and where their sets count
  LX.set(e.n, e); if (!had) { e.m = HOME_M[p] || p; NAMES[e.n] ??= cn; LIB.push(e); }
});
const fact = e => LX.get(e.n) || {p:e.m, e:eqOf(e), l:0, t:'', h:e.s || []};
const libAll = () => { const have = new Set(exAll().map(e => e.n)); return [...exAll(), ...LIB.filter(e => !have.has(e.n))]; };
/* one from the library becomes yours when you use it */
const mine = n => { const e = LX.get(n); if (e?.m && !exAll().some(x => x.n === n)) S.custom = [...S.custom, {n, m:e.m, k:e.k}]; return n; };
/* before the library was here, bringing in workouts from another app guessed from the name how an exercise is loaded. Where the library knows it, the guess goes */
const unguess = () => { S.custom = S.custom.map(e => { const l = LX.get(e.n); return l?.m && [0, 1].some(o => { const g = guessEx(e.n, o); return g.k === e.k && g.m === e.m; }) ? {n:e.n, m:l.m, k:l.k} : e; }); };

/* body parts, in the order of the cards. The picture: which side, and the part of it to show */
const PARTS = {Chest:['f',172,250,380], Back:['b',172,230,380], Shoulders:['f',142,190,440], 'Rear delts':['b',142,190,440], Biceps:['f',60,300,330], Triceps:['b',60,300,330], Abs:['f',192,430,340], 'Lower back':['b',192,430,340], Quads:['f',182,700,360], Hamstrings:['b',182,740,360], Glutes:['b',182,580,360], 'Inner thighs':['f',202,660,320], Calves:['b',182,960,360], Forearms:['f',20,470,330], Neck:['f',232,110,260], Cardio:null};
const partOf = f => f.t === 'c' ? 'Cardio' : {Traps:'Back', 'Outer hips':'Glutes'}[f.p] || f.p;
const GEAR = {bar:['Barbell','bar','ez'], db:['Dumbbells','db'], kb:['Kettlebell','kb'], cable:['Cable','cable'], mach:['Machine','mach','plate','smith'], bw:['Bodyweight','bw'], band:['Band','band'], ball:['Ball','ball'], other:['Other gear','other','roll'], s:['Stretch']};
const gearOf = f => f.t === 's' ? 's' : Object.keys(GEAR).find(k => GEAR[k].includes(f.e, 1));
const EQN = {bar:'Barbell', ez:'EZ bar', smith:'Smith machine', db:'Dumbbells', kb:'Kettlebell', cable:'Cable', mach:'Machine', plate:'Plate-loaded', bw:'Bodyweight', band:'Band', ball:'Ball', roll:'Foam roller', other:'Other gear'}, LEVEL = ['', 'Easy to learn', 'Takes some practice', 'Hard'];
Object.assign(IC, {
  lib:'<rect x="4" y="4.500" width="4.600" height="15" rx="1.500"/><rect x="8.600" y="4.500" width="4.600" height="15" rx="1.500"/><path d="M15 6.400l3-.8a1 1 0 0 1 1.200.7l2.700 10.600a1 1 0 0 1-.7 1.200l-3 .8z"/>', find:'<circle cx="10.800" cy="10.800" r="6.300"/><path d="M15.500 15.500l4.500 4.500"/>', info:'<circle cx="12" cy="12" r="8.700"/><path d="M12 11.200v5"/><path d="M12 7.700v.1" stroke-width="2.600"/>',
  kb:'<path d="M8.800 10.200C7.600 7 8.700 4 12 4s4.400 3 3.200 6.200"/><circle cx="12" cy="14.800" r="5.500"/>', cable:'<path d="M12 3.500v4.700"/><path d="M11.200 8.200L6 16.800h12L12.800 8.200z"/><path d="M7.500 19.800h9" stroke-width="3"/>', band:'<path d="M5 7.500c0-3.300 14-3.300 14 0S5 13 5 16.500s14 3.300 14 0"/>', ball:'<circle cx="12" cy="12" r="8.300"/><path d="M5.600 6.800c3.600 2.800 3.600 7.600 0 10.400M18.400 6.800c-3.600 2.800-3.600 7.600 0 10.400"/>',
  reach:'<circle cx="6.800" cy="6" r="2.100"/><path d="M6.800 10v5.500H18M7 10.500l5.500 2.600 5-1.800M4.500 19.500h15"/>', heart:'<path d="M12 19.300S5 15 5 9.900A3.800 3.800 0 0 1 12 7.800a3.800 3.800 0 0 1 7 2.100c0 5.100-7 9.400-7 9.400z"/>'
});
const gearIc = f => ic(f.t === 'c' ? 'heart' : f.t === 's' ? 'reach' : {ez:'bar', smith:'bar', plate:'plate', mach:'stack', roll:'reach', other:'plate'}[f.e] || f.e);

/* the figure is drawn once, and each picture colours it its own way */
const mk = m => '--m' + LIB_P.indexOf(m);
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(BMAP).map(([s, M]) => `<symbol id="bm-${s}" viewBox="${s === 'f' ? 0 : 724} 0 724 1448">${Object.entries(M).map(([m, d]) => `<path d="${d}" style="fill:${m === 'base' ? 'var(--b0)' : m === 'hair' ? 'var(--b1)' : `var(${mk(m)},var(--b2))`}"/>`).join('')}</symbol>`).join('')}</svg>`);
/* some muscles can only be shown by their neighbour */
const SHOW = {'Outer hips':['Glutes'], Shoulders:['Shoulders'], 'Rear delts':['Rear delts']};
const tint = (main, help = []) => { const c = m => `var(--dc,var(--z-${zoneM(m)}))`, all = L => L.flatMap(m => SHOW[m] || [m]); return [...all(help).map(m => `${mk(m)}:color-mix(in srgb,${c(m)} 42%,var(--b2))`), ...all(main).map(m => `${mk(m)}:${c(m)}`)].join(';'); };
const bodyPic = (side, box, main, help, extra = '') => `<svg viewBox="${box}" aria-hidden="true" ${extra}><use href="#bm-${side}" width="724" height="1448" style="${tint(main, help)}"/></svg>`;
const partPic = g => { const c = PARTS[g]; return c ? bodyPic(c[0], `${c[1]} ${c[2]} ${c[3]} ${c[3]}`, g === 'Back' ? ['Back','Traps'] : [g]) : `<svg viewBox="0 0 24 24" aria-hidden="true" class="hb">${IC.heart}</svg>`; };
const twoSides = f => { const pic = (side, on) => `<div>${bodyPic(side, '96 60 532 1330', [])}${bodyPic(side, '96 60 532 1330', [f.p], f.h, `class="glow" data-lit="${side}" data-v="${on}"`)}</div>`; return `<div class="duo">${pic('f', f.i ?? f.p)}${pic('b', f.i ?? f.p)}</div>`; };

/* ---------- finding ---------- */
let LV = {q:'', g:'', k:'', y:0, from:''};   // the library page: what was typed, the body part and the equipment you are looking at
const LMAX = 150;
/* what you do most comes first, then the common ones, then the rest from easy to hard. Stretches are last */
const libFind = (q, g, k) => { let L = q ? searchEx(q, libAll()) : libAll().map((e, i) => ({e, i, f:fact(e), u:usage(e.n)})).sort((a, b) => b.u - a.u || !!a.e.i - !!b.e.i || (a.f.t === 's') - (b.f.t === 's') || (a.e.i ? a.f.l - b.f.l : 0) || a.i - b.i).map(x => x.e); if (g) L = L.filter(e => partOf(fact(e)) === g || (q && fact(e).h.includes(g))); return {all:L, L:k ? L.filter(e => gearOf(fact(e)) === k) : L}; };
const gearChips = (a, all, k) => { const n = {}; all.forEach(e => { const g = gearOf(fact(e)); n[g] = (n[g] || 0) + 1; }); const L = Object.keys(GEAR).filter(g => n[g]); return L.length < 2 ? '' : `<div class="chips scroll" data-keep="${a}" data-ind="${a}">${btn(a, a === 'pkK' ? tx`Any equipment` : tx`All`, {k:''}, 'chip' + (k ? '' : ' on'))}${L.map(g => btn(a, say(GEAR[g][0]), {k:g}, 'chip' + (k === g ? ' on' : ''))).join('')}</div>`; };
const exLine = (e, g) => { const f = fact(e), t = rec(e.n).top, w = say(EQN[f.e]), kind = f.t === 's' ? say('Stretch') : w; return t ? tx`${g ? kind : say(partOf(f))}, best ${esc(setOf(e.n, t))}` : g ? comma(kind, f.l ? say(LEVEL[f.l]) : '') : comma(say(partOf(f)), kind); };
const exRows = (L, g, a, info) => L.slice(0, LMAX).map((e, i) => { const f = fact(e), b = `${movePic(e.n)}<span class="tx"><b>${esc(say(e.n))}</b><small>${exLine(e, g)}</small></span>`, row = i < 14 ? ` data-row="ex:${esc(e.n)}"` : ''; return info ? `<div class="rw lx"${row}>${btn(a, b, {n:e.n}, 'pkb')}${btn('pkInfo', ic('info'), {n:e.n}, 'inf', tx`How to do ${say(e.n)}`)}</div>` : `<button type="button" class="rw lx" data-a="${a}" data-n="${esc(e.n)}"${row}>${b}${ic('chev')}</button>`; }).join('');
const exList = (R, g, a, info) => R.L.length ? group(exRows(R.L, g, a, info), 'exs') + (R.L.length > LMAX ? `<p class="note mid">${tx`${R.L.length - LMAX} more. Type a name or choose a body part to narrow it down.`}</p>` : '') : `<p class="lead">${a === 'exl' ? tx`Nothing matches. Try another name, a muscle or a piece of equipment.` : tx`Nothing matches. You can add it below.`}</p>`;
const findBox = (id, v) => `<label class="srch">${ic('find')}<input id="${id}" type="search" placeholder="${tx`Name, muscle or equipment`}" aria-label="${tx`Search exercises`}" value="${esc(v)}" autocomplete="off" autocorrect="off" enterkeyhint="search"></label>`;

/* ---------- the page ---------- */
const libGrid = () => { const n = {}, from = LV.from; LV.from = ''; libAll().forEach(e => { const g = partOf(fact(e)); n[g] = (n[g] || 0) + 1; }); return `<div class="parts">${Object.keys(PARTS).map(g => btn('libG', `<b>${say(g)}</b><small>${n[g]}</small><span class="art"${from === g ? ' style="view-transition-name:hero"' : ''}>${partPic(g)}</span>`, {g, z:zoneM(g)}, 'blk part', tx`${say(g)}, ${n[g]} exercises`)).join('')}</div>${btn('exNew', tx`An exercise of your own`, {}, 'ghost wide')}`; };
const libBody = () => LV.q.trim() ? exList(libFind(LV.q, '', ''), '', 'exl') : libGrid();
const library = () => { askSteps();
  if (!LV.g) return `${head(tx`Exercises`)}${findBox('libq', LV.q)}<div id="libr">${libBody()}</div>`;
  const R = libFind('', LV.g, ''), L = LV.k ? R.all.filter(e => gearOf(fact(e)) === LV.k) : R.all;
  return `<div class="tb pgb lb">${btn('libG', ic('back'), {g:''}, 'glass rnd', tx`Back`)}</div><header class="blk lhead" data-z="${zoneM(LV.g)}"><div><h1>${say(LV.g)}</h1><p class="sub">${tx`${L.length} exercises`}</p></div><span class="art" style="view-transition-name:hero">${partPic(LV.g)}</span></header>${gearChips('libK', R.all, LV.k)}${exList({L}, LV.g, 'exl')}`; };
pages.lib = library;

/* ---------- one exercise ---------- */
const HOWTO = {}; let stepsAsked = {};
const askSteps = () => { const l = zh() ? 'zh' : 'en'; if (HOWTO[l] || stepsAsked[l]) return; stepsAsked[l] = 1; const s = document.createElement('script'); s.src = `steps-${l}.js`; s.onload = () => { if (sheetFn) redrawLater(); }; s.onerror = () => { s.remove(); stepsAsked[l] = 2; if (sheetFn) redrawLater(); }; document.head.append(s); };
/* what it trains and how to do it. In front for one you haven't done yet, and after your own records for the others */
const howTo = n => { const e = LX.get(n) || EX(n), f = fact(EX(n)), T = HOWTO[zh() ? 'zh' : 'en'], own = moveSay(n), fig = moveB(n), L = own ?? (f.i == null ? null : T ? T[f.i] : 0); if (L === 0 && own === null) askSteps(); const cn = zh() && say(n) !== n ? n : '';
  return `<section class="hw${fig ? ' mv' : ''}">${cn ? `<p class="note en">${esc(cn)}</p>` : ''}${fig || twoSides(f)}<dl class="lg"><div><dt><i></i>${tx`Main muscle`}</dt><dd>${say(f.p)}</dd></div>${f.h.length ? `<div><dt><i class="h"></i>${tx`Also works`}</dt><dd>${list(f.h.map(m => say(m)))}</dd></div>` : ''}<div><dt>${tx`Equipment`}</dt><dd>${say(EQN[f.e])}</dd></div>${f.l ? `<div><dt>${tx`Level`}</dt><dd>${say(LEVEL[f.l])}</dd></div>` : ''}</dl>${L === null ? '' : `<h3>${tx`How to do it`}</h3>${L ? `<ol class="stl" data-swap="stl" data-on="${zh()}">${L.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : stepsAsked[zh() ? 'zh' : 'en'] === 2 ? `<p class="note">${tx`The steps couldn’t be loaded.`}</p>${btn('stepsTry', tx`Try again`, {}, 'chip')}` : '<div class="skel"><i></i><i></i><i></i></div>'}`}</section>`; };
A.stepsTry = () => { stepsAsked = {}; };
/* from the picker: read about it, then take it or go back to the list */
const infoSheet = n => Object.assign(() => `<h2>${esc(say(n))}</h2>${howTo(n)}<div class="stick">${btn('pick', tx`Use this exercise`, {n}, 'main')}</div>`, {back:1, out:1, z:zoneEx(n)});
A.exHow = x => { if (inSes()) gdDid('look'); sheet(Object.assign(() => `<h2>${esc(say(x.n))}</h2>${howTo(x.n)}`, {back:sheetFn ? 1 : 0, to:sheetFn, z:zoneEx(x.n)})); };
/* from the library: put it in your plan */
const inDays = n => P().days.filter(d => d.items.some(i => i.ex === n)).map(d => esc(dayN(d).t));
const addSheet = n => Object.assign(() => `<h2>${tx`Add to which day?`}</h2><p class="sub">${esc(say(n))}</p>${S.ses ? `<h3>${tx`Now`}</h3>${group(btn('libPut', `<span class="tx"><b>${tx`This workout`}</b><small>${tx`Only this time`}</small></span>${ic('plus')}`, {n, d:-1}, 'rw'))}` : ''}<h3>${tx`Your plan`}</h3>${P().days.length ? group(P().days.map((d, i) => { const {t:a, s:b} = dayN(d), on = d.items.some(x => x.ex === n); return dis(on, btn('libPut', `<span class="tx"><b>${esc(a)}</b><small>${on ? tx`Already in it` : esc(b || dayWhat(d))}</small></span>${ic(on ? 'ok' : 'plus')}`, {n, d:i}, 'rw')); }).join('')) : `<p class="lead">${tx`Add a training day in your plan first.`}</p>`}`, {back:1, out:1, z:zoneEx(n)});
Object.assign(A, {
  lib() { LV = {q:'', g:'', k:'', y:0, from:''}; A.page({p:'lib'}); },
  libG(x) { if (x.g) { LV.y = scrollY; const e = document.querySelector(`.part[data-g="${x.g}"] .art`); if (e) e.style.viewTransitionName = 'hero'; toTop(); } else { LV.from = LV.g; toTop(LV.y); } LV.g = x.g; LV.k = ''; },
  libK(x) { LV.k = x.k; }, exl(x) { sheet(exSheet(x.n)); },
  libAdd(x) { const back = sheetFn, s = addSheet(x.n); s.to = back; sheet(s); },
  libPut(x) { const was = S.custom, n = mine(x.n), d = P().days[+x.d], drop = was === S.custom ? () => {} : () => { if (!named().has(n)) S.custom = S.custom.filter(e => e.n !== n); }; if (+x.d < 0) { const it0 = {...sesItem(newItem(n)), add:1}, own = S.ses.own; S.ses.own = 1; S.ses.items.push(it0); undoable(tx`Added to this workout`, () => { const i = S.ses?.items.indexOf(it0) ?? -1; if (i < 0 || it0.sets.some(z => z.done)) return; S.ses.items.splice(i, 1); S.ses.cur = Math.min(S.ses.cur, Math.max(0, S.ses.items.length - 1)); if (!S.ses.items.length) S.ses.own = own; drop(); }); }
    else { const o = newItem(n); d.items.push(o); undoable(tx`Added to ${dayN(d).t}`, () => { const i = d.items.indexOf(o); if (i >= 0) d.items.splice(i, 1); drop(); }); } feel('done'); sheetFn = null; },
  pkInfo(x) { document.activeElement?.blur(); PK.top = $('#sheetin').scrollTop; PK.at = sheetFn; sheet(infoSheet(x.n)); }, pkK(x) { PK.k = x.k; },
  shBack() { sheetGo = -1; if (sheetFn === pickSheet) { if (PK.sw && !PK.adding) return sheet(swapSheet); PK.adding = 0; pickSheet.back = PK.sw ? 1 : 0; return; } const to = sheetFn.to || PK?.at || pickSheet; sheet(to); if (PK && to === PK.at) sheetTop = PK.top || 0; }
});

/* ---------- one you made yourself: a new name, another body part, or gone ---------- */
Object.assign(ZH, {'Rename, change or delete':'改名、改部位、删除', 'Change this exercise':'改这个动作', 'Your workouts, plans and notes go along with the new name.':'换了名字，记录、计划和备注都跟着走。', 'It is in your plans or workouts, so it can’t be deleted. To move all of it to another exercise, type that one’s name here.':'计划或训练记录里用着它，所以不能删。想把记录并到别的动作，把名字改成那个动作就行。',
  'You already have {}':'已经有「{}」了', 'Put everything from {} under {}? Workouts and plans of the two can’t be told apart afterwards.':'把「{}」的记录和计划都并到「{}」名下吗？并完就分不出原来是哪一个了。', '{} was logged as {}, {} as {}. The numbers stay as you typed them.':'「{}」记的是{}，「{}」记的是{}，数字照你当时填的带过去。', 'Put them together':'并过去', 'Use another name':'换个名字', '{} is now part of {}':'「{}」并到「{}」了', 'Exercise changed':'动作改好了', '{}, best {}':'{}，最好 {}'});
const isOwn = n => !LX.get(n) && S.custom.some(e => e.n === n);
const ownRow = n => isOwn(n) ? btn('oe', `<span class="tx"><b>${tx`Rename, change or delete`}</b></span>${ic('chev')}`, {n}, 'rw') : '';
let OE = null;   // the one being changed, and what is in the fields
const oeSheet = () => { const used = named().has(OE.n); return `<h2>${tx`Change this exercise`}</h2>${exForm('oe', OE.name, OE.m, OE.k)}${btn('oeSave', tx`Save`, {}, 'main')}<p class="note">${used ? tx`Your workouts, plans and notes go along with the new name.` : ''}</p>${used ? `<p class="note">${tx`It is in your plans or workouts, so it can’t be deleted. To move all of it to another exercise, type that one’s name here.`}</p>` : btn('oeDel', tx`Delete`, {}, 'ghost bad wide')}`; };
const oeJoin = b => () => { const k = n => low(say(KINDS[EX(n).k])); return `<h2>${tx`You already have ${esc(say(b))}`}</h2><p class="lead">${tx`Put everything from ${esc(OE.n)} under ${esc(say(b))}? Workouts and plans of the two can’t be told apart afterwards.`}</p>${EX(OE.n).k === EX(b).k ? '' : `<p class="note">${tx`${esc(OE.n)} was logged as ${k(OE.n)}, ${esc(say(b))} as ${k(b)}. The numbers stay as you typed them.`}</p>`}${btn('oeJoin', tx`Put them together`, {n:b}, 'main')}${btn('shBack', tx`Use another name`, {}, 'quiet')}`; };
const PEREX = ['notes','rests','steps','bars','aim','timed'];   // what you can set for one exercise
/* every place an exercise is written down by its name. Where b has a setting already, that one stays */
function renameEx(a, b) {
  const moved = new Set(), was = new Set(), f = x => { if (x.ex === a) { x.ex = b; moved.add(x); } if (x.was === a) { x.was = b; was.add(x); } if (x.was === x.ex) delete x.was; if (x.from === a) x.from = b; };
  S.programs.forEach(p => p.days.forEach(d => { d.items.forEach(f); d.items.filter(i => moved.has(i)).reverse().forEach(y => { const L = d.items, x = L.find(i => i.ex === b && !moved.has(i) && i.sets + y.sets <= 10); if (!x) return; const i = L.indexOf(x), j = L.indexOf(y); x.sets += y.sets; if (j < i) L[j] = x; L.splice(Math.max(i, j), 1); }); }));
  S.logs.forEach(l => [...l.sets, ...(l.warm || [])].forEach(f)); [...(S.ses?.items || []), ...(S.ses?.warm || [])].forEach(f); if (S.ui.chg) { S.ui.chg.L.forEach(f); S.ui.chg.L = S.ui.chg.L.filter(x => x.from !== x.ex); }
  PEREX.forEach(k => { if (!Object.hasOwn(S[k], a)) return; const {[a]:v, ...L} = S[k]; S[k] = {...L, [b]:L[b] ?? v}; });
  S.home = [...new Set(S.home.map(k => ['lift:', 'tile:lift:'].find(p => k === p + a)?.concat(b) || k))]; if (S.ui.tr === a) S.ui.tr = b;
  return {moved, was};
}
/* asWas leaves the open workout alone. This puts its exercises back too, as they were, or when you did something in it since, with pre (before the rest goes back) and post (after) */
const asWasSes = (step, more, pre = () => {}, post = () => {}) => { const s = S.ses, sum = () => JSON.stringify([S.ses.items, S.ses.warm]), was = s && clone({items:s.items, ...(s.warm ? {warm:s.warm} : {})}), back = asWas(step, more), then = s && sum();
  return () => { const on = s && S.ses?.at === s.at, same = on && sum() === then; if (same) Object.assign(S.ses, was); else if (on) pre(); back(); if (on && !same) post(); }; };
/* n: what it is called from now on. e: its body part and equipment, or nothing when it goes into one that is there already */
function oePut(n, e) {
  const a = OE.n, to = OE.to, chg = S.ui.chg && clone(S.ui.chg), tr = S.ui.tr, u = tUnit(a), used = named().has(a), unAi = n === a ? () => {} : aiNamed(a, n, !e); let moved = new Set(), was = new Set();
  const back = asWasSes(() => {
    if (e && n !== a && S.timed[n]) { const {[n]:_, ...L} = S.timed; S.timed = L; }
    if (e) S.custom = S.custom.map(x => x.n === a ? {n, ...e} : x); else { if (S.timed[a]) { const {[a]:_, ...L} = S.timed; S.timed = L; } S.custom = S.custom.filter(x => x.n !== a); mine(n); }
    if (n !== a) ({moved, was} = renameEx(a, n)); dirtyRec(); if (tUnit(n) === u) return; if (e && used) { S.timed = {...S.timed, [n]:{0:'r', 1:'s', 60:'m'}[u]}; dirtyRec(); return; }   // only the name is new: it stays counted the way it was
    recount(i => i.ex === n && moved.has(i)); S.ui.chg?.L.forEach(x => { if (moved.has(x) && x.ex === n) [x.lo, x.hi] = range(n); });
  }, ['custom','home',...PEREX], () => { moved.forEach(x => { if (x.ex === n) x.ex = a; }); was.forEach(x => { x.was = a; }); });
  sheetGo = -1; OE = null; const now = Object.assign(exSheet(n), to?.to ? {back:1, to:to.to} : {}); sheet(now);
  undoable(e ? tx`Exercise changed` : tx`${a} is now part of ${say(n)}`, () => { back(); unAi(); if (chg && S.ui.chg?.log === chg.log) S.ui.chg = chg; if (S.ui.tr === n) S.ui.tr = tr; if (sheetFn === now) sheet(to || exSheet(a)); });
}
Object.assign(A, {
  oe(x) { const e = EX(x.n); OE = {n:e.n, name:e.n, m:e.m, k:e.k, to:sheetFn}; sheet(Object.assign(oeSheet, {back:1, to:sheetFn, out:1})); },
  oeSave() { const n = ($('[data-c=oeName]').value || '').trim().slice(0, 60); if (!n) return toast(tx`Give it a name`); OE.name = n; const had = exNamed(n); document.activeElement?.blur(); if (had && had.n !== OE.n) return sheet(Object.assign(oeJoin(had.n), {back:1, to:oeSheet, out:1})); if (n === OE.n && OE.m === EX(n).m && OE.k === EX(n).k) { A.shBack(); return; } oePut(n, {m:OE.m, k:OE.k}); },
  oeJoin(x) { oePut(x.n); },
  oeDel() { const n = OE.n; if (named().has(n)) return; sheetGo = -1; sheetFn = null; OE = null; undoable(tx`Deleted`, asWas(() => { S.custom = S.custom.filter(e => e.n !== n); PEREX.forEach(k => { const {[n]:_, ...L} = S[k]; S[k] = L; }); if (S.ui.tr === n) S.ui.tr = ''; S.home = S.home.filter(k => k !== 'lift:' + n && k !== 'tile:lift:' + n); dirtyRec(); }, ['custom','home',...PEREX])); }
});
Object.assign(C, {oeName(v) { OE.name = v; }, oeM(v) { OE.m = v; }, oeK(v) { OE.k = v; }});
