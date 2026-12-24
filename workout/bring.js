/* Workouts from other apps: reads the CSV files that Strong, Hevy and Fitbod export. Nothing is saved until you have seen what is in the file.
   An exercise goes to the one we already have when the words are the same in any order, or when it is listed in AKA; the rest are added as your own. */
const AKA = `Barbell Bench Press=Bench Press
Lat Pulldown=Lat Pulldown (Cable)/Wide Grip Lat Pulldown/Lat Pulldown Wide Grip (Cable)
Dumbbell Shoulder Press=Overhead Press (Dumbbell)/Seated Overhead Press (Dumbbell)/Seated Shoulder Press (Dumbbell)
Incline Dumbbell Curl=Seated Incline Curl (Dumbbell)/Incline Bicep Curl (Dumbbell)
EZ Bar Curl=EZ Bar Biceps Curl
Smith Incline Press=Incline Bench Press (Smith Machine)
Seated Cable Row=Seated Row (Cable)/Cable Row/Seated Cable Row V Grip (Cable)/Seated Cable Row Bar Grip/Seated Cable Row Bar Wide Grip
Incline Dumbbell Press=Incline Bench Press (Dumbbell)
Hammer Strength Row=Iso-Lateral Row (Machine)
Skull Crusher=Skullcrusher (Barbell)/Skullcrusher/EZ Bar Skullcrusher/Skullcrusher (EZ Bar)
Rear Delt Fly (Machine)=Rear Delt Reverse Fly (Machine)/Reverse Fly (Machine)
Rear Delt Fly (Dumbbell)=Rear Delt Reverse Fly (Dumbbell)/Reverse Fly (Dumbbell)/Rear Delt Raise (Dumbbell)
Rear Delt Fly (Cable)=Rear Delt Reverse Fly (Cable)/Reverse Fly (Cable)
Back Squat=Squat (Barbell)/Squat
Tricep Pushdown / Extension (Cable)=Triceps Pushdown/Triceps Rope Pushdown/Triceps Pushdown (Cable Straight Bar)/Cable Tricep Pushdown/Triceps Extension (Cable)
Machine Row=Seated Row (Machine)
Pec Deck / Machine Fly=Chest Fly (Machine)/Butterfly (Pec Deck)/Pec Deck (Machine)/Pec Deck/Machine Fly
Barbell Bent-Over Row=Barbell Row
Flat Dumbbell Press=Bench Press (Dumbbell)
Overhead Cable Tricep Extension=Overhead Triceps Extension with Rope/Cable Rope Overhead Triceps Extension
Dips=Chest Dip/Triceps Dip
Leg Press=Leg Press (Machine)
Overhead Press (Barbell)=Overhead Press/Standing Military Press (Barbell)/Strict Military Press (Barbell)/Shoulder Press (Barbell)
Machine Chest Press=Bench Press (Machine)
Dumbbell Row=Bent Over Row (Dumbbell)/Bent Over One Arm Row (Dumbbell)/Single Arm Row (Dumbbell)
Cable Fly=Cable Fly Crossovers/Cable Crossover/Cable Crossover Fly/Chest Fly (Cable)
Straight-Arm Pulldown=Straight Arm Lat Pulldown (Cable)
Smith Shoulder Press=Overhead Press (Smith Machine)/Seated Overhead Press (Smith Machine)
Cable Curl=Bicep Curl (Cable)
Ab Machine=Crunch (Machine)/Ab Crunch Machine
Calf Raise=Standing Calf Raise (Machine)/Standing Calf Raise
Stiff-Leg Deadlift=Straight Leg Deadlift (Barbell)/Stiff Legged Deadlift
Machine Shoulder Press=Seated Shoulder Press (Machine)/Shoulder Press (Machine Plates)
Incline Machine Press=Incline Chest Press (Machine)
Hammer Strength Chest Press=Iso-Lateral Chest Press (Machine)/Hammerstrength Chest Press
Leg Curl=Lying Leg Curl (Machine)
Hammer Curl (Rope)=Hammer Curl (Cable)
Decline Chest Machine=Decline Chest Press (Machine)
Dumbbell Curl=Bicep Curl (Dumbbell)/Seated Dumbbell Curl
Hip Thrust (Barbell)=Hip Thrust
Hip Abduction Machine=Thigh Abductor (Machine)
Walking Lunge (Dumbbell)=Lunge (Dumbbell)/Walking Lunge
Bodyweight Squat=Air Squat
Trap Bar Deadlift=Hex Bar Deadlift
Romanian Deadlift (Barbell)=Romanian Deadlift
Leg Press Calf Raise=Calf Press (Machine)/Calf Press/Calf Press on Leg Press
Dumbbell Fly=Chest Fly (Dumbbell)
Incline Dumbbell Fly=Incline Chest Fly (Dumbbell)
Low-to-High Cable Fly=Low Cable Fly Crossovers/Low Cable Chest Fly
Close-Grip Lat Pulldown=Lat Pulldown Close Grip (Cable)/V Bar Pulldown
Back Extension=Back Extension (Hyperextension)/Back Extension (Weighted Hyperextension)
Barbell Curl=Bicep Curl (Barbell)
Bayesian Cable Curl=Behind the Back Curl (Cable)/Behind the Back Bicep Curl (Cable)
Dumbbell Overhead Tricep Extension=Triceps Extension (Dumbbell)
Skull Crusher (Dumbbell)=Skullcrusher (Dumbbell)
Tricep Kickback (Dumbbell)=Kickback (Dumbbell)
Tricep Dip Machine=Seated Dip Machine
Leg Raise=Lying Leg Raise
Ab Wheel Rollout=Ab Wheel`;
const LOADW = {barbell:['bar','ez'], dumbbell:['db'], cable:['stack'], machine:['stack','plate','smith'], weighted:['bw'], bodyweight:['bw']};
const words = n => [...new Set(norm(n).replace(/smith machine/g, 'smith').split(' ').map(w => ({crunches:'crunch', flyes:'fly', flies:'fly', triceps:'tricep', biceps:'bicep'}[w] || (/[^s]s$/.test(w) && w.length > 2 ? w.slice(0, -1) : w))).filter(w => w && !['the','with'].includes(w)))].sort();
function exFinder() {
  const M = new Map(), M2 = new Map(), put = (n, to, M1 = M) => { const k = words(n).join(' '); if (!M1.has(k)) M1.set(k, to); }; exAll().forEach(e => put(e.n, e.n));
  AKA.split('\n').forEach(l => { const [n, L] = l.split('='); L.split('/').forEach(a => put(a, n)); }); LIB.forEach(e => put(e.n, e.n, M2));
  const look = (L, M) => { const hit = M.get(L.join(' ')); if (hit) return hit;   // or without the word for how it is loaded, when that fits: Leg Extension (Machine)
    for (const w of L) { const t = LOADW[w] && M.get(L.filter(x => x !== w).join(' ')); if (t && LOADW[w].includes(EX(t).k)) return t; } return null; };
  return n => { const L = words(n); return look(L, M) || look(L, M2); };   // yours first, then the library
}
const GUESS = [[/calf/i,'Calves'],[/glute|hip thrust|abduct|kickback.*(cable|leg)|leg kickback/i,'Glutes'],[/hamstring|leg curl|deadlift|good morning|nordic/i,'Hamstrings'],[/rear delt|reverse fly/i,'Rear delts'],[/tricep|pushdown|skull|kickback/i,'Triceps'],[/squat|lunge|leg press|leg ext|quad|step up|adduct|clean|thruster/i,'Quads'],[/curl|bicep/i,'Biceps'],[/crunch|\bab\b|\babs\b|sit.?up|twist|core|oblique|leg raise|knee raise|toes to bar|flutter|woodchop|wood chop/i,'Abs'],[/lateral raise|shoulder|overhead|front raise|military|delt|snatch|jerk|pike/i,'Shoulders'],[/row|pull|\blats?\b|shrug|back|superman|chin/i,'Back']];
const guessEx = (n, own) => ({n:T(n, 60), m:GUESS.find(([re]) => re.test(n))?.[1] || 'Chest', k:/assist/i.test(n) ? 'assist' : /smith/i.test(n) ? 'smith' : /\bez\b/i.test(n) ? 'ez' : /barbell/i.test(n) ? 'bar' : /dumbbell|kettlebell/i.test(n) ? 'db' : /machine|cable|band/i.test(n) ? 'stack' : own ? 'bw' : 'stack'});

