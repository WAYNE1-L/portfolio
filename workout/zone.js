/* Every part of the body has its own colour, and a page takes the colour of what it is about. The colours themselves are in app.css (--z-chest and so on). data-z on any element gives it, and all that is inside, that colour. */
const ZONE = {Chest:'chest', Back:'back', Traps:'back', 'Lower back':'back', Shoulders:'sho', 'Rear delts':'sho', Neck:'sho', Biceps:'arm', Triceps:'arm', Forearms:'arm', Abs:'abs', Cardio:'cardio'};
const zoneM = m => ZONE[m] || 'leg';
const zoneEx = n => tUnit(n) === 60 ? 'cardio' : zoneM(EX(n).m);
/* a day of the plan, or the sets of a workout: the colour of what it begins with */
const zoneOf = L => L?.length ? zoneEx(L[0].ex) : 'none', dayZone = d => zoneOf(d?.items);
const dot = z => `<i class="dot" data-z="${z}"></i>`;
/* what the page on the screen is about */
function zoneNow() {
  if (S.ui.hi) return 'chest';
  if (S.ui.page) return {food:'arm', lib:LV.g ? zoneM(LV.g) : 'sho'}[S.ui.page] || (['ai','report','lay','setup'].includes(S.ui.page) ? zoneDay() : 'none');
  if (inSes()) { const {I} = at(); return I ? zoneEx(I.ex) : 'none'; }
  if (tabNow() === 'plan') return dayZone(P().days[S.ui.g?.d ?? today0().i]);
  if (tabNow() === 'trend' && S.ui.tk !== 'log') return S.ui.tk === 'lift' ? trLift() ? zoneEx(trLift()) : 'none' : 'body';
  return zoneDay();
}
const zoneDay = () => S.ses?.items.length ? zoneOf(S.ses.items) : dayZone(today0().d);

/* ---------- big numbers: as wide as the ink itself, so they line up with the text and fill the room they get ---------- */
const BIGF = '800 100px -apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif', inkC = document.createElement('canvas').getContext('2d'), inks = {};
const ink = t => inks[t] ??= (() => { inkC.font = BIGF; const m = inkC.measureText(t), l = m.actualBoundingBoxLeft; return {l, w:l + m.actualBoundingBoxRight - 5 * (t.length - 1), h:m.actualBoundingBoxAscent, d:Math.max(0, m.actualBoundingBoxDescent)}; })();
/* like: what it is measured as, when that is not what it says (a clock keeps still while it runs). mo: a name for the motion code, and the number counts to its new value */
const bigN = (v, {cls = '', mo = '', u = '', like = '', extra = ''} = {}) => { const t = v + u, m = ink(like || t); return `<svg class="bn ${cls}" viewBox="0 0 ${m.w.toFixed(1)} ${m.h.toFixed(1)}" preserveAspectRatio="xMinYMax meet" style="--ar:${(m.w / m.h).toFixed(3)}" ${/role=/.test(extra) ? extra : cls === 'clk' ? 'role="timer"' : 'aria-hidden="true"'}><text x="${m.l.toFixed(1)}" y="${m.h.toFixed(1)}"${mo ? ` data-mo="${mo}" data-v="${v}"${u ? ` data-u="${u}"` : ''}` : ''}${/role=/.test(extra) ? '' : ' ' + extra}>${t}</text></svg>`; };
