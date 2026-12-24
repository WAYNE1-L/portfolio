/* Form check, the way in: choose or film a video of a set. The screen itself is in form/ and only loads when it is used. */
IC.film = '<rect x="3" y="6.5" width="12" height="11" rx="3"/><path d="M15 10.8l5-2.8v8l-5-2.8z"/>';
const filmOf = n => typeof fact === 'function' ? fact(EX(n)) : null;   // what the exercise library says about it
const filmable = n => !['s','c'].includes(filmOf(n)?.t);   // stretches and cardio have no reps to look at
const filmB = n => !filmable(n) ? '' : btn('film', ic('film') + `<span>${tx`Film your form`}</span>`, {n}, 'ghost film');
const filmR = n => !filmable(n) ? '' : btn('film', `<i class="gl">${ic('film')}</i><span class="tx"><b>${tx`Check form from a video`}</b></span>${ic('chev')}`, {n}, 'rw mvr');
const filmPick = document.createElement('input'); filmPick.type = 'file'; filmPick.accept = 'video/*'; filmPick.hidden = true; filmPick.id = 'filmpick'; document.body.append(filmPick);
let filmFor = null;                      // {n: exercise, ses, z: the workout and the set it can fill in}
const filmSet = x => x.z && S.ses === x.ses && !x.z.done && S.ses.items.some(i => i.ex === x.n && i.sets.includes(x.z)) ? x.z : null;   // only while that very set is still there and not logged
const filmGo = x => { filmFor = x; filmPick.value = ''; filmPick.click(); import('./form/form.js').then(m => m.warm(), () => {}); };
filmPick.addEventListener('change', async () => {
  const f = filmPick.files[0], x = filmFor; if (!f || !x) return; const z = filmSet(x);
  try { (await import('./form/form.js')).open(f, {name:say(x.n), ex:x.n, muscle:EX(x.n).m, info:filmOf(x.n), other:() => filmGo(x), onReps:z && !z.t ? n => { if (!filmSet(x)) return toast(tx`That set has changed`, tx`Nothing was filled in`); z.r = clamp(n, 1, 50); S.ses.own = 1; feel('tap'); draw(); toast(z.r === 1 ? tx`Set to ${z.r} rep` : tx`Set to ${z.r} reps`, tx`Log it when you’re ready`); } : null}); }
  catch (e) { toast(tx`Form check couldn’t open`, tx`Close the app and try again`); }
});
A.film = x => { sheetFn = null; filmGo({n:x.n, ses:S.ses, z:x.s != null && S.ses?.items[+x.e]?.sets[+x.s]}); };
A.filmAny = () => openPick(n => { sheetFn = null; filmGo({n}); });
