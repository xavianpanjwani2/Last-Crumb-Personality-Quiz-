import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { COOKIES, TRIO, COOKIE_GRID, trioFor } from './content';

const pub = (p: string) => join(process.cwd(), 'public', p);

describe('recommendation data', () => {
  it('every cookie has id, name, flavor, image on disk and a status', () => {
    for (const [key, c] of Object.entries(COOKIES)) {
      expect(c.id).toBe(key);
      expect(c.name.length).toBeGreaterThan(0);
      expect(c.flavor.length).toBeGreaterThan(0);
      expect(['current-menu', 'limited', 'retired']).toContain(c.status);
      expect(existsSync(pub(c.img)), `${key} image ${c.img}`).toBe(true);
    }
  });
  it('only current-menu cookies are ever recommended', () => {
    const ids = new Set<string>([...Object.values(COOKIE_GRID).flat(), ...Object.entries(TRIO).flat(2)]);
    for (const id of ids) {
      expect(COOKIES[id], `missing cookie ${id}`).toBeDefined();
      expect(COOKIES[id].status).toBe('current-menu');
    }
  });
  it('every signature has a distinct trio', () => {
    for (const sig of Object.keys(COOKIES)) {
      const t = trioFor(sig);
      expect(new Set(t).size).toBe(3);
      t.forEach((id) => expect(COOKIES[id]).toBeDefined());
    }
  });
});
