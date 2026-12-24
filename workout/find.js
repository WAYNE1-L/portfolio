/* Finding an exercise. Besides its own name in both languages: what people call it (倒蹬, skullcrusher, ohp), pinyin whole or only the first letters (wotui, wt), and words typed without a space (legpress).
   Every list of exercises is looked up with searchEx. */
/* the characters in the names here, by how they sound */
const PYS = Object.fromEntries(`a阿 ai碍 an安 ao奥 ba巴扒把 bai摆白 ban半搬板 bao保抱爆 bei北杯背 bi比臂 bing柄 bo波 bu不步部 cai踩 ce侧 cha叉插 chan铲 chang肠 chao超 che撤车 cheng撑程 chong冲虫 chu触 chuan传船 chui垂锤 ci刺次 cong从 cu粗 da大搭达 dai带袋 dan单 dang荡 dao倒刀到道 de德的 deng凳登蹬 di低地底抵第递 dian垫点 diao吊 die蝶 ding定顶 dong动 dou都 du度 duan段 dui对 dun敦蹲 duo多 e俄轭额 er二儿耳 fa伐发法 fan反翻 fang放方 fei斐腓飞 fen分 feng风 fu俯复夫幅弗扶腹负辅 gan干感杆 gang杠 gao高 ge个 gen跟 gong功弓肱 gou勾沟 gu估古股骨 gua挂 guai怪 guan管 gui跪 gun滚 guo腘过 ha哈 han悍 hao好 he合和 heng衡 hou后 hu壶蝴 hua划滑 huai踝 huan换环 huang蝗 huo或火 ji击己机极肌脊计集 jia佳加夹架胛 jian健剪尖箭肩腱 jiao交脚角 jie借接杰界阶 jin巾进 jing胫静颈 ju举距 juan卷 jun军 kai开 kang扛抗 ke克柯 ken肯 kong空 kua胯跨 kuai快 kuan宽髋 kuang框 kuo阔 la拉 lan兰栏 lei雷 li利力梨立 lian练连链 liang两量 lin林 ling菱铃 liu六 long龙 lou楼 lu颅 lun伦抡轮 luo洛罗落 lv驴 ma马 man慢曼 mao毛猫 me么 mei每 men门 mi密 mian面 mo摸沫 mu木牧目 nan南难 nei内 neng能 ni尼 niao鸟 nie捏 nong农 nuo诺 ou欧 pa帕爬 pai派 pan潘盘 pao抛泡跑 pen盆 peng碰 pi匹 pian偏片 ping平 pu扑 qi其器奇汽起骑 qia髂 qian前 qiang墙 qiao桥橇 qing倾轻 qiu球 qu屈曲躯 quan全 rao绕 ren人 ri日 rou柔 san三 sha沙 shan山扇 shang上商 shen什伸深身 sheng绳 shi世事十史始实师式时石 shou兽手收 shu束 shuai摔甩 shuang双 shui水 si四斯死 song松耸 su速 sui碎 suo索缩 ta他塔踏 tai台态抬胎 tan坦弹 te特 ti体提替踢 tian天 tiao跳 tie铁 ting挺 tong桶 tou头 tu土徒 tuan团 tui推腿退 tun臀 tuo托拖椭 wa蛙 wai外 wan弯腕 wang往 wei位 wo卧我握 wu物舞 xi习膝西 xia下 xian线限 xiang向相箱 xiao小 xie斜械 xin心新 xing形星行 xiong熊胸 xu续需 xuan悬旋 xue雪 xun训逊 ya亚压哑 yan燕 yang仰氧羊 yao摇腰药要 ye野 yi一椅移 yin引 ying婴硬 yong泳 you右有游由 yu与预鱼 yuan原圆远 yue越跃 za砸 zao早 ze泽 zhai窄 zhan展战站詹 zhang掌长障 zhe折者 zhen真 zheng正 zhi之指支直至蜘 zhong中踵重钟 zhou肘轴 zhu助柱蛛 zhua抓 zhuai拽 zhuan转 zhuang状 zhui锥 zi姿子字自 zou走 zu足 zuan钻 zui最 zuo佐坐左`.split(' ').flatMap(w => { const p = w.match(/^[a-z]+/)[0]; return [...w.slice(p.length)].map(c => [c, p]); }));
/* other names. bring.js has more English ones in AKA, the ones other apps use */
const CALLED = `Barbell Bench Press=卧推/平板卧推/杠铃平板卧推/平推/bp/bench/flat bench/bb bench
Incline Barbell Bench Press=上斜卧推/杠铃上斜卧推/incline bench
Flat Dumbbell Press=哑铃卧推/哑铃平板卧推/db bench/db press
Incline Dumbbell Press=哑铃上斜卧推/上斜推胸/incline db press
Machine Chest Press=坐姿推胸/坐姿推胸机/推胸机/坐姿器械推胸/chest press
Pec Deck / Machine Fly=飞鸟机/蝴蝶机/坐姿夹胸/夹胸机/器械夹胸/器械飞鸟/pec fly
Cable Fly=夹胸/龙门架夹胸/龙门架飞鸟/小飞鸟/大飞鸟/绳索飞鸟/cable crossover
Dips=双杠/双杠撑
Pull Up=引体/正手引体/单杠
Chin Up=反手引体/反握引体
Assisted Pull Up=辅助引体/助力引体/引体机
Lat Pulldown=下拉/坐姿下拉/正手下拉/宽握下拉/lat pull
Close-Grip Lat Pulldown=V把下拉/窄距下拉
Underhand Cable Pulldowns=反手下拉/反手高位下拉/反握下拉
Straight-Arm Pulldown=直臂下拉/绳索直臂下压
Seated Cable Row=坐姿划船/V把划船/低位划船
Machine Row=坐姿划船机/坐姿器械划船
Barbell Bent-Over Row=俯身划船/杠铃划船/bent over row/bb row
Dumbbell Row=单臂哑铃划船/单臂划船/db row
T-Bar Row=T杠/tbar
Back Extension=罗马椅/罗马椅挺身/背屈伸/背部挺身/hyperextension
Dumbbell Pullover=哑铃上拉/仰卧上拉
Face Pull=面拉
Lateral Raise (Dumbbell)=侧平举/中束/侧束/三角肌中束/lat raise/side raise/side lateral raise
Lateral Raise Machine=侧平举机
Cable Lateral Raise=龙门架侧平举
Front Raise=前束/哑铃前平举
Rear Delt Fly (Machine)=反向蝴蝶机/蝴蝶机反向飞鸟/后束/器械后束
Rear Delt Fly (Dumbbell)=俯身飞鸟/后束飞鸟/哑铃后束/俯身侧平举
Dumbbell Shoulder Press=哑铃推举/坐姿哑铃推举/坐姿推举/坐姿推肩/shoulder press/db shoulder press
Machine Shoulder Press=坐姿推肩机/推肩机
Overhead Press (Barbell)=实力推/实力举/过头推举/过顶推举/站姿推举/肩推/ohp/military press/strict press
Barbell Curl=二头弯举/站姿弯举/bicep curl
Preacher Curl=牧师凳/牧师凳弯举/斜托弯举/托臂弯举
Preacher Curl Machine=牧师凳/牧师凳弯举/弯举机/二头机
Preacher Curl (Dumbbell)=牧师凳/牧师凳弯举
Concentration Curl=坐姿集中弯举/孤立弯举
Tricep Pushdown / Extension (Cable)=三头下压/直杆下压/绳索臂屈伸/tricep pushdown
Overhead Cable Tricep Extension=颈后臂屈伸/绳索颈后臂屈伸
Dumbbell Overhead Tricep Extension=颈后臂屈伸/哑铃颈后臂屈伸/颈后屈伸/法式推举
Skull Crusher=碎颅者/碎颅/碎头者/法式推举/法式卧推
Tricep Kickback (Dumbbell)=俯身臂屈伸/三头后踢
Back Squat=深蹲/颈后深蹲/squat/bb squat
Front Squat=前蹲/颈前蹲
Bulgarian Split Squat=保加利亚/保加利亚蹲/保加利亚深蹲/单腿蹲/bss
Dumbbell Lunges=箭步蹲/哑铃箭步蹲/弓箭步
Walking Lunge (Dumbbell)=箭步蹲/箭步走/弓步走
Reverse Lunge (Dumbbell)=后撤箭步蹲/后撤步
Leg Press=倒蹬/倒蹬机/腿举机/蹬腿/蹬腿机
Hack Squat=哈克/哈克机
Leg Extension=腿屈伸/伸腿/坐姿伸腿/腿屈伸机/踢腿机
Leg Curl=勾腿/勾腿机/俯卧勾腿/俯卧腿弯举/腿后弯举
Seated Leg Curl=勾腿/坐姿勾腿/勾腿机
Romanian Deadlift (Barbell)=罗马尼亚硬拉/罗硬/rdl
Romanian Deadlift (Dumbbell)=罗硬/rdl/db rdl
Stiff-Leg Deadlift=sldl
Rack Pull=半程硬拉
Hip Thrust (Barbell)=臀推/臀冲/hip thrust
Hip Thrust Machine=臀推机/臀冲机
Glute Kickback (Cable)=绳索后踢/后踢腿/龙门架后踢腿
Hip Abduction Machine=臀中肌/髋外展/外展机/坐姿外展/大腿外展/abductor
Thigh Adductor=夹腿/夹腿机/坐姿夹腿/大腿内收/内收机/adductor
Calf Raise=站姿提踵/提踵机/小腿机
Ab Machine=卷腹机
Ab Wheel Rollout=腹肌轮/滚轮
Hanging Leg Raise=悬挂举腿/吊杠举腿
Plank=平板/平板撑
Farmer's Walk=农夫走/farmers walk/farmers carry
Running, Treadmill=跑步/跑步机/treadmill/running
Walking, Treadmill=爬坡/走路/快走/坡走/incline walk
Bicycling, Stationary=单车/动感单车/骑车/spin bike/stationary bike
Elliptical Trainer=椭圆仪
Stairmaster=爬楼梯机/stairs
Rowing, Stationary=划船器/rowing machine
Rope Jumping=jump rope`;
/* the same thing in other words: tried as well when the words themselves are in fewer names */
const SAME = [['弓箭步','弓步'],['箭步','弓步'],['牧师凳','牧师椅'],['龙门架','绳索'],['拉索','绳索'],['反手','反握'],['正手','正握'],['过头推举','推举'],['碎颅者','仰卧臂屈伸'],['颈后臂屈伸','过头臂屈伸'],['罗马椅','挺身'],['倒蹬','腿举'],['勾腿','腿弯举'],['肱二头','二头'],['肱三头','三头'],['股四头','大腿前侧'],['腘绳','大腿后侧'],['胸大肌','胸'],['背阔肌','背'],['背阔','背'],['臀大肌','臀'],['臀中肌','臀外侧'],['三角肌','肩'],['小臂','前臂'],['中束','侧平举'],['侧束','侧平举'],['前束','前平举'],['后束','反向飞鸟'],['史密斯机','史密斯'],['肌',''],
  [/\bdb\b/,'dumbbell'],[/\bbb\b/,'barbell'],[/\bkb\b/,'kettlebell'],[/\bbw\b/,'bodyweight']];

