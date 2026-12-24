/* The assistant as a coach: a workout for today from one sentence, exercises with their pictures and steps, what it knows about you, and asking the AI app you already have instead of using a key.
   How it coaches is in coach.js. The AI chooses exercises, sets and reps; the weights and the minutes are worked out here. Names start with co. */
Object.assign(ZH, {
  'Goal':'目标', 'Eating now':'最近吃得', 'Experience':'练了多久', 'Time for a workout':'每次练多久', 'Equipment you have':'能用的器械', 'Go easy on':'要避开的伤病',
  'Build muscle':'增肌', 'Lose fat':'减脂', 'Stay as I am':'保持', 'Get stronger':'练力量', 'More than usual':'比平时多', 'About as usual':'和平时差不多', 'Less than usual':'比平时少', 'Not sure':'说不准', 'Less than half a year':'不到半年', 'Half a year to two years':'半年到两年', 'Over two years':'两年以上', '{} min':'{} 分钟', 'Not told':'没填',
  'About me':'我的情况', 'It plans your workouts by this. Say it in a question, or fill it in here.':'排训练时按这些来。提问时说一声，或者在这里填都行。', 'Gym, dumbbells at home…':'健身房、家里有哑铃…', 'Left shoulder, lower back…':'左肩、腰…',
  'Plan it now':'直接排', 'Remember this about you':'记住你的情况', 'Remember it':'记住', 'Saved':'已记住',
  'about {} min':'约 {} 分钟', 'Start this workout':'开始练', 'Use it in this workout':'换进正在练的训练', 'The sets you did stay. It replaces what you haven’t done yet.':'做过的组都留着，只换掉还没做的。', 'In this workout now':'已经换好', 'You started this one':'这次已经开始练了', 'first time, start light':'第一次练，从轻的开始', 'Counts as {} in your plan':'练完算作计划里的「{}」',
  'Shorter':'时间短一点', 'Fewer sets':'少练一点', 'More sets':'多练一点', 'Other exercises':'换几个动作', 'Make it shorter':'时间再短一点', 'Take off a few sets':'组数少一点', 'Add a few sets':'组数多一点', 'Give me other exercises':'换几个别的动作', 'Or say what you want different.':'哪里不合适，直接说就改。',
  'When the assistant plans a workout':'助手怎么排训练', 'To grow, 6 to 10 sets for a muscle in one workout and at least 10 a week. Losing fat, fewer sets with the same weights. For strength, a few heavy sets first. Sets where a muscle only helps count as half.':'增肌：一次给一个部位 6 到 10 组，一周至少 10 组。减脂：重量不降，组数少一些。练力量：先做几组重的。只是帮忙的部位，一组算半组。', 'How many sets come off while losing fat, for beginners, and when a muscle was trained the day before.':'减脂期、新手、前一天刚练过时，各减几组。', 'The American College of Sports Medicine, 2026: 10 sets a week or more to grow, 2 to 3 heavy sets for strength. In one workout, more than about 11 sets for a muscle showed no clear gain.':'美国运动医学会 2026 年的指南：增肌一周 10 组以上，练力量做 2 到 3 组重的。另一篇综述：一次给一个部位超过 11 组左右，看不出明显的好处。',
  'Couldn’t lay out this workout. Ask again, or say it another way.':'这次没排成，再问一次或者换个说法。', 'Exercises to look at':'可以看看这些动作', 'Make a workout of these':'用这些排今天的训练', 'Make a workout for today with the exercises you just showed':'用刚才这几个动作排今天的训练', 'Leave out {} today':'今天不练{}', 'Do {} after all':'还是练{}',
  'I want to train {} today':'今天想练{}', 'chest':'胸', 'back':'背', 'legs':'腿', 'shoulders':'肩', 'What is best to train today?':'今天练什么好？', 'Which exercises are good for the upper chest?':'练上胸用哪些动作好？', 'Say it, the assistant plans it':'说一句，让助手排', 'Like: chest today, 45 minutes':'比如：今天练胸，45 分钟', 'To speak instead of typing, tap the microphone on the keyboard.':'不想打字，就点键盘上的话筒直接说。',
  'Connect':'连接', 'What do you want to train today?':'今天想练什么？', 'Say it or tap it, and the workout is ready':'说一句或点一下，训练就排好',
  'With the AI app you already have':'用你现有的 AI 应用', 'Nothing to set up. Copy the question over, then paste the answer here.':'不用设置。把问题复制过去，再把回答粘贴回来。', 'With a key':'用密钥',
  '{} app':'{}应用', 'Copy and open {}':'复制并打开{}', 'Copy again':'再复制一次', 'Paste it there and send it. It is a long text in English, that is how it should look. When the answer is done, copy all of it and come back.':'到那边粘贴、发送。内容是一大段英文，这是正常的。等它答完，把整段回答复制下来，再回到这里。', 'Paste the answer':'粘贴回答', 'Or hold here to paste':'或者长按这里粘贴', 'Copied':'已复制', 'Couldn’t copy it':'没能复制', 'It wasn’t allowed to paste':'没有允许粘贴', 'Hold the box under the button, then tap Paste':'长按按钮下面的框，再点「粘贴」', 'Nothing to paste yet':'还没有可以粘贴的内容', 'Copy the answer first':'先去复制它的回答', 'That is the question':'粘贴的是刚才的问题', 'Copy its answer, then come back':'去复制它的回答，再回来', 'That is the answer from before':'粘贴的是上一段的回答', 'The workout is missing from it':'里面没有排好的训练', 'Copy the whole answer, the part in the box too':'把整段回答都复制下来，框里的那部分也要', 'Couldn’t read that answer':'这份回答读不出来', 'Copy all of it, or ask it to answer once more':'把整段回答复制全，或者让它再答一次',
  'Your question goes with a summary of your training, your notes, food, measurements and what is under About me. It goes where you paste it, and stays in that app’s history.':'复制的内容里有你的问题，还有训练、备注、饮食、体重和围度的摘要，以及「我的情况」。粘贴到哪里就发给哪里，也会留在那个应用的聊天记录里。', 'Which app?':'用哪个应用？', 'Stop using these apps':'不再用这种方式', 'Copy and paste, no new account':'复制粘贴，不用注册'
});

