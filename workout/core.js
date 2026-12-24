/* Logic: history, records, plate math, programs, workout in progress. No storage and no drawing here.
   Everything is stored in pounds (total on the bar). */
const LB = 2.2046226218, DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MUSCLES = ['Chest','Back','Shoulders','Rear delts','Biceps','Triceps','Quads','Hamstrings','Glutes','Calves','Abs'];
const KINDS = {bar:'Barbell', ez:'EZ bar', smith:'Smith machine', db:'Dumbbells', stack:'Cable or stack', plate:'Plate-loaded', bw:'Bodyweight', assist:'Assisted'};
const PLATES = {lb:[45,35,25,10,5,2.5], kg:[25,20,15,10,5,2.5,1.25]};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const ymd = d => { return d.getFullYear() + String(d.getMonth()+1).padStart(2,'0') + String(d.getDate()).padStart(2,'0'); };
const today = () => ymd(new Date());
const toDate = s => new Date(+s.slice(0,4), +s.slice(4,6)-1, +s.slice(6,8));
/* the year is only there when it isn't this one */
const yearOf = s => String(s).slice(0,4) === String(new Date().getFullYear()) ? {} : {year:'numeric'};
const fmtD = (s, est) => { const x = toDate(s).toLocaleDateString(loc(), {month:'short', ...(est ? {} : {day:'numeric'}), ...yearOf(s)}); return est ? tx`about ${x}` : x; };
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- state. store.js loads and saves it ---------- */
const S = {unit:'lb', len:'cm', programs:[], active:'mine', next:0, ses:null, logs:[], foods:[], meals:{}, ok:{}, custom:[], rest:120, bell:'ding', loud:false, restEnd:0, bars:{}, aim:{}, steps:{}, notes:{}, rests:{}, targets:{}, home:[], me:{}, before:false, lang:'', theme:'', ui:{}};
const starters = () => ['mine','ul4','ppl6','fb3'].map(k => ({...make(k), id:k}));   // built in, only saved once edited

/* ---------- exercises ---------- */
const exAll = () => [...DATA.ex, ...S.custom];
const EX = n => exAll().find(e => e.n === n) || (LX.get(n)?.m && LX.get(n)) || {n, m:'Chest', k:'stack'};   // one from the library is known before it is yours
/* every exercise your plans, your workouts and the open one use */
const named = () => new Set([...S.programs.flatMap(p => p.days.flatMap(d => d.items)), ...S.logs.flatMap(l => [...l.sets, ...(l.warm || [])]), ...(S.ses?.items || [])].map(x => x.ex));
/* how an exercise of your own is loaded is only written in S.custom: when that list is put back or replaced, the ones still in use stay */
const keepOwn = L => { const have = new Set(exAll().map(e => e.n)), N = named(), miss = L.filter(e => N.has(e.n) && !have.has(e.n)); if (miss.length) S.custom = [...S.custom, ...miss]; };
const isBar = n => ['bar','ez','smith','plate'].includes(EX(n).k);
const barOf = n => S.bars[n] ?? (EX(n).k === 'bar' ? S.unit === 'kg' ? 20 * LB : 45 : 0);   // EZ and smith bars count as 0 until you set them
let uses = null;   // how often each exercise is done, the last 3 months counting three times
const usage = n => { if (!uses) { uses = {}; const near = back1(92); S.logs.forEach(l => l.sets.forEach(s => uses[s.ex] = (uses[s.ex] || 0) + (l.d >= near ? 3 : 1))); } return uses[n] || 0; };
const byMuscle = m => exAll().filter(e => e.m === m && !/unspecified/.test(e.n)).sort((a,b) => usage(b.n) - usage(a.n));

