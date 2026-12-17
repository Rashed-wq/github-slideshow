// ذخیره پیشرفت روی همین دستگاه (localStorage)
const KEY = 'rusyar-v1';
const DAY = 86400000;
// فاصله مرور (روز) برای هر جعبه در سیستم لایتنر
const INTERVALS = [0, 1, 2, 4, 8, 16, 32, 64];

const defaults = () => ({
  xp: 0,
  streak: 0,
  lastDay: null,
  today: { date: null, xp: 0 },
  lessons: {},
  srs: {},
  badges: [],
  stats: { answered: 0, correct: 0, spoken: 0, tutorMsgs: 0, reviews: 0, perfect: 0 },
  placement: null,
  settings: {
    lang: 'fa', theme: 'auto', rate: 0.9, voice: '', showPron: true, goal: 50,
    apiKey: '', model: 'claude-opus-5-5', autoSpeak: true,
    // آنلاین: ارائه‌دهنده هوش مصنوعی
    provider: 'anthropic',
    openaiKey: '', openaiModel: 'gpt-4o-mini',
    geminiKey: '', geminiModel: 'gemini-2.5-flash',
    customUrl: '', customKey: '', customModel: '',
    // آنلاین: صدای باکیفیت
    ttsEngine: 'device', ttsVoice: '', googleTtsKey: '',
    // آنلاین: همگام‌سازی ابری
    syncProvider: 'none', supabaseUrl: '', supabaseKey: '', firebaseUrl: '', firebaseAuth: '', syncCode: '', lastSync: 0,
  },
  updatedAt: 0,
  tutor: { history: [], notes: [], mode: 'free', scenario: 'cafe' },
});

export const todayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function merge(base, saved) {
  for (const k in saved) {
    if (saved[k] && typeof saved[k] === 'object' && !Array.isArray(saved[k]) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
      merge(base[k], saved[k]);
    } else base[k] = saved[k];
  }
  return base;
}

const listeners = new Set();
// کلیدها و تنظیمات مخصوص این دستگاه: هرگز صادر یا همگام نمی‌شوند
export const SECRET_KEYS = ['apiKey', 'openaiKey', 'geminiKey', 'customKey', 'googleTtsKey', 'supabaseKey', 'firebaseAuth'];

// ادغام هوشمند پیشرفت دو دستگاه (هیچ پیشرفتی از دست نمی‌رود)
export function mergeProgress(local, remote) {
  const out = JSON.parse(JSON.stringify(local));
  out.xp = Math.max(local.xp || 0, remote.xp || 0);
  if ((remote.lastDay || '') > (local.lastDay || '')) { out.lastDay = remote.lastDay; out.streak = remote.streak; }
  else if (remote.lastDay === local.lastDay) out.streak = Math.max(local.streak || 0, remote.streak || 0);
  if (remote.today?.date === local.today?.date) out.today.xp = Math.max(local.today.xp || 0, remote.today.xp || 0);
  else if ((remote.today?.date || '') > (local.today?.date || '')) out.today = remote.today;
  for (const [id, r] of Object.entries(remote.lessons || {})) {
    const l = out.lessons[id];
    if (!l) { out.lessons[id] = r; continue; }
    l.done = l.done || r.done; l.best = Math.max(l.best || 0, r.best || 0);
    l.seen = { ...(r.seen || {}), ...(l.seen || {}) }; l.date = l.date || r.date;
  }
  for (const [k, r] of Object.entries(remote.srs || {})) {
    const l = out.srs[k];
    if (!l || (r.due || 0) > (l.due || 0)) out.srs[k] = r;
  }
  out.badges = [...new Set([...(local.badges || []), ...(remote.badges || [])])];
  for (const k in remote.stats || {}) out.stats[k] = Math.max(out.stats[k] || 0, remote.stats[k] || 0);
  out.placement = local.placement ?? remote.placement ?? null;
  out.tutor.notes = [...new Set([...(remote.tutor?.notes || []), ...(local.tutor?.notes || [])])].slice(-30);
  if (!local.tutor.history.length && remote.tutor?.history?.length) out.tutor.history = remote.tutor.history;
  out.updatedAt = Math.max(local.updatedAt || 0, remote.updatedAt || 0);
  return out;
}