function csvRows(text) {
  const t = text.replace(/^\ufeff/, ''), first = t.split('\n')[0], sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',', rows = []; let row = [], v = '', q = false;
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (q) { if (c !== '"') v += c; else if (t[i+1] === '"') { v += c; i++; } else q = false; }
    else if (c === '"' && !v) q = true; else if (c === sep) { row.push(v); v = ''; } else if (c === '\n') { rows.push([...row, v]); row = []; v = ''; } else if (c !== '\r') v += c; }
  if (v || row.length) rows.push([...row, v]); const H = (rows.shift() || []).map(h => h.trim().toLowerCase());
  return {H, rows:rows.filter(r => r.length > 2).map(r => Object.fromEntries(H.map((h, i) => [h, (r[i] ?? '').trim()])))};
}
const MON = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
/* 2026-01-15 18:30:00, or 5 Dec 2025, 11:37: the day, and the moment it began */
const dayOf = s => { const a = s.match(/^(\d{4})-(\d\d)-(\d\d)(?:\D+(\d\d):(\d\d)(?::(\d\d))?)?/), b = !a && s.match(/^(\d{1,2}) ([a-z]{3})[a-z]*\.? (\d{4})(?:\D+(\d{1,2}):(\d\d))?/i), m = b && MON.indexOf(b[2].toLowerCase()) + 1, p = x => String(x || 0).padStart(2, '0'), d = a ? a[1] + a[2] + a[3] : m ? b[3] + p(m) + p(b[1]) : ''; return d && ymd(toDate(d)) === d ? [d, new Date(+d.slice(0, 4), d.slice(4, 6) - 1, +d.slice(6), ...(a || b).slice(4, 7).map(x => +x || 0)).getTime()] : null; };   // no 30 February
let IM = null;   // the file being looked at
function readCsv(text) {
  const {H, rows} = csvRows(text), has = (...L) => L.find(h => H.includes(h)), wk = has('weight_kg','weight_lbs','weight_lb','weight(kg)','weight(lbs)','weight (kg)','weight (lbs)','weight (lb)','weight');
  const from = H.includes('exercise_title') ? 'Hevy' : H.includes('exercise name') && H.includes('set order') ? 'Strong' : H.includes('iswarmup') && H.includes('exercise') ? 'Fitbod' : ''; if (!from || !wk) return null;
  const cn = {Hevy:['exercise_title','start_time','title','set_type'], Strong:['exercise name','date','workout name','set order'], Fitbod:['exercise','date','','iswarmup']}[from], by = new Map(); let left = 0, bad = 0;
  for (const r of rows) {
    const n = r[cn[0]], when = dayOf(r[cn[1]] || ''), kind = (r[cn[3]] || '').toLowerCase(), reps = Math.round(+r.reps), sec = Math.round(+(r.duration_seconds ?? r.seconds ?? r['duration(s)'] ?? 0)), w = Math.abs(+r[wk].replace(',', '.')), u = (wk + ' ' + (r['weight unit'] || '')).match(/kg|lb/i)?.[0].toLowerCase() || ''; if (/rest timer|note/.test(kind)) continue;
    const t = +r.reps ? 0 : sec > 0 && sec <= 86400 ? sec : 0; if (n && when && !t && (r.reps === '' || +r.reps === 0)) { left++; continue; } if (!n || !when || !t && !(reps >= 1 && reps <= 500) || !(w >= 0)) { bad++; continue; }
    const title = cn[2] ? r[cn[2]] : '', key = from === 'Fitbod' ? when[0] : [r[cn[1]], r['workout #'] || '', title].join('|'), L = by.get(key) || {d:when[0], at:when[1], key, day:T(title) || 'Workout', note:T(r['workout notes'] || r.description, 1000), rows:[]}; by.set(key, L);
    L.rows.push({n, w, u, r:t ? 1 : reps, ...(t ? {t} : {}), warm:from === 'Fitbod' ? kind === 'true' : from === 'Hevy' ? kind === 'warmup' : kind === 'w'});
  }
  const logs = [...by.values()]; return {from, left, bad, logs, ask:logs.some(l => l.rows.some(r => r.w && !r.u)), now:S.ui.imu?.[from] || S.unit};   // ask: the file doesn't say what its weights are in
}
/* what would be saved. Ids come from the file, so bringing the same file in twice adds nothing. A workout that was changed over there since gets the new sets, unless you changed it here: src says what it was when it came in */
function bringPlan(m) {
  const sum = l => hash(JSON.stringify([l.sets, l.warm || []].map(L => L.map(s => [s.ex, s.w, s.r, ...(s.t ? [s.t] : [])])))), find = exFinder(), to = new Map(), own = new Map(), add = []; m.logs.forEach(l => l.rows.forEach(r => own.set(r.n, (own.get(r.n) ?? true) && !r.w)));
  const ex = n => { if (!to.has(n)) { let e = find(n); if (!e) { add.push(guessEx(n, own.get(n))); e = add.at(-1).n; } to.set(n, e); } return to.get(n); }, hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h.toString(36); };
  const logs = m.logs.map(l => { const S1 = l.rows.map(r => ({ex:ex(r.n), w:Math.min(MAXW, r1(r.w * ((r.u || m.now) === 'kg' ? LB : 1))), r:r.r, ...(r.t ? {t:r.t} : {}), warm:r.warm})), warm = S1.filter(s => s.warm).map(({ex, w, r, t}) => ({ex, w, r, ...(t ? {t} : {})})); return {id:'in-' + l.d + '-' + hash(m.from + l.key), d:l.d, at:l.at, day:l.day, note:l.note, ...(warm.length ? {warm} : {}), sets:S1.filter(s => !s.warm).map(({ex, w, r, t}) => ({ex, w, r, ...(t ? {t} : {}), x:0, pr:''}))}; }).filter(l => l.sets.length).map(l => ({...l, src:sum(l)}));
  const here = new Map(S.logs.map(l => [l.id, l])), old = logs.filter(l => here.has(l.id)), more = old.filter(l => { const h = here.get(l.id); return l.src !== h.src && sum(h) === h.src; });
  const timed = onlyTimed(logs.flatMap(l => [...l.sets, ...(l.warm || [])]), named()), light = m.logs.filter(l => l.rows.every(r => r.warm)).length;
  return {logs:logs.filter(l => !here.has(l.id)), more, had:old.length - more.length, add, timed, light, known:to.size - add.length};
}
const bringSheet = () => { const m = IM, p = bringPlan(m), L = [...p.logs, ...p.more], all = L.flatMap(l => l.sets), d = L.map(l => l.d).sort(), kinds = new Map(p.add.map(e => [e.n, e.k])), top = all.filter(s => !s.t && !['bw','assist'].includes(kinds.get(s.ex) || EX(s.ex).k)).reduce((a, s) => !a || s.w > a.w ? s : a, null);
  const unit = `${!m.ask ? '' : setRow(tx`Weights in this file`, segs('imUnit', m.now, [['lb','lb'],['kg','kg']]))}`, out = `${m.left ? `<p class="note">${m.left === 1 ? tx`${1} row without reps, like running, is left out.` : tx`${m.left} rows without reps, like running, are left out.`}</p>` : ''}${m.bad ? `<p class="note">${m.bad === 1 ? tx`${1} row couldn’t be read, so it is left out.` : tx`${m.bad} rows couldn’t be read, so they are left out.`}</p>` : ''}${p.light ? `<p class="note">${p.light === 1 ? tx`${1} workout has only warm-ups, so it is left out.` : tx`${p.light} workouts have only warm-ups, so they are left out.`}</p>` : ''}`;
  return `<h2>${tx`From ${m.from}`}</h2>${L.length ? `<div class="two big2"><div><span>${tx`Workouts`}</span><b>${L.length}</b><small>${dShort(d[0], 1) === dShort(d.at(-1), 1) ? dShort(d[0], 1) : tx`${dShort(d[0], 1)} to ${dShort(d.at(-1), 1)}`}</small></div><div><span>${tx`Sets`}</span><b>${all.length}</b><small>${tx`${p.known + p.add.length} exercises`}</small></div></div>
    ${unit}${top ? `<p class="note">${tx`Heaviest set: ${esc(say(top.ex))}, ${W(top.w)} × ${top.r}`}</p>` : ''}
    ${p.add.length ? `<h3>${tx`Added as your own exercises`}</h3><p class="note">${names(p.add.map(e => e.n))}</p>` : ''}${out}${p.more.length ? `<p class="note">${tx`${p.more.length} of these workouts are already here, and get what was changed there since.`}</p>` : ''}${p.had ? `<p class="note">${tx`${p.had} of these workouts are already here.`}</p>` : ''}${btn('imGo', L.length === 1 ? tx`Bring in ${1} workout` : tx`Bring in ${L.length} workouts`, {}, 'main wide')}` : `<p class="lead">${p.had ? tx`All of these workouts are already here.` : tx`No sets with reps in this file.`}</p>${unit}${out}`}`; };
