import L1 from './data/lessons1.js';
import L2 from './data/lessons2.js';
import L3 from './data/lessons3.js';
import ALPHABET from './data/alphabet.js';

export const LESSONS = [...L1, ...L2, ...L3];
export { ALPHABET };

export const LEVELS = {
  b: { fa: 'مبتدی', en: 'Beginner', range: [1, 10], color: '#22c55e', icon: '🌱' },
  i: { fa: 'متوسط', en: 'Intermediate', range: [11, 20], color: '#3b82f6', icon: '🚀' },
  a: { fa: 'پیشرفته', en: 'Advanced', range: [21, 30], color: '#a855f7', icon: '👑' },
};

export const lessonById = (id) => LESSONS.find((l) => l.id === Number(id));

// همه کلمات با شماره درس
export const ALL_WORDS = LESSONS.flatMap((l) => l.w.map((w) => ({ ru: w[0], pr: w[1], fa: w[2], en: w[3], lesson: l.id })));
export const ALL_PHRASES = LESSONS.flatMap((l) => l.p.map((p) => ({ ru: p[0], pr: p[1], fa: p[2], en: p[3], lesson: l.id })));
