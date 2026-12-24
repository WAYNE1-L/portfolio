/* Made-up workouts and measurements, for the demo of the web version (web/demo.js) and the checks. The app itself starts empty. Ids start with "sample-". */
const BASE = {'Barbell Bench Press':125,'Hammer Strength Row':110,'Hammer Strength Pulldown':120,'Incline Dumbbell Curl':20,'Lateral Raise (Dumbbell)':15,'Leg Press':230,'Face Pull':40,'Leg Extension':90,'Skull Crusher':50,'Lat Pulldown':110,'Smith Incline Press':90,'Seated Cable Row':105,'Pec Deck / Machine Fly':100,'EZ Bar Curl':50,'Cable Y Raise':10,'Rear Delt Fly (Machine)':70,'Tricep Pushdown / Extension (Cable)':45,'Leg Curl':75,'Calf Raise':110};
function madeLogs() {
  const p = make('mine'), WEEKS = 14, H = i => (i * 7919 % 101) / 101, L = []; let q = 0;
  for (let w = WEEKS - 1; w >= 0; w--) [6,5,3,1].forEach((off, di) => {
    if ((w && (w * 37 + di * 53 + 11) % 100 < 14) || (!w && di === 0)) return;
    const d = new Date(), k = WEEKS - 1 - w; d.setDate(d.getDate() - w * 7 - off);
    L.push({id:'sample-' + k + '-' + di, d:ymd(d), day:p.days[di].name, note:'', sets:p.days[di].items.flatMap((i, n) => {
      const st = stepOf(i.ex), tw = BASE[i.ex] + st * Math.floor((k + n % 3) / (BASE[i.ex] > 80 ? 2 : 5));
      return Array.from({length:i.sets}, (_, s) => { const h = H(++q * 3 + s), miss = h > .62 + k * .02 - s * .03, light = miss && h > .93; return {ex:i.ex, w:light ? tw - st : tw, tw, lo:i.lo, r:miss && !light ? i.lo - 1 - s % 2 : Math.min(i.hi, i.lo + 2 + k % 2), x:0, rt:n === p.days[di].items.length - 1 && s === i.sets - 1 ? 0 : 90 + 15 * (q % 3), pr:''}; });
    })});
  });
  return L;
}
function sample() {
  S.logs = madeLogs(); const at = n => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d); }, out = [], run = (m, every, L) => L.forEach((v, i) => out.push([at((L.length - 1 - i) * every + 1), m, v, 1]));
  run('weight', 7, [161.2,161.8,161.6,162.3,162.9,162.7,163.4,164,163.8,164.5,165.1,165.4]); run('waist', 14, [81.4,81.2,81.3,80.9,80.6,80.5]);
  run('armR', 14, [35.8,36,36,36.3,36.4,36.6]); run('armL', 14, [35.4,35.5,35.7,35.8,36,36.2]); run('chest', 14, [99.6,99.9,99.8,100.4,100.7,101]);
  run('thigh', 14, [57,57.2,57.5,57.6,57.9,58.1]); run('fore', 28, [30.9,31,31.2]); run('calf', 28, [36.6,36.7,36.9]);
  S.ui.body = out.sort((a,b) => a[0] < b[0] ? -1 : 1); S.ui.demo = 1; S.next = 0; dirtyRec();
}
/* the first real workout or measurement ends the samples by itself */
function realNow() { if (S.ui.demo) { ownLog(); toast(tx`Samples cleared`, tx`From here on it’s your log`); } }
/* until 2026-12-24 the samples were in the app, and you could write into them: a note, other numbers, one more set. Such a workout is yours, and gets an id of its own */
const wroteIn = () => { const {unit, steps} = S, made = [['lb',{}],['kg',{}],['lb',steps],['kg',steps]].map(([u, own]) => { S.unit = u; S.steps = own; return new Map(madeLogs().map(l => [l.id, l.sets])); }); S.unit = unit; S.steps = steps;
  return l => !!l.note.trim() || made.every(m => { const left = [...m.get(l.id) || []]; return l.sets.some(z => { const i = left.findIndex(y => y.ex === z.ex && y.r === z.r && Math.abs(y.w - z.w) < .005 && !z.x && !z.t); if (i >= 0) left.splice(i, 1); return i < 0; }); }); };
/* every phone had the same numbers for its samples, so the new id has the day in it, and a second one of the same day that says something else gets one more. '': it is here already */
const mineId = (l, L) => { const same = x => JSON.stringify([x.d, x.note, x.sets.map(z => [z.ex, z.w, z.r, z.x || 0, z.t || 0])]); for (let n = 1;; n++) { const id = l.id.replace(/^sample-/, 'mine-') + '-' + l.d + (n > 1 ? '-' + n : ''), x = L.find(x => x.id === id); if (!x) return id; if (same(x) === same(l)) return ''; } };
/* clears samples only; anything logged on this phone stays */
function ownLog() { const wrote = wroteIn(), L = S.logs.filter(l => !l.id.startsWith('sample-')); S.logs.forEach(l => { if (l.id.startsWith('sample-') && wrote(l)) { const id = mineId(l, L); if (id) L.push({...l, id}); } }); S.logs = byDay(L); S.ui.body = S.ui.body.filter(b => !b[3]); S.ui.demo = 0; S.next = 0; dirtyRec(); }
