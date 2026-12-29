/**
 * Evento «InaZurvivors × Inazuma Rogue»: EL GUION. Solo datos: el motor de escenas (ui/rogue/cutscene.ts) las reproduce.
 *
 * Fuente: el guion del autor (Discord, «Tártaros», 17-12-2026), con una corrección del autor: el amigo que intenta frenar a
 * Erik en el prólogo y el infectado del capítulo 4 es BOBBY SHEARER, no Mark. Las frases marcadas `prov` son de enlace,
 * provisionales (escenas intermedias entre partidas que el guion original no detalla), para cambiarlas cuando haya guion.
 *
 * Coordenadas: en celdas de 32 px RELATIVAS al punto de aparición de la arena del escenario (`ROGUE_STAGES[x].arena`).
 * Direcciones: 0 arriba, 1 arriba-dcha, 2 dcha, 3 abajo-dcha, 4 abajo, 5 abajo-izda, 6 izda, 7 arriba-izda.
 */
import { CARAVAN_SEATS, type RogueExpr, type RogueMood, type RogueMusicMood } from './rogue';

export type SayKind = 'normal' | 'narracion' | 'pensamiento' | 'grito' | 'radio' | 'emergencia' | 'tiempo' | 'silencio';
/** quién: una clave de personaje del evento (julia, axel...), un secundario (`extra:cientifico`), un futbolista del roster
 *  por id (`id:1`) o 'narrador' */
export type Who = string;
export type Step =
  | { do: 'stage'; stage: string; mood?: RogueMood }
  | { do: 'mood'; mood: RogueMood }
  | { do: 'spawn'; id: string; who: Who; at: [number, number]; face?: number; form?: 'normal' | 'infectado'; kit?: string;
      /** sin el cartel de presentación del infectado (ya derrotado, en el suelo...) */
      quiet?: boolean;
      /** tal cual, sin buscar suelo: sentado (los asientos de la Caravana) */ raw?: boolean }
  | { do: 'walk' | 'run'; id: string; to: [number, number]; wait?: boolean }
  | { do: 'group'; ids: string[]; to: [number, number]; run?: boolean; wait?: boolean }
  | { do: 'face'; id: string; dir?: number; to?: string }
  | { do: 'look'; ids: string[]; to: string }
  | { do: 'say'; who: Who; text: string; kind?: SayKind; expr?: RogueExpr; with?: Who; prov?: boolean }
  | { do: 'cam'; to?: [number, number]; on?: string; follow?: string; zoom?: number; ms?: number }
  | { do: 'shake'; ms?: number; amp?: number }
  | { do: 'fade'; to: 'black' | 'clear'; ms?: number }
  | { do: 'title'; text: string; ms?: number }
  | { do: 'wait'; ms: number }
  | { do: 'sfx'; name: string }
  | { do: 'hide'; id: string } | { do: 'fall'; id: string } | { do: 'jump'; id: string }
  | { do: 'swap'; id: string; form: 'normal' | 'infectado' }
  | { do: 'emote'; id: string; text: string }
  /** cartel de lugar/hora; destello de pantalla; golpe de zoom de cámara; texto cinético a pantalla completa */
  | { do: 'card'; title: string; sub?: string }
  | { do: 'flash'; color?: string; ms?: number }
  | { do: 'punch'; zoom?: number; ms?: number }
  | { do: 'shout'; text: string; color?: string }
  /** cambia la música de la escena a otro ambiente */
  | { do: 'music'; mood: RogueMusicMood }
  /** corte de técnica a pantalla completa: el mugshot de quien la hace y el nombre */
  | { do: 'tech'; who: Who; name: string; color?: string }
  /** (autor) una horda que llega: la cámara se va hacia el lado del que vienen y les sigue mientras se acercan */
  | { do: 'horde'; n: number; from: 'e' | 'w' | 'n' | 's'; near?: number };

/** `kit`: equipación por defecto de los futbolistas de la escena (manifest.kits); un `spawn` puede llevar la suya */
export interface Scene { id: string; title: string; stage: string; mood?: RogueMood; long?: boolean; kit?: string; music?: RogueMusicMood; steps: Step[] }

const S = (id: string, title: string, stage: string, steps: Step[], mood?: RogueMood, long = false): Scene => ({ id, title, stage, mood, long, steps });
const say = (who: Who, text: string, kind: SayKind = 'normal', extra: Partial<Extract<Step, { do: 'say' }>> = {}): Step => ({ do: 'say', who, text, kind, ...extra });
const prov = (who: Who, text: string, kind: SayKind = 'normal', extra: Partial<Extract<Step, { do: 'say' }>> = {}): Step => say(who, text, kind, { prov: true, ...extra });
/** los cinco supervivientes, en fila, entrando por la izquierda */
const party = (x: number, y: number): Step[] => [
  { do: 'spawn', id: 'axel', who: 'axel', at: [x, y], face: 2 },
  { do: 'spawn', id: 'julia', who: 'julia', at: [x - 1, y + 1], face: 2 },
  { do: 'spawn', id: 'jude', who: 'jude', at: [x - 1, y - 1], face: 2 },
  { do: 'spawn', id: 'nakata', who: 'nakata', at: [x - 2, y], face: 2 },
  { do: 'spawn', id: 'dash', who: 'dash', at: [x - 3, y + 1], face: 2 },
];
const PARTY = ['axel', 'julia', 'jude', 'nakata', 'dash'];
const arrive = (x: number, y: number): Step => ({ do: 'group', ids: PARTY, to: [x, y], wait: true });
/** dentro de la Caravana, como en el menú: Dash al volante y los demás sentados en los bancos */
const seated = (): Step[] => [
  { do: 'spawn', id: 'dash', who: 'dash', at: CARAVAN_SEATS.driver, face: 4, raw: true },
  ...(['axel', 'julia', 'jude', 'nakata'] as const).map((k, i): Step => ({ do: 'spawn', id: k, who: k, at: CARAVAN_SEATS.seats[i], face: i % 2 ? 6 : 2, raw: true })),
];

// ---------------------------------------------------------------- prólogo e introducción

