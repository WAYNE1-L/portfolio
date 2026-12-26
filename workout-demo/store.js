/* Saving. Everything lives on this phone (localStorage), as small documents: settings/<name>, programs/<id>, workouts/<id>, foods/<id>, meals/<date>, state/session.
   Stored data is checked before use, whoever wrote it. */
const LSK = 'workout-log-1', SET = ['unit','len','active','next','ok','custom','rest','bell','loud','bars','before','lang','theme','tint','mono','aim','steps','notes','rests','timed','home','bar','me','combos'], COLS = ['settings','programs','workouts','foods','meals','state'];
let lsOK = true, lastSaved = '', booted = false;   // booted: what was saved has been read. Until then nothing is written, or a page that only half loaded would wipe the log
const plain = v => JSON.parse(JSON.stringify(v));
function docsOf() {
  const d = {}; SET.forEach(k => d['settings/' + k] = {v:S[k]});
  S.programs.forEach(p => d['programs/' + p.id] = {name:p.name, days:p.days, at:p.at || 0});
  S.logs.forEach(l => d['workouts/' + l.id] = {d:l.d, ...(l.at ? {at:l.at} : {}), ...(l.at0 ? {at0:l.at0} : {}), ...(l.end ? {end:l.end} : {}), day:l.day, note:l.note || '', ...(l.warm?.length ? {warm:l.warm} : {}), ...(l.src ? {src:l.src} : {}), sets:l.sets});
  S.foods.forEach(({id, ...f}) => d['foods/' + id] = f); Object.entries(S.meals).forEach(([day, L]) => { if (L.length) d['meals/' + day] = {L}; });
  d['state/session'] = S.ses?.try ? {ses:null, restEnd:0} : {ses:S.ses, restEnd:S.restEnd}; return d;   // practice is never kept
}
const N = (v, a, b, def = a) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : def, T = (v, n = 120) => String(v ?? '').slice(0, n), arr = v => Array.isArray(v) ? v : [], objs = v => arr(v).filter(x => x && typeof x === 'object');
const cItem = i => ({ex:T(i?.ex), sets:N(i?.sets,1,12), lo:N(i?.lo,1,100), hi:N(i?.hi,1,100)});
const cK = s => ['back','light'].includes(s?.k) ? {k:s.k, rw:N(s.rw,0,5000)} : {};   // a lighter set, and the weight to go back to
const cSet = s => ({...(s?.ex ? {ex:T(s.ex)} : {}), w:N(s?.w,0,5000), r:s?.t > 0 ? 1 : N(s?.r,0,500), x:N(s?.x,0,50), ...(s?.t > 0 ? {t:N(s.t,1,86400)} : {}), ...(s?.run > 0 ? {run:N(s.run,1,1e14)} : {}), ...(s?.tw != null ? {tw:N(s.tw,0,5000)} : {}), ...(s?.lo != null ? {lo:N(s.lo,1,100)} : {}), ...(s?.rt ? {rt:N(s.rt,0,3600)} : {}), ...(s?.up ? {up:1} : {}), ...(s?.b ? {b:{w:N(s.b.w,0,5000), tw:N(s.b.tw,0,5000), r:N(s.b.r,1,500), ...(s.b.lo ? {lo:N(s.b.lo,1,100)} : {})}} : {}), ...cK(s), ...(s && 'done' in s ? {done:s.done ? 1 : 0} : {}), pr: s?.pr && typeof s.pr === 'object' ? {t:T(s.pr.t), s:T(s.pr.s)} : T(s?.pr)});
const cWarm = L => { const W = objs(L).map(z => ({...(z?.ex ? {ex:T(z.ex)} : {}), w:N(z?.w,0,5000), r:z.t > 0 ? 1 : N(z?.r,1,500), ...(z.t > 0 ? {t:N(z.t,1,86400)} : {}), ...('done' in z ? {done:z.done ? 1 : 0} : {})})); return W.length ? {warm:W} : {}; };   // sets to get ready with, apart from the real ones
const cBody = L => [...new Map(arr(L).filter(b => Array.isArray(b) && /^\d{8}$/.test(b[0]) && BM[b[1]] && +b[2] > 0 && Number.isFinite(+b[2])).map(b => [b[0] + b[1], [String(b[0]), b[1], +b[2], ...(b[3] ? [1] : [])]])).values()];   // one a day of each: the last, as in a backup
/* kcal, protein, carbs, fat. A number nobody knows stays null: it is not zero */
const numOr = x => typeof x === 'number' || typeof x === 'string' && x.trim() ? Number.isFinite(+x) ? +x : null : null;
const cV = v => [0,1,2,3].map(i => { const x = numOr(arr(v)[i]); return x == null ? null : r1(N(x,0,1e5)); });
const cFood = f => ({n:T(f.n,80) || 'Food', u:['ml','x'].includes(f.u) ? f.u : 'g', per:N(f.per,.01,5000,100), v:cV(f.v), ...(+f.sv > 0 ? {sv:N(f.sv,.01,5000)} : {}), ...(+f.pk > 0 ? {pk:N(f.pk,.01,5000)} : {}), ...(/^\d{8,14}$/.test(f.b) ? {b:String(f.b)} : {}), by:['off','usda','tw','est','ai'].includes(f.by) ? f.by : 'me', ...(f.gone ? {gone:1} : {})});
/* two things can't have the same time: it is what tells them apart. The second one moves by a bit of a millisecond, so it never lands on another */
const cMeals = (L, had = new Map()) => objs(L).filter(e => +e.at > 0 && +e.q > 0 && /^[\w-]{1,80}$/.test(e.f || '')).map(e => { const t = N(e.at,0,1e14), k = had.get(t) || 0; had.set(t, k + 1); return {at:t + k / 4096, f:e.f, q:N(e.q,.01,5000), u:['ml','x'].includes(e.u) ? e.u : 'g', v:cV(e.v), ...(e.g ? {g:1} : {})}; });
/* a few foods kept as one meal (eat.js) */
const cCombos = v => { const had = new Set(); return objs(v).filter(c => /^[\w-]{1,40}$/.test(c.id || '') && !had.has(c.id) && had.add(c.id)).map(c => ({id:c.id, n:T(c.n,40) || 'Meal', s:N(c.s,-1,5), L:arr(c.L).filter(x => Array.isArray(x) && /^[\w-]{1,80}$/.test(x[0] || '') && +x[1] > 0).map(x => [String(x[0]), N(x[1],.01,5000), ...(['g','ml','x'].includes(x[2]) ? [x[2]] : [])])})).filter(c => c.L.length); };
/* what the assistant knows about you: [answer, the day you gave it] */
const MEK = {goal:['grow','cut','keep','strong'], eating:['more','same','less','unsure'], level:['new','some','years'], minutes:0, equipment:0, limits:0, sit:['all day','half the day','little'], posture:0, want:['back','chest','shoulders','arms','glutes and legs','abs']};
const cMe = v => Object.fromEntries(Object.entries(MEK).flatMap(([k, L]) => { const [x, d] = arr(v?.[k]).map(y => ['string','number'].includes(typeof y) ? String(y) : ''), t = k === 'minutes' ? String(Math.round(N(x, 0, 240))) : T(x, 200).trim(); return t && t !== '0' && (!L || L.includes(t)) && /^\d{8}$/.test(d) && ymd(toDate(d)) === d ? [[k, [t, d]]] : []; }));
const cSesItem = i => ({ex:T(i?.ex), lo:N(i?.lo,1,100), hi:N(i?.hi,1,100), why:T(i?.why,200), ...cK(i), ...(i?.was ? {was:T(i.was)} : {}), ...(i?.add ? {add:1} : {}), ...(N(i?.cut,0,100) ? {cut:N(i.cut,0,100)} : {}), ...(i?.two ? {two:1} : {}), ...cWarm(i?.warm), ...(i?.alt ? {alt:{w:N(i.alt.w,0,5000), r:N(i.alt.r,1,100)}} : {}), ...(i?.hand ? {hand:1} : {}), sets:objs(i?.sets).map(cSet)});   // an exercise of the open workout
function clean(path, d) {
  const [c, id] = path.split('/'); if (!COLS.includes(c) || !/^[\w-]{1,80}$/.test(id || '') || !d || typeof d !== 'object') return null;
  if (c === 'programs') return !Array.isArray(d.days) ? null : {name:T(d.name) || 'Program', at:N(d.at,0,1e14), days:arr(d.days).map(x => ({name:T(x?.name) || 'Day', wd:x?.wd == null ? null : N(x.wd,0,6), items:arr(x?.items).map(cItem)}))};
  if (c === 'workouts') return /^\d{8}$/.test(d.d) ? {d:String(d.d), ...(d.at ? {at:N(d.at,0,1e14)} : {}), ...(d.at0 ? {at0:N(d.at0,0,1e14)} : {}), ...(d.end ? {end:N(d.end,0,1e14)} : {}), day:T(d.day), note:T(d.note,1000), ...cWarm(objs(d.warm).filter(z => z.ex)), ...(d.src ? {src:T(d.src, 20)} : {}), sets:objs(d.sets).map(cSet).filter(s => s.ex)} : null;
  if (c === 'foods') return cFood(d);
  if (c === 'meals') return /^\d{8}$/.test(id) ? {L:cMeals(d.L)} : null;
  if (c === 'state') { const s = d.ses, all = arr(s?.items).map(cSesItem), items = all.filter(I => I.sets.length), at = e => items.indexOf(all[e]), L = s?.last, l = L && typeof L === 'object' && items[at(L.e)]?.sets[L.s]?.done ? {e:at(L.e), s:N(L.s,0,30)} : null; oneRun(items); return {restEnd:l ? N(d.restEnd,0,1e14) : 0, ses: s && typeof s === 'object' ? {prog:T(s.prog), pid:T(s.pid), di:N(s.di,-1,50), day:T(s.day), at:N(s.at,0,1e14), cur:Math.max(0, at(N(s.cur,0,Math.max(0, all.length - 1)))), sel:s.sel == null || at(s.cur) < 0 ? null : N(s.sel,0,30), last:l, note:T(s.note,1000), own:s.own ?? (s.di < 0 && items.length) ? 1 : 0, demo:s.demo ? 1 : 0, ...(s.t ? {t:N(s.t,0,1e14)} : {}), ...(s.end ? {end:N(s.end,0,1e14)} : {}), ...cWarm(objs(s.warm).filter(z => z.ex)), ...(arr(s.got).length ? {got:arr(s.got).map(x => N(x,0,1e14)).slice(-30)} : {}), items} : null}; }
  const v = d.v, map = f => Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).map(([k,x]) => [T(k,200), f(x)]));
  const f = {unit:() => v === 'kg' ? 'kg' : 'lb', len:() => v === 'in' ? 'in' : 'cm', active:() => T(v), next:() => N(v,0,50), rest:() => N(v,0,600,120), rests:() => map(x => N(x,0,600,120)), timed:() => Object.fromEntries(Object.entries(map(x => ['r','s','m'].includes(x) ? x : '')).filter(([, x]) => x)), before:() => !!v, bell:() => ['two','off'].includes(v) ? v : 'ding', loud:() => !!v, lang:() => ['en','zh'].includes(v) ? v : '', theme:() => ['light','dark'].includes(v) ? v : '', mono:() => v === true, tint:() => typeof v === 'string' && /^#[\da-f]{6}$/i.test(v) ? v.toLowerCase() : '', ok:() => map(() => 1), bars:() => map(x => N(x,0,500)), aim:() => map(x => N(x,0,5000)), steps:() => Object.fromEntries(Object.entries(map(x => N(x,0,200))).filter(([, x]) => x)), notes:() => map(x => T(x,300)), me:() => cMe(v), combos:() => cCombos(v), bar:() => arr(v).slice(0,4).map(x => arr(x).slice(0,2).map(y => typeof y === 'string' ? T(y,12) : '')), home:() => arr(v).filter(x => typeof x === 'string').slice(0,300).map(x => T(x,130)), custom:() => arr(v).map(e => ({n:T(e?.n,60), m:MUSCLES.includes(e?.m) ? e.m : 'Chest', k:KINDS[e?.k] ? e.k : 'stack'})).filter(e => e.n)}[id];
  if (id === 'home' && !Array.isArray(v)) return null;   // damaged: the page you have now stays
  return f ? {v:f()} : null;
}
function apply(path, raw) {
  const d = clean(path, raw); if (!d) return false; const [c, id] = path.split('/');
  if (c === 'settings') S[id] = plain(d.v);
  if (c === 'state') { S.ses = plain(d.ses); S.restEnd = d.restEnd; }
  if (c === 'foods') { const i = S.foods.findIndex(f => f.id === id); if (i >= 0) S.foods[i] = {id, ...d}; else S.foods.push({id, ...d}); }
  if (c === 'meals') S.meals[id] = d.L;
  if (c === 'programs' || c === 'workouts') { const L = c === 'programs' ? S.programs : S.logs, i = L.findIndex(x => x.id === id);
    if (i >= 0) L[i] = {...plain(d), id}; else L.push({...plain(d), id});
    if (c === 'workouts') byDay(L); else L.sort((a,b) => (a.at||0) - (b.at||0)); }
  return true;
}
function save() { if (!booted) return; const j = JSON.stringify({docs:docsOf(), ui:S.ui}); if (j === lastSaved && lsOK) return; try { localStorage.setItem(LSK, j); lastSaved = j; lsOK = true; } catch (e) { lsOK = false; toast(statusText()); } }
const statusText = () => !lsOK ? tx`Not being saved. Save a backup in Settings before you close this.` : S.ui.demo ? tx`Sample data. Nothing here is yours yet.` : web('kept') || tx`Saved on this phone`;
function start() {
  let c = null; try { c = JSON.parse(localStorage.getItem(LSK)); } catch (e) { lsOK = false; }
  if (c?.docs) { Object.entries(c.docs).forEach(([p,d]) => apply(p, d)); if (c.ui && typeof c.ui === 'object') S.ui = c.ui; unguess(); if (!c.docs['settings/timed']) recount(oldCount); if (S.ui.hi === 4 || (S.ui.hi === 2 && S.ui.demo)) S.ui.hi = 1; if (S.ui.hi === 5) S.ui.hi = 0; }   // closed on a page that used to come after the first one, or on the practice set there was before
  if (!S.programs.length) S.programs = starters();
  S.ui.body = cBody(S.ui.body); if (S.ui.demo) ownLog();   // samples a version before 2026-12-24 put here. Only the demo of the web version has any now
  if (!c) { S.unit = homeUnit(); if (!web('fill')) S.ui.hi = web('first') || 1; if (window.webkit?.messageHandlers?.keep) S.ui.seek = 1; }
  S.ui.page = ''; booted = true; navigator.storage?.persist?.(); setLang(); dress(); native('theme', S.theme); draw(); if (forgot()) draw(); keepStart(); hkStart();
}
/* backup. Measurements are written as body/<date>, one document a day, the way the shared repository's app keeps them. Backups from before have them in a list */
const bodyDocs = () => { const d = {}; S.ui.body.forEach(([day, m, v, sample]) => { if (!sample) (d['body/' + day] ??= {m:{}}).m[m] = v; }); return d; };
const bodyIn = j => cBody([...arr(j.body), ...Object.entries(j.docs).filter(([p]) => p.startsWith('body/')).flatMap(([p, d]) => Object.entries(d?.m || {}).map(([m, v]) => [p.slice(5), m, v]))]);
const backup = () => JSON.stringify({app:'workout-log', v:3, made:new Date().toISOString(), docs:{...docsOf(), ...bodyDocs()}});
let kept = 0, opened = 0;   // the last backup: how many workouts were already here, and its unfinished one: 1 is back, 2 is back but may be one saved that day, -1 left out because another is open here
function restore(text) {        // adds what is in the file; what you logged here stays as it is now
  if (S.ses?.try) dropSes();
  let j; try { j = JSON.parse(text); } catch (e) { return -1; } if (j?.app !== 'workout-log' || !j.docs || typeof j.docs !== 'object') return -1;
  try { Object.entries(j.docs).forEach(([p, d]) => clean(p, d)); bodyIn(j); } catch (e) { return -1; }   // read all of it before changing anything
  let n = 0; const c = S.ui.chg, di = c?.di, me0 = S.me, back = asWas(() => { n = addAll(j); }, [...SET, 'foods', 'meals']), to = c?.di, me1 = S.me; undoable('', () => { const me = S.me, J = JSON.stringify; back(); S.me = cMe(Object.fromEntries(Object.keys(MEK).map(k => [k, J(me[k]) === J(me1[k]) ? me0[k] : me[k]]))); if (c?.di === to && di !== to) c.di = di; }); dirtyRec(); return n;
}
/* what you ate on a day that is also in the file: both lists, each thing once. A food you have here keeps your numbers */
function foodIn(p, d) {
  const [c, id] = p.split('/'), x = clean(p, d); if (!x) return 0; if (c === 'foods') return S.foods.some(f => f.id === id) ? 0 : +apply(p, d);
  const L = S.meals[id] || [], had = new Set(L.map(e => e.at)), more = x.L.filter(e => !had.has(e.at)); if (more.length) S.meals[id] = L.concat(more).sort((a, b) => a.at - b.at); return +!!more.length;
}
function addAll(j) {
  if (S.ui.demo) ownLog(); let n = 0, wrote; const here = new Set(S.logs.map(l => 'workouts/' + l.id)), own = S.custom, used = named(), unit = new Map([...used].map(n => [n, tUnit(n)])), days = o => S.programs.find(p => p.id === o.pid)?.days || [], key = d => d && JSON.stringify([d.name, d.items.map(i => [i.ex, i.sets, i.lo, i.hi])]), was = [S.ses, S.ui.chg].filter(o => o?.di >= 0).map(o => [o, key(days(o)[o.di])]); kept = opened = 0;
  reunit(() => Object.entries(j.docs).forEach(([p,d]) => { if (here.has(p)) kept++; else if (/^(foods|meals)\//.test(p)) n += foodIn(p, d); else if (p === 'settings/me') { const old = cMe(d?.v), L = Object.keys(old).filter(k => !S.me[k] || old[k][1] > S.me[k][1]); if (L.length) { S.me = {...S.me, ...Object.fromEntries(L.map(k => [k, old[k]]))}; n++; } } else if (p === 'settings/combos') { const L = cCombos(d?.v).filter(c => !S.combos.some(y => y.id === c.id)); if (L.length) { S.combos = [...S.combos, ...L]; n++; } } else if (p.startsWith('workouts/sample-')) { const l = {...clean(p, d), id:p.slice(9)}; if (!l.sets || !(wrote ||= wroteIn())(l)) return; const id = mineId(l, S.logs); if (!id) kept++; else if (apply('workouts/' + id, d)) n++; } else if (p !== 'state/session' && apply(p, d)) n++; }));
  const o = clean('state/session', j.docs['state/session'])?.ses;
  if (o && yours(o) && S.ses?.at !== o.at) {
    /* finished here after the backup was made? Workouts saved by older versions don't say when they started: then the day, the name, the note and every set done have to match, one for one */
    const set = z => z.ex + ' ' + z.w + ' ' + z.r + ' ' + (z.t || ''), did = o.items.flatMap(i => i.sets.filter(z => z.done).map(z => set({...z, ex:i.ex}))), all = l => { const has = l.sets.map(set); return did.every(q => { const i = has.indexOf(q); return i >= 0 && has.splice(i, 1); }); }, old = S.logs.filter(l => !l.at && l.d === ymd(new Date(o.at)) && l.day === o.day && !j.docs['workouts/' + l.id]);
    if (S.logs.some(l => l.at && (l.at0 || l.at) === o.at) || (did.length && [...old, ...S.logs.filter(l => l.at && !l.at0 && l.day === o.day && !((l.at - o.at) % 36e5))].some(l => (l.note || '').includes(o.note) && all(l)))) kept++;   // whole hours apart: the day was changed here, before that kept when it really was (at0)
    else if (S.ses) opened = -1; else { apply('state/session', j.docs['state/session']); S.ui.away = 1; opened = old.length ? 2 : 1; n++; }
  }
  const stay = own.filter(o => used.has(o.n) || !S.custom.some(e => e.n === o.n)); S.custom = [...stay, ...S.custom.filter(e => !stay.some(o => o.n === e.n))]; unguess(); named().forEach(mine); dirtyRec(); recount(i => unit.has(i.ex) && unit.get(i.ex) !== tUnit(i.ex), S.programs.filter(p => !j.docs['programs/' + p.id]), opened > 0 ? null : S.ses); if (!j.docs['settings/timed']) recount(oldCount, S.programs.filter(p => j.docs['programs/' + p.id]), opened > 0 ? S.ses : null);   // the ones you use here stay as they are, the file adds the rest
  const has = new Set(S.ui.body.map(b => b[0] + b[1])); S.ui.body = S.ui.body.concat(bodyIn(j).filter(b => !has.has(b[0] + b[1]) && has.add(b[0] + b[1]))).sort((a,b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  if (S.ses) S.ses.demo = 0;
  /* the days may be in another order now: the day that is still the same, or else the only one with that name. Several with that name: no telling which, so it belongs to none. One that came from no day, or whose day was deleted, stays that way */
  was.forEach(([o, k]) => { const D = days(o), at = f => D.flatMap((d, i) => f(d) ? [i] : []), same = at(d => key(d) === k), L = at(d => d.name === o.day); if (!same.includes(o.di)) o.di = same[0] ?? (L.length > 1 ? -1 : L[0] ?? o.di); });
  return n;
}
const csvAll = () => csvOf(S.logs), csvOf = L => tx`date,workout,exercise,total_lb,reps,partials,rest_seconds,warm_up,seconds` + '\n' + L.flatMap(l => [...(l.warm || []).map(s => [s, 1]), ...l.sets.map(s => [s, ''])].map(([s, up]) => [l.d, say(l.day), say(s.ex), r1(s.w), s.t ? '' : s.r, s.x || 0, s.rt || '', up, s.t || ''])).map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