/* ---------- what it knows about you: S.me, {goal:[answer, day]} ---------- */
const COO = {goal:{grow:'Build muscle', cut:'Lose fat', keep:'Stay as I am', strong:'Get stronger'}, eating:{more:'More than usual', same:'About as usual', less:'Less than usual', unsure:'Not sure'}, level:{new:'Less than half a year', some:'Half a year to two years', years:'Over two years'}, minutes:{30:30, 45:45, 60:60, 75:75, 90:90}};
const CON = {goal:'Goal', eating:'Eating now', level:'Experience', minutes:'Time for a workout', equipment:'Equipment you have', limits:'Go easy on'};
const coMe = k => { const [v, d] = S.me[k] || []; return !v || (k === 'eating' && d < back1(60)) ? '' : v; };   // how you eat changes: after two months it is asked again
const coSay = (k, v) => !v ? tx`Not told` : k === 'minutes' ? tx`${v} min` : COO[k] ? tx(COO[k][v]) : v;
const coPut = (k, v) => { const {[k]:_, ...rest} = S.me; S.me = cMe(v ? {...rest, [k]:[v, today()]} : rest); };
Object.keys(CON).forEach(k => { AISET[k] = [CON[k], 'me/' + k, v => { const x = cMe({[k]:[v, today()]})[k]?.[0]; return x && x !== 'unsure' ? x : null; }, v => coSay(k, v?.[0])]; });

