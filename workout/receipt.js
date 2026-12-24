/* A finished workout as a receipt: a picture to send to friends. It is drawn on the phone, and only leaves it when you share it. */
Object.assign(ZH, {'Share this workout':'分享这次训练', 'The picture couldn’t be made. Close this and try again.':'图没做出来，关掉再试一次。', 'Share':'分享', 'Workout #{}':'第 {} 次训练', 'Sample':'示例', 'Time':'训练时长', '{} min':'{} 分钟', 'New records':'新纪录',
  'Dumbbell weights include both hands.':'哑铃按两只手一起算。', 'Press and hold the picture to save it.':'长按图片也能保存。', '{}, {} total':'{}，合计 {}'});
IC.rcpt = '<path d="M5.500 3.500h13v17l-2.200-1.500-2.100 1.500-2.200-1.500-2.200 1.500-2.100-1.500-2.200 1.500z"/><path d="M9 8.500h6M9 12.500h6"/>'; IC.share = '<path d="M12 14.500V3.800M8.200 7.400L12 3.600l3.800 3.800M8 10.500H6v10h12v-10h-2"/>';

/* what was moved, in the unit on the screen. Dumbbells are written down for one hand and count twice, except where both hands hold the same one. Your own weight isn't known for every day, so those exercises show their reps */
const ONE_DB = /Pullover|Goblet|Plie|Overhead Tricep|Seated Triceps Press|Single Dumbbell|Vertical Swing|Halo|Figure 8|Pass Between|Pirate|Sumo High Pull|Close-Grip Dumbbell|Pistol Squat|Seated Box Jump|Calf Raise On A|^Open Palm|Plyo Kettlebell|Lunge Pass/, twoDb = n => EX(n).k === 'db' && !(LX.has(n) && ONE_DB.test(n));   // not for exercises you made: a name like these can be done with two
/* weights are kept in pounds with two decimals. One that was typed in kilos goes back to those kilos first, one typed in pounds stays as it is, and only the result is rounded */
const exact = lb => { const kg = Math.round(lb / LB * 4) / 4, was = Math.abs(kg * LB - lb) < .006; return S.unit === 'kg' ? was ? kg : lb / LB : was && lb * 4 % 1 ? kg * LB : lb; };
const moved = s => s.t || ['bw','assist'].includes(EX(s.ex).k) ? 0 : exact(s.w) * s.r * (twoDb(s.ex) ? 2 : 1);
const big = v => v.toLocaleString('en-US');
/* friends don't know what your Day 1 is, and it may have gone another way than planned, so it says what was trained. A name you gave the day yourself stays */
const rcName = l => MINE.some(d => d[0] === l.day) || /^(Workout|Day \d+)$/.test(l.day) ? dayWhat({name:'', items:l.sets.map(s => ({ex:s.ex, sets:1}))}) : say(l.day);
function receipt(l) {
  const M = new Map(); l.sets.forEach(s => { const x = M.get(s.ex) || {n:s.ex, sets:0, w:0, r:0, t:0, pr:0}; x.sets++; if (s.pr) x.pr = 1; x.w += moved(s); if (s.t) x.t += s.t; else x.r += s.r; M.set(s.ex, x); });
  const L = [...M.values()].map(x => ({...x, w:Math.round(x.w)})), w = L.reduce((a, x) => a + x.w, 0), F = L.map(x => fact(EX(x.n))), show = m => SHOW[m] || [m], main = new Set(F.flatMap(f => show(f.p)));   // the lines add up to the total
  return {L, sum:w ? [w, S.unit] : (r => r ? [r, tx`reps`] : (t => t < 60 ? [t, tx`s`] : [t % 60 ? mmss(t) : t / 60, tx`min`])(L.reduce((a, x) => a + x.t, 0)))(L.reduce((a, x) => a + x.r, 0)), main, help:new Set(F.flatMap(f => f.h.flatMap(show)).filter(m => !main.has(m))), no:l.id.startsWith('sample-') ? 0 : S.logs.indexOf(l) + 1, pr:l.sets.filter(s => s.pr).length, two:L.some(x => x.w && twoDb(x.n))};
}