const norm = s => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim(), isHan = /\p{Script=Han}/u;
const cutQ = q => q.split(' ').flatMap(t => isHan.test(t) ? t.match(/\p{Script=Han}|[^\p{Script=Han}]+/gu) : t.length > 2 ? t.replace(/s$/, '') : t).filter(Boolean);   // in Chinese every character has to be there, in any order: 哑铃上斜 finds 上斜哑铃卧推
let alsoM = null;   // both lists of other names, by exercise
const alsoOf = n => { if (!alsoM) { alsoM = new Map(); for (const l of [CALLED, AKA].join('\n').split('\n')) { const [n, L] = l.split('='); alsoM.set(n, [...(alsoM.get(n) || []), ...L.split('/')]); } } return alsoM.get(n) || []; };
/* what is known about an exercise, worked out once: its names, every word it can be found by, and how it sounds from each character on */
const hays = new Map();
const hayOf = e => { const k = e.n + '|' + e.m + e.k; if (!hays.has(k)) {
  const f = fact(e), W = [e.m, KINDS[e.k], f.p, EQN[f.e], f.t && {s:'Stretch', c:'Cardio', p:'Jumps'}[f.t]].filter(Boolean), names = [e.n, NAMES[e.n], ...alsoOf(e.n)].filter(Boolean).map(norm), more = [...W, ...W.map(w => NAMES[w] || ZH[w])].filter(Boolean).map(norm);
  const sound = t => { const L = isHan.test(t) ? [...t.replace(/ /g, '')].map(c => PYS[c] || c) : []; return L.map((_, i) => [L.slice(i).join(''), L.slice(i).map(x => x[0]).join('')]); };
  hays.set(k, {names, own:NAMES[e.n] ? 2 : 1, all:' ' + [...names, ...more].join(' '), tight:names.filter(n => !isHan.test(n)).map(n => n.replace(/ /g, '')), py:names.map(sound), py2:more.map(sound), rest:f.t === 's'}); } return hays.get(k); };
