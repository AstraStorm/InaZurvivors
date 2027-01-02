/**
 * (author) EVENTO DE COLABORACIÓN «InaZurvivors × Inazuma Rogue» (nombre provisional): una historia alternativa de
 * apocalipsis zombi cinco meses después del Mundial. TODO lo configurable del evento vive aquí: nombre, fechas, visibilidad,
 * personajes, capítulos y partidas, economía, precios, zombis, jefes y música. El guion (escenas y diálogos) está aparte,
 * en rogueScript.ts, para poder reescribirlo sin tocar el motor. La lógica (guardado, recompensas, compras) es
 * systems/rogue.ts; las pantallas, ui/rogue/*.
 *
 * Se abre solo (autor): el 1 de enero de 2027 a las 12:00, hora de España (`ROGUE_EVENT.opensAt`). Hasta entonces solo se ve en
 * desarrollo (`import.meta.env.DEV`; con `?qa=cerrado`, como lo ven los jugadores antes de la fecha).
 */

export type RogueCurrency = 'bebida' | 'vendaje' | 'medicina';
export type RogueCost = Partial<Record<RogueCurrency, number>> & { muestra?: boolean };

export const ROGUE_EVENT = {
  id: 'rogue',
  name: 'InaZurvivors × Inazuma Rogue',
  /** el evento no existe para los jugadores hasta esta hora (reloj del servidor) */
  opensAt: '2027-01-01T12:00:00+01:00',
  /** hasta cuándo el menú principal lleva el tema del evento (ui/rogueMenu.ts) y sale el tráiler al entrar */
  themeTo: '2027-01-16T00:00:00+01:00',
  /** el tráiler (autor: el banner lleva aquí, ya no al teaser) */
  trailer: 'https://www.tiktok.com/@aastra.__/video/7723229831323847958',
  /** fechas (autor: del 1 al 15 de enero de 2027, dos semanas como mínimo), como se leen; null = sin fecha. Las del vínculo
   *  con Inazuma Rogue las decide el servidor (private.ir_events) */
  start: '1 de enero' as string | null,
  end: '15 de enero' as string | null,
  description: 'Han pasado cinco meses desde el incidente del Mundial. El mundo que conocías ha desaparecido. Reúne a los supervivientes y recupera a tus compañeros antes de que sea demasiado tarde.',
  /** arte sustituible (si el archivo no existe se dibuja un placeholder en CSS) */
  art: {
    logoRogue: 'art/rogue/logo-inazuma-rogue.png', // logo_rogue.png del autor sin el borde blanco de pegatina
    banner: 'art/rogue/banner.webp',
    card: 'art/rogue/card.webp',
  },
  /** el equipo del evento: 'supervivientes' = solo los cinco de la historia (prestados); 'coleccion' = tu Mi Equipo */
  team: 'supervivientes' as 'supervivientes' | 'coleccion',
  /** etiqueta exclusiva de los diez: fuera de máquinas, tienda diaria, intercambios y premios */
  exclusive: 'rogue',
  teamTag: 'Inazuma_Rogue',
  /** el vínculo de cuentas con Inazuma Rogue: el id del evento en el servidor (private.ir_events) y, solo para los textos, los
   *  premios (autor): Shaxel allí por terminar este evento; aquí, por ganar la Cadena de InaZurvivors, Rugares, el Mixi Max
   *  de Ryugel y Gandares (900950, tools/rugares_player.py) */
  link: { id: 'rogue-2027', prizeThere: 'Shaxel', prizeHere: 'Rugares', prizeId: 900950 },
};

/** el logo completo de InaZurvivors (balón y rayos), el de las colaboraciones (app.ts collabLogo) */
export const IZ_LOGO_HTML = '<img class="rg-iz" src="art/logo/logo.png" alt="InaZurvivors">';

/** ¿se ve el evento? desde su hora, o en pruebas locales */
export function rogueVisible(dev: boolean, qa: string | null, now: Date): boolean {
  return +now >= Date.parse(ROGUE_EVENT.opensAt) || (dev && qa !== 'cerrado');
}

// ---------------------------------------------------------------- personajes

export interface RogueChar {
  key: string;
  /** id propio de la variante del evento (nunca el del original) y del original del que se clona */
  id: number; base: number; baseName: string;
  name: string; apodo: string;
  /** invitado: personaje de Inazuma Rogue (Igno, Volt): Leyendas; no salen en la historia: uno de cada con el código INAROGUE y su máquina, que se abre al terminarla */
  side: 'superviviente' | 'infectado' | 'invitado';
  /** capítulo en el que aparece (0 = prólogo / introducción) */
  chapter: number;
  /** arte personalizado que proporcionará el autor; mientras falte, se usa el del original (y un tinte en los infectados) */
  /** `overworld`: su minisprite propio como hoja de «cuerpo completo» ordenada por casillas del rig (16 × 32 px, como
   *  tools/rogue_julia_sprite.py); se usa en partidas (entry.fullBody) y en las cinemáticas. Sin él, cuerpo + cabeza. */
  art: { mug: string; mugInfected?: string; overworld?: string; head?: string; expressions?: Partial<Record<RogueExpr, string>>;
    /** en las partidas, su minisprite de cuerpo entero (`overworld`, su ropa) en vez de la cabeza sobre la equipación */
    wholeBody?: boolean;
    /** su piel de infectado (sombra, base, luz), la de su minisprite de zombi: el cuerpo del juego la lleva también */
    skin?: [number, number, number][] };
}
export type RogueExpr = 'normal' | 'preocupado' | 'enfadado' | 'asustado' | 'sorprendido' | 'triste' | 'determinado';

/** mugshots del autor (Sprites Inazuma/Colabo/InaRogue/InaRogue_Mugshots.zip, 64 px): los supervivientes con su cara
 *  del evento; los infectados solo tienen la infectada (antes del brote, en el prólogo, se usa su mugshot original) */
// (autor) los minisprites de los diez que hizo el autor de Inazuma Rogue (Personajes_Colabo/pj), enteros y con su ropa siempre,
// en partidas y escenas, sea cual sea la equipación: «será lo especial de estos personajes» (tools/rogue_ir_heads.py). Los
// infectados, el de zombi; en las escenas, mientras aún están sanos, cuerpo y cabeza de su original
const art = (k: string, infected = false) => infected
  ? { mug: `art/rogue/mug/${k}-infectado.png`, mugInfected: `art/rogue/mug/${k}-infectado.png`, overworld: `art/rogue/sprite/${k}-zombi.png`, wholeBody: true }
  : { mug: `art/rogue/mug/${k}.png`, overworld: `art/rogue/sprite/${k}.png`, wholeBody: true };

