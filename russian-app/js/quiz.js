// ساخت و اجرای امتحان‌ها (الهام‌گرفته از دولینگو)
import { t, tr, isFa } from './i18n.js';
import { store } from './store.js';
import { LESSONS, ALL_WORDS } from './data.js';
import { esc, ru, pron, shuffle, pick, beep } from './ui.js';
import { speak, listen, sttAvailable, bestMatch, norm, stopListening } from './speech.js';

const hasCyr = (s) => /[А-Яа-яЁё]/.test(s);
const optHtml = (s) => (hasCyr(s) ? ru(s) : esc(s));
const mean = (w) => (isFa() ? w.fa : w.en);
const toW = (a, lesson) => ({ ru: a[0], pr: a[1], fa: a[2], en: a[3], lesson });

function distractors(correct, pool, key, n = 2) {
  const seen = new Set([correct[key]]);
  const out = [];
  for (const w of shuffle(pool)) { if (!seen.has(w[key])) { seen.add(w[key]); out.push(w); } if (out.length >= n) break; }
  return out;
}

function mcMeaning(w, pool) {
  const opts = shuffle([w, ...distractors(w, pool, isFa() ? 'fa' : 'en')]);
  return { type: 'mc', kind: 'meaning', title: t('chooseMeaning'), prompt: `${ru(w.ru, 'big')}${pron(w.ru, w.pr)}`, say: w.ru, options: opts.map((o) => esc(mean(o))), answer: opts.indexOf(w), item: w };
}
function mcRussian(w, pool) {
  const opts = shuffle([w, ...distractors(w, pool, 'ru')]);
  return { type: 'mc', kind: 'russian', title: t('chooseRussian'), prompt: `<span class="big">${esc(mean(w))}</span>`, options: opts.map((o) => ru(o.ru)), answer: opts.indexOf(w), item: w, sayAfter: w.ru };
}
function mcListen(w, pool) {
  const opts = shuffle([w, ...distractors(w, pool, 'ru', 3)]);
  return { type: 'mc', kind: 'listen', title: t('listenChoose'), prompt: '<button class="bigsay" data-say-q>🔊</button>', say: w.ru, autoplay: true, options: opts.map((o) => ru(o.ru)), answer: opts.indexOf(w), item: w };
}
function buildQ(p, pool) {
  const tokens = p.ru.split(/\s+/);
  const extra = pick(pool.filter((x) => !tokens.includes(x.ru) && !x.ru.includes(' ')), 2).map((x) => x.ru);
  return { type: 'build', title: t('buildSentence'), prompt: `<span class="big">${esc(mean(p))}</span>`, target: p.ru, tokens: shuffle([...tokens, ...extra]), item: p };
}
function grammarQ(q) {
  return { type: 'mc', kind: 'grammar', title: t('grammarQ'), prompt: `<span class="big">${optHtml(isFa() ? q[0] : q[1])}</span>`, options: q[2].map(optHtml), answer: q[3], raw: q };
}
function speakQ(p) { return { type: 'speak', title: t('speakPhrase'), target: p.ru, item: p }; }

export function buildLessonQuiz(lesson) {
  const words = lesson.w.map((a) => toW(a, lesson.id));
  const phrases = lesson.p.map((a) => toW(a, lesson.id));
  const pool = words.length >= 6 ? words : [...words, ...ALL_WORDS];
  const ws = shuffle(words);
  const qs = [
    ...ws.slice(0, 4).map((w) => mcMeaning(w, pool)),
    ...ws.slice(4, 6).map((w) => mcRussian(w, pool)),
    ...ws.slice(6, 8).map((w) => mcListen(w, pool)),
    ...pick(phrases.filter((p) => p.ru.split(' ').length >= 3 && p.ru.split(' ').length <= 8), 2).map((p) => buildQ(p, words)),
    ...lesson.q.map(grammarQ),
  ];
  const out = shuffle(qs);
  if (sttAvailable()) out.push(speakQ(pick(phrases, 1)[0]));
  return out;
}

export function buildWordsQuiz(words, n = 12) {
  const pool = words.length >= 6 ? words : ALL_WORDS;
  return pick(words, n).map((w, i) => (i % 3 === 0 ? mcRussian(w, pool) : i % 3 === 1 ? mcMeaning(w, pool) : mcListen(w, pool)));
}

// آزمون تعیین سطح: یک سؤال گرامر از درس‌های مختلف
export const PLACEMENT_LESSONS = [1, 3, 5, 8, 10, 12, 15, 17, 20, 22, 25, 28];
export function buildPlacement() {
  return PLACEMENT_LESSONS.map((id) => { const l = LESSONS.find((x) => x.id === id); const q = grammarQ(pick(l.q, 1)[0]); q.lesson = id; return q; });
}

