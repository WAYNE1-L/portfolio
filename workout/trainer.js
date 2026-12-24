/* What a trainer next to you would say, worked out from the log. No AI and no connection needed.
   1. While you rest: the first set was far from the reps you were after, so the sets still to do get another weight with one tap. Nothing shows when it was about right.
   2. After a workout, on the start screen: what goes up next time, what hasn't been trained, and what is next. */
Object.assign(ZH, {
  'Only {} rep':'只做了 {} 次', 'Only {} reps':'只做了 {} 次', '{} reps, too easy':'做了 {} 次，轻了', 'Drop to {}':'后面减到 {}', 'Go up to {}':'后面加到 {}', 'Take {}':'后面用{}', 'Aim for {} rep':'后面每组 {} 次', 'Aim for {} reps':'后面每组 {} 次',
  'Now {}':'后面已改成{}', 'Now {} rep':'后面已改成 {} 次', 'Now {} reps':'后面已改成 {} 次', 'Back to {}':'改回{}', 'Back to {} reps':'改回 {} 次',
  'What’s next':'接下来', '{} up to {}':'{}加到 {}', '{} down to {}':'{}减到{}', 'Next time: {}.':'下次{}。', 'Next time: {}. {} more goes up too.':'下次{}，另外 {} 个动作也加。', 'Next time: {}. {} more go up too.':'下次{}，另外 {} 个动作也加。', 'Next time, {}: {} for {} reps.':'下次{}做 {}，争取 {} 次。', 'Next time, {}: aim for {} reps.':'下次{}争取 {} 次。', 'Next time, {}: {}.':'下次{}做 {}。',
  'Not trained yet: {}.':'还没练到：{}。', '{} days since you trained {}.':'{1}已经 {0} 天没练了。', 'You hit every muscle in your plan in the last 7 days.':'计划里的部位，最近 7 天都练到了。', 'This time you trained {}.':'这次练了{}。', 'Up next: {}, about {} min.':'下次轮到{}，大约 {} 分钟。'
});

/* ---------- 1. the first set was far off ----------
   At least 2 reps under the range, or 3 over it. Only between the first and the second set, and only while every set left has the weight you just did: once you change one, you have decided.
   A lighter day on purpose (I.k) is meant to be easy. With no weight to take off, the goal gets fewer reps.
   More is one step, like everywhere else. Only the very first time, when the start was a guess, it goes to what the reps say at once */
function fixOf() {
  const L = S.ses?.last, I = L && S.ses.items[L.e], d = I?.sets[L.s], z = I?.sets.find(q => !q.done); if (!d?.done || !z || S.ses.cur !== L.e || S.ses.sel != null || tUnit(I.ex) || d.t || z.t || I.sets.filter(q => q.done).length !== 1 || I.sets.some(q => Math.abs(q.w - d.w) > .05)) return null;
  const n = I.ex, {k, own, heavier, up, rd} = gridOf(n), at = {e:L.e, did:d.r, was:d.w};
  if (d.r <= Math.min(I.lo, z.r) - 2) { const w = easier(n, d.w, d.r, I.lo); return heavier(d.w, w) ? {...at, w, r:I.lo} : {...at, w:d.w, r:Math.max(1, Math.floor(d.r))}; }
  if (d.r < Math.max(I.hi, z.r) + 3 || I.k || (own && d.w <= 0)) return null;
  const one = up(d.w), far = own || I.why !== NEWWHY ? one : rd(e1rm(d.w, d.r) / (1 + (I.hi + 1) / 30)), w = Math.min(MAXW, heavier(far, one) ? far : one); return heavier(w, d.w) ? {...at, w, r:I.lo, more:1} : null;
}
const fixW = (n, w) => gridOf(n).own ? wl(n, w) : W(w), fixS = (n, w) => zh() && /^\d/.test(fixW(n, w)) ? ' ' + fixW(n, w) : fixW(n, w);   // Chinese next to a number gets a space
/* once tapped, the line stays where it is and says so, with the way back, until the next set is logged. There is no message with an Undo: on this page that would be right above the Undo that takes the set away.
   Kept in memory only: gone when the app is opened again */
let fixed = null;
const fixOn = () => { const x = fixed, s = S.ses, L = s?.last; if (!x || !L || x.I !== s.items[L.e] || s.cur !== L.e || s.sel != null || x.I.sets.filter(q => q.done).length !== 1 || !x.d.done || x.d.r !== x.f.did || x.I.sets.some(q => !q.done && (q.w !== x.f.w || q.r !== x.f.r))) return null; return x; };
const fixRow = () => { const x = fixOn(), f = x ? x.f : fixOf(); if (!f) return ''; const n = S.ses.items[f.e].ex, w = fixW(n, f.w), same = f.w === f.was, row = (t, a, b) => `<div class="fix"><span>${t}</span>${btn(a, b, {}, 'chip')}</div>`;
  if (x) return same ? row(f.r === 1 ? tx`Now ${f.r} rep` : tx`Now ${f.r} reps`, 'unfix', tx`Back to ${x.r} reps`) : row(tx`Now ${fixS(n, f.w)}`, 'unfix', tx`Back to ${fixS(n, f.was)}`);
  return row(f.more ? tx`${f.did} reps, too easy` : f.did === 1 ? tx`Only ${f.did} rep` : tx`Only ${f.did} reps`, 'fix', same ? f.r === 1 ? tx`Aim for ${f.r} rep` : tx`Aim for ${f.r} reps` : EX(n).k === 'assist' ? tx`Take ${fixS(n, f.w)}` : f.more ? tx`Go up to ${w}` : tx`Drop to ${w}`); };
