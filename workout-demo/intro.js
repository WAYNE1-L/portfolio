/* The first time: one page that says what this is, and asks one thing: new to this, or trained before. The first gets shown around while training (gdNow), the second nothing extra. Smaller, two other ways in: have a plan laid out (lay.js), or bring in past workouts. The first weights are light and the app learns from there, and the start screen says once that the rest is in Settings (tipCard).
   S.ui.hi: 1 is that page, 3 the same page opened from Settings. Also from Settings, 2: how many days a week, and 6: a plan laid out for you (lay.js), from the first page or from the days. S.ui.hb: which of the two, to go back to. Below 1: the page before it on the web. */
const WEEKS = [[2,'fb3','Whole body each time'], [3,'fb3','Whole body each time'], [4,'ul4','Upper body and lower body in turn'], [5,'phul','Upper body, lower body, push (chest and shoulders), pull (back), legs'], [6,'ppl6','Push (chest and shoulders), pull (back), legs, each twice']];
const hiBar = () => S.unit === 'kg' ? [20, [20,5]] : [45, [45,10]];
function intro() {
  if (S.ui.hi < 1) return web('hi');
  if (S.ui.hi === 6) return `<main class="wel">${layPage()}</main>`;
  if (S.ui.hi === 2) return `<main class="wel"><div class="tb">${btn('hiEnd', ic('back'), {}, 'glass rnd', tx`Back`)}</div><h1>${tx`Start with a plan`}</h1><p class="sub">${tx`You can change everything later.`}</p>
    ${layCard()}<h2>${tx`Or choose the days yourself`}</h2>${group(WEEKS.map(([n, k, t]) => btn('hiWeek', `<b class="dn">${n}</b><span class="tx">${tx(t)}${n === 3 ? `<small>${tx`Good for starting out`}</small>` : ''}</span>${ic('chev')}`, {n, k}, 'rw', tx`${n} days: ${tx(t)}`)).join(''), 'wks')}</main>`;
  const [bar, pl] = hiBar(), row = (i, a, b) => `<div class="hir"><i>${ic(i)}</i><p><b>${a}</b><span>${b}</span></p></div>`;
  return `<main class="wel one"><section class="sec hib" aria-hidden="true"><b>${say('Barbell Bench Press')}</b><div>${bigN(bar + 2 * pl.reduce((a, b) => a + b, 0), {extra:'data-hin'})}${sidePic(pl)}</div><p><b>8</b><small>${tx`reps`}</small></p></section>
    <h1>${tx`Welcome to Workout`}</h1><div class="his">${row('bars', tx`It tells you what to lift`, tx`Based on your last workouts, with the reason.`)}${row('ok', tx`One tap logs a set`, tx`Tap the reps you got. The rest timer starts by itself.`)}${row('lock', tx`No account. No setup.`, tx`No height or weight needed. Your log stays on this phone.`)}</div>
    <div class="hif">${S.ui.hi === 3 ? btn('hiEnd', tx`Done`, {}, 'huge') : `<div class="hi2">${btn('hiNew', `<b>${tx`New to this`}</b><small>${tx`Shows you how`}</small>`, {}, 'huge')}${btn('hiStart', `<b>${tx`Trained before`}</b><small>${tx`Straight in`}</small>`, {}, 'ghost')}</div><div class="hil">${btn('lay', layName(), {}, 'quiet')}<label class="quiet file">${tx`Bring in past workouts`}<input type="file" id="i-old" accept=".csv,.json,text/csv,text/plain,application/json"></label></div><p class="note mid">${tx`From Strong, Hevy, Fitbod, or a backup from this app.`}</p>`}</div></main>`;
}
IC.lock = '<rect x="5.500" y="10.500" width="13" height="9.500" rx="2.600"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>';
/* the plates go on one by one and the weight climbs, then the lines come in */
function introIn() {
  const box = $('.hib'), num = box?.querySelector('[data-hin]'), up = (e, i) => e.animate([{opacity:0, transform:'translateY(16px)'}, {opacity:1, transform:'none'}], {duration:480, delay:wait + 420 + i * 90, easing:OUT, fill:'backwards'}); document.querySelectorAll('.hir,.hif').forEach(up); if (!box) return;
  const [bar, pl] = hiBar(); let w = bar; num.textContent = w; up(box.querySelector('p'), 0);
  box.querySelectorAll('.spl rect[width="11"]').forEach((p, i) => p.animate([{transform:'translateX(46px)', opacity:0}, {transform:'none', opacity:1}], {duration:520, delay:wait + 260 + i * 260, easing:SPRING, fill:'backwards'}));
  pl.forEach((p, i) => setTimeout(() => { if (!num.isConnected) return; w += 2 * p; num.textContent = w; roll(num, 1); }, wait + 260 + i * 260 + 130));
}
/* Shown around while you train, on the real pages. One line at a time, where it is needed, with the thing to tap lit up; doing it, or going on without it, ends it. Then nothing is left of it.
   S.ui.gd: what you have done of it. Not there: nobody is being shown around. Practice has one of its own, so it changes nothing about the real one. */
