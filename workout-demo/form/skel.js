/* Draws thin lines on the joints that matter, a faint colour on the working muscles, and (when asked for) a faint spine, ribs and shoulder blades. The bones are the public domain skeleton by LadyofHats (Mariana Ruiz Villarreal), cut into parts.
   Sizes below are in that drawing's own units. Only the drawing's left side is used, the other side is its mirror. */
const V = {
  back:{mid:215.5, sy:187, sw:186, hy:407, hw:103, box:{torso:[140.7,99.5,151.8,265.4], scapula:[111,152.5,98.5,88.2]}, joint:[121.5,187],
    limb:{humerus:[121,188,103,316], fore:[99,314,90,430], femur:[162,407,184,602], shin:[187,603,194,777]}},
  front:{mid:202, sy:178, sw:164, hy:385, hw:98, box:{torso:[131.9,109,143.2,250.2], scapula:[110.5,141.4,86.7,88.8]}, joint:[118,177],
    limb:{humerus:[120,178,87,303], fore:[84,303,77,417], femur:[150,385,172,590], shin:[172,590,182,765]}}
};
const img = {}; let loading = null;
export const bones = () => loading ??= Promise.all(Object.entries(V).flatMap(([v, d]) => Object.keys(d.box).map(async k => { const i = new Image(); await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = new URL(`./${v}-${k}.webp`, import.meta.url).href; }); img[v + k] = i; })));

/* muscles: half a body, closed curves through these points. In the trunk they follow the spine, on a limb the bone */
const M = {
  back:{trunk:{
    uptrap:[[215,122],[204,150],[168,166],[132,176],[165,188],[215,196]], rhomb:[[213,190],[178,196],[168,212],[172,242],[213,262]], lowtrap:[[214,205],[178,214],[190,250],[205,292],[214,318]],
    teres:[[126,196],[142,200],[170,232],[166,247],[150,240],[130,216]], lats:[[126,212],[142,232],[164,250],[200,274],[212,320],[213,372],[190,362],[162,330],[146,292],[134,250]], rdelt:[[104,186],[122,174],[150,184],[134,202],[118,226],[104,222]],
    erect:[[213,262],[198,270],[196,330],[202,382],[213,392]], glutes:[[212,372],[176,362],[148,388],[142,418],[158,444],[196,444],[212,428]]},
    limb:{humerus:{delt:[-.02,.42,17], triceps:[.2,.88,15]}, femur:{hams:[.12,.92,22], glutes:[-.08,.16,26]}, shin:{calves:[.03,.52,19]}}},
  front:{trunk:{
    chest:[[200,184],[166,174],[134,184],[118,206],[132,226],[160,238],[200,232]], abs:[[200,244],[180,248],[177,300],[180,344],[192,378],[200,382]], uptrap:[[200,140],[186,152],[140,166],[168,170],[200,168]], delt:[[100,190],[114,170],[136,176],[130,200],[116,224],[102,220]]},
    limb:{humerus:{delt:[-.02,.4,17], biceps:[.28,.9,15]}, femur:{quads:[.1,.94,24]}, shin:{calves:[.05,.5,17]}}}
};
/* each muscle is drawn once, soft at the edges with a hint of fibres, then laid on the body like the bones */
const soft = {};
function blob(key, pts, w0, h0) {
  if (soft[key]) return soft[key]; const Z = 2, P = 14, x0 = Math.min(...pts.map(p => p[0])) - P, y0 = Math.min(...pts.map(p => p[1])) - P, w = w0 || Math.max(...pts.map(p => p[0])) + P - x0, h = h0 || Math.max(...pts.map(p => p[1])) + P - y0, c = document.createElement('canvas'); c.width = w * Z; c.height = h * Z;
  const g = c.getContext('2d'); g.scale(Z, Z); g.translate(-x0, -y0); const path = new Path2D(), n = pts.length, m = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2]; path.moveTo(...m(0)); for (let i = 1; i <= n; i++) path.quadraticCurveTo(...pts[i % n], ...m(i)); path.closePath();
  g.lineJoin = 'round'; for (let i = 6; i > 0; i--) { g.strokeStyle = `rgb(255 92 24/${.05 + (6 - i) * .018})`; g.lineWidth = i * 3.2; g.stroke(path); } g.fillStyle = 'rgb(255 98 30/.78)'; g.fill(path);
  g.save(); g.clip(path); g.lineWidth = .8; const cx = (Math.min(...pts.map(p => p[0])) + Math.max(...pts.map(p => p[0]))) / 2; for (let i = -14; i < 15; i++) { g.strokeStyle = i % 2 ? 'rgb(255 190 150/.34)' : 'rgb(150 30 0/.24)'; g.beginPath(); g.moveTo(cx + i * 5 + 16, y0); g.quadraticCurveTo(cx + i * 4, y0 + h / 2, cx + i * 5 - 14, y0 + h); g.stroke(); } g.restore();
  return soft[key] = {c, box:[x0, y0, w, h]};
}
const oval = (L, [a, b, r]) => { const [x, y, x2, y2] = L, p = t => [x + (x2 - x) * t, y + (y2 - y) * t], d = Math.hypot(x2 - x, y2 - y), nx = -(y2 - y) / d, ny = (x2 - x) / d, o = (t, k) => { const [u, v] = p(t); return [u + nx * r * k, v + ny * r * k]; }; const c = (a + b) / 2; return [p(a), o(a + (b - a) * .2, .72), o(c, 1), o(b - (b - a) * .2, .62), p(b), o(b - (b - a) * .2, -.62), o(c, -1), o(a + (b - a) * .2, -.72)]; };

