/* The assistant. It asks an AI with your own key, straight from the iPhone (own.js). On your own computer it can also use the subscriptions signed in there, through helper/server.mjs: that is for the people who make this app, and nobody else gets to see it.
   The AI only reads a summary and suggests. Every change is checked here, shown as before and after, and made when you tap. It never deletes a workout you logged, and has no way to reach backups or keys.
   Kept apart from the log (its own key), so the computer's address and key never end up in a backup. */
const AIK = 'workout-ai-1', AI0 = {url:'', key:'', who:'', ais:[], own:{}, hand:'', auto:true, talk:[], job:null};
let AIS = {...AI0}, aiT = 0, aiOff = 0, aiEvery = 1200;   // aiOff: the computer did not answer just now
try { AIS = {...AI0, own:{}, ...JSON.parse(localStorage.getItem(AIK))}; } catch (e) {}
const aiSave = () => { try { localStorage.setItem(AIK, JSON.stringify(AIS)); return true; } catch (e) { return false; } };
/* who can answer: the ones with a key of yours, written o-, then the AI app on your phone (hand, in today.js), the free one of the web version (web/free.js), and then the ones on the computer */
const aiOwn = id => id?.startsWith('o-') ? id.slice(2) : '', aiAll = () => [...ownIds().map(k => 'o-' + k), ...(AIS.hand ? ['hand'] : []), ...(web('free') ? ['free'] : []), ...(AIS.key ? AIS.ais : [])], aiOn = () => !!AIS.key || !!AIS.hand || !!web('free') || ownIds().length > 0, aiFix = () => { if (!aiAll().includes(AIS.who)) AIS.who = aiAll()[0] || ''; if (!aiOn()) AIS.talk = AIS.talk.filter(m => ['app','free'].includes(m.who)); };
const aiName = (id, to) => id === 'app' ? tx`this app` : id === 'free' ? tx`Free AI` : id === 'hand' ? gap(tx`${handN(to)} app`) : aiOwn(id) === 'custom' && AIS.own.custom ? AIS.own.custom.model : aiOwn(id) === 'router' && AIS.own.router ? ownM(to && !to.startsWith('http') ? to : AIS.own.router.model) : aiOwn(id) ? OWN[aiOwn(id)] ? ownN(aiOwn(id)) : '' : ({claude:'Claude', codex:'ChatGPT', gemini:'Gemini', grok:'Grok'}[id] || id);
Object.assign(ZH, {
  'Nothing was changed':'没有改动', 'Free AI':'免费 AI', 'This phone is out of room. Free some up, then try again.':'手机存满了，腾出一点空间再试。',
  'Assistant':'助手', 'Use your own Claude, ChatGPT, Gemini or Grok subscription to look at your training and suggest changes.':'用你自己的 Claude、ChatGPT、Gemini 或 Grok 订阅看训练记录、提修改建议。',
  'Start the helper on your computer. It shows a 6-digit code.':'在电脑上打开助手程序，它会显示 6 位连接码。', 'Code':'连接码', 'Computer address':'电脑地址', 'Connect':'连接',
  'When you ask, your plan, workouts, what you ate, measurements and the app’s settings go through your computer to the AI you chose. Changes are only made when you tap.':'提问时，训练计划、训练记录、吃了什么、体重、围度和应用设置会经过你的电脑发给你选的 AI。要改什么都会先给你看，你点了才改。',
  'It also looks at each workout when you finish. You can turn that off.':'每次练完它也会自动看一遍，可以关掉。',
  'That code isn’t right':'连接码不对', 'Check the number on your computer':'看一下电脑上现在显示的数字', 'Can’t reach your computer':'连不上你的电脑', 'Check that it is on and the helper is running':'看看电脑是否开着、助手程序是否在运行', 'Connected':'已连接',
  'Say what to train, or ask anything':'今天想练什么？训练饮食都能问', 'Ask':'提问', 'I’m short of time today, make this workout shorter':'今天时间不够，帮我缩短这次训练', 'The machine is taken, what else can I do?':'器械有人在用，换什么练？', 'Am I eating enough protein?':'蛋白质吃够了吗？', 'I had two eggs and a glass of milk':'吃了两个鸡蛋，喝了一杯牛奶',
  'AI’s guess':'AI 估的', 'Together: {}':'合计：{}', '{} food wasn’t clear enough to log.':'有 {} 样没弄清，没有记。', '{} foods weren’t clear enough to log.':'有 {} 样没弄清，没有记。', 'Logged':'已经记下', 'See the day’s food':'看这天吃的', '{} food to log':'要记的 {} 样', '{} foods to log':'要记的 {} 样', 'Log {} food':'记下这 {} 样', 'Log {} foods':'记下这 {} 样', 'Let the assistant log it':'让助手记下', 'I had: {}':'我吃了：{}', 'On {} I had: {}':'{}我吃了：{}',
  'When you ask, your plan, workouts, what you ate, measurements and the app’s settings go straight from this phone to {}.':'提问时，训练计划、训练记录、吃了什么、围度和应用设置会从这台手机直接发给{}。',
  'How is it going lately?':'最近练得怎么样？', 'Which lift is stuck?':'哪个动作卡住了？', 'Is my plan balanced?':'我的计划均衡吗？', 'What should I aim for next time?':'下次该练多重？',
  'Looking at your log…':'正在看你的记录…', 'Your computer isn’t answering. It will carry on when it does.':'电脑暂时没有回应，连上后会接着来。', 'Stop':'停止', 'After your workout':'练完后的分析', 'Looking at this workout…':'正在看这次训练…',
  '{} needs signing in on your computer.':'电脑上的 {} 需要重新登录。', '{} has reached its limit for now.':'{} 的额度暂时用完了。', '{} took too long to answer.':'{} 太久没有回答。', '{} couldn’t answer this time.':'{} 这次没答上来。', 'Try again':'再试一次', 'Ask {} instead':'改问 {}',
  '{} suggested change':'{} 条修改建议', '{} suggested changes':'{} 条修改建议', 'Make {} change':'改这 {} 处', 'Make {} changes':'改这 {} 处', 'Change made':'已经改好', 'Changes made':'已经改好', 'Put it back':'改回去', 'Put back':'已改回去', 'The suggestions no longer fit your plan.':'计划已经变了，这些建议用不上了。',
  'Next time':'下次', 'Sets left today':'这次没做的组', '{} × {} to {} reps':'{} 组 × {}–{} 次', 'New':'新加', 'Remove':'去掉', 'Leave out {}':'不改{}', 'Include {}':'也改{}',
  'On':'开', 'Taken off':'拿掉', 'None':'没有', 'Smallest step up':'最小一格', 'Bar weight':'杆重', 'New plan':'新计划', 'Plan in use':'正在用的计划', 'New day':'新的一天', 'This workout':'这次训练', 'Order':'顺序', 'No. {}':'第 {} 个', 'What you changed again since stays as it is':'后来你又改过的，保持现在的样子', 'Put body weight on my start screen':'把体重放到首页', 'Make me a new 3-day plan':'帮我排一份一周三天的新计划',
  'Look at each workout when I finish':'每次练完自动分析', 'Clear these answers':'清空这些回答', 'Disconnect':'断开连接', 'Disconnected':'已断开', 'Disconnect the computer':'断开电脑', ' (computer)':'（电脑）', 'Claude, ChatGPT, Gemini and Grok aren’t signed in on your computer yet.':'电脑上的 Claude、ChatGPT、Gemini 和 Grok 都还没有登录。', 'Check again':'再查一次'
});
IC.ai = '<path d="M12 4c.7 4.4 2.9 6.6 7.3 7.3-4.4.7-6.6 2.9-7.3 7.3-.7-4.4-2.9-6.6-7.3-7.3C9.100 10.600 11.300 8.400 12 4zM18.500 3.500v3.600M16.700 5.300h3.600"/>';

