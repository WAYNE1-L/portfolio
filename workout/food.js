/* Food: what you ate today, light on purpose. Scan a pack, or take something you often eat, and it is counted.
   A pack is looked up in Open Food Facts (open data, no account; only the barcode is sent). One it doesn't know is typed in from the pack once, and known from then on.
   S.foods: what you have eaten or typed in, {id, n, u:'g'|'ml'|'x' (pieces), per, v:[kcal, protein, carbs, fat] for that much, sv: one serving, pk: the whole pack, b: barcode, by: whose numbers they are, 'ai' for a guess of the assistant's, 'est' for a dish worked out from what usually goes into it}.
   S.meals: per day {at, f: food, q: how much, u, v, g: 1 when v was a guess}. u and v are kept as they were then, so putting a food right later doesn't change past days. */
IC.food = '<path d="M12 7.6c-1.7-1.5-6.6-1.3-6.6 4.2 0 4.6 3 8.7 5 8.7.8 0 1-.4 1.6-.4s.8.4 1.6.4c2 0 5-4.1 5-8.7 0-5.5-4.9-5.7-6.6-4.2zM12 7.2c0-2 1-3.6 3-4"/>';
IC.scan = '<path d="M4 8.5V6.8A2.8 2.8 0 0 1 6.8 4h1.7M15.5 4h1.7A2.8 2.8 0 0 1 20 6.8v1.7M20 15.5v1.7a2.8 2.8 0 0 1-2.8 2.8h-1.7M8.5 20H6.8A2.8 2.8 0 0 1 4 17.2v-1.7M8 8.8v6.4M11 8.8v6.4M13.6 8.8v6.4M16 8.8v6.4"/>';
const BASIC = new Map(FOODS.map(([k, n, cn, kc, p, c, f, u, sv, one, one1, by]) => ['c-' + k, {id:'c-' + k, n, cn, u, per:100, v:[kc, p, c, f], sv, one, one1, by}])), ALSO = new Map(FOODS.map(f => ['c-' + f[0], f[12]]));   // ALSO: other names people search by
let FD = '', FQ = '', FS = null, FF = null, FL = null;   // the day shown ('' is today), the search, the food being added or changed, the form, the barcode being looked up
const fDay = () => FD || today(), fMeals = d => S.meals[d] || [], ate = () => Object.values(S.meals).some(L => L.length);
const fOf = id => S.foods.find(f => f.id === id) || BASIC.get(id), fName = f => { const b = BASIC.get(f.id); return b && b.n === f.n && zh() ? b.cn : f.n; };
/* whose numbers: a food that comes with the app and wasn't changed keeps its source, also when an older version of the app has forgotten it. And a dish that was logged as an estimate stays one, whatever happens to the food later */
const near = (a, b) => a.every((x, i) => Math.abs(x - b[i]) < .011), fBy = f => { const b = BASIC.get(f.id); return b && f.by !== 'ai' && f.u === b.u && f.per === b.per && f.v.every(x => x != null) && near(f.v, b.v) ? b.by : f.by; };
const eEst = e => { const b = BASIC.get(e.f); return b?.by === 'est' && e.u === b.u && e.v.every(x => x != null) && near(e.v, fVal(b, e.q)); };
const eName = e => { const f = fOf(e.f); return f ? fName(f) : tx`Food`; };
const fSum = d => [0,1,2,3].map(i => { const L = fMeals(d), K = L.filter(e => e.v[i] != null); return L.length && !K.length ? null : K.reduce((a, e) => a + e.v[i], 0); }), fVal = (f, q) => f.v.map(x => x == null ? null : r1(x * q / f.per));
const g1 = v => v == null ? '–' : String(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), kc = v => v == null ? '–' : String(Math.round(v));
const fQty = (f, q) => f.u === 'x' ? q === 1 ? tx`${q} serving` : tx`${q} servings` : `${r1(q)} ${tx(f.u === 'ml' ? 'ml' : 'g')}`;
const fPer = f => f.u === 'x' ? tx`One serving` : tx`Per ${fQty(f, f.per)}`;
const macro = v => tx`${g1(v[1])} g protein, ${g1(v[2])} g carbs, ${g1(v[3])} g fat`;
const kp = v => v[1] == null ? tx`${kc(v[0])} kcal` : tx`${kc(v[0])} kcal, ${g1(v[1])} g protein`;
/* calories and the rest should agree. Alcohol, fibre and sweeteners explain a small gap, not a big one */
const fOdd = f => { const [k, p, c, a] = f.v; if ([k, p, c, a].includes(null)) return false; const m = 4 * p + 4 * c + 9 * a; return Math.abs(k - m) > Math.max(40 * f.per / 100, .4 * Math.max(k, m)) && !(m < k && /beer|wine|liquor|酒/i.test(f.n)); };
/* the last time you had each thing. First what you have at this time of day, then the ones you have most often */
const often = () => { const n = {}, h = {}, last = {}, from = back1(30), now = FD ? -2 : etSlot(Date.now()); Object.keys(S.meals).sort().forEach(d => fMeals(d).forEach(e => { last[e.f] = e; if (d >= from) { n[e.f] = (n[e.f] || 0) + 1; if (etWhen(e, d) === now) h[e.f] = (h[e.f] || 0) + 1; } })); return {last, top:Object.keys(n).filter(id => fOf(id) && !fOf(id).gone).sort((a, b) => (h[b] || 0) - (h[a] || 0) || n[b] - n[a] || last[b].at - last[a].at).slice(0, 4)}; };
/* counted in servings then and by weight now, or the other way round: the old number means something else. A whole pack is the first guess only when someone could eat it at once: a can, not a jar of spread */
const lastQ = (f, e = often().last[f.id]) => (e && (e.u === 'x') === (f.u === 'x') ? e.q : 0) || f.sv || (f.u === 'x' ? 1 : f.pk <= 600 && f.pk * f.v[0] / f.per <= 800 ? f.pk : 100);

