import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { AMPS, CABS, RIFFS } from '../src/catalog';

describe('catalog assets', () => {
  it('has one unique amp id per NAM file', () => {
    const models = new Set<string>();
    for (const { id } of AMPS) {
      const file = id + '.nam';
      expect(models.has(file), 'duplicate amp id: ' + id).toBe(false);
      models.add(file);
    }
    expect(new Set(readdirSync('public/models').filter(file => file.endsWith('.nam')))).toEqual(models);
  });

  it('ships each cabinet impulse and dry riff', () => {
    const impulses = readdirSync('public/irs');
    const riffs = readdirSync('public/riffs');
    for (const { id } of CABS) expect(impulses).toContain(id + '.wav');
    for (const { id } of RIFFS) expect(riffs).toContain(id + '.flac');
  });

  it('matches the amp and cabinet ids in public/prints.json', () => {
    const { prints, cabs } = JSON.parse(readFileSync('public/prints.json', 'utf8'));
    expect(new Set(prints.map((p: { amp: string }) => p.amp))).toEqual(new Set(AMPS.map(a => a.id)));
    expect(new Set(cabs.map((c: { id: string }) => c.id))).toEqual(new Set(CABS.map(c => c.id)));
  });
});
