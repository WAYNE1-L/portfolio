/* Only in the web version: reads the barcode on a pack with the camera, in the browser. Takes the same question and gives the same answers as ios/Scan.swift:
   {code, kind}, {why: "type"} to type it in instead, {why: "no"} when the camera isn't allowed, {why: "none"} when there is none, or {} when closed. No picture is kept or sent. */
Object.assign(ZH, {
  'Move it a little further away and keep it flat':'再拿远一点，把条形码放平', 'The picture stays on this phone. Only the digits go to Open Food Facts, a public food list.':'画面不上传，只把条形码数字发给公开的食品库 Open Food Facts。',
  'Scanning has to be downloaded once':'第一次扫码要先联网下载', 'Connect to the internet and try again, or type the digits':'连上网再试，或者直接输数字',
  'The camera shows nothing':'相机没有画面', 'Close Workout and open it again, or type the digits':'关掉重新打开再试，或者直接输数字'
});
{
  const el = (t, o, ...kids) => { const e = Object.assign(document.createElement(t), o); e.append(...kids); return e; };
  let W = null, done = null, nth = 0, left = false;   // the reader, kept for the next scan, how to end the scan that is open, and its number
  const reader = () => { if (!W) { W = new Worker('scan/worker.js'); W.onerror = () => W?.onmessage?.({data:{fail:1}}); } return W; };

  function scan({hint, type, close}) {
    if (done || !navigator.mediaDevices?.getUserMedia) return Promise.resolve(done ? {} : {why:'none'});
    return new Promise(answer => {
      const video = el('video', {muted:true, autoplay:true, playsInline:true}), say = el('p', {textContent:hint, role:'status'}), shut = el('button', {className:'rnd', innerHTML:ic('x'), ariaLabel:close}), by = el('button', {className:'typ', textContent:type});
      const eye = el('dialog', {id:'eye', tabIndex:-1, autofocus:true, ariaLabel:tx`Scan a barcode`}, video, el('i', {}), shut, el('div', {}, say, el('small', {textContent:tx`The picture stays on this phone. Only the digits go to Open Food Facts, a public food list.`}), by));
      const cv = el('canvas', {}), cx = cv.getContext('2d', {willReadFrequently:true}); let cam = null, busy = false, turn = 0, slow = 0, dark = 0; const seen = {}, id = ++nth;
      const hid = () => { if (document.hidden) done({}); };
      done = v => {
        done = null; clearTimeout(slow); clearTimeout(dark); removeEventListener('visibilitychange', hid, true); if (W) W.onmessage = null; cam?.getTracks().forEach(t => t.stop());
        const go = () => { eye.close(); eye.remove(); answer(gone || left ? {} : v); }; eye.classList.add('out'); setTimeout(go, v.code ? 260 : 160);   // found: long enough to see the frame turn green
      };
      const end = done, mine = () => done === end;
      shut.onclick = () => mine() && end({}); by.onclick = () => mine() && end({why:'type'}); eye.oncancel = e => { e.preventDefault(); if (mine()) end({}); };
      document.body.append(eye); eye.showModal(); addEventListener('visibilitychange', hid, true);

      const fail = (a, b) => { W?.terminate(); W = null; end({why:'type'}); toast(a, b); }, load = () => fail(tx`Scanning has to be downloaded once`, tx`Connect to the internet and try again, or type the digits`);
      let read; try { read = reader(); } catch (e) { return load(); }
      read.onmessage = ({data:d}) => {
        if (d.id && d.id !== id) return; if (d.fail) return load(); if (!d.id) return; busy = false;   // a picture from a scan that was closed doesn't count
        const b = d.code && codeOf(d.code, d.kind); if (!b) return;
        seen[b] = (seen[b] || 0) + 1; if (seen[b] < 2 + Math.max(0, ...Object.keys(seen).filter(k => k !== b).map(k => seen[k]))) return;   // the same one twice, and well ahead of any other, so a blurry picture doesn't give a wrong pack
        eye.classList.add('got'); end({code:d.code, kind:d.kind});
      };
      /* the square in the middle of what is seen. By turns as it is and turned by 45 degrees, for a pack held askew, and then both once more sharpened, for one too close to be in focus (measured 2026-12-23: the reader alone manages about 20 degrees, and little blur) */
      const look = () => {
        if (!mine()) return; requestAnimationFrame(look); const vw = video.videoWidth, vh = video.videoHeight; if (busy || !vw || video.readyState < 2) return;
        const s = Math.max(eye.clientWidth / vw, eye.clientHeight / vh), a = Math.min(eye.clientWidth / s, eye.clientHeight / s, vw, vh), n = Math.round(Math.min(a, 1280));
        if (cv.width !== n) cv.width = cv.height = n; cx.setTransform(1, 0, 0, 1, 0, 0); if (turn % 2) { cx.translate(n / 2, n / 2); cx.rotate(Math.PI / 4); cx.translate(-n / 2, -n / 2); } cx.drawImage(video, Math.round((vw - a) / 2), Math.round((vh - a) / 2), Math.round(a), Math.round(a), 0, 0, n, n); const px = cx.getImageData(0, 0, n, n).data.buffer; busy = true; read.postMessage({id, px, n, sharp:turn % 4 > 1}, [px]); turn++;
      };
      navigator.mediaDevices.getUserMedia({audio:false, video:{facingMode:{ideal:'environment'}, width:{ideal:1920}, height:{ideal:1080}}}).then(async m => {
        if (!mine()) return m.getTracks().forEach(t => t.stop()); cam = m; const [t] = m.getVideoTracks(); t.onended = () => mine() && end({why:'none'});
        video.srcObject = m; video.play().catch(() => {}); slow = setTimeout(() => { say.textContent = tx`Move it a little further away and keep it flat`; }, 8000); dark = setTimeout(() => { if (!turn) fail(tx`The camera shows nothing`, tx`Close Workout and open it again, or type the digits`); }, 6000); look();
        const z = t.getCapabilities?.().zoom; if (z?.min <= 2 && z.max >= 2) t.applyConstraints({advanced:[{zoom:2}]}).catch(() => {});   // held close, a phone's main camera can't focus: twice as large means it is held further away
      }).catch(e => mine() && end({why:/NotAllowed|Security/.test(e.name) ? 'no' : 'none'}));
    });
  }
  window.webkit.messageHandlers.scan = {postMessage:scan};
  WEB.eyeOff = () => { left = true; done?.({}); }; addEventListener('pagehide', WEB.eyeOff);   // another window takes over, or the page goes
}
