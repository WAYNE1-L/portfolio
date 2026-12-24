/* How each exercise in data.js is done: the poses it moves between and the equipment around it.
   dn: the first half is the lowering half. turn: where it is seen from, 0 is the front, 90 the figure's left. */
import {pose, solve, mirror, add, sub, mul, unit, app, mid, cross, NEUTRAL, PALMUP} from './rig.js';
import {bar, ez, db, bell, flat, against, seat, stack, wire, pulley, column, handleBar, rope, dee, levers, posts, rails, plateOn, rod, box, pad, ball} from './kit.js';

export const M = {};
const put = (names, o) => { for (const n of [].concat(names)) M[n] = o; };
const at = (b, v) => { const r = solve(pose(b)); return add(r.O, app(r.chest, v)); };            // a point counted from between the shoulders, along the body
const two = (b, a, z, o) => ({k:[pose({...b, ...a}), pose({...b, ...z})], ...o});
const IN = [-1,0,0], OUT = [1,0,0], FWD = [0,0,1], UP = [0,1,0], BACK = [0,0,-1];
const HANG = {ua:[.13,-1,.02], fa:[.06,-1,.12], th:FWD}, HANGR = {uaR:[-.10,-1,.02], faR:[-.05,-1,.14], thR:FWD};

/* ---------- lying and leaning presses ---------- */
const LIE = {p:[0,.538,0], pt:-90, ht:6, f:[.27,.40], fy:18, kn:[.35,1,.5], el:[.8,-1,.5], th:IN};
const SLOPE = {...LIE, p:[0,.545,0], pt:-57, f:[.27,.47], ht:8, el:[.7,-1,.3]};
const DECL = {p:[0,.70,0], pt:-105, ht:6, tl:[.10,.12,1], sl:[.02,-1,.10], af:15, el:[.8,-1,.5], th:IN};
const flatB = () => flat(.45), slopeB = (r, a) => [...against(a), ...seat(a, {z:.06, l:.16})];
const declB = (r, a) => [...against(a), rod([-.2,a.knee[0][1]-.115,a.knee[0][2]-.065], [.2,a.knee[0][1]-.115,a.knee[0][2]-.065], .045, 2), rod([-.2,a.ank[0][1]+.02,a.ank[0][2]+.128], [.2,a.ank[0][1]+.02,a.ank[0][2]+.128], .045, 2), rod([0,.03,a.knee[0][2]-.065], [0,a.knee[0][1]-.13,a.knee[0][2]-.065], .028, 1), box([0,.025,.05], [.06,.025,.55], 1)];
const press = (w, k = 1) => two(LIE, {h:[w,1.125,-.45]}, {h:[w,.722,-.33 + (k-1)*.05]}, {dn:1, turn:52});
put('Barbell Bench Press', {...press(.38), kit:r => [...flatB(), ...bar(r)]});
put('Close-Grip Bench Press', {...two({...LIE, el:[.35,-1,.9]}, {h:[.2,1.14,-.45]}, {h:[.2,.722,-.27]}, {dn:1, turn:52}), kit:r => [...flatB(), ...bar(r)]});
put('Smith Bench Press', {...two(LIE, {h:[.38,1.125,-.37]}, {h:[.38,.722,-.37]}, {dn:1, turn:52}), kit:r => [...flatB(), ...rails(-.37), ...bar(r)]});
put('Flat Dumbbell Press', {...two(LIE, {h:[.17,1.135,-.44]}, {h:[.43,.73,-.36], el:[1,-1,.4]}, {dn:1, turn:48}), kit:r => [...flatB(), ...db(r)]});
put('Incline Barbell Bench Press', {...two(SLOPE, {h:[.38,1.36,-.35]}, {h:at(SLOPE, [.38,-.07,.19])}, {dn:1, turn:52}), kit:(r, a) => [...slopeB(r, a), ...bar(r)]});
put('Smith Incline Press', {...two(SLOPE, {h:[.38,1.35,-.22]}, {h:[.38,.945,-.22]}, {dn:1, turn:52}), kit:(r, a) => [...slopeB(r, a), ...rails(-.22), ...bar(r)]});
put('Incline Dumbbell Press', {...two(SLOPE, {h:[.17,1.375,-.33]}, {h:at(SLOPE, [.43,-.04,.17]), el:[1,-1,.2]}, {dn:1, turn:48}), kit:(r, a) => [...slopeB(r, a), ...db(r)]});
put('Decline Barbell Bench Press', {...two(DECL, {h:[.38,1.17,-.36]}, {h:at(DECL, [.38,-.17,.19])}, {dn:1, turn:56}), kit:(r, a) => [...declB(r, a), ...bar(r)]});
const FLY = b => two({...b, th:BACK}, {ua:[.36,.93,.06], fa:[-.55,.83,.0]}, {ua:[1,-.10,.10], fa:[.86,.48,.05]}, {dn:1, turn:34, tilt:16});
put('Dumbbell Fly', {...FLY(LIE), kit:r => [...flatB(), ...db(r)]});
put('Incline Dumbbell Fly', {...FLY(SLOPE), kit:(r, a) => [...slopeB(r, a), ...db(r)]});
put('Dumbbell Pullover', {...two({...LIE, el:[.6,1,.2]}, {ua:[-.32,1,-.02], fa:[-.12,1,-.20], ht:4}, {ua:[-.30,.30,-1], fa:[-.12,.10,-1], ht:-4, st:-6}, {dn:1, turn:68}), kit:r => { const f = unit(sub(mid(...r.wri), mid(...r.elb))); return [...flatB(), ...bell(add(mid(...r.hand), mul(f, -.075)), f)]; }});

/* ---------- press machines ---------- */
const SIT = {p:[0,.545,0], pt:-6, f:[.24,.46], fy:14, kn:[.2,1,.6]};
const mach = (r, a, u, st = 1) => [...against(a), ...seat(a, {z:.09}), ...(st ? stack([0, -.62], u) : [])];
const machPress = (a, z, piv, st, o) => ({...two({...SIT, th:IN, el:[1,-.45,-.2]}, {h:at(SIT, a)}, {h:at(SIT, z)}, {turn:48, ...o}), kit:(r, A, u) => [...mach(r, A, u, st), ...levers(r, piv), ...(st ? [] : [...column([0, -.42], piv[1]), ...[-1, 1].flatMap(s => plateOn([s*(piv[0] + .03), piv[1] - .16, piv[2] - .02 - u*.12], [s,0,0], .17))]), rod([-piv[0], piv[1], piv[2]], [piv[0], piv[1], piv[2]], .022, 1)]});
put('Machine Chest Press', machPress([.34,-.12,.17], [.26,-.10,.60], [.42,1.62,-.30], 1));
put('Hammer Strength Chest Press', machPress([.36,-.14,.17], [.20,-.10,.60], [.44,1.62,-.30], 0));
put('Incline Machine Press', machPress([.34,-.03,.17], [.22,.30,.51], [.42,1.55,-.40], 1));
put('Hammer Strength Incline Press', machPress([.36,-.03,.17], [.18,.30,.51], [.44,1.55,-.40], 0));
put('Decline Chest Machine', machPress([.34,-.20,.16], [.22,-.42,.44], [.42,1.62,-.20], 1));
put('Machine Shoulder Press', machPress([.33,.10,.07], [.24,.60,.03], [.46,.72,-.40], 1, {turn:40}));
put('Tricep Dip Machine', {...two({...SIT, el:[.15,-.2,-1], th:FWD}, {h:at(SIT, [.29,-.36,.03])}, {h:at(SIT, [.27,-.575,.10])}, {turn:78}), kit:(r, a, u) => [...mach(r, a, u), ...levers(r, [.38,1.05,-.38])]});

/* ---------- overhead ---------- */
const STAND = {p:[0,.925,0], f:[.17,.13], fy:12};
put('Overhead Press (Barbell)', {...two({...STAND, th:IN, el:[.4,-1,.6]}, {h:[.27,1.41,.16], ht:-8, pt:-3}, {h:[.27,1.965,.02], ht:4}, {turn:32, bow:{h:[0,0,.13], ht:-8, pt:-3}}), kit:r => bar(r)});
put('Push Press', {...{k:[pose({...STAND, th:IN, el:[.4,-1,.6], h:[.27,1.41,.16], ht:-6}), pose({...STAND, p:[0,.80,-.03], pt:3, th:IN, el:[.4,-1,.6], h:[.27,1.285,.16], ht:-6}), pose({...STAND, th:IN, el:[.4,-1,.6], h:[.27,1.965,.02], ht:4})], t:[.55, .75, 1.5], hold:[.2, .02, .35], turn:32, bow:[null, {h:[0,0,.13], ht:-8}, {h:[0,0,.13], ht:-8}]}, kit:r => bar(r)});
const BOLT = {...SIT, pt:-10};
put('Dumbbell Shoulder Press', {...two({...BOLT, th:IN, el:[1,-1,.15]}, {h:at(BOLT, [.39,.07,.06])}, {h:at(BOLT, [.17,.61,.05])}, {turn:30}), kit:(r, a) => [...slopeB(r, a), ...db(r)]});
put('Smith Shoulder Press', {...two({...BOLT, th:IN, el:[.8,-1,.3]}, {h:[.33,1.06,.10]}, {h:[.33,1.555,.10]}, {turn:42}), kit:(r, a) => [...slopeB(r, a), ...rails(.10), ...bar(r)]});
put('Arnold Press', {...two(BOLT, {h:at(BOLT, [.11,-.02,.24]), th:OUT, el:[.2,-1,.6]}, {h:at(BOLT, [.17,.61,.05]), th:IN, el:[1,-.8,.1]}, {turn:26}), kit:(r, a) => [...slopeB(r, a), ...db(r)]});