/* a line under the bars. It goes by the number of the workout: the next one gets another, the same one keeps its own */
const CHEER = [
  ['Every rep is yours to keep.', '练过的，谁也拿不走。'], ['No hurry. No stopping.', '不急，也不停。'], ['No shortcuts. Just the next set.', '没有捷径，只有下一组。'], ['Off days count too.', '没状态的日子，也算数。'],
  ['Tired is real. So is stronger.', '累是真的，变强也是。'], ['Another one in the bank.', '又给自己攒了一次。'], ['The only rival is last time.', '不跟别人比，只跟上次比。'], ['Built one set at a time.', '力气是一组一组攒出来的。'],
  ['Motivation fades. Keep showing up.', '不靠一时热血，靠一直来。'], ['Didn’t bail on myself today.', '今天没鸽自己。'], ['Starting is the hard part. Done.', '开头最难，这关过了。'], ['Slow still counts.', '慢一点，也是在往前。'],
  ['Sore tomorrow. Worth it today.', '明天会酸，今天值了。'], ['Nothing fancy. Just got it done.', '没什么花样，老老实实练完。']];
const CHEER_PR = [['Last time’s limit. Today’s start.', '上次的极限，今天的起点。'], ['New record. Enjoy this one.', '新纪录到手，先高兴会儿。'], ['Beat the old me today.', '今天，赢了以前的自己。'], ['Can’t hide progress like this.', '进步藏不住，都写在这了。']], CHEER_1 = [['First one done. Good start.', '第一次搞定，开了个好头。']];
[CHEER, CHEER_PR, CHEER_1].forEach(L => L.forEach(([en, cn]) => ZH[en] = cn));
const cheer = (l, R) => { const L = R.pr ? CHEER_PR : R.no === 1 ? CHEER_1 : CHEER; return L[Math.max(0, S.logs.indexOf(l)) % L.length][0]; };

