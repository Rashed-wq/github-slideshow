/* Home Fit · app logic: navigation, sessions, boxing rounds, nutrition and progress. */
(function () {
  'use strict';
  const HF = window.HF, Fig = window.Figure;
  const { EX, PROGRAMS, LESSONS, COMBOS, CALLS, MEALS, GROUPS, blocksOf, planSec, dayPlan } = HF;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const KEY = 'homefit.v1';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clone = o => JSON.parse(JSON.stringify(o));
  const DEF = {
    lang: 'fa', sound: true, voice: true, day: 1,
    bx: { rounds: 3, roundSec: 180, restSec: 60, callouts: true },
    profile: { sex: 'm', age: 28, h: 175, w: 75, act: '1.55', goal: 'lose' },
    done: {}, water: {}, meals: {}, log: []
  };
  function load() { try { return Object.assign(clone(DEF), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return clone(DEF); } }
  let ST = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { /* storage unavailable */ } };

  /* ---------- strings ---------- */
  const UI = {
    fa: {
      tagline: 'تمرین خانگی، بدون باشگاه', home: 'خانه', programs: 'برنامه‌ها', challenge: 'چالش ۳۰ روزه', boxing: 'آکادمی بوکس', nutrition: 'تغذیه', progress: 'پیشرفت',
      s_home: 'خانه', s_programs: 'برنامه', s_challenge: '۳۰ روز', s_boxing: 'بوکس', s_nutrition: 'تغذیه', s_progress: 'پیشرفت',
      lang: 'English', soundOn: 'صدا: روشن', soundOff: 'صدا: خاموش',
      start: 'شروع', startToday: 'شروع تمرین امروز', pause: 'توقف', resume: 'ادامه', skip: 'حرکت بعدی', exit: 'خروج', close: 'بستن',
      reps: 'تکرار', set: 'مجموعه', of: 'از', sec: 'ثانیه', min: 'دقیقه', kcal: 'کیلوکالری', prep: 'آماده شوید', work: 'اجرا', rest: 'استراحت', next: 'بعدی',
      completed: 'انجام شد', doneTitle: 'آفرین! تمرین کامل شد', doneSub: 'این جلسه در پیشرفت شما ثبت شد',
      today: 'امروز', day: 'روز', hello: 'امروز برای تمرین آماده‌اید؟', streak: 'روز پیاپی', sessions: 'جلسه', minutes: 'دقیقه تمرین', water: 'آب امروز (لیوان)',
      todayPlan: 'برنامهٔ امروز', viewPlan: 'دیدن برنامهٔ ۳۰ روز', boxQuick: 'تایمر راند و سایه‌بازی', boxSub: 'از گارد تا سایه‌بازی ترکیبی', nutrQuick: 'کالری، ماکرو و آب', tilesHint: 'محاسبهٔ کالری و برنامهٔ غذایی ایرانی',
      progPrograms: 'برنامه‌های هدفمند', library: 'کتابخانهٔ حرکت‌ها', all: 'همه', details: 'جزئیات', startProg: 'شروع این برنامه', exCount: 'حرکت', suggested: 'پیشنهاد',
      challengeNote: 'سه مرحله با افزایش تدریجی شدت. روزهای ۷، ۱۴، ۲۱ و ۲۸ استراحت فعال است.',
      phase1: 'مرحلهٔ ۱: روز ۱ تا ۱۰', phase2: 'مرحلهٔ ۲: روز ۱۱ تا ۲۰', phase3: 'مرحلهٔ ۳: روز ۲۱ تا ۳۰', restDay: 'استراحت فعال', recover: 'پیاده‌روی ۲۰ دقیقه و کشش سبک امروز کافی است.',
      boxSub2: 'هر حرکت با تصویر سه‌بعدی و نکته‌های اصلی', keyPoints: 'نکته‌ها', practice: 'تمرین سایه‌بازی با تایمر', roundTimer: 'تایمر راند',
      rounds: 'تعداد راند', roundLen: 'مدت هر راند', restLen: 'استراحت بین راندها', callouts: 'فرمان صوتی', round: 'راند', ofRounds: 'از', resting: 'استراحت', boxDone: 'پایان تمرین',
      startRounds: 'شروع راندها', reset: 'بازنشانی', combos: 'ترکیب‌های ضربه', comboNote: 'عدد هر مشت: ۱ جب، ۲ کراس، ۳ هوک چپ، ۴ هوک راست، ۵ آپرکات چپ، ۶ آپرکات راست',
      nutrProfile: 'مشخصات شما', sex: 'جنسیت', male: 'مرد', female: 'زن', age: 'سن (سال)', height: 'قد (سانتی‌متر)', weight: 'وزن (کیلوگرم)', activity: 'سطح فعالیت',
      act1: 'کم‌تحرک (کار نشسته)', act2: 'کمی فعال (۱ تا ۳ روز در هفته)', act3: 'فعال (۳ تا ۵ روز در هفته)', act4: 'خیلی فعال (۶ تا ۷ روز در هفته)',
      goal: 'هدف', lose: 'کاهش چربی', keep: 'حفظ وزن', gain: 'افزایش عضله',
      bmr: 'متابولیسم پایه', tdee: 'کل مصرف روزانه', target: 'هدف کالری روزانه', protein: 'پروتئین', carbs: 'کربوهیدرات', fat: 'چربی',
      waterGoal: 'هدف آب روزانه', liters: 'لیتر', glass: 'لیوان (۲۵۰ میلی‌لیتر)', mealPlan: 'برنامهٔ غذایی پیشنهادی', approx: 'مقادیر تقریبی است. اگر بیماری یا بارداری دارید، پیش از تغییر رژیم با داکتر یا متخصص تغذیه مشورت کنید.',
      mealLog: 'ثبت غذای امروز', food: 'نام غذا', kcalIn: 'کیلوکالری', protIn: 'پروتئین (گرم)', add: 'افزودن', total: 'مجموع امروز', left: 'باقی‌مانده', remove: 'حذف',
      resetAll: 'پاک کردن همهٔ پیشرفت', resetAsk: 'همهٔ پیشرفت، جلسه‌ها و یادداشت‌های غذا پاک شود؟', recent: 'جلسه‌های اخیر', noLog: 'هنوز جلسه‌ای ثبت نشده است.',
      installTitle: 'نصب روی ویندوز، آیفون و اندروید', installTxt: 'ویندوز: در Edge یا Chrome از منوی ⋯ گزینهٔ «Install app» را بزنید. اندروید: منوی ⋮ و «Install app». آیفون: در Safari دکمهٔ اشتراک‌گذاری و «Add to Home Screen».',
      muscles: 'عضله‌های درگیر', tips: 'نکته‌ها', runSingle: 'تمرین این حرکت', noVoice: 'صدای فارسی روی این دستگاه نیست؛ فرمان‌ها روی صفحه نشان داده می‌شوند.',
      tiles: 'روی هر روز بزنید تا برنامه‌اش را ببینید.', glassesLabel: 'لیوان', challengeDone: 'روز تکمیل‌شده', sessionLabel: 'جلسه‌ها', ok: 'ثبت شد', installApp: 'نصب برنامه'
    },
    en: {
      tagline: 'Home training, no gym', home: 'Home', programs: 'Programs', challenge: '30-day challenge', boxing: 'Boxing academy', nutrition: 'Nutrition', progress: 'Progress',
      s_home: 'Home', s_programs: 'Plans', s_challenge: '30 days', s_boxing: 'Boxing', s_nutrition: 'Food', s_progress: 'Progress',
      lang: 'فارسی', soundOn: 'Sound: on', soundOff: 'Sound: off',
      start: 'Start', startToday: 'Start today’s workout', pause: 'Pause', resume: 'Resume', skip: 'Next move', exit: 'Exit', close: 'Close',
      reps: 'Reps', set: 'Set', of: 'of', sec: 'sec', min: 'min', kcal: 'kcal', prep: 'Get ready', work: 'Work', rest: 'Rest', next: 'Next',
      completed: 'Completed', doneTitle: 'Well done! Session complete', doneSub: 'Logged to your progress',
      today: 'Today', day: 'Day', hello: 'Ready to train today?', streak: 'day streak', sessions: 'sessions', minutes: 'training min', water: 'Water today (glasses)',
      todayPlan: 'Today’s plan', viewPlan: 'See the 30-day plan', boxQuick: 'Round timer & shadowboxing', boxSub: 'From guard to combinations', nutrQuick: 'Calories, macros & water', tilesHint: 'Calorie calculator and home-food meal plan',
      progPrograms: 'Targeted programs', library: 'Exercise library', all: 'All', details: 'Details', startProg: 'Start this program', exCount: 'exercises', suggested: 'Suggested',
      challengeNote: 'Three phases with gradual progression. Days 7, 14, 21 and 28 are active recovery.',
      phase1: 'Phase 1: days 1–10', phase2: 'Phase 2: days 11–20', phase3: 'Phase 3: days 21–30', restDay: 'Active recovery', recover: 'A 20-minute walk and light stretching is enough today.',
      boxSub2: 'Each move with a 3D model and key points', keyPoints: 'Key points', practice: 'Shadowboxing with the timer', roundTimer: 'Round timer',
      rounds: 'Rounds', roundLen: 'Round length', restLen: 'Rest between rounds', callouts: 'Voice callouts', round: 'Round', ofRounds: 'of', resting: 'Rest', boxDone: 'Session over',
      startRounds: 'Start rounds', reset: 'Reset', combos: 'Punch combinations', comboNote: 'Punch numbers: 1 jab, 2 cross, 3 left hook, 4 right hook, 5 left uppercut, 6 right uppercut',
      nutrProfile: 'Your profile', sex: 'Sex', male: 'Male', female: 'Female', age: 'Age (years)', height: 'Height (cm)', weight: 'Weight (kg)', activity: 'Activity level',
      act1: 'Sedentary (desk job)', act2: 'Lightly active (1–3 days/week)', act3: 'Active (3–5 days/week)', act4: 'Very active (6–7 days/week)',
      goal: 'Goal', lose: 'Fat loss', keep: 'Maintain', gain: 'Muscle gain',
      bmr: 'BMR', tdee: 'TDEE', target: 'Daily calorie target', protein: 'Protein', carbs: 'Carbs', fat: 'Fat',
      waterGoal: 'Daily water goal', liters: 'L', glass: 'glass (250 ml)', mealPlan: 'Suggested meal plan', approx: 'Approximate values. If you have a medical condition or are pregnant, consult a doctor or dietitian before changing your diet.',
      mealLog: 'Today’s food log', food: 'Food', kcalIn: 'kcal', protIn: 'Protein (g)', add: 'Add', total: 'Total today', left: 'Left', remove: 'Remove',
      resetAll: 'Reset all progress', resetAsk: 'Erase all progress, sessions and food logs?', recent: 'Recent sessions', noLog: 'No sessions logged yet.',
      installTitle: 'Install on Windows, iPhone and Android', installTxt: 'Windows: in Edge or Chrome, open the ⋯ menu and choose “Install app”. Android: ⋮ menu, then “Install app”. iPhone: Safari, Share, then “Add to Home Screen”.',
      muscles: 'Target muscles', tips: 'Tips', runSingle: 'Train this move', noVoice: 'No Persian voice on this device; callouts are shown on screen.',
      tiles: 'Tap a day to see its plan.', glassesLabel: 'glasses', challengeDone: 'days completed', sessionLabel: 'sessions', ok: 'Saved', installApp: 'Install app'
    }
  };
  const t = k => (UI[ST.lang] && UI[ST.lang][k]) || UI.en[k] || k;
  const tx = o => (o && typeof o === 'object' && !Array.isArray(o)) ? (o[ST.lang] || o.en) : o;
  const num = v => { const s = String(v); return ST.lang === 'fa' ? s.replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]) : s; };
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return num(Math.floor(s / 60)) + ':' + num(String(s % 60).padStart(2, '0')); };
  const dk = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /* ---------- 3D figures ---------- */
  let VM = null, GL = null;
  const THUMB = {};
  function initFig() {
    GL = $('#gl');
    const tv = Fig.makeViewer(document.createElement('canvas'), { keep: true });
    for (const id in EX) THUMB[id] = tv.thumb(EX[id], 160);
    VM = Fig.makeViewer(GL);
    new ResizeObserver(() => VM.fit()).observe(GL);
  }
  function parkFig() { $('#glHolder').appendChild(GL); }
  function hostFig(sel, x) {
    const el = $(sel);
    if (!el) return;
    el.appendChild(GL);
    if (x) VM.set(x);
    requestAnimationFrame(() => VM.fit());
  }
  function loop(T) {
    if (VM && VM.x && GL && !$('#glHolder').contains(GL)) VM.frame(T, RM);
    requestAnimationFrame(loop);
  }

  /* ---------- sound & voice ---------- */
  let AC = null;
  function unlock() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { /* no audio */ } }
  function beep(f = 880, d = 0.25, vol = 0.3) {
    if (!ST.sound) return;
    if (navigator.vibrate) navigator.vibrate(f > 800 ? 40 : 20);
    if (!AC) return;
    try {
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + d + 0.05);
    } catch (e) { /* ignore */ }
  }
  function bell(n = 1) { for (let i = 0; i < n; i++) setTimeout(() => beep(1046, 0.5, 0.35), i * 650); }
  function speak(text) {
    if (!ST.voice || !text || !window.speechSynthesis) return;
    try {
      const L = ST.lang === 'fa' ? 'fa' : 'en';
      const v = speechSynthesis.getVoices().find(x => x.lang.toLowerCase().startsWith(L));
      if (!v && L === 'fa') return;
      const u = new SpeechSynthesisUtterance(text);
      if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'en-US'; }
      u.rate = 1.05; speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  /* ---------- chrome & navigation ---------- */
  let CUR = 'home', SELDAY = null, SELLESSON = 'stance', SELGROUP = 'all', RUN = null;
  let BXR = { phase: 'idle', round: 1, left: 0, paused: false, acc: 0, next: 3, call: '' };
  function applyChrome() {
    $$('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
    $('#langBtn').textContent = t('lang');
    $('#soundBtn').textContent = ST.sound ? t('soundOn') : t('soundOff');
    document.documentElement.lang = ST.lang;
    document.documentElement.dir = ST.lang === 'fa' ? 'rtl' : 'ltr';
    document.title = ST.lang === 'fa' ? 'Home Fit · تمرین خانگی' : 'Home Fit · Home training';
    $$('[data-nav]').forEach(b => b.classList.toggle('on', b.dataset.nav === CUR));
  }
  function go(v) {
    CUR = v;
    $$('.view').forEach(x => x.classList.toggle('on', x.id === 'v-' + v));
    window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
    render();
  }
  function render() {
    if (!RUN || RUN.finished) parkFig();
    applyChrome();
    $('#pageTitle').textContent = t(CUR);
    const R = { home: renderHome, programs: renderPrograms, challenge: renderChallenge, boxing: renderBoxing, nutrition: renderNutrition, progress: renderProgress };
    (R[CUR] || renderHome)();
  }
  function setLang(l) {
    ST.lang = l; save();
    render();
    if (RUN) updRun(true);
    if (BXR.phase !== 'idle') updBox();
  }

  /* ---------- helpers for lists and stats ---------- */
  const planMin = bl => Math.round((5 + planSec(bl)) / 60);
  const progSec = p => planSec(blocksOf(p));
  const doneCount = () => Object.keys(ST.done).filter(k => k[0] === 'c' && ST.done[k]).length;
  function streak() {
    const have = new Set(ST.log.map(l => l.d)), d = new Date();
    if (!have.has(dk(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (have.has(dk(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function stats() {
    return { sessions: ST.log.length, minutes: ST.log.reduce((s, l) => s + l.min, 0), streak: streak(), water: ST.water[dk()] || 0 };
  }
  const stat = (v, l) => `<div class="card stat"><b>${num(v)}</b><span>${l}</span></div>`;
  function listRows(bl) {
    return bl.map(b => {
      const e = EX[b.ex];
      return `<button class="row-ex" data-act="ex" data-id="${b.ex}"><img src="${THUMB[b.ex]}" alt=""><span><b>${tx(e.n)}</b><small>${num(b.sets)} × ${num(b.work)} ${t('sec')} · ${t('rest')} ${num(b.rest)} ${t('sec')}</small></span></button>`;
    }).join('');
  }

  /* ---------- home ---------- */
  function renderHome() {
    const p = dayPlan(ST.day), st = stats();
    const main = p.main, first = main[0] ? EX[main[0].ex] : EX.squat;
    const pct = Math.round(doneCount() / 30 * 100);
    const minutes = planMin([...p.warm, ...p.main, ...p.cool]);
    $('#v-home').innerHTML = `
      <div class="card hero">
        <div class="hero-txt">
          <span class="kicker">${t('today')} · ${t('day')} ${num(ST.day)} / ${num(30)}</span>
          <h2 class="h-xl">${t('hello')}</h2>
          <p class="mut">${tx(p.name)} · ${num(minutes)} ${t('min')}</p>
          <div class="row">
            <button class="btn pri lg" data-act="startDay" data-id="${ST.day}">${t('startToday')}</button>
            <button class="btn" data-nav="challenge">${t('viewPlan')}</button>
          </div>
          <div class="prog-line"><div class="bar"><i style="width:${pct}%"></i></div><span>${num(pct)}%</span></div>
        </div>
        <div class="figbox" id="homeFig"><span class="tag">${tx(first.n)}</span></div>
      </div>
      <div class="stats">
        ${stat(st.streak, t('streak'))}${stat(st.sessions, t('sessions'))}${stat(st.minutes, t('minutes'))}${stat(st.water + ' / ' + glassGoal(), t('water'))}
      </div>
      <div class="grid2">
        <button class="card lift" data-nav="boxing"><span class="kicker">${t('boxing')}</span><h3 class="h-md">${t('boxQuick')}</h3><p class="mut">${t('boxSub')}</p></button>
        <button class="card lift" data-nav="nutrition"><span class="kicker">${t('nutrition')}</span><h3 class="h-md">${t('nutrQuick')}</h3><p class="mut">${t('tilesHint')}</p></button>
      </div>
      <h3 class="h-md" style="margin-top:26px">${t('todayPlan')}</h3>
      <div class="list">${listRows(main)}</div>`;
    hostFig('#homeFig', first);
  }

  /* ---------- programs ---------- */
  let libFilter = 'all';
  function renderPrograms() {
    const groups = ['all', 'core', 'chest', 'back', 'legs', 'full', 'warm', 'cool'];
    const chips = groups.map(g => `<button class="chip ${SELGROUP === g ? 'on' : ''}" data-act="group" data-id="${g}">${g === 'all' ? t('all') : tx(GROUPS[g])}</button>`).join('');
    const progs = PROGRAMS.map(p => `
      <article class="card">
        <div class="row" style="align-items:center">
          <img class="thumb" src="${THUMB[p.ex[0]]}" alt="" style="width:88px;height:88px">
          <div><h3 class="h-md">${tx(p.n)}</h3><p class="mut small">${tx(p.desc)}</p><span class="kicker">${num(p.ex.length)} ${t('exCount')} · ${num(Math.round(progSec(p) / 60))} ${t('min')}</span></div>
        </div>
        <div class="row end" style="margin-top:14px">
          <button class="btn" data-act="prog" data-id="${p.id}">${t('details')}</button>
          <button class="btn pri" data-act="startProg" data-id="${p.id}">${t('start')}</button>
        </div>
      </article>`).join('');
    const lib = Object.values(EX).filter(e => e.g !== 'box' && (SELGROUP === 'all' || e.g === SELGROUP))
      .map(e => `<button class="card lift ex" data-act="ex" data-id="${e.id}"><img class="thumb" src="${THUMB[e.id]}" alt=""><b>${tx(e.n)}</b><small class="mut">${tx(e.m)}</small></button>`).join('');
    $('#v-programs').innerHTML = `
      <h3 class="h-md">${t('progPrograms')}</h3>
      <div class="grid">${progs}</div>
      <h3 class="h-md" style="margin-top:30px">${t('library')}</h3>
      <div class="row chips">${chips}</div>
      <div class="grid lib" style="margin-top:14px">${lib}</div>`;
  }

  /* ---------- 30-day challenge ---------- */
  function renderChallenge() {
    const sel = SELDAY || ST.day, p = dayPlan(sel), n = doneCount();
    const tiles = Array.from({ length: 30 }, (_, i) => {
      const d = i + 1;
      const cls = ['day', ST.done['c' + d] ? 'done' : '', d % 7 === 0 ? 'rest' : '', d === ST.day ? 'today' : '', d === sel ? 'sel' : ''].join(' ');
      return `<button class="${cls}" data-act="day" data-id="${d}" aria-label="${t('day')} ${num(d)}">${num(d)}</button>`;
    }).join('');
    const bl = [...p.warm, ...p.main, ...p.cool];
    $('#v-challenge').innerHTML = `
      <div class="card ch-head">
        <div><p class="mut">${t('challengeNote')}</p>
          <div class="phases"><span>${t('phase1')}</span><span>${t('phase2')}</span><span>${t('phase3')}</span></div></div>
        <div class="ch-meter"><b>${num(n)} / ${num(30)}</b><span class="mut small">${t('challengeDone')}</span><div class="bar"><i style="width:${n / 30 * 100}%"></i></div></div>
      </div>
      <div class="cal" style="margin-top:18px">${tiles}</div>
      <p class="mut small">${t('tiles')}</p>
      <div class="card" style="margin-top:18px">
        <div class="row between wrap">
          <div><span class="kicker">${t('day')} ${num(sel)} · ${p.rest ? t('restDay') : tx(p.name)}</span><h3 class="h-md">${p.rest ? t('recover') : ''}</h3></div>
          <button class="btn pri lg" data-act="startDay" data-id="${sel}">${ST.done['c' + sel] ? t('start') : t('startToday')}</button>
        </div>
        <div class="list" style="margin-top:12px">${listRows(bl.length ? bl : p.main)}</div>
      </div>`;
  }

  /* ---------- boxing ---------- */
  function renderBoxing() {
    const L = LESSONS.find(x => x.id === SELLESSON) || LESSONS[0];
    const list = LESSONS.map(x => `<button class="lesson ${x.id === L.id ? 'on' : ''}" data-act="lesson" data-id="${x.id}"><img src="${THUMB[x.ex]}" alt=""><span>${tx(x.n)}</span></button>`).join('');
    const opt = (arr, cur, lab) => arr.map(v => `<option value="${v}" ${v === cur ? 'selected' : ''}>${lab(v)}</option>`).join('');
    const cfg = ST.bx;
    $('#v-boxing').innerHTML = `
      <p class="mut lead">${t('boxSub2')}</p>
      <div class="box-grid">
        <div class="card box-detail">
          <div class="figbox" id="boxFig"></div>
          <div>
            <h2 class="h-lg">${tx(L.n)}</h2>
            <ul class="steps">${tx(L.steps).map(s => `<li>${s}</li>`).join('')}</ul>
            <p class="cue">${tx(EX[L.ex].cue)}</p>
            <div class="row"><button class="btn pri" data-act="bxGo">${t('practice')}</button></div>
          </div>
        </div>
        <div class="lessons">${list}</div>
      </div>
      <div class="grid2">
        <div class="card">
          <h3 class="h-md">${t('roundTimer')}</h3>
          <div class="rt-display"><b id="bxTime">${mmss(cfg.roundSec)}</b><span id="bxPhase"></span></div>
          <div class="rt-call" id="bxCall" aria-live="polite"></div>
          <div class="row"><button class="btn pri lg" id="bxGoBtn" data-act="bxGo"></button><button class="btn" data-act="bxReset">${t('reset')}</button></div>
          <div class="cfg">
            <label>${t('rounds')}<select data-cfg="rounds">${opt([1, 2, 3, 4, 6, 8, 10, 12], cfg.rounds, num)}</select></label>
            <label>${t('roundLen')}<select data-cfg="roundSec">${opt([60, 90, 120, 180], cfg.roundSec, v => num(v / 60) + ' ' + t('min'))}</select></label>
            <label>${t('restLen')}<select data-cfg="restSec">${opt([30, 60, 90], cfg.restSec, v => num(v) + ' ' + t('sec'))}</select></label>
          </div>
          <label class="chk" style="margin-top:12px"><input type="checkbox" data-cfg="callouts" ${cfg.callouts ? 'checked' : ''}> ${t('callouts')}</label>
        </div>
        <div class="card">
          <h3 class="h-md">${t('combos')}</h3>
          <ul class="combos">${COMBOS.map(c => `<li><span>${ST.lang === 'fa' ? c.fa : c.en}</span><b>${num(c.k)}</b></li>`).join('')}</ul>
          <p class="mut small" style="margin-top:10px">${t('comboNote')}</p>
        </div>
      </div>`;
    hostFig('#boxFig', EX[L.ex]);
    updBox();
  }

  /* ---------- nutrition ---------- */
  function calc(p) {
    const w = +p.w || 70, h = +p.h || 170, a = +p.age || 30, act = +p.act || 1.2;
    const bmr = 10 * w + 6.25 * h - 5 * a + (p.sex === 'f' ? -161 : 5);
    const tdee = bmr * act;
    const adj = p.goal === 'lose' ? -500 : p.goal === 'gain' ? 300 : 0;
    const kcal = Math.max(1200, Math.round(tdee + adj));
    const prot = Math.round(w * (p.goal === 'lose' ? 2 : p.goal === 'gain' ? 1.8 : 1.6));
    const fat = Math.round(kcal * 0.25 / 9);
    const carb = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4));
    return { bmr: Math.round(bmr), tdee: Math.round(tdee), kcal, prot, fat, carb, water: Math.round(w * 35) };
  }
  const tierOf = k => k < 1700 ? 1500 : k < 2000 ? 1800 : 2200;
  const glassGoal = () => Math.ceil(calc(ST.profile).water / 250);
  function resHTML(c) {
    const tot = c.kcal || 1;
    const m = (cls, label, g, k) => `<div class="macro ${cls}"><div class="row between"><span>${label}</span><b>${num(g)} g · ${num(Math.round(k / tot * 100))}%</b></div><div class="bar"><i style="width:${Math.min(100, k / tot * 100)}%"></i></div></div>`;
    return `<span class="kicker">${t('target')}</span>
      <div class="big-num">${num(c.kcal)} <small>${t('kcal')}</small></div>
      <p class="mut">${t('bmr')}: ${num(c.bmr)} · ${t('tdee')}: ${num(c.tdee)}</p>
      ${m('p', t('protein'), c.prot, c.prot * 4)}${m('c', t('carbs'), c.carb, c.carb * 4)}${m('f', t('fat'), c.fat, c.fat * 9)}
      <p class="mut small">${t('waterGoal')}: ${num((c.water / 1000).toFixed(1))} ${t('liters')}</p>`;
  }
  function planHTML(c) {
    const tier = tierOf(c.kcal);
    return `<h3 class="h-md">${t('mealPlan')} <span class="mut small">· ${num(tier)} ${t('kcal')}</span></h3>
      <ul class="meals">${MEALS[tier].map(m => `<li><span>${tx(m.n)}</span><b>${num(m.k)}</b></li>`).join('')}</ul>
      <p class="mut small">${t('approx')}</p>`;
  }
  function refreshNutr() {
    const c = calc(ST.profile);
    const r = $('#nutRes'), pb = $('#planBox');
    if (r) r.innerHTML = resHTML(c);
    if (pb) pb.innerHTML = planHTML(c);
  }
  function renderNutrition() {
    const p = ST.profile, c = calc(p), k = dk(), log = ST.meals[k] || [];
    const tot = log.reduce((s, m) => s + m.k, 0), gl = ST.water[k] || 0, goal = glassGoal();
    const sel = (name, opts, cur) => `<select class="inp" data-p="${name}">${opts.map(([v, l]) => `<option value="${v}" ${String(cur) === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    $('#v-nutrition').innerHTML = `
      <div class="grid2 nutr" style="margin-top:0">
        <div class="card">
          <h3 class="h-md">${t('nutrProfile')}</h3>
          <div class="form">
            <label class="field">${t('sex')}${sel('sex', [['m', t('male')], ['f', t('female')]], p.sex)}</label>
            <label class="field">${t('age')}<input class="inp" type="number" inputmode="numeric" min="14" max="90" value="${p.age}" data-p="age"></label>
            <label class="field">${t('height')}<input class="inp" type="number" inputmode="numeric" min="120" max="230" value="${p.h}" data-p="h"></label>
            <label class="field">${t('weight')}<input class="inp" type="number" inputmode="decimal" min="35" max="250" value="${p.w}" data-p="w"></label>
            <label class="field full">${t('activity')}${sel('act', [['1.2', t('act1')], ['1.375', t('act2')], ['1.55', t('act3')], ['1.725', t('act4')]], p.act)}</label>
            <label class="field full">${t('goal')}${sel('goal', [['lose', t('lose')], ['keep', t('keep')], ['gain', t('gain')]], p.goal)}</label>
          </div>
        </div>
        <div class="card" id="nutRes">${resHTML(c)}</div>
      </div>
      <div class="grid2 nutr">
        <div class="card" id="planBox">${planHTML(c)}</div>
        <div class="card">
          <div class="row between"><h3 class="h-md">${t('water')}</h3><b>${num(gl)} / ${num(goal)}</b></div>
          <div class="glasses">${Array.from({ length: Math.max(goal, gl, 8) }, (_, i) => `<i class="${i < gl ? 'on' : ''}"></i>`).join('')}</div>
          <div class="row"><button class="btn" data-act="waterSub" aria-label="−">−</button><button class="btn pri" data-act="waterAdd">+ ${t('glass')}</button></div>
        </div>
      </div>
      <div class="card" style="margin-top:18px">
        <h3 class="h-md">${t('mealLog')}</h3>
        <div class="form">
          <label class="field full">${t('food')}<input class="inp" id="mName" maxlength="60"></label>
          <label class="field">${t('kcalIn')}<input class="inp" id="mKcal" type="number" inputmode="numeric" min="0"></label>
          <label class="field">${t('protIn')}<input class="inp" id="mProt" type="number" inputmode="numeric" min="0"></label>
        </div>
        <div class="row" style="margin-top:12px"><button class="btn pri" data-act="mealAdd">${t('add')}</button>
          <span class="mut">${t('total')}: <b>${num(tot)}</b> ${t('kcal')} · ${t('left')}: <b>${num(c.kcal - tot)}</b></span></div>
        <ul class="meals log" style="margin-top:12px">${log.map((m, i) => `<li><span>${esc(m.n)}</span><b>${num(m.k)} ${t('kcal')}</b><button class="x" data-act="mealDel" data-id="${i}">${t('remove')}</button></li>`).join('')}</ul>
      </div>`;
  }

  /* ---------- progress ---------- */
  function renderProgress() {
    const st = stats(), n = doneCount();
    const tiles = Array.from({ length: 30 }, (_, i) => {
      const d = i + 1;
      return `<div class="day ${ST.done['c' + d] ? 'done' : ''} ${d % 7 === 0 ? 'rest' : ''}">${num(d)}</div>`;
    }).join('');
    const recent = ST.log.slice(-12).reverse().map(l => `<li><span>${esc(l.name)}</span><small class="mut">${num(l.d)} · ${num(l.min)} ${t('min')}</small></li>`).join('') || `<li class="mut">${t('noLog')}</li>`;
    $('#v-progress').innerHTML = `
      <div class="stats" style="margin-top:0">${stat(st.sessions, t('sessions'))}${stat(st.minutes, t('minutes'))}${stat(st.streak, t('streak'))}${stat(n + ' / 30', t('challengeDone'))}</div>
      <div class="grid2" style="margin-top:0">
        <div class="card"><h3 class="h-md">${t('challenge')}</h3><div class="cal">${tiles}</div></div>
        <div class="card"><h3 class="h-md">${t('recent')}</h3><ul class="log">${recent}</ul></div>
      </div>
      <div class="card install" style="margin-top:18px"><h3 class="h-md">${t('installTitle')}</h3><p class="mut">${t('installTxt')}</p></div>
      <div class="row" style="margin-top:18px"><button class="btn danger" data-act="resetAll">${t('resetAll')}</button></div>`;
  }

  /* ---------- overlays ---------- */
  function openOv(html, fig, x) {
    const ov = $('#ov');
    ov.innerHTML = `<div class="sheet">${html}</div>`;
    ov.hidden = false;
    if (fig) hostFig(fig, x);
  }
  function closeOv() { const ov = $('#ov'); ov.hidden = true; ov.innerHTML = ''; render(); }
  function openEx(id) {
    const e = EX[id];
    openOv(`
      <div class="sheet-head">
        <div><span class="kicker">${tx(GROUPS[e.g])}</span><h2 class="h-lg">${tx(e.n)}</h2></div>
        <button class="btn ghost" data-act="close">${t('close')}</button>
      </div>
      <div class="ex-body">
        <div class="figbox" id="exFig"></div>
        <div>
          <p class="cue">${tx(e.cue)}</p>
          <h4>${t('muscles')}</h4><p>${tx(e.m)}</p>
          <h4>${t('tips')}</h4><ul class="steps">${tx(e.tips).map(s => `<li>${s}</li>`).join('')}</ul>
          <div class="row"><button class="btn pri" data-act="runEx" data-id="${id}">${t('runSingle')}</button></div>
        </div>
      </div>`, '#exFig', e);
  }
  function openProg(id) {
    const p = PROGRAMS.find(x => x.id === id);
    openOv(`
      <div class="sheet-head">
        <div><span class="kicker">${num(p.ex.length)} ${t('exCount')} · ${num(Math.round(progSec(p) / 60))} ${t('min')}</span><h2 class="h-lg">${tx(p.n)}</h2><p class="mut">${tx(p.desc)}</p></div>
        <button class="btn ghost" data-act="close">${t('close')}</button>
      </div>
      <div class="list">${p.ex.map(ex => `<button class="row-ex" data-act="ex" data-id="${ex}"><img src="${THUMB[ex]}" alt=""><span><b>${tx(EX[ex].n)}</b><small>${tx(EX[ex].m)} · ${num(p.sets)} × ${num(p.work)} ${t('sec')}</small></span></button>`).join('')}</div>
      <div class="row end"><button class="btn pri lg" data-act="startProg" data-id="${id}">${t('startProg')}</button></div>`);
  }

  /* ---------- workout runner ---------- */
  function buildSteps(blocks) {
    const st = [{ t: 'prep', ex: blocks[0].ex, sec: 5 }];
    blocks.forEach(b => {
      for (let s = 1; s <= b.sets; s++) {
        st.push({ t: 'work', ex: b.ex, set: s, of: b.sets, sec: b.work });
        if (b.rest > 0) st.push({ t: 'rest', ex: b.ex, sec: b.rest });
      }
    });
    while (st.length && st[st.length - 1].t === 'rest') st.pop();
    return st;
  }
  function startSession(title, blocks, key, kind) {
    unlock();
    closeOv();
    RUN = { title, blocks, steps: buildSteps(blocks), i: -1, left: 0, paused: false, key, kind, reps: 0, lastEx: null, finished: false };
    $('#run').innerHTML = `
      <div class="sheet run-sheet">
        <div class="sheet-head">
          <span class="kicker" id="rTitle">${esc(title)}</span>
          <button class="btn ghost" data-act="runExit">${t('exit')}</button>
        </div>
        <div class="run-body">
          <div class="figbox big" id="runFig"></div>
          <div class="run-info">
            <span class="kicker" id="rPhase"></span>
            <h2 class="h-lg" id="rName"></h2>
            <p class="mut" id="rMuscles"></p>
            <div class="ring-wrap">
              <svg viewBox="0 0 120 120" class="ring" aria-hidden="true"><circle class="rt" cx="60" cy="60" r="54"/><circle id="rRing" class="rf" cx="60" cy="60" r="54"/></svg>
              <div class="ring-txt"><b id="rTime">0:00</b><span id="rSet"></span></div>
            </div>
            <div class="reps" id="repsBox"><span>${t('reps')}</span><button class="btn sm" data-act="repMinus" aria-label="−">−</button><b id="rReps">0</b><button class="btn sm" data-act="repPlus" aria-label="+">+</button></div>
            <p class="next">${t('next')}: <b id="rNext"></b></p>
            <div class="row"><button class="btn pri lg" data-act="runPause" id="rPause"></button><button class="btn" data-act="runSkip">${t('skip')}</button></div>
          </div>
        </div>
      </div>`;
    $('#run').hidden = false;
    hostFig('#runFig', EX[blocks[0].ex]);
    nextStep();
  }
  function nextStep() {
    if (!RUN) return;
    RUN.i++;
    if (RUN.i >= RUN.steps.length) return finish();
    const s = RUN.steps[RUN.i];
    RUN.left = s.sec; RUN.reps = 0;
    if (s.t === 'rest') beep(440, 0.25); else beep(880, 0.25);
    if (s.t === 'work') speak(tx(EX[s.ex].n));
    updRun(true);
  }
  function updRun(full) {
    if (!RUN || RUN.finished) return;
    const s = RUN.steps[RUN.i];
    if (!s) return;
    const nx = RUN.steps[RUN.i + 1];
    const showEx = s.t === 'rest' && nx ? nx.ex : s.ex;
    if (full) {
      if (VM.x !== EX[showEx]) VM.set(EX[showEx]);
      $('#rPhase').textContent = s.t === 'prep' ? t('prep') : s.t === 'work' ? `${t('work')} · ${t('set')} ${num(s.set)} ${t('of')} ${num(s.of)}` : t('rest');
      $('#rName').textContent = tx(EX[showEx].n);
      $('#rMuscles').textContent = tx(EX[showEx].m);
      $('#rNext').textContent = nx ? tx(EX[nx.ex].n) : '—';
      $('#repsBox').style.visibility = s.t === 'work' ? 'visible' : 'hidden';
      $('#rPause').textContent = RUN.paused ? t('resume') : t('pause');
    }
    $('#rTime').textContent = mmss(RUN.left);
    $('#rSet').textContent = s.t === 'work' ? `${num(s.set)} / ${num(s.of)}` : '';
    $('#rRing').style.strokeDashoffset = 339.3 * (1 - Math.max(0, RUN.left) / (s.sec || 1));
    $('#rReps').textContent = num(RUN.reps);
  }
  function tickRun(dt) {
    if (!RUN || RUN.paused || RUN.finished) return;
    const before = Math.ceil(RUN.left);
    RUN.left -= dt;
    const after = Math.ceil(RUN.left);
    if (after < before && after > 0 && after <= 3) beep(660, 0.12);
    if (RUN.left <= 0) return nextStep();
    updRun(false);
  }
  function finish() {
    const R = RUN;
    R.finished = true; R.paused = true; bell(2);
    const min = Math.max(1, Math.round((5 + planSec(R.blocks)) / 60));
    if (R.key && R.key[0] === 'c') {
      const n = +R.key.slice(1);
      ST.done[R.key] = true;
      if (n === ST.day && n < 30) ST.day = n + 1;
    }
    ST.log.push({ d: dk(), name: R.title, min, kind: R.kind });
    save();
    parkFig();
    $('#run .run-body').innerHTML = `
      <div class="finish">
        <span class="kicker">${t('completed')}</span>
        <h2 class="h-xl">${t('doneTitle')}</h2>
        <p class="mut">${t('doneSub')} · ${num(min)} ${t('min')}</p>
        <button class="btn pri lg" data-act="runExit">${t('close')}</button>
      </div>`;
  }
  function exitRun() {
    RUN = null;
    if (window.speechSynthesis) speechSynthesis.cancel();
    const r = $('#run');
    r.hidden = true; r.innerHTML = '';
    render();
  }
  function startDay(n) {
    const p = dayPlan(n);
    startSession(`${t('day')} ${num(n)} · ${p.rest ? t('restDay') : tx(p.name)}`, [...p.warm, ...p.main, ...p.cool], 'c' + n, 'challenge');
  }

  /* ---------- boxing round timer ---------- */
  function bxCall() {
    if (!ST.bx.callouts) { BXR.call = ''; return; }
    const arr = CALLS[ST.lang === 'fa' ? 'fa' : 'en'];
    const c = arr[Math.floor(Math.random() * arr.length)];
    BXR.call = c;
    speak(c);
  }
  function bxGo() {
    unlock();
    if (BXR.phase === 'idle' || BXR.phase === 'done') {
      BXR = { phase: 'round', round: 1, left: ST.bx.roundSec, paused: false, acc: 0, next: 2, call: '' };
      bell(1);
      bxCall();
    } else {
      BXR.paused = !BXR.paused;
    }
    updBox();
  }
  function bxReset() { BXR = { phase: 'idle', round: 1, left: 0, paused: false, acc: 0, next: 3, call: '' }; updBox(); }
  function tickBox(dt) {
    const r = BXR;
    if (!(r.phase === 'round' || r.phase === 'rest') || r.paused) return;
    const before = Math.ceil(r.left);
    r.left -= dt;
    if (r.phase === 'round') {
      r.acc += dt;
      if (r.acc >= r.next) { r.acc = 0; r.next = 3 + Math.random() * 3; bxCall(); }
      if (r.left <= 0) {
        if (r.round >= ST.bx.rounds) { r.phase = 'done'; r.left = 0; r.call = ''; bell(3); }
        else { r.phase = 'rest'; r.left = ST.bx.restSec; r.call = ''; bell(1); }
      }
    } else if (r.left <= 0) {
      r.round++; r.phase = 'round'; r.left = ST.bx.roundSec; r.acc = 0; r.next = 2; r.call = ''; bell(1);
    }
    const after = Math.ceil(r.left);
    if (r.phase === 'round' && after < before && after > 0 && after <= 3) beep(660, 0.12);
    updBox();
  }
  function updBox() {
    const el = $('#bxTime');
    if (!el) return;
    const r = BXR, cfg = ST.bx;
    el.textContent = r.phase === 'done' ? '✓' : mmss(r.phase === 'idle' ? cfg.roundSec : r.left);
    $('#bxPhase').textContent = r.phase === 'idle' ? `${t('round')} ${num(1)} ${t('ofRounds')} ${num(cfg.rounds)}`
      : r.phase === 'round' ? `${t('round')} ${num(r.round)} ${t('ofRounds')} ${num(cfg.rounds)}`
      : r.phase === 'rest' ? `${t('resting')} · ${t('round')} ${num(r.round + 1)}` : t('boxDone');
    $('#bxCall').textContent = r.phase === 'round' ? (r.paused ? t('pause') : r.call) : '';
    const go = $('#bxGoBtn');
    go.textContent = (r.phase === 'round' || r.phase === 'rest') ? (r.paused ? t('resume') : t('pause')) : t('startRounds');
  }

  /* ---------- actions ---------- */
  const ACTS = {
    lang: () => setLang(ST.lang === 'fa' ? 'en' : 'fa'),
    sound: () => { ST.sound = !ST.sound; save(); applyChrome(); },
    ex: id => openEx(id),
    prog: id => openProg(id),
    startProg: id => { const p = PROGRAMS.find(x => x.id === id); startSession(tx(p.n), blocksOf(p), null, 'program'); },
    startDay: id => startDay(+id),
    day: id => { SELDAY = +id; renderChallenge(); },
    group: id => { SELGROUP = id; renderPrograms(); },
    lesson: id => { SELLESSON = id; renderBoxing(); },
    bxGo: () => bxGo(),
    bxReset: () => bxReset(),
    runEx: id => startSession(tx(EX[id].n), [{ ex: id, sets: 3, work: 40, rest: 20 }], null, 'free'),
    runPause: () => { if (RUN && !RUN.finished) { RUN.paused = !RUN.paused; updRun(true); } },
    runSkip: () => { if (RUN && !RUN.finished) nextStep(); },
    runExit: () => exitRun(),
    repPlus: () => { if (RUN) { RUN.reps++; updRun(false); } },
    repMinus: () => { if (RUN) { RUN.reps = Math.max(0, RUN.reps - 1); updRun(false); } },
    waterAdd: () => { const k = dk(); ST.water[k] = (ST.water[k] || 0) + 1; save(); render(); },
    waterSub: () => { const k = dk(); ST.water[k] = Math.max(0, (ST.water[k] || 0) - 1); save(); render(); },
    mealAdd: () => {
      const n = ($('#mName').value || '').trim(), k = +$('#mKcal').value, p = +$('#mProt').value || 0;
      if (!n || !(k > 0)) return;
      const key = dk();
      ST.meals[key] = ST.meals[key] || [];
      ST.meals[key].push({ n, k: Math.round(k), p: Math.round(p) });
      save(); render();
    },
    mealDel: id => { const key = dk(); (ST.meals[key] || []).splice(+id, 1); save(); render(); },
    close: () => closeOv(),
    resetAll: () => {
      if (!confirm(t('resetAsk'))) return;
      const lang = ST.lang, profile = ST.profile;
      ST = clone(DEF); ST.lang = lang; ST.profile = profile;
      SELDAY = null; save(); render();
    }
  };

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const nav = e.target.closest('[data-nav]');
    if (nav) { go(nav.dataset.nav); return; }
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const fn = ACTS[el.dataset.act];
    if (fn) fn(el.dataset.id, el);
  });
  document.addEventListener('input', e => {
    const k = e.target.dataset && e.target.dataset.p;
    if (k) { ST.profile[k] = e.target.value; save(); refreshNutr(); }
  });
  document.addEventListener('change', e => {
    const k = e.target.dataset && e.target.dataset.cfg;
    if (!k) return;
    ST.bx[k] = k === 'callouts' ? e.target.checked : +e.target.value;
    save();
    if (BXR.phase === 'idle') updBox();
    else if (k === 'rounds' || k === 'roundSec' || k === 'restSec') updBox();
  });
  document.addEventListener('pointerdown', unlock, { once: true });

  /* ---------- boot ---------- */
  function boot() {
    initFig();
    applyChrome();
    render();
    requestAnimationFrame(loop);
    setInterval(() => {
      const now = performance.now();
      tick.last = tick.last || now;
      const dt = Math.min(0.5, (now - tick.last) / 1000);
      tick.last = now;
      tickRun(dt);
      tickBox(dt);
    }, 200);
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
    window.HomeFit = { THUMB, EX, render };
  }
  function tick() {}
  boot();
})();
