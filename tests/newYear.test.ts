/** 3.3 evento de Año Nuevo (systems/newYear.ts): fechas, monedas del partido, la tienda con sus existencias, los tickets y la Pool */
import { describe, expect, it } from 'vitest';
import { NEWYEAR, NY_MATCH_MAX, NY_PICK_MAX, NY_DROPS, NY_FESTIVIDADES, NY_SHOP, awardNyCoins, inNyPool, nyActive, nyBuy, nyCanBuy, nyCoins, nyLeft, nyShopOpen, nySpendTicket, nyState, nyTickets, sanitizeNy } from '../src/systems/newYear';
import { hasPennant } from '../src/systems/pennants';
import { newSave, validate } from '../src/systems/save';

const OPEN = Date.parse('2027-01-02T18:00:00+01:00'), SHOP_ONLY = Date.parse('2027-01-05T10:00:00+01:00');
const rich = (n = 100000) => { const s = newSave([], null); nyState(s).coins = n; return s; };

describe('evento de Año Nuevo', () => {
  it('31-12 12:00 → 4-1 el partido; la tienda, un día más', () => {
    expect(nyActive(Date.parse(NEWYEAR.from) - 1)).toBe(false);
    expect(nyActive(Date.parse(NEWYEAR.from))).toBe(true);
    expect(nyActive(SHOP_ONLY)).toBe(false);
    expect(nyShopOpen(SHOP_ONLY)).toBe(true);
    expect(nyShopOpen(Date.parse(NEWYEAR.shopUntil))).toBe(false);
  });
  it('el partido paga lo recogido y la victoria, solo mientras está abierto', () => {
    const s = newSave([], null);
    expect(awardNyCoins(s, 7, true, OPEN)).toBe(7 + NY_DROPS.win);
    expect(awardNyCoins(s, 3, false, OPEN)).toBe(3);
    expect(awardNyCoins(s, 9, true, SHOP_ONLY)).toBe(0);
    expect(nyCoins(s)).toBe(10 + NY_DROPS.win);
  });
  it('(autor) la tienda entera sale en 3-5 partidos ganados, por mucho que se alargue la supervivencia infinita', () => {
    const all = NY_SHOP.reduce((a, it) => a + it.price * it.stock, 0), s = newSave([], null);
    expect(awardNyCoins(s, 99999, true, OPEN)).toBe(NY_MATCH_MAX);
    expect(Math.ceil(all / NY_MATCH_MAX)).toBe(3);
    // un partido normal: 600 derribos con un equipo flojo, 1.800 con uno fuerte, dos minijefes y el jefe
    for (const kills of [600, 1800]) {
      const picked = kills * NY_DROPS.killChance * NY_DROPS.kill + 2 * NY_DROPS.miniboss + NY_DROPS.boss;
      const each = Math.min(NY_PICK_MAX, picked) + NY_DROPS.win;
      expect(Math.ceil(all / each)).toBeGreaterThanOrEqual(3); expect(Math.ceil(all / each)).toBeLessThanOrEqual(5);
    }
  });
  it('la tienda cobra, da lo comprado y respeta las existencias por cuenta', () => {
    const s = rich(), coins0 = s.coins;
    for (const it of NY_SHOP) {
      for (let i = 0; i < it.stock; i++) expect(nyBuy(s, it.id, OPEN)).toBeNull();
      expect(nyBuy(s, it.id, OPEN)).toBe('agotado');
      expect(nyLeft(s, it.id)).toBe(0);
    }
    expect(s.alius?.stones).toBe(30);
    expect(s.egTokens).toBe(10);
    expect(s.awakenCoins).toBe(1);
    expect(s.coins - coins0).toBe(250000);
    expect(nyTickets(s)).toBe(3);
    expect(NY_FESTIVIDADES.every((k) => hasPennant(s, `anonuevo-${k}`) && hasPennant(s, `marco-anonuevo-${k}`))).toBe(true);
    expect(NY_SHOP.filter((it) => it.pennant)).toHaveLength(12);
    expect(nyCoins(s)).toBe(100000 - NY_SHOP.reduce((a, it) => a + it.price * it.stock, 0));
  });
  it('sin monedas o con la tienda cerrada no se compra nada', () => {
    const s = rich(10);
    expect(nyCanBuy(s, 'ticket', OPEN)).toBe('monedas');
    expect(nyCanBuy(rich(), 'ticket', Date.parse(NEWYEAR.shopUntil))).toBe('cerrada');
    expect(nyTickets(s)).toBe(0);
  });
  it('un ticket por futbolista de la Pool; repetir suma una copia y el ticket no vuelve', () => {
    const s = newSave([], null);
    nyState(s).tickets = 2;
    const levi = { id: 900001, rarity: 'leyenda', exclusive: 'evento' };
    expect(nySpendTicket(s, { id: 1, rarity: 'comun' })).toBeNull(); // fuera de la Pool
    expect(nySpendTicket(s, levi)?.isNew).toBe(true);
    expect(nySpendTicket(s, levi)?.isNew).toBe(false);
    expect(s.owned['900001'].copies).toBe(2);
    expect(nyTickets(s)).toBe(0);
    expect(nySpendTicket(s, levi)).toBeNull();
    expect(['evento', 'bluelock', 'sendokai', 'gta'].every((exclusive) => inNyPool({ exclusive }))).toBe(true);
    expect(inNyPool({ exclusive: 'navidad' })).toBe(false);
  });
  it('lo guardado se limpia (y sobrevive a validate)', () => {
    expect(sanitizeNy({ coins: -3, tickets: '2', bought: { coins: 99, nada: 4 } })).toEqual({ coins: 0, tickets: 2, bought: { coins: 10 } });
    const s = rich(42);
    nyBuy(s, 'eg', OPEN);
    const v = validate(JSON.parse(JSON.stringify(s)));
    expect(v.ny).toEqual({ coins: 12, tickets: 0, bought: { eg: 1 } });
  });
});
