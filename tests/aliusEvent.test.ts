import { describe, expect, it } from 'vitest';
import { ALIUS_EVENT, aliusEventActive, aliusEventDone, aliusEventWins, recordAliusEventWin } from '../src/systems/aliusEvent';
import { redeemLocal } from '../src/systems/promo';
import type { SaveData } from '../src/systems/save';

const blank = () => ({ tokens: 0, coins: 0, owned: {} }) as unknown as SaveData;
const during = new Date('2026-12-03T18:00:00+01:00');

describe('Reto de la Piedra Alius and ALIUS10', () => {
  it('open from 1-12 12:00 to 8-12 12:00', () => {
    expect(aliusEventActive(new Date('2026-12-01T11:59:00+01:00'))).toBe(false);
    expect(aliusEventActive(new Date('2026-12-01T12:00:00+01:00'))).toBe(true);
    expect(aliusEventActive(new Date('2026-12-08T12:00:00+01:00'))).toBe(false);
  });
  it('5 wins on rank A+ pay 10 stones once; lower ranks and closed days do not count', () => {
    const s = blank();
    expect(recordAliusEventWin(s, 'B', during)).toBe(false);
    expect(recordAliusEventWin(s, 'S', new Date('2026-12-09T12:00:00+01:00'))).toBe(false);
    expect(aliusEventWins(s)).toBe(0);
    for (let i = 1; i < ALIUS_EVENT.wins; i++) expect(recordAliusEventWin(s, 'A', during)).toBe(false);
    expect(recordAliusEventWin(s, 'X', during)).toBe(true);
    expect(aliusEventDone(s)).toBe(true);
    expect(s.alius?.stones).toBe(ALIUS_EVENT.stones);
    expect(recordAliusEventWin(s, 'X', during)).toBe(false);
    expect(s.alius?.stones).toBe(ALIUS_EVENT.stones);
  });
  it('ALIUS10 gives a guest 10 stones once', () => {
    const s = blank();
    expect(redeemLocal(s, ' alius10 ', []).status).toBe('ok');
    expect(s.alius?.stones).toBe(10);
    expect(redeemLocal(s, 'ALIUS10', []).status).toBe('used');
    expect(s.alius?.stones).toBe(10);
  });
});
