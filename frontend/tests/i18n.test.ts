import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import ar from '../src/locales/ar.json';
import es from '../src/locales/es.json';
import ur from '../src/locales/ur.json';
import { t } from '../src/i18n';

const all: Record<string, Record<string, string>> = { ar, es, ur };

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? sources(path) : /\.tsx?$/.test(name) ? [path] : [];
  });
}
/** Every text passed to t('...') in the web app. */
const used = new Set(sources(join(__dirname, '../src')).flatMap(path =>
  [...readFileSync(path, 'utf8').matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)].map(m => m[1].replace(/\\'/g, "'"))));
const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join();

describe('translations', () => {
  it('finds the texts in the source', () => expect(used.size).toBeGreaterThan(100));

  for (const [code, dict] of Object.entries(all)) {
    it(`${code} has every text used in the app`, () => {
      expect([...used].filter(text => !dict[text])).toEqual([]);
    });
    it(`${code} keeps the {placeholders}`, () => {
      expect(Object.entries(dict).filter(([en, own]) => holes(en) !== holes(own))).toEqual([]);
    });
    it(`${code} has the same texts as the others`, () => {
      expect(Object.keys(dict)).toEqual(Object.keys(ar));
    });
  }

  it('fills in values and falls back to English', () => {
    expect(t('Page {page} of {total}', { page: 2, total: 9 })).toBe('Page 2 of 9');
    expect(t('Not translated')).toBe('Not translated');
  });
});