export const ROGUE_CHARS: RogueChar[] = [
  { key: 'julia', id: 970000, base: 100343, baseName: 'Julia Blaze', name: 'Julia Blaze', apodo: 'La Superviviente', side: 'superviviente', chapter: 0,
    // su sprite de IE2 (unidad 1042: solo cabeza) en partidas, y sobre su ropa de IE3 en cinemáticas (tools/rogue_julia_sprite.py)
    // su minisprite de Inazuma Rogue (con la cabeza de IE2 antes, tools/rogue_julia_sprite.py), con la equipación del equipo
    art: art('julia') },
  { key: 'axel', id: 970001, base: 10, baseName: 'Axel Blaze', name: 'Axel Blaze', apodo: 'El Protector', side: 'superviviente', chapter: 0, art: art('axel') },
  { key: 'jude', id: 970002, base: 29, baseName: 'Jude Sharp', name: 'Jude Sharp', apodo: 'El Estratega', side: 'superviviente', chapter: 0, art: art('jude') },
  { key: 'nakata', id: 970003, base: 1622, baseName: 'Hidetoshi Nakata', name: 'Hide Nakata', apodo: 'El Rastreador', side: 'superviviente', chapter: 0, art: { ...art('nakata'), expressions: { determinado: 'art/rogue/mug/nakata-determinado.png' } } },
  { key: 'dash', id: 970004, base: 101830, baseName: 'Billy Dash', name: 'Dash', apodo: 'El Especialista', side: 'superviviente', chapter: 0, art: art('dash') },
  { key: 'hatch', id: 970005, base: 28, baseName: 'Daniel Hatch', name: 'Hatch', apodo: 'El Errante', side: 'infectado', chapter: 1, art: { ...art('hatch', true), skin: [[84, 104, 72], [128, 150, 104], [176, 196, 150]] } },
  { key: 'blasi', id: 970006, base: 101846, baseName: 'Gigi Blasi', name: 'Blasi', apodo: 'El Acechador', side: 'infectado', chapter: 2, art: { ...art('blasi', true), skin: [[62, 78, 52], [88, 108, 72], [120, 140, 96]] } },
  { key: 'reef', id: 970007, base: 101743, baseName: 'Hamilton Reith', name: 'Reef', apodo: 'El Corredor', side: 'infectado', chapter: 3, art: { ...art('reef', true), skin: [[98, 106, 57], [131, 148, 82], [156, 172, 98]] } },
  { key: 'bobby', id: 970008, base: 1025, baseName: 'Bobby Shearer', name: 'Bobby Shearer', apodo: 'El Acorazado', side: 'infectado', chapter: 4, art: { ...art('bobby', true), skin: [[74, 90, 82], [106, 131, 123], [139, 172, 156]] } },
  { key: 'erik', id: 970009, base: 1024, baseName: 'Erik Eagle', name: 'Erik Eagle', apodo: 'Paciente Cero', side: 'infectado', chapter: 5, art: { ...art('erik', true), skin: [[84, 104, 72], [128, 150, 104], [176, 196, 150]] } },
  // (autor) los protagonistas de Inazuma Rogue: mugshot del autor de Inazuma Rogue (el de solo el nombre) y sus minis sin
  // el cuerpo, solo la cabeza, sobre el cuerpo del juego (tools/rogue_ir_heads.py). Estadísticas y técnicas, provisionales
  // de un original del mismo elemento hasta que el autor diga las suyas; la transformación, más adelante.
  { key: 'igno', id: 970010, base: 1371, baseName: 'Claude Beacons', name: 'Igno', apodo: 'Inazuma Rogue', side: 'invitado', chapter: 0,
    art: { mug: 'art/rogue/mug/igno.png', overworld: 'art/rogue/sprite/igno.png', head: 'art/rogue/sprite/igno-head.png' } },
  { key: 'volt', id: 970011, base: 1513, baseName: 'Shawn Froste', name: 'Volt', apodo: 'Inazuma Rogue', side: 'invitado', chapter: 0,
    art: { mug: 'art/rogue/mug/volt.png', overworld: 'art/rogue/sprite/volt.png', head: 'art/rogue/sprite/volt-head.png' } },
];
/**
 * (autor) técnicas del evento: dos técnicas que ya existen en el juego y les pegan más que las de su original, y un talento
 * nuevo propio de su papel en la historia (sus efectos están en systems/talents.ts, ids 990301-990310). Los nombres se
 * buscan en el roster (la técnica tal cual la tiene algún futbolista).
 */
/** (autor, 2027-01-02) «más nivelados con Jude, Axel y Erik, y un poco más que sus originales»: los diez se construyen como
 *  Legendarios, con ROGUE_STAT_BONUS más en cada estadística; su perfil y su posición siguen siendo los suyos. */
export const ROGUE_STAT_RARITY = 'legendario' as const;
export const ROGUE_STAT_BONUS = 2;
/** puntos de más en la ficha de origen (Julia, «Escurridiza»: la velocidad es lo suyo) */
export const ROGUE_STAT_EXTRA: Record<string, Partial<Record<string, number>>> = { julia: { speed: 10 } };
/** (autor) cuatro técnicas y un talento cada uno: las dos primeras desde el principio, la 3.ª y la 4.ª se desbloquean en la
 *  partida (ROGUE_TECH_UNLOCK, nivel de desbloqueo ÷ 6 = nivel de la partida en que aparecen) */
export const ROGUE_TECH_UNLOCK = [1, 1, 18, 36];
export const ROGUE_TECHS: Record<string, { techs: [string, string, string, string]; talent: number }> = {
  julia: { techs: ['Esferas luminosas', 'Tormenta solar', 'Estela Ígnea', 'Pájaro de fuego'], talent: 990301 },
  axel: { techs: ['Último recurso', 'Cortafuegos', 'Tornado de fuego', 'Fuego total'], talent: 990302 },
  jude: { techs: ['Sabiduría divina', 'Campo de Contención', 'Espejismo de balón', 'Pingüino Emperador N.º 3'], talent: 990303 },
  nakata: { techs: ['Remate del águila', 'Excavación', 'Deriva desértica', 'Disparo valiente'], talent: 990304 },
  dash: { techs: ['Despeje virtual', 'Red de caza', 'Trampa vegetal', 'Escudo de Fuerza Total'], talent: 990305 },
  hatch: { techs: ['Ceniza negra', 'Imagen Residual', 'Chut de los 100 toques', 'Ataque de las Sombras'], talent: 990306 },
  blasi: { techs: ['El Olvido', 'Golpe de vacío', 'Mano Diabólica', 'Robo sigiloso'], talent: 990307 },
  reef: { techs: ['Megalodón', 'Cúpula Sónica', 'Tiburón de las profundidades', 'Patín aéreo'], talent: 990308 },
  bobby: { techs: ['Muro de hierro', 'Gran seísmo', 'Escudo corporal', 'Muralla de las montañas'], talent: 990309 },
  erik: { techs: ['Fénix oscuro', 'Tornado Venenoso', 'Lluvia oscura', 'Arco psíquico'], talent: 990310 },
};
/**
 * (autor de Inazuma Rogue) las técnicas propias de Igno y Volt, tal cual en su juego (tecnicas_codigo.js): tipo, elemento y
 * poder. Su poder va en otra escala (112-152): aquí ×0,65, a la altura de las técnicas fuertes del juego. Elementos: fuego
 * -> Fuego; eléctrico y viento -> Aire; luz (en su juego ignora los elementos) -> Neutro. Su animación, game/fxRogue.ts. La
 * transformada (+18 de poder, luz dorada) llegará con la transformación.
 */
