/* Turns a pose, written in a few plain numbers, into where every bone is. Metres; x is the figure's left, y up, z the way it faces.
   One side is written and the other mirrors it, unless a name ending in R says otherwise. No drawing here, so it can be checked in Node. */
import {MID, SIDE, BONES} from './mesh.js';

export const add = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]], sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]], mul = (a, k) => [a[0]*k, a[1]*k, a[2]*k];
export const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2], len = a => Math.hypot(a[0], a[1], a[2]), cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
export const unit = a => { const l = len(a) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }, mid = (a, b) => mul(add(a, b), .5), off = (a, d) => sub(a, mul(d, dot(a, d)));   // off: what is left of a at right angles to d
const RAD = Math.PI / 180;
/* 3 × 3 turns, kept by rows */
export const app = (M, v) => [M[0]*v[0]+M[1]*v[1]+M[2]*v[2], M[3]*v[0]+M[4]*v[1]+M[5]*v[2], M[6]*v[0]+M[7]*v[1]+M[8]*v[2]];
const mm = (A, B) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(A[i*3]*B[j] + A[i*3+1]*B[j+3] + A[i*3+2]*B[j+6]); return o; };
const tr = A => [A[0],A[3],A[6], A[1],A[4],A[7], A[2],A[5],A[8]];
const rx = d => { const c = Math.cos(d*RAD), s = Math.sin(d*RAD); return [1,0,0, 0,c,-s, 0,s,c]; }, ry = d => { const c = Math.cos(d*RAD), s = Math.sin(d*RAD); return [c,0,s, 0,1,0, -s,0,c]; }, rz = d => { const c = Math.cos(d*RAD), s = Math.sin(d*RAD); return [c,-s,0, s,c,0, 0,0,1]; };
export const turn = (a, d) => { const [x,y,z] = unit(a), c = Math.cos(d*RAD), s = Math.sin(d*RAD), t = 1-c; return [t*x*x+c, t*x*y-s*z, t*x*z+s*y, t*x*y+s*z, t*y*y+c, t*y*z-s*x, t*x*z-s*y, t*y*z+s*x, t*z*z+c]; };
const cols = (a, b, c) => [a[0],b[0],c[0], a[1],b[1],c[1], a[2],b[2],c[2]];
const frame = (d, h) => { const a = unit(d), b = unit(off(h, a)); return cols(a, b, cross(a, b)); };                 // from a direction and roughly which way is sideways
const swing = (a, b) => { const c = cross(a, b), s = len(c); return s < 1e-6 ? [1,0,0,0,1,0,0,0,1] : turn(c, Math.atan2(s, dot(a, b)) / RAD); };   // the shortest turn from a to b
const part = (R, k) => { const c = Math.min(1, Math.max(-1, (R[0]+R[4]+R[8]-1)/2)), a = Math.acos(c); if (a < 1e-4) return R; return turn([R[7]-R[5], R[2]-R[6], R[3]-R[1]], a / RAD * k); };
const blend = (A, B, k) => mm(part(mm(B, tr(A)), k), A);

const flip = v => [-v[0], ...v.slice(1)], REST = [SIDE, Object.fromEntries(Object.entries(SIDE).map(([k, v]) => [k, flip(v)]))];
const L = {ua:len(sub(SIDE.elb, SIDE.sho)), fa:len(sub(SIDE.wri, SIDE.elb)), th:len(sub(SIDE.knee, SIDE.hip)), sh:len(sub(SIDE.ank, SIDE.knee))};
export const SIZE = {...L, grip:len(sub(SIDE.grip, SIDE.wri)), shoulder:SIDE.sho[0], hip:SIDE.hip[0], stand:MID.pelvis[1]};
const HAND = Math.sign(dot(cross(SIDE.f, SIDE.s), SIDE.n));                          // which way round the palm is on the left
const BALL = [SIDE.toe[0], 0, SIDE.toe[2]];                                           // under the ball of the foot, on the sole
const bend = d => Math.sqrt(Math.max(0, L.ua**2 + L.fa**2 + 2*L.ua*L.fa*Math.cos(d*RAD)));

