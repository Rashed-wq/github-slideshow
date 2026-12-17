// صدا: خواندن متن روسی (TTS) و تشخیص گفتار (STT)
import { store } from './store.js';

const synth = window.speechSynthesis;
let voices = [];
function loadVoices() { voices = synth ? synth.getVoices() : []; }
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }

export function ruVoices() { return voices.filter((v) => /^ru/i.test(v.lang)); }

function bestVoice() {
  const list = ruVoices();
  const chosen = store.state.settings.voice;
  if (chosen) { const v = list.find((x) => x.voiceURI === chosen); if (v) return v; }
  // صدای طبیعی‌تر را ترجیح بده
  const score = (v) => (/natural|neural|online|premium|enhanced/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 3 : 0) + (/samsung/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1);
  return list.sort((a, b) => score(b) - score(a))[0] || null;
}

export const ttsAvailable = () => !!synth;
export const hasRuVoice = () => ruVoices().length > 0;

const clean = (s) => s.replace(/\u0301/g, '').replace(/[«»]/g, '').replace(/\s*—\s*/g, ', ');

export function speak(text, { slow = false, lang = 'ru-RU' } = {}) {
  return new Promise((resolve) => {
    if (!synth || !text) return resolve();
    synth.cancel();
    const u = new SpeechSynthesisUtterance(clean(text));
    u.lang = lang;
    const v = lang.startsWith('ru') ? bestVoice() : null;
    if (v) u.voice = v;
    u.rate = (store.state.settings.rate || 0.9) * (slow ? 0.65 : 1);
    u.onend = u.onerror = () => resolve();
    synth.speak(u);
    // بعضی گوشی‌ها onend را نمی‌فرستند
    setTimeout(resolve, 1500 + text.length * 180);
  });
}
export const stopSpeaking = () => synth && synth.cancel();

export async function speakSequence(lines, onLine) {
  for (let i = 0; i < lines.length; i++) {
    onLine && onLine(i);
    await speak(lines[i]);
    await new Promise((r) => setTimeout(r, 350));
    if (speakSequence.stop) { speakSequence.stop = false; break; }
  }
  onLine && onLine(-1);
}

// فقط بخش‌های روسی یک متن را می‌خواند
export function speakRussianParts(text) {
  const parts = text.replace(/<note>[\s\S]*?<\/note>/g, '').replace(/\([^)]*\)/g, ' ').match(/[А-Яа-яЁё][А-Яа-яЁё0-9\s,.!?:;\-–]*/g);
  if (!parts) return Promise.resolve();
  const joined = parts.map((p) => p.trim()).filter((p) => p.length > 1).join('. ');
  return speak(joined);
}

// ——— تشخیص گفتار ———
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const sttAvailable = () => !!SR;

export function listen(lang = 'ru-RU') {
  return new Promise((resolve, reject) => {
    if (!SR) return reject(new Error('nostt'));
    stopSpeaking();
    const r = new SR();
    r.lang = lang;
    r.interimResults = false;
    r.maxAlternatives = 5;
    r.continuous = false;
    let done = false;
    r.onresult = (e) => {
      done = true;
      const alts = [];
      for (let i = 0; i < e.results[0].length; i++) alts.push(e.results[0][i].transcript);
      resolve(alts);
    };
    r.onerror = (e) => { done = true; reject(new Error(e.error || 'error')); };
    r.onend = () => { if (!done) resolve([]); };
    listen.current = r;
    r.start();
  });
}
export const stopListening = () => { try { listen.current && listen.current.stop(); } catch (e) { /* ignore */ } };

// ——— مقایسه متن ———
export const norm = (s) => s.toLowerCase().replace(/\u0301/g, '').replace(/ё/g, 'е').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();

function lev(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
export function similarity(a, b) {
  a = norm(a); b = norm(b);
  if (!a && !b) return 1;
  return 1 - lev(a, b) / Math.max(a.length, b.length);
}
export const bestMatch = (alts, target) => alts.reduce((best, a) => { const s = similarity(a, target); return s > best.score ? { text: a, score: s } : best; }, { text: alts[0] || '', score: 0 });

// ——— حروف‌نویسی لاتین (برای حالت انگلیسی) ———
const MAP = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '\'', э: 'e', ю: 'yu', я: 'ya' };
export function translit(s) {
  return s.replace(/[А-Яа-яЁё]/g, (ch) => {
    const low = ch.toLowerCase();
    const r = MAP[low] ?? ch;
    return ch === low ? r : r.charAt(0).toUpperCase() + r.slice(1);
  });
}
