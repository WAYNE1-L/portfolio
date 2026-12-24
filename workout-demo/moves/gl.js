/* Draws the figure and the equipment. Plain WebGL, one shared canvas. */
import {N, HANDS, TRIS, SCALE, BONES, DATA} from './mesh.js';
import {pack, sub, add, mul, unit, cross, dot, len, off} from './rig.js';

const bytes = Uint8Array.from(atob(DATA), c => c.charCodeAt(0)); let at = 0; const take = (T, n) => { const a = new T(bytes.buffer.slice(at, at + n * T.BYTES_PER_ELEMENT)); at += n * T.BYTES_PER_ELEMENT; return a; };
export const FIST = take(Int16Array, N*3), HAND = take(Int16Array, HANDS*3), BONE = take(Uint8Array, N*3), WGT = take(Uint8Array, N*2), TRI = take(Uint16Array, TRIS*3);
const mixed = k => { const P = FIST.slice(); for (let i = 0; i < HANDS; i++) if (k & (HAND[i*3] > 0 ? 1 : 2)) P.set(HAND.subarray(i*3, i*3+3), i*3); return P; };   // 1: left hand open, 2: right hand open
export const normals = P => { const o = new Float32Array(N*3); for (let i = 0; i < TRI.length; i += 3) { const [a,b,c] = [TRI[i]*3, TRI[i+1]*3, TRI[i+2]*3], u = [P[b]-P[a], P[b+1]-P[a+1], P[b+2]-P[a+2]], v = [P[c]-P[a], P[c+1]-P[a+1], P[c+2]-P[a+2]], n = cross(u, v); for (const k of [a,b,c]) { o[k] += n[0]; o[k+1] += n[1]; o[k+2] += n[2]; } } for (let i = 0; i < o.length; i += 3) { const l = Math.hypot(o[i], o[i+1], o[i+2]) || 1; o[i] /= l; o[i+1] /= l; o[i+2] /= l; } return o; };