const IJ = 'Inazuma_Japan_A';
const PROLOGO: Scene = { ...S('prologo', 'El incidente', 'estadio', [
  { do: 'fade', to: 'black', ms: 0 },
  // Inazuma Japón, con su equipación, celebrando en el campo
  { do: 'spawn', id: 'mark', who: 'id:1', at: [-1, 0], face: 4, kit: IJ },
  { do: 'spawn', id: 'axel', who: 'axel', at: [1, 0], face: 4, form: 'normal', kit: IJ },
  { do: 'spawn', id: 'jude', who: 'jude', at: [0, 1], face: 4, form: 'normal', kit: IJ },
  { do: 'spawn', id: 'nathan', who: 'id:2', at: [-3, 1], face: 2, kit: IJ },
  { do: 'spawn', id: 'kevin', who: 'id:11', at: [3, 1], face: 6, kit: IJ },
  { do: 'spawn', id: 'shawn', who: 'id:1513', at: [-2, -2], face: 3, kit: IJ },
  { do: 'spawn', id: 'hurley', who: 'id:1567', at: [2, -2], face: 5, kit: IJ },
  { do: 'spawn', id: 'tod', who: 'id:5', at: [-4, -1], face: 2, kit: IJ },
  // invitados de otras selecciones (los cinco que luego caerán, con la suya)
  { do: 'spawn', id: 'erik', who: 'id:1024', at: [6, 2], face: 6, kit: 'Unicorn' },
  { do: 'spawn', id: 'bobby', who: 'id:1025', at: [7, 1], face: 6, kit: 'Unicorn' },
  { do: 'spawn', id: 'hatch', who: 'id:28', at: [-7, 2], face: 2, kit: 'Royal_Academy' },
  { do: 'spawn', id: 'blasi', who: 'id:101846', at: [-6, -3], face: 3, kit: 'Orpheus' },
  { do: 'spawn', id: 'reef', who: 'id:101743', at: [6, -2], face: 5, kit: 'Big_Waves' },
  { do: 'spawn', id: 'nakata', who: 'nakata', at: [-5, 3], face: 1, form: 'normal', kit: 'Nakata_All_Stars' },
  { do: 'cam', to: [0, 0], zoom: 2.4, ms: 0 },
  { do: 'fade', to: 'clear', ms: 900 },
  { do: 'card', title: 'Estadio Monumental', sub: 'Final del Fútbol Frontier Internacional' },
  say('narrador', 'Inazuma Japón acaba de ganar a Little Gigant. Los campeones del mundo lo celebran en el campo.', 'narracion'),
  { do: 'jump', id: 'mark' }, { do: 'jump', id: 'nathan' }, { do: 'jump', id: 'kevin' }, { do: 'jump', id: 'hurley' },
  { do: 'emote', id: 'mark', text: '♪' }, { do: 'emote', id: 'kevin', text: '!!' },
  { do: 'shout', text: '¡CAMPEONES DEL MUNDO!' },
  { do: 'run', id: 'nathan', to: [-1, 2] }, { do: 'run', id: 'kevin', to: [2, 2] }, { do: 'jump', id: 'shawn' }, { do: 'jump', id: 'tod' },
  prov('id:1', '¡Lo hemos conseguido, chicos! ¡Esto es lo mejor que nos ha pasado nunca!', 'normal'),
  { do: 'walk', id: 'erik', to: [3, 2] }, { do: 'walk', id: 'bobby', to: [4, 1] }, { do: 'face', id: 'axel', to: 'erik' },
  prov('id:1024', 'Felicidades, Mark. Os lo habéis ganado.'),
  { do: 'jump', id: 'hurley' }, { do: 'walk', id: 'hatch', to: [-4, 2] }, { do: 'walk', id: 'blasi', to: [-4, -3] },
  { do: 'wait', ms: 500 },
  // entran los hombres misteriosos
  { do: 'music', mood: 'misterio' },
  { do: 'sfx', name: 'gate' }, { do: 'shake', ms: 260, amp: 1.5 },
  { do: 'spawn', id: 'm1', who: 'extra:mascara', at: [0, 10], face: 0 },
  { do: 'spawn', id: 'm2', who: 'extra:mascara', at: [-2, 11], face: 0 },
  { do: 'spawn', id: 'm3', who: 'extra:mascara', at: [2, 11], face: 0 },
  { do: 'spawn', id: 'm4', who: 'extra:mascara', at: [-1, 12], face: 0 },
  { do: 'cam', to: [0, 6], zoom: 2.2, ms: 1400 },
  { do: 'group', ids: ['m1', 'm2', 'm3', 'm4'], to: [0, 6], wait: true },
  { do: 'look', ids: ['mark', 'axel', 'jude', 'nathan', 'kevin', 'shawn', 'hurley', 'tod', 'erik', 'bobby', 'hatch', 'blasi', 'reef', 'nakata'], to: 'm1' },
  { do: 'emote', id: 'axel', text: '?' }, { do: 'emote', id: 'jude', text: '...' },
  say('narrador', 'Unos hombres misteriosos entran al campo. Todos se quedan mirando a esas personas que nadie conoce.', 'narracion'),
  { do: 'cam', on: 'm1', zoom: 3, ms: 900 },
  say('extra:mascara', 'Hemos descubierto un agente biológico que cura las heridas producidas por accidentes o por técnicas prohibidas.'),
  say('extra:mascara', 'Para demostrarlo, hemos contactado con un jugador al que todos conocéis. Erik Eagle.'),
  { do: 'cam', on: 'erik', zoom: 2.6, ms: 900 },
  { do: 'walk', id: 'erik', to: [0, 4], wait: true }, { do: 'face', id: 'erik', dir: 4 },
  prov('id:1024', 'Confío en ellos. Si esto funciona, nadie más tendrá que dejar el fútbol por una lesión.'),
  { do: 'face', id: 'erik', to: 'm1' },
  { do: 'flash', color: '#bfffd0', ms: 500 }, { do: 'wait', ms: 900 },
  say('narrador', 'Todo parecía normal durante la demostración... hasta que todo cambió.', 'narracion'),
  // la transformación
  { do: 'music', mood: 'accion' },
  { do: 'cam', on: 'erik', zoom: 3.6, ms: 700 },
  { do: 'shake', ms: 900, amp: 4 }, { do: 'sfx', name: 'roar' }, { do: 'flash', color: '#c0201a', ms: 600 },
  { do: 'swap', id: 'erik', form: 'infectado' }, { do: 'punch', zoom: 1.35 },
  { do: 'face', id: 'erik', dir: 4 },
  { do: 'shout', text: '¡GRRRAAAAH!', color: '#7fd040' },
  say('narrador', 'El agente sí curaba las heridas. Pero también los convertía en monstruos. En zombis.', 'narracion'),
  { do: 'look', ids: ['mark', 'axel', 'jude', 'nathan', 'kevin', 'shawn', 'hurley', 'tod', 'bobby', 'hatch', 'blasi', 'reef', 'nakata'], to: 'erik' },
  { do: 'emote', id: 'axel', text: '!' }, { do: 'emote', id: 'jude', text: '!' }, { do: 'emote', id: 'mark', text: '!!' },
  say('id:1', '¿¡Erik!? ¿¡Qué te pasa!?', 'grito'),
  // el caos
  { do: 'mood', mood: 'alarma' }, { do: 'sfx', name: 'alarm' },
  { do: 'cam', to: [0, 1], zoom: 1.7, ms: 600 },
  { do: 'run', id: 'erik', to: [-3, 2] },
  { do: 'run', id: 'm1', to: [0, 12] }, { do: 'run', id: 'm2', to: [-7, 11] }, { do: 'run', id: 'm3', to: [7, 11] }, { do: 'run', id: 'm4', to: [3, 13] },
  { do: 'run', id: 'nathan', to: [-9, -4] }, { do: 'run', id: 'kevin', to: [9, -5] }, { do: 'run', id: 'shawn', to: [-6, -7] }, { do: 'run', id: 'hurley', to: [7, -7] },
  { do: 'run', id: 'tod', to: [-10, 1] }, { do: 'run', id: 'jude', to: [5, -6] }, { do: 'run', id: 'axel', to: [-6, -6] }, { do: 'run', id: 'mark', to: [-4, -5] },
  { do: 'run', id: 'nakata', to: [-9, 6] }, { do: 'run', id: 'reef', to: [10, -3] }, { do: 'run', id: 'blasi', to: [-8, -6] },
  { do: 'shake', ms: 700, amp: 2 },
  say('narrador', 'Erik comenzó a atacar a todo el que tenía a su alrededor, infectando a todo aquel que mordía.', 'narracion'),
  { do: 'run', id: 'hatch', to: [-6, 3] }, { do: 'run', id: 'erik', to: [-5, 3], wait: true },
  { do: 'sfx', name: 'bite' }, { do: 'flash', color: '#c0201a', ms: 300 }, { do: 'shake', ms: 300, amp: 2 }, { do: 'swap', id: 'hatch', form: 'infectado' },
  // Bobby intenta frenarle
  { do: 'cam', to: [-2, 2], zoom: 2.4, ms: 600 },
  { do: 'run', id: 'bobby', to: [-3, 2], wait: true }, { do: 'face', id: 'bobby', to: 'erik' }, { do: 'face', id: 'erik', to: 'bobby' },
  say('id:1025', '¡Corred! ¡Yo le freno!', 'grito', { prov: true }),
  { do: 'tech', who: 'id:1025', name: 'Barrido defensivo', color: '#4fb3ff' },
  { do: 'run', id: 'bobby', to: [-4, 2], wait: true }, { do: 'punch', zoom: 1.3 }, { do: 'shake', ms: 400, amp: 3 },
  say('narrador', 'Bobby usó su supertécnica para intentar frenarle mientras el resto huía. Pero ocurrió lo peor: Erik era más fuerte que la supertécnica.', 'narracion'),
  { do: 'fall', id: 'bobby' }, { do: 'sfx', name: 'bite' }, { do: 'flash', color: '#c0201a', ms: 500 }, { do: 'shake', ms: 600, amp: 4 },
  { do: 'cam', on: 'bobby', zoom: 3.4, ms: 1200 },
  { do: 'wait', ms: 800 }, { do: 'swap', id: 'bobby', form: 'infectado' },
  say('narrador', 'Y Bobby fue infectado......', 'silencio'),
  { do: 'fade', to: 'black', ms: 1400 },
  { do: 'title', text: 'CINCO MESES DESPUÉS', ms: 2600 },
], 'fiesta', true), kit: IJ };

