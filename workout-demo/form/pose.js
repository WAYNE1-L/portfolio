/* Reads a video once and returns where the body was in it: [{t, K:[[x, y, sure] × 26]}], in video pixels.
   Points: 0 to 16 as in COCO (5/6 shoulders, 7/8 elbows, 9/10 wrists, 11/12 hips, 13/14 knees, 15/16 ankles), 17 top of head, 18 neck, 19 pelvis, 20 to 25 feet. */
let W = null, seq = 0; const waiting = new Map();
export function load() {
  return W ??= new Promise((ok, no) => {
    const w = new Worker(new URL('./pose-worker.js', import.meta.url), {type:'module'});
    const die = e => { W = null; w.terminate(); no(e); waiting.forEach(q => q[1](e)); waiting.clear(); };   // the frame being read gets an answer too, or the screen would wait for ever
    w.onerror = e => die(Error(e.message || 'worker'));
    w.onmessage = ({data:m}) => { if (m.ready) ok(w); else if (m.fail) die(Error(m.fail)); else { const q = waiting.get(m.id); waiting.delete(m.id); m.err ? q?.[1](Error(m.err)) : q?.[0](m.K); } };
  });
}
const cv = document.createElement('canvas'); cv.width = 192; cv.height = 256; const cx = cv.getContext('2d', {willReadFrequently:true});
/* box: [middle x, middle y, width, height] around one person */
async function look(src, [mx, my, w, h]) {
  const k = 192 / Math.max(w, h * .75); cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#000'; cx.fillRect(0, 0, 192, 256);
  cx.setTransform(k, 0, 0, k, 96 - mx * k, 128 - my * k); cx.drawImage(src, 0, 0, src.videoWidth || src.width, src.videoHeight || src.height);
  const px = cx.getImageData(0, 0, 192, 256).data.buffer, w1 = await load(), id = ++seq;
  const K = await new Promise((ok, no) => { waiting.set(id, [ok, no]); w1.postMessage({id, px}, [px]); });
  return K.map(([x, y, c]) => [(x - 96) / k + mx, (y - 128) / k + my, c]);
}
const BODY = [5,6,7,8,9,10,11,12,13,14,15,16,17,18,19], SURE = .3;
const boxOf = K => { const q = BODY.map(i => K[i]).filter(p => p[2] > SURE); if (q.length < 5) return null; const x = q.map(p => p[0]), y = q.map(p => p[1]), a = Math.min(...x), b = Math.max(...x), c = Math.min(...y), d = Math.max(...y); return [(a + b) / 2, (c + d) / 2, Math.max(b - a, (d - c) * .3) * 1.3, Math.max(d - c, (b - a) * .4) * 1.25]; };
const sure = K => BODY.reduce((a, i) => a + Math.min(1, K[i][2]), 0) / BODY.length;
/* the biggest clear person, or the one at `at` when someone tapped */
export async function find(src, at) {
  const W0 = src.videoWidth || src.width, H = src.videoHeight || src.height, C = [];
  if (at) for (const s of [.35, .6, .95]) C.push([at[0], at[1], H * s * .75, H * s]);
  else { C.push([W0 / 2, H / 2, W0, H]); for (const s of [.8, .5]) { const w = H * s * .75, nx = Math.max(1, Math.ceil(W0 / w * 1.3 - .3)); for (let i = 0; i < nx; i++) for (const y of s > .6 ? [.5] : [.35, .68]) C.push([nx < 2 ? W0 / 2 : w / 2 + (W0 - w) * i / (nx - 1), H * y, w, H * s]); } }
  let top = null;
  for (const c of C) {
    let b = c, K; for (let r = 0; r < 2; r++) { K = await look(src, b); b = boxOf(K); if (!b) break; }
    if (!b) continue; if (at && (Math.abs(at[0] - b[0]) > b[2] * .6 || Math.abs(at[1] - b[1]) > b[3] * .6)) continue;
    const v = sure(K) * (at ? 1 : Math.sqrt(b[2] * b[3] / (W0 * H))); if (!top || v > top.v) top = {v, b, K};
    if (!at && c === C[0] && sure(K) > .55 && b[3] > H * .45) break;
  }
  return top && sure(top.K) > .22 ? top.b : null;
}
/* plays the video through, muted, as fast as this phone can keep up with. When it falls behind, the video waits, so the same video always gives the same numbers */
const GAP = .07;
export const MOST = 300;                  // seconds. Working out half an hour at once would freeze the screen, and one set never takes that long
export function scan(v, box, {on, signal}) {
  return new Promise((ok, no) => {
    const out = [], W0 = v.videoWidth, H = v.videoHeight; let busy = false, held = null, lost = 0, ms = 60, over = false, last = -1, stuck;
    const stop = f => { if (over) return; over = true; clearInterval(stuck); removeEventListener('visibilitychange', back); v.pause(); v.playbackRate = 1; f(); };
    const done = () => { if (over) return; if (busy || held != null) setTimeout(done, 20); else stop(() => ok(out)); };
    const go = () => { if (!over && !v.ended) v.play().catch(e => { if (e.name !== 'AbortError') stop(() => no(e)); }); };
    const back = () => { if (!document.hidden && held == null) go(); };
    signal.addEventListener('abort', () => stop(() => no(new DOMException('', 'AbortError')))); addEventListener('visibilitychange', back);
    const read = async t => {
      busy = true; last = t; const t0 = performance.now();
      try {
        const K = await look(v, box || [W0 / 2, H / 2, W0, H]); ms += (performance.now() - t0 - ms) * .15; if (over) return;
        const nb = boxOf(K); if (nb && sure(K) > .22) { box = box ? box.map((q, i) => q + (nb[i] - q) * .5) : nb; lost = 0; } else if (++lost > 12) box = null;
        if (box) out.push({t, K}); on(t, box ? K : null); v.playbackRate = Math.min(3, Math.max(.5, GAP * 1000 / ms));
      } catch (e) { return stop(() => no(e)); }
      if (held != null) { const h = held; held = null; await read(h); go(); } else busy = false;
    };
    const step = (_, {mediaTime:t}) => {
      if (over) return; if (t > MOST) return stop(() => no(Object.assign(Error('long'), {long:true}))); v.requestVideoFrameCallback(step); if (t <= last || held != null) return;
      if (!busy) read(t); else if (t - last >= GAP) { held = t; v.pause(); }
    };
    v.requestVideoFrameCallback(step); v.onended = done; v.currentTime = 0; go();
    let was = -1; stuck = setInterval(() => { if (document.hidden || busy) return; if (v.currentTime === was) v.duration - was < .3 ? done() : go(); was = v.currentTime; }, 1500);   // some videos never say they ended
  });
}
export const _look = look;   // for checks
