/* Drawing, taps and the sheets (plates, exercise, picker, programs, settings). */
const $ = s => document.querySelector(s);
let sheetFn = null, down = false, dirty = false, undoTo = null, toastT, focusNext = '', sheetTop = 0;   // focusNext: a field to put the cursor in after the next draw
const ui = (k, def) => S.ui[k] ??= def;
const btn = (a, label, data = {}, cls = '', aria = '') => `<button type="button" class="${cls}" data-a="${a}"${Object.entries(data).map(([k,v]) => ` data-${k}="${esc(v)}"`).join('')}${aria ? ` aria-label="${esc(aria)}"` : ''}>${label}</button>`;
const step = (a, val, data, what) => `<span class="step">${btn(a, '−', {...data, by:-1}, '', what[0])}<b>${val}</b>${btn(a, '+', {...data, by:1}, '', what[1])}</span>`;
const inp = (c, val, data, aria, extra = '') => `<input id="i-${c}-${Object.values(data).join('-')}" data-c="${c}" value="${esc(val)}" aria-label="${esc(aria)}" autocomplete="off" ${Object.entries(data).map(([k,v]) => `data-${k}="${esc(v)}"`).join(' ')} ${extra}>`;
const num = 'inputmode="decimal"';

function draw() { dirty = false; show(render); save(); restTold(); }   // the phone hears about a rest or a workout that ended at once, not after the page has slid in
function render() {
  const a = document.activeElement, id = a && a.id, sel = id && a.selectionStart, keep = {}, draft = {}, old = before(), turned = sheetTurned();
  document.querySelectorAll('input[id]:not([data-c],[type=file],[type=search])').forEach(e => { if (e.value !== e.defaultValue) draft[e.id] = e.value; });   // typed, not saved yet
  document.querySelectorAll('[data-keep]').forEach(e => keep[e.dataset.keep] = [e.scrollLeft, e.scrollTop]);
  document.documentElement.dataset.z = zoneNow(); $('#app').innerHTML = view(); $('#sheetin').dataset.z = sheetFn?.z || document.documentElement.dataset.z;
  if (sheetFn) { $('#sheetin').innerHTML = sheetHtml(); openSheet(); } else closeSheet();
  document.querySelectorAll('[data-keep]').forEach(e => { const k = keep[e.dataset.keep]; if (turned && e.id === 'sheetin') { e.scrollTop = sheetTop; sheetTop = 0; } else if (k) [e.scrollLeft, e.scrollTop] = k; else if (e.matches('.days')) { const o = $('.days .on'); if (o) e.scrollLeft = o.offsetLeft + (o.offsetWidth - e.clientWidth) / 2; } });   // you come to the plan: the day that is open is in view
  Object.entries(draft).forEach(([k, v]) => { const e = document.getElementById(k); if (e) e.value = v; });
  if (id) { const e = document.getElementById(id); if (e && e !== document.activeElement) { e.focus({preventScroll:true}); try { e.setSelectionRange(sel, sel); } catch (x) {} } }
  if (topNext || chEnd) { const y = topNext.y || chTop(); topNext = false; chEnd = 0; scrollTo({top:y, behavior:place()[0] === old.key && !calm.matches ? 'smooth' : 'auto'}); }
  seatToast(); tick(); after(old, turned);
  if (focusNext) { $(focusNext)?.focus(); focusNext = ''; }
}
const sheet = fn => { sheetFn = fn; };
/* the title stays on top while the sheet scrolls. A sheet with its own save button says Cancel here, because closing drops what was typed. shut: another word for it, or '' when there is only the way back */
const sheetHtml = () => { const h = sheetFn(), t = h.match(/^<h2>.*?<\/h2>/s)?.[0] || ''; return `<div class="shead"><i class="grab" aria-hidden="true"></i>${sheetFn.back ? btn('shBack', ic('back'), {}, 'glass rnd', tx`Back`) : ''}${t}${(x => x === '' ? '' : btn('close', x || (sheetFn.out ? tx`Cancel` : tx`Done`), {}, 'ghost'))(sheetFn.shut?.())}</div><div class="sbody">${h.slice(t.length)}</div>`; };
/* an open sheet covers the page, so messages (and their Undo) move onto the sheet while it is up */
function seatToast() { const el = $('#toast'), d = $('#sheet'), home = sheetFn ? d : document.body; if (el.parentNode !== home) { home.append(el); el.offsetWidth; } el.classList.toggle('low', home === d && d.offsetHeight > innerHeight - 170); }
function toast(t, s = '', undo) {
  const el = $('#toast'); el.innerHTML = `<div><b>${esc(t)}</b><span>${esc(s)}</span></div>${undo ? btn('undo', tx`Undo`) : ''}`;
  seatToast(); el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 4500);
}
/* back: puts back what this one step took away, and leaves alone what you did after it */
const undoable = (msg, back) => { undoTo = back; toast(msg, '', 1); };
/* for steps that change a lot at once: does the step, and undoes only what it changed. What you changed after it stays as you left it. more: settings the step may change too */
const asWas = (step, more = []) => {
  const J = JSON.stringify, keys = [...new Set(['active','next',...more])], bare = s => s && J({...s, cur:0, sel:0, own:0, di:0, demo:0});
  const photo = () => clone({programs:S.programs, logs:S.logs, body:S.ui.body, set:keys.map(k => S[k]), demo:S.ui.demo || 0, ses:S.ses, restEnd:S.restEnd, away:S.ui.away || 0});
  const list = (a, b, now, key) => { const B = new Map(b.map(x => [key(x), J(x)])), C = new Map(now.map(x => [key(x), x])), A0 = new Set(a.map(key));
    return a.flatMap(x => { const k = key(x), c = C.get(k); return B.get(k) !== J(x) && B.get(k) === (c && J(c)) ? [x] : c ? [c] : []; }).concat(now.filter(x => !A0.has(key(x)) && B.get(key(x)) !== J(x))); };
  const was = photo(); step(); const then = photo(), n = dayMoves.length;
  return () => { const id = x => x.id, s = S.ses;
    S.programs = list(was.programs, then.programs, S.programs, id); S.logs = byDay(list(was.logs, then.logs, S.logs, id));
    S.ui.body = list(was.body, then.body, S.ui.body, b => b[0] + b[1]).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0); S.ui.demo = was.demo;
    reunit(() => keys.forEach((k, i) => { if (J(S[k]) === J(then.set[i])) S[k] = was.set[i]; })); if (more.length) looks();
    if (s && was.ses?.at === s.at) { if (s.di === then.ses.di) s.di = was.ses.di; s.demo = was.ses.demo; } else if (bare(s) === bare(then.ses)) { S.ses = was.ses; S.restEnd = was.restEnd; S.ui.away = was.away; daySince(S.ses, n); }
    if (keys.includes('custom')) { keepOwn(then.set[keys.indexOf('custom')]); dirtyRec(); } }; };
