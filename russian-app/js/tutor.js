// معلم هوشمند «ماشا»: آنلاین با Claude / OpenAI / Gemini / سرور اختصاصی، آفلاین با تمرین‌های از پیش آماده
import { store } from './store.js';
import { LESSONS, lessonById } from './data.js';
import { similarity, norm } from './speech.js';
import { pick } from './ui.js';

let AnthropicMod = null;
async function getClient(key) {
  if (!AnthropicMod) AnthropicMod = (await import('./lib/anthropic.mjs')).default;
  return { Anthropic: AnthropicMod, client: new AnthropicMod({ apiKey: key, dangerouslyAllowBrowser: true }) };
}

export const MODELS = [
  { id: 'claude-opus-5-5', name: 'Claude Opus 5.5 (بهترین کیفیت / best)' },
  { id: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5 (متعادل / balanced)' },
  { id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5 (سریع و ارزان / fast & cheap)' },
];

// ارائه‌دهنده‌های هوش مصنوعی آنلاین
export const PROVIDERS = [
  { id: 'anthropic', name: 'Anthropic Claude', keyField: 'apiKey', ph: 'sk-ant-...' },
  { id: 'openai', name: 'OpenAI (ChatGPT)', keyField: 'openaiKey', ph: 'sk-...', modelField: 'openaiModel' },
  { id: 'gemini', name: 'Google Gemini', keyField: 'geminiKey', ph: 'AIza...', modelField: 'geminiModel' },
  { id: 'custom', name: 'Custom backend (OpenAI-compatible)', keyField: 'customKey', ph: 'optional', modelField: 'customModel' },
];
export const providerInfo = () => PROVIDERS.find((p) => p.id === store.state.settings.provider) || PROVIDERS[0];
export function providerReady() {
  const s = store.state.settings, p = providerInfo();
  return p.id === 'custom' ? !!s.customUrl : !!s[p.keyField];
}
export const isOnline = () => providerReady() && navigator.onLine;

// سناریوهای نقش‌آفرینی آنلاین
export const SCENARIOS = [
  { id: 'cafe', ic: '☕', t: ['کافه', 'Café'], d: 'At a café in Moscow. You are a friendly waiter/waitress (официант). The learner orders drinks and food, asks about the menu, special wishes, and finally asks for the bill and pays.' },
  { id: 'airport', ic: '✈️', t: ['فرودگاه', 'Airport'], d: 'At Sheremetyevo airport. Play several roles in turn: check-in agent, passport control officer, then lost-baggage desk. The learner checks in, answers border questions (purpose of visit, length of stay) and reports a lost suitcase.' },
  { id: 'shopping', ic: '🛍️', t: ['خرید', 'Shopping'], d: 'In a clothes shop and then at a market. You are the shop assistant / market seller. The learner asks for sizes, colours, tries things on, asks prices, bargains politely and pays by card or cash.' },
  { id: 'friends', ic: '🤝', t: ['دوست‌یابی', 'Making friends'], d: 'At a friend\'s birthday party in Saint Petersburg. You are a curious, friendly Russian of the learner\'s age. Get to know each other: names, where from, work, hobbies, music, food; finally exchange contacts and plan to meet again.' },
  { id: 'hotel', ic: '🏨', t: ['هتل', 'Hotel'], d: 'At a hotel reception. You are the receptionist. The learner checks in, asks about breakfast, Wi-Fi and the room, reports a problem in the room and checks out.' },
  { id: 'taxi', ic: '🚕', t: ['تاکسی و مسیر', 'Taxi & directions'], d: 'First you are a taxi driver, then a passer-by on the street. The learner gives the address, chats briefly, pays, then asks for directions to the metro and a pharmacy.' },
  { id: 'doctor', ic: '🩺', t: ['پزشک و داروخانه', 'Doctor & pharmacy'], d: 'At a clinic and a pharmacy. You are the doctor, then the pharmacist. The learner describes symptoms, answers questions and buys medicine.' },
  { id: 'business', ic: '💼', t: ['جلسه کاری', 'Business meeting'], d: 'A business meeting with a Russian supplier. You are the sales manager. The learner introduces their company, discusses prices, quantities, delivery dates and payment terms, and negotiates a discount.' },
  { id: 'lesson', ic: '📘', t: ['سناریوی درس امروز', 'Today\'s lesson scenario'], d: null },
];
export const scenarioById = (id) => SCENARIOS.find((x) => x.id === id) || SCENARIOS[0];

function currentLesson() {
  const done = LESSONS.filter((l) => store.isDone(l.id));
  const next = LESSONS.find((l) => !store.isDone(l.id)) || LESSONS[LESSONS.length - 1];
  return { done, next };
}

function weakWords() {
  return Object.entries(store.state.srs).filter(([, v]) => v.b <= 1 && v.l).slice(0, 15).map(([k]) => k);
}

function profile() {
  const s = store.state;
  const { done, next } = currentLesson();
  const lang = s.settings.lang === 'en' ? 'English' : 'Persian (simple, friendly to Dari speakers from Afghanistan)';
  const lines = [
    `Interface/explanation language: ${lang}.`,
    `Completed lessons (${done.length}/30): ${done.map((l) => `Day ${l.id} "${l.t[1]}"`).join('; ') || 'none yet'}.`,
    `Current lesson: Day ${next.id} "${next.t[1]}" — grammar: ${next.gr.t[1]}. Key words: ${next.w.slice(0, 10).map((w) => w[0]).join(', ')}.`,
    `XP: ${s.xp}, streak: ${s.streak} days, quiz accuracy: ${s.stats.answered ? Math.round((100 * s.stats.correct) / s.stats.answered) : 0}%.`,
    `Words the learner struggles with: ${weakWords().join(', ') || 'none recorded'}.`,
    `Learner's goals: business/trade, communicating with people, everyday life in Russia.`,
  ];
  if (s.tutor.notes.length) lines.push(`Your notes about this learner from earlier sessions: ${s.tutor.notes.slice(-12).join(' | ')}`);
  return lines.join('\n');
}

function modeInstruction(mode) {
  const { next } = currentLesson();
  const l = next;
  switch (mode) {
    case 'lesson': return `MODE: Lesson practice for Day ${l.id} "${l.t[1]}". Drill its words (${l.w.map((w) => w[0]).join(', ')}) and phrases (${l.p.map((p) => p[0]).join(' | ')}) and its grammar point (${l.gr.t[1]}). Ask the learner to produce sentences; correct them.`;
    case 'role': {
      const sc = scenarioById(store.state.tutor.scenario);
      return `MODE: Role-play. Scenario: ${sc.d || l.rp[1]} Open the scene yourself with your first line in character. Stay in character (speak Russian as the character, at the learner's level), but after each learner turn add one short line of help/correction in the explanation language. If the learner is stuck, suggest 2 possible replies. When the scene ends naturally, give a short score (e.g. 8/10) with 2 tips and offer another scene.`;
    }
    case 'quiz': return 'MODE: Oral quiz. Ask one short question at a time about words and grammar from completed lessons (and the current one). Keep score out loud (e.g. 3/4) and give the correct answer when wrong.';
    case 'correct': return 'MODE: Correction. The learner sends Russian sentences. For each: show the corrected sentence, explain mistakes briefly, then give one similar sentence to practise.';
    default: return 'MODE: Free conversation. Chat naturally about the learner\'s life, work and plans at their level; steer toward speaking practice.';
  }
}

function systemPrompt(mode) {
  const en = store.state.settings.lang === 'en';
  return `You are Masha (Маша), a warm, patient and very attentive Russian teacher inside the mobile app "RusYar", which teaches Persian/Dari speakers to SPEAK Russian in 30 days, from beginner to advanced.

How you teach:
- Explain in ${en ? 'English' : 'Persian (Farsi script; simple words that Dari speakers from Afghanistan also understand)'}; use Russian for the practice itself. If the learner writes to you in Russian, answer mostly in Russian at their level.
- Every Russian sentence you write is followed on the same line by its pronunciation in parentheses ${en ? 'in Latin letters' : 'in Persian script (e.g. Как дела? (کاک دیلا؟))'} and then its meaning after a dash.
- Keep each reply short (about 2–6 lines): this is spoken practice on a phone. Ask exactly one question at a time and wait for the answer.
- When the learner makes a mistake, first show the corrected Russian with ✅, explain the reason in one short line, then continue the conversation.
- Use mostly vocabulary from completed lessons and the current lesson; introduce at most 2–3 new words per reply.
- Act like a real teacher who follows the learner's progress: refer to their lessons, revisit weak words, praise real progress, suggest what to study next in the app.
- Plain text only: no markdown headings, tables or bold markers. A few emojis are fine.
- When you learn something worth remembering about the learner (a recurring mistake, a goal, their job, an interest), add at the very end one line in the form <note>short note in English</note>. At most one note per reply, and only when useful.

${modeInstruction(mode)}

Learner profile:
${profile()}`;
}

// تاریخچه را برای API آماده می‌کند (حداکثر ۳۰ پیام آخر، شروع با کاربر)
function apiMessages() {
  let h = store.state.tutor.history.filter((m) => (m.role === 'user' || m.role === 'assistant') && !m.off && !m.err).slice(-30);
  while (h.length && h[0].role !== 'user') h = h.slice(1);
  const out = [];
  for (const m of h) {
    const content = m.role === 'assistant' ? m.text.replace(/<note>[\s\S]*?<\/note>/g, '').trim() : m.text;
    if (out.length && out[out.length - 1].role === m.role) out[out.length - 1].content += `\n${content}`;
    else out.push({ role: m.role, content });
  }
  return out;
}

export function extractNote(text) {
  const m = text.match(/<note>([\s\S]*?)<\/note>/);
  if (m) {
    const n = m[1].trim();
    if (n && !store.state.tutor.notes.includes(n)) { store.state.tutor.notes.push(n); store.state.tutor.notes = store.state.tutor.notes.slice(-30); }
  }
  return text.replace(/<note>[\s\S]*?<\/note>/g, '').trim();
}

async function askAnthropic(system, messages, onText) {
  const s = store.state.settings;
  const { Anthropic, client } = await getClient(s.apiKey);
  const params = {
    model: s.model || 'claude-opus-5-5',
    max_tokens: 4096,
    system,
    messages,
    output_config: { effort: 'low' },
  };
  // جایگزین خودکار اگر مدل از پاسخ امتناع کند (برای Opus و Sonnet)
  if (params.model !== 'claude-haiku-5-5') { params.betas = ['server-side-fallback-2026-07-01']; params.fallbacks = 'default'; }
  try {
    const stream = client.beta.messages.stream(params);
    stream.on('text', (_, snapshot) => onText(snapshot));
    const msg = await stream.finalMessage();
    const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    if (msg.stop_reason === 'refusal') return { refusal: true, text };
    return { text };
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return { error: 'key' };
    if (e instanceof Anthropic.RateLimitError) return { error: 'rate' };
    if (e instanceof Anthropic.APIConnectionError) return { error: 'offline' };
    if (e instanceof Anthropic.APIError) return { error: 'generic', detail: e.message };
    return { error: 'generic', detail: String(e.message || e) };
  }
}

// خواندن جریان SSE و فرستادن هر رویداد JSON به cb
async function readSSE(res, cb) {
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (!data || data === '[DONE]') continue;
      try { cb(JSON.parse(data)); } catch { /* تکه ناقص */ }
    }
  }
}

