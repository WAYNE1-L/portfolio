/* What the start screen shows, and in which order. You change it on the screen itself, or ask the assistant to (ai.js). S.home is empty until then, and the screen is as it came.
   body:waist and lift:Barbell Bench Press are cards for one measurement and one exercise, tile:body:waist and tile:lift:… the same half as wide, two next to each other. What needs you now (an open workout, a question about your plan, a backup) is always there. */
const HOME0 = ['today','target','week','days'], HOMEN = {today:'Today’s workout', target:'Sets on target', week:'Days trained', month:'Training calendar', days:'Do another day', food:'Food today', muscles:'Sets per muscle', recent:'Latest workouts'};
Object.assign(ZH, {'Start screen':'首页', 'What the start screen shows':'首页显示什么', 'Today’s workout':'今天的训练', 'Sets on target':'达标圆环', 'Days trained':'一周打勾', 'Training calendar':'训练日历', 'Sets per muscle':'每个部位的组数', 'Latest workouts':'最近的训练', 'Put it back as it was':'恢复原来的样子', 'Take {} off the start screen':'从首页拿掉{}', 'Add {} to the start screen':'把{}加到首页', 'Removed':'已拿掉', '{}, trend':'{}的走势', '{}, small':'{}（小卡）', 'An open workout, and anything that needs an answer from you, show up by themselves.':'正在进行的训练和需要你回答的提醒会自己出现，不用加。',
  'Edit this page':'编辑首页', 'Edit page':'编辑首页', 'Hold a card and drag it.':'按住卡片拖动，换位置。', 'Add a card':'添加卡片', 'Cards':'卡片', 'Another lift':'选别的动作', 'Make {} bigger':'把{}放大', 'Make {} smaller':'把{}缩小', '{}. Move it with the up and down keys':'{}，用上下键换位置', 'Nothing to show yet':'有了记录就会显示', '{} days trained':'练了 {} 天', '{} day trained':'练了 {} 天', 'No entries yet':'还没有记录'});
const homeOk = id => { if (typeof id !== 'string') return false; const [k, n] = [id.slice(0, 5), id.slice(5)]; return Object.hasOwn(HOMEN, id) ? true : k === 'tile:' ? /^(body|lift):/.test(n) && homeOk(n) : k === 'body:' ? Object.hasOwn(BM, n) : k === 'lift:' && (exAll().some(e => e.n === n) || !!LX.get(n)?.m); };
/* what you eat gets its card once there is something in it (food.js) */
const home0 = () => ate() ? HOME0.flatMap(k => k === 'days' ? ['food', k] : [k]) : HOME0;
const homeL = (L = S.home) => { const H = [...new Set(arr(L).map(String))].filter(homeOk); return H.length ? H : home0(); };
const homeN = id => HOMEN[id] ? tx(HOMEN[id]) : id.startsWith('tile:') ? tx`${homeN(id.slice(5))}, small` : id.startsWith('body:') ? bm(id.slice(5)) : tx`${say(id.slice(5))}, trend`;
const homeEx = id => id.replace(/^tile:/, '').match(/^lift:(.+)/)?.[1];   // the exercise a card is about, if it is about one
/* this month, and the days you trained. A day opens what you did */
function monthCard() {
  const t = today(), T = trained(), y = +t.slice(0, 4), m = +t.slice(4, 6), first = zh() ? 1 : 0, off = (new Date(y, m - 1, 1).getDay() - first + 7) % 7, D = Array.from({length:new Date(y, m, 0).getDate()}, (_, i) => t.slice(0, 6) + String(i + 1).padStart(2, '0')), n = D.filter(d => T.has(d)).length;
  return `<section class="hcard mon"><div class="ch"><h2>${monthT(t.slice(0, 6))}</h2><span>${n === 1 ? tx`${n} day trained` : tx`${n} days trained`}</span></div><div class="mog">${Array.from({length:7}, (_, i) => `<small>${zh() ? '日一二三四五六'[(i + first) % 7] : DAYS[i].slice(0, 1)}</small>`).join('')}${D.map((d, i) => { const l = T.has(d) && S.logs.findLast(l => l.d === d && l.sets.length), c = (T.has(d) ? 'on' : '') + (d === t ? ' now' : ''), at = i ? '' : ` style="grid-column:${off + 1}"`; return l ? btn('log1', `<u>${i + 1}</u>`, {id:l.id}, c, fmtD(d)).replace('<button', '<button' + at) : `<i class="${c}"${at}><u>${i + 1}</u></i>`; }).join('')}</div></section>`;
}
/* half a card: the latest number and how it went. It opens the whole chart */
const tileCard = id => { const b = id.startsWith('body:'), n = id.slice(5), P = b ? bodyPts(n) : liftPts(n), Q = cut(P, b ? '3m' : '1y'), v = P.at(-1); return btn(b ? 'homeBm' : 'trend', `<span>${b ? bm(n) : esc(say(n))}</span>${v ? `<b>${v.v}<small> ${b ? bUnit(n) : liftUnit(n)}</small></b>${spark(Q.length > 1 ? Q : P, b ? CYAN : GREEN)}` : `<small>${tx`No entries yet`}</small>`}`, b ? {k:n} : {n}, 'hcard tile'); };
/* one: the parts that are drawn by trainHome. both: the ring and the week in one card, when they are next to each other */
const homeCard = (id, i, one, both) => one[id] ? one[id](both) : id === 'food' ? foodCard() : id === 'month' ? monthCard() : id === 'muscles' ? muscleWeek() : id === 'recent' ? S.logs.length ? `<h2>${tx`Latest workouts`}</h2>${group(S.logs.slice(-3).reverse().map(logRow).join(''))}` : ''
  : id.startsWith('tile:') ? tileCard(id.slice(5))
  : id.startsWith('body:') ? `<section class="hcard big">${bodyPlot(id.slice(5), 'h' + i, {h:170, head:`<h2>${bm(id.slice(5))}</h2>`})}${quick(id.slice(5))}</section>`
  : `<section class="hcard big">${liftPlot(id.slice(5), 'h' + i, {h:170, head:`<h2>${esc(say(id.slice(5)))}</h2>`, sub:`<small>${liftWhat(id.slice(5))}</small>`})}</section>`;