const INTRO = S('intro', 'Los supervivientes', 'refugio', [
  { do: 'fade', to: 'black', ms: 0 },
  { do: 'spawn', id: 'axel', who: 'axel', at: [-1, -1], face: 3 },
  { do: 'spawn', id: 'julia', who: 'julia', at: [-2, 1], face: 2 },
  { do: 'spawn', id: 'jude', who: 'jude', at: [1, 1], face: 6 },
  { do: 'spawn', id: 'nakata', who: 'nakata', at: [2, -1], face: 5 },
  { do: 'spawn', id: 'dash', who: 'dash', at: [5, -2], face: 2 },
  { do: 'cam', to: [0, 0], zoom: 2.2, ms: 0 },
  { do: 'fade', to: 'clear', ms: 1200 },
  say('jude', 'Han pasado 5 meses desde el incidente del virus zombi en la copa del mundo. La humanidad se ha sumergido en un caos total.', 'narracion'),
  { do: 'face', id: 'jude', dir: 4 },
  say('jude', 'Hemos perdido a varios amigos y rivales, como Erik, Bobby, Blasi, Reef y Hatch.', 'narracion', { expr: 'triste' }),
  { do: 'walk', id: 'julia', to: [-1, 0] }, { do: 'face', id: 'julia', to: 'axel' },
  say('jude', 'Algunos hemos recibido heridas, pero parece que no morimos cuando nos convertimos, como en las películas. Solo muerden o arañan. No comen.', 'narracion'),
  { do: 'walk', id: 'nakata', to: [3, 0] }, { do: 'face', id: 'nakata', dir: 4 },
  say('jude', 'Otra cosa que descubrimos es que el virus solo cura las heridas que ya habían: las que se hacen después de transformarse se quedan.', 'narracion'),
  { do: 'face', id: 'dash', dir: 6 }, { do: 'walk', id: 'dash', to: [6, 0] }, { do: 'face', id: 'dash', dir: 2 },
  say('jude', 'Los supervivientes nos hemos reunido para ayudarnos a sobrevivir.', 'narracion'),
  { do: 'face', id: 'jude', dir: 0 },
  say('jude', 'Axel, Julia, Nakata, Dash y yo nos hemos convertido en el grupo de exploración.', 'narracion', { expr: 'determinado' }),
  { do: 'walk', id: 'axel', to: [-1, -3], wait: true }, { do: 'face', id: 'axel', dir: 4 },
  prov('axel', 'Mañana salimos. Preparad las mochilas.', 'normal', { expr: 'determinado' }),
  { do: 'fade', to: 'black', ms: 900 },
], 'noche', true);

// ---------------------------------------------------------------- capítulo 1 · Laboratorio abandonado (narra Axel)