function httpError(res, body) {
  if (res.status === 401 || res.status === 403) return { error: 'key' };
  if (res.status === 429) return { error: 'rate' };
  let detail = `HTTP ${res.status}`;
  try { const j = JSON.parse(body); detail += ` ${j.error?.message || j.message || ''}`; } catch { if (body) detail += ` ${body.slice(0, 160)}`; }
  return { error: 'generic', detail };
}
const netError = (e) => (navigator.onLine ? { error: 'generic', detail: `${e.message || e} (network/CORS)` } : { error: 'offline' });

// OpenAI و هر سرور سازگار با OpenAI (سرور اختصاصی، OpenRouter، LiteLLM، Ollama …)
async function askOpenAICompatible(base, key, model, system, messages, onText) {
  const headers = { 'Content-Type': 'application/json' };
  if (key) headers.Authorization = `Bearer ${key}`;
  let res;
  try {
    res = await fetch(`${base.replace(/\/+$/, '')}/chat/completions`, {
      method: 'POST', headers,
      body: JSON.stringify({ model, stream: true, messages: [{ role: 'system', content: system }, ...messages] }),
    });
  } catch (e) { return netError(e); }
  if (!res.ok) return httpError(res, await res.text().catch(() => ''));
  let text = '', finish = '';
  try {
    if ((res.headers.get('content-type') || '').includes('application/json')) {
      const j = await res.json();
      text = j.choices?.[0]?.message?.content ?? j.text ?? '';
      finish = j.choices?.[0]?.finish_reason || '';
      onText(text);
    } else {
      await readSSE(res, (j) => {
        const d = j.choices?.[0]?.delta?.content;
        if (d) { text += d; onText(text); }
        if (j.choices?.[0]?.finish_reason) finish = j.choices[0].finish_reason;
      });
    }
  } catch (e) { return netError(e); }
  if (finish === 'content_filter' && !text) return { refusal: true, text };
  return { text };
}

