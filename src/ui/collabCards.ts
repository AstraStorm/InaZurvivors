/**
 * Card frames of the collaborations (author): a footballer of another story keeps his rarity, stars and numbers, but his card
 * in Mi Equipo (and wherever a card is shown) wears the frame of his world. Art: tools/cartas_colab.py, look: styleCartas.css.
 */
interface CollabCard { key: string; ids: number[]; tag: string }
export const COLLAB_CARDS: CollabCard[] = [
  { key: 'titanes', ids: [900001, 900002, 900003, 900004, 900005], tag: 'ATTACK ON TITAN' },
  { key: 'pecados', ids: [900006, 900007, 900008], tag: 'NANATSU NO TAIZAI' },
  { key: 'bluelock', ids: [900200, 900201], tag: 'BLUE LOCK' },
  { key: 'sendokai', ids: [900600, 900601, 900602, 900603, 900604], tag: 'SENDOKAI' },
  { key: 'leonida', ids: [900800, 900801], tag: 'GTA VI' },
  // Inazuma Rogue: the survivors, the infected, and Igno and Volt with one of their own
  { key: 'supervivientes', ids: [970000, 970001, 970002, 970003, 970004], tag: 'INAZUMA ROGUE' },
  { key: 'infectados', ids: [970005, 970006, 970007, 970008, 970009], tag: 'INAZUMA ROGUE' },
  { key: 'igno', ids: [970010], tag: 'INAZUMA ROGUE' },
  { key: 'volt', ids: [970011], tag: 'INAZUMA ROGUE' },
];
const BY_ID = new Map(COLLAB_CARDS.flatMap((c) => c.ids.map((id) => [id, c] as const)));
export const collabCard = (id: number) => BY_ID.get(id);
/** the classes the card (or the squad slot) takes; empty for everyone else */
export const collabClass = (id: number) => { const c = BY_ID.get(id); return c ? ` cbx cbx-${c.key}` : ''; };
export const collabLayers = (id: number) => { const c = BY_ID.get(id); return c ? `<i class="cbx-ring"></i><i class="cbx-crest"></i><em class="cbx-tag">${c.tag}</em>` : ''; };
