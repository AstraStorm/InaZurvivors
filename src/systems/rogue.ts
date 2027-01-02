/**
 * Evento «InaZurvivors × Inazuma Rogue»: el guardado y la economía (sin DOM). La configuración está en data/rogue.ts.
 *
 * Seguridad de la economía: los recursos NO se guardan como contadores sueltos. Se guarda un registro con clave:
 *  - `grants[runId]`: lo que pagó cada partida ganada (la clave es el id de la partida del motor), con sus cantidades;
 *  - `bought[clave]`: cada personaje comprado, con lo que costó.
 * Los saldos se calculan siempre del registro (ingresos − compras). Así repetir el pago de la misma partida (recargar,
 * doble clic, volver a ver la escena, otra pestaña) no suma nada, y dos copias del guardado (otra pestaña, la nube) se
 * unen sin duplicar: `mergeRogue` hace la unión de las claves. Comprar descuenta y entrega al personaje en la misma
 * operación síncrona; si no alcanza, no cambia nada.
 */
import {
  ROGUE_BOXES, ROGUE_GOODS, ROGUE_HELP_MAX, type RoguePrize,
  ROGUE_BY_KEY, ROGUE_CHAPTERS, ROGUE_CHARS, ROGUE_ECONOMY, ROGUE_EVENT, ROGUE_INFECTED, ROGUE_MATCHES, ROGUE_PER_CHAPTER, ROGUE_PRICES, ROGUE_TALENTS, ROGUE_STAT_BONUS, ROGUE_STAT_EXTRA, ROGUE_STAT_RARITY, ROGUE_TECH_UNLOCK, ROGUE_TECHS,
  type RogueCurrency,
  IR_POWER_SCALE, ROGUE_FORMS, ROGUE_IR_EXTRA, ROGUE_OWN_TECHS,
} from '../data/rogue';
import type { Manifest, RosterEntry } from '../data/manifest';

export type RogueAmounts = Record<RogueCurrency, number>;
export interface RogueGrant { m: number; first: boolean; boss: string | null; at: number; got: RogueAmounts }
export interface RogueBuy { at: number; paid: RogueAmounts; muestra: boolean }
/** dónde se quedó la historia: la escena pendiente, la preparación de una partida o sus resultados */
export type RogueResume = { kind: 'scene'; id: string; next?: RogueResume } | { kind: 'prep'; m: number } | { kind: 'results'; m: number; runId: string } | null;

export interface RogueSave {
  v: 1;
  started?: boolean;
  /** escenas vistas (se pueden volver a ver) */
  seen: string[];
  /** partidas ganadas al menos una vez (= primeras victorias cobradas) */
  wins: number[];
  grants: Record<string, RogueGrant>;
  bought: Record<string, RogueBuy>;
  /** infectados recuperados en la historia (capturados, aún sin cura); distinto de comprarlos para la colección */
  recovered: string[];
  /** muestras consumidas en compras */
  spentSamples: string[];
  resume: RogueResume;
  done?: boolean;
  /** el equipo elegido para el evento (ids), capitán primero */
  team?: number[];
  /** el lugar del mapa de viaje donde está el grupo (ROGUE_PLACES): el viaje de la Caravana sale de aquí */
  place?: string;
  /** cajas de capítulo ya entregadas */
  boxes?: number[];
  /** derrotas en cada partida aún no ganada (la ayuda) */
  fails?: Record<string, number>;
}

const ZERO = (): RogueAmounts => ({ bebida: 0, vendaje: 0, medicina: 0 });
const add = (a: RogueAmounts, b: Partial<RogueAmounts>, k = 1) => { for (const c of ['bebida', 'vendaje', 'medicina'] as RogueCurrency[]) a[c] += (b[c] ?? 0) * k; return a; };