/* ---------- raises ---------- */
put('Lateral Raise (Dumbbell)', {...two({...STAND, pt:4}, {ua:[.16,-1,.04], fa:[.06,-1,.14], th:FWD}, {ua:[1,-.03,.18], fa:[1,-.04,.36], th:[-.3,-.05,1]}, {turn:16}), kit:r => db(r)});
put('Cable Lateral Raise', {...two({...STAND, pt:4, ...HANGR}, {ua:[.02,-1,.14], fa:[-.10,-1,.18], th:[-.3,0,1]}, {ua:[1,-.03,.18], fa:[1,-.04,.36], th:[-.3,-.05,1]}, {turn:14}), kit:(r, a, u) => [...stack([-.92,.05], u, {turn:1}), ...pulley([-.78,.16,.16], FWD), wire([-.78,.16,.16], r.hand[0]), ...dee(r.hand[0], r.thumb[0], [-.78,.16,.16])]});
put('Lateral Raise Machine', {...two({...SIT, pt:-3}, {ua:[.22,-1,.05], fa:[.0,-.02,1], th:IN}, {ua:[1,-.02,.12], fa:[.10,-.02,1], th:[-1,0,.1]}, {turn:14, tilt:32}), kit:(r, a, u) => [...mach(r, a, u), ...[0, 1].flatMap(s => { const g = s ? -1 : 1, d = unit(sub(r.elb[s], r.sho[s])), n = unit(cross(d, [0,0,-g])), c = add(add(r.sho[s], mul(d, .20)), mul(n, .085)), e = [r.sho[s][0], r.sho[s][1], -.16]; const h = r.hand[s], t = r.thumb[s], b = add(r.elb[s], mul(n, .085)); return [rod(add(h, mul(t, -.06)), add(h, mul(t, .06)), .016, 2), rod(add(h, mul(n, .05)), b, .012, 1), rod(b, c, .012, 1), pad(c, [.09, .024, .06], {up:n}), rod(add(c, mul(n, .02)), add(add(e, mul(d, .22)), mul(n, .085)), .018, 1), rod(add(add(e, mul(d, .22)), mul(n, .085)), e, .02, 1), ...pulley(e, FWD)]; })]});
put('Front Raise', {...two({...STAND, th:IN}, {ua:[.10,-1,.24], fa:[-.04,-1,.30]}, {ua:[-.06,.02,1], fa:[-.10,.06,1]}, {turn:52, tilt:22}), kit:r => db(r)});
put('Cable Front Raise', {...two({...STAND, pt:4, f:[.15,.22], fR:[-.15,.02], th:IN, ...HANGR}, {ua:[.05,-1,-.18], fa:[-.02,-1,-.05]}, {ua:[-.06,.02,1], fa:[-.10,.06,1]}, {turn:-40, tilt:16}), kit:(r, a, u) => [...stack([.40,-.85], u), ...pulley([.40,.16,-.70]), wire([.40,.16,-.70], r.hand[0]), ...dee(r.hand[0], r.thumb[0], [.40,.16,-.70])]});
put('Cable Y Raise', {...two({...STAND, pt:6, th:FWD}, {ua:[-.12,-.95,.40], fa:[-.22,-.90,.48], th:[-.2,.4,1]}, {ua:[.62,.72,.38], fa:[.55,.76,.38], th:[-.5,.0,.9]}, {turn:60}), kit:(r, a, u) => [...stack([0,1.0], u), ...[0, 1].flatMap(s => { const q = [s ? .10 : -.10, .20, .86]; return [...pulley(q), wire(q, r.hand[s]), ...dee(r.hand[s], r.thumb[s], q)]; })]});
const BENT = {p:[0,.86,-.20], pt:76, ht:-22, f:[.17,.07], fy:10, kn:[.1,.1,1]};
put('Rear Delt Fly (Dumbbell)', {...two({...BENT, th:IN}, {ua:[.10,-1,.05], fa:[-.12,-1,.05], th:FWD}, {ua:[1,.06,.12], fa:[.97,-.22,.14], th:[-.1,.1,1]}, {turn:150, tilt:20}), kit:r => db(r)});
put('Rear Delt Fly (Cable)', {...two({...STAND, pt:3, th:UP}, {ua:[-.12,.0,1], fa:[-.28,.02,.96]}, {ua:[1,.0,.10], fa:[.98,.02,.24]}, {turn:158}), kit:(r, a, u) => [0, 1].flatMap(s => { const g = s ? 1 : -1, q = [g*.86, 1.45, .55]; return [...column([g*.93, .55], 1.75), ...pulley(q, FWD), wire(q, r.hand[s]), ball(r.hand[s], .026, 2)]; })});
put('Rear Delt Fly (Machine)', {...two({...SIT, pt:4, p:[0,.545,-.02], th:UP}, {ua:[.02,.0,1], fa:[-.06,.0,1]}, {ua:[1,.02,.08], fa:[.96,.02,.28]}, {turn:150}), kit:(r, a, u) => [...against(a, 1, {y0:.12, y1:.55, w:.12, legs:0}), ...seat(a, {z:.06}), ...stack([0,.72], u), ...deck(r, .10)]});
const deck = (r, z) => r.hand.flatMap((h, s) => { const y = h[1] + .34, g = s ? -1 : 1; return [rod(add(h, [0,-.09,0]), add(h, [0,.09,0]), .018, 2), rod(add(h, [0,.09,0]), [h[0], y, h[2]], .016, 1), rod([h[0], y, h[2]], [g*.13, y, z], .02, 1), ...pulley([g*.13, y, z], UP)]; });
put('Pec Deck / Machine Fly', {...two({...SIT, th:UP}, {ua:[1,-.04,.10], fa:[.93,.0,.42]}, {ua:[.22,-.02,1], fa:[-.52,.0,.86]}, {turn:26}), kit:(r, a, u) => [...mach(r, a, u), ...deck(r, -.12)]});
const LEAN = {...STAND, p:[0,.898,-.05], pt:12, f:[.13,.33], fR:[-.13,-.20], fpR:18, th:UP};
const cross2 = y => (r, a, u) => [0, 1].flatMap(s => { const g = s ? -1 : 1, q = [g*.98, y, -.12]; return [...column([g*1.05, -.12], 1.95), ...pulley(q, FWD), wire(q, r.hand[s]), ...dee(r.hand[s], r.thumb[s], q)]; });
put('Cable Fly', {...two(LEAN, {ua:[.98,.0,.22], fa:[.90,.14,.42]}, {ua:[.20,-.20,.92], fa:[-.50,-.08,.84]}, {turn:20}), kit:cross2(1.38)});
put('Low-to-High Cable Fly', {...two({...LEAN, pt:5}, {ua:[.55,-.82,.05], fa:[.52,-.78,.34], th:[.55,.3,.8]}, {ua:[.18,.0,1], fa:[-.42,.42,.80], th:[.7,.6,0]}, {turn:20}), kit:cross2(.30)});
put('Face Pull', {...two({...STAND, pt:-4, f:[.15,.20], fR:[-.15,.02]}, {ua:[-.04,.16,1], fa:[-.12,.10,1], th:UP}, {ua:[1,.10,.12], fa:[-.32,.42,.80], th:[.35,.65,-.5]}, {turn:142}), kit:(r, a, u) => { const q = [0,1.68,1.12], m = mid(...r.hand), k = add(m, mul(unit(sub(q, m)), .20)); return [...stack([0,1.26], u, {h:1.85}), ...pulley(q), wire(q, k), ...rope(r, k)]; }});
const UPR = two({...STAND, th:IN, el:[1,.8,.12]}, {h:[.17,.80,.15]}, {h:[.23,1.14,.20], el:[1,.42,.12]}, {turn:52});
put('Upright Row', {...UPR, kit:(r, a, u) => { const q = [0,.14,.50]; return [...stack([0,.72], u), ...pulley(q), wire(q, mid(...r.hand)), ...handleBar(r)]; }});
put('Upright Row Machine', {...UPR, kit:(r, a, u) => { const m = mid(...r.hand); return [...stack([0,.78], u), box([0,.80,.56], [.035,.80,.035], 1), rod(m, [0,m[1],.56], .02, 1), ...handleBar(r)]; }});
const shrug = o => two({...STAND}, {...o, sh:-3}, {...o, sh:22}, {turn:150});
put('Barbell Shrug', {...shrug({ua:[.10,-1,.18], fa:[.06,-1,.30], th:IN}), kit:r => bar(r)});
put('Dumbbell Shrug', {...shrug({ua:[.12,-1,.0], fa:[.06,-1,.10], th:FWD}), kit:r => db(r)});