Object.assign(A, {
  fix() {
    const f = fixOf(); if (!f) return; const I = S.ses.items[f.e], d = I.sets[S.ses.last.s], L = I.sets.filter(q => !q.done), all = [...I.sets], was = new Map(L.map(q => [q, {...q}])); noUndo();
    /* what you were told to do is the new target, unless it is more weight: going back to the old one is still on target. lo: fewer reps than the range, for these sets only */
    L.forEach(q => { q.w = f.w; q.r = f.r; if (!f.more) q.tw = f.w; if (f.r < I.lo) q.lo = f.r; }); if (f.more) d.up = 1; S.ses.own = 1; feel('tap');
    fixed = {I, d, f, r:was.get(L[0]).r, back() { delete d.up; I.sets.forEach(q => { const o = was.get(q) || (all.includes(q) ? 0 : was.get(L.at(-1))); if (q.done || !o) return; q.w = o.w; q.r = o.r; q.tw = o.tw; if (o.lo) q.lo = o.lo; else delete q.lo; }); }};   // a set added since took over the changed numbers, so it goes back too
  },
  unfix() { const x = fixOn(); fixed = null; if (x) { x.back(); feel('tap'); } }
});

/* ---------- 2. after the workout ---------- */
function nextUp(l) {
  if (!l.sets.length || S.ui.demo) return ''; const p = P(), names = [...new Set(l.sets.map(s => s.ex))], k0 = nextDay(), all = [...p.days.slice(k0), ...p.days.slice(0, k0)].flatMap(d => d.items), out = [];   // an exercise on several days: the one that comes first
  const next = n => { const x = all.find(x => x.ex === n) || newItem(n); const g = suggest(n, x.lo, x.hi, x.sets); return {...g, w:Math.min(MAXW, g.w)}; }, best = n => l.sets.filter(s => s.ex === n).map(s => s.w).reduce((a, b) => gridOf(n).heavier(b, a) ? b : a);
  const up = names.filter(n => !tUnit(n)).map(n => [n, next(n)]).filter(([n, g]) => gridOf(n).heavier(g.w, best(n))), main = names.find(n => tUnit(n) !== 60) || names[0];
  const g = next(main), r = up.length - 2, t = list(up.slice(0, 2).map(([n, g]) => EX(n).k === 'assist' ? tx`${say(n)} down to ${wl(n, g.w)}` : tx`${say(n)} up to ${fixW(n, g.w)}`));
  out.push(r === 1 ? tx`Next time: ${t}. ${r} more goes up too.` : r > 1 ? tx`Next time: ${t}. ${r} more go up too.` : up.length ? tx`Next time: ${t}.` : g.t ? tx`Next time, ${say(main)}: ${setOf(main, g)}.` : EX(main).k === 'bw' && !g.w ? tx`Next time, ${say(main)}: aim for ${g.r} reps.` : tx`Next time, ${say(main)}: ${fixW(main, g.w)} for ${g.r} reps.`);
  /* in the first round of a plan most of it is still to come, so it isn't held against you */
  const M = Object.keys(weekSets(p)).map(m => [m, lastTrained(m)]), never = M.filter(m => !m[1]).map(m => say(m[0])), old = M.filter(m => m[1]).sort((a, b) => a[1] < b[1] ? -1 : 1)[0], off = old ? daysAgo(old[1]) : 0, now = MUSCLES.filter(m => perMuscle(l.sets)[m]).map(m => low(say(m)));
  if (off >= 7) out.push(tx`${off} days since you trained ${low(say(old[0]))}.`); else if (never.length && S.logs.length >= p.days.length) out.push(tx`Not trained yet: ${never.length > 3 ? tx`${list(never.slice(0, 3))} and more` : list(never)}.`); else if (never.length) { if (now.length) out.push(tx`This time you trained ${list(now)}.`); } else if (M.length) out.push(tx`You hit every muscle in your plan in the last 7 days.`);
  const d = p.days[k0]; if (d?.items.length) out.push(tx`Up next: ${dayN(d).t}, about ${coMin(d.items)} min.`);
  return `<section class="hcard nup"><h2>${tx`What’s next`}</h2>${out.map(t => `<p>${esc(t)}</p>`).join('')}</section>`;
}