/* ---------- the card on the start screen, and the page ---------- */
const foodCard = () => { const t = fSum(today()); return `<section class="hcard fdh">${btn('food', `<i class="gl">${ic('food')}</i><span class="tx"><b>${fMeals(today()).length ? tx`Food today` : tx`Log what you eat`}</b>${fMeals(today()).length ? `<small>${kp(t)}</small>` : ''}</span>${ic('chev')}`)}${btn('foodScan', ic('scan'), {}, 'rnd', tx`Scan a barcode`)}</section>`; };
const foodRow = f => btn('foodPick', `<span class="tx"><b>${esc(fName(f))}</b><small>${comma(tx`${fPer(f)}: ${kp(f.v)}`, fBy(f) === 'est' ? tx`Estimate` : '')}</small></span>${ic('chev')}`, {f:f.id}, 'rw');
const foodHits = () => { const w = FQ.trim().toLowerCase().split(/\s+/), own = new Set(S.foods.map(f => f.id)); return [...S.foods.filter(f => !f.gone || BASIC.has(f.id)).reverse(), ...[...BASIC.values()].filter(f => !own.has(f.id))].filter(f => { const s = `${f.n} ${BASIC.get(f.id)?.cn || ''} ${ALSO.get(f.id) || ''} ${f.b || ''}`.toLowerCase(); return w.every(x => s.includes(x)); }).slice(0, 30); };
const foodList = () => {
  const said = FQ.trim() && etSaid(); if (said) return etSaidH(said);
  if (FQ.trim()) { const L = foodHits(), M = etHits(); const t = esc(FQ.trim().slice(0, 40)), ask = aiOn() ? dis(AIS.job, btn('aiEat', ic('ai') + `<span>${tx`Let the assistant log it`}</span>`, {}, (L.length ? 'ghost' : 'main') + ' wide fdai')) : ''; return `${M.length ? group(M.map(etComboRow).join('')) : ''}${L.length ? group(L.map(foodRow).join('')) : M.length ? '' : ask || `<p class="note">${tx`Nothing matches. Add it once, and it is here next time.`}</p>`}${L.length ? ask : ''}${btn('foodNew', tx`Add “${t}” yourself`, {n:1}, 'ghost wide')}`; }
  const d = fDay(), L = fMeals(d), {last, top} = often(), M = etCombos().slice(0, 3);
  return `${etSameRow(d)}${top.length || M.length ? `<h2>${tx`Often eaten`}</h2>${group(M.map(etComboRow).join('') + top.slice(0, M.length ? 3 : 4).map(id => { const f = fOf(id), q = lastQ(f, last[id]); return btn('foodAgain', `<span class="tx"><b>${esc(fName(f))}</b><small>${comma(fQty(f, q), tx`${kc(fVal(f, q)[0])} kcal`)}</small></span>${ic('plus')}`, {f:id}, 'rw fda', tx`Add ${fName(f)}, ${fQty(f, q)}`); }).join(''))}` : ''}
    ${L.length ? `<div class="ch etk"><h2>${d === today() ? tx`Eaten today` : tx`Eaten that day`}</h2>${etKeepB(d)}</div>${group(L.slice().reverse().map(e => btn('foodEdit', `<span class="tx"><b>${esc(eName(e))}</b><small>${comma(fQty(e, e.q), e.v[1] == null ? '' : tx`${g1(e.v[1])} g protein`, e.g ? tx`AI’s guess` : eEst(e) ? tx`Estimate` : '')}</small></span><span class="v">${kc(e.v[0])}<small> ${tx`kcal`}</small></span>${ic('chev')}`, {at:e.at, d}, 'rw').replace('<button', `<button data-row="fd:${e.at}"`)).join(''))}` : ''}${etBurnRow()}`;
};
/* what the pack didn't say isn't in the total, so say that */
const fGap = d => { const n = fMeals(d).filter(e => e.v.includes(null)).length, a = fMeals(d).filter(e => e.g).length; return (a ? `<p class="note">${a === 1 ? tx`${a} food is the assistant’s guess, so the totals are rough.` : tx`${a} foods are the assistant’s guesses, so the totals are rough.`}</p>` : '') + (n ? `<p class="note">${n === 1 ? tx`${n} food is missing some numbers, so the totals may be low.` : tx`${n} foods are missing some numbers, so the totals may be low.`}</p>` : ''); };
function foodPage() {
  const d = fDay(), t = fSum(d), part = (k, n, i) => `<p><span>${n}</span><b><span${t[i] == null ? '>–' : ` data-mo="fd-${k}" data-v="${Math.round(t[i])}">${Math.round(t[i])}`}</span><small> ${tx`g`}</small></b></p>`;
  return `${head(tx`Food`)}<section class="sec fdt"><div class="fdn">${btn('foodDay', ic('back'), {by:-1}, 'rnd', tx`The day before`)}<b>${d === today() ? tx`Today` : d === back1(1) ? tx`Yesterday` : toDate(d).toLocaleDateString(loc(), {weekday:'short', month:'short', day:'numeric'})}</b>${dis(d === today(), btn('foodDay', ic('chev'), {by:1}, 'rnd', tx`The day after`))}</div>
    <div class="fdk">${t[0] == null ? bigN('–') : bigN(Math.round(t[0]), {mo:'fd-kc'})}<span>${tx`kcal`}</span></div><div class="fd3">${part('p', tx`Protein`, 1)}${part('c', tx`Carbs`, 2)}${part('f', tx`Fat`, 3)}</div>
    ${btn('foodScan', ic('scan') + `<span>${tx`Scan a barcode`}</span>`, {}, 'huge fdb')}</section>${fGap(d)}
    <label class="srch">${ic('find')}<input id="fdq" type="search" enterkeyhint="search" placeholder="${aiOn() ? tx`Search, or say what you had` : tx`2 eggs, a bowl of rice…`}" aria-label="${tx`Search foods`}" value="${esc(FQ)}" autocomplete="off"></label><div data-swap="fday" data-on="${d}" data-pos="${d}"><div id="fdl">${foodList()}</div></div>${stat()}`;
}