/* ---------- arms ---------- */
const DOWN = {ua:[.09,-1,.10], fa:[.06,-1,.40]}, CURLED = {ua:[.05,-1,.12], fa:[.02,.80,.60]};
put('Barbell Curl', {...two({...STAND, th:OUT}, DOWN, CURLED, {turn:42}), kit:r => bar(r, {half:.78, at:.52, plates:[.16]})});
put('Reverse Curl (Barbell)', {...two({...STAND, th:IN}, DOWN, {ua:[.05,-1,.12], fa:[.02,.70,.70]}, {turn:42}), kit:r => bar(r, {half:.78, at:.52, plates:[.13]})});
put('EZ Bar Curl', {...two({...STAND, th:[.9,.0,.35]}, {...DOWN, fa:[-.08,-1,.44], th:[.9,-.05,.3]}, {...CURLED, fa:[-.16,.80,.58], th:[.9,.3,-.1]}, {turn:42}), kit:r => ez(r)});
put('Dumbbell Curl', {...two(STAND, {...DOWN, ua:[.16,-1,.03], fa:[.17,-1,.20], tq:-70}, {...CURLED, ua:[.10,-1,.12], tq:PALMUP}, {turn:34}), kit:r => db(r)});
put('Hammer Curl', {...two({...STAND, tq:NEUTRAL}, {...DOWN, ua:[.14,-1,.02], fa:[.10,-1,.14]}, {...CURLED, ua:[.10,-1,.12]}, {turn:44}), kit:r => db(r)});
const low = z => [0,.14,z];
put('Cable Curl', {...two({...STAND, th:OUT}, DOWN, CURLED, {turn:48}), kit:(r, a, u) => [...stack([0,.80], u), ...pulley(low(.60)), wire(low(.60), mid(...r.hand)), ...handleBar(r)]});
put('Hammer Curl (Rope)', {...two({...STAND, tq:NEUTRAL}, {ua:[.05,-1,.02], fa:[-.32,-1,.30]}, {ua:[.05,-1,.12], fa:[-.34,.78,.56]}, {turn:52}), kit:(r, a, u) => { const q = low(.60), m = mid(...r.hand), k = add(m, mul(unit(sub(q, m)), .17)); return [...stack([0,.80], u), ...pulley(q), wire(q, k), ...rope(r, k)]; }});
put('Bayesian Cable Curl', {...two({...STAND, pt:6, p:[0,.905,0], f:[.13,.32], fR:[-.13,-.12], fpR:14, ...HANGR, tq:PALMUP}, {ua:[.08,-1,-.46], fa:[.11,-1,-.26]}, {ua:[.08,-1,-.26], fa:[.02,.72,.70]}, {turn:34}), kit:(r, a, u) => { const q = [.20,.14,-.74]; return [...stack([.20,-.90], u), ...pulley(q), wire(q, r.hand[0]), ...dee(r.hand[0], r.thumb[0], q)]; }});
const RECL = {...SIT, pt:-38, f:[.25,.50]};
put('Incline Dumbbell Curl', {...two(RECL, {ua:[.26,-1,-.04], fa:[.22,-1,.08], tq:-80}, {ua:[.24,-1,.06], fa:[.14,.72,.70], tq:PALMUP}, {turn:56}), kit:(r, a) => [...slopeB(r, a), ...db(r)]});
const PRE = {...SIT, pt:16, ht:6, p:[0,.545,-.10]}, prePad = (r, a) => { const d = unit(sub(a.elb[0], a.sho[0])), n = unit(cross([1,0,0], [0,d[1],d[2]])), c = add([0, (a.sho[0][1] + a.elb[0][1]*3)/4, (a.sho[0][2] + a.elb[0][2]*3)/4], mul(n, .080)); return [pad(c, [.24, .125, .030], {up:[0,-d[1],-d[2]], to:n}), rod(c, [0,.03,c[2] - .04], .028, 1), rod([-.22,.025,c[2]-.04], [.22,.025,c[2]-.04], .024, 1), ...seat(a, {z:.05, l:.16})]; };
const PA = {ua:[-.02,-.70,.72], fa:[.04,-.62,.80]}, PZ = {ua:[-.02,-.70,.72], fa:[.0,.96,.10]};
put('Preacher Curl', {...two({...PRE, th:[.95,.1,.2]}, PA, PZ, {turn:64}), kit:(r, a) => [...prePad(r, a), ...ez(r)]});
put('Preacher Curl (Dumbbell)', {...two({...PRE, th:OUT, uaR:[-.35,-.75,.62], faR:[.9,-.1,.35], thR:UP}, PA, PZ, {turn:58}), kit:(r, a) => [...prePad(r, a), ...db(r, {side:0})]});
put('Preacher Curl Machine', {...two({...PRE, th:OUT}, PA, PZ, {turn:62}), kit:(r, a, u) => { const e = [.30, a.elb[0][1], a.elb[0][2]]; return [...prePad(r, a), ...stack([0,.95], u), ...levers(r, e, {ax:OUT}), rod([-.30,e[1],e[2]], [.30,e[1],e[2]], .016, 1)]; }});
put('Concentration Curl', {...two({...SIT, p:[0,.545,0], pt:42, st:14, ht:10, f:[.34,.36], fy:28, kn:[.7,1,.6], fR:[-.34,.36], hR:[-.27,.60,.36], elR:[-1,.6,0], thR:[.2,.4,-1]}, {ua:[.10,-1,.22], fa:[-.10,-1,.16], tq:-95}, {ua:[.10,-1,.22], fa:[-.40,.50,.68], tq:PALMUP}, {turn:36}), kit:(r, a) => [...seat(a, {z:-.02}), ...db(r, {side:0})]});
const PRONE = {p:[0,.80,-.34], pt:42, ht:-8, f:[.27,-.70], fp:34, fy:8, kn:[.5,-.4,1]};
put('Spider Curl', {...two({...PRONE, th:[.95,.1,.2]}, {ua:[.0,-1,.04], fa:[-.02,-1,.14]}, {ua:[.0,-1,.08], fa:[-.06,.66,.74]}, {turn:66}), kit:(r, a) => { const q = add(a.pel, [0,-.14,.10]); return [...against(a, 1, {y0:-.14, y1:.50, w:.13}), pad([0,q[1]-.05,q[2]-.24], [.085,.035,.17]), rod([0,q[1]-.08,q[2]-.24], [0,.03,q[2]-.24], .026, 1), rod([-.2,.025,q[2]-.24], [.2,.025,q[2]-.24], .024, 1), ...ez(r)]; }});
const PD = {...STAND, p:[0,.915,-.06], pt:12};
const PDA = {ua:[.04,-1,.12], fa:[-.22,.42,.88]}, PDZ = {ua:[.04,-1,.10], fa:[-.10,-1,.16]};
put('Tricep Pushdown / Extension (Cable)', {...two({...PD, th:IN}, PDA, PDZ, {turn:112}), kit:(r, a, u) => { const q = [0,1.98,.36]; return [...stack([0,.60], u, {h:2.0}), ...pulley(q), wire(q, mid(...r.hand)), ...handleBar(r, {half:.20})]; }});
const OE = {...STAND, tq:NEUTRAL, p:[0,.90,0], pt:30, ht:-6, f:[.13,.34], fR:[-.13,-.22], fpR:20};
put('Overhead Cable Tricep Extension', {...two(OE, {ua:[-.10,.62,.78], fa:[-.12,.10,-1]}, {ua:[-.10,.55,.84], fa:[-.16,.69,.73]}, {turn:66}), kit:(r, a, u) => { const q = [0,1.34,-.78], m = mid(...r.hand), k = add(m, mul(unit(sub(q, m)), .15)); return [...stack([0,-.96], u, {h:1.9}), ...pulley(q), wire(q, k), ...rope(r, k)]; }});
put('Dumbbell Overhead Tricep Extension', {...two({...SIT, pt:-3, tq:20}, {ua:[-.22,1,.12], fa:[-.25,-.55,-.80]}, {ua:[-.28,1,.04], fa:[-.31,1,-.14]}, {turn:58}), kit:(r, a) => { const f = unit(sub(mid(...r.wri), mid(...r.elb))); return [...against(a, -1, {y1:.40}), ...seat(a, {z:.07}), ...bell(add(mid(...r.hand), mul(f, .06)), f)]; }});
const SKA = {ua:[-.02,1,-.22], fa:[-.04,-.55,-.84]}, SKZ = {ua:[-.02,1,-.24], fa:[-.04,1,-.46]};
put('Skull Crusher', {...two({...LIE, th:[-.95,-.1,.2]}, SKZ, SKA, {dn:1, turn:62}), kit:r => [...flatB(), ...ez(r)]});
put('Skull Crusher (Dumbbell)', {...two({...LIE, th:undefined, tq:NEUTRAL}, SKZ, SKA, {dn:1, turn:62}), kit:r => [...flatB(), ...db(r)]});
put('Tricep Kickback (Dumbbell)', {...two({...BENT, pt:70, tq:NEUTRAL}, {ua:[.18,.28,-1], fa:[.06,-1,.05]}, {ua:[.18,.30,-1], fa:[.10,.24,-1]}, {turn:66}), kit:r => db(r)});

