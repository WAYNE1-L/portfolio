/* Apple Health, only in the iPhone app: a finished workout is added to it by itself. Only when it began and ended, and the name of the day. Calories would be a guess, so there are none.
   S.ui.hk: the workouts Health has, so they aren't sent again. Sending one twice does no harm, Health keeps one of each.
   S.ui.hkX: the ones you deleted or took back, to come out of Health. Nothing else ever comes out: not when a log gets lost, not when a restore is undone. */
const hkAsk = v => window.webkit?.messageHandlers?.health?.postMessage(v);
let HK = null, hkT = 0;   // {on, ok}: turned on here, and allowed by the phone
/* a few minutes is a workout typed in afterwards, half a day is one left open: neither says when you trained */
const hkFits = l => l.end - l.at >= 3e5 && l.end - l.at <= 18e6 && !l.id.startsWith('sample-');
/* a deletion or another date can come in while Health is still answering. hkN: how often each was taken out, so an answer only settles what it was asked for. hkRun: only the latest round puts anything in */
let hkRun = 0; const hkN = {};
async function hkSync() {
  if (!HK?.on || S.ui.demo) return; const run = ++hkRun, logs = () => S.logs.filter(hkFits);
  const send = async (put, drop) => { const n = drop.map(id => hkN[id]), {done, gone, ...r} = await hkAsk({do:'sync', put, drop}); HK = r; S.ui.hk = [...new Set([...arr(S.ui.hk), ...done])].filter(id => !gone.includes(id)); S.ui.hkX = arr(S.ui.hkX).filter(id => !gone.includes(id) || hkN[id] !== n[drop.indexOf(id)]); save(); };
  try {
    const old = arr(S.ui.hkX).filter(id => logs().some(l => l.id === id)); if (old.length) { await send([], old); if (run !== hkRun) return; }   // moved to another day, or deleted and back again: it comes out first, and goes in as it is now. Not before Health says it is out
    const had = arr(S.ui.hk), drop = arr(S.ui.hkX); await send(logs().filter(l => !had.includes(l.id) && !drop.includes(l.id)).map(l => ({id:l.id, at:l.at, end:l.end, name:say(l.day)})), drop); if (sheetFn === setSheet) redrawLater();
  } catch (e) {}
}
const hkOut = id => { if (!HK?.on && !arr(S.ui.hk).includes(id)) return; hkN[id] = (hkN[id] || 0) + 1; S.ui.hk = arr(S.ui.hk).filter(x => x !== id); S.ui.hkX = [...arr(S.ui.hkX), id]; };
const hkSoon = () => { clearTimeout(hkT); hkT = setTimeout(hkSync, 6000); };   // once Undo is gone. Leaving the app before that does it at once
const hkTold = r => { HK = r; hkSync(); redrawLater(); };
const hkStart = () => { hkAsk({do:'look'})?.then(hkTold, () => {}); };
const hkRow = () => { if (!HK) return ''; const on = HK.on && HK.ok, n = arr(S.ui.hk).length; return `<h3>${tx`Apple Health`}</h3><div class="group"><label class="rw ck"><span class="tx"><b>${tx`Add finished workouts to Apple Health`}</b></span><input type="checkbox" id="i-hk" data-c="hk" ${on ? 'checked' : ''}></label></div>
  ${HK.on && !HK.ok ? `<p class="note few">${tx`Not allowed yet. In iPhone Settings, open Privacy & Security, Health, then Workout, and turn on Workouts.`}</p>` : on ? `<p class="note">${n ? n === 1 ? tx`${1} workout added so far.` : tx`${n} workouts added so far.` : tx`The next workout you finish is added by itself.`}</p>` : ''}
  <p class="note">${tx`Only when you trained and for how long, so apps that read Apple Health can see it. No calories, as they would only be a guess. Workouts under 5 minutes or over 5 hours are left out.`}</p>`; };
C.hk = (v, x, el) => { const was = HK; HK = {on:el.checked, ok:true}; hkAsk({do:el.checked ? 'on' : 'off'}).then(hkTold, () => { HK = was; redrawLater(); }); };
addEventListener('visibilitychange', hkSync);   // on the way out with a new workout, and back in, where it may have been allowed or not meanwhile
