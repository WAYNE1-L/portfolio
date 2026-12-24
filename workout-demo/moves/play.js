/* Timing and framing: which pose at which moment, and how far back to stand so nothing is cut off. No drawing here. */
import {solve, between, add, mul, dot, unit, cross} from './rig.js';
import {M} from './list.js';

const ease = x => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, x)))) / 2, LIFT = 1.15, LOWER = 1.6;
const cache = {};
/* one time round: [from, to, seconds, rest before setting off] */
export function plan(n) {
  if (cache[n]) return cache[n]; const m = M[n]; if (!m) return null; const K = m.k, q = K.length;
  const seg = q === 2 && !m.loop ? [[0, 1, m.dn ? LOWER : LIFT, .55], [1, 0, m.dn ? LIFT : LOWER, .35]] : K.map((_, i) => [i, (i+1) % q, m.t?.[i] ?? 1.2, m.hold?.[i] ?? .3]);
  return cache[n] = {m, seg, all:seg.reduce((s, x) => s + x[2] + x[3], 0), first:solve(K[0])};
}
/* everything there is to draw at one moment */
export function scene(n, t) {
  const c = plan(n), {m} = c; let x = ((t % c.all) + c.all) % c.all, i = 0; while (i < c.seg.length - 1 && x >= c.seg[i][2] + c.seg[i][3]) x -= c.seg[i][2] + c.seg[i++][3];
  const [a, b, d, h] = c.seg[i], k = ease((x - h) / d); return at(n, a, b, k);
}
/* a path that is not a straight line: how far off it is halfway */
const bowed = (o, w, s) => { for (const n in w) o[n] = typeof w[n] === 'number' ? (o[n] || 0) + w[n] * s : add(o[n], mul(w[n], s)); return o; };
export function at(n, a, b, k) { const c = plan(n), {m} = c, rig = solve(k <= 0 ? m.k[a] : k >= 1 ? m.k[b] : bowed(between(m.k[a], m.k[b], k), Array.isArray(m.bow) ? m.bow[a] : m.bow, Math.sin(Math.PI * k))), two = m.k.length === 2, u = two ? (a ? 1 - k : k) : 0; return {rig, kit:m.kit(rig, c.first, u), open:m.open || 0, one:m.one, u}; }

/* the points that have to stay in the picture */
const outline = c => { if (c.pts) return c.pts; const P = []; for (const [a, b] of c.seg.slice(0, c.m.k.length > 2 ? 4 : 1)) for (const k of [0, .5, 1]) { const s = at(c.m.name, a, b, k), r = s.rig; for (const p of [r.head]) P.push([p, .13]); for (const p of [...r.elb, ...r.hand, ...r.knee, ...r.toe, ...r.heel, ...r.sho]) P.push([p, .06]); P.push([r.pel, .13], [r.mid, .13]); for (const t of s.kit) if (!t.free) { if (t.k === 'c') { P.push([t.a, t.r], [t.b, t.r]); } else P.push([t.c, Math.max(...(t.h || [t.r])) * .8]); } } return c.pts = P; };
export function box(n, yaw, tilt) {
  const c = plan(n), y = yaw * Math.PI / 180, x = tilt * Math.PI / 180, F = [Math.sin(y)*Math.cos(x), Math.sin(x), Math.cos(y)*Math.cos(x)], R = unit(cross([0,1,0], F)), U = cross(F, R), lo = [9,9,9], hi = [-9,-9,-9];
  for (const [p, r] of outline(c)) [R, U, F].forEach((d, i) => { const v = dot(p, d); lo[i] = Math.min(lo[i], v - r); hi[i] = Math.max(hi[i], v + r); });
  const m = lo.map((v, i) => (v + hi[i]) / 2); return {c:add(add(mul(R, m[0]), mul(U, m[1])), mul(F, m[2])), w:hi[0] - lo[0], h:hi[1] - lo[1], d:(hi[2] - lo[2]) * .28};
}
export const view = n => ({yaw:M[n].turn ?? 45, tilt:M[n].tilt ?? 8});
export const has = n => !!M[n];