export function newRogue(): RogueSave {
  return { v: 1, seen: [], wins: [], grants: {}, bought: {}, recovered: [], spentSamples: [], resume: null };
}
/** el estado del evento del guardado (lo crea si falta: guardados antiguos y de la nube no lo tienen) */
export function rogueOf(s: { rogue?: RogueSave }): RogueSave {
  const r = s.rogue;
  if (!r || r.v !== 1) return (s.rogue = newRogue());
  r.seen ??= []; r.wins ??= []; r.grants ??= {}; r.bought ??= {}; r.recovered ??= []; r.spentSamples ??= []; r.resume ??= null;
  return r;
}

const maxOf = (a: Record<string, number>, b: Record<string, number>) => { const o = { ...a }; for (const k of Object.keys(b)) o[k] = Math.max(o[k] ?? 0, b[k]); return o; };
/** une dos copias del estado (pestañas, nube) sin duplicar nada: unión de claves */
export function mergeRogue(a: RogueSave | undefined, b: RogueSave | undefined): RogueSave {
  const x = a && a.v === 1 ? a : newRogue(), y = b && b.v === 1 ? b : newRogue();
  const uniq = <T>(p: T[], q: T[]) => [...new Set([...(p ?? []), ...(q ?? [])])];
  return {
    v: 1, started: x.started || y.started, done: x.done || y.done,
    seen: uniq(x.seen, y.seen), wins: uniq(x.wins, y.wins).sort((p, q) => p - q),
    grants: { ...y.grants, ...x.grants }, bought: { ...y.bought, ...x.bought },
    recovered: uniq(x.recovered, y.recovered), spentSamples: uniq(x.spentSamples, y.spentSamples),
    resume: x.resume ?? y.resume ?? null, team: x.team ?? y.team, place: x.place ?? y.place,
    boxes: uniq(x.boxes ?? [], y.boxes ?? []), fails: maxOf(x.fails ?? {}, y.fails ?? {}),
  };
}

// ---------------------------------------------------------------- saldos

export function rogueBalance(r: RogueSave): RogueAmounts {
  const b = ZERO();
  for (const g of Object.values(r.grants)) add(b, g.got);
  for (const p of Object.values(r.bought)) add(b, p.paid, -1);
  return b;
}
/** lo ganado en total (sin restar compras) */
export function rogueEarned(r: RogueSave): RogueAmounts {
  const b = ZERO();
  for (const g of Object.values(r.grants)) add(b, g.got);
  return b;
}
/** muestras en el inventario: las de los jefes vencidos por primera vez que aún no se gastaron */
export function rogueSamples(r: RogueSave): string[] {
  const got = Object.values(r.grants).filter((g) => g.first && g.boss).map((g) => g.boss!);
  return [...new Set(got)].filter((k) => !r.spentSamples.includes(k));
}

// ---------------------------------------------------------------- campaña

export const matchOf = (n: number) => ROGUE_MATCHES.find((m) => m.n === n);
export const chapterOf = (n: number) => ROGUE_CHAPTERS.find((c) => c.n === n);
/** la primera partida aún no ganada (la siguiente de la historia); 0 = campaña terminada */
export function nextMatch(r: RogueSave): number {
  return ROGUE_MATCHES.find((m) => !r.wins.includes(m.n))?.n ?? 0;
}
/** una partida está abierta si es la primera o la anterior está ganada */
export const matchOpen = (r: RogueSave, n: number) => { const i = ROGUE_MATCHES.findIndex((m) => m.n === n); return i === 0 ? !!r.started : i > 0 && (r.wins.includes(n) || r.wins.includes(ROGUE_MATCHES[i - 1].n)); };
export const chapterOpen = (r: RogueSave, ch: number) => matchOpen(r, ROGUE_MATCHES.find((m) => m.chapter === ch)!.n);
/** partidas ganadas de las que tiene la campaña (un guardado de cuando eran 25 puede llevar otras) */
export const wonCount = (r: RogueSave) => ROGUE_MATCHES.filter((m) => r.wins.includes(m.n)).length;
export const chapterDone = (r: RogueSave, ch: number) => ROGUE_MATCHES.filter((m) => m.chapter === ch).every((m) => r.wins.includes(m.n));
/** infectados recuperados / total */
export const rogueRecovered = (r: RogueSave) => ROGUE_INFECTED.filter((c) => r.recovered.includes(c.key)).length;

