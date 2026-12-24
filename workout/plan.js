/* Lays out today's workout from one sentence, with no AI and no connection: which muscles, how long, with what, and what to go easy on. The answer has the same form as an AI's, so today.js shows and starts it.
   The numbers are those of coach.js, in short: sets for a muscle by goal and by what the last 7 days already had, a third fewer the day after or after 3 weeks off, exercises by the time there is. What it can't read it says so, and doesn't guess. */
Object.assign(ZH, {
  'this app':'应用自己排的', 'First, two quick things. Tap what fits, or skip it.':'先点一下你的情况，排得更准。也可以跳过。', '{}, laid out for: {}.':'{}，按「{}」排的。', '{}, laid out for you.':'{}，排好了。',
  'This is the next day of your plan.':'正好是计划里的下一天，就按计划来。', '{} was trained in the last day, so there are about a third fewer sets.':'{}这一两天刚练过，所以少了约三分之一的组数。', 'It has been over three weeks, so there are about a third fewer sets this time.':'三周多没练了，这次少约三分之一的组数。',
  '{} already had most of its sets this week, so there are fewer today.':'{}这周已经练了不少，今天少排几组。', 'It leaves out what loads this most: {}.':'避开了最吃力的动作：{}。', 'I can’t read “{}” under “Go easy on”. Look the exercises over yourself.':'「要避开的伤病」里写的「{}」我看不懂，动作请自己把关。', '{} would load that too much, so here is {} instead.':'{}会加重那里的负担，换成了{}。',
  'Don’t train with this today. See a doctor first.':'今天先别练，先去看医生。', 'Please ask a doctor or a coach in person first. This app can’t judge that.':'请先问医生或当面问教练，这个应用判断不了。', 'Nothing that fits trains this: {}.':'没有合适的动作能练：{}。', 'Under “Go easy on” it says “{}”. Ask a doctor first whether you can train. Once it is over, change it there.':'「要避开的伤病」里写着「{}」。先问医生能不能练；好了以后，把那一条改掉。', 'I found nothing that fits. Say it another way, or allow more equipment.':'没找到合适的动作。换个说法，或者多说几样能用的器械。',
  'I can lay out a workout by myself: “chest, 45 minutes”, “legs, only dumbbells”. For other questions, connect an AI.':'我自己能排训练，比如「练胸，45 分钟」「练腿，只有哑铃」。别的问题要连上 AI 才能答。', 'These train it well. Tap one to see how.':'这几个练得到，点开看怎么做。', 'There was time left, so {} is in as well.':'时间还够，顺带加了{}。', 'That is enough for {} in one go. Use the time left to stretch or for cardio.':'{}一次练这些就够了，剩下的时间可以拉伸或做有氧。', 'That is as short as it gets.':'已经是最短的了。', 'That is enough sets for one workout.':'一次练这么多组就够了。',
  'arms':'手臂', 'full body':'全身', 'Arms':'手臂', 'Chest today, 45 minutes':'比如：练胸，45 分钟', 'Worked out on this phone, no connection needed. Add the time or equipment if you like: “only dumbbells”.':'在手机上直接排，不用联网。也可以加上时间或器械，比如「只有哑铃」。', 'Want to ask more? Connect an AI':'还想问别的？连上 AI', 'It can log “two eggs and milk”, or tell you which lift is stuck. DeepSeek, GPT, Claude, Gemini and more.':'能听懂「两个鸡蛋一杯奶」帮你记，也能看出哪个动作卡住了。DeepSeek、通义千问、GPT、Claude 等都能用。', 'Lay it out without AI':'不用 AI，先排一份',
  'knee':'膝盖', 'shoulder':'肩膀', 'lower back':'腰', 'elbow':'手肘', 'wrist':'手腕', 'neck':'脖子', 'ankle':'脚踝', 'hip':'髋部'
});

