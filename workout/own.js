/* Your own key for an AI. The iPhone asks the company you chose directly (ios/Own.swift): nothing passes through us, and the key stays in the phone's keychain, where this page cannot read it back.
   at: the addresses to try, home market first; a key only works at one of them, so nobody has to know which. m: models, the suggested one first (per address when they differ).
   eye: the one that can look at pictures, when not all of them can. way: how it is asked and how strictly it can be held to the shape of the answer. use: its terms let it learn from what you send (2: only without paying). Checked against each company's own pages on 2026-12-23. */
const ownShell = v => window.webkit?.messageHandlers?.own?.postMessage(v);   // a promise in the iPhone app, nothing anywhere else
const noThink = {thinking:{type:'disabled'}};
const OWN = {
  deepseek:{n:'DeepSeek', at:['https://api.deepseek.com'], m:['deepseek-flash','deepseek-v4-pro'], eye:'deepseek-flash', way:'object', x:noThink, use:1, get:'https://platform.deepseek.com/api_keys'},
  qwen:{n:'Qwen', at:['https://dashscope.aliyuncs.com/compatible-mode/v1','https://dashscope-intl.aliyuncs.com/compatible-mode/v1'], m:['qwen3.7-plus'], way:'schema', x:{enable_thinking:false}, get:['https://bailian.console.aliyun.com/cn-beijing/model/settings/api-key','https://modelstudio.console.alibabacloud.com/ap-southeast-1/settings/api-key']},
  doubao:{n:'Doubao', at:['https://ark.cn-beijing.volces.com/api/v3','https://ark.ap-southeast.bytepluses.com/api/v3'], m:[['doubao-seed-2-2-turbo-261215','doubao-seed-2-1-lite-260915'],['dola-seed-2-1-turbo-260628']], way:'schema', x:noThink, get:'https://ark.volcengine.com/region:cn-beijing/apiKey'},
  kimi:{n:'Kimi', at:['https://api.moonshot.cn/v1','https://api.moonshot.ai/v1'], m:['kimi-k3.1-pro','kimi-k3.1-pro-highspeed'], way:'schema', x:{reasoning_effort:'low'}, use:1, get:['https://platform.kimi.com/console/api-keys','https://platform.kimi.ai/console/api-keys']},
  glm:{n:'GLM', at:['https://open.bigmodel.cn/api/paas/v4','https://api.z.ai/api/paas/v4'], m:['glm-5.4','glm-5.3-flash'], way:'object', x:{reasoning_effort:'low'}, get:['https://bigmodel.cn/usercenter/proj-mgmt/apikeys','https://z.ai/manage-apikey/apikey-list']},
  minimax:{n:'MiniMax', at:['https://api.minimaxi.com/v1','https://api.minimax.io/v1'], m:['MiniMax-M4','MiniMax-M3.1-Flash'], way:'plain', x:{reasoning_effort:'low'}, use:1, get:['https://platform.minimaxi.com/user-center/basic-information/interface-key','https://platform.minimax.io/user-center/basic-information/interface-key']},
  openai:{n:'OpenAI', at:['https://api.openai.com/v1'], m:['gpt-6.2-sol','gpt-6.1-terra'], way:'schema', x:{reasoning_effort:'low'}, get:'https://platform.openai.com/settings/organization/api-keys'},
  claude:{n:'Claude', at:['https://api.anthropic.com/v1'], m:['claude-sonnet-5-6','claude-haiku-5-5'], way:'claude', more:{'anthropic-version':'2026-10-21'}, get:'https://platform.claude.com/keys/api-keys'},
  gemini:{n:'Gemini', at:['https://generativelanguage.googleapis.com/v1beta/openai'], m:['gemini-helium','gemini-4-neon'], way:'schema', x:{reasoning_effort:'low'}, use:2, get:'https://aistudio.google.com/apikey'},
  grok:{n:'Grok', at:['https://api.grok.com/v1'], m:['grok-4.7','grok-4.3'], way:'grok', get:'https://console.x.ai/team/default/api-keys'},
  router:{n:'OpenRouter', at:['https://openrouter.ai/api/v1'], m:['~openai/gpt-terra-latest','~anthropic/claude-haiku-latest','~google/gemini-flash-latest','~deepseek/deepseek-flash-latest','qwen/qwen3.8-flash','~moonshotai/kimi-latest','~z-ai/glm-flash-latest','~x-ai/grok-latest','openrouter/free'], way:'both', x:{reasoning:{effort:'low'}}, use:2, get:'https://openrouter.ai/settings/keys', login:1},   // one account for all of them. You sign in there and it makes the key itself: nothing to look up or type
  custom:{n:'Custom', at:[], m:[], way:'plain'}
};
Object.assign(ZH, {
  'Qwen':'通义千问', 'Doubao':'豆包', 'Custom':'自定', 'this company':'这家服务商',
    'Company':'服务商', 'Model':'模型', 'Key':'密钥', 'Paste the key here':'把密钥粘贴到这里', 'Saved on this phone':'已存在这台手机里', 'Get a key from {}':'去{}申请密钥', 'Suggested':'推荐', 'All models':'全部模型', 'Another model…':'填别的模型…', 'Model name':'模型名', 'Address':'接口地址',
  'Check and connect':'检查并连接', 'Checking…':'正在检查…', 'Delete this key':'删除这个密钥', 'Key deleted':'密钥已删除', 'My AI':'我的 AI', 'Add another':'再接一家', 'Answered by':'回答的 AI',
  'By signing in or connecting, you agree that when you ask, and after each workout, your plan, workouts, what you ate, measurements and the app’s settings are sent from this phone straight to {}. Nothing goes through us. {} charges your account there for what you use.':'点登录或连接，就表示你同意：提问时和每次练完后，训练计划、训练记录、吃了什么、体重、围度和应用设置会从这台手机直接发给{}，不经过我们。用了多少，由{}从你在那边的账户里扣。',
  'The key is encrypted on this phone. We can’t see it, and it isn’t in backups.':'密钥加密存在这台手机里，我们看不到，备份文件里也没有。', 'Look at each workout when I finish. It uses a little of your balance.':'每次练完自动分析，会用掉一点余额',
  '{} may use what you send to improve its models.':'{}可能会用这些内容改进它的模型。', 'On its free allowance, {} may use what you send to improve its products.':'如果用的是免费额度，{}可能会用这些内容改进它的产品。',
  'Fill in the key first':'先填密钥', 'Fill in the address and model first':'先填接口地址和模型名', 'The address starts with https://':'接口地址要以 https:// 开头',
  '{} doesn’t accept this key.':'{}不认这个密钥。', 'Copy it again in full, or make a new one.':'重新完整复制一次，或者新建一个。', 'Your {} account is out of credit.':'{}账户里没有余额了。', 'Top up there, then try again.':'去那边充值后再试。', '{} doesn’t have this model, or it isn’t switched on in your account.':'{}没有这个模型，或者你的账户还没开通它。', 'Choose another model, or switch it on there.':'换一个模型，或者去那边开通。', 'Can’t reach {}.':'连不上{}。', 'Check the phone’s connection.':'看看手机有没有网络。', '{} isn’t available where you are.':'你所在的地区用不了{}。', 'Choose another company.':'换一家服务商试试。', '{} has had too many questions for now.':'提问太频繁，{}暂时不回答了。', 'Wait a little, then try again.':'过一会儿再试。', 'Couldn’t save the key on this phone.':'这台手机没能存下密钥。', 'Try once more.':'再试一次。', 'AI settings':'AI 设置',
  'Workout':'健身记录', 'Sign in once':'登录一次就能用', 'Connect an AI':'连接 AI', 'Say it, and it plans your workout or logs what you ate. You see everything first, and nothing is saved until you tap.':'说一句，就能排训练、记饮食。都会先给你看，你点了才算。', 'Whose AI do you want?':'想用哪家的 AI？', 'Connecting…':'正在连接…', 'Sign in with OpenRouter':'登录 OpenRouter', 'One OpenRouter account works with all of them. No account yet? Sign up there. It is separate: it doesn’t use a ChatGPT or Claude subscription.':'一个 OpenRouter 账户，这几家都能用，没有就当场注册。它是单独的账户，用不到你的 ChatGPT 或 Claude 会员。', 'Without credit you get a free model with a daily limit. With credit you can use all of these and switch any time.':'不充值只能用免费模型，每天次数有限；充值后这几家都能用，随时能换。', 'Other ways':'其他方式', 'Use my own key':'填自己的密钥', 'DeepSeek, Qwen, OpenAI, Claude and others':'DeepSeek、通义千问、OpenAI、Claude 等', 'Add credit at {}':'去{}充值', 'Sign in, no key to look up':'直接登录，不用找密钥', 'It passes them on to the maker of the model you choose. Makers of free models may learn from them.':'它会再转给你选的那个模型的公司。免费模型的公司可能会拿这些内容去改进模型。', 'Signed in. Going back to the app…':'登录好了，正在回到应用…', 'A free model for now, with a daily limit. Add credit at OpenRouter to use GPT, Claude and the others.':'先用免费模型，每天次数有限。去 OpenRouter 充值后能用 DeepSeek、GPT、Claude 这些。', 'Free model':'免费模型'
});
const ownN = id => zh() && ZH[OWN[id].n] || OWN[id].n, ownC = id => id === 'custom' ? tx`this company` : ownN(id), ownIds = () => Object.keys(AIS.own), ownUrl = (id, i = 0) => [OWN[id].get].flat()[i] || [OWN[id].get].flat()[0];
const ownModels = (id, k = 0) => { const m = OWN[id].m; return Array.isArray(m[0]) ? m[k] || m[0] : m; };

