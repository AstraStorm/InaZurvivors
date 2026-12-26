/**
 * The pixel art of the dribbles, by the name of the move (sources in tools/tec_fx, drawn after their scenes): what runs along the
 * dash, what goes round the footballer and what falls on the rival. Only a look: the dash and its damage stay in the arena.
 */
import Phaser from 'phaser';
import { around, BEHIND, face, fit, fitExact, GIANT_ALPHA, tecFx, type TecFxName } from './tecFx';

/** along the dash, round the footballer, round the rival, or a scene behind everybody */
type Where = 'path' | 'self' | 'foe' | 'scene';
interface Dribble { n: TecFxName; at: Where; /** path: px the sheet covers from its origin */ len?: number; size?: number; ms: number; tint?: number }
const RULES: [RegExp, Dribble][] = [
  // the thirteenth batch
  [/^(plumas brillantes|shiny feather)$/i, { n: 'shiny', at: 'path', len: 146, ms: 1000 }],
  [/^(¡?mirad, un platillo volante!?|look! ufo!?)$/i, { n: 'ufo_mira', at: 'path', len: 146, ms: 1100 }],
  [/^(espada atlas)$/i, { n: 'atlas_sw', at: 'path', len: 144, ms: 1050 }],
  [/^((el )?[ií]caro|the ikaros)$/i, { n: 'ikaros', at: 'path', len: 146, ms: 1140 }],
  // the twelfth batch
  [/^(choque directo|guided collide)$/i, { n: 'riel', at: 'path', len: 146, ms: 920 }],
  [/^(inmersi[oó]n|sub-terfuge)$/i, { n: 'inmersion', at: 'path', len: 148, ms: 1000 }],
  [/^(ataque de garza|swallow counter)$/i, { n: 'garza', at: 'path', len: 144, ms: 920 }],
  [/^(bolea [ií]gnea|burning bomb)$/i, { n: 'mecha', at: 'path', len: 142, ms: 1000 }],
  [/^(potenciaci[oó]n|boost glider)$/i, { n: 'potencia', at: 'path', len: 138, ms: 920 }],
  [/^(salto champi[nñ][oó]n|fungusmungous)$/i, { n: 'champis', at: 'path', len: 150, ms: 1020 }],
  [/^(ruta de la seda|silk road)$/i, { n: 'ruta_seda', at: 'scene', size: 0.9, ms: 1200 }],
  // the eleventh batch
  [/^((el )?ojo del hurac[aá]n|eye of the storm)$/i, { n: 'ojo_huracan', at: 'self', size: 0.74, ms: 1160 }],
  // the tenth batch
  [/^(guardia acrob[aá]tica|acrobatic guard)$/i, { n: 'guardia_acrobatica', at: 'foe', size: 0.7, ms: 1040 }],
  [/^(corte flam[ií]gero|flame cut)$/i, { n: 'corte_flamigero', at: 'path', len: 150, ms: 940 }],
  [/^(sello gigante|the stamp)$/i, { n: 'sello_gigante', at: 'foe', size: 0.7, ms: 1120 }],
  // the ninth batch
  [/^(corriente negra|kuroshio ride|black tide ride)$/i, { n: 'corriente', at: 'path', len: 138, ms: 1040 }],
  [/^(gran resplandor)$/i, { n: 'resplandor', at: 'self', size: 0.8, ms: 1000 }],
  [/^(rodillazos at[oó]micos)$/i, { n: 'rodillazos', at: 'path', len: 138, ms: 900 }],
  [/^(giro de mono|monkey turn)$/i, { n: 'mono', at: 'path', len: 138, ms: 1000 }],
  [/^(ignici[oó]n|ignition)$/i, { n: 'ignicion', at: 'path', len: 138, ms: 760 }],
  [/^(tac[oó]n infernal)$/i, { n: 'tacon_infernal', at: 'self', size: 0.78, ms: 950 }],
  [/^(salto explosivo)$/i, { n: 'salto_bomba', at: 'path', len: 138, ms: 900 }],
  [/^(sorteo de bal[oó]n)$/i, { n: 'sorteo', at: 'self', size: 0.72, ms: 960 }],
  [/^(polvo de estrellas azul|starstruck)$/i, { n: 'polvo_azul', at: 'scene', size: 0.8, ms: 1120 }],
  [/^(entrada rel[aá]mpago|flash dash)$/i, { n: 'relampago_dorado', at: 'path', len: 146, ms: 680 }],
  [/^(giro chispas)$/i, { n: 'giro_chispas', at: 'self', size: 0.74, ms: 900 }],
  // the eighth batch
  [/^(equilibrismo|rodeo clown)$/i, { n: 'circo', at: 'path', len: 138, ms: 980 }],
  [/^(regate m[uú]ltiple|clone faker)$/i, { n: 'copias', at: 'path', len: 126, ms: 940 }],
  [/^(regate espejismo|deceptor dribble)$/i, { n: 'tronco', at: 'self', size: 0.72, ms: 1000 }],
  [/^(espejismo)$/i, { n: 'ilusion', at: 'self', size: 0.72, ms: 800 }],
  [/^(parada en pirueta|luna creciente|moonsault)$/i, { n: 'mortal_luna', at: 'scene', size: 0.78, ms: 1050 }],
  [/^(regate r[ií]tmico|ribbon shower)$/i, { n: 'cintas', at: 'self', size: 0.66, ms: 1100 }],
  [/^(finta boomerang|boomerang bluff)$/i, { n: 'bumeran', at: 'path', len: 142, ms: 1000 }],
  [/^(torbellino giratorio|whirlwind twister)$/i, { n: 'tifon', at: 'self', size: 0.72, ms: 900 }],
  [/^(torbellino drag[oó]n)$/i, { n: 'dragon_sube', at: 'scene', size: 0.76, ms: 1150 }],
  [/^(bal[oó]n galgo|dog run)$/i, { n: 'galgo', at: 'path', len: 140, ms: 920 }],
  [/^(rodillo de tronco|log roll)$/i, { n: 'rodillo', at: 'path', len: 138, ms: 980 }],
  [/^(rueda infernal|rolling hell)$/i, { n: 'aro_fuego', at: 'foe', size: 0.66, ms: 900 }],
  [/^(remolino [ií]gneo|pyroclastic.*)$/i, { n: 'baile', at: 'self', size: 0.68, ms: 920 }],
  [/^(chorro rebotante|hydro flow)$/i, { n: 'geiser', at: 'foe', size: 0.7, ms: 1050 }],
  [/^(estrella fugaz)$/i, { n: 'fugaz', at: 'scene', size: 0.76, ms: 1050 }],
  [/^espejismo de bal[oó]n$|illus(ion|ory) ball/i, { n: 'ilusion', at: 'self', size: 0.72, ms: 760 }],
  [/^confusi[oó]n$|bewildered/i, { n: 'polvareda', at: 'foe', size: 0.72, ms: 820 }],
  [/^entrada hurac[aá]n$|flurry dash|^superaceleraci[oó]n$|dash accel|^aceler[oó]n$|^arrancada$/i, { n: 'rafaga', at: 'path', len: 145, ms: 460 }],
  [/^zigzag (explosivo|chispeante)$|zigzag spark/i, { n: 'chispas', at: 'path', len: 140, ms: 600 }],
  [/^regate topo$|mole fake/i, { n: 'topo', at: 'path', len: 142, ms: 760 }],
  [/^entrada de llamas$|heat tackle|^avance flam[ií]gero$/i, { n: 'carrera_fuego', at: 'path', len: 140, ms: 600 }],
  [/^avance chispeante$/i, { n: 'chispazo', at: 'path', len: 118, ms: 640 }],
  [/^paisaje helado$|ice ground|land of ice/i, { n: 'iceberg', at: 'foe', size: 0.66, ms: 1000 }],
  [/^cruz del sur$|southern cross/i, { n: 'cruz_sur', at: 'scene', size: 0.85, ms: 980 }],
  [/^pompa de chicle$|bubble gum/i, { n: 'chicle', at: 'foe', size: 0.62, ms: 860 }],
  [/^niebla venenosa$|poison fog/i, { n: 'niebla', at: 'foe', size: 0.6, ms: 1000, tint: 0xb070e0 }],
  [/^maldici[oó]n$|black magic/i, { n: 'maldito', at: 'foe', size: 0.64, ms: 940 }],
  [/^regate aurora$|aurora dribble/i, { n: 'aurora', at: 'scene', size: 0.8, ms: 1000 }],
  [/^impulso warp$|warp drive/i, { n: 'warp', at: 'self', size: 0.66, ms: 760 }],
  [/^ultra lunar$|ultra moon/i, { n: 'luna_llena', at: 'scene', size: 0.8, ms: 980 }],
  [/^paipay gigante$|big fan/i, { n: 'abanico', at: 'path', len: 142, ms: 860 }],
  [/^remolino cortante$|whirlwind cut/i, { n: 'cuchillas', at: 'self', size: 0.72, ms: 820 }],
  [/^prima donna$/i, { n: 'diva', at: 'scene', size: 0.76, ms: 1000 }],
  [/^piroquinesis$|pyrokinetic/i, { n: 'aro_fuego', at: 'foe', size: 0.66, ms: 880 }],
  [/^entrada tormenta$|dash storm/i, { n: 'vendaval', at: 'path', len: 132, ms: 760 }],
  [/^(arrollador|coz)( 2|\b.*coz 2)?$|foul offence/i, { n: 'golpazo', at: 'path', len: 84, ms: 660 }],
  [/^carrera rel[aá]mpago$|^acelerrel[aá]mpago$|lightning bolt/i, { n: 'relampago', at: 'path', len: 146, ms: 560 }],
  [/^superarmadillo$|super armadillo|^armadillo circense$/i, { n: 'armadillo', at: 'path', len: 120, ms: 760 }],
  [/^formateo de disco$|format disk/i, { n: 'disco', at: 'self', size: 0.7, ms: 860 }],
  [/^despliegue de se[ñn]uelos$|decoy deploy/i, { n: 'senuelos', at: 'scene', size: 0.76, ms: 940 }],
  [/^visto y no visto$|hey presto/i, { n: 'fogonazo', at: 'scene', size: 0.66, ms: 760 }],
  [/esc[aá]ner|escaneo|attack scan/i, { n: 'escaner', at: 'scene', size: 0.72, ms: 860 }],
  // GO, Ares, Orion and Victory Road
  [/^(engaño torero|matador feint)$/i, { n: 'capote', at: 'scene', size: 0.78, ms: 1050 }],
  [/^(s[uú]per el[aá]stic[ao])$/i, { n: 'elastica', at: 'path', len: 136, ms: 860 }],
  [/^(pasos a[eé]reos)$/i, { n: 'pasos', at: 'path', len: 138, ms: 1000 }],
  [/^(drag[oó]n ascendente)$/i, { n: 'dragon_sube', at: 'scene', size: 0.76, ms: 1150 }],
  [/^(t[uú]nel tornado)$/i, { n: 'tunel', at: 'path', len: 140, ms: 920 }],
  [/^(rematerializaci[oó]n|teleportaci[oó]n)$/i, { n: 'traslado', at: 'path', len: 130, ms: 1000 }],
  [/^(espada real)$/i, { n: 'espada_rey', at: 'path', len: 146, ms: 980 }],
  [/^(ritmo agresivo)$/i, { n: 'latido', at: 'path', len: 140, ms: 1000 }],
  [/^(c[ií]rculo de hielo|white blade)$/i, { n: 'anillo_hielo', at: 'self', size: 0.7, ms: 1050 }],
  [/^(bomba g[eé]iser)$/i, { n: 'geiser', at: 'foe', size: 0.7, ms: 1050 }],
  [/^(truco balonazo|trick ball)$/i, { n: 'balonazo', at: 'scene', size: 0.72, ms: 1100 }],
  [/^(pared solitaria)$/i, { n: 'pared', at: 'path', len: 140, ms: 960 }],
  [/^(aikido)$/i, { n: 'aikido', at: 'self', size: 0.72, ms: 960 }],
  [/^(patada canguro|kangaroo kick)$/i, { n: 'canguro', at: 'path', len: 138, ms: 980 }],
  [/^(mirada intimidante|menacing glare)$/i, { n: 'mirada', at: 'scene', size: 0.76, ms: 1000 }],
  [/^(trance mel[oó]dico|acorde difuso)$/i, { n: 'acorde', at: 'self', size: 0.72, ms: 1100 }],
  [/^(barrena voladora|spinning upper)$/i, { n: 'barrena', at: 'self', size: 0.7, ms: 960 }],
  [/^(truco de magia)$/i, { n: 'chistera', at: 'scene', size: 0.76, ms: 1120 }],
  [/^(esferas luminosas)$/i, { n: 'esferas', at: 'self', size: 0.72, ms: 1100 }],
  [/^(mirada al futuro|descodificaci[oó]n)$/i, { n: 'visor', at: 'scene', size: 0.8, ms: 1000 }],
  [/^(c[uú]pula s[oó]nica)$/i, { n: 'sonica', at: 'self', size: 0.66, ms: 940 }],
  [/^(lluvia de meteoros)$/i, { n: 'meteoros', at: 'scene', size: 0.8, ms: 1160 }],
  [/^(lecho de lava)$/i, { n: 'lava', at: 'foe', size: 0.66, ms: 1100 }],
  [/^(defensa hologr[aá]fica)$/i, { n: 'holograma', at: 'self', size: 0.62, ms: 1020 }],
  [/^(corto circuito)$/i, { n: 'laberinto', at: 'foe', size: 0.7, ms: 1100 }],
  [/^(excavaci[oó]n)$/i, { n: 'taladro', at: 'foe', size: 0.62, ms: 1000 }],
  [/^(mina terrestre)$/i, { n: 'minas', at: 'foe', size: 0.62, ms: 1080 }],
  [/^(pantalla [ií]gnea)$/i, { n: 'cortafuegos', at: 'foe', size: 0.6, ms: 1040 }],
  [/^(pared de hielo)$/i, { n: 'angel_nieve', at: 'foe', size: 0.62, ms: 1060 }],
  [/^pat[ií]n a[eé]reo$/i, { n: 'patin', at: 'path', len: 140, ms: 960 }],
  [/^deriva des[eé]rtica$/i, { n: 'duna', at: 'path', len: 134, ms: 960 }],
  [/^arco ps[ií]quico$/i, { n: 'arco_psi', at: 'path', len: 140, ms: 960 }],
  [/^imagen residual$/i, { n: 'copias', at: 'path', len: 126, ms: 900 }],
  [/^regate supers[oó]nico$/i, { n: 'rafaga', at: 'path', len: 145, ms: 520 }],
  [/^tornado venenoso$/i, { n: 'tifon', at: 'self', size: 0.72, ms: 940, tint: 0xc080f0 }],
  [/^t[uú]nel tornado$/i, { n: 'tifon', at: 'self', size: 0.72, ms: 940 }],
];
export const dribbleArt = (name: string): Dribble | null => RULES.find(([r]) => r.test(name.normalize('NFC').trim()))?.[1] ?? null;

