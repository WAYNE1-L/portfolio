/* Only in the web version: web/build.mjs puts it in right before app.js. What the iPhone app does itself, done by the browser or left out, and the words that go with it. */
Object.assign(ZH, {
  'First, add it to your Home Screen':'先加到主屏幕', 'What you log in the browser doesn’t move to the icon, and Safari can clear it after a week without use.':'加好再开始记。在浏览器里记的不会搬到图标里，一周不打开还可能被 Safari 清掉。', 'It then opens like an app, also without a connection.':'加好再开始记。以后像应用一样打开，没有网络也能用。', 'This is made for a phone. Open this address there.':'这是给手机用的，请用手机打开这个网址。',
  'They are sent to Open Food Facts, a public food list, to find the pack.':'这串条形码会发给公开的食品库 Open Food Facts，查这包是什么。',
  'To scan, close Workout, open it again, tap Scan a barcode and choose Allow. If it doesn’t ask, allow the camera for Safari in iPhone Settings. Or type the digits under the bars.':'要扫码，请关掉重新打开，再点“扫条形码”，选“允许”。没有问你的话，到手机“设置”里允许 Safari 用相机。也可以输条形码下面那串数字。',
  'To scan, allow the camera for this page in the browser’s settings. Or type the digits under the bars.':'要扫码，请在浏览器的网站设置里允许这个网页用相机。也可以输条形码下面那串数字。',
  'Tap ··· at the top right and choose to open this in the browser':'点右上角的 ···，选用浏览器打开', 'Tap the three lines beside the address, then Share. No three lines? Look for ··· or a square with an arrow':'点网址左边的三条线，再点“共享”。没有三条线，就找 ··· 或方框加箭头的按钮', 'Tap View More, Add to Home Screen, then Add':'点“查看更多”，选“添加到主屏幕”，再点“添加”', 'Open the browser’s menu and choose Add to Home screen or Install app':'打开浏览器的菜单，选“添加到主屏幕”或“安装应用”', 'Open it from the new icon':'从主屏幕的新图标打开',
  'Your log is only on this phone':'记录只存在这台手机里', 'Before you change phones or delete the icon, save a backup in Settings.':'换手机或删图标之前，先到设置里保存一份备份。', 'Your log is only on this phone. Before you change phones or delete the icon, save a backup in Settings.':'记录只存在这台手机里。换手机或删图标之前，先到设置里保存一份备份。', 'Use it here for now':'先在这里用',
  'The countdown only shows while this page is open. It can’t alert you once the phone is locked.':'倒计时要开着这个网页看，锁屏或切走后不会提醒你。', 'It rings while this page is open. It can’t ring once the phone is locked or you are in another app.':'开着这个网页才会响，锁屏或切走后不会响。', 'Web version {}':'网页版 {}', 'Licences':'开源许可', 'Privacy policy':'隐私政策',
  'The key is kept in this phone’s browser, without the encryption the iPhone app has. We can’t see it, and it isn’t in backups.':'密钥存在这台手机的浏览器里，没有 iPhone 应用里的那层加密。我们看不到，备份文件里也没有。',
  'The first time, form check has to be downloaded: about {} MB. After that it works without a connection.':'第一次用要先下载，大约 {} MB。下载好以后没有网络也能用。', 'Your video stays on this phone.':'视频只在这台手机里处理，不上传。', 'Download and choose a video':'下载并选视频'
});

const WEBV = ['72711261', 25];   // filled in by web/build.mjs: the version, and how many MB the form check is

