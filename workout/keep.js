/* Not losing the log. The iPhone app keeps a second copy of it, and saves one to a folder you choose, after every workout.
   A workout you forgot to finish is saved for you the next day. */
const shell = v => window.webkit?.messageHandlers?.keep?.postMessage(v);   // a promise in the iPhone app, nothing anywhere else
let KEEP = null, keptLast = '';   // {folder, ok, at}: where copies go, whether the last one arrived, and when
/* one that didn't arrive, here or in the folder, is tried again at the next chance */
let keepHold = 0;   // 1: wait with the copy, what is being done may still be taken back. 2: one was asked for meanwhile
const keepCopy = () => {
  if (keepHold) { keepHold = 2; return; } if (!KEEP || S.ui.demo) return; const now = JSON.stringify([docsOf(), S.ui.body]); if (now === keptLast) return; keptLast = now;
  const again = () => { if (keptLast === now) keptLast = ''; }, was = keepSaved();
  shell({do:'save', text:backup()}).then(r => { KEEP = r; if (!r.here || (r.folder && !r.ok)) again(); if (sheetFn === setSheet || keepSaved() !== was) redrawLater(); }, again); };
/* S.ui.seek: this phone had nothing saved for the page. If there is a copy, that is a log that got lost, so it goes back. It stays on until the copy was looked at, however often the app is opened */
/* a workout begun before the lost log was found stays open. The one that was open in the copy is then saved as it was */
function bringBack(text) {
  const {ses, restEnd} = S, open = ses && !ses.demo && !ses.try; if (open) S.ses = null; const n = restore(text);
  if (open) { if (S.ses && sesCount()[0]) finishSes(); S.ses = ses; S.restEnd = restEnd; } return n > 0;
}
function keepStart() {
  shell({do:'look', back:!!S.ui.seek})?.then(({text, ...r}) => { KEEP = r; const lost = S.ui.seek; S.ui.seek = 0; if (lost && text && bringBack(text)) { S.ui.hi = 0; looks(); toast(tx`Your log is back`, tx`From the copy kept on this phone`); } keepCopy(); redrawLater(); }, () => {});
}
const keepIn = () => KEEP.folder === 'iCloud Drive' ? tx`iCloud Drive` : KEEP.folder === 'On My iPhone' ? tx`On My iPhone` : KEEP.folder;
const keepSaved = () => KEEP.ok ? tx`${keepIn()}, saved ${fmtD(ymd(new Date(KEEP.at)))}` : tx`Couldn’t save to ${keepIn()}. Choose the folder again.`;
const keepRow = () => !KEEP ? '' : KEEP.folder ? `<div class="group kp"><div class="rw"><span class="tx"><b>${tx`Automatic backup`}</b><small class="${KEEP.ok ? '' : 'few'}">${esc(keepSaved())}</small></span></div></div><div class="two2">${btn('keepPick', tx`Change folder`, {}, 'ghost')}${btn('keepOff', tx`Turn off`, {}, 'ghost')}</div>` : btn('keepPick', tx`Back up by itself to a folder`, {}, 'main wide') + keepHow();
const keepHow = () => `<p class="note">${tx`In the list that opens, tap Browse, then iCloud Drive, then Open.`}</p>`;   // iPhone opens it on Recents, which is empty the first time
const keepCard = () => !KEEP || (KEEP.folder ? KEEP.ok : S.ui.nokeep) || S.ui.demo || S.ses || S.logs.length < 3 ? '' : `<section class="hcard chg"><h2>${tx`Keep a copy somewhere safe`}</h2><p class="mut">${KEEP.folder ? esc(keepSaved()) : tx`Choose a folder once, like iCloud Drive. Every workout is then saved there by itself, so a new phone or a deleted app loses nothing.`}</p><div class="two2">${btn('keepPick', tx`Choose a folder`, {}, 'main')}${KEEP.folder ? btn('keepOff', tx`Turn off`, {}, 'ghost') : btn('keepNo', tx`Not now`, {}, 'ghost')}</div>${keepHow()}</section>`;
Object.assign(A, {
  keepPick() { shell({do:'folder', text:S.ui.demo ? '' : backup()})?.then(r => { KEEP = r; if (r.new) { if (r.ok) toast(tx`Saving to ${keepIn()}`, tx`After every workout, by itself`); else toast(keepSaved()); } redrawLater(); }, () => {}); },
  keepOff() { shell({do:'off'})?.then(r => { KEEP = r; redrawLater(); }, () => {}); }, keepNo() { S.ui.nokeep = 1; }
});
/* open since another day, with nothing logged for four hours: you forgot to finish it */
function forgot() {
  const s = S.ses; if (!s || s.try || !sesCount()[0] || running() || sesDay() === today() || Date.now() - (s.t || s.at) < 4 * 36e5) return false;
  let id; const back = asWas(() => { id = finishSes(); }, ['aim']); undoable('', () => { back(); if (S.ses) S.ses.t = Date.now(); }); undoTo.log = id; S.ui.away = 0; toast(tx`Your last workout is saved`, tx`You hadn’t tapped Finish`, 1); keepCopy(); return true;
}
addEventListener('visibilitychange', () => { if (document.hidden) keepCopy(); else if (forgot()) { toTop(); draw(); } });
