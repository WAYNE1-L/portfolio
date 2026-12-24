/* The first time: one page that says what this is, and three ways in: begin, have a plan laid out (lay.js), or bring in past workouts. Nothing is asked on it. The first weights are light and the app learns from there, and the start screen says once that the rest is in Settings (tipCard).
   S.ui.hi: 1 is that page, 3 the same page opened from Settings. Also from Settings, 2: how many days a week, 5: one set for practice, and 6: a plan laid out for you (lay.js), from the first page or from the days. S.ui.hb: which of the two, to go back to. Below 1: the page before it on the web. */
const WEEKS = [[2,'fb3','Whole body each time'], [3,'fb3','Whole body each time'], [4,'ul4','Upper body and lower body in turn'], [5,'phul','Upper body, lower body, push (chest and shoulders), pull (back), legs'], [6,'ppl6','Push (chest and shoulders), pull (back), legs, each twice']];
const hiBar = () => S.unit === 'kg' ? [20, [20,5]] : [45, [45,10]];
function intro() {
  if (S.ui.hi < 1) return web('hi');
  if (S.ui.hi === 6) return `<main class="wel">${layPage()}</main>`;
  if (S.ui.hi > 3) return tryOut();
  if (S.ui.hi === 2) return `<main class="wel"><div class="tb">${btn('hiEnd', ic('back'), {}, 'glass rnd', tx`Back`)}</div><h1>${tx`Start with a plan`}</h1><p class="sub">${tx`You can change everything later.`}</p>
    ${layCard()}<h2>${tx`Or choose the days yourself`}</h2>${group(WEEKS.map(([n, k, t]) => btn('hiWeek', `<b class="dn">${n}</b><span class="tx">${tx(t)}${n === 3 ? `<small>${tx`Good for starting out`}</small>` : ''}</span>${ic('chev')}`, {n, k}, 'rw', tx`${n} days: ${tx(t)}`)).join(''), 'wks')}</main>`;
  const [bar, pl] = hiBar(), row = (i, a, b) => `<div class="hir"><i>${ic(i)}</i><p><b>${a}</b><span>${b}</span></p></div>`;
  return `<main class="wel one"><section class="blk hib" aria-hidden="true"><b>${say('Barbell Bench Press')}</b><div>${bigN(bar + 2 * pl.reduce((a, b) => a + b, 0), {extra:'data-hin'})}${sidePic(pl)}</div><p><b>8</b><small>${tx`reps`}</small></p></section>
    <h1>${tx`Welcome to Workout`}</h1><div class="his">${row('bars', tx`It tells you what to lift`, tx`Based on your last workouts, with the reason.`)}${row('ok', tx`One tap logs a set`, tx`Tap the reps you got. The rest timer starts by itself.`)}${row('lock', tx`No account. No setup.`, tx`No height or weight needed. Your log stays on this phone.`)}</div>
    <div class="hif">${S.ui.hi === 3 ? btn('hiEnd', tx`Done`, {}, 'huge') : `${btn('hiStart', tx`Start now`, {}, 'huge')}${btn('lay', layName(), {}, 'ghost wide')}<label class="quiet file">${tx`Bring in past workouts`}<input type="file" id="i-old" accept=".csv,.json,text/csv,text/plain,application/json"></label><p class="note mid">${tx`From Strong, Hevy, Fitbod, or a backup from this app.`}</p>`}</div></main>`;
}
IC.lock = '<rect x="5.500" y="10.500" width="13" height="9.500" rx="2.600"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>';
/* the plates go on one by one and the weight climbs, then the lines come in */
function introIn() {
  const box = $('.hib'), num = box?.querySelector('[data-hin]'), up = (e, i) => e.animate([{opacity:0, transform:'translateY(16px)'}, {opacity:1, transform:'none'}], {duration:480, delay:wait + 420 + i * 90, easing:OUT, fill:'backwards'}); document.querySelectorAll('.hir,.hif').forEach(up); if (!box) return;
  const [bar, pl] = hiBar(); let w = bar; num.textContent = w; up(box.querySelector('p'), 0);
  box.querySelectorAll('.spl rect[width="11"]').forEach((p, i) => p.animate([{transform:'translateX(46px)', opacity:0}, {transform:'none', opacity:1}], {duration:520, delay:wait + 260 + i * 260, easing:SPRING, fill:'backwards'}));
  pl.forEach((p, i) => setTimeout(() => { if (!num.isConnected) return; w += 2 * p; num.textContent = w; roll(num, 1); }, wait + 260 + i * 260 + 130));
}
/* One set for practice, on the same block, key and clock as a real workout. Each step shows up when the one before is done.
   It lives only here: nothing goes into the log, and no reminder is set. */
