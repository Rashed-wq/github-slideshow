import { store } from './store.js';
import { t, tr, isFa, num } from './i18n.js';
import { LESSONS, LEVELS, ALPHABET, ALL_WORDS, ALL_PHRASES, lessonById } from './data.js';
import { esc, ru, pron, meaning, sayBtn, toast, confetti, $, $$, pick } from './ui.js';
import { speak, speakSequence, speakRussianParts, listen, sttAvailable, bestMatch, ruVoices, hasRuVoice, stopSpeaking, stopListening, TTS_VOICES, onlineTtsReady, prefetchAudio, audioCacheCount } from './speech.js';
import { buildLessonQuiz, buildWordsQuiz, buildPlacement, runQuiz, PLACEMENT_LESSONS } from './quiz.js';
import { askOnline, isOnline, extractNote, offline, MODELS, PROVIDERS, providerInfo, providerReady, SCENARIOS, scenarioById } from './tutor.js';
import { matchGame, speedGame, wordsOfDay } from './games.js';
import { SYNC_PROVIDERS, SUPABASE_SQL, FIREBASE_RULES, newSyncCode, syncConfigured, syncNow, syncState, startAutoSync } from './sync.js';
import { todayStr } from './store.js';

store.load();
const view = $('#view');
const STEPS = ['words', 'phrases', 'grammar', 'dialogue', 'speak', 'quiz'];
const STEP_IC = { words: '📖', phrases: '💬', grammar: '🧩', dialogue: '🎭', speak: '🎤', quiz: '📝' };

// ——— نشان‌ها ———
const rangeDone = (a, b) => LESSONS.filter((l) => l.id >= a && l.id <= b).every((l) => store.isDone(l.id));
const BADGES = [
  { id: 'first', ic: '🎉', t: ['اولین درس', 'First lesson'], ok: () => store.doneCount() >= 1 },
  { id: 'lvb', ic: '🥉', t: ['پایان سطح مبتدی', 'Beginner complete'], ok: () => rangeDone(1, 10) },
  { id: 'lvi', ic: '🥈', t: ['پایان سطح متوسط', 'Intermediate complete'], ok: () => rangeDone(11, 20) },
  { id: 'lva', ic: '🥇', t: ['پایان سطح پیشرفته', 'Advanced complete'], ok: () => rangeDone(21, 30) },
  { id: 's3', ic: '🔥', t: ['۳ روز پیاپی', '3-day streak'], ok: () => store.state.streak >= 3 },
  { id: 's7', ic: '⚡', t: ['۷ روز پیاپی', '7-day streak'], ok: () => store.state.streak >= 7 },
  { id: 's30', ic: '🏅', t: ['۳۰ روز پیاپی', '30-day streak'], ok: () => store.state.streak >= 30 },
  { id: 'w100', ic: '📚', t: ['۱۰۰ کلمه', '100 words'], ok: () => store.learnedCount() >= 100 },
  { id: 'w300', ic: '🎓', t: ['۳۰۰ کلمه', '300 words'], ok: () => store.learnedCount() >= 300 },
  { id: 'perfect', ic: '⭐', t: ['امتحان بی‌نقص', 'Perfect quiz'], ok: () => store.state.stats.perfect >= 1 },
  { id: 'speak', ic: '🎤', t: ['۲۰ تمرین تلفظ', '20 speaking drills'], ok: () => store.state.stats.spoken >= 20 },
  { id: 'tutor', ic: '🤖', t: ['گفتگو با معلم', 'Talked to tutor'], ok: () => store.state.stats.tutorMsgs >= 1 },
  { id: 'rev', ic: '🔁', t: ['۵۰ مرور', '50 reviews'], ok: () => store.state.stats.reviews >= 50 },
  { id: 'xp1k', ic: '💎', t: ['۱۰۰۰ امتیاز', '1000 XP'], ok: () => store.state.xp >= 1000 },
];
function checkBadges() {
  for (const b of BADGES) {
    if (!store.state.badges.includes(b.id) && b.ok()) {
      store.state.badges.push(b.id);
      store.save();
      toast(`<span class="tbig">${b.ic}</span> ${t('newBadge')} <b>${tr(b.t)}</b>`, 3500);
    }
  }
}
function gainXP(n) { if (store.addXP(n)) toast(`🆙 ${t('levelUp')} ${t('levelWord')} ${num(store.level())}`); checkBadges(); }