const hid = (id, h) => h.replace(/^\s*<[\w-]+/, m => `${m} data-hid="${esc(id)}"`);   // which card this is, for holding it
const isTile = id => !!id?.startsWith('tile:');
const homeCards = one => { const L = homeL(); return L.map((id, i) => id === 'week' && L[i-1] === 'target' ? '' : (isTile(id) && !isTile(L[i-1]) ? '<div class="tiles">' : '') + hid(id, homeCard(id, i, one, L[i+1] === 'week')) + (isTile(id) && !isTile(L[i+1]) ? '</div>' : '')).join(''); };

/* ---------- changing it: the same page, with every card held still so you can pick it up ---------- */
let HE = 0, homeOne = null;   // HE: you are changing the start screen. homeOne: what trainHome draws, for the previews
const homeEdit = one => { const L = homeL(); homeOne = one;
  return `<main class="hed"><header class="top"><h1>${tx`Edit page`}</h1><div class="tb">${btn('homePick', ic('plus'), {}, 'glass rnd', tx`Add a card`)}${btn('homeDone', tx`Done`, {}, 'glass hdn')}</div><p class="sub">${tx`Hold a card and drag it.`}</p></header>
  <div class="hgr">${L.map((id, i) => { const n = homeN(id), sz = /^(tile:)?(body|lift):/.test(id); return `<div class="hit${isTile(id) ? '' : ' w'}" data-id="${esc(id)}" data-i="${i}" tabindex="0" role="group" aria-label="${esc(tx`${n}. Move it with the up and down keys`)}"><div class="hin" inert>${homeCard(id, i, one) || `<section class="hcard"><h2>${esc(n)}</h2><p class="mut">${tx`Nothing to show yet`}</p></section>`}</div>${L.length > 1 ? btn('homeDel', '<i></i>', {k:id}, 'hdl', tx`Take ${n} off the start screen`) : ''}${sz ? btn('homeSize', `<i>${ic(isTile(id) ? 'big' : 'small')}</i>`, {k:id}, 'hsz', isTile(id) ? tx`Make ${homeN(id.slice(5))} bigger` : tx`Make ${n} smaller`) : ''}</div>`; }).join('')}</div>
  <p class="note">${tx`An open workout, and anything that needs an answer from you, show up by themselves.`}</p>${S.home.length ? btn('homeBack', tx`Put it back as it was`, {}, 'ghost wide') : ''}</main>`; };
