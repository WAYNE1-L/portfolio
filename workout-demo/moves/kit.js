/* The equipment. Each piece is a list of simple solids: c rod from a to b, s ball, b box, p cushion.
   t is the colour: 0 bright steel, 1 painted frame, 2 rubber and pads. free: may run out of the picture. */
import {add, sub, mul, unit, cross, dot, len, mid, off, app} from './rig.js';
const X = [1,0,0], Y = [0,1,0];
export const rod = (a, b, r = .013, t = 0, o) => ({k:'c', a, b, r, t, ...o}), ball = (c, r, t = 0) => ({k:'s', c, r, t}), box = (c, h, t = 1, o) => ({k:'b', c, h, t, ...o}), pad = (c, h, o) => ({k:'p', c, h, t:2, ...o});
const disc = (c, ax, r, w, t = 2) => rod(add(c, mul(ax, -w/2)), add(c, mul(ax, w/2)), r, t);
/* along the line between the hands */
const line = r => { const c = mid(...r.hand), a = unit(sub(r.hand[0], r.hand[1])); return [c, a]; };

export const bar = (r, {half = .92, plates = [.21, .21], at = .66, c, a} = {}) => { const [c0, a0] = c ? [c, a || X] : line(r), p = x => add(c0, mul(a0, x)), o = [rod(p(-half), p(half), .0135)]; for (const s of [-1, 1]) { o.push(rod(p(s*(at-.035)), p(s*half), .024)); plates.forEach((R, i) => o.push(disc(p(s*(at + .02 + i*.042)), a0, R, .036))); } return o; };
/* the bent bar: it slants through each hand the way the thumbs point */
export const ez = r => { const [c, a] = line(r), w = Math.max(.08, len(sub(r.hand[0], r.hand[1]))/2), T = r.thumb[0], g = dot(T, a), e = off(T, a), k = Math.min(.55, Math.max(.38, len(e) / (Math.abs(g) || 1))) * .055, d = mul(unit(e), Math.sign(g)), p = ([x, y]) => add(add(c, mul(a, x)), mul(d, y)), L = [[.62,0], [w+.11,0], [w+.055,k], [w-.055,-k], [0,k*.6]], P = [...L, ...L.slice(0, 4).reverse().map(([x, y]) => [-x, y])].map(p), out = P.slice(1).map((q, i) => rod(P[i], q, .0135)); for (const s of [-1, 1]) { out.push(rod(p([s*.40,0]), p([s*.62,0]), .022)); for (const i of [0, 1]) out.push(disc(p([s*(.45 + i*.038),0]), a, .125, .032)); } return out; };
export const db = (r, {side, R = .062, L = .058} = {}) => [0, 1].filter(s => side === undefined || s === side).flatMap(s => { const c = r.hand[s], a = r.thumb[s], o = [rod(add(c, mul(a, -.07)), add(c, mul(a, .07)), .014)]; for (const k of [-1, 1]) o.push(disc(add(c, mul(a, k * (.066 + L/2))), a, R, L), disc(add(c, mul(a, k * (.066 + L + .004))), a, R * .55, .012, 0)); return o; });
/* one dumbbell held by both hands */
export const bell = (c, a, {R = .075, L = .07} = {}) => [rod(add(c, mul(a, -.07)), add(c, mul(a, .07)), .015), ...[-1, 1].map(k => disc(add(c, mul(a, k * (.066 + L/2))), a, R, L))];

export const flat = (Y0, {z0 = -.82, z1 = .16, w = .14} = {}) => [pad([0, Y0-.04, (z0+z1)/2], [w, .04, (z1-z0)/2]), ...[z0+.12, z1-.12].flatMap(z => [rod([0, Y0-.07, z], [0, .03, z], .026, 1), rod([-.2, .025, z], [.2, .025, z], .024, 1)]), rod([0, .025, z0+.12], [0, .025, z1-.12], .02, 1)];
/* a pad flat against the back (or, side 1, the chest) of a pose */
export const against = (r, side = -1, {y0 = -.04, y1 = .62, w = .15, gap = side < 0 ? .088 : .15, thick = .035, legs = 1} = {}) => { const R = r.chest, n = app(R, [0,0,side]), u = app(R, Y), c = add(add(sub(r.O, mul(u, .451)), mul(u, (y0+y1)/2)), mul(n, gap + thick)), o = [pad(c, [w, (y1-y0)/2, thick], {up:u, to:n})]; if (legs) { const m = add(c, mul(n, thick)), q = add(m, mul(u, (y1-y0)*.18)), lo = Math.max(.03, 0); o.push(rod(q, [0, lo, q[2] + n[2]*.06], .026, 1), rod([-.22, .025, q[2] + n[2]*.06], [.22, .025, q[2] + n[2]*.06], .024, 1)); } return o; };
export const seat = (r, {gap = .087, z = .1, l = .19, w = .17, post = 1, tip = 0} = {}) => { const p = r.pel, up = [0, Math.cos(tip), -Math.sin(tip)], c = [0, p[1]-gap-.035, p[2]+z]; return [pad(c, [w, .035, l], {up, to:[0, Math.sin(tip), Math.cos(tip)]}), ...(post ? [rod([0, c[1]-.03, c[2]], [0, .03, c[2]], .03, 1), rod([0, .025, c[2]-.28], [0, .025, c[2]+.28], .024, 1), rod([-.2, .025, c[2]], [.2, .025, c[2]], .022, 1)] : [])]; };

