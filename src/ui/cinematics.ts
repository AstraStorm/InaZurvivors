/**
 * Intro shots, built only from the engine and the project's own text. A `video` shot exists for authorised footage, should
 * that ever be obtained; none is included, and no scene from the games or the anime is used.
 */
import { tr } from '../i18n/i18n';
export type Shot =
  | { kind: 'text'; text: string; ms: number }
  | { kind: 'cast'; text: string; ms: number }
  | { kind: 'logo'; ms: number }
  | { kind: 'video'; src: string; ms: number };

/** the faces of the presentation and of the start screen: the ones everybody knows (Mark, Axel, Jude, Nathan, Jack, Shawn) */
export const ICONIC = [1, 10, 29, 2, 3, 1513];

export const INTRO: Shot[] = [
  { kind: 'text', text: tr('Los rivales llegan en oleadas. Cada supertécnica puede cambiar el partido.'), ms: 2200 },
  { kind: 'cast', text: tr('Reúne a tus cinco. Sobrevive hasta el pitido final.'), ms: 2600 },
  { kind: 'logo', ms: 3400 },
];