IC.big = '<path d="M14 5h5v5M19 5l-6 6M10 19H5v-5M5 19l6-6"/>'; IC.small = '<path d="M19 10h-5V5M14 10l5.5-5.5M5 14h5v5M10 14l-5.5 5.5"/>';
/* what you can add, each drawn with your own numbers. Nothing in a preview can be tapped, and it has no names of its own, so it can't be mixed up with the card on the page */
function homeGal() {
  const L = homeL(), has = id => L.includes(id) || L.includes('tile:' + id), pv = (id, i) => { const h = homeCard(id, 'g' + i, homeOne), n = homeN(id.replace(/^tile:/, '')); return `<div class="gal${isTile(id) ? '' : ' half'}"><div class="gpv" inert aria-hidden="true"><div>${h ? h.replace(/ (id|for|data-[\w-]+)="[^"]*"/g, '') : `<section class="hcard"><p class="lead">${tx`Nothing to show yet`}</p></section>`}</div></div>${isTile(id) ? '' : `<b>${esc(n)}</b>`}${btn('homeAdd', '', {k:id}, '', tx`Add ${n} to the start screen`)}</div>`; };
  const more = Object.keys(HOMEN).filter(k => !has(k)), body = Object.keys(BM).filter(m => !has('body:' + m)).sort((a, b) => !!bodyLast(b) - !!bodyLast(a)), lifts = [...new Set([...planLifts(), ...exAll().map(e => e.n)])].filter(n => !has('lift:' + n) && liftPts(n).length).slice(0, 6), part = (t, Q, x = '') => Q.length || x ? `<h3>${t}</h3>${Q.length ? `<div class="gals">${Q.map(pv).join('')}</div>` : ''}${x}` : '';
  return `<h2>${tx`Add a card`}</h2>${part(tx`Cards`, more)}${part(tx`Lifts`, lifts.map(n => 'tile:lift:' + n), group(btn('homeLift', `<span class="tx"><b>${tx`Another lift`}</b></span>${ic('chev')}`, {}, 'rw')))}${part(tx`Body`, body.map(m => 'tile:body:' + m))}`;
}
const homeSet = L => { S.home = JSON.stringify(L) === JSON.stringify(home0()) ? [] : L; };
let homeNew = '';   // a card just added: the page goes to it
Object.assign(A, {
  home() { sheetFn = null; S.ui.page = ''; S.ui.tab = 'train'; if (S.ses) S.ui.away = 1; HE = 1; toTop(); }, homeDone() { HE = 0; toTop(); }, homePick() { sheet(homeGal); },
  homeMv(x) { const L = homeL().slice(); mv(L, L.indexOf(x.k), +x.by); homeSet(L); }, homeAdd(x) { if (!homeL().includes(x.k)) homeSet([...homeL(), x.k]); sheetFn = null; homeNew = x.k; },
  homeDel(x) { const was = S.home, L = homeL(), i = L.indexOf(x.k); if (i < 0 || L.length < 2) return; homeSet(L.filter(k => k !== x.k)); const now = JSON.stringify(S.home); undoable(tx`Removed`, () => { if (JSON.stringify(S.home) === now) S.home = was; else if (!homeL().includes(x.k)) { const N = homeL().slice(); N.splice(i, 0, x.k); homeSet(N); } }); },   // moved others since: only this one comes back
  homeSize(x) { homeSet([...new Set(homeL().map(id => id !== x.k ? id : isTile(id) ? id.slice(5) : 'tile:' + id))]); },
  homeLift() { openPick(n => { mine(n); A.homeAdd({k:'tile:lift:' + n}); }); }, homeBack() { const was = S.home; S.home = []; undoable(tx`Put back`, () => { if (!S.home.length) S.home = was; }); },
  homeBm(x) { S.ui.tk = 'body'; A.bm(x); S.ui.tab = 'trend'; toTop(); }
});