export const store = {
  state: defaults(),
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) this.state = merge(defaults(), JSON.parse(raw));
    } catch (e) { console.warn('load failed', e); }
    this.rollDay();
  },
  save() {
    this.state.updatedAt = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch (e) { console.warn('save failed', e); }
    listeners.forEach((f) => f());
  },
  onChange(f) { listeners.add(f); },
  reset() { const s = this.state.settings; this.state = defaults(); this.state.settings = s; this.save(); },
  export() { return JSON.stringify(this.state, (k, v) => (SECRET_KEYS.includes(k) ? '' : v)); },
  import(json) {
    const keep = Object.fromEntries(SECRET_KEYS.map((k) => [k, this.state.settings[k]]));
    this.state = merge(defaults(), JSON.parse(json));
    for (const k of SECRET_KEYS) if (!this.state.settings[k]) this.state.settings[k] = keep[k];
    this.save();
  },
  // داده‌ای که به ابر فرستاده می‌شود: پیشرفت، بدون تنظیمات و کلیدهای این دستگاه
  syncPayload() { const { settings, ...rest } = this.state; return { ...rest, tutor: { ...rest.tutor, history: rest.tutor.history.slice(-40) } }; },
  applyRemote(remote) { const settings = this.state.settings; this.state = merge(defaults(), mergeProgress(this.state, remote)); this.state.settings = settings; this.save(); },

  rollDay() {
    const t = todayStr();
    if (this.state.today.date !== t) this.state.today = { date: t, xp: 0 };
    // اگر دیروز فعالیت نبوده، روزهای پیاپی صفر می‌شود
    if (this.state.lastDay) {
      const diff = Math.round((new Date(t) - new Date(this.state.lastDay)) / DAY);
      if (diff > 1) this.state.streak = 0;
    }
  },
  addXP(n) {
    this.rollDay();
    const before = this.level();
    this.state.xp += n;
    this.state.today.xp += n;
    const t = todayStr();
    if (this.state.lastDay !== t) {
      const diff = this.state.lastDay ? Math.round((new Date(t) - new Date(this.state.lastDay)) / DAY) : 99;
      this.state.streak = diff === 1 ? this.state.streak + 1 : 1;
      this.state.lastDay = t;
    }
    this.save();
    return this.level() > before;
  },
  level() { return Math.floor(Math.sqrt(this.state.xp / 50)) + 1; },
  levelProgress() {
    const l = this.level();
    const lo = 50 * (l - 1) ** 2, hi = 50 * l ** 2;
    return (this.state.xp - lo) / (hi - lo);
  },

  lesson(id) { return (this.state.lessons[id] ||= { seen: {}, done: false, best: 0 }); },
  markSeen(id, step) { const l = this.lesson(id); if (!l.seen[step]) { l.seen[step] = 1; this.save(); return true; } return false; },
  completeLesson(id, score) {
    const l = this.lesson(id);
    const first = !l.done;
    l.best = Math.max(l.best || 0, score);
    if (score >= 0.7) { l.done = true; l.date = l.date || todayStr(); }
    this.save();
    return first && l.done;
  },
  doneCount() { return Object.values(this.state.lessons).filter((l) => l.done).length; },
  isDone(id) { return !!this.state.lessons[id]?.done; },

  // مرور هوشمند (لایتنر)
  srsAdd(words) {
    let added = 0;
    for (const w of words) {
      if (!this.state.srs[w.ru]) { this.state.srs[w.ru] = { b: 0, due: Date.now(), l: w.lesson }; added++; }
    }
    if (added) this.save();
  },
  srsDue() { const now = Date.now(); return Object.entries(this.state.srs).filter(([, v]) => v.due <= now).map(([k]) => k); },
  srsGrade(ru, good) {
    const c = this.state.srs[ru];
    if (!c) return;
    c.b = good ? Math.min(c.b + 1, INTERVALS.length - 1) : Math.max(c.b - 2, 0);
    c.due = Date.now() + (good ? INTERVALS[c.b] * DAY : 10 * 60000);
    this.state.stats.reviews++;
    this.save();
  },
  learnedCount() { return Object.keys(this.state.srs).length; },

  answer(ok) { this.state.stats.answered++; if (ok) this.state.stats.correct++; },
};