/* ---------- drawing ---------- */
const RW = 390, RX = 42;   // width of the picture, and where the text starts
function drawReceipt(l) {
  const R = receipt(l), c = document.createElement('canvas'), g = c.getContext('2d'), [back, paper, ink, soft, line, lit, lit2, b0, b1, b2, gold] = getComputedStyle(document.documentElement).getPropertyValue('--rc').trim().split(/\s+/);
  const end = RW - RX, ops = [], font = (px, b = 400) => g.font = `${b} ${px}px ui-monospace,"SF Mono",Menlo,Consolas,monospace`, wide = (t, px, b) => { font(px, b); return g.measureText(t).width; };
  /* the height is only known at the end, so everything is placed first and drawn after */
  const put = (t, x, y, px, b, col = ink, gap = 0) => ops.push(() => { font(px, b); g.fillStyle = col; if (!gap) return g.fillText(t, x, y); for (const ch of t) { g.fillText(ch, x, y); x += g.measureText(ch).width + gap; } });
  const mid = (t, y, px, b, col, gap = 0) => put(t, (RW - wide(t, px, b) - gap * ([...t].length - 1)) / 2, y, px, b, col, gap), right = (t, y, px, b, col) => put(t, end - wide(t, px, b), y, px, b, col);
  const rule = (y, w, dash = []) => ops.push(() => { g.strokeStyle = dash.length ? line : ink; g.lineWidth = w; g.setLineDash(dash); g.beginPath(); g.moveTo(RX, y); g.lineTo(end, y); g.stroke(); });
  const wrap = (t, max, px, b) => { const out = ['']; for (const w of t.match(/[\u3000-\u9fff\uff00-\uffef]|[^\s\u3000-\u9fff\uff00-\uffef]+|\s+/g) || []) for (const p of wide(w.trim(), px, b) > max ? w : [w]) if (wide((out.at(-1) + p).trimEnd(), px, b) > max && out.at(-1)) out.push(p.trimStart()); else out[out.length - 1] += p; return out.map(s => s.trimEnd()).filter(Boolean); };

  const snug = t => t.replace(/(\d) ([\u4e00-\u9fff])/g, '$1$2').replace(/([\u4e00-\u9fff]) (\d)/g, '$1$2');   // a space is as wide as a letter here, too wide between a number and Chinese

  /* what it is and when on the left, the muscles small on the right: the exercises are what it is about. The two big words are English in both languages, like on the receipts people know */
  let y = 42; const H = 72, k = H / 1330, w = 532 * k, y0 = y;
  ['f', 'b'].forEach((side, i) => ops.push(() => { g.save(); g.translate(end - (i ? w : 2 * w + 8), y0); g.scale(k, k); g.translate(-96 - i * 724, -60); for (const [m, d] of Object.entries(BMAP[side])) { g.fillStyle = m === 'base' ? b0 : m === 'hair' ? b1 : R.main.has(m) ? lit : R.help.has(m) ? lit2 : b2; g.fill(new Path2D(d)); } g.restore(); }));
  put('WORKOUT RECEIPT', RX, y + 22, 18, 700, ink, 1.2);
  const at = t => new Date(t).toLocaleTimeString(loc(), {hour:'numeric', minute:'2-digit'}), timed = hkFits(l);   // only when it says when you trained
  put([R.no ? '' : tx`Sample`, toDate(l.d).toLocaleDateString(loc(), {month:'short', day:'numeric', weekday:'short', ...yearOf(l.d)}).replace(/日(?=周|星)/, '日 ')].filter(Boolean).join('  '), RX, y + 45, 12, 400, soft); if (timed) put(at(l.at) + '–' + at(l.end), RX, y + 63, 12, 400, soft);
  y += H + 14; rule(y, 1, [4, 3]); y += 6;
  for (const t of wrap(rcName(l), end - RX, 16, 700)) { y += 23; put(t, RX, y, 16, 700); }
  y += 5;
  R.L.forEach((x, i) => { const v = x.w ? big(x.w) + S.unit : x.r ? snug(tx`${x.r} reps`) : snug(dur(x.t)), n = snug(x.sets === 1 ? tx`${1} set` : tx`${x.sets} sets`), star = x.pr ? ' ★' : '', max = end - RX - 28 - wide(v, 13.5, 600) - 12, T = wrap(say(x.n), max, 13.5), last = wide(T.at(-1) + '  ', 13.5), under = last + wide(n + star, 13.5) > max, nx = RX + 28 + (under ? 0 : last);   // the sets go after the name, or under it when there is no room
    y += 25; put(String(i + 1).padStart(2, '0'), RX, y, 13.5, 400, soft); right(v, y, 13.5, 600); T.forEach((t, j) => { if (j) y += 19; put(t, RX + 28, y, 13.5); }); if (under) y += 19; put(n, nx, y, 13.5, 400, soft); if (star) put(star, nx + wide(n, 13.5), y, 13.5, 400, gold); });
  y += 21; rule(y, 1, [4, 3]); y += 4;
  for (const [a, b, star] of [[tx`Sets`, l.sets.length], timed && [tx`Time`, snug(tx`${Math.round((l.end - l.at) / 6e4)} min`)], R.pr && [tx`New records`, R.pr, 1]].filter(Boolean)) { y += 22; put(a, RX, y, 13, 400, soft); if (star) put(' ★', RX + wide(a, 13), y, 13, 400, gold); right(String(b), y, 13); }
  y += 20; rule(y, 2); y += 44;
  const s = big(R.sum[0]), u = ' ' + R.sum[1], uw = wide(u, 15, 600); put('TOTAL', RX, y, 17, 700); put(s, end - uw - wide(s, 36, 700), y, 36, 700); put(u, end - uw, y, 15, 600);
  /* only there because receipts have one */
  y += 24; { const by = y; let h = [...l.id + l.d].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7); ops.push(() => { g.fillStyle = ink; for (let x = RW / 2 - 84; x < RW / 2 + 82;) { h = (h * 1103515245 + 12345) >>> 0; const bar = 1 + (h >>> 16) % 3; g.fillRect(x, by, bar, 38); x += bar + 1.5 + (h >>> 20) % 3; } }); }
  y += 62; for (const t of wrap(tx(cheer(l, R)), end - RX, 14, 600)) { mid(t, y, 14, 600); y += 20; }
  if (R.no) { y += 1; mid(snug(tx`Workout #${R.no}`), y, 11.5, 400, soft); y += 20; } y += 6;
  const foot = y; y += 34; mid(zh() ? '健身记录' : 'Workout', y, 11, 400, soft); y += 22;

  const rs = Math.min(3, Math.sqrt(16e6 / (RW * y)), 16e3 / y);   // three pixels for each of these. A very long workout gets fewer: iPhone leaves a picture of over 16 million empty
  c.width = RW * rs; c.height = y * rs; g.scale(rs, rs); g.textBaseline = 'alphabetic';
  g.fillStyle = back; g.fillRect(0, 0, RW, y);
  /* the paper, torn off at the bottom */
  g.save(); g.shadowColor = line; g.shadowBlur = 14 * rs; g.shadowOffsetY = 4 * rs; g.fillStyle = paper; g.beginPath(); g.moveTo(18, 20); g.lineTo(RW - 18, 20); const N = 34, step = (RW - 36) / N; for (let i = 0; i <= N; i++) g.lineTo(RW - 18 - i * step, foot + (i % 2 ? 7 : 0)); g.closePath(); g.fill(); g.restore();
  ops.forEach(f => f()); return c;
}