const C1: Scene[] = [
  S('p1-antes', 'Fuera del refugio', 'bosque-entrada', [
    ...party(-6, 0), arrive(-1, 0),
    prov('axel', 'Despacio. Desde que salimos del refugio no he dejado de oír pasos.', 'normal'),
    { do: 'spawn', id: 'z1', who: 'extra:zombi', at: [6, -2], face: 6 }, { do: 'spawn', id: 'z2', who: 'extra:zombi', at: [7, 1], face: 6 },
    { do: 'walk', id: 'z1', to: [4, -1] }, { do: 'look', ids: PARTY, to: 'z1' },
    prov('dash', 'Una horda pequeña. Podemos con ellos.', 'normal', { expr: 'determinado' }),
  ]),
  S('p1-despues', 'Huellas recientes', 'bosque-entrada', [
    ...party(-1, 0), { do: 'walk', id: 'nakata', to: [3, 1], wait: true }, { do: 'face', id: 'nakata', dir: 4 },
    prov('nakata', 'Mirad esto: huellas de neumático, recientes. Alguien ha estado cerca del laboratorio hace poco.', 'normal'),
    { do: 'look', ids: ['axel', 'julia', 'jude', 'dash'], to: 'nakata' },
    prov('jude', 'Entonces no somos los únicos buscando respuestas.'),
  ]),
  S('p2-antes', 'La entrada', 'lab-entrada', [
    ...party(-7, 2), arrive(-2, 1),
    say('axel', 'Hemos descubierto un laboratorio en el que intentaban encontrar información sobre el virus.', 'narracion'),
    prov('axel', 'Despejemos la entrada antes de nada.'),
  ]),
  S('p2-despues', 'La puerta bloqueada', 'lab-entrada', [
    ...party(-2, 1), { do: 'walk', id: 'dash', to: [2, -2], wait: true }, { do: 'face', id: 'dash', dir: 0 },
    prov('dash', 'Está bloqueada por dentro... Dadme un segundo.'),
    { do: 'sfx', name: 'unlock' }, { do: 'shake', ms: 200, amp: 1 },
    prov('dash', 'Listo. Ya podemos pasar.', 'normal', { expr: 'determinado' }),
  ]),
  S('p3-antes', 'Pasillos interiores', 'laboratorio', [
    ...party(0, 3), arrive(0, 0),
    prov('julia', 'Qué silencio... no me gusta nada.', 'normal', { expr: 'asustado' }),
    { do: 'sfx', name: 'growl' }, { do: 'look', ids: PARTY, to: 'julia' },
    prov('axel', '¡Vienen por los pasillos! ¡Juntos!', 'grito'),
  ]),
  S('p3-despues', 'Documentos', 'lab-sala', [
    ...party(0, 0), { do: 'walk', id: 'julia', to: [3, 2], wait: true }, { do: 'face', id: 'julia', dir: 4 },
    say('axel', 'Solo encontramos papeles por el suelo y muebles tirados...', 'narracion'),
    prov('julia', '¡Aquí! Hay documentos entre los muebles.', 'normal', { expr: 'sorprendido' }),
  ]),
  S('p4-antes', 'Los documentos', 'lab-sala', [
    ...party(0, 0), { do: 'walk', id: 'jude', to: [1, -2], wait: true }, { do: 'face', id: 'jude', dir: 0 },
    prov('jude', 'Necesito unos minutos para leer todo esto. Cubridme.'),
    prov('axel', 'Nadie toca a Jude. ¡En posición!', 'grito'),
  ]),
  S('p4-despues', '¿Qué ha sido eso?', 'lab-pasillo2', [
    ...party(0, 0), { do: 'face', id: 'axel', dir: 4 },
    say('axel', 'Lo importante es que hemos encontrado una pista: una antigua farmacia cercana en la que parece ser que encontraron una pista sobre la cura.', 'narracion'),
    { do: 'sfx', name: 'growl' }, { do: 'shake', ms: 300, amp: 1 },
    { do: 'cam', to: [8, -3], zoom: 2.4, ms: 1500 },
    say('axel', '¿¡QUÉ HA SIDO ESO!?', 'grito', { expr: 'sorprendido' }),
    { do: 'spawn', id: 'z1', who: 'extra:zombi', at: [7, -5], face: 6 }, { do: 'spawn', id: 'z2', who: 'extra:zombi', at: [10, -2], face: 6 },
    { do: 'spawn', id: 'hatch', who: 'hatch', at: [8, -3], face: 6, form: 'infectado' },
    { do: 'walk', id: 'hatch', to: [6, -2], wait: true },
    say('narrador', 'Hatch aparece rodeado de un pequeño grupo de zombis.', 'narracion'),
  ]),
  S('p5-despues', 'Capturado', 'lab-piedra', [
    ...party(-3, 0), { do: 'spawn', id: 'hatch', who: 'hatch', at: [3, 0], face: 6, form: 'infectado' }, { do: 'fall', id: 'hatch' },
    { do: 'group', ids: ['axel', 'jude', 'dash'], to: [2, 0], wait: true }, { do: 'look', ids: PARTY, to: 'hatch' },
    say('axel', 'Hemos conseguido derrotar a Hatch y le hemos podido atar para que no nos ataque.', 'narracion', { expr: 'determinado' }),
    say('axel', 'Nos lo llevaremos a la base y después iremos a la antigua farmacia a buscar la información.', 'narracion'),
  ], undefined, true),
];

// ---------------------------------------------------------------- capítulo 2 · La farmacia (narra Nakata)

