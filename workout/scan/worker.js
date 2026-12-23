/* Finds the barcode in one picture from the camera, away from the main thread so the picture stays smooth. The pictures go nowhere else. */
importScripts('zxing.js');
const MARK = {"zxing.wasm":"98354cd653ca45dd875673c34ab4b0e995672f3eda758d6ab79a1ed8b77811f1"};   // filled in by web/build.mjs: only the right file is used
const ready = (async () => {
  const f = 'zxing.wasm', h = MARK[f], r = await fetch(f + (h ? '?v=' + h.slice(0, 12) : '')), b = await r.arrayBuffer();
  if (!r.ok || h && [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('') !== h) throw Error('not the right file: ' + f);
  await ZXingWASM.prepareZXingModule({overrides:{wasmBinary:b}, fireImmediately:true});
})();
ready.then(() => postMessage({ready:1}), e => postMessage({fail:String(e)}));
/* brings back edges that are out of focus: what differs from its surroundings, five times as strong */
function sharpen(p, n) {
  const R = 4, q = 1 / (2 * R + 1), A = new Float32Array(n * n), T = new Float32Array(n * n), U = new Float32Array(n * n); for (let i = 0; i < A.length; i++) A[i] = p[i * 4 + 1];
  const mean = (F, G, st, line) => { for (let j = 0; j < n; j++) for (let i = -R, s = 0, b = j * line; i < n + R; i++) { if (i + R < n) s += F[b + (i + R) * st]; if (i > R) s -= F[b + (i - R - 1) * st]; if (i >= 0 && i < n) G[b + i * st] = s * q; } };
  mean(A, T, 1, n); mean(T, U, n, 1); for (let i = 0; i < A.length; i++) p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = A[i] + 4 * (A[i] - U[i]);
}
onmessage = async ({data:{id, px, n, sharp}}) => {
  try {
    await ready; const p = new Uint8ClampedArray(px); if (sharp) sharpen(p, n); const [r] = await ZXingWASM.readBarcodes(new ImageData(p, n, n), {formats:['EAN13','EAN8','UPCA','UPCE'], maxNumberOfSymbols:1});
    postMessage({id, code:r?.text || '', kind:(r?.format || '').toLowerCase().replace(/\W/g, '')});
  } catch (e) { postMessage({id, fail:String(e)}); }
};
