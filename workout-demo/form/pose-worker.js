/* Finds 26 body points in one cropped picture, away from the main thread so the screen stays smooth. */
import * as ort from './ort.wasm.min.mjs';
ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = new URL('./', import.meta.url).href;
const N = 192 * 256, MEAN = [123.675, 116.28, 103.53], STD = [58.395, 57.12, 57.375], inp = new Float32Array(3 * N);
const MARK = {"pose.onnx":"85c5d669aa0b0c7969799ea9e0620d3b8c1d3c2b6878243e98a1ef8351457986","ort-wasm-simd-threaded.wasm":"4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d"};   // filled in by web/build.mjs: on the web these two are downloaded, and only used when they are the right ones
const grab = async f => {
  const h = MARK[f], r = await fetch(new URL(f + (h ? '?v=' + h.slice(0, 12) : ''), import.meta.url)), b = await r.arrayBuffer();
  if (h && [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('') !== h) throw Error('not the right file: ' + f); return new Uint8Array(b);
};
const ready = (async () => { ort.env.wasm.wasmBinary = await grab('ort-wasm-simd-threaded.wasm'); return ort.InferenceSession.create(await grab('pose.onnx'), {executionProviders:['wasm']}); })();
ready.then(() => postMessage({ready:1}), e => postMessage({fail:String(e)}));
const best = (d, at, n) => { let v = -9, k = 0; for (let i = 0; i < n; i++) if (d[at + i] > v) { v = d[at + i]; k = i; } return [k / 2, v]; };
onmessage = async ({data:{id, px}}) => {
  try {
    const s = await ready, d = new Uint8ClampedArray(px);
    for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) inp[c * N + i] = (d[i * 4 + c] - MEAN[c]) / STD[c];
    const o = await s.run({[s.inputNames[0]]: new ort.Tensor('float32', inp, [1, 3, 256, 192])}), X = o[s.outputNames[0]], Y = o[s.outputNames[1]], K = [];
    for (let j = 0; j < X.dims[1]; j++) { const [x, a] = best(X.data, j * X.dims[2], X.dims[2]), [y, b] = best(Y.data, j * Y.dims[2], Y.dims[2]); K.push([x, y, Math.min(a, b)]); }
    postMessage({id, K});
  } catch (e) { postMessage({id, err:String(e)}); }
};
