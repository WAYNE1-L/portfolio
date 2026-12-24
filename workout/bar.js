/* The bar at the bottom: four places, and the round button of the assistant, which always stays. What is in the four, in which order and with which icon is yours: hold the bar, or go to More.
   S.bar: the four as [entry, icon], icon '' is the one that belongs to it. Empty until you change something. Today is always one of them. */
const BAR0 = ['train', 'plan', 'trend', 'more'].map(k => [k, '']);
/* what can go in: the name, the icon, and what a tap does. A place without a page of its own opens a sheet */
const BARE = {
  train:['Today','cal'], plan:['Plan','list'], trend:['Progress','bars'], more:['More','dots'],
  food:['Food','food', () => A.food()], lib:['Exercises','lib', () => A.lib()], hist:['History','history', () => A.page({p:'history'})], report:['Report','rcpt', () => A.page({p:'report'})],
  body:['Measure','body', () => A.bForm()], plates:['Plates','plate', () => A.plates({})], film:['Form','film', () => A.filmAny()], settings:['Settings','gear', () => A.settings()]
};
const BARI = ['cal','home','play','list','pen','ok','bars','trend','history','records','bar','db','kb','plate','stack','lift','body','heart','food','scan','lib','film','rcpt','gear'];
IC.bbar = '<rect x="3.500" y="4.500" width="17" height="15" rx="4"/><path d="M7 15.500h2.400M11 15.500h2.400M15 15.500h2" stroke-width="2.600"/>';
Object.assign(ZH, {'Help':'帮忙', 'Bottom bar':'底栏', 'Measure':'体重围度', 'Plates':'配重计算', 'Form':'看动作', 'Report':'报告', 'Tap a place below to change it. Drag it to another place.':'点下面的一格来改，按住拖动换位置。', 'What it opens':'点了去哪', 'Icon':'图标', 'Icon {}':'图标 {}', 'Today always stays in the bar.':'「今天」一直留在底栏。', 'The assistant always stays here':'助手固定在这里', '{}. Change it here, move it with the arrow keys':'{}，在上面改，用左右键换位置', 'The bar is as it was':'底栏恢复了'});
const barL = () => { const L = S.bar, K = L.map(b => b[0]); return L.length === 4 && new Set(K).size === 4 && K.includes('train') && K.every(k => Object.hasOwn(BARE, k)) ? L.map(([k, i]) => [k, BARI.includes(i) ? i : '']) : BAR0; };
const barHas = k => barL().some(b => b[0] === k), barAt = k => { const i = barL().findIndex(b => b[0] === k); return i < 0 ? 4 : i; };
/* the one you are in. A page that has no place in the bar belongs to More */
const barNow = () => { const t = tabNow(); return S.ui.page && barHas(S.ui.page) ? S.ui.page : t === 'trend' && S.ui.tk === 'log' && barHas('hist') ? 'hist' : barHas(t) ? t : barHas('more') ? 'more' : ''; };
let BE = 0;   // the place you are changing
const barIc = ([k, i]) => ic(i || BARE[k][1]);
const nav = () => { const L = barL(), edit = S.ui.page === 'bar', now = edit ? L[BE][0] : barNow();
  return `<nav class="tabs${edit ? ' bed' : ''}" aria-label="${tx`Sections`}">${edit ? '' : back1B()}<div class="glass" data-ind="tabs">${L.map((b, i) => { const n = tx(BARE[b[0]][0]); return `<button type="button" data-a="${edit ? 'barB' : 'go'}" data-t="${b[0]}"${edit ? ` data-i="${i}" data-grip="tab" data-id="${b[0]}" class="${i === BE ? 'on' : ''}" aria-label="${esc(tx`${n}. Change it here, move it with the arrow keys`)}"` : ''} aria-current="${now === b[0]}">${barIc(b)}<span>${n}</span></button>`; }).join('')}</div>${btn(edit ? 'barStar' : 'page', ic('ai'), {p:'ai'}, 'glass star', tx`Assistant`)}</nav>`; };