/* ---------- how much ---------- */
const fNow = () => { const {f, q, e} = FS; return !(q > 0) ? [null, null, null, null] : e && !FS.fix ? e.v.map(x => x == null ? null : r1(x * q / e.q)) : fVal(f, q); };
const fSumH = () => { const v = fNow(); return `<b>${kc(v[0])}<small> ${tx`kcal`}</small></b><span>${macro(v)}</span>`; };
const qChips = () => { const {f, q} = FS, b = BASIC.get(f.id), L = f.u === 'x' ? [[.5], [1], [2]] : [[f.sv, b ? zh() ? b.one1 : b.one : tx`1 serving`], [f.sv && f.sv * 2, b ? '' : tx`2 servings`], [f.pk <= 1500 && !(Math.abs(f.pk - f.sv) < f.sv * .02) && f.pk, tx`Whole pack`], [100], [f.sv || f.pk ? 0 : 200]], had = new Set();
  return L.filter(([x]) => x > 0 && x <= 5000 && !had.has(r1(x)) && had.add(r1(x))).map(([x, t]) => btn('foodQ', t ? `${esc(t)}<small>${fQty(f, x)}</small>` : fQty(f, x), {q:r1(x)}, 'chip' + (r1(x) === q ? ' on' : ''))).join(''); };