/* the rest that a step ended */
/* no sets left to rest for: ends the rest, keeps how long it ran, and returns what brings it back */
const restOver = () => { const end = S.restEnd, z = restSet(), rt = z?.rt; if (!end || !allDone()) return () => {}; cutRest(); return () => { if (S.restEnd) return; S.restEnd = end; if (z) z.rt = rt; }; };
const restBack = () => { const l = S.ses.last && {...S.ses.last}, end = S.restEnd; return () => { if (l && !S.ses.last) { S.ses.last = l; S.restEnd = end; } }; };
/* once a new workout or set is in, an older Undo would wipe it, so it is gone */
const noUndo = () => { undoTo = null; if ($('#toast [data-a=undo]')) $('#toast').classList.remove('on'); };
function tick() {
  const left = Math.max(0, Math.ceil((S.restEnd - Date.now()) / 1000)), t = mmss(left); document.querySelectorAll('[data-run]').forEach(e => { e.textContent = mmss(Math.max(0, Math.floor((Date.now() - e.dataset.run) / 1000))); });
  document.querySelectorAll('[data-rest]').forEach(e => { const on = left > 0; if (e.hidden === on) e.hidden = !on; const n = e.querySelector('[data-t]'); if (n) n.textContent = t; });
  if (S.restEnd) document.querySelectorAll('.clk [data-t]').forEach(e => { e.textContent = t; });   // the big one on the rest page
}
let restFull = 0;   // seconds in a full ring, longer after +15 s
const restLen = () => restFull || restSet()?.rt || S.rest || 1;
setInterval(tick, 500);

/* ---------- drawings ---------- */
const COL = {lb:{45:'blue',35:'yellow',25:'green',10:'white',5:'red',2.5:'grey'}, kg:{25:'red',20:'blue',15:'yellow',10:'green',5:'white',2.5:'black',1.25:'grey'}};
const plMax = () => PLATES[S.unit][0];
const plate = (p, i, tap, w) => `<${tap ? 'button type="button" data-a="plOff" data-i="' + i + '" aria-label="' + tx`Take off ${p}` + '"' : 'i'} class="pl ${COL[S.unit][p]}" style="--h:${Math.round(34 + 66 * Math.sqrt(p / plMax()))}%${w ? `;--pw:${w.toFixed(1)}px;--pf:${Math.min(17, w * .62).toFixed(1)}px` : ''}"${w && w < 16 ? ' data-thin' : ''}><span>${p}</span></${tap ? 'button' : 'i'}>`;
/* `both`: the whole bar, heavy plates thicker. A long row of plates gets thinner so it still fits */
const barbell = (pl, o = {}) => { const w = p => 16 + 17 * p / plMax(), k = o.both ? Math.min(1, (138 - 2 * pl.length) / pl.reduce((a,p) => a + w(p), 0)) : 0, one = (p, i) => plate(p, i, o.tap, k * w(p)); return `<div class="bb ${o.cls || ''}" ${o.tap ? '' : 'aria-hidden="true"'}>${o.both ? `<div class="sl l">${pl.map(one).reverse().join('')}</div>` : ''}<div class="shaft"></div><div class="sl">${pl.map(one).join('')}<u></u></div></div>`; };
/* ---------- sheets ---------- */
let PS = null;   // plate tool: {n, bar, pl, left, done}. barLb is the bar you have, picked is set once you tap another
const barShown = lb => S.unit === 'kg' ? r1(Math.round(lb / LB / 2.5) * 2.5) : lb;
function openPlates(n, lb, done) {
  const barLb = n ? barOf(n) : 45, bar = barShown(barLb);
  PS = {n, bar, barLb, done, pl:[], left:0, back:sheetFn}; setSide((conv(lb) - bar) / 2); plateSheet.out = !!done; sheet(plateSheet);
}
const setSide = v => { const q = platesFor(Math.max(0, v || 0), S.unit); PS.pl = q.out; PS.left = q.left; };
const psSide = () => r1(PS.pl.reduce((a,b) => a+b, 0) + PS.left), psTotal = () => r1(PS.bar + 2*psSide());
const plateTool = () => `<div class="ptool">${barbell(PS.pl, {tap:1, cls:'big'})}
  <div class="two"><label>${tx`On one side`}${inp('psSide', psSide(), {}, tx`Weight on one side`, num)}</label><label>${tx`Total with bar`}${inp('psTotal', psTotal(), {}, tx`Total weight`, num)}</label></div>
  ${PS.left ? `<p class="note">${tx`${PS.left + ' ' + S.unit} a side is left over, because no plate is that small.`}</p>` : ''}
  <div class="rack">${PLATES[S.unit].map(p => `<button type="button" data-a="plOn" data-p="${p}" class="${COL[S.unit][p]}" aria-label="${tx`Add ${p}`}">${p}</button>`).join('')}</div>
  <div class="row wrap"><span>${tx`Bar`}</span>${(S.unit === 'lb' ? [45,35,0] : [20,15,0]).map(b => btn('psBar', b || tx`none`, {b}, 'chip' + (PS.bar === b ? ' on' : ''))).join('')}<span class="sp"></span>${btn('psClear', tx`Empty bar`, {}, 'chip')}</div>${PS.n && EX(PS.n).k === 'plate' ? `<p class="note">${tx`Both sides count together. Working one arm or leg at a time? Type what that side holds as the total.`}</p>` : ''}<div class="row us"><span class="sp">${tx`Weights`}</span>${segs('unit', S.unit, [['lb','lb'],['kg','kg']])}</div></div>`;