/* muscles: soft-edged ovals on the resting body, [centre, long axis, half length, half width, half depth, which way is deep]. |x|, so one covers both sides */
const oval = (c, a, l, w, d, z) => { const u = unit(a), n = unit(off(z, u)), s = cross(u, n); return [[...mul(u, 1/l), -dot(u, c)/l], [...mul(s, 1/w), -dot(s, c)/w], [...mul(n, 1/d), -dot(n, c)/d]].flat(); };
const ARM = [.1704,-.1894,-.0022], FORE = [.1346,-.1288,.192];
export const MUSCLE = {
  Chest:[oval([.098,1.292,.13], [1,.28,-.1], .118, .078, .1, [0,0,1])],
  Back:[oval([.108,1.215,-.10], [.40,1,0], .165, .085, .10, [.25,0,-1]), oval([.05,1.395,-.09], [1,.35,0], .115, .062, .075, [0,0,-1]), oval([.030,1.12,-.10], [.12,1,0], .115, .036, .07, [0,0,-1])],
  Traps:[oval([.075,1.425,-.055], [1,-.3,0], .13, .075, .085, [0,.4,-1]), oval([.032,1.30,-.10], [.15,1,0], .13, .05, .07, [0,0,-1])],   // shrugs work only this part of the back
  Shoulders:[oval([.212,1.376,.045], [.85,-1,.0], .108, .07, .08, [.35,.4,.85]), oval([.243,1.36,.005], [.75,-1,0], .1, .055, .07, [1,.75,0])],
  'Front delts':[oval([.205,1.372,.055], [.8,-1,.0], .10, .055, .06, [.1,.2,1])],   // raising the arm to the front
  'Rear delts':[oval([.222,1.352,-.058], [.9,-.75,.1], .09, .055, .06, [.2,.2,-1])],
  Biceps:[oval([.302,1.262,.062], ARM, .098, .046, .052, [-.12,0,1])],
  Triceps:[oval([.300,1.279,-.034], ARM, .118, .056, .056, [.45,.3,-1])],
  Abs:[oval([.036,1.09,.12], [0,1,0], .155, .046, .085, [0,0,1])],
  Quads:[oval([.128,.735,.085], [.035,-1,.02], .205, .078, .075, [0,0,1])],
  Hamstrings:[oval([.128,.70,-.06], [.03,-1,.05], .19, .078, .068, [.15,0,-1])],
  Glutes:[oval([.107,.935,-.085], [.12,-1,0], .122, .098, .105, [.4,0,-1])],
  'Lower back':[oval([.036,1.085,-.10], [.06,1,0], .135, .052, .07, [0,0,-1])],
  Forearms:[oval([.426,1.142,.09], FORE, .125, .064, .064, [1,0,0])],
  'Inner thighs':[oval([.066,.75,.0], [.12,-1,.05], .16, .06, .06, [-1,0,.1])],
  'Outer hips':[oval([.165,.985,.02], [.1,-1,0], .10, .085, .075, [1,0,.3]), oval([.107,.935,-.085], [.12,-1,0], .122, .098, .105, [.4,0,-1])],   // opening the legs works the side of the hip too
  Calves:[oval([.168,.385,-.045], [.045,-1,-.02], .125, .058, .055, [0,0,-1])],
};
const MAXM = 16, NB = BONES.length * 3;
const VS = `attribute vec3 p,n,b;attribute vec2 w;uniform vec4 B[${NB}];uniform mat4 V;varying vec3 r,m;varying vec3 q;
vec3 at(float b,vec4 v){int i=int(b+.5)*3;return vec3(dot(B[i],v),dot(B[i+1],v),dot(B[i+2],v));}
void main(){vec3 k=vec3(w,max(0.,1.-w.x-w.y));vec4 v=vec4(p,1.),o=vec4(n,0.);q=at(b.x,v)*k.x+at(b.y,v)*k.y+at(b.z,v)*k.z;m=at(b.x,o)*k.x+at(b.y,o)*k.y+at(b.z,o)*k.z;r=p;gl_Position=V*vec4(q,1.);}`;
const LIGHT = `uniform vec3 eye;uniform vec3 lo,hi;
vec3 lit(vec3 c,vec3 n,vec3 q,float gloss){vec3 v=normalize(eye-q);vec3 s=normalize(cross(vec3(0.,1.,0.),v));vec3 key=normalize(v*.75+vec3(0.,1.,0.)*.85-s*.55),fil=normalize(v*.4+s*.9);
float d=max(0.,dot(n,key)),f=max(0.,dot(n,fil)),h=n.y*.5+.5,rim=pow(1.-max(0.,dot(n,v)),3.);vec3 amb=mix(lo,hi,h);
return c*(amb+d*.62+f*.16)+vec3(rim*gloss*.45+pow(max(0.,dot(reflect(-key,n),v)),22.)*gloss*.22);}`;
const FS = `#extension GL_OES_standard_derivatives:enable
precision highp float;varying vec3 r,m,q;uniform vec3 body,cloth,hot,warm;uniform vec4 M[${MAXM*3}];uniform float K[${MAXM}],one;${LIGHT}
void main(){vec3 n=normalize(m);vec4 a=vec4(abs(r.x),r.yz,1.);float A=0.,S=0.;
for(int i=0;i<${MAXM};i++){if(K[i]<=0.)continue;float l=length(vec3(dot(M[i*3],a),dot(M[i*3+1],a),dot(M[i*3+2],a))),e=max(fwidth(l),.02),t=1.-smoothstep(1.-e,1.+e,l);if(K[i]>.7)A=max(A,t);else S=max(S,t);}
if(one>.5){float h=smoothstep(-.004,.004,r.x);A*=h;S*=h;}
float hem=.695+.02*sin(atan(r.z,a.x-.13)),s=step(a.x,.245)*smoothstep(hem-.003,hem+.003,r.y)*(1.-smoothstep(1.005,1.011,r.y)),z=1.-smoothstep(.098,.104,r.y+max(0.,.02-r.z)*.25);
vec3 c=mix(body,cloth,max(s,z)*.9);c=mix(c,warm,S*(1.-A));c=mix(c,hot,A);vec3 o=lit(c,n,q,1.);o=mix(o,max(o,hot*.82),A);o=mix(o,max(o,warm*.8),S*(1.-A));gl_FragColor=vec4(o,1.);}`;   // a working muscle never goes dark, even on the shaded side
const VP = `attribute vec3 p,n;uniform mat4 V,O;varying vec3 m,q;void main(){vec4 a=O*vec4(p,1.);q=a.xyz;m=mat3(O[0].xyz/dot(O[0].xyz,O[0].xyz),O[1].xyz/dot(O[1].xyz,O[1].xyz),O[2].xyz/dot(O[2].xyz,O[2].xyz))*n;gl_Position=V*a;}`;
const FP = `precision highp float;varying vec3 m,q;uniform vec3 tint;uniform float shine;${LIGHT}void main(){gl_FragColor=vec4(lit(tint,normalize(m),q,shine),1.);}`;
const VG = `attribute vec3 p;uniform mat4 V;uniform vec4 box;varying vec2 g;void main(){g=box.xy+p.xz*box.zw;gl_Position=V*vec4(g.x,0.,g.y,1.);}`;
const FG = `precision highp float;varying vec2 g;uniform vec4 D[16];uniform vec3 shade;uniform float deep;uniform vec4 box;void main(){float a=0.;for(int i=0;i<16;i++){vec2 d=(g-D[i].xy)/D[i].z;a+=D[i].w*exp(-dot(d,d)*2.);}vec2 e=abs(g-box.xy)/box.zw;float edge=1.-smoothstep(.55,1.,max(e.x,e.y));a=(1.-exp(-a))*deep*edge;gl_FragColor=vec4(shade*a,a);}`;

