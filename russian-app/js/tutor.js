// معلم هوشمند «ماشا»: آنلاین با Claude، آفلاین با تمرین‌های از پیش آماده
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

export const isOnline = () => !!store.state.settings.apiKey && navigator.onLine;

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
    case 'role': return `MODE: Role-play. Scenario: ${l.rp[1]} Stay in character (speak Russian as the character), but after each learner turn add one short line of help/correction in the explanation language.`;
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

export async function askOnline(mode, onText) {
  const s = store.state.settings;
  const { Anthropic, client } = await getClient(s.apiKey);
  const params = {
    model: s.model || 'claude-opus-5-5',
    max_tokens: 4096,
    system: systemPrompt(mode),
    messages: apiMessages(),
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
