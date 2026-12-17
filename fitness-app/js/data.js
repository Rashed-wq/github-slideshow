/* Home Fit · data: exercises, programs, 30-day plan, boxing lessons, nutrition. */
(function () {
  'use strict';
  const { S, F } = window.Figure;

  const GROUPS = {
    warm: { fa: 'گرم کردن', en: 'Warm-up' },
    core: { fa: 'شکم و مرکز بدن', en: 'Core' },
    chest: { fa: 'سینه و بازو', en: 'Chest & arms' },
    back: { fa: 'شانه و پشت', en: 'Shoulders & back' },
    legs: { fa: 'ران و باسن', en: 'Legs & glutes' },
    full: { fa: 'کل بدن', en: 'Full body' },
    cool: { fa: 'کشش و سرد کردن', en: 'Cool-down' },
    box: { fa: 'بوکس', en: 'Boxing' }
  };

  const EX = {};
  const def = (id, o) => { EX[id] = Object.assign({ id, d: 2600, hl: [] }, o); };

  /* ---------- warm-up ---------- */
  def('arms', { g: 'warm', n: { fa: 'چرخش بازو', en: 'Arm circles' }, m: { fa: 'شانه‌ها', en: 'Shoulders' },
    cue: { fa: 'ریتم آرام؛ دایره‌ها را کم‌کم بزرگ کنید', en: 'Easy rhythm; grow the circles slowly' },
    tips: { fa: ['بازوها صاف بمانند', 'شانه‌ها پایین و دور از گوش'], en: ['Keep arms straight', 'Shoulders down, away from ears'] },
    hl: ['sho'], an: 'n1', lin: 1, d: 2200,
    f: [S({ a: 0, e: 0 }), S({ a: 90, e: 90 }), S({ a: 180, e: 180 }), S({ a: 270, e: 270 })] });
  def('jack', { g: 'warm', n: { fa: 'پرش جک', en: 'Jumping jacks' }, m: { fa: 'کل بدن و قلب', en: 'Full body & cardio' },
    cue: { fa: 'روی پنجهٔ پا نرم فرود بیایید', en: 'Land softly on the balls of your feet' },
    tips: { fa: ['دست‌ها تا بالای سر', 'بدون پرش: یک پا را به پهلو بگذارید'], en: ['Arms overhead', 'No-jump option: step one leg out at a time'] },
    hl: ['th', 'sho'], fr: 1, d: 1100,
    f: [F({ a: 8, e: 10, l: 3, k: 3 }), F({ a: 165, e: 172, l: 16, k: 16 })] });
  def('knees', { g: 'warm', n: { fa: 'زانو بلند درجا', en: 'High knees' }, m: { fa: 'قلب، شکم و ران', en: 'Cardio, abs & thighs' },
    cue: { fa: 'زانو را تا ارتفاع لگن بالا بیاورید', en: 'Knees up to hip height' },
    tips: { fa: ['قد راست و نگاه رو به جلو', 'دست مخالف همراه پا'], en: ['Stay tall, eyes forward', 'Opposite arm drives with the knee'] },
    hl: ['th', 'abs'], d: 900,
    f: [S({ a1: -30, e1: 60, a2: 50, e2: 140, l1: 85, k1: 5, f1: 100 }), S({ a1: 50, e1: 140, a2: -30, e2: 60, l2: 85, k2: 5, f2: 100 })] });
  def('squat', { g: 'legs', n: { fa: 'اسکوات با وزن بدن', en: 'Bodyweight squat' }, m: { fa: 'ران و باسن', en: 'Thighs & glutes' },
    cue: { fa: 'باسن را به عقب ببرید، مثل نشستن روی چوکی', en: 'Hips back, as if sitting into a chair' },
    tips: { fa: ['پاها به اندازهٔ عرض شانه', 'زانوها هم‌جهت با پنجه', 'پاشنه‌ها روی زمین'], en: ['Feet shoulder-width', 'Knees track over toes', 'Heels stay down'] },
    hl: ['th', 'glute'], an: 'n1', d: 2800,
    f: [S({ a: 5, e: 12 }), S({ t: 40, a: 85, e: 85, l: 80, k: -25 })] });

  /* ---------- cool-down ---------- */
  def('hams', { g: 'cool', n: { fa: 'کشش پشت ران', en: 'Hamstring stretch' }, m: { fa: 'پشت ران و کمر', en: 'Hamstrings & lower back' },
    cue: { fa: 'آهسته خم شوید و نگه دارید', en: 'Hinge slowly and hold' },
    tips: { fa: ['زانوها کمی خم باشد اشکالی ندارد', 'فقط تا جایی که کشش حس می‌کنید'], en: ['A slight knee bend is fine', 'Only stretch to a gentle pull'] },
    hl: ['th', 'back'], an: 'n1', ax: 84, d: 8000,
    f: [S({ a: 5, e: 5 }), S({ t: 110, h: 15, a: -30, e: -30, l: 15, k: -3 }), S({ t: 110, h: 15, a: -30, e: -30, l: 15, k: -3 }), S({ a: 5, e: 5 })] });
  def('quad', { g: 'cool', n: { fa: 'کشش جلوی ران', en: 'Quad stretch' }, m: { fa: 'جلوی ران', en: 'Front of thighs' },
    cue: { fa: 'پاشنه را به سمت باسن ببرید', en: 'Bring the heel toward the glutes' },
    tips: { fa: ['زانوها کنار هم', 'برای تعادل به دیوار تکیه دهید'], en: ['Knees together', 'Hold a wall for balance'] },
    hl: ['th'], an: 'n1', d: 7000,
    f: [S({ a: 3, e: 5 }), S({ a1: -10, e1: -11, a2: 85, e2: 90, l1: -5, k1: -170, f1: -150 }), S({ a1: -10, e1: -11, a2: 85, e2: 90, l1: -5, k1: -170, f1: -150 }), S({ a1: -10, e1: -11, a2: 85, e2: 90, l1: -5, k1: -170, f1: -150 })] });
  def('chest_open', { g: 'cool', n: { fa: 'باز کردن سینه', en: 'Chest opener' }, m: { fa: 'سینه و جلوی شانه', en: 'Chest & front shoulders' },
    cue: { fa: '۵ نفس عمیق؛ سینه را جلو ببرید', en: '5 deep breaths; open the chest' },
    tips: { fa: ['دست‌ها را پشت کمر قفل کنید', 'گردن را زیاد عقب نبرید'], en: ['Clasp hands behind your back', 'Don’t overextend the neck'] },
    hl: ['chest', 'sho'], an: 'n1', d: 7000,
    f: [S({ a: 3, e: 5 }), S({ t: -6, h: -12, a: -40, e: -35 }), S({ t: -6, h: -12, a: -40, e: -35 }), S({ t: -6, h: -12, a: -40, e: -35 })] });
  def('child', { g: 'cool', n: { fa: 'حالت کودک', en: 'Child’s pose' }, m: { fa: 'کمر، باسن و شانه', en: 'Back, hips & shoulders' },
    cue: { fa: 'با هر بازدم کمی بیشتر رها شوید', en: 'Relax a little more with each exhale' },
    tips: { fa: ['روی پاشنه‌ها بنشینید', 'دست‌ها جلو روی زمین'], en: ['Sit back on your heels', 'Arms reach forward on the floor'] },
    hl: ['back', 'glute'], an: 'k1', ay: 6, ax: 78, d: 5000,
    f: [S({ t: 108, h: -20, a: 82, e: 88, l: 60, k: -90, f: -90 }), S({ t: 104, h: -18, a: 80, e: 87, l: 60, k: -90, f: -90 })] });

  /* ---------- core ---------- */
  def('crunch', { g: 'core', n: { fa: 'کرانچ', en: 'Crunch' }, m: { fa: 'شکم', en: 'Abs' },
    cue: { fa: 'سر و شانه‌ها را کمی از زمین بلند کنید', en: 'Lift shoulders slightly off the floor' },
    tips: { fa: ['کمر روی زمین بماند', 'با شکم بالا بیایید، نه با گردن'], en: ['Keep lower back down', 'Curl with the abs, not the neck'] },
    hl: ['abs'], an: 'hip', ay: 12, ax: 100, d: 2400,
    f: [S({ t: -88, a: 60, e: 110, l: 115, k: 170 }), S({ t: -40, a: 60, e: 110, l: 115, k: 170 })] });
  def('leg_raise', { g: 'core', n: { fa: 'بالا بردن پا', en: 'Leg raises' }, m: { fa: 'شکم پایین', en: 'Lower abs' },
    cue: { fa: 'پاها صاف و کمر به زمین چسبیده', en: 'Straight legs, lower back pressed down' },
    tips: { fa: ['پاها را آهسته پایین ببرید', 'اگر کمرتان بلند شد، پاها را کمتر بالا ببرید'], en: ['Lower the legs slowly', 'If your back lifts, raise the legs less'] },
    hl: ['abs', 'th'], an: 'hip', ay: 12, ax: 100, d: 3000,
    f: [S({ t: -88, a: 100, e: 100, l: 88, k: 88 }), S({ t: -88, a: 100, e: 100, l: 12, k: 12 })] });
  def('plank', { g: 'core', n: { fa: 'پلانک ساعد', en: 'Forearm plank' }, m: { fa: 'شکم، کمر و شانه', en: 'Abs, back & shoulders' },
    cue: { fa: 'بدن از سر تا پاشنه یک خط صاف', en: 'Head to heels in one straight line' },
    tips: { fa: ['آرنج‌ها زیر شانه‌ها', 'باسن نه بالا برود نه پایین بیفتد'], en: ['Elbows under shoulders', 'Hips level, neither high nor sagging'] },
    hl: ['abs', 'sho'], an: 'o1', ax: 24, d: 4000,
    f: [S({ t: 82, a: 0, e: 90, l: -82, k: -82, f: 8 }), S({ t: 81, a: 1, e: 90, l: -81, k: -81, f: 9 })] });
  def('mountain', { g: 'core', n: { fa: 'کوهنورد', en: 'Mountain climbers' }, m: { fa: 'شکم، ران و قلب', en: 'Abs, thighs & cardio' },
    cue: { fa: 'زانوها را یکی‌یکی به سمت سینه ببرید', en: 'Drive the knees to the chest one by one' },
    tips: { fa: ['دست‌ها زیر شانه‌ها بمانند', 'لگن پایین نرود'], en: ['Hands stay under shoulders', 'Keep hips from dropping'] },
    hl: ['abs', 'th'], an: 'o1', ax: 24, d: 1300,
    f: [S({ t: 78, a: 0, e: 0, l: -80, k: -80 }), S({ t: 78, a: 0, e: 0, l1: 55, k1: -40, l2: -80, k2: -80 })] });

  /* ---------- chest & arms ---------- */
  def('pushup', { g: 'chest', n: { fa: 'شنا (کامل)', en: 'Push-up' }, m: { fa: 'سینه، پشت‌بازو و شانه', en: 'Chest, triceps & shoulders' },
    cue: { fa: 'بدن صاف و سینه تا نزدیک زمین', en: 'Straight body, chest close to the floor' },
    tips: { fa: ['آرنج‌ها حدود ۴۵ درجه از بدن', 'اگر سخت است، روی زانو انجام دهید'], en: ['Elbows about 45° from the body', 'Too hard? Do knee push-ups'] },
    hl: ['chest', 'ua', 'sho'], an: 'o1', ax: 24, d: 2800,
    f: [S({ t: 69, a: 0, e: 0, l: -69, k: -69, f: 21 }), S({ t: 82, a: -73, e: 42, l: -82, k: -82, f: 8 })] });
  def('pushup_knee', { g: 'chest', n: { fa: 'شنا روی زانو', en: 'Knee push-up' }, m: { fa: 'سینه و پشت‌بازو', en: 'Chest & triceps' },
    cue: { fa: 'از سر تا زانو یک خط صاف', en: 'Straight line from head to knees' },
    tips: { fa: ['زانوها روی زمین', 'وقتی آسان شد، روی پنجه‌ها'], en: ['Knees on the floor', 'Progress to toes when it feels easy'] },
    hl: ['chest', 'ua'], an: 'k1', ay: 6, ax: 46, d: 2800,
    f: [S({ t: 54, a: 0, e: 0, l: -54, k: -115, f: -125 }), S({ t: 78, a: -93, e: 31, l: -78, k: -115, f: -125 })] });
  def('curl', { g: 'chest', n: { fa: 'جلوبازو با دمبل', en: 'Dumbbell curl' }, m: { fa: 'جلوبازو', en: 'Biceps' },
    cue: { fa: 'آرنج‌ها کنار بدن ثابت', en: 'Elbows fixed at your sides' },
    tips: { fa: ['۳ ثانیه پایین بیاورید', 'بدن را تاب ندهید'], en: ['Lower over 3 seconds', 'Don’t swing your torso'] },
    hl: ['ua', 'fa'], an: 'n1', db: 'c', d: 2600,
    f: [S({ a: 2, e: 5 }), S({ a: -6, e: 155 })] });
  def('triceps', { g: 'chest', n: { fa: 'پشت‌بازو بالای سر', en: 'Overhead triceps' }, m: { fa: 'پشت‌بازو', en: 'Triceps' },
    cue: { fa: 'آرنج‌ها نزدیک سر', en: 'Elbows close to your head' },
    tips: { fa: ['فقط آرنج خم شود', 'شکم سفت بماند'], en: ['Only the elbows bend', 'Brace your abs'] },
    hl: ['ua'], an: 'n1', db: 'h', d: 2600,
    f: [S({ a: 175, e: 175 }), S({ a: 175, e: -15 })] });

  /* ---------- shoulders & back ---------- */
  def('lat', { g: 'back', n: { fa: 'نشر از جانب', en: 'Lateral raise' }, m: { fa: 'سرشانه', en: 'Side delts' },
    cue: { fa: 'تا ارتفاع شانه، نه بالاتر', en: 'Up to shoulder height, not above' },
    tips: { fa: ['آرنج‌ها کمی خم', 'شانه‌ها را به سمت گوش بالا نکشید'], en: ['Slight elbow bend', 'Don’t shrug toward the ears'] },
    hl: ['sho'], fr: 1, db: 'c', d: 2800,
    f: [F({ a: 10, e: 14, l: 4, k: 4 }), F({ a: 85, e: 92, l: 4, k: 4 })] });
  def('front', { g: 'back', n: { fa: 'نشر از جلو', en: 'Front raise' }, m: { fa: 'جلوی شانه', en: 'Front delts' },
    cue: { fa: 'دمبل را تا ارتفاع چشم بالا ببرید', en: 'Lift the dumbbells to eye level' },
    tips: { fa: ['کمر صاف بماند', 'حرکت را کنترل‌شده پایین بیاورید'], en: ['Keep your back straight', 'Control the way down'] },
    hl: ['sho', 'ua'], an: 'n1', db: 'h', d: 2600,
    f: [S({ a: 5, e: 5 }), S({ a: 88, e: 88 })] });
  def('press', { g: 'back', n: { fa: 'پرس سرشانه', en: 'Shoulder press' }, m: { fa: 'شانه و پشت‌بازو', en: 'Shoulders & triceps' },
    cue: { fa: 'دمبل‌ها را بالای سر ببرید؛ آرنج قفل نشود', en: 'Press overhead; don’t lock the elbows' },
    tips: { fa: ['دمبل‌ها کنار گوش', 'شکم سفت؛ کمر قوس نگیرد'], en: ['Dumbbells beside the ears', 'Brace abs; no arched back'] },
    hl: ['sho', 'ua'], fr: 1, db: 'h', d: 2800,
    f: [F({ a: 90, e: 180, l: 5, k: 5 }), F({ a: 165, e: 172, l: 5, k: 5 })] });
  def('row', { g: 'back', n: { fa: 'پارو با دمبل (خم)', en: 'Bent-over row' }, m: { fa: 'پشت و جلوبازو', en: 'Back & biceps' },
    cue: { fa: 'آرنج‌ها را به سمت لگن بکشید', en: 'Pull the elbows toward the hips' },
    tips: { fa: ['کمر صاف و زانوها کمی خم', 'در بالا کتف‌ها را به هم نزدیک کنید'], en: ['Flat back, slight knee bend', 'Squeeze shoulder blades at the top'] },
    hl: ['back', 'ua'], an: 'n1', ax: 88, db: 'h', d: 2800,
    f: [S({ t: 55, h: -10, a: 0, e: 0, l: 30 }), S({ t: 55, h: -10, a: -100, e: -5, l: 30 })] });
  def('superman', { g: 'back', n: { fa: 'سوپرمن', en: 'Superman' }, m: { fa: 'کمر و باسن', en: 'Lower back & glutes' },
    cue: { fa: 'دست و پا را با هم از زمین بلند کنید', en: 'Lift arms and legs off the floor together' },
    tips: { fa: ['گردن در امتداد کمر', 'یک ثانیه بالا نگه دارید'], en: ['Neck in line with the spine', 'Hold the top for one second'] },
    hl: ['back', 'glute'], an: 'hip', ay: 12, ax: 100, d: 3000,
    f: [S({ t: 90, a: 90, e: 90, l: -90, k: -90 }), S({ t: 76, h: -10, a: 145, e: 150, l: -118, k: -118 })] });

  /* ---------- legs & glutes ---------- */
  def('goblet', { g: 'legs', n: { fa: 'اسکوات گابلت', en: 'Goblet squat' }, m: { fa: 'ران، باسن و شکم', en: 'Thighs, glutes & abs' },
    cue: { fa: 'دمبل را عمودی جلوی سینه نگه دارید', en: 'Hold the dumbbell upright at the chest' },
    tips: { fa: ['تا جایی پایین بروید که ران موازی زمین شود', 'آرنج‌ها بین زانوها'], en: ['Go down until thighs are parallel', 'Elbows between the knees'] },
    hl: ['th', 'glute', 'abs'], an: 'n1', db: 'g', d: 3200,
    f: [S({ a: 20, e: 160 }), S({ t: 35, a: 55, e: 195, l: 80, k: -25 })] });
  def('lunge', { g: 'legs', n: { fa: 'لانج معکوس', en: 'Reverse lunge' }, m: { fa: 'ران، باسن و تعادل', en: 'Thighs, glutes & balance' },
    cue: { fa: 'یک قدم به عقب؛ زانوی جلو بالای مچ پا', en: 'Step back; front knee over the ankle' },
    tips: { fa: ['زانوی عقب نزدیک زمین', 'با پاشنهٔ پای جلو برگردید'], en: ['Back knee drops near the floor', 'Push through the front heel'] },
    hl: ['th', 'glute'], an: 'n1', ax: 122, db: 'h', d: 3200,
    f: [S({ a: 0, e: 0 }), S({ t: 5, a: 3, e: 3, l1: 80, k1: 0, l2: -20, k2: -82, f2: 55 })] });
  def('rdl', { g: 'legs', n: { fa: 'ددلیفت رومانیایی', en: 'Romanian deadlift' }, m: { fa: 'پشت ران، باسن و کمر', en: 'Hamstrings, glutes & lower back' },
    cue: { fa: 'باسن را به عقب هل دهید؛ کمر صاف', en: 'Push the hips back; keep the back flat' },
    tips: { fa: ['دمبل‌ها نزدیک پاها پایین بروند', 'تا کمی پایین‌تر از زانو'], en: ['Dumbbells slide close to the legs', 'Lower to just below the knees'] },
    hl: ['th', 'glute', 'back'], an: 'n1', ax: 86, db: 'h', d: 3600,
    f: [S({ a: 8, e: 8, l: 5, k: -2 }), S({ t: 65, h: -15, a: -15, e: -15, l: 45, k: -8 })] });
  def('bridge', { g: 'legs', n: { fa: 'پل باسن', en: 'Glute bridge' }, m: { fa: 'باسن، پشت ران و کمر', en: 'Glutes, hamstrings & lower back' },
    cue: { fa: 'در بالا یک ثانیه نگه دارید', en: 'Hold the top for one second' },
    tips: { fa: ['پاشنه‌ها نزدیک باسن', 'شانه، لگن و زانو در یک خط'], en: ['Heels close to the glutes', 'Shoulders, hips and knees in one line'] },
    hl: ['glute', 'th'], an: 'n1', ax: 150, d: 3000,
    f: [S({ t: -90, a: 90, e: 90, l: 125, k: 47 }), S({ t: -106, h: 16, a: 90, e: 90, l: 106, k: 40 })] });
  def('wall_sit', { g: 'legs', n: { fa: 'نشستن به دیوار', en: 'Wall sit' }, m: { fa: 'ران و باسن', en: 'Thighs & glutes' },
    cue: { fa: 'پشت صاف، ران موازی زمین؛ نگه دارید', en: 'Back straight, thighs parallel; hold' },
    tips: { fa: ['زانوها بالای پنجه‌ها', 'آرام نفس بکشید'], en: ['Knees over toes', 'Breathe steadily'] },
    hl: ['th', 'glute'], an: 'n1', ax: 100, d: 4000,
    f: [S({ t: 0, a: 10, e: 20, l: 88, k: 0 })] });

  /* ---------- full body ---------- */
  def('thruster', { g: 'full', n: { fa: 'تراستر (اسکوات + پرس)', en: 'Thruster' }, m: { fa: 'کل بدن', en: 'Full body' },
    cue: { fa: 'از اسکوات بلند شوید و دمبل‌ها را بالا بفرستید', en: 'Stand from the squat and press overhead' },
    tips: { fa: ['شروع با دمبل‌ها نزدیک شانه', 'هنگام ایستادن بازدم'], en: ['Start with dumbbells at the shoulders', 'Exhale as you stand'] },
    hl: ['th', 'glute', 'sho'], an: 'n1', db: 'h', d: 3600,
    f: [S({ t: 30, a: 100, e: 120, l: 80, k: -25 }), S({ t: 0, a: 175, e: 175, l: 2, k: 2 })] });

  /* ---------- boxing (demo poses) ---------- */
  const GUARD = { t: 10, a1: 110, e1: 140, a2: 115, e2: 150, l1: 20, k1: 5, l2: -15, k2: -10 };
  def('stance', { g: 'box', n: { fa: 'گارد و ایستادن', en: 'Stance & guard' }, m: { fa: 'شانه‌ها و پاها', en: 'Shoulders & legs' },
    cue: { fa: 'دست‌ها جلوی صورت، چانه پایین', en: 'Hands up, chin tucked' },
    tips: { fa: ['پاها به اندازهٔ شانه', 'پای جلو کمی جلوتر'], en: ['Feet shoulder-width', 'Lead foot slightly forward'] },
    hl: ['sho', 'ua'], an: 'n1', d: 2500, f: [S(GUARD)] });
  def('footwork', { g: 'box', n: { fa: 'حرکت پا', en: 'Footwork' }, m: { fa: 'ران و ساق', en: 'Legs' },
    cue: { fa: 'روی پنجه‌ها جابه‌جا شوید؛ پاها روی هم نیایند', en: 'Move on the balls of the feet; never cross the legs' },
    tips: { fa: ['پاها هرگز روی هم نیایند', 'بعد از هر ضربه به گارد برگردید'], en: ['Never cross your feet', 'Return to guard after every punch'] },
    hl: ['th'], an: 'n1', d: 1400,
    f: [S({ ...GUARD, l1: 25, k1: 5, l2: -20, k2: -5 }), S({ ...GUARD, l1: -20, k1: -5, l2: 25, k2: 5 })] });
  def('jab', { g: 'box', n: { fa: 'جب (مشت یک)', en: 'Jab (1)' }, m: { fa: 'بازوی جلو و شانه', en: 'Lead arm & shoulder' },
    cue: { fa: 'مشت جلو مستقیم و سریع؛ برگشت فوری', en: 'Straight, fast lead punch; snap back' },
    tips: { fa: ['از گارد مستقیم بزنید', 'چرخش کوچک شانه در لحظهٔ ضربه'], en: ['Punch straight from the guard', 'Small shoulder rotation at impact'] },
    hl: ['ua', 'sho'], an: 'n1', d: 1600,
    f: [S(GUARD), S({ ...GUARD, t: 12, a1: 92, e1: 92 })] });
  def('cross', { g: 'box', n: { fa: 'کراس (مشت دو)', en: 'Cross (2)' }, m: { fa: 'بازوی عقب، باسن و شانه', en: 'Rear arm, hips & shoulder' },
    cue: { fa: 'باسن و شانه را بچرخانید؛ پاشنهٔ عقب بچرخد', en: 'Rotate hips and shoulder; the rear heel pivots' },
    tips: { fa: ['مشت عقب از کنار چانه', 'قدرت از پاها شروع شود'], en: ['Rear hand travels from the chin', 'Power starts from the legs'] },
    hl: ['chest', 'ua', 'sho'], an: 'n1', d: 1600,
    f: [S(GUARD), S({ ...GUARD, t: 18, a1: 118, e1: 150, a2: 92, e2: 92 })] });
  def('hook', { g: 'box', n: { fa: 'هوک (سه و چهار)', en: 'Hook (3 & 4)' }, m: { fa: 'شانه، بازو و پهلو', en: 'Shoulder, arm & obliques' },
    cue: { fa: 'آرنج تقریباً ۹۰ درجه؛ چرخش از پا تا مشت', en: 'Elbow about 90°; rotate from the legs' },
    tips: { fa: ['مشت از کنار سر حرکت کند', 'آرنج همیشه بالاتر از مشت'], en: ['Fist travels around the head', 'Keep the elbow higher than the fist'] },
    hl: ['sho', 'ua', 'abs'], fr: 1, d: 1800,
    f: [F({ a: 120, e: 150 }), F({ a: 90, e: 0 })] });
  def('upper', { g: 'box', n: { fa: 'آپرکات (پنج و شش)', en: 'Uppercut (5 & 6)' }, m: { fa: 'بازو، شانه و پاها', en: 'Arm, shoulder & legs' },
    cue: { fa: 'از زانوها بالا بیایید؛ مشت از زیر بالا برود', en: 'Rise from the knees; the fist travels up' },
    tips: { fa: ['مشت از زیر چانهٔ حریف', 'هنگام بالا آمدن کمی زانو خم'], en: ['Path under the opponent’s chin', 'Slight knee bend while rising'] },
    hl: ['ua', 'sho'], an: 'n1', d: 1800,
    f: [S(GUARD), S({ ...GUARD, t: 12, a1: 40, e1: 170 })] });
  def('slip', { g: 'box', n: { fa: 'دفاع: سرخوردن', en: 'Defence: slip' }, m: { fa: 'تعادل، شکم و پاها', en: 'Balance, abs & legs' },
    cue: { fa: 'سر را از خط مشت خارج کنید و برگردید', en: 'Move the head off the line and return' },
    tips: { fa: ['زانوها کمی خم', 'بعد از سرخوردن به گارد برگردید'], en: ['Knees slightly bent', 'Return to guard after the slip'] },
    hl: ['th', 'abs'], fr: 1, d: 1500,
    f: [F({ a: 120, e: 150, l: 5, k: 5 }), F({ a: 120, e: 150, l: 25, k: -25 })] });
  def('duck', { g: 'box', n: { fa: 'دفاع: خم شدن (داک)', en: 'Defence: duck' }, m: { fa: 'ران، کمر و شکم', en: 'Thighs, back & abs' },
    cue: { fa: 'زانوها را خم کنید و سر را زیر مشت ببرید', en: 'Bend the knees and drop the head under the punch' },
    tips: { fa: ['پشت صاف بماند', 'بعد از خم شدن به گارد برگردید'], en: ['Keep the back straight', 'Come back up into the guard'] },
    hl: ['back', 'th'], an: 'n1', d: 1800,
    f: [S(GUARD), S({ t: 38, a1: 120, e1: 150, a2: 120, e2: 150, l1: 50, k1: 5, l2: -20, k2: -5 })] });
  def('combo', { g: 'box', n: { fa: 'سایه‌بازی ترکیبی', en: 'Shadowboxing combo' }, m: { fa: 'کل بدن', en: 'Full body' },
    cue: { fa: 'جب – کراس – جب – کراس با حرکت پا', en: 'Jab – cross – jab – cross with footwork' },
    tips: { fa: ['ترکیب را آرام شروع کنید', 'ریتم را ثابت نگه دارید'], en: ['Start the combo slowly', 'Keep a steady rhythm'] },
    hl: ['ua', 'sho', 'chest'], an: 'n1', d: 3600,
    f: [S(GUARD), S({ ...GUARD, t: 12, a1: 92, e1: 92 }), S({ ...GUARD, t: 18, a1: 118, e1: 150, a2: 92, e2: 92 }), S(GUARD)] });

  /* ---------- programs ---------- */
  const PROGRAMS = [
    { id: 'warm', n: { fa: 'گرم کردن', en: 'Warm-up' }, desc: { fa: 'گرم کردن دو دقیقه‌ای قبل از هر جلسه', en: '2-minute warm-up before every session' }, ex: ['arms', 'jack', 'knees', 'squat'], sets: 1, work: 30, rest: 10 },
    { id: 'abs', n: { fa: 'شکم و مرکز بدن', en: 'Abs & core' }, desc: { fa: 'قدرت مرکز بدن و ثبات کمر', en: 'Core strength and back stability' }, ex: ['crunch', 'leg_raise', 'mountain', 'plank'], sets: 3, work: 40, rest: 20 },
    { id: 'chest', n: { fa: 'سینه و بازو', en: 'Chest & arms' }, desc: { fa: 'سینه، پشت‌بازو و جلوبازو', en: 'Chest, triceps and biceps' }, ex: ['pushup_knee', 'pushup', 'curl', 'triceps'], sets: 3, work: 40, rest: 20 },
    { id: 'back', n: { fa: 'شانه و پشت', en: 'Shoulders & back' }, desc: { fa: 'شانه‌های قوی و پشت صاف‌تر', en: 'Stronger shoulders and a straighter back' }, ex: ['lat', 'front', 'press', 'row', 'superman'], sets: 3, work: 40, rest: 20 },
    { id: 'legs', n: { fa: 'ران و باسن', en: 'Legs & glutes' }, desc: { fa: 'ران، باسن و تعادل', en: 'Thighs, glutes and balance' }, ex: ['goblet', 'lunge', 'rdl', 'bridge', 'wall_sit'], sets: 3, work: 40, rest: 20 },
    { id: 'full', n: { fa: 'چربی‌سوزی کل بدن', en: 'Full-body fat burn' }, desc: { fa: 'کالری‌سوزی بالا با حرکت‌های ترکیبی', en: 'High calorie burn with compound moves' }, ex: ['thruster', 'squat', 'jack', 'knees', 'mountain', 'plank'], sets: 3, work: 40, rest: 15 },
    { id: 'cool', n: { fa: 'کشش و سرد کردن', en: 'Cool-down & stretch' }, desc: { fa: 'کشش آرام بعد از تمرین', en: 'Gentle stretching after training' }, ex: ['hams', 'quad', 'chest_open', 'child'], sets: 1, work: 30, rest: 0 }
  ];
  const PROG = id => PROGRAMS.find(p => p.id === id);
  const blocksOf = p => p.ex.map(ex => ({ ex, sets: p.sets, work: p.work, rest: p.rest }));
  /* total seconds of work and rest; the last rest is not counted */
  const planSec = bl => bl.reduce((s, b) => s + b.sets * (b.work + b.rest), 0) - (bl.length ? bl[bl.length - 1].rest : 0);

  /* ---------- 30-day challenge ---------- */
  const TPL = [
    { n: { fa: 'بدن کامل', en: 'Full body' }, ex: ['thruster', 'squat', 'jack', 'mountain', 'plank'] },
    { n: { fa: 'شکم و ران', en: 'Core & legs' }, ex: ['goblet', 'lunge', 'bridge', 'crunch', 'leg_raise'] },
    { n: { fa: 'سینه، شانه و بازو', en: 'Upper body' }, ex: ['pushup', 'curl', 'triceps', 'lat', 'row'] },
    { n: { fa: 'ران، باسن و کشش', en: 'Legs & glutes' }, ex: ['rdl', 'wall_sit', 'knees', 'superman', 'lunge'] }
  ];
  function dayPlan(d) {
    d = Math.max(1, Math.min(30, d));
    const lvl = d <= 10 ? 1 : d <= 20 ? 2 : 3;
    const P = [{ sets: 3, work: 30, rest: 20 }, { sets: 3, work: 40, rest: 20 }, { sets: 4, work: 45, rest: 15 }][lvl - 1];
    const warm = blocksOf(PROG('warm')), cool = blocksOf(PROG('cool'));
    if (d % 7 === 0) {
      return { d, lvl, rest: true, name: { fa: 'استراحت فعال', en: 'Active recovery' }, warm: [], cool: [],
        main: PROG('cool').ex.map(ex => ({ ex, sets: 1, work: 45, rest: 0 })) };
    }
    const tpl = TPL[(d - 1) % 4];
    const exs = tpl.ex.map(id => (lvl === 1 && id === 'pushup') ? 'pushup_knee' : id);
    return { d, lvl, rest: false, name: tpl.n, warm, cool, main: exs.map(ex => Object.assign({ ex }, P)) };
  }

  /* ---------- boxing ---------- */
  const LESSONS = [
    { id: 'stance', ex: 'stance', n: { fa: 'گارد و ایستادن', en: 'Stance & guard' },
      steps: { fa: ['پاها به اندازهٔ شانه، یک پا کمی جلوتر', 'دست‌ها جلوی صورت و آرنج‌ها نزدیک بدن', 'چانه پایین و چشم روی حریف (یا آینه)'],
               en: ['Feet shoulder-width, lead foot slightly forward', 'Hands in front of the face, elbows close to the body', 'Chin down, eyes up'] } },
    { id: 'footwork', ex: 'footwork', n: { fa: 'حرکت پا', en: 'Footwork' },
      steps: { fa: ['روی پنجه‌ها حرکت کنید و پاشنه‌ها آزاد باشند', 'هرگز پاها را روی هم نیاورید', 'بعد از هر ترکیب به گارد برگردید'],
               en: ['Move on the balls of the feet, heels free', 'Never cross the feet', 'Return to guard after each combination'] } },
    { id: 'jab', ex: 'jab', n: { fa: 'جب (مشت یک)', en: 'Jab (1)' },
      steps: { fa: ['از گارد، مشت جلو را مستقیم بزنید', 'بازو را سریع و کوتاه برگردانید', 'چرخش کوچک شانه در لحظهٔ ضربه'],
               en: ['Throw the lead hand straight from the guard', 'Snap it back short and fast', 'Small shoulder rotation at impact'] } },
    { id: 'cross', ex: 'cross', n: { fa: 'کراس (مشت دو)', en: 'Cross (2)' },
      steps: { fa: ['مشت عقب از کنار چانه به جلو', 'پای عقب را بچرخانید و باسن را همراه کنید', 'بلافاصله به گارد برگردید'],
               en: ['Rear hand travels straight from the chin', 'Pivot the rear foot and turn the hips', 'Return to guard immediately'] } },
    { id: 'hook', ex: 'hook', n: { fa: 'هوک (سه و چهار)', en: 'Hook (3 & 4)' },
      steps: { fa: ['آرنج تقریباً ۹۰ درجه خم بماند', 'قدرت از چرخش پا و باسن بیاید', 'مشت از کنار سر حرکت کند، نه از بیرون'],
               en: ['Keep the elbow near 90°', 'Power comes from the feet and hips', 'The fist travels around, not wide'] } },
    { id: 'upper', ex: 'upper', n: { fa: 'آپرکات (پنج و شش)', en: 'Uppercut (5 & 6)' },
      steps: { fa: ['کمی از زانوها خم شوید', 'مشت از زیر حریف به بالا برود', 'هنگام بالا آمدن بدن را کمی جمع کنید'],
               en: ['Bend the knees slightly', 'The fist rises from under the opponent', 'Tighten the body as you rise'] } },
    { id: 'defence', ex: 'slip', n: { fa: 'دفاع: سرخوردن و خم شدن', en: 'Defence: slip & duck' },
      steps: { fa: ['سرخوردن: سر را از خط مشت خارج کنید', 'داک: زانوها را خم کنید و سر را پایین ببرید', 'هرگز بدون برگشت به گارد نمانید'],
               en: ['Slip: move the head off the punch line', 'Duck: bend the knees and drop the head', 'Never stay out of guard'] } },
    { id: 'combo', ex: 'combo', n: { fa: 'سایه‌بازی ترکیبی', en: 'Shadowboxing combo' },
      steps: { fa: ['ترکیب‌ها را آرام شروع کنید', 'بین ضربه‌ها حرکت پا داشته باشید', 'ریتم را ثابت نگه دارید و سرعت را بعد اضافه کنید'],
               en: ['Start combos slowly', 'Keep footwork between punches', 'Hold a steady rhythm; add speed later'] } }
  ];
  const COMBOS = [
    { k: '1-2', fa: 'جب – کراس', en: 'Jab – cross' },
    { k: '1-2-3', fa: 'جب – کراس – هوک چپ', en: 'Jab – cross – left hook' },
    { k: '1-2-3-2', fa: 'جب – کراس – هوک چپ – کراس', en: 'Jab – cross – left hook – cross' },
    { k: '5-3-2', fa: 'آپرکات – هوک – کراس', en: 'Uppercut – hook – cross' },
    { k: '1-1-2 + داک', fa: 'جب – جب – کراس + خم شدن', en: 'Jab – jab – cross + duck' }
  ];
  const CALLS = {
    fa: ['جب', 'کراس', 'جب، کراس', 'هوک چپ', 'هوک راست', 'جب، کراس، هوک چپ', 'آپرکات', 'دفاع: سرخوردن', 'دفاع: خم شدن', 'جب، جب، کراس', 'جب، کراس، هوک چپ، کراس'],
    en: ['Jab', 'Cross', 'Jab, cross', 'Left hook', 'Right hook', 'Jab, cross, left hook', 'Uppercut', 'Slip', 'Duck', 'Jab, jab, cross', 'Jab, cross, left hook, cross']
  };

  /* ---------- nutrition (approximate home-food plans) ---------- */
  const MEALS = {
    1500: [
      { n: { fa: 'صبحانه: دو تخم‌مرغ آب‌پز، سبزی و یک برش نان سنگک', en: 'Breakfast: 2 boiled eggs, herbs, 1 slice Sangak bread' }, k: 320 },
      { n: { fa: 'ناهار: کباب مرغ بدون پوست (۱۵۰ گرم)، سالاد شیرازی، نیم‌پرس برنج', en: 'Lunch: skinless chicken kebab (150 g), Shirazi salad, half plate rice' }, k: 560 },
      { n: { fa: 'میان‌وعده: ماست کم‌چرب (۱۵۰ گرم) و خیار', en: 'Snack: low-fat yogurt (150 g) and cucumber' }, k: 120 },
      { n: { fa: 'شام: خورش سبزی کم‌روغن با ۱۰۰ گرم مرغ و یک برش نان', en: 'Dinner: low-oil herb stew with 100 g chicken and 1 slice bread' }, k: 420 }
    ],
    1800: [
      { n: { fa: 'صبحانه: دو تخم‌مرغ با گوجه و یک برش نان سنگک', en: 'Breakfast: 2 eggs with tomato and 1 slice Sangak bread' }, k: 360 },
      { n: { fa: 'ناهار: ماهی سفید کبابی (۲۰۰ گرم)، سالاد و نیم‌پرس برنج', en: 'Lunch: grilled white fish (200 g), salad, half plate rice' }, k: 620 },
      { n: { fa: 'میان‌وعده: ماست یونانی (۲۰۰ گرم) و ۱۰ عدد گردو', en: 'Snack: Greek yogurt (200 g) and 10 walnuts' }, k: 330 },
      { n: { fa: 'شام: کوکو سبزی (دو عدد) با سالاد و نان', en: 'Dinner: 2 herb kuku with salad and bread' }, k: 470 }
    ],
    2200: [
      { n: { fa: 'صبحانه: املت سبزی (دو تخم‌مرغ)، دو برش نان و پنیر کم‌چرب', en: 'Breakfast: herb omelette (2 eggs), 2 slices bread, low-fat cheese' }, k: 480 },
      { n: { fa: 'ناهار: جوجه کباب (۲۵۰ گرم)، سالاد شیرازی و یک‌پرس برنج', en: 'Lunch: chicken kebab (250 g), Shirazi salad, full plate rice' }, k: 820 },
      { n: { fa: 'میان‌وعده: ماست، میوه و ۱۵ عدد بادام', en: 'Snack: yogurt, fruit and 15 almonds' }, k: 340 },
      { n: { fa: 'شام: خورش قیمه بدون سرخ‌کردن با ۱۵۰ گرم گوشت و نان', en: 'Dinner: lean qeymeh stew (not fried) with 150 g meat and bread' }, k: 620 }
    ]
  };

  const api = { GROUPS, EX, PROGRAMS, PROG, blocksOf, planSec, TPL, dayPlan, LESSONS, COMBOS, CALLS, MEALS };
  window.HF = api;
})();
