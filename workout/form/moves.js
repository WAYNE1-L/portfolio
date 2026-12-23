/* From body points to reps, phases and numbers. No drawing here, so tests can feed it made-up movement. */
export const HZ = 30;
const med = a => { const b = [...a].sort((x, y) => x - y), n = b.length; return n ? (b[(n - 1) >> 1] + b[n >> 1]) / 2 : 0; }, avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pct = (a, q) => { const b = [...a].sort((x, y) => x - y); return b[Math.round((b.length - 1) * q)]; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), DEG = 180 / Math.PI;
const angle = (a, b, c) => { const u = Math.atan2(a[1] - b[1], a[0] - b[0]) - Math.atan2(c[1] - b[1], c[0] - b[0]); const d = Math.abs(u * DEG) % 360; return d > 180 ? 360 - d : d; };

/* ---------- even steps, shaking and jumps removed ---------- */
export function smooth(F) {
  const t0 = F[0].t, n = Math.max(2, Math.floor((F.at(-1).t - t0) * HZ) + 1), J = F[0].K.length, G = Array.from({length:n}, () => Array(J));
  const size = med(F.map(f => Math.max(dist(f.K[5], f.K[6]), dist(f.K[5], f.K[11])))) || 1;
  for (let j = 0; j < J; j++) {
    const P = F.map((f, i) => { const near = F.slice(Math.max(0, i - 3), i + 4).map(g => g.K[j]), [x, y, c] = f.K[j]; return [x, y, Math.hypot(x - med(near.map(p => p[0])), y - med(near.map(p => p[1]))) > size * .22 ? 0 : clamp(c, 0, 1)]; });
    let a = 0;
    for (let i = 0; i < n; i++) {
      const t = t0 + i / HZ; while (a < F.length && F[a].t < t - .5) a++;
      let w = 0, x = 0, y = 0, c = 0, wc = 0;
      for (const s of [.055, .18]) { w = x = y = c = wc = 0; for (let k = a; k < F.length && F[k].t < t + .5; k++) { const g = Math.exp(-(((F[k].t - t) / s) ** 2) / 2), q = g * Math.max(.0001, P[k][2] - .1) ** 2; w += q; x += q * P[k][0]; y += q * P[k][1]; c += g * P[k][2]; wc += g; } if (w > .02) break; }
      G[i][j] = w ? [x / w, y / w, wc ? c / wc : 0] : [...(G[i - 1]?.[j] || F[0].K[j])];
    }
  }
  return {t0, n, G, dur:(n - 1) / HZ};
}
export const at = (T, t) => { const u = clamp((t - T.t0) * HZ, 0, T.n - 1), i = Math.floor(u), k = u - i, a = T.G[i], b = T.G[Math.min(T.n - 1, i + 1)]; return a.map((p, j) => [p[0] + (b[j][0] - p[0]) * k, p[1] + (b[j][1] - p[1]) * k, p[2]]); };

/* ---------- what kind of movement ---------- */
const NONE = /^(?!push up).*plank$|isometric|\bcarry\b|(backward|yoke|farmer.s|monster) walk|sled (drag|push$)|sled drags|backward drag|drag with press|conan|wheel$(?!out)|crawl|wind sprints|power stairs|rope climb|get-up|battling|balance board|downward facing|flutter|crucifix|dead bug|heel touch|pallof|spell caster|judo|pirate ships|car drivers|wipers|halo|figure 8|between the legs|180.s|russian|plate twist|barbell twist|full twist|^(cable )?(ex|in)ternal rotation|^(?!.*crunch).*side bend|windmill|bent press/i;   // held still, walking about, or turning: nothing goes up and down once a rep
const JUMP = [[/push[- ]?up|drop push/i,'press'],[/slam|swings?$/i,'oly'],[/(star|rocket|split|scissors) jump|knee tuck/i,'squat']];   // the other jumps and throws travel, or are over at once
const KIND = [[/shrug|scapular|incline shoulder raise/i,'shrug'],[/calf/i,'calf'],[/adduct/i,'hadd'],[/abduct/i,'habd'],
  [/skull|triceps? (press|ext|overhead|kickback)|(jm|tate) press|body-up|overhead triceps|press to chin/i,'ext'],
  [/^(?!.*(squat|deadlift|balance|clean pull|snatch pull)).*(clean|snatch|swing|high pull\b|slam|wood chop|cable lift|atlas|keg|sandbag|tire flip|log lift|circus|rack delivery)/i,'oly'],
  [/straight-arm (?!.*raise)|^(?!front raise).*pullover|incline pushdown|incline bench pulldown/i,'sapd'],[/pull ?downs?|pull[- ]?ups?\b|multi-pull|\bchin|muscle up|london bridges/i,'pull'],
  [/^(?!.*\brow).*rear[- ](delt|lateral)|reverse fly|back fly|pull apart/i,'rfly'],[/upright|lateral|front raise|y raise|scaption|power partials|deltoid raise|delt raise|plate raise|dumbbell raise|straight raises|raise over head/i,'raise'],
  [/face pull|\brows?\b|bench pull/i,'row'],[/fly|pec deck|cross ?over|iron cross|around the worlds/i,'fly'],[/kneeling squat/i,'hinge'],[/jerk(?! dip)|thruster/i,'press'],[/leg press|squat|lunge|step[- ]?ups?\b|snatch balance/i,'squat'],[/leg ext/i,'lext'],[/leg curl|hamstring curl|nordic|manual hamstring|hamstring slides|ham raise/i,'lcurl'],[/hip flexion/i,'abs'],
  [/deadlift|good morning|rack pull|hinge|hip (thrust|ext|lift)|bridge|hyperext|back extension|pull through|glute kick|leg lift|stiff leg|(clean|snatch) pull/i,'hinge'],[/curl/i,'curl'],[/press(?!down)|push[- ]?ups?\b|dips?\b|bench|jammer/i,'press'],[/tricep|pushdown/i,'ext']];