const amtSheet = Object.assign(() => { const {f, e} = FS; return `<h2>${esc(fName(f))}</h2><div class="fdm"><input id="i-fdm" data-c="fdm" inputmode="decimal" autocomplete="off" aria-label="${tx`How much`}" value="${esc(FS.t ?? FS.q)}"><span>${f.u === 'x' ? tx`servings` : tx(f.u)}</span></div><div class="fdc">${qChips()}</div><div class="fds" id="fds">${fSumH()}</div>
  ${btn('foodAdd', e ? tx`Save` : tx`Add`, {}, 'main')}${fOdd(f) ? `<p class="note few">${tx`These numbers don’t add up. Check them against the pack.`}</p>` : ''}
  <p class="note">${tx`${fPer(f)}: ${comma(tx`${kc(f.v[0])} kcal`, macro(f.v))}.`} ${{off:tx`From ${'<a href="https://world.openfoodfacts.org">Open Food Facts</a>'}, which anyone can fill in. Compare it with the pack.`, usda:tx`From the US food tables.`, tw:tx`From Taiwan’s Food Nutrient Database.`, est:tx`Worked out from what usually goes into this dish, so only roughly right. The weight is without bones, and the oil makes the biggest difference.`, me:tx`Typed in by you.`, ai:tx`The assistant’s guess, so only roughly right. If you know the real numbers, change them.`}[e?.g && !FS.fix ? 'ai' : fBy(f)]}</p>
  <div class="${e ? 'two2' : ''}">${btn('foodFix', tx`Edit food`, {}, 'ghost' + (e ? '' : ' wide'))}${e ? btn('foodDel', tx`Delete`, {}, 'ghost bad') : ''}</div>`; }, {out:1});
const amtOpen = (f, e, d) => { FS = {f, e, d, q:e ? e.q : lastQ(f)}; sheet(amtSheet); };
/* the entry being changed, as it is now: the day may be over, or it may have been taken back meanwhile */
const fEnt = () => fMeals(FS.d).find(y => y.at === FS.e.at);
const qNum = v => { const n = +String(v).trim().replace(',', '.'); return n > 0 && n <= 5000 ? r1(n) : 0; };

