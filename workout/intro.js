/* The first time: what this is, and one question. Nothing about you is asked: the first weights are light and the app learns from there.
   S.ui.hi: 1 and 2 are the two pages, 3 is the first one again, opened from Settings. Below 1: the page before them on the web. */
const WEEKS = [[2,'fb3','Whole body each time'], [3,'fb3','Whole body each time'], [4,'ul4','Upper body and lower body in turn'], [5,'phul','Upper body, lower body, push (chest and shoulders), pull (back), legs'], [6,'ppl6','Push (chest and shoulders), pull (back), legs, each twice']];
const hiBar = () => S.unit === 'kg' ? [20, [20,10,5]] : [45, [45,25,10]];
function intro() {
  if (S.ui.hi < 1) return web('hi');
  const [bar, pl] = hiBar(), sum = bar + 2 * pl.reduce((a, b) => a + b, 0), row = (i, a, b) => `<div class="hir"><i>${ic(i)}</i><p><b>${a}</b><span>${b}</span></p></div>`, top = l => `<div class="tb">${l}${langB()}</div>`;
  const got = !S.ui.demo && S.logs.length;   // old workouts are already in
  if (S.ui.hi === 2) return `<main class="wel">${top(btn('hiGo', ic('back'), {s:1}, 'glass rnd', tx`Back`))}<h1>${tx`How many days a week?`}</h1><p class="sub">${got ? tx`Your old workouts are in: ${S.logs.length}. Now choose your days.` : tx`Your plan is made from this. You can change everything later.`}</p>
    ${group(WEEKS.map(([n, k, t]) => btn('hiWeek', `<b class="dn">${n}</b><span class="tx">${tx(t)}${n === 3 ? `<small>${tx`Good for starting out`}</small>` : ''}</span>${ic('chev')}`, {n, k}, 'rw', tx`${n} days: ${tx(t)}`)).join(''), 'wks')}
    ${got ? btn('hiEnd', tx`Not now`, {}, 'quiet') : `<label class="ghost wide file">${tx`Bring in past workouts`}<input type="file" id="i-old" accept=".csv,.json,text/csv,text/plain,application/json"></label><p class="note mid">${tx`From Strong, Hevy, Fitbod, or a backup from this app.`}</p>${btn('hiSkip', tx`Explore with sample data`, {}, 'quiet')}`}</main>`;
  return `<main class="wel one">${top('<span></span>')}<div class="hib" aria-hidden="true">${barbell(pl, {both:1})}<p><b data-hin="${bar}">${sum}</b><small>${S.unit}</small></p></div>
    <h1>${tx`Welcome to ${tx('Workout')}`}</h1><div class="his">${row('bars', tx`It tells you what to lift`, tx`Based on your last workouts, with the reason.`)}${row('ok', tx`One tap logs a set`, tx`Tap the reps you got. The rest timer starts by itself.`)}${row('lock', tx`No account. No setup.`, tx`No height or weight needed. Your log stays on this phone.`)}</div>
    <div class="hif">${S.ui.hi === 3 ? btn('hiEnd', tx`Done`, {}, 'huge') : btn('hiGo', tx`Continue`, {s:2}, 'huge')}</div></main>`;
}
IC.lock = '<rect x="5.500" y="10.500" width="13" height="9.500" rx="2.600"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>';
/* the plates go on one by one and the weight climbs, then the lines come in */
function introIn() {
  const box = $('.hib'), num = box?.querySelector('[data-hin]'); document.querySelectorAll('.hir,.hif').forEach((e, i) => e.animate([{opacity:0, transform:'translateY(16px)'}, {opacity:1, transform:'none'}], {duration:480, delay:wait + 420 + i * 90, easing:OUT, fill:'backwards'})); if (!box) return;
  const [bar, pl] = hiBar(); let w = bar; num.textContent = w;
  box.querySelectorAll('.sl').forEach(s => sidePlates(s).forEach(([, p], i) => p.animate([{transform:`translateX(${s.classList.contains('l') ? -70 : 70}px)`, opacity:0}, {transform:'none', opacity:1}], {duration:520, delay:wait + 260 + i * 260, easing:SPRING, fill:'backwards'})));
  pl.forEach((p, i) => setTimeout(() => { if (!num.isConnected) return; w += 2 * p; num.textContent = w; roll(num, 1); }, wait + 260 + i * 260 + 130));
}
/* pounds in the United States and the two other countries that use them, kilograms elsewhere */
const homeUnit = () => { let r = 'US'; try { r = new Intl.Locale(navigator.language).maximize().region; } catch (e) {} return ['US','LR','MM'].includes(r) ? 'lb' : 'kg'; };
Object.assign(A, {
  hiGo(x) { S.ui.hi = +x.s; toTop(); }, hiEnd() { S.ui.hi = 0; toTop(); }, hiSkip() { S.ui.hi = 0; toTop(); }, hiShow() { S.ui.hi = 3; S.ui.page = ''; sheetFn = null; toTop(); },
  hiWeek(x) { if (S.ui.demo) ownLog(); const p = {...make(x.k, +x.n), at:Date.now()}, i = S.programs.findIndex(q => q.id === x.k); if (i >= 0 && S.programs[i].days.length === +x.n) S.programs[i] = {...p, id:x.k}; else S.programs.push(p); S.active = i >= 0 && S.programs[i].days.length === +x.n ? x.k : p.id; S.next = 0; S.ui.day = null; S.ui.hi = 0; S.ui.tab = 'train'; feel('done'); toTop(); }
});
addEventListener('change', async e => { if (e.target.id !== 'i-old' || !e.target.files[0]) return; const t = await e.target.files[0].text(), n = /^\s*\{/.test(t) ? restore(t) : -1; if (n >= 0) { S.ui.hi = 0; looks(); toast(tx`Backup restored`); keepCopy(); } else { IM = readCsv(t); if (IM) sheet(bringSheet); else toast(tx`That file can’t be read`, tx`Choose a CSV from Strong, Hevy or Fitbod, or a backup of this app`); } draw(); });