/* defaults: standing, arms at the sides */
const BASE = {p:[0, MID.pelvis[1], 0], pt:0, py:0, pr:0, st:0, sy:0, sr:0, ht:0, sh:0, sp:0, fp:0, fy:12, af:0, wf:0, open:0};
const SOFT = (a, b, x) => { const t = Math.min(1, Math.max(0, (x-a)/(b-a))); return t*t*(3-2*t); };
export const NEUTRAL = -28, PALMUP = -112;   // how far the palm is turned against the elbow, for tq
const PAIRS = ['h','hc','ua','fa','uc','fc','el','elc','th','thc','hn','hf','f','fd','fu','kn','tl','sl','tlc','slc'], ONES = ['fp','fy','af','sh','sp','wf','open','tq'], ANG = new Set(['ua','fa','uc','fc','el','elc','th','thc','hn','hf','fd','fu','kn','tl','sl','tlc','slc']);
export const pose = o => { const q = {...BASE, ...o}; for (const n of ['f','fR']) if (q[n]?.length === 2) q[n] = [q[n][0], 0, q[n][1]]; return q; };
/* between two poses. Places move straight, directions swing round */
const slerp = (a, b, k) => { a = unit(a); b = unit(b); const w = Math.acos(Math.min(1, Math.max(-1, dot(a, b)))); if (w < 1e-3) return b; return add(mul(a, Math.sin((1-k)*w)/Math.sin(w)), mul(b, Math.sin(k*w)/Math.sin(w))); };
export function between(a, b, k) { const o = {}; for (const n in {...a, ...b}) { const x = a[n] ?? b[n], y = b[n] ?? a[n]; o[n] = typeof x === 'number' ? x + (y - x) * k : Array.isArray(x) ? ANG.has(n.replace(/R$/, '')) ? slerp(x, y, k) : x.map((v, i) => v + (y[i] - v) * k) : x; } return o; }
/* the same pose the other way round */
export const mirror = o => { const q = {...o}; for (const n of PAIRS) { const l = o[n], r = o[n+'R']; if (l || r) { q[n] = flip(r || flip(l)); q[n+'R'] = flip(l || flip(r)); } } for (const n of ONES) if (n+'R' in o) { q[n] = o[n+'R']; q[n+'R'] = o[n]; } for (const n of ['py','pr','sy','sr']) if (q[n]) q[n] = -q[n]; if (q.p) q.p = flip(q.p); return q; };

function limb(A, T, a, b, pole) { let d = sub(T, A), D = len(d); const over = D - (a + b), u = unit(d); D = Math.min(D, (a + b) * .9995); D = Math.max(D, Math.abs(a - b) * 1.02); const x = (a*a - b*b + D*D) / (2*D), h = Math.sqrt(Math.max(0, a*a - x*x)), e = unit(off(pole, u)); const J = add(A, add(mul(u, x), mul(e, h))); return {J, E:add(A, mul(u, D)), e, over}; }

