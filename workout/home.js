/* What the start screen shows, and in which order. You change it in Settings, or ask the assistant to (ai.js). S.home is empty until then, and the screen is as it came.
   body:waist and lift:Barbell Bench Press are cards for one measurement and one exercise. What needs you now (an open workout, a question about your plan, a backup) is always there. */
const HOME0 = ['today','target','week','days'], HOMEN = {today:'Today’s workout', target:'Sets on target', week:'Days trained', days:'Do another day', food:'Food today', muscles:'Sets per muscle', recent:'Latest workouts'};
Object.assign(ZH, {'Start screen':'首页', 'What the start screen shows':'首页显示什么', 'Today’s workout':'今天的训练', 'Sets on target':'达标圆环', 'Days trained':'一周打勾', 'Sets per muscle':'每个部位的组数', 'Latest workouts':'最近的训练', 'On the start screen':'首页上有', 'You can add':'还可以加', 'A measurement':'身体数据', 'A lift’s trend':'某个动作的走势', 'Choose':'选择', 'Put it back as it was':'恢复原来的样子', 'Take {} off the start screen':'从首页拿掉{}', 'Add {} to the start screen':'把{}加到首页', 'Removed':'已拿掉', '{}, trend':'{}的走势', 'An open workout, and anything that needs an answer from you, show up by themselves.':'正在进行的训练和需要你回答的提醒会自己出现，不用加。'});
const homeOk = id => { const [k, n] = [id.slice(0, 5), id.slice(5)]; return typeof id === 'string' && (Object.hasOwn(HOMEN, id) ? true : k === 'body:' ? Object.hasOwn(BM, n) : k === 'lift:' && (exAll().some(e => e.n === n) || !!LX.get(n)?.m)); };
/* what you eat gets its card once there is something in it (food.js) */
const home0 = () => ate() ? HOME0.flatMap(k => k === 'days' ? ['food', k] : [k]) : HOME0;
const homeL = (L = S.home) => { const H = [...new Set(arr(L).map(String))].filter(homeOk); return H.length ? H : home0(); };
const homeN = id => HOMEN[id] ? tx(HOMEN[id]) : id.startsWith('body:') ? bm(id.slice(5)) : tx`${say(id.slice(5))}, trend`;
/* one: the parts that are drawn by trainHome */
function homeCards(one) {
  const L = homeL();
  return L.map((id, i) => id === 'target' ? one.target(L[i+1] === 'week') : id === 'week' ? L[i-1] === 'target' ? '' : one.week() : one[id] ? one[id]()
    : id === 'food' ? foodCard() : id === 'muscles' ? muscleWeek() : id === 'recent' ? S.logs.length ? `<h2>${tx`Latest workouts`}</h2>${group(S.logs.slice(-3).reverse().map(logRow).join(''))}` : ''
    : id.startsWith('body:') ? `<section class="hcard big">${bodyPlot(id.slice(5), 'h' + i, {h:170, head:`<h2>${bm(id.slice(5))}</h2>`})}${quick(id.slice(5))}</section>`
    : `<section class="hcard big">${liftPlot(id.slice(5), 'h' + i, {h:170, head:`<h2>${esc(say(id.slice(5)))}</h2>`, sub:`<small>${liftWhat(id.slice(5))}</small>`})}</section>`).join('');
}
function homeSheet() {
  const L = homeL(), more = Object.keys(HOMEN).filter(k => !L.includes(k)), body = Object.keys(BM).filter(m => !L.includes('body:' + m)), plus = ic('plus');
  return `<h2>${tx`Start screen`}</h2><h3>${tx`On the start screen`}</h3>${group(L.map((id, i) => `<div class="rw hmr" data-row="hm:${esc(id)}"><span class="tx"><b>${esc(homeN(id))}</b></span>${L.length > 1 ? btn('homeDel', ic('x'), {i}, 'del', tx`Take ${homeN(id)} off the start screen`) + gripB('home', {i}, homeN(id)) : ''}</div>`).join(''))}
  <h3>${tx`You can add`}</h3>${group(more.map(k => btn('homeAdd', `<span class="tx"><b>${tx(HOMEN[k])}</b></span>${plus}`, {k}, 'rw', tx`Add ${tx(HOMEN[k])} to the start screen`).replace('<button', `<button data-row="hm:${k}"`)).join('') + (body.length ? `<label class="rw opk"><span class="tx"><b>${tx`A measurement`}</b></span><span class="pk"><span>${tx`Choose`}${ic('down2')}</span><select id="homeBody" data-c="homeBody" aria-label="${tx`A measurement`}"><option value="">${tx`Choose`}</option>${body.map(m => `<option value="${m}">${bm(m)}</option>`).join('')}</select></span></label>` : '') + btn('homeLift', `<span class="tx"><b>${tx`A lift’s trend`}</b></span>${plus}`, {}, 'rw'))}<p class="note">${tx`An open workout, and anything that needs an answer from you, show up by themselves.`}</p>${S.home.length ? btn('homeBack', tx`Put it back as it was`, {}, 'ghost wide') : ''}`;
}
const homeSet = L => { S.home = JSON.stringify(L) === JSON.stringify(home0()) ? [] : L; };
Object.assign(A, {
  home() { sheet(homeSheet); }, homeMv(x) { const L = homeL().slice(); mv(L, +x.i, +x.by); homeSet(L); }, homeAdd(x) { homeSet([...homeL(), x.k]); },
  homeDel(x) { const was = S.home, L = homeL(), id = L[+x.i]; if (L.length < 2) return; homeSet(L.filter(k => k !== id)); const now = JSON.stringify(S.home); undoable(tx`Removed`, () => { if (JSON.stringify(S.home) === now) S.home = was; }); },
  homeLift() { openPick(n => { const id = 'lift:' + n; if (!homeL().includes(id)) homeSet([...homeL(), id]); }); }, homeBack() { const was = S.home; S.home = []; undoable(tx`Put back`, () => { if (!S.home.length) S.home = was; }); }
});
C.homeBody = v => { if (v) homeSet([...homeL(), 'body:' + v]); };