/* ---------- what goes with a question ---------- */
const COP = [[/胸|chest|pec|bench|卧推/i, ['Chest']], [/背|back|lat\b|lats|划船|引体/i, ['Back']], [/肩|三角肌|shoulder|delt/i, ['Shoulders','Rear delts']], [/手臂|胳膊|臂围|\barms?\b/i, ['Biceps','Triceps']], [/二头|bicep/i, ['Biceps']], [/三头|拜拜肉|tricep/i, ['Triceps']], [/腹|马甲线|核心|\babs?\b|core/i, ['Abs']], [/腰|lower back/i, ['Lower back']], [/腿|下肢|下半身|下身|深蹲|\blegs?\b|squat|lower body/i, ['Quads','Hamstrings','Glutes','Calves']], [/股四|quad/i, ['Quads']], [/腘绳|股二|大腿后|hamstring/i, ['Hamstrings']], [/臀|屁股|glute|\bbutt\b/i, ['Glutes']], [/小腿|calf|calves/i, ['Calves']], [/前臂|forearm|握力|grip/i, ['Forearms']], [/斜方|trap/i, ['Back']], [/推的|推日|练推|推力|\bpush\b/i, ['Chest','Shoulders','Triceps']], [/拉的|拉日|练拉|拉力|\bpull\b/i, ['Back','Biceps']], [/全身|full body/i, ['Quads','Hamstrings','Chest','Back','Shoulders']], [/上肢|上半身|上身|upper body/i, ['Chest','Back','Shoulders','Biceps','Triceps']]];
const coParts = q => [...new Set(COP.flatMap(([re, L]) => re.test(q) ? L : []))];
const coCan = n => fact(EX(n)).t !== 's';   // it can be logged
/* the app's own exercises for what the question is about, the ones they use first */
function coLib(q, nm) {
  const P0 = coParts(q); if (!P0.length) return ''; const n = Math.max(10, Math.ceil(48 / P0.length));
  return '\nEXERCISES FOR THIS QUESTION, from the app’s library. Each: main muscle; also works; equipment; level.\n' + P0.map(g => `${g}: ` + libFind('', g, '').L.filter(e => coCan(e.n)).slice(0, n).map(e => { const f = fact(e); return `${nm(e.n)} [${[f.p, f.h.join(', ') || '-', EQN[f.e], LEVEL[f.l] || '-'].join('; ')}${rec(e.n).top ? '; they do it' : ''}]`; }).join(', ')).join('\n');
}
/* counted here, because an AI miscounts. A set counts half for the muscles that help */
function coWeek() {
  const v = {}, add = L => L.filter(s => tUnit(s.ex) !== 60).forEach(s => { const e = EX(s.ex), f = fact(e); v[e.m] = (v[e.m] || 0) + 1; new Set(f.h.map(m => HOME_M[m] || m)).forEach(m => { if (m !== e.m) v[m] = (v[m] || 0) + .5; }); });
  S.logs.forEach(l => { if (l.d >= back1(6)) add(l.sets); }); if (S.ses) add(live0()); return v;
}
function coAbout() {
  const v = coWeek(), B = bodyPts('weight').filter(p => p.d >= back1(42)), a = B[0], z = B.at(-1), days = B.length > 1 ? (toDate(z.d) - toDate(a.d)) / 864e5 : 0, T0 = S.logs.filter(l => l.at && l.end > l.at).slice(-10).map(l => (l.end - l.at) / 6e4).sort((x, y) => x - y);
  return ['\nABOUT THEM: ' + Object.keys(CON).map(k => `${k}: ${coMe(k) ? coMe(k) + (k === 'goal' || k === 'eating' ? ` (told on ${S.me[k][1]})` : '') : 'not told'}`).join('; ') + '.', `Workouts logged: ${S.logs.length}, ${S.logs.filter(l => l.d >= back1(27)).length} of them in the last 4 weeks.${T0.length ? ` They usually take ${Math.round(T0[T0.length >> 1])} minutes.` : ''}${days >= 10 ? ` Body weight: ${z.v > a.v ? '+' : ''}${r1((z.v - a.v) / days * 7)} ${S.unit} a week over the last ${Math.round(days)} days.` : ''}`,
    'SETS PER MUSCLE, last 7 days (helping counts half), weekly goal in the app, last trained: ' + MUSCLES.map(m => { const d = lastTrained(m); return `${m} ${v[m] || 0} of ${target(m)}, ${d ? daysAgo(d) + ' days ago' : 'never'}`; }).join('; ') + '.'];
}
const coTold = m => m.today ? '\n[The workout you gave: ' + m.today.L.map(x => `${x.ex} ${x.sets}x${x.lo}-${x.hi}${aiU(x.ex)}${m.today.off?.includes(x.ex) ? ' (they left it out)' : ''}`).join(', ') + ']' : m.show ? '\n[The exercises you showed: ' + m.show.map(x => x.n).join(', ') + ']' : '';