const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), cl = (v, a, b) => Math.min(b, Math.max(a, v)), seen = c => cl((c - .16) / .2, 0, 1);
let A = null, B = null;                  // working layers: solid parts first, then laid over the video see-through
const layer = (c, w, h) => { c ??= document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, w, h); return [c, g]; };

/* K: points in canvas pixels. o: {facing, work 0..1, muscles {name: 0..1}, bones, glow} */
export function body(ctx, K, o) {
  const v = V[o.facing], back = o.facing === 'back', w = ctx.canvas.width, h = ctx.canvas.height, l = back ? 0 : 1;   // l: which person's side is on the drawing's left
  const S = mix(K[5], K[6], .5), sw = len(K[5], K[6]), hipSure = Math.min(K[11][2], K[12][2]); let P = mix(K[11], K[12], .5), T = len(S, P); if (!(T > 8)) return;
  const least = sw * 1.2 * cl((.6 - hipSure) / .2, 0, 1); if (T < least) { P = [S[0] + (P[0] - S[0]) * least / T, S[1] + (P[1] - S[1]) * least / T]; T = least; }   // hips out of the picture: a normal trunk length instead of a guess
  const ax = [(P[0] - S[0]) / T, (P[1] - S[1]) / T], sy = T / (v.hy - v.sy), wide = cl(sw / v.sw, sy * .5, sy * 1.3), hips = cl(len(K[11], K[12]) / v.hw, sy * .62, sy * 1.02), ribs = cl(wide, sy * .5, sy * 1.2);
  const ear = mix(K[3], K[4], .5), headOk = Math.min(K[3][2], K[4][2]) > .2 && len(ear, S) > T * .15, nd = headOk ? (d => { const n = Math.hypot(...d) || 1; return [d[0] / n, d[1] / n]; })([S[0] - ear[0], S[1] - ear[1]]) : ax;
  const up = (d => { const n = Math.hypot(...d); return [d[0] / n, d[1] / n]; })([ax[0] + nd[0] * .8, ax[1] + nd[1] * .8]);
  const sh = [K[5 + l], K[6 - l]], sTilt = Math.atan2(sh[1][1] - sh[0][1], sh[1][0] - sh[0][0]);
  /* trunk: strips that follow the spine */
  const strips = (g, im, [bx, by, bw, bh], flip, wd, soft) => {
    const n = Math.max(3, Math.round(bh / (soft ? 34 : 9))), px = im.width / bw, py = im.height / bh;
    for (let i = 0; i < n; i++) {
      const y0 = by + bh * i / n, y = y0 + bh / n / 2, t = y - v.sy, d = t < 0 ? up : ax, c = [S[0] + d[0] * t * sy, S[1] + d[1] * t * sy], k = wd(y), f = flip ? -1 : 1;
      g.setTransform(d[1] * k * f, -d[0] * k * f, d[0] * sy, d[1] * sy, c[0], c[1]); const hh = bh / n, e = i < n - 1 ? (soft ? .12 : .9) : 0; g.drawImage(im, 0, (y0 - by) * py, im.width, Math.min((hh + e) * py, im.height - (y0 - by) * py), bx - v.mid, -hh / 2, bw, hh + e);
    }
  };
  const wd = y => { const t = (y - v.sy) / (v.hy - v.sy); return t < 0 ? sy * .95 : ribs + (hips - ribs) * cl((t - .45) / .5, 0, 1); };
  /* limbs: stretch one bone between two joints */
  const limb = (g, im, box, [x, y, x2, y2], a, b, flip, fat) => {
    const d = len(a, b), d0 = Math.hypot(x2 - x, y2 - y), k = d / d0, kw = cl(k, fat * .8, fat * 1.12), f = flip ? -1 : 1, r = Math.atan2(b[1] - a[1], b[0] - a[0]), r0 = Math.atan2(y2 - y, x2 - x);
    g.setTransform(1, 0, 0, 1, a[0], a[1]); g.rotate(r); g.scale(k, kw * f); g.rotate(-r0); g.translate(-x, -y); g.drawImage(im, ...box);
  };
  const ARM = [['humerus', 5, 7], ['fore', 7, 9]], LEG = [['femur', 11, 13], ['shin', 13, 15]], both = f => { for (const s of [0, 1]) f(s === l ? 0 : 1, s); };   // f(mirrored, person's side)
  if (o.glow) {
    const [c, g] = layer(A, w, h); A = c;
    for (const [m, much] of Object.entries(o.muscles)) {
      const heat = cl(much * (.32 + .68 * o.work), 0, 1);
      const t = M[o.facing].trunk[m]; if (t) { const b = blob(o.facing + m, t); g.globalAlpha = heat; both((f, s) => { if (o.near == null || o.near === s) strips(g, b.c, b.box, f, wd, 1); }); }
      for (const [k, i, j] of [...ARM, ...LEG]) { const z = M[o.facing].limb[k]?.[m]; if (!z) continue; const b = blob(o.facing + k + m, oval(v.limb[k], z)); both((f, s) => { g.globalAlpha = heat * seen(Math.min(K[i + s][2], K[j + s][2])); if (g.globalAlpha > .02) limb(g, b.c, b.box, v.limb[k], K[i + s], K[j + s], f, sy * 1.05); }); }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = .42; ctx.drawImage(c, 0, 0); ctx.globalAlpha = 1;
  }
  if (o.bones) {
    const [c, g] = layer(B, w, h); B = c, g.imageSmoothingQuality = 'high';
    const blade = () => both((f, s) => {   // shoulder blade: turns up as the arm goes up
      const a = K[5 + s], e = K[7 + s], q = seen(Math.min(a[2], e[2])), arm = q ? Math.acos(cl(((e[0] - a[0]) * ax[0] + (e[1] - a[1]) * ax[1]) / (len(a, e) || 1), -1, 1)) : 0, turn = cl((arm - .6) * .16, 0, .32);
      g.setTransform(1, 0, 0, 1, a[0], a[1]); g.rotate(sTilt); g.scale(f ? -wide : wide, sy * .96); g.rotate(turn); g.translate(-v.joint[0], -v.joint[1]); g.drawImage(img[o.facing + 'scapula'], ...v.box.scapula);
    });
    if (!back) blade(); strips(g, img[o.facing + 'torso'], v.box.torso, 0, wd); if (back) blade();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = .4; ctx.drawImage(c, 0, 0); ctx.globalAlpha = 1;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

/* the lines: shoulders, arms and spine, or trunk and legs when the legs do the work. k: canvas pixels per screen pixel */
export function lines(g, K, {legs, near, k}) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.lineCap = g.lineJoin = 'round'; const top = mix(K[5], K[6], .5), low = mix(K[11], K[12], .5), sides = near == null ? [0, 1] : [near]; top[2] = Math.min(K[5][2], K[6][2]); low[2] = Math.min(K[11][2], K[12][2]);
  const line = (P, soft) => { const a = seen(Math.min(...P.map(p => p[2])) - .08); if (!a) return; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.globalAlpha = a * (soft ? .16 : .3); g.strokeStyle = '#000'; g.lineWidth = 3.4 * k; g.stroke(); g.globalAlpha = a * (soft ? .5 : .95); g.strokeStyle = '#fff'; g.lineWidth = (soft ? 1.2 : 1.6) * k; g.stroke(); };
  const dot = p => { const a = seen(p[2] - .08); if (!a) return; g.globalAlpha = a; g.beginPath(); g.arc(p[0], p[1], 3 * k, 0, 7); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#ff7a2f'; g.lineWidth = 1.4 * k; g.stroke(); };
  if (near == null) line([K[5], K[6]]); line(near == null ? [top, low] : [K[5 + near], K[11 + near]], 1); if (legs && near == null) line([K[11], K[12]]);
  const J = legs ? [11, 13, 15] : [5, 7, 9]; for (const s of sides) line(J.map(j => K[j + s])); for (const s of sides) J.forEach(j => dot(K[j + s])); if (legs) for (const s of sides) dot(K[5 + s]); g.globalAlpha = 1;
}