/* ---------- on the floor and on bars ---------- */
const plank = (y, w, el, bz = 0) => { const a = 72*Math.PI/180, ay = .0715*Math.cos(a) + .134*Math.sin(a), s = Math.asin((y - ay) / 1.3155), c = Math.cos(s), az = -1.3155*c; return pose({p:[0, ay + .8645*Math.sin(s), az + .8645*c], pt:90 - s*180/Math.PI, ht:-16, f:[.09, az - (.0715*Math.sin(a) - .134*Math.cos(a))], fp:72, fy:0, kn:[0,-1,.1], open:1, h:[w, .004, bz], hn:[0,-1,0], hf:[-.05,0,1], el, sp:y > .4 ? 8 : -4}); };
put('Push Up', {k:[plank(.585, .27, [.8,-.1,-1]), plank(.225, .27, [.8,.2,-1])], dn:1, turn:32, tilt:2, open:3, kit:() => []});
{ const d = (y, z) => ({...plank(y, .065, [1,-.1,-.7], .02), hf:[-.62,0,1], h:[.07, .004, z]}); put('Diamond Push Up', {k:[d(.575, -.03), d(.225, -.03)], dn:1, turn:46, tilt:16, open:3, kit:() => []}); }
const HB = 2.12, hangBar = (z = 0) => [rod([-.62,HB,z], [.62,HB,z], .016), ...posts(.62, z, HB)];
const HANGP = {p:[0,1.075,-.02], pt:-2, tl:[.06,-1,.06], sl:[.0,-.86,-.5], af:28, el:[.7,-1,.1]};
put('Pull Up', {...two({...HANGP, th:IN}, {h:[.36,HB,0]}, {p:[0,1.46,-.13], pt:-14, ht:-12, h:[.36,HB,0]}, {turn:152}), kit:() => hangBar()});
put('Chin Up', {...two({...HANGP, th:OUT, el:[.15,-1,.5]}, {h:[.21,HB,0]}, {p:[0,1.47,-.13], pt:-12, ht:-12, h:[.21,HB,0]}, {turn:148}), kit:() => hangBar()});
put('Assisted Pull Up', {...two({...HANGP, th:IN, tl:[.05,-1,.10], sl:[0,-.10,-1], af:55}, {h:[.36,HB,0]}, {p:[0,1.46,-.10], pt:-8, ht:-12, h:[.36,HB,0]}, {turn:132}), kit:(r, a, u) => { const y = r.knee[0][1] - .075; return [...hangBar(), pad([0,y-.035,r.knee[0][2]-.10], [.2,.035,.17]), rod([0,y-.07,r.knee[0][2]-.18], [0,y-.12,.44], .024, 1), ...stack([0,.52], 1-u, {h:2.0})]; }});
const DIP = {th:FWD, el:[.35,.1,-1], tl:[.05,-1,-.02], sl:[.0,-.72,-.7], af:30};
put('Dips', {...two(DIP, {p:[0,1.235,-.06], pt:10, h:[.29,1.10,.0]}, {p:[0,.945,-.17], pt:26, h:[.29,1.10,.0]}, {dn:1, turn:48}), kit:() => [-1, 1].flatMap(s => [rod([s*.29,1.10,-.45], [s*.29,1.10,.30], .018), rod([s*.33,.02,-.42], [s*.29,1.10,-.42], .024, 1), rod([s*.33,.02,.27], [s*.29,1.10,.27], .024, 1), rod([s*.33,.025,-.5], [s*.33,.025,.38], .024, 1)])});
put('Bench Dip', {...two({f:[.13,.70], fy:6, kn:[.1,1,.2], open:1, hn:[0,-1,0], hf:[.25,0,1], el:[.2,.1,-1]}, {p:[0,.505,.05], pt:-4, h:[.25,.452,-.12]}, {p:[0,.28,.09], pt:-6, h:[.25,.452,-.12]}, {dn:1, turn:84, open:3}), kit:() => [pad([0,.41,-.24], [.52,.04,.14]), ...[-1, 1].flatMap(s => [rod([s*.40,.03,-.24], [s*.40,.38,-.24], .026, 1), rod([s*.40,.025,-.40], [s*.40,.025,-.08], .024, 1)])]});
const invert = y => { const s = Math.asin((y - .09) / 1.31), c = Math.cos(s); return {p:[0, .09 + .86*Math.sin(s), .90 - .86*c], pt:-90 + s*180/Math.PI}; };
put('Inverted Row', {...two({th:IN, el:[.8,-1,.2], f:[.10,.20,.98], fd:[.05,1,.12], fu:[0,.12,-1], kn:[0,1,.2]}, {...invert(.285), h:[.34,.87,-.36]}, {...invert(.70), h:[.34,.87,-.36], ht:4}, {turn:62}), kit:() => [rod([-.66,.87,-.36], [.66,.87,-.36], .016), ...posts(.66, -.36, 1.15)]});

/* ---------- rows ---------- */
const ROW = {p:[0,.86,-.21], pt:62, ht:-20, f:[.17,.06], fy:10, kn:[.1,.1,1], el:[.45,1,-.5]};
put('Barbell Bent-Over Row', {...two({...ROW, th:IN}, {h:[.31,.475,.13]}, {h:at(ROW, [.31,-.30,.175])}, {turn:112}), kit:r => bar(r)});
const PEN = {...ROW, p:[0,.76,-.30], pt:80, ht:-26};
put('Pendlay Row', {...two({...PEN, th:IN}, {h:[.33,.225,.12]}, {h:at(PEN, [.33,-.12,.19])}, {turn:112}), kit:r => bar(r)});
const SEAL = {p:[0,.945,0], pt:90, ht:-6, tl:[.04,-.02,-1], sl:[.0,.0,-1], af:50};
put('Seal Row (lying flat on bench)', {...two({...SEAL, th:IN, el:[.6,1,-.2]}, {h:[.33,.345,.40]}, {h:[.33,.70,.30]}, {turn:110}), kit:r => [pad([0,.755,-.10], [.13,.04,.68]), ...[-.66,.46].flatMap(z => [rod([0,.72,z], [0,.03,z], .028, 1), rod([-.24,.025,z], [.24,.025,z], .024, 1)]), ...bar(r)]});
const ONE = {p:[0,.925,-.12], pt:78, ht:-14, f:[.22,-.02], fy:12, kn:[.15,.1,1], tlR:[-.04,-1,.10], slR:[0,-.03,-1], afR:55, hR:[-.20,.452,.42], hnR:[0,-1,0], hfR:[0,0,1], elR:[-.6,.0,-1], openR:1, th:FWD};
put('Dumbbell Row', {...two(ONE, {h:[.25,.42,.30], el:[.4,1,-.6]}, {h:at(ONE, [.31,-.30,.06]), el:[.4,1,-.6]}, {turn:44, open:2}), kit:r => [pad([-.17,.41,.07], [.14,.04,.53]), ...[-.33,.46].flatMap(z => [rod([-.17,.38,z], [-.17,.03,z], .026, 1), rod([-.36,.025,z], [.02,.025,z], .022, 1)]), ...db(r, {side:0})]});
const TB = {...ROW, pt:52, p:[0,.83,-.22], f:[.25,.08], fy:16};
put('T-Bar Row', {...two({...TB, th:FWD}, {h:[.055,.545,.16]}, {h:at(TB, [.055,-.27,.21])}, {turn:112}), kit:r => { const m = mid(...r.hand), o = [0,.05,-1.05], d = unit(sub(add(m, [0,-.05,0]), o)), e = add(o, mul(d, 1.78)); return [rod(o, e, .018), box(o, [.07,.03,.07], 1), rod(add(m, [.055,0,-.09]), add(m, [.055,0,.09]), .014), rod(add(m, [-.055,0,-.09]), add(m, [-.055,0,.09]), .014), rod(add(m, [-.055,0,-.07]), add(m, [.055,0,-.07]), .012), ...plateOn(add(e, mul(d, -.20)), d, .16, 3)]; }});
const CS = {...PRONE, p:[0,.93,-.30], pt:44, f:[.18,.165,-.36], fp:0, fd:[.1,.42,1], fu:[0,1,-.42], kn:[.1,0,1], el:[.5,.9,-.6]};
put('Chest-Supported Row', {...two({...CS, th:IN}, {h:[.27,.69,.32]}, {h:at(CS, [.30,-.22,.12])}, {turn:112}), kit:(r, a) => { const e = [0,.10,.98]; return [...against(a, 1, {y0:.12, y1:.60, w:.12}), box([0,.125,-.40], [.30,.016,.15], 1, {up:[0,1,-.42], to:[0,.42,1]}), ...r.hand.map((h, s) => rod(add(h, [s ? -.08 : .08,0,0]), add(h, [s ? .08 : -.08,0,0]), .016, 2)), ...r.hand.map((h, s) => rod(add(h, [s ? .08 : -.08,0,0]), [s ? -.06 : .06, .30 + (h[1]-.69)*.7, .72], .017, 1)), rod([-.10, .30 + (r.hand[0][1]-.69)*.7, .72], [.10, .30 + (r.hand[0][1]-.69)*.7, .72], .02, 1), rod([0, .30 + (r.hand[0][1]-.69)*.7, .72], e, .022, 1), ...plateOn([.08, .30 + (r.hand[0][1]-.69)*.7, .72], OUT, .15), ...plateOn([-.08, .30 + (r.hand[0][1]-.69)*.7, .72], IN, .15)]; }});
const CHAIR = {...SIT, pt:2, p:[0,.545,-.04], el:[.4,-.35,-1]};
const seatRow = (th, kit) => ({...two({...CHAIR, th}, {h:at(CHAIR, [.21,-.16,.60]), sp:10}, {h:at(CHAIR, [.25,-.22,.11]), sp:-10}, {turn:108}), kit:(r, a, u) => [...against(a, 1, {y0:.14, y1:.52, w:.12, legs:0}), rod([0,.03,.24], [0,.82,.18], .028, 1), ...seat(a, {z:.02, l:.16}), ...kit(r, a, u)]});
put('Machine Row', seatRow(UP, (r, a, u) => [...stack([0,1.05], u), ...levers(r, [.30,.42,.86])]));
put('Hammer Strength Row', seatRow(UP, (r, a, u) => [...column([0,.72], 1.55), rod([-.30,1.52,.72], [.30,1.52,.72], .022, 1), ...levers(r, [.30,1.52,.72]), ...[-1, 1].flatMap(s => plateOn([s*.33,1.20,.80-u*.16], [s,0,0], .17))]));
const LOWROW = {p:[0,.36,-.05], f:[.13,.20,.68], fd:[.05,1,.35], fu:[0,.35,-1], kn:[.2,1,.1], el:[.25,-.4,-1], th:[0,1,.25]};
put('Seated Cable Row', {...two(LOWROW, {pt:20, h:[.055,.665,.785], sp:12}, {pt:-6, h:[.055,.60,.165], sp:-10, ht:4}, {turn:108}), kit:(r, a, u) => { const q = [0,.62,1.02], m = mid(...r.hand); return [pad([0,.235,-.06], [.16,.035,.27]), box([0,.10,.40], [.05,.03,.62], 1), rod([0,.10,-.2], [0,.20,-.2], .03, 1), box([0,.22,.735], [.26,.13,.012], 1, {up:[0,1,.35], to:[0,-.35,1]}), ...stack([0,1.18], u), ...pulley(q), wire(q, add(m, [0,0,.12])), ...r.hand.flatMap((h, s) => [rod(add(h, mul(r.thumb[s], -.065)), add(h, mul(r.thumb[s], .065)), .014, 2), rod(add(h, mul(r.thumb[s], .065)), add(m, [0,.02,.12]), .008), rod(add(h, mul(r.thumb[s], -.065)), add(m, [0,-.02,.12]), .008)])]; }});
const SPLIT = {p:[0,.80,-.10], pt:18, ht:-6, f:[.14,-.32], fp:22, fR:[-.14,.30], kn:[.1,.1,1], el:[.25,-.3,-1], hR:[-.20,.84,.24], thR:[.6,.5,.6], elR:[-1,0,-.6]};
put('Single-Arm Cable Row', {...two(SPLIT, {h:[.17,1.02,.66], th:[-.3,1,0], sp:12, sy:-6}, {h:[.23,.93,.05], th:UP, sp:-10, sy:8}, {turn:108}), kit:(r, a, u) => { const q = [.10,.98,1.10]; return [...stack([.10,1.26], u, {h:1.8}), ...pulley(q), wire(q, r.hand[0]), ...dee(r.hand[0], r.thumb[0], q)]; }});