const plateSheet = () => `<h2>${PS.n ? tx`Load ${esc(say(PS.n))}` : tx`Plate calculator`}</h2>${plateTool()}${PS.done ? btn('psUse', tx`Use ${psTotal() + ' ' + S.unit}`, {}, 'main') : ''}`;

let PK = null;   // exercise picker
const openPick = (cb, m = '') => { pickSheet.back = 0; PK = {cb, q:'', m, k:'', adding:0, back:sheetFn}; askSteps(); sheet(pickSheet); };
const pickList = () => { const R = libFind(PK.q, PK.m, PK.k), has = PK.q.trim() ? new Set(libFind(PK.q, '', '').all.flatMap(e => { const f = fact(e); return [partOf(f), ...f.h]; })) : 0; return `<div class="chips scroll" data-keep="pkm" data-ind="pkm">${btn('pkMus', tx`Any muscle`, {m:''}, 'chip' + (PK.m ? '' : ' on'))}${Object.keys(PARTS).filter(m => !has || has.has(m) || m === PK.m).map(m => btn('pkMus', say(m), {m}, 'chip' + (PK.m === m ? ' on' : ''))).join('')}</div>` + gearChips('pkK', R.all, PK.k) + exList(R, PK.m, 'pick', 1); };
/* the name, body part and equipment of one you add or change yourself. p: what its fields are called */
const exForm = (p, name, m, k) => `<label class="f">${tx`Name`}${inp(p + 'Name', name, {}, tx`Exercise name`)}</label><label class="f">${tx`Muscle`}<select id="${p}M" data-c="${p}M">${MUSCLES.map(x => `<option value="${x}"${x === m ? ' selected' : ''}>${say(x)}</option>`).join('')}</select></label><label class="f">${tx`Equipment`}<select id="${p}K" data-c="${p}K">${Object.entries(KINDS).map(([x, v]) => `<option value="${x}"${x === k ? ' selected' : ''}>${say(v)}</option>`).join('')}</select></label>`;
const exNamed = n => { const by = f => libAll().find(e => f(e)?.toLowerCase() === n.toLowerCase()); return by(e => e.n) || by(e => NAMES[e.n]); };
const pickSheet = () => PK.adding ? `<h2>${tx`New exercise`}</h2>${exForm('pk', PK.name ?? PK.q, MUSCLES.includes(PK.m) ? PK.m : HOME_M[PK.m] || 'Chest', PK.k)}${btn('pkSave', tx`Add exercise`, {}, 'main')}`
  : `<h2>${tx`Choose an exercise`}</h2><div class="fnd">${findBox('pkq', PK.q)}${btn('pkNew', ic('plus'), {}, 'rnd', tx`Add a new exercise`)}</div><div id="pklist">${pickList()}</div>${btn('pkNew', tx`Add a new exercise`, {}, 'ghost wide')}`;
pickSheet.out = 1;