/* ---------- the first page, before the introduction: where to open it, and where the log is ---------- */
const UA = navigator.userAgent, isIOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), isPhone = isIOS || /Android/.test(UA), inChat = /MicroMessenger|QQ\/|Weibo|Instagram|FBAN|Line\//.test(UA);
const onHome = () => navigator.standalone === true || matchMedia('(display-mode:standalone)').matches;
const metaTitle = document.querySelector('[name=apple-mobile-web-app-title]'), manLink = document.querySelector('[rel=manifest]');
const privA = (k, row) => `<a${k} href="https://wayne1-l.github.io/portfolio/workout-log-privacy.html${zh() ? '' : '#en'}" target="_blank" rel="noopener">${row ? `<span class="tx"><b>${tx`Privacy policy`}</b></span>${ic('chev')}` : tx`Privacy policy`}</a>`;
window.WEB = {
  first:() => .5,
  hi() {
    const end = (t, k) => `<div class="hif">${btn('hiGo', t, {s:1}, k)}</div>`;
    if (onHome()) return `<main class="wel top0"><h1>${tx`Your log is only on this phone`}</h1><p class="lead">${tx`Before you change phones or delete the icon, save a backup in Settings.`}</p>${end(tx`Got it`, 'huge')}</main>`;
    const L = [...(inChat ? [tx`Tap ··· at the top right and choose to open this in the browser`] : []), ...(isIOS ? [tx`Tap the three lines beside the address, then Share. No three lines? Look for ··· or a square with an arrow`, tx`Tap View More, Add to Home Screen, then Add`] : [tx`Open the browser’s menu and choose Add to Home screen or Install app`]), tx`Open it from the new icon`];
    return `<main class="wel top0"><h1>${tx`First, add it to your Home Screen`}</h1><p class="lead">${isIOS ? tx`What you log in the browser doesn’t move to the icon, and Safari can clear it after a week without use.` : isPhone ? tx`It then opens like an app, also without a connection.` : tx`This is made for a phone. Open this address there.`}</p>
      ${isPhone ? group(L.map((t, i) => `<div class="rw"><b class="dn">${i + 1}</b><span class="tx">${t}</span></div>`).join(''), 'wks') : ''}<p class="note">${tx`Your log is only on this phone. Before you change phones or delete the icon, save a backup in Settings.`}</p>${end(tx`Use it here for now`, 'ghost wide')}</main>`;
  },
  rest:() => `<p class="note">${S.bell === 'off' ? tx`The countdown only shows while this page is open. It can’t alert you once the phone is locked.` : tx`It rings while this page is open. It can’t ring once the phone is locked or you are in another app.`}</p>`,
  set:() => `${group(privA(' class="rw" style="color:inherit;font-weight:inherit"', 1) + goR('webLic', tx`Licences`))}<p class="note">${tx`Web version ${WEBV[0]}`}</p>`,
  lang() { metaTitle.content = document.title; const to = zh() ? 'manifest-zh.webmanifest' : 'manifest.webmanifest'; if (manLink.getAttribute('href') !== to) manLink.setAttribute('href', to); },   // the name under the icon
  /* food: the scanner is scan/scan.js */
  fdTo:() => (zh() ? '' : ' ') + tx`They are sent to Open Food Facts, a public food list, to find the pack.`,
  fdOff:() => isIOS ? tx`To scan, close Workout, open it again, tap Scan a barcode and choose Allow. If it doesn’t ask, allow the camera for Safari in iPhone Settings. Or type the digits under the bars.` : tx`To scan, allow the camera for this page in the browser’s settings. Or type the digits under the bars.`,
  key:() => tx`The key is kept in this phone’s browser, without the encryption the iPhone app has. We can’t see it, and it isn’t in backups.` + ' ' + privA(' style="color:var(--tool,var(--ink));font-weight:550;text-decoration:none"')
};
A.webLic = async () => { const t = await fetch('LICENSE').then(r => r.text(), () => ''); if (t) { sheet(() => `<h2>${tx`Licences`}</h2><p class="note" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(t)}</p>`); draw(); } };

/* ---------- the assistant, with your own key ----------
   What ios/Own.swift does in the app. The key is in this browser, apart from the log, and only goes to the address it was saved for. */