/* ---------- pulldowns ---------- */
const TALL = {p:[0,.555,-.02], f:[.22,.30], fy:12, kn:[.2,1,.6]}, TA = {...TALL, pt:-4}, TZ = {...TALL, pt:-15};
const knees = a => [rod([-.24, a.knee[0][1]+.145, a.knee[0][2]-.07], [.24, a.knee[0][1]+.145, a.knee[0][2]-.07], .05, 2), rod([0, a.knee[0][1]+.14, a.knee[0][2]-.05], [0,.03,a.knee[0][2]+.16], .022, 1)];
const pull = (w, th, el, kit, z = .17, turn = 146) => ({k:[pose({...TA, th, el, h:[w,1.625,.06]}), pose({...TZ, th, el, h:at(TZ, [w,-.02,z]), ht:-6})], turn, kit:(r, a, u) => [...seat(a, {z:.03, l:.17}), ...knees(a), ...kit(r, a, u)]});
const top = (r, a, u, end) => { const q = [0,2.02,.10]; return [...stack([0,.62], u, {h:2.05}), rod([0,2.05,.62], [0,2.05,.06], .024, 1), ...pulley(q), wire(q, end)]; };
put('Lat Pulldown', pull(.40, IN, [.8,-1,-.1], (r, a, u) => [...top(r, a, u, mid(...r.hand)), ...handleBar(r, {half:.52, bent:.05})]));
put('Close-Grip Lat Pulldown', pull(.06, BACK, [.4,-1,.25], (r, a, u) => { const m = mid(...r.hand), k = add(m, [0,.13,0]); return [...top(r, a, u, k), ...r.hand.flatMap(h => [rod(add(h, [0,0,-.07]), add(h, [0,0,.07]), .014, 2), rod(add(h, [0,0,-.07]), k, .008), rod(add(h, [0,0,.07]), k, .008)])]; }, .20, 136));
const arms = (w, th, el, turn) => pull(w, th, el, (r, a, u) => [...column([0,.72], 1.95), rod([-.34,1.92,.70], [.34,1.92,.70], .022, 1), ...levers(r, [.34,1.92,.70], {ax:th === IN ? OUT : FWD}), ...[-1, 1].flatMap(s => plateOn([s*.37,1.62+u*.10,.86-u*.05], [s,0,0], .17))], .17, turn);
put('Hammer Strength Pulldown', arms(.33, IN, [.7,-1,-.1], 138));
put('Max Pump Pulldown', arms(.30, BACK, [.6,-1,.1], 138));
put('Multi-Pull Machine', pull(.24, BACK, [.5,-1,.2], (r, a, u) => [...stack([0,.80], u, {h:2.0}), rod([-.28,1.92,.66], [.28,1.92,.66], .022, 1), ...levers(r, [.28,1.92,.66], {ax:FWD})], .17, 136));
put('Straight-Arm Pulldown', {...two({...STAND, p:[0,.90,-.14], pt:26, ht:-8, kn:[.1,.1,1], th:IN}, {ua:[.10,.44,.92], fa:[-.02,.34,.94]}, {ua:[.10,-1,.02], fa:[-.02,-1,.18]}, {turn:112}), kit:(r, a, u) => { const q = [0,1.95,.88]; return [...stack([0,1.10], u, {h:2.0}), ...pulley(q), wire(q, mid(...r.hand)), ...handleBar(r, {half:.26})]; }});

/* ---------- squats and lunges ---------- */
const SQ = {f:[.21,.05], fy:22, kn:[.42,0,1]}, RACK = {hc:[.37,.035,-.105], elc:[.15,-1,-.55], th:IN};
put('Back Squat', {...two({...SQ, ...RACK}, {p:[0,.925,-.02], pt:5}, {p:[0,.485,-.27], pt:36, st:4, ht:-18}, {dn:1, turn:46}), kit:r => bar(r)});
const FR = {hc:[-.135,.075,.135], hcR:[.135,.062,.140], elc:[.5,.35,1], elcR:[-.5,-.45,1], open:1, hn:[0,-1,.1], hf:[-.85,.1,-.5]};   // arms crossed over the bar, a hand on the opposite shoulder
put('Front Squat', {...two({...SQ, ...FR}, {p:[0,.925,-.03], pt:2}, {p:[0,.465,-.21], pt:18, st:3, ht:-8}, {dn:1, turn:40, open:3}), kit:r => bar(r, {c:add(r.O, app(r.chest, [0,.045,.135]))})});
put('Smith Squat', {...two({...SQ, f:[.21,.16], ...RACK}, {p:[0,.915,.02], pt:4}, {p:[0,.485,-.155], pt:24, ht:-10}, {dn:1, turn:46}), kit:r => [...rails(mid(...r.hand)[2]), ...bar(r)]});
put('Goblet Squat', {...two({...SQ, f:[.23,.05], fy:26, kn:[.6,0,1], th:IN, elc:[.3,-1,.3]}, {p:[0,.925,-.01], pt:2, hc:[.05,-.10,.215]}, {p:[0,.455,-.20], pt:18, ht:-6, hc:[.05,-.10,.215]}, {dn:1, turn:34}), kit:r => { const m = mid(...r.hand), u = app(r.chest, UP); return bell(add(m, mul(u, -.045)), u); }});
put('Bodyweight Squat', {...two({...SQ, th:UP, open:1}, {p:[0,.925,0], pt:0, ua:[-.02,-.32,1], fa:[-.10,-.02,1]}, {p:[0,.46,-.26], pt:32, ht:-14, ua:[-.02,.12,1], fa:[-.10,.08,1]}, {dn:1, turn:46, open:3}), kit:() => []});
put('Belt Squat', {...two({f:[.26,.10,.06], fy:22, kn:[.45,0,1], th:IN, el:[.6,-1,-.3]}, {p:[0,1.02,-.03], pt:6, h:[.20,1.10,.42]}, {p:[0,.56,-.20], pt:18, ht:-6, h:[.20,1.10,.42], el:[.6,-1,-.2]}, {dn:1, turn:46}), kit:r => { const b = add(r.pel, [0,-.05,.13]), e = [0, Math.max(.16, r.pel[1]-.62), .08]; return [box([-.27,.08,.02], [.14,.02,.26], 1), box([.27,.08,.02], [.14,.02,.26], 1), rod(add(b, [0,.03,0]), e, .008), ...[[-1,.0],[1,.0]].map(([k]) => rod([k*.13,r.pel[1]+.03,r.pel[2]+.13], [k*.175,r.pel[1]+.06,r.pel[2]-.02], .016, 2, {on:1})), rod([-.13,r.pel[1]+.03,r.pel[2]+.135], [.13,r.pel[1]+.03,r.pel[2]+.135], .018, 2, {on:1}), rod(e, [0,.18,-.85], .022, 1), ...plateOn([.05,e[1]*.5+.12,-.42], OUT, .16), ...plateOn([-.05,e[1]*.5+.12,-.42], IN, .16), rod([-.30,1.10,.42], [.30,1.10,.42], .016), rod([-.40,.03,.42], [-.30,1.10,.42], .022, 1), rod([.40,.03,.42], [.30,1.10,.42], .022, 1)]; }});
const REAR = {fR:[-.12,.525,-.72], fdR:[0,-.42,-1], fuR:[0,-1,.42], knR:[-.05,-1,.35]};
put('Bulgarian Split Squat', {...two({...HANG, f:[.12,.36], fy:4, kn:[.05,.1,1], ...REAR}, {p:[0,.86,-.0], pt:8}, {p:[0,.52,-.10], pt:18, ht:-8}, {dn:1, turn:62}), kit:r => [pad([0,.41,-.68], [.36,.04,.15]), ...[-1, 1].map(s => rod([s*.28,.38,-.68], [s*.28,.02,-.68], .026, 1)), ...db(r)]});
const LUNGE = pose({...HANG, p:[0,.50,-.04], pt:6, f:[.10,.50], fy:3, kn:[.05,.1,1], fR:[-.10,-.42], fyR:3, fpR:58, knR:[-.05,-.6,1]});
const PASS = pose({...HANG, p:[0,.925,.02], pt:4, f:[.10,.10], fy:3, kn:[.05,.1,1], fR:[-.10,.14,.10], fyR:3, fpR:12, knR:[-.05,.2,1]});
put('Walking Lunge (Dumbbell)', {k:[LUNGE, PASS, mirror(LUNGE), mirror(PASS)], loop:1, t:[1, 1, 1, 1], hold:[.12, 0, .12, 0], turn:64, kit:r => db(r)});
const TOGETHER = pose({...HANG, p:[0,.925,.18], pt:2, f:[.11,.31], fy:4, kn:[.05,.1,1], fR:[-.11,.31], fyR:4, fpR:0, knR:[-.05,.1,1]}), STEPB = pose({...HANG, p:[0,.50,-.02], pt:9, f:[.11,.31], fy:4, kn:[.05,.1,1], fR:[-.11,-.50], fyR:3, fpR:58, knR:[-.05,-.6,1]});
put('Reverse Lunge (Dumbbell)', {k:[TOGETHER, STEPB, TOGETHER, mirror(STEPB)], loop:1, t:[1.2, 1, 1.2, 1], hold:[.25, .15, .25, .15], turn:64, kit:r => db(r)});
put('Step Up (Dumbbell)', {...two({...HANG, fy:4, fyR:4, kn:[.05,.1,1], knR:[-.05,.1,1]}, {p:[0,.885,-.20], pt:12, f:[.12,.42,.20], fR:[-.12,0,-.16], fpR:10}, {p:[0,1.345,.06], pt:2, f:[.12,.42,.20], fR:[-.12,.42,.20], fpR:0}, {turn:86, bow:{fR:[0,.20,-.16], p:[0,.02,.02]}}), kit:r => [box([0,.21,.15], [.34,.21,.19], 1), ...db(r)]});