/* ---------- reading the answer ---------- */
function coGot(m, r) {
  const T0 = r.today, L = objs(T0?.items).slice(0, 12).flatMap(x => { const n = aiEx(x.ex); return n && coCan(n) && intIn(x.sets, 1, 10) && aiRep(x) ? [{ex:n, sets:x.sets, lo:x.lo, hi:x.hi, tip:T(x.tip, 200).trim()}] : []; }).filter((x, i, A0) => A0.findIndex(y => y.ex === x.ex) === i);
  if (L.length) m.today = {n:T(T0.name, 60).trim() || tx`Today’s workout`, day:intIn(T0.day, 1, 50) ? T0.day : 0, L}; else if (objs(T0?.items).length) m.lost0 = 1;
  const show = objs(r.show).slice(0, 8).map(x => ({n:aiEx(x.ex), why:T(x.why, 160).trim()})).filter((x, i, A0) => x.n && A0.findIndex(y => y.n === x.n) === i); if (show.length) m.show = show;
  const ask = m.asked || m.today ? [] : [...new Set(arr(r.ask))].filter(k => typeof k === 'string' && Object.hasOwn(COO, k) && !coMe(k)).slice(0, 3); if (ask.length) m.ask = ask;
}

/* ---------- the workout for today ---------- */
const coOn = t => t.L.filter(x => !t.off?.includes(x.ex));
const coMin = L => Math.max(5, Math.round((L.reduce((a, x) => a + x.sets * ((tUnit(x.ex) * x.lo || 45) + (tUnit(x.ex) === 60 ? 0 : restOf(x.ex) || 90)), 0) + L.length * 90) / 300) * 5);   // 45 s for a set or the time it takes, the rest you have set, and a minute and a half to get to the next exercise
const coDay = m => { const D = P().days, i = m.pid === P().id && m.today.day ? aiDays(m, D)[m.today.day - 1] - 1 : -1, on = new Set(coOn(m.today).map(x => EX(x.ex).m)); return D[i]?.items.every(x => on.has(EX(x.ex).m)) ? i : -1; };   // it only counts as that day when it trains everything that day does, or the rest would be skipped
const coLoad = x => { const g = suggest(x.ex, x.lo, x.hi, x.sets), R = !S.ui.demo && rec(x.ex).good.length;   // the samples go when it starts, and their weights with them
   return comma(aiSrl(x), R ? tUnit(x.ex) && !g.w ? '' : wl(x.ex, g.w) : tUnit(x.ex) === 60 ? '' : tx`first time, start light`); };
