/* The free AI: a few questions a day, paid by us, for friends who have the invitation. Only in the web version, and only once FREE_AT is filled in by web/build.mjs.
   A question goes to our own server (server/server.mjs), which passes it on to Claude. That server does the counting; what is kept here is only for showing it. Nothing is sent before you agreed.
   AIS.free: {key: what the server knows this phone by, left, of, reset: when there are new ones, closed: when it starts again after this month's money is gone, no: you stopped using it} */
const FREE_AT = 'https://zimaboard.tailbfb733.ts.net';
Object.assign(ZH, {
  'Ask an AI for free, {} times a day':'免费问 AI，每天 {} 次', 'No account and no key. It answers questions about your training and food, and plans your workouts.':'不用注册，也不用填密钥。训练和饮食都能问，也能帮你排训练。',
  'It is for friends. Copy the invitation from the group chat, then tap here.':'给朋友用的。先复制群里的邀请，再点下面。', 'Paste the invitation':'粘贴邀请', 'Or hold here to paste the invitation':'或者长按这里粘贴邀请', 'Agree and start':'同意并开始用', 'One moment…':'请稍等…',
  'When you ask, this goes to our server, which passes it on to Claude, an AI by Anthropic in the US: your question, the screenshots of a plan you choose, old notes you paste, the last few answers, your plan, workouts and notes, what you ate, your weight and measurements, what is under About me, and the app’s settings.':'你提问时，这些内容会先发到我们的服务器，再转给美国 Anthropic 公司的 AI「Claude」来回答：你的问题、你选的计划截图、贴上来的旧记录、最近几次问答、训练计划、训练记录和备注、吃了什么、体重和围度、「我的情况」，还有应用设置。',
  'Our server doesn’t store any of it, only when this phone asked, how many times, and what it cost. Anthropic doesn’t train its models on it and normally deletes it within 30 days.':'我们的服务器不存这些内容，只记这台手机什么时候用过、问了几次、花了多少钱。Anthropic 不拿它训练模型，一般 30 天内删掉。',
  'It doesn’t work in mainland China, Hong Kong and other places where Claude isn’t offered. There you can plan a workout without AI, or connect an AI of your own.':'人在中国大陆、香港和其他不能用 Claude 的地方，暂时用不了。在那里可以不用 AI 排训练，或者接上自己的 AI。',
  'The free AI doesn’t work where you are now. You can plan a workout without AI, or connect an AI of your own.':'你现在所在的地方用不了免费 AI。可以不用 AI 排训练，或者接上自己的 AI。',
  'Once it is over, say so, for example “my chest no longer hurts”.':'好了就说一声，比如「胸口不疼了」。',
  'An AI makes mistakes, so check what it says before you rely on it. If you feel unwell, see a doctor first.':'AI 会答错，重要的事自己再核实一遍。身体不舒服，先去看医生。',
  'Using the icon on your Home Screen? Copy the invitation, open the icon, and paste it on the assistant’s page there.':'平时用主屏幕的图标？复制邀请，打开图标，到那边的助手页粘贴。', 'Copy the invitation':'复制邀请',
  'You can ask now':'可以问了', '{} questions a day':'每天 {} 次', 'Added':'已加上', 'Choose it at “Answered by”.':'在「回答的 AI」那里选它。', ', {} left today':'，今天还剩 {} 次',
  'No invitation found':'没找到邀请', 'Copy the whole message from the group chat, then try again.':'把群里那条消息整条复制下来，再试一次。',
  'This invitation no longer works. Get the new one from the group chat.':'这个邀请已经换掉了，去群里拿新的。', 'All places are taken. Tell the person who invited you.':'名额满了，跟发邀请的人说一声。', 'Too many phones joined from this network today. Try again tomorrow, or on another network.':'这个网络今天加入的手机太多了。明天再试，或者换个网络。', 'Can’t reach the free AI. Check the connection and try again.':'连不上免费 AI，看看网络再试一次。', 'This phone is out of room. Free some up, then try again.':'手机存满了，腾出一点空间再试。',
  'You have used today’s free questions. There are new ones {}.':'今天的免费次数用完了，{}又有。', 'The free questions of this month are used up for everybody. They are back {}.':'这个月大家的免费次数用完了，{}再开。', 'tomorrow':'明天', 'at {}':'{} ', 'on {}':'{}', 'You can still plan a workout here without AI. To ask more now, connect an AI of your own below.':'不用 AI，也能在这里排训练。想接着问，可以在下面接上自己的 AI。',
  'The answer didn’t get here. Try again within ten minutes and it doesn’t count twice.':'没收到回答。十分钟内再试一次，不会多算次数。', 'It couldn’t answer this time, and this one didn’t count.':'这次没答上来，不算次数。', 'The free AI is closed for the moment.':'免费 AI 暂时停用了。', 'That is too much to send in one go. Ask it in smaller parts.':'一次发的内容太多了，分成几次问。', 'It is still busy with your last question. Try again in a moment.':'它还在答上一个问题，等一下再试。', 'You need the new invitation from the group chat.':'邀请换过了，要用群里新的那个。',
  'Stop using the free AI':'不再用免费 AI', 'Stopped. Nothing is sent to it any more.':'已停用，不会再发内容给它。'
});
const FINV = 'workout-invite', freeCode = t => (String(t).match(/#i=([a-z0-9]{12})(?![a-z0-9])/i) || String(t).trim().match(/^([a-z0-9]{12})$/i))?.[1].toLowerCase() || '', freeHas = () => { try { return localStorage.getItem(FINV) || ''; } catch (e) { return ''; } };
const FR = {busy:0, bad:'', box:0, at:0}, freeOn = () => !!FREE_AT && !!AIS.free?.key && !AIS.free.no;
/* what is left now: the day may have changed since the server said it */
const freeNow = () => { const f = AIS.free, t = Date.now(); return !freeOn() ? {} : {left:t >= f.reset ? f.of : f.left, closed:f.closed > t ? f.closed : 0}; }, freeOk = () => { const {left, closed} = freeNow(); return left > 0 && !closed; };
const freeTake = j => { if (!AIS.free || !Number.isInteger(j?.left)) return; const {left, of, reset, closed} = j; Object.assign(AIS.free, {left, of, reset, closed}); FR.at = Date.now(); };
async function freeCall(path, body, signal = AbortSignal.timeout(20000), key = AIS.free?.key) {
  let r; try { r = await fetch(FREE_AT + '/' + path, {method:body ? 'POST' : 'GET', body:body && JSON.stringify(body), headers:{...(key ? {authorization:'Bearer ' + key} : {}), ...(body ? {'content-type':'application/json'} : {})}, credentials:'omit', referrerPolicy:'no-referrer', redirect:'error', cache:'no-store', signal}); } catch (e) { throw 'off'; }
  const j = await r.json().catch(() => { throw 'off'; }); if (key && key === AIS.free?.key) freeTake(j); if (!r.ok) throw j.why || 'failed'; return j;
}
/* the invitation was changed for everybody: this phone needs the new one */
const freeGone = () => { delete AIS.free; FR.bad = 'key'; aiFix(); aiSave(); redrawLater(); };
/* the same number goes with the same question, so asking again after the connection was lost gets the answer that is waiting. Several times by itself: a locked phone cuts it off */
async function freeAsk(m, body) {
  const no = freeStop(m); if (no?.now) return {reply:no.say, today:null, plan:null, show:[], ask:[], changes:[], eaten:[], past:[]};
  const n = String(m.at), stop = wGoing[n] = new AbortController(), {lang, talk, shot} = body, hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  /* pictures get their number from what is in them: chosen again after the page was closed, the answer that is waiting comes back and isn't counted twice */
  m.nid ||= hex(shot ? new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(shot)))).slice(0, 12) : crypto.getRandomValues(new Uint8Array(12))); aiSave(); const pause = ms => new Promise(r => setTimeout(r, ms)); let late = 0; const end = setTimeout(() => { late = 1; stop.abort(); }, 3e5);
  let {data} = body; if (!shot && !m.txt && new TextEncoder().encode(aiPrompt({lang, data, talk})).length > 140000) data = aiBodyOf(m, 1).data;   // years of long notes: four weeks instead of twelve
  try {
    for (let i = 0, wait = 0; ;) try { const id = `${m.nid}-${m.k || 0}-${m.txt?.length || 0}`, j = await freeCall(shot ? 'shot' : 'ask', shot ? {id, lang, shot} : {id, lang, data, talk}, stop.signal); return shot ? j.answer : freeCare(m, j.answer); }
    catch (e) { const over = () => { if (stop.signal.aborted) throw late ? 'off' : 'stop'; }; over(); if (e === 'busy' ? wait++ > 25 : e !== 'off' || i++ > 3) throw e; await pause(e === 'busy' ? 4000 : 1500 * i); while (document.hidden && !stop.signal.aborted) await pause(500); over(); }
  } catch (e) { if (e === 'key') freeGone(); throw e; } finally { clearTimeout(end); if (stop.signal.aborted) FR.at = 0; if (wGoing[n] === stop) delete wGoing[n]; }
}
/* chest pain, dizziness and the like: the doctor comes first, and it isn't even asked. For the rest of the day no workout comes with an answer, until you say that this is over: a shoulder that is fine again says nothing about the chest. The same words as when the app plans by itself (plan.js) */
const FPART = [/胸|心|喘|呼吸|chest|heart|breath|palpit/i, /头|晕|昏|眼前|head|dizz|faint|pass(ed|ing)? out/i, /肩|shoulder/i, /膝|knee/i, /腰|背|back|spine/i, /腿|脚|踝|leg|foot|feet|ankle/i, /髋|胯|hip/i, /肘|腕|手|臂|elbow|wrist|hand|arm/i, /颈|脖|neck/i];
const freeWell = (q, was) => q.split(/[，,。.;；！!？?\n]/).some((c, i, L) => { if (loClear(c) === c) return false; const of = t => FPART.filter(r => r.test(t || '')), p = of(c), w = p.length ? p : of(L[i - 1]); return !w.length || w.some(r => r.test(was)); });
const freeStop = m => {   // what to say, and whether it is about this very question
  if (m.txt) return null; const no = tx`Don’t train with this today. See a doctor first.`, bad = coMe('limits') || ''; if (LOSTOP.test(loClear(m.q))) return {now:1, who:m.who, say:no};
  const L = AIS.talk.slice(AIS.talk.indexOf(m) + 1).filter(t => !t.txt && !t.auto && ymd(new Date(t.at)) === today()), i = L.findIndex(t => LOSTOP.test(loClear(t.q)));
  if (i >= 0 && ![m, ...L.slice(0, i)].some(t => freeWell(t.q, L[i].q))) return {who:L[i].who, say:no + '\n' + tx`Once it is over, say so, for example “my chest no longer hurts”.`};
  return LOSTOP.test(loClear(bad)) ? {say:tx`Under “Go easy on” it says “${bad}”. Ask a doctor first whether you can train. Once it is over, change it there.`} : null;
};
const freeCare = (m, r) => { const s = freeStop(m), has = x => Array.isArray(x) && x.length > 0; return !s ? r : {...r, reply:has(r.today?.items) || has(r.plan?.days) || has(r.show) || has(r.changes) ? s.say : s.say + '\n' + r.reply, today:null, plan:null, show:[], ask:[], changes:[]}; };
/* none left, so the app plans by itself: what was told to the free AI today still counts */
{ const own = loAsk; loAsk = (q, more) => { const s = FREE_AT && freeStop({q}); if (!s || s.now || s.who !== 'free') return own(q, more); AIS.talk = [{q, auto:0, at:Date.now(), who:'app', st:'', text:s.say, stop:1, ch:[], pid:P().id, unit:S.unit, len:S.len, days:[], seen:1}, ...AIS.talk].slice(0, 30); aiSave(); }; }
const freeWhen = t => { const d = new Date(t), day = ymd(d), next = new Date(); next.setDate(next.getDate() + 1); const h = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); return day === today() ? tx`at ${h}` : day === ymd(next) && h === '0:00' ? tx`tomorrow` : tx`on ${dShort(day) + (h === '0:00' ? '' : ' ' + h)}`; };
const freeSay = why => ({region:tx`The free AI doesn’t work where you are now. You can plan a workout without AI, or connect an AI of your own.`, invite:tx`This invitation no longer works. Get the new one from the group chat.`, key:tx`You need the new invitation from the group chat.`, seats:tx`All places are taken. Tell the person who invited you.`, net:tx`Too many phones joined from this network today. Try again tomorrow, or on another network.`, unsaved:tx`This phone is out of room. Free some up, then try again.`, none:tx`No invitation found` + (zh() ? '。' : '. ') + tx`Copy the whole message from the group chat, then try again.`}[why] || tx`Can’t reach the free AI. Check the connection and try again.`);
const freeWhat = () => `<p class="note">${tx`When you ask, this goes to our server, which passes it on to Claude, an AI by Anthropic in the US: your question, the screenshots of a plan you choose, old notes you paste, the last few answers, your plan, workouts and notes, what you ate, your weight and measurements, what is under About me, and the app’s settings.`}</p><p class="note">${tx`Our server doesn’t store any of it, only when this phone asked, how many times, and what it cost. Anthropic doesn’t train its models on it and normally deletes it within 30 days.`}</p><p class="note">${tx`It doesn’t work in mainland China, Hong Kong and other places where Claude isn’t offered. There you can plan a workout without AI, or connect an AI of your own.`}</p><p class="note">${tx`An AI makes mistakes, so check what it says before you rely on it. If you feel unwell, see a doctor first.`} ${privA(' style="color:var(--tool,var(--ink));font-weight:550;text-decoration:none"')}</p>`;
Object.assign(WEB, {
  free:() => freeOn(), freeOk, freeAsk, freeOut:() => freeOn() && AIS.who === 'free' && !freeOk(),
  freeHeld:m => m.who === 'free' && freeOn() && !!m.nid && ['off','cut'].includes(m.bad) && Date.now() - m.at < 6e5,   // its answer may still be waiting, also when none are left
  freeLeft:() => tx`, ${freeNow().left} left today`,
  freeBad:why => ({region:tx`The free AI doesn’t work where you are now. You can plan a workout without AI, or connect an AI of your own.`, off:tx`The answer didn’t get here. Try again within ten minutes and it doesn’t count twice.`, cut:tx`The answer didn’t get here. Try again within ten minutes and it doesn’t count twice.`, shut:tx`The free AI is closed for the moment.`, long:tx`That is too much to send in one go. Ask it in smaller parts.`, busy:tx`It is still busy with your last question. Try again in a moment.`, key:tx`You need the new invitation from the group chat.`, day:WEB.freeOver(1), month:WEB.freeOver(1)}[why] || tx`It couldn’t answer this time, and this one didn’t count.`),
  /* none left: said on top, and the page goes on without AI (plan.js) */
  freeOver(only) { if (!only && !WEB.freeOut()) return ''; const {closed} = freeNow(), t = closed ? tx`The free questions of this month are used up for everybody. They are back ${freeWhen(closed)}.` : tx`You have used today’s free questions. There are new ones ${freeWhen(AIS.free?.reset || Date.now())}.`; return only ? t : `<section class="hcard frover" role="status"><p><b>${t}</b></p><p>${tx`You can still plan a workout here without AI. To ask more now, connect an AI of your own below.`}</p></section>`; },
  freeCard() {
    if (!FREE_AT || freeOn()) return ''; const code = freeHas() || AIS.free?.no, look = S.ui.page === 'join' ? 'ghost wide' : 'main wide', bad = FR.bad ? `<p class="ownbad" role="alert">${freeSay(FR.bad)}</p>` : '';
    return `<section class="hcard joinc frc"><h2>${ic('ai')}<span>${tx`Ask an AI for free, ${3} times a day`}</span></h2><p>${tx`No account and no key. It answers questions about your training and food, and plans your workouts.`}</p>${code ? `${freeWhat()}${bad}${dis(FR.busy, btn('freeGo', FR.busy ? tx`One moment…` : tx`Agree and start`, {}, look))}${isPhone && !onHome() && freeHas() ? `<p class="note">${tx`Using the icon on your Home Screen? Copy the invitation, open the icon, and paste it on the assistant’s page there.`}</p>${btn('freeCopy', tx`Copy the invitation`, {}, 'ghost wide')}` : ''}`
      : `<p>${tx`It is for friends. Copy the invitation from the group chat, then tap here.`}</p>${bad}${btn('freePaste', tx`Paste the invitation`, {}, look)}${FR.box ? `<input id="i-invite" style="margin-top:10px" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="${tx`Or hold here to paste the invitation`}" aria-label="${tx`Or hold here to paste the invitation`}">` : ''}`}</section>`;
  },
  /* a plan from the AI (workout-app/lay.js): agreeing happens on that page, and the question goes right after */
  layAsk:() => !!FREE_AT && !freeOn() && !!freeHas() && !AIS.free?.no, layStop:() => FREE_AT ? freeStop({q:''})?.say || '' : '', layDone:() => { localStorage.removeItem(FGO); },
  layAgree:() => `${freeWhat()}${FR.bad ? `<p class="ownbad" role="alert">${freeSay(FR.bad)}</p>` : ''}${dis(FR.busy, btn('freeGo', FR.busy ? tx`One moment…` : tx`Agree, and let AI make it`, {lay:1}, 'huge'))}`,
  freeRow:() => freeOn() ? btn('freePage', `<span class="tx"><b>${tx`Free AI`}</b><small>${tx`${AIS.free.of} questions a day`}</small></span>${ic('chev')}`, {}, 'rw') : '',
  freeNote:() => freeWhat()
});
pages.free = () => `${head(tx`Free AI`).replace('data-p=""', 'data-p="ai"')}${freeWhat()}${btn('freeDrop', tx`Stop using the free AI`, {}, 'chip bad')}`;
const freeGot = t => { const c = freeCode(t); FR.bad = c ? '' : 'none'; if (c) { localStorage.setItem(FINV, c); FR.box = 0; } else FR.box = 1; draw(); };
Object.assign(A, {
  freePaste() { navigator.clipboard?.readText ? navigator.clipboard.readText().then(freeGot, () => { FR.box = 1; draw(); $('#i-invite')?.focus(); }) : FR.box = 1; },
  freeCopy() { navigator.clipboard.writeText(location.origin + location.pathname + '#i=' + freeHas()).then(() => toast(tx`Copied`), () => toast(tx`Couldn’t copy it`)); },
  async freeGo(x) {
    if (FR.busy) return; FR.bad = ''; const on = () => { if (x?.lay) { AIS.who = 'free'; aiSave(); return layAsk(layQ(LY ||= layNew())); } const other = AIS.who && AIS.who !== 'free' && aiAll().includes(AIS.who); if (!other) AIS.who = 'free'; feel('done'); other ? toast(tx`Added`, tx`Choose it at “Answered by”.`) : toast(tx`You can ask now`, tx`${AIS.free.of} questions a day`); S.ui.page = 'ai'; toTop(); };
    if (AIS.free?.no) { delete AIS.free.no; on(); aiSave(); return; }   // agreed again: the same phone, and what it has left today
    FR.busy = 1; draw(); try { const {key, ...j} = await freeCall('enter', {invite:freeHas(), tz:-new Date().getTimezoneOffset()}, undefined, ''); AIS.free = {key}; freeTake(j); if (!aiSave()) { delete AIS.free; throw 'unsaved'; } localStorage.removeItem(FINV); on(); aiSave(); } catch (e) { FR.bad = typeof e === 'string' ? e : 'off'; if (e === 'invite') localStorage.removeItem(FINV); }
    FR.busy = 0; draw();
  },
  freePage() { S.ui.page = 'free'; toTop(); }, freeDrop() { AIS.free.no = 1; if (!aiSave()) { delete AIS.free.no; toast(tx`Nothing was changed`, tx`This phone is out of room. Free some up, then try again.`); return; } if (AIS.job && AIS.talk[0]?.who === 'free') A.aiStop(); aiFix(); aiSave(); S.ui.page = 'ai'; toTop(); toast(tx`Stopped. Nothing is sent to it any more.`); }
});
addEventListener('paste', e => { if (e.target.id !== 'i-invite') return; e.preventDefault(); const t = e.clipboardData?.getData('text/plain'); e.target.blur(); freeGot(t); }); addEventListener('input', e => { if (e.target.id === 'i-invite' && freeCode(e.target.value)) { const t = e.target.value; e.target.blur(); freeGot(t); } });
{ const p = A.paste; A.paste = x => { if (!WEB.freeOut()) return p(x); sheetFn = null; S.ui.page = 'ai'; toTop(); }; }   // nothing left to read the notes with: the page says so
/* the link in the group chat ends in #i= and the invitation. It is out of the address right away. Whoever hasn't agreed yet is taken to "Agree and start", once: now, when the introduction ends, or the next time the app opens after a workout.
   With an AI of your own the assistant's page doesn't offer the free one, so it is the page to connect one */