const exSheet = n => Object.assign(() => { const R = rec(n), e = EX(n), bw = ['bw','assist'].includes(e.k); const lib = S.ui.page === 'lib', first = !R.all.length, how = lib || first, inD = lib ? inDays(n) : []; const sw = inSes() && S.ses.items[S.ses.cur]?.ex === n ? `<div data-closes>${group(btn('sesSwap', `<i class="gl">${ic('swap')}</i><span class="tx"><b>${tx`Swap this exercise`}</b></span>${ic('chev')}`, {e:S.ses.cur}, 'rw'))}</div>` : ''; if (inSes() && S.ses.try) return `<h2>${esc(say(n))}</h2>${sw}${howTo(n)}`;   // practice: nothing here that changes the real plan
  const add = lib ? `<div class="stick">${btn('libAdd', S.ses ? tx`Add to a workout` : tx`Add to your plan`, {n}, 'main')}</div>` : ''; return `<h2>${esc(say(n))}</h2>${sw}${inD.length ? `<p class="note">${tx`In your plan: ${list(inD)}`}</p>` : ''}${how ? howTo(n) : ''}${lib && first ? group(filmR(n) + ownRow(n), 'hwg') + add : `<p class="note">${first ? '' : tx`${fact(e).h.length ? tx`${say(fact(e).p)}, also ${list(fact(e).h.map(x => low(say(x))))}` : say(fact(e).p)}. ${say(KINDS[e.k])}. ${R.good.length} sets logged.`}</p>${R.top ? `<div class="two big2">${R.top.t ? timeBest(n, R) : `<div><span>${e.k === 'assist' ? tx`Least help` : bw ? tx`Most added weight` : tx`Heaviest`}</span><b>${esc(wl(n,R.top.w))} × ${R.top.r}</b><small>${comma(sideLabel(n,R.top.w), fmtD(R.top.d,R.top.est))}</small></div>${bw ? `<div><span>${tx`Most reps`}</span><b>${Math.max(...R.good.map(s => s.r))}</b><small>${tx`at any weight`}</small></div>` : `<div><span>${tx`Estimated max`}</span><b>${estW(R.e1)}</b><small>${tx`from ${conv(R.best.w)} × ${R.best.r}, ${fmtD(R.best.d,R.best.est)}`}</small></div>`}`}</div>${liftPlot(n, 'x', {sub:`<small>${liftWhat(n)}</small>`})}${lastFew(n)}` : ''}
  <label class="f">${tx`Note, shown each time you do it`}<textarea id="i-exn" data-c="exn" data-n="${esc(n)}" maxlength="300" rows="2" placeholder="${tx`Seat height, grip, a cue to remember`}">${esc(S.notes[n] || '')}</textarea></label>${group((how ? '' : moveRow(n) || (fact(e).i == null ? '' : btn('exHow', `${movePic(n)}<span class="tx"><b>${tx`How to do it`}</b></span>${ic('chev')}`, {n}, 'rw mvr'))) + filmR(n), 'hwg')}${R.top ? '' : `<p>${tx`No sets yet. Your first one sets the record.`}</p>`}
  <h3>${tx`For this exercise`}</h3>${group(setR(tx`Rest after a set`, step('restOne', restTxt(restOf(n), 'rest1'), {n}, [tx`Less rest`, tx`More rest`])) + countRow(n) + stepRow(n) + (isBar(n) ? `<label class="rw bf"><span class="tx"><b>${e.k === 'bar' ? tx`Bar weight, ${S.unit}` : tx`Empty bar or sled weight, ${S.unit}`}</b></span>${inp('barw', conv(barOf(n)), {n}, tx`Bar weight`, num)}</label>` : '') + goR('how', tx`How weights are worked out`) + ownRow(n))}${isBar(n) ? `<p class="note">${tx`Used to turn plates into a total from now on. Old sets keep the total they were logged with.`}</p>` : ''}
  ${R.top && (!R.top.t || R.reps.length > 1) ? `<h3>${R.top.t ? tx`Longest at each weight` : tx`Most reps at each weight`}</h3><div class="gcard"><table><thead><tr><th>${tx`Weight`}</th><th>${R.top.t ? tx`Time` : tx`Reps`}</th><th>${tx`When`}</th></tr></thead><tbody>${R.reps.slice(0,12).map(([,s]) => `<tr><td>${esc(wl(n,s.w))}</td><td><b>${s.t ? dur(s.t) : s.r}</b></td><td>${fmtD(s.d,s.est)}</td></tr>`).join('')}</tbody></table></div>` : ''}
  ${R.held ? btn('check', tx`${R.held} sets left out of records. Check them`, {n}, 'ghost wide') : ''}${add}`}`; }, {z:zoneEx(n)});
const low = s => zh() ? s : s.toLowerCase();
/* the last few workouts with this exercise, every set of them */
const setsTxt = (n, L) => L.map(s => (s.w || !(s.t || selfW(n)) ? conv(s.w) + ' × ' : s.t ? '' : '× ') + (s.t ? dur(s.t) : s.r)).join(zh() ? '，' : ', ');
const lastFew = n => { const L = sessionsOf(n).slice(-5).reverse(); return `<h3>${tx`Last workouts`}</h3>${group(L.map(Q => `<div class="rw ms lf"><span class="tx"><small>${fmtD(Q[0].d, Q[0].est)}</small><b>${esc(setsTxt(n, Q))}</b></span></div>`).join(''))}`; };
/* machines go up by a plate of the stack, which differs from one to the next */
const STEPS = {lb:[2.5,5,10,15,20], kg:[1.25,2,2.5,5,7.5,10]};
const stepRow = n => stepped(n) ? setR(tx`Smallest step up, ${S.unit}`, segs('stp', String(STEPS[S.unit].find(v => Math.abs(back(v) - stepOf(n)) < .3) ?? ''), STEPS[S.unit].map(v => [String(v), v]), ` data-n="${esc(n)}"`)) : '';
const checkSheet = n => () => { const H = (n ? rec(n).all : exAll().flatMap(e => rec(e.n).all.map(s => ({...s, n:e.n})))).filter(s => s.held).map(s => ({n, ...s})); H.sort((a,b) => b.d < a.d ? -1 : 1);
  return `<h2>${tx`Sets to check`}</h2><p class="note">${tx`These looked mis-read, so they don’t count as records. If one is right, keep it. Showing ${Math.min(60,H.length)} of ${H.length}.`}</p>${H.slice(0,60).map(s => `<div class="li"><div><b>${esc(say(s.n))}: ${esc(wl(s.n,s.w))} × ${s.r}</b><span>${fmtD(s.d,s.est)}, ${esc(DATA.why[s.held])}</span><span>${tx`You wrote: ${esc((DATA.held[s.k]||'').replace(/^\S+ (line \d+: )?/,''))}`}</span></div>${btn('keep', tx`It’s right`, {i:s.i, n:n||''}, 'chip')}</div>`).join('')}`; };
