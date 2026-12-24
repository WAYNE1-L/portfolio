/* The first time: what this is, and one question. Nothing about you is asked: the first weights are light and the app learns from there.
   S.ui.hi: 1 and 2 are the two pages, 3 is the first one again, opened from Settings. Between 1 and 2 comes one set for practice: 4, or 5 when opened later. 6: from the second page, a plan laid out for you (lay.js). Below 1: the page before them on the web. */
const WEEKS = [[2,'fb3','Whole body each time'], [3,'fb3','Whole body each time'], [4,'ul4','Upper body and lower body in turn'], [5,'phul','Upper body, lower body, push (chest and shoulders), pull (back), legs'], [6,'ppl6','Push (chest and shoulders), pull (back), legs, each twice']];
const hiBar = () => S.unit === 'kg' ? [20, [20,10,5]] : [45, [45,25,10]];
function intro() {
  if (S.ui.hi < 1) return web('hi');
  if (S.ui.hi === 6) return `<main class="wel">${layPage()}</main>`;
  if (S.ui.hi > 3) return tryOut();
  const [bar, pl] = hiBar(), sum = bar + 2 * pl.reduce((a, b) => a + b, 0), row = (i, a, b) => `<div class="hir"><i>${ic(i)}</i><p><b>${a}</b><span>${b}</span></p></div>`, top = l => `<div class="tb">${l}${langB()}</div>`;
  const got = !S.ui.demo && S.logs.length;   // old workouts are already in
  if (S.ui.hi === 2) return `<main class="wel">${top(btn('hiGo', ic('back'), {s:1}, 'glass rnd', tx`Back`))}<h1>${tx`Start with a plan`}</h1><p class="sub">${got ? tx`Your old workouts are in: ${S.logs.length}. Now choose your days.` : tx`You can change everything later.`}</p>
    ${layCard()}<h2>${tx`Or choose the days yourself`}</h2>${group(WEEKS.map(([n, k, t]) => btn('hiWeek', `<b class="dn">${n}</b><span class="tx">${tx(t)}${n === 3 ? `<small>${tx`Good for starting out`}</small>` : ''}</span>${ic('chev')}`, {n, k}, 'rw', tx`${n} days: ${tx(t)}`)).join(''), 'wks')}
    ${got ? btn('hiEnd', tx`Not now`, {}, 'quiet') : `<label class="ghost wide file">${tx`Bring in past workouts`}<input type="file" id="i-old" accept=".csv,.json,text/csv,text/plain,application/json"></label><p class="note mid">${tx`From Strong, Hevy, Fitbod, or a backup from this app.`}</p>${S.ui.demo ? btn('hiSkip', tx`Explore with sample data`, {}, 'quiet') : btn('hiEnd', tx`Not now`, {}, 'quiet')}`}</main>`;
  return `<main class="wel one">${top('<span></span>')}<div class="hib" aria-hidden="true">${barbell(pl, {both:1})}<p><b data-hin="${bar}">${sum}</b><small>${S.unit}</small></p></div>
    <h1>${tx`Welcome to Workout`}</h1><div class="his">${row('bars', tx`It tells you what to lift`, tx`Based on your last workouts, with the reason.`)}${row('ok', tx`One tap logs a set`, tx`Tap the reps you got. The rest timer starts by itself.`)}${row('lock', tx`No account. No setup.`, tx`No height or weight needed. Your log stays on this phone.`)}</div>
    <div class="hif">${S.ui.hi === 3 ? btn('hiEnd', tx`Done`, {}, 'huge') : btn('hiGo', tx`Continue`, {s:4}, 'huge')}</div></main>`;
}
IC.lock = '<rect x="5.500" y="10.500" width="13" height="9.500" rx="2.600"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>';
/* the plates go on one by one and the weight climbs, then the lines come in */
function introIn() {
  const box = $('.hib'), num = box?.querySelector('[data-hin]'); document.querySelectorAll('.hir,.hif').forEach((e, i) => e.animate([{opacity:0, transform:'translateY(16px)'}, {opacity:1, transform:'none'}], {duration:480, delay:wait + 420 + i * 90, easing:OUT, fill:'backwards'})); if (!box) return;
  const [bar, pl] = hiBar(); let w = bar; num.textContent = w;
  box.querySelectorAll('.sl').forEach(s => sidePlates(s).forEach(([, p], i) => p.animate([{transform:`translateX(${s.classList.contains('l') ? -70 : 70}px)`, opacity:0}, {transform:'none', opacity:1}], {duration:520, delay:wait + 260 + i * 260, easing:SPRING, fill:'backwards'})));
  pl.forEach((p, i) => setTimeout(() => { if (!num.isConnected) return; w += 2 * p; num.textContent = w; roll(num, 1); }, wait + 260 + i * 260 + 130));
}
/* One set for practice, on the same bar, keys and clock as a real workout. Each step shows up when the one before is done.
   It lives only here: nothing goes into the log, and no reminder is set. */
