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
  },
  tutor: { history: [], notes: [], mode: 'free' },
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
    try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch (e) { console.warn('save failed', e); }
    listeners.forEach((f) => f());
  },
  onChange(f) { listeners.add(f); },
  reset() { const s = this.state.settings; this.state = defaults(); this.state.settings = s; this.save(); },
  export() { return JSON.stringify(this.state, (k, v) => (k === 'apiKey' ? '' : v)); },
  import(json) { const key = this.state.settings.apiKey; this.state = merge(defaults(), JSON.parse(json)); if (!this.state.settings.apiKey) this.state.settings.apiKey = key; this.save(); },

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