/* ---------- units and labels ---------- */
const r1 = v => Math.round(v * 100) / 100;
const conv = lb => S.unit === 'kg' ? Math.round(lb / LB * 4) / 4 : Math.round(lb * 10) / 10;
const back = v => S.unit === 'kg' ? v * LB : +v;
const W = lb => conv(lb) + ' ' + S.unit;
const estW = v => Math.round(conv(v)) + ' ' + S.unit;   // estimates are whole numbers everywhere
const wl = (n, lb) => say(wlEn(n, lb));
function wlEn(n, lb) {            // weight label the way it is loaded. Stored text uses this one
  const k = EX(n).k;
  if (k === 'bw') return lb ? '+' + W(lb) : 'bodyweight';
  if (k === 'assist') return W(lb) + ' assist';
  if (k === 'db') return W(lb) + ' each';
  return W(lb);
}
const sideOf = (n, lb) => (lb - barOf(n)) / 2;
const sideLabel = (n, lb) => !isBar(n) || lb < barOf(n) ? '' : conv(sideOf(n, lb)) ? tx`${conv(sideOf(n, lb))} a side` : EX(n).k === 'bar' ? tx`Just the bar` : '';
/* one plate of a machine's stack, or the next dumbbell, when you set it: some go up by 10 or 15 lb */
const stepOf = n => S.steps[n] ?? defStep(n), stepped = n => ['stack','db','assist'].includes(EX(n).k);
const defStep = n => S.unit === 'kg' ? 2.5 * LB : ({bar:5, ez:5, smith:5, plate:5, db:5}[EX(n).k] || 2.5);

/* ---------- plate math ---------- */
const MAXW = 5000;   // no weight goes over this
function platesFor(side, unit) {  // side in that unit -> biggest plates first
  const out = []; let left = r1(Math.min(side, MAXW));
  for (const p of PLATES[unit]) while (left + 1e-6 >= p) { out.push(p); left = r1(left - p); }
  return {out, left: Math.max(0, left)};
}
const platesOn = (n, lb) => platesFor(S.unit === 'kg' ? Math.round(sideOf(n, lb) / LB / 1.25) * 1.25 : sideOf(n, lb), S.unit).out;

/* ---------- records ---------- */
const e1rm = (w, r) => r < 1 ? 0 : r === 1 ? w : w * (1 + Math.min(r, 15) / 30);
let cache = Object.create(null);   // nothing in it but exercises, whatever you call yours
const dirtyRec = () => { cache = Object.create(null); uses = null; };
const okKey = s => [DATA.ex[s[0]].n, s[1], s[2], s[3]].join('|');   // stays valid if the history file is rebuilt
function histOf(n) {             // [{d,w,r,x,est,held,i,mine}] oldest first
  const i = DATA.ex.findIndex(e => e.n === n), out = [];
  if (i >= 0) DATA.sets.forEach((s, k) => { if (s[0] === i) out.push({d:s[1], w:s[2], r:s[3], x:s[4], est:s[5], held: s[6] && !S.ok[okKey(s)] ? s[6] : 0, i:okKey(s), k}); });
  S.logs.forEach(l => l.sets.forEach(s => { if (s.ex === n) out.push({d:l.d, w:s.w, r:s.r, x:s.x||0, est:0, held:0, mine:1, k:s.k, rw:s.rw}); }));
  return out;
}
function rec(n) {
  if (cache[n]) return cache[n];
  const H = histOf(n), good = H.filter(s => !s.held), low = EX(n).k === 'assist';
  let top = null, best = null; const reps = new Map();
  for (const s of good) {
    if (!top || (low ? s.w < top.w : s.w > top.w) || (s.w === top.w && s.r > top.r)) top = s;
    if (!best || e1rm(s.w, s.r) > e1rm(best.w, best.r)) best = s;
    const k = conv(s.w); if (!reps.has(k) || reps.get(k).r < s.r) reps.set(k, s);
  }
  const lastD = good.length ? good[good.length-1].d : null;
  const last = good.filter(s => s.d === lastD).slice(-4);       // month-only dates hold many sessions, so take the final few sets
  return cache[n] = {all:H, good, top, best, reps:[...reps.entries()].sort((a,b) => b[0]-a[0]), last, held:H.filter(s => s.held).length, e1: best ? e1rm(best.w, best.r) : 0};
}
function prCheck(n, w, r) {       // called before the set is stored
  const R = rec(n), k = EX(n).k;
  if (!R.good.length || r < 1) return null;
  if (k !== 'assist' && k !== 'bw' && w > R.top.w) return {t:'Heaviest ever', s: wlEn(n,w) + ' beats ' + wlEn(n,R.top.w)};
  if (k === 'assist' && w < R.top.w) return {t:'Least help ever', s: wlEn(n,w) + ', was ' + wlEn(n,R.top.w)};
  if (k === 'bw' && w > R.top.w) return {t:'Most added weight', s: wlEn(n,w)};
  if (k !== 'bw' && k !== 'assist' && w && e1rm(w,r) > R.e1 + .5) return {t:'Best estimated max', s: estW(e1rm(w,r)) + ', was ' + estW(R.e1)};
  const at = R.reps.find(x => x[0] === conv(w));
  if (at && r > at[1].r) return {t:'Most reps at ' + wlEn(n,w), s: r + ' reps, was ' + at[1].r};
  return null;
}
/* ---------- weight suggestions ----------
   Fill the rep range, then add weight once enough sets reached its top. After time off, or when a lift is stuck, the weight is lighter.
   Those sets keep k ('back' or 'light') and rw, the usual weight to return to. alt is what it would have been, for when the lighter one is turned down.
   The rules and the saved fields are the ones in src/core.js of the shared repository. */