const gdAt = () => S.ses?.try ? S.ses : S.ui;
const gdNow = I => {
  const g = gdAt().gd, some = S.ses.items.some(y => y.sets.some(z => z.done)); if (!g) return '';
  return !g.look && !some && hasHow(I.ex) ? 'look' : !g.got ? tUnit(I.ex) ? 'time' : 'got' : !some ? '' : !g.wt && !noKg(I.ex) ? 'wt' : !g.swap && (S.ses.try || !I.sets.some(z => z.done)) ? 'swap' : '';   // the next exercise: that is when its machine can be taken
};
const gdDid = k => { const o = gdAt(), g = o.gd; if (!g) return; g[k] = 1; if (g.got && g.wt && g.swap) delete o.gd; };
const gdLine = k => k ? `<div class="gd"><p aria-live="polite">${{look:tx`Not sure how? Tap the small picture`, got:tx`Do your set, then tap the reps you got`, time:tx`Start the timer, then do your set`, wt:tx`Too light or too heavy? Tap − or +`, swap:tx`Machine taken? Tap the name to swap it`}[k]}</p>${btn('gdOut', tx`Skip tutorial`, {}, 'quiet')}</div>` : '';
/* the first rest there ever is says that the time can be changed, where the keys for it come. S.ui.rt: which rest that was, or 1 once you tapped it */
const rtTip = () => { const k = [S.ses.at, S.ses.last.e, S.ses.last.s].join(), o = gdAt(); o.rt ??= k; return o.rt === k; };
/* from Settings: three sets of one exercise on the same pages, for practice (try). They never get into the log or a backup (finishSes, docsOf), and leaving ends it. With a workout open it is shown in that one */
const tryNew = () => { const x = today0().d?.items.find(x => !tUnit(x.ex) && !selfW(x.ex) && hasHow(x.ex)) || newItem('Barbell Bench Press'); S.ses = {prog:'', pid:'', di:-1, day:'Workout', at:Date.now(), cur:0, sel:null, last:null, note:'', try:1, gd:{}, items:[sesItem({...x, sets:3})]}; };
Object.assign(A, {
  gdOut() { if (S.ses?.try) A.leave(); else delete S.ui.gd; },
  tuShow() { if (S.ses && !S.ses.try) { S.ui.gd = {}; delete S.ui.rt; } S.ui.page = ''; S.ui.away = 0; sheetFn = null; noUndo(); if (!S.ses || S.ses.try) tryNew(); toTop(); }
});
/* pounds in the United States and the two other countries that use them, kilograms elsewhere */
const homeUnit = () => { let r = 'US'; try { r = new Intl.Locale(navigator.language).maximize().region; } catch (e) {} return ['US','LR','MM'].includes(r) ? 'lb' : 'kg'; };
const hiIn = () => { S.ui.hi = 0; S.ui.tip = 1; S.ui.tab = 'train'; toTop(); };   // in for the first time
Object.assign(A, {
  hiGo(x) { S.ui.hi = +x.s; toTop(); }, hiEnd() { S.ui.hi = 0; toTop(); }, hiStart() { if (S.ui.demo) ownLog(); hiIn(); delete S.ui.gd; feel('done'); }, hiNew() { A.hiStart(); S.ui.gd = {}; }, hiShow() { S.ui.hi = 3; S.ui.page = ''; sheetFn = null; toTop(); }, hiDays() { S.ui.hi = 2; S.ui.page = ''; sheetFn = null; toTop(); },
  tipGo() { S.ui.tip = 0; A.settings(); },
  hiWeek(x) { undoable(tx`Program ready`, asWas(() => { if (S.ui.demo) ownLog(); const p = {...make(x.k, +x.n), at:Date.now()}, J = JSON.stringify, was = S.programs.find(q => q.id === x.k && J(q.days) === J(p.days)); if (!was) S.programs.push(p); planOn((was || p).id); })); S.ui.hi = 0; S.ui.tab = 'plan'; feel('done'); toTop(); }   // a plan you have changed is left as it is, and a new one comes beside it
});
addEventListener('change', async e => { if (e.target.id !== 'i-old' || !e.target.files[0]) return; const t = await e.target.files[0].text(), n = /^\s*\{/.test(t) ? restore(t) : -1; if (n >= 0) { S.ui.hi = 0; looks(); toast(tx`Backup restored`); keepCopy(); } else { IM = readCsv(t); if (IM) sheet(bringSheet); else toast(tx`That file can’t be read`, tx`Choose a CSV from Strong, Hevy or Fitbod, or a backup of this app`); } draw(); });
