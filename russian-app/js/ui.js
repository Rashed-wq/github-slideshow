import { store } from './store.js';
import { isFa } from './i18n.js';
import { translit } from './speech.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// متن روسی (همیشه چپ‌به‌راست)
export const ru = (s, cls = '') => `<span class="ru ${cls}" dir="ltr" lang="ru">${esc(s)}</span>`;
// تلفظ: فارسی در حالت فارسی، لاتین در حالت انگلیسی
export const pron = (ruText, faPron) => {
  if (!store.state.settings.showPron) return '';
  return isFa() ? `<span class="pron" dir="rtl">${esc(faPron)}</span>` : `<span class="pron" dir="ltr">${esc(translit(ruText))}</span>`;
};
export const meaning = (fa, en) => `<span class="mean">${esc(isFa() ? fa : en)}</span>`;
export const sayBtn = (text, slow = false, label = '') => `<button class="say ${slow ? 'slow' : ''}" data-say="${esc(text)}" ${slow ? 'data-slow="1"' : ''} aria-label="play">${slow ? '🐢' : '🔊'}${label ? ` <span>${esc(label)}</span>` : ''}</button>`;

export function toast(msg, ms = 2600) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = msg;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); }, ms);
}

export function confetti() {
  const c = document.createElement('canvas');
  c.className = 'confetti';
  document.body.appendChild(c);
  const ctx = c.getContext('2d');
  c.width = innerWidth; c.height = innerHeight;
  const colors = ['#f43f5e', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'];
  const P = Array.from({ length: 140 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4, s: 5 + Math.random() * 6, r: Math.random() * 6, c: colors[(Math.random() * colors.length) | 0] }));
  let f = 0;
  (function tick() {
    ctx.clearRect(0, 0, c.width, c.height);
    for (const p of P) { p.x += p.vx; p.y += p.vy; p.r += 0.1; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); ctx.restore(); }
    if (++f < 160) requestAnimationFrame(tick); else c.remove();
  })();
}

export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = (a, n) => shuffle(a).slice(0, n);

// صدای کوتاه درست / غلط
let actx;
export function beep(ok) {
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    const notes = ok ? [660, 880] : [300, 220];
    notes.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = f; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, actx.currentTime + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.25, actx.currentTime + i * 0.12 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + i * 0.12 + 0.18);
      o.connect(g).connect(actx.destination);
      o.start(actx.currentTime + i * 0.12); o.stop(actx.currentTime + i * 0.12 + 0.2);
    });
  } catch (e) { /* no audio */ }
  if (navigator.vibrate && !ok) navigator.vibrate(120);
}
