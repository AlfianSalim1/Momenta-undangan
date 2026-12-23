import { useCallback, useEffect, useRef, useState } from 'react';
import publicKey from '../data/bookingPublicKey.json';
import { sbFetch } from './cloudStore';

const endpoint = 'momenta_settings?id=eq.photobooth_calendar_v1&select=data';
const curve = { name: 'ECDSA', namedCurve: 'P-256' };
const algorithm = { name: 'ECDSA', hash: 'SHA-256' };
type Schedule = { dates: string[]; revision: string; signature: string };
function payload({ dates, revision }: Omit<Schedule, 'signature'>) {
  return new TextEncoder().encode(JSON.stringify(['momenta-booking-v1', revision, dates]));
}
export async function signSchedule(dates: string[], key: CryptoKey) {
  const record = { dates: [...new Set(dates)].sort(), revision: crypto.randomUUID() };
  const bytes = await crypto.subtle.sign(algorithm, key, payload(record));
  return { ...record, signature: btoa(String.fromCharCode(...new Uint8Array(bytes))) };
}
async function verify(data: Schedule) {
  const pub = await crypto.subtle.importKey('jwk', publicKey, curve, false, ['verify']);
  if (
    !Array.isArray(data.dates) ||
    !data.dates.every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)) ||
    !(await crypto.subtle.verify(
      algorithm,
      pub,
      Uint8Array.from(atob(data.signature), (c) => c.charCodeAt(0)),
      payload(data),
    ))
  )
    throw Error('Invalid schedule');
  return data;
}
export async function importAdminKey(file: File) {
  const key = await crypto.subtle.importKey('jwk', JSON.parse(await file.text()), curve, false, ['sign']);
  await verify(await signSchedule([], key));
  return key;
}
export function deviceKey(action: 'read' | 'forget' | 'save', key?: CryptoKey) {
  return new Promise<CryptoKey | undefined>((resolve, reject) => {
    const req = indexedDB.open('momenta-booking', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('keys');
    req.onerror = req.onblocked = () => reject();
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction('keys', 'readwrite');
      const store = tx.objectStore('keys');
      const read = store.get('admin');
      if (action === 'forget') store.delete('admin');
      if (action === 'save') store.put(key, 'admin');
      tx.oncomplete = () => resolve(read.result);
      tx.onabort = () => reject();
      db.close();
    };
  });
}
export async function readSchedule() {
  const rows = await sbFetch<{ data: Schedule }[]>(endpoint, {
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
  });
  return verify(rows[0].data);
}
export async function saveSchedule(previous: Schedule, day: string, key: CryptoKey) {
  const dates = previous.dates.includes(day)
    ? previous.dates.filter((d) => d !== day)
    : [...previous.dates, day];
  const data = await signSchedule(dates, key);
  const rows = await sbFetch<{ data: Schedule }[]>(
    endpoint + '&data->>revision=eq.' + encodeURIComponent(previous.revision),
    {
      method: 'PATCH',
      prefer: 'return=representation',
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({ data, updated_at: new Date().toISOString() }),
    },
  );
  if (rows.length !== 1) return false;
  await verify(rows[0].data);
  return rows[0].data.revision === data.revision;
}
export function useSchedule() {
  const [schedule, set] = useState<Schedule | null>();
  const version = useRef(0);
  const refresh = useCallback(async () => {
    const request = ++version.current;
    const next = await readSchedule().catch(() => null);
    if (request !== version.current) return null;
    set(next);
    return next;
  }, []);
  useEffect(() => {
    const check = () => {
      if (!document.hidden) void refresh();
    };
    void refresh();
    const timer = setInterval(check, 20000);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => {
      version.current++;
      clearInterval(timer);
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [refresh]);
  return { schedule, refresh };
}