/* ---------- hinges ---------- */
const LIFT = {th:IN, el:[1,0,-.3], fy:12, kn:[.25,0,1]}, STANDB = {p:[0,.925,-.02], pt:0, h:[.27,.785,.175]};
put('Deadlift', {...two({...LIFT, f:[.15,.11]}, {p:[0,.60,-.31], pt:56, ht:-22, h:[.27,.225,.07]}, STANDB, {bow:{h:[0,.01,.065], p:[0,0,-.02], pt:9}, turn:122}), kit:r => bar(r)});
put('Rack Pull', {...two({...LIFT, f:[.15,.11]}, {p:[0,.80,-.27], pt:46, ht:-18, h:[.27,.50,.10]}, STANDB, {bow:{pt:8}, turn:150, tilt:14}), kit:r => [...bar(r), ...[-1, 1].flatMap(s => [box([s*.56,.46,.10], [.03,.018,.16], 1), box([s*.56,.23,.22], [.025,.23,.025], 1), box([s*.56,.23,-.02], [.025,.23,.025], 1)])]});
put('Stiff-Leg Deadlift', {...two({...LIFT, f:[.15,.11], kn:[.1,0,1]}, STANDB, {p:[0,.895,-.24], pt:92, st:6, ht:-16, h:[.27,.27,.12]}, {dn:1, bow:{h:[0,.03,0], pt:8}, turn:118}), kit:r => bar(r)});
put('Romanian Deadlift (Barbell)', {...two({...LIFT, f:[.15,.11]}, STANDB, {p:[0,.83,-.29], pt:74, ht:-20, h:[.27,.42,.085]}, {dn:1, bow:{pt:8}, turn:118}), kit:r => bar(r)});
put('Romanian Deadlift (Dumbbell)', {...two({...LIFT, f:[.15,.11]}, {p:[0,.925,-.01], pt:0, h:[.22,.78,.185], th:[-1,0,.25]}, {p:[0,.83,-.29], pt:74, ht:-20, h:[.19,.42,.11], th:[-1,0,.15]}, {dn:1, bow:{pt:8}, turn:118}), kit:r => db(r)});
put('Single-Leg Romanian Deadlift', {...two({...LIFT, f:[.06,.08], fy:4, kn:[.0,.05,1], knR:[0,-.4,1]}, {p:[0,.925,-.03], pt:0, h:[.21,.78,.18], tlR:[-.05,-1,-.10], slR:[0,-1,-.35], afR:10}, {p:[0,.885,-.13], pt:76, ht:-16, h:[.16,.42,.20], tlR:[-.05,-.12,-1], slR:[0,.05,-1], afR:20}, {dn:1, bow:{pt:8}, turn:114}), kit:r => db(r)});
put('Sumo Deadlift', {...two({...LIFT, f:[.44,.08], fy:38, kn:[1,.1,.75]}, {p:[0,.545,-.18], pt:47, ht:-18, h:[.17,.225,.08]}, {p:[0,.835,-.01], pt:0, h:[.17,.690,.135]}, {bow:{p:[0,-.03,-.02], pt:8}, turn:146}), kit:r => bar(r)});
put('Trap Bar Deadlift', {...two({f:[.16,.11], fy:10, kn:[.2,0,1], th:FWD, el:[.4,0,-1]}, {p:[0,.55,-.25], pt:50, ht:-16, h:[.31,.225,.03]}, {p:[0,.925,-.01], pt:0, h:[.31,.775,.03]}, {bow:{h:[0,.03,0]}, turn:42}), kit:r => { const c = mid(...r.hand), y = c[1], z = c[2], q = [[.31,.22],[.31,-.22],[.14,-.40],[-.14,-.40],[-.31,-.22],[-.31,.22],[-.14,.40],[.14,.40]].map(([a, b]) => [a, y, z+b]); return [...q.map((p, i) => rod(p, q[(i+1)%8], .015)), ...[-1, 1].flatMap(s => [rod([s*.31,y,z], [s*.80,y,z], .022), ...plateOn([s*.54,y,z], [s,0,0], .21)])]; }});
put('Good Morning', {...two({...RACK, f:[.18,.09], fy:14, kn:[.2,0,1]}, {p:[0,.925,-.02], pt:4}, {p:[0,.86,-.27], pt:70, ht:-20}, {dn:1, turn:118}), kit:r => bar(r)});
put('Cable Pull Through', {...two({f:[.24,.10], fy:18, kn:[.3,0,1], el:[1,.1,-.4]}, {p:[0,.82,-.26], pt:70, ht:-18, h:[.045,.60,-.16], th:[-.1,.2,1]}, {p:[0,.920,.0], pt:-3, h:[.05,.80,.17], th:[-.2,.3,.9]}, {turn:112}), kit:(r, a, u) => { const q = [0,.30,-1.02], m = mid(...r.hand), g = [0, Math.min(m[1]+.02, r.pel[1]-.14), r.pel[2]+.02], k = u > .5 ? add(m, mul(unit(sub(g, m)), .13)) : add(m, mul(unit(sub(q, m)), .13)); return [...stack([0,-1.20], u), ...pulley(q), wire(q, k), ...rope(r, k)]; }});
const ARMX = {hc:[-.09,-.13,.165], thc:[-.4,1,0], elc:[1,-.7,.25]};
put('Back Extension', {...two({...ARMX, hcR:[.09,-.17,.185], tl:[.05,-.80,-.62], sl:[.0,-.80,-.62], af:8}, {p:[0,.92,.05], pt:112, st:10}, {p:[0,.92,.05], pt:38}, {turn:112}), kit:(r, a) => { const h = a.hip[0], k = a.knee[0], d = unit(sub(h, k)), n = [0,-d[2],d[1]], c = add(add(mul(add(h, k), .5), [-h[0]*.5-k[0]*.5,0,0]), add(mul(n, .13), mul(d, -.01))), e = a.ank[0]; return [pad(c, [.17,.13,.035], {up:d, to:n}), rod(c, [0,.03,c[2]-.05], .03, 1), rod([-.17,e[1]+.05,e[2]-.08], [.17,e[1]+.05,e[2]-.08], .045, 2), box([0,.03,-.22], [.05,.03,.58], 1), box([0,e[1]-.10,e[2]+.10], [.2,.016,.14], 1, {up:[0,1,.6], to:[0,-.6,1]})]; }});

/* ---------- hips ---------- */
const thrust = (y, z, pt, ht, fz) => ({p:[0,y,z], pt, ht, f:[.20,fz], fy:14, kn:[.2,1,.4]});
const HT0 = thrust(.24, -.15, -47, 14, .40), HT1 = thrust(.485, -.07, -90, 34, .40), hipBar = b => add(solve(pose(b)).pel, [.31, .13 * -Math.sin(b.pt*Math.PI/180) + .03, .145 * Math.cos(b.pt*Math.PI/180) + .02]);
const bench2 = [pad([0,.355,-.52], [.46,.04,.13]), ...[-1, 1].map(s => rod([s*.34,.32,-.52], [s*.34,.02,-.52], .026, 1))];
put('Hip Thrust (Barbell)', {...two({th:IN, el:[1,-.6,-.4]}, {...HT0, h:hipBar(HT0)}, {...HT1, h:hipBar(HT1)}, {turn:125, tilt:5}), kit:r => [...bench2, ...bar(r), rod(add(mid(...r.hand), [-.2,0,0]), add(mid(...r.hand), [.2,0,0]), .042, 2)]});
put('Hip Thrust Machine', {...two({tq:10, el:[.6,-.5,-1]}, {...HT0, h:[.30,.38,-.12]}, {...HT1, h:[.30,.38,-.12]}, {turn:112, tilt:5}), kit:r => { const c = add(r.pel, sub(hipBar(HT1), add([0,.485,-.07], [.30,0,0]))), m = [0, r.pel[1] + .15, r.pel[2] + .02]; return [pad([0,.345,-.53], [.24,.045,.13], {up:[0,1,-.2], to:[0,.2,1]}), rod([0,.36,-.52], [0,.03,-.58], .03, 1), pad(m, [.20,.035,.055]), ...[-1, 1].flatMap(s => [rod([s*.30,m[1]+.03,m[2]], [s*.34,.30,.78], .022, 1), ...plateOn([s*.33,m[1]*.55+.16,.30], [s,0,0], .17), rod([s*.34,.03,.78], [s*.34,.30,.78], .024, 1), rod([s*.30,.36,-.22], [s*.30,.40,-.03], .016, 2), rod([s*.30,.36,-.22], [s*.24,.33,-.50], .016, 1)]), rod([-.30,m[1]+.03,m[2]], [.30,m[1]+.03,m[2]], .018, 1), box([0,.02,.42], [.32,.014,.20], 1)]; }});
put('Glute Bridge', {...two({f:[.16,.52], fy:10, kn:[.1,1,.3], open:1, hn:[0,-1,0], hf:[.1,0,1], el:[.5,1,.0]}, {p:[0,.098,0], pt:-90, h:[.34,.004,.10]}, {p:[0,.315,.055], pt:-117, ht:22, h:[.34,.004,.10]}, {turn:48, tilt:6, open:3}), kit:() => []});
put('Glute Kickback (Cable)', {...two({p:[0,.925,-.08], pt:20, ht:-6, fR:[-.11,.05], fyR:6, knR:[0,.1,1], h:[.18,1.16,.46], th:IN, el:[.5,-1,0]}, {tl:[.03,-1,.24], sl:[0,-.90,-.44], af:0}, {tl:[.06,-.84,-.55], sl:[0,-.74,-.70], af:10}, {turn:116}), kit:(r, a, u) => { const q = [.12,.14,.60], e = add(r.ank[0], [0,.05,0]); return [...stack([0,.80], u, {h:1.6}), ...pulley(q), wire(q, e), rod(add(e, [0,-.035,0]), add(e, [0,.035,.005]), .056, 2, {on:1}), rod([-.26,1.16,.46], [.26,1.16,.46], .015), rod([-.22,1.16,.46], [-.16,1.16,.76], .015, 1), rod([.22,1.16,.46], [.16,1.16,.76], .015, 1)]; }});
put('Hip Abduction Machine', {...two({...SIT, pt:-12, h:[.27,.50,.02], th:FWD, el:[.3,0,-1], af:0}, {tl:[.02,.02,1], sl:[.04,-1,.12]}, {tl:[.72,.02,.80], sl:[.10,-1,.10]}, {turn:32, tilt:24}), kit:(r, a, u) => [...mach(r, a, 0, 0), ...stack([0,-.62], u), ...r.knee.flatMap((k, s) => { const g = s ? -1 : 1, t = unit(sub(k, r.hip[s])), n = unit(cross([0,g,0], t)), c = add(add(k, mul(t, -.05)), mul(n, .085)); return [pad(c, [.09,.075,.024], {up:UP, to:n}), rod(add(c, [0,-.05,0]), [g*.10,.30,-.02], .018, 1)]; }), rod([-.27,.50,-.05], [-.27,.50,.10], .015, 2), rod([.27,.50,-.05], [.27,.50,.10], .015, 2)]});