for (const k of ['doubao','glm','custom']) delete OWN[k];   // these don't let a page in a browser ask them (tried 2026-12-23), and the page may only reach the ones that are left
const WKEY = 'workout-keys', wKeys = () => { try { return JSON.parse(localStorage.getItem(WKEY)) || {}; } catch (e) { return {}; } }, wGoing = {};
async function wSend(d) {
  const had = wKeys()[d.id], key = d.key ?? (had && d.url.startsWith(had.url + '/') ? had.key : ''), at = OWN[d.id]?.at.find(a => d.url.startsWith(a + '/')); if (!key || !at) throw 'key';
  const stop = wGoing[d.n] = new AbortController(); let slow = 0; const late = setTimeout(() => { slow = 1; stop.abort(); }, 150000), h = {authorization:'Bearer ' + key, ...d.more, ...(d.id === 'claude' ? {'anthropic-dangerous-direct-browser-access':'true'} : {})};
  const ask = async (url, body) => { const r = await fetch(url, {method:body ? 'POST' : 'GET', body, headers:body ? {...h, 'content-type':'application/json'} : h, credentials:'omit', referrerPolicy:'no-referrer', redirect:'error', cache:'no-store', signal:stop.signal}); return {status:r.status, text:await r.text()}; };
  try { return await ask(d.url, d.body); }
  catch (e) {
    if (stop.signal.aborted) throw slow ? 'slow' : 'stop';
    if (d.id === 'openai' && d.body) { const r = await ask(at + '/models').catch(() => 0); if (r.status === 401) return r; }   // OpenAI hides "wrong key" from pages when they ask, but not when they look at the list
    throw 'off';
  } finally { clearTimeout(late); if (wGoing[d.n] === stop) delete wGoing[d.n]; }
}
/* signing in with OpenRouter leaves this page and comes back to it with a code in the address (https://openrouter.ai/docs/guides/overview/auth/oauth). The code is only good together with the secret kept here, and only once */
const WLOG = 'workout-login', b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), wRand = () => b64(crypto.getRandomValues(new Uint8Array(32)));
{ const q = new URLSearchParams(location.search); if (q.has('login')) { try { sessionStorage.setItem(WLOG, JSON.stringify({id:q.get('login'), code:q.get('code'), state:q.get('state')})); } catch (e) {} history.replaceState(null, '', location.pathname); } }   // out of the address right away. take() may load the page once more, so it is kept until then
async function wLogin(d) {
  const code = wCode; wCode = '';
  if (!code) {
    const secret = wRand(), state = wRand(), hash = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret))); saveAll(); if (!myTurn() || !lsOK) { toast(statusText()); throw 'stop'; }   // the page is about to go: not with something only it knows
    localStorage.setItem(WLOG, JSON.stringify({secret, state, model:OF.model, at:Date.now()}));
    location.assign('https://openrouter.ai/auth?' + new URLSearchParams({callback_url:location.origin + location.pathname + '?login=' + state, code_challenge:hash, code_challenge_method:'S256', state, key_label:d.label})); return new Promise(() => {});
  }
  const r = await fetch('https://openrouter.ai/api/v1/auth/keys', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({code:code[0], code_verifier:code[1], code_challenge_method:'S256'}), credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store'}).catch(() => { throw 'off'; }), {key} = await r.json().catch(() => ({}));
  if (!r.ok || !key) throw 'failed'; return wOwn.postMessage({do:'save', id:d.id, key, url:OWN.router.at[0]});
}
/* back from there: carry on where you left. An address this page didn't ask for, or asked for more than an hour ago, does nothing. A no comes back without the state, so the address has it too */
let wCode = '';
const wBack = async () => {
  if (document.readyState === 'loading') await new Promise(r => addEventListener('DOMContentLoaded', r, {once:true})); if (!held || !booted) return;   // app.js comes after this file. If it didn't arrive, what came back waits for the page to be opened again
  await ownStart(); if (!held) return;   // also clears away a key left by a window that had to stop halfway
  const back = JSON.parse(sessionStorage.getItem(WLOG)), was = JSON.parse(localStorage.getItem(WLOG)); if (!back) return; sessionStorage.removeItem(WLOG); if (!was || back.id !== was.state || back.code && back.state !== was.state || Date.now() - was.at > 36e5) return;
  localStorage.removeItem(WLOG); S.ui.page = 'join'; ownForm('router'); OF.model = was.model; if (!back.code) return draw();   // said no over there
  wCode = [back.code, was.secret]; ownLogin();
};
const wOwn = {async postMessage(d) {
  const K = wKeys(), put = () => localStorage.setItem(WKEY, JSON.stringify(K));
  if (d.do === 'login') return wLogin(d); if (d.do === 'send') return wSend(d); if (d.do === 'stop') wGoing[d.n]?.abort(); if (d.do === 'open') window.open(d.url, '_blank', 'noopener'); if (d.do === 'copy') return navigator.clipboard.writeText(d.text); if (d.do === 'paste') return navigator.clipboard.readText();
  if (d.do === 'save') { K[d.id] = {key:d.key, url:d.url}; put(); } if (d.do === 'drop') { delete K[d.id]; put(); }
  return Object.keys(K).filter(k => OWN[k]);
}};
Object.defineProperty(window, 'webkit', {value:{messageHandlers:{own:wOwn}}, configurable:true, writable:true});   // the only thing of the iPhone app there is here

