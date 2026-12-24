/* What a trainer next to you would do, worked out from the log. No AI and no connection needed.
   1. The first set was much too heavy: the sets left get lighter by themselves. Nothing on the page says so, "Next" just has the new numbers.
   2. After a workout, on the start screen: what goes up next time, what hasn't been trained, and what is next. */
Object.assign(ZH, {
  '{} up to {}':'{}加到 {}', '{} down to {}':'{}减到{}', 'Next time: {}.':'下次{}。', 'Next time: {}. {} more goes up too.':'下次{}，另外 {} 个动作也加。', 'Next time: {}. {} more go up too.':'下次{}，另外 {} 个动作也加。', 'Next time, {}: {} for {} reps.':'下次{}做 {}，争取 {} 次。', 'Next time, {}: aim for {} reps.':'下次{}争取 {} 次。', 'Next time, {}: {}.':'下次{}做 {}。',
  'Not trained yet: {}.':'还没练到：{}。', '{} days since you trained {}.':'{1}已经 {0} 天没练了。', 'You hit every muscle in your plan in the last 7 days.':'计划里的部位，最近 7 天都练到了。', 'This time you trained {}.':'这次练了{}。', 'Up next':'下一次', '{}, about {} min':'{}，约 {} 分钟'
});

/* ---------- 1. the first set was too heavy ----------
   At least 2 reps under the range in the first set: the sets after it get lighter. A weight you chose yourself (hand) or agreed with the assistant is yours, and isn't touched.
   It never goes up by itself. One step can be a third more on a small dumbbell, and with enough reps in every set it goes up next time anyway.
   Each lighter set keeps what it had in b: w, tw, r and lo. Changing or taking back the first set puts that back, then it is worked out again */
function easeOf(I) {
  const [d, ...M] = I.sets, L = M.filter(q => !q.done), same = (a, b) => Math.abs(a - b) < .05; if (!d.done || !L.length || M.some(q => q.done && !q.b) || tUnit(I.ex) || d.t || !same(d.w, d.tw ?? d.w) || L.some(q => q.t || q.run || !same(q.w, d.w))) return null;
  if (d.r > Math.min(I.lo, ...L.map(q => q.r)) - 2) return null; const w = easier(I.ex, d.w, d.r, I.lo);
  return gridOf(I.ex).heavier(d.w, w) ? {w, r:I.lo} : {w:d.w, r:Math.max(1, Math.floor(d.r))};   // with no weight to take off, the goal gets fewer reps
}
/* after a set was logged, changed or taken back */
function easeSet(I) {
  if (!I || I.hand || I.why === AIWHY) return; const M = I.sets.slice(1);
  M.forEach(q => { if (q.lo != null && !q.b) q.b = {w:q.w, tw:q.tw ?? q.w, r:I.lo}; });   // fewer reps from the version before this one, which didn't keep what they were
  M.forEach(q => { if (q.done || !q.b) return; const {lo, ...b} = q.b; delete q.b; delete q.lo; Object.assign(q, b, lo ? {lo} : {}); });
  const f = easeOf(I); if (f) M.forEach(q => { if (q.done) return; q.b = {w:q.w, tw:q.tw ?? q.w, r:q.r, ...(q.lo ? {lo:q.lo} : {})}; q.w = q.tw = f.w; q.r = f.r; if (f.r < I.lo) q.lo = f.r; });   // lo: fewer reps than the range, for these sets only
}
const fixW = (n, w) => gridOf(n).own ? wl(n, w) : W(w);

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
  const k = p.days.map((_, i) => (k0 + i) % p.days.length).find(i => p.days[i].items.length), d = p.days[k]; return `<section class="hcard nup">${out.map(t => `<p>${esc(t)}</p>`).join('')}${d ? restRow(tx`Up next`, esc(tx`${dayN(d).t}, about ${coMin(d.items)} min`), k) : p.days.length ? btn('days', `<b>${tx`Another day`}</b><span></span>${ic('chev')}`, {}, 'nx3') : ''}</section>`;
}
