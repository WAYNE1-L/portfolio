/* Logging what you eat with fewer taps: the same as yesterday, a few things kept as one meal, and a sentence with several things in it. And how much you burn a day, worked out from what you ate and what your weight did.
   All of it is worked out on the phone, without an AI. What is logged is written the way food.js does it. S.combos: the meals you kept, {id, n, s: the part of the day, L: [[food, how much, in which unit]]}. Names start with et. */
Object.assign(ZH, {
  'Same as yesterday':'和昨天一样', 'Same as the day before':'和前一天一样', 'Logged {} foods':'已记下 {} 样', 'Logged {} food':'已记下 {} 样', '{} foods':'{} 样', '{} food':'{} 样',
  'Keep as a meal':'存成一餐', 'Meal':'一餐', 'Breakfast':'早餐', 'Lunch':'午餐', 'Snack':'加餐', 'Dinner':'晚餐', 'Late snack':'夜宵', 'Kept: {}':'已存成一餐：{}', 'Delete this meal':'删掉这一餐', 'Log {}':'记下“{}”', 'Look at {}':'看看“{}”里有什么',
  '2 eggs, a bowl of rice…':'两个鸡蛋，一碗米饭…', 'Didn’t recognise: {}':'没认出：{}', 'not sure how much':'份量不确定', 'One day at a time, please.':'一次只写一天的，分开记。', 'Log to {}: {}':'记到{}，{}', '{} and more, {} foods':'{}等 {} 样', 'Another food':'换成别的', 'How much {}':'{}吃了多少',
  'Daily burn':'每天总消耗', 'about {} kcal':'约 {} 千卡', '{} more days':'还差 {} 天', '{} more day':'还差 {} 天', 'Can’t tell yet':'暂时算不出', 'Eaten a day':'平均每天吃', 'Weight change a week':'每周体重变化', 'no change':'没变',
  'From the last four weeks, give or take {} kcal.':'按最近四周估算，上下可能差 {} 千卡。',
  'Full days of food':'饮食记全', 'Weighed':'称体重', 'Since the first weighing':'从头一次称到现在', '{} of {} days':'{} / {} 天', '{} of {} times':'{} / {} 次', 'Add today’s weight':'记今天的体重',
  'Your food and weight don’t match up. Some food may be missing, or it’s water weight.':'吃的和体重变化对不上，可能有漏记的，也可能是身体里的水分在变。'
});

/* ---------- the part of the day ---------- */
const etSlot = at => { const d = new Date(at), h = d.getHours() + d.getMinutes() / 60; return h < 4 ? 0 : h < 10.5 ? 1 : h < 14.5 ? 2 : h < 17 ? 3 : h < 21.5 ? 4 : 5; };
const etWhen = (e, d) => ymd(new Date(e.at)) === d ? etSlot(e.at) : -1;   // -1: put in on another day, so when it was eaten isn't known
const etSlotN = s => [tx`Late snack`, tx`Breakfast`, tx`Lunch`, tx`Snack`, tx`Dinner`, tx`Late snack`][s] || tx`Meal`;
const etBack = (d, n) => { const x = toDate(d); x.setDate(x.getDate() - n); return ymd(x); };