const BACK = [[112, .3], [56, .2], [21, .1]];   // days off, how much lighter
const STUCK = 3;                                // workouts in a row without more weight or reps
const needTop = sets => sets >= 4 ? 3 : 2;      // sets that must reach the top of the range. A one-set exercise needs two workouts
const bodyLb = () => { const b = S.ui.body.filter(b => b[1] === 'weight').at(-1)?.[2]; return b > 60 && b < 600 ? b : 160; };
const loadOf = (n, w) => { const k = EX(n).k; return k === 'bw' ? bodyLb() + w : k === 'assist' ? Math.max(1, bodyLb() - w) : w; };   // what the muscles move
const pctLighter = (n, w, p) => { const k = EX(n).k, l = loadOf(n, w) * (1 - p); return k === 'bw' ? Math.max(0, l - bodyLb()) : k === 'assist' ? bodyLb() - l : l; };
const sessionsOf = n => { const out = []; for (const s of rec(n).good) { const l = out.at(-1); if (l && l[0].d === s.d) l.push(s); else out.push([s]); } return out; };   // the sets of each day, oldest first
const NEWWHY = 'First time. Start light.';
function suggest(n, lo, hi, sets = 3) {
  const k = EX(n).k, help = k === 'assist', own = k === 'bw' || help, kg = S.unit === 'kg', one = stepped(n) && S.steps[n], st = one || (own ? (kg ? 2.5 * LB : 5) : stepOf(n));
  const unit = one || (kg ? 2.5 * LB : k === 'stack' ? 2.5 : 5), heavier = (a, b) => help ? a < b - .1 : a > b + .1, up = w => help ? Math.max(0, one ? (Math.ceil(w / one - .01) - 1) * one : w - st) : one ? (Math.floor(w / one + .01) + 1) * one : w + st;
  const rd = w => Math.max(barOf(n), Math.round(w / unit) * unit), all = sessionsOf(n), last = all.at(-1), name = w => own ? wlEn(n, w) : W(w);
  if (!last) return {w: k === 'bar' ? barOf(n) : own ? 0 : one ? Math.max(1, Math.round((kg ? 10 * LB : 20) / one)) * one : Math.max(barOf(n), kg ? 10 * LB : 20), r: lo, why:NEWWHY};
  const est = s => e1rm(loadOf(n, s.w), s.r), bestOf = L => L.reduce((a, b) => est(b) > est(a) ? b : a), topped = (L, w) => L.filter(s => !heavier(w, s.w) && s.r >= hi).length;
  const base = all.filter(L => !L.some(s => s.k === 'light')), L = base.at(-1) || last, t = bestOf(L), txt = 'Last time ' + name(t.w) + ' for ' + t.r + '. ', more = Math.min(hi, Math.floor(t.r) + 1), aim = S.aim[n];   // aim: a weight agreed with the assistant, for the next workout only
  if (aim != null) return {w:aim, r: Math.min(hi, Math.max(lo, Math.floor(own || !aim ? t.r : (e1rm(t.w, t.r) / aim - 1) * 30))), why:AIWHY};

  const usual = () => {
    const need = needTop(sets), prev = base.at(-2), hits = topped(L, t.w) + (sets === 1 && prev && !heavier(t.w, bestOf(prev).w) ? Math.min(1, topped(prev, t.w)) : 0);
    if (hits >= need && !(help && t.w <= 0)) return {w: own || one ? up(t.w) : rd(t.w + st), r: lo, why: txt + (help ? 'Time for less help.' : 'Time to add weight.'), ...(k === 'bw' && !t.w ? {alt:{w:0, r:hi}} : {})};
    if (t.r < lo) { let w = rd(pctLighter(n, t.w, 1 - (1 + t.r / 30) / (1 + (lo + 1) / 30))); if (heavier(w, t.w)) w = t.w; const less = heavier(t.w, w), r = own && !less ? Math.max(1, more) : lo;
      return {w, r, why: txt + (less ? help ? 'More help, aim' : 'Go lighter, aim' : 'Aim') + ' for ' + r + '.'}; }
    if (t.r >= hi) return {w:t.w, r:hi, why: txt + (help && t.w <= 0 ? `Aim for ${hi}.` : `Get ${hi} ${sets === 1 ? 'once more' : `on ${need} sets`}, then ${help ? 'use less help' : 'add weight'}.`)};
    return {w:t.w, r:more, why: txt + 'Aim for ' + more + '.'};
  };
  const lighter = (p, key, why, g, then = '') => {
    let w = rd(pctLighter(n, t.w, p)); const same = !heavier(t.w, w), keep = {k:key, rw:t.w, alt:{w:g.w, r:g.r}}; if (same) w = t.w;
    if (same) return own ? {w, r: Math.max(1, Math.round(t.r * (1 - p * 1.5))), why: why + ' Fewer reps today.', ...keep} : g;
    return {w, r: Math.min(hi, Math.max(lo, Math.floor(t.r))), why: `${why} ${help ? 'More help' : 'Lighter'} today${then}.`, ...keep}; };

  /* 1. time off. Only a little lighter when the muscle was trained with other lifts */
  const off = daysAgo(last[0].d), cut = BACK.find(([d]) => off >= d);
  if (cut) { const weeks = Math.round(off / 7); return lighter(daysAgo(lastTrained(EX(n).m)) < 21 ? .1 : cut[1], 'back', (weeks < 9 ? weeks + ' weeks' : Math.round(off / 30.4) + ' months') + ' since last time.', usual()); }

  /* 2. on the way back to the usual weight after time off: half the gap each time, if the reps were there */
  const b = L.find(s => s.k === 'back' && heavier(s.rw, t.w));
  if (b && L.filter(s => !heavier(t.w, s.w) && s.r >= lo).length < Math.min(sets, 2)) return {...usual(), k:'back', rw:b.rw};
  if (b) { let w = rd((t.w + b.rw) / 2); if (!heavier(w, up(t.w))) w = up(t.w); const there = !heavier(b.rw, w); if (there) w = b.rw;
    return {w, r: lo, why: txt + (there ? 'Back to your usual ' : 'Working back up to ') + name(b.rw) + '.', ...(there ? {} : {k:'back', rw:b.rw})}; }

  /* 3. stuck: none of the last workouts beat the one before them, and the newest isn't the best of them */
  const g = usual(); if (last[0].k === 'light') return {...g, why: `Easier day done. Now ${name(g.w)}, aim for ${g.r}.`};
  const run = all.slice(all.findLastIndex(L => L.some(s => s.k)) + 1).slice(-STUCK - 1);
  const sum = L => { const t = bestOf(L); return {w:t.w, r:L.filter(s => !heavier(t.w, s.w)).map(s => s.r).sort((a, b) => b - a).slice(0, needTop(sets)).reduce((a, r) => a + r, 0)}; };
  const beats = (a, b) => heavier(a.w, b.w) || (!heavier(b.w, a.w) && a.r > b.r), q = run.map(sum), end = q.at(-1);
  if (run.length > STUCK && !heavier(g.w, t.w) && run.every((L, i) => !i || (toDate(L[0].d) - toDate(run[i-1][0].d)) / 864e5 < 21) && !q.slice(1).some(x => beats(x, q[0])) && !q.slice(1, -1).every(x => beats(end, x)))
    return lighter(.1, 'light', `No progress in ${STUCK} workouts.`, g, ', then back to ' + name(t.w));
  return g;
}
const monthly = n => { const m = new Map(); rec(n).good.forEach(s => { if (!s.w) return; const k = s.d.slice(0,6), v = e1rm(s.w,s.r); if (!m.has(k) || m.get(k) < v) m.set(k, v); }); return [...m.entries()].sort((a,b) => a[0] < b[0] ? -1 : 1); };
const lastTrained = m => { let d = ''; exAll().filter(e => e.m === m).forEach(e => { const L = rec(e.n).last; if (L.length && L[0].d > d) d = L[0].d; }); return d; };
const daysAgo = d => Math.round((toDate(today()) - toDate(d)) / 864e5);