/* ---------- on the screen ---------- */
let RC = null;   // the picture that is showing. fresh: it hasn't been seen yet, so it still has to come out of the printer
function rcOf(l) {
  const key = JSON.stringify([l, zh(), S.unit, S.logs.indexOf(l), l.sets.map(s => [EX(s.ex).k, EX(s.ex).m])]); if (RC?.key === key) return RC;   // your own exercises can be changed too
  let c, png; try { c = drawReceipt(l); png = c.toDataURL('image/png').split(',')[1]; } catch (e) { console.error(e); } if (!png) return null;   // the phone is out of memory
  if (RC) URL.revokeObjectURL(RC.url); const file = new File([Uint8Array.from(atob(png), x => x.charCodeAt(0))], 'workout-' + l.d + '.png', {type:'image/png'});
  return RC = {key, png, file, url:URL.createObjectURL(file), w:RW, h:Math.round(c.height * RW / c.width), fresh:1};
}
const rcSum = l => { const R = receipt(l), n = l.sets.length; return tx`${n === 1 ? tx`${n} set` : tx`${n} sets`}, ${big(R.sum[0]) + ' ' + R.sum[1]} total`; };
const rcSheet = id => { const from = sheetFn; return Object.assign(() => {
  const l = S.logs.find(l => l.id === id); if (!l) return `<h2>${tx`Deleted`}</h2>`; const p = rcOf(l); if (!p) return `<h2>${tx`Share this workout`}</h2><p class="note mid">${tx`The picture couldn’t be made. Close this and try again.`}</p>`; const hold = !window.webkit?.messageHandlers?.share && !navigator.canShare?.({files:[p.file]}) && matchMedia('(pointer:coarse)').matches, first = p.fresh; p.fresh = 0;
  return `<h2>${tx`Share this workout`}</h2><img class="rcp${first ? ' new' : ''}" src="${p.url}" width="${p.w}" height="${p.h}" alt="${esc(rcName(l) + '. ' + rcSum(l))}">${receipt(l).two ? `<p class="note mid">${tx`Dumbbell weights include both hands.`}</p>` : ''}${hold ? `<p class="note mid">${tx`Press and hold the picture to save it.`}</p>` : ''}<div class="stick">${btn('rcGo', ic('share') + tx`Share`, {}, 'main icb')}</div>`;
}, {back:from ? 1 : 0, to:from}); };
/* on Today for the rest of the day, once a workout is finished */
const rcRow = () => { const l = S.ses ? 0 : S.logs.findLast(l => { const ago = Date.now() - l.end; return ago >= 0 && ago < 432e5; }); return l ? `<section class="aft">${nextUp(l)}` + group(btn('rcpt', `<i class="gl">${ic('rcpt')}</i><span class="tx"><b>${tx`Share this workout`}</b><small>${rcSum(l)}</small></span>${ic('chev')}`, {id:l.id}, 'rw')) + '</section>' : ''; };
Object.assign(A, {rcpt(x) { sheet(rcSheet(x.id)); }, rcGo() { return sendOut(RC.file, {png:RC.png}); }});
addEventListener('visibilitychange', () => { if (!document.hidden && document.querySelector('main [data-a=rcpt]')) redrawLater(); });   // it may be tomorrow by now