/* ---------- asking ---------- */
/* what went wrong, in the few kinds that call for something different from you. Two companies answer 400 to a wrong key, and some say "no credit" under a 403 or 429, so the words count more than the number */
function ownWhy(st, t) {
  if (/invalid[ _-]?(x-)?api[ _-]?key|incorrect api key|valid api key|api key (not valid|format)|authentication[ _]?(error|fails)|invalid[ _]authentication|authorized_error|login fail|token expired or incorrect|令牌已过期|"?status_code"?: ?1004/i.test(t)) return 'key';
  if (st === 402 || /insufficient[ _-]?(\w+[ _-])?(quota|balance|funds|credit)|credit[ _-]balance|arrearage|overdue|FreeTierOnly|billing_error|out of credit|no credits|exceeded_current_quota|"(code|status_code)": ?"?(1113|1008)\b|余额|欠费/i.test(t)) return 'money';
  if (/model[ _-]?not[ _-]?(found|open|exist)|no such model|unpurchased|ModelIDAccess|model.{0,60}(does not exist|not found)/i.test(t)) return 'model';
  if (/(country|region|location|territory).{0,60}(not )?(support|avail|allow)/i.test(t)) return 'region';
  if (/"status_code": ?1002\b/.test(t)) return 'limit';
  return {401:'key', 403:'key', 404:'model', 429:'limit'}[st] || 'failed';
}
/* the answer is asked for in a fixed shape. Where a company can't promise that, the words are looked through for it, and plain words still count as an answer */
function ownRead(t) {
  t = String(t || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim(); const a = t.indexOf('{'), z = t.lastIndexOf('}');
  if (a >= 0 && z > a) try { const j = JSON.parse(t.slice(a, z + 1)); if (typeof j.reply === 'string' && j.reply.trim()) return {reply:j.reply, changes:Array.isArray(j.changes) ? j.changes.filter(c => c && typeof c === 'object') : [], plan:j.plan, eaten:j.eaten, past:j.past, today:j.today, show:j.show, ask:j.ask}; } catch (e) {}
  if (!t || a >= 0) throw 'failed'; return {reply:t, changes:[]};
}
const ownSend = q => ownShell({do:'send', ...q}).catch(e => { throw ['off','slow','stop','key'].includes(e?.message ?? e) ? e?.message ?? e : 'failed'; });
/* c: {at, model, plain}. plain: this model refused the extras (a fixed shape, less thinking), so it is asked in words only. Found out once, while connecting */
async function ownAsk(id, c, b, n, key) {
  const P = OWN[id], loose = !!c.plain, shape = b.shot ? SHOTSCHEMA : AISCHEMA, ask = b.shot ? shotPrompt(b) : aiPrompt(b), sys = (b.shot ? SHOTSYSTEM : AISYSTEM) + (loose || ['object','plain','both'].includes(P.way) ? '\n- Return only one JSON object, nothing before or after it, in this JSON schema: ' + JSON.stringify(shape) : ''), pics = arr(b.shot?.imgs), url = d => 'data:image/jpeg;base64,' + d;
  if (pics.length && P.eye) c = {...c, model:P.eye}; const said = !pics.length ? ask : P.way === 'claude' ? [...pics.map(data => ({type:'image', source:{type:'base64', media_type:'image/jpeg', data}})), {type:'text', text:ask}] : P.way === 'grok' ? [...pics.map(d => ({type:'input_image', image_url:url(d), detail:'high'})), {type:'input_text', text:ask}] : [...pics.map(d => ({type:'image_url', image_url:{url:url(d)}})), {type:'text', text:ask}], two = [{role:'system', content:sys}, {role:'user', content:said}];
  const [path, body, more] = P.way === 'claude' ? ['/messages', {model:c.model, max_tokens:8000, system:sys, messages:[two[1]]}, {output_config:{effort:'low', format:{type:'json_schema', schema:shape}}}]
    : P.way === 'grok' ? ['/responses', {model:c.model, store:false, input:two}, {reasoning:{effort:'low'}, text:{format:{type:'json_schema', name:'answer', strict:true, schema:shape}}}]
    : ['/chat/completions', {model:c.model, messages:two}, {...P.x, ...(['schema','both'].includes(P.way) ? {response_format:{type:'json_schema', json_schema:{name:'answer', strict:true, schema:shape}}} : P.way === 'object' ? {response_format:{type:'json_object'}} : {})}];
  const r = await ownSend({id, n, key, url:c.at + path, more:P.more, body:JSON.stringify(loose ? body : {...body, ...more})}); let j; try { j = JSON.parse(r.text); } catch (e) {}
  if (r.status !== 200 || !j || j.error || j.base_resp?.status_code) { const why = ownWhy(r.status, r.text); if (why !== 'failed' || loose || !Object.keys(more).length || ![400,422].includes(r.status)) throw why; if (n !== 'check' && String(AIS.job?.at) !== n) throw 'stop'; const got = await ownAsk(id, {...c, plain:1}, b, n, key); if (!pics.length) c.plain = 1; return got; }
  return (b.shot ? shotRead : ownRead)(P.way === 'claude' ? j.content?.filter(x => x.type === 'text').map(x => x.text).join('') : P.way === 'grok' ? j.output?.flatMap(x => x.type === 'message' ? x.content : []).map(x => x.text || '').join('') : j.choices?.[0]?.message?.content);
}
/* what was read from a picture has to come in its form: words alone are no plan */
const shotRead = t => { t = String(t || '').replace(/<think>[\s\S]*?<\/think>/g, ''); try { const j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); if (Array.isArray(j.days)) return j; } catch (e) {} throw 'failed'; };
/* one real, very short question at each address until one knows the key: the only way to be sure the account has credit and the model is switched on */
const NOTALK = /embed|tts|whisper|image|audio|speech|voice|rerank|moderation|video|veo|imagen|dall|realtime|live|transcri|ocr|sora|asr|guard|translat|robot|lyria/i;
async function ownCheck(id, key, model, at) {
  const P = OWN[id]; let why = '';
  for (const [k, u] of at ? [[0, at]] : zh() ? [...P.at.entries()] : [...P.at.entries()].reverse()) {   // in English, the international address first
    const c = {at:u, k, list:[], model:model && !(k && Array.isArray(P.m[0]) && P.m[0].includes(model)) ? model : ownModels(id, k)[0]};
    try { c.list = JSON.parse((await ownSend({id, key, url:u + '/models', more:P.more})).text).data.map(x => String(x.id).replace(/^models\//, '')).filter(x => !NOTALK.test(x)).slice(0, 80); } catch (e) {}   // only fills the list of models. Not every company has it, or lets every key see it
    try { await ownAsk(id, c, {lang:'en', data:'Nothing logged yet.', talk:[{me:1, text:'This only checks the connection. Reply with OK and no changes.'}]}, 'check', key); return c; } catch (e) { if (why !== 'key') why = e; if (!['key','off'].includes(e)) break; }
  }
  throw why;
}

/* ---------- the settings page ---------- */
/* sentences with a company's name in them: Chinese puts a space around Latin names, and none between sentences */
const gap = (...L) => { const t = L.filter(Boolean).join(zh() ? '' : ' '); return !zh() ? t[0].toUpperCase() + t.slice(1) : t.replace(/([\u4e00-\u9fff])([A-Za-z])/g, '$1 $2').replace(/([A-Za-z])([\u4e00-\u9fff])/g, '$1 $2'); };
let OF = null;   // what is being filled in. The key is only here until it is saved
const ownForm = id => { const c = AIS.own[id]; OF = {id, model:c?.model || (id === 'router' ? ownBrands()[0] : ownModels(id)[0]) || '', at:c && id === 'custom' ? c.at : '', key:'', type:id === 'custom', busy:0, bad:''}; };
const ownSay = (why, id) => { const n = ownC(id); return {key:[tx`${n} doesn’t accept this key.`, tx`Copy it again in full, or make a new one.`], money:[tx`Your ${n} account is out of credit.`, tx`Top up there, then try again.`], model:[tx`${n} doesn’t have this model, or it isn’t switched on in your account.`, tx`Choose another model, or switch it on there.`], off:[tx`Can’t reach ${n}.`, tx`Check the phone’s connection.`], region:[tx`${n} isn’t available where you are.`, tx`Choose another company.`], limit:[tx`${n} has had too many questions for now.`, tx`Wait a little, then try again.`], slow:[tx`${n} took too long to answer.`, tx`Wait a little, then try again.`], unsaved:[tx`Couldn’t save the key on this phone.`, tx`Try once more.`]}[why] || [tx`${n} couldn’t answer this time.`, tx`Wait a little, then try again.`]; };
const ownPick = (id, label, now, L) => `<label class="rw opk"><span class="sp">${label}</span><span class="pk"><span>${esc(now)}${ic('down2')}</span><select id="${id}" data-c="${id}" aria-label="${label}"${OF.busy ? ' disabled' : ''}>${L}</select></span></label>`;
/* one account, everybody's models. In Chinese the ones from China come first */
const BRAND = {'~openai/gpt-terra-latest':'GPT', '~anthropic/claude-haiku-latest':'Claude', '~google/gemini-flash-latest':'Gemini', '~deepseek/deepseek-flash-latest':'DeepSeek', get 'qwen/qwen3.8-flash'() { return tx`Qwen`; }, '~moonshotai/kimi-latest':'Kimi', '~z-ai/glm-flash-latest':'GLM', '~x-ai/grok-latest':'Grok'};
const ownBrands = () => { const L = Object.keys(BRAND), cn = m => /deepseek|qwen|kimi|glm/.test(m); return zh() ? [...L.filter(cn), ...L.filter(m => !cn(m))] : L; };
const ownM = m => BRAND[m] || (m === 'openrouter/free' ? tx`Free model` : m);   // the names OpenRouter uses aren't for people
const opt = (v, now, t = ownM(v)) => `<option value="${esc(v)}"${v === now ? ' selected' : ''}>${esc(t)}</option>`;
const ownCan = () => !!OWN.router && !!window.webkit?.messageHandlers?.own;   // the iPhone app catches the way back (ios/Own.swift), and so does the web version (web/web.js)
function ownNote(id) {
  const n = ownC(id), P = OWN[id]; return gap(tx`By signing in or connecting, you agree that when you ask, and after each workout, your plan, workouts, what you ate, measurements and the app’s settings are sent from this phone straight to ${n}. Nothing goes through us. ${n} charges your account there for what you use.`, id === 'router' ? tx`It passes them on to the maker of the model you choose. Makers of free models may learn from them.` : P.use === 1 ? tx`${n} may use what you send to improve its models.` : P.use ? tx`On its free allowance, ${n} may use what you send to improve its products.` : '', web('key') || tx`The key is encrypted on this phone. We can’t see it, and it isn’t in backups.`);
}
function ownPart() {
  if (!OF) ownForm(ownIds()[0] || (zh() ? 'deepseek' : 'openai')); const {id} = OF, P = OWN[id], c = AIS.own[id], n = ownC(id), mine = ownModels(id, c?.k), rest = (c?.list || []).filter(m => !mine.includes(m)), field = (f, ph, x) => `<input id="i-own${f}" data-of="${f}" value="${esc(OF[f])}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off"${OF.busy ? ' disabled' : ''} ${x || ''}>`;
  return `<div class="group ownf">${ownPick('ownWho', tx`Company`, ownN(id), Object.keys(OWN).map(k => opt(k, id, ownN(k) + (AIS.own[k] ? ' ✓' : ''))).join(''))}
    ${id === 'custom' ? `<div class="rw">${field('at', tx`Address` + '  https://…/v1', 'inputmode="url"')}</div>` : ''}
    ${OF.type ? `<div class="rw">${field('model', tx`Model name`)}</div>` : ownPick('ownModel', tx`Model`, ownM(OF.model), `<optgroup label="${tx`Suggested`}">${[...new Set([...mine, ...(rest.includes(OF.model) ? [] : [OF.model])])].map(m => opt(m, OF.model)).join('')}</optgroup>${rest.length ? `<optgroup label="${tx`All models`}">${rest.map(m => opt(m, OF.model)).join('')}</optgroup>` : ''}${opt('', null, tx`Another model…`)}`)}
    ${P.login && ownCan() ? btn('ownLogin', `<span class="tx"><b>${tx`Sign in, no key to look up`}</b></span>${ic('chev')}`, {}, 'rw') : ''}<div class="rw">${field('key', c ? tx`Saved on this phone` : tx`Paste the key here`, 'type="password" enterkeyhint="done"')}</div></div>
    ${P.get ? btn('ownGet', gap(id === 'router' && c ? tx`Add credit at ${n}` : tx`Get a key from ${n}`) + svg('<path d="M8 16L16 8M9.500 8H16v6.500"/>'), {}, 'chip ownget') : ''}
    ${OF.bad ? `<p class="ownbad" role="alert"><b>${gap(ownSay(OF.bad, id)[0])}</b> ${ownSay(OF.bad, id)[1]}</p>` : ''}
    ${dis(OF.busy, btn('ownGo', OF.busy ? tx`Checking…` : tx`Check and connect`, {}, 'main wide'))}
    <p class="note">${ownNote(id)}</p>
    ${c && !OF.busy ? btn('ownDrop', tx`Delete this key`, {}, 'chip bad') : ''}`;
}
pages.own = () => `${head(tx`AI settings`).replace('data-p=""', `data-p="${aiOn() ? 'ai' : 'join'}"`)}${ownPart()}`;   // closing it goes back to where it was opened
/* not connected yet: whose AI, one button, and the other ways out of the way */
const ownJoin = () => { if (ownCan() && OF?.id !== 'router') ownForm('router'); const f = OF;
  return `${head(tx`Connect an AI`)}${web('freeCard')}<p class="lead">${tx`Say it, and it plans your workout or logs what you ate. You see everything first, and nothing is saved until you tap.`}</p>${ownCan() ? `<h2>${tx`Whose AI do you want?`}</h2><div class="chips wrap brs">${ownBrands().map(m => btn('ownBrand', BRAND[m], {m}, 'chip' + (m === f.model ? ' on' : ''))).join('')}</div>
    <p class="note">${tx`One OpenRouter account works with all of them. No account yet? Sign up there. It is separate: it doesn’t use a ChatGPT or Claude subscription.`}</p>${dis(f.busy, btn('ownLogin', f.busy ? tx`Connecting…` : tx`Sign in with OpenRouter`, {}, 'main wide'))}${f.bad ? `<p class="ownbad" role="alert"><b>${gap(ownSay(f.bad, 'router')[0])}</b> ${ownSay(f.bad, 'router')[1]}</p>` : ''}
    <p class="note">${tx`Without credit you get a free model with a daily limit. With credit you can use all of these and switch any time.`}</p><p class="note">${ownNote('router')}</p>` : ''}
    <h2>${tx`Other ways`}</h2>${group(btn('coHands', `<span class="tx"><b>${tx`With the AI app you already have`}</b><small>${tx`Copy and paste, no new account`}</small></span>${ic('chev')}`, {}, 'rw') + btn('ownSet', `<span class="tx"><b>${tx`Use my own key`}</b><small>${tx`DeepSeek, Qwen, OpenAI, Claude and others`}</small></span>${ic('chev')}`, {}, 'rw'))}`; };
/* sign in there, come back connected. The iPhone app gets the key and keeps it; this page never sees it (ios/Own.swift). No credit yet: a free model, so it works right away */
async function ownLogin() {
  if (OF?.id !== 'router') ownForm('router'); const f = OF; if (f.busy) return; f.busy = 1; f.bad = ''; draw();
  try {
    await ownShell({do:'login', id:'router', label:tx`Workout`, done:tx`Signed in. Going back to the app…`}).catch(e => { throw ['stop','off','unsaved'].includes(e?.message ?? e) ? e?.message ?? e : 'failed'; });
    let free = 0; const at = OWN.router.at[0], got = await ownCheck('router', undefined, f.model, at).catch(e => { if (e !== 'money') throw e; free = 1; return ownCheck('router', undefined, 'openrouter/free', at); });
    const was = [AIS.own.router, AIS.who]; AIS.own.router = got; AIS.who = 'o-router'; if (!aiSave()) { if (was[0]) AIS.own.router = was[0]; else delete AIS.own.router; AIS.who = was[1]; throw 'unsaved'; } feel('done'); toast(tx`Connected`, free ? tx`A free model for now, with a daily limit. Add credit at OpenRouter to use GPT, Claude and the others.` : ownM(got.model)); if (OF === f && ['own','ai','join'].includes(S.ui.page)) { OF = null; S.ui.page = 'ai'; toTop(); }
  } catch (e) { if (e !== 'stop') { f.bad = typeof e === 'string' ? e : 'failed'; if (aiOn()) toast(gap(ownSay(f.bad, 'router')[0]), ownSay(f.bad, 'router')[1]); } if (!AIS.own.router) ownShell({do:'drop', id:'router'})?.catch(() => {}); }   // not connected after all: its key doesn't stay behind
  f.busy = 0; draw();
}
async function ownGo() {
  const f = OF, P = OWN[f.id], key = f.key.trim(), c = AIS.own[f.id], at = f.id === 'custom' ? f.at.trim().replace(/\/+$/, '').replace(/\/chat\/completions$/, '') : '', model = f.model.trim();
  if (f.id === 'custom' && (!at || !model)) return toast(tx`Fill in the address and model first`); if (at && !/^https:\/\/[^/\s]+\.[^/\s]+/.test(at)) return toast(tx`The address starts with https://`); if (!key && (!c || (at && at !== c.at))) { $('#i-ownkey')?.focus(); return toast(tx`Fill in the key first`); }
  f.busy = 1; f.bad = ''; draw();
  try {
    const got = await ownCheck(f.id, key || undefined, model, at || (key ? '' : c.at)); if (key) await ownShell({do:'save', id:f.id, key, url:got.at}).catch(() => { throw 'unsaved'; });
    if (!key) got.k = c.k; AIS.own[f.id] = got; AIS.who = 'o-' + f.id; aiSave(); f.key = ''; f.model = got.model; f.type = f.id === 'custom'; feel('done'); toast(tx`Connected`, ownN(f.id) + ' ' + ownM(got.model)); if (OF === f && ['own','ai','join'].includes(S.ui.page)) { OF = null; S.ui.page = 'ai'; toTop(); }
  } catch (e) { f.bad = typeof e === 'string' ? e : 'failed'; }
  f.busy = 0; draw();
}
/* a key that is gone from the phone (a new phone, a fresh install) is not offered any more */
const ownStart = () => ownShell({do:'look'})?.then(ids => { ownIds().forEach(id => { if (!ids.includes(id)) delete AIS.own[id]; }); ids.filter(id => !AIS.own[id]).forEach(id => ownShell({do:'drop', id}).catch(() => {})); aiFix(); aiSave(); redrawLater(); }, () => {});
/* some keys say whose they are */
const OWNPRE = [[/^sk-ant-/, 'claude'], [/^sk-or-/, 'router'], [/^sk-(proj|svcacct)-/, 'openai'], [/^AIza/, 'gemini'], [/^xai-/, 'grok'], [/^[0-9a-f]{32}\.\w{16}$/, 'glm'], [/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, 'doubao']];
addEventListener('input', e => { const f = e.target.dataset.of; if (!f || !OF) return; OF[f] = e.target.value; const id = f === 'key' && OWNPRE.find(([re]) => re.test(OF.key.trim()))?.[1]; if (id && id !== OF.id && OF.id !== 'custom' && OWN[id]) { const {key} = OF; ownForm(id); OF.key = key; draw(); $('#i-ownkey').value = key; } });
Object.assign(A, {
  ownGo() { if (!OF.busy) ownGo(); }, ownLogin, ownBrand(x) { if (OF.busy) return; OF.model = x.m; OF.bad = ''; feel('pick'); }, ownGet() { const u = OF.id === 'router' && AIS.own.router ? 'https://openrouter.ai/settings/credits' : ownUrl(OF.id, AIS.own[OF.id]?.k ?? (zh() ? 0 : 1)); ownShell({do:'open', url:u}); },
  ownSet(x) { if (!OF?.busy) ownForm(x.id || (zh() ? Object.keys(OWN) : ['openai','claude','gemini','grok']).find(k => !AIS.own[k]) || Object.keys(OWN).at(-1)); S.ui.page = 'own'; toTop(); },
  ownDrop() { const {id} = OF; if (OF.busy) return; if (AIS.job && AIS.talk[0]?.who === 'o-' + id) A.aiStop(); ownShell({do:'drop', id}); delete AIS.own[id]; aiFix(); aiSave(); ownForm(id); toast(tx`Key deleted`); }
});
C.ownWho = v => { ownForm(v); }; C.ownModel = v => { if (!v) { OF.type = 1; OF.model = ''; } else OF.model = v; };