/* ---------- programs ---------- */
const it = (ex, sets, lo, hi) => ({ex, sets, lo, hi});
const SPLITS = {   // each day: [name, "Muscle:how many exercises"...]
  mine:{n:'4-day split', d:'4 days, every muscle covered'},
  ul4:{n:'Upper / Lower', d:'4 days', days:[['Upper A','Chest:2','Back:2','Shoulders:1','Biceps:1','Triceps:1'],['Lower A','Quads:3','Hamstrings:2','Calves:1','Abs:1'],['Upper B','Back:2+1','Chest:2+1','Rear delts:1','Triceps:1+1','Biceps:1+1'],['Lower B','Hamstrings:2+1','Quads:2+1','Calves:1','Abs:1+1']]},
  ppl3:{n:'Push / Pull / Legs', d:'3 days', days:[['Push','Chest:3','Shoulders:2','Triceps:2'],['Pull','Back:3','Rear delts:1','Biceps:2'],['Legs','Quads:3','Hamstrings:2','Calves:1','Abs:1']]},
  ppl6:{n:'Push / Pull / Legs twice', d:'6 days', days:[['Push A','Chest:3','Shoulders:1','Triceps:2'],['Pull A','Back:3','Rear delts:1','Biceps:1'],['Legs A','Quads:3','Hamstrings:1','Calves:1'],['Push B','Chest:2+1','Shoulders:2+1','Triceps:1+1'],['Pull B','Back:3+2','Rear delts:1+1','Biceps:2+1'],['Legs B','Hamstrings:2+1','Quads:2+1','Abs:1']]},
  fb3:{n:'Full body', d:'3 days', days:[['Full body A','Quads:1','Chest:1','Back:1','Shoulders:1','Biceps:1','Triceps:1'],['Full body B','Hamstrings:1','Back:1+1','Chest:1+1','Rear delts:1','Triceps:1+1','Biceps:1+1'],['Full body C','Quads:1+1','Back:1+2','Chest:1+2','Shoulders:1+1','Calves:1','Abs:1']]},
  phul:{n:'Upper / Lower + PPL', d:'5 days', days:[['Upper','Chest:2','Back:2','Shoulders:1','Biceps:1','Triceps:1'],['Lower','Quads:2','Hamstrings:2','Calves:1'],['Push','Chest:2+1','Shoulders:2+1','Triceps:1+1'],['Pull','Back:3+2','Rear delts:1','Biceps:1+1'],['Legs','Quads:2+2','Hamstrings:1+1','Calves:1','Abs:1']]},
  arnold:{n:'Chest + back / Shoulders + arms / Legs', d:'3 days, or repeat for 6', days:[['Chest and back','Chest:3','Back:3'],['Shoulders and arms','Shoulders:2','Rear delts:1','Biceps:2','Triceps:2'],['Legs','Quads:3','Hamstrings:2','Calves:1','Abs:1']]},
  bro:{n:'One muscle a day', d:'5 days', days:[['Chest','Chest:4'],['Back','Back:4','Rear delts:1'],['Shoulders','Shoulders:4','Rear delts:1'],['Arms','Biceps:3','Triceps:3'],['Legs','Quads:3','Hamstrings:2','Calves:1']]},
  blank:{n:'Start from blank', d:'Name your own days', days:[['Day 1']]}
};
const MINE = [['Day 1: chest, back, biceps','Barbell Bench Press','Hammer Strength Row','Hammer Strength Pulldown','Incline Dumbbell Curl'],['Day 2: delts, legs, triceps','Lateral Raise (Dumbbell)','Leg Press','Face Pull','Leg Extension','Skull Crusher'],['Day 3: back, chest, biceps','Lat Pulldown','Smith Incline Press','Seated Cable Row','Pec Deck / Machine Fly','EZ Bar Curl'],['Day 4: delts, triceps, legs','Lateral Raise (Dumbbell)','Cable Y Raise','Rear Delt Fly (Machine)','Tricep Pushdown / Extension (Cable)','Leg Curl','Calf Raise']];
const WD = {1:[1],2:[1,4],3:[1,3,5],4:[1,2,4,5],5:[1,2,3,5,6],6:[1,2,3,4,5,6],7:[1,2,3,4,5,6,0]};
const EXTRA = {Hamstrings:['Leg Curl','Stiff-Leg Deadlift'], Abs:['Ab Machine','Hanging Leg Raise']};
const range = n => { const e = EX(n), iso = /Raise|Fly|Curl|Face|Extension|Pushdown|Pec|Calf|Ab /.test(n); return iso ? [10,15] : e.k === 'bar' ? [6,10] : [8,12]; };
const newItem = (n, sets = 3) => it(n, sets, ...range(n));
const pool = m => EXTRA[m] ? EXTRA[m].map(EX).concat(byMuscle(m).filter(e => !EXTRA[m].includes(e.n))) : byMuscle(m);
function make(key, n) {   // n: repeat the split until the week has n days
  const sp = SPLITS[key];
  const days = key === 'mine' ? MINE.map(([name, ...x]) => ({name, items:x.map(n => newItem(n, 4))})) :
    sp.days.map(([name, ...x]) => ({name, items:x.flatMap(s => { const [, m, c, o] = s.match(/(.+):(\d)\+?(\d)?/), P = pool(m); return Array.from({length:+c}, (_, i) => P[(i + (+o||0)) % P.length]).filter((e, i, a) => e && a.indexOf(e) === i).map(e => newItem(e.n)); })}));
  if (n) for (let i = 0; days.length !== n;) { if (days.length > n) days.pop(); else { const c = clone(days[i++]); c.name = /^Day \d+$/.test(c.name) ? 'Day ' + (days.length+1) : c.name + ' again'; days.push(c); } }
  const wd = WD[days.length] || []; days.forEach((d, i) => d.wd = wd[i] ?? null);
  return {id:uid(), name: key === 'blank' ? 'My program' : sp.n, days};
}
const P = () => S.programs.find(p => p.id === S.active) || S.programs[0] || (S.programs = starters())[0];
const nextDay = () => S.next % Math.max(1, P().days.length);
const weekSets = p => { const v = {}; p.days.forEach(d => d.items.forEach(i => { const m = EX(i.ex).m; v[m] = (v[m]||0) + i.sets; })); return v; };
const target = m => S.targets[m] ?? ({Calves:6, Abs:6, Glutes:0, 'Rear delts':8, Hamstrings:8}[m] ?? 12);