/* ---------- typed in from the pack ---------- */
/* Chinese packs give kJ per 100 g, American ones kcal per serving. The barcode says which kind it is, and without one, the language does. The boxes come in the order of that label */
const formNew = (b = '', x = {}) => { const cn = b ? /^69/.test(b) : zh(), us = b ? /^(0|1[0-3])/.test(b) && b.length > 8 : !zh(); return {b, n:'', e:'', p:'', c:'', a:'', per:us ? 'x' : 'g', u:'g', kj:cn, sz:'', one:'', order:cn ? 'pac' : 'acp', ...x}; };
const formSheet = Object.assign(() => { const F = FF, x = F.per === 'x', box = (k, t, more = '') => `<label class="rw bf"><span class="tx"><b>${t}</b></span><input id="i-ff-${k}" data-c="ff" data-k="${k}" inputmode="decimal" autocomplete="off" value="${esc(F[k])}">${more || `<span class="u">${tx`g`}</span>`}</label>`, M = {p:tx`Protein`, c:tx`Carbs`, a:tx`Fat`};
  return `<h2>${F.id ? tx`Edit food` : tx`New food`}</h2>${F.why ? `<p class="note">${F.why}</p>` : ''}<label class="f">${tx`Name`}<input id="i-ff-n" data-c="ff" data-k="n" maxlength="80" autocomplete="off" value="${esc(F.n)}" placeholder="${tx`What it says on the pack`}"></label>
  <div class="ffp"><span>${tx`The label gives numbers per`}</span>${segs('ffPer', F.per, [['g',tx`100 g`],['ml',tx`100 ml`],['x',tx`serving`]])}</div>
  ${x ? group(box('one', tx`One serving, if given`, segs('ffU', F.u, [['g',tx`g`],['ml',tx`ml`]]))) : ''}
  ${group(`<label class="rw bf"><span class="tx"><b>${tx`Energy`}</b></span><input id="i-ff-e" data-c="ff" data-k="e" inputmode="decimal" autocomplete="off" value="${esc(F.e)}">${segs('ffKj', F.kj ? 'kj' : 'kcal', [['kj',tx`kJ`],['kcal',tx`kcal`]])}</label>` + [...F.order].map(k => box(k, M[k])).join(''))}
  ${x ? '' : group(box('sz', tx`Pack size, if you like`, F.per === 'ml' ? `<span class="u">${tx`ml`}</span>` : ''))}
  ${btn('ffSave', tx`Save`, {}, 'main')}${F.id && F.id === FS?.f.id && FS.e ? `<p class="note">${tx`Changes this entry and what you add from now on. Earlier entries stay as they were.`}</p>` : ''}${F.id && !F.fresh ? btn('foodGone', tx`Remove from my foods`, {}, 'ghost wide bad') : ''}`; }, {out:1});
/* back to the form for something that is already known */
const formOf = f => { const x = f.u === 'x' || f.per !== 100, s = v => v == null ? '' : String(v); return {...formNew(f.b), id:f.id, fresh:!S.foods.some(y => y.id === f.id), n:fName(f), e:s(f.v[0]), kj:false, p:s(f.v[1]), c:s(f.v[2]), a:s(f.v[3]), per:x ? 'x' : f.u, u:f.u === 'x' ? 'g' : f.u, sz:s(f.pk), one:s(x ? f.u === 'x' ? null : f.per : f.sv), sv:f.sv}; };
/* what was typed, as a food. A string is what is wrong with it */
function formRead(F) {
  const num = v => { const s = String(v).trim().replace(',', '.'); return s === '' ? null : +s >= 0 ? +s : NaN; }, e = num(F.e), m = [F.p, F.c, F.a].map(num), sz = r1(num(F.per === 'x' ? F.one : F.sz)), n = F.n.trim().slice(0, 80);
  if (!n) return tx`Give it a name`; if ([e, ...m, sz].some(Number.isNaN)) return tx`Use numbers only`; if (e == null) return tx`Fill in the energy`; if (sz > 5000) return tx`5000 is the most for one serving or pack`;
  const x = F.per === 'x', u = x ? sz ? F.u : 'x' : F.per, per = x ? sz || 1 : 100, k = F.kj ? e / 4.184 : e, big = u === 'x' ? 5000 : per;   // labels round, so a small serving gets some room
  if (k > Math.min(5000, big * 9.05 + 15)) return F.kj ? tx`That’s more energy than pure fat has` : tx`Too high for kcal. Is it kJ?`; if (m.reduce((a, v) => a + (v || 0), 0) > big + 3) return tx`Protein, carbs and fat are more than the food weighs`;
  const basic = BASIC.get(F.id);
  return {id:F.id || (F.b ? 'b-' + F.b : 'm-' + Date.now().toString(36) + uid()), n:basic && n === basic.cn ? basic.n : n, u, per, v:[k, ...m].map(v => v == null ? null : r1(v)), ...(x ? sz ? {sv:sz} : {} : F.sv ? {sv:F.sv} : {}), ...(!x && sz ? {pk:sz} : {}), ...(F.b ? {b:F.b} : {}), by:'me'};
}
const fPut = f => { const {cn, one, one1, gone, ...x} = f, i = S.foods.findIndex(y => y.id === f.id); if (i >= 0) S.foods[i] = x; else S.foods.push(x); return x; };