const BY = {Chest:'press', Back:'row', Traps:'shrug', 'Lower back':'hinge', Shoulders:'press', 'Rear delts':'rfly', Biceps:'curl', Triceps:'ext', Forearms:'none', Neck:'none', Quads:'squat', Hamstrings:'hinge', Glutes:'hinge', 'Inner thighs':'hadd', 'Outer hips':'habd', Calves:'calf', Abs:'abs'};
/* n: the English name, m: where its sets count. f: what the library knows: p the muscle it is really for, t 's' a stretch, 'c' cardio, 'p' a jump. 'none' can't be counted */
export function kindOf(n, m, f) {
  const p = f?.p || m, find = L => L.find(([r]) => r.test(n))?.[1]; if (f?.t === 's' || f?.t === 'c' || NONE.test(n)) return 'none'; if (f?.t === 'p') return find(JUMP) || 'none';
  if (p === 'Neck' || p === 'Forearms') return /clean/i.test(n) ? 'oly' : 'none'; if (m === 'Abs') return /wood chop|cable lift|slam/i.test(n) ? 'oly' : 'abs'; return find(KIND) || BY[p] || 'press';
}
/* signals in order of trust. +1: grows as the muscle shortens, −1: shrinks */
const USE = {pull:[['lift',-1],['elbow',-1],['reach',-1]], sapd:[['lift',-1]], row:[['wing',1],['elbow',-1],['reach',-1]], press:[['elbow',1],['reach',1],['wing',-1]], raise:[['lift',1]], rfly:[['spread',1],['lift',1]], fly:[['spread',-1]], squat:[['knee',1],['tall',1],['hip',1]], hinge:[['hip',1],['tall',1]], lext:[['knee',1]], lcurl:[['knee',-1]], calf:[['heel',1]], curl:[['elbow',-1],['reach',-1]], ext:[['elbow',1],['reach',1]], abs:[['hip',-1]], oly:[['hands',1]], shrug:[['rise',1],['neck',-1]], hadd:[['knees',-1],['feet',-1]], habd:[['knees',1],['feet',1]]};
const DOWN1 = ['press','squat','hinge'];   // these start at the top, so a rep is down, then up
export const ANG = {elbow:[5,7,9], lift:[11,5,7], knee:[11,13,15], hip:[5,11,13]};   // left side, the right one is +1
const side = (g, k, s, L) => {             // [value, how sure] for one side
  const p = i => g[i + s], q = (...I) => Math.min(...I.map(i => p(i)[2]));
  if (k === 'lift') { const a = p(5), b = p(7), n = [(g[5][0] + g[6][0]) / 2, (g[5][1] + g[6][1]) / 2], h = [(g[11][0] + g[12][0]) / 2, (g[11][1] + g[12][1]) / 2]; return [angle([a[0] + h[0] - n[0], a[1] + h[1] - n[1]], a, b), q(5, 7)]; }
  if (ANG[k]) { const [a, b, c] = ANG[k]; return [angle(p(a), p(b), p(c)), q(a, b, c)]; }
  if (k === 'reach') return [dist(p(5), p(9)) / L.arm * 100, q(5, 9)];
  if (k === 'wing') return [Math.abs(p(7)[0] - (g[5][0] + g[6][0]) / 2) / L.sh * 200, q(5, 7)];
  if (k === 'hands') { const h = g[9][1] < g[10][1] ? 9 : 10; return [((g[11][1] + g[12][1]) / 2 - g[h][1]) / L.torso * 100, g[h][2]]; }   // the higher hand: with one kettlebell the free arm swings about, and the working hand can change
  if (k === 'rise') return [(p(11)[1] - p(5)[1]) / L.torso * 100, q(5, 11)];
  if (k === 'neck') return [(p(5)[1] - p(3)[1]) / L.torso * 100, q(3, 5)];
  if (k === 'knees' || k === 'feet') { const [a, b] = k === 'knees' ? [13, 14] : [15, 16]; return [dist(g[a], g[b]) / L.torso * 100, Math.min(g[a][2], g[b][2])]; }
  if (k === 'spread') return [dist(g[9], g[10]) / L.sh * 100, Math.min(g[9][2], g[10][2])];
  if (k === 'tall') return [Math.abs(p(15)[1] - p(11)[1]) / L.leg * 100, q(11, 15)];
  if (k === 'heel') return [Math.abs(p(20)[1] - p(24)[1]) / L.shin * 100 + (p(20)[1] - p(24)[1] > 0 ? 0 : -1e-6), q(20, 24)];
};
/* ---------- the whole set ---------- */
export function analyse(T, kind) {
  const {G, n} = T, mid = (f, q = .9) => pct(G.map(f), q) || 1;
  const L = {arm:mid(g => dist(g[5], g[7]) + dist(g[7], g[9])), sh:mid(g => dist(g[5], g[6]), .5), leg:mid(g => Math.abs(g[15][1] - g[11][1]), .97), shin:mid(g => dist(g[13], g[15]), .5)};
  const torso = med(G.map(g => (dist(g[5], g[11]) + dist(g[6], g[12])) / 2)) || 1, sw = med(G.map(g => (g[5][0] - g[6][0]) / torso)), view = Math.abs(sw) < .4 ? 'side' : sw < 0 ? 'back' : 'front', facing = sw < 0 ? 'back' : 'front'; L.torso = torso;
  let pick = null; if (kind === 'none') return {kind, clear:view === 'side' ? [0, 1].map(s => avg(G.map(g => Math.min(g[5 + s][2], g[11 + s][2]) + Math.min(g[11 + s][2], g[13 + s][2], g[15 + s][2])))).reduce((l, r) => l >= r ? 0 : 1) : -1, sure:true, sig:null, ang:false, one:-1, view, facing, v:Array(n).fill(0), work:Array(n).fill(.6), phase:Array(n).fill(0), reps:[], lines:[], both:false, sum:null};
  USE[kind].forEach(([k, dir], o) => {
    if (kind === 'row' && (k === 'wing') === (view === 'side')) return;   // from the front or behind, reaching away and pulling back both look short, so only the elbows' width tells them apart. From the side it is the other way round
    if (k === 'wing' && view === 'side') return;
    const R = [0, 1].map(s => G.map(g => side(g, k, s, L))), C = R.map(r => avg(r.map(v => v[1]))), w = C.map(c => Math.max(.01, c - .15) ** 2), near = C[0] >= C[1] ? 0 : 1, turn = DOWN1.includes(kind) ? -dir : dir;
    for (const one of PAIR.includes(k) ? [-1] : view === 'side' ? [near, 1 - near, -1] : [-1, 0, 1]) {   // both sides together, or one alone when the other is hidden
      const v = G.map((_, i) => one >= 0 ? R[one][i][0] : (R[0][i][0] * w[0] + R[1][i][0] * w[1]) / (w[0] + w[1])), X = swings(v.map(x => x * turn), ANG[k] ? 14 : SMALL[k] ? 5 : k === 'heel' ? 8 : 9, DOWN1.includes(kind), k === 'hands'), amp = X.length ? med(X.map(x => x.size)) : 0;
      const score = Math.min(1, amp / (ANG[k] ? 45 : k === 'spread' ? 90 : SMALL[k] || 40)) * Math.min(1, (one >= 0 ? C[one] : Math.max(...C)) / .5) * steady(X) * (1 - o * .12) * (view === 'side' ? one === near ? 1 : .85 : one >= 0 ? .85 : 1); const rank = score * Math.max(.2, X.filter(x => x.size > amp * .6).reduce((t, x) => t + x.b - x.a, 0) / n);   // two joints can score alike. Take the one seen through more of the set
      if (!pick || rank > pick.rank) pick = {k, dir, v, R, C, one, amp, score, rank, X, ang:!!ANG[k]};
    }
  });
  const {k, dir, v, R, C, one} = pick, down = DOWN1.includes(kind), s = v.map(x => x * dir * (down ? -1 : 1));   // s goes up on the way out, down on the way back
  const X = trim(pick.X.filter(x => !x.cut || (x.from ? down || x.a < x.p : !down)), G, torso);   // a rep is the lift. Starting at the bottom and going up is one; only lowering, at either end of the video, is not
  const hi = X.length ? med(X.map(x => s[x.p])) : pct(s, .94), lo = X.length ? med(X.flatMap(x => x.from ? [s[x.b]] : [s[x.a], s[x.b]])) : pct(s, .06);
  const q = s.map(x => clamp((x - lo) / (hi - lo || 1), 0, 1)), work = down ? q.map(x => 1 - x) : q, straight = view !== 'side' && even(G, SHOW_LEG.includes(kind) ? [11, 13] : [5, 7]), both = straight && Math.min(...C) > .4 && !PAIR.includes(k) && one < 0;
  const reps = X.map(x => {
    const p = s[x.p], f = (i, e) => (s[i] - s[e]) / (p - s[e] || 1); let i = x.a; while (i < x.p && f(i, x.a) < .1) i++; let j = i; while (j < x.p && f(j, x.a) < .92) j++; let m = x.p; while (m < x.b && f(m, x.b) > .92) m++; let e = m; while (e < x.b && f(e, x.b) > .1) e++;
    const go = (j - i) / HZ, hold = (m - j) / HZ, ret = (e - m) / HZ, lift = down ? ret : go, lower = down ? go : ret, rest = down || x.from ? x.b : x.a, half = x.from && !down, range = Math.abs(v[x.p] - v[rest]), c = down ? x.b : x.p;
    return {a:i, j, p:x.p, m, b:e, cut:x.cut, lift:half ? null : lift, hold, lower:x.cut && !half ? null : lower, range, lo:v[down ? x.p : rest], hi:v[down ? rest : x.p], speed:range / Math.max(.1, lift), sides:both ? [R[0][c][0], R[1][c][0]] : null, tilt:straight ? tilt(G[c]) : null};
  });
  /* phase at each step: 0 stretched, 1 lifting, 2 squeezed, 3 lowering */
  const phase = Array(n).fill(down ? 2 : 0); reps.forEach(r => { for (let i = r.a; i <= r.b; i++) phase[i] = i < r.j ? (down ? 3 : 1) : i < r.m ? (down ? 0 : 2) : (down ? 1 : 3); });
  const rate = v.map((_, i) => (v[Math.min(n - 1, i + 2)] - v[Math.max(0, i - 2)]) / (Math.min(n - 1, i + 2) - Math.max(0, i - 2)) * HZ);
  const norm = r => r.map(z => { const x = clamp((z[0] * dir * (down ? -1 : 1) - lo) / (hi - lo || 1), -.15, 1.15); return down ? 1 - x : x; });
  const [ja, jb] = SHOW_LEG.includes(kind) ? [11, 13] : [5, 7], long = [0, 1].map(d => med(G.map(g => dist(g[ja + d], g[jb + d])))), clear = one >= 0 ? one : straight ? -1 : long[0] >= long[1] ? 0 : 1;   // filmed at an angle, only the side facing the camera shows its real joint angle
  return {kind, clear, sure:pick.score >= .6 && kind !== 'shrug', sig:k, ang:pick.ang, one, view, facing, v, work, rate, phase, reps, lines:both ? R.map(norm) : [work], both, sum:sum(reps, both)};
}
const SHOW_LEG = ['squat','hinge','lext','lcurl','calf','hadd','habd'], PAIR = ['spread','knees','feet','hands'], SMALL = {rise:9, neck:11};   // PAIR: one number for left and right together, so there are no sides to compare. SMALL: a shrug is short, this much is a full one
/* seen straight on, both sides look equally long. At an angle one looks shorter, and comparing them would be wrong */
const even = (G, [a, b]) => { const L = G.map(g => dist(g[a], g[b])), R = G.map(g => dist(g[a + 1], g[b + 1])), like = f => { const l = f(L), r = f(R); return Math.min(l, r) / Math.max(l, r, 1) > .85; }; return like(med) && like(q => pct(q, .25)); };
/* the first and last moves are often picking up or putting down the weight: turned away, moved off, or a very different size */
function trim(X, G, torso) {
  if (X.length < 3) return X; X = [...X]; const size = x => x.size, time = x => x.b - x.a, turn = x => med(G.slice(x.a, x.b + 1).map(g => (g[5][0] - g[6][0]) / torso)), spot = x => [0, 1].map(d => med(G.slice(x.a, x.b + 1).map(g => (g[5][d] + g[6][d]) / 2))),
    hands = x => [9, 10].map(w => [0, 1].map(d => G[x.p][w][d] - (G[x.p][5][d] + G[x.p][6][d]) / 2)), mid2 = (N, f) => [0, 1].map(d => med(N.map(x => f(x)[d])));   // where each hand is at the top, from the middle of the shoulders
  /* measured against the three beside it, since the camera may walk around. Being turned or moved can be the camera, so it counts for half. It takes two things a little off, or one far off */
  const odd = (x, N) => {
    const U = med(N.map(turn)), S = med(N.map(size)), moved = [0, 1].map(w => dist(hands(x)[w], mid2(N, y => hands(y)[w]))), off = [(Math.min(G[x.p][9][2], G[x.p][10][2]) > .4 ? Math.max(...moved) : Math.min(...moved)) / (torso * .6), dist(spot(x), mid2(N, spot)) / (torso * .45), Math.abs(turn(x) - U) / Math.max(.16, Math.abs(U) * .25), size(x) > S ? (size(x) / S - 1) / .35 : (S / size(x) - 1) / .8, x.cut && !x.from ? time(x) / med(N.map(time)) / 1.8 : 0];
    const why = [off[0], Math.max(off[1], off[2]) / 2, off[3], off[4]]; return why.some(o => o > 1.9) || why.filter(o => o > 1).length > 1;
  };
  while (X.length > 2 && (odd(X.at(-1), X.slice(-4, -1)) || (X.at(-1).cut && X.at(-1).a - X.at(-2).b > med(X.map(time)) * .6))) X.pop(); while (X.length > 2 && odd(X[0], X.slice(1, 4))) X.shift(); return X;
}
const tilt = g => { const l = g[5], r = g[6], d = Math.atan2(l[1] - r[1], Math.abs(l[0] - r[0])) * DEG; return -d; };   // above 0: left shoulder is higher
/* Every rep is a rise and a fall. Each is measured against the lows beside it, not against the whole video, so reaching for the bar first or a moving camera doesn't hide the rest */
function turns(s, d) {                  // the points where it turns round, ignoring wobbles smaller than d: [index, 1 for a high or -1 for a low]
  const E = []; let lo = 0, hi = 0, up = 0;
  for (let i = 1; i < s.length; i++) {
    if (up >= 0 && s[i] > s[hi]) hi = i; if (up <= 0 && s[i] < s[lo]) lo = i;
    if (up >= 0 && s[hi] - s[i] > d) { if (!up && lo < hi && s[hi] - s[lo] > d) E.push([lo, -1]); E.push([hi, 1]); up = -1; lo = i; }
    else if (up <= 0 && s[i] - s[lo] > d) { E.push([lo, -1]); up = 1; hi = i; }
  }
  if (up) E.push(up > 0 ? [hi, 1] : [lo, -1]); return E;
}
function swings(s, least, down, high) {
  const all = pct(s, .97) - pct(s, .03); if (all <= least) return []; let E = [], T = all, d = all * .3;
  if (high) d = T = all * .6;   // a clean or a snatch stops on the way: only going nearly all the way up and back is a rep
  for (let r = 0; r < 3; r++) { E = turns(s, d); if (high) break; const Z = E.slice(1).map((e, i) => Math.abs(s[e[0]] - s[E[i][0]])); if (!Z.length) return []; T = med(Z); d = Math.max(all * .12, least * .6, T * .35); }
  const X = [], n = s.length;
  E.forEach(([p, t], i) => {
    if (t < 0) return; const l = E[i - 1]?.[0], r = E[i + 1]?.[0], up = l == null ? 0 : s[p] - s[l], dn = r == null ? 0 : s[p] - s[r];
    if (!X.length && i < 2 && up < T * .6) { if (dn > Math.max(least, T * .7) && (r - p) / HZ > .2) X.push({a:up > T * .2 ? l : p, p, b:r, cut:true, from:true, size:dn}); return; }   // the video starts part way through
    if (up <= Math.max(least, T * (r == null ? .75 : .38)) || (r != null && dn < T * (down && i === E.length - 2 && r > s.length - HZ * .5 ? .75 : .35))) return;   // where the lift comes last, one the video cuts off part way is not a rep
    const b = r ?? n - 1; if ((b - l) / HZ > .45) X.push({a:l, p, b, cut:r == null, size:up});
  });
  return X;
}
/* 1 when the reps are alike in size and time, less when they are not. Real sets are regular, noise isn't */
const steady = X => { const Q = X.filter(x => !x.cut); if (Q.length < 2) return Q.length ? .4 : X.length ? .2 : 0; const cv = a => { const m = avg(a); return Math.sqrt(avg(a.map(x => (x - m) ** 2))) / (m || 1); }; return 1 / (1 + 4 * cv(Q.map(x => x.size)) ** 2 + 4 * cv(Q.map(x => x.b - x.a)) ** 2); };
function sum(R, both) {
  const F = R.filter(r => !r.cut); if (!F.length) return null; const top = pct(F.map(r => r.range), .85), fast = Math.max(...F.map(r => r.speed)), d = both ? med(F.map(r => r.sides[0] - r.sides[1])) : null, t = F[0].tilt == null ? null : med(F.map(r => r.tilt));
  return {top:Math.max(...F.map(r => r.range)), least:Math.min(...F.map(r => r.range)), range:med(F.map(r => r.range)), lo:med(F.map(r => r.lo)), hi:med(F.map(r => r.hi)), lift:med(F.map(r => r.lift)), hold:med(F.map(r => r.hold)), lower:med(F.map(r => r.lower)), diff:d, tilt:t,
    slow:F.length > 2 && !R.at(-1).cut ? 1 - F.at(-1).speed / fast : null, short:F.length > 2 ? R.flatMap((r, i) => !r.cut && r.range < top * .82 ? [i + 1] : []) : []};
}
/* ---------- which muscles, 0 to 1: how much of the work is meant to land there. A guide for the exercise, not a measurement. */
const GLOW = {Chest:{chest:1}, Back:{lats:1, teres:.8, rhomb:.7, lowtrap:.6}, Traps:{uptrap:1}, 'Lower back':{erect:1}, Shoulders:{delt:1}, 'Rear delts':{rdelt:1}, Biceps:{biceps:1}, Triceps:{triceps:1}, Forearms:{fore:1}, Neck:{neck:1}, Abs:{abs:1}, Quads:{quads:1}, Hamstrings:{hams:1}, Glutes:{glutes:1}, 'Inner thighs':{inner:1}, 'Outer hips':{outer:1}, Calves:{calves:1}};
export function musclesOf(kind, m, f) {
  const sh = m === 'Shoulders', p = GLOW[f?.p || m] || {}, top = Object.keys(p)[0], K = {pull:{lats:1, teres:.9, lowtrap:.6, rhomb:.6, rdelt:.4, biceps:.6}, sapd:{lats:1, teres:.9, triceps:.4}, row:{lats:.8, rhomb:1, lowtrap:.8, teres:.7, rdelt:.7, biceps:.5}, press:sh ? {delt:1, triceps:.6, uptrap:.4} : m === 'Triceps' ? {triceps:1, chest:.7, delt:.4} : {chest:1, delt:.6, triceps:.6}, raise:{delt:1, uptrap:.4}, rfly:{rdelt:1, rhomb:.8, lowtrap:.5}, fly:{chest:1, delt:.5}, squat:{quads:1, glutes:.8, hams:.3}, hinge:{hams:1, glutes:1, erect:.8}, lext:{quads:1}, lcurl:{hams:1}, calf:{calves:1}, curl:{biceps:1}, ext:{triceps:1}, abs:{abs:1}}[kind];
  if (K && (!top || K[top] >= .8)) { for (const h of f?.h || []) for (const [k, w] of Object.entries(GLOW[h] || {})) K[k] ??= w * .5; return K; } const o = {...p}; for (const h of f?.h || []) for (const [k, w] of Object.entries(GLOW[h] || {})) o[k] = Math.max(o[k] || 0, w * .5); return Object.keys(o).length ? o : K || {};   // the kind knows best how the work is shared, unless this exercise is for something else
}