/* ---------- workout in progress ---------- */
function startSes(di) {
  const p = P(), d = p.days[di]; if (!d) return;
  S.ses = {prog:p.name, pid:p.id, di, day:d.name, at:Date.now(), cur:0, sel:null, note:'', items:d.items.map(i => ({...sesItem(i), ...(d.items.filter(x => x.ex === i.ex).length > 1 ? {two:1} : {})}))};   // two: twice on that day, so it can't be told later which line of the plan it was
}
const sesItem = i => { const {w:w0, r, ...g} = suggest(i.ex, i.lo, i.hi, i.sets), w = Math.min(MAXW, w0); return {ex:i.ex, lo:i.lo, hi:i.hi, ...g, sets:Array.from({length:i.sets}, () => ({w, tw:w, r, x:0, done:0}))}; };
function prOf(ex, s) {   // the record a set makes, also against the other sets of this workout
  const before = S.ses.items.flatMap(x => x.ex === ex ? x.sets.filter(y => y.done && y !== s) : []), pr = prCheck(ex, s.w, s.r);
  return pr && !before.some(b => b.w >= s.w && b.r >= s.r) ? pr : null;
}
const restOf = n => S.rests[n] ?? S.rest;   // seconds to rest after a set. 0: no countdown
function doneSet(ii, si) {
  const I = S.ses.items[ii], s = I.sets[si];
  if (s.done) { s.done = 0; s.pr = null; return; }
  if (I.k) { s.k = I.k; s.rw = I.rw; } else { delete s.k; delete s.rw; }   // settled as it is logged: what is agreed with the assistant later is about the sets still to come
  s.pr = prOf(I.ex, s);
  s.done = 1; S.ses.t = S.ses.end = Date.now(); s.rt = restOf(I.ex); S.restEnd = s.rt && Date.now() + s.rt * 1000;
}
/* rt: seconds rested after a set. It is what the countdown ran, with nothing to tap: +15 s adds, stopping early takes off what was left */
const restSet = () => { const L = S.ses?.last, z = L && S.ses.items[L.e]?.sets[L.s]; return z?.done ? z : null; };
/* the set you rest after may have another number once sets or exercises moved */
const keepLast = f => { const s = S.ses, z = s.last && s.items[s.last.e]?.sets[s.last.s]; f(); if (!z) return; const e = s.items.findIndex(y => y.sets.includes(z)); if (e < 0) noRest(); else s.last = {e, s:s.items[e].sets.indexOf(z)}; };
/* swapped halfway, one line of the plan is several exercises here. cut: how many sets the line had when some were skipped. Skipping doesn't make the plan shorter, taking a set off does */
const srcOf = I => I.was || I.ex, lineOf = I => S.ses.items.filter(y => y === I || (!I.add && !y.add && srcOf(y) === srcOf(I)));
const lineSets = I => { const L = lineOf(I); return Math.max(L.reduce((a, y) => a + y.sets.length, 0), ...L.map(y => y.cut || 0)); };
const swapOf = (I, some) => ({...(I.add ? {add:1} : {was:srcOf(I)}), ...(I.two ? {two:1} : {}), ...(I.cut && !some ? {cut:I.cut} : {})});   // what the exercise that takes its place keeps of it
const setCut = (I, n) => { if (n) I.cut = n; else delete I.cut; };
function cutRest() { const z = restSet(), left = (S.restEnd - Date.now()) / 1000; if (z?.rt && left > 0) z.rt = Math.max(0, Math.round(z.rt - left)); S.restEnd = 0; }
function finishSes() {
  const end = restSet(); if (end) end.rt = 0;   // no set came after it
  const sets = S.ses.items.flatMap(i => i.sets.filter(s => s.done).map(s => ({ex:i.ex, w:s.w, r:s.r, x:s.x, tw:s.tw, lo:i.lo, rt:s.rt || 0, ...(s.k && (s.tw === s.rw || (EX(i.ex).k === 'assist' ? s.w > s.rw : s.w < s.rw)) ? {k:s.k, rw:s.rw} : {}), pr:s.pr ? s.pr.t : ''})));
  const id = Date.now().toString(36) + uid(), warm = [...(S.ses.warm || []).map(({ex, w, r}) => ({ex, w, r})), ...S.ses.items.flatMap(i => (i.warm || []).filter(z => z.done).map(z => ({ex:i.ex, w:z.w, r:z.r})))], L = planDiff(S.ses);
  if (sets.length) { S.logs.push({id, d:ymd(new Date(S.ses.at)), at:S.ses.at, ...(S.ses.end ? {end:S.ses.end} : {}), day:S.ses.day, note:S.ses.note || '', ...(warm.length ? {warm} : {}), sets}); S.ui.chg = L.length ? {log:id, pid:S.ses.pid, di:S.ses.di, day:S.ses.day, L} : null; byDay(S.logs); if (S.ses.pid === S.active && S.ses.di >= 0) S.next = S.ses.di + 1; S.aim = {...S.aim}; sets.forEach(s => delete S.aim[s.ex]); dirtyRec(); }
  S.ses = null; S.restEnd = 0; S.ui.day = null; return id;
}
const byDay = L => L.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : (a.at || 0) - (b.at || 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));   // workouts are kept oldest first, the same way after the app is opened again
/* what this workout did in another way than the plan: an exercise swapped or added, more or fewer sets. Skipping one is not a change */
function planDiff(s) {
  const D = S.programs.find(p => p.id === s.pid)?.days[s.di]?.items; if (!D) return [];
  return s.items.flatMap((I, i) => { const sets = lineSets(I); if (!I.add && (I.two || D.filter(x => x.ex === srcOf(I)).length > 1)) return [];
    if (lineOf(I).some(y => s.items.indexOf(y) > i && y.sets.some(z => z.done))) return [];   // the last one is what it became
    const has = n => D.find(x => x.ex === n), c = {ex:I.ex, sets, lo:I.lo, hi:I.hi}; if (!I.sets.some(z => z.done)) return [];
    if (I.add || (I.was && I.was !== I.ex)) return has(I.ex) || !(I.add || has(I.was)) ? [] : [I.add ? c : {...c, from:I.was, p:has(I.was).sets}];   // p: sets in the plan then. Sets and reps changed in the plan since are kept
    const x = has(I.ex); return x && x.sets !== sets && I.sets.every(z => z.done) ? [{...c, n:x.sets}] : []; });
}
/* sets to get ready with: the empty bar, then half and three quarters of the weight. Kept apart from the real sets, so they never count for records, targets or trends */
function warmUp(n, w) {
  const bar = barOf(n), k = EX(n).k, q = S.unit === 'kg' ? (isBar(n) ? 5 : 2.5) * LB : isBar(n) ? 10 : 5, one = stepped(n) && S.steps[n] || q, rd = v => Math.max(bar, bar + Math.floor((v - bar) / one + .01) * one), out = [];
  if (!stepped(n) && !isBar(n) || k === 'assist' || w < (bar ? bar * 1.4 : 30)) return out;
  const put = (v, r) => { if (v > (out.at(-1)?.w || 0) + .1 && v < w * .92) out.push({w:v, r, done:0}); };
  if (bar) put(bar, 10); put(rd(w * .5), bar ? 5 : 8); put(rd(w * .75), 3); if (w >= 275) put(rd(w * .88), 1); return out;
}
const yours = s => s.note || s.own || s.items.some(i => i.sets.some(z => z.done));   // something of yours is in it
const sesCount = () => { const a = S.ses.items.flatMap(i => i.sets); return [a.filter(s => s.done).length, a.length]; };

