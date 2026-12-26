/* The demo of the web version: the same app, opened with a few months of made-up workouts, measurements, food and a conversation with the assistant. web/build.mjs puts it in right before app.js, and only there. What it keeps is apart from the app (apart.js).
   Nothing here is anybody's: the workouts and measurements come from sample.js, the food from the lists below. The answers of the assistant are written here, with the numbers of this log filled in. It asks no AI and has no invitation. */
Object.assign(ZH, {
  'Demo':'演示', ', made-up data':'，数据是编的', 'Demo, made-up data':'演示，数据是编的', 'Close this page and the demo starts over':'关掉这个网页，演示就从头开始', 'Reset':'恢复原样', 'Get the app':'去正式版', 'Back to how it was':'已恢复原样', 'This is the demo':'这里是演示', 'Bring in your own workouts in the real app.':'自己的记录，到正式版里导入。', 'The data here is made up, so there is nothing to back up.':'这里的数据是编的，不用备份。',
  'Example':'示例', 'The answers here are examples. The demo isn’t connected to an AI.':'这里的问答是编好的示例，演示版不接 AI。', 'Slept well, everything felt light.':'昨晚睡得好，今天很轻松。', 'Gym was busy, short rests.':'人多，休息得短。',
  'You trained {} times in the last four weeks. {} went from {} to {}, and your weight from {} to {}. Keep to this plan: add weight once you reach all the reps.':'最近四周练了 {} 次。{}从 {} 加到 {}，体重从 {} 到 {}。照现在的计划练，每组都做满就加重量。',
  'In the last seven days you ate about {} g of protein a day. For building muscle at your weight, that is enough. The lowest day had only {} g: on days like that, a glass of milk or some tofu makes up for it.':'最近七天，平均每天吃了 {} 克蛋白质。按你的体重，增肌够用了。最少的一天只有 {} 克，那样的日子加一杯牛奶或一块豆腐就补上了。'
});
const DEMO = {
  /* what you eat at which hour, one of each: [food, how much of it] */
  eat:[[8, [[['oats',60],['milk',250],['egg',100],['banana',118]], [['jianbing',250],['plainsoymilk',300]], [['wholebread',64],['egg',150],['milk',250]], [['baozi',160],['chayedan',100],['plainsoymilk',300]]]],
    [12, [[['rice',300],['chickenbreast',200],['broccoli',150]], [['niuroumian',750],['chayedan',50]], [['rice',300],['kungpao',250],['chaoqingcai',150]], [['rice',300],['qingjiaorousi',250],['fanqiedantang',250]], [['pasta',350],['beef90',180]]]],
    [16, [[['whey',30],['banana',118],['almonds',28]], [['greek',170],['blueberries',100],['oats',40]], [['apple',180],['almonds',42]], []]],
    [19, [[['rice',250],['salmon',180],['bokchoy',150]], [['rice',250],['fanqiechaodan',250],['chaoqingcai',150]], [['sweetpotato',300],['steak',200],['lettuce',100]], [['jiaozi',400]], [['rice',250],['mapodoufu',250],['shrimp',150]]]]],
  /* the workouts with a record, as in the ids of sample.js: which week, which day of the plan. 90, 68, 48, 31 and 13 days ago, so every month has one or two */
  up:{'1-0':'Barbell Bench Press', '4-1':'Leg Press', '7-0':'Barbell Bench Press', '9-2':'Lat Pulldown', '12-0':'Barbell Bench Press'},
  fill() {
    sample(); S.ui.demo = 0; S.ui.hi = 0; S.ui.body.forEach(b => { b.length = 3; }); { const W = S.ui.body.filter(b => b[1] === 'weight'); W.slice(1).forEach((b, i) => S.ui.body.push([ymd(new Date(toDate(b[0]).getTime() - 36e5 * 84)), 'weight', r1((b[2] + W[i][2]) / 2 + (i % 2 ? .4 : -.3))])); S.ui.body.sort((a, b) => a[0] < b[0] ? -1 : 1); } const L = S.logs, t = today(), t0 = Date.now(), dice = (i, n) => (i * 7919 % 101 * 31 + i) % n, at = (d, h, m = 0) => { const x = toDate(d); x.setHours(h, m, 0, 0); return x.getTime(); };
    /* the weights are written in pounds: in kilograms they go to what can really be put on. In sample.js every exercise gets heavier every other week, so every workout would have a record. Here it is like with people: the weight stays, only the later sets catch up, and every two to three weeks one exercise goes up (this.up). It ends at the weight sample.js ends at. sample.js stays as it is: the app knows by it which workouts on a phone are samples from before (wroteIn) */
    { const to = new Map(), age = new Map(), left = n => L.filter(l => l.sets.some(z => z.ex === n));
      for (const n of new Set(L.flatMap(l => l.sets.map(z => z.ex)))) { const st = stepOf(n), mine = left(n), ups = mine.filter(l => this.up[l.id.slice(7)] === n).length; to.set(n, Math.max(st * (ups + 1), Math.round(Math.max(...mine.flatMap(l => l.sets.filter(z => z.ex === n).map(z => z.tw))) / st) * st) - st * ups); age.set(n, 0); }
      L.forEach((l, i) => new Set(l.sets.map(z => z.ex)).forEach(n => { const st = stepOf(n), mine = l.sets.filter(z => z.ex === n), {lo} = mine[0], best = lo + 2; if (this.up[l.id.slice(7)] === n) { to.set(n, to.get(n) + st); age.set(n, 0); }
        const a = age.get(n), later = left(n).filter(x => L.indexOf(x) > i).length, off = later ? later < 3 || dice(i, 3) === 0 ? 1 : 0 : 0; age.set(n, a + 1); mine.forEach((z, s) => { z.w = z.tw = to.get(n); z.r = s ? Math.max(lo - 1, best - Math.max(0, Math.min(3, s - Math.floor(a / 4))) - off) : best; }); })); }
    /* then when it was, how long it took, and the records it made on the way */
    S.logs = []; L.forEach((l, i) => { l.at = at(l.d, 18, dice(i, 50)); l.end = l.at + (52 + dice(i + 3, 22)) * 6e4; l.sets.forEach((z, j) => { z.pr = prCheck(z.ex, z.w, z.r, z.t, l.sets.slice(0, j).filter(y => y.ex === z.ex)) || ''; }); S.logs.push(l); dirtyRec(); });
    L.at(-2).note = tx`Slept well, everything felt light.`; L.at(-5).note = tx`Gym was busy, short rests.`; S.next = L.length ? (P().days.findIndex(d => d.name === L.at(-1).day) + 1) % P().days.length : 0;
    /* what was eaten in the last seven weeks. Today only as far as it is by now */
    for (let n = 48; n >= 0; n--) { const d = back1(n), M = []; if (n && dice(n, 13) === 5) continue; this.eat.forEach(([h, choice], k) => choice[dice(n * 5 + k * 3 + 1, choice.length)].forEach(([id, q], j) => { const e = at(d, h, 10 + j); if (e > t0) return; const f = BASIC.get('c-' + id); if (!S.foods.some(y => y.id === f.id)) fPut(f); M.push({at:e, f:f.id, q, u:f.u, v:fVal(f, q)}); })); if (M.length) S.meals[d] = M; }
    S.combos = [{id:'demo', n:tx`Breakfast`, s:1, L:this.eat[0][1][0].map(([id, q]) => ['c-' + id, q])}];
    S.me = {goal:['grow', back1(60)], level:['some', back1(60)], minutes:['60', back1(60)], eating:['more', back1(20)]};
    /* two questions from yesterday, answered with what is in this log */
    const B = 'Barbell Bench Press', from = back1(28), done = S.logs.filter(l => l.d >= from).length, top = l => Math.max(...l.sets.filter(z => z.ex === B).map(z => z.w)), bench = S.logs.filter(l => l.sets.some(z => z.ex === B)), W = bodyPts('weight'), w0 = W.findLast(p => p.d <= from) || W[0], eaten = Array.from({length:7}, (_, i) => fSum(back1(i + 1))).filter(v => v[1]);
    const say2 = (q, text, ago) => ({q, text, auto:0, at:at(back1(1), 21, 0) - ago * 6e4, who:'free', st:'', ch:[], pid:P().id, unit:S.unit, len:S.len, days:[], seen:1}), kg = v => `${v} ${bUnit('weight')}`;
    AIS.talk = [say2(tx`Am I eating enough protein?`, tx`In the last seven days you ate about ${Math.round(eaten.reduce((a, v) => a + v[1], 0) / Math.max(1, eaten.length))} g of protein a day. For building muscle at your weight, that is enough. The lowest day had only ${Math.round(Math.min(...eaten.map(v => v[1])))} g: on days like that, a glass of milk or some tofu makes up for it.`, 0),
      say2(tx`How is it going lately?`, tx`You trained ${done} times in the last four weeks. ${say(B)} went from ${wl(B, top(bench.findLast(l => l.d <= from) || bench[0]))} to ${wl(B, top(bench.at(-1)))}, and your weight from ${kg(w0.v)} to ${kg(W.at(-1).v)}. Keep to this plan: add weight once you reach all the reps.`, 3)]; aiSave(); return true;
  },
  no() { toast(tx`This is the demo`, tx`Bring in your own workouts in the real app.`); }
};
WEB.fill = () => DEMO.fill(); WEB.freeLeft = () => ''; WEB.kept = () => tx`Close this page and the demo starts over`;
/* no AI: neither the page to connect one, nor a line that asks for it */
pages.setup = pages.join = () => `${head(tx`About me and AI`).replace('data-p=""', 'data-p="ai"')}${coCard()}<p class="note">${tx`The answers here are examples. The demo isn’t connected to an AI.`}</p>`;
{ const p = pages.ai; pages.ai = () => p().replaceAll(gap(tx`Answered by ${aiName('free')}`), tx`Example`).replace(tx`Not connected to an AI. You can still have workouts laid out here.`, tx`The answers here are examples. The demo isn’t connected to an AI.`).replace(btn('page', tx`Connect an AI`, {p:'setup'}, 'chip'), ''); }
/* your own log goes into the real app, not in here, where it is gone with the tab */
addEventListener('click', e => { if (!e.target.closest?.('label.file')) return; e.preventDefault(); e.stopPropagation(); DEMO.no(); }, true);
DEMO.last = () => { A.dl = A.repCsv = () => toast(tx`This is the demo`, tx`The data here is made up, so there is nothing to back up.`); };   // app.js comes after this file and has its own, so it calls this right before it starts
Object.assign(A, {
  demoBack() { booted = false; localStorage.clear(); sessionStorage.clear(); sessionStorage.setItem('demo-back', 1); history.scrollRestoration = 'manual'; location.reload(); }
});
/* a picture you share says that it is the demo */
{ const mark = (c, x, y, k) => { const g = c.getContext('2d'), css = getComputedStyle(document.documentElement); g.save(); g.setTransform(k, 0, 0, k, 0, 0); g.font = '650 14px -apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.globalAlpha = .64; g.fillStyle = css.getPropertyValue('--ink').trim(); g.fillText(tx`Demo, made-up data`, x, y); g.restore(); return c; }, r = drawReport; drawReport = m => mark(r(m), 24, 22, 3); }
/* the bar at the top, on every page */
const demoBar = Object.assign(document.createElement('div'), {id:'demo'}); $('#app').before(demoBar); let demoSaid = '';
const demoShow = () => { const h = `<div><p><b>${tx`Demo`}</b><span>${tx`, made-up data`}</span></p>${btn('demoBack', tx`Reset`)}<a href="../workout/">${tx`Get the app`}</a></div>`; if (h !== demoSaid) demoBar.innerHTML = demoSaid = h; };
{ const r = render; render = () => { r(); demoShow(); if (booted && sessionStorage.getItem('demo-back')) { sessionStorage.removeItem('demo-back'); setTimeout(() => toast(tx`Back to how it was`), 300); } }; }
window.DEMO = DEMO;