/** la recompensa de una partida ganada: primera victoria (+ bonificación y muestra de jefe) o repetida */
export function matchReward(n: number, first: boolean, hard = false): { got: RogueAmounts; boss: string | null } {
  const m = matchOf(n);
  if (!first) return { got: add(ZERO(), ROGUE_ECONOMY.repeat, hard ? ROGUE_ECONOMY.hardMult : 1), boss: null };
  const got = add({ ...ROGUE_ECONOMY.first }, m?.boss ? ROGUE_ECONOMY.bossFirst : {});
  return { got, boss: m?.boss ?? null };
}

/**
 * Paga una victoria. Idempotente por `runId`: la misma partida nunca paga dos veces. Devuelve lo pagado (y el saldo de
 * antes) o `null` si ya estaba pagada. Al vencer a un jefe por primera vez, ese infectado queda recuperado.
 */
export function grantWin(r: RogueSave, n: number, runId: string, now = Date.now(), hard = false): { grant: RogueGrant; before: RogueAmounts; samplesBefore: string[] } | null {
  if (!matchOf(n) || r.grants[runId]) return null;
  const before = rogueBalance(r), samplesBefore = rogueSamples(r);
  const first = !r.wins.includes(n);
  const { got, boss } = matchReward(n, first, hard);
  if (first && boss) { // quien empezó con la campaña de 25 cobró menos por partida: el jefe completa lo que da su capítulo
    const ch = matchOf(n)!.chapter, due = ZERO(), paid = ZERO();
    for (const m of ROGUE_MATCHES) if (m.chapter === ch) add(due, matchReward(m.n, true).got);
    for (const g of Object.values(r.grants)) if (g.first && Math.ceil(g.m / ROGUE_PER_CHAPTER) === ch) add(paid, g.got);
    for (const c of ['bebida', 'vendaje', 'medicina'] as RogueCurrency[]) got[c] = Math.max(got[c], due[c] - paid[c]);
  }
  const grant: RogueGrant = { m: n, first, boss: first ? boss : null, at: now, got };
  r.grants[runId] = grant;
  if (first) { r.wins.push(n); r.wins.sort((a, b) => a - b); }
  if (first && boss && !r.recovered.includes(boss)) r.recovered.push(boss);
  if (wonCount(r) >= ROGUE_MATCHES.length) r.done = true;
  return { grant, before, samplesBefore };
}

/** apunta una derrota en una partida aún sin ganar; `rogueHelp` = los escalones de ayuda del próximo intento */
export function noteLoss(r: RogueSave, n: number) { if (!r.wins.includes(n)) (r.fails ??= {})[n] = (r.fails[n] ?? 0) + 1; }
export const rogueHelp = (r: RogueSave, n: number) => (r.wins.includes(n) ? 0 : Math.min(ROGUE_HELP_MAX, r.fails?.[n] ?? 0));

/** las cajas de los capítulos terminados que aún no se han dado: las apunta y las devuelve para entregarlas */
export function takeBoxes(r: RogueSave): { chapter: number; prize: RoguePrize }[] {
  const due = ROGUE_CHAPTERS.filter((c) => chapterDone(r, c.n) && !(r.boxes ?? []).includes(c.n));
  if (due.length) r.boxes = [...(r.boxes ?? []), ...due.map((c) => c.n)];
  return due.map((c) => ({ chapter: c.n, prize: ROGUE_BOXES[c.n] }));
}

// ---------------------------------------------------------------- suministros (premios para el resto del juego)

/** cuántas unidades quedan: cada compra es una clave propia del registro (`x:<id>:<n>`), así que dos copias del guardado se unen sin
 *  cobrar ni contar dos veces la misma */