/* ---------- exercise search, by name, muscle or equipment ---------- */
/* both languages always work. In Chinese every character has to be there, in any order: 哑铃上斜 finds 上斜哑铃卧推 */
const norm = s => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
const hay = new Map();   // the words of each exercise, worked out once
const words1 = e => { const k = e.n + '|' + e.m + e.k; if (!hay.has(k)) { const f = fact(e), W = [e.m, KINDS[e.k], f.p, EQN[f.e], f.t && {s:'Stretch', c:'Cardio', p:'Jumps'}[f.t]].filter(Boolean); hay.set(k, norm([e.n, NAMES[e.n], ...W, ...W.map(w => NAMES[w] || ZH[w])].join(' '))); } return hay.get(k); };
function searchEx(q, from = exAll()) {
  const T = norm(q).split(' ').flatMap(t => /\p{Script=Han}/u.test(t) ? t.match(/\p{Script=Han}|[^\p{Script=Han}]+/gu) : t.length > 3 ? t.replace(/s$/, '') : t), whole = norm(q);
  if (!T[0]) return from.slice().sort((a,b) => usage(b.n)-usage(a.n));
  const via = new Set(Object.entries(DATA.alias).filter(([a]) => T.every(t => a.includes(t))).map(([, i]) => DATA.ex[i].n));
  return from.map(e => { const cn = NAMES[e.n] || '', n = words1(e), f = fact(e); const hit = T.every(t => n.includes(t)), near = norm(e.n) === whole || norm(cn) === whole ? 400 : norm(e.n).startsWith(T[0]) || norm(cn).startsWith(whole) ? 200 : norm(cn).includes(whole) || norm(e.n).includes(T.join(' ')) ? 100 : 0; return {e, s: hit ? 1e4 + usage(e.n) + near + (e.i == null ? near ? 150 : 50 : f.t === 's' ? -50 : 0) : via.has(e.n) ? 1 + usage(e.n) : 0}; }).filter(x => x.s).sort((a,b) => b.s-a.s).map(x => x.e);
}