export interface RogueOwnTech { id: number; name: string; type: 'tiro' | 'regate'; element: string; irPower: number; unlock: number; tf: string; description: string }
export const ROGUE_OWN_TECHS: Record<string, RogueOwnTech[]> = {
  igno: [
    { id: 993350, name: 'Disparo Brasas', type: 'tiro', element: 'Fuego', irPower: 126, unlock: 1, tf: 'Brasas del Alba', description: 'Envuelve el balón en brasas y lo lanza como una bola de fuego que estalla al llegar.' },
    { id: 993351, name: 'Tornado Carmesí', type: 'regate', element: 'Fuego', irPower: 120, unlock: 1, tf: 'Tornado del Alba', description: 'Un tornado de fuego carmesí le rodea y aparta a los rivales.' },
    { id: 993352, name: 'Disparo del Amanecer', type: 'tiro', element: 'Neutro', irPower: 134, unlock: 36, tf: 'Amanecer Total', description: 'Un sol naciente tras él y un rayo de luz que cae sobre la portería. Ignora los elementos.' },
  ],
  volt: [
    { id: 993356, name: 'Rayo Óptico', type: 'tiro', element: 'Aire', irPower: 120, unlock: 1, tf: 'Rayo Óptico Voltaico', description: 'Carga electricidad en sus gafas y dispara un rayo que fulmina al llegar.' },
    { id: 993357, name: 'Ala Crepuscular', type: 'regate', element: 'Aire', irPower: 112, unlock: 1, tf: 'Ala Crepuscular Dragón', description: 'Despliega unas alas bajo la luna del crepúsculo y pasa como el viento.' },
  ],
};
export const IR_POWER_SCALE = 0.65;
/** (autor) dos técnicas más de cada uno que ya existen en el juego y pegan con su estilo (fuego del amanecer / rayo y viento) */
export const ROGUE_IR_EXTRA: Record<string, { name: string; unlock: number }[]> = {
  igno: [{ name: 'Barreno de fuego', unlock: 18 }, { name: 'Amanecer Detonante', unlock: 48 }],
  volt: [{ name: 'Obstrucción eléctrica', unlock: 18 }, { name: 'Tormenta eléctrica', unlock: 36 }],
};
/**
 * (autor, con Fran, el creador de Inazuma Rogue: «una fuerza interior superpoderosa que proviene de los elementos de la
 * naturaleza, y cada uno la canaliza como es su personalidad») la transformación: con su talento, cada 100 rivales que
 * derriba él mismo se transforma 30 s (su minisprite transformado, sus técnicas en su versión transformada) y gana un
 * efecto propio (game/rogueForm.ts):
 *   - Igno, El Albor: el pelo dorado del amanecer; sus golpes hacen +40 % y cada 2,5 s un destello de sol quema alrededor.
 *   - Volt, Corriente Esmeralda: aura verde y pelo verde; sus técnicas cargan un 50 % más rápido y cada golpe salta en
 *     rayo verde a dos rivales cercanos (la mitad de daño).
 * Junto a Carga elemental: los dos llevan ese talento y el suyo.
 */
export interface RogueForm { key: string; talent: number; name: string; kills: number; sec: number; color: string; head: string }
export const ROGUE_FORMS: Record<number, RogueForm> = {
  970010: { key: 'igno', talent: 990311, name: 'El Albor', kills: 100, sec: 30, color: '#ffc23a', head: 'art/rogue/sprite/igno-tf-head.png' },
  970011: { key: 'volt', talent: 990312, name: 'Corriente Esmeralda', kills: 100, sec: 30, color: '#3effa0', head: 'art/rogue/sprite/volt-tf-head.png' },
};
/** los talentos nuevos del evento (nombre y texto); el efecto, en talents.ts */
export const ROGUE_TALENTS: Record<number, { name: string; text: string }> = {
  990301: { name: 'Escurridiza', text: 'Se cuela por cualquier hueco: más velocidad y menos daño recibido' },
  990302: { name: 'Hermano protector', text: 'Protege a los suyos: menos daño recibido y más daño con poca vida' },
  990303: { name: 'Estratega', text: 'Todo planeado: técnicas más frecuentes y más experiencia' },
  990304: { name: 'Rastreador', text: 'Encuentra lo que nadie ve: más objetos raros y más críticos' },
  990305: { name: 'Especialista', text: 'Abre, bloquea y atrapa: paradas más fuertes y deja rivales clavados' },
  990306: { name: 'Mordisco infeccioso', text: 'Sus golpes contagian: maldice a los rivales y le curan un poco' },
  990307: { name: 'Pupilas rojas', text: 'Ataca desde las sombras: críticos más frecuentes y más fuertes' },
  990308: { name: 'Sprint sin freno', text: 'Corre más que nadie: mucha más velocidad y técnicas algo antes' },
  990309: { name: 'Coraza viviente', text: 'Un muro andante: mucho menos daño recibido y defensas más fuertes' },
  990310: { name: 'Paciente Cero', text: 'El origen del virus: maldice, refuerza al equipo y se regenera' },
  990311: { name: 'El Albor', text: 'Cada 100 rivales que derriba se transforma 30 s: +40 % de daño y destellos de sol que queman alrededor. Algo más de daño de Fuego y de críticos' },
  990312: { name: 'Corriente Esmeralda', text: 'Cada 100 rivales que derriba se transforma 30 s: técnicas un 50 % más rápidas y golpes que saltan en rayo verde. Algo más de velocidad' },
};

