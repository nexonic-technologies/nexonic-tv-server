// Interface languages. Keys are the English texts, so anything without a translation shows in English.
// Each language file is downloaded only when it is chosen.
import { useSyncExternalStore } from 'react';

export const LANGUAGES = [
  ['en', 'English'], ['ar', 'العربية'], ['ur', 'اردو'], ['es', 'Español'],
] as const;
export type Lang = (typeof LANGUAGES)[number][0];

type Dict = Record<string, string>;
const files: Record<Exclude<Lang, 'en'>, () => Promise<{ default: Dict }>> = {
  ar: () => import('./locales/ar.json'),
  ur: () => import('./locales/ur.json'),
  es: () => import('./locales/es.json'),
};
const KEY = 'nexonic.language';

let lang: Lang = 'en';
let dict: Dict = {};
const listeners = new Set<() => void>();

export function t(text: string, values: Record<string, string | number> = {}): string {
  return (dict[text] ?? text).replace(/\{(\w+)\}/g, (hole, name) => (name in values ? String(values[name]) : hole));
}

export async function setLanguage(next: Lang): Promise<void> {
  const loaded = next === 'en' ? {} : (await files[next]()).default;
  lang = next;
  dict = loaded;
  document.documentElement.lang = next;
  document.documentElement.dir = next === 'ar' || next === 'ur' ? 'rtl' : 'ltr';
  try { localStorage.setItem(KEY, next); } catch { /* storage is off: the choice lasts until reload */ }
  listeners.forEach(fn => fn());
}

/** The language chosen earlier, or the browser's own when it is one of ours. */
export function startLanguage(): Promise<void> {
  let saved: string | null = null;
  try { saved = localStorage.getItem(KEY); } catch { /* storage is off */ }
  const wanted = saved ?? navigator.language.slice(0, 2);
  const found = LANGUAGES.find(([code]) => code === wanted)?.[0] ?? 'en';
  return found === 'en' ? Promise.resolve() : setLanguage(found).catch(() => { /* stay in English */ });
}

/** Re-renders the component (and what it contains) when the language changes. */
export function useLanguage(): Lang {
  return useSyncExternalStore(fn => { listeners.add(fn); return () => listeners.delete(fn); }, () => lang);
}