/* ---------- reading the sentence ---------- */
const LOHURT = /疼|痛|伤|酸|不舒服|不适|不好|难受|hurt|pain|sore|injur|ache|aching|tweak/i, LOFEEL = '(?:有点儿?|有些|很|会|一直|总是?|老是?|突然|特别|感到|觉得|发|好像|还[是在]?|仍然?|又|也|在|隐隐作?|阵阵|一阵阵?|里面?|像被)*',
  LOSTOP = new RegExp('刺痛|剧痛|剧烈.{0,2}痛|麻(?![烦辣婆])|头晕|眩晕|晕倒|昏倒|眼前发黑|胸(?:口|部|前|腔)?' + LOFEEL + '(?:疼|痛|闷|紧|憋|压)|胸[口前腔骨][^，,。;；！!练]{0,8}(?:疼|痛|闷|紧|憋|压|难受|不舒服)|心脏|心慌|心悸|心绞痛|喘不[上过]|呼吸困难|sharp pain|numb(?!er)|dizz|faint|pass(?:ed|ing)? out|light.?headed|palpitation|short(?:ness)? of breath|(?:can.?t|trouble|hard to) breath|heart (?:pain|attack|disease|condition|problem|is racing|racing|pounding)|tight chest|chest (?:(?:is|feels?|feeling|felt|still|also|really|so|very|a|bit|little|like|it|it.?s|being|has|been|gets?|kind|of|some|slight|mild|just|sometimes|always) )*(?:tight|pain|pressure|hurt|ache|aching|discomfort|squeez|crush|burn)|(?:tight|pain|pressure|hurt|ache|discomfort|squeezing)\\w* (?:in|on|across) (?:my |the )?chest', 'i'), LODOC = /怀孕|孕期|产后|发烧|感冒|生病|fever|\bsick\b|pregnan|postpartum/i;