export const goodsLeft = (r: RogueSave, id: string) => { const g = ROGUE_GOODS.find((x) => x.id === id); return g ? g.stock - Object.keys(r.bought).filter((k) => k.startsWith(`x:${id}:`)).length : 0; };
export function canBuyGood(r: RogueSave, id: string): 'ok' | 'agotado' | 'sin-recursos' {
  const g = ROGUE_GOODS.find((x) => x.id === id);
  if (!g || goodsLeft(r, id) <= 0) return 'agotado';
  const b = rogueBalance(r);
  return (['bebida', 'vendaje', 'medicina'] as RogueCurrency[]).some((c) => b[c] < (g.cost[c] ?? 0)) ? 'sin-recursos' : 'ok';
}
export function buyGood(r: RogueSave, id: string, give: (p: RoguePrize) => void, now = Date.now()): 'ok' | 'agotado' | 'sin-recursos' {
  const st = canBuyGood(r, id);
  if (st !== 'ok') return st;
  const g = ROGUE_GOODS.find((x) => x.id === id)!;
  let n = 1;
  while (r.bought[`x:${id}:${n}`]) n++;
  r.bought[`x:${id}:${n}`] = { at: now, paid: { bebida: g.cost.bebida ?? 0, vendaje: g.cost.vendaje ?? 0, medicina: g.cost.medicina ?? 0 }, muestra: false };
  give(g.prize);
  return 'ok';
}

// ---------------------------------------------------------------- tienda

export type BuyState = 'obtenido' | 'bloqueado' | 'sin-recursos' | 'disponible';
/** un infectado se puede comprar cuando ha sido recuperado (su jefe vencido); los supervivientes, desde el principio */
export function shopState(r: RogueSave, key: string): BuyState {
  if (r.bought[key]) return 'obtenido';
  const c = ROGUE_BY_KEY.get(key);
  if (!c) return 'bloqueado';
  if (c.side === 'infectado' && !r.recovered.includes(key)) return 'bloqueado';
  return canAfford(r, key) ? 'disponible' : 'sin-recursos';
}
export function canAfford(r: RogueSave, key: string): boolean {
  const price = ROGUE_PRICES[key];
  if (!price) return false;
  const b = rogueBalance(r);
  if ((['bebida', 'vendaje', 'medicina'] as RogueCurrency[]).some((c) => b[c] < (price[c] ?? 0))) return false;
  return !price.muestra || rogueSamples(r).includes(key);
}
/**
 * Compra (una sola operación): comprueba, descuenta (registro `bought`), gasta la muestra y entrega al personaje con
 * `give`. Si algo no cuadra no cambia nada. Cada personaje, una sola vez.
 */
export function buyRogue(r: RogueSave, key: string, give: (id: number) => void, now = Date.now()): { ok: true } | { ok: false; why: BuyState } {
  const st = shopState(r, key);
  if (st !== 'disponible') return { ok: false, why: st };
  const price = ROGUE_PRICES[key], c = ROGUE_BY_KEY.get(key)!;
  r.bought[key] = { at: now, paid: { bebida: price.bebida ?? 0, vendaje: price.vendaje ?? 0, medicina: price.medicina ?? 0 }, muestra: !!price.muestra };
  if (price.muestra) r.spentSamples.push(key);
  give(c.id);
  return { ok: true };
}
// ---------------------------------------------------------------- copias (duplicados) para subirlo a Campeón

/** las que hacen falta para el máximo: Campeón 1 + Campeón+ 2 + Campeón++ 3 */
export const ROGUE_COPIES = 6;
/** cada copia es una clave propia del registro (`c:<personaje>:<n>`), como los suministros: unir guardados no la repite */
export const copiesBought = (r: RogueSave, key: string) => Object.keys(r.bought).filter((k) => k.startsWith(`c:${key}:`)).length;
/** mismo precio que el personaje, sin muestra (de cada jefe solo sale una) */
export function copyState(r: RogueSave, key: string): 'ok' | 'sin-personaje' | 'completo' | 'sin-recursos' {
  const price = ROGUE_PRICES[key];
  if (!price || !r.bought[key]) return 'sin-personaje';
  if (copiesBought(r, key) >= ROGUE_COPIES) return 'completo';
  const b = rogueBalance(r);
  return (['bebida', 'vendaje', 'medicina'] as RogueCurrency[]).some((c) => b[c] < (price[c] ?? 0)) ? 'sin-recursos' : 'ok';
}
export function buyCopy(r: RogueSave, key: string, give: (id: number) => void, now = Date.now()): ReturnType<typeof copyState> {
  const st = copyState(r, key);
  if (st !== 'ok') return st;
  const price = ROGUE_PRICES[key];
  let n = 1;
  while (r.bought[`c:${key}:${n}`]) n++;
  r.bought[`c:${key}:${n}`] = { at: now, paid: { bebida: price.bebida ?? 0, vendaje: price.vendaje ?? 0, medicina: price.medicina ?? 0 }, muestra: false };
  give(ROGUE_BY_KEY.get(key)!.id);
  return 'ok';
}