const TUREST = 5;
const tuNew = () => ({pl:0, on:0, r:0, end:0, fix:0});   // pl: weight on one side. on: a plate has been on. r: the reps. end: when the rest is over. fix: changing the set you did
let TU = tuNew(), tuT;
const tuAt = () => !TU.r || TU.fix ? TU.on ? 'reps' : 'plate' : TU.end > Date.now() ? 'rest' : 'end';
function tryOut() {
  const at = tuAt(), later = S.ui.hi === 5, w = hiBar()[0] + 2 * TU.pl, pl = platesFor(TU.pl, S.unit).out, left = TU.end - Date.now();
  const top = (h, s) => `<div class="tb">${later ? '<span></span>' : btn('hiGo', ic('back'), {s:1}, 'glass rnd', tx`Back`)}${at === 'end' ? '' : btn('tuOut', tx`Skip`, {}, 'glass')}</div><h1>${h}</h1><p class="sub" aria-live="polite">${s}</p>`;
  if (at === 'rest') return `<main class="wel try">${top(tx`Rest starts by itself`, S.rest ? tx`5 seconds here, ${mmss(S.rest)} in a workout. Then the next set comes up by itself.` : tx`Then the next set comes up by itself.`)}
    <div class="clock ring"><svg viewBox="0 0 200 200" aria-hidden="true">${arc(97.8, 1, 'var(--ok)', 4.4, `class="tur" style="animation-duration:${TUREST}s;animation-delay:${Math.round(left - TUREST * 1e3)}ms"`)}</svg><div><span>${tx`Set ${1} done`}</span><b data-tut>${mmss(Math.ceil(left / 1e3))}</b><span>${w} × ${TU.r}</span></div></div><div class="hif">${btn('tuGo', tx`Skip rest`, {}, 'tint')}</div></main>`;
  if (at === 'end') { const row = (i, a, b) => `<div class="hir"><i>${ic(i)}</i><p><b>${a}</b><span>${b}</span></p></div>`;
    return `<main class="wel try">${top(tx`That’s all it takes`, tx`Practice only, nothing was saved.`)}<div class="sets" style="--n:3">${btn('tuFix', `<span>${w} × ${TU.r}</span>`, {}, 'ok', tx`Set ${1}, ${w} × ${TU.r}. Change it`)}<p class="now">${tx`Set ${2}`}</p><p>${tx`Set ${3}`}</p></div>
    <div class="his">${row('pen', tx`Wrong number?`, tx`Tap a set you did to change it. Try it above.`)}${row('lib', tx`Not sure how to do it?`, tx`Tap the small picture beside its name.`)}${row('bars', tx`How much next time?`, tx`It works that out from what you did today.`)}</div><div class="hif">${btn('tuOut', later ? tx`Done` : tx`Continue`, {}, 'huge')}</div></main>`; }
  const reps = r => btn('tuGot', r === 8 && !TU.r ? `${r}<small>${tx`goal`}</small>` : r, {r}, 'goal' + (r === (TU.r || 8) ? TU.r ? ' was' : ' aim' : ''), tx`${r} reps`);
  return `<main class="wel try">${at === 'plate' ? top(tx`Load the bar`, tx`Tap a plate. One goes on each side.`) : TU.fix ? top(tx`Change this set`, tx`Tap the right number of reps.`) : top(tx`Now do your set`, tx`When you’re done, tap the reps you got. That logs it.`)}
    <div class="stage">${barbell(pl, {both:1})}<p class="wt"><b><span class="n" data-mo="tuw" data-v="${w}">${w}</span><small>${S.unit}</small></b></p>${at === 'plate' ? '' : dis(!pl.length, btn('tuOff', '−', {}, 'rb', tx`Take one off each side`))}</div><div class="rack${at === 'plate' ? ' hey' : ''}">${PLATES[S.unit].map(p => btn('tuOn', p, {p}, COL[S.unit][p], tx`Add ${p} to each side`)).join('')}</div>
    <div data-swap="tu" data-on="${at}">${at === 'plate' ? '' : `<div class="ask"><h2>${tx`Done? Tap the reps you got`}</h2></div><div class="reps"><div>${[6,7,8,9,10].map(reps).join('')}</div></div>`}</div></main>`;
}
/* the seconds, and the end of the rest */
const tuTick = () => { clearTimeout(tuT); const left = TU.end - Date.now(), e = $('[data-tut]'); if (S.ui.hi < 4 || !TU.end) return; if (left <= 0) { TU.end = 0; restCue(); return draw(); } if (e) e.textContent = mmss(Math.ceil(left / 1e3)); tuT = setTimeout(tuTick, left % 1e3 + 15); };
Object.assign(A, {
  tuOn(x) { const n = TU.pl + +x.p; if (n <= (S.unit === 'kg' ? 100 : 225)) TU.pl = n; if (!TU.on) TU.on = 1; feel('tap'); },
  tuOff() { TU.pl -= platesFor(TU.pl, S.unit).out.at(-1) || 0; feel('tap'); },
  tuGot(x) { TU.r = +x.r; feel('done'); if (TU.fix) TU.fix = 0; else { TU.end = Date.now() + TUREST * 1e3; tuTick(); } S.ui.tut = 1; toTop(); },
  tuGo() { TU.end = 0; toTop(); }, tuFix() { TU.fix = 1; toTop(); },
  tuOut() { S.ui.hi = S.ui.hi === 4 ? 2 : 0; TU = tuNew(); toTop(); },
  tuShow() { S.ui.hi = 5; S.ui.page = ''; sheetFn = null; TU = tuNew(); toTop(); }
});
/* pounds in the United States and the two other countries that use them, kilograms elsewhere */
const homeUnit = () => { let r = 'US'; try { r = new Intl.Locale(navigator.language).maximize().region; } catch (e) {} return ['US','LR','MM'].includes(r) ? 'lb' : 'kg'; };
Object.assign(A, {
  hiGo(x) { S.ui.hi = +x.s; TU = tuNew(); toTop(); }, hiEnd() { S.ui.hi = 0; toTop(); }, hiSkip() { S.ui.hi = 0; toTop(); }, hiShow() { S.ui.hi = 3; S.ui.page = ''; sheetFn = null; toTop(); },
  hiWeek(x) { if (S.ui.demo) ownLog(); const p = {...make(x.k, +x.n), at:Date.now()}, i = S.programs.findIndex(q => q.id === x.k); if (i >= 0 && S.programs[i].days.length === +x.n) S.programs[i] = {...p, id:x.k}; else S.programs.push(p); planOn(i >= 0 && S.programs[i].days.length === +x.n ? x.k : p.id); S.ui.hi = 0; S.ui.tab = 'train'; feel('done'); toTop(); }
});
addEventListener('change', async e => { if (e.target.id !== 'i-old' || !e.target.files[0]) return; const t = await e.target.files[0].text(), n = /^\s*\{/.test(t) ? restore(t) : -1; if (n >= 0) { S.ui.hi = 0; looks(); toast(tx`Backup restored`); keepCopy(); } else { IM = readCsv(t); if (IM) sheet(bringSheet); else toast(tx`That file can’t be read`, tx`Choose a CSV from Strong, Hevy or Fitbod, or a backup of this app`); } draw(); });