/** notas de expediente de cada uno (fichas de la tienda y del refugio); sacadas del guion del autor; las de Igno y Volt, escritas para el evento, por revisar con el autor de Inazuma Rogue */
export const ROGUE_BIO: Record<string, { bio: string; status: string; infection?: number; case: string }> = {
  julia: { case: 'S-01', status: 'Sana', bio: 'Pequeña y ágil: entra por huecos imposibles y abre puertas desde dentro. La hermana de Axel no se separa del grupo.' },
  axel: { case: 'S-02', status: 'Sano', bio: 'Lidera las expediciones y protege a su hermana por encima de todo. Siempre el primero en levantarse de la hoguera.' },
  jude: { case: 'S-03', status: 'Sano', bio: 'El cerebro del grupo de exploración: lee documentos, planea las rutas y mantiene la radio encendida.' },
  nakata: { case: 'S-04', status: 'Herido leve', bio: 'Rastreador: encuentra huellas, pistas y caminos donde nadie mira. Narra la expedición a la farmacia.' },
  dash: { case: 'S-05', status: 'Sano', bio: 'Especialista: abre lo que está cerrado y vigila los alrededores. La máscara no se la quita nunca.' },
  hatch: { case: 'Z-01', status: 'Errante', infection: 68, bio: 'Vaga sin rumbo por el laboratorio Alius... hasta que te ve. Arrastra pequeños grupos de infectados.' },
  blasi: { case: 'Z-02', status: 'Acechador', infection: 74, bio: 'Espera escondido. Sus pupilas rojas son lo último que ves antes de la embestida.' },
  reef: { case: 'Z-03', status: 'Corredor', infection: 79, bio: 'Inmóvil en mitad de la carretera, mirando fijo. Y de repente, corre más que nadie.' },
  bobby: { case: 'Z-04', status: 'Acorazado', infection: 86, bio: 'Intentó frenar a Erik con su Barrido defensivo y fue mordido. Aún defiende la entrada del Raimon por instinto.' },
  igno: { case: 'IR-01', status: 'Invitado', bio: 'Cruzó desde Inazuma Rogue siguiendo una columna de humo. Lleva el fuego en las botas y, cuando la noche aprieta, despierta El Albor: ningún infectado aguanta esa luz.' },
  volt: { case: 'IR-02', status: 'Invitado', bio: 'Apareció con una tormenta sin nubes, la misma noche en que la radio captó una señal de Inazuma Rogue. Habla poco y ataca rápido. Cuando brilla en verde, su Corriente Esmeralda ya ha caído.' },
  erik: { case: 'Z-00', status: 'Paciente Cero', infection: 100, bio: 'El primero de todos. Se ofreció a la demostración del agente biológico en el Estadio Monumental.' },
};
export const ROGUE_BY_KEY = new Map(ROGUE_CHARS.map((c) => [c.key, c]));
export const ROGUE_BY_ID = new Map(ROGUE_CHARS.map((c) => [c.id, c]));
export const ROGUE_SURVIVORS = ROGUE_CHARS.filter((c) => c.side === 'superviviente');
export const ROGUE_INFECTED = ROGUE_CHARS.filter((c) => c.side === 'infectado');
/** (autor) el código que da uno de cada, una vez por cuenta, mientras dura el evento; se enseña en su máquina */
export const ROGUE_CODE = { code: 'INAROGUE', until: '2027-01-16T00:00:00+01:00' };
export const ROGUE_GUESTS = ROGUE_CHARS.filter((c) => c.side === 'invitado');

/** secundarios de las cinemáticas: un sprite del juego como sustituto hasta tener los suyos (unit id del manifest o
 *  footballer del roster) */
/** `full`: hoja de cuerpo completo por casillas del rig (los NPC de IE2 con el cuerpo dibujado, tools/rogue_assets.py) */
export const ROGUE_EXTRAS: Record<string, { label: string; unit?: number; roster?: number; tint?: string; sheet?: string; full?: string }> = {
  // los médicos y científicos del evento SON los hombres misteriosos (guion del autor: «descubrimos que eran unos médicos»)
  cientifico: { label: 'Científico', full: 'art/rogue/sprite/agente-full.png' },
  medico: { label: 'Médico', full: 'art/rogue/sprite/agente-full.png' },
  superviviente: { label: 'Superviviente', full: 'art/rogue/sprite/npc-chico.png' },
  anciano: { label: 'Superviviente', full: 'art/rogue/sprite/npc-anciano.png' },
  anciana: { label: 'Superviviente', full: 'art/rogue/sprite/npc-anciana.png' },
  chico: { label: 'Superviviente', full: 'art/rogue/sprite/npc-chico.png' },
  chica: { label: 'Superviviente', full: 'art/rogue/sprite/npc-chica.png' },
  policia: { label: 'Vigilante', full: 'art/rogue/sprite/npc-policia.png' },
  // los hombres misteriosos de IE2 (los calvos de gafas rojas que persiguen a Axel), tools/rogue_extras_sprites.py
  mascara: { label: 'Hombre misterioso', full: 'art/rogue/sprite/agente-full.png' }, // su cabeza sobre un cuerpo con traje (tools/rogue_extras_sprites.py)
  zombi: { label: 'Infectado', roster: 5, tint: '#8fbf6a' },
  jugador: { label: 'Jugador', roster: 2 },
};

// ---------------------------------------------------------------- escenarios

/** los escenarios del evento: arena existente del juego que hace de localización (las que faltan en IE2/IE3 como mapa
 *  independiente quedan marcadas con `pending`, y usan una composición provisional sobre la arena más parecida) */
/** un escenario: la arena del juego para las partidas y, para las escenas, la vista cenital original de IE2 (`map`,
 *  tools/rogue_assets.py) ampliada ×scale; `place` = el lugar del mapa de viaje (ROGUE_PLACES) */
export interface RogueStage { id: string; name: string; arena: string; mood: RogueMood; pending?: string; map?: { src: string; scale: number }; place?: string;
  /** la escena 3D real de IE2 horneada (public/art/rogue/scenes/<clave>, tools/rogue_scenes.py); manda sobre `map` (el minimapa) */
  scene?: string }