/* simple solids, one unit in size, stretched into bars, plates and pads */
const solids = () => { const P = [], Q = [], I = [], S = {};
  const put = (name, f) => { const i0 = I.length; f((a, n) => { P.push(...a); Q.push(...n); return P.length/3 - 1; }, (...t) => I.push(...t)); S[name] = [i0, I.length - i0]; };
  put('c', (v, t) => { const k = 28; for (let i = 0; i < k; i++) { const a = i/k*2*Math.PI, b = (i+1)/k*2*Math.PI, A = [Math.cos(a), Math.sin(a)], B = [Math.cos(b), Math.sin(b)], e = .92; const q = [v([A[0],-e,A[1]],[A[0],0,A[1]]), v([B[0],-e,B[1]],[B[0],0,B[1]]), v([B[0],e,B[1]],[B[0],0,B[1]]), v([A[0],e,A[1]],[A[0],0,A[1]])]; t(q[0],q[2],q[1], q[0],q[3],q[2]);
    for (const s of [-1, 1]) { const o = v([0,s,0],[0,s,0]), x = v([A[0]*.93,s,A[1]*.93],[0,s,0]), y = v([B[0]*.93,s,B[1]*.93],[0,s,0]), x2 = v([A[0],s*e,A[1]],[A[0]*.7,s*.7,A[1]*.7]), y2 = v([B[0],s*e,B[1]],[B[0]*.7,s*.7,B[1]*.7]); s > 0 ? t(o,y,x, x,y,y2, x,y2,x2) : t(o,x,y, x,y2,y, x,x2,y2); } } });
  put('s', (v, t) => { const U = 18, W = 12, id = []; for (let j = 0; j <= W; j++) for (let i = 0; i <= U; i++) { const a = i/U*2*Math.PI, b = j/W*Math.PI, p = [Math.cos(a)*Math.sin(b), Math.cos(b), Math.sin(a)*Math.sin(b)]; id.push(v(p, p)); } for (let j = 0; j < W; j++) for (let i = 0; i < U; i++) { const a = j*(U+1)+i, b = a+U+1; t(id[a],id[a+1],id[b], id[a+1],id[b+1],id[b]); } });
  put('b', (v, t) => { for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) { const u = (ax+1)%3, w = (ax+2)%3, n = [0,0,0]; n[ax] = s; const q = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b]) => { const p = [0,0,0]; p[ax] = s; p[u] = a; p[w] = b; return v(p, n); }); s > 0 ? t(q[0],q[1],q[2], q[0],q[2],q[3]) : t(q[0],q[2],q[1], q[0],q[3],q[2]); } });
  /* a cushion: a box with soft edges */
  put('p', (v, t) => { const K = 10, sq = (x, e) => Math.sign(x) * Math.abs(x) ** e, id = []; for (let j = 0; j <= K*2; j++) for (let i = 0; i <= K*4; i++) { const a = i/(K*4)*2*Math.PI, b = j/(K*2)*Math.PI - Math.PI/2, e = .28, c = sq(Math.cos(b), e), p = [c*sq(Math.cos(a), e), sq(Math.sin(b), e), c*sq(Math.sin(a), e)], f = 2-e, cc = sq(Math.cos(b), f), n = unit([cc*sq(Math.cos(a), f), sq(Math.sin(b), f), cc*sq(Math.sin(a), f)]); id.push(v(p, n)); } const U = K*4+1; for (let j = 0; j < K*2; j++) for (let i = 0; i < K*4; i++) { const a = j*U+i, b = a+U; t(id[a],id[b],id[a+1], id[a+1],id[b],id[b+1]); } });
  return {P:new Float32Array(P), Q:new Float32Array(Q), I:new Uint16Array(I), S}; };