// ——— ظاهر و زبان ———
function applySettings() {
  const s = store.state.settings;
  const dark = s.theme === 'dark' || (s.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.lang = s.lang === 'en' ? 'en' : 'fa';
  document.documentElement.dir = s.lang === 'en' ? 'ltr' : 'rtl';
  $('meta[name=theme-color]').content = dark ? '#151229' : '#7c3aed';
  $$('#nav [data-t]').forEach((el) => (el.textContent = t(el.dataset.t)));
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applySettings);

const nextLesson = () => LESSONS.find((l) => !store.isDone(l.id)) || LESSONS[LESSONS.length - 1];

// ——— صفحه اصلی: مسیر ۳۰ روزه ———
function homeView() {
  const s = store.state;
  const goal = s.settings.goal || 50;
  const pct = Math.min(1, s.today.xp / goal);
  const nl = nextLesson();
  const placementCard = !s.placement && store.doneCount() === 0
    ? `<a class="card placement" href="#/placement"><span class="pic">🧭</span><div><b>${t('placement')}</b><small>${t('placementDesc')}</small></div><span class="arrow">›</span></a>` : '';
  let zig = 0;
  const levels = Object.entries(LEVELS).map(([k, L]) => {
    const ls = LESSONS.filter((l) => l.lv === k);
    const doneN = ls.filter((l) => store.isDone(l.id)).length;
    const nodes = ls.map((l) => {
      const st = store.isDone(l.id) ? 'done' : l.id === nl.id ? 'current' : s.placement === l.id ? 'current' : '';
      const off = Math.round(Math.sin(zig++ * 0.9) * 70);
      return `<a class="node ${st}" href="#/lesson/${l.id}" style="--off:${off}px;--lc:${L.color}">
        <span class="nbtn"><span class="nic">${store.isDone(l.id) ? '✓' : l.ic}</span></span>
        <span class="nlabel"><b>${t('day')} ${num(l.id)}</b>${esc(tr(l.t))}</span>
        ${s.placement === l.id && !store.isDone(l.id) ? `<span class="rec">${t('recommended')}</span>` : ''}
      </a>`;
    }).join('');
    return `<section class="level" style="--lc:${L.color}"><div class="levelhead"><span>${L.icon}</span><div><b>${tr([L.fa, L.en])}</b><small>${t('day')} ${num(L.range[0])}–${num(L.range[1])} · ${num(doneN)}/${num(ls.length)}</small></div></div><div class="path">${nodes}</div></section>`;
  }).join('');
  return `
  <header class="top">
    <div class="brand"><img src="icons/icon.svg" alt=""><div><b>${t('appName')}</b><small>${t('tagline')}</small></div></div>
    <div class="chips"><span class="chip fire" title="${t('streak')}">🔥 ${num(s.streak)}</span><span class="chip gem" title="${t('xp')}">⭐ ${num(s.xp)}</span></div>
  </header>
  <section class="card goal">
    <div class="ring" style="--p:${pct}"><span>${num(s.today.xp)}<small>/${num(goal)}</small></span></div>
    <div class="goalinfo"><b>${t('dailyGoal')}</b><div class="lvl">${t('levelWord')} ${num(store.level())}<div class="progress small"><i style="width:${store.levelProgress() * 100}%"></i></div></div>
    <small>${num(store.doneCount())}/${num(30)} ${t('lessonsDone')} · ${num(store.learnedCount())} ${t('wordsLearned')}</small></div>
  </section>
  <a class="card continue" href="#/lesson/${nl.id}" style="--lc:${LEVELS[nl.lv].color}">
    <span class="bigic">${nl.ic}</span>
    <div><small>${t('continue')} · ${t('day')} ${num(nl.id)}</small><b>${esc(tr(nl.t))}</b><small>${esc(tr(nl.goal))}</small></div>
    <span class="btn primary">${t('start')}</span>
  </a>
  ${onlineCard()}
  ${wodCard()}
  ${placementCard}
  ${levels}
  ${store.doneCount() === 30 ? certificate() : ''}`;
}

// وضعیت حالت آنلاین
function onlineCard() {
  const net = navigator.onLine;
  const s = store.state.settings;
  const chip = (ic, label, on, href) => `<a class="ostat ${on ? 'on' : ''}" href="${href}"><span>${ic}</span><small>${label}</small><b>${on ? t('on') : t('off')}</b></a>`;
  return `<section class="card online ${net ? '' : 'nonet'}"><div class="ohead"><b>${net ? '🌐' : '📴'} ${t('onlineStatus')}</b><small>${net ? '' : t('netNone')}</small></div>
    <div class="ostats">${chip('🤖', `${t('aiOn')} · ${esc(providerInfo().name.split(' ')[0])}`, isOnline(), '#/tutor')}${chip('☁️', t('syncOn'), net && syncConfigured(), '#/profile')}${chip('🔊', t('hqVoice'), net && s.ttsEngine !== 'device' && onlineTtsReady(), '#/profile')}</div></section>`;
}

// کلمات امروز
const unlockedIds = () => { const n = nextLesson().id; return LESSONS.filter((l) => l.id <= n || store.isDone(l.id)).map((l) => l.id); };
const todaysWords = () => wordsOfDay(ALL_WORDS, unlockedIds(), todayStr());
function wodCard() {
  const ws = todaysWords();
  if (!ws.length) return '';
  return `<section class="card wod"><h3>🌟 ${t('wordsOfDay')}</h3>
    <div class="wodlist">${ws.map((w) => `<div class="woditem" data-say="${esc(w.ru)}">${ru(w.ru)}${pron(w.ru, w.pr)}${meaning(w.fa, w.en)}</div>`).join('')}</div>
    <div class="row"><button class="btn ghost" data-act="wodadd">➕ ${t('addReview')}</button><button class="btn primary" data-act="wodquiz">🎯 ${t('practice')}</button></div></section>`;
}

function certificate() {
  return `<section class="card cert"><div class="certic">🏆</div><h2>${t('certificate')}</h2><p>${t('certText')}</p><p class="ru big" dir="ltr">Поздравляем! Вы говорите по-русски!</p><small>${new Date().toLocaleDateString(isFa() ? 'fa-IR' : 'en-GB')}</small></section>`;
}

// ——— صفحه درس ———
function lessonView(id, step) {
  const l = lessonById(id);
  if (!l) return homeView();
  step = STEPS.includes(step) ? step : 'words';
  const L = LEVELS[l.lv];
  const ls = store.lesson(l.id);
  const tabs = STEPS.map((s) => `<a class="tab ${s === step ? 'on' : ''} ${ls.seen[s] || (s === 'quiz' && ls.done) ? 'seen' : ''}" href="#/lesson/${l.id}/${s}">${STEP_IC[s]}<span>${t(s === 'speak' ? 'speaking' : s)}</span></a>`).join('');
  const idx = STEPS.indexOf(step);
  const nextStep = STEPS[idx + 1];
  let body = '';
  if (step === 'words') {
    store.srsAdd(l.w.map((w) => ({ ru: w[0], lesson: l.id })));
    body = `<p class="lead">${esc(tr(l.goal))}</p><p class="hint">⏱️ ${t('lessonPlan')}</p>
      <div class="wordgrid">${l.w.map((w) => `<div class="wcard" data-say="${esc(w[0])}">${ru(w[0], 'big')}${pron(w[0], w[1])}${meaning(w[2], w[3])}</div>`).join('')}</div>`;
  } else if (step === 'phrases') {
    body = `<div class="plist">${l.p.map((p) => `<div class="pcard"><div class="ptext">${ru(p[0])}${pron(p[0], p[1])}${meaning(p[2], p[3])}</div><div class="pbtns">${sayBtn(p[0])}${sayBtn(p[0], true)}</div></div>`).join('')}</div>`;
  } else if (step === 'grammar') {
    const g = l.gr;
    const table = g.tb ? `<div class="tablewrap"><table>${g.tb.map((r, i) => `<tr>${r.map((c) => (i === 0 ? `<th>${/[А-я]/.test(c) ? ru(c) : esc(c)}</th>` : `<td>${/[А-яЁё]/.test(c) ? `<span class="ru" dir="ltr" data-say="${esc(c)}">${esc(c)}</span>` : esc(c)}</td>`)).join('')}</tr>`).join('')}</table></div>` : '';
    body = `<h2 class="gtitle">🧩 ${esc(tr(g.t))}</h2><div class="gbody">${isFa() ? g.fa : g.en}</div>${table}
      <h3>${t('examples')}</h3><div class="plist">${g.ex.map((p) => `<div class="pcard"><div class="ptext">${ru(p[0])}${pron(p[0], p[1])}${meaning(p[2], p[3])}</div><div class="pbtns">${sayBtn(p[0])}</div></div>`).join('')}</div>
      <a class="btn ghost wide" href="#/tutor" data-ask="${esc(isFa() ? `درباره گرامر روز ${l.id} («${g.t[0]}») با مثال‌های بیشتر توضیح بده و از من سؤال بپرس.` : `Explain the grammar of day ${l.id} ("${g.t[1]}") with more examples and quiz me.`)}">🤖 ${t('askTutor')}</a>`;
  } else if (step === 'dialogue') {
    const speakers = [...new Set(l.d.map((d) => d[0]))];
    const role = dialogueRole[l.id];
    body = `<div class="row"><button class="btn primary" data-act="playdlg">▶️ ${t('playAll')}</button><button class="btn ${role ? 'success' : 'ghost'}" data-act="roleplay">🎭 ${t('rolePlay')}</button></div>
      ${role ? `<p class="hint">${t('rolePlayHelp', { n: esc(role) })}</p>` : ''}
      <div class="dialog">${l.d.map((d, i) => {
        const side = speakers.indexOf(d[0]) === 0 ? 'a' : 'b';
        const hidden = role && d[0] === role;
        return `<div class="bubble ${side} ${hidden ? 'hidden' : ''}" data-line="${i}">
          <small class="who">${esc(d[0])}</small>${ru(d[1])}${pron(d[1], d[2])}${meaning(d[3], d[4])}
          <div class="bbtns">${sayBtn(d[1])}${hidden && sttAvailable() ? `<button class="mic" data-act="dlgmic" data-i="${i}">🎤</button>` : ''}</div><div class="heard"></div></div>`;
      }).join('')}</div>`;
  } else if (step === 'speak') {
    const items = [...l.p, ...l.gr.ex].slice(0, 10);
    body = `<p class="lead">${t('tapMic')}</p>${sttAvailable() ? '' : `<p class="warn">${t('noStt')}</p>`}
      <div class="plist">${items.map((p, i) => `<div class="pcard" data-sp="${i}"><div class="ptext">${ru(p[0])}${pron(p[0], p[1])}${meaning(p[2], p[3])}<div class="heard"></div></div><div class="pbtns">${sayBtn(p[0])}${sayBtn(p[0], true)}${sttAvailable() ? `<button class="mic" data-act="spmic" data-text="${esc(p[0])}">🎤</button>` : ''}</div></div>`).join('')}</div>`;
  } else if (step === 'quiz') {
    body = `<div class="quizstart"><div class="bigic">📝</div><h2>${t('quiz')} — ${t('day')} ${num(l.id)}</h2>
      <p>${isFa() ? 'حدود ۱۵ سؤال: معنی کلمات، شنیداری، جمله‌سازی، گرامر و تلفظ. برای قبولی ۷۰٪ لازم است.' : 'About 15 questions: meanings, listening, sentence building, grammar and speaking. 70% to pass.'}</p>
      ${ls.best ? `<p>${t('best')}: <b>${num(Math.round(ls.best * 100))}%</b> ${ls.done ? '✅' : ''}</p>` : ''}
      <button class="btn primary big" data-act="startquiz">${t('start')}</button></div>`;
  }
  if (step !== 'quiz' && store.markSeen(l.id, step)) gainXP(5);
  return `<div class="lessonpage" style="--lc:${L.color}">
    <header class="lhead"><a class="icon" href="#/">✕</a><div><small>${t('day')} ${num(l.id)} · ${tr([L.fa, L.en])}</small><b>${l.ic} ${esc(tr(l.t))}</b></div></header>
    <nav class="tabs">${tabs}</nav>
    <div class="lbody">${body}</div>
    ${nextStep ? `<div class="lfoot"><a class="btn primary wide" href="#/lesson/${l.id}/${nextStep}">${t('next')}: ${STEP_IC[nextStep]} ${t(nextStep === 'speak' ? 'speaking' : nextStep)}</a></div>` : ''}
  </div>`;
}
const dialogueRole = {};

function startLessonQuiz(l) {
  const qs = buildLessonQuiz(l);
  view.innerHTML = '<div class="quiz"></div>';
  document.body.classList.add('focus');
  runQuiz($('.quiz'), qs, {
    onDone: (r) => {
      document.body.classList.remove('focus');
      if (!r) return render();
      const firstPass = store.completeLesson(l.id, r.score);
      let xp = r.xp + (r.score >= 0.7 ? 30 : 0);
      if (r.score === 1) { xp += 20; store.state.stats.perfect++; }
      gainXP(xp);
      if (r.score >= 0.7) confetti();
      const pct = Math.round(r.score * 100);
      const nl = lessonById(l.id + 1);
      view.innerHTML = `<div class="result ${r.score >= 0.7 ? 'pass' : 'fail'}">
        <div class="bigic">${r.score >= 0.7 ? '🏆' : '💪'}</div><h2>${t('quizResult')}</h2>
        <div class="ring big" style="--p:${r.score}"><span>${num(pct)}%</span></div>
        <p>${num(r.correct)}/${num(r.total)} · +${num(xp)} ⭐</p>
        <p class="msg">${r.score >= 0.7 ? t('passed') : t('failed')}</p>
        ${firstPass ? `<p class="hint">${isFa() ? 'خلاصه این درس به «درس‌های خوانده‌شده» اضافه شد.' : 'This lesson\'s summary was added to "Learned lessons".'}</p>` : ''}
        <div class="col">${r.score >= 0.7 && nl ? `<a class="btn primary wide" href="#/lesson/${nl.id}">${t('nextLesson')} ›</a>` : `<button class="btn primary wide" data-act="startquiz">${t('retry')}</button>`}
        <a class="btn ghost wide" href="#/">${t('backHome')}</a></div></div>`;
      bindView();
    },
  });
}

// ——— مرور ———
function reviewView() {
  const due = store.srsDue();
  const learned = Object.keys(store.state.srs).length;
  return `<header class="top"><h1>🔁 ${t('reviewTitle')}</h1></header>
    <section class="card center">
      <div class="bigic">${due.length ? '🧠' : '✨'}</div>
      <p>${due.length ? t('reviewDue', { n: num(due.length) }) : t('noReview')}</p>
      ${due.length ? `<button class="btn primary big" data-act="flash">${t('startReview')}</button>` : ''}
    </section>
    ${learned >= 4 ? `<section class="card center"><p>${num(learned)} ${t('wordsLearned')}</p><button class="btn ghost" data-act="practiceall">🎯 ${t('practiceAll')}</button></section>` : ''}
    <section class="card"><h3>🎮 ${t('games')}</h3><div class="games">
      <button class="game g1" data-act="gmatch"><span>🧩</span><b>${t('gameMatch')}</b><small>${t('gameMatchHelp')}</small></button>
      <button class="game g2" data-act="gspeed"><span>⚡</span><b>${t('gameSpeed')}</b><small>${t('gameSpeedHelp')}</small></button></div></section>
    <section class="card"><h3>📦 ${isFa() ? 'جعبه‌های مرور' : 'Review boxes'}</h3><div class="boxes">${[0, 1, 2, 3, 4, 5].map((b) => `<div><b>${num(Object.values(store.state.srs).filter((c) => (b === 5 ? c.b >= 5 : c.b === b)).length)}</b><small>${b === 0 ? (isFa() ? 'جدید' : 'new') : `${t('levelWord')} ${num(b)}${b === 5 ? '+' : ''}`}</small></div>`).join('')}</div>
    <p class="hint">${isFa() ? 'کلماتی که بلدید دیرتر و کلماتی که فراموش می‌کنید زودتر تکرار می‌شوند (سیستم لایتنر).' : 'Known words come back later, forgotten ones sooner (Leitner system).'}</p></section>`;
}

function flashSession() {
  const keys = pick(store.srsDue(), 20);
  const byRu = Object.fromEntries(ALL_WORDS.map((w) => [w.ru, w]));
  let i = 0;
  document.body.classList.add('focus');
  const draw = () => {
    const w = byRu[keys[i]];
    if (!w) {
      document.body.classList.remove('focus');
      gainXP(keys.length * 2);
      view.innerHTML = `<div class="result pass"><div class="bigic">👏</div><h2>${t('reviewDone')}</h2><p>+${num(keys.length * 2)} ⭐</p><a class="btn primary wide" href="#/review">${t('back')}</a></div>`;
      return;
    }
    view.innerHTML = `<div class="quiz"><div class="qbar"><a class="icon" href="#/review" data-act="unfocus">✕</a><div class="progress"><i style="width:${(i / keys.length) * 100}%"></i></div><span class="qcount">${num(i + 1)}/${num(keys.length)}</span></div>
      <div class="flash" data-act="flip"><div class="front">${ru(w.ru, 'huge')}<button class="say" data-say="${esc(w.ru)}">🔊</button></div>
      <div class="back">${pron(w.ru, w.pr)}${meaning(w.fa, w.en)}<small>${t('day')} ${num(w.lesson)}</small></div></div>
      <div class="fbtns"><button class="btn ghost wide showans" data-act="flip">${t('showAnswer')}</button>
      <div class="grade"><button class="btn danger" data-g="0">${t('iForgot')}</button><button class="btn success" data-g="1">${t('iKnew')}</button></div></div></div>`;
    speak(w.ru);
    $$('[data-g]').forEach((b) => (b.onclick = () => { store.srsGrade(w.ru, b.dataset.g === '1'); i++; draw(); }));
  };
  draw();
}

// واژه‌های بازی: کلمات یادگرفته، یا کلمات درس‌های بازشده
function gameWords() {
  const keys = new Set(Object.keys(store.state.srs));
  const learned = ALL_WORDS.filter((w) => keys.has(w.ru));
  return learned.length >= 10 ? learned : ALL_WORDS.filter((w) => unlockedIds().includes(w.lesson));
}
function startGame(fn) {
  view.innerHTML = '<div class="quiz gamebox"></div>';
  document.body.classList.add('focus');
  fn($('.gamebox'), gameWords(), (r) => {
    document.body.classList.remove('focus');
    if (!r) return render();
    gainXP(r.xp);
    if (r.xp >= 15) confetti();
    view.innerHTML = `<div class="result pass"><div class="bigic">🏆</div><h2>${esc(r.title)}</h2><p class="msg">${r.line}</p><p>+${num(r.xp)} ⭐</p>
      <button class="btn primary wide" data-act="${fn === matchGame ? 'gmatch' : 'gspeed'}">🔁 ${t('playAgain')}</button><a class="btn ghost wide" href="#/review">${t('back')}</a></div>`;
  });
}

function wodQuiz() {
  const ws = todaysWords();
  store.srsAdd(ws);
  view.innerHTML = '<div class="quiz"></div>';
  document.body.classList.add('focus');
  runQuiz($('.quiz'), buildWordsQuiz(ws, 5), {
    xpPer: 5,
    onDone: (r) => {
      document.body.classList.remove('focus');
      if (!r) return render();
      gainXP(r.xp);
      view.innerHTML = `<div class="result pass"><div class="bigic">🌟</div><h2>${num(Math.round(r.score * 100))}%</h2><p>+${num(r.xp)} ⭐</p><a class="btn primary wide" href="#/">${t('backHome')}</a></div>`;
    },
  });
}

function practiceAll() {
  const keys = new Set(Object.keys(store.state.srs));
  const words = ALL_WORDS.filter((w) => keys.has(w.ru));
  view.innerHTML = '<div class="quiz"></div>';
  document.body.classList.add('focus');
  runQuiz($('.quiz'), buildWordsQuiz(words, 12), {
    xpPer: 5,
    onDone: (r) => {
      document.body.classList.remove('focus');
      if (!r) return render();
      r.results.forEach((x) => x.q.item && store.state.srs[x.q.item.ru] && store.srsGrade(x.q.item.ru, x.ok));
      gainXP(r.xp);
      view.innerHTML = `<div class="result pass"><div class="bigic">🎯</div><h2>${num(Math.round(r.score * 100))}%</h2><p>+${num(r.xp)} ⭐</p><a class="btn primary wide" href="#/review">${t('back')}</a></div>`;
    },
  });
}

// ——— آزمون تعیین سطح ———
function placementRun() {
  view.innerHTML = '<div class="quiz"></div>';
  document.body.classList.add('focus');
  runQuiz($('.quiz'), buildPlacement(), {
    onDone: (r) => {
      document.body.classList.remove('focus');
      if (!r) return (location.hash = '#/');
      const firstWrong = r.results.find((x) => !x.ok);
      let rec = 1;
      if (firstWrong) { const k = PLACEMENT_LESSONS.indexOf(firstWrong.q.lesson); rec = k <= 0 ? 1 : PLACEMENT_LESSONS[k - 1] + 1; } else rec = 21;
      store.state.placement = rec; store.save();
      view.innerHTML = `<div class="result pass"><div class="bigic">🧭</div><h2>${t('placement')}</h2><p class="msg">${firstWrong ? t('placementResult', { n: num(rec) }) : t('placementAll')}</p>
        <a class="btn primary wide" href="#/lesson/${rec}">${t('start')} — ${t('day')} ${num(rec)}</a><a class="btn ghost wide" href="#/">${t('backHome')}</a></div>`;
    },
  });
}

// ——— کتابخانه ———
function libraryView() {
  const tile = (href, ic, k, d) => `<a class="tile" href="${href}"><span class="tic">${ic}</span><b>${t(k)}</b><small>${t(d)}</small></a>`;
  return `<header class="top"><h1>📚 ${t('library')}</h1></header><div class="tiles">
    ${tile('#/alphabet', '🔤', 'alphabet', 'alphabetDesc')}
    ${tile('#/learned', '✅', 'learned', 'learnedDesc')}
    ${tile('#/dictionary', '📖', 'dictionary', 'dictionaryDesc')}
    ${tile('#/grammarref', '🧩', 'grammarRef', 'grammarRefDesc')}
    ${tile('#/placement', '🧭', 'placement', 'placementDesc')}
  </div>`;
}

function alphabetView() {
  return `<header class="top"><a class="icon" href="#/library">‹</a><h1>🔤 ${t('alphabet')}</h1></header>
  <p class="warn">${t('falseFriends')}</p>
  <div class="alpha">${ALPHABET.map((a) => `<div class="letter" data-say="${esc(a[4])}"><span class="lt" dir="ltr" lang="ru">${a[0]}${a[1]}</span><span class="snd">${esc(isFa() ? a[2] : a[3])}</span><span class="ex">${ru(a[4])} <small>${esc(isFa() ? a[5] : '')}</small></span><small class="mean">${esc(isFa() ? a[6] : a[7])}</small></div>`).join('')}</div>`;
}

function learnedView() {
  const ls = LESSONS.filter((l) => store.isDone(l.id) || store.state.lessons[l.id]?.seen?.words);
  if (!ls.length) return `<header class="top"><a class="icon" href="#/library">‹</a><h1>✅ ${t('learned')}</h1></header><section class="card center"><p>${t('noLearned')}</p><a class="btn primary" href="#/lesson/1">${t('start')}</a></section>`;
  return `<header class="top"><a class="icon" href="#/library">‹</a><h1>✅ ${t('learned')}</h1></header>
  ${ls.map((l) => `<details class="card sum" style="--lc:${LEVELS[l.lv].color}"><summary><span class="bigic">${store.isDone(l.id) ? '✅' : l.ic}</span><div><small>${t('day')} ${num(l.id)}${store.state.lessons[l.id]?.best ? ` · ${num(Math.round(store.state.lessons[l.id].best * 100))}%` : ''}</small><b>${esc(tr(l.t))}</b></div></summary>
    <p class="lead">${esc(tr(l.goal))}</p>
    <h4>🧩 ${esc(tr(l.gr.t))}</h4>
    ${l.gr.tb ? `<div class="tablewrap"><table>${l.gr.tb.map((r) => `<tr>${r.map((c) => `<td>${/[А-яЁё]/.test(c) ? ru(c) : esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>` : ''}
    <h4>💬 ${t('keyPhrases')}</h4>
    <div class="plist">${l.p.slice(0, 5).map((p) => `<div class="pcard"><div class="ptext">${ru(p[0])}${pron(p[0], p[1])}${meaning(p[2], p[3])}</div><div class="pbtns">${sayBtn(p[0])}</div></div>`).join('')}</div>
    <h4>📖 ${t('words')}</h4><div class="chipwrap">${l.w.map((w) => `<span class="wchip" data-say="${esc(w[0])}">${ru(w[0])} <small>${esc(isFa() ? w[2] : w[3])}</small></span>`).join('')}</div>
    <a class="btn ghost wide" href="#/lesson/${l.id}">${isFa() ? 'باز کردن درس' : 'Open lesson'}</a>
  </details>`).join('')}`;
}

function dictionaryView() {
  return `<header class="top"><a class="icon" href="#/library">‹</a><h1>📖 ${t('dictionary')}</h1></header>
  <input class="search" type="search" placeholder="${t('search')}" data-act="dictsearch" autocomplete="off">
  <div class="dict"></div>`;
}
function dictResults(q) {
  const n = q.trim().toLowerCase().replace(/ё/g, 'е');
  const all = [...ALL_WORDS, ...ALL_PHRASES];
  const res = (n ? all.filter((x) => x.ru.toLowerCase().replace(/ё/g, 'е').includes(n) || x.fa.includes(q.trim()) || x.en.toLowerCase().includes(n) || x.pr.includes(q.trim())) : ALL_WORDS).slice(0, 120);
  return res.map((x) => `<div class="pcard"><div class="ptext">${ru(x.ru)}${pron(x.ru, x.pr)}${meaning(x.fa, x.en)}<small class="day">${t('day')} ${num(x.lesson)}</small></div><div class="pbtns">${sayBtn(x.ru)}</div></div>`).join('') || '<p class="center">—</p>';
}

function grammarRefView() {
  return `<header class="top"><a class="icon" href="#/library">‹</a><h1>🧩 ${t('grammarRef')}</h1></header>
  ${LESSONS.map((l) => `<details class="card sum" style="--lc:${LEVELS[l.lv].color}"><summary><span class="bigic">${num(l.id)}</span><div><small>${tr([LEVELS[l.lv].fa, LEVELS[l.lv].en])}</small><b>${esc(tr(l.gr.t))}</b></div></summary>
    <div class="gbody">${isFa() ? l.gr.fa : l.gr.en}</div>
    ${l.gr.tb ? `<div class="tablewrap"><table>${l.gr.tb.map((r, i) => `<tr>${r.map((c) => `<${i ? 'td' : 'th'}>${/[А-яЁё]/.test(c) ? ru(c) : esc(c)}</${i ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</table></div>` : ''}
    <div class="plist">${l.gr.ex.map((p) => `<div class="pcard"><div class="ptext">${ru(p[0])}${pron(p[0], p[1])}${meaning(p[2], p[3])}</div><div class="pbtns">${sayBtn(p[0])}</div></div>`).join('')}</div>
  </details>`).join('')}`;
}

// ——— پروفایل و تنظیمات ———
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; });

function syncStatusText() {
  const s = store.state.settings;
  if (syncState.busy) return '⏳ …';
  const when = s.lastSync ? new Date(s.lastSync).toLocaleString(isFa() ? 'fa-IR' : 'en-GB') : t('never');
  return `${t('lastSync')} ${when}${syncState.error ? ` · ⚠️ ${esc(syncState.error)}` : ''}`;
}

function profileView() {
  const s = store.state, st = s.stats;
  const acc = st.answered ? Math.round((100 * st.correct) / st.answered) : 0;
  const voices = ruVoices();
  const opt = (v, cur, label) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(label)}</option>`;
  const standalone = matchMedia('(display-mode: standalone)').matches;
  return `<header class="top"><h1>👤 ${t('profile')}</h1></header>
  <section class="card stats">
    <div><b>⭐ ${num(s.xp)}</b><small>${t('xp')}</small></div>
    <div><b>🔥 ${num(s.streak)}</b><small>${t('streak')}</small></div>
    <div><b>✅ ${num(store.doneCount())}</b><small>${t('lessonsDone')}</small></div>
    <div><b>📚 ${num(store.learnedCount())}</b><small>${t('wordsLearned')}</small></div>
    <div><b>🎯 ${num(acc)}%</b><small>${t('accuracy')}</small></div>
    <div><b>🏅 ${num(store.level())}</b><small>${t('levelWord')}</small></div>
  </section>
  <section class="card"><h3>${t('badges')}</h3><div class="badges">${BADGES.map((b) => `<div class="badge ${s.badges.includes(b.id) ? 'on' : ''}"><span>${b.ic}</span><small>${esc(tr(b.t))}</small></div>`).join('')}</div></section>
  ${store.doneCount() === 30 ? certificate() : ''}
  ${standalone ? '' : `<section class="card"><h3>📲 ${t('installTitle')}</h3><p class="hint">${t('installHelp')}</p>${deferredInstall ? `<button class="btn primary wide" data-act="install">${t('installNow')}</button>` : ''}</section>`}
  <section class="card settings"><h3>⚙️ ${t('settings')}</h3>
    <label>${t('language')}<select data-set="lang">${opt('fa', s.settings.lang, 'فارسی')}${opt('en', s.settings.lang, 'English')}</select></label>
    <label>${t('theme')}<select data-set="theme">${opt('auto', s.settings.theme, t('themeAuto'))}${opt('light', s.settings.theme, t('themeLight'))}${opt('dark', s.settings.theme, t('themeDark'))}</select></label>
    <label>${t('showPron')}<input type="checkbox" data-set="showPron" ${s.settings.showPron ? 'checked' : ''}></label>
    <label>${t('dailyGoalSet')}<select data-set="goal">${[20, 50, 100, 150].map((g) => opt(String(g), String(s.settings.goal), num(g))).join('')}</select></label>
    <label>${t('speechRate')} <output>${s.settings.rate}</output><input type="range" min="0.5" max="1.3" step="0.05" value="${s.settings.rate}" data-set="rate"></label>
    <label>${t('voice')}<select data-set="voice">${opt('', s.settings.voice, t('voiceAuto'))}${voices.map((v) => opt(v.voiceURI, s.settings.voice, `${v.name} (${v.lang})`)).join('')}</select></label>
    ${hasRuVoice() ? '' : `<p class="warn">${t('noVoice')}</p>`}
    <label>${t('ttsEngine')}<select data-set="ttsEngine">${opt('device', s.settings.ttsEngine, t('ttsDevice'))}${opt('openai', s.settings.ttsEngine, t('ttsOpenai'))}${opt('google', s.settings.ttsEngine, t('ttsGoogle'))}</select></label>
    ${s.settings.ttsEngine !== 'device' ? `<label>${t('onlineVoice')}<select data-set="ttsVoice">${TTS_VOICES[s.settings.ttsEngine].map((v) => opt(v, s.settings.ttsVoice || TTS_VOICES[s.settings.ttsEngine][0], v)).join('')}</select></label>` : ''}
    ${s.settings.ttsEngine === 'google' ? `<label>${t('googleTtsKey')}<input type="password" autocomplete="off" dir="ltr" placeholder="AIza..." value="${esc(s.settings.googleTtsKey)}" data-sk="googleTtsKey"></label><button class="btn ghost" data-act="savekey">${t('save')}</button>` : ''}
    ${s.settings.ttsEngine !== 'device' ? `<p class="hint">${t('ttsHelp')}</p><p class="hint" data-audiocount>${t('audioSaved')} …</p><button class="btn ghost" data-act="dlaudio">⬇️ ${t('dlAudio')}</button>` : ''}
    <button class="btn ghost" data-say="Здравствуйте! Меня зовут Маша. Давайте говорить по-русски!">🔊 ${t('testVoice')}</button>
  </section>
  <section class="card settings"><h3>🤖 ${t('aiSection')}</h3>
    <p class="hint">${t('apiKeyHelp')}</p>
    <label>${t('provider')}<select data-set="provider">${PROVIDERS.map((p) => opt(p.id, s.settings.provider, p.name)).join('')}</select></label>
    ${(() => {
      const p = providerInfo();
      const key = `<label>${t('apiKey')}<input type="password" autocomplete="off" dir="ltr" placeholder="${p.ph}" value="${esc(s.settings[p.keyField])}" data-sk="${p.keyField}"></label>`;
      if (p.id === 'anthropic') return `${key}<label>${t('model')}<select data-set="model">${MODELS.map((m) => opt(m.id, s.settings.model, m.name)).join('')}</select></label>`;
      const url = p.id === 'custom' ? `<label>${t('customUrl')}<input type="url" dir="ltr" placeholder="https://my-server.com/v1" value="${esc(s.settings.customUrl)}" data-sk="customUrl"></label>` : '';
      return `${url}${key}<label>${t('modelName')}<input type="text" dir="ltr" value="${esc(s.settings[p.modelField])}" data-sk="${p.modelField}"></label>`;
    })()}
    <label>${t('autoSpeak')}<input type="checkbox" data-set="autoSpeak" ${s.settings.autoSpeak ? 'checked' : ''}></label>
    <button class="btn primary" data-act="savekey">${t('save')}</button>
    <small class="${isOnline() ? 'on' : 'off'} status">● ${isOnline() ? t('online') : t('offline')}</small>
  </section>
  <section class="card settings"><h3>☁️ ${t('syncSection')}</h3>
    <p class="hint">${t('syncHelp')}</p>
    <label>${t('syncProvider')}<select data-set="syncProvider">${SYNC_PROVIDERS.map((p) => opt(p.id, s.settings.syncProvider, tr(p.name))).join('')}</select></label>
    ${s.settings.syncProvider === 'supabase' ? `<label>Project URL<input type="url" dir="ltr" placeholder="https://xxxx.supabase.co" value="${esc(s.settings.supabaseUrl)}" data-sk="supabaseUrl"></label>
      <label>anon key<input type="password" autocomplete="off" dir="ltr" placeholder="eyJ..." value="${esc(s.settings.supabaseKey)}" data-sk="supabaseKey"></label>
      <details class="guide"><summary>${t('setupGuide')}</summary><p class="hint">${t('supaGuide')}</p><pre dir="ltr">${esc(SUPABASE_SQL)}</pre></details>` : ''}
    ${s.settings.syncProvider === 'firebase' ? `<label>Database URL<input type="url" dir="ltr" placeholder="https://xxxx-default-rtdb.firebaseio.com" value="${esc(s.settings.firebaseUrl)}" data-sk="firebaseUrl"></label>
      <label>Auth token<input type="password" autocomplete="off" dir="ltr" placeholder="optional" value="${esc(s.settings.firebaseAuth)}" data-sk="firebaseAuth"></label>
      <details class="guide"><summary>${t('setupGuide')}</summary><p class="hint">${t('fireGuide')}</p><pre dir="ltr">${esc(FIREBASE_RULES)}</pre></details>` : ''}
    ${s.settings.syncProvider !== 'none' ? `<label>${t('syncCode')}<input type="text" dir="ltr" value="${esc(s.settings.syncCode)}" data-sk="syncCode"></label>
      <div class="row wrap"><button class="btn ghost" data-act="newcode">🎲 ${t('newCode')}</button><button class="btn primary" data-act="syncnow">☁️ ${t('syncNow')}</button></div>
      <small class="hint" data-syncstatus>${syncStatusText()}</small>` : ''}
  </section>
  <section class="card settings"><h3>💾 ${t('data')}</h3>
    <div class="row wrap"><button class="btn ghost" data-act="export">⬇️ ${t('exportData')}</button><label class="btn ghost">⬆️ ${t('importData')}<input type="file" accept="application/json" data-act="import" hidden></label>
    <button class="btn danger" data-act="reset">🗑️ ${t('resetData')}</button></div>
  </section>
  <p class="center hint">${t('appName')} · v2.0 · ${navigator.onLine ? '🌐 online' : '📴 offline'}</p>`;
}

// ——— معلم ———
const MODES = [['free', 'modeFree', '💬'], ['lesson', 'modeLesson', '📘'], ['role', 'modeRole', '🎭'], ['quiz', 'modeQuiz', '❓'], ['correct', 'modeCorrect', '✍️']];
let micLang = 'ru-RU';
let busy = false;

function bubbleHtml(m, i) {
  if (m.role === 'user') return `<div class="msg user">${esc(m.text)}</div>`;
  const clean = m.text.replace(/<note>[\s\S]*?<\/note>/g, '');
  const html = esc(clean).replace(/([А-Яа-яЁё][А-Яа-яЁё0-9\s,.!?:;«»\-–]*[А-Яа-яЁё.!?»])/g, '<span class="ru" dir="ltr" lang="ru">$1</span>').replace(/\n/g, '<br>');
  return `<div class="msg bot ${m.err ? 'err' : ''}" data-i="${i}"><span class="avatar">👩‍🏫</span><div class="mtext">${html}</div>${/[А-Яа-яЁё]/.test(clean) ? `<button class="say mini" data-saymsg="${i}">🔊</button>` : ''}</div>`;
}

function tutorView() {
  const s = store.state;
  const online = isOnline();
  if (!s.tutor.history.length) s.tutor.history.push({ role: 'assistant', text: online ? t('tutorWelcome') : t('offlineHello'), off: !online, intro: true });
  return `<div class="tutorpage">
  <header class="top"><div class="brand"><span class="avatar big">👩‍🏫</span><div><b>${t('tutorTitle')}</b><small class="${online ? 'on' : 'off'}">● ${online ? t('online') : t('offline')}</small></div></div><button class="icon" data-act="clearchat" title="${t('clearChat')}">🗑️</button></header>
  ${online ? `<div class="modes">${MODES.map(([k, l, ic]) => `<button class="chipbtn ${s.tutor.mode === k ? 'on' : ''}" data-mode="${k}">${ic} ${t(l)}</button>`).join('')}</div>
    ${s.tutor.mode === 'role' ? `<div class="modes scen"><small>${t('scenario')}</small>${SCENARIOS.map((x) => `<button class="chipbtn ${s.tutor.scenario === x.id ? 'on' : ''}" data-scen="${x.id}">${x.ic} ${esc(tr(x.t))}</button>`).join('')}</div>` : ''}`
    : `<div class="banner">${!providerReady() ? t('needKey') : t('netOffline')} ${!providerReady() ? `<a href="#/profile">${t('goSettings')}</a>` : ''}</div>`}
  <div class="chat">${s.tutor.history.map(bubbleHtml).join('')}</div>
  <div class="composer">
    ${sttAvailable() ? `<button class="miclang" data-act="miclang">${micLang === 'ru-RU' ? t('micRu') : t('micFa')}</button><button class="mic" data-act="tmic">🎤</button>` : ''}
    <textarea rows="1" placeholder="${t('typeMsg')}" data-input></textarea>
    <button class="sendbtn" data-act="send">➤</button>
  </div></div>`;
}

function scrollChat() { const c = $('.chat'); if (c) c.scrollTop = c.scrollHeight; }

function offlineTaskText(tk) {
  if (tk.kind === 'say') return `${t('sayInRussian')} «${isFa() ? tk.a[3] : tk.a[4]}»`;
  return `${t('replyTo')}\n${tk.q[1]} (${isFa() ? tk.q[2] : ''}) — ${isFa() ? tk.q[3] : tk.q[4]}`;
}

async function sendTutor(text) {
  const s = store.state;
  text = text.trim();
  if (!text || busy) return;
  s.tutor.history.push({ role: 'user', text, off: !isOnline() });
  s.stats.tutorMsgs++;
  store.save();
  checkBadges();
  const chat = $('.chat');
  chat.insertAdjacentHTML('beforeend', bubbleHtml({ role: 'user', text }));
  if (isOnline()) {
    busy = true;
    const idx = s.tutor.history.length;
    chat.insertAdjacentHTML('beforeend', `<div class="msg bot typing" data-i="${idx}"><span class="avatar">👩‍🏫</span><div class="mtext">${t('thinking')}</div></div>`);
    scrollChat();
    const el = chat.lastElementChild.querySelector('.mtext');
    const r = await askOnline(s.tutor.mode, (snap) => { el.innerHTML = esc(snap.replace(/<note>[\s\S]*$/, '')).replace(/\n/g, '<br>'); scrollChat(); });
    busy = false;
    let msg;
    if (r.error === 'offline') { s.tutor.history.pop(); s.tutor.history.push({ role: 'user', text, off: true }); return offlineReply(text, chat.lastElementChild); }
    if (r.error) msg = { role: 'assistant', err: true, off: true, text: r.error === 'key' ? t('errKey') : r.error === 'rate' ? t('errRate') : `${t('errGeneric')} ${r.detail || ''}` };
    else if (r.refusal) msg = { role: 'assistant', err: true, off: true, text: t('errRefusal') };
    else msg = { role: 'assistant', text: extractNote(r.text) };
    s.tutor.history.push(msg);
    s.tutor.history = s.tutor.history.slice(-80);
    store.save();
    chat.lastElementChild.outerHTML = bubbleHtml(msg, s.tutor.history.length - 1);
    scrollChat();
    if (!msg.err && s.settings.autoSpeak) speakRussianParts(msg.text);
  } else {
    offlineReply(text);
  }
}

function offlineReply(text, replaceEl) {
  const s = store.state;
  let out = '';
  if (!offline.task) { offline.nextTask(); out = offlineTaskText(offline.task); }
  else {
    const r = offline.check(text);
    if (r.hint) out = `${t('hint')} ${r.target.split(' ').map((w, i) => (i === 0 ? w : w[0] + '…')).join(' ')}\n(${isFa() ? r.pr : ''})`;
    else {
      out = r.ok ? `✅ ${isFa() ? 'آفرین!' : 'Well done!'} ${r.target} (${isFa() ? r.pr : ''})` : `❌ ${t('correctAnswer')} ${r.target} (${isFa() ? r.pr : ''}) — ${Math.round(r.score * 100)}%`;
      if (r.ok) gainXP(3);
      offline.nextTask();
      out += `\n\n${offlineTaskText(offline.task)}`;
    }
  }
  const msg = { role: 'assistant', text: out, off: true };
  s.tutor.history.push(msg);
  store.save();
  const html = bubbleHtml(msg, s.tutor.history.length - 1);
  if (replaceEl) replaceEl.outerHTML = html; else $('.chat').insertAdjacentHTML('beforeend', html);
  scrollChat();
  if (s.settings.autoSpeak) speakRussianParts(out.split('\n\n')[0]);
}

// ——— مسیریابی ———
function render() {
  stopSpeaking(); stopListening(); speakSequence.stop = true;
  document.body.classList.remove('focus');
  const [, route = '', a, b] = location.hash.split('/');
  const tab = { '': 'home', lesson: 'home', review: 'review', tutor: 'tutor', library: 'library', alphabet: 'library', learned: 'library', dictionary: 'library', grammarref: 'library', profile: 'profile', placement: 'home' }[route] || 'home';
  $$('#nav a').forEach((el) => el.classList.toggle('on', el.dataset.tab === tab));
  const due = store.srsDue().length;
  $('#nav [data-tab=review] .dot').textContent = due ? (due > 99 ? '99+' : num(due)) : '';
  if (route === 'placement') return placementRun();
  const html = { lesson: () => lessonView(a, b), review: reviewView, tutor: tutorView, library: libraryView, alphabet: alphabetView, learned: learnedView, dictionary: dictionaryView, grammarref: grammarRefView, profile: profileView }[route]?.() ?? homeView();
  view.innerHTML = html;
  document.body.classList.toggle('chatmode', route === 'tutor');
  if (route === 'tutor') { scrollChat(); if (pendingAsk) { $('[data-input]').value = pendingAsk; pendingAsk = ''; } }
  if (route === 'dictionary') $('.dict').innerHTML = dictResults('');
  if (!['tutor'].includes(route)) window.scrollTo(0, 0);
  bindView();
}
let pendingAsk = '';
async function updateAudioCount() { const el = $('[data-audiocount]'); if (el) el.textContent = `${t('audioSaved')} ${num(await audioCacheCount())}`; }

function bindView() {
  const inp = $('[data-input]');
  if (inp) {
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendTutor(inp.value); inp.value = ''; } });
    inp.addEventListener('input', () => { inp.style.height = 'auto'; inp.style.height = `${Math.min(inp.scrollHeight, 120)}px`; });
  }
  const ds = $('[data-act=dictsearch]');
  if (ds) ds.addEventListener('input', () => ($('.dict').innerHTML = dictResults(ds.value)));
  $$('[data-set]').forEach((el) => el.addEventListener('change', () => {
    const k = el.dataset.set;
    const v = el.type === 'checkbox' ? el.checked : el.type === 'range' ? Number(el.value) : k === 'goal' ? Number(el.value) : el.value;
    store.state.settings[k] = v;
    store.save();
    applySettings();
    if (['lang', 'showPron', 'provider', 'ttsEngine', 'syncProvider', 'model'].includes(k)) render();
    if (k === 'ttsVoice') speak('Здравствуйте! Как у вас дела?');
    if (k === 'rate') { el.previousElementSibling.textContent = v; speak('Привет! Как дела?'); }
  }));
  updateAudioCount();
  const imp = $('[data-act=import]');
  if (imp) imp.addEventListener('change', async () => { try { store.import(await imp.files[0].text()); applySettings(); render(); toast('✓'); } catch (e) { toast('✗'); } });
}

// ——— کلیک‌ها (یک‌جا) ———
document.addEventListener('click', async (e) => {
  // پیوند به همین صفحه (مثلاً «بازگشت» بعد از بازی) باید صفحه را دوباره بسازد
  const link = e.target.closest('a[href^="#"]');
  if (link && link.getAttribute('href') === (location.hash || '#/') && !link.dataset.ask) { e.preventDefault(); render(); return; }
  const sayEl = e.target.closest('[data-say]');
  if (sayEl) { e.stopPropagation(); sayEl.classList.add('playing'); await speak(sayEl.dataset.say, { slow: !!sayEl.dataset.slow }); sayEl.classList.remove('playing'); return; }
  const sm = e.target.closest('[data-saymsg]');
  if (sm) { const m = store.state.tutor.history[Number(sm.dataset.saymsg)]; if (m) speakRussianParts(m.text); return; }
  const ask = e.target.closest('[data-ask]');
  if (ask) { pendingAsk = ask.dataset.ask; return; }
  const scen = e.target.closest('[data-scen]');
  if (scen) { const sc = scenarioById(scen.dataset.scen); store.state.tutor.scenario = sc.id; store.save(); $$('[data-scen]').forEach((b) => b.classList.toggle('on', b === scen)); sendTutor(t('roleStart', { s: `${sc.ic} ${tr(sc.t)}` })); return; }
  const mode = e.target.closest('[data-mode]');
  if (mode && mode.dataset.mode === 'role') { store.state.tutor.mode = 'role'; store.save(); render(); return; }
  if (mode) { store.state.tutor.mode = mode.dataset.mode; store.save(); $$('[data-mode]').forEach((b) => b.classList.toggle('on', b === mode)); const starters = { lesson: isFa() ? 'بیا درس امروز را تمرین کنیم.' : 'Let\'s practise today\'s lesson.', role: isFa() ? 'بیا نقش‌آفرینی کنیم!' : 'Let\'s do a role-play!', quiz: isFa() ? 'از من سؤال بپرس.' : 'Quiz me.', correct: isFa() ? 'می‌خواهم جمله‌هایم را اصلاح کنی.' : 'Please correct my sentences.', free: isFa() ? 'سلام ماشا! بیا آزاد صحبت کنیم.' : 'Hi Masha! Let\'s chat.' }; sendTutor(starters[mode.dataset.mode]); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const lid = Number(location.hash.split('/')[2]);
  switch (act) {
    case 'startquiz': return startLessonQuiz(lessonById(lid));
    case 'playdlg': {
      const l = lessonById(lid);
      speakSequence.stop = false;
      speakSequence(l.d.map((d) => d[1]), (i) => { $$('.bubble').forEach((b, k) => b.classList.toggle('active', k === i)); const b = $$('.bubble')[i]; if (b) b.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
      return;
    }
    case 'roleplay': {
      const l = lessonById(lid);
      const sp = [...new Set(l.d.map((d) => d[0]))];
      dialogueRole[lid] = dialogueRole[lid] ? null : sp[1] || sp[0];
      return render();
    }
    case 'dlgmic': {
      const l = lessonById(lid); const i = Number(el.dataset.i); const bub = el.closest('.bubble');
      await micCheck(el, l.d[i][1], bub.querySelector('.heard'), () => bub.classList.remove('hidden'));
      return;
    }
    case 'spmic': return micCheck(el, el.dataset.text, el.closest('.pcard').querySelector('.heard'));
    case 'flash': return flashSession();
    case 'flip': return $('.flash')?.classList.add('flipped'), $('.fbtns')?.classList.add('flipped');
    case 'unfocus': return document.body.classList.remove('focus');
    case 'practiceall': return practiceAll();
    case 'send': { const inp = $('[data-input]'); sendTutor(inp.value); inp.value = ''; return; }
    case 'miclang': micLang = micLang === 'ru-RU' ? 'fa-IR' : 'ru-RU'; el.textContent = micLang === 'ru-RU' ? t('micRu') : t('micFa'); return;
    case 'tmic': {
      el.classList.add('rec');
      try { const alts = await listen(micLang); el.classList.remove('rec'); if (alts[0]) sendTutor(alts[0]); } catch (err) { el.classList.remove('rec'); toast(err.message === 'not-allowed' ? t('micDenied') : t('sttOffline')); }
      return;
    }
    case 'clearchat': store.state.tutor.history = []; offline.task = null; store.save(); return render();
    case 'savekey': $$('[data-sk]').forEach((inp) => (store.state.settings[inp.dataset.sk] = inp.value.trim())); store.save(); toast(t('saved')); if (syncConfigured()) syncNow(); return render();
    case 'newcode': { const inp = $('[data-sk=syncCode]'); if (inp) inp.value = newSyncCode(); return; }
    case 'syncnow': {
      $$('[data-sk]').forEach((inp) => (store.state.settings[inp.dataset.sk] = inp.value.trim())); store.save();
      if (!syncConfigured()) { toast(t('syncFail') + ' ' + (isFa() ? 'تنظیمات ناقص است' : 'incomplete settings')); return; }
      const ok = await syncNow();
      toast(ok ? t('syncOk') : `${t('syncFail')} ${esc(syncState.error)}`, 4000);
      return render();
    }
    case 'dlaudio': {
      if (!navigator.onLine || !onlineTtsReady()) { toast(t('needTtsKey')); return; }
      const texts = LESSONS.flatMap((l) => [...l.w.map((w) => w[0]), ...l.p.map((p) => p[0]), ...l.d.map((d) => d[1]), ...l.gr.ex.map((x) => x[0])]);
      el.disabled = true;
      const r = await prefetchAudio(texts, (d, n) => { el.textContent = `⬇️ ${num(d)}/${num(n)}`; });
      el.disabled = false; el.textContent = `⬇️ ${t('dlAudio')}`;
      toast(t('dlAudioDone', { n: num(r.total - r.failed) }) + (r.failed ? ` · ⚠️ ${num(r.failed)}` : ''), 4000);
      updateAudioCount();
      return;
    }
    case 'wodadd': store.srsAdd(todaysWords()); toast(t('added')); checkBadges(); return;
    case 'wodquiz': return wodQuiz();
    case 'gmatch': return startGame(matchGame);
    case 'gspeed': return startGame(speedGame);
    case 'install': if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; } return;
    case 'export': {
      const blob = new Blob([store.export()], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `rusyar-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
      return;
    }
    case 'reset': if (confirm(t('resetConfirm'))) { store.reset(); render(); } return;
    default:
  }
});
// کلیک روی خط پنهان گفتگو آن را نشان می‌دهد
document.addEventListener('click', (e) => { const b = e.target.closest('.bubble.hidden'); if (b && !e.target.closest('button')) b.classList.remove('hidden'); });

