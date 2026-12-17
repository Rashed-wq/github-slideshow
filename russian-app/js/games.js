// بازی‌های هوشمند: جفت‌یابی و دور سرعتی
import { t, isFa, num } from './i18n.js';
import { esc, ru, shuffle, pick, beep, $, $$ } from './ui.js';
import { speak } from './speech.js';
import { store } from './store.js';

const mean = (w) => (isFa() ? w.fa : w.en);

// جفت‌یابی: کلمه روسی را به معنی‌اش وصل کنید
export function matchGame(root, words, onDone) {
  const rounds = 3;
  let round = 0, score = 0, mistakes = 0;
  const t0 = Date.now();
  const used = new Set();
  function draw() {
    if (round >= rounds) return finish();
    const set = pick(words.filter((w) => !used.has(w.ru)), 5);
    if (set.length < 3) return finish();
    set.forEach((w) => used.add(w.ru));
    const left = shuffle(set.map((w, i) => ({ i, w })));
    const right = shuffle(set.map((w, i) => ({ i, w })));
    root.innerHTML = `<div class="qbar"><button class="icon" data-g="quit">✕</button><div class="progress"><i style="width:${(round / rounds) * 100}%"></i></div><span class="qcount">${num(round + 1)}/${num(rounds)}</span></div>
      <h3 class="center">🧩 ${t('gameMatch')}</h3><p class="hint center">${t('gameMatchHelp')}</p>
      <div class="match"><div class="mcol">${left.map((x) => `<button class="mcard" data-side="l" data-i="${x.i}">${ru(x.w.ru)}</button>`).join('')}</div>
      <div class="mcol">${right.map((x) => `<button class="mcard" data-side="r" data-i="${x.i}">${esc(mean(x.w))}</button>`).join('')}</div></div>`;
    let sel = null, remaining = set.length;
    const clearSel = () => $$('.mcard.sel', root).forEach((x) => x.classList.toggle('sel', false));
    $$('.mcard', root).forEach((b) => (b.onclick = () => {
      if (b.classList.contains('gone')) return;
      if (b.dataset.side === 'l') speak(set[b.dataset.i].ru);
      if (!sel || sel.dataset.side === b.dataset.side) { clearSel(); sel = b; b.classList.add('sel'); return; }
      if (sel.dataset.i === b.dataset.i) {
        beep(true); score++;
        [sel, b].forEach((x) => { x.classList.toggle('sel', false); x.classList.add('gone'); });
        sel = null;
        remaining--;
        if (remaining === 0) { round++; setTimeout(draw, 450); }
      } else {
        beep(false); mistakes++;
        const a = sel;
        [a, b].forEach((x) => x.classList.add('shake'));
        setTimeout(() => [a, b].forEach((x) => { x.classList.toggle('shake', false); x.classList.toggle('sel', false); }), 450);
        sel = null;
      }
    }));
    $('[data-g=quit]', root).onclick = () => onDone(null);
  }
  function finish() {
    const secs = Math.round((Date.now() - t0) / 1000);
    const xp = score * 2 + Math.floor(Math.max(0, 30 - mistakes * 3) / 3);
    onDone({ score, mistakes, secs, xp, title: t('gameMatch'), line: `${num(score)} ${t('pairs')} · ${num(mistakes)} ${t('mistakes')} · ${num(secs)}″` });
  }
  draw();
}

// دور سرعتی: ۶۰ ثانیه — معنی درست است یا نه؟
export function speedGame(root, words, onDone) {
  const END = Date.now() + 60000;
  let score = 0, total = 0, streak = 0, best = 0, cur = null, timer = null;
  function next() {
    const w = pick(words, 1)[0];
    const truth = Math.random() < 0.5;
    const shown = truth ? w : pick(words.filter((x) => x.ru !== w.ru && mean(x) !== mean(w)), 1)[0] || w;
    cur = { w, ok: shown === w };
    $('.speedq', root).innerHTML = `${ru(w.ru, 'huge')}<div class="eq">=</div><div class="speedm">${esc(mean(shown))}</div>`;
    speak(w.ru);
  }
  function answer(yes) {
    total++;
    const right = yes === cur.ok;
    store.answer(right);
    if (right) { score++; streak++; best = Math.max(best, streak); beep(true); } else { streak = 0; beep(false); }
    const card = $('.speedq', root);
    card.classList.toggle('good', false); card.classList.toggle('bad', false);
    void card.offsetWidth;
    card.classList.add(right ? 'good' : 'bad');
    $('.speedscore', root).textContent = `${num(score)} ✓ · 🔥 ${num(streak)}`;
    next();
  }
  root.innerHTML = `<div class="qbar"><button class="icon" data-g="quit">✕</button><div class="progress"><i class="speedbar" style="width:100%"></i></div><span class="qcount speedtime">${num(60)}</span></div>
    <h3 class="center">⚡ ${t('gameSpeed')}</h3><p class="hint center">${t('gameSpeedHelp')}</p>
    <div class="speedq card center"></div><p class="center speedscore">${num(0)} ✓</p>
    <div class="grade"><button class="btn danger big" data-g="no">✗ ${t('wrong')}</button><button class="btn success big" data-g="yes">✓ ${t('right')}</button></div>`;
  $('[data-g=yes]', root).onclick = () => answer(true);
  $('[data-g=no]', root).onclick = () => answer(false);
  $('[data-g=quit]', root).onclick = () => { clearInterval(timer); onDone(null); };
  timer = setInterval(() => {
    const left = Math.max(0, END - Date.now());
    const bar = $('.speedbar', root);
    if (!bar) { clearInterval(timer); return; }
    bar.style.width = `${(left / 60000) * 100}%`;
    $('.speedtime', root).textContent = num(Math.ceil(left / 1000));
    if (!left) { clearInterval(timer); store.save(); onDone({ score, total, xp: score * 2 + best, title: t('gameSpeed'), line: `${num(score)}/${num(total)} · 🔥 ${num(best)}` }); }
  }, 200);
  next();
}

// کلمات روز: هر روز ۵ کلمه ثابت از درس‌های بازشده
export function wordsOfDay(allWords, unlockedLessonIds, date) {
  const pool = allWords.filter((w) => unlockedLessonIds.includes(w.lesson));
  let seed = [...date].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const arr = [...pool];
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr.slice(0, 5);
}