/* ---------- form check: say how much it is before the first download ---------- */
{ const go = {film:A.film, filmAny:A.filmAny}; let next = null;
  const ask = k => x => { if (S.ui.formOk) return go[k](x); next = () => go[k](x); sheet(() => `<h2>${tx`Form check`}</h2><p>${tx`The first time, form check has to be downloaded: about ${WEBV[1]} MB. After that it works without a connection.`}</p><p class="note">${tx`Your video stays on this phone.`}</p>${btn('filmOk', tx`Download and choose a video`, {}, 'main wide')}`); };
  A.film = ask('film'); A.filmAny = ask('filmAny'); A.filmOk = () => { S.ui.formOk = 1; sheetFn = null; next?.(); next = null; }; }

/* ---------- one window at a time ----------
   Each window keeps the whole log and the assistant's settings in memory, so two of them would undo each other's work. A window that is opened asks the one before to save and step aside: that one turns to other.html, which also ends whatever it was still doing. If it can't save or doesn't answer, it stays, and the new one says so.
   Only the window whose turn it is can write. index.html noted what was stored before anything was read (WAS), so a window that read too early reads again. */
const OWNER = 'workout-owner', ME = Math.random().toString(36).slice(2), room = window.BroadcastChannel && new BroadcastChannel('workout'); let held = false, gone = false, letGo;
const myTurn = () => { const o = localStorage.getItem(OWNER); return held && (!o || o === ME); };
/* before its turn nothing is written and take() saves later. After it, saving fails, so nothing is called saved */
{ const put = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (this !== localStorage || ![LSK, AIK, WKEY].includes(k) || myTurn()) put.call(this, k, v); else if (held || gone) throw Error('another window'); }; }
/* what a later version keeps and this one doesn’t know stays as it is. Only while the log is first read: a backup has names of its own (body/) */
const ODD = {}, odd = p => { const [c, id] = p.split('/'); return /^[\w-]+\/[\w-]{1,80}$/.test(p) && (!COLS.includes(c) || c === 'settings' && !SET.includes(id) || c === 'state' && id !== 'session'); };
{ const a = apply, d = docsOf; apply = (p, raw) => odd(p) ? (booted || (ODD[p] = raw), false) : a(p, raw); docsOf = () => ({...ODD, ...d()}); }
const aiKept = () => { aiSave(); const j = localStorage.getItem(AIK); return j === JSON.stringify(AIS) || !j && !aiOn(); };
const leave = () => { if (!upBack && booted) try { sessionStorage.setItem(UPK, upKeep()); } catch (e) {} held = false; gone = true; WEB.eyeOff?.(); for (const e of [document.documentElement, ...document.querySelectorAll('dialog')]) e.inert = true; Object.values(wGoing).forEach(x => x.abort()); location.replace('other.html'); };
const own = o => new Promise((ok, no) => navigator.locks.request('workout', o, l => { ok(!!l); return l && new Promise(r => { letGo = r; }); }).catch(no));
async function take() {
  let again = 0;
  if (navigator.locks && room && !await own({ifAvailable:true})) {
    document.documentElement.inert = true; const line = new AbortController();
    const r = await new Promise(ok => { room.onmessage = ({data:d}) => { if (d.to === ME) d.full ? ok('full') : again = 1; }; own({signal:line.signal}).then(() => ok(''), () => {}); setTimeout(ok, 2500, 'late'); room.postMessage({ask:ME}); });
    if (r) { line.abort(); return location.replace('other.html#' + r); }   // full: it couldn't save. late: asleep in the background. Never pushed out, nobody can tell what it still has
  }
  if (again || WAS !== webKept()) return location.reload();
  try { localStorage.setItem(OWNER, ME); } catch (e) { localStorage.removeItem(OWNER); }   // the others see that as well
  held = true; document.documentElement.inert = false; if (room) room.onmessage = ({data:d}) => { if (!d.ask || !held) return; saveAll(); if (!lsOK || !aiKept()) return room.postMessage({to:d.ask, full:1}); room.postMessage({to:d.ask}); leave(); letGo?.(); };
  lastSaved = ''; save(); await 0; upDone(); wBack();   // without locks nothing was waited for yet, and the rest of this file still has to run
}
take();
addEventListener('storage', e => { if (e.key === OWNER && held && e.newValue !== ME) leave(); }); addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

/* ---------- a new version ----------
   sw.js fetches it while you use this one, checks it, and notes it down as next. Opening the page moves on to next, so a tap on the card at the bottom only has to save everything and open the page again.
   Nobody closes an app on the Home Screen, so it also looks when you come back to it, when the connection is back, and every half hour. */