export type RogueMood = 'fiesta' | 'apocalipsis' | 'noche' | 'alarma' | 'amanecer';
const MAP = (k: string, scale = 4) => ({ src: `art/rogue/maps/${k}.png`, scale });
export const ROGUE_STAGES: Record<string, RogueStage> = {
  estadio: { id: 'estadio', name: 'Estadio Monumental', arena: 'zeus', mood: 'fiesta', place: 'estadio', pending: 'IE3: Estadio Monumental (mapa propio). Provisional: el gran estadio dorado mr12b05.' },
  refugio: { id: 'refugio', name: 'Refugio · Ribera del río', arena: 'ribera', mood: 'noche', place: 'refugio' },
  laboratorio: { id: 'laboratorio', name: 'Laboratorio de la Academia Alius', arena: 'alius', mood: 'apocalipsis', place: 'laboratorio', scene: 'lab-parking', map: MAP('lab-corridor') },
  barrio: { id: 'barrio', name: 'Barrio de Tiendas', arena: 'barrio', mood: 'apocalipsis', place: 'barrio', scene: 'street', map: MAP('street') },
  farmacia: { id: 'farmacia', name: 'Farmacia del barrio', arena: 'barrio', mood: 'noche', place: 'barrio', scene: 'pharmacy', map: MAP('pharmacy') },
  carretera: { id: 'carretera', name: 'Camino del monte Fuji', arena: 'fuji', mood: 'apocalipsis', place: 'carretera', scene: 'forest', map: MAP('forest') },
  raimon: { id: 'raimon', name: 'Instituto Raimon destruido', arena: 'ruinas', mood: 'apocalipsis', place: 'raimon', scene: 'raimon-gate', map: MAP('raimon-gate') },
  hospital: { id: 'hospital', name: 'Hospital de Tokio', arena: 'raimon', mood: 'alarma', place: 'hospital', scene: 'hospital-lobby', map: MAP('hospital-lobby') },
  amanecer: { id: 'amanecer', name: 'Ribera del río al amanecer', arena: 'ribera', mood: 'amanecer', place: 'refugio' },
  // solo para escenas: más salas de los mismos lugares (vistas originales de IE2)
  'lab-entrada': { id: 'lab-entrada', name: 'Laboratorio Alius · aparcamiento', arena: 'alius', mood: 'apocalipsis', place: 'laboratorio', scene: 'lab-parking', map: MAP('lab-parking') },
  'lab-sala': { id: 'lab-sala', name: 'Laboratorio Alius · sala de la 1.ª planta', arena: 'alius', mood: 'apocalipsis', place: 'laboratorio', scene: 'lab-room', map: MAP('lab-room') },
  'lab-pasillo2': { id: 'lab-pasillo2', name: 'Laboratorio Alius · pasillo de la 2.ª planta', arena: 'alius', mood: 'apocalipsis', place: 'laboratorio', scene: 'lab-room', map: MAP('lab-corridor2') },
  'lab-piedra': { id: 'lab-piedra', name: 'Laboratorio Alius · sala de la piedra', arena: 'alius', mood: 'apocalipsis', place: 'laboratorio', scene: 'lab-stone', map: MAP('lab-stone') },
  'calle-campo': { id: 'calle-campo', name: 'Barrio de Tiendas · junto al campo', arena: 'barrio', mood: 'apocalipsis', place: 'barrio', scene: 'street-ground', map: MAP('street-ground') },
  'bosque-entrada': { id: 'bosque-entrada', name: 'Entrada del bosque del Fuji', arena: 'fuji', mood: 'apocalipsis', place: 'carretera', scene: 'forest-gate', map: MAP('forest-gate') },
  'raimon-club': { id: 'raimon-club', name: 'Raimon · caseta del club', arena: 'ruinas', mood: 'apocalipsis', place: 'raimon', scene: 'raimon-club', map: MAP('raimon-club') },
  'hospital-ext': { id: 'hospital-ext', name: 'Hospital de Tokio · entrada', arena: 'raimon', mood: 'apocalipsis', place: 'hospital', scene: 'hospital', map: MAP('hospital') },
  'hospital-sala': { id: 'hospital-sala', name: 'Hospital de Tokio · sala de la 2.ª planta', arena: 'raimon', mood: 'apocalipsis', place: 'hospital', scene: 'hospital-ward', map: MAP('hospital-ward') },
  caravana: { id: 'caravana', name: 'Caravana Inazuma', arena: 'ribera', mood: 'apocalipsis', scene: 'caravan', map: MAP('caravan') },
};

/** el mapa de viaje de la Caravana (IE2, pic2d/menu/MGMap): las regiones sobre Japón y los lugares sobre cada región
 *  (coordenadas en píxeles de la pantalla original de 256×192) */
export const ROGUE_REGIONS: Record<string, { name: string; img: string; pin: [number, number]; label: string }> = {
  tokio: { name: 'Tokio', img: 'art/rogue/travel/tokio.png', pin: [200, 136], label: 'art/rogue/travel/label-tokio.png' },
  fuji: { name: 'Monte Fuji', img: 'art/rogue/travel/fuji.png', pin: [180, 147], label: 'art/rogue/travel/label-fuji.png' },
};
export const ROGUE_PLACES: Record<string, { name: string; region: string; pin: [number, number] }> = {
  estadio: { name: 'Estadio', region: 'tokio', pin: [190, 26] },
  refugio: { name: 'Refugio · Ribera del río', region: 'tokio', pin: [36, 150] },
  barrio: { name: 'Barrio de Tiendas', region: 'tokio', pin: [124, 92] },
  hospital: { name: 'Hospital de Tokio', region: 'tokio', pin: [62, 58] },
  raimon: { name: 'Instituto Raimon', region: 'tokio', pin: [184, 112] },
  carretera: { name: 'Bosque del Fuji', region: 'fuji', pin: [92, 148] },
  laboratorio: { name: 'Laboratorio Alius', region: 'fuji', pin: [142, 82] },
};
/** (autor) el menú del evento es el interior de la Caravana Inazuma en marcha: Dash conduce; los demás sentados; los
 *  infectados recuperados, atados al fondo. Celdas relativas al punto de aparición de la escena 'caravan'. */
export const CARAVAN_SEATS = {
  // la cabina está abajo (el volante y los paneles); los bancos, a los lados del pasillo; el fondo, arriba
  driver: [-4.8, 8.3] as [number, number],
  seats: [[-7.4, -7], [7.2, -7], [-7.4, -1.4], [7.2, -1.4]] as [number, number][],
  back: [[-3, -14], [0, -14.4], [3, -14], [-1.6, -11.6], [1.6, -11.6]] as [number, number][],
};
export const ROGUE_TRAVEL_ART = { japon: 'art/rogue/travel/japon.png', caravana: 'art/rogue/travel/caravana.png' };

// ---------------------------------------------------------------- campaña

export type RogueObjective = 'sobrevivir' | 'despejar' | 'proteger' | 'escapar' | 'mantener' | 'jefe';
export interface RogueMatch {
  /** identificador: el número que tenía en la campaña de 25 (los guardados lo usan). El que ve el jugador es rogueNo */
  n: number; chapter: number; title: string; stage: string; objective: RogueObjective; goal: string;
  /** clave del infectado jefe (partidas 5, 10, 15, 20, 25) */
  boss?: string;
  /** escena antes de la preparación y después de la victoria (rogueScript.ts) */
  before?: string; after?: string;
}
export interface RogueChapter { n: number; title: string; narrator: string; stage: string; boss: string; color: string }