/* ---------- leg machines ---------- */
const S45 = Math.SQRT1_2, SLED = {p:[0,.40,-.10], pt:-52, ht:10, fd:[.10,S45,-S45], fu:[0,-S45,-S45], kn:[.35,1,-.4], h:[.29,.36,-.02], th:[0,.3,1], el:[.4,-.2,-1]};
const sledAt = (d, x = .17) => [x, .40 + d*S45 + .06, -.10 + d*S45 - .06], sled = (r, a, low = 0) => { const c = mid(...r.ball), n = [0,S45,S45], u = [0,S45,-S45], b = add(c, add(mul(n, .02), mul(u, low))); return [...against(a, -1, {y0:-.02, y1:.66, w:.17, legs:0}), pad([0, a.pel[1]-.10, a.pel[2]+.03], [.17,.035,.11], {up:[0,.94,-.34], to:[0,.34,.94]}), rod([0,.03,-.34], [0,.44,-.38], .035, 1), box(b, [.30,.20,.014], 1, {up:u, to:n}), ...[-1, 1].flatMap(s => [rod([s*.36,.10,.10], [s*.36,1.18,1.18], .02, 0), rod([s*.36,1.18,1.18], [s*.36,.03,1.18], .024, 1), rod([s*.30,b[1]+.03,b[2]+.03], [s*.36,b[1]+.03,b[2]+.03], .018, 1), ...plateOn([s*.38,b[1]+.09,b[2]+.09], [s,0,0], .19), rod([s*.29,.36,-.10], [s*.29,.36,.06], .015, 2)]), box([0,.03,.42], [.05,.03,.80], 1)]; };
put('Leg Press', {...two(SLED, {f:sledAt(.90)}, {f:sledAt(.52)}, {dn:1, turn:62, tilt:20}), kit:(r, a) => sled(r, a)});
put('Leg Press Calf Raise', {...two({...SLED, kn:[.05,1,-.6]}, {f:sledAt(.885, .12), fp:-16}, {f:sledAt(.965, .12), fp:30}, {turn:62}), kit:(r, a) => sled(r, a, .17)});
const HK = [0,.80,-.60], hackAt = d => [0, .175 + d*HK[1], .30 + d*HK[2]], HACK = {pt:-37, f:[.19,.115,.43], fy:14, fd:[.2,.30,.95], fu:[0,.95,-.30], kn:[.35,.3,1], hc:[.27,.09,.11], elc:[.6,-1,.2], tq:NEUTRAL};
put('Hack Squat', {...two(HACK, {p:hackAt(.845)}, {p:hackAt(.42)}, {dn:1, turn:60}), kit:(r, a) => { const n = app(r.chest, BACK), u = app(r.chest, UP), c = add(add(r.O, mul(u, -.18)), mul(n, .15)), sh = r.sho.map((p, s) => add(add(p, mul(u, .10)), [s ? .05 : -.05,0,0])); return [...against(r, -1, {y0:-.02, y1:.60, legs:0}), ...sh.map(p => pad(p, [.045,.028,.10], {up:u, to:mul(n, -1)})), ...r.hand.map((h, s) => rod(add(h, mul(u, -.07)), add(h, mul(u, .09)), .015, 2)), box([0,.09,.40], [.30,.014,.20], 1, {up:[0,.95,-.30], to:[0,.30,.95]}), box([0,.04,.40], [.26,.04,.12], 1), ...[-1, 1].flatMap(s => [rod([s*.26,.10,.12], [s*.26,1.50,-.93], .02, 0), rod([s*.26,1.50,-.93], [s*.26,.03,-.93], .024, 1), rod([s*.15,c[1],c[2]], [s*.26,c[1],c[2]], .018, 1), ...plateOn([s*.28,c[1]-.02,c[2]-.02], [s,0,0], .18)]), box([0,.03,-.30], [.05,.03,.64], 1)]; }});
put('Pendulum Squat', {...two({...HACK, f:[.19,.115,.40]}, {p:[0,.86,-.13], pt:-17}, {p:[0,.46,-.08], pt:-34}, {dn:1, turn:60}), kit:r => { const n = app(r.chest, BACK), u = app(r.chest, UP), c = add(add(r.O, mul(u, -.12)), mul(n, .15)), P = [0,1.98,-.72]; return [...against(r, -1, {y0:-.02, y1:.60, legs:0}), ...r.sho.map((p, s) => pad(add(add(p, mul(u, .10)), [s ? .05 : -.05,0,0]), [.045,.028,.10], {up:u, to:mul(n, -1)})), ...r.hand.map(h => rod(add(h, mul(u, -.07)), add(h, mul(u, .09)), .015, 2)), box([0,.09,.38], [.30,.014,.20], 1, {up:[0,.95,-.30], to:[0,.30,.95]}), box([0,.04,.38], [.26,.04,.12], 1), ...[-1, 1].flatMap(s => [rod([s*.24,c[1],c[2]], [s*.24,P[1],P[2]], .02, 1, {free:1}), rod([s*.30,.03,-.72], [s*.30,P[1],P[2]], .026, 1, {free:1})]), rod([-.30,P[1],P[2]], [.30,P[1],P[2]], .024, 1, {free:1}), rod([-.24,c[1],c[2]], [.24,c[1],c[2]], .018, 1), ...[-1, 1].flatMap(s => plateOn([s*.26,(c[1]+P[1])/2,(c[2]+P[2])/2-.05], [s,0,0], .16)), box([0,.03,-.20], [.05,.03,.62], 1)]; }});
const KSEAT = {...SIT, pt:-14, h:[.27,.50,.0], th:FWD, el:[.3,0,-1], tl:[.06,.03,1]}, grips = [rod([-.27,.50,-.08], [-.27,.50,.08], .015, 2), rod([.27,.50,-.08], [.27,.50,.08], .015, 2)];
const shin = (r, side, d = .062) => { const k = r.knee[0], e = r.ank[0], v = unit(sub(e, k)), n = mul(unit(cross([1,0,0], v)), side), c = add(add(k, mul(v, .385)), mul(n, d)); return [rod([-.23,c[1],c[2]], [.23,c[1],c[2]], .042, 2), rod([.25,k[1],k[2]], [.25,c[1],c[2]], .02, 1), rod([.23,c[1],c[2]], [.26,c[1],c[2]], .018, 1), ...pulley([.25,k[1],k[2]])]; };
put('Leg Extension', {...two({...KSEAT, af:0}, {sl:[.03,-1,-.16]}, {sl:[.03,.04,1]}, {turn:62}), kit:(r, a, u) => [...against(a), ...seat(a, {z:.13, l:.18}), ...grips, ...stack([0,-.66], u), ...shin(r, -1)]});
put('Seated Leg Curl', {...two({...KSEAT, af:0}, {sl:[.03,-.10,1]}, {sl:[.03,-1,-.42]}, {turn:44}), kit:(r, a, u) => { const k = a.knee[0]; return [...against(a), ...seat(a, {z:.13, l:.18}), ...grips, ...stack([0,-.66], u), ...shin(r, 1, .075), rod([-.22,k[1]+.125,k[2]-.12], [.22,k[1]+.125,k[2]-.12], .042, 2)]; }});
const FACE = {p:[0,.655,.05], pt:86, st:-4, ht:-10, tl:[.04,-.14,-1], h:[.20,.44,.62], th:[0,-.2,1], el:[1,.2,.2], af:20};
put('Leg Curl', {...two(FACE, {sl:[.0,-.02,-1]}, {sl:[.0,1,-.10]}, {turn:60}), kit:(r, a, u) => [pad([0,.462,.27], [.17,.038,.36]), pad([0,.448,-.22], [.17,.038,.18], {up:[0,.99,-.13], to:[0,.13,.99]}), rod([0,.42,.40], [0,.03,.40], .03, 1), rod([0,.42,-.22], [0,.03,-.22], .03, 1), box([0,.025,.10], [.05,.025,.62], 1), ...stack([0,.98], u), ...shin(r, 1, .075), rod([-.20,.44,.55], [-.20,.44,.70], .015, 2), rod([.20,.44,.55], [.20,.44,.70], .015, 2)]});
const lean = d => { const a = d*Math.PI/180; return {p:[0,0,0], kp:[.075,0], pt:d, tl:[.05, -Math.cos(a), -Math.sin(a)]}; };
put('Nordic Curl', {...two({sl:[.0,.10,-1], af:66, ...ARMX, hcR:[.09,-.17,.185]}, lean(0), lean(58), {dn:1, turn:112}), kit:(r, a) => [pad([0,.0,-.02], [.24,.022,.14]), rod([-.2,a.ank[0][1]+.085,a.ank[0][2]+.03], [.2,a.ank[0][1]+.085,a.ank[0][2]+.03], .042, 2), rod([-.24,.02,a.ank[0][2]+.03], [-.2,a.ank[0][1]+.085,a.ank[0][2]+.03], .02, 1), rod([.24,.02,a.ank[0][2]+.03], [.2,a.ank[0][1]+.085,a.ank[0][2]+.03], .02, 1)]});
const heel = (fp, y) => { const a = fp*Math.PI/180; return y + .0715*Math.cos(a) + .134*Math.sin(a) + .8555; };
put('Calf Raise', {...two({f:[.13,.135,.12], fy:4, kn:[.02,.1,1], hc:[.27,.06,.15], elc:[.6,-1,.3], tq:NEUTRAL}, {p:[0,heel(-18,.135),-.02], fp:-18}, {p:[0,heel(34,.135),.04], fp:34}, {turn:122}), kit:(r, a, u) => { const y = r.sho[0][1] + .10; return [box([0,.065,.155], [.24,.065,.095], 1), ...[-1, 1].flatMap(s => [pad([s*.155,y,r.sho[0][2]], [.045,.028,.11]), rod([s*.155,y+.03,r.sho[0][2]], [s*.155,y+.03,.50], .02, 1)]), ...r.hand.map(h => rod(add(h, [0,-.07,0]), [h[0],y,h[2]], .014, 2)), ...stack([0,.56], u, {h:1.75})]; }});
put('Seated Calf Raise', {...two({p:[0,.545,-.14], pt:6, f:[.13,.10,.36], fy:2, kn:[.05,1,.3], th:[-.3,.2,1], h:[.15,.80,.22], el:[1,-.3,-.4]}, {fp:-14}, {fp:32}, {turn:112}), kit:r => { const k = mid(...r.knee), c = add(k, [0,.095,-.05]); return [...seat({pel:[0,.545,-.14]}, {z:-.02, l:.15}), box([0,.05,.40], [.24,.05,.09], 1), pad(c, [.24,.032,.075]), rod(c, [0,c[1]-.05,.62], .022, 1), rod([0,c[1]-.05,.62], [0,.42,.86], .022, 1), rod([0,.03,.86], [0,.42,.86], .028, 1), ...plateOn([.03,c[1]-.06,.56], OUT, .15), ...plateOn([-.03,c[1]-.06,.56], IN, .15), box([0,.02,.32], [.05,.02,.60], 1)]; }});