Object.assign(ZH, {'A new version is ready':'有新版，可以更新了', 'Update':'更新', 'Updating…':'正在更新', 'Updated':'已更新', 'Not updated':'没更新成', 'Something couldn’t be saved, this phone may be full. Save a backup in Settings, then try again.':'有东西没存上，手机可能满了。先到设置里保存一份备份，再点更新。', 'This phone may be full. It tries again the next time you open the app.':'手机可能满了。下次打开时会再试。', 'The new version is gone from this phone. Keep using this one, you’ll be told about the next.':'下好的新版被手机清掉了。先接着用这一版，下次有新版再告诉你。'});
const upV = k => k?.split('-')[1], upBox = Object.assign(document.createElement('div'), {id:'fresh'}); upBox.setAttribute('role', 'status'); $('#app').before(upBox);
let upNew = null, upNo = '', upGo = 0, upSaid = '', upAt = 0;   // what is ready: {v, at, zh, en}, the one you closed the note about, whether it is being put in, what the note says, and when it last looked
async function upFind() {
  try {
    const about = async k => (k && await (await (await caches.open(k)).match('news.json'))?.json()) || {at:0}, all = await caches.keys(), next = await (await (await caches.open('workout-state')).match('next'))?.text();
    if (!all.includes(next) || upV(next) === WEBV[0] || !await (await caches.open(next)).match('./')) return upNew = null;
    const n = await about(next), mine = all.find(k => upV(k) === WEBV[0]); if (n.at >= (await about(mine)).at) return upNew = {...n, v:upV(next)};
    await navigator.locks?.request('workout-files', async () => { const s = await caches.open('workout-state'); if (await (await s.match('next')).text() === next) await s.put('next', new Response(mine)); }); return upNew = null;   // an older one. A sw.js from before this note existed doesn't look at that, and would open it next time
  } catch (e) { return upNew = null; }
}
async function upSeek() {
  if (document.hidden || !navigator.serviceWorker) return; upFind(); if (navigator.onLine === false || Date.now() - upAt < 6e5) return; upAt = Date.now();
  const see = w => w?.addEventListener('statechange', () => { if (w.state === 'installed') upFind(); if (w.state === 'redundant') upAt = 0; });   // cut off halfway: the next chance is a new one
  try { const r = await navigator.serviceWorker.register('sw.js'); see(r.installing); if (r.waiting) upFind(); r.onupdatefound = () => see(r.installing); await r.update(); } catch (e) { upAt = 0; }
}
upSeek(); for (const t of ['visibilitychange','online']) addEventListener(t, upSeek); setInterval(upSeek, 18e5);

/* busy: no note at all. A workout counts until an hour and a half after its last set. hold: it doesn't come in right now, because you are in the middle of something or wouldn't see it */
const upBusy = () => !held || !!S.ui.hi || inSes() || S.restEnd > Date.now() || !!S.ses && Date.now() - Math.max(S.ses.at, S.ses.t || 0) < 54e5 || !!AIS.job || !!OF?.busy;
const upHold = () => document.hidden || typing() || down || !!sort || !!sheetFn || !!$('dialog[open]') || !!vt || !!$('#toast.on') || scrollY > 4;
const upFit = () => document.documentElement.style.setProperty('--fresh', (upBox.classList.contains('on') ? upBox.offsetHeight : 0) + 'px'); addEventListener('resize', upFit);   // the toast goes above the card, and the end of the page can still be scrolled free of it (fresh.css)
const upSay = () => { const t = upNew[zh() ? 'zh' : 'en'], h = `<div><b>${tx`A new version is ready`}</b>${t ? `<small>${esc(t)}</small>` : ''}<div class="two2">${dis(upGo, btn('upNo', tx`Not now`, {}, 'ghost'))}${dis(upGo, btn('upGo', upGo ? tx`Updating…` : tx`Update`, {}, 'main'))}</div></div>`; if (h !== upSaid) { upBox.innerHTML = upSaid = h; upFit(); } };
/* up from behind the tab bar, and back down there, from wherever it is at that moment. At the end of the page the rest slides along when the room for the card goes */
function upTurn(on) {
  const top = () => $('#app main').getBoundingClientRect().top, a = top(), L = upBox.classList, at = L.length ? getComputedStyle(upBox).transform : ''; upBox.getAnimations().forEach(x => x.cancel()); L.remove('bye'); L.toggle('on', on); upFit(); if (vt || document.hidden || calm.matches) return;
  const d = a - top(), low = 'translateY(calc(100% + 90px + env(safe-area-inset-bottom)))'; if (Math.abs(d) > 1) $('#app main').animate([{transform:`translateY(${d}px)`}, {transform:'none'}], {duration:320, easing:OUT});
  if (on) return upBox.animate([{transform:at || low}, {transform:'none'}], {duration:460, easing:OUT});
  L.add('bye'); upBox.animate([{transform:at}, {transform:low}], {duration:260, easing:'cubic-bezier(.4,0,.9,.6)', fill:'forwards'}).onfinish = e => { L.remove('bye'); e.target.cancel(); };
}
/* on a low screen it could lie on Start: then it waits for another page */
function upRoom() { const g = $('.go1'), L = upBox.classList, on = L.contains('on'); if (!g) return true; upSay(); L.add('on'); const free = g.getBoundingClientRect().bottom + scrollY <= upBox.firstChild.getBoundingClientRect().top; L.toggle('on', on); return free; }
function upShow(only) {   // only: with a redraw, which may take it away or change its language, but never brings it in
  if (upGo) return upNew && upSay(); const on = upBox.classList.contains('on'), can = !!upNew && upNew.v !== upNo && !upBusy() && upRoom();
  if (on && !can) upTurn(false); else if (on) { upSay(); upFit(); } else if (can && !only && !upHold()) { upSay(); upTurn(true); }
}
{ const r = render; render = () => { r(); upShow(1); }; } setInterval(() => { if (upNew || upBox.classList.contains('on')) upShow(); }, 1000);

