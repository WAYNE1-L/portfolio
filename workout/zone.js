/* Every part of the body has its own colour, to tell what is trained. The app itself has another, one for everything you tap (data-z="th"). The colours themselves are in app.css (--z-chest and so on). data-z on any element gives it, and all that is inside, that colour. */
const ZONE = {Chest:'chest', Back:'back', Traps:'back', 'Lower back':'back', Shoulders:'sho', 'Rear delts':'sho', Neck:'sho', Biceps:'arm', Triceps:'arm', Forearms:'arm', Abs:'abs', Cardio:'cardio'};
const zoneM = m => ZONE[m] || 'leg';
const zoneEx = n => tUnit(n) === 60 ? 'cardio' : zoneM(EX(n).m);
/* a day of the plan, or the sets of a workout: the colour of what it begins with */
const zoneOf = L => L?.length ? zoneEx(L[0].ex) : 'none', dayZone = d => zoneOf(d?.items);
const dot = z => `<i class="dot" data-z="${z}"></i>`;
/* light or dark, and the colour of the app: the green of the first version, or the one you chose (S.tint). With S.mono the parts of the body are in that colour too.
   Whatever you pick can be read: a surface is made light enough for the black on it, a word dark enough for a white page. Gold, delete red and warnings stay as they are */
const TINT0 = '#b4fa16', TINTS = [['', 'Black and green'], ['#ff7350', 'Orange'], ['#6ba3ff', 'Blue'], ['#45d6a0', 'Mint'], ['#ffc24a', 'Yellow'], ['#b98cff', 'Purple'], ['#ff8ec2', 'Pink']];
const lum = c => { const [r, g, b] = c.map(x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const toward = (c, to, ok) => { let x = c; for (let i = 1; i <= 100 && !ok(lum(x)); i++) x = c.map(v => v + (to - v) * i / 100); return x; };
const brighter = (c, ok) => { const top = 255 / Math.max(1, ...c); let x = c; for (let i = 1; i <= 50 && !ok(lum(x)); i++) x = c.map(v => v * (1 + (top - 1) * i / 50)); return toward(x, 255, ok); };   // its own colour turned up first, white only after that, or a dark blue would end up grey
const tintOf = (hex, light) => {
  const c = [1,3,5].map(i => parseInt(hex.slice(i, i + 2), 16)), css = x => `rgb(${x.map(Math.round).join(' ')})`, fill = toward(brighter(c, l => l >= .33), 0, l => !light || l <= .735);
  return {fill:css(fill), text:css(light ? toward(fill, 0, l => l <= .16) : fill), tape:css(light ? fill : fill.map(v => v * .62))};
};
function dress() {
  setTheme(S.theme); const e = document.documentElement, T = tintOf(S.tint || TINT0, e.dataset.theme === 'light'), put = (k, v) => S.mono ? e.style.setProperty(k, v) : e.style.removeProperty(k);
  e.style.setProperty('--th', T.fill); e.style.setProperty('--tht', T.text);
  e.toggleAttribute('data-one', S.mono); for (const z of ['chest','back','leg','sho','arm','abs','cardio','body']) { put('--z-' + z, T.fill); put('--zt-' + z, T.text); } put('--bl', T.tape);
}
/* what the page on the screen is about. Most are about no part of the body: those are in the colour of the app */
function zoneNow() {
  if (S.ui.page === 'lib' && LV.g) return zoneM(LV.g);
  if (!S.ui.hi && !S.ui.page && !inSes() && tabNow() === 'trend' && S.ui.tk !== 'log') return S.ui.tk === 'lift' ? trLift() ? zoneEx(trLift()) : 'th' : 'body';
  return 'th';
}
const zoneDay = () => S.ses?.items.length ? zoneOf(S.ses.items) : dayZone(today0().d);

/* ---------- big numbers: as wide as the ink itself, so they line up with the text and fill the room they get ---------- */
const BIGF = '800 100px -apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif', inkC = document.createElement('canvas').getContext('2d'), inks = {};
const ink = t => inks[t] ??= (() => { inkC.font = BIGF; const m = inkC.measureText(t), l = m.actualBoundingBoxLeft; return {l, w:l + m.actualBoundingBoxRight - 5 * (t.length - 1), h:m.actualBoundingBoxAscent, d:Math.max(0, m.actualBoundingBoxDescent)}; })();
/* like: what it is measured as, when that is not what it says (a clock keeps still while it runs). mo: a name for the motion code, and the number counts to its new value */
const bigN = (v, {cls = '', mo = '', u = '', like = '', extra = ''} = {}) => { const t = v + u, m = ink(like || t); return `<svg class="bn ${cls}" viewBox="0 0 ${m.w.toFixed(1)} ${m.h.toFixed(1)}" preserveAspectRatio="xMinYMax meet" style="--ar:${(m.w / m.h).toFixed(3)}" ${/role=/.test(extra) ? extra : cls === 'clk' ? 'role="timer"' : 'aria-hidden="true"'}><text x="${m.l.toFixed(1)}" y="${m.h.toFixed(1)}"${mo ? ` data-mo="${mo}" data-v="${v}"${u ? ` data-u="${u}"` : ''}` : ''}${/role=/.test(extra) ? '' : ' ' + extra}>${t}</text></svg>`; };