const C2: Scene[] = [
  S('p6-antes', 'Regreso a la ciudad', 'barrio', [
    ...party(-8, 0), arrive(-3, 0),
    say('nakata', 'Después de dejar a Hatch en la base, nos dirigimos a la antigua farmacia siguiendo las pistas que encontramos.', 'narracion'),
    prov('dash', 'La zona está infestada. Hay que cruzarla sí o sí.'),
  ]),
  S('p6-despues', 'Barrio de Tiendas', 'barrio', [
    ...party(-3, 0), arrive(1, 0), prov('nakata', 'Ahí está el Barrio de Tiendas. La farmacia debería estar al fondo.'),
  ]),
  S('p7-antes', 'El acceso', 'calle-campo', [...party(0, 0), prov('axel', 'Despejemos el acceso. No quiero sorpresas a la espalda.')]),
  S('p7-despues', 'La puerta bloqueada', 'farmacia', [
    ...party(-6, 1), arrive(-2, 1),
    { do: 'walk', id: 'nakata', to: [1, -1], wait: true }, { do: 'face', id: 'nakata', dir: 0 },
    prov('nakata', 'Cerrada a cal y canto. No hay manera de abrirla desde fuera.'),
    { do: 'walk', id: 'julia', to: [3, -1], wait: true }, { do: 'face', id: 'julia', dir: 0 },
    say('nakata', 'Julia está siendo una gran ayuda: con su pequeña estatura nos ayuda a desbloquear puertas entrando por pequeños huecos.', 'narracion'),
    prov('julia', '¡Hay un hueco aquí abajo! Yo quepo.', 'normal', { expr: 'determinado' }),
  ]),
  S('p8-antes', 'La abertura', 'farmacia', [
    ...party(-2, 1), { do: 'walk', id: 'julia', to: [3, -2], wait: true }, { do: 'hide', id: 'julia' },
    prov('axel', 'Julia está dentro. ¡Que no se acerque nadie mientras abre!', 'grito'),
  ]),
  S('p8-despues', 'Dentro', 'farmacia', [
    ...party(-3, 2), { do: 'hide', id: 'julia' }, { do: 'sfx', name: 'unlock' },
    { do: 'spawn', id: 'julia2', who: 'julia', at: [2, -1], face: 4 },
    prov('julia', '¡Abierto! Pasad, rápido.', 'normal', { expr: 'determinado' }),
    { do: 'group', ids: ['axel', 'jude', 'nakata', 'dash'], to: [1, 0], wait: true },
  ]),
  S('p9-antes', 'La farmacia', 'farmacia', [
    ...party(0, 0), { do: 'walk', id: 'nakata', to: [2, -2], wait: true }, { do: 'face', id: 'nakata', dir: 0 },
    prov('nakata', 'Informes, análisis... Recogedlo todo. Que no entre nadie.'),
  ]),
  S('p9-despues', '¡Solo los controla!', 'farmacia', [
    ...party(0, 0), { do: 'walk', id: 'julia', to: [-3, 2], wait: true }, { do: 'walk', id: 'nakata', to: [2, -2], wait: true },
    say('nakata', 'Una vez conseguimos entrar encontramos mucha información de la que buscábamos: el virus no los mata. ¡SOLO LOS CONTROLA!', 'narracion', { expr: 'sorprendido' }),
    say('nakata', 'Eso significa que pueden volver a la normalidad.', 'narracion', { expr: 'determinado' }),
    say('nakata', 'Estábamos muy felices después de descubrir esto, pero no contábamos con todo el ruido que habíamos hecho... y atrajimos a otro conocido.', 'narracion'),
    { do: 'sfx', name: 'growl' },
    { do: 'cam', on: 'julia', zoom: 2.8, ms: 900 },
    { do: 'spawn', id: 'blasi', who: 'blasi', at: [-5, 3], face: 2, form: 'infectado' },
    { do: 'walk', id: 'blasi', to: [-4, 2], wait: true },
    { do: 'face', id: 'axel', to: 'julia' },
    say('axel', '¡JULIAAAAA!', 'grito', { expr: 'asustado' }),
    { do: 'run', id: 'blasi', to: [-3, 2] }, { do: 'shake', ms: 300, amp: 2 },
  ]),
  S('p10-despues', 'La radio militar', 'farmacia', [
    ...party(1, 0), { do: 'spawn', id: 'blasi', who: 'blasi', at: [-3, 2], face: 2, form: 'infectado' }, { do: 'fall', id: 'blasi' },
    say('nakata', 'Después de derrotar a Blasi y atarlo, descubrimos una radio militar en el suelo procedente de... ¡LOS HOMBRES MISTERIOSOS!', 'narracion', { expr: 'sorprendido' }),
    { do: 'sfx', name: 'radio' },
    say('extra:mascara', '...las personas convertidas... pueden volver... a la normalidad...', 'radio'),
    say('nakata', 'Después de encender la radio empezamos a escuchar una voz: afirmaba lo que habíamos encontrado. También escuchamos que estaban intentando crear la cura, pero les faltaba algo.', 'narracion'),
    say('nakata', '¿El qué? No lo sabemos, pero estaremos atentos a la radio.', 'narracion', { expr: 'determinado' }),
  ], undefined, true),
];

// ---------------------------------------------------------------- capítulo 3 · La carretera (narra Julia)

const C3: Scene[] = [
  S('p11-antes', 'La radio', 'carretera', [
    ...party(-6, 0), arrive(-2, 0),
    say('julia', 'Hemos conseguido capturar a 2 de los 5 amigos transformados. Nos faltan 3. Poquito a poco vamos consiguiéndolo.', 'narracion'),
  ]),
  S('p11-despues', 'Señal', 'carretera', [
    ...party(-2, 0), { do: 'walk', id: 'jude', to: [1, -2], wait: true },
    say('julia', 'Después de conseguir la radio, mi hermanito y Jude estuvieron muy atentos a ella.', 'narracion'),
    prov('jude', 'Aquí abajo no hay señal. Hay que subir.'),
  ]),
  S('p12-antes', 'Buscando señal', 'carretera', [...party(0, 0), prov('axel', 'Mantened la posición mientras Jude ajusta la radio.')]),
  S('p12-despues', 'Contacto', 'carretera', [
    ...party(0, 0), { do: 'sfx', name: 'radio' },
    say('extra:mascara', '...aquí... ¿hay alguien...?', 'radio'),
    say('julia', 'Conseguimos escuchar que los hombres raros no eran malos y solo querían ayudar.', 'narracion', { expr: 'sorprendido' }),
  ]),
  S('p13-antes', 'El punto de comunicación', 'carretera', [...party(0, 0), prov('jude', 'Si se corta ahora, perdemos el contacto. ¡Protegedla!', 'grito')]),
  S('p13-despues', 'Aliados', 'carretera', [
    ...party(0, 0),
    say('julia', 'Decidieron hablar con nosotros mientras íbamos de vuelta a casa.', 'narracion'),
    say('extra:mascara', 'Queríamos ayudar. Ahora intentamos corregir lo que provocamos.', 'radio', { prov: true }),
  ]),
  S('p14-antes', 'Retirada', 'carretera', [...party(0, 0), prov('dash', '¡Horda a la vista! ¡Corred hacia el refugio!', 'grito')]),
  S('p14-despues', 'En mitad del camino', 'carretera', [
    ...party(-4, 0), arrive(-1, 0),
    say('julia', 'Pero mientras lo hacíamos nos encontramos con otro amigo convertido: era Reef.', 'narracion'),
    { do: 'spawn', id: 'reef', who: 'reef', at: [6, 0], face: 6, form: 'infectado' },
    { do: 'look', ids: PARTY, to: 'reef' },
    { do: 'cam', on: 'reef', zoom: 3, ms: 2200 },
    say('julia', 'Estaba en la carretera, mirándonos muy fijo...', 'silencio'),
    { do: 'wait', ms: 1800 },
    say('julia', '...hasta que empezó a correr hacia nosotros.', 'narracion', { expr: 'asustado' }),
    { do: 'run', id: 'reef', to: [1, 0] }, { do: 'shake', ms: 400, amp: 2 },
  ]),
  S('p15-despues', '5 amigos muy fuertes', 'refugio', [
    ...party(-1, 0),
    say('julia', 'Después de ganarle a Reef y llevarlo con Blasi, llegamos a casa, donde continuamos hablando con los hombres raros.', 'narracion'),
    say('julia', 'Descubrimos que para conseguir una cura necesitábamos un poquito de la sangre de 5 personas muy fuertes en el fútbol zombis.', 'narracion'),
    say('julia', '¡TENEMOS 5 AMIGOS MUY FUERTES QUE SON ZOMBIS!', 'grito', { expr: 'sorprendido' }),
    say('julia', 'Si conseguimos reunirlos a los 5, los científicos dicen que pueden curarlos y hacer que vuelvan a como eran antes.', 'narracion', { expr: 'determinado' }),
  ], 'noche', true),
];