/** tras unir copias del guardado: todo personaje comprado está en la colección, con las copias pagadas (lo que falte, se entrega) */
export function ensureBoughtOwned(r: RogueSave, owned: Record<string, { copies?: number } | undefined>, give: (id: number) => void) {
  for (const k of Object.keys(r.bought)) {
    const c = ROGUE_BY_KEY.get(k);
    if (!c) continue;
    for (let miss = 1 + copiesBought(r, k) - (owned[String(c.id)]?.copies ?? (owned[String(c.id)] ? 1 : 0)); miss > 0; miss--) give(c.id);
  }
}

/** el balance de la campaña: todo lo que dan las primeras victorias frente a lo que cuestan los diez */
export function rogueBudget() {
  const income = ZERO(), cost = ZERO();
  for (const m of ROGUE_MATCHES) add(income, matchReward(m.n, true).got);
  for (const k of Object.keys(ROGUE_PRICES)) add(cost, ROGUE_PRICES[k]);
  return { income, cost, left: add({ ...income }, cost, -1), samples: ROGUE_MATCHES.filter((m) => m.boss).length };
}

// ---------------------------------------------------------------- roster

/** las diez variantes del evento, clonadas de sus originales al cargar (como las de la Piedra Alius) */
export function addRogueRoster(m: Manifest): string[] {
  const problems: string[] = [];
  const byId = new Map(m.roster.map((p) => [p.id, p]));
  // las técnicas del evento: la primera de cada nombre que tenga algún futbolista
  const techByName = new Map<string, RosterEntry['techniques'][number]>();
  for (const p of m.roster) for (const t of p.techniques) if (!techByName.has(t.name)) techByName.set(t.name, t);
  for (const c of ROGUE_CHARS) {
    if (byId.has(c.id)) continue;
    const b = byId.get(c.base);
    if (!b || b.name.trim() !== c.baseName.trim()) { problems.push(`${c.key}: el original ${c.base} no es ${c.baseName}`); continue; }
    const entry: RosterEntry = {
      ...b, id: c.id, name: `${c.name} · ${c.apodo}`, nickname: c.apodo, exclusive: ROGUE_EVENT.exclusive, teams: [ROGUE_EVENT.teamTag], baseTeams: [...b.teams],
      // su rareza del evento (como la Alius); las estadísticas se construyen como las de un Legendario (ROGUE_STAT_RARITY)
      // (autor) Igno y Volt son Leyendas de verdad: suben a Campeón con sus duplicados
      ...(c.side === 'invitado' ? { rarity: 'leyenda' as const, baseRarity: undefined } : { rarity: c.side === 'infectado' ? 'zombi' as const : 'superviviente' as const, baseRarity: ROGUE_STAT_RARITY, statBonus: ROGUE_STAT_BONUS }),
      techniques: rogueTechniques(c.key, b, techByName, problems), heroTech: b.heroTech ? { ...b.heroTech } : undefined,
      stats: b.stats ? { ...b.stats, ...Object.fromEntries(Object.entries(ROGUE_STAT_EXTRA[c.key] ?? {}).map(([k, n]) => [k, (b.stats![k] ?? 0) + n!])) } : null, statFloor: b.statFloor ? { ...b.statFloor } : undefined,
      starter: false, startUnlocked: false,
    };
    // su cabeza propia (Julia: la de IE2) con el cuerpo y la equipación del juego, como cualquier futbolista
    if (c.art.wholeBody && c.art.overworld) { // su cuerpo entero (su ropa), como los futbolistas especiales
      entry.head = { ...b.head, texture: c.art.overworld, frameW: 32, frameH: 32, originX: 16, originY: 31, columns: 16 };
      entry.fullBody = true; entry.ownRun = true;
    } else if (c.art.head) entry.head = { ...b.head, texture: c.art.head, frameW: 32, frameH: 32, originX: 16, originY: 31, columns: 16 };
    if (c.art.skin) entry.skin = c.art.skin.map((t) => [...t] as [number, number, number]); // la piel verdosa de infectado
    m.roster.push(entry);
  }
  return problems;
}
/** sus cuatro técnicas del evento y su talento nuevo (si alguna técnica no se encuentra, la de su original en su lugar) */
function rogueTechniques(key: string, b: RosterEntry, byName: Map<string, RosterEntry['techniques'][number]>, problems: string[]): RosterEntry['techniques'] {
  const cfg = ROGUE_TECHS[key];
  const own = b.techniques.filter((t) => t.type !== 'talento');
  const ir = ROGUE_OWN_TECHS[key];
  if (ir) { // Igno y Volt: sus técnicas de Inazuma Rogue, y los talentos de su original
    const mine = ir.map((t) => ({ id: t.id, name: t.name, description: t.description, type: t.type, element: t.element,
      power: Math.round(t.irPower * IR_POWER_SCALE), cost: 40, growth: 101, unlockLevel: t.unlock, jp: '', source: 'Inazuma Rogue (técnica propia de su juego)' }) as RosterEntry['techniques'][number]);
    // dos técnicas del juego que les pegan, y sus talentos: Carga elemental y el de su transformación
    const extra = (ROGUE_IR_EXTRA[key] ?? []).map(({ name, unlock }) => {
      const t = byName.get(name);
      if (!t) { problems.push(`${key}: no existe la técnica «${name}»`); return null; }
      return { ...t, unlockLevel: unlock, source: `Evento Inazuma Rogue (técnica de ${t.name})` };
    }).filter((t): t is NonNullable<typeof t> => !!t);
    const carga = byName.get('Carga elemental');
    const form = Object.values(ROGUE_FORMS).find((f) => f.key === key);
    const tal = form ? ROGUE_TALENTS[form.talent] : null;
    return [...mine, ...extra, ...(carga ? [{ ...carga, unlockLevel: 1 }] : []),
      ...(form && tal ? [{ id: form.talent, name: tal.name, description: tal.text, type: 'talento', element: b.element, power: 0, cost: 0, growth: null, jp: '', unlockLevel: 1, source: 'Evento Inazuma Rogue (transformación)' } as RosterEntry['techniques'][number]] : [])];
  }
  if (!cfg) return b.techniques.map((t) => ({ ...t }));
  const picked = cfg.techs.map((n, i) => {
    const t = byName.get(n);
    if (!t) { problems.push(`${key}: no existe la técnica «${n}»`); return own[i] ? { ...own[i] } : null; }
    return { ...t, unlockLevel: ROGUE_TECH_UNLOCK[i] ?? 1, source: `Evento Inazuma Rogue (técnica de ${t.name})` };
  }).filter((t): t is NonNullable<typeof t> => !!t);
  const tal = ROGUE_TALENTS[cfg.talent];
  return [...picked, { id: cfg.talent, name: tal.name, description: tal.text, type: 'talento', element: b.element, power: 0, cost: 0, growth: null, jp: '', source: 'Evento Inazuma Rogue (talento propio)', unlockLevel: 1 } as RosterEntry['techniques'][number]];
}

/** el original de una variante del evento (sus mugshots y sprites mientras falten los propios) */
export const rogueBase = (id: number) => ROGUE_CHARS.find((c) => c.id === id)?.base ?? null;
export const isRogueId = (id: number) => id >= 970000 && id < 970020;