/* changing it: the bar itself is what you change, and what you choose from is above it */
pages.bar = () => { const L = barL(), [k, i] = L[BE] || L[BE = 0], own = BARE[k][1], I = [own, ...BARI.filter(x => x !== own)].slice(0, 24);
  return `${head(tx`Bottom bar`, tx`Tap a place below to change it. Drag it to another place.`)}<div data-swap="be" data-on="${k}" data-pos="${BE}"><h2>${tx`What it opens`}</h2>${k === 'train' ? `<p class="lead">${tx`Today always stays in the bar.`}</p>` : `<div class="binm">${Object.keys(BARE).filter(x => x !== 'train').map(x => btn('barK', `${ic(BARE[x][1])}<span>${tx(BARE[x][0])}</span>`, {k:x}, x === k ? 'on' : '')).join('')}</div>`}
  <h2>${tx`Icon`}</h2><div class="barc">${I.map((x, n) => btn('barI', ic(x), {k:x}, x === (i || own) ? 'on' : '', tx`Icon ${n + 1}`)).join('')}</div></div>${S.bar.length ? btn('barBack', tx`Put it back as it was`, {}, 'ghost wide') : ''}`; };
const barSet = L => { S.bar = JSON.stringify(L) === JSON.stringify(BAR0) ? [] : L; };
Object.assign(A, {
  barEdit(x) { sheetFn = null; BE = Math.max(0, barL().findIndex(b => b[0] === x?.t)); S.ui.page = 'bar'; toTop(); },
  barB(x) { BE = +x.i; feel('pick'); }, barStar() { toast(tx`The assistant always stays here`); },
  barI(x) { const L = barL().map(b => [...b]); L[BE][1] = x.k === BARE[L[BE][0]][1] ? '' : x.k; barSet(L); feel('pick'); },
  /* one that is in the bar already changes places with this one */
  barK(x) { const L = barL().map(b => [...b]), j = L.findIndex(b => b[0] === x.k); if (j === BE) return; if (j < 0) L[BE] = [x.k, '']; else [L[BE], L[j]] = [L[j], L[BE]]; barSet(L); feel('pick'); },
  barMv(x) { const L = barL().map(b => [...b]); mv(L, +x.i, +x.by); barSet(L); BE = +x.i + +x.by; },
  barBack() { const was = S.bar; S.bar = []; undoable(tx`The bar is as it was`, () => { if (!S.bar.length) S.bar = was; }); }
});
/* hold a place in the bar to change it. The tap that follows the finger is not a tap */
let barT = 0, barHeld = 0;
addEventListener('pointerdown', e => { const b = e.target.closest?.('.tabs:not(.ses1,.bed)>div>button'); clearTimeout(barT); if (!b || e.button || !e.isPrimary) return; const x = e.clientX, y = e.clientY, off = () => { clearTimeout(barT); ['pointerup','pointercancel'].forEach(t => removeEventListener(t, off)); removeEventListener('pointermove', far); }, far = m => { if (Math.hypot(m.clientX - x, m.clientY - y) > 9) off(); };
  ['pointerup','pointercancel'].forEach(t => addEventListener(t, off)); addEventListener('pointermove', far); barT = setTimeout(() => { off(); barHeld = 1; addEventListener('pointerup', () => setTimeout(() => { barHeld = 0; }, 60), {once:true}); addEventListener('pointercancel', () => { barHeld = 0; }, {once:true}); feel('tap'); A.barEdit({t:b.dataset.t}); draw(); }, 480); });
addEventListener('click', e => { if (barHeld) { e.stopPropagation(); e.preventDefault(); } }, true);
addEventListener('contextmenu', e => { if (e.target.closest?.('.tabs')) e.preventDefault(); });
addEventListener('keydown', e => { const b = e.target.closest?.('[data-grip=tab]'), by = {ArrowLeft:-1, ArrowRight:1}[e.key]; if (!b || !by || +b.dataset.i + by < 0 || +b.dataset.i + by > 3) return; e.preventDefault(); A.barMv({i:b.dataset.i, by}); focusNext = `[data-grip=tab][data-i="${BE}"]`; draw(); });