// ---------------------------------------------------------------- capítulo 4 · El acorazado (narra Jude) · PROVISIONAL

const C4: Scene[] = [
  S('p16-antes', 'Los médicos', 'refugio', [
    ...party(0, 0),
    say('jude', 'Unos días después de comenzar a hablar con los hombres misteriosos, descubrimos que eran unos médicos que querían ayudar a todas las personas con heridas o enfermedades que les impedían jugar o hacer vida cotidiana.', 'narracion'),
    say('jude', 'Nos informaron de que otro de nuestros amigos transformados estaba cerca: era Bobby.', 'narracion', { expr: 'determinado' }),
  ], 'noche'),
  S('p16-despues', 'Rumbo al Raimon', 'caravana', [
    ...seated(),
    { do: 'shake', ms: 2400, amp: 0.6 },
    prov('jude', 'Próxima parada: el Raimon... o lo que queda de él.', 'normal', { expr: 'triste' }),
    prov('julia', '¿Y si Bobby ya no nos reconoce?', 'normal', { expr: 'preocupado' }),
    prov('axel', 'Nos reconocerá. Le traeremos de vuelta, como a los demás.', 'normal', { expr: 'determinado' }),
  ]),
  S('p17-antes', 'El Raimon destruido', 'raimon', [...party(-2, 1), prov('axel', 'Despejemos la entrada.')]),
  S('p17-despues', 'Pasos pesados', 'raimon', [...party(0, 0), { do: 'sfx', name: 'stomp' }, { do: 'shake', ms: 300, amp: 1 }, prov('dash', '¿Lo habéis oído? Algo grande se mueve dentro.', 'normal', { expr: 'preocupado' })]),
  S('p18-antes', 'Las instalaciones', 'raimon-club', [...party(0, 0), prov('jude', 'Exploremos las aulas. Con cuidado.')]),
  S('p18-despues', 'Resistentes', 'raimon-club', [...party(0, 0), prov('nakata', 'Estos aguantan más golpes que los otros. Ojo.', 'normal', { expr: 'preocupado' })]),
  S('p19-antes', 'Los resistentes', 'raimon', [...party(0, 0), prov('axel', '¡Aguantad! Ya casi estamos.', 'grito')]),
  S('p19-despues', 'El Acorazado', 'raimon', [
    ...party(-3, 1),
    say('jude', 'Fuimos directos a por él. Cuando llegamos a donde nos dijeron, estaba allí junto a otros zombis.', 'narracion'),
    { do: 'sfx', name: 'stomp' }, { do: 'shake', ms: 400, amp: 2 },
    { do: 'spawn', id: 'bobby', who: 'bobby', at: [5, -1], face: 6, form: 'infectado' },
    { do: 'spawn', id: 'z1', who: 'extra:zombi', at: [7, -3], face: 6 }, { do: 'spawn', id: 'z2', who: 'extra:zombi', at: [7, 1], face: 6 },
    { do: 'cam', on: 'bobby', zoom: 2.8, ms: 1400 },
    { do: 'walk', id: 'bobby', to: [3, -1], wait: true }, { do: 'sfx', name: 'stomp' }, { do: 'shake', ms: 400, amp: 2 },
    prov('axel', 'Bobby... Sigue defendiendo la entrada. Igual que siempre.', 'normal', { expr: 'triste' }),
  ]),
  S('p20-despues', 'El viaje', 'refugio', [
    ...party(0, 0),
    say('jude', 'Después de derrotar a Bobby contactamos con los médicos: nos dijeron que nuestro último amigo estaba cerca de sus instalaciones, y querían que fuéramos allí con los 4 infectados que teníamos capturados.', 'narracion'),
    say('jude', 'Cuando volvimos a base hicimos un plan para que la gente que estaba en la base no sufriera un ataque de los infectados, y les informamos de todo lo nuevo.', 'narracion'),
    say('jude', 'Después de prepararnos para el viaje y despedirnos de todos, comenzamos nuestro viaje.', 'narracion', { expr: 'determinado' }),
  ], 'amanecer', true),
];

// ---------------------------------------------------------------- capítulo 5 · Paciente cero (narra Dash) · PROVISIONAL