async function micCheck(btn, target, out, onOk) {
  btn.classList.add('rec'); out.textContent = t('listening');
  try {
    const alts = await listen('ru-RU');
    btn.classList.remove('rec');
    if (!alts.length) { out.textContent = t('tryAgain'); return; }
    const m = bestMatch(alts, target);
    store.state.stats.spoken++;
    const pct = Math.round(m.score * 100);
    const cls = m.score >= 0.85 ? 'ok' : m.score >= 0.6 ? 'mid' : 'bad';
    out.innerHTML = `<span class="score ${cls}">${num(pct)}%</span> ${t('heard')} ${ru(m.text)}<br>${m.score >= 0.85 ? t('great') : m.score >= 0.6 ? t('good') : t('tryAgain')}`;
    if (m.score >= 0.6) { gainXP(m.score >= 0.85 ? 3 : 1); onOk && onOk(); } else store.save();
  } catch (err) {
    btn.classList.remove('rec');
    out.textContent = err.message === 'not-allowed' ? t('micDenied') : err.message === 'network' ? t('sttOffline') : t('tryAgain');
  }
}

window.addEventListener('hashchange', render);
// تغییر وضعیت اینترنت: صفحه‌هایی که وضعیت آنلاین را نشان می‌دهند به‌روز می‌شوند
const netAware = () => ['', '#', '#/', '#/tutor', '#/profile'].includes(location.hash) && !document.body.classList.contains('focus');
window.addEventListener('online', () => netAware() && render());
window.addEventListener('offline', () => netAware() && render());
syncState.listeners.add(() => {
  const el = $('[data-syncstatus]'); if (el) el.innerHTML = syncStatusText();
  // بعد از دریافت پیشرفت از ابر، صفحه اصلی و مرور تازه می‌شوند
  if (!syncState.busy && ['', '#', '#/', '#/review'].includes(location.hash) && !document.body.classList.contains('focus')) render();
});
startAutoSync();
applySettings();
render();

// ——— سرویس‌ورکر برای نصب و کار آفلاین ———
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').then((reg) => {
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      nw && nw.addEventListener('statechange', () => {
        if (nw.state === 'installed') {
          if (navigator.serviceWorker.controller) {
            const el = document.createElement('button'); el.className = 'toast show update'; el.textContent = t('updateReady');
            el.onclick = () => { nw.postMessage('skip'); location.reload(); };
            document.body.appendChild(el);
          } else toast(t('offlineReady'));
        }
      });
    });
  }).catch(() => {});
}