function coToday(m, n) {
  const t = m.today; if (!t) return m.lost0 ? `<p class="note">${tx`Couldn’t lay out this workout. Ask again, or say it another way.`}</p>` : '';
  const L = coOn(t), i = coDay(m), now = t.at && S.ses?.at === t.at, did = t.at && !now, live = S.ses && !now;
  return `<h3>${esc(t.n)}</h3>${L.length ? `<p class="note in">${comma(L.length === 1 ? tx`${1} exercise` : tx`${L.length} exercises`, aiNs(L.reduce((a, x) => a + x.sets, 0)), tx`about ${coMin(L)} min`)}</p>` : ''}${group(t.L.map(x => { const off = t.off?.includes(x.ex); return `<div class="rw lx cot${off ? ' off' : ''}">${btn('coHow', `${movePic(x.ex)}<span class="tx"><b>${esc(say(x.ex))}</b><small>${esc(coLoad(x))}</small>${x.tip ? `<small>${esc(x.tip)}</small>` : ''}</span>`, {n:x.ex}, 'pkb')}${t.at ? '' : btn('coOff', ic(off ? 'plus' : 'x'), {n, x:x.ex}, 'inf', off ? tx`Do ${say(x.ex)} after all` : tx`Leave out ${say(x.ex)} today`)}</div>`; }).join(''), 'exs')}
    ${now ? `<p class="note">${t.in ? tx`In this workout now` : tx`You started this one`}</p>${btn('resume', tx`Continue workout`, {}, 'main')}` : did ? `<p class="note">${tx`You started this one`}</p>` : `${live ? `<p class="note">${tx`The sets you did stay. It replaces what you haven’t done yet.`}</p>` : i >= 0 ? `<p class="note">${tx`Counts as ${esc(dayT(P().days[i].name)[0])} in your plan`}</p>` : ''}${dis(!L.length, btn('coGo', live ? tx`Use it in this workout` : tx`Start this workout`, {n}, 'main'))}`}
    ${n || t.at || AIS.job ? '' : `<div class="chips scroll" data-keep="cot">${[['Shorter','Make it shorter'],['Fewer sets','Take off a few sets'],['More sets','Add a few sets'],['Other exercises','Give me other exercises']].map(([a, q]) => btn(m.who === 'app' ? 'loQ' : 'aiQ', tx(a), {q:tx(q)}, 'chip')).join('')}</div><p class="note">${tx`Or say what you want different.`}</p>`}`;
}
/* which cards went into the workout that is open is written in the workout itself. The cards are stored apart, so after being closed halfway they are put right by it */
const coSame = () => { const s = S.ses; let n = 0; AIS.talk.forEach(m => { const t = m.today, on = !!s?.got?.includes(m.at); if (!t || !s) return; if (on && !t.at) { t.at = s.at; t.in = n = 1; } else if (!on && t.in && t.at === s.at) { delete t.at; delete t.in; n = 1; } }); if (n) aiSave(); };
function coGo(m) {
  const t = m.today, L = coOn(t), i = coDay(m), d = P().days[i], items = () => L.map(x => { mine(x.ex); return sesItem(it(x.ex, x.sets, x.lo, x.hi)); }); if (!L.length || t.at) return;
  const away = S.ui.away, own0 = S.custom, n0 = dayMoves.length; let back, told; t.at = S.ses ? S.ses.at : Date.now(); if (S.ses) t.in = 1; if (!aiSave()) { delete t.at; delete t.in; return toast(tx`Nothing was changed`, tx`This phone is out of room. Free some up, then try again.`); }
  if (m.ch?.length && !m.st) { const {rows} = aiTry(m); if (rows.length && rows.every(r => r.me && r.bare)) { aiDo(m); told = m.st === 'done'; } }   // what you said about yourself in the same breath. Only what wasn't told before: changing an answer takes its own tap
  if (S.ses) {   // the sets that are done stay where they are, and so does the rest that is running
    const s = S.ses, was = s.items.slice(), {cur, sel, last, own, day, pid, di, prog} = s, lastI = last && was[last.e], has = was.filter(aiHas), gone = has.filter(I => !I.sets.some(z => z.done || z.run) && !L.some(y => y.ex === I.ex)), keep = has.filter(I => !gone.includes(I)), warm0 = s.warm, got0 = s.got, sets0 = was.map(I => I.sets), lastZ = lastI?.sets[last.s], same = i >= 0 && pid === P().id && di === i, add = items().filter(x => !keep.some(I => I.ex === x.ex)).map(x => ({...x, add:1})), rest = restBack(), at = I => I && s.items.includes(I) && I.sets.includes(lastZ) ? {e:s.items.indexOf(I), s:I.sets.indexOf(lastZ)} : null;
    keep.forEach(I => { const x = L.find(y => y.ex === I.ex), did = I.sets.filter(z => z.done || z.run).length; let more = x ? x.sets - did : 0; I.sets = I.sets.filter(z => z.done || z.run || more-- > 0); const z = I.sets.at(-1); while (more-- > 0) I.sets.push({w:z.w, tw:z.tw ?? z.w, r:z.r, ...(z.t ? {t:z.t} : {}), x:0, done:0}); });   // as many sets as it says now, never fewer than are done
    if (gone.length) s.warm = [...(warm0 || []), ...gone.flatMap(I => I.warm.filter(z => z.done).map(z => ({ex:I.ex, w:z.w, r:z.r, done:1})))];   // only warmed up for: that stays in the log, the exercise goes
    s.items = [...keep, ...add]; if (!same) Object.assign(s, {day:keep.length ? T(say(day) + ' + ' + t.n) : d ? d.name : t.n, pid:d && !keep.length ? P().id : '', di:keep.length ? -1 : i, prog:d && !keep.length ? P().name : ''}); s.last = at(lastI); s.own = 1; s.got = [...(got0 || []), m.at]; s.sel = null; s.cur = Math.max(0, s.items.findIndex(I => I.sets.some(z => !z.done))); if (last && !s.last) S.restEnd = 0;
    back = () => { if (S.ses !== s) return; const more = s.items.filter(I => !was.includes(I) && aiHas(I)); was.forEach((I, k) => { I.sets = [...sets0[k], ...I.sets.filter(z => z.done && !sets0[k].includes(z))]; }); s.items = [...was, ...more]; if (warm0) s.warm = warm0; else delete s.warm; Object.assign(s, {day, pid, di, prog}); daySince(s, n0); s.last = at(lastI) || s.last; s.own = own; s.sel = sel; s.cur = clamp(cur, 0, s.items.length - 1); rest(); if (!more.length) { delete t.at; delete t.in; if (got0) s.got = got0; else delete s.got; } }; undoable(tx`In this workout now`, () => {
      if (S.ses !== s) return; const now = {...s}, sets = s.items.map(I => [I, I.sets]), end = S.restEnd, {at:a0, in:in0} = t, ok0 = lsOK; back(); save(); if (lsOK) return void aiSave();   // kept with the workout, that is what counts: coSame puts the card right if this one can't be stored
      Object.keys(s).forEach(k => { if (!(k in now)) delete s[k]; }); Object.assign(s, now); sets.forEach(([I, z]) => { I.sets = z; }); S.restEnd = end; t.at = a0; t.in = in0; lsOK = ok0; return 'full';
    });
  } else {
    const demo = S.ui.demo; noUndo(); realNow();
    S.ses = {prog:d ? P().name : '', pid:d ? P().id : '', di:i, day:d ? d.name : t.n, at:t.at, cur:0, sel:null, last:null, note:'', own:1, demo:demo ? 1 : 0, items:items()}; back = () => { S.ses = null; delete t.at; };
  }
  S.ui.away = 0; S.ui.page = ''; sheetFn = null; save();
  if (!lsOK) { back(); if (told) aiBack(m); noUndo(); S.custom = own0; S.ui.away = away; dirtyRec(); S.ui.page = 'ai'; aiSave(); return toast(tx`Nothing was changed`, tx`This phone is out of room. Free some up, then try again.`); }   // it couldn't be stored: all of it is taken back
  aiSave(); feel('done'); toTop();
}

