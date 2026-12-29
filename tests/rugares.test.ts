import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Manifest } from '../src/data/manifest';
import { BANNERS, bannerPool } from '../src/systems/banners';
import { gtsBanned } from '../src/systems/gts';
import { sameCharacter } from '../src/systems/identity';

const m = JSON.parse(fs.readFileSync('public/generated/manifest.json', 'utf8')) as Manifest;
const r = m.roster.find((p) => p.id === 900950)!;

describe('Rugares, el premio del vínculo con Inazuma Rogue', () => {
  it('las cuatro técnicas del autor, Mítico, delantero de Bosque', () => {
    expect(r).toMatchObject({ nickname: 'Rugares', rarity: 'mitico', position: 'FW', element: 'Bosque' });
    expect(r.techniques.map((t) => t.name).sort()).toEqual(['Carga elemental', 'Espejismo de balón', 'Grito del Edén', 'Lanza Letal']);
    const eden = r.techniques.find((t) => t.name === 'Grito del Edén')!;
    expect([eden.type, eden.element, eden.power]).toEqual(['tiro', 'Bosque', 120]);
    expect(fs.existsSync(`public/${r.head.texture}`)).toBe(true);
  });
  it('un poco por encima de los otros delanteros Mixi Max y por debajo de un Leyenda', () => {
    const sum = (s: object) => Object.values(s).reduce((a: number, b: number) => a + b, 0);
    const others = m.roster.filter((p) => p !== r && p.position === 'FW' && / \+ | MM$/.test(p.name)).map((p) => sum(p.stats!));
    expect(sum(r.stats!)).toBeGreaterThan(Math.max(...others));
    expect(sum(r.stats!)).toBeLessThan(520);
  });
  it('solo como premio: ni máquinas ni intercambios, y nunca con Ryugel o Gandares', () => {
    for (const b of Object.keys(BANNERS)) expect(bannerPool(m.roster, b as never, '').includes(r), b).toBe(false);
    expect(gtsBanned(r)).toBe(true);
    for (const id of [102205, 100510]) expect(sameCharacter(r, m.roster.find((p) => p.id === id)!)).toBe(true);
  });
});