const TUREST = 5;
const tuNew = () => ({w:S.unit === 'kg' ? 40 : 95, r:0, end:0, fix:0});   // r: the reps. end: when the rest is over. fix: changing the set you did
let TU = tuNew(), tuT;
const tuAt = () => !TU.r || TU.fix ? 'set' : TU.end > Date.now() ? 'rest' : 'end';
function tryOut() {
  const at = tuAt(), kg = S.unit === 'kg', bar = hiBar()[0], pl = platesFor((TU.w - bar) / 2, S.unit).out, left = TU.end - Date.now(), by = kg ? 2.5 : 5;
  const top = (h, s) => `<header class="top"><h1>${h}</h1><div class="tb">${at === 'end' ? '' : btn('tuOut', tx`Skip`, {}, 'ghost')}</div><p class="sub" aria-live="polite">${s}</p></header>`;
  if (at === 'rest') { const page = `${top(tx`Rest starts by itself`, S.rest ? tx`5 seconds here, ${mmss(S.rest)} in a workout. Then the next set comes up by itself.` : tx`Then the next set comes up by itself.`)}<p class="did">${tx`Set ${1}, ${TU.w + ' × ' + TU.r}. Logged.`}</p>${bigN(mmss(Math.ceil(left / 1e3)), {cls:'clk', like:'0:00', extra:'data-tut'})}
    <div class="nxt"><div><span>${tx`Next, set ${2}`}</span>${bigN(TU.w + ' × 8')}</div>${pl.length ? sidePic(pl) : ''}</div><div class="nxb">${btn('tuGo', tx`Skip rest`, {}, 'huge')}</div>`;
    return `<main class="wel try"><div class="rs0">${page}</div><div class="rsw" data-rsw inert aria-hidden="true" style="--len:${TUREST}s;--at:-${(TUREST - left / 1e3).toFixed(2)}s"><div class="blk">${page.replace(/ data-a="[^"]*"/g, '')}</div></div></main>`; }
  if (at === 'end') { const row = (i, a, b) => `<div class="hir"><i>${ic(i)}</i><p><b>${a}</b><span>${b}</span></p></div>`, line = (n, r) => `<i>${n}</i><b>${TU.w} × ${r}</b><i>${n > 1 ? '' : ic('ok')}</i>`;
    return `<main class="wel try">${top(tx`That’s all it takes`, tx`Practice only, nothing was saved.`)}<div class="sets">${btn('tuFix', line(1, TU.r), {}, 'ok', tx`Set ${1}, ${TU.w} × ${TU.r}. Change it`)}${[2, 3].map(n => `<button type="button" disabled>${line(n, 8)}</button>`).join('')}</div>
    <div class="his">${row('pen', tx`Wrong number?`, tx`Tap a set you did to change it. Try it above.`)}${row('lib', tx`Not sure how to do it?`, tx`Tap the small picture beside its name.`)}${row('bars', tx`How much next time?`, tx`It works that out from what you did today.`)}</div><div class="hif">${btn('tuOut', tx`Done`, {}, 'huge')}</div></main>`; }
  const r0 = TU.r || 8, few = [5, 6, 7, 8, 9, 10, 11].filter(r => r !== r0);
  return `<main class="wel try">${TU.fix ? top(tx`Change this set`, tx`Tap the right number of reps.`) : top(tx`Now do your set`, tx`When you’re done, tap the reps you got. That logs it.`)}
    <section class="blk todo"><div class="bt"><b>${tx`Set ${1}`}</b><span>${say('Barbell Bench Press')}</span></div><div class="wt">${bigN(TU.w, {mo:'tuw'})}</div><div class="adj">${btn('tuW', '−' + by, {by:-by}, '', tx`Less weight`)}<span class="mid1">${sidePic(pl)}<span>${pl.length ? sideTxt(pl) : tx`Just the bar`}</span></span>${btn('tuW', '+' + by, {by}, '', tx`More weight`)}</div>
    <div class="reps" role="group" aria-label="${tx`Tap the reps you got`}">${btn('tuGot', `<b>${r0}</b><small>${tx`reps`}</small>`, {r:r0}, 'aim', tx`${r0} reps`)}<div>${few.map(r => btn('tuGot', r, {r}, '', tx`${r} reps`)).join('')}</div></div></section></main>`;
}
/* the seconds, and the end of the rest */
const tuTick = () => { clearTimeout(tuT); const left = TU.end - Date.now(), L = document.querySelectorAll('[data-tut]'); if (S.ui.hi !== 5 || !TU.end) return; if (left <= 0) { TU.end = 0; restCue(); return draw(); } L.forEach(e => { e.textContent = mmss(Math.ceil(left / 1e3)); }); tuT = setTimeout(tuTick, left % 1e3 + 15); };
Object.assign(A, {
  tuW(x) { TU.w = clamp(TU.w + +x.by, hiBar()[0], S.unit === 'kg' ? 220 : 495); feel('tap'); },
  tuGot(x) { TU.r = +x.r; feel('done'); if (TU.fix) TU.fix = 0; else { TU.end = Date.now() + TUREST * 1e3; tuTick(); } toTop(); },
  tuGo() { TU.end = 0; toTop(); }, tuFix() { TU.fix = 1; toTop(); },
  tuOut() { S.ui.hi = 0; TU = tuNew(); toTop(); },
  tuShow() { S.ui.hi = 5; S.ui.page = ''; sheetFn = null; TU = tuNew(); toTop(); }
});
/* pounds in the United States and the two other countries that use them, kilograms elsewhere */
const homeUnit = () => { let r = 'US'; try { r = new Intl.Locale(navigator.language).maximize().region; } catch (e) {} return ['US','LR','MM'].includes(r) ? 'lb' : 'kg'; };
const hiIn = () => { S.ui.hi = 0; S.ui.tip = 1; S.ui.tab = 'train'; toTop(); };   // in for the first time
Object.assign(A, {
  hiGo(x) { S.ui.hi = +x.s; toTop(); }, hiEnd() { S.ui.hi = 0; toTop(); }, hiStart() { if (S.ui.demo) ownLog(); hiIn(); feel('done'); }, hiShow() { S.ui.hi = 3; S.ui.page = ''; sheetFn = null; toTop(); }, hiDays() { S.ui.hi = 2; S.ui.page = ''; sheetFn = null; toTop(); },
  tipGo() { S.ui.tip = 0; A.settings(); }, tipNo() { S.ui.tip = 0; },
  hiWeek(x) { undoable(tx`Program ready`, asWas(() => { if (S.ui.demo) ownLog(); const p = {...make(x.k, +x.n), at:Date.now()}, J = JSON.stringify, was = S.programs.find(q => q.id === x.k && J(q.days) === J(p.days)); if (!was) S.programs.push(p); planOn((was || p).id); })); S.ui.hi = 0; S.ui.tab = 'plan'; feel('done'); toTop(); }   // a plan you have changed is left as it is, and a new one comes beside it
});
addEventListener('change', async e => { if (e.target.id !== 'i-old' || !e.target.files[0]) return; const t = await e.target.files[0].text(), n = /^\s*\{/.test(t) ? restore(t) : -1; if (n >= 0) { S.ui.hi = 0; looks(); toast(tx`Backup restored`); keepCopy(); } else { IM = readCsv(t); if (IM) sheet(bringSheet); else toast(tx`That file can’t be read`, tx`Choose a CSV from Strong, Hevy or Fitbod, or a backup of this app`); } draw(); });