/* ---------- exercises it talks about, and what it has to know first ---------- */
const coShow = (m, n) => !m.show ? '' : `<h3>${tx`Exercises to look at`}</h3>${group(m.show.map(x => btn('coHow', `${movePic(x.n)}<span class="tx"><b>${esc(say(x.n))}</b><small>${esc(x.why || exLine(EX(x.n)))}</small></span>${ic('chev')}`, {n:x.n}, 'rw lx')).join(''), 'exs')}${n || m.today || AIS.job || !m.show.some(x => coCan(x.n)) ? '' : btn(m.who === 'app' ? 'loMake' : 'aiQ', tx`Make a workout of these`, {n, q:tx`Make a workout for today with the exercises you just showed`}, 'ghost wide')}`;
const coKeys = (L, n) => L.map(k => `<h3>${tx(CON[k])}</h3><div class="chips wrap">${Object.keys(COO[k]).map(v => btn('coPick', coSay(k, v), {k, v, n}, 'chip' + (coMe(k) === v ? ' on' : ''))).join('')}</div>`).join('');
const coAsk = (m, n) => !m.ask || n || AIS.job ? '' : `<div class="coa">${coKeys(m.ask, n)}${btn('coSkip', tx`Plan it now`, {n}, 'chip')}</div>`;
const coSel = k => { const v = coMe(k), L = Object.keys(COO[k]); return `<label class="rw opk"><span class="sp">${tx(CON[k])}</span><span class="pk"><span>${esc(coSay(k, v))}${ic('down2')}</span><select id="i-co${k}" data-c="coMe" data-k="${k}" aria-label="${tx(CON[k])}">${[['', tx`Not told`], ...(v && !L.includes(v) ? [...L, v] : L).map(x => [x, coSay(k, x)])].map(([x, t]) => `<option value="${esc(x)}"${x === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></span></label>`; };
const coTxt = (k, ph) => `<label class="rw opk"><span class="sp">${tx(CON[k])}</span><input id="i-co${k}" data-c="coMe" data-k="${k}" maxlength="200" autocomplete="off" value="${esc(coMe(k))}" placeholder="${esc(ph)}"></label>`;
const coCard = () => `<h2>${tx`About me`}</h2>${group(Object.keys(COO).map(coSel).join('') + coTxt('equipment', tx`Gym, dumbbells at home…`) + coTxt('limits', tx`Left shoulder, lower back…`), 'com')}<p class="note">${tx`It plans your workouts by this. Say it in a question, or fill it in here.`}</p>`;
/* the big muscle that has waited longest */
const coNext = () => [['chest',['Chest']],['back',['Back']],['legs',['Quads','Hamstrings']],['shoulders',['Shoulders']]].map(([n, M]) => [n, M.map(lastTrained).sort().at(-1) || '']).sort((a, b) => a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0)[0][0];
const coQs = () => [tx`I want to train ${tx(coNext())} today`, tx`What is best to train today?`, tx`Which exercises are good for the upper chest?`];
const coTrain = q => coParts(q).length > 0 || /练|训练|计划|\b(work ?out|train|plan)/i.test(q);

/* ---------- with the AI app you already have: the question goes over by copy and paste, and so does the answer ----------
   No key, nothing through us, and nobody's sign-in is touched: you use your own app yourself. The addresses open the app when it is on the phone (looked up in what each company publishes for iPhones, 2026-12-23), and its page when it isn't. */
const HAND = {chatgpt:['ChatGPT','https://chatgpt.com/#native'], claude:['Claude','https://claude.ai/new'], doubao:['Doubao','https://www.doubao.com/chat/'], deepseek:['DeepSeek','https://chat.deepseek.com/'], qwen:['Qwen','https://www.qianwen.com/'], kimi:['Kimi','https://www.kimi.com/'], gemini:['Gemini','https://gemini.google.com/app'], grok:['Grok','https://grok.com/']};
const handN = (k = AIS.hand) => tx(HAND[k]?.[0] || 'ChatGPT'), handIds = () => zh() ? ['doubao','deepseek','qwen','kimi','chatgpt','claude','gemini','grok'] : ['chatgpt','claude','gemini','grok','deepseek','qwen','kimi','doubao'];
const coText = m => AISYSTEM + '\n- Return only one JSON object, in one code block so that it can be copied with one tap, nothing before or after it. Leave out every list you have nothing for; only reply is always there. The JSON schema: ' + JSON.stringify(AISCHEMA) + '\n\n' + aiPrompt({lang:zh() ? 'zh' : 'en', ...aiBodyOf(m, 1)});
const coWay = m => { const L = m.txt || !coTrain(m.q) ? [] : ['goal','eating'].filter(k => m.need ? m.need.includes(k) : !coMe(k)); if (!m.need && !m.txt) m.need = L; const a = btn('coCopy', gap(m.sent ? tx`Copy again` : tx`Copy and open ${handN()}`), {}, m.sent ? 'ghost wide' : 'main'), b = btn('coPaste', tx`Paste the answer`, {}, m.sent ? 'main' : 'ghost wide');
  return `<div class="coa">${m.sent ? '' : coKeys(L, 0)}${m.txt?.length > 1 ? `<p class="note in">${paBusy(m)}</p>` : ''}<p>${tx`Paste it there and send it. It is a long text in English, that is how it should look. When the answer is done, copy all of it and come back.`}</p>${m.sent ? b + `<textarea id="i-cohand" rows="1" aria-label="${tx`Paste the answer`}" placeholder="${tx`Or hold here to paste`}"></textarea>` + a : a}<p class="note in">${tx`Your question goes with a summary of your training, your notes, food, measurements and what is under About me. It goes where you paste it, and stays in that app’s history.`}</p></div>`; };
const handSheet = () => `<h2>${tx`Which app?`}</h2><p class="note">${tx`Nothing to set up. Copy the question over, then paste the answer here.`}</p>${group(handIds().map(k => btn('coHand', `<span class="tx"><b>${tx(HAND[k][0])}</b></span>${AIS.hand === k ? ic('ok') : ''}`, {k}, 'rw')).join(''))}${AIS.hand ? btn('coDrop', tx`Stop using these apps`, {}, 'chip bad') : ''}`;
function coRead(t) {
  const m = AIS.talk[0]; t = String(t || '').trim(); if (AIS.job?.at !== m?.at || m.who !== 'hand') return; if (!t) return toast(tx`Nothing to paste yet`, tx`Copy the answer first`);
  const h = paHash(t), had = m.had; if (h === m.had) return toast(tx`That is the answer from before`, tx`Copy its answer, then come back`);
  if (/\nEND OF DATA\n/.test(t.replace(/\r/g, ''))) return toast(tx`That is the question`, tx`Copy its answer, then come back`);
  let r; try { r = ownRead(t); if (m.txt) { if (!t.includes('{')) throw 0; r.past ??= []; } else if (!t.includes('{') && coTrain(m.q) && !m.plain) { m.plain = 1; aiSave(); return toast(tx`The workout is missing from it`, tx`Copy the whole answer, the part in the box too`); } m.had = h; aiGot(r); } catch (e) { m.had = had; return toast(tx`Couldn’t read that answer`, tx`Copy all of it, or ask it to answer once more`); }
}
Object.assign(A, {
  coHow(x) { askSteps(); sheet(() => `<h2>${esc(say(x.n))}</h2>${howTo(x.n)}`); },
  coOff(x) { const t = AIS.talk[+x.n].today; t.off = t.off?.includes(x.x) ? t.off.filter(y => y !== x.x) : [...(t.off || []), x.x]; aiSave(); }, coGo(x) { coGo(AIS.talk[+x.n]); },
  coPick(x) { coPut(x.k, coMe(x.k) === x.v ? '' : x.v); feel('pick'); const m = AIS.talk[+x.n]; if (m.ask && !AIS.job && m.ask.every(coMe)) A.coSkip(x); },
  coSkip(x) { const m = AIS.talk[+x.n]; if (AIS.job) return; AIS.talk.splice(+x.n, 1); if (m.who === 'app') loAsk(m.q, {asked:1, ...(m.only ? {only:m.only} : {})}); else aiAsk(m.q, 0, m.day, {asked:1}); toTop(); },   // what the app itself was asked stays on this phone, also when an AI was connected since
  coHand(x) { AIS.hand = x.k; const m = AIS.talk[0]; if (!AIS.job) AIS.who = 'hand'; else if (m?.who === 'hand') { m.to = x.k; m.sent = 0; } aiSave(); if (S.ui.page === 'join') S.ui.page = 'ai'; if (S.ui.page === 'ai') toTop(); sheetFn = null; }, coHands() { sheet(handSheet); }, coDrop() { if (AIS.job && AIS.talk[0]?.who === 'hand') A.aiStop(); AIS.hand = ''; aiFix(); aiSave(); sheetFn = null; },
  coCopy() { const m = AIS.talk[0], url = HAND[AIS.hand][1]; coClip(coText(m)).then(() => { m.sent = 1; aiSave(); toast(tx`Copied`); draw(); ownShell({do:'open', url}) ?? window.open(url, '_blank', 'noopener'); }, () => toast(tx`Couldn’t copy it`, tx`Try once more.`)); },
  coPaste() { const now = () => [AIS.job?.at, AIS.talk[0]?.k, AIS.hand].join('/'), was = now(); Promise.resolve(ownShell({do:'paste'}) ?? navigator.clipboard.readText()).then(t => { if (now() === was) coRead(t); draw(); }, () => { toast(tx`It wasn’t allowed to paste`, tx`Hold the box under the button, then tap Paste`); $('#i-cohand')?.focus(); }); }
});
const coClip = async t => { const p = ownShell({do:'copy', text:t}); return p ?? navigator.clipboard.writeText(t); };
/* on top of the start screen: say what to train. It works with an AI and without one (plan.js) */
const joinCard = () => S.ses || AIS.job ? '' : btn('coSpeak', `<i class="gl">${ic('ai')}</i><span class="tx"><b>${tx`What do you want to train today?`}</b>${aiOn() ? '' : `<small>${tx`Say it or tap it, and the workout is ready`}</small>`}</span>${ic('chev')}`, {}, 'hcard rw');
A.coSpeak = () => { S.ui.page = 'ai'; toTop(); if (aiOn() && !AIS.job) focusNext = '#i-aiask'; };
C.coMe = (v, x) => coPut(x.k, v.trim());
addEventListener('paste', e => { if (e.target.id !== 'i-cohand') return; e.preventDefault(); const t = e.clipboardData?.getData('text/plain'); e.target.blur(); coRead(t); draw(); });