const C5: Scene[] = [
  S('p21-antes', 'Hacia el hospital', 'caravana', [
    ...seated(),
    { do: 'shake', ms: 2400, amp: 0.6 },
    prov('dash', 'Las instalaciones médicas están al otro lado. No paramos.'),
    prov('nakata', 'Llevamos a los cuatro atados atrás. Que nadie abra esa puerta.', 'normal', { expr: 'preocupado' }),
  ]),
  S('p21-despues', 'Las instalaciones', 'hospital-ext', [
    ...party(-6, 1), arrive(-2, 1),
    { do: 'spawn', id: 'c1', who: 'extra:cientifico', at: [3, -2], face: 6 }, { do: 'spawn', id: 'c2', who: 'extra:medico', at: [5, 0], face: 6 },
    { do: 'walk', id: 'c1', to: [1, -1] },
    say('dash', 'Cuando llegamos a las instalaciones de los médicos, nos informaron de todo lo que sabían más detalladamente.', 'narracion'),
  ], 'apocalipsis'),
  S('p22-antes', 'El acceso', 'hospital', [...party(0, 0), prov('axel', 'Que no entre ni uno. ¡Defended el acceso!', 'grito')], 'apocalipsis'),
  S('p22-despues', 'El gen', 'hospital', [
    ...party(0, 0), { do: 'spawn', id: 'c1', who: 'extra:cientifico', at: [3, -1], face: 6 },
    say('dash', 'Descubrimos que el agente biológico no afectaba de igual manera a las personas que a los animales: un gen humano hacía que las personas se transformaran.', 'narracion'),
    say('dash', 'Y por eso los animales no se veían afectados ni atacados por nada.', 'narracion'),
  ], 'apocalipsis'),
  S('p23-antes', 'Los pasillos', 'hospital-sala', [...party(0, 0), prov('dash', 'Por los pasillos, en silencio.')], 'apocalipsis'),
  S('p23-despues', 'El laboratorio principal', 'hospital-sala', [
    ...party(-2, 0),
    { do: 'spawn', id: 'c1', who: 'extra:cientifico', at: [2, -2], face: 4 }, { do: 'spawn', id: 'c2', who: 'extra:cientifico', at: [4, -1], face: 6 }, { do: 'spawn', id: 'c3', who: 'extra:medico', at: [3, 1], face: 6 },
    { do: 'walk', id: 'c2', to: [5, -3] }, { do: 'walk', id: 'c3', to: [1, 1] },
    say('dash', 'Cuando llegamos al laboratorio principal nos encontramos con muchos científicos trabajando en la cura. Algo que no nos dimos cuenta: ya teníamos las 5 muestras.', 'narracion'),
    say('dash', 'Los médicos ya tenían la sangre de Erik, de las pruebas que hicieron antes del partido.', 'narracion', { expr: 'sorprendido' }),
  ], 'apocalipsis'),
  S('p24-antes', 'La alarma', 'hospital', [
    ...party(-2, 0), { do: 'spawn', id: 'c1', who: 'extra:cientifico', at: [2, -2], face: 4 },
    say('dash', 'Mientras los médicos terminaban la cura, la alerta de la base sonó.', 'narracion'),
    { do: 'mood', mood: 'alarma' }, { do: 'sfx', name: 'alarm' }, { do: 'shake', ms: 300, amp: 1 },
    prov('dash', '¡Proteged a los científicos!', 'grito'),
  ], 'apocalipsis'),
  S('p24-despues', 'Paciente cero', 'hospital', [
    ...party(-2, 0), { do: 'spawn', id: 'c1', who: 'extra:cientifico', at: [-5, -2], face: 2 },
    { do: 'sfx', name: 'alarm' },
    { do: 'spawn', id: 'z1', who: 'extra:zombi', at: [6, -3], face: 6 }, { do: 'spawn', id: 'z2', who: 'extra:zombi', at: [7, 2], face: 6 },
    { do: 'cam', to: [6, 0], zoom: 2, ms: 2600 },
    { do: 'spawn', id: 'erik', who: 'erik', at: [9, 0], face: 6, form: 'infectado' },
    { do: 'walk', id: 'erik', to: [5, 0], wait: true },
    { do: 'cam', on: 'erik', zoom: 3.4, ms: 900 },
    say('dash', 'Era Erik. Nos había seguido hasta aquí.', 'narracion', { expr: 'asustado' }),
    { do: 'look', ids: PARTY, to: 'erik' },
    say('dash', 'Si conseguíamos derrotarle, habríamos atrapado a todos nuestros amigos.', 'narracion', { expr: 'determinado' }),
    prov('axel', 'Erik... Vamos a traerte de vuelta.', 'normal', { expr: 'determinado' }),
  ], 'alarma'),
  S('p25-despues', 'La cura', 'hospital', [
    ...party(-2, 0), { do: 'spawn', id: 'erik', who: 'erik', at: [4, 0], face: 6, form: 'infectado', quiet: true }, { do: 'fall', id: 'erik' },
    { do: 'spawn', id: 'c1', who: 'extra:medico', at: [-6, -2], face: 2 }, { do: 'walk', id: 'c1', to: [2, -1], wait: true },
    say('dash', 'Después de derrotar a Erik, los doctores llegaron: traían la cura.', 'narracion'),
    say('dash', 'Según las pruebas, la cura destruiría el gen biológico que se encontraba en la sangre de todos los zombis, haciendo así que volvieran a quienes eran antes...', 'narracion'),
    say('dash', '...pero no les curaría las heridas que tenían por las peleas.', 'narracion', { expr: 'triste' }),
    { do: 'cam', on: 'erik', zoom: 3.2, ms: 900 },
    { do: 'swap', id: 'erik', form: 'normal' },
    { do: 'wait', ms: 700 }, { do: 'mood', mood: 'amanecer' }, { do: 'emote', id: 'erik', text: '…' },
    { do: 'wait', ms: 900 }, { do: 'look', ids: PARTY, to: 'erik' },
    { do: 'jump', id: 'julia' }, { do: 'emote', id: 'julia', text: '♪' }, { do: 'jump', id: 'dash' }, { do: 'emote', id: 'axel', text: '!' },
    { do: 'wait', ms: 1400 },
  ], 'apocalipsis', true),
];

// ---------------------------------------------------------------- epílogo

const EPILOGO = S('epilogo', 'Un año después', 'amanecer', [
  { do: 'fade', to: 'black', ms: 0 }, { do: 'title', text: 'UN AÑO DESPUÉS', ms: 2200 },
  ...party(-2, 0),
  { do: 'spawn', id: 'erik', who: 'id:1024', at: [2, -1], face: 6 }, { do: 'spawn', id: 'bobby', who: 'id:1025', at: [3, 1], face: 6 },
  { do: 'spawn', id: 'hatch', who: 'id:28', at: [4, -2], face: 6 }, { do: 'spawn', id: 'blasi', who: 'id:101846', at: [5, 0], face: 6 },
  { do: 'spawn', id: 'reef', who: 'id:101743', at: [6, -1], face: 6 },
  { do: 'cam', to: [1, 0], zoom: 2, ms: 0 }, { do: 'fade', to: 'clear', ms: 1400 },
  say('id:1024', 'Un año y medio después del incidente de la final, todos los zombis han vuelto a ser quienes eran antes.', 'narracion'),
  { do: 'jump', id: 'bobby' }, { do: 'emote', id: 'bobby', text: '♪' }, { do: 'jump', id: 'reef' }, { do: 'emote', id: 'hatch', text: '♪' },
  say('id:1024', 'Los médicos crearon una cura que se transmitía por el aire, haciendo así que todos volvieran a la vez.', 'narracion'),
  say('id:1024', 'Ahora que todos hemos vuelto, estamos empezando a reconstruir todo lo destruido o atacado, como el instituto. Tardaremos un poco en volver a como todo era antes.', 'narracion'),
  say('id:1024', 'Los médicos dijeron que han destruido todas las muestras del gen que tenían, para que no volviera a ocurrir nada parecido de nuevo.', 'narracion'),
  { do: 'cam', on: 'erik', zoom: 3, ms: 1200 },
  say('id:1024', 'Pero..... ¿Será verdad?', 'pensamiento'),
  { do: 'fade', to: 'black', ms: 1400 },
  { do: 'music', mood: 'misterio' },
  { do: 'title', text: 'En un búnker en una isla remota', ms: 2000 },
  say('???', 'Por fin. He conseguido perfeccionar el virus zombi. Veamos qué hacéis ahora contra esto, mi «gran creación».', 'radio'),
  say('???', 'JAJAJAJAJAJA', 'grito'),
  { do: 'flash', color: '#7fd040', ms: 500 }, { do: 'sfx', name: 'growl' }, { do: 'shake', ms: 600, amp: 3 },
  { do: 'title', text: '¿CONTINUARÁ?', ms: 2600 },
], 'amanecer', true);

