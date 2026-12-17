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

// ——— صدای آنلاین باکیفیت (OpenAI / Google Cloud) با حافظه آفلاین ———
export const TTS_VOICES = {
  openai: ['nova', 'shimmer', 'coral', 'sage', 'alloy', 'ballad', 'ash', 'echo', 'onyx', 'fable'],
  google: ['ru-RU-Wavenet-A', 'ru-RU-Wavenet-B', 'ru-RU-Wavenet-C', 'ru-RU-Wavenet-D', 'ru-RU-Wavenet-E', 'ru-RU-Standard-A', 'ru-RU-Standard-B', 'ru-RU-Standard-C', 'ru-RU-Standard-D', 'ru-RU-Standard-E'],
};
const AUDIO_CACHE = 'rusyar-audio';
const audio = typeof Audio !== 'undefined' ? new Audio() : null;
let audioToken = 0;
let pendingAudio = null;

function onlineVoice() {
  const s = store.state.settings;
  const list = TTS_VOICES[s.ttsEngine] || [];
  return list.includes(s.ttsVoice) ? s.ttsVoice : list[0];
}
export function onlineTtsReady() {
  const s = store.state.settings;
  if (s.ttsEngine === 'openai') return !!s.openaiKey;
  if (s.ttsEngine === 'google') return !!(s.googleTtsKey || s.geminiKey);
  return false;
}
const audioKey = (engine, voice, text) => `https://rusyar.local/tts/${engine}/${voice}/${encodeURIComponent(text)}`;

async function synthOnline(engine, voice, text) {
  const s = store.state.settings;
  if (engine === 'openai') {
    const res = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.openaiKey}` },
      body: JSON.stringify({ model: 'gpt-4o-mini-tts', voice, input: text, response_format: 'mp3', instructions: 'Speak natural, clear, native Russian (Moscow standard pronunciation) in a warm teacher voice at a calm pace.' }),
    });
    if (!res.ok) throw new Error(`tts ${res.status}`);
    return res.blob();
  }
  const res = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(s.googleTtsKey || s.geminiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ input: { text }, voice: { languageCode: 'ru-RU', name: voice }, audioConfig: { audioEncoding: 'MP3' } }),
  });
  if (!res.ok) throw new Error(`tts ${res.status}`);
  const j = await res.json();
  const bin = atob(j.audioContent);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: 'audio/mpeg' });
}

// فایل صوتی را از حافظه یا اینترنت می‌گیرد و برای استفاده آفلاین ذخیره می‌کند
async function getAudio(text, { fetchIfMissing = true } = {}) {
  const engine = store.state.settings.ttsEngine;
  const voice = onlineVoice();
  const key = audioKey(engine, voice, text);
  const cache = 'caches' in self ? await caches.open(AUDIO_CACHE) : null;
  const hit = cache && (await cache.match(key));
  if (hit) return hit.blob();
  if (!fetchIfMissing || !navigator.onLine || !onlineTtsReady()) return null;
  const blob = await synthOnline(engine, voice, text);
  if (cache) await cache.put(key, new Response(blob, { headers: { 'Content-Type': 'audio/mpeg' } }));
  return blob;
}

function playBlob(blob, slow) {
  return new Promise((resolve) => {
    const my = ++audioToken;
    pendingAudio = resolve;
    const url = URL.createObjectURL(blob);
    audio.src = url;
    audio.playbackRate = Math.max(0.5, Math.min(1.5, ((store.state.settings.rate || 0.9) / 0.9) * (slow ? 0.7 : 1)));
    const end = () => { URL.revokeObjectURL(url); if (my === audioToken) resolve(true); };
    audio.onended = end;
    audio.onerror = () => { URL.revokeObjectURL(url); resolve(false); };
    audio.play().catch(() => resolve(false));
  });
}

function speakDevice(text, { slow = false, lang = 'ru-RU' } = {}) {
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

// آنلاین: صدای عصبی طبیعی (و ذخیره برای آفلاین) — آفلاین یا خطا: صدای دستگاه
export async function speak(text, opts = {}) {
  if (!text) return;
  const lang = opts.lang || 'ru-RU';
  if (audio && lang.startsWith('ru') && store.state.settings.ttsEngine !== 'device') {
    try {
      const blob = await getAudio(clean(text));
      if (blob) { stopSpeaking(); if (await playBlob(blob, opts.slow)) return; }
    } catch (e) { console.warn('online tts failed, using device voice', e); }
  }
  return speakDevice(text, opts);
}

// دانلود صدای باکیفیت همه درس‌ها برای استفاده آفلاین
export async function prefetchAudio(texts, onProgress) {
  const list = [...new Set(texts.map(clean).filter(Boolean))];
  let done = 0, failed = 0, i = 0;
  const worker = async () => {
    while (i < list.length) {
      const t = list[i++];
      try { await getAudio(t); } catch { failed++; }
      onProgress && onProgress(++done, list.length, failed);
    }
  };
  await Promise.all([1, 2, 3, 4].map(worker));
  return { total: list.length, failed };
}
export async function audioCacheCount() {
  if (!('caches' in self)) return 0;
  return (await (await caches.open(AUDIO_CACHE)).keys()).length;
}

export const stopSpeaking = () => { audioToken++; if (audio) { audio.pause(); audio.onended = null; } if (pendingAudio) { const r = pendingAudio; pendingAudio = null; r(true); } if (synth) synth.cancel(); };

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