/* ---------- barcodes ---------- */
const okCode = s => /^\d{8}$|^\d{12,14}$/.test(s) && [...s.padStart(14, '0')].reduce((a, c, i) => a + c * (i % 2 ? 1 : 3), 0) % 10 === 0;
/* small American cans and bars have a short code that stands for a long one */
const upcE = s => { const [n, a, b, c, d, e, k, x] = s; return n + (k < 3 ? a + b + k + '0000' + c + d + e : k < 4 ? a + b + c + '00000' + d + e : k < 5 ? a + b + c + d + '00000' + e : a + b + c + d + e + '0000' + k) + x; };
/* one way to write each code: 13 digits, or 8. '' is not a barcode */
function codeOf(raw, kind) {
  const s = String(raw).replace(/\D/g, ''); if (s.length === 8 && (kind === 'upce' || kind !== 'ean8' && /^[01]/.test(s)) && okCode(upcE(s))) return upcE(s).padStart(13, '0');
  return !okCode(s) ? '' : s.length === 8 ? s : s.length === 14 ? s[0] === '0' ? s.slice(1) : '' : s.padStart(13, '0');
}
const OFFF = 'code,product_name,product_name_zh,product_name_en,brands,quantity,product_quantity,product_quantity_unit,serving_quantity,serving_quantity_unit,nutriments';
/* without `quantity` in the list, product_quantity doesn't come either */
async function offGet(b) {
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${b}.json?fields=${OFFF}`, {signal:AbortSignal.timeout(9000)}); if (r.status === 404) return null; if (!r.ok) throw Error(r.status);
  const j = await r.json(); return j.status && j.product ? offFood(b, j.product) : null;
}
/* anyone can fill in that list, so nothing in it is taken for granted. Numbers that can't be are left out, and then asked for */
function offFood(b, p) {
  const n = p.nutriments || {}, num = k => numOr(n[k]) >= 0 ? numOr(n[k]) : null, of = s => { const kj = num('energy-kj' + s) ?? num('energy' + s); return [num('energy-kcal' + s) ?? (kj == null ? null : kj / 4.184), num('proteins' + s), num('carbohydrates' + s), num('fat' + s)]; };
  const w = v => T(v, 200).replace(/\s+/g, ' ').trim(), brand = w(p.brands).split(',')[0].trim(), name = w(zh() ? p.product_name_zh || p.product_name : p.product_name_en || p.product_name), kind = x => /^(ml|cl|dl|l)$/i.test(x) ? 'ml' : /^(g|kg)$/i.test(x) ? 'g' : '', big = {cl:10, dl:100, l:1000, kg:1000};
  const U = [T(p.product_quantity_unit), T(p.serving_quantity_unit)], u0 = U.some(x => kind(x) === 'ml') ? 'ml' : 'g', size = (v, x) => { const w = numOr(v) * (big[x.toLowerCase()] || 1); return w > 0 && w <= 5000 && (!x || kind(x) === u0) ? r1(w) : 0; }, one = of('_serving'), s1 = size(p.serving_quantity, U[1]);
  let v = of('_100g'), u = u0, per = 100; if (s1) v = v.map((x, i) => x ?? (one[i] == null ? null : one[i] * 100 / s1)); else if (v[0] == null && one[0] != null) { v = one; u = 'x'; per = 1; }
  if (u !== 'x' && (v[0] > 950 || v[1] + v[2] + v[3] > 120) || v[0] > 5000) v = [null, null, null, null];
  const sv = u !== 'x' && s1, pk = u !== 'x' && size(p.product_quantity, U[0]);
  return {id:'b-' + b, b, n:(name ? brand && !name.toLowerCase().includes(brand.toLowerCase()) ? brand + ' ' + name : name : brand).slice(0, 80), u, per, v:v.map(x => x == null ? null : r1(x)), ...(sv ? {sv} : {}), ...(pk ? {pk} : {}), by:'off'};
}
const lookSheet = Object.assign(() => FL.bad ? `<h2>${FL.bad === 'off' ? tx`No connection` : tx`No answer`}</h2><p class="note">${FL.bad === 'off' ? tx`Looking up a new pack needs the internet. Packs you had before don’t.` : tx`The food list isn’t answering right now.`}</p>${btn('foodCode', tx`Try again`, {b:FL.b}, 'main')}${btn('foodType', tx`Type it in from the pack`, {b:FL.b}, 'ghost wide')}` : `<h2>${tx`Looking it up…`}</h2><p class="note" role="status">${FL.b}</p>${btn('foodType', tx`Type it in from the pack`, {b:FL.b}, 'ghost wide')}`, {out:1});
const codeSheet = Object.assign(() => `<h2>${FL?.no ? tx`The camera is off` : tx`Barcode number`}</h2><p class="note">${FL?.no ? web('fdOff') || tx`To scan, open iPhone Settings, Apps, Workout, and turn on Camera. Or type the digits under the bars.` : tx`The digits under the bars.`}${web('fdTo')}</p><div class="quick"><input id="i-fdcode" inputmode="numeric" aria-label="${tx`Barcode number`}" autocomplete="off">${btn('codeGo', tx`Look it up`, {}, 'main')}</div>`, {out:1});
const formOpen = (F, from) => { FF = F; formSheet.back = !!from; formSheet.to = from; sheet(formSheet); };
async function gotCode(b) {
  const f = fOf('b-' + b); if (f) return amtOpen(f); const me = FL = {b}; sheet(lookSheet); let got, bad = '';
  try { got = await offGet(b); } catch (e) { bad = navigator.onLine === false || e instanceof TypeError ? 'off' : 'err'; }
  if (FL !== me || sheetFn !== lookSheet) return;   // closed, or typing it in already
  if (bad) FL.bad = bad; else if (got?.v[0] != null) { feel('done'); if (got.n) amtOpen(got); else formOpen({...formOf(got), id:'', why:tx`The food list has the numbers, but no name.`}); if (!got.n) focusNext = '#i-ff-n'; }
  else formOpen(formNew(b, {n:got?.n || '', sz:got?.pk || '', why:got ? tx`The food list knows this pack, but not what is in it. Copy the numbers once, and the next scan knows them.` : tx`This pack isn’t in the food list yet. Copy the numbers once, and the next scan knows them.`}));
  draw();
}
const codeOpen = no => { FL = {no}; sheet(codeSheet); focusNext = '#i-fdcode'; };

/* ---------- taps ---------- */
/* the first food ends the samples, like the first workout does */
function fAdd(f, q) {
  const d = fDay(), had = S.foods.some(y => y.id === f.id), x = had ? fOf(f.id) : fPut(f), was = x.gone; let at = Date.now(); while (fMeals(d).some(e => e.at === at)) at++;
  realNow(); delete x.gone; const e = {at, f:x.id, q, u:x.u, v:fVal(x, q), ...(x.by === 'ai' ? {g:1} : {})}; S.meals[d] = [...fMeals(d), e]; feel('done');
  undoable('', () => { S.meals[d] = fMeals(d).filter(y => y.at !== at); if (was) x.gone = 1; }); toast(tx`Added ${fName(x)}`, comma(fQty(x, q), tx`${kc(e.v[0])} kcal`), 1);
}
Object.assign(A, {
  food() { FD = FQ = ''; etFixed = {}; A.page({p:'food'}); }, foodDay(x) { const d = toDate(fDay()); d.setDate(d.getDate() + +x.by); FD = ymd(d) >= today() ? '' : ymd(d); FQ = ''; },
  foodScan() {
    if (S.ui.page !== 'food') FD = ''; const p = window.webkit?.messageHandlers?.scan?.postMessage({hint:tx`Point it at the barcode`, miss:tx`No barcode found yet. Hold it flat in the frame, a little further away`, type:tx`Type the number`, close:tx`Close`}); if (!p) return codeOpen();
    p.then(r => { const b = r.code && codeOf(r.code, r.kind); if (b) gotCode(b); else if (r.code || r.why) codeOpen(r.why === 'no'); draw(); }, () => { codeOpen(); draw(); });
  },
  codeGo() { const b = codeOf($('#i-fdcode').value); if (!b) return toast(tx`That isn’t a barcode number`, tx`Check the digits, all of them`); gotCode(b); }, foodCode(x) { gotCode(x.b); }, foodType(x) { formOpen(formNew(x.b)); },
  foodPick(x) { amtOpen(fOf(x.f)); }, foodAgain(x) { const f = fOf(x.f); fAdd(f, lastQ(f)); }, foodEdit(x) { const e = fMeals(x.d).find(e => e.at === +x.at), f = e && fOf(e.f); if (e) amtOpen(f?.u === e.u ? f : {id:e.f, n:f?.n || tx`Food`, u:e.u, per:e.q, v:e.v, by:f?.by || 'me'}, e, x.d); },
  foodQ(x) { FS.q = +x.q; FS.t = null; feel('pick'); },
  foodAdd() { const {f, e, q} = FS; if (!q) return toast(tx`How much was it?`, tx`Enter a number above 0`); document.activeElement?.blur(); sheetFn = null; FQ = ''; if (!e) return fAdd(f, q); if (q === e.q && !FS.fix) return; const now = fEnt(), v = fNow(), old = {...now}, d = FS.d; if (!now) return toast(tx`This entry isn’t there any more`); noUndo(); Object.assign(now, {q, u:f.u, v}); if (FS.fix) delete now.g; undoable(tx`Entry changed`, () => { const y = fMeals(d).find(y => y.at === old.at); if (y) Object.assign(y, old); }); },
  foodDel() { const d = FS.d, e = fEnt(); sheetFn = null; if (!e) return; undoable(tx`${eName(e)} deleted`, () => { S.meals[d] = [...fMeals(d), e].sort((a, b) => a.at - b.at); }); S.meals[d] = fMeals(d).filter(y => y.at !== e.at); },
  foodNew(x) { FS = null; formOpen(formNew('', x.n ? {n:FQ.trim()} : {})); }, foodFix() { formOpen(formOf(fOf(FS.f.id) || FS.f), amtSheet); },
  foodGone() { const f = S.foods.find(f => f.id === FF.id); sheetFn = null; if (!f) return; f.gone = 1; undoable(tx`${fName(f)} removed`, () => { delete f.gone; }); },
  ffPer(x) { FF.per = x.k; }, ffU(x) { FF.u = x.k; }, ffKj(x) { FF.kj = x.k === 'kj'; },
  ffSave() { const f = formRead(FF); if (typeof f === 'string') return toast(f); document.activeElement?.blur(); sheetGo = -1; const e = FF.id && FS?.f.id === FF.id ? FS.e : null, unit = e?.u; fPut(f); amtOpen(fOf(f.id), e, FS?.d); if (e) { FS.fix = 1; if ((unit === 'x') === (f.u === 'x')) A.foodAdd(); else FS.q = f.sv || (f.u === 'x' ? 1 : 100); } }
});
C.fdm = v => { FS.t = v; FS.q = qNum(v); }; C.ff = (v, x) => { FF[x.k] = v; };
/* everything typed counts at once, also when the button is tapped with the keyboard still up */
addEventListener('input', e => { const t = e.target, c = t.dataset?.c; if (t.id === 'fdq') { FQ = t.value; $('#fdl').innerHTML = foodList(); } else if (c === 'ff') C.ff(t.value, t.dataset); else if (c === 'fdm') { C.fdm(t.value); $('#fds').innerHTML = fSumH(); document.querySelectorAll('.fdc .chip').forEach(b => b.classList.toggle('on', +b.dataset.q === FS.q)); } });