/* ---------- middle ---------- */
const EARS = {hc:[.115,.235,.03], elc:[1,.15,.12], thc:[-.2,-1,-.2], open:1};
const FLOOR = {p:[0,.098,0], pt:-90, f:[.13,.50], fy:6, kn:[.05,1,.3], ...EARS};
put('Crunch', {...two(FLOOR, {st:0}, {st:44, ht:12, p:[0,.098,0]}, {turn:64, tilt:12, open:3}), kit:() => []});
put('Sit Up', {...two(FLOOR, {st:0}, {pt:-32, st:34, ht:8, p:[0,.105,0]}, {turn:64, tilt:10, open:3}), kit:() => []});
const DC = {...DECL, ...EARS, el:undefined, th:undefined};
put('Decline Crunch', {...two(DC, {st:0}, {st:46, ht:12}, {turn:64, open:3}), kit:(r, a) => declB(r, a)});
put('Leg Raise', {...two({p:[0,.098,0], pt:-90, open:1, hn:[0,-1,0], hf:[.0,0,1], el:[.5,1,0], h:[.25,.004,.06], af:22}, {tl:[.04,.10,1], sl:[.02,-.04,1]}, {tl:[.04,1,.14], sl:[.02,1,.30]}, {turn:64, tilt:12, open:3}), kit:() => []});
const HL = {...HANGP, th:IN, h:[.25,HB,0], af:22};
put('Hanging Leg Raise', {...two(HL, {tl:[.04,-1,.02], sl:[.0,-1,-.02]}, {p:[0,1.085,-.10], pt:-16, tl:[.05,.12,1], sl:[.0,.10,1]}, {turn:58}), kit:() => hangBar()});
put('Hanging Knee Raise', {...two(HL, {tl:[.04,-1,.02], sl:[.0,-1,-.06]}, {p:[0,1.085,-.08], pt:-16, st:12, tl:[.05,.42,1], sl:[.0,-1,-.02]}, {turn:58}), kit:() => hangBar()});
put('Ab Wheel Rollout', {...two({th:IN, el:[.6,-.3,-.6]}, {...lean(8), pt:58, st:16, ht:0, h:[.10,.095,.50]}, {...lean(57), pt:82, st:4, ht:-10, h:[.10,.095,1.32]}, {dn:1, turn:64, tilt:10, fix:{sl:[0,.05,-1], af:80}}), kit:r => { const m = mid(...r.hand); return [rod(add(m, [-.16,0,0]), add(m, [.16,0,0]), .014), rod(add(m, [-.028,0,0]), add(m, [.028,0,0]), .092, 2), rod(add(m, [-.032,0,0]), add(m, [.032,0,0]), .05, 1), pad([0,-.002,-.05], [.24,.022,.18])]; }});
const TW = s => pose({p:[0,.115,-.10], pt:-32, st:14, ht:4, sy:s*32, tl:[.07,.52,1], sl:[.02,-.28,1], af:10, th:UP, el:[.9*1,-.4,-.3], elR:[-.9,-.4,-.3], h:[.05 + s*.24,.40,.17 - Math.abs(s)*.03], hR:[-.05 + s*.24,.40,.17 - Math.abs(s)*.03]});
put('Russian Twist', {k:[TW(1), TW(-1)], turn:34, tilt:12, kit:r => { const m = mid(...r.hand), d = unit(sub(r.hand[0], r.hand[1])); return plateOn(add(m, mul(d, -.05)), d, .115, 1); }});
const KNEEL = {p:[0,0,0], kp:[.075,.0], tl:[.10,-1,.06], sl:[.0,.05,-1], af:80};
put('Cable Crunch', {...two({...KNEEL, hc:[.075,.20,.17], elc:[.7,-1,.5], thc:[.1,1,-.3]}, {pt:22, st:8, ht:4}, {pt:34, st:62, ht:18, tl:[.10,-1,.22]}, {turn:64}), kit:(r, a, u) => { const q = [0,1.95,.52], m = mid(...r.hand), k = add(m, mul(unit(sub(q, m)), .15)); return [...stack([0,.78], u, {h:2.0}), ...pulley(q), wire(q, k), ...rope(r, k)]; }});
put('Ab Machine', {...two({...SIT, p:[0,.545,0], hc:[.20,.10,.20], elc:[.6,-1,.5], tq:NEUTRAL}, {pt:-8, st:0}, {pt:-2, st:50, ht:12}, {turn:62}), kit:(r, a, u) => { const n = app(r.chest, FWD), U = app(r.chest, UP), c = add(add(r.O, mul(U, -.08)), mul(n, .165)), P = [0,.78,-.24]; return [...against(a, -1, {y1:.34}), ...seat(a, {z:.09}), ...stack([0,-.66], u), pad(c, [.19,.05,.035], {up:U, to:n}), ...[-1, 1].flatMap(s => [rod(add(c, [s*.19,0,0]), [s*.37,c[1],c[2]-.02], .018, 1), rod([s*.37,c[1],c[2]-.02], [s*.37,P[1],P[2]], .02, 1), ...pulley([s*.37,P[1],P[2]]), rod([s*.37,P[1],P[2]], [s*.12,P[1],P[2]], .02, 1)]), ...r.hand.map(h => rod(add(h, mul(U, -.07)), add(h, mul(U, .08)), .015, 2))]; }});
const CH = (o) => pose({f:[.24,.10], fy:16, kn:[.3,0,1], fR:[-.24,.10], fyR:16, knR:[-.3,0,1], ...o});
put('Cable Wood Chop', {k:[CH({p:[.04,.89,-.02], pt:4, sy:34, h:[.46,1.55,.32], hR:[.40,1.50,.36], tq:NEUTRAL, tqR:NEUTRAL, el:[.3,-1,0], elR:[-.2,-1,.3]}), CH({p:[-.05,.80,-.08], pt:20, sy:-34, h:[-.10,.80,.46], hR:[-.17,.75,.44], tq:NEUTRAL, tqR:NEUTRAL, el:[.3,-1,.3], elR:[-.8,-.6,-.2]})], turn:14, kit:(r, a, u) => { const q = [.96,1.86,.10], m = mid(...r.hand); return [...stack([1.10,.05], u, {turn:1, h:1.95}), ...pulley(q, FWD), wire(q, m), ...dee(m, sub(r.hand[0], r.hand[1]), q)]; }});

for (const n in M) { const m = M[n]; if (m.fix) m.k = m.k.map(k => ({...k, ...m.fix})); m.name = n; }

/* done with one arm or leg at a time: only that side lights up. All of these are shown on the left */
for (const n of ['Dumbbell Row','Single-Arm Cable Row','Cable Lateral Raise','Cable Front Raise','Concentration Curl','Bayesian Cable Curl','Preacher Curl (Dumbbell)','Glute Kickback (Cable)','Single-Leg Romanian Deadlift','Bulgarian Split Squat','Step Up (Dumbbell)']) M[n].one = 1;
for (const n of ['Front Raise','Cable Front Raise']) M[n].main = ['Front delts'];
