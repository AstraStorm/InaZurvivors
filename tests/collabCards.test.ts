import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { COLLAB_CARDS, collabCard, collabClass, collabLayers } from '../src/ui/collabCards';

describe('card frames of the collaborations', () => {
  const css = readFileSync('src/styleCartas.css', 'utf8');
  it('every theme has its art and its colours, and no footballer has two', () => {
    const ids = COLLAB_CARDS.flatMap((c) => c.ids);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of COLLAB_CARDS) {
      expect(css).toContain(`.cbx-${c.key} {`);
      for (const part of ['marco', 'emblema', 'fondo']) expect(existsSync(`public/art/cartas/${c.key}-${part}.webp`), `${c.key}-${part}`).toBe(true);
    }
  });
  it('only the footballers of a collaboration change', () => {
    expect(collabCard(900001)?.key).toBe('titanes');
    expect(collabClass(900801)).toBe(' cbx cbx-leonida');
    for (const id of [1, 10, 157, 900700, 900900, 960005]) { expect(collabClass(id)).toBe(''); expect(collabLayers(id)).toBe(''); }
  });
});