/* pick a card up by holding it (a quick swipe still scrolls the page), and the others make room as you go. The one you hold is never taken out of the page: on a phone that would end the touch */
let hd = null;
const hdAt = e => ({x:e.offsetLeft, y:e.offsetTop, w:e.offsetWidth, h:e.offsetHeight});   // where it belongs, whatever is moving it now
function hdDown(e) {
  if (hd) { if (e.isPrimary) hdDrop(); return; }
  const el = e.target.closest?.('.hit'); if (!el || !HE || sheetFn || e.button || e.target.closest('button') || el.parentNode.children.length < 2) return;
  hd = {id:e.pointerId, el, box:el.parentNode, x:e.clientX, y:e.clientY, x0:e.clientX, y0:e.clientY, on:0, mouse:e.pointerType === 'mouse'}; if (!hd.mouse) hd.t = setTimeout(hdLift, 220);
}
function hdLift() { const r = hd.el.getBoundingClientRect(); Object.assign(hd, {on:1, was:homeL().join('|'), dx:hd.x0 - r.left, dy:hd.y0 - r.top}); hd.el.classList.add('lift'); hd.box.classList.add('sorting'); feel('tap'); hdMove(); requestAnimationFrame(hdEdge); }
function hdPut() { const b = hd.box.getBoundingClientRect(), a = hdAt(hd.el); hd.el.style.transform = `translate(${hd.x - hd.dx - b.left - a.x}px,${hd.y - hd.dy - b.top - a.y}px)${calm.matches ? '' : ' scale(1.03)'}`; }
function hdMove() {
  const {el, box} = hd, b = box.getBoundingClientRect(), x = hd.x - b.left, y = hd.y - b.top, L = [...box.children], i = L.indexOf(el), me = hdAt(el), last = hdAt(L.at(-1));
  /* the card under the finger gives way once you are past its middle: sideways in the same row, else up or down */
  let j = y > last.y + last.h ? L.length - 1 : y < 0 ? 0 : L.findIndex(e => { const r = hdAt(e); return e !== el && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; });
  if (j >= 0 && j !== i) { const r = hdAt(L[j]), row = Math.abs(r.y - me.y) < 2, past = row ? x - r.x - r.w / 2 : y - r.y - r.h / 2; if (y < 0 || y > last.y + last.h || (j > i ? past > 0 : past < 0)) {
    const move = L.filter((_, k) => j > i ? k > i && k <= j : k >= j && k < i), was = new Map(L.map(e => [e, e.getBoundingClientRect()])); if (j > i) move.forEach(e => box.insertBefore(e, el)); else move.reverse().forEach(e => el.after(e));
    L.forEach(e => { if (e === el || calm.matches) return; e.getAnimations().forEach(a => a.cancel()); const o = was.get(e), n = e.getBoundingClientRect(); if (Math.hypot(o.left - n.left, o.top - n.top) > 1) e.animate([{transform:`translate(${o.left - n.left}px,${o.top - n.top}px)`}, {transform:'none'}], {duration:280, easing:OUT}); }); feel('pick'); } }
  hdPut();
}
function hdEdge() {
  if (!hd?.on) return; if (!hd.el.isConnected) return hd = null;
  const lo = 80, hi = innerHeight - 120, v = hd.y < lo ? (hd.y - lo) / 60 : hd.y > hi ? (hd.y - hi) / 60 : 0; if (v) { const y = scrollY; scrollBy({top:Math.max(-1, Math.min(1, v)) * 10, behavior:'instant'}); if (scrollY !== y) hdMove(); }
  requestAnimationFrame(hdEdge);
}
function hdDrop(keep) {
  const h = hd; clearTimeout(h.t); hd = null; if (!h.on) return; if (!h.el.isConnected) return draw();
  const L = [...h.box.children].map(e => e.dataset.id), now = homeL().join('|'); if (keep && now === h.was) homeSet(L);   // the assistant, or a backup, may have changed it meanwhile
  h.el.style.transform = h.el.style.transform.replace(/ scale.*/, ''); heTop = h.el.dataset.id; feel('tap'); sortEnd = performance.now(); draw();
}
let heTop = '';   // the card just let go: it stays above the others until it lands
/* after every redraw: cards go from where they were to where they are now, a new one grows in, and a long one fades out at the bottom */
const homeWas = () => HE ? new Map([...document.querySelectorAll('.hit')].map(e => { const r = e.getBoundingClientRect(); return [e.dataset.id.replace(/^tile:/, ''), {x:r.left, y:r.top + scrollY, w:e.offsetWidth}]; })) : null;
function homeMoved(o) {
  if (!HE) return; const L = [...document.querySelectorAll('.hit')]; L.forEach(e => { const n = e.querySelector('.hin'); n.classList.toggle('cut', n.scrollHeight > n.clientHeight + 4); });
  document.querySelector('.hgr')?.addEventListener('touchmove', e => { if (hd?.on) e.preventDefault(); }, {passive:false});
  const fresh = homeNew && L.find(e => e.dataset.id === homeNew), top = heTop; homeNew = heTop = ''; if (fresh) fresh.scrollIntoView({block:'center', behavior:calm.matches ? 'instant' : 'smooth'});
  if (!o?.size || calm.matches) return;
  L.forEach(e => { const f = o.get(e.dataset.id.replace(/^tile:/, '')), r = e.getBoundingClientRect(); if (!f) return e.animate([{opacity:0, transform:'scale(.9)'}, {opacity:1, transform:'none'}], {duration:420, easing:OUT});
    const x = f.x - r.left, y = f.y - r.top - scrollY; if (f.w !== e.offsetWidth) return e.animate([{opacity:.2, transform:`translate(${x}px,${y}px) scale(.94)`}, {opacity:1, transform:'none'}], {duration:320, easing:OUT});
    if (Math.hypot(x, y) < 1) return; if (e.dataset.id === top) e.classList.add('land'); e.animate([{transform:`translate(${x}px,${y}px)`}, {transform:'none'}], {duration:320, easing:OUT}).onfinish = () => e.classList.remove('land'); });
}
/* on the start screen itself, holding a card opens the editing at that card, the way the phone's own home screen does. A chart keeps the finger for reading it */
let hh = 0, hx = 0, hy = 0;
addEventListener('pointerdown', e => {
  clearTimeout(hh); if (e.button || !e.isPrimary || sheetFn || !document.querySelector('.hedb') || e.target.closest?.('[data-plot],.main,input')) return;
  let c = e.target.closest?.('[data-hid]'); if (!c) for (c = e.target.closest?.('main>*'); c && !c.matches('[data-hid]');) c = c.previousElementSibling; if (!c) return;
  hx = e.clientX; hy = e.clientY; hh = setTimeout(() => { if (!c.isConnected) return; const id = c.dataset.hid; A.home(); homeNew = id; feel('tap'); down = false; draw(); }, 500);
});
addEventListener('pointermove', e => { if (Math.hypot(e.clientX - hx, e.clientY - hy) > 8) clearTimeout(hh); });
['pointerup','pointercancel','scroll'].forEach(t => addEventListener(t, () => clearTimeout(hh)));
addEventListener('pointerdown', hdDown);
addEventListener('pointermove', e => { if (!hd || e.pointerId !== hd.id) return; hd.x = e.clientX; hd.y = e.clientY; if (hd.on) return hdMove(); if (Math.hypot(hd.x - hd.x0, hd.y - hd.y0) > 6) { if (hd.mouse) hdLift(); else hdDrop(); } });
addEventListener('pointerup', e => { if (hd?.id === e.pointerId) hdDrop(1); });
addEventListener('pointercancel', e => { if (hd?.id === e.pointerId) hdDrop(); });
addEventListener('visibilitychange', () => { if (document.hidden && hd) hdDrop(); });
addEventListener('contextmenu', e => { if (hd) e.preventDefault(); });
addEventListener('keydown', e => { const by = {ArrowUp:-1, ArrowDown:1}[e.key]; if (!by || !e.target.matches?.('.hit')) return; e.preventDefault(); const i = +e.target.dataset.i, j = i + by; if (j < 0 || j >= homeL().length) return; A.homeMv({k:e.target.dataset.id, by}); focusNext = `.hit[data-i="${j}"]`; draw(); });
