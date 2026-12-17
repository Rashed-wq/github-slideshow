// همگام‌سازی ابری پیشرفت بین دستگاه‌ها (Supabase یا Firebase Realtime Database)
import { store } from './store.js';

export const SYNC_PROVIDERS = [
  { id: 'none', name: ['خاموش', 'Off'] },
  { id: 'supabase', name: ['Supabase', 'Supabase'] },
  { id: 'firebase', name: ['Firebase (Realtime Database)', 'Firebase (Realtime Database)'] },
];

export const SUPABASE_SQL = `create table if not exists rusyar_sync (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table rusyar_sync enable row level security;
create policy "rusyar sync" on rusyar_sync for all using (true) with check (true);`;

export const FIREBASE_RULES = `{
  "rules": { "rusyar": { "$code": { ".read": true, ".write": true } } }
}`;

export function newSyncCode() {
  const a = new Uint8Array(12);
  crypto.getRandomValues(a);
  return [...a].map((b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('').replace(/(.{4})(?=.)/g, '$1-');
}

const S = () => store.state.settings;
export function syncConfigured() {
  const s = S();
  if (!s.syncCode) return false;
  if (s.syncProvider === 'supabase') return !!(s.supabaseUrl && s.supabaseKey);
  if (s.syncProvider === 'firebase') return !!s.firebaseUrl;
  return false;
}

const base = (u) => u.trim().replace(/\/+$/, '');

async function pull() {
  const s = S();
  if (s.syncProvider === 'supabase') {
    const res = await fetch(`${base(s.supabaseUrl)}/rest/v1/rusyar_sync?id=eq.${encodeURIComponent(s.syncCode)}&select=data`, {
      headers: { apikey: s.supabaseKey, Authorization: `Bearer ${s.supabaseKey}` },
    });
    if (!res.ok) throw new Error(`Supabase ${res.status}: ${(await res.text()).slice(0, 160)}`);
    const rows = await res.json();
    return rows[0]?.data || null;
  }
  const auth = s.firebaseAuth ? `?auth=${encodeURIComponent(s.firebaseAuth)}` : '';
  const res = await fetch(`${base(s.firebaseUrl)}/rusyar/${encodeURIComponent(s.syncCode)}.json${auth}`);
  if (!res.ok) throw new Error(`Firebase ${res.status}: ${(await res.text()).slice(0, 160)}`);
  return res.json();
}

async function push(data) {
  const s = S();
  if (s.syncProvider === 'supabase') {
    const res = await fetch(`${base(s.supabaseUrl)}/rest/v1/rusyar_sync?on_conflict=id`, {
      method: 'POST',
      headers: {
        apikey: s.supabaseKey, Authorization: `Bearer ${s.supabaseKey}`,
        'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify([{ id: s.syncCode, data, updated_at: new Date().toISOString() }]),
    });
    if (!res.ok) throw new Error(`Supabase ${res.status}: ${(await res.text()).slice(0, 160)}`);
    return;
  }
  const auth = s.firebaseAuth ? `?auth=${encodeURIComponent(s.firebaseAuth)}` : '';
  const res = await fetch(`${base(s.firebaseUrl)}/rusyar/${encodeURIComponent(s.syncCode)}.json${auth}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`Firebase ${res.status}: ${(await res.text()).slice(0, 160)}`);
}

export const syncState = { busy: false, error: '', listeners: new Set() };
const notify = () => syncState.listeners.forEach((f) => f());
let applying = false;

// دریافت → ادغام → ارسال
export async function syncNow() {
  if (!syncConfigured() || !navigator.onLine || syncState.busy) return false;
  syncState.busy = true; syncState.error = ''; notify();
  try {
    const remote = await pull();
    if (remote && typeof remote === 'object') { applying = true; store.applyRemote(remote); applying = false; }
    await push(store.syncPayload());
    S().lastSync = Date.now();
    applying = true; store.save(); applying = false;
    return true;
  } catch (e) {
    applying = false;
    syncState.error = String(e.message || e);
    return false;
  } finally { syncState.busy = false; notify(); }
}

// ارسال خودکار چند ثانیه بعد از هر تغییر
let timer = null;
export function startAutoSync() {
  store.onChange(() => {
    if (applying || !syncConfigured()) return;
    clearTimeout(timer);
    timer = setTimeout(syncNow, 8000);
  });
  window.addEventListener('online', () => syncNow());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && syncConfigured()) syncNow(); });
  setTimeout(syncNow, 1500);
}