const FGO = 'workout-invite-go', freeOpen = () => { if (!FREE_AT || !freeHas() || !localStorage.getItem(FGO) || S.ui.hi || S.ses) return false; localStorage.removeItem(FGO); if (freeOn() || AIS.free?.no) return false; sheetFn = null; S.ui.page = aiOn() ? 'join' : 'ai'; toTop(); FR.see = 1; return true; };
const freeLink = () => { const c = FREE_AT && freeCode(location.hash); if (c) { try { localStorage.setItem(FINV, c); localStorage.setItem(FGO, 1); } catch (e) {} history.replaceState(null, '', location.pathname + location.search); } const go = () => { if (gone) return; if (!held || !booted) return setTimeout(go, 100); if (freeOpen()) draw(); if (freeOn()) localStorage.removeItem(FINV); }; if (freeHas()) go(); };
freeLink(); addEventListener('hashchange', freeLink);
{ const d = draw; let hi = 0; draw = () => { if (hi && !S.ui.hi) freeOpen(); hi = S.ui.hi; d(); }; }   // the introduction has just ended
/* the page is open and what it says may be old: ask the server */
const freeSeek = () => { if (!freeOn() || document.hidden || !held || AIS.job || S.ui.page !== 'ai' || AIS.who !== 'free' || Date.now() - FR.at < 3e5) return; FR.at = Date.now(); freeCall('me').then(() => { aiSave(); redrawLater(); }, e => { if (e === 'key') freeGone(); }); };
{ const r = render; render = () => { r(); if (FR.see) { FR.see = 0; const y = $('.frc').getBoundingClientRect().bottom + 16 - innerHeight; if (y > 0) scrollBy(0, y); } freeSeek(); }; }   // see: just taken there. On a small screen the button is further down
