/* 902 exercises: name, Chinese name, then one letter each for the main muscle, what it is done with, how it is loaded, how hard it is, its kind, and the muscles that help (lists below).
   A line that starts with = is an exercise data.js already has; it only adds the steps. The line number is its place in steps-en.js and steps-zh.js.
   Names, muscles and steps: free-exercise-db v1.1.0 (https://github.com/yuhonas/free-exercise-db), public domain (The Unlicense); the last 20 are ours. Its pictures are left out: nobody knows who owns them. The Chinese is ours. */
const LIB_P = ["Chest","Back","Traps","Lower back","Shoulders","Rear delts","Biceps","Triceps","Forearms","Abs","Quads","Hamstrings","Glutes","Inner thighs","Outer hips","Calves","Neck"], LIB_E = ["bar","ez","smith","db","kb","cable","mach","plate","bw","band","ball","roll","other"], LIB_K = ["bar","ez","smith","db","stack","plate","bw","assist"];
const LIB_T = `3/4 Sit-Up|四分之三仰卧起坐|9861-
90/90 Hamstring|90/90 腘绳肌拉伸|b861sf
=Ab Machine||9642-
=Ab Wheel Rollout||9c62-4
Adductor|内收肌泡沫轴放松|db62s
Adductor/Groin|内收肌拉伸|d862s
Advanced Kettlebell Windmill|壶铃风车（进阶）|9432-cb4
Air Bike|空中蹬车|9861-
All Fours Quad Stretch|四点跪姿股四头肌拉伸|a862s
Alternate Hammer Curl|哑铃交替锤式弯举|6331-8
Alternate Heel Touchers|交替摸脚跟|9861-
Alternate Incline Dumbbell Curl|上斜哑铃交替弯举|6331-8
Alternate Leg Diagonal Bound|交替腿斜向跨跳|a861pedfcb
Alternating Cable Shoulder Press|绳索交替推肩|4541-7
Alternating Deltoid Raise|哑铃前平举侧平举交替|4331-
Alternating Floor Press|壶铃交替地板推举|0431-947
Alternating Hang Clean|壶铃交替悬垂翻|b432-6f8c32
Alternating Kettlebell Press|壶铃交替推举|4432-7
Alternating Kettlebell Row|壶铃交替划船|1432-6
Alternating Renegade Row|壶铃俯撑交替划船|1433-9607
Ankle Circles|脚踝绕环|f861s
Ankle On The Knee|踝搭膝臀部拉伸|c861s
Anterior Tibialis-SMR|胫骨前肌放松|fb62s
Anti-Gravity Press|上斜俯卧杠铃推举|4001-127
Aqua Jogging|水中慢跑|ac61cbf
Arm Circles|手臂绕环|4861s2
=Arnold Press||4332-7
Around The Worlds|仰卧哑铃环绕|0332-4
Atlas Stone Trainer|阿特拉斯石训练器|3c42-68cba
Atlas Stones|搬阿特拉斯石|3c43-9d6f8cb1a2
Axle Deadlift|粗杆硬拉|3c42-8cb1a2
Back Flyes - With Bands|弹力带反向飞鸟|5961-17
Backward Drag|倒退拖雪橇|ac41-f8cb3
Backward Medicine Ball Throw|药球后抛|4a61p
Balance Board|平衡板|fc61-ba
Ball Leg Curl|健身球腿弯举|ba61-fc
Band Assisted Pull-Up|弹力带辅助引体向上|1971-98
Band Good Morning|弹力带早安式|b961-c3
Band Good Morning (Pull Through)|弹力带胯下拉|b961-c3
Band Hip Adductions|弹力带髋内收|d961-
Band Pull Apart|弹力带拉开|5961-12
Band Skull Crusher|弹力带仰卧臂屈伸|7961-
Barbell Ab Rollout|杠铃健腹轮（站姿）|9002-34
Barbell Ab Rollout - On Knees|杠铃健腹轮（跪姿）|9003-34
=Barbell Bench Press||0001-47
=Barbell Curl||6001-8
Barbell Curls Lying Against An Incline|俯身上斜凳杠铃弯举|6001-
=Deadlift||3002-f8cb1a2
Barbell Full Squat|杠铃全蹲|a002-fcb3
Barbell Glute Bridge|杠铃臀桥|c002-fb
Barbell Guillotine Bench Press|杠铃颈前卧推|0002-47
Barbell Hack Squat|杠铃哈克深蹲|a002-f8b
=Hip Thrust (Barbell)||c002-fb
=Incline Barbell Bench Press||0001-47
Barbell Incline Shoulder Raise|上斜杠铃耸肩推|4001-0
Barbell Lunge|杠铃弓步蹲|a002-fcb
Barbell Rear Delt Row|杠铃后束划船|5001-61
Barbell Rollout from Bench|跪凳杠铃健腹轮|9002-cb14
Barbell Seated Calf Raise|坐姿杠铃提踵|f001-
Barbell Shoulder Press|坐姿杠铃推肩|4002-07
=Barbell Shrug||2001-
Barbell Shrug Behind The Back|背后杠铃耸肩|2001-81
Barbell Side Bend|杠铃体侧屈|9001-3
Barbell Side Split Squat|杠铃侧向分腿蹲|a001-fb3
=Back Squat||a001-fcb3
Barbell Squat To A Bench|杠铃坐凳深蹲|a003-fcb3
Barbell Step Ups|杠铃上台阶|a002-fcb
Barbell Walking Lunge|杠铃行走弓步|a001-fcb
Battling Ropes|战绳|4c61-08
Bear Crawl Sled Drags|熊爬拖雪橇|ac41-fcb
Behind Head Chest Stretch|头后胸部拉伸|0863s4
=Bench Dip||7861-04
Bench Jump|跳凳|a862pfcb
Bench Press - Powerlifting|力量举卧推|7002-0814
Bench Press - With Bands|弹力带卧推|0961-47
Bench Press with Chains|铁链卧推|7003-014
Bench Sprint|踏凳交换跳|a861pfcb
=Barbell Bent-Over Row||1001-64
Bent Over Dumbbell Rear Delt Raise With Head On Bench|头抵凳俯身哑铃后束飞鸟|5331-
Bent Over Low-Pulley Side Lateral|俯身低位绳索侧平举|4541-312
Bent Over One-Arm Long Bar Row|单臂 T 杠划船|1041-632
Bent Over Two-Arm Long Bar Row|双臂 T 杠划船|1042-6
Bent Over Two-Dumbbell Row|俯身双哑铃划船|1331-64
Bent Over Two-Dumbbell Row With Palms In|俯身双哑铃划船（掌心相对）|1331-6
Bent Press|壶铃侧弯推举|9433-cb3a47
Bent-Arm Barbell Pullover|屈臂杠铃仰卧上拉|1002-047
=Dumbbell Pullover||0332-147
Bent-Knee Hip Raise|屈膝抬臀|9861-
Bicycling|骑自行车|ac61cfcb
Bicycling, Stationary|健身车|a661cfcb
Board Press|垫板卧推|7002-0814
Body Tricep Press|自重俯身臂屈伸|7861-
Body-Up|前臂撑起|7862-98
Bodyweight Flyes|曲杆自重飞鸟|0112-947
Bodyweight Mid Row|自重中位划船|1862-6
=Bodyweight Squat||a861-cb
Bodyweight Walking Lunge|自重行走弓步|a861-fcb
Bosu Ball Cable Crunch With Side Bends|BOSU 球绳索卷腹加侧屈|9541-
Bottoms Up|仰卧举腿抬臀|9861-
Bottoms-Up Clean From The Hang Position|悬垂壶铃倒握翻|8432-64
Box Jump (Multiple Response)|连续跳箱|b861pedfca
Box Skip|跳箱垫步跳|b861pedfca
Box Squat|箱式深蹲|a002-dfcb3
Box Squat with Bands|弹力带箱式深蹲|a003-edfcb3
Box Squat with Chains|铁链箱式深蹲|a003-edfcb3
Brachialis-SMR|肱肌泡沫轴放松|6b62s
Bradford/Rocky Presses|颈前颈后交替推举|4001-7
Burpees|波比跳|a862c049bf
=Glute Bridge||c861-b
Butt-Ups|平板抬臀|9861-
=Pec Deck / Machine Fly||0641-
Cable Chest Press|绳索推胸|0541-47
=Cable Fly||0541-4
=Cable Crunch||9541-
Cable Deadlifts|绳索硬拉|a541-8cb3
=Hammer Curl (Rope)||6541-
Cable Hip Adduction|绳索髋内收|a541-
Cable Incline Pushdown|上斜凳绳索直臂下压|1541-
Cable Incline Triceps Extension|上斜凳绳索臂屈伸|7541-
Cable Internal Rotation|绳索肩内旋|4541-
Cable Iron Cross|绳索铁十字|0541-
Cable Judo Flip|绳索柔道摔|9541-
Cable Lying Triceps Extension|仰卧绳索臂屈伸|7541-
Cable One Arm Tricep Extension|单臂绳索下压|7541-
Cable Preacher Curl|绳索牧师椅弯举|6541-8
=Rear Delt Fly (Cable)||5541-
Cable Reverse Crunch|绳索反向卷腹|9541-
=Overhead Cable Tricep Extension||7541-
Cable Rope Rear-Delt Rows|绳索后束划船（绳把）|5541-61
Cable Russian Twists|绳索俄罗斯转体|9541-
Cable Seated Crunch|坐姿绳索卷腹|9541-
Cable Seated Lateral Raise|坐姿绳索侧平举|4541-12
Cable Shoulder Press|绳索推肩|4541-7
Cable Shrugs|绳索耸肩|2541-
Cable Wrist Curl|绳索腕弯举|8541-
Calf Press|坐姿蹬踏提踵|f641-
=Leg Press Calf Raise||f641-
Calf Raise On A Dumbbell|踩哑铃提踵|f332-
Calf Raises - With Bands|弹力带提踵|f961-
Calf Stretch Elbows Against Wall|肘撑墙小腿拉伸|f861s
Calf Stretch Hands Against Wall|手撑墙小腿拉伸|f861s
Calf-Machine Shoulder Shrug|提踵机耸肩|2641-
Calves-SMR|小腿泡沫轴放松|fb62s
Car Deadlift|汽车硬拉|ac42-8cb32
Car Drivers|杠铃片转方向盘|4001-8
Carioca Quick Step|交叉步侧跑|d861p9efcba
Cat Stretch|猫式伸展|3861s12
Catch and Overhead Throw|药球接球过顶抛|1a61p904
Chain Handle Extension|铁链臂屈伸|7c42-
Chain Press|铁链推胸|0c42-47
Chair Leg Extended Stretch|坐椅伸腿拉伸|b861sd
Chair Lower Back Stretch|坐椅下背拉伸|1861s3
Chair Squat|史密斯坐椅式深蹲|a221-fcb
Chair Upper Body Stretch|坐椅上身拉伸|4861s60
Chest And Front Of Shoulder Stretch|胸与肩前侧拉伸|0861s4
Chest Push (multiple response)|跪姿药球推抛（连续）|0a61p947
Chest Push (single response)|跪姿药球推抛（单次）|0a61p947
Chest Push from 3 point stance|三点支撑药球推抛|0a61p947
Chest Push with Run Release|药球推抛加冲刺|0a61p947
Chest Stretch on Stability Ball|健身球胸部拉伸|0861s
Child's Pose|婴儿式|3861sc1
Chin To Chest Stretch|低头颈后拉伸|g861s2
=Chin Up||1861-68
Circus Bell|粗柄哑铃单臂上举|4c43-8cb327
Clean|下蹲翻|b002-f8c3a42
Clean Deadlift|翻举硬拉|b001-8c31a2
Clean Pull|翻举高拉|a002-8cb32
Clean Shrug|翻举耸肩|2001-84
Clean and Jerk|挺举|4003-9cb3a27
Clean and Press|翻举加推举|4002-9fcb31a27
Clean from Blocks|箱上翻举|a002-fcb42
Clock Push-Up|时钟俯卧撑|0862-47
=Close-Grip Bench Press||7001-04
Close-Grip Dumbbell Press|窄距哑铃卧推|7331-04
Close-Grip EZ Bar Curl|窄握曲杆弯举|6111-8
Close-Grip EZ-Bar Curl with Band|弹力带窄握曲杆弯举|6111-8
Close-Grip EZ-Bar Press|窄握曲杆卧推|7111-04
=Close-Grip Lat Pulldown||1541-64
Close-Grip Push-Up off of a Dumbbell|哑铃窄距俯卧撑|7862-904
Close-Grip Standing Barbell Curl|站姿窄握杠铃弯举|6001-8
Cocoons|仰卧抱膝起|9861-
Conan's Wheel|柯南轮|ac42-96f8342
=Concentration Curl||6331-8
Cross Body Hammer Curl|交叉锤式弯举|6331-8
Cross Over - With Bands|弹力带夹胸|0961-64
Cross-Body Crunch|交叉卷腹|9861-
Crossover Reverse Lunge|交叉后撤弓步|3862s9ecba
Crucifix|侧平举静力支撑|4c41-8
Crunch - Hands Overhead|举手过头卷腹|9861-
Crunch - Legs On Exercise Ball|腿搭健身球卷腹|9861-
=Crunch||9861-
Cuban Press|古巴推举|4332-2
Dancer's Stretch|舞者拉伸|3861sec
Dead Bug|死虫式|9861-
Deadlift with Bands|弹力带硬拉|3003-8cb1a2
Deadlift with Chains|铁链硬拉|3003-8cb1a2
=Decline Barbell Bench Press||0001-47
Decline Close-Grip Bench To Skull Crusher|下斜窄距卧推接仰卧臂屈伸|7002-04
=Decline Crunch||9862-
Decline Dumbbell Bench Press|下斜哑铃卧推|0331-47
Decline Dumbbell Flyes|下斜哑铃飞鸟|0331-
Decline Dumbbell Triceps Extension|下斜哑铃臂屈伸|7331-
Decline EZ Bar Triceps Extension|下斜曲杆臂屈伸|7111-
Decline Oblique Crunch|下斜转体卷腹|9861-
Decline Push-Up|下斜俯卧撑|0861-47
Decline Reverse Crunch|下斜反向卷腹|9861-
Decline Smith Press|史密斯下斜推举|0221-47
Deficit Deadlift|垫高硬拉|3002-8cb1a2
Depth Jump Leap|跳深接跳远|a861pedfcb
=Tricep Dip Machine||7641-04
=Dips||0862-47
Dips - Triceps Version|双杠臂屈伸（练三头）|7861-04
Donkey Calf Raises|驴式提踵|f862-
Double Kettlebell Alternating Hang Clean|双壶铃交替悬垂翻|b432-6f8c3a2
Double Kettlebell Jerk|双壶铃挺举|4432-fa7
Double Kettlebell Push Press|双壶铃借力推|4432-fa7
Double Kettlebell Snatch|双壶铃抓举|4433-cba
Double Kettlebell Windmill|双壶铃风车|9432-cb47
Double Leg Butt Kick|双脚踢臀跳|a861pedfcb
Downward Facing Balance|健身球俯撑平衡|ca62-9b
Drag Curl|拖拽弯举|6002-8
Drop Push|下落推起俯卧撑|0862p47
Dumbbell Alternate Bicep Curl|哑铃交替弯举|6331-8
=Flat Dumbbell Press||0331-47
Dumbbell Bench Press with Neutral Grip|哑铃卧推（掌心相对）|0331-47
=Dumbbell Curl||6331-8
Dumbbell Clean|哑铃翻举|b332-f8c3a42
Dumbbell Floor Press|哑铃地板推举|7332-04
=Dumbbell Fly||0331-
Dumbbell Incline Row|上斜俯卧哑铃划船|1331-684
Dumbbell Incline Shoulder Raise|上斜哑铃耸肩推|4331-7
Dumbbell Lunges|哑铃弓步蹲|a331-fcb
Dumbbell Lying One-Arm Rear Lateral Raise|俯卧单臂后束侧平举|5332-1
Dumbbell Lying Pronation|侧卧哑铃前臂旋前|8332-
Dumbbell Lying Rear Lateral Raise|俯卧哑铃后束侧平举|5332-
Dumbbell Lying Supination|侧卧哑铃前臂旋后|8332-
Dumbbell One-Arm Shoulder Press|单臂哑铃推肩|4332-7
Dumbbell One-Arm Triceps Extension|单臂哑铃过头臂屈伸|7332-
Dumbbell One-Arm Upright Row|单臂哑铃直立划船|4332-62
Dumbbell Prone Incline Curl|上斜俯卧哑铃弯举|6332-
Dumbbell Raise|哑铃上提|4331-6
=Reverse Lunge (Dumbbell)||a332-fcb
Dumbbell Scaption|哑铃肩胛面平举|4331-2
Dumbbell Seated Box Jump|坐姿哑铃跳箱|a332pfcb
Dumbbell Seated One-Leg Calf Raise|坐姿单腿哑铃提踵|f331-
=Dumbbell Shoulder Press||4332-7
=Dumbbell Shrug||2331-
Dumbbell Side Bend|哑铃体侧屈|9331-
Dumbbell Squat|哑铃深蹲|a331-fcb3
Dumbbell Squat To A Bench|哑铃坐凳深蹲|a332-fcb3
=Step Up (Dumbbell)||a332-fcb
Dumbbell Tricep Extension -Pronated Grip|仰卧哑铃臂屈伸（正握）|7331-
Dynamic Back Stretch|动态背部拉伸|1861s
Dynamic Chest Stretch|动态胸部拉伸|0861s1
=EZ Bar Curl||6111-
=Skull Crusher||7111-8
Elbow Circles|肘部绕环|4861s2
Elbow to Knee|肘碰膝卷腹|9861-
Elbows Back|双肘后夹拉伸|0861s4
Elevated Back Lunge|前脚垫高后撤弓步|a002-cb
Elevated Cable Rows|垫高绳索划船|1542-2
Elliptical Trainer|椭圆机|a662cfcb
Exercise Ball Crunch|健身球卷腹|9a61-
Exercise Ball Pull-In|健身球收腿|9a61-
Extended Range One-Arm Kettlebell Floor Press|单臂壶铃地板推举（加大幅度）|0431-47
External Rotation|哑铃肩外旋|4331-
External Rotation with Band|弹力带肩外旋|4961-
External Rotation with Cable|绳索肩外旋|4541-
=Face Pull||5542-1
Fan Bike|风扇车|a661cbf40
Farmer's Walk|农夫行走|8c42-9cb3a2
Fast Skipping|快速垫步跳|a861pedfcb
Finger Curls|杠铃手指弯举|8001-
Flat Bench Cable Flyes|平凳绳索飞鸟|0542-
Flat Bench Leg Pull-In|平凳仰卧收腿|9861-
=Leg Raise||9861-
Flexor Incline Dumbbell Curls|上斜哑铃偏握弯举|6331-
=Nordic Curl||b862-fc
Floor Press|杠铃地板推举|7002-04
Floor Press with Chains|铁链地板推举|7002-04
Flutter Kicks|俯卧交替踢腿|c861-b
Foot-SMR|足底放松|fb62s
Forward Drag with Press|拖雪橇推胸前行|0c42-fcba47
Frankenstein Squat|弗兰肯斯坦深蹲|a002-9fcb
Freehand Jump Squat|徒手深蹲跳|a862-fcb
Frog Hops|蛙跳|a862sfcb
Frog Sit-Ups|蛙式卷腹|9862-
=Front Squat||a003-fcb
Front Barbell Squat To A Bench|杠铃颈前深蹲（坐凳）|a003-fcb
Front Box Jump|正面跳箱|b861pedfca
=Cable Front Raise||4541-
Front Cone Hops (or hurdle hops)|正向连续跳障碍|a861pedfcb
=Front Raise||4331-
Front Incline Dumbbell Raise|上斜哑铃前平举|4331-
Front Leg Raises|站姿前踢腿|b861s
Front Plate Raise|杠铃片前平举|4c42-
Front Raise And Pullover|杠铃前平举接上拉|0001-147
Front Squat (Clean Grip)|颈前深蹲（翻举握法）|a002-9cb
Front Squats With Two Kettlebells|双壶铃颈前深蹲|a432-fc
Front Two-Dumbbell Raise|双手哑铃前平举|4331-
Full Range-Of-Motion Lat Pulldown|全幅度高位下拉|1542-64
Gironda Sternum Chins|胸骨触杠反握引体|1862-6
Glute Ham Raise|臀腿挺身|b642-fc
Glute Kickback|跪姿后踢臀|c861-b
=Goblet Squat||a431-fcb4
=Good Morning||b002-9c3
Good Morning off Pins|架上早安式|b002-9c3
Gorilla Chin/Crunch|引体向上加卷腹|9862-61
Groin and Back Stretch|腹股沟与背部拉伸|d862s
Groiners|俯撑大跨步|d862s
=Hack Squat||a641-fcb
=Hammer Curl||6331-
Hammer Grip Incline DB Bench Press|上斜哑铃推举（掌心相对）|0331-47
Hamstring Stretch|腘绳肌拉伸（借助带子）|b861s
Hamstring-SMR|腘绳肌泡沫轴放松|bb61s
Handstand Push-Ups|倒立俯卧撑|4863-7
Hang Clean|悬垂翻|a002-f8cb342
Hang Clean - Below the Knees|悬垂翻（膝下起）|a002-f8cb342
Hang Snatch|悬垂抓举|b003-9f8c3a42
Hang Snatch - Below Knees|悬垂抓举（膝下起）|b003-9f8c3a42
Hanging Bar Good Morning|吊杠早安式|b002-9c3
=Hanging Leg Raise||9863-
Hanging Pike|悬垂直腿触杠|9863-
Heaving Snatch Balance|借力抓举下蹲|a002-98cb47
Heavy Bag Thrust|沙袋单臂推击|0c61p947
High Cable Curls|高位绳索弯举|6542-
Hip Circles (prone)|俯卧髋绕环|e861sd
Hip Extension with Bands|弹力带髋后伸|c961-b
Hip Flexion with Band|弹力带抬腿|a961-
Hip Lift with Band|弹力带臀桥|c961-fb
Hug A Ball|抱健身球拉伸|3a61sfc
Hug Knees To Chest|仰卧抱膝|3861sc
Hurdle Hops|跳栏架|b861pedfc
=Back Extension||3861-cb
Hyperextensions With No Hyperextension Bench|平凳背部挺身|3862-cb
IT Band and Glute Stretch|髂胫束与臀部拉伸|e862s
Iliotibial Tract-SMR|髂胫束泡沫轴放松|eb62s
Inchworm|毛毛虫爬行|b861s
Incline Barbell Triceps Extension|上斜杠铃臂屈伸|7002-8
Incline Bench Pull|上斜俯卧杠铃划船|1001-4
Incline Cable Chest Press|上斜绳索推胸|0541-47
Incline Cable Flye|上斜绳索飞鸟|0542-4
Incline Dumbbell Bench With Palms Facing In|上斜哑铃卧推（掌心相对）|0331-47
=Incline Dumbbell Curl||6331-
=Incline Dumbbell Fly||0331-4
Incline Dumbbell Flyes - With A Twist|上斜哑铃旋转飞鸟|0331-4
=Incline Dumbbell Press||0331-47
Incline Hammer Curls|上斜锤式弯举|6331-
Incline Inner Biceps Curl|上斜哑铃内侧弯举|6331-
Incline Push-Up|上斜俯卧撑|0861-47
Incline Push-Up Close-Grip|上斜窄距俯卧撑|7861-04
Incline Push-Up Depth Jump|上斜俯卧撑跳深|0861p47
Incline Push-Up Medium|上斜俯卧撑（中距）|0861-947
Incline Push-Up Reverse Grip|上斜反握俯卧撑|0861-947
Incline Push-Up Wide|上斜宽距俯卧撑|0861-947
Intermediate Groin Stretch|腹股沟拉伸（借助带子）|b862s
Intermediate Hip Flexor and Quad Stretch|髋屈肌与股四头肌拉伸|a862s
Internal Rotation with Band|弹力带肩内旋|4961-
=Inverted Row||1861-
Inverted Row with Straps|悬吊带反向划船|1861-6
Iron Crosses (stretch)|仰卧交叉摆腿|a862s
Isometric Chest Squeezes|双掌对压夹胸|0861p47
Isometric Neck Exercise - Front And Back|颈部静力对抗（前后）|g861-
Isometric Neck Exercise - Sides|颈部静力对抗（左右）|g861-
Isometric Wipers|俯撑左右移动|0861-947
JM Press|JM 推举|7001-04
Jackknife Sit-Up|折刀式仰卧起坐|9861-
Janda Sit-Up|詹达仰卧起坐|9861-
Jefferson Squats|杰斐逊深蹲|a002-fcb32
Jerk Balance|上挺平衡|4002-cba7
Jerk Dip Squat|上挺预蹲|a002-9f
Jogging, Treadmill|跑步机慢跑|a661ccb
Jumping Jacks|开合跳|a861cf4
Keg Load|抱桶上台|3c42-96f8cb1a42
Kettlebell Arnold Press|壶铃阿诺德推举|4432-7
Kettlebell Dead Clean|壶铃地面翻|b432-fc3a2
Kettlebell Figure 8|壶铃绕 8 字|9432-b4
Kettlebell Halo|壶铃绕头|4431-2197
Kettlebell Halo with Overhead Extension|壶铃绕头加过头臂屈伸|4432-219
Kettlebell Hang Clean|壶铃悬垂翻|b432-fc342
Kettlebell One-Legged Deadlift|壶铃单腿硬拉|b432-c3
Kettlebell Overhead Triceps Extension|壶铃过头臂屈伸|7431-49
Kettlebell Pass Between The Legs|壶铃胯下传递|9432-cb4
Kettlebell Pirate Ships|壶铃左右摆荡|4431-9
Kettlebell Pistol Squat|壶铃单腿深蹲|a433-fcb4
Kettlebell Seated Press|坐姿壶铃推举|4432-7
Kettlebell Seesaw Press|双壶铃交替推举|4432-7
Kettlebell Sumo High Pull|壶铃相扑高拉|2432-dcba4
Kettlebell Thruster|壶铃深蹲推举|4432-a7
Kettlebell Turkish Get-Up (Lunge style)|土耳其起立（弓步式）|4432-9ba7
Kettlebell Turkish Get-Up (Squat style)|土耳其起立（深蹲式）|4432-9fba7
Kettlebell Windmill|壶铃风车|9432-cb47
Kickboard Swimming|踢水板游泳|ac61cfc
Kipping Muscle Up|摆动双力臂|1862-968427
Knee Across The Body|仰卧屈膝转体拉伸|c861se3
Knee Circles|膝绕环|f861sba
Knee Tuck Jump|团身跳|b861pedfca
Knee/Hip Raise On Parallel Bars|双杠抬膝|9861-
Kneeling Arm Drill|跪姿摆臂练习|4861p9
Kneeling Cable Crunch With Alternating Oblique Twists|跪姿绳索卷腹加转体|9541-
Kneeling Cable Triceps Extension|跪姿绳索臂屈伸|7542-
Kneeling Forearm Stretch|跪姿前臂拉伸|8861s
Kneeling High Pulley Row|跪姿高位绳索划船|1541-6
Kneeling Hip Flexor|跪姿髋屈肌拉伸|a861s
Kneeling Jump Squat|跪姿杠铃跳起|c003-fba
Kneeling Single-Arm High Pulley Row|跪姿单臂高位绳索划船|1541-6
Kneeling Squat|跪姿杠铃深蹲|c002-9b3
Landmine 180's|地雷管 180 度转体|9041-c34
Landmine Linear Jammer|地雷管爆发推举|4042-9f0ba7
Lateral Bound|侧向跨跳|d861pefcba
Lateral Box Jump|侧向跳箱|d861pefcba
Lateral Cone Hops|侧向跳锥桶|d861pefcba
Lateral Raise - With Bands|弹力带侧平举|4961-
Latissimus Dorsi-SMR|背阔肌泡沫轴放松|1b61s
=Leg Extension||a641-
Leg Lift|站姿后抬腿|c861-b
=Leg Press||a641-fcb
Leg Pull-In|仰卧收腿|9861-
Leg-Over Floor Press|跨腿壶铃地板推举|0432-47
Leg-Up Hamstring Stretch|抬腿腘绳肌拉伸|b861s
=Hammer Strength Chest Press||0751-47
Leverage Deadlift|悍马机硬拉|a751-cb
Leverage Decline Chest Press|悍马机下斜推胸|0751-47
Leverage High Row|悍马机高位划船|1751-
=Hammer Strength Incline Press||0751-47
=Hammer Strength Row||1751-6
Leverage Shoulder Press|悍马机推肩|4751-7
Leverage Shrug|悍马机耸肩|2751-8
Linear 3-Part Start Technique|三段式起跑练习|b861pfa
Linear Acceleration Wall Drill|扶墙加速跑练习|b861pfca
Linear Depth Jump|直线跳深|a862pfcb
Log Lift|举原木|4c42-90cb31a27
London Bridges|伦敦桥爬绳|1862-68
Looking At Ceiling|跪姿仰身拉伸|a861s
=Low-to-High Cable Fly||0541-4
Low Cable Triceps Extension|低位绳索臂屈伸|7541-
Low Pulley Row To Neck|低位绳索划船至颈|4541-612
Lower Back Curl|俯卧小燕飞|9861s
Lower Back-SMR|下背泡沫轴放松|3b61s
Lunge Pass Through|壶铃弓步胯下传递|b432-fca
Lunge Sprint|史密斯弓步爆发蹬起|a222-fcb
Lying Bent Leg Groin|仰卧屈腿腹股沟拉伸|dc63s
Lying Cable Curl|仰卧绳索弯举|6542-
=Seal Row (lying flat on bench)||1001-62
Lying Close-Grip Bar Curl On High Pulley|仰卧高位绳索窄握弯举|6541-
Lying Close-Grip Barbell Triceps Extension Behind The Head|仰卧窄握杠铃头后臂屈伸|7002-
Lying Close-Grip Barbell Triceps Press To Chin|仰卧窄握曲杆下巴推举|7112-
Lying Crossover|仰卧交叉腿拉伸|e863s
=Skull Crusher (Dumbbell)||7332-04
Lying Face Down Plate Neck Resistance|俯卧杠铃片颈后伸|gc42-
Lying Face Up Plate Neck Resistance|仰卧杠铃片颈前屈|gc42-
Lying Glute|仰卧臀部拉伸|c863se
Lying Hamstring|仰卧腘绳肌拉伸|bc63sf
Lying High Bench Barbell Curl|俯卧高凳杠铃弯举|6002-
=Leg Curl||b641-
Lying Machine Squat|仰卧器械深蹲|a642-fcb
Lying One-Arm Lateral Raise|侧卧单臂哑铃侧平举|4332-
Lying Prone Quadriceps|俯卧股四头肌拉伸|a863s
Lying Rear Delt Raise|俯卧哑铃后束飞鸟|5332-
Lying Supine Dumbbell Curl|仰卧哑铃弯举|6331-
=Chest-Supported Row||1752-6
Lying Triceps Press|仰卧曲杆臂屈伸（额前）|7112-
=Machine Chest Press||0641-47
Machine Bicep Curl|器械弯举|6641-
=Preacher Curl Machine||6641-
=Machine Shoulder Press||4641-7
Machine Triceps Extension|器械三头伸展|7641-
Medicine Ball Chest Pass|药球胸前传球|0a61p47
Medicine Ball Full Twist|药球转体传球|9a61p4
Medicine Ball Scoop Throw|药球后铲抛|4a61p9ba
Middle Back Shrug|上斜俯卧哑铃缩肩胛|1332-
Middle Back Stretch|中背拉伸|1861s93
Mixed Grip Chin|正反握引体向上|1863-6
Monster Walk|弹力带怪兽走|e961-
Mountain Climbers|登山跑|a861p0b4
Moving Claw Series|扒地跑练习|b861pfa
Muscle Snatch|力量抓（不蹲）|b002-c3a47
Muscle Up|双力臂|1862-968427
Narrow Stance Hack Squats|窄站距哈克深蹲|a642-fcb
Narrow Stance Leg Press|窄站距腿举|a642-fcb
Narrow Stance Squats|窄站距深蹲|a002-fcb3
Natural Glute Ham Raise|自重臀腿挺身|b862-fc3
Neck Press|颈前杠铃卧推|0002-47
Neck-SMR|颈部放松|gb62s
Oblique Crunches|斜向卷腹|9861-
Oblique Crunches - On The Floor|侧卧斜向卷腹|9861-
Olympic Squat|奥林匹克深蹲|a002-fcb
On Your Side Quad Stretch|侧卧股四头肌拉伸|a861s
On-Your-Back Quad Stretch|仰卧股四头肌拉伸|a861s
One Arm Against Wall|单臂扶墙拉伸|1861s
One Arm Chin-Up|单臂引体向上|1863-68
One Arm Dumbbell Bench Press|单臂哑铃卧推|0331-47
=Preacher Curl (Dumbbell)||6331-
One Arm Floor Press|单臂杠铃地板推举|7002-04
One Arm Lat Pulldown|单臂高位下拉|1541-6
One Arm Pronated Dumbbell Triceps Extension|单臂哑铃臂屈伸（正握）|7331-
One Arm Supinated Dumbbell Triceps Extension|单臂哑铃臂屈伸（反握）|7331-
One Half Locust|半蝗虫式|a861s960
One Handed Hang|单手悬挂|1861s6
One Knee To Chest|单膝抱胸|c861sb3
One Leg Barbell Squat|单腿杠铃深蹲|a003-fcb
=Dumbbell Row||1331-64
One-Arm Flat Bench Dumbbell Flye|单臂平凳哑铃飞鸟|0331-
One-Arm High-Pulley Cable Side Bends|单臂高位绳索体侧屈|9541-
One-Arm Incline Lateral Raise|上斜侧卧单臂侧平举|4331-
One-Arm Kettlebell Clean|单臂壶铃翻|b432-c342
One-Arm Kettlebell Clean and Jerk|单臂壶铃翻接挺举|4432-
One-Arm Kettlebell Floor Press|单臂壶铃地板推举|0432-7
One-Arm Kettlebell Jerk|单臂壶铃挺举|4432-fa7
One-Arm Kettlebell Military Press To The Side|单臂壶铃侧向推举|4432-7
One-Arm Kettlebell Para Press|单臂壶铃帕拉推举|4432-7
One-Arm Kettlebell Push Press|单臂壶铃借力推|4432-fa7
One-Arm Kettlebell Row|单臂壶铃划船|1432-6
One-Arm Kettlebell Snatch|单臂壶铃抓举|4433-fcb327
One-Arm Kettlebell Split Jerk|单臂壶铃分腿挺|4432-cba7
One-Arm Kettlebell Split Snatch|单臂壶铃分腿抓|4433-ba
One-Arm Long Bar Row|单臂长杆划船|1041-6
One-Arm Medicine Ball Slam|单臂药球砸地|9a61-14
One-Arm Open Palm Kettlebell Clean|单臂壶铃翻（托掌）|b432-8c3a4
One-Arm Overhead Kettlebell Squats|单臂壶铃过顶深蹲|a433-fcb4
One-Arm Side Deadlift|单臂侧向硬拉|a003-9fcb32
One-Arm Side Laterals|单臂哑铃侧平举|4331-
=Glute Kickback (Cable)||c542-b
Open Palm Kettlebell Clean|壶铃翻（托掌）|b433-c3a4
Otis-Up|杠铃片仰卧起坐上举|9c41-047
Overhead Cable Curl|高位绳索双臂弯举|6542-
Overhead Lat|过顶背阔肌拉伸|1c63s7
Overhead Slam|药球过顶砸地|1a61p
Overhead Squat|过顶深蹲|a003-9fcb347
Overhead Stretch|过顶拉伸|9861s0817
Overhead Triceps|过顶三头肌拉伸|7863s1
Pallof Press|帕洛夫推|9541-047
Pallof Press With Rotation|帕洛夫推加转体|9541-047
Palms-Down Dumbbell Wrist Curl Over A Bench|凳上哑铃反向腕弯举|8331-
Palms-Down Wrist Curl Over A Bench|凳上杠铃反向腕弯举|8001-
Palms-Up Barbell Wrist Curl Over A Bench|凳上杠铃腕弯举|8001-
Palms-Up Dumbbell Wrist Curl Over A Bench|凳上哑铃腕弯举|8331-
Parallel Bar Dip|双杠臂屈伸（身体直立）|7861-04
Pelvic Tilt Into Bridge|骨盆后倾桥式|3862s
Peroneals Stretch|腓骨肌拉伸|f862s
Peroneals-SMR|腓骨肌泡沫轴放松|fb62s
Physioball Hip Bridge|健身球臀桥|ca61-b
Pin Presses|架上卧推|7002-0814
Piriformis-SMR|梨状肌泡沫轴放松|cb62s
Plank|平板支撑|9861-
Plate Pinch|捏杠铃片|8c42-
Plate Twist|坐姿杠铃片转体|9c42-
Platform Hamstring Slides|滑板腘绳肌弯举|b861-c
Plie Dumbbell Squat|哑铃宽距深蹲|a331-9fcb
Plyo Kettlebell Pushups|壶铃爆发俯卧撑|0433-47
Plyo Push-up|爆发俯卧撑|0861p47
Posterior Tibialis Stretch|胫骨后肌拉伸|f862s
Power Clean|高翻|b002-f8c31a427
Power Clean from Blocks|箱上高翻|b002-a
Power Jerk|半蹲挺|a003-9fcb47
Power Partials|哑铃半程侧平举|4331-
Power Snatch|高抓|b003-fc3a427
Power Snatch from Blocks|箱上高抓|a002-f8cb3427
Power Stairs|提重物上台阶|bc42-dfc3a42
=Preacher Curl||6001-
Preacher Hammer Dumbbell Curl|牧师椅哑铃锤式弯举|6331-8
Press Sit-Up|杠铃仰卧起坐推举|9003-047
Prone Manual Hamstring|俯卧徒手对抗腿弯举|b861-
Prowler Sprint|推雪橇冲刺|bc61cf0ca4
=Cable Pull Through||c541-b3
=Pull Up||1861-6
Push Press - Behind the Neck|颈后借力推|4002-fa7
Push Up to Side Plank|俯卧撑接侧平板|0861-947
Push-Up Wide|宽距俯卧撑|0861-947
=Diamond Push Up||7862-04
Push-Ups With Feet Elevated|脚垫高俯卧撑|0861-47
Push-Ups With Feet On An Exercise Ball|脚搭健身球俯卧撑|0a62-47
=Push Up||0861-47
Pushups (Close and Wide Hand Positions)|宽窄交替俯卧撑|0861-47
Pyramid|健身球俯卧伸展|3a61s4
Quad Stretch|股四头肌拉伸|a862s
Quadriceps-SMR|股四头肌泡沫轴放松|ab62s
Quick Leap|快速跳上跳下|a861pfb
Rack Delivery|架上接杠|4002-82
Rack Pull with Bands|弹力带架上硬拉|3002-8cba2
=Rack Pull||3002-8cb2
Rear Leg Raises|站姿后踢腿|a861s
Recumbent Bike|卧式健身车|a661cfcb
Return Push from Stance|药球接抛|4a61p07
Reverse Band Bench Press|反向弹力带卧推|7002-0814
Reverse Band Box Squat|反向弹力带箱式深蹲|a002-edf8cb3
Reverse Band Deadlift|反向弹力带硬拉|3003-edfcba
Reverse Band Power Squat|反向弹力带深蹲|a003-dfcb3
Reverse Band Sumo Deadlift|反向弹力带相扑硬拉|b003-edf8c3a2
=Reverse Curl (Barbell)||6001-8
Reverse Barbell Preacher Curls|牧师椅反握曲杆弯举|6112-8
Reverse Cable Curl|绳索反向弯举|6541-8
Reverse Crunch|反向卷腹|9861-
=Rear Delt Fly (Dumbbell)||5331-
Reverse Flyes With External Rotation|反向飞鸟加外旋|5332-
Reverse Grip Bent-Over Rows|反握俯身划船|1002-64
Reverse Grip Triceps Pushdown|反握绳索下压|7541-
Reverse Hyperextension|反向背部挺身|b642-fc
=Rear Delt Fly (Machine)||5641-
Reverse Plate Curls|杠铃片反向弯举|6c41-8
Reverse Triceps Bench Press|反握卧推（练三头）|7002-04
Rhomboids-SMR|菱形肌泡沫轴放松|1b62s2
Rickshaw Carry|框架行走|8c42-9fcb3a2
Rickshaw Deadlift|框架硬拉|ac42-8cb32
Ring Dips|吊环臂屈伸|7862-04
Rocket Jump|火箭跳|a861pfb
Rocking Standing Calf Raise|站姿杠铃前后滚动提踵|f001-
Rocky Pull-Ups/Pulldowns|颈前颈后交替引体|1862-64
=Romanian Deadlift (Barbell)||b002-fc3
Romanian Deadlift from Deficit|垫高罗马尼亚硬拉|b002-8c32
Rope Climb|爬绳|1862-684
Rope Crunch|绳索卷腹（绳把）|9541-
Rope Jumping|跳绳|a862cfb
Rope Straight-Arm Pulldown|绳把直臂下压|1541-
Round The World Shoulder Stretch|肩部环绕拉伸|4861s60
Rowing, On Water|水上划船|1c62c469
Rowing, Stationary|划船机|a662c6fcb31
Runner's Stretch|跑者拉伸|b861sf
Running, Treadmill|跑步机跑步|a661cfcb
=Russian Twist||9862-3
Sandbag Load|搬沙袋上台|ac41-96f8cb3142
Scapular Pull-Up|肩胛引体|2861-1
Scissor Kick|仰卧剪刀腿|9861s
Scissors Jump|弓步交换跳|a861pcb
Seated Band Hamstring Curl|坐姿弹力带腿弯举|bc41-
Seated Barbell Military Press|坐姿杠铃军事推举|4002-7
Seated Barbell Twist|坐姿杠铃转体|9001-
Seated Bent-Over One-Arm Dumbbell Triceps Extension|坐姿俯身单臂哑铃臂屈伸|7331-
Seated Bent-Over Rear Delt Raise|坐姿俯身哑铃后束飞鸟|5332-
Seated Bent-Over Two-Arm Dumbbell Triceps Extension|坐姿俯身双臂哑铃臂屈伸|7332-
Seated Biceps|坐姿二头肌拉伸|6863s04
=Seated Cable Row||1541-64
Seated Cable Shoulder Press|坐姿绳索推肩|4541-7
=Seated Calf Raise||f641-
Seated Calf Stretch|坐姿小腿拉伸|f861sb3
Seated Close-Grip Concentration Barbell Curl|坐姿窄握杠铃集中弯举|6002-
Seated Dumbbell Curl|坐姿哑铃弯举|6331-
Seated Dumbbell Inner Biceps Curl|坐姿哑铃内侧弯举|6331-
Seated Dumbbell Palms-Down Wrist Curl|坐姿哑铃反向腕弯举|8331-
Seated Dumbbell Palms-Up Wrist Curl|坐姿哑铃腕弯举|8331-
Seated Dumbbell Press|坐姿哑铃推举|4331-7
Seated Flat Bench Leg Pull-In|坐姿平凳收腿|9861-
Seated Floor Hamstring Stretch|坐地腘绳肌拉伸|b861sf
Seated Front Deltoid|坐姿三角肌前束拉伸|4863s0
Seated Glute|坐姿臀部拉伸|c863sd
Seated Good Mornings|坐姿早安式|3002-c
Seated Hamstring|坐姿腘绳肌拉伸|b863sf
Seated Hamstring and Calf Stretch|坐姿腘绳肌与小腿拉伸|b862sf
Seated Head Harness Neck Resistance|坐姿颈部负重前后屈|gc42-
=Seated Leg Curl||b641-
Seated Leg Tucks|坐姿收腹举腿|9861-
Seated One-Arm Dumbbell Palms-Down Wrist Curl|坐姿单臂哑铃反向腕弯举|8332-
Seated One-Arm Dumbbell Palms-Up Wrist Curl|坐姿单臂哑铃腕弯举|8331-
=Single-Arm Cable Row||1542-62
Seated Overhead Stretch|坐姿过顶拉伸|9861s
Seated Palm-Up Barbell Wrist Curl|坐姿杠铃腕弯举|8001-
Seated Palms-Down Barbell Wrist Curl|坐姿杠铃反向腕弯举|8001-
Seated Side Lateral Raise|坐姿哑铃侧平举|4331-
Seated Triceps Press|坐姿哑铃过头臂屈伸|7331-
Seated Two-Arm Palms-Up Low-Pulley Wrist Curl|坐姿低位绳索腕弯举|8541-
See-Saw Press (Alternating Side Press)|哑铃交替侧倾推举|4332-97
Shadow Boxing|空击|4861c79f
Shotgun Row|单臂低位绳索旋转划船|1541-6
Shoulder Circles|肩部绕环|4861s2
Shoulder Press - With Bands|弹力带推肩|4961-7
Shoulder Raise|徒手耸肩|4861s1
Shoulder Stretch|肩部拉伸|4861s
Side Hop-Sprint|侧跳加冲刺|a861pedfb
=Lateral Raise (Dumbbell)||4331-
Side Laterals to Front Raise|哑铃前平举接侧展|4331-2
Side Leg Raises|站姿侧抬腿|d861s
Side Lying Groin Stretch|侧卧腹股沟拉伸|d861sb
Side Neck Stretch|颈侧拉伸|g861s
Side Standing Long Jump|侧向立定跳远|a861pfcb
Side To Side Chins|左右移动引体向上|1862-684
Side Wrist Pull|体前拉腕肩部拉伸|4861s81
Side to Side Box Shuffle|箱上左右交换跳|a861pedfb
Side-Lying Floor Stretch|侧卧地面拉伸|1861s
Single Dumbbell Raise|单哑铃前上举|4331-82
Single Leg Butt Kick|单腿踢臀跳|a861pfb
Single Leg Glute Bridge|单腿臀桥|c861-b
Single Leg Push-off|单腿蹬箱跳|a861pfb
Single-Arm Cable Crossover|单臂绳索夹胸|0541-
Single-Arm Linear Jammer|单臂地雷管爆发推举|4042-07
Single-Arm Push-Up|单臂俯卧撑|0862-47
Single-Cone Sprint Drill|单锥桶冲刺练习|a861pfcb
Single-Leg High Box Squat|单腿踏高箱|a861-cb
Single-Leg Hop Progression|单腿连续前跳|a861pedfb
Single-Leg Lateral Hop|单腿侧向跳|a861pedfb
Single-Leg Leg Extension|单腿腿屈伸|a641-
Single-Leg Stride Jump|单脚踏箱跨跳|a861pedfb
Sit Squats|快速半程深蹲|a861secb
=Sit Up||9861-
Skating|轮滑|ac62cedfcb
Sled Drag - Harness|拖雪橇（背带）|ac41-fcb
Sled Overhead Backward Walk|过顶拉雪橇倒走|4c41-f1a
Sled Overhead Triceps Extension|雪橇过头臂屈伸|7c41-
Sled Push|推雪橇|ac41-f0cb7
Sled Reverse Flye|雪橇反向飞鸟|5c41-
Sled Row|雪橇划船|1c41-6
Sledgehammer Swings|抡大锤砸轮胎|9c61pf814
Smith Incline Shoulder Raise|史密斯上斜耸肩推|4221-0
Smith Machine Behind the Back Shrug|史密斯背后耸肩|2221-4
=Smith Bench Press||0221-47
Smith Machine Bent Over Row|史密斯俯身划船|1221-64
Smith Machine Calf Raise|史密斯提踵|f221-
Smith Machine Close-Grip Bench Press|史密斯窄距卧推|7221-04
Smith Machine Decline Press|史密斯下斜卧推|0221-47
Smith Machine Hang Power Clean|史密斯悬垂高翻|b222-c3a42
Smith Machine Hip Raise|史密斯抬臀举腿|9221-
=Smith Incline Press||0221-47
Smith Machine Leg Press|史密斯腿举|a222-fcb
Smith Machine One-Arm Upright Row|史密斯单臂直立划船|4221-62
=Smith Shoulder Press||4221-7
Smith Machine Pistol Squat|史密斯单腿深蹲|a222-fcb
Smith Machine Reverse Calf Raises|史密斯反向提踵|f221-
=Smith Squat||a221-fcb3
Smith Machine Stiff-Legged Deadlift|史密斯直腿硬拉|b221-c3
Smith Machine Upright Row|史密斯直立划船|2221-614
Smith Single-Leg Split Squat|史密斯保加利亚分腿蹲|a221-fcb
Snatch|抓举|a002-6cb3427
Snatch Balance|抓举平衡|a002-fcb47
Snatch Deadlift|抓举硬拉|b002-8c3a2
Snatch Pull|抓举高拉|b002-fc3a2
Snatch Shrug|抓举耸肩|2002-84
Snatch from Blocks|箱上抓举|a003-f8cb3427
Speed Band Overhead Triceps|弹力带快速过头臂屈伸|7961-
Speed Box Squat|快速箱式深蹲|a002-fcb
Speed Squats|快速深蹲|a003-fcb3
Spell Caster|哑铃左右摆动转体|9331-c4
Spider Crawl|蜘蛛爬|9861-047
=Spider Curl||6111-
Spinal Stretch|脊柱拉伸|1861s3g2
Split Clean|分腿翻|a002-f8cb342
Split Jerk|分腿挺|a002-cb47
Split Jump|分腿跳|a861pfcb
Split Snatch|分腿抓|b003-f8c3a427
=Bulgarian Split Squat||a331-cb
Split Squats|自重分腿蹲|b862sfca
Squat Jerk|下蹲挺|a003-fcb47
Squat with Bands|弹力带深蹲|a002-dfcb3
Squat with Chains|铁链深蹲|a002-dfcb3
Squat with Plate Movers|踩杠铃片滑动深蹲|a002-edfcb
Squats - With Bands|踩弹力带深蹲|a961-fcb3
Stairmaster|爬楼机|a662cfcb
Standing Alternating Dumbbell Press|站姿哑铃交替推举|4331-7
Standing Barbell Calf Raise|站姿杠铃提踵|f001-
Standing Barbell Press Behind Neck|站姿杠铃颈后推举|4002-7
Standing Bent-Over One-Arm Dumbbell Triceps Extension|站姿俯身单臂哑铃臂屈伸|7331-4
Standing Bent-Over Two-Arm Dumbbell Triceps Extension|站姿俯身双臂哑铃臂屈伸|7331-
=Cable Curl||6541-
Standing Biceps Stretch|站姿二头肌拉伸|6861s04
Standing Bradford Press|站姿颈前颈后推举|4001-7
Standing Cable Chest Press|站姿绳索推胸|0541-47
Standing Cable Lift|绳索由低到高斜拉|9541-4
=Cable Wood Chop||9541-4
=Calf Raise||f641-
Standing Concentration Curl|站姿集中弯举|6331-8
Standing Dumbbell Calf Raise|站姿哑铃提踵|f332-
Standing Dumbbell Press|站姿哑铃推举|4331-7
Standing Dumbbell Reverse Curl|站姿哑铃反向弯举|6332-8
Standing Dumbbell Straight-Arm Front Delt Raise Above Head|站姿哑铃直臂前举过头|4332-
=Dumbbell Overhead Tricep Extension||7331-
Standing Dumbbell Upright Row|站姿哑铃直立划船|2331-64
Standing Elevated Quad Stretch|站姿抬脚股四头肌拉伸|a861s
Standing Front Barbell Raise Over Head|站姿杠铃前举过头|4002-
Standing Gastrocnemius Calf Stretch|站姿腓肠肌拉伸|f861sb
Standing Hamstring and Calf Stretch|站姿腘绳肌与小腿拉伸|b861s
Standing Hip Circles|站姿髋绕环|e861sd
Standing Hip Flexors|站姿髋屈肌拉伸|a861s
Standing Inner-Biceps Curl|站姿哑铃内侧弯举|6332-
Standing Lateral Stretch|站姿体侧拉伸|9861s
Standing Leg Curl|站姿腿弯举|b641-
Standing Long Jump|立定跳远|a861pfcb
=Cable Lateral Raise||4541-8
Standing Low-Pulley One-Arm Triceps Extension|站姿低位绳索单臂臂屈伸|7542-04
=Overhead Press (Barbell)||4001-7
Standing Olympic Plate Hand Squeeze|站姿捏放杠铃片|8c41-6
Standing One-Arm Cable Curl|站姿单臂绳索弯举|6542-
Standing One-Arm Dumbbell Curl Over Incline Bench|站姿上斜凳单臂哑铃弯举|6331-
Standing One-Arm Dumbbell Triceps Extension|站姿单臂哑铃臂屈伸|7331-04
Standing Overhead Barbell Triceps Extension|站姿杠铃过头臂屈伸|7001-4
Standing Palm-In One-Arm Dumbbell Press|站姿单臂哑铃推举（掌心向内）|4331-7
Standing Palms-In Dumbbell Press|站姿哑铃推举（掌心相对）|4332-7
Standing Palms-Up Barbell Behind The Back Wrist Curl|站姿背后杠铃腕弯举|8001-
Standing Pelvic Tilt|站姿骨盆倾斜|3861sc
Standing Rope Crunch|站姿绳索卷腹|9541-
Standing Soleus And Achilles Stretch|站姿比目鱼肌与跟腱拉伸|f861s
Standing Toe Touches|站姿体前屈|b861sf
Standing Towel Triceps Extension|站姿毛巾臂屈伸|7861-
Standing Two-Arm Overhead Throw|站姿药球过顶抛|4a61p01
Star Jump|星形跳|a861pfcb4
Step Mill|踏步机|a662cfcb
Step-up with Knee Raise|上台阶提膝|c861-ba
Stiff Leg Barbell Good Morning|直腿早安式|3001-cb
=Stiff-Leg Deadlift||b002-c3
Stiff-Legged Dumbbell Deadlift|直腿哑铃硬拉|b331-c3
Stomach Vacuum|腹部真空|9861s
Straight Bar Bench Mid Rows|站凳杠铃划船|1001-6
Straight Raises on Incline Bench|上斜凳杠铃直臂前举|4001-2
Straight-Arm Dumbbell Pullover|直臂哑铃仰卧上拉|0332-147
=Straight-Arm Pulldown||1541-
Stride Jump Crossover|踏箱交叉跨跳|a861pedfb
=Sumo Deadlift||b002-d8c31a2
Sumo Deadlift with Bands|弹力带相扑硬拉|b002-d8c31a2
Sumo Deadlift with Chains|铁链相扑硬拉|b002-ed8c31a2
Superman|超人式|3861scb
Supine Chest Throw|仰卧药球胸前推抛|7a61p04
Supine One-Arm Overhead Throw|仰卧单臂药球过顶抛|9a61p014
Supine Two-Arm Overhead Throw|仰卧双臂药球过顶抛|9a61p014
Suspended Fallout|悬吊带前倒|9862-034
Suspended Push-Up|悬吊带俯卧撑|0861-47
Suspended Reverse Crunch|悬吊带反向卷腹|9861-
Suspended Row|悬吊带划船|1861-6
Suspended Split Squat|悬吊带分腿蹲|a862-edfcb
Svend Press|夹片推胸|0c41-847
Swimming, Backstroke|仰泳|1c62c47f
Swimming, Breaststroke|蛙泳|0c62c4af
Swimming, Butterfly|蝶泳|1c63c049
Swimming, Freestyle|自由泳|1c62c47f
=T-Bar Row||1001-6
Tate Press|塔特推举|7332-04
The Straddle|坐姿分腿拉伸|b861sdf
=Hip Abduction Machine||e641-c
Thigh Adductor|坐姿髋内收机|d641-cb
Tire Flip|翻轮胎|ac42-f08cb3427
Toe Touchers|仰卧摸脚尖|9861s
Torso Rotation|健身球躯干旋转|9a61s
Trail Running/Walking|越野跑走|a861cfcb
=Trap Bar Deadlift||a001-cb
=Tricep Kickback (Dumbbell)||7331-
Tricep Side Stretch|三头肌侧向拉伸|7861s4
Triceps Overhead Extension with Rope|绳把过头臂屈伸|7541-
=Tricep Pushdown / Extension (Cable)||7541-
Triceps Pushdown - Rope Attachment|绳索下压（绳把）|7541-
Triceps Pushdown - V-Bar Attachment|绳索下压（V 把）|7541-
Triceps Stretch|三头肌拉伸|7861s1
Tuck Crunch|收腿卷腹|9861-
Two-Arm Dumbbell Preacher Curl|双臂牧师椅哑铃弯举|6331-
Two-Arm Kettlebell Clean|双壶铃翻|4432-fcb32
Two-Arm Kettlebell Jerk|双壶铃上挺|4432-fa7
Two-Arm Kettlebell Military Press|双壶铃军事推举|4432-7
Two-Arm Kettlebell Row|双壶铃划船|1432-6
Underhand Cable Pulldowns|反握高位下拉|1541-64
Upper Back Stretch|上背拉伸|1861s
Upper Back-Leg Grab|坐姿抱腿上背拉伸|b861s31
Upright Barbell Row|杠铃直立划船|4001-2
=Upright Row||2542-4
Upright Row - With Bands|弹力带直立划船|2961-4
Upward Stretch|向上伸展|4861s01
V-Bar Pulldown|V 把高位下拉|1542-64
V-Bar Pullup|V 把引体向上|1861-64
Vertical Swing|哑铃胯下摆荡|b331pca4
Walking, Treadmill|跑步机步行|a661cfcb
Weighted Ball Hyperextension|负重健身球背部挺身|3a62-cb1
Weighted Ball Side Bend|负重健身球体侧屈|9a62-
Weighted Bench Dip|负重凳上臂屈伸|7c62-04
Weighted Crunches|负重卷腹|9a61-
Weighted Jump Squat|负重深蹲跳|a002-fcb3
Weighted Pull Ups|负重引体向上|1c62-6
Weighted Sissy Squat|负重西斯深蹲|a003-fcb
Weighted Sit-Ups - With Bands|弹力带仰卧起坐|9962-
Weighted Squat|负重腰带深蹲|ac42-fcb
Wide Stance Barbell Squat|宽站距杠铃深蹲|a002-fcb3
Wide Stance Stiff Legs|宽站距直腿硬拉|b002-dc3
Wide-Grip Barbell Bench Press|宽握杠铃卧推|0002-47
Wide-Grip Decline Barbell Bench Press|宽握下斜杠铃卧推|0002-47
Wide-Grip Decline Barbell Pullover|宽握下斜杠铃上拉|0002-47
=Lat Pulldown||1541-64
Wide-Grip Pulldown Behind The Neck|宽握颈后下拉|1542-64
Wide-Grip Rear Pull-Up|宽握颈后引体向上|1862-64
Wide-Grip Standing Barbell Curl|站姿宽握杠铃弯举|6001-
Wind Sprints|冲刺跑|9861-
Windmills|仰卧风车|e862scb3
World's Greatest Stretch|世界最佳拉伸|b862sfca
Wrist Circles|手腕绕环|8861s
Wrist Roller|卷腕器|8c41-4
Wrist Rotations with Straight Bar|直杆手腕旋转|8001-
Yoke Walk|扛轭行走|ac42-9edfcb3
Zercher Squats|泽奇深蹲|a003-fcb
Zottman Curl|佐特曼弯举|6332-8
Zottman Preacher Curl|牧师椅佐特曼弯举|6332-8
=Machine Row||1641-65
=Cable Y Raise||4542-2
=Hammer Strength Pulldown||1751-6
=Assisted Pull Up||1641-6
=Lateral Raise Machine||4641-
=Pendlay Row||1002-653
=Incline Machine Press||0641-47
=Multi-Pull Machine||1641-6
=Pendulum Squat||a752-c
=Max Pump Pulldown||1641-6
=Upright Row Machine||4641-2
=Decline Chest Machine||0641-7
=Hip Thrust Machine||c751-b
=Walking Lunge (Dumbbell)||a332-cb
=Belt Squat||a751-c
=Romanian Deadlift (Dumbbell)||b332-c3
=Single-Leg Romanian Deadlift||b332-c3
=Push Press||4002-7a
=Bayesian Cable Curl||6542-
=Hanging Knee Raise||9861-`;
