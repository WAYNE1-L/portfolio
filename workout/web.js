/* Only in the web version: web/build.mjs puts it in right before app.js. What the iPhone app does itself, done by the browser or left out, and the words that go with it. */
Object.assign(ZH, {
  'First, add it to your Home Screen':'先加到主屏幕', 'What you log in the browser doesn’t move to the icon, and Safari can clear it after a week without use.':'加好再开始记。在浏览器里记的不会搬到图标里，一周不打开还可能被 Safari 清掉。', 'It then opens like an app, also without a connection.':'加好再开始记。以后像应用一样打开，没有网络也能用。', 'This is made for a phone. Open this address there.':'这是给手机用的，请用手机打开这个网址。',
  'Tap ··· at the top right and choose to open this in the browser':'点右上角的 ···，选用浏览器打开', 'Tap the three lines beside the address, then Share. No three lines? Look for ··· or a square with an arrow':'点网址左边的三条线，再点“共享”。没有三条线，就找 ··· 或方框加箭头的按钮', 'Tap View More, Add to Home Screen, then Add':'点“查看更多”，选“添加到主屏幕”，再点“添加”', 'Open the browser’s menu and choose Add to Home screen or Install app':'打开浏览器的菜单，选“添加到主屏幕”或“安装应用”', 'Open it from the new icon':'从主屏幕的新图标打开',
  'Your log is only on this phone':'记录只存在这台手机里', 'Before you change phones or delete the icon, save a backup in Settings.':'换手机或删图标之前，先到设置里保存一份备份。', 'Your log is only on this phone. Before you change phones or delete the icon, save a backup in Settings.':'记录只存在这台手机里。换手机或删图标之前，先到设置里保存一份备份。', 'Use it here for now':'先在这里用', 'Got it':'知道了',
  'Keep this page open to see the countdown. It can’t alert you once the phone is locked.':'倒计时要开着这个页面看，锁屏或切走后不会提醒你。', 'Web version {}':'网页版 {}', 'Licences':'开源许可',
  'The key is kept in this phone’s browser, without the encryption the iPhone app has. We can’t see it, and it isn’t in backups.':'密钥存在这台手机的浏览器里，没有 iPhone 应用里的那层加密。我们看不到，备份文件里也没有。',
  'The first time, form check has to be downloaded: about {} MB. After that it works without a connection.':'第一次用要先下载，大约 {} MB。下载好以后没有网络也能用。', 'Your video stays on this phone.':'视频只在这台手机里处理，不上传。', 'Download and choose a video':'下载并选视频'
});

const WEBV = ['22394914', 25];   // filled in by web/build.mjs: the version, and how many MB the form check is