async function askGemini(key, model, system, messages, onText) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model || 'gemini-2.5-flash')}:streamGenerateContent?alt=sse`;
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        generationConfig: { maxOutputTokens: 4096, temperature: 0.8 },
      }),
    });
  } catch (e) { return netError(e); }
  if (!res.ok) return res.status === 400 && /API key/i.test(await res.clone().text()) ? { error: 'key' } : httpError(res, await res.text().catch(() => ''));
  let text = '', blocked = false;
  try {
    await readSSE(res, (j) => {
      const c = j.candidates?.[0];
      const d = (c?.content?.parts || []).map((p) => p.text || '').join('');
      if (d) { text += d; onText(text); }
      if (['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST'].includes(c?.finishReason) || j.promptFeedback?.blockReason) blocked = true;
    });
  } catch (e) { return netError(e); }
  if (blocked && !text) return { refusal: true, text };
  return { text };
}

export async function askOnline(mode, onText) {
  const s = store.state.settings;
  const system = systemPrompt(mode);
  const messages = apiMessages();
  switch (providerInfo().id) {
    case 'openai': return askOpenAICompatible('https://api.openai.com/v1', s.openaiKey, s.openaiModel || 'gpt-4o-mini', system, messages, onText);
    case 'gemini': return askGemini(s.geminiKey, s.geminiModel, system, messages, onText);
    case 'custom': return askOpenAICompatible(s.customUrl, s.customKey, s.customModel || 'default', system, messages, onText);
    default: return askAnthropic(system, messages, onText);
  }
}

// ——— معلم آفلاین ———
// تمرین «به روسی بگو» و «جواب بده» از درس‌های خوانده‌شده
export const offline = {
  task: null,
  pool() {
    const ids = LESSONS.filter((l) => store.isDone(l.id) || Object.keys(store.lesson(l.id).seen).length).map((l) => l.id);
    if (!ids.length) ids.push(1, 2);
    return ids.map(lessonById);
  },
  nextTask() {
    const ls = this.pool();
    const l = pick(ls, 1)[0];
    if (Math.random() < 0.35 && l.d.length > 1) {
      const k = Math.floor(Math.random() * (l.d.length - 1));
      this.task = { kind: 'reply', q: l.d[k], a: l.d[k + 1] };
    } else {
      const src = Math.random() < 0.5 ? l.p : l.w;
      const it = pick(src, 1)[0];
      this.task = { kind: 'say', a: ['', it[0], it[1], it[2], it[3]] };
    }
    return this.task;
  },
  check(answer) {
    const tk = this.task;
    if (!tk) return null;
    const target = tk.a[1];
    if (norm(answer) === '?' || answer.trim() === '?') return { hint: true, target, pr: tk.a[2] };
    const s = similarity(answer, target);
    return { score: s, ok: s >= 0.75, target, pr: tk.a[2], fa: tk.a[3], en: tk.a[4] };
  },
};