const progSheet = () => `<h2>${tx`Your programs`}</h2>${S.programs.map(p => `<div class="li prog${p.id === S.active ? ' on' : ''}">${btn('use', `<b>${esc(say(p.name))}</b><span>${tx`${p.days.length} days, ${Object.values(weekSets(p)).reduce((a,b) => a+b, 0)} sets`}${p.id === S.active ? tx`, in use` : ''}</span>`, {id:p.id}, 'li')}${btn('dup', tx`Copy`, {id:p.id}, 'chip')}${S.programs.length > 1 ? btn('delp', ic('x'), {id:p.id}, 'del', tx`Delete ${say(p.name)}`) : ''}</div>`).join('')}<h3>${tx`Start a new one`}</h3><p class="note">${tx`Each is filled with the exercises you use most. Change anything after.`}</p>${Object.entries(SPLITS).map(([k,s]) => btn('new', `<b>${esc(say(s.n))}</b><span>${esc(say(s.d))}</span>`, {k}, 'li')).join('')}`;

/* ---------- taps ---------- */
const D = x => P().days[+x.d], RANGES = [[3,5],[5,8],[6,10],[8,12],[10,15],[12,20]];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mv = (a, i, by) => { const j = i + by; if (i in a && j >= 0 && j < a.length) a.splice(j, 0, a.splice(i, 1)[0]); };
const mvd = (a, b) => i => i === a ? b : i > a && i <= b ? i - 1 : i < a && i >= b ? i + 1 : i;   // where number i ends up when a moves to b
const swapNear = (n, by, used = []) => { const L = pool(EX(n).m).map(e => e.n), F = L.filter(x => x === n || !used.includes(x)); return F.length ? F[(Math.max(0, F.indexOf(n)) + by + F.length) % F.length] : n; };
const A = {
  close() { sheetFn = null; PK = null; },
  undo() { if (undoTo) { const id = undoTo.log; if (undoTo() === 'full') return toast(tx`Nothing was changed`, tx`This phone is out of room. Free some up, then try again.`, 1); undoTo = null; if (id && !S.logs.some(l => l.id === id)) hkOut(id); dirtyRec(); oneRun(); aiUndone(); $('#toast').classList.remove('on'); keepCopy(); } },
  unit(x) { if (x?.k === S.unit) return; const lb = PS ? back(psTotal()) : 0, b = PS && PS.bar; reunit(() => S.unit = S.unit === 'lb' ? 'kg' : 'lb'); dirtyRec(); if (PS) { PS.bar = PS.picked ? (S.unit === 'kg' ? {45:20,35:15} : {20:45,15:35})[b] ?? 0 : barShown(PS.barLb); setSide(((S.unit === 'kg' ? Math.round(conv(lb)/2.5)*2.5 : Math.round(conv(lb)/5)*5) - PS.bar) / 2); } },
  rest(x) { if (+x.by) { const z = restSet(), over = Math.max(0, (Date.now() - S.restEnd) / 1000 - x.by); S.restEnd += x.by * 1000; if (z) z.rt = Math.max(0, Math.round((z.rt || 0) + +x.by + over)); restFull = Math.max(restLen(), (S.restEnd - Date.now()) / 1000); feel('tap'); } else cutRest(); },
  restBy(x) { S.rest = clamp(S.rest + x.by * 15, 0, 600); }, restOne(x) { const v = clamp(restOf(x.n) + x.by * 15, 0, 600), {[x.n]:_, ...rest} = S.rests; S.rests = v === restDef(x.n) ? rest : {...rest, [x.n]:v}; },
  ex(x) { if (inSes()) gdDid('swap'); sheet(exSheet(x.n)); }, check(x) { sheet(checkSheet(x.n)); }, progs() { sheet(progSheet); }, settings() { sheet(setSheet); }, log1(x) { logEdit = 0; sheet(logSheet(x.id)); }, logEdit() { logEdit = 1; },
  keep(x) { S.ok = {...S.ok, [x.i]:1}; dirtyRec(); },
  delLog(x) { const i = S.logs.findIndex(l => l.id === x.id), l = S.logs[i]; undoable(tx`Workout deleted`, () => S.logs.splice(i, 0, l)); S.logs = S.logs.filter(l => l.id !== x.id); hkOut(x.id); dirtyRec(); sheetFn = null; },
  /* plates */
  plates() { openPlates(null, 135); },
  plOn(x) { if (PS.pl.length < 12 && okW(back(psTotal() + 2*x.p)) != null) { PS.pl.push(+x.p); PS.pl.sort((a,b) => b-a); } }, plOff(x) { PS.pl.splice(+x.i, 1); }, psClear() { PS.pl = []; PS.left = 0; }, psBar(x) { if (okW(back(+x.b + 2*psSide())) != null) { PS.bar = +x.b; PS.picked = 1; } },
  psUse() { sheetGo = -1; if (PS.n && PS.picked && !S.ses?.try && PS.bar !== barShown(PS.barLb)) S.bars = {...S.bars, [PS.n]:r1(back(PS.bar))}; PS.done(back(psTotal())); sheetFn = PS.back || null; PS = null; },
  /* picker */
  pick(x) { sheetGo = -1; const cb = PK.cb; sheetFn = PK.back; PK = null; cb(mine(x.n)); }, pkMus(x) { PK.m = x.m; PK.k = ''; }, pkNew() { PK.adding = 1; pickSheet.back = 1; },
  pkSave() { const n = ($('[data-c=pkName]').value || '').trim().slice(0, 60); if (!n) return toast(tx`Give it a name`); const had = exNamed(n); if (!had) S.custom = [...S.custom, {n, m:$('#pkM').value, k:$('#pkK').value}]; A.pick({n: had ? had.n : n}); },
  /* program design */
  use(x) { planOn(x.id); }, 'new'(x) { const p = {...make(x.k), at:Date.now()}; S.programs.push(p); planOn(p.id); sheetFn = null; toast(tx`${say(p.name)} added`, tx`It’s now the program in use`); },
  dup(x) { const p = clone(S.programs.find(p => p.id === x.id)); p.id = uid(); p.at = Date.now(); p.name += ' copy'; S.programs.push(p); planOn(p.id); },
  delp(x) { const i = S.programs.findIndex(p => p.id === x.id), p = S.programs[i], on = S.active === x.id, next = S.next; undoable(tx`Program deleted`, () => { const other = S.programs[0].id; S.programs.splice(i, 0, p); if (on && S.active === other) { S.active = p.id; S.next = next; } }); S.programs = S.programs.filter(p => p.id !== x.id); if (S.active === x.id) planOn(S.programs[0].id); },
  dayAdd() { const d = P().days; d.push({name:'Day ' + (d.length+1), items:[], wd:null}); }, dayDel(x) { const d = +x.d, p = P().id, L = P().days, D0 = L[d], open = S.ses?.pid === p && S.ses.di === d && S.ses.at, day = S.ui.day, c = S.ui.chg, hit = c?.pid === p && c.di === d; undoable(tx`Day deleted`, () => { L.splice(d, 0, D0); sesShift(i => i >= d ? i + 1 : i, null, p); if (open && S.ses?.at === open) S.ses.di = d; if (hit) c.di = d; if (day === d && S.ui.day == null && p === P().id) S.ui.day = d; }); L.splice(d, 1); sesShift(i => i >= d ? i - 1 : i, d); },
  dayDup(x) { const c = clone(D(x)); c.name += ' copy'; c.wd = null; P().days.splice(+x.d+1, 0, c); sesShift(i => i > +x.d ? i + 1 : i); }, dayMv(x) { const a = +x.d, b = a + +x.by; if (!P().days[b]) return; const L = daysDid(); mv(P().days, a, +x.by); sesShift(mvd(a, b)); S.next = P().days.findIndex(d => !L.includes(d)); did = {k:didKey(), L}; },
  itAdd(x) { openPick(n => D(x).items.push(newItem(n)), x.m || ''); }, itDel(x) { const L = D(x).items, i = +x.i, o = L[i]; undoable(tx`Exercise removed`, () => L.splice(i, 0, o)); L.splice(i, 1); sheetFn = null; }, itMv(x) { mv(D(x).items, +x.i, +x.by); },
  itNext(x) { const L = D(x).items, o = L[+x.i], n = swapNear(o.ex, +x.by, L.map(i => i.ex)); L[+x.i] = it(n, o.sets, ...range(n)); },
  sets(x) { const o = D(x).items[+x.i]; o.sets = clamp(o.sets + +x.by, 1, 10); },
  rng(x) { const o = D(x).items[+x.i], k = RANGES.findIndex(r => r[0] >= o.lo); [o.lo, o.hi] = RANGES[((k < 0 ? 5 : k) + 1) % RANGES.length]; },
  wd(x) { const d = D(x); d.wd = d.wd === +x.w ? null : +x.w; },
  /* workout */
  start(x) { if (S.ses) return A.resume(); const d = P().days[+x.d], demo = S.ui.demo; if (!d || !d.items.length) return toast(tx`This day has no exercises yet`, tx`Add some in your plan first`); noUndo(); realNow(); startSes(+x.d); if (+x.k) S.ses.items.unshift(...S.ses.items.splice(+x.k, 1)); if (demo) S.ses.demo = 1; sheetFn = null; toTop(); },
  tick(x) { doneSet(+x.e, +x.s); },
  wt(x) { const I = S.ses.items[+x.e], w0 = I.sets[+x.s].w, w = Math.max(EX(I.ex).k === 'bar' ? barOf(I.ex) : 0, w0 + x.by * (x.big ? 4 : 1) * stepOf(I.ex)); setW(I, +x.s, w); feel('tap'); },
  xp(x) { gotX = clamp(gotX + +x.by, 0, 10); feel('tap'); },
  setAdd(x) { const I = S.ses.items[+x.e], L = I.sets, z = L.at(-1), l = !z.t === !tUnit(I.ex) ? z : sesItem(it(I.ex, 1, I.lo, I.hi)).sets[0]; S.ses.own = 1; L.push({w:l.w, tw:l.tw, r:l.r, ...(l.t ? {t:l.t} : {}), ...(l.lo ? {lo:l.lo} : {}), ...(l.b ? {b:{...l.b}} : {}), x:0, done:0}); }, setDel(x) { const L = S.ses.items[+x.e].sets; if (L.length > 1) L.pop(); },
  useAlt(x) { const I = S.ses.items[+x.e], w = Math.min(MAXW, I.alt.w), r = I.alt.r, {why, alt, k, rw, hand} = I, old = I.sets.map(s => [s, s.w, s.tw, s.r]);
    undoable(tx`Using ${wl(I.ex, w)}`, () => { old.forEach(([s, w0, tw, r0]) => { if (s.w === w) s.w = w0; if (s.r === r) s.r = r0; s.tw = tw; }); Object.assign(I, {why, alt, k, rw, hand}); }); I.sets.forEach(s => Object.assign(s, {w, tw:w, r})); I.why = `Using ${wlEn(I.ex, w)}. Aim for ${r}.`; delete I.alt; delete I.k; delete I.rw; I.hand = S.ses.own = 1; feel('tap'); },
  load(x) { const I = S.ses.items[+x.e]; openPlates(I.ex, I.sets[+x.s].w, w => setW(I, +x.s, w)); },
  sesAdd() { openPick(n => { S.ses.own = 1; S.ses.items.push({...sesItem(newItem(n)), add:1}); S.ses.cur = S.ses.items.length - 1; }); },
  cur(x) { S.ses.cur = clamp(+x.e, 0, S.ses.items.length-1); },
  finish() { if (S.ses.try) return A.leave(); const had = sesCount()[0], ai = aiSes(), run = running(); let id; undoable('', asWas(() => { id = finishSes(); }, ['aim'])); if (had) { undoTo.log = id; keepCopy(); hkSoon(); } S.ui.away = 0; if (had) aiAfter(ai); if (had) toast(tx`Workout saved`, run ? tx`The set that was being timed isn’t logged` : had === 1 ? tx`${had} set` : tx`${had} sets`, 1); toTop(); }, quit() { undoable(tx`Workout discarded`, asWas(dropSes)); toTop(); },
  /* leaving keeps the workout open. With nothing of yours in it yet, it just closes */
  leave() { if (S.ses.try) { noUndo(); dropSes(); toast(tx`That was practice`, tx`Nothing was logged`); } else if (yours(S.ses)) S.ui.away = 1; else undoable(tx`Workout closed`, asWas(dropSes)); S.ui.tab = 'train'; toTop(); }, resume() { S.ui.away = 0; S.ui.page = ''; toTop(); }
};
/* what became of the sets when an exercise is swapped, skipped or loses one: k are done and stay, and one was being timed */
const keptT = (I, k, run) => [k === 1 ? tx`The set of ${say(I.ex)} you did is kept` : k ? tx`The ${k} sets of ${say(I.ex)} you did are kept` : '', run ? tx`The set that was being timed isn’t logged` : ''].filter(Boolean).join(zh() ? '，' : '. ');
const dropSes = () => { S.ses = null; S.restEnd = 0; S.ui.away = 0; };
const noRest = () => { S.ses.last = null; S.restEnd = 0; };
/* the plan can change while a workout is open: keep pointing at the day it came from */
/* days are known by their place. When one moves, what points at a day follows: the open workout, the question after one, a workout that Undo brings back, and the day you chose. gone: the day that was deleted. What came from it belongs to no day then, not to the one before */
/* another plan starts at its first day, also when another day was chosen in the old one */
const planTop = () => { S.ui.day = null; if (S.ui.g) S.ui.g.d = Math.max(0, today0().i); }, planOn = id => { S.active = id; S.next = 0; planTop(); };
const dayMoves = [], sesShift = (f0, gone, p = P().id) => { const c = S.ui.chg, f = i => i === gone ? -1 : f0(i); if (S.ses?.pid === p) S.ses.di = f(S.ses.di); if (c?.pid === p) c.di = f(c.di); if (S.ui.day != null && p === P().id) { const i = f(S.ui.day); S.ui.day = i < 0 ? null : i; } dayMoves.push([p, f]); };
const daySince = (o, n) => { dayMoves.slice(n).forEach(([p, f]) => { if (o?.pid === p) o.di = f(o.di); }); };   // o comes back: it follows what moved since
/* the days done this round are the ones before the next one. While you move days around they are remembered, so the next one is the first you haven't done, and moving a day there and back changes nothing */
let did = null; const didKey = () => [P().id, S.next, S.logs.length].join();
const daysDid = () => { const D = P().days; return did?.k === didKey() && did.L.every(d => D.includes(d)) ? did.L : D.slice(0, S.next % D.length); };
/* a saved workout, about to be edited. Undoing its finish would throw the edit away, so that Undo is gone */
const logOf = id => { if (undoTo?.log === id) noUndo(); return S.logs.find(l => l.id === id); };
/* every weight goes through here, in pounds. One that can't be right is turned down, and nothing changes. A little over is rounding from kg */
const okW = (w, max = MAXW) => { if (!(w >= 0)) return null; if (w < max + .3) return Math.min(max, r1(w)); toast(tx`That’s too heavy`, tx`It can be ${conv(max) + ' ' + S.unit} at most`); return null; };
const setW = (I, si, w) => { w = okW(w); if (w == null) return; S.ses.own = 1; I.hand = 1; gdDid('wt'); const old = I.sets[si].w; I.sets.forEach((s, i) => { if (i === si || (i > si && !s.done && s.w === old)) s.w = w; }); };
const C = {   // typed changes
  exn(v, x) { const t = v.trim().slice(0, 300), {[x.n]:_, ...rest} = S.notes; S.notes = t ? {...rest, [x.n]:t} : rest; },
  barw(v, x) { const w = v === '' ? null : okW(back(+v), 500); if (w != null) S.bars = {...S.bars, [x.n]:w}; }, note(v) { if (S.ses) S.ses.note = v.slice(0, 1000); }, before(v, x, el) { S.before = el.checked; }, loud(v, x, el) { S.loud = el.checked; bellRing(); },
  ld(v, x) { const l = logOf(x.id); if (l && /^\d{4}-\d\d-\d\d$/.test(v)) { const d = v.replace(/-/g, ''), n = Math.round((toDate(d) - toDate(l.d)) / 864e5), on = t => { const x = new Date(t); x.setDate(x.getDate() + n); return +x; }; if (!n) return; l.d = d; if (l.at) { const at = on(l.at); l.at0 ||= l.at; if (l.end) l.end += at - l.at; l.at = at; }   /* at0: when it really was, so a backup from before still knows it */ hkOut(l.id); byDay(S.logs); dirtyRec(); } }, ln(v, x) { const l = logOf(x.id); if (l) l.note = v.slice(0, 1000); },
  lw(v, x) { const l = logOf(x.id); const w = v === '' ? null : okW(back(+v)); if (l && w != null) { l.sets[+x.k].w = w; dirtyRec(); } }, lr(v, x) { const l = logOf(x.id); if (l && +v > 0) { l.sets[+x.k].r = clamp(Math.round(+v), 1, 100); dirtyRec(); } },
  psSide(v) { if (+v >= 0 && okW(back(2*v + PS.bar)) != null) setSide(+v); }, psTotal(v) { if (okW(back(+v)) != null) setSide((+v - PS.bar) / 2); }, pkName(v) { PK.name = v; }, pkM(v) { PK.m = v; }, pkK(v) { PK.k = v; },
  pname(v) { P().name = v.trim() || 'My program'; }, dname(v, x) { D(x).name = v.trim() || 'Day ' + (+x.d + 1); },
  sw(v, x) { if (v !== '') setW(S.ses.items[+x.e], +x.s, back(+v)); }
};
const typing = () => document.activeElement?.matches('input:not([type=checkbox]),textarea,select');
const redrawLater = () => { dirty = true; if (!typing()) redrawSoon(); };   // new data from another device never wipes a half-typed field
const half = () => { const e = document.activeElement; return !!e?.matches('input:not([type=checkbox],[type=date],[type=file]),textarea') && e.value !== e.defaultValue; };   // a number or a text is being typed: a redraw now would count it as done
const redrawSoon = () => { dirty = true; setTimeout(() => { if (dirty && !down && !half()) draw(); }, 80); };
addEventListener('pointerdown', () => { down = true; }, true);
addEventListener('touchstart', () => {}, {passive:true});   // without a touch listener, iPhone never shows buttons as pressed
['pointerup','pointercancel'].forEach(t => addEventListener(t, () => setTimeout(() => { down = false; if (dirty) redrawSoon(); }, 40), true));
let got1 = {t:-1e3};
addEventListener('click', e => {
  if (e.target.id === 'sheet') { A.close(); return draw(); }
  const b = e.target.closest('[data-a]'); if (!b || (e.timeStamp - got1.t < 400 && Math.hypot(e.clientX - got1.x, e.clientY - got1.y) < 30)) return;   // a double tap on the reps: what is under the finger by now is another set, or Undo
  if (['got','gotT','tmEnd'].includes(b.dataset.a)) got1 = {t:e.timeStamp, x:e.clientX, y:e.clientY}; const f = A[b.dataset.a]; if (f) { if (b.closest('[data-closes]')) sheetFn = null; f(b.dataset, b); draw(); }
});
/* leaving the app: keep what is half typed, the phone may close it */
const saveAll = () => { const e = document.activeElement, c = e?.dataset?.c; if (C[c] && e.value !== e.defaultValue) C[c](e.value, e.dataset, e); save(); };   // with what is being typed
addEventListener('visibilitychange', () => { if (document.hidden) saveAll(); });
addEventListener('focusout', () => { if (dirty) redrawSoon(); });
addEventListener('change', e => { const c = e.target.dataset.c; if (c && C[c]) { C[c](e.target.value, e.target.dataset, e.target); if (e.target.type === 'checkbox') save(); else redrawSoon(); } });   // a switch slides by itself, a redraw would cut it short
addEventListener('input', e => { if (e.target.id === 'pkq') { PK.q = e.target.value; PK.k = ''; $('#pklist').innerHTML = pickList(); } else if (e.target.id === 'libq') { const had = !LV.q.trim(); LV.q = e.target.value; const box = $('#libr'); box.innerHTML = libBody(); if (had !== !LV.q.trim()) box.animate([{opacity:0, transform:calm.matches ? 'none' : 'translateY(10px)'}, {opacity:1, transform:'none'}], {duration:260, easing:OUT}); } else typed(e.target); });
addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input[data-c]')) e.target.blur(); });