export const ROGUE_SCENES: Scene[] = [PROLOGO, INTRO, ...C1, ...C2, ...C3, ...C4, ...C5, EPILOGO];

/** el ambiente musical de cada escena: el que diga la escena, o por su contenido (aparece un infectado: tensión; en un
 *  lugar peligroso: misterio; en el refugio o la caravana: calma; tras capturar a un jefe: esperanza) */
const MUSIC_BY_SCENE: Record<string, RogueMusicMood> = {
  prologo: 'fiesta', intro: 'calma', epilogo: 'esperanza', 'p16-antes': 'triste', 'p20-despues': 'triste', 'p25-despues': 'esperanza',
  'p3-antes': 'tension', 'p14-antes': 'accion', 'p21-antes': 'calma', 'p24-antes': 'tension',
};
export function sceneMusic(sc: Scene): RogueMusicMood {
  if (sc.music) return sc.music;
  if (MUSIC_BY_SCENE[sc.id]) return MUSIC_BY_SCENE[sc.id];
  if (/^p(5|10|15|20)-despues$/.test(sc.id)) return 'esperanza';
  if (sc.steps.some((x) => x.do === 'spawn' && /^(hatch|blasi|reef|bobby|erik)$/.test(x.who))) return 'tension';
  if (['refugio', 'amanecer', 'caravana'].includes(sc.stage)) return 'calma';
  return 'misterio';
}

/** (autor: «decimos que hay médicos y eso y nunca hay NPCs alrededor») la gente de cada lugar, al empezar sus escenas */
const npc = (id: string, who: string, at: [number, number], face: number): Step => ({ do: 'spawn', id, who: `extra:${who}`, at, face });
export const ROGUE_CROWDS: Record<string, Step[]> = {
  refugio: [npc('v1', 'anciano', [6, 3], 6), npc('v2', 'anciana', [7, 3], 6), npc('v3', 'chica', [-6, 4], 2), npc('v4', 'chico', [-7, -3], 3), npc('v5', 'policia', [8, -3], 5)],
  amanecer: [npc('v1', 'anciano', [6, 3], 6), npc('v2', 'anciana', [7, 3], 6), npc('v3', 'chica', [-6, 4], 2), npc('v4', 'chico', [-7, -3], 3)],
  hospital: [npc('d1', 'medico', [5, -3], 5), npc('d2', 'medico', [6, 2], 6), npc('g1', 'policia', [-6, -3], 3)],
  'hospital-sala': [npc('d1', 'medico', [4, -2], 5), npc('d2', 'medico', [5, 1], 6)],
  'hospital-ext': [npc('g1', 'policia', [4, 2], 6), npc('g2', 'policia', [-4, 2], 2)],
  // (autor: «se ven muy vacíos los escenarios») gente o amenazas en cada sitio
  laboratorio: [npc('m1', 'mascara', [-6, -2], 2), npc('m2', 'mascara', [6, -2], 6), npc('s1', 'cientifico', [-5, 3], 3), npc('zl1', 'zombi', [10, 5], 7)],
  'lab-entrada': [npc('m1', 'mascara', [-5, 3], 2), npc('m2', 'mascara', [5, 3], 6), npc('zl1', 'zombi', [-9, -4], 3), npc('zl2', 'zombi', [9, -5], 5)],
  'lab-sala': [npc('s1', 'cientifico', [-4, -3], 4), npc('s2', 'cientifico', [4, -3], 4), npc('m1', 'mascara', [0, 4], 0)],
  'lab-pasillo2': [npc('m1', 'mascara', [-4, -2], 3), npc('s1', 'cientifico', [4, 2], 6), npc('zl1', 'zombi', [8, -4], 5)],
  'lab-piedra': [npc('s1', 'cientifico', [-5, 2], 2), npc('s2', 'cientifico', [5, 2], 6), npc('m1', 'mascara', [-6, -2], 3), npc('m2', 'mascara', [6, -2], 5)],
  barrio: [npc('v1', 'chica', [-6, 2], 2), npc('v2', 'anciano', [-7, -1], 3), npc('zl1', 'zombi', [11, -4], 5), npc('zl2', 'zombi', [12, 3], 6)],
  'calle-campo': [npc('v1', 'chico', [-6, 3], 2), npc('zl1', 'zombi', [10, -3], 5), npc('zl2', 'zombi', [11, 2], 6), npc('zl3', 'zombi', [-11, -4], 3)],
  farmacia: [npc('v1', 'anciana', [-3, -2], 3), npc('v2', 'chica', [3, -2], 5)],
  carretera: [npc('zl1', 'zombi', [10, -4], 5), npc('zl2', 'zombi', [-10, 3], 1), npc('zl3', 'zombi', [11, 4], 6)],
  'bosque-entrada': [npc('zl1', 'zombi', [9, -5], 5), npc('zl2', 'zombi', [-10, -3], 3)],
  raimon: [npc('zl1', 'zombi', [10, -3], 5), npc('zl2', 'zombi', [-10, 2], 2), npc('zl3', 'zombi', [8, 6], 7), npc('g1', 'policia', [-5, 5], 1)],
  'raimon-club': [npc('zl1', 'zombi', [9, -4], 5), npc('zl2', 'zombi', [-9, 4], 1)],
};
for (const sc of ROGUE_SCENES) {
  const crowd = ROGUE_CROWDS[sc.stage];
  if (crowd && sc.id !== 'prologo') sc.steps.splice(sc.steps.findIndex((x) => x.do !== 'fade'), 0, ...crowd.map((x) => ({ ...x })));
  // (autor) cuando atacan los zombis, antes se ve llegar a la horda: 10 que vienen del lado de los primeros
  const z = sc.steps.findIndex((x) => x.do === 'spawn' && x.who === 'extra:zombi' && !x.id.startsWith('zl'));
  if (z >= 0) {
    const first = sc.steps[z] as Extract<Step, { do: 'spawn' }>;
    sc.steps.splice(z, 0, { do: 'horde', n: 10, from: first.at[0] < 0 ? 'w' : 'e' });
  }
}
export const SCENE_BY_ID = new Map(ROGUE_SCENES.map((s) => [s.id, s]));