const LOBAD = {   // where it hurts: how it is written, and which exercises load that place
  knee:[/膝|knee/i, (e, f) => f.p === 'Quads' || /squat|lunge|step.?up/i.test(e.n)], shoulder:[/肩|shoulder/i, (e, f) => ['Shoulders','Chest'].includes(f.p) || f.h.includes('Shoulders') || /upright|dip|behind|pull.?up|\bchin/i.test(e.n)], 'lower back':[/腰|下背|背.{0,3}(疼|痛|伤)|lower back|\bback\b/i, (e, f) => f.p === 'Lower back' || f.h.includes('Lower back') || /deadlift|bent.?over|good morning|back squat|t-bar|swing/i.test(e.n)],
  elbow:[/肘|elbow/i, (e, f) => ['Triceps','Biceps','Forearms'].includes(f.p) || /dip|pull.?up|chin/i.test(e.n)], wrist:[/腕|(?<![新助对选])手(?![臂肘腕])|wrist|\bhands?\b/i, (e, f) => ['bar','ez'].includes(f.e) && f.p !== 'Quads' || f.p === 'Forearms' || /push.?up|dip/i.test(e.n)], neck:[/颈|脖|neck/i, (e, f) => ['Shoulders','Traps','Neck'].includes(f.p) || /back squat|behind/i.test(e.n)],
  ankle:[/踝|脚|ankle|\bfoot\b|\bfeet\b/i, (e, f) => f.p === 'Calves' || /squat|lunge|step.?up/i.test(e.n)], hip:[/髋|胯|腹股沟|大腿根|groin|\bhips?\b/i, (e, f) => ['Glutes','Outer hips','Inner thighs'].includes(f.p) || /squat|deadlift|lunge|good morning|step.?up/i.test(e.n)]
};
/* what is said not to hurt doesn't count */
const loClear = t => t.replace(/不(再|会)?(头|胸)?(疼|痛|酸|麻|晕|闷|紧)了?|没有?(再|任何)?(头|胸|胸口|发|刺)?(疼|痛|闷|晕|麻)|\b(no|not|without)( more| any)?( chest| knee| shoulder| back| joint)? (pain|hurting|dizz\w*|numb\w*)|\b(no longer|doesn.?t|don.?t|not) hurts?\b/gi, '');
const loHurt = t => Object.keys(LOBAD).filter(k => LOBAD[k][0].test(t));
const LOEQ = [[/哑铃|dumbbell/i, ['db']], [/杠铃|barbell/i, ['bar','ez']], [/绳索|龙门架|cable/i, ['cable']], [/器械|机器|machine/i, ['mach','plate','smith','cable']], [/弹力带|\bbands?\b/i, ['band']], [/壶铃|kettlebell/i, ['kb']], [/自重|徒手|俯卧撑|bodyweight/i, ['bw']]];
const loGear = t => { if (/健身房|\bgym\b/i.test(t)) return null; if (/(没有?|不用|无).{0,3}(器械|设备)|no (equipment|gear)/i.test(t)) return ['bw']; const L = LOEQ.flatMap(([re, k]) => re.test(t) ? k : []); return L.length ? [...new Set([...L, ...(/只|only|just/i.test(t) ? [] : ['bw'])])] : /在家|家里|at home|hotel|酒店|出差/i.test(t) ? ['db','bw','band'] : null; };
const loMin = t => { let m; if (/一个半小时|hour and a half/i.test(t)) return 90; if (/半个?小时|半个?钟|half an hour/i.test(t)) return 30; if ((m = t.match(/(\d{1,3})\s*(分钟|分|min)/i))) return clamp(+m[1], 10, 180); if ((m = t.match(/([一两二12])\s*(个?小时|个?钟头|hours?)/i))) return {一:60, 1:60}[m[1]] || 120; return /an hour/i.test(t) ? 60 : 0; };
const loGoal = t => /减脂|减肥|cut(ting)?\b|lose (fat|weight)/i.test(t) ? 'cut' : /增肌|长肌肉|bulk|build muscle/i.test(t) ? 'grow' : /力量|变强|strength|stronger/i.test(t) ? 'strong' : '';
/* each part of the sentence on its own: "my shoulder hurts, chest today" is about two places */
function loRead(q) {
  const o = {parts:[], not:[], did:[], hurt:[], min:loMin(q), gear:loGear(q), goal:loGoal(q), up:/上胸|upper chest/i.test(q), no:loNo(q).map(r => r.source)};
  /* "wrist hurts train chest" are two things, "pain in my shoulder" and "it is my knee that hurts" are one */
  loClear(q).replace(new RegExp('((?:' + LOHURT.source + ')\\w*了?)(?=\\s*(?:今天|今晚|现在|想|要|练|排|能|还|就|给|帮|可以|today|train|work|do |want|let|so |give|what|can ))', 'gi'), '$1，').split(/[，,。.;；！!\n]|但是?|不过|可是|因为|所以|\bbut\b|\bbecause\b/i).forEach(c => { const L = coParts(c), h = loHurt(c); if (!c.trim()) return;
    if (LOHURT.test(c)) o.hurt.push(...(h.length ? h : [])), h.length || o.not.push(...L); else if (/不练|不想练|别练|不要|不做|别做|跳过|除了|\b(no|not|skip|without|except)\b/i.test(c)) (loNo(c).length ? o.parts : o.not).push(...coParts(loNo(c).length ? c.replace(LONO, '') : c)); else if (/昨天|前天|刚练|练过|练了|yesterday|already/i.test(c) && !/今天|today/i.test(c)) o.did.push(...L); else o.parts.push(...L); });
  o.parts = [...new Set(o.parts)].filter(p => !o.not.includes(p)); return o;
}
/* a lift they don't want, by name */
const LOLIFT = [[/深蹲|squat/i, /squat/i], [/硬拉|deadlift/i, /deadlift/i], [/卧推|bench/i, /bench press/i], [/引体|pull.?up/i, /pull.?up|chin/i], [/划船|\brows?\b/i, /\brow\b/i], [/弓步|箭步|lunge/i, /lunge/i], [/俯卧撑|push.?up/i, /push.?up/i], [/双杠|\bdips?\b/i, /\bdips?\b/i]];
const LONO = /(?:不要|不做|别做|不想做|不练|\b(?:no|not|skip|without)\b)([^，,。;；.]{1,14})/gi, loNo = q => [...q.matchAll(LONO)].flatMap(m => LOLIFT.flatMap(([a, b]) => a.test(m[1]) ? [b] : []));
const loAsks = q => !/为什么|怎么样|怎么办|怎么回事|what (do|should) i do|是不是|有没有|能不能|多少|几克|蛋白|热量|体重|计划|一周|每周|几天|吃|\b(why|how much|how many|protein|calories|weigh|plan|week|eat|ate)\b/i.test(q);   // else it is a question, and those are for an AI

