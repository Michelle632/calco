import { afterEach, describe, expect, it, vi } from 'vitest';
import { AMPS, family } from '../src/catalog';
import { amps as enAmps, text as enText } from '../src/locales/en';

type LocaleModule = {
  name?: unknown;
  text?: Record<string, unknown>;
  amps?: Record<string, unknown>;
};

const files = import.meta.glob<LocaleModule>('../src/locales/*.ts', { eager: true });
const localeCode = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]+)*$/;
const families = [...new Set(AMPS.map((a) => family(a.id)))];
const placeholders = (value: string) => [...value.matchAll(/\{(\d)\}/g)].map((m) => m[1]).sort().join(',');

function codeOf(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1, -3);
}

const locales = Object.entries(files)
  .map(([path, mod]) => ({ code: codeOf(path), mod }))
  .filter(({ code }) => localeCode.test(code));

describe('locale files', () => {
  it('registers English and Spanish, each with a native name', () => {
    expect(locales.map((l) => l.code).sort()).toEqual(expect.arrayContaining(['en', 'es']));
    for (const { code, mod } of locales) {
      expect(mod.name, `${code} native name`).toEqual(expect.any(String));
      expect(String(mod.name).trim(), `${code} native name`).not.toBe('');
    }
    expect(locales.find((l) => l.code === 'en')?.mod.name).toBe('English');
    expect(locales.find((l) => l.code === 'es')?.mod.name).toBe('Español');
  });

  it('gives every locale the English keys, non-empty values and the same placeholders', () => {
    const keys = Object.keys(enText);
    expect(keys.length).toBeGreaterThan(0);
    for (const { code, mod } of locales) {
      expect(mod.text, `${code} text`).toBeTypeOf('object');
      expect(Object.keys(mod.text ?? {}).sort(), `${code} keys`).toEqual([...keys].sort());
      for (const key of keys) {
        const value = mod.text?.[key];
        expect(value, `${code}.${key}`).toEqual(expect.any(String));
        expect(String(value).trim(), `${code}.${key}`).not.toBe('');
        expect(placeholders(String(value)), `${code}.${key} placeholders`).toBe(placeholders(enText[key as keyof typeof enText]));
      }
    }
  });

  it('describes every built-in amp family in every locale', () => {
    expect(Object.keys(enAmps).sort()).toEqual([...families].sort());
    for (const { code, mod } of locales) {
      expect(mod.amps, `${code} amps`).toBeTypeOf('object');
      expect(Object.keys(mod.amps ?? {}).sort(), `${code} amp families`).toEqual([...families].sort());
      for (const fam of families) {
        const value = mod.amps?.[fam];
        expect(value, `${code} amp ${fam}`).toEqual(expect.any(String));
        expect(String(value).trim(), `${code} amp ${fam}`).not.toBe('');
      }
    }
  });
});

async function loadI18n(opts: { saved?: string | null; language?: string }) {
  vi.resetModules();
  const store = new Map<string, string>();
  if (opts.saved) store.set('calco-lang', opts.saved);
  const documentElement = { lang: '' };
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  });
  vi.stubGlobal('navigator', { language: opts.language ?? 'en-US' });
  vi.stubGlobal('document', { documentElement });
  const i18n = await import('../src/i18n');
  return { i18n, store, documentElement };
}

describe('language runtime', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('keeps a saved language, including English and Spanish', async () => {
    const en = await loadI18n({ saved: 'en', language: 'es-MX' });
    expect(en.i18n.lang.value).toBe('en');
    expect(en.documentElement.lang).toBe('en');
    const es = await loadI18n({ saved: 'es', language: 'en-US' });
    expect(es.i18n.lang.value).toBe('es');
    expect(es.documentElement.lang).toBe('es');
  });

  it('detects the browser language and regional tags such as es-MX', async () => {
    const spanish = await loadI18n({ language: 'es-MX' });
    expect(spanish.i18n.lang.value).toBe('es');
    const english = await loadI18n({ language: 'en-GB' });
    expect(english.i18n.lang.value).toBe('en');
    const fallback = await loadI18n({ language: 'fr-CA' });
    expect(fallback.i18n.lang.value).toBe('en');
    expect(fallback.i18n.matchLang('es-419')).toBe('es');
    expect(fallback.i18n.matchLang('en-US')).toBe('en');
  });

  it('returns the same English and Spanish strings, with placeholders filled in', async () => {
    const { i18n } = await loadI18n({ saved: 'en' });
    expect(i18n.t('headline')).toBe('Trace the guitar sound of any song');
    expect(i18n.t('listenLeft', 4)).toBe('Listening: 4 s left');
    expect(i18n.t('separating', 2, 5)).toBe('Pulling out the guitar: part 2 of 5');
    expect(i18n.num(1.5)).toBe('1.5');
    expect(i18n.ampBlurb('jcm800')).toBe('British crunch, forward mids');
    expect(i18n.ampBlurb('jmp2203-hi')).toBe('Seventies British crunch');
    expect(i18n.ampBlurb('file-custom.nam')).toBe('Added by you');
    i18n.setLang('es');
    expect(i18n.lang.value).toBe('es');
    expect(i18n.t('headline')).toBe('Calca la guitarra de cualquier canción');
    expect(i18n.t('listenLeft', 4)).toBe('Escuchando: quedan 4 s');
    expect(i18n.num(1.5)).toBe('1,5');
    expect(i18n.ampBlurb('jcm800')).toBe('Crunch británico, medios al frente');
    expect(i18n.ampBlurb('file-custom.nam')).toBe('Añadido por ti');
  });

  it('lists every registered locale by its native name', async () => {
    const { i18n } = await loadI18n({ saved: 'en' });
    expect(i18n.languages.map((l) => l.code).sort()).toEqual(locales.map((l) => l.code).sort());
    expect(i18n.languages.find((l) => l.code === 'en')?.name).toBe('English');
    expect(i18n.languages.find((l) => l.code === 'es')?.name).toBe('Español');
  });
});