/* one part of the equipment as a stretch-and-turn: rod from a to b, ball, or box with its own axes */
const place = t => { if (t.k === 'c') { const d = sub(t.b, t.a), y = unit(d), h = Math.abs(y[1]) < .9 ? [0,1,0] : [1,0,0], x = unit(off(h, y)), z = cross(x, y), c = mul(add(t.a, t.b), .5), r = t.r; return [...mul(x, r), 0, ...mul(d, .5), 0, ...mul(z, r), 0, ...c, 1]; }
  const y = unit(t.up || [0,1,0]), z = unit(off(t.to || (Math.abs(y[2]) > .95 ? [0,1,0] : [0,0,1]), y)), x = cross(y, z), h = t.h || [t.r, t.r, t.r]; return [...mul(x, h[0]), 0, ...mul(y, h[1]), 0, ...mul(z, h[2]), 0, ...t.c, 1]; };

export function stage() {
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl', {antialias:true, alpha:true, premultipliedAlpha:true, preserveDrawingBuffer:false, powerPreference:'low-power'}); if (!gl) return null;
  gl.getExtension('OES_standard_derivatives');
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } ['p','n','b','w'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p)); const U = {}; return {p, u:n => U[n] ??= gl.getUniformLocation(p, n)}; };
  const buf = (d, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  const man = prog(VS, FS), kit = prog(VP, FP), flo = prog(VG, FG), G = solids();
  const f32 = A => Float32Array.from(A, v => v * SCALE), hands = [], hand = k => hands[k] ??= (P => [buf(f32(P)), buf(normals(P))])(mixed(k)), bb = buf(BONE), wb = buf(WGT), tb = buf(TRI, gl.ELEMENT_ARRAY_BUFFER), kp = buf(G.P), kn = buf(G.Q), ki = buf(G.I, gl.ELEMENT_ARRAY_BUFFER), fp = buf(new Float32Array([-1,0,-1, 1,0,-1, -1,0,1, 1,0,1]));
  const attr = (i, b, n, t = gl.FLOAT, norm = false) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, norm, 0, 0); };
  const only = n => { for (let i = 0; i < 4; i++) i < n || gl.disableVertexAttribArray(i); }, bones = new Float32Array(BONES.length * 12);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.clearColor(0,0,0,0);

  /* s: what to show. {rig, kit, main:[names], also:[names], yaw, tilt, box:{c, w, h}, open, one: only the left side works, col} */
  const draw = (s, W, H) => {
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const fov = 20 * Math.PI / 180, asp = W / H, y = s.yaw * Math.PI / 180, x = s.tilt * Math.PI / 180, dir = [Math.sin(y)*Math.cos(x), Math.sin(x), Math.cos(y)*Math.cos(x)];
    const half = Math.max(s.box.h / 2, s.box.w / 2 / asp), D = half / Math.tan(fov/2) + s.box.d, eye = add(s.box.c, mul(dir, D)), R = unit(cross([0,1,0], dir)), U = cross(dir, R), f = 1 / Math.tan(fov/2), n = Math.max(.1, D - 4), far = D + 5;
    const V = [f/asp*R[0], f*U[0], -(far+n)/(far-n)*dir[0], -dir[0], f/asp*R[1], f*U[1], -(far+n)/(far-n)*dir[1], -dir[1], f/asp*R[2], f*U[2], -(far+n)/(far-n)*dir[2], -dir[2], -f/asp*dot(R, eye), -f*dot(U, eye), (far+n)/(far-n)*dot(dir, eye) - 2*far*n/(far-n), dot(dir, eye)];
    const c = s.col, light = p => { gl.uniform3fv(p.u('eye'), eye); gl.uniform3fv(p.u('lo'), c.lo); gl.uniform3fv(p.u('hi'), c.hi); gl.uniformMatrix4fv(p.u('V'), false, V); };
    /* the shadow on the floor */
    gl.useProgram(flo.p); only(1); attr(0, fp, 3); gl.uniformMatrix4fv(flo.u('V'), false, V); const Rg = s.rig, spots = [Rg.pel, Rg.mid, Rg.head, ...Rg.knee, ...Rg.ball, ...Rg.heel, ...Rg.elb, ...Rg.hand, ...(s.shade || [])].slice(0, 16), sh = new Float32Array(64);
    let cx = 0, cz = 0; for (const p of spots) { cx += p[0] / spots.length; cz += p[2] / spots.length; } let ex = .5; for (const p of spots) ex = Math.max(ex, Math.abs(p[0]-cx) + .5, Math.abs(p[2]-cz) + .5);
    spots.forEach((p, i) => { const h = Math.max(0, p[1]), r = .13 + h * .34; sh.set([p[0], p[2], r, .5 * Math.exp(-h * 1.5)], i*4); }); for (let i = spots.length; i < 16; i++) sh.set([0,0,1,0], i*4);
    gl.uniform4fv(flo.u('D'), sh); gl.uniform4fv(flo.u('box'), [cx, cz, ex, ex]); gl.uniform3fv(flo.u('shade'), c.shade); gl.uniform1f(flo.u('deep'), c.deep); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE);
    /* the figure */
    gl.useProgram(man.p); const hb = hand(s.open || 0); attr(0, hb[0], 3); attr(1, hb[1], 3); attr(2, bb, 3, gl.UNSIGNED_BYTE); attr(3, wb, 2, gl.UNSIGNED_BYTE, true); light(man); gl.uniform4fv(man.u('B'), pack(s.rig, bones));
    for (const k of ['body','cloth','hot','warm']) gl.uniform3fv(man.u(k), c[k]); const m = new Float32Array(MAXM*12), K = new Float32Array(MAXM); let i = 0; for (const [L, v] of [[s.main, 1], [s.also, .5]]) for (const n of L || []) for (const o of MUSCLE[n] || []) if (i < MAXM) { m.set(o, i*12); K[i++] = v; }
    gl.uniform4fv(man.u('M'), m); gl.uniform1fv(man.u('K'), K); gl.uniform1f(man.u('one'), s.one ? 1 : 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, tb); gl.drawElements(gl.TRIANGLES, TRIS*3, gl.UNSIGNED_SHORT, 0);
    /* the equipment */
    gl.useProgram(kit.p); only(2); attr(0, kp, 3); attr(1, kn, 3); light(kit); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ki); for (const t of s.kit) { const [a, n] = G.S[t.k]; gl.uniformMatrix4fv(kit.u('O'), false, place(t)); gl.uniform3fv(kit.u('tint'), c.kit[t.t || 0]); gl.uniform1f(kit.u('shine'), t.t === 2 ? .25 : 1); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, a*2); }
  };
  return {cv, gl, draw};
}