/* ---------- what the AI gets to see ---------- */
const aiExs = nm => '\nEXERCISES THEY USE OR THAT ARE COMMON (the app knows about 900; others can be named in plain English): ' + exAll().map(e => `${nm(e.n)} [${e.m}]`).join('; ');
/* A question costs what is sent along, so what it doesn't need stays home: the foods unless it is about eating, and every single set from more than four weeks ago unless it is about back then. The words of the last few questions count too */
const AIEAT = /吃|喝|饿|餐|饭|菜|肉|蛋|奶|糖|茶|酒|咖啡|水果|零食|外卖|热量|卡路里|[千大]卡|碳水|脂|营养|饮食|补剂|肌酸|瘦|胖|体重|减重|\beat|\bate\b|food|meal|protein|calor|kcal|carb|\bfat|diet|drink|drank|drunk|breakfast|lunch|dinner|supper|snack|nutrition|creatine|shake|lose|bulk|\bcut\b|body ?weight/i, AIPAST = /以前|之前|从前|过去|当时|上次|上上|去年|今年|半年|月|周前|星期前|那天|哪天|[0-9]+ ?[号日]|第一次|改成|记错|删|earlier|before|previous|month|year|ago|back then|last time|first time|since|wrong|delete|\d{4}|\d\/\d/i;
const AIFIX = /改|删|撤|去掉|更正|纠正|记错|记成|记的|不对|错了|应该是|应为|倒数|fix|correct|delete|remove|undo|wrong|should (?:be|have)|\d(?:st|nd|rd|th) last|second.to.last/i;   // putting something logged right: it has to see all of it
const aiFoodQ = q => AIEAT.test(q) || (t => [...BASIC.values(), ...S.foods].some(f => [f.n.split(',')[0], f.cn].some(n => n && n.length > 1 && t.includes(n.toLowerCase()))))(q.toLowerCase());
function aiData(q = '', short, no = {}) {   // short: for an AI app you paste it into. Four weeks instead of twelve. no: {food, past} that can stay home
  const p = P(), day = d => d.slice(0,4) + '-' + d.slice(4,6) + '-' + d.slice(6), nm = n => zh() && NAMES[n] ? `${n} (${NAMES[n]})` : n, L = [], from = back1(short ? 27 : 84);
  const sets = (Q, rests) => { const by = []; Q.forEach(s => { if (by.at(-1)?.ex !== s.ex) by.push({ex:s.ex, tw:s.t ? null : s.tw, lo:s.lo, S:[], R:[]}); by.at(-1).R.push(s.rt); by.at(-1).S.push(s.t ? (s.w ? conv(s.w) + 'x' : '') + s.t + ' s' : conv(s.w) + 'x' + s.r + (s.x ? '+' + s.x + ' partial' : '')); }); return by.map(b => `  ${b.ex}${b.tw != null ? ` [goal ${conv(b.tw)}, at least ${b.lo} reps]` : ''}: ${b.S.join(', ')}${rests && b.R.some(Boolean) ? ` (rested ${b.R.map(x => x || '-').join(', ')} s)` : ''}`).join('\n'); };
  const tops = Q => [...new Set(Q.map(s => s.ex))].map(n => { const X = Q.filter(s => s.ex === n), w = (EX(n).k === 'assist' ? Math.min : Math.max)(...X.map(s => s.w)); return `  ${n}: ${X.length} sets, best ${X[0].t ? (w ? conv(w) + 'x' : '') + Math.max(...X.filter(s => s.w === w).map(s => s.t)) + ' s' : conv(w) + 'x' + Math.max(...X.filter(s => s.w === w).map(s => s.r))}`; }).join('\n');
  L.push(`Today: ${day(today())} (${DAYS[new Date().getDay()]}), ${new Date().toTimeString().slice(0,5)}. Weights in ${S.unit}, lengths in ${S.len}. Barbell and machine weights are the total; dumbbells are each; bodyweight lifts show added weight; assisted lifts show the help, so less is better.`);
  if (S.ui.demo) L.push('THIS IS SAMPLE DATA that came with the app, not the person’s own. Say so once.');
  L.push(`\nPLAN "${p.name}", next up is day ${nextDay() + 1}:`); p.days.forEach((d, i) => L.push(`day ${i + 1} "${d.name}"\n` + d.items.map(x => { const g = suggest(x.ex, x.lo, x.hi, x.sets); return `  ${nm(x.ex)}: ${x.sets} sets of ${x.lo}-${x.hi}${aiU(x.ex)}, app suggests ${g.t ? (g.w ? conv(g.w) + ' x ' : '') + g.t + ' s' : conv(g.w) + ' x ' + g.r} next. ${g.why}${S.notes[x.ex] ? ' Their note: ' + JSON.stringify(S.notes[x.ex]) : ''}`; }).join('\n')));
  L.push('Sets per muscle a week in the plan: ' + Object.entries(weekSets(p)).map(([m, n]) => m + ' ' + n).join(', '));
  if (S.ses) L.push(`\nWORKOUT OPEN RIGHT NOW "${S.ses.day}"${S.ses.pid === p.id && p.days[S.ses.di] ? ` (day ${S.ses.di + 1}, which can't be taken out of the plan until this is finished)` : ''}, started ${new Date(S.ses.at).toTimeString().slice(0,5)}. Exercises: ${S.ses.items.map(I => `${I.ex} (${I.sets.filter(z => z.done).length} of ${I.sets.length} sets done, ${I.lo}-${I.hi}${aiU(I.ex) || ' reps'})`).join(', ')}. Done so far:\n` + (sets(live0()) || '  nothing yet'));
  L.push(...coAbout()); L.push(`\nWORKOUTS, last ${short ? 4 : 12} weeks, newest first (weight x reps; for the last 4 weeks also the seconds rested after each set, as far as the timer counted${no.past ? '; older ones are cut down to the number of sets and the best one' : ''}):`); S.logs.filter(l => l.d >= from).reverse().slice(0, short ? 14 : 60).forEach(l => L.push(`${day(l.d)} "${l.day}"${l.at && l.end > l.at ? `, ${Math.round((l.end - l.at) / 6e4)} min` : ''}${l.note ? ' note: ' + JSON.stringify(l.note.slice(0, 300)) : ''}\n` + (no.past && l.d < back1(28) ? tops(l.sets) : sets(l.sets, l.d >= back1(28)))));
  L.push(short ? '\nBEST SETS:' : '\nBEST SETS AND ESTIMATED MAX BY MONTH:'); exAll().filter(e => rec(e.n).top).forEach(e => { const R = rec(e.n); L.push(`${nm(e.n)}: best ${R.top.t ? (R.top.w ? conv(R.top.w) + ' x ' : '') + R.top.t + ' s' : conv(R.top.w) + ' x ' + R.top.r} on ${day(R.top.d)}` + (short || R.top.t || selfW(e.n) ? '' : '; ' + monthly(e.n).slice(-12).map(([m, v]) => m.slice(0,4) + '-' + m.slice(4) + ' ' + Math.round(conv(v))).join(', '))); });
  const B = Object.keys(BM).map(m => [m, bodyPts(m).slice(-10)]).filter(b => b[1].length); if (B.length) L.push('\nMEASUREMENTS:\n' + B.map(([m, Q]) => `${BM[m]} (${m === 'weight' ? S.unit : S.len}): ` + Q.map(q => day(q.d) + ' ' + q.v).join(', ')).join('\n'));
  L.push(...aiAte(from, day).slice(0, no.food ? 1 : undefined), ...(no.food ? ['(What was eaten each day and the foods the app knows are left out here. Food they tell you about can still go in eaten.)'] : []), ...aiApp(from, day, nm)); L.push(aiExs(nm)); L.push(coLib(q, nm));
  return L.join('\n');
}
/* what was eaten, and the foods the app has numbers for. Names the way fixfood and eaten name them */
const aiFn = f => { const b = BASIC.get(f?.id); return !f ? 'Food' : b && b.n === f.n && zh() ? `${f.n} (${b.cn})` : f.n; }, aiFq = (u, q) => u === 'x' ? `${q} serving${q === 1 ? '' : 's'}` : `${r1(q)} ${u}`;
const aiFv = v => ['kcal','protein','carbs','fat'].map((k, i) => (v[i] == null ? '?' : Math.round(v[i] * 10) / 10) + (i ? ' g ' : ' ') + k).join(', ');
function aiAte(from, day) {
  const D = Object.keys(S.meals).filter(d => fMeals(d).length && d <= today()).sort().reverse(), own = S.foods.filter(f => !f.gone), {last} = often(), when = f => last[f.id]?.at || 0;
  const full = D.filter(d => d < today() && d >= back1(14) && fMeals(d).length > 1 && fSum(d)[0] >= 900), mean = [0,1,2,3].map(i => { const L = full.map(d => fSum(d)[i]).filter(x => x != null); return L.length ? L.reduce((a, b) => a + b, 0) / L.length : null; });
  return [`\nFOOD, newest day first. ${D.length ? 'A day can be only partly logged.' : 'Nothing logged yet.'}${full.length ? ` Of the 14 days before today, ${full.length} look${full.length === 1 ? 's' : ''} fully logged, on average ${aiFv(mean)} a day.` : D.length ? ' None of the 14 days before today looks fully logged.' : ''}`, ...D.filter(d => d >= back1(13)).map(d => `${day(d)}${d === today() ? ' (today, so far)' : ''}, total ${aiFv(fSum(d))}\n` + fMeals(d).map(e => { const f = fOf(e.f); return `  ${aiFn(f)}, ${aiFq(e.u, e.q)}: ${aiFv(e.v)}${e.g ? ' (guess)' : ''}`; }).join('\n')),
    ...D.filter(d => d < back1(13) && d >= from).map(d => `${day(d)}, total ${aiFv(fSum(d))}`),
    '\nFOODS THE APP KNOWS. Theirs: ' + (own.sort((a, b) => when(b) - when(a)).slice(0, 60).map(f => `${aiFn(f)} [${aiFq(f.u, f.per)}: ${aiFv(f.v)}${f.sv && f.u !== 'x' ? `; a serving is ${aiFq(f.u, f.sv)}` : ''}${f.by === 'ai' ? '; guess' : ''}]`).join('; ') || 'none'),
    'Everyday foods: ' + [...BASIC.values()].filter(f => !own.some(o => o.id === f.id || [f.n, f.cn].some(x => aiFk(x) === aiFk(o.n)))).map(f => `${aiFn(f)} [${zh() ? f.one1 : f.one} = ${f.sv} ${f.u}]`).join('; ')];
}
/* the rest of the app: the start screen, the settings, the other plans, and what was trained before the workouts above */
function aiApp(from, day, nm) {
  const ex = (k, f) => Object.entries(S[k]).map(([n, v]) => `${n} ${f(v)}`).join('; ') || 'none', old = S.logs.filter(l => l.d < from).reverse().slice(0, 150), others = S.programs.filter(p => p.id !== P().id);
  return [`\nSTART SCREEN, top to bottom: ${homeL().join('|')}. Cards it can have: ${Object.entries(HOMEN).map(([k, n]) => `${k} (${n})`).join(', ')}, body:<measurement> (chart, and a field to add today’s), lift:<exercise> (its chart), tile:body:<measurement> and tile:lift:<exercise> (the same at half width, just the latest number and its line).`,
    `MEASUREMENT KEYS: ${Object.entries(BM).map(([k, n]) => `${k} (${n})`).join(', ')}.`,
    `SETTINGS: unit ${S.unit}; lengths ${S.len}; language ${zh() ? 'zh' : 'en'}; appearance ${S.theme || 'auto'}; rest ${S.rest} seconds; sound ${S.bell}; records ${S.before ? 'on' : 'off'}; review ${AIS.auto ? 'on' : 'off'}.`,
    `SETTINGS OF SINGLE EXERCISES. rest: ${ex('rests', v => v + ' s')}. step: ${ex('steps', conv)}. bar: ${ex('bars', conv)}. Notes: ${ex('notes', v => aiJ(v))}. Steps can be ${STEPS[S.unit].join(', ')} ${S.unit}.`,
    others.length ? 'OTHER PLANS: ' + others.map((p, k) => `"${p.name}" (${p.days.map((d, i) => d.name + (k < 4 ? ': ' + d.items.map(x => `${x.ex} ${x.sets}x${x.lo}-${x.hi}`).join(', ') : '')).join(' | ')})`).join('; ') : '', old.length ? 'OLDER WORKOUTS, newest first: ' + old.map(l => `${day(l.d)} "${l.day}" ${l.sets.length} sets`).join('; ') : ''].filter(Boolean);
}

/* ---------- suggested changes. One function works out both what is shown and what is done, so they cannot differ ----------
   Everything it may touch has a path: prog/<id>, aim/<exercise>, rests/ steps/ bars/ notes/<exercise>, me/<what it knows about you>, own/<exercise you made>, body/<date>/<measurement>, log/<id>, food/<id>, eat/<date>/<time>, set/<setting>, and auto.
   A draft only collects new values for paths. Doing it writes them, and keeps what each was before and after, so putting it back leaves alone whatever changed again since. */
const intIn = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, aiJ = JSON.stringify, AIMAPS = ['aim','rests','steps','bars','notes','timed','me'];
const aiCut = k => { const i = k.indexOf('/'); return i < 0 ? [k, ''] : [k.slice(0, i), k.slice(i + 1)]; };
const aiBody = r => { const [d, m] = r.split('/'); return b => b[0] === d && b[1] === m; };
function aiRead(k) {
  const [c, r] = aiCut(k); if (c === 'eat') { const e = fMeals(r.slice(0, 8)).find(e => e.at === +r.slice(9)); if (!e) return null; const {at, ...x} = e; return clone(x); } if (c === 'food') { const f = S.foods.find(f => f.id === r); if (!f) return null; const {id, ...x} = f; return clone(x); }
  const o = c === 'prog' ? S.programs.find(p => p.id === r) : c === 'log' ? S.logs.find(l => l.id === r) : c === 'body' ? S.ui.body.find(aiBody(r))?.slice(2) : AIMAPS.includes(c) ? S[c][r] : c === 'own' ? S.custom.find(e => e.n === r) : c === 'auto' ? AIS.auto : r === 'active' ? P().id : S[r];
  return o == null ? null : clone(c === 'prog' ? {name:o.name, days:o.days} : o);
}
function aiWrite(k, v) {
  const [c, r] = aiCut(k); v = clone(v);
  if (AIMAPS.includes(c)) { const {[r]:_, ...rest} = S[c]; S[c] = v == null ? rest : {...rest, [r]:v}; }
  else if (c === 'prog') { const p = S.programs.find(p => p.id === r); if (!v) S.programs = S.programs.filter(q => q !== p); else if (p) Object.assign(p, v); else S.programs.push({...v, id:r, at:Date.now()}); }
  else if (c === 'log') { const l = S.logs.find(l => l.id === r); if (!v) S.logs = S.logs.filter(x => x !== l); else if (l) Object.assign(l, v); else { S.logs.push({...v, id:r}); byDay(S.logs); } }   // only a workout it added itself is ever taken out again, by putting back
  else if (c === 'own') S.custom = S.custom.filter(e => e.n !== r).concat(v ? [v] : []);
  else if (c === 'body') S.ui.body = S.ui.body.filter(b => !aiBody(r)(b)).concat(v ? [[...r.split('/'), ...v]] : []).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  else if (c === 'eat') { const d = r.slice(0, 8), at = +r.slice(9); S.meals[d] = fMeals(d).filter(e => e.at !== at).concat(v ? [{at, ...v}] : []).sort((a, b) => a.at - b.at); }
  else if (c === 'food') { const i = S.foods.findIndex(f => f.id === r); if (!v) S.foods = S.foods.filter(f => f.id !== r); else if (i >= 0) S.foods[i] = {id:r, ...v}; else S.foods.push({id:r, ...v}); }
  else if (c === 'auto') AIS.auto = v; else if (r === 'unit' || r === 'len') reunit(() => S[r] = v); else S[r] = v;
}
/* is it still the same? Read the way it is after the app was closed and opened again: what is saved is tidied up then, so fields can be in another order or filled in */
const aiSort = v => Array.isArray(v) ? v.map(aiSort) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, aiSort(v[k])])) : v;
const aiKey = (k, v) => aiJ(aiSort(plain(v && k.startsWith('prog/') ? clean('programs/x', v) : v && k.startsWith('log/') ? clean('workouts/x', v) : v && k.startsWith('food/') ? cFood(v) : v)));
const aiItKey = I => aiJ(aiSort(plain(clean('state/session', {ses:{items:[I]}}).ses.items[0])));
const aiHas = I => I.sets.some(z => z.done || z.run) || !!I.warm?.some(z => z.done);   // something of it is done or being timed, getting ready included
/* an exercise by its name, also when it is written a little differently or comes from the library. '' when there is no such exercise */
function aiEx(s) {
  s = T(s).trim(); if (!s) return ''; if (exAll().some(e => e.n === s) || LX.get(s)?.m) return s;
  const k = aiBag(s), L = libAll(); return (L.find(e => aiBag(e.n) === k || NAMES[e.n] === s) || (norm(s) && searchEx(s, L)[0]))?.n || '';
}
const aiNs = n => n === 1 ? tx`${n} set` : tx`${n} sets`, aiSrl = i => tUnit(i.ex) ? `${i.sets} × ${rangeT(i)}` : tx`${i.sets} × ${i.lo} to ${i.hi} reps`, aiU = n => ({1:' s', 60:' min'}[tUnit(n)] || ''), aiRep = c => { const top = tUnit(aiEx(c?.to || c?.ex)) ? 100 : 50; return intIn(c?.lo, 1, top) && intIn(c?.hi, c?.lo, top); }, aiSwitch = v => v ? tx`On` : tx`Off`;
/* the app's own settings, by the name the AI uses: what it is called here, where it is kept, how a value is read (null: it can't be that) and how it is shown */
const AISET = {
  unit:['Weights', 'set/unit', v => ['lb','kg'].includes(v) ? v : null, v => v], lengths:['Body measurements', 'set/len', v => ['cm','in'].includes(v) ? v : null, v => tx(v)],
  language:['Language', 'set/lang', v => ['zh','en'].includes(v) ? v : null, v => ({zh:'中文', en:'English'}[v] || tx`Automatic`)], appearance:['Appearance', 'set/theme', v => ({auto:'', light:'light', dark:'dark'}[v] ?? null), v => ({light:tx`Light`, dark:tx`Dark`}[v] || tx`Automatic`)],
  sound:['Sound when the rest is over', 'set/bell', v => ['ding','two','off'].includes(v) ? v : null, v => ({ding:tx`Ding`, two:tx`Double`}[v] || tx`Off`)],
  rest:['Rest between sets', 'set/rest', v => /^\d+$/.test(v) && +v <= 600 ? +v : null, v => v ? mmss(v) : tx`Off`], records:['Show possible records before a set', 'set/before', v => ({on:true, off:false}[v] ?? null), aiSwitch], review:['Look at each workout when I finish', 'auto', v => ({on:true, off:false}[v] ?? null), aiSwitch]
};
/* the same for one exercise. lb: turns a number in the person's unit into pounds */
const AIEXSET = {
  rest:['Rest after a set', 'rests', (v, n) => /^\d+$/.test(v) && +v <= 600 ? +v : null, v => v ? mmss(v) : tx`Off`, n => restOf(n), v => v === S.rest],
  step:['Smallest step up', 'steps', (v, n, lb, unit) => stepped(n) && STEPS[unit].includes(+v) ? r1(lb(+v)) : null, W, stepOf, (v, n) => Math.abs(v - defStep(n)) < .1],
  bar:['Bar weight', 'bars', (v, n, lb) => isBar(n) && v !== '' && +v >= 0 && lb(+v) <= 500 ? r1(lb(+v)) : null, W, barOf],
  note:['Note', 'notes', v => v.slice(0, 300), v => v || tx`None`, n => S.notes[n] || '', v => !v]
};
/* a food by its name, the ones in this draft and your own first */
const aiFk = s => T(s).replace(/（/g, '(').replace(/）/g, ')').replace(/\s+/g, ' ').replace(/ ?\( ?/g, '(').trim().toLowerCase(), aiIsF = (f, s) => { const b = BASIC.get(f.id), k = aiFk(s); return !!k && (aiFk(f.n) === k || (b && b.n === f.n && [b.cn, `${b.n} (${b.cn})`].some(x => aiFk(x) === k))); };
const aiFd = (s, q) => { const {last} = often(), at = f => last[f.id]?.at || 0; return [...Object.entries(q.put).filter(([k, v]) => k.startsWith('food/') && v).map(([k, v]) => ({id:k.slice(5), ...v})), ...S.foods.slice().sort((a, b) => (a.gone || 0) - (b.gone || 0) || at(b) - at(a)), ...[...BASIC.values()].filter(f => !S.foods.some(o => o.id === f.id))].find(f => aiIsF(f, s)) || aiAlso(s); };
/* another name for a dish, when it can only mean one */
const aiAlso = s => { const k = aiFk(s), L = k ? [...ALSO].filter(([, a]) => a.split(' ').includes(k)) : []; return L.length === 1 ? fOf(L[0][0]) : undefined; };
const aiDate = (s, q, food) => { const d = s ? T(s).replace(/-/g, '') : food && q.ate || q.day; return /^\d{8}$/.test(d) && ymd(toDate(d)) === d && d <= today() ? d : ''; };
/* which entry a fixfood is about. Settled when the answer comes in (e: its time), so what you change meanwhile never makes it another one */
const aiNthF = (c, d, had) => {   // had: what was logged when it was asked
  if (c.e) return fMeals(d).find(e => e.at === c.e); const N = (had?.[d] || fMeals(d)).filter(e => aiIsF(fOf(e.f) || {n:'Food'}, c.item)), e = c.sets === 0 && N.length > 1 ? null : intIn(c.sets, 0, 60) && N[Math.max(0, c.sets - 1)];
  return e && fMeals(d).find(x => x.at === e.at);
};
/* something eaten. The app's own numbers count when it has them; the AI's are only for what it doesn't know, and stay marked as a guess */
function aiEat(c, q, i) {
  const d = aiDate(c.date, q, 1), n = T(c.food, 80).replace(/\s+/g, ' ').trim(), u = {g:'g', ml:'ml', serving:'x'}[c.unit], amt = typeof c.q === 'number' ? r1(c.q) : 0; if (!d || !n || !u || !(amt > 0 && amt <= 5000)) return null;
  const V = [c.kcal, c.protein, c.carbs, c.fat].map(x => typeof x === 'number' && x >= 0 ? x : null), told = c.from === 'told' && V[0] != null, f = aiFd(n, q);
  let has = !f || told ? 0 : (f.u === 'x') === (u === 'x') ? amt : u === 'x' && f.sv ? r1(amt * f.sv) : 0, x = f; if (has > 5000) return null;
  if (!has) {
    if (V[0] == null || (!told && V.includes(null))) return null; const per = u === 'x' ? 1 : 100, v = V.map(x => x == null ? null : r1(x * per / amt)), g = u === 'x' ? 5000 : 100; has = amt;
    x = {id:f && told && !f.b && ['me','ai'].includes(f.by) ? f.id : `a-${q.at.toString(36)}-${i}`, n:f ? fName(f) : n, u, per, v, by:told ? 'me' : 'ai'};
    if (v[0] > Math.min(5000, g * 9.05 + 15) || v[1] + v[2] + v[3] > g + 3 || (!told && fOdd(x) && 4 * v[1] + 4 * v[2] + 9 * v[3] > v[0])) return null;   // can't be
  }
  const {id, cn, one, one1, gone, ...keep} = x, v = fVal(x, has); if (aiJ(q.get('food/' + id)) !== aiJ(keep)) q.put['food/' + id] = keep; let at = q.at + i; while (`eat/${d}/${at}` in q.put || fMeals(d).some(e => e.at === at)) at++; q.put[`eat/${d}/${at}`] = {f:id, q:has, u:x.u, v, ...(x.by === 'ai' ? {g:1} : {})};
  return {n:fName(x), sub:comma(d === today() ? '' : fmtD(d), x.by === 'ai' ? tx`AI’s guess` : fBy(x) === 'est' ? tx`Estimate` : ''), a:'', b:comma(fQty(x, has), kp(v)), why:T(c.why, 200), bare:1, eat:d, v};
}
/* c: one change as the AI wrote it. q: the draft. Returns the line to show, or null when it does not fit */
function aiOne(c, q, at0) {
  if (!c || typeof c !== 'object') return null;
  const kind = c?.kind, why = T(c?.why, 300), val = T(c?.value, 300).trim(), unit = q.unit, lbs = v => unit === 'kg' ? v * LB : v, row = (n, sub, a, b, x) => ({n, sub, a, b, why, ...x}), pk = 'prog/' + q.pid, plan = q.get(pk), days = plan?.days;
  const srl = aiSrl, rep = aiRep(c), put = (k, v) => { q.put[k] = v; };
  if (q.auto && !['reps','swap','add','remove','weight'].includes(kind)) return null;   // a look at a finished workout is about the next one, nothing else
  if (kind === 'eat') return aiEat(c, q, at0);
  if (kind === 'past') return aiPast(c, q);
  if (kind === 'fixfood') {
    const d = aiDate(c.date, q, 1), e = d && aiNthF(c, d), w = typeof c.weight === 'number' ? r1(c.weight) : -1; if (!e || !(w >= 0 && w <= 5000)) return null;
    const k = `eat/${d}/${e.at}`, was = q.get(k), t = x => comma(fQty(x, x.q), kp(x.v)); if (!was || was.q === w) return null; const now = w ? {...was, q:w, v:was.v.map(x => x == null ? null : r1(x * w / was.q))} : null; put(k, now); return row(eName(e), fmtD(d), t(was), now ? t(now) : tx`Remove`);
  }
  if (kind === 'weight') {
    const ex = aiEx(c.ex); if (!ex || !(c.weight >= 0) || typeof c.weight !== 'number') return null; const R = rec(ex), k = EX(ex).k, kg = unit === 'kg', st = kg ? 1.25 : 2.5, lb = r1(Math.round(c.weight / st) * st * (kg ? LB : 1)), inPlan = days?.flatMap(d => d.items).find(x => x.ex === ex), old = q.get('aim/' + ex) ?? suggest(ex, inPlan?.lo ?? 8, inPlan?.hi ?? 12, inPlan?.sets).w;
    if (!R.top || (k !== 'bw' && !lb) || (k === 'bar' && lb < barOf(ex)) || lb > (k === 'assist' ? 300 : Math.min(MAXW, Math.max(R.top.w * 1.1, R.top.w + 2 * stepOf(ex)))) || Math.abs(lb - old) < .1) return null;   // never far above the best so far
    put('aim/' + ex, lb); return row(say(ex), '', wl(ex, old), wl(ex, lb), {next:ex});
  }
  if (kind === 'set') {
    const ex = c.ex ? aiEx(c.ex) : '', D = (c.ex ? AIEXSET : AISET)[Object.hasOwn(c.ex ? AIEXSET : AISET, c.item) ? c.item : '']; if (!D || (c.ex && !ex)) return null; const v = D[2](['note','equipment','limits'].includes(c.item) ? val : val.toLowerCase(), ex, lbs, unit); if (v == null) return null;
    if (D[1].startsWith('me/')) { const old = q.get(D[1]); if (coMe(c.item) === v || (old && old[0] === v && D[1] in q.put)) return null; put(D[1], [v, q.day]); return row(tx(D[0]), '', old ? D[3](old) : '', D[3]([v]), {me:1, bare:!old}); }
    if (ex) { const k = D[1] + '/' + ex, old = q.get(k) ?? D[4](ex); if (old === v || (typeof v === 'number' && Math.abs(old - v) < .1)) return null; put(k, D[5]?.(v, ex) ? null : v); return row(say(ex), tx(D[0]), D[3](old), D[3](v)); }
    const old = q.get(D[1]); if (old === v || (c.item === 'language' && (old || (zh() ? 'zh' : 'en')) === v)) return null; put(D[1], v); return row(tx(D[0]), '', D[3](old), D[3](v));
  }
  if (kind === 'home') {
    const L = val.split(/[|｜]/).map(s => s.trim()).filter(Boolean).map(s => homeEx(s) ? s.replace(homeEx(s), aiEx(homeEx(s))) : s), was = homeL(q.get('set/home')), now = [...new Set(L)].filter(homeOk); if (!now.length || now.length !== new Set(L).size || aiJ(now) === aiJ(was)) return null;   // one it doesn't have: say no to all of it, rather than leave something out unseen
    put('set/home', aiJ(now) === aiJ(HOME0) ? [] : now); return row(tx`Start screen`, '', '', '', {home:[...now.map(id => [homeN(id), was.includes(id) ? '' : 'new']), ...was.filter(id => !now.includes(id)).map(id => [homeN(id), 'gone'])]});
  }
  if (['body','fixset','lognote'].includes(kind)) {
    const d = aiDate(c.date, q); if (!d) return null;
    if (kind === 'body') { const m = c.item; if (!Object.hasOwn(BM, m) || !(c.weight > 0)) return null; const v = r1(m === 'weight' ? lbs(c.weight) : q.len === 'in' ? c.weight * 2.54 : c.weight), k = `body/${d}/${m}`, old = q.get(k); if (m === 'weight' ? v < 50 || v > 900 : v < 8 || v > 300) return null; if (old && !old[1] && Math.abs(old[0] - v) < .05) return null; put(k, [v]); const t = v => bShow(m, v) + ' ' + bUnit(m); return row(bm(m), fmtD(d), old ? t(old[0]) : '', t(v), {bare:!old}); }
    const L = S.logs.filter(l => l.d === d && (kind === 'lognote' || l.sets.some(s => s.ex === aiEx(c.ex)))); if (L.length !== 1) return null; const k = 'log/' + L[0].id, l = q.get(k);   // two on one day: it can't be sure which
    if (kind === 'lognote') { const t = T(c.value, 1000).trim(); if (t === (l.note || '')) return null; const old = l.note; l.note = t; put(k, l); return row(say(l.day), comma(fmtD(d), tx`Note`), old || tx`None`, t || tx`None`); }
    const ex = aiEx(c.ex), s = intIn(c.sets, 1, 60) && l.sets.filter(s => s.ex === ex)[c.sets - 1]; if (!s) return null; const w = Math.abs(conv(s.w) - c.weight) < .13 && unit === S.unit ? s.w : r1(lbs(c.weight)); if (!(c.weight >= 0) || w > MAXW || !intIn(c.lo, 1, s.t ? 86400 : 100) || (!w && !['bw','assist'].includes(EX(ex).k)) || (Math.abs(s.w - w) < .1 && (s.t || s.r) === c.lo)) return null;
    const t = s => setOf(ex, s), old = t(s); if (loadOf(ex, w) < loadOf(ex, s.w) - .1 || c.lo < (s.t || s.r)) s.pr = ''; Object.assign(s, {w}, s.t ? {t:c.lo} : {r:c.lo}); put(k, l); return row(say(ex), comma(fmtD(d), tx`Set ${c.sets}`), old, t(s));
  }
  if (kind === 'plan' && c.id && !S.programs.some(p => p.id === c.id)) {   // a whole new one, next to the ones there are. All of it has to make sense, or none of it is shown
    const p = c.plan, own = objs(c.own), D = objs(p?.days).map(d => ({name:T(d.name, 60).trim(), wd:null, items:objs(d.items).map(x => ({x, n:own.some(e => e.n === x.ex) ? x.ex : aiEx(x.ex)})).map(({x, n}) => n && intIn(x.sets, 1, 10) && aiRep(x) ? it(n, x.sets, x.lo, x.hi) : null)})), name = T(p?.name, 60).trim() || tx`New plan`;
    if (!D.length || D.length > 14 || D.some(d => !d.name || !d.items.length || d.items.length > 12 || d.items.includes(null))) return null; D.forEach(d => { d.items = d.items.filter((x, i) => d.items.findIndex(y => y.ex === x.ex) === i); });
    put('prog/' + c.id, {name, days:D}); own.forEach(({n, m, k}) => { if (!exNamed(n) && D.some(d => d.items.some(x => x.ex === n))) put('own/' + n, {n, m, k}); }); put('set/active', c.id); put('set/next', 0); return row(name, tx`New plan`, '', '', {plan:D.map(d => [dayT(d.name).filter(Boolean).join(zh() ? '：' : ': '), d.items.map(x => say(x.ex) + ' ' + x.sets + ' × ' + (x.lo === x.hi ? x.lo : x.lo + '–' + x.hi))])});
  }
  if (kind === 'useplan') { const L = S.programs.filter(p => p.name === val || say(p.name) === val), now = q.get('set/active'); if (L.length !== 1 || L[0].id === now) return null; put('set/active', L[0].id); put('set/next', 0); return row(tx`Plan in use`, '', say(S.programs.find(p => p.id === now)?.name || P().name), say(L[0].name)); }
  if (!days) return null;
  if (kind === 'planname') { if (!val || val === plan.name) return null; const old = plan.name; plan.name = val.slice(0, 60); put(pk, plan); return row(tx`Program name`, '', say(old), plan.name); }
  if (kind === 'addday') { const name = val.slice(0, 60); if (!name || days.length > 13 || days.some(d => d.name === name)) return null; const d = {name, items:[], wd:null}; days.push(d); q.D.push(d); put(pk, plan); return row(dayT(name)[0], '', '', tx`New day`, {bare:1}); }
  /* day 0: only the workout that is open now. Exercises with a set done stay as they are */
  if (c.day === 0 && ['reps','swap','add','remove'].includes(kind)) {
    if (!q.live || q.ed) return null;   // asked on the plan's page: the plan only
    if (kind === 'reps') { const x = q.live.find(x => x.ex === aiEx(c.ex) && x.left), was = x?.n; if (!x || !intIn(c.sets, Math.max(1, x.did), 10) || c.sets === was) return null; x.n = c.sets; x.left = c.sets > x.did; q.ses.push(['sets', x.ex, c.sets]); return row(say(x.ex), tx`This workout`, aiNs(was), aiNs(c.sets)); }
    const i = q.live.findIndex(x => x.ex === aiEx(c.ex) && !x.done), x = q.live[i], to = kind === 'remove' ? '' : aiEx(c.to), sub = tx`This workout`; if (kind !== 'remove' && (!to || q.live.some(x => x.ex === to))) return null;
    if (kind === 'add') { if (!rep || !intIn(c.sets, 1, 10) || q.live.length > 19) return null; const n = it(to, c.sets, c.lo, c.hi); q.live.push({ex:to, left:1, n:c.sets, did:0}); q.ses.push(['add', n]); return row(say(to), sub, tx`New`, srl(n)); }
    if (!x) return null; if (kind === 'remove') { if (q.live.length < 2) return null; q.live.splice(i, 1); q.ses.push(['remove', x.ex]); return row(say(x.ex), sub, '', tx`Remove`); }
    q.live[i] = {ex:to, left:1, n:x.n, did:0}; q.ses.push(['swap', x.ex, to, rep ? [c.lo, c.hi] : null]); return row(say(x.ex), sub, '', say(to));
  }
  const d = (intIn(c.day, 1, 50) && q.D[c.day - 1]) || null, at = days.indexOf(d); if (at < 0) return null; const where = dayT(d.name)[0], ex = c.ex ? d.items.some(x => x.ex === c.ex) ? c.ex : aiEx(c.ex) : '', i = d.items.findIndex(x => x.ex === ex), I = d.items[i], ok = r => { put(pk, plan); return r; };
  if (kind === 'dayname') { if (!val || val === d.name) return null; const old = d.name; d.name = val.slice(0, 60); return ok(row(tx`Day name`, '', say(old), say(d.name))); }
  if (kind === 'delday') { if (days.length < 2 || (S.ses?.pid === q.pid && q.was.indexOf(d) === S.ses.di)) return null;   // not the day that is being trained right now
    days.splice(at, 1); const n = d.items.length; return ok(row(where, '', n === 1 ? tx`${n} exercise` : tx`${n} exercises`, tx`Remove`)); }
  const spot = /^\d+$/.test(val) ? +val - 1 : -1, nth = n => tx`No. ${n + 1}`;
  if (kind === 'moveday') { if (!(spot >= 0 && spot < days.length) || spot === at) return null; days.splice(at, 1); days.splice(spot, 0, d); return ok(row(where, tx`Order`, nth(at), nth(spot))); }
  if (kind === 'add' || kind === 'swap') {
    const to = aiEx(c.to); if (!to || d.items.some(x => x.ex === to)) return null;
    if (kind === 'swap') { if (!I) return null; d.items[i] = it(to, I.sets, ...(rep ? [c.lo, c.hi] : range(to))); return ok(row(say(ex), where, '', say(to))); }
    if (!rep || !intIn(c.sets, 1, 10) || d.items.length > 11) return null; const n = it(to, c.sets, c.lo, c.hi); d.items.push(n); return ok(row(say(to), where, tx`New`, srl(n)));
  }
  if (!I) return null; const a = srl(I);
  if (kind === 'reps') { if (!rep || !intIn(c.sets, 1, 10) || (I.sets === c.sets && I.lo === c.lo && I.hi === c.hi)) return null; Object.assign(I, {sets:c.sets, lo:c.lo, hi:c.hi}); return ok(row(say(ex), where, a, srl(I))); }
  if (kind === 'move') { if (!(spot >= 0 && spot < d.items.length) || spot === i) return null; d.items.splice(i, 1); d.items.splice(spot, 0, I); return ok(row(say(ex), where, nth(i), nth(spot))); }
  if (kind === 'remove') { if (d.items.length < 2) return null; d.items.splice(i, 1); return ok(row(say(ex), where, a, tx`Remove`)); }
  return null;
}
/* the days may be in another order than when it was asked: find each one again by its name and exercises, or by its name if only one has it */
const aiSig = d => d.name + '|' + d.items.map(x => x.ex).join('|');
const aiDays = (m, days) => (m.days || []).map(([name, sig], i) => { if (days[i] && aiSig(days[i]) === sig) return i + 1; const at = f => days.flatMap((d, k) => f(d) ? [k + 1] : []), same = at(d => aiSig(d) === sig), named = at(d => d.name === name); return same.length === 1 ? same[0] : named.length === 1 ? named[0] : 0; });
/* D: the days as the AI numbered them, new ones at the end. was: the days as they are now, to follow each one to its new place */
function aiDraft(m) {
  const pk = 'prog/' + m.pid, own = aiRead(pk), q = {pid:m.pid, at:m.at || 0, day:ymd(new Date(m.at || Date.now())), ate:m.day, unit:m.unit || S.unit, len:m.len || S.len, auto:m.auto, ed:m.ed, put:{}, ses:[], live:S.ses && S.ses.at === m.on ? S.ses.items.map(I => ({ex:I.ex, done:aiHas(I), left:I.sets.some(z => !z.done), n:I.sets.length, did:I.sets.filter(z => z.done || z.run).length})) : null, get:k => k === pk ? own : k in q.put ? clone(q.put[k]) : aiRead(k)};
  q.was = own ? own.days.slice() : []; q.D = m.days ? aiDays(m, q.was).map(n => q.was[n - 1]) : q.was.slice(); return q;
}
function aiTry(m, all) {               // what these suggestions would do to things as they are now. One that is left out is worked out in a draft of its own
  const L = arr(m.ch).slice(0, 32), run = skip => {
    const q = aiDraft(m), rows = []; L.forEach((c, i) => { const r = skip(i) ? null : aiOne(c, q, i); if (r) rows.push({...r, i}); else if (c?.kind === 'addday') q.D.push(null); });   // a day that isn't added keeps its number, so what was meant for it never lands on another
    const open = q.live || S.ses?.items.map(I => ({ex:I.ex, left:I.sets.some(z => !z.done)})) || []; rows.forEach(r => { if (r.next) r.sub = open.some(x => x.ex === r.next && x.left) ? tx`Sets left today` : tx`Next time`; }); return {q, rows}; }, off = i => !!m.off?.includes(i) || half.has(L[i]?.pair), half = new Set(); let {q, rows} = run(off);
  for (let k = -1; k !== half.size;) { k = half.size; L.forEach((c, i) => { if (c?.pair && !off(i) && !rows.some(r => r.i === i)) half.add(c.pair); }); if (k !== half.size) ({q, rows} = run(off)); }   // two lines that are one change: both, or neither
  if (all) L.forEach((_, i) => { if (!off(i) || half.has(L[i]?.pair)) return; const r = run(j => j > i || (j !== i && off(j))).rows.find(r => r.i === i); if (r) rows.push({...r, off:true}); });
  return {q, rows:rows.sort((a, b) => a.i - b.i)};
}
/* an exercise got another name, a is now b: puts that in something the assistant said. to: which names were a. Your own words (s, e) only when they are exactly it */
const aiBag = t => norm(t).split(' ').sort().join(' ');
const aiSwapN = (v, a, b, to, k, home) => typeof v === 'string' ? home ? v.split('|').map(s => homeEx(s.trim()) === a ? s.replace(a, () => b) : s).join('|') : v === a && [0,'ex','to','was','n','s','e','said'].includes(k) || (k === 'ex' || k === 'to') && v && to(v) ? b : v : Array.isArray(v) ? v.map(x => aiSwapN(x, a, b, to, 0)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => k.includes('|') ? [k.split('|').map(s => s === a ? b : s).join('|'), aiSwapN(x, a, b, to, 0)] : [k, aiSwapN(x, a, b, to, k, k === 'value' && v.kind === 'home')])) : v;
/* before the name changes: what was suggested and not done yet, and what would put back what was, go by the new one. An answer still on its way gets it when it comes. Returns what puts that back.
   merge: b was there already. A suggestion about one set, or about the open workout, can't be sure any more which of the two it means, so it is dropped */