const loFree = (q, o) => /练什么|练啥|练哪|练点|what.{0,20}(train|work)|排.{0,4}(训练|今天)|开练|\bworkout\b/i.test(q) || ((o.min || o.gear || o.hurt.length) && q.length < 20), loCan = q => { const o = loRead(q); return loAsks(q) && (o.parts.length > 0 || loFree(q, o)); };

/* ---------- choosing ---------- */
/* the different jobs of a muscle, in the order they are given out */
const LOJOB = {Chest:[/bench press|flat|chest press|push.?up|floor press/i, /incline/i, /fly|crossover|pec/i, /dip|decline/i], Back:[/pull.?down|pull.?up|chin/i, /row/i, /straight.arm|pullover/i, /row/i], Shoulders:[/overhead press|shoulder press|arnold|military/i, /lateral|side raise/i, /raise|upright/i], 'Rear delts':[/face pull|rear/i], Biceps:[/^(?!.*hammer).*curl/i, /hammer/i, /incline|preacher/i], Triceps:[/pushdown/i, /skull|overhead|extension/i, /dip|close.grip/i], Quads:[/squat|leg press/i, /leg extension/i, /lunge|split|step/i], Hamstrings:[/deadlift|romanian/i, /curl/i], Glutes:[/thrust|bridge/i, /kickback|abduct/i], Calves:[/calf/i], Abs:[/crunch|ab machine/i, /leg raise|knee raise/i, /twist|oblique|chop/i]};
const LOBIG = ['Quads','Hamstrings','Back','Chest','Glutes','Shoulders','Rear delts','Triceps','Biceps','Calves','Abs','Lower back','Forearms'];
const loBig = e => fact(e).h.length > 0 && ['Quads','Hamstrings','Back','Chest','Glutes','Shoulders'].includes(e.m) && !/raise|fly|curl|extension|pushdown|face pull|pec deck/i.test(e.n);   // moves several joints
const LOHARD = /^(?!.*(assist|band|machine)).*(pull.?up|chin.?up|\bchins?\b)|nordic|natural glute|pistol|muscle.?up|handstand|^dips$|single.?leg squat/i;   // too much to begin with
const LOODD = /balance board|scapular|rope climb|london bridge|slid(e|er|ing)\b|skateboard|floor.*leg curl|towel|one.arm (chin|pull)|board press/i;   // never offered
const loBars = (e, o) => o.hurt.some(k => LOBAD[k][1](e, fact(e)));
/* the ones you do, then the common ones, then the rest of the library, only plain strength work */
function loPool(m, o) {
  const own = new Set(exAll().map(e => e.n)), L = libFind('', m, '').L.filter(e => { const f = fact(e); return coCan(e.n) && tUnit(e.n) !== 60 && (!o.only || o.only.includes(e.n)) && (own.has(e.n) || (!f.t && f.l < 3)) && !(o.gear && !o.gear.includes(f.e)) && !loBars(e, o) && !o.skip?.includes(e.n) && !o.no?.some(r => new RegExp(r, 'i').test(e.n)) && !LOODD.test(e.n) && !(o.fresh && !rec(e.n).good.length && LOHARD.test(e.n)); }), first = e => rec(e.n).good.length ? 0 : own.has(e.n) ? 1 : 2, easy = e => o.fresh && !rec(e.n).good.length ? ['mach','plate','cable','smith'].includes(fact(e).e) ? 0 : 1 : 0;
  return L.map((e, i) => [first(e) + easy(e) * 1.5, i, e]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
}
function loPick(o, n) {
  const got = [], have = {}, pools = Object.fromEntries(o.parts.map(m => [m, loPool(m, o)])), times = {}, w = m => target(m) || 4;
  while (got.length < n) {
    const M = o.parts.filter(m => pools[m].length).sort((a, b) => (have[a] || 0) / w(a) - (have[b] || 0) / w(b))[0]; if (!M) break;
    const J = o.fresh && M === 'Hamstrings' ? LOJOB[M].slice().reverse() : LOJOB[M] || [], t = times[M] = (times[M] || 0) + 1, k = o.up && M === 'Chest' ? [1, 2, 0, 3][t - 1] : t - 1, like = e => J[k].test(e.n) && !got.some(g => J[k].test(g.n) && fact(g).e === fact(e).e), e = (J[k] && (pools[M].find(like) || (J.indexOf(J[k]) === k && pools[M].find(e => J[k].test(e.n))))) || pools[M].find(e => !got.some(g => J.some(re => re.test(g.n) && re.test(e.n)))) || (t > J.length + 1 ? null : pools[M][0]);
    if (!e) { pools[M] = []; continue; }
    got.push(e); pools[M] = pools[M].filter(x => x !== e); have[M] = (have[M] || 0) + 1; fact(e).h.forEach(h => { const x = o.parts.includes(h) ? h : HOME_M[h]; if (o.parts.includes(x) && x !== M) have[x] = (have[x] || 0) + .5; });
  }
  return got.sort((a, b) => !loBig(a) - !loBig(b) || o.parts.indexOf(partOf(fact(a))) - o.parts.indexOf(partOf(fact(b))) || LOBIG.indexOf(a.m) - LOBIG.indexOf(b.m));
}
/* minutes there are, or how long your workouts usually take */
const loTime = o => { if (o.min) return o.min; if (coMe('minutes')) return +coMe('minutes'); const T = S.logs.filter(l => l.at && l.end > l.at).slice(-10).map(l => (l.end - l.at) / 6e4).sort((a, b) => a - b); return T.length > 2 ? clamp(Math.round(T[T.length >> 1]), 20, 100) : 45; };
const LOMATE = {Chest:'Triceps', Back:'Biceps', Shoulders:'Abs', Biceps:'Triceps', Triceps:'Biceps', Glutes:'Hamstrings', Quads:'Hamstrings', Hamstrings:'Glutes', Abs:'Glutes', Calves:'Quads', 'Rear delts':'Back'};
const loMany = t => t < 25 ? 2 : t < 40 ? 3 : t < 55 ? 4 : t < 70 ? 5 : t < 85 ? 6 : 7;
function loPlan(o) {
  const goal = o.goal || coMe('goal') || 'grow', says = [], days = S.logs.filter(l => !S.ui.demo).map(l => l.d), off = days.length && daysAgo(days.at(-1)) >= 21, week = S.ui.demo ? {} : coWeek(), late = m => !S.ui.demo && (o.did.includes(m) || (lastTrained(m) && daysAgo(lastTrained(m)) < 2)), time = loTime(o);
  o.fresh = coMe('level') ? coMe('level') === 'new' : days.length < 10; const one = o.parts.length === 1, tired = o.parts.filter(late), done = o.parts.filter(m => !late(m) && target(m) && (week[m] || 0) >= target(m) * .7);
  let all = o.fresh ? 6 : {grow:coMe('eating') === 'more' && (week[o.parts[0]] || 0) < target(o.parts[0]) / 2 ? 10 : 9, cut:7, keep:5, strong:9}[goal]; if (one && done.length && !o.fresh) all = Math.min(all, 6); if (one && (off || tired.length)) all = Math.max(4, Math.round(all * 2 / 3));
  let n = loMany(time); if (one) n = Math.min(n, Math.max(2, Math.floor(all / 2)), 4); else n = Math.max(n, Math.min(o.parts.length, time < 40 ? 4 : 5));
  const E = loPick(o, n); if (!E.length) return null;
  const L = E.map((e, i) => { const p = P().days.flatMap(d => d.items).find(x => x.ex === e.n); let [lo, hi] = p ? [p.lo, p.hi] : range(e.n); if (goal === 'strong' && !i && loBig(e) && !o.fresh && coMe('level') !== 'some' && e.k === 'bar') [lo, hi] = [3, 6]; if (o.fresh && lo < 8) [lo, hi] = [8, Math.max(12, hi)];
    let sets = one ? Math.floor(all / E.length) + (i < all % E.length ? 1 : 0) : goal === 'keep' ? 2 : o.fresh || goal === 'cut' ? i < 2 ? 3 : 2 : 3; if (!one && (off || late(e.m) || done.includes(e.m))) sets = Math.max(1, Math.round(sets * 2 / 3)); return {ex:e.n, sets:clamp(sets, 1, 4), lo, hi, tip:''}; });
  while (L.length > 1 && coMin(L) > time + 5) { const x = L.findLast(x => x.sets > 2); if (x && !one) x.sets--; else L.pop(); }
  const nm = M => list(M.map(say)), left = one && o.min ? o.min - coMin(L) : 0, mate = LOMATE[o.parts[0]];
  if (left >= 15 && !o.mate && mate && !o.not.includes(mate) && !late(mate)) { const r = loPlan({...o, parts:[mate], min:left, mate:1}); if (r?.L.length && r.L.every(x => !L.some(y => y.ex === x.ex))) { L.push(...r.L.slice(0, 2)); says.push(tx`There was time left, so ${nm([mate])} is in as well.`); } }   // one muscle has enough after a while
  if (one && o.min && !o.mate && o.min - coMin(L) >= 15) says.push(tx`That is enough for ${nm(o.parts)} in one go. Use the time left to stretch or for cardio.`);
  if (off) says.push(tx`It has been over three weeks, so there are about a third fewer sets this time.`); else if (tired.length) says.push(tx`${nm(tired)} was trained in the last day, so there are about a third fewer sets.`); else if (done.length && !o.fresh) says.push(tx`${nm(done)} already had most of its sets this week, so there are fewer today.`);
  return {L, says, goal};
}

/* ---------- the answer ---------- */
const loDay = () => { const d = P().days[nextDay()]; return d?.items.length && !d.items.some(x => !coCan(x.ex)) ? d : null; };
const loGroups = [['Chest'], ['Back'], ['Quads','Hamstrings','Glutes','Calves'], ['Shoulders','Rear delts']];
function loAnswer(q, asked, prev, only) {
  let redo = 0; const o = loRead(q), text = t => ({text:t}); if (LOSTOP.test(loClear(q))) return {text:tx`Don’t train with this today. See a doctor first.`, stop:1}; if (LODOC.test(q)) return {text:tx`Please ask a doctor or a coach in person first. This app can’t judge that.`, stop:1};
  if (prev?.stop) { if (!o.parts.length && loClear(q) === q && ymd(new Date(prev.at)) === today()) return {text:prev.text, stop:1}; prev = null; }   // told to stop: "fewer sets" doesn't bring back the workout from before it
  const was = prev?.lo, L0 = prev?.today && coOn(prev.today);
  /* what is written under Go easy on counts every time, also when only the number of sets changes */
  const bad = coMe('limits'), known = bad ? loHurt(bad) : [], halt = bad && (LOSTOP.test(loClear(bad)) || LODOC.test(bad)) && text(tx`Under “Go easy on” it says “${bad}”. Ask a doctor first whether you can train. Once it is over, change it there.`); o.hurt = [...new Set([...o.hurt, ...known])]; o.only = only;
  /* a change to the one just laid out */
  let fix = null;
  if (L0?.length && was && !o.parts.length && !prev.today.at) {
    const swap = /换|别的|其他|其它|other|different|swap/i.test(q), vol = (L, m) => L.reduce((a, x) => a + (EX(x.ex).m === m ? x.sets : 0), 0), all = L => L.reduce((a, x) => a + x.sets, 0), low = tx`That is as short as it gets.`; let no = low;
    if (/(少|减|去掉).{0,4}组|组.{0,3}少|fewer sets|less sets|take off.*sets/i.test(q)) fix = L1 => { const L = L1.map(x => ({...x})); for (let i = Math.max(1, Math.round(all(L1) / 4)); i > 0; i--) { const top = Math.max(...L.map(x => x.sets)), x = L.findLast(x => x.sets === top); if (top > 1) x.sets--; } return all(L1) > L.length && L; };
    else if (/(多|加).{0,4}组|组.{0,3}多|more sets|add.*sets/i.test(q)) { no = tx`That is enough sets for one workout.`; fix = L1 => { const v = {}; let sum = all(L1); const L = L1.map(x => { const m = EX(x.ex).m; v[m] ??= vol(L1, m); return v[m] < 11 && x.sets < 5 && sum < 30 ? (v[m]++, sum++, {...x, sets:x.sets + 1}) : x; }); return L.some((x, i) => x !== L1[i]) && L; }; }
    else if (/短|快一?点|没时间|赶时间|shorter|short of time|quick/i.test(q) && !o.min) fix = L => L.length > 1 && L.slice(0, -1);
    if (fix || o.min || o.gear || o.hurt.some(k => !known.includes(k)) || o.no.length || o.not.length || swap) {
      if (halt) return halt; const again = L => ({text:[tx`${prev.today.n}, laid out for you.`, ...(o.hurt.length ? [tx`It leaves out what loads this most: ${list(o.hurt.map(k => tx(k)))}.`] : [])].join('\n'), today:{...prev.today, off:[], L}, lo:{...was, hurt:o.hurt}});
      o.hurt = [...new Set([...was.hurt, ...o.hurt])]; if (fix && !o.min && !o.gear && !o.goal && !o.no.length && !swap && !L0.some(x => loBars(EX(x.ex), o) || o.not.includes(EX(x.ex).m))) { const L = fix(L0); return L ? again(L) : text(no); }
      o.parts = was.parts.filter(m => !o.not.includes(m)); o.min ||= was.min; o.gear ||= was.gear; o.did = [...was.did, ...o.did]; o.not = [...new Set([...was.not, ...o.not])]; o.up = was.up; o.goal ||= was.goal; o.only = was.only; o.no = [...(was.no || []), ...o.no]; o.skip = [...(was.skip || []), ...(swap ? prev.today.L.map(x => x.ex) : [])]; if (swap) delete o.only; asked = redo = 1;
    }
  }
  const about = /哪些动作|什么动作|哪个动作|which exercise|what exercise|怎么练/i.test(q); if (only) { o.parts = [...new Set(only.map(n => EX(n).m))]; o.not = []; redo = 1; }
  if (!redo && (!loAsks(q) || (!o.parts.length && !loFree(q, o)))) return text(tx`I can lay out a workout by myself: “chest, 45 minutes”, “legs, only dumbbells”. For other questions, connect an AI.`);
  if (halt) return halt; const mineEq = coMe('equipment'); o.gear ??= mineEq ? loGear(mineEq) : null;
  if (about && !redo && o.parts.length) { const k = o.parts.length > 1 ? 5 : 4, E = loPick({...o, fresh:0}, k); return E.length ? {text:tx`These train it well. Tap one to see how.`, show:E.map(e => ({n:e.n, why:''}))} : text(tx`I found nothing that fits. Say it another way, or allow more equipment.`); }
  const ask = asked ? [] : ['goal','eating'].filter(k => !coMe(k) && !(k === 'goal' && o.goal)); if (ask.length) return {text:tx`First, two quick things. Tap what fits, or skip it.`, ask};
  /* the plan's next day, when it is about the same thing */
  const d = loDay(), M = d ? [...new Set(d.items.map(x => EX(x.ex).m))] : [], sets = d ? d.items.reduce((a, x) => a + x.sets, 0) : 0, hit = d ? d.items.reduce((a, x) => a + (o.parts.includes(EX(x.ex).m) ? x.sets : 0), 0) : 0, fits = d && !fix && !redo && !o.no.length && !o.min && !o.gear && !o.hurt.length && !o.skip && !o.goal && !(coMe('minutes') && coMin(d.items) > +coMe('minutes') + 10) && !o.not.some(m => M.includes(m)) && !o.did.some(m => M.includes(m)) && (o.parts.length ? hit / sets >= .6 && o.parts.some(m => M.includes(m)) : true);
  const warn = bad && !known.length ? [tx`I can’t read “${bad}” under “Go easy on”. Look the exercises over yourself.`] : [];
  if (fits) return {text:[tx`This is the next day of your plan.`, ...warn].join('\n'), today:{n:dayT(d.name)[0], day:nextDay() + 1, L:d.items.map(x => ({ex:x.ex, sets:x.sets, lo:x.lo, hi:x.hi, tip:''}))}, lo:{...o, parts:M}};
  if (!o.parts.length) { const G = loGroups.filter(g => !g.some(m => o.not.includes(m) || o.did.includes(m))); o.parts = (G.length ? G : loGroups).map(g => [g, g.map(lastTrained).sort().at(-1) || '']).sort((a, b) => a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0)[0][0].filter(m => !o.not.includes(m)); }
  let r = loPlan(o), says = [];
  if ((!r || r.L.length < 2) && o.hurt.length) { const from = o.parts, G = [['Back','Biceps'], ['Quads','Hamstrings','Glutes'], ['Hamstrings','Glutes','Calves'], ['Chest','Triceps'], ['Abs']].find(g => !g.some(m => from.includes(m) || o.not.includes(m)) && loPick({...o, parts:g}, 3).length > 2); if (G) { o.parts = G; r = loPlan(o); says = [tx`${list(from.map(say))} would load that too much, so here is ${list(G.map(say))} instead.`]; } }
  if (!r) return text(tx`I found nothing that fits. Say it another way, or allow more equipment.`); if (fix) r.L = fix(r.L) || r.L;
  const M1 = [...new Set(r.L.map(x => partOf(fact(EX(x.ex)))))], legs = M1.length > 2 && M1.every(m => loGroups[2].includes(m)), leg = M1.some(m => loGroups[2].includes(m)), n = M1.length > 3 && !legs ? say(leg ? 'Full body' : 'Upper') : legs ? say('Legs') : list([...new Set([...o.parts, ...M1])].filter(m => M1.includes(m)).map(say));
  const miss = o.parts.filter(m => !r.L.some(x => partOf(fact(EX(x.ex))) === m) && !loPool(m, o).length); if (miss.length) says.push(tx`Nothing that fits trains this: ${list(miss.map(say))}.`);
  if (o.hurt.length) says.push(tx`It leaves out what loads this most: ${list(o.hurt.map(k => tx(k)))}.`);
  return {text:[tx`${n}, laid out for: ${tx(COO.goal[r.goal])}.`, ...says, ...r.says, ...warn].join('\n'), today:{n, day:0, L:r.L}, lo:o};
}
function loAsk(q, more) {
  const prev = AIS.talk.find(m => m.who === 'app' && (m.today || m.stop)), m = {q, auto:0, at:Date.now(), who:'app', st:'', ch:[], pid:P().id, unit:S.unit, len:S.len, days:P().days.map(d => [d.name, aiSig(d)]), ...more}; Object.assign(m, loAnswer(q, more?.asked, prev, more?.only)); if (m.lo) { delete m.lo.fresh; }
  AIS.talk = [m, ...AIS.talk].slice(0, 30); aiSave(); feel(m.today ? 'done' : 'pick');
}
A.loQ = x => { if (!AIS.job) loAsk(x.q); toTop(); }; A.loMake = x => { if (!AIS.job) loAsk(tx`Make a workout for today with the exercises you just showed`, {only:AIS.talk[+x.n].show.map(e => e.n)}); toTop(); };
A.loAgain = x => { const m = AIS.talk[+x.n]; if (AIS.job) return; AIS.talk.splice(+x.n, 1); loAsk(m.q); toTop(); };

/* ---------- the assistant's page before an AI is connected ---------- */
const LOTAP = [['Chest','chest'],['Back','back'],['Legs','legs'],['Shoulders','shoulders'],['Arms','arms'],['Full body','full body']];
function loPage() {
  const go = q => btn('aiQ', q, {q}, 'chip'); AIS.talk.forEach(m => m.seen = 1);
  return `${head(tx`Assistant`)}${web('freeOver')}<div class="aia"><input id="i-aiask" enterkeyhint="send" maxlength="500" autocomplete="off" placeholder="${tx`Chest today, 45 minutes`}" aria-label="${tx`What do you want to train today?`}">${btn('aiSend', ic('up'), {}, 'main', tx`Ask`)}</div>
    <div class="chips wrap lotap">${go(tx`What is best to train today?`)}${LOTAP.map(([a, q]) => btn('aiQ', say(a), {q:tx`I want to train ${tx(q)} today`}, 'chip')).join('')}</div>${aiAll().length > 1 ? aiWhoRow() : ''}<p class="note">${tx`Worked out on this phone, no connection needed. Add the time or equipment if you like: “only dumbbells”.`}</p>
    ${AIS.talk.map(aiItem).join('')}
    ${web('freeCard')}<section class="hcard joinc"><h2>${ic('ai')}<span>${tx`Want to ask more? Connect an AI`}</span></h2><p>${tx`It can log “two eggs and milk”, or tell you which lift is stuck. DeepSeek, GPT, Claude, Gemini and more.`}</p>${btn('page', tx`Connect`, {p:'join'}, 'tint wide')}</section>
    ${coCard()}${AIS.talk.length ? `<div class="row wrap">${btn('aiClear', tx`Clear these answers`, {}, 'chip')}</div>` : ''}`;
}