/* a stack of plates on two rods; what is lifted rises with u */
export const stack = ([x, z], u, {h = 1.5, w = .13, d = .07, turn = 0} = {}) => { const lift = u * .32, out = [], side = turn ? [0,0,1] : X, up = Y, at = (a, y) => [x + side[0]*a, y, z + side[2]*a], hb = turn ? [d, 0, w] : [w, 0, d]; for (const s of [-1, 1]) out.push(rod(at(s*w*.62, .05), at(s*w*.62, h), .01, 0, {free:1}), box(at(s*(w+.035), h/2), turn ? [.028, h/2, .02] : [.02, h/2, .028], 1, {free:1})); out.push(box([x, h, z], turn ? [.035, .025, w+.055] : [w+.055, .025, .035], 1, {free:1}), box([x, .03, z], turn ? [d+.05, .03, w+.055] : [w+.055, .03, d+.05], 1)); for (let i = 0; i < 11; i++) { const y = .1 + i*.052 + (i > 5 ? lift : 0); out.push(box([x, y, z], [hb[0], .0225, hb[2]], 2)); } return out; };
/* cable from a pulley to a point */
export const wire = (a, b) => rod(a, b, .0045, 0);
export const pulley = (c, ax = X) => [disc(c, ax, .045, .022, 1), disc(c, ax, .018, .03, 0)];
export const column = ([x, z], y1, o = {}) => [box([x, y1/2, z], [.035, y1/2, .035], 1, {free:1, ...o}), box([x, .025, z], [.22, .025, .16], 1)];
export const handleBar = (r, {half = .24, bent = 0} = {}) => { const [c, a] = line(r), w = Math.max(half, len(sub(r.hand[0], r.hand[1]))/2 + .06); if (!bent) return [rod(add(c, mul(a, -w)), add(c, mul(a, w)), .0135)]; const q = [0, -bent, 0], i = w - .13; return [rod(add(c, mul(a, -i)), add(c, mul(a, i)), .0135), ...[-1, 1].map(s => rod(add(c, mul(a, s*i)), add(add(c, mul(a, s*w)), q), .0135))]; };
export const rope = (r, knot) => r.hand.flatMap((h, s) => { const e = add(h, mul(r.thumb[s], -.085)); return [rod(knot, h, .013, 2), rod(h, e, .013, 2), ball(e, .024, 2)]; });
export const dee = (h, ax, from) => { const a = unit(ax), p = add(h, mul(a, .062)), q = add(h, mul(a, -.062)), k = add(h, mul(unit(sub(from, h)), .11)); return [rod(p, q, .015, 2), rod(p, k, .006, 0), rod(q, k, .006, 0)]; };
/* grips on the arms of a machine: a handle in each hand and a beam back to the pivot */
export const levers = (r, piv, {t = 1, ax, w = .02} = {}) => r.hand.flatMap((h, s) => { const P = [s ? -piv[0] : piv[0], piv[1], piv[2]], a = ax ? unit(ax) : r.thumb[s], e = add(h, mul(a, .085 * (ax ? 1 : -1))); return [rod(add(h, mul(a, -.08)), add(h, mul(a, .08)), .016, 2), rod(e, P, w, t), disc(P, X, .045, .05, 1)]; });
export const posts = (x, z, h) => [-1, 1].flatMap(s => [rod([s*x, .02, z], [s*x, h, z], .024, 1, {free:1}), rod([s*x, .025, z-.3], [s*x, .025, z+.3], .024, 1)]);
export const rails = (z, h = 2.05, x = .60) => [-1, 1].flatMap(s => [rod([s*x, .02, z], [s*x, h, z], .017, 0, {free:1}), box([s*x, .025, z], [.05, .025, .26], 1)]).concat(rod([-x, h, z], [x, h, z], .022, 1, {free:1}));
export const plateOn = (c, ax, R = .2, n = 2, dir = 1) => Array.from({length:n}, (_, i) => disc(add(c, mul(ax, dir * (.03 + i*.042))), ax, R, .036));