/* what is only on this page and not in the log: where you are, and everything typed and not sent. It waits in this window for the page to come back, after an update or after another window had its turn (leave) */
const UPK = 'workout-back'; let upBack = null; try { upBack = JSON.parse(sessionStorage.getItem(UPK)); } catch (e) {}
const upKeep = () => JSON.stringify({from:WEBV[0], to:upGo && upNew?.v, page:S.ui.page, FQ, FD, PT, LV, OF, QM, MO, MK, typed:[...document.querySelectorAll('#app :is(input,textarea)[id]:not([type=file],[type=checkbox])')].filter(e => e.value !== e.defaultValue && !C[e.dataset.c]).map(e => [e.id, e.value])});
if (upBack) { const d = draw, b = upBack; draw = () => {   // the first time only. It can be this window's turn before that (upDone), when app.js is slow to come
  draw = d; try { if (pages[b.page]) S.ui.page = b.page; else if (['plan','history'].includes(b.page)) A.page({p:b.page});   // pages of their own before the bar had five places
  const t = v => typeof v === 'string' ? v : ''; FQ = t(b.FQ); FD = t(b.FD); PT = t(b.PT); LV = {...LV, ...b.LV}; OF = b.OF || null; QM = Object.hasOwn(BM, t(b.QM)) ? b.QM : ''; MO = /^\d{6}$/.test(t(b.MO)) ? b.MO : ''; MK = ['weight','food'].includes(b.MK) ? b.MK : 'train'; d(); for (const [id, v] of b.typed) { const e = document.getElementById(id); if (e) e.value = v; } } catch (e) { S.ui.page = ''; d(); }
}; }
/* once this window may write, and the log is read: before that it isn't known which language to say it in */
function upDone() { if (!upBack || gone) return; if (!booted) return setTimeout(upDone, 50); sessionStorage.removeItem(UPK); const b = upBack; upBack = null; if (!b.to) return; if (b.from !== WEBV[0]) { if (!$('#toast.on')) toast(tx`Updated`); } else { upNo = b.to; toast(tx`Not updated`, tx`This phone may be full. It tries again the next time you open the app.`); } }
Object.assign(A, {
  upNo() { upNo = upNew?.v || ''; upShow(); },
  async upGo() {
    if (upGo || !upNew || upBusy()) return; upGo = 1; upSay(); document.activeElement?.blur(); document.documentElement.inert = true; const stop = (...t) => { upGo = 0; if (gone) return; document.documentElement.inert = false; if (t[0]) toast(...t); upShow(); };
    if (!await upFind()) return stop(tx`Not updated`, tx`The new version is gone from this phone. Keep using this one, you’ll be told about the next.`); if (gone || upBusy() || sheetFn) return stop();
    lastSaved = ''; saveAll(); let ok = lsOK && aiKept(); try { sessionStorage.setItem(UPK, upKeep()); } catch (e) { ok = false; }
    if (!ok) { sessionStorage.removeItem(UPK); return stop(tx`Not updated`, tx`Something couldn’t be saved, this phone may be full. Save a backup in Settings, then try again.`); }
    history.scrollRestoration = 'manual'; setTimeout(stop, 1e4); location.reload();   // still here after ten seconds: then it can be used again
  }
});
