/* Every word on the form check screen, English and Chinese. Follows the page's language. */
const EN = {
  title:'Form check', close:'Close', rest:'Rest', reading:'Reading your set', stay:'Nothing leaves your phone.', first:'Getting ready', cancel:'Cancel',
  noBody:'No one was clear enough to follow', noBodyWhy:'Put the phone still, about 3 m away, with your whole upper body in the picture.', noBodyLeg:'Put the phone still, about 3 m away, with your whole body in the picture. Legs alone can’t be followed.', broken:'This video couldn’t be read', brokenWhy:'Try another one, or film it again with the phone’s camera.', noTool:'Form check couldn’t be loaded', noToolWhy:'Check the phone’s connection, then pick the video again.', other:'Another video', someone:'Someone else', tapWho:'Tap the person to follow', noOne:'No one found there. Tap closer to the chest.',
  rep:'Rep', of:n => `of ${n}`, ready:'Ready', phases:['Stretch','Lift','Squeeze','Lower'], play:'Play', pause:'Pause', slow:'Half speed', bones:'Bones', glow:'Muscles', scrub:'Move through the video',
  sig:{elbow:'Elbow', lift:'Arm height', knee:'Knee', hip:'Hip'}, far:'Of full range', least:'Shortest rep', ofBest:'of your longest',
  reps:n => n === 1 ? '1 rep' : `${n} reps`, noReps:'No full reps found', noRepsWhy:'The bones still follow you. To count reps, film the whole set and keep your arms and legs in the picture.',
  short:L => `${L.length > 1 ? 'Reps' : 'Rep'} ${L.join(', ')} went less far than your longest.`, slowed:p => `The last rep was ${p}% slower than your fastest.`, sides:(s, d) => `Your ${s ? 'right' : 'left'} side is about ${d}° behind at the top.`, tilt:s => `Your ${s ? 'left' : 'right'} shoulder sits higher.`, drop:'You lowered it faster than you lifted it.', even:'Every rep looked about the same.', unsure:'This one was hard to follow, so the count may be off. Check it before you use it. A still phone and your whole body in the picture help.',
  use:n => `Use ${n} ${n === 1 ? 'rep' : 'reps'} for this set`, range:'Range', from:(a, b) => `${a} to ${b}`, tempo:'Lift and lower', secs:'seconds', lr:'Left and right', L:'Left', R:'Right', same:'Even', behind:(s, d) => `${s ? 'Right' : 'Left'} ${d}° behind`, atTop:'at the top of each rep', noLR:'Not shown', noLRWhy:'Film from straight behind or in front', last:'Last rep', slower:p => `${p}% slower`, asFast:'About as fast', vsBest:'than your fastest', vsBest2:'as your fastest',
  each:'Each rep', up:'Lift', dn:'Lower', works:'What this exercise trains', worksWhy:'The colour shows which muscles this exercise is for. A camera can’t measure how hard each one worked.', note:'Angles are as the camera sees them, so compare sets filmed from the same spot.',
  m:{lats:'Lats', teres:'Teres major', lowtrap:'Lower traps', rhomb:'Rhomboids', rdelt:'Rear delts', biceps:'Biceps', triceps:'Triceps', delt:'Shoulders', uptrap:'Upper traps', chest:'Chest', quads:'Quads', hams:'Hamstrings', glutes:'Glutes', erect:'Lower back', calves:'Calves', abs:'Abs'}
};
const ZH = {
  title:'看动作', close:'关闭', rest:'休息', reading:'正在看这一组', stay:'视频只在手机里处理，不上传。', first:'准备中', cancel:'取消',
  noBody:'没认出清楚的人', noBodyWhy:'手机放稳，离你三米左右，让整个上半身都在画面里。', noBodyLeg:'手机放稳，离你三米左右，让全身都在画面里。只拍到腿认不出来。', broken:'这段视频读不了', brokenWhy:'换一段，或者用手机相机重新拍。', noTool:'看动作没有下载好', noToolWhy:'看看手机有没有网络，再选一次视频。', other:'换一段视频', someone:'换一个人', tapWho:'点一下要看的人', noOne:'那里没找到人，点靠近胸口的位置试试。',
  rep:'第', of:n => `次，共 ${n} 次`, ready:'准备', phases:['拉伸','向心','顶峰','离心'], play:'播放', pause:'暂停', slow:'慢放', bones:'骨骼', glow:'肌肉', scrub:'拖动视频',
  sig:{elbow:'手肘', lift:'手臂高度', knee:'膝盖', hip:'髋部'}, far:'行程', least:'最短的一次', ofBest:'相当于最长那次',
  reps:n => `${n} 次`, noReps:'没数到完整的一次', noRepsWhy:'骨骼还是会跟着你。要数次数，请拍完整一组，手脚都留在画面里。',
  short:L => `第 ${L.join('、')} 次做得比最长的那次短。`, slowed:p => `最后一次比最快的一次慢了 ${p}%。`, sides:(s, d) => `顶峰时${s ? '右' : '左'}边差了大约 ${d}°。`, tilt:s => `${s ? '左' : '右'}肩偏高。`, drop:'放下比发力还快。', even:'每一次都差不多。', unsure:'这段看得不太清楚，次数可能不准，用之前先核对一下。手机放稳、全身入镜会更准。',
  use:n => `这一组记 ${n} 次`, range:'幅度', from:(a, b) => `${a} 到 ${b}`, tempo:'向心和离心', secs:'秒', lr:'左右', L:'左', R:'右', same:'一样', behind:(s, d) => `${s ? '右' : '左'}边差 ${d}°`, atTop:'每次顶峰时', noLR:'不显示', noLRWhy:'正对后背或正面拍才能比', last:'最后一次', slower:p => `慢 ${p}%`, asFast:'差不多快', vsBest:'和最快的一次比', vsBest2:'和最快的一次比',
  each:'每一次', up:'向心', dn:'离心', works:'这个动作练哪里', worksWhy:'颜色表示这个动作主要练的肌肉。摄像头量不出每块肌肉用了多少力。', note:'角度是镜头看到的角度，要和以前比，请在同一个位置拍。',
  m:{lats:'背阔肌', teres:'大圆肌', lowtrap:'下斜方肌', rhomb:'菱形肌', rdelt:'三角肌后束', biceps:'肱二头肌', triceps:'肱三头肌', delt:'三角肌', uptrap:'上斜方肌', chest:'胸肌', quads:'股四头肌', hams:'腘绳肌', glutes:'臀肌', erect:'竖脊肌', calves:'小腿', abs:'腹肌'}
};
export const words = () => /^zh/i.test(document.documentElement.lang) ? ZH : EN;