export const ROGUE_CHAPTERS: RogueChapter[] = [
  { n: 1, title: 'Laboratorio abandonado', narrator: 'axel', stage: 'laboratorio', boss: 'hatch', color: '#6fae4a' },
  { n: 2, title: 'La farmacia', narrator: 'nakata', stage: 'barrio', boss: 'blasi', color: '#d8a03a' },
  { n: 3, title: 'La carretera', narrator: 'julia', stage: 'carretera', boss: 'reef', color: '#4a9ad8' },
  { n: 4, title: 'El acorazado', narrator: 'jude', stage: 'raimon', boss: 'bobby', color: '#a86a3a' },
  { n: 5, title: 'Paciente cero', narrator: 'dash', stage: 'hospital', boss: 'erik', color: '#d83a3a' },
];
/** identificadores por capítulo: el jefe del capítulo c es la c × 5 */
export const ROGUE_PER_CHAPTER = 5;
/** (s) lo que dura una partida de jefe antes de que salga: la medida con la que están hechas las oleadas y los objetivos */
export const ROGUE_MATCH_SEC = 180;
/** (autor) la primera partida dura un minuto y las demás menos que antes, salvo las de jefe. Los objetivos se encogen en la
 *  misma proporción (ui/rogue/setup.ts; los puntos de «escapar» algo menos, que ya era la más corta) */
export const rogueMatchSec = (m: { n: number; chapter: number; boss?: string }) => m.boss ? ROGUE_MATCH_SEC : m.n === 1 ? 60 : m.chapter <= 2 ? 90 : 120;
/** (s) el ritmo de las oleadas. Donde gana el reloj, el de la partida; en despejar, mantener y escapar gana el objetivo y siguen
 *  como siempre: comprimidas, la horda máxima llegaba antes de terminar y echaba al capitán de la zona */
export const roguePaceSec = (m: RogueMatch) => ['despejar', 'mantener', 'escapar'].includes(m.objective) ? ROGUE_MATCH_SEC : rogueMatchSec(m);

const M = (n: number, chapter: number, title: string, stage: string, objective: RogueObjective, goal: string, boss?: string): RogueMatch =>
  ({ n, chapter, title, stage, objective, goal, boss, before: `p${n}-antes`, after: `p${n}-despues` });

/** (autor: «que no haya tantos steps hasta antes del boss») dos partidas y el jefe por capítulo; la campaña tenía cuatro. Lo que
 *  contaban las quitadas está en la escena «antes» de la siguiente (rogueScript.ts) */
export const ROGUE_MATCHES: RogueMatch[] = [
  M(1, 1, 'Fuera del refugio', 'carretera', 'sobrevivir', 'Sobrevive a la primera horda.'),
  M(4, 1, 'Los documentos', 'laboratorio', 'proteger', 'Protege a Jude mientras examina los documentos.'),
  M(5, 1, 'El Errante', 'laboratorio', 'jefe', 'Sobrevive tres minutos y derrota a Hatch para recuperarlo.', 'hatch'),
  M(7, 2, 'Barrio de Tiendas', 'barrio', 'despejar', 'Despeja el acceso a las tiendas.'),
  M(9, 2, 'La farmacia', 'farmacia', 'mantener', 'Defiende la posición mientras recuperáis la información.'),
  M(10, 2, 'El Acechador', 'farmacia', 'jefe', 'Sobrevive tres minutos y derrota a Blasi para recuperarlo.', 'blasi'),
  M(13, 3, 'Contacto', 'carretera', 'proteger', 'Protege el punto de comunicación.'),
  M(14, 3, 'Retirada', 'carretera', 'escapar', 'Escapa de la horda.'),
  M(15, 3, 'El Corredor', 'carretera', 'jefe', 'Sobrevive tres minutos y derrota a Reef para recuperarlo.', 'reef'),
  M(17, 4, 'El Raimon destruido', 'raimon', 'despejar', 'Despeja la entrada del instituto.'),
  M(19, 4, 'Los resistentes', 'raimon', 'mantener', 'Aguanta a los infectados resistentes.'),
  M(20, 4, 'El Acorazado', 'raimon', 'jefe', 'Sobrevive tres minutos y derrota a Bobby para recuperarlo.', 'bobby'),
  M(23, 5, 'Los pasillos', 'hospital', 'sobrevivir', 'Explora los pasillos.'),
  M(24, 5, 'La alarma', 'hospital', 'proteger', 'Protege a los científicos.'),
  M(25, 5, 'Paciente Cero', 'hospital', 'jefe', 'Sobrevive tres minutos y derrota a Erik para recuperarlo.', 'erik'),
];

/** el número que ve el jugador (1..15) */
export const rogueNo = (n: number) => ROGUE_MATCHES.findIndex((m) => m.n === n) + 1;

// ---------------------------------------------------------------- economía (todo ajustable aquí)

export const ROGUE_ECONOMY = {
  /** primera victoria de cada partida */
  first: { bebida: 120, vendaje: 24, medicina: 6 } as Record<RogueCurrency, number>,
  /** extra en la primera victoria contra un jefe (más su muestra) */
  bossFirst: { bebida: 50, vendaje: 11, medicina: 3 } as Record<RogueCurrency, number>,
  /** partidas repetidas */
  repeat: { bebida: 30, vendaje: 6, medicina: 2 } as Record<RogueCurrency, number>,
  /** el modo Pesadilla de una partida ya ganada paga la repetida multiplicada */
  hardMult: 2.5,
};
/** premios que valen fuera del evento. Las fichas y las monedas van en cantidades que la nube admite de una vez (economy_cap:
 *  2.000 fichas y 16.000 monedas por guardado); las Fichas EG y las de evento no tienen tope */
export interface RoguePrize { tokens?: number; coins?: number; egTokens?: number; eventTokens?: number; pennants?: string[] }
/** la caja de cada capítulo: se entrega sola, una vez, al ganar sus partidas */
export const ROGUE_BOXES: Record<number, RoguePrize> = {
  1: { tokens: 150, coins: 5000, egTokens: 1 },
  2: { tokens: 200, coins: 5000, egTokens: 1, eventTokens: 200 },
  3: { tokens: 250, coins: 7500, egTokens: 2, eventTokens: 300, pennants: ['colab-rogue'] },
  4: { tokens: 300, coins: 7500, egTokens: 2, eventTokens: 400 },
  5: { tokens: 500, coins: 10000, egTokens: 3, eventTokens: 500, pennants: ['marco-rogue'] },
};
/** la pestaña «Suministros» de la tienda: en qué gastar lo que se gana repitiendo partidas */
export interface RogueGood { id: string; name: string; text: string; icon: string; cost: RogueCost; stock: number; prize: RoguePrize }
export const ROGUE_GOODS: RogueGood[] = [
  { id: 'fichas', name: '100 fichas', text: 'Una tirada ×10 en la máquina.', icon: '🎟', cost: { bebida: 60, vendaje: 12, medicina: 4 }, stock: 10, prize: { tokens: 100 } },
  { id: 'eg', name: 'Ficha EG', text: 'Para despertar y subir Espíritus Guerreros.', icon: '🔮', cost: { bebida: 75, vendaje: 15, medicina: 5 }, stock: 6, prize: { egTokens: 1 } },
  { id: 'evento', name: '150 fichas de evento', text: 'Para los banners de las colaboraciones.', icon: '🎫', cost: { bebida: 45, vendaje: 9, medicina: 3 }, stock: 10, prize: { eventTokens: 150 } },
  { id: 'monedas', name: '5.000 monedas', text: 'Para mejoras y tiendas.', icon: '🪙', cost: { bebida: 30, vendaje: 6, medicina: 2 }, stock: 10, prize: { coins: 5000 } },
];