/* every bone of a pose: {bone: [turn, where its joint is, where that joint was at rest]}, plus the points props hang on */
export function solve(o) {
  const B = {}, bad = {}, own = {};   // own: the right side says how it is placed in its own way, so the left side's way is not mirrored onto it
  for (const G of [[['h','hc'], ['ua','uc','fa','fc','th','thc','tq']], [['ua','uc'], ['h','hc','th','thc','tq']], [['f'], ['tl','tlc','sl','slc']], [['tl','tlc'], ['f','fd','fu']]]) if (G[0].some(n => o[n+'R'])) for (const n of G[1]) if (!(n+'R' in o)) own[n] = 1;
  const get = (n, s) => s ? (o[n+'R'] ?? (o[n] && !own[n] ? flip(o[n]) : undefined)) : o[n], one = (n, s) => s && n+'R' in o ? o[n+'R'] : s && own[n] ? undefined : o[n];
  const Rp = mm(ry(o.py), mm(rx(o.pt), rz(o.pr))); let P = o.p;
  if (o.kp) { const k = add(app(Rp, sub(SIDE.hip, MID.pelvis)), mul(unit(o.tl), L.th)); P = [P[0], o.kp[0] - k[1], o.kp[1] - k[2]]; }                  // kneeling: the knees stay where they are
  B.pelvis = [Rp, P, MID.pelvis];
  const bit = k => mm(ry(o.sy*k), mm(rx(o.st*k), rz(o.sr*k)));
  const Rs = mm(Rp, bit(.45)), S = add(P, app(Rp, sub(MID.spine, MID.pelvis))); B.spine = [Rs, S, MID.spine];
  const Rc = mm(Rs, bit(.55)), C = add(S, app(Rs, sub(MID.chest, MID.spine))); B.chest = [Rc, C, MID.chest];
  const Rn = mm(Rc, rx(o.ht*.5)), Nk = add(C, app(Rc, sub(MID.neck, MID.chest))); B.neck = [Rn, Nk, MID.neck];
  const Rh = mm(Rn, rx(o.ht*.5)), Hd = add(Nk, app(Rn, sub(MID.head, MID.neck))); B.head = [Rh, Hd, MID.head];
  const onChest = v => add(C, app(Rc, sub(v, MID.chest))), O = onChest([0, SIDE.sho[1], SIDE.sho[2]]), inv = tr(Rc);   // O: between the shoulders
  const out = {B, bad, chest:Rc, O, sho:[], elb:[], wri:[], hand:[], thumb:[], palm:[], hip:[], knee:[], ank:[], ball:[], toe:[], heel:[], head:add(Hd, app(Rh, [0,.12,.0])), neck:Nk, pel:P, mid:C, spine:S};
  for (const s of [0, 1]) {
    const q = REST[s], x = s ? '.R' : '.L', g = s ? -1 : 1, W = v => v && app(Rc, v);
    /* arms */
    const T = get('h', s) || (get('hc', s) && add(O, W(get('hc', s)))), U = get('ua', s) || W(get('uc', s)) || (T ? null : W([.1*g, -1, .03])), F = get('fa', s) || W(get('fc', s)) || U;
    const pole = get('el', s) || W(get('elc', s)) || W([.35*g, -1, -.45]), opn = one('open', s);
    let th = get('th', s) || W(get('thc', s)), clav = [Rc, onChest(q.clav), q.clav], sho, elb, wri, Rw, over = 0, dir = U ? unit(U) : null;
    const hn = get('hn', s), hf = get('hf', s), tq = one('tq', s), u0 = unit(sub(q.elb, q.sho)), f0 = unit(sub(q.wri, q.elb)), h0 = unit(cross(u0, f0));
    let fd = null, Rf, Ru, fold;
    const hinge = () => { const u = unit(sub(elb, sho)), f = unit(sub(wri, elb)); let h = cross(u, f); fold = Math.atan2(len(h), dot(u, f)) / RAD; if (fold < 4) h = cross(unit(off(pole, u)), u); h = unit(h); Ru = mm(frame(u, h), tr(frame(u0, h0))); Rf = mm(frame(f, h), tr(frame(f0, h0))); return f; };
    const twist = f => { const a = unit(off(app(Rf, q.s), f)), b = unit(off(app(Rw, q.s), f)); return Math.atan2(dot(cross(a, b), f), dot(a, b)) / RAD * g; };
    for (let k = 0; k < (U ? 5 : 14); k++) {
      const c = app(inv, dir || unit(sub(T, onChest(q.sho)))), el = Math.asin(Math.min(1, Math.max(-1, c[1]))) / RAD;
      const up = Math.max(0, el + 20) * .24 + one('sh', s), fw = c[2] * 10 * Math.max(0, 1 - Math.max(0, el) / 90) + one('sp', s);
      clav = [mm(Rc, mm(rz(up * g), ry(-fw * g))), clav[1], q.clav]; sho = add(clav[1], app(clav[0], sub(q.sho, q.clav)));
      if (U) { elb = add(sho, mul(unit(U), L.ua)); wri = add(elb, mul(unit(F), L.fa)); }
      if (wri) hinge(); const now = wri ? unit(sub(wri, elb)) : unit(sub(T, sho)); fd = fd && !U ? unit(add(fd, now)) : now;
      if (hn && hf) { const n = unit(hn), f = unit(off(hf, n)); Rw = mm(cols(mul(cross(n, f), HAND * g), f, n), tr(cols(q.s, q.f, q.n))); }
      else { const t = tq !== undefined && Rf ? app(turn(fd, tq * g), unit(off(app(Rf, q.s), fd))) : th ? unit(th) : unit(off(app(clav[0], q.s), fd)); let f = unit(off(fd, t)), n = mul(cross(f, t), HAND * g); if (one('wf', s)) { const Z = turn(cross(f, n), one('wf', s)); f = app(Z, f); n = app(Z, n); } Rw = mm(cols(t, f, n), tr(cols(q.s, q.f, q.n))); }
      if (!U) { const r = limb(sho, sub(T, app(Rw, sub(opn > .5 ? q.palm : q.grip, q.wri))), L.ua, L.fa, pole); elb = r.J; wri = r.E; over = r.over; }
      dir = unit(sub(elb, sho));
    }
    const u = unit(sub(elb, sho)), f = hinge(); let tw = twist(f);
    /* a straight arm can roll at the shoulder, so the forearm need not do all the turning */
    const ease = 1 - SOFT(12, 45, fold), want = Math.min(20, Math.max(-85, tw)), roll = (tw - want) * ease; if (roll) { Ru = mm(turn(u, roll * g), Ru); Rf = mm(turn(f, roll * g), Rf); tw -= roll; }
    const Sw = mm(swing(app(clav[0], u0), u), clav[0]);
    const Rf2 = mm(turn(f, tw * g * .62), Rf), Rf1 = mm(turn(f, tw * g * .12), Rf);
    Object.assign(B, {['clav'+x]:clav, ['ua1'+x]:[blend(Sw, Ru, .45), sho, q.sho], ['ua2'+x]:[Ru, sho, q.sho], ['fa1'+x]:[Rf1, elb, q.elb], ['fa2'+x]:[Rf2, elb, q.elb], ['hand'+x]:[Rw, wri, q.wri]});
    const grip = add(wri, app(Rw, sub(q.grip, q.wri)));
    out.sho.push(sho); out.elb.push(elb); out.wri.push(wri); out.hand.push(opn > .5 ? add(wri, app(Rw, sub(q.palm, q.wri))) : grip); out.thumb.push(app(Rw, q.s)); out.palm.push(app(Rw, q.n));
    bad['reach'+x] = Math.max(0, over); bad['twist'+x] = tw; bad['elbow'+x] = fold; bad['wrist'+x] = Math.acos(Math.min(1, Math.max(-1, dot(f, app(Rw, q.f))))) / RAD;
    /* legs */
    const hip = add(P, app(Rp, sub(q.hip, MID.pelvis))), Wp = v => v && app(Rp, v), tl = get('tl', s) || Wp(get('tlc', s)), kn0 = get('kn', s); let knee, ank, Rt, kpole, lo = 0;
    if (tl) { const sl = get('sl', s) || Wp(get('slc', s)) || tl; knee = add(hip, mul(unit(tl), L.th)); ank = add(knee, mul(unit(sl), L.sh)); kpole = kn0 || Wp([0, 0, 1]); }
    else {
      const yaw = one('fy', s) * g, fp = one('fp', s), fu = unit(get('fu', s) || [0, 1, 0]), fd = unit(off(get('fd', s) || [Math.sin(yaw*RAD), 0, Math.cos(yaw*RAD)], fu)), Z = mm(turn(cross(fu, fd), fp), frame3(fd, fu)); Rt = mm(Z, tr(frame3([0,0,1], [0,1,0])));
      const b = s ? flip(BALL) : BALL, f = get('f', s) || [b[0], 0, b[2]], at = f.length === 2 ? [f[0], 0, f[1]] : f;
      kpole = kn0 || add(mul(fd, 1), mul(fu, .15)); const r = limb(hip, add(at, app(Rt, sub(q.ank, b))), L.th, L.sh, kpole); knee = r.J; ank = r.E; lo = r.over;
    }
    const t = unit(sub(knee, hip)), c = unit(sub(ank, knee)); let kh = cross(t, c), kf = Math.atan2(len(kh), dot(t, c)) / RAD; if (kf < 5) kh = cross(t, unit(off(kpole, t))); else kh = mul(kh, 1); kh = unit(kf < 5 ? mul(kh, -1) : kh);
    const t0 = unit(sub(q.knee, q.hip)), c0 = unit(sub(q.ank, q.knee)), k0 = unit(cross([0,0,1], t0));   // at rest the knees point forward
    const Rth = mm(frame(t, kh), tr(frame(t0, k0))), Rsh = mm(frame(c, kh), tr(frame(c0, k0))), Sl = mm(swing(app(Rp, t0), t), Rp);
    if (!Rt) Rt = mm(turn(app(Rsh, k0), -one('af', s)), Rsh);
    const lift = one('fp', s), toeR = lift > 0 && !tl ? mm(turn(app(Rt, [1,0,0]), -lift), Rt) : Rt, toe = add(ank, app(Rt, sub(q.toe, q.ank)));
    Object.assign(B, {['th1'+x]:[blend(Sl, Rth, .45), hip, q.hip], ['th2'+x]:[Rth, hip, q.hip], ['sh'+x]:[Rsh, knee, q.knee], ['foot'+x]:[Rt, ank, q.ank], ['toe'+x]:[toeR, toe, q.toe]});
    out.hip.push(hip); out.knee.push(knee); out.ank.push(ank); out.toe.push(add(toe, app(toeR, [0, 0, .085]))); out.ball.push(add(ank, app(Rt, sub(s ? flip(BALL) : BALL, q.ank)))); out.heel.push(add(ank, app(Rt, [0, -q.ank[1], -.055])));
    bad['step'+x] = Math.max(0, lo); bad['knee'+x] = kf; bad['ankle'+x] = Math.asin(Math.min(1, Math.max(-1, dot(app(Rt, [0,0,1]), c)))) / RAD;
  }
  return out;
}
const frame3 = (z, y) => { const c = unit(z), b = unit(off(y, c)); return cols(cross(b, c), b, c); };
/* where an arm bent this much puts the hand, along a direction from the shoulder */
export const reach = (d, deg) => mul(unit(d), bend(deg) + SIZE.grip * .97);
/* bone turns ready for the graphics chip: 3 rows of 4 each, in BONES order */
export function pack(out, buf = new Float32Array(BONES.length * 12)) { BONES.forEach((n, i) => { const [R, at, was] = out.B[n], t = sub(at, app(R, was)); for (let r = 0; r < 3; r++) { buf[i*12+r*4] = R[r*3]; buf[i*12+r*4+1] = R[r*3+1]; buf[i*12+r*4+2] = R[r*3+2]; buf[i*12+r*4+3] = t[r]; } }); return buf; }
/* one point of the skin, for checks */
export const skin = (M, p, b, w) => { const o = [0,0,0]; for (let k = 0; k < 3; k++) for (let r = 0; r < 3; r++) { const i = b[k]*12 + r*4; o[r] += w[k] * (M[i]*p[0] + M[i+1]*p[1] + M[i+2]*p[2] + M[i+3]); } return o; };