bringSheet.out = 1;
const bringB = row => `<label class="${row ? 'rw' : 'ghost wide'} file">${row === 2 ? `<i class="gl">${ic('down')}</i><span class="tx"><b>${tx`Workouts from another app`}</b></span>${ic('chev')}` : row ? `<span class="tx"><b>${tx`Bring in from Strong, Hevy or Fitbod`}</b></span>${ic('chev')}` : tx`Bring in from Strong, Hevy or Fitbod`}<input type="file" id="i-bring" accept=".csv,text/csv,text/plain"></label>`;
A.imUnit = x => { IM.now = x.k; };
A.imGo = () => { const p = bringPlan(IM), n = p.logs.length + p.more.length, new1 = new Map(p.more.map(l => [l.id, l])); undoable(n === 1 ? tx`${1} workout brought in` : tx`${n} workouts brought in`, asWas(() => { if (S.ui.demo) ownLog(); if (IM.ask) S.ui.imu = {...S.ui.imu, [IM.from]:IM.now}; S.custom = [...S.custom, ...p.add]; S.timed = {...p.timed, ...S.timed}; S.logs = byDay([...S.logs.map(l => new1.has(l.id) ? {...l, sets:new1.get(l.id).sets, warm:new1.get(l.id).warm, src:new1.get(l.id).src} : l), ...p.logs]); named().forEach(mine); dirtyRec(); }, ['custom','timed'])); IM = null; sheetFn = null; if (S.ui.hi) hiIn(); else A.page({p:'history', d:[...p.logs, ...p.more].map(l => l.d).sort().at(-1)}); keepCopy(); };
addEventListener('change', async e => { if (e.target.id !== 'i-bring' || !e.target.files[0]) return; const f = e.target.files[0]; IM = readCsv(await f.text()); if (IM) sheet(bringSheet); else toast(tx`That isn’t a file from Strong, Hevy or Fitbod`, tx`Export your workouts there as CSV first`); draw(); });