/** precios de la Tienda de supervivencia (los infectados piden además su muestra) */
export const ROGUE_PRICES: Record<string, RogueCost> = {
  julia: { bebida: 100, vendaje: 20 },
  dash: { bebida: 150, vendaje: 30 },
  nakata: { bebida: 200, vendaje: 40, medicina: 5 },
  jude: { bebida: 250, vendaje: 50, medicina: 10 },
  axel: { bebida: 300, vendaje: 60, medicina: 15 },
  hatch: { bebida: 100, vendaje: 20, medicina: 5, muestra: true },
  blasi: { bebida: 150, vendaje: 30, medicina: 10, muestra: true },
  reef: { bebida: 200, vendaje: 40, medicina: 15, muestra: true },
  bobby: { bebida: 250, vendaje: 50, medicina: 20, muestra: true },
  erik: { bebida: 350, vendaje: 75, medicina: 25, muestra: true },
};
/** orden de la tienda */
export const ROGUE_SHOP_ORDER = ['julia', 'dash', 'nakata', 'jude', 'axel', 'hatch', 'blasi', 'reef', 'bobby', 'erik'];

/** objetos del evento: icono del juego (código de io.pkb en items.json) mientras no haya sprite propio */
export const ROGUE_ITEMS: Record<RogueCurrency | 'muestra', { name: string; icon: number | null; art: string; note: string }> = {
  bebida: { name: 'Bebida isotónica', icon: 102, art: 'art/rogue/item/bebida.webp', note: 'IE2 io.pkb 102 «Agua isotónica»' },
  vendaje: { name: 'Vendaje', icon: null, art: 'art/rogue/item/vendaje.webp', note: 'FALTA: IE2 no tiene vendaje; placeholder dibujado' },
  medicina: { name: 'Medicina', icon: 103, art: 'art/rogue/item/medicina.webp', note: 'IE2 io.pkb 103 «Agua medicinal»' },
  muestra: { name: 'Muestra infectada', icon: 1217, art: 'art/rogue/item/muestra.webp', note: 'IE2 io.pkb 1217 «Néctar» (frasco), teñido de verde' },
};

// ---------------------------------------------------------------- zombis y jefes

export type ZombieKind = 'comun' | 'corredor' | 'resistente' | 'acechador' | 'errante';
export interface ZombieDef {
  label: string; hp: number; speed: number; scale: number; tint: number; weight: number;
  /** capítulos donde aparece (vacío = todos) */
  chapters: number[];
  /** a partir de qué segundo de la partida */
  from: number;
  /** sprites propios (unit ids del manifest) cuando el autor los añada; vacío = rivales del mapa teñidos */
  units: number[];
}
/** (autor: «que se vean bien los zombis») tintes claros: tiñen de infectado sin borrar la cara ni la equipación de cada rival
 *  (los mapas ya traen decenas de rivales distintos); un matiz por tipo */
export const ROGUE_ZOMBIES: Record<ZombieKind, ZombieDef> = {
  comun: { label: 'Zombi común', hp: 1, speed: 1, scale: 1, tint: 0xa6d490, weight: 10, chapters: [], from: 0, units: [] },
  corredor: { label: 'Zombi corredor', hp: 0.6, speed: 1.6, scale: 0.95, tint: 0xcadc8a, weight: 4, chapters: [], from: 60, units: [] },
  resistente: { label: 'Zombi resistente', hp: 2.8, speed: 0.7, scale: 1.2, tint: 0x8cb07e, weight: 3, chapters: [], from: 90, units: [] },
  acechador: { label: 'Zombi acechador', hp: 1.2, speed: 1.3, scale: 1, tint: 0xae9cd8, weight: 2, chapters: [2, 4, 5], from: 45, units: [] },
  errante: { label: 'Zombi errante', hp: 1, speed: 0.9, scale: 1, tint: 0xc2be8c, weight: 3, chapters: [1, 3, 5], from: 20, units: [] },
};

/** jefes: ataques del motor de jefes (bossKit.ts) con sus nombres del evento; vida y tempo ajustables */
export const ROGUE_BOSSES: Record<string, { title: string; color: number; hp: number; tempo: [number, number, number];
  phases: [string[], string[], string[]]; names: Record<string, string>;
  /** segundos del daño que venía haciendo el equipo que aguanta (ArenaScene.rogueZombie) */
  sec: number;
  /** (game/rogueObjective.ts) armadura: fracción de su vida que absorbe antes de romperse (se rehace en cada fase);
   *  sigilo: cada cuántos segundos se esconde y cuánto (casi invisible, más rápido, recibe la mitad) */
  armor?: number; stealth?: { every: number; dur: number }; intro: string }> = {
  hatch: { title: 'El Errante', color: 0x8fdf5a, hp: 26, sec: 8, tempo: [4.4, 3.6, 3],
    phases: [['carga'], ['carga', 'invocacion'], ['carga', 'invocacion', 'radial']],
    names: { carga: 'Tambaleo', invocacion: 'Llamada de la horda', radial: 'Zarpazo' }, intro: 'Se mueve sin rumbo... hasta que te ve.' },
  blasi: { title: 'El Acechador', color: 0xff3a3a, hp: 28, sec: 9, tempo: [4, 3.2, 2.6],
    phases: [['carga'], ['carga', 'abanico'], ['carga', 'abanico', 'invocacion']],
    names: { carga: 'Embestida desde las sombras', abanico: 'Ojos rojos', invocacion: 'Emboscada' }, stealth: { every: 8, dur: 3 }, intro: 'Sus pupilas rojas brillan en la oscuridad.' },
  reef: { title: 'El Corredor', color: 0xff5a2a, hp: 28, sec: 10, tempo: [3.4, 2.8, 2.2],
    phases: [['carga'], ['carga', 'carga', 'onda'], ['carga', 'carga', 'carga', 'onda']],
    names: { carga: 'Triple embestida', onda: 'Frenazo' }, intro: 'Inmóvil. Mirándote. Y de repente, corre.' },
  bobby: { title: 'El Acorazado', color: 0xc89a5a, hp: 32, sec: 8, tempo: [4.6, 3.8, 3], armor: 0.3,
    phases: [['onda'], ['onda', 'carga'], ['onda', 'carga', 'majin']],
    names: { onda: 'Pisotón', carga: 'Placaje acorazado', majin: 'Muro viviente' }, intro: 'Defiende la entrada del Raimon por instinto.' },
  erik: { title: 'Paciente Cero', color: 0xd83a3a, hp: 40, sec: 14, tempo: [3.6, 2.8, 2.1],
    phases: [['carga', 'invocacion'], ['carga', 'lluvia', 'onda', 'invocacion'], ['carga', 'lluvia', 'onda', 'espiral', 'majin']],
    names: { carga: 'Persecución', invocacion: 'Brote', lluvia: 'Contagio', onda: 'Onda infecciosa', espiral: 'Vórtice', majin: 'Paciente Cero' }, intro: 'El primero de todos.' },
};