/* ---------- the first page, before the introduction: where to open it, and where the log is ---------- */
const UA = navigator.userAgent, isIOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), isPhone = isIOS || /Android/.test(UA), inChat = /MicroMessenger|QQ\/|Weibo|Instagram|FBAN|Line\//.test(UA);
const onHome = () => navigator.standalone === true || matchMedia('(display-mode:standalone)').matches;
const metaTitle = document.querySelector('[name=apple-mobile-web-app-title]'), manLink = document.querySelector('[rel=manifest]');
window.WEB = {
  first:() => .5,
  hi() {
    const top = `<div class="tb"><span></span>${langB()}</div>`, end = (t, k) => `<div class="hif">${btn('hiGo', t, {s:1}, k)}</div>`;
    if (onHome()) return `<main class="wel">${top}<h1>${tx`Your log is only on this phone`}</h1><p class="lead">${tx`Before you change phones or delete the icon, save a backup in Settings.`}</p>${end(tx`Got it`, 'huge')}</main>`;
    const L = [...(inChat ? [tx`Tap ··· at the top right and choose to open this in the browser`] : []), ...(isIOS ? [tx`Tap the three lines beside the address, then Share. No three lines? Look for ··· or a square with an arrow`, tx`Tap View More, Add to Home Screen, then Add`] : [tx`Open the browser’s menu and choose Add to Home screen or Install app`]), tx`Open it from the new icon`];
    return `<main class="wel">${top}<h1>${tx`First, add it to your Home Screen`}</h1><p class="lead">${isIOS ? tx`What you log in the browser doesn’t move to the icon, and Safari can clear it after a week without use.` : isPhone ? tx`It then opens like an app, also without a connection.` : tx`This is made for a phone. Open this address there.`}</p>
      ${isPhone ? group(L.map((t, i) => `<div class="rw"><b class="dn">${i + 1}</b><span class="tx">${t}</span></div>`).join(''), 'wks') : ''}<p class="note">${tx`Your log is only on this phone. Before you change phones or delete the icon, save a backup in Settings.`}</p>${end(tx`Use it here for now`, 'ghost wide')}</main>`;
  },
  rest:() => `<p class="note mid">${tx`Keep this page open to see the countdown. It can’t alert you once the phone is locked.`}</p>`,
  set:() => `<p class="note">${tx`Web version ${WEBV[0]}`}</p>${btn('webLic', tx`Licences`, {}, 'chip')}`,
  lang() { metaTitle.content = document.title; const to = zh() ? 'manifest-zh.webmanifest' : 'manifest.webmanifest'; if (manLink.getAttribute('href') !== to) manLink.setAttribute('href', to); },   // the name under the icon
  key:() => tx`The key is kept in this phone’s browser, without the encryption the iPhone app has. We can’t see it, and it isn’t in backups.`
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
const wOwn = {async postMessage(d) {
  const K = wKeys(), put = () => localStorage.setItem(WKEY, JSON.stringify(K));
  if (d.do === 'send') return wSend(d); if (d.do === 'stop') wGoing[d.n]?.abort(); if (d.do === 'open') window.open(d.url, '_blank', 'noopener');
  if (d.do === 'save') { K[d.id] = {key:d.key, url:d.url}; put(); } if (d.do === 'drop') { delete K[d.id]; put(); }
  return Object.keys(K).filter(k => OWN[k]);
}};
Object.defineProperty(window, 'webkit', {value:{messageHandlers:{own:wOwn}}, configurable:true, writable:true});   // the only thing of the iPhone app there is here

/* ---------- form check: say how much it is before the first download ---------- */
{ const go = {film:A.film, filmAny:A.filmAny}; let next = null;
  const ask = k => x => { if (S.ui.formOk) return go[k](x); next = () => go[k](x); sheet(() => `<h2>${tx`Form check`}</h2><p>${tx`The first time, form check has to be downloaded: about ${WEBV[1]} MB. After that it works without a connection.`}</p><p class="note">${tx`Your video stays on this phone.`}</p>${btn('filmOk', tx`Download and choose a video`, {}, 'main wide')}`); };
  A.film = ask('film'); A.filmAny = ask('filmAny'); A.filmOk = () => { S.ui.formOk = 1; sheetFn = null; next?.(); next = null; }; }

/* ---------- one window at a time ----------
   Each window keeps the whole log and the assistant's settings in memory, so two of them would undo each other's work. A window that is opened asks the one before to save and step aside: that one turns to other.html, which also ends whatever it was still doing. If it can't save, it stays, and the new one says so.
   Only the window whose turn it is can write. index.html noted what was stored before anything was read (WAS), so a window that read too early reads again. */
const OWNER = 'workout-owner', ME = Math.random().toString(36).slice(2), room = window.BroadcastChannel && new BroadcastChannel('workout'); let held = false, letGo;
const myTurn = () => { const o = localStorage.getItem(OWNER); return held && (!o || o === ME); };
{ const put = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (this !== localStorage || ![LSK, AIK, WKEY].includes(k) || myTurn()) put.call(this, k, v); }; }
const leave = () => { held = false; Object.values(wGoing).forEach(x => x.abort()); location.replace('other.html'); };
const own = o => new Promise((ok, no) => navigator.locks.request('workout', o, l => { ok(!!l); return l && new Promise(r => { letGo = r; }); }).catch(e => held ? leave() : no(e)));
async function take() {
  let again = 0;
  if (navigator.locks && room && !await own({ifAvailable:true})) {
    document.documentElement.inert = true; const line = new AbortController();
    const r = await new Promise(ok => { room.onmessage = ({data:d}) => { if (d.to === ME) d.full ? ok('full') : again = 1; }; own({signal:line.signal}).then(ok, () => {}); setTimeout(ok, 2500, 'late'); room.postMessage({ask:ME}); });
    if (r === 'full') return location.replace('other.html#full'); if (r === 'late') { line.abort(); await own({steal:true}); again = 1; }   // asleep in the background: it saved when it went there
  }
  if (again || WAS !== webKept()) return location.reload();
  try { localStorage.setItem(OWNER, ME); } catch (e) { localStorage.removeItem(OWNER); }
  held = true; document.documentElement.inert = false; if (room) room.onmessage = ({data:d}) => { if (!d.ask || !held) return; saveAll(); if (!lsOK) return room.postMessage({to:d.ask, full:1}); room.postMessage({to:d.ask}); leave(); letGo?.(); };
  lastSaved = ''; save();
}
take();
addEventListener('storage', e => { if (e.key === OWNER && e.newValue && held && !myTurn()) leave(); }); addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

/* ---------- a new version ----------
   sw.js fetches it while you use this one, and shows it the next time the page is opened */
navigator.serviceWorker?.register('sw.js').then(r => addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }), () => {});