// ——— اجرای امتحان ———
export function runQuiz(root, questions, { onDone, xpPer = 10 } = {}) {
  let i = 0, correct = 0, total = 0;
  const results = [];

  function header() {
    return `<div class="qbar"><button class="icon" data-q="quit">✕</button><div class="progress"><i style="width:${(i / questions.length) * 100}%"></i></div><span class="qcount">${i + 1}/${questions.length}</span></div>`;
  }

  function render() {
    stopListening();
    const q = questions[i];
    if (!q) return finish();
    let body = '';
    if (q.type === 'mc') {
      body = `<div class="qprompt">${q.prompt}</div><div class="opts">${q.options.map((o, k) => `<button class="opt" data-opt="${k}">${o}</button>`).join('')}</div>`;
    } else if (q.type === 'build') {
      body = `<div class="qprompt">${q.prompt}</div><div class="built" dir="ltr"></div><div class="tokens" dir="ltr">${q.tokens.map((tk, k) => `<button class="tok" data-tok="${k}" lang="ru">${esc(tk)}</button>`).join('')}</div><button class="btn primary wide" data-q="check" disabled>${t('check')}</button>`;
    } else if (q.type === 'speak') {
      body = `<div class="qprompt">${ru(q.target, 'big')}${pron(q.target, q.item.pr)}<div class="mean">${esc(tr([q.item.fa, q.item.en]))}</div></div>
      <div class="row center"><button class="say" data-say="${esc(q.target)}">🔊</button><button class="say slow" data-say="${esc(q.target)}" data-slow="1">🐢</button></div>
      <button class="mic big" data-q="mic">🎤</button><div class="heard"></div>
      <button class="btn ghost wide" data-q="skip">${t('skip')}</button>`;
    }
    root.innerHTML = `${header()}<div class="qcard"><h3 class="qtitle">${q.title}</h3>${body}</div><div class="qfeedback"></div>`;
    if (q.autoplay) setTimeout(() => speak(q.say), 250);
    bind(q);
  }

  function feedback(ok, q, extra = '') {
    if (q.type !== 'speak' || ok !== null) { total++; if (ok) correct++; store.answer(!!ok); }
    results.push({ q, ok });
    beep(!!ok);
    let ans = '';
    if (!ok && q.type === 'mc') ans = `<div>${t('correctAnswer')} <b>${q.options[q.answer]}</b></div>`;
    if (!ok && q.type === 'build') ans = `<div>${t('correctAnswer')} ${ru(q.target)}</div>`;
    const fb = root.querySelector('.qfeedback');
    fb.className = `qfeedback show ${ok ? 'ok' : 'bad'}`;
    fb.innerHTML = `<div class="fbtext"><b>${ok ? t('correct') : t('wrong')}</b>${ans}${extra}</div><button class="btn ${ok ? 'success' : 'danger'} wide" data-q="next">${t('next')}</button>`;
    const sayText = q.sayAfter || q.say || q.target;
    if (sayText) setTimeout(() => speak(sayText), 200);
    fb.querySelector('[data-q=next]').onclick = () => { i++; render(); };
  }

  function bind(q) {
    root.querySelector('[data-q=quit]').onclick = () => { stopListening(); onDone && onDone(null); };
    const sq = root.querySelector('[data-say-q]');
    if (sq) sq.onclick = () => speak(q.say);
    if (q.type === 'mc') {
      root.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
        if (root.querySelector('.qfeedback.show')) return;
        const k = Number(b.dataset.opt);
        const ok = k === q.answer;
        b.classList.add(ok ? 'right' : 'wrongopt');
        root.querySelectorAll('.opt')[q.answer].classList.add('right');
        feedback(ok, q);
      }));
    } else if (q.type === 'build') {
      const built = root.querySelector('.built');
      const check = root.querySelector('[data-q=check]');
      const chosen = [];
      const draw = () => {
        built.innerHTML = chosen.map((k, idx) => `<button class="tok in" data-rm="${idx}" lang="ru">${esc(q.tokens[k])}</button>`).join('');
        root.querySelectorAll('.tokens .tok').forEach((b) => b.classList.toggle('used', chosen.includes(Number(b.dataset.tok))));
        check.disabled = !chosen.length;
        built.querySelectorAll('[data-rm]').forEach((b) => (b.onclick = () => { chosen.splice(Number(b.dataset.rm), 1); draw(); }));
      };
      root.querySelectorAll('.tokens .tok').forEach((b) => (b.onclick = () => { const k = Number(b.dataset.tok); if (!chosen.includes(k)) { chosen.push(k); speak(q.tokens[k]); draw(); } }));
      check.onclick = () => {
        if (root.querySelector('.qfeedback.show')) return;
        const ans = chosen.map((k) => q.tokens[k]).join(' ');
        feedback(norm(ans) === norm(q.target), q);
      };
    } else if (q.type === 'speak') {
      const heard = root.querySelector('.heard');
      const mic = root.querySelector('[data-q=mic]');
      mic.onclick = async () => {
        mic.classList.add('rec'); heard.textContent = t('listening');
        try {
          const alts = await listen('ru-RU');
          mic.classList.remove('rec');
          if (!alts.length) { heard.textContent = t('tryAgain'); return; }
          const m = bestMatch(alts, q.target);
          store.state.stats.spoken++;
          const pct = Math.round(m.score * 100);
          heard.innerHTML = `${t('heard')} ${ru(m.text)} — <b>${pct}%</b>`;
          if (m.score >= 0.6) feedback(true, q, `<div>${m.score >= 0.85 ? t('great') : t('good')}</div>`);
          else heard.innerHTML += `<div>${t('tryAgain')}</div>`;
        } catch (e) {
          mic.classList.remove('rec');
          heard.textContent = e.message === 'not-allowed' ? t('micDenied') : e.message === 'network' ? t('sttOffline') : t('tryAgain');
        }
      };
      root.querySelector('[data-q=skip]').onclick = () => { results.push({ q, ok: null }); i++; render(); };
    }
  }

  function finish() {
    const score = total ? correct / total : 0;
    onDone && onDone({ score, correct, total, results, xp: correct * xpPer });
  }

  render();
}