/**
 * los objetivos de verdad (game/rogueObjective.ts): despejar = derribos; mantener = segundos dentro de la zona; escapar =
 * puntos de paso; proteger = vida del aliado y su mordisco. Cada capítulo pide un poco más.
 */
export const ROGUE_GOALS = {
  despejar: (chapter: number) => 150 + chapter * 30,
  mantener: (chapter: number) => 70 + chapter * 8,
  escapar: (chapter: number) => 6 + chapter,
  proteger: { hp: 100, bite: (chapter: number) => 2 + Math.ceil(chapter / 2) },
};
/** a quién se protege en cada partida «proteger» (su hoja de cuerpo entero del evento) */
export const ROGUE_VIPS: Record<number, { name: string; sheet: string }> = {
  4: { name: 'Jude', sheet: 'art/rogue/sprite/jude.png' },
  8: { name: 'Julia', sheet: 'art/rogue/sprite/julia.png' },
  13: { name: 'Jude (radio)', sheet: 'art/rogue/sprite/jude.png' },
  22: { name: 'Médico', sheet: 'art/rogue/sprite/agente-full.png' },
  24: { name: 'Científico', sheet: 'art/rogue/sprite/agente-full.png' },
};

/** oleadas de la partida de 3 minutos: densidad por tramo (×) y presión secundaria con el jefe en el campo */
/**
 * La dificultad del evento es la suya, no el rango que cada uno tenga puesto para las arenas (con Ω era imposible y nadie sabía
 * por qué). `help`: cada derrota seguida en la misma partida quita un escalón a los rivales, hasta tres.
 */
export const ROGUE_RANK = { story: 'C', hard: 'S' } as const;
export const ROGUE_HELP_MAX = 3;
/** la hoguera del refugio: celdas desde el punto de aparición (en el camino de arena, entre los bancos) */
export const ROGUE_FIRE: [number, number] = [0.3, -2.8];
export const ROGUE_WAVES = {
  density: [[0, 0.55], [30, 0.8], [60, 1], [90, 1.2], [120, 1.4], [150, 1.7]] as [number, number][],
  bossPressure: 0.35,
};

/**
 * (autor: «música que pegue con la situación, no la del menú») la música de las escenas: pistas de escena de IE2 (OST_afinado,
 * analizadas por tonalidad, tempo y densidad; sin escuchar) agrupadas por ambiente. Cada escena elige el suyo
 * (rogueScript.ts: Scene.music o un paso { do: 'music' }) y las pantallas del evento el que les toca.
 */
export type RogueMusicMood = 'calma' | 'triste' | 'misterio' | 'tension' | 'accion' | 'esperanza' | 'fiesta';
export const ROGUE_MOODS: Record<RogueMusicMood, string[]> = {'calma': ['rogue-E201', 'rogue-E204', 'rogue-E203'], 'triste': ['rogue-E207', 'rogue-E206', 'rogue-E209'], 'misterio': ['rogue-E212', 'rogue-E210'], 'tension': ['rogue-E02', 'rogue-E01', 'rogue-D01'], 'accion': ['rogue-E07', 'rogue-E205'], 'esperanza': ['rogue-E05', 'rogue-E03', 'rogue-S201'], 'fiesta': ['rogue-M201']};
export const ROGUE_TRACKS = [
  { id: 'rogue-E201', src: 'art/rogue/music/E201.ogg', durationSec: 79.0, loopStartSec: 0.095 },
  { id: 'rogue-E204', src: 'art/rogue/music/E204.ogg', durationSec: 58.29, loopStartSec: 0 },
  { id: 'rogue-E203', src: 'art/rogue/music/E203.ogg', durationSec: 89.46, loopStartSec: 0 },
  { id: 'rogue-E207', src: 'art/rogue/music/E207.ogg', durationSec: 86.81, loopStartSec: 0 },
  { id: 'rogue-E206', src: 'art/rogue/music/E206.ogg', durationSec: 73.33, loopStartSec: 4.0 },
  { id: 'rogue-E209', src: 'art/rogue/music/E209.ogg', durationSec: 96.77, loopStartSec: 0 },
  { id: 'rogue-E212', src: 'art/rogue/music/E212.ogg', durationSec: 56.49, loopStartSec: 0 },
  { id: 'rogue-E210', src: 'art/rogue/music/E210.ogg', durationSec: 93.87, loopStartSec: 12.8 },
  { id: 'rogue-E02', src: 'art/rogue/music/E02.ogg', durationSec: 61.97, loopStartSec: 0 },
  { id: 'rogue-E01', src: 'art/rogue/music/E01.ogg', durationSec: 50.53, loopStartSec: 0 },
  { id: 'rogue-D01', src: 'art/rogue/music/D01.ogg', durationSec: 79.32, loopStartSec: 0 },
  { id: 'rogue-E07', src: 'art/rogue/music/E07.ogg', durationSec: 65.81, loopStartSec: 0.25 },
  { id: 'rogue-E205', src: 'art/rogue/music/E205.ogg', durationSec: 37.73, loopStartSec: 0.234 },
  { id: 'rogue-E05', src: 'art/rogue/music/E05.ogg', durationSec: 73.73, loopStartSec: 0.211 },
  { id: 'rogue-E03', src: 'art/rogue/music/E03.ogg', durationSec: 29.77, loopStartSec: 0.231 },
  { id: 'rogue-S201', src: 'art/rogue/music/S201.ogg', durationSec: 32.0, loopStartSec: 0 },
  { id: 'rogue-M201', src: 'art/rogue/music/M201.ogg', durationSec: 79.55, loopStartSec: 8.636 },
];
export const ROGUE_MUSIC = { hub: 'calma' as RogueMusicMood, prep: 'tension' as RogueMusicMood, win: 'esperanza' as RogueMusicMood, lose: 'triste' as RogueMusicMood };
