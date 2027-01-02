/**
 * The way into the game dressed for the event that is on (author: «molaría que la entrada del juego vaya tematizada con
 * los eventos que tocan»): the loading screen, the opening and the start screen. The first theme of the list whose dates
 * are open wins, so a short event goes before a long one. index.html keeps the same dates for the loading screen, which
 * is drawn before any script (tests/entrada.test.ts checks that both say the same).
 * A new event: one line here, one in index.html and its colours in styleStart.css (.th-<id>). This repository is public:
 * never an event that has not been announced.
 */
import { tr } from '../i18n/i18n';
import { KINGS } from './reyes';

export interface EntryTheme { id: string; from: string; to: string; label: string; /** who runs under the logo for a new player */ cast?: readonly number[]; /** floating bits */ bits: string; /** it also dresses the main menu (ui/menuTheme.ts) */ menu?: boolean; /** a collaboration: its theme waits until its footballers are in the game; `id` finds its logo in the manifest */ collab?: { id: string; name: string } }
export const ENTRY_THEMES: EntryTheme[] = [
  { id: 'reyes', from: '2027-01-05T00:00:00+01:00', to: '2027-01-08T00:00:00+01:00', label: tr('Ya están aquí los Reyes Magos'), cast: KINGS, bits: '★' },
  { id: 'bnh', from: '2027-01-08T12:00:00+01:00', to: '2027-01-22T12:00:00+01:00', label: tr('Colaboración: InaZurvivors × My Hero Academia'), cast: [901000, 901001, 901002, 901003, 901004], bits: '', menu: true, collab: { id: 'bnh', name: 'My Hero Academia' } },
  { id: 'rogue', from: '2027-01-01T12:00:00+01:00', to: '2027-01-16T00:00:00+01:00', label: tr('Evento activo: InaZurvivors × Inazuma Rogue'), cast: [970010, 970011, 970001, 970002, 970000, 970003], bits: '' },
  { id: 'valentin', from: '2027-02-12T00:00:00+01:00', to: '2027-02-16T00:00:00+01:00', label: tr('¡Feliz San Valentín!'), bits: '♥' },
  { id: 'navidad', from: '2027-12-01T00:00:00+01:00', to: '2027-12-30T00:00:00+01:00', label: tr('¡Felices fiestas!'), bits: '❄' },
  { id: 'anonuevo', from: '2027-12-31T12:00:00+01:00', to: '2028-01-05T00:00:00+01:00', label: tr('¡Feliz Año Nuevo!'), bits: '✦' },
];
/** development only: ?tema=<id> shows a theme before its dates */
const forced = import.meta.env?.DEV && typeof location !== 'undefined' ? new URLSearchParams(location.search).get('tema') : null;
export const entryTheme = (now: number | Date, has: (id: number) => boolean = () => true): EntryTheme | null => ENTRY_THEMES.find((t) => t.id === forced) ?? ENTRY_THEMES.find((t) => (!t.collab || !!t.cast?.some(has)) && +now >= Date.parse(t.from) && +now < Date.parse(t.to)) ?? null;