/**
 * Author: the footballer strikes the rival himself, so the drawing and the body go together. ms he winds up and ms the lunge
 * lasts: along the dash he runs inside the drawing, round him it goes with him, on the rival he arrives as it falls.
 */
export function dribbleBeat(name: string): { wait: number; dur: number; run?: boolean } {
  const d = dribbleArt(name);
  if (!d) return { wait: 0, dur: 220 };
  if (d.at === 'path') return { wait: Math.min(170, d.ms * 0.16), dur: Phaser.Math.Clamp(d.ms * 0.52, 260, 500), run: true };
  return d.at === 'self' ? { wait: 110, dur: 260 } : { wait: Phaser.Math.Clamp(d.ms * 0.26, 160, 280), dur: 200 };
}

/** height of the drawings along the dash, the same at any distance */
const PATH_H = 0.52;
/** draws it from (x, y) to the rival at (tx, ty), all at the feet; false while its sheet is not loaded and the old drawing has to do */
export function drawDribble(scene: Phaser.Scene, name: string, x: number, y: number, tx: number, ty: number, lv: number, follow?: { x: number; y: number }): boolean {
  const d = dribbleArt(name);
  if (!d || !tecFx.has(scene, d.n)) return false;
  const ms = d.ms * (d.at === 'path' ? 1.08 : 1.25); // (along the path it keeps the pace of the one who runs inside it) a little slower than drawn, so the eye finds it
  const k = (d.size ?? 1) * (0.94 + lv * 0.03);
  if (d.at === 'self') return !!around(scene, d.n, x, y + 8, k, ms, 26, d.tint, follow);
  if (d.at === 'foe') return !!around(scene, d.n, tx, ty + 8, k, ms, 14, d.tint);
  if (d.at === 'scene') return !!fit(scene, d.n, (x + tx) / 2, (y + ty) / 2 + 8, BEHIND, k, ms)?.setAlpha(GIANT_ALPHA);
  // (author: «a veces se hace más grande») a far rival makes it longer, never taller: it grew whole with the distance
  const o = fitExact(scene, d.n, x, y + 2, y - 2, PATH_H, ms)?.setScale(Phaser.Math.Clamp(Math.hypot(tx - x, ty - y) / d.len!, PATH_H, 0.8), PATH_H);
  if (o) face(o, Math.atan2(ty - y, tx - x));
  return !!o;
}