function aiNamed(a, b, merge) {
  if (!AIS.talk.length) return () => {};
  const F = ['ch','today','show','ses2'], J = m => aiJ(F.map(k => m[k])), was = AIS.talk.map(m => [m, clone(Object.fromEntries(F.filter(k => m[k]).map(k => [k, m[k]])))]), to = s => s === a || aiEx(s) === a, ren = [a, b], job = AIS.talk.find(m => m.at === AIS.job?.at);
  AIS.talk.forEach(m => { if (merge) arr(m.ch).forEach(c => { if (c && (c.kind === 'fixset' || (c.day === 0 && ['reps','swap','remove'].includes(c.kind))) && [a, b].includes(aiEx(c.ex))) c.ex = ''; }); F.forEach(k => { if (m[k]) m[k] = aiSwapN(m[k], a, b, to, k); }); }); if (job) job.ren = [...(job.ren || []), ren];
  aiSave(); const now = new Map(AIS.talk.map(m => [m, J(m)]));
  return () => { was.forEach(([m, x]) => { if (AIS.talk.includes(m) && J(m) === now.get(m)) Object.assign(m, x); }); if (job?.ren) job.ren = job.ren.filter(x => x !== ren); aiSave(); };
}
const aiNth = I => { const L = S.ses.items.filter(x => x.ex === I.ex); return [L.indexOf(I), L.length]; };   // exercises can be skipped or added later, so never by place in the workout
const AIWHY = 'Weight you chose with the assistant.';
/* the workout that is open: exercises first, then the weights of the sets still to do. Returns what it takes to put back */
function aiSesDo(q) {
  const s = S.ses, b = {at:s.at, x:[], w:[], y:[]}, now = i => clone(s.items[i]), aims = Object.fromEntries(Object.entries(q.put).filter(([k]) => k.startsWith('aim/')).map(([k, v]) => [k.slice(4), v]));
  q.ses.forEach(([op, a, to, r]) => {
    if (op === 'add') { mine(a.ex); s.items.push({...sesItem(a), add:1}); b.x.push([op, now(s.items.length - 1)]); return; }
    if (op === 'sets') {   // sets that are done stay. The rest go from the end, or more like the last one come
      const i = s.items.findIndex(I => I.ex === a && I.sets.some(z => !z.done)), I = s.items[i]; if (!I) return; const L = I.sets, cut = [], more = [];
      while (L.length > to) { const k = L.findLastIndex(z => !z.done && !z.run); if (k < 0) break; cut.push([k, L.splice(k, 1)[0]]); aiSets(i, k, -1); } while (L.length < to) { const l = L.at(-1); L.push({w:l.tw ?? l.w, tw:l.tw, r:l.r, ...(l.t ? {t:l.t} : {}), ...(l.lo ? {lo:l.lo} : {}), ...(l.b ? {b:{...l.b}} : {}), x:0, done:0}); more.push(aiSetKey(L.at(-1))); }
      if (cut.length || more.length) b.x.push([op, [I.ex, ...aiNth(I)], cut, more, L.length]); return;
    }
    const i = s.items.findIndex(I => I.ex === a && !aiHas(I)), I = s.items[i]; if (!I) return;
    if (op === 'swap') { mine(to); s.items[i] = {...sesItem(it(to, I.sets.length, ...(r || range(to)))), ...swapOf(I)}; b.x.push([op, now(i), I]); }
    else { const h = lineOf(I).findLast(y => y !== I), n = lineSets(I), had = h?.cut || 0; s.items.splice(i, 1); aiSlide(i, -1); b.x.push([op, i, I, h && [h.ex, ...aiNth(h)], had]); if (h) h.cut = n; }
  });
  if (b.x.length) { s.own = 1; s.sel = null; s.cur = clamp(s.cur, 0, Math.max(0, s.items.length - 1)); const z = restSet(), end = S.restEnd, rt = z?.rt; restOver(); if (end && !S.restEnd) b.r = [end, rt, z?.rt || 0, sesCount()[0], s.t]; }
  if (s.items[s.cur]?.sets.every(z => z.done)) { const n = s.items.findIndex(I => I.sets.some(z => !z.done)); if (b.x.some(x => x[0] === 'sets') && n >= 0) { if (b.x.every(x => x[0] === 'sets')) b.c = [s.cur, n, s.items[s.cur].ex, s.items[n].ex]; s.cur = n; } }
  s.items.forEach(I => { const w = aims[I.ex], e = [I.ex, ...aiNth(I)]; if (w == null || I.sets.every(z => z.done) || (I.why === AIWHY && I.sets.every(z => z.done || z.tw === w))) return; b.y.push([e, I.why, I.alt, I.k, I.rw]); I.why = AIWHY; delete I.alt; if (I.k && !(EX(I.ex).k === 'assist' ? w > I.rw + .1 : w < I.rw - .1)) { delete I.k; delete I.rw; } I.sets.forEach((z, k) => { if (!z.done) { b.w.push([e, k, z.w, z.tw, w]); z.w = z.tw = w; } }); });
  return b.x.length || b.w.length ? b : null;
}
const aiSetKey = z => aiJ([z.w, z.r, z.x || 0, z.done ? 1 : 0, ...(z.t ? [z.t] : []), ...(z.run ? ['run'] : [])]), aiSets = (i, k, by) => { const t = S.ses.last; if (t?.e === i && (t.s > k || (by > 0 && t.s === k))) t.s += by; };
const aiSlide = (i, by) => { const s = S.ses; if (s.cur > i || (by > 0 && s.cur === i)) s.cur += by; if (s.last && (s.last.e > i || (by > 0 && s.last.e === i))) s.last.e += by; };
function aiSesBack(b) {
  const s = S.ses; if (!s || s.at !== b?.at) return; const find = ([ex, n, of]) => { const L = s.items.filter(I => I.ex === ex); return L.length === of ? L[n] : null; };
  b.y.forEach(([e, why, alt, k, rw]) => { const I = find(e); if (I?.why === AIWHY) Object.assign(I, {why}, alt && {alt}, k && {k, rw}); }); b.w.forEach(([e, k, w, tw, now]) => { const z = find(e)?.sets[k]; if (z && !z.done && z.w === now) { z.w = w; z.tw = tw; } });
  b.x.slice().reverse().forEach(([op, a, I, more, n]) => { if (op === 'sets') { const it = find(a), L = it?.sets, i = s.items.indexOf(it); if (L?.length !== n) return; while (more.length && aiSetKey(L.at(-1)) === more.pop()) L.pop(); I.slice().reverse().forEach(([k, z]) => { L.splice(k, 0, z); aiSets(i, k, 1); }); easeSet(it); return; } if (op === 'remove') { if (s.items.some(x => x.ex === I.ex)) return; const h = more && find(more); if (h) setCut(h, n); const i = Math.min(a, s.items.length); s.items.splice(i, 0, I); aiSlide(i, 1); return; } const i = s.items.findIndex(x => aiItKey(x) === aiItKey(a)); if (i < 0) return; if (op === 'swap') s.items[i] = I; else { s.items.splice(i, 1); aiSlide(i, -1); } });
  if (b.c && s.cur === b.c[1] && s.items[b.c[1]]?.ex === b.c[3] && s.items[b.c[0]]?.ex === b.c[2]) s.cur = b.c[0]; s.sel = null; s.cur = clamp(s.cur, 0, Math.max(0, s.items.length - 1));
  const z = restSet(); if (b.r && z && !allDone() && !S.restEnd && b.r[0] > Date.now() && (z.rt || 0) === b.r[2] && sesCount()[0] === b.r[3] && s.t === b.r[4]) { S.restEnd = b.r[0]; z.rt = b.r[1]; }
}
const aiSettled = L => { dirtyRec(); if (L.some(([k]) => k === 'set/lang' || k === 'set/theme')) looks(1); };
function aiDo(m) {
  const {q, rows} = aiTry(m), pk = 'prog/' + m.pid; if (!rows.length) return; noUndo();
  if (Object.keys(q.put).some(k => k.startsWith('body/'))) { realNow(); if (S.ses) S.ses.demo = 0; } else if (q.fresh || Object.keys(q.put).some(k => k.startsWith('eat/'))) realNow();   // your own measurement: the samples go, as when you add one yourself
  const K = Object.keys(q.put).filter(k => !k.startsWith('log/') || q.fresh?.has(k) || aiRead(k)), was = K.map(aiRead), di = S.ses?.pid === m.pid ? S.ses.di : -1;
  K.filter(k => k.startsWith('prog/')).forEach(k => q.put[k].days.forEach(d => d.items.forEach(x => mine(x.ex)))); K.filter(k => k.startsWith('set/home')).forEach(k => q.put[k].forEach(id => homeEx(id) && mine(homeEx(id))));
  K.forEach(k => aiWrite(k, q.put[k])); if (pk in q.put && q.was[di]) { const to = q.put[pk].days.indexOf(q.was[di]); if (to >= 0) S.ses.di = to; m.di = [S.ses.at, di, S.ses.di]; }
  if ('set/active' in q.put) planTop();
  m.ses2 = S.ses ? aiSesDo(q) : null; m.was = K.map((k, i) => [k, was[i], q.fresh?.has(k) ? {h:paHash(aiKey(k, aiRead(k)))} : aiRead(k)]); m.nx = q.fresh && 'set/next' in q.put ? paLogs() : ''; m.rows = rows.map(r => r.past ? {...r, past:paShort(r.past)} : r); m.st = 'done'; if (q.fresh) named().forEach(mine); aiSettled(m.was); feel('done'); if (q.fresh) keepCopy();   // a workout it added is remembered by its print: whole, it would be kept twice
}
/* the plan that was in use before. You chose another one since, or it is gone: then which day is next isn't put back either, and a new plan that is in use stays */
const aiBackTo = (m, L) => { const u = arr(m.was).find(x => x[0] === 'set/active'); if (!u || (L.some(x => x[0] === 'set/active') && S.programs.some(p => p.id === u[1]))) return L; const on = S.active === u[2]; return L.filter(([k]) => !(k === 'set/active' || k === 'set/next' || (on && (k === 'prog/' + u[2] || k.startsWith('own/'))))); };
/* what can still be put back: everything that is as the assistant left it. Workouts came or went since: which day is up is no longer its doing */
const aiSame = m => aiBackTo(m, arr(m.was).filter(([k, , now]) => k === 'set/next' && m.nx && m.nx !== paLogs() ? false : now?.h ? now.h === paHash(aiKey(k, aiRead(k))) : aiKey(k, aiRead(k)) === aiKey(k, now))), aiSesOn = m => !!m.ses2 && S.ses?.at === m.ses2.at;
function aiBack(m) {
  const L = aiSame(m), all = L.length === m.was.length; if (!L.length && !aiSesOn(m)) return; noUndo(); const last = k => /^(prog|food|own|timed)\//.test(k) && L.find(x => x[0] === k)[1] == null;   // a new plan or food goes last, once nothing uses it any more
  L.filter(([k]) => !last(k)).forEach(([k, v]) => aiWrite(k, v)); L.filter(([k]) => last(k)).forEach(([k]) => { const id = k.slice(5); if (/^(own|timed)\//.test(k)) { if (!named().has(aiCut(k)[1])) aiWrite(k, null); } else if (k.startsWith('food/')) { if (!Object.values(S.meals).some(L => L.some(e => e.f === id))) aiWrite(k, null); } else if (S.active !== id && S.ses?.pid !== id) aiWrite(k, null); });
  if (m.di && L.some(([k]) => k === 'prog/' + m.pid) && S.ses?.at === m.di[0] && S.ses.di === m.di[2]) S.ses.di = m.di[1]; aiSesBack(m.ses2); if (L.some(([k]) => k === 'set/active')) planTop();
  m.st = 'back'; m.was = m.ses2 = m.di = null; aiSettled(L); feel('tap'); if (L.some(([k]) => k.startsWith('log/'))) keepCopy(); if (!all) toast(tx`Put back`, tx`What you changed again since stays as it is`);
}
/* put back, and kept: the log first. When that can't be written, the answer isn't written down as put back either */
const aiPut = m => { const was = clone(m); aiBack(m); save(); if (lsOK) aiSave(); else Object.assign(m, was); };

/* ---------- talking to the computer ---------- */
async function aiCall(path, body, how = body ? 'POST' : 'GET', to = AIS) {
  let r; try { r = await fetch(to.url + '/' + path, {method:how, headers:{authorization:'Bearer ' + to.key, ...(body ? {'content-type':'application/json'} : {})}, body:body && JSON.stringify(body), signal:AbortSignal.timeout(20000)}); } catch (e) { throw 'off'; }
  if (r.status === 401) throw 'key'; if (!r.ok) throw {404:'gone', 409:'busy'}[r.status] || 'failed'; return r.json();
}
async function aiWho() { AIS.ais = (await aiCall('who')).ai.filter(a => a.ready).map(a => a.id); aiFix(); aiSave(); }
async function aiPair(code, url) {   // the new address is only kept, and only gets a key, once it has answered with one of its own
  const to = {url:url.trim().replace(/\/+$/, ''), key:''}; to.key = (await aiCall('pair', {code:code.replace(/\D/g, '')}, 'POST', to)).key; Object.assign(AIS, to); aiSave(); await aiWho(); return true;
}
const aiFail = why => { const m = AIS.talk[0]; AIS.job = null; if (why === 'failed' && paHalve(m)) return; if (m?.st === 'busy') { m.st = 'bad'; m.bad = why; } if (why === 'key' && !aiOwn(m?.who) && m?.who !== 'free') { AIS.key = ''; aiFix(); } aiSave(); redrawLater(); };
async function aiAsk(q, auto, day, more) {   // day: the day it is about, for what was eaten. more: old notes to write out (paste.js), or that they were asked (today.js)
  if (AIS.job) return; if (!aiOn() || (!more?.txt && !more?.back && web('freeOut'))) return loAsk(q, more); if (!AIS.who) return; const m = {q, auto:auto ? 1 : 0, at:Date.now(), who:AIS.who, to:AIS.who === 'hand' ? AIS.hand : AIS.who === 'o-router' ? AIS.own.router.model : AIS.own[aiOwn(AIS.who)]?.at, st:'busy', pid:P().id, unit:S.unit, len:S.len, on:S.ses?.at, days:P().days.map(d => [d.name, aiSig(d)]), ate:Object.fromEntries(Object.entries(S.meals).filter(([d]) => d >= back1(13)).map(([d, L]) => [d, L.map(({at, f}) => ({at, f}))])), ...(day ? {day} : {}), ...(auto || {}), ...more};
  AIS.talk = [m, ...AIS.talk].slice(0, 30); return aiRun(m, m.who === 'hand' ? null : aiBodyOf(m));
}
/* what goes with a question: the log, and what was said before it. The words of the last question count too when looking up exercises: "other ones, please" */
function aiBodyOf(m, short) {
  if (m.txt) return paBody(m); const old = m.auto ? [] : AIS.talk.slice(AIS.talk.indexOf(m) + 1).filter(t => t.text && !t.shot && t.who === m.who && t.to === m.to).slice(0, 4), q = m.lay ? m.q + ' full body arms' : coParts(m.q).length ? m.q : m.q + ' ' + (old[0]?.q || '');
  const said = [m.q, ...old.map(t => t.q)].join(' '), no = m.auto || AIFIX.test(said) ? {} : {food:!aiFoodQ(said), past:!AIPAST.test(said)};
  return {data:aiData(m.auto ? '' : q, short, no), talk:[...old.reverse().flatMap(t => [{me:1, text:t.q}, {text:t.text + coTold(t)}]), {me:1, text:m.q + (m.lay ? `\n(This is about a whole plan for the week. Give all of it in plan, ready to use, also when they only want part of the last one different. ${m.lay.days} days unless they say otherwise. Leave ask, today and changes empty.)${m.first ? '\n\n' + AIWHO : ''}` : m.asked ? '\n(They answered what you asked, or chose to skip it. Lay it out now with what is told, and leave ask empty.)' : m.ed ? `\n(They are changing the plan in use and have day ${m.ed} open: without another day named, they mean that one. Answer with changes for that plan, never day 0, and leave today empty. Only give a whole plan when they ask for a new one.)` : '')}]};
}
async function aiRun(m, b) {
  AIS.job = {at:m.at}; if (m.who === 'hand') m.sent = 0; aiSave(); if (m.who === 'hand') return; const pc = {url:AIS.url, key:AIS.key}, body = {who:m.who, lang:zh() ? 'zh' : 'en', ...b};
  if (aiOwn(m.who) || m.who === 'free') return (m.who === 'free' ? WEB.freeAsk(m, body) : ownAsk(aiOwn(m.who), AIS.own[aiOwn(m.who)], body, String(m.at))).then(r => { if (AIS.job?.at === m.at) aiGot(r); }).catch(e => { if (AIS.job?.at === m.at) aiFail(typeof e === 'string' ? e : 'failed'); });
  try { let id; for (let n = 0; !id; n++) try { id = (await aiCall('ask', body, 'POST', pc)).id; } catch (e) { if (e !== 'busy' || n > 7) throw e; await new Promise(r => setTimeout(r, aiEvery)); if (AIS.job?.at !== m.at) return; }   // busy: the one just stopped is still closing
     if (AIS.job?.at !== m.at) return aiCall('ask/' + id, null, 'DELETE', pc).catch(() => {}); AIS.job.id = id; aiSave(); aiWait(); } catch (e) { if (AIS.job?.at === m.at) aiFail(e); }
}
function aiGot(r) {
  arr(AIS.talk[0].ren).forEach(([a, b]) => { r = aiSwapN(r, a, b, s => aiBag(s) === aiBag(a)); });   // renamed while it was thinking
  if (AIS.talk[0].txt) return paGot(AIS.talk[0], r);
  const m = AIS.talk[0], ate1 = m.auto ? [] : objs(r.eaten).map(({food, from, q, unit, kcal, protein, carbs, fat, date, why}) => ({kind:'eat', food, from, q, unit, kcal, protein, carbs, fat, date, why})), day = {day:ymd(new Date(m.at)), ate:m.day}, L = [...(arr(r.plan?.days).length && !m.auto ? [{kind:'plan', plan:r.plan, id:uid(), why:''}] : []), ...r.changes.filter(c => !['plan','eat','past'].includes(c?.kind))].slice(0, 12).map(c => { if (c?.kind !== 'fixfood') return c; const {e, ...x} = c, d = aiDate(x.date, day, 1), f = d && aiNthF(x, d, m.ate); return f ? {...x, e:f.at} : null; }).concat(ate1.slice(0, 20), m.auto ? [] : paChange(paRead(r.past, m.q))), fits = L.map((c, i) => aiTry({...m, ch:L.slice(0, i + 1)}).rows.some(x => x.i === i)), ch = fits.includes(true) ? L.flatMap((c, i) => fits[i] ? [c] : c?.kind === 'addday' ? [{kind:'addday'}] : []) : [];   // a plan only comes from its own place in the answer, with a number made here
  if (!m.auto) coGot(m, m.ed ? {...r, today:null} : r); Object.assign(m, {st:'', text:T(r.reply, 4000), ch, miss:ate1.length - L.filter((c, i) => c?.kind === 'eat' && fits[i]).length}); m.seen = S.ui.page === 'ai' ? 1 : 0; AIS.job = null; delete m.ate; delete m.need; aiSave(); feel('pick'); redrawLater();
}
function aiWait() {
  clearTimeout(aiT); const J = AIS.job; if (!J?.id) return;
  aiT = setTimeout(async () => {
    try {
      const r = await aiCall('ask/' + J.id); if (AIS.job !== J) return; if (aiOff) { aiOff = 0; redrawLater(); } if (r.state === 'busy') return aiWait(); if (r.state !== 'done') return aiFail(r.why || 'failed');
      aiGot(r);
    } catch (e) { if (AIS.job !== J) return; if (e !== 'off' || Date.now() - J.at > 6e5) return aiFail(typeof e === 'string' ? e : 'failed'); if (!aiOff) { aiOff = 1; redrawLater(); } aiWait(); }
  }, aiOff ? aiEvery * 3 : aiEvery);
}
/* a finished workout is looked at by itself. Not the samples */
const aiAfter = ses => { if (aiOn() && !['hand','free'].includes(AIS.who) && AIS.auto && !S.ui.demo && !AIS.talk.some(m => m.ses === ses.ses && m.sum === ses.sum && m.st !== 'bad')) aiAsk(zh() ? '看一下我刚练完的这次训练：和之前比怎么样，下次要不要调整？' : 'Look at the workout I just finished: how does it compare, and should anything change next time?', ses); };
/* the same workout, saved again after an undo, is not asked about twice */
const aiSes = () => ({ses:S.ses.at, sum:JSON.stringify(S.ses.items.map(i => [i.ex, i.sets.filter(z => z.done).map(z => [z.w, z.t || z.r, z.x])])) + S.ses.note});
const aiUndone = () => { const m = AIS.talk[0]; if (AIS.job && m?.auto && m.ses === S.ses?.at) A.aiStop(); };

/* ---------- screens ---------- */
const aiPs = t => esc(t).split(/\n+/).map(x => `<p>${x}</p>`).join('');
const aiBad = m => m.who === 'free' ? WEB.freeBad(m.bad) : aiOwn(m.who) ? OWN[aiOwn(m.who)] ? gap(...ownSay(m.bad, aiOwn(m.who))) : '' : ({off:tx`Can’t reach your computer`, login:tx`${aiName(m.who)} needs signing in on your computer.`, limit:tx`${aiName(m.who)} has reached its limit for now.`, slow:tx`${aiName(m.who)} took too long to answer.`}[m.bad] || tx`${aiName(m.who)} couldn’t answer this time.`);
const aiMore = r => r.home ? `<ol class="aih">${r.home.map(([t, k]) => `<li class="${k}">${esc(t)}${k ? `<small>${k === 'new' ? tx`New` : tx`Taken off`}</small>` : ''}</li>`).join('')}</ol>` : `<div class="aip">${r.plan.map(([t, L]) => `<p><b>${esc(t)}</b>${L.map(x => `<span>${esc(x)}</span>`).join('')}</p>`).join('')}</div>`;
const aiRow = (r, x = '') => `<div class="aic${r.off ? ' off' : ''}"><div><b>${esc(r.n)}</b><small>${esc(say(r.sub))}</small></div>${r.home || r.plan ? aiMore(r) + (r.why ? `<small>${esc(r.why)}</small>` : '') + x + '</div>' : `<p>${r.a ? `<span>${esc(r.a)}</span>` : ''}${r.bare ? '' : svg('<path d="M5 12h14M13 6l6 6-6 6"/>')}<b>${esc(r.b)}</b></p>${r.why ? `<small>${esc(r.why)}</small>` : ''}${x}</div>`}`;
/* only food: said in words for food, with what it comes to */
const aiEats = R => R.length > 0 && R.every(r => r.eat), aiSum = R => R.length > 1 ? `<p class="note">${tx`Together: ${kp([0,1].map(i => { const L = R.map(r => r.v[i]).filter(x => x != null); return L.length ? L.reduce((a, b) => a + b, 0) : null; }))}`}</p>` : '';
const aiMiss = m => m.miss ? `<p class="note">${m.miss === 1 ? tx`${m.miss} food wasn’t clear enough to log.` : tx`${m.miss} foods weren’t clear enough to log.`}</p>` : '';
const aiNo = m => m.ch?.some(c => c.kind === 'plan') ? layStop() : '';   // told to see a doctor: no new plan from here either
function aiCh(m, n) {
  if (m.st === 'done' && m.rows.every(r => r.past)) return paDone(m, n);
  if (m.st === 'done') return `<h3>${aiEats(m.rows) ? tx`Logged` : m.rows.every(r => r.me) ? tx`Saved` : m.rows.length === 1 ? tx`Change made` : tx`Changes made`}</h3>${group(m.rows.map(r => r.past ? paLines(r.past) : aiRow(r)).join(''))}${aiEats(m.rows) ? aiSum(m.rows) : ''}${aiMiss(m)}${m.rows.some(r => r.eat) ? btn('aiFood', tx`See the day’s food`, {d:m.rows.find(r => r.eat).eat}, 'ghost wide') : ''}${aiSame(m).length || aiSesOn(m) ? btn('aiBack', tx`Put it back`, {n}, 'ghost wide') : ''}`;
  if (!m.ch?.length) return aiMiss(m); const {rows} = aiTry(m, 1); if (rows.length && rows.every(r => r.past)) return paCh(m, n, rows[0]); const me = rows.length > 0 && rows.every(r => r.me), on = rows.filter(r => !r.off), past = rows.find(r => r.past), R = rows.filter(r => !r.past), k = on.length + (past ? past.past.on - 1 : 0), food = aiEats(rows); if (!rows.length) return `<p class="note">${tx`The suggestions no longer fit your plan.`}</p>`;
  const no = aiNo(m); if (no) return `<p class="note">${esc(no)}</p>`;
  return `<h3>${food ? rows.length === 1 ? tx`${1} food to log` : tx`${rows.length} foods to log` : me ? tx`Remember this about you` : m.ed && m.who === 'app' ? R.length === 1 ? tx`${1} change` : tx`${R.length} changes` : R.length === 1 ? tx`${1} suggested change` : tx`${R.length} suggested changes`}</h3>${group(R.map(r => aiRow(r, rows.length > 1 ? btn('aiOff', ic(r.off ? 'plus' : 'x'), {n, i:r.i}, 'del', r.off ? tx`Include ${r.n}` : tx`Leave out ${r.n}`) : '')).join(''))}${past ? paPart(m, n, past, 1) : ''}${food ? aiSum(on) : ''}${aiMiss(m)}${dis(!k, btn('aiDo', food ? k === 1 ? tx`Log ${k} food` : tx`Log ${k} foods` : me ? tx`Remember it` : k === 1 ? tx`Make ${k} change` : tx`Make ${k} changes`, {n}, 'main'))}`;
}
const aiSays = (m, n) => { if (m.shot || m.mk) return edTold(m, n); const other = aiAll().filter(a => a !== m.who), own = aiOwn(m.who); return `${m.st === 'busy' && m.who === 'hand' ? coWay(m) + btn('aiStop', tx`Cancel`, {}, 'chip') : m.st === 'busy' ? `<p class="aiw" role="status"><i></i><i></i><i></i>${aiOff ? tx`Your computer isn’t answering. It will carry on when it does.` : m.txt ? paBusy(m) : tx`Looking at your log…`}</p>${btn('aiStop', tx`Stop`, {}, 'chip')}` : m.st === 'bad' ? `<p>${aiBad(m)}${m.got?.length ? ' ' + tx`The part before that is done.` : ''}</p><div class="row wrap">${(m.who === 'free' ? !web('freeOk') && !window.WEB?.freeHeld?.(m) : AIS.who === 'free' && !aiAll().includes(m.who)) ? '' : btn('aiAgain', m.k ? tx`Carry on` : tx`Try again`, {n}, 'chip')}${m.got?.length ? btn('paKeep', tx`Only use what is done`, {n}, 'chip') : ''}${own && ['key','money','model'].includes(m.bad) ? btn('ownSet', tx`AI settings`, {id:own}, 'chip') : ''}${!m.auto && !m.txt && loCan(m.q) ? btn('loAgain', tx`Lay it out without AI`, {n}, 'chip') : ''}${m.bad !== 'off' ? other.slice(0, 3).map(a => btn('aiAgain', esc(tx`Ask ${aiName(a)} instead`), {n, who:a}, 'chip')).join('') : ''}</div>` : `${m.first && laySee(m.text) || `<div class="ait">${aiPs(m.text)}</div>`}${coAsk(m, n)}${coToday(m, n)}${coShow(m, n)}${aiCh(m, n)}`}`; };
const aiJoin = () => `${head(tx`Assistant`)}<p class="lead">${tx`Use your own Claude, ChatGPT, Gemini or Grok subscription to look at your training and suggest changes.`}</p><section class="hcard"><p>${tx`Start the helper on your computer. It shows a 6-digit code.`}</p><label class="f">${tx`Code`}<input id="i-aicode" class="aico" inputmode="numeric" maxlength="7" autocomplete="one-time-code" placeholder="000000"></label><label class="f">${tx`Computer address`}<input id="i-aiurl" inputmode="url" autocapitalize="off" autocorrect="off" autocomplete="off" value="${esc(AIS.url)}"></label>${btn('aiJoin', tx`Connect`, {}, 'main')}</section><p class="note">${tx`When you ask, your plan, workouts, what you ate, measurements and the app’s settings go through your computer to the AI you chose. Changes are only made when you tap.`} ${tx`It also looks at each workout when you finish. You can turn that off.`}</p>`;
const aiWhoRow = () => { const R = AIS.own.router?.model, L = aiAll().flatMap(k => k === 'o-router' ? [...new Set([...ownBrands(), 'openrouter/free', R])].map(m => k + ' ' + m) : [k]), now = AIS.who === 'o-router' ? AIS.who + ' ' + R : AIS.who, t = k => k.startsWith('o-router ') ? ownM(k.slice(9)) + (ownIds().length > 1 ? ' (OpenRouter)' : '') : aiName(k) + (AIS.key && ownIds().length && !aiOwn(k) && k !== 'hand' ? tx` (computer)` : ''); return `<p class="aiby">${L.length < 2 && AIS.who === 'free' ? '' : tx`Answered by` + ' '}${L.length > 1 ? `<span class="pk"><span>${esc(t(now))}${ic('down2')}</span><select id="aiWho" data-c="aiWho" aria-label="${tx`Answered by`}"${AIS.job ? ' disabled' : ''}>${L.map(k => `<option value="${esc(k)}"${k === now ? ' selected' : ''}>${esc(t(k))}</option>`).join('')}</select></span>` : esc(t(now))}${AIS.who === 'free' ? web('freeLeft') : ''}</p>`; };
pages.join = () => (window.webkit?.messageHandlers?.own ? ownJoin() : aiJoin()).replace('data-p=""', 'data-p="ai"');
/* on the start screen only while it is looking at a finished workout, or has something new to say about one */
const aiCard = () => { const m = AIS.talk[0]; if (!aiOn() || !m?.auto || m.st === 'bad' || (m.st !== 'busy' && m.seen)) return ''; return btn('page', `<i class="gl">${ic('ai')}</i><span class="tx"><b>${m.st === 'busy' ? tx`Looking at this workout…` : tx`After your workout`}</b>${m.text ? `<small class="ai2">${esc(m.text)}</small>` : ''}</span>${ic('chev')}`, {p:'ai'}, 'hcard rw'); };
const aiBtn = () => aiOn() ? btn('page', ic('ai'), {p:'ai'}, 'glass rnd', tx`Assistant`) : '';

const aiSay = e => e === 'key' ? toast(tx`That code isn’t right`, tx`Check the number on your computer`) : toast(tx`Can’t reach your computer`, tx`Check that it is on and the helper is running`);
Object.assign(A, {
  aiJoin() { aiPair($('#i-aicode').value, $('#i-aiurl').value).then(() => { if (S.ui.page === 'join') S.ui.page = 'ai'; toast(tx`Connected`, AIS.ais.map(aiName).join(', ')); draw(); }, aiSay); },
  aiLook() { aiWho().then(redrawLater, aiSay); },
  aiSend() { const e = $('#i-aiask'), q = e.value.trim(); if (!q) return e.focus(); e.value = ''; e.blur(); aiAsk(q); toTop(); }, aiQ(x) { aiAsk(x.q); toTop(); },
  aiAgain(x) { const m = AIS.talk[+x.n]; if (AIS.job) return; const back = !x.who && window.WEB?.freeHeld?.(m), to = x.who || ((m.who === 'free' || AIS.who === 'free') && aiAll().includes(m.who) && m.who); AIS.talk.splice(+x.n, 1); if (to) AIS.who = to; aiAsk(m.q, m.auto && {ses:m.ses, sum:m.sum}, m.txt ? '' : m.day || ymd(new Date(m.at)), m.txt ? {txt:m.txt, k:m.k, got:m.got, left:m.left, lost:m.lost, nid:m.nid} : {nid:m.nid, ...(m.asked && {asked:1}), ...(m.ed && {ed:m.pid === P().id ? m.ed : 1}), ...(back && {back:1})}); toTop(); },
  aiStop() { const J = AIS.job; if (!J) return; clearTimeout(aiT); AIS.job = null; aiOff = 0; const m = AIS.talk.shift(); if (m?.txt) PT = m.txt.join('\n'); aiSave(); if (aiOwn(m?.who) || m?.who === 'free') ownShell({do:'stop', n:String(J.at)})?.catch(() => {}); if (J.id) aiCall('ask/' + J.id, null, 'DELETE').catch(() => {}); },
  /* aiDo: what goes in the log and what the answer says about it are stored apart. When either doesn't fit, neither counts, and no copy is made of it */
  aiOff(x) { const m = AIS.talk[+x.n], i = +x.i; m.off = m.off?.includes(i) ? m.off.filter(y => y !== i) : [...(m.off || []), i]; aiSave(); }, aiDo(x) { const m = AIS.talk[+x.n], was = clone(m), own = S.custom; if (aiNo(m)) return; keepHold = 1; aiDo(m); save(); const ok = m.st !== 'done' || (lsOK && aiSave()), copy = keepHold > 1; if (!ok) { aiBack(m); S.custom = own; AIS.talk[+x.n] = was; save(); } keepHold = 0; if (ok) return copy && keepCopy(); toast(tx`Nothing was changed`, tx`This phone is out of room. Free some up, then try again.`); }, aiBack(x) { aiPut(AIS.talk[+x.n]); },
  aiEat() { const q = FQ.trim(); if (!q || AIS.job) return; const d = fDay(); document.activeElement?.blur(); FQ = ''; S.ui.page = 'ai'; aiAsk(d === today() ? tx`I had: ${q}` : tx`On ${fmtD(d)} I had: ${q}`, null, d); toTop(); },
  aiFood(x) { A.food(); FD = x.d === today() ? '' : x.d; },
  aiClear() { AIS.talk = []; aiSave(); }, aiLeave() { const mine = aiOwn(AIS.talk[0]?.who); if (!mine && AIS.talk[0]?.who !== 'hand') A.aiStop(); AIS = {...AI0, free:AIS.free, job:mine || AIS.talk[0]?.who === 'hand' ? AIS.job : null, url:AIS.url, own:AIS.own, hand:AIS.hand, auto:ownIds().length ? AIS.auto : true, talk:AIS.talk}; aiFix(); aiSave(); toast(tx`Disconnected`); toTop(); }
});
C.aiWho = v => { const [who, m] = v.split(' '); AIS.who = who; if (m) AIS.own.router.model = m; aiSave(); }; C.aiAuto = (v, x, el) => { AIS.auto = el.checked; aiSave(); };
addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && !e.defaultPrevented && e.target.id === 'fdq' && aiOn() && FQ.trim() && !foodHits().length) { A.aiEat(); draw(); }
  if (e.key === 'Enter' && !e.isComposing && ['i-aiask','i-aicode'].includes(e.target.id)) { A[e.target.id === 'i-aiask' ? 'aiSend' : 'aiJoin'](); draw(); } });
/* pick up a question that was still open. In the simulator, run.sh hands over a code, so there is nothing to type */
function aiStart() {
  coSame(); if (AIS.job && !AIS.job.id && AIS.talk[0]?.who !== 'hand') aiFail('cut'); aiWait(); ownStart();
  const [url, code] = String(window.workoutAI || '').split('#'); if (code) aiCall('who').then(() => aiWho(), () => aiPair(code, url)).then(redrawLater, () => {}); else if (AIS.key) aiWho().then(redrawLater, e => { if (e === 'key') { AIS.key = ''; aiFix(); aiSave(); redrawLater(); } });
}
addEventListener('visibilitychange', () => { if (!document.hidden) aiWait(); });