const heard = (L, t) => L.findIndex(([full, first]) => full.startsWith(t) || (t.length > 1 && first.startsWith(t)));   // from which character on it sounds like that
let areas = null;   // the words for a muscle: then what is trained most comes first, not the names that happen to begin with it

function searchEx(q, from = exAll()) {
  const whole = norm(q); if (!whole) return from.slice().sort((a,b) => usage(b.n)-usage(a.n));
  areas ??= new Set([...MUSCLES, ...LIB_P].flatMap(m => [m, NAMES[m]]).filter(Boolean).map(norm));
  const other = norm(SAME.reduce((t, [a, b]) => t.replace(a, b), whole)), Q = [...new Set([whole, other])].filter(Boolean).map(t => ({t, T:cutQ(t), any:areas.has(t)})), run = whole.replace(/ /g, ''), latin = /^[a-z]+$/.test(run), rest = /stretch|拉伸|伸展|放松|lashen/.test(whole);
  /* the name you see counts for more than another one it goes by: 卧推 is the bench press before it is 法式卧推 */
  const best = (L, f) => L.reduce((a, n, i) => Math.max(a, f(n, i)), 0), bonus = (e, h, near) => usage(e.n) + (e.i == null ? near ? 150 : 50 : h.rest && !rest && near < 400 ? -600 : 0);   // a stretch is only on top when that is what you typed
  const L = from.map(e => { const h = hayOf(e); let s = 0, sure = 0;
    Q.forEach(({t, T, any}, i) => { if (!T.every(x => h.all.includes(x))) return; const j = isHan.test(t) ? t : T.join(' '), near = any ? 0 : best(h.names, (n, k) => n === t || n === j ? 400 : k >= h.own ? n.startsWith(j) ? 150 : 0 : n.startsWith(j) ? 200 : n.includes(j) ? 100 : 0) || (h.names.some(n => n.includes(j)) ? -400 : 0), inside = T.some(x => !isHan.test(x) && !h.all.includes(' ' + x)); s = Math.max(s, 1e4 + near - i * 50 - (inside ? 300 : 0) + bonus(e, h, near)); if (!inside) sure = 1; });
    if (!s && latin && run.length > 3) { const near = best(h.tight, n => n === run ? 400 : n.startsWith(run) ? 200 : n.includes(run) ? 100 : 0); if (near) { s = 1e4 + near + bonus(e, h, near); sure = 1; } }
    return {e, h, s, sure}; });
  /* pinyin only when no word begins like that: "row" and "press" stay English */
  if (latin && !L.some(x => x.sure)) { const T = whole.split(' '); L.forEach(x => { if (!T.every(t => x.h.py.some(p => heard(p, t) >= 0) || x.h.py2.some(p => heard(p, t) >= 0))) return;
    const near = best(x.h.py, (p, k) => { const i = heard(p, run); return i < 0 || (i && k >= x.h.own) ? 0 : i ? 100 : p[0].includes(run) ? 400 : 200; }) || (x.h.py.some(p => heard(p, run) >= 0) ? -400 : 0); x.s = 2e4 + near + bonus(x.e, x.h, near); }); }
  return L.filter(x => x.s).sort((a, b) => b.s - a.s).map(x => x.e);
}