/* ---------- several at once ---------- */
let ET = null;   // the foods in the open sheet, {t: title, d: the day, L: [{f, q, at, on}], c: the meal they come from, keep: they are to become one}
const etSum = L => { const v = L.map(x => fVal(x.f, x.q)[0]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
const etLog = L => { const t = L.length === 1 ? tx`Log ${1} food` : tx`Log ${L.length} foods`, k = etSum(L); return comma(t, k == null ? '' : tx`${kc(k)} kcal`); };
function etAdd(L, d) {
  if (!L.length) return; const had = new Set(fMeals(d).map(e => e.at)), mine = [], gone = []; realNow();
  const N = L.map(({f, q, at}) => { const own = S.foods.find(y => y.id === f.id), x = own || fPut(f); if (x.gone) { gone.push(x); delete x.gone; } let t = Math.min(at || Infinity, Date.now()); while (had.has(t)) t++; had.add(t); mine.push(t); return {at:t, f:x.id, q, u:x.u, v:fVal(x, q), ...(x.by === 'ai' ? {g:1} : {})}; });
  S.meals[d] = [...fMeals(d), ...N].sort((a, b) => a.at - b.at); feel('done');
  undoable('', () => { S.meals[d] = fMeals(d).filter(e => !mine.includes(e.at)); gone.forEach(x => { x.gone = 1; }); }); const k = etSum(L); toast(L.length === 1 ? tx`Logged ${1} food` : tx`Logged ${L.length} foods`, k == null ? '' : tx`${kc(k)} kcal`, 1);
}
const etSheet = Object.assign(() => { const on = ET.L.filter(x => x.on); return `<h2>${esc(ET.t)}</h2>${ET.keep ? `<label class="f">${tx`Name`}<input id="i-etn" maxlength="40" autocomplete="off" value="${esc(ET.n)}"></label>` : ''}
  ${group(ET.L.map((x, i) => `<label class="rw ck"><span class="tx"><b>${esc(fName(x.f))}</b><small>${comma(fQty(x.f, x.q), tx`${kc(fVal(x.f, x.q)[0])} kcal`)}</small></span><input type="checkbox" data-c="etOn" data-i="${i}" ${x.on ? 'checked' : ''}></label>`).join(''))}
  <div class="stick">${dis(on.length < (ET.keep ? 2 : 1), btn(ET.keep ? 'etKeep' : 'etGo', ET.keep ? tx`Keep as a meal` : etLog(on), {}, 'main'))}</div>${ET.c ? btn('etDrop', tx`Delete this meal`, {}, 'ghost wide bad') : ''}`; }, {out:1});

/* ---------- the same as yesterday ---------- */
/* what you had the day before and don't have here yet. Today only up to this part of the day, and only while nothing is logged for it: at lunch yesterday's dinner is no use */
function etSame(d) {
  const y = etBack(d, 1), M = fMeals(d), had = new Set(M.map(e => etWhen(e, d))), now = etSlot(Date.now()); if (d !== today() ? M.length : had.has(now)) return [];
  const at = e => { const t = new Date(e.at), x = toDate(d); x.setHours(t.getHours(), t.getMinutes(), t.getSeconds(), t.getMilliseconds()); return x.getTime(); };
  return fMeals(y).map(e => ({e, s:etWhen(e, y)})).filter(({e, s}) => fOf(e.f) && (d !== today() || (s < 0 ? !M.length && now > 3 : s <= now && !had.has(s)))).map(({e, s}) => ({f:fOf(e.f), q:(fOf(e.f).u === 'x') === (e.u === 'x') ? e.q : lastQ(fOf(e.f), null), at:s < 0 ? 0 : at(e), on:1}));
}
/* a row for several foods: what is in it, a tap on the name to look, one on the plus to log them all */
const etIn = L => { const n = L.slice(0, 2).map(x => esc(fName(x.f).replace(/ *[（(].*/, '').replace(/,.*/, ''))); return comma(L.length > 2 ? tx`${list(n)} and more, ${L.length} foods` : list(n), tx`${kc(etSum(L))} kcal`); };
const etRow = (n, L, see, go, x) => `<div class="rw etc">${btn(see, `<span class="tx"><b>${esc(n)}</b><small>${etIn(L)}</small></span>`, x, 'etn', tx`Look at ${n}`)}${btn(go, ic('plus'), x, 'eta', tx`Log ${n}`)}</div>`;
const etSameN = d => d === today() ? tx`Same as yesterday` : tx`Same as the day before`, etSameRow = d => { const L = etSame(d); return L.length ? group(etRow(etSameN(d), L, 'etSame', 'etSameGo', {}), 'etsm') : ''; };

/* ---------- a few things as one meal ---------- */
const etFoods = c => c.L.filter(([f]) => fOf(f)).map(([f, q, u]) => ({f:fOf(f), q:u == null || (fOf(f).u === 'x') === (u === 'x') ? q : lastQ(fOf(f), null), on:1})), etKey = L => [...new Set(L)].sort().join();
const etCombos = () => { const now = FD ? -1 : etSlot(Date.now()); return S.combos.filter(c => etFoods(c).length).sort((a, b) => (b.s === now) - (a.s === now)); };
const etComboRow = c => etRow(c.n, etFoods(c), 'etOpen', 'etCombo', {id:c.id});
const etHits = () => { const q = FQ.trim().toLowerCase(); return S.combos.filter(c => c.n.toLowerCase().includes(q) && etFoods(c).length); };
/* what was logged last, as far as it belongs together */
const etLast = d => { const M = fMeals(d), s = M.length ? etWhen(M.at(-1), d) : -1; return M.filter(e => etWhen(e, d) === s && fOf(e.f)); };
const etKeepB = d => { const L = etLast(d), k = etKey(L.map(e => e.f)); return new Set(L.map(e => e.f)).size > 1 && !S.combos.some(c => etKey(c.L.map(x => x[0])) === k) ? btn('etKeepS', tx`Keep as a meal`, {}, 'quiet') : ''; };

/* ---------- a sentence ---------- */
/* what a number can count. Those in one group mean the same piece: "10 个" and "10 只" of dumplings, but not a slice and a whole one */
const ETU = {kg:1000, 公斤:1000, 千克:1000, 斤:500, 两:50, 克:1, g:1, gram:1, oz:28.35, ounce:28.35, lb:453.6, pound:453.6, ml:1, 毫升:1, 升:1000}, ETP = [...['个只枚根条支串张颗粒', '片', '块', '碗盘份杯盒瓶罐碟', '勺', '把']], ETBOX = /[包袋盒瓶罐听桶]/;
const ETEN = {bowl:'碗', plate:'盘', cup:'杯', glass:'杯', can:'罐', bottle:'瓶', slice:'片', piece:'块', serving:'份', portion:'份', scoop:'勺', tbsp:'汤匙', tablespoon:'汤匙', tsp:'茶匙', teaspoon:'茶匙', handful:'把', stick:'根', box:'盒', bag:'袋', pack:'包', packet:'包'};
const ETN = {半:.5, 一:1, 二:2, 两:2, 三:3, 四:4, 五:5, 六:6, 七:7, 八:8, 九:9, 十:10, a:1, an:1, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10, twelve:12, dozen:12, half:.5};
const etNum = s => { if (/^[\d.]+$/.test(s)) return +s; if (ETN[s]) return ETN[s]; if (s.includes('百')) { const [a, b] = s.split('百'); return (a ? ETN[a] : 1) * 100 + (b ? ETN[b] * (b.length === 1 && b !== '十' ? 10 : 1) || etNum(b.replace(/^零/, '')) : 0); } if (s.includes('十')) { const [a, b] = s.split('十'); return (a ? ETN[a] : 1) * 10 + (b ? ETN[b] : 0); } const L = [...s].map(c => ETN[c]); return L.length === 2 && L[1] === L[0] + 1 ? (L[0] + L[1]) / 2 : 0; };   // 两三个: in between
const ETQ = /(?:(\d+(?:\.\d+)?|[半一二两三四五六七八九十百零]{1,5})\s*(大半|小半|[大小满半])?\s*(公斤|千克|毫升|汤匙|茶匙|kg|ml|[克g斤两升个只枚根条支串张颗粒片块碗盘份杯盒瓶罐听包袋桶笼屉锅碟勺把](?![头a-z]))(半)?|(一点儿?|一些|几[个只片块根颗粒口]?)|([大小][碗份盘杯](?!鸡))|(\d+(?:\.\d+)?)(?=\s*(?:[\u4e00-\u9fff]|$)))/gi;
const ETNO = /没有?[吃喝]|不[吃喝想]|[想要]吃|[想要]喝|准备|打算|n[o']t\b|n’t\b|\b(?:want|will|going to|never)\b/i;
const etWord = t => t.replace(/\s+/g, ' ').trim().replace(/^(?:我|今天|今早|昨天|昨晚|昨日|大前天|前天|前晚|今晚|早上|上午|中午|下午|晚上|早餐|午餐|晚餐|早饭|午饭|中饭|晚饭|夜宵|宵夜|加餐|刚才|刚刚?|都|就|吃了?|喝了?|又|还有?|再|有|来了?|点了?|了|的|大概|大约|差不多|外加|加上?|配上?|和|跟|以及|然后|另外|\s)+/, '').replace(/(?:了|吧|啊|呀|左右|和|跟|还有|以及|加上?|配上?|\s)+$/, '');
const etBare = s => s.toLowerCase().replace(/[（(][^）)]*[）)]/g, '').replace(/[’']/g, '').trim(), etOne = w => /(?:ss|us|oats|hummus)$/.test(w) ? w : w.replace(/ies$/, 'y').replace(/(?<=o|sh|ch)es$/, '').replace(/s$/, ''), etWs = s => etBare(s).split(/[\s,/-]+/).filter(Boolean).map(etOne);
/* said without saying which: the everyday one */
const ETDEF = {包子:'baozi', 豆腐:'tofu', 牛奶:'milk', 酸奶:'yogurt', 鸡胸:'chickenbreast', 鸡肉:'chickenbreast', 红酒:'wine', 面包:'bread', 吐司:'bread', 咖啡:'coffee', 汉堡:'burger', milk:'milk', yogurt:'yogurt', chicken:'chickenbreast', beef:'beef90', toast:'bread', bread:'bread', coffee:'coffee', rice:'rice', egg:'egg', tofu:'tofu'};
/* how well a food fits what was said, 0 is not at all. The end of a Chinese name says what it is: 可乐 is not 可乐鸡翅 */
function etFit(w, f) {
  const b = BASIC.get(f.id), own = !b || f.n !== b.n; if (/[\u4e00-\u9fff]/.test(w)) {
    const q = w.replace(/\s/g, ''), cn = own ? f.n : b.cn, n = etBare(cn).replace(/\s/g, ''); if (n === q || cn === q) return 100; if (ETDEF[q] && 'c-' + ETDEF[q] === f.id) return 95; if (!own && (ALSO.get(f.id) || '').split(' ').includes(q)) return 90;
    return q.length < 2 ? 0 : n.endsWith(q) ? 80 - n.length : n.startsWith(q) && /^[肉片块丝排饼条粒仁]$/.test(n.slice(q.length)) ? 60 : 0; }
  const q = etWs(w), n = etWs(f.n), first = etWs(f.n.split(',')[0]); if (!q.length) return 0; if (q.length === n.length && q.every(x => n.includes(x))) return 100; if (ETDEF[q.join(' ')] && 'c-' + ETDEF[q.join(' ')] === f.id) return 95; if (q.join(' ') === first.join(' ')) return 90;
  return q.every(x => n.includes(x)) && (q.at(-1) === first.at(-1) || first.every(x => q.includes(x))) && n.length - q.length < 3 ? 80 - n.length : 0;
}
let etHad = {};   // the last time of each food, looked up once a sentence
/* everything it can be, the best first. Of two that fit as well, the one you had last */
function etFind(w) {
  const own = new Set(S.foods.map(f => f.id)), last = etHad, all = [...S.foods.filter(f => !f.gone), ...[...BASIC.values()].filter(f => !own.has(f.id))], hit = q => all.map(f => ({f, s:etFit(q, f)})).filter(x => x.s).sort((a, b) => b.s - a.s || (last[b.f.id]?.at || 0) - (last[a.f.id]?.at || 0)).map(x => x.f);
  const H = w ? hit(w) : [], bare = w.replace(/^(?:热|冰|温|水煮|白煮|煮|蒸|新鲜|鲜|有机|大|小|纯|hot |cold |fresh |boiled |cooked |plain )的?/i, ''); return H.length || bare === w || !bare ? H : hit(bare);
}
/* how much that is of this food. x: said in a way that can't be worked out, so it is one serving */
function etQty(f, Q) {
  const one = f.sv || (f.u === 'x' ? 1 : lastQ(f, null)), cap = q => q > 0 && q <= 5000 ? {q:r1(q)} : {q:one, x:1}; if (!Q) return {q:lastQ(f)}; if (Q.x) return {q:one, x:1};
  if (ETU[Q.u]) return f.u === 'x' ? {q:1, x:1} : cap(Q.n * ETU[Q.u]); if (f.u === 'x') return cap(Q.n);
  const [, a, big, b] = (BASIC.get(f.id)?.one1 || '').match(/^(\d+|半) ?([大小]?)(\S)/) || [0, '1', '', '份'], n = a === '半' ? .5 : +a, kind = u => ETP.findIndex(g => g.includes(u)), k = kind(Q.u), l = kind(b === '汤' || b === '茶' ? '勺' : b), size = big ? 1 : {大:1.3, 小:.7}[Q.s] || 1;
  if (ETBOX.test(Q.u) && f.pk) return cap(Q.n * f.pk); if (!Q.u) return cap(l < 3 ? one / n * Q.n : one * Q.n); if (Q.u.length > 1) return b === Q.u[0] ? cap(one / n * Q.n) : {q:one, x:1};
  if (k === l) return cap(one / n * Q.n * (Q.s === big ? 1 : size)); if (k === 3 || ETBOX.test(Q.u) || /[笼屉锅]/.test(Q.u)) return cap(one * Q.n * size); return {q:one, x:1};
}
/* one stretch of Chinese: numbers and names, in either order (两个鸡蛋一碗米饭, 鸡蛋两个米饭一碗). A 和 between two things keeps their numbers apart. un: a number was left over that says something else */
const etAnd = '和|跟|还有|以及|加上?|配上?', etEdge = [new RegExp(`^\\s*(?:${etAnd})`), new RegExp(`(?:${etAnd})\\s*$`)];
function etCn(c) {
  c = c.replace(/([吃喝来点加要]了?)(?=(?:[个碗杯份盘片瓶根]|[包块](?!子))[\u4e00-\u9fff])/g, '$1一').replace(/\s*[x×*]\s*(\d+)\s*$/i, ' $1个'); const T = [], out = []; let i = 0;
  const text = s => { const w = etWord(s); if (etEdge[0].test(s)) T.push(0); if (w) { let P = etFind(w).length ? [w] : w.split(new RegExp(`\\s+|${etAnd}`)).map(etWord).filter(Boolean); if (P.length < 2) P = etFind(w).length ? P : etTwo(w); else if (!/和|跟|还有|以及/.test(w) && !P.every(x => etFind(x).length)) P = [w]; P.forEach((x, k) => { if (k) T.push(0); T.push({w:x}); }); } if (etEdge[1].test(s)) T.push(0); };
  for (const m of c.matchAll(ETQ)) { text(c.slice(i, m.index)); i = m.index + m[0].length; const half = /半/.test(m[2] || ''), n = etNum(m[1] || m[7] || '1') * (half && m[1] !== '半' ? .5 : 1) + (m[4] ? .5 : 0); T.push(m[5] || !n ? {Q:{x:1}} : {Q:{n, u:(m[3] || m[6]?.[1] || (n >= 20 && i === c.length ? 'g' : '')).toLowerCase(), s:m[2] || m[6]?.[0]}}); }
  text(c.slice(i)); const G = [[]]; T.forEach((t, k) => { if (!t) return G.push([]); if (t.Q && T[k-1]?.Q && T[k+1]?.w && G.at(-1).some(x => x.w)) G.push([]); G.at(-1).push(t); });
  for (const g of G) { const by = g[0]?.w ? 1 : -1, used = new Set(), at = new Map(); g.forEach((t, k) => { if (!t.w) return; const Q = g[k+by]?.Q; if (Q) used.add(k + by); const x = {w:t.w, Q}; at.set(k, x); out.push(x); });
    g.forEach((t, k) => { if (!t.Q || used.has(k)) return; const x = [...at].sort((a, b) => Math.abs(a[0] - k) - Math.abs(b[0] - k))[0]?.[1]; if (!x) return; if (!x.Q || (ETU[t.Q.u] && !ETU[x.Q.u])) x.Q = t.Q; else if (!ETU[x.Q.u]) x.Q = {...x.Q, un:1}; }); }
  return out;
}
function etEn(c) {
  let t = c.trim().toLowerCase().replace(/^(?:(?:today|yesterday|this morning|for (?:breakfast|lunch|dinner)|i|i've|just|had|ate|eaten|drank|have|also|then|with|some|my)\s+)+/, '').replace(/\s+(?:today|yesterday|this morning|for (?:breakfast|lunch|dinner))$/, ''), Q; const U = [...Object.keys(ETEN), 'grams?', 'ounces?', 'pounds?', 'g', 'kg', 'oz', 'lb', 'ml'].map(u => u + (/\?$|^(?:g|kg|oz|lb|ml)$/.test(u) ? '' : 'e?s?')).join('|'), N = '(\\d+(?:\\.\\d+)?|half|a|an|one|two|three|four|five|six|seven|eight|nine|ten|twelve|dozen)';
  const read = (n, a, u) => { u = (u || '').trim(); const k = ETEN[u] || ETEN[etOne(u)] || ETEN[u.replace(/es$/, '')]; Q = {n:etNum(n) * (a && /dozen/.test(a) ? 12 : 1), u:k || (ETU[u] ? u : etOne(u))}; return ''; };
  t = t.replace(new RegExp(`^${N}(\\s+(?:an?|dozen))?(?:\\s*(${U})(?=\\s|$))?(?:\\s+of)?\\s+`), (_, n, a, u) => read(n, a, u)); if (!Q) t = t.replace(new RegExp(`\\s+${N}()\\s*(${U})?$`), (_, n, a, u) => read(n, a, u)); return t.trim() ? [{w:t.trim(), Q}] : [];
}
/* 豆浆油条: two foods said in one breath, only when both are exactly a name */
const etTwo = w => { if (w.length < 11) for (let i = 2; i < w.length - 1; i++) { const L = [w.slice(0, i), w.slice(i)]; if (/^[\u4e00-\u9fff]+$/.test(w) && L.every(x => { const f = etFind(x)[0]; return f && etFit(x, f) >= 90; })) return L; } return [w]; };
/* null: this is a search, not a sentence. Else what it says, and what wasn't recognised. fix: what you put right yourself, by what was said */
let etFixed = {}, etSaidT = '', etSaidR = null;
const ETDAY = [/今[天早晚]|\btoday\b|\bthis morning\b|\btonight\b/i, /昨[天晚日]|\byesterday\b|\blast night\b/i, /(?<!大)前[天晚]/, /大前天/, /明[天早晚]|后天|\btomorrow\b/i];   // the last isn't a day you can have eaten on
function etRead(t) {
  if (t.length < 2 || t.length > 200 || ETNO.test(t) || foodHits().length) return null; etHad = often().last; const L = [], left = [], put = ({w, Q}) => { const C = etFind(w); if (!C.length) return 0; const k = w + '|' + JSON.stringify(Q || 0) + '|' + L.filter(x => x.w === w).length, x = etFixed[k], f = C.find(f => f.id === x?.f) || C[0], q = etQty(f, Q); L.push({k, w, C, Q, f, q:x?.q || q.q, x:x?.q ? 0 : q.x || Q?.un}); return 1; };
  let said = /[吃喝]/.test(t) ? 1 : 0; t.replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/[（()）]/g, ' ').replace(/[:：]\s*(?=[\d半一二两三四五六七八九十])/g, ' ').split(/[，,、;；。！!：:\n+＋&]|\.(?!\d)|\s(?:and|plus|with)\s/i).forEach(c => { if (c.trim()) (/[\u4e00-\u9fff]/.test(c) ? etCn(c) : etEn(c)).forEach(x => { said += x.Q ? 2 : 1; if (!put(x)) left.push(x.w); }); });
  const said1 = S.foods.reduce((a, f) => f.n.length > 1 ? a.replaceAll(f.n.toLowerCase(), ' ') : a, t.toLowerCase()), D = ETDAY.flatMap((x, i) => x.test(said1) ? [i] : []);   // a food can be called Chicken Tonight
  return L.length && said > 1 ? D.length > 1 ? {mix:1, L:[], left:[]} : D[0] === 4 ? null : {L, left, back:D[0]} : null;
}
const etSaid = () => { const t = FQ.trim(), k = t + JSON.stringify(etFixed) + S.foods.length + S.lang + today(); if (k !== etSaidT) { etSaidT = k; etSaidR = etRead(t); } return etSaidR; };
const etDay = R => R.back == null ? fDay() : back1(R.back);
const etSaidH = R => { const d = etDay(R), ai = main => aiOn() ? dis(AIS.job, btn('aiEat', ic('ai') + `<span>${tx`Let the assistant log it`}</span>`, {}, `${main} wide fdai`)) : ''; if (R.mix) return `<p class="note few">${tx`One day at a time, please.`}</p>${ai('main')}`; return `${group(R.L.map((x, i) => btn('etFix', `<span class="tx"><b>${esc(fName(x.f))}</b><small${x.x ? ' class="few"' : ''}>${comma(fQty(x.f, x.q), x.x ? tx`not sure how much` : '', fBy(x.f) === 'est' ? tx`Estimate` : '')}</small></span><span class="v">${kc(fVal(x.f, x.q)[0])}<small> ${tx`kcal`}</small></span>${ic('chev')}`, {i}, 'rw')).join(''))}
  ${R.left.length ? `<p class="note few">${tx`Didn’t recognise: ${esc(list(R.left))}`}</p>` : ''}${btn('etSay', d === fDay() ? etLog(R.L) : tx`Log to ${d === today() ? low(tx`Today`) : d === back1(1) ? low(tx`Yesterday`) : fmtD(d)}: ${comma(R.L.length === 1 ? tx`${1} food` : tx`${R.L.length} foods`, etSum(R.L) == null ? '' : tx`${kc(etSum(R.L))} kcal`)}`, {}, 'main wide')}${R.left.length ? ai('ghost') : ''}`; };
let EF = null;   // the one of the sentence you are putting right
const etFixSheet = () => { const x = EF; return `<h2>${esc(fName(x.f))}</h2><div class="fdm"><input id="i-etq" data-c="etq" inputmode="decimal" autocomplete="off" aria-label="${esc(tx`How much ${fName(x.f)}`)}" value="${esc(x.t ?? x.q)}"><span>${x.f.u === 'x' ? tx`servings` : tx(x.f.u)}</span></div><div class="fds" id="ets"><b>${kc(fVal(x.f, x.q)[0])}<small> ${tx`kcal`}</small></b></div>${x.C.length > 1 ? `<h3>${tx`Another food`}</h3>${group(x.C.filter(f => f.id !== x.f.id).slice(0, 8).map(f => btn('etTo', `<span class="tx"><b>${esc(fName(f))}</b><small>${comma(tx`${fPer(f)}: ${kp(f.v)}`, fBy(f) === 'est' ? tx`Estimate` : '')}</small></span>`, {f:f.id}, 'rw')).join(''))}` : ''}`; };
const etFixPut = () => { etFixed[EF.k] = {f:EF.f.id, q:EF.q}; };

/* ---------- how much you burn a day ---------- */
/* what you ate on average, minus what went into your weight: a kilogram up or down is about 7700 kcal. Over four weeks, because one weighing says little.
   How far off it can be comes from how much a weight jumps from day to day (half a kilogram), how often you weighed and how far apart */
const ETB = {span:28, days:10, times:4, apart:14, low:900, off:300};
const etFull = d => { const L = fMeals(d); return L.length > 1 && L.every(e => e.v[0] != null) && fSum(d)[0] >= ETB.low; };
/* only the days between the first weighing and the last count: food from before or after says nothing about that change. And more than half of them, or the average isn't one */
function etBurn() {
  const from = back1(ETB.span), t = today(), no = d => Math.round(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6)) / 864e5), W = S.ui.body.filter(b => b[1] === 'weight' && b[0] >= from && b[0] <= t && b[2] < 2000).map(b => [no(b[0]), b[2] / LB]), n = W.length, X = W.map(w => w[0]), first = n ? Math.min(...X) : 0, last = n ? Math.max(...X) : 0, apart = last - first, mean = L => L.reduce((a, b) => a + b, 0) / L.length;
  const full = Object.keys(S.meals).filter(d => d >= from && d < t && etFull(d)), all = full.filter(d => no(d) >= first), F = all.filter(d => no(d) < last), goal = Math.max(ETB.days, Math.floor(apart / 2) + 1), mx = n ? mean(X) : 0, my = n ? mean(W.map(w => w[1])) : 0, xx = X.reduce((a, x) => a + (x - mx) ** 2, 0), slope = xx ? W.reduce((a, [x, y]) => a + (x - mx) * (y - my), 0) / xx : 0, off = xx ? .5 / Math.sqrt(xx) * 7700 : Infinity, eat = F.length ? mean(F.map(d => fSum(d)[0])) : 0, kcal = eat - slope * 7700;
  const need = Math.max(goal - all.length, ETB.times - n, apart >= ETB.apart ? 0 : n ? Math.max(1, ETB.apart - (no(t) - first)) : ETB.apart, off > ETB.off || F.length < goal ? 1 : 0, 0), odd = !need && !(kcal >= 1000 && kcal <= 6000 && Math.abs(slope) <= .25);
  return {need, odd, kcal:Math.round(kcal / 50) * 50, off:Math.max(100, Math.ceil(off / 50) * 50), eat, week:slope * 7, food:n && no(t) - first >= ETB.apart ? all.length : full.length, goal, times:n, since:n ? no(t) - first : 0};
}
const etMore = n => n === 1 ? tx`${1} more day` : tx`${n} more days`, etBurnV = B => B.need ? etMore(B.need) : B.odd ? tx`Can’t tell yet` : tx`about ${B.kcal} kcal`;
const etBurnRow = () => ate() && !FD ? group(btn('etBurn', `<span class="tx"><b>${tx`Daily burn`}</b></span><span class="v">${etBurnV(etBurn())}</span>${ic('chev')}`, {}, 'rw'), 'etb') : '';
const etBurnSheet = () => { const B = etBurn(), r = (a, b) => `<div class="rw"><span class="tx"><b>${a}</b></span><span class="v">${b}</span></div>`, w = S.unit === 'kg' ? B.week : B.week * LB, d = Math.abs(w) < .05 ? tx`no change` : `${w > 0 ? '+' : '−'}${Math.abs(w).toFixed(1)} ${bUnit('weight')}`, today1 = S.ui.body.some(b => b[1] === 'weight' && b[0] === today());
  return `<h2>${tx`Daily burn`}</h2><div class="fds"><b>${etBurnV(B)}</b></div>${B.need ? group(r(tx`Full days of food`, tx`${Math.min(B.food, B.goal)} of ${B.goal} days`) + r(tx`Weighed`, tx`${Math.min(B.times, ETB.times)} of ${ETB.times} times`) + (B.times ? r(tx`Since the first weighing`, tx`${Math.min(B.since, ETB.apart)} of ${ETB.apart} days`) : '')) + `${today1 ? '' : btn('bEnt', tx`Add today’s weight`, {m:'weight', d:today()}, 'main')}`
    : `${group(r(tx`Eaten a day`, tx`${Math.round(B.eat)} kcal`) + r(tx`Weight change a week`, d))}<p class="note">${B.odd ? tx`Your food and weight don’t match up. Some food may be missing, or it’s water weight.` : tx`From the last four weeks, give or take ${B.off} kcal.`}</p>`}`; };

/* ---------- taps ---------- */
C.etOn = (v, x, el) => { ET.L[+x.i].on = el.checked ? 1 : 0; const on = ET.L.filter(x => x.on), b = $('#sheetin .stick .main'); b.disabled = on.length < (ET.keep ? 2 : 1); if (!ET.keep) b.textContent = etLog(on); };
C.etq = v => { EF.t = v; const q = qNum(v); if (q) { EF.q = q; etFixPut(); } };
Object.assign(A, {
  etSame() { const d = fDay(); ET = {t:etSameN(d), d, L:etSame(d)}; if (ET.L.length) sheet(etSheet); }, etSameGo() { FQ = ''; etAdd(etSame(fDay()), fDay()); },
  etGo() { sheetFn = null; etAdd(ET.L.filter(x => x.on), ET.d); },
  etOpen(x) { const c = S.combos.find(c => c.id === x.id); if (!c) return; ET = {t:c.n, d:fDay(), c:c.id, L:etFoods(c)}; sheet(etSheet); }, etCombo(x) { const c = S.combos.find(c => c.id === x.id); if (!c) return; FQ = ''; etAdd(etFoods(c), fDay()); },
  etDrop() { const i = S.combos.findIndex(c => c.id === ET.c), c = S.combos[i]; sheetFn = null; if (!c) return; S.combos = S.combos.filter(y => y !== c); undoable(tx`${c.n} deleted`, () => { S.combos = [...S.combos.slice(0, i), c, ...S.combos.slice(i)]; }); },
  etKeepS() { const d = fDay(), last = new Set(etLast(d)), s = etWhen(etLast(d)[0], d), n = etSlotN(s), had = S.combos.filter(c => c.n === n || c.n.startsWith(n + ' ')).length; ET = {keep:1, t:tx`Keep as a meal`, d, s, n:had ? `${n} ${had + 1}` : n, L:fMeals(d).filter(e => fOf(e.f)).map(e => ({f:fOf(e.f), q:(fOf(e.f).u === 'x') === (e.u === 'x') ? e.q : lastQ(fOf(e.f), null), on:last.has(e) ? 1 : 0}))}; sheet(etSheet); },
  etKeep() { const on = ET.L.filter(x => x.on), n = $('#i-etn').value.trim().slice(0, 40) || ET.n, c = {id:Date.now().toString(36) + uid(), n, s:ET.s, L:on.map(x => [x.f.id, x.q, x.f.u])}; if (on.length < 2) return; document.activeElement?.blur(); sheetFn = null; S.combos = [...S.combos, c]; feel('done'); undoable(tx`Kept: ${n}`, () => { S.combos = S.combos.filter(y => y.id !== c.id); }); },
  /* what wasn't recognised stays in the box, to be looked up or added */
  etSay() { const R = etSaid(); if (!R || R.mix) return; const d = etDay(R); document.activeElement?.blur(); etAdd(R.L.map(x => ({f:x.f, q:x.q})), d); FQ = R.left.join(zh() ? '，' : ', '); etFixed = {}; if (d !== fDay()) FD = d === today() ? '' : d; },
  etFix(x) { const y = etSaid()?.L[+x.i]; if (!y) return; EF = {...y}; sheet(etFixSheet); }, etTo(x) { EF.f = fOf(x.f); EF.q = etQty(EF.f, EF.Q).q; EF.t = null; etFixPut(); feel('pick'); },
  etBurn() { sheet(etBurnSheet); }
});
addEventListener('input', e => { if (e.target.id !== 'i-etq') return; C.etq(e.target.value); $('#ets b').innerHTML = `${kc(qNum(e.target.value) ? fVal(EF.f, EF.q)[0] : null)}<small> ${tx`kcal`}</small>`; });
addEventListener('keydown', e => { if (e.key !== 'Enter' || e.isComposing || e.target.id !== 'fdq') return; const R = etSaid(); if (!R || ((R.mix || R.left.length) && aiOn())) return; e.preventDefault(); if (R.mix || R.left.length) e.target.blur(); else { A.etSay(); draw(); } });   // with an AI, what wasn't recognised goes to it (ai.js)
