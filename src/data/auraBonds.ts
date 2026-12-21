/**
 * v1.5: special compatibility between two footballers for the Aura system (systems/auras.ts). A bond raises the Aura's
 * stat bonus from 15% to 20%. Only relationships that the series or the games establish are listed: shared combined
 * techniques (the same participants as systems/combos.ts), family, childhood friendships and named rivalries. Being in the
 * same team is NOT enough on its own.
 *
 * Bonds are symmetric (A as Aura of B or B as Aura of A). Ids are the roster ids of the manifest; the names are there to
 * read the table and are checked against the roster in tests/auras.test.ts, so a renamed or moved id fails loudly.
 *
 * To add one: a new line with both ids and names, the kind, the reason in Spanish and where it comes from.
 */
import { tr } from '../i18n/i18n';
export type BondKind = 'tecnica' | 'amistad' | 'familia' | 'rivalidad' | 'companeros' | 'legado';

export interface AuraBond {
  a: number; aName: string;
  b: number; bName: string;
  kind: BondKind;
  /** shown in Mi Equipo when the two are linked */
  reason: string;
  /** combined techniques (combos.ts ids) the pair takes part in, if any */
  combos?: string[];
  source: string;
}

export const BOND_KIND_LABEL: Record<BondKind, string> = {
  tecnica: tr('Técnica conjunta'), amistad: tr('Amistad'), familia: tr('Familia'), rivalidad: tr('Rivalidad'), companeros: tr('Compañeros históricos'), legado: tr('Legado'),
};

/** Compatible pairs give this share of the Aura's stats instead of AURA_PCT (auras.ts). */
export const BOND_PCT = 0.2;

export const AURA_BONDS: AuraBond[] = [
  // 1.76 (author): combined techniques added on request
  { a: 100944, aName: 'Bai Long', b: 100303, bName: 'Tezcat', kind: 'tecnica', reason: tr('Rivales y amigos en la película de GO: juntos lanzan Zero Magnum.'), combos: ['zero-magnum'],
    source: 'Wiki de Inazuma Eleven (fandom), «Zero Magnum»; película Inazuma Eleven GO.' },
  { a: 157, aName: 'Byron Love', b: 100303, bName: 'Tezcat', kind: 'tecnica', reason: tr('Juntos lanzan La Aurora (indicado por el autor).'), combos: ['la-aurora-byron'],
    source: 'ROM IE3 (tabla de técnicas), «The Birth»; pareja indicada por el autor.' },
  // Raimon / Inazuma Japón (IE1-IE3)
  { a: 10, aName: 'Axel Blaze', b: 1513, bName: 'Shawn Froste', kind: 'tecnica', reason: tr('Fuego y hielo: crean juntos Fuego cruzado y forman parte de La Tierra.'), combos: ['fuego-cruzado', 'la-tierra'],
    source: 'Wiki de Inazuma Eleven (fandom), «Crossfire» y «The Earth»; anime Inazuma Eleven.' },
  { a: 10, aName: 'Axel Blaze', b: 1, bName: 'Mark Evans', kind: 'companeros', reason: tr('El delantero estrella y el capitán de Raimon: Súper relámpago, Ruptura relámpago y La Tierra.'), combos: ['super-relampago', 'ruptura-relampago', 'la-tierra', 'tiro-reaccion'],
    source: 'Wiki de Inazuma Eleven (fandom), «Inazuma Break» y «The Earth».' },
  { a: 10, aName: 'Axel Blaze', b: 11, bName: 'Kevin Dragonfly', kind: 'tecnica', reason: tr('Kevin pasa su Remate dragón al Tornado de fuego de Axel: Tornado dragón.'), combos: ['tornado-dragon'],
    source: 'Wiki de Inazuma Eleven (fandom), «Dragon Tornado».' },
  { a: 10, aName: 'Axel Blaze', b: 29, bName: 'Jude Sharp', kind: 'tecnica', reason: tr('Juntos con Mark lanzan Ruptura relámpago.'), combos: ['ruptura-relampago', 'cometa-legendario'],
    source: 'Wiki de Inazuma Eleven (fandom), «Inazuma Break» (episodio 018).' },
  { a: 1, aName: 'Mark Evans', b: 29, bName: 'Jude Sharp', kind: 'tecnica', reason: tr('El capitán y el estratega de Raimon: Ruptura relámpago.'), combos: ['ruptura-relampago', 'triangulo-letal-2'],
    source: 'Wiki de Inazuma Eleven (fandom), «Inazuma Break».' },
  { a: 1, aName: 'Mark Evans', b: 1513, bName: 'Shawn Froste', kind: 'tecnica', reason: tr('Participantes de La Tierra en Inazuma Eleven 2.'), combos: ['la-tierra'],
    source: 'Wiki de Inazuma Eleven (fandom), «The Earth».' },
  { a: 1, aName: 'Mark Evans', b: 2, bName: 'Nathan Swift', kind: 'amistad', reason: tr('Amigos de la infancia: Nathan fue de los primeros en unirse al club de Mark.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Ichirouta Kazemaru».' },
  { a: 1, aName: 'Mark Evans', b: 1024, bName: 'Erik Eagle', kind: 'tecnica', reason: tr('Erik, Bobby y Mark lanzan El Fénix.'), combos: ['el-fenix', 'tripegaso'],
    source: 'MyAnimeList, Ichinose Kazuya: «The Phoenix», con Endou y Domon.' },
  { a: 1, aName: 'Mark Evans', b: 1025, bName: 'Bobby Shearer', kind: 'tecnica', reason: tr('Compañeros en Raimon y en El Fénix.'), combos: ['el-fenix', 'triangulo-letal-2', 'tripegaso'],
    source: 'MyAnimeList, Ichinose Kazuya: «The Phoenix».' },
  { a: 1024, aName: 'Erik Eagle', b: 1025, bName: 'Bobby Shearer', kind: 'amistad', reason: tr('Amigos de la infancia en Estados Unidos; juntos en El Fénix.'), combos: ['el-fenix', 'tripegaso'],
    source: 'Wiki de Inazuma Eleven (fandom), «Kazuya Ichinose» y «Asuka Domon».' },
  { a: 1, aName: 'Mark Evans', b: 100773, bName: 'David Evans', kind: 'familia', reason: tr('Nieto y abuelo: el cuaderno de David es la base del fútbol de Mark.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Daisuke Endou».' },
  // author: Impulso del equipo definitivo — the three Mixi Max forms of Chrono Storm
  { a: 101004, aName: 'Victor + Okita', b: 101520, bName: 'Arion + Arthur', kind: 'tecnica', reason: tr('Chrono Storm: con Fei lanzan el Impulso del equipo definitivo.'), combos: ['equipo-definitivo'],
    source: 'Wiki de Inazuma Eleven (fandom), «Impulso del equipo definitivo».' },
  { a: 102346, aName: 'Fei + Big', b: 101520, bName: 'Arion + Arthur', kind: 'tecnica', reason: tr('Chrono Storm: con Victor lanzan el Impulso del equipo definitivo.'), combos: ['equipo-definitivo'],
    source: 'Wiki de Inazuma Eleven (fandom), «Impulso del equipo definitivo».' },
  { a: 101004, aName: 'Victor + Okita', b: 102346, bName: 'Fei + Big', kind: 'tecnica', reason: tr('Chrono Storm: con Arion lanzan el Impulso del equipo definitivo.'), combos: ['equipo-definitivo'],
    source: 'Wiki de Inazuma Eleven (fandom), «Impulso del equipo definitivo».' },
  // author: Escena nocturna — Desmodus and Wolfram, the vampire and the wolf
  { a: 101437, aName: 'Desmodus Drakul', b: 100678, bName: 'Wolfram Vulpeen', kind: 'tecnica', reason: tr('El vampiro y el lobo: juntos lanzan Escena nocturna bajo la luna roja.'), combos: ['escena-nocturna'],
    source: 'Wiki de Inazuma Eleven (fandom), «Escena nocturna».' },
  { a: 101437, aName: 'Desmodus Drakul', b: 100398, bName: 'Vulpeen MM', kind: 'tecnica', reason: tr('El vampiro y el lobo: juntos lanzan Escena nocturna bajo la luna roja.'), combos: ['escena-nocturna'],
    source: 'Wiki de Inazuma Eleven (fandom), «Escena nocturna»; cualquier Desmodus con cualquier Wolfram (autor).' },
  { a: 101652, aName: 'Drakul MM', b: 100678, bName: 'Wolfram Vulpeen', kind: 'tecnica', reason: tr('El vampiro y el lobo: juntos lanzan Escena nocturna bajo la luna roja.'), combos: ['escena-nocturna'],
    source: 'Wiki de Inazuma Eleven (fandom), «Escena nocturna»; cualquier Desmodus con cualquier Wolfram (autor).' },
  { a: 101652, aName: 'Drakul MM', b: 100398, bName: 'Vulpeen MM', kind: 'tecnica', reason: tr('El vampiro y el lobo: juntos lanzan Escena nocturna bajo la luna roja.'), combos: ['escena-nocturna'],
    source: 'Wiki de Inazuma Eleven (fandom), «Escena nocturna»; cualquier Desmodus con cualquier Wolfram (autor).' },
  // author: Último recurso and Último recurso Σ — Asuto, Nosaka, Haizaki and (for Σ) Hikaru Ichihoshi
  { a: 101504, aName: 'Inamori Asuto', b: 100905, bName: 'Nosaka Yuuma', kind: 'tecnica', reason: tr('Inazuma Japón: con Haizaki lanzan el Último recurso.'), combos: ['ultimo-recurso', 'ultimo-recurso-sigma'],
    source: 'Wiki de Inazuma Eleven (fandom), «Último recurso» y «Último recurso: Sigma».' },
  { a: 101504, aName: 'Inamori Asuto', b: 100979, bName: 'Haizaki Ryouhei', kind: 'tecnica', reason: tr('Inazuma Japón: con Nosaka lanzan el Último recurso.'), combos: ['ultimo-recurso', 'ultimo-recurso-sigma'],
    source: 'Wiki de Inazuma Eleven (fandom), «Último recurso» y «Último recurso: Sigma».' },
  { a: 100905, aName: 'Nosaka Yuuma', b: 100979, bName: 'Haizaki Ryouhei', kind: 'tecnica', reason: tr('Inazuma Japón: con Asuto lanzan el Último recurso.'), combos: ['ultimo-recurso', 'ultimo-recurso-sigma'],
    source: 'Wiki de Inazuma Eleven (fandom), «Último recurso» y «Último recurso: Sigma».' },
  { a: 101308, aName: 'Ichihoshi Hikaru', b: 101504, bName: 'Inamori Asuto', kind: 'tecnica', reason: tr('Inazuma Japón: los cuatro lanzan el Último recurso Σ.'), combos: ['ultimo-recurso-sigma'],
    source: 'Wiki de Inazuma Eleven (fandom), «Último recurso: Sigma»; Hikaru indicado por el autor.' },
  { a: 101308, aName: 'Ichihoshi Hikaru', b: 100905, bName: 'Nosaka Yuuma', kind: 'tecnica', reason: tr('Inazuma Japón: los cuatro lanzan el Último recurso Σ.'), combos: ['ultimo-recurso-sigma'],
    source: 'Wiki de Inazuma Eleven (fandom), «Último recurso: Sigma»; Hikaru indicado por el autor.' },
  { a: 101308, aName: 'Ichihoshi Hikaru', b: 100979, bName: 'Haizaki Ryouhei', kind: 'tecnica', reason: tr('Inazuma Japón: los cuatro lanzan el Último recurso Σ.'), combos: ['ultimo-recurso-sigma'],
    source: 'Wiki de Inazuma Eleven (fandom), «Último recurso: Sigma»; Hikaru indicado por el autor.' },
  // author: InaZurvivors x BlueLock — Nagi and Isagi, 20% and Cometa legendario together
  { a: 900200, aName: 'Seishiro Nagi', b: 900201, bName: 'Yoichi Isagi', kind: 'tecnica', reason: tr('El genio y el que lo ve todo: compañeros y rivales en Blue Lock, juntos lanzan Cometa legendario.'), combos: ['cometa-legendario-bl'],
    source: 'Colaboración InaZurvivors x BlueLock (pedido del autor).' },
  // author: David Evans, the Leyenda nobody played, bonds with every Mark, Hector Helio and Astero Black (the elder Ray Dark)
  { a: 100234, aName: 'Endou Mamoru', b: 100773, bName: 'David Evans', kind: 'familia', reason: tr('Nieto y abuelo: Mark adulto sigue entrenando con el cuaderno de David.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Daisuke Endou»; vínculo pedido por el autor.' },
  { a: 100332, aName: 'Mark + Arion', b: 100773, bName: 'David Evans', kind: 'familia', reason: tr('Mark, aunque sea en Miximax con Arion, sigue siendo su nieto.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Daisuke Endou»; vínculo pedido por el autor.' },
  { a: 101894, aName: 'Hector Helio', b: 100773, bName: 'David Evans', kind: 'legado', reason: tr('Los dos paran con la Mano celestial X, la técnica que nació en el cuaderno de David.'),
    source: 'Movesets de Hector Helio y David Evans (Mano celestial X); vínculo pedido por el autor.' },
  { a: 101558, aName: 'Ray Dark', b: 100773, bName: 'David Evans', kind: 'rivalidad', reason: tr('Astero Black, el Ray Dark mayor: el eterno rival de David desde los tiempos del Inazuma Eleven original.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Daisuke Endou» y «Reiji Kageyama»; vínculo pedido por el autor.' },
  { a: 1, aName: 'Mark Evans', b: 1616, bName: 'Canon Evans', kind: 'familia', reason: tr('Canon es el bisnieto de Mark, llegado del futuro.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Kanon Endou».' },
  { a: 1513, aName: 'Shawn Froste', b: 100797, bName: 'Aiden Froste', kind: 'familia', reason: tr('Hermanos: Aiden vive en el juego de Shawn. Juntos lanzan Lanza Nórdica Congelada o Frente Frío.'), combos: ['lanza-nordica', 'frente-frio', 'ventisca-triple'],
    source: 'Wiki de Inazuma Eleven (fandom), «Atsuya Fubuki».' },
  { a: 29, aName: 'Jude Sharp', b: 1620, bName: 'Celia Hills', kind: 'familia', reason: tr('Hermanos separados de pequeños.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Haruna Otonashi».' },
  { a: 29, aName: 'Jude Sharp', b: 1542, bName: 'David Samford', kind: 'amistad', reason: tr('Compañeros y amigos de la Royal Academy.'), combos: ['pinguino-emperador-3'],
    source: 'Wiki de Inazuma Eleven (fandom), «Jirou Sakuma».' },
  { a: 29, aName: 'Jude Sharp', b: 1541, bName: 'Caleb Stonewall', kind: 'rivalidad', reason: tr('Rivales desde Shin Teikoku que acaban jugando juntos en Inazuma Japón.'), combos: ['campo-fuerza', 'pinguino-emperador-3'],
    source: 'Wiki de Inazuma Eleven (fandom), «Akio Fudou».' },
  { a: 101722, aName: 'Xavier Foster', b: 1513, bName: 'Shawn Froste', kind: 'tecnica', reason: tr('De rivales en Alius a compañeros en Inazuma Japón: juntos lanzan La Aurora y, con Jude, Big Bang.'), combos: ['la-aurora', 'big-bang'],
    source: 'ROM IE3: «The Birth» (ザ・バース), «La Aurora» en inazumo.es; pareja indicada por el autor.' },
  { a: 101722, aName: 'Xavier Foster', b: 29, bName: 'Jude Sharp', kind: 'tecnica', reason: tr('Compañeros en Inazuma Japón: con Shawn lanzan Big Bang.'), combos: ['big-bang'],
    source: 'ROM IE3: «Big Bang» (ビッグバン); participantes indicados por el autor.' },
  { a: 29, aName: 'Jude Sharp', b: 1513, bName: 'Shawn Froste', kind: 'tecnica', reason: tr('Compañeros en Raimon e Inazuma Japón: con Xavier lanzan Big Bang.'), combos: ['big-bang'],
    source: 'ROM IE3: «Big Bang» (ビッグバン); participantes indicados por el autor.' },
  // Alius / Fire Dragon
  { a: 1371, aName: 'Claude Beacons', b: 1370, bName: 'Bryce Whitingale', kind: 'tecnica', reason: tr('Los capitanes rivales de Prominence y Diamond Dust: Ventisca de fuego.'), combos: ['ventisca-de-fuego', 'remate-caotico'],
    source: 'ROM IE2 en español: «Ventisca de fuego» en el repertorio de ambos; wiki, «Chaos Break».' },
  { a: 157, aName: 'Byron Love', b: 1371, bName: 'Claude Beacons', kind: 'tecnica', reason: tr('Remate caótico con Bryce en Fire Dragon.'), combos: ['remate-caotico'],
    source: 'Wiki de Inazuma Eleven (fandom), «Chaos Break».' },
  { a: 157, aName: 'Byron Love', b: 1370, bName: 'Bryce Whitingale', kind: 'tecnica', reason: tr('Remate caótico con Claude en Fire Dragon.'), combos: ['remate-caotico'],
    source: 'Wiki de Inazuma Eleven (fandom), «Chaos Break».' },
  // GO / Chrono Stone / Galaxy
  { a: 100538, aName: 'Arion Sherwind', b: 100544, bName: 'Riccardo Di Rigo', kind: 'tecnica', reason: tr('Capitán y cerebro de Raimon GO: La Tierra ∞.'), combos: ['la-tierra-inf', 'triple-amenaza'],
    source: 'Wiki de Inazuma Eleven (fandom), «The Earth ∞» (GO Galaxy, episodio 43).' },
  { a: 100538, aName: 'Arion Sherwind', b: 100562, bName: 'Victor Blade', kind: 'tecnica', reason: tr('De rivales a compañeros: La Tierra ∞.'), combos: ['la-tierra-inf', 'tornado-dd', 'tornado-tc', 'triple-amenaza'],
    source: 'Wiki de Inazuma Eleven (fandom), «The Earth ∞».' },
  { a: 100544, aName: 'Riccardo Di Rigo', b: 100562, bName: 'Victor Blade', kind: 'tecnica', reason: tr('Participantes de La Tierra ∞ y Lluvia de azufre.'), combos: ['la-tierra-inf', 'lluvia-azufre', 'triple-amenaza'],
    source: 'Wiki de Inazuma Eleven (fandom), «The Earth ∞».' },
  { a: 100562, aName: 'Victor Blade', b: 100828, bName: 'Vladimir Blade', kind: 'familia', reason: tr('Hermanos: Victor juega por su hermano Vladimir.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Yuuichi Tsurugi».' },
  { a: 100538, aName: 'Arion Sherwind', b: 100427, bName: 'Fey Rune', kind: 'amistad', reason: tr('Amigos inseparables durante el viaje en el tiempo de Chrono Stone.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Fei Rune».' },
  // (author) Fuego total (Grand Fire): Xavier, Austin and Axel
  { a: 10, aName: 'Axel Blaze', b: 101722, bName: 'Xavier Foster', kind: 'tecnica', reason: tr('Fuego y estrellas en Inazuma Japón: con Austin lanzan Fuego total.'), combos: ['fuego-total'],
    source: 'Wiki de Inazuma Eleven (fandom), «Grand Fire»; tabla de técnicas de la ROM IE3.' },
  { a: 10, aName: 'Axel Blaze', b: 101719, bName: 'Austin Hobbes', kind: 'tecnica', reason: tr('Austin admira a Axel y comparten la delantera: con Xavier lanzan Fuego total.'), combos: ['fuego-total', 'tormenta-tigre', 'tiro-reaccion'],
    source: 'Wiki de Inazuma Eleven (fandom), «Grand Fire»; tabla de técnicas de la ROM IE3.' },
  { a: 101722, aName: 'Xavier Foster', b: 101719, bName: 'Austin Hobbes', kind: 'tecnica', reason: tr('Delanteros de Inazuma Japón: con Axel lanzan Fuego total.'), combos: ['fuego-total'],
    source: 'Wiki de Inazuma Eleven (fandom), «Grand Fire»; tabla de técnicas de la ROM IE3.' },
  // (author) collab players: Shingeki no Kyojin and Nanatsu no Taizai
  { a: 900001, aName: 'Levi Ackerman', b: 900005, bName: 'Erwin Smith', kind: 'companeros', reason: tr('El soldado más fuerte de la humanidad y su comandante en el Cuerpo de Exploración.'),
    source: 'Colaboración (data/special_players.json): compatibilidad indicada por el autor.' },
  { a: 900002, aName: 'Eren Jaeger', b: 900003, bName: 'Mikasa Ackerman', kind: 'tecnica', reason: tr('Crecieron juntos en Shiganshina: con Armin lanzan Big Bang.'), combos: ['big-bang-snk'],
    source: 'Colaboración (data/special_players.json): compatibilidad indicada por el autor.' },
  { a: 900002, aName: 'Eren Jaeger', b: 900004, bName: 'Armin Arlert', kind: 'tecnica', reason: tr('Amigos de la infancia: con Mikasa lanzan Big Bang.'), combos: ['big-bang-snk'],
    source: 'Colaboración (data/special_players.json): compatibilidad indicada por el autor.' },
  { a: 900003, aName: 'Mikasa Ackerman', b: 900004, bName: 'Armin Arlert', kind: 'tecnica', reason: tr('Amigos de la infancia: con Eren lanzan Big Bang.'), combos: ['big-bang-snk'],
    source: 'Colaboración (data/special_players.json): compatibilidad indicada por el autor.' },
  { a: 900005, aName: 'Erwin Smith', b: 900004, bName: 'Armin Arlert', kind: 'companeros', reason: tr('El comandante y el estratega del Cuerpo de Exploración.'),
    source: 'Colaboración (data/special_players.json): compatibilidad indicada por el autor.' },
  { a: 900006, aName: 'Meliodas', b: 900008, bName: 'Ban', kind: 'tecnica', reason: tr('Pecados capitales y mejores amigos: con Escanor lanzan La Tierra.'), combos: ['la-tierra-7ds'],
    source: 'Colaboración (data/special_players.json): compatibilidad indicada por el autor.' },
  { a: 900006, aName: 'Meliodas', b: 900007, bName: 'Escanor', kind: 'tecnica', reason: tr('El capitán de los Siete Pecados Capitales y su león: con Ban lanzan La Tierra.'), combos: ['la-tierra-7ds'],
    source: 'Colaboración (data/special_players.json): compatibilidad indicada por el autor.' },
  { a: 900007, aName: 'Escanor', b: 900008, bName: 'Ban', kind: 'tecnica', reason: tr('Compañeros de los Siete Pecados Capitales: con Meliodas lanzan La Tierra.'), combos: ['la-tierra-7ds'],
    source: 'Colaboración (data/special_players.json): compatibilidad indicada por el autor.' },
  // 1.83 (author): the new combined techniques
  { a: 1542, aName: 'David Samford', b: 27, bName: 'Derek Swing', kind: 'tecnica', reason: tr('Con Daniel lanzan Triángulo letal.'), combos: ['triangulo-letal'],
    source: 'Wiki de Inazuma Eleven (fandom), «Death Zone»; trío indicado por el autor.' },
  { a: 1542, aName: 'David Samford', b: 28, bName: 'Daniel Hatch', kind: 'tecnica', reason: tr('Con Derek lanzan Triángulo letal.'), combos: ['triangulo-letal'],
    source: 'Wiki de Inazuma Eleven (fandom), «Death Zone»; trío indicado por el autor.' },
  { a: 27, aName: 'Derek Swing', b: 28, bName: 'Daniel Hatch', kind: 'tecnica', reason: tr('Con David lanzan Triángulo letal.'), combos: ['triangulo-letal'],
    source: 'Wiki de Inazuma Eleven (fandom), «Death Zone»; trío indicado por el autor.' },
  { a: 1025, aName: 'Bobby Shearer', b: 29, bName: 'Jude Sharp', kind: 'tecnica', reason: tr('Con Mark lanzan Triángulo letal 2.'), combos: ['triangulo-letal-2'],
    source: 'Wiki de Inazuma Eleven (fandom), «Death Zone 2»; trío indicado por el autor.' },
  { a: 100538, aName: 'Arion Sherwind', b: 100577, bName: 'Goldie Lemmon', kind: 'tecnica', reason: tr('Con Victor lanzan Tornado dirección triple.'), combos: ['tornado-tc'],
    source: 'Wiki de Inazuma Eleven (fandom), «Fire Tornado TC».' },
  { a: 100562, aName: 'Victor Blade', b: 100577, bName: 'Goldie Lemmon', kind: 'tecnica', reason: tr('Con Arion lanzan Tornado dirección triple.'), combos: ['tornado-tc'],
    source: 'Wiki de Inazuma Eleven (fandom), «Fire Tornado TC».' },
  { a: 100248, aName: 'Clario Orvan', b: 100979, bName: 'Haizaki Ryouhei', kind: 'tecnica', reason: tr('Con Erik lanzan Orbe de Perseo.'), combos: ['orbe-perseo'],
    source: 'Wiki de Inazuma Eleven (fandom), «Perseus Orb»; trío indicado por el autor.' },
  { a: 100248, aName: 'Clario Orvan', b: 1024, bName: 'Erik Eagle', kind: 'tecnica', reason: tr('Con Haizaki lanzan Orbe de Perseo.'), combos: ['orbe-perseo'],
    source: 'Wiki de Inazuma Eleven (fandom), «Perseus Orb»; trío indicado por el autor.' },
  { a: 100979, aName: 'Haizaki Ryouhei', b: 1024, bName: 'Erik Eagle', kind: 'tecnica', reason: tr('Con Clario lanzan Orbe de Perseo.'), combos: ['orbe-perseo'],
    source: 'Wiki de Inazuma Eleven (fandom), «Perseus Orb»; trío indicado por el autor.' },
  { a: 100417, aName: 'Shiratoya Nae', b: 100797, bName: 'Aiden Froste', kind: 'tecnica', reason: tr('Con Shawn lanzan Ventisca triple.'), combos: ['ventisca-triple'],
    source: 'Wiki de Inazuma Eleven (fandom), «Triple Blizzard».' },
  { a: 100417, aName: 'Shiratoya Nae', b: 1513, bName: 'Shawn Froste', kind: 'tecnica', reason: tr('Con Aiden lanzan Ventisca triple.'), combos: ['ventisca-triple'],
    source: 'Wiki de Inazuma Eleven (fandom), «Triple Blizzard».' },
  // 1.88 (author)
  { a: 101722, aName: 'Xavier Foster', b: 100907, bName: 'Kira Hiroto', kind: 'tecnica', reason: tr('Juntos lanzan Combo cósmico.'), combos: ['combo-cosmico'],
    source: 'Orion no Kokuin, «Cosmic Blaster»; pareja indicada por el autor.' },
  { a: 100944, aName: 'Bai Long', b: 100562, bName: 'Victor Blade', kind: 'tecnica', reason: tr('Juntos lanzan Gran explosión.'), combos: ['gran-explosion'],
    source: 'GO Chrono Stone, «Great Blaster»; pareja indicada por el autor.' },
  { a: 100979, aName: 'Haizaki Ryouhei', b: 100907, bName: 'Kira Hiroto', kind: 'tecnica', reason: tr('La luz y la sombra: Pingüinos de luz y sombra.'), combos: ['pinguinos-luz-sombra'],
    source: 'Orion no Kokuin, «Penguin the God & Devil»; pareja indicada por el autor.' },
  // 1.88 (author): more combined techniques
  { a: 1618, aName: 'Thor Stoutberg', b: 1513, bName: 'Shawn Froste', kind: 'tecnica', reason: tr('Juntos lanzan Bestia del trueno.'), combos: ['bestia-trueno'],
    source: 'Técnica combinada indicada por el autor (1.88).' },
  { a: 2, aName: 'Nathan Swift', b: 1513, bName: 'Shawn Froste', kind: 'tecnica', reason: tr('Juntos lanzan El huracán.'), combos: ['el-huracan'],
    source: 'Técnica combinada indicada por el autor (1.88).' },
  { a: 1, aName: 'Mark Evans', b: 101719, bName: 'Austin Hobbes', kind: 'tecnica', reason: tr('Con Axel lanzan Tiro a reacción.'), combos: ['tiro-reaccion'],
    source: 'Técnica combinada indicada por el autor (1.88).' },
  { a: 102117, aName: 'Li Hao', b: 101670, bName: 'Malik Kuabel', kind: 'tecnica', reason: tr('Con Lus lanzan Uno para todos.'), combos: ['uno-para-todos'],
    source: 'Técnica combinada indicada por el autor (1.88).' },
  { a: 102117, aName: 'Li Hao', b: 100772, bName: 'Lus Kasim', kind: 'tecnica', reason: tr('Con Malik lanzan Uno para todos.'), combos: ['uno-para-todos'],
    source: 'Técnica combinada indicada por el autor (1.88).' },
  { a: 101670, aName: 'Malik Kuabel', b: 100772, bName: 'Lus Kasim', kind: 'tecnica', reason: tr('Con Li lanzan Uno para todos.'), combos: ['uno-para-todos'],
    source: 'Técnica combinada indicada por el autor (1.88).' },
  { a: 101839, aName: 'Dylan Keats', b: 1024, bName: 'Erik Eagle', kind: 'tecnica', reason: tr('Con Mark lanzan Gran lobo.'), combos: ['gran-lobo'],
    source: 'Técnica combinada indicada por el autor (1.88).' },
  { a: 101839, aName: 'Dylan Keats', b: 101838, bName: 'Mark Krueger', kind: 'tecnica', reason: tr('Con Erik lanzan Gran lobo.'), combos: ['gran-lobo'],
    source: 'Técnica combinada indicada por el autor (1.88).' },
  { a: 1024, aName: 'Erik Eagle', b: 101838, bName: 'Mark Krueger', kind: 'tecnica', reason: tr('Con Dylan lanzan Gran lobo.'), combos: ['gran-lobo'],
    source: 'Técnica combinada indicada por el autor (1.88).' },
  // 2.0 (author): the new combined techniques' pairs
  { a: 102014, aName: 'Sael', b: 102025, bName: 'Destra', kind: 'tecnica', reason: tr('Juntos lanzan Lluvia oscura.'), combos: ['lluvia-oscura'],
    source: 'Técnica combinada indicada por el autor (2.0).' },
  { a: 100510, aName: 'Gandares Baran', b: 102205, bName: 'Ryugel Baran', kind: 'familia', reason: tr('Hermanos: juntos lanzan Grito del Edén.'), combos: ['grito-eden'],
    source: 'Técnica combinada indicada por el autor (2.0).' },
  { a: 1541, aName: 'Caleb Stonewall', b: 1542, bName: 'David Samford', kind: 'tecnica', reason: tr('Con Jude lanzan Pingüino emperador n.º 3.'), combos: ['pinguino-emperador-3'],
    source: 'Técnica combinada indicada por el autor (2.0).' },
  // 2.4 (author): Victory Road's pair
  { a: 900502, aName: 'Briar Bloomhurst', b: 900503, bName: 'Raika Shinohara', kind: 'tecnica', reason: tr('Juntos lanzan Trueno de primavera.'), combos: ['trueno-primavera'],
    source: 'Técnica combinada de Victory Road (Shunrai), indicada por el autor (2.4).' },
  // author (2026-11-10): footballers very close in the anime and the games are compatible (20%)
  { a: 10, aName: 'Axel Blaze', b: 100343, bName: 'Julia Blaze', kind: 'familia', reason: tr('Hermanos: Axel juega por Julia desde que ella se recuperó del accidente.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Gouenji Yuuka»; anime Inazuma Eleven.' },
  { a: 1, aName: 'Mark Evans', b: 1619, bName: 'Nelly Raimon', kind: 'familia', reason: tr('Gerente y capitán del Raimon; en GO ya son marido y mujer.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Raimon Natsumi»; anime Inazuma Eleven GO.' },
  { a: 100234, aName: 'Endou Mamoru', b: 1619, bName: 'Nelly Raimon', kind: 'familia', reason: tr('Mark adulto y Nelly están casados.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Raimon Natsumi»; anime Inazuma Eleven GO.' },
  { a: 100234, aName: 'Endou Mamoru', b: 100538, bName: 'Arion Sherwind', kind: 'legado', reason: tr('Mark adulto entrena al Raimon de Arion y le enseña a amar el fútbol.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Endou Mamoru» y «Matsukaze Tenma»; anime Inazuma Eleven GO.' },
  { a: 1, aName: 'Mark Evans', b: 1548, bName: 'Darren LaChance', kind: 'legado', reason: tr('Darren admira a Mark y hereda su Mano mágica como portero del Raimon.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Tachimukai Yuuki»; anime Inazuma Eleven.' },
  { a: 1024, aName: 'Erik Eagle', b: 1621, bName: 'Silvia Woods', kind: 'amistad', reason: tr('Amigos de la infancia en Estados Unidos, con Bobby.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Ichinose Kazuya» y «Kino Aki»; anime Inazuma Eleven.' },
  { a: 1025, aName: 'Bobby Shearer', b: 1621, bName: 'Silvia Woods', kind: 'amistad', reason: tr('Amigos de la infancia en Estados Unidos, con Erik.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Domon Asuka» y «Kino Aki»; anime Inazuma Eleven.' },
  { a: 101722, aName: 'Xavier Foster', b: 1370, bName: 'Bryce Whitingale', kind: 'companeros', reason: tr('Crecieron juntos en el orfanato Sun Garden y capitanearon la Academia Alius.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Kiyama Hiroto» y «Suzuno Fuusuke»; anime Inazuma Eleven.' },
  { a: 101722, aName: 'Xavier Foster', b: 1371, bName: 'Claude Beacons', kind: 'companeros', reason: tr('Crecieron juntos en el orfanato Sun Garden y capitanearon la Academia Alius.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Kiyama Hiroto» y «Nagumo Haruya»; anime Inazuma Eleven.' },
  { a: 101722, aName: 'Xavier Foster', b: 101724, bName: 'Jordan Greenway', kind: 'amistad', reason: tr('Amigos del orfanato Sun Garden; juntos en Inazuma Japón.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Kiyama Hiroto» y «Midorikawa Ryuuji»; anime Inazuma Eleven.' },
  { a: 1542, aName: 'David Samford', b: 1532, bName: 'Joseph King', kind: 'amistad', reason: tr('Inseparables del Royal Academy, también en el Instituto Imperial.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Sakuma Jirou» y «Genda Koujirou»; anime Inazuma Eleven.' },
  { a: 29, aName: 'Jude Sharp', b: 1532, bName: 'Joseph King', kind: 'companeros', reason: tr('Capitán y portero del Royal Academy de Ray Dark.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Kidou Yuuto» y «Genda Koujirou»; anime Inazuma Eleven.' },
  { a: 29, aName: 'Jude Sharp', b: 101558, bName: 'Ray Dark', kind: 'rivalidad', reason: tr('Ray Dark lo crió como su estratega en el Royal; Jude acabó enfrentándose a él.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Kidou Yuuto» y «Kageyama Reiji»; anime Inazuma Eleven.' },
  { a: 100311, aName: 'Lucian Dark', b: 101558, bName: 'Ray Dark', kind: 'familia', reason: tr('Tío y sobrino: Lucian juega para limpiar el nombre de los Dark.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Kageyama Hikaru» y «Kageyama Reiji»; anime Inazuma Eleven GO.' },
  { a: 1513, aName: 'Shawn Froste', b: 100938, bName: 'Njord Snio', kind: 'legado', reason: tr('Shawn es el entrenador y el ídolo de Njord en Hakuren.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Yukimura Hyouga»; anime Inazuma Eleven GO.' },
  { a: 100544, aName: 'Riccardo Di Rigo', b: 100405, bName: 'Gabriel Garcia', kind: 'amistad', reason: tr('Amigos de la infancia y pilares del Raimon de GO.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Shindou Takuto» y «Kirino Ranmaru»; anime Inazuma Eleven GO.' },
  { a: 100538, aName: 'Arion Sherwind', b: 100728, bName: 'Jean-Pierre Lapin', kind: 'amistad', reason: tr('Mejores amigos desde que entran juntos en el Raimon.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Matsukaze Tenma» y «Nishizono Shinsuke»; anime Inazuma Eleven GO.' },
  { a: 100538, aName: 'Arion Sherwind', b: 100877, bName: 'Skie Blue', kind: 'amistad', reason: tr('Amigos de la infancia; ella es gerente del Raimon.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Matsukaze Tenma» y «Sorano Aoi»; anime Inazuma Eleven GO.' },
  { a: 100538, aName: 'Arion Sherwind', b: 100739, bName: 'Sol Daystar', kind: 'amistad', reason: tr('Se conocen en el hospital y se prometen jugar el uno contra el otro.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Amemiya Taiyou»; anime Inazuma Eleven GO.' },
  { a: 100427, aName: 'Fey Rune', b: 100426, bName: 'Simeon Ayp', kind: 'rivalidad', reason: tr('Second Stage Children: Simeon es su líder y Fei acaba enfrentándose a él en Chrono Stone.'),
    source: 'Wiki de Inazuma Eleven (fandom), «Fei Rune» y «Saryuu Evan»; anime Inazuma Eleven GO Chrono Stone.' },
  // 2.3 (author: «los 20% de Jaden, que sea Mark Evans mayor, David y Silvia»): Jaden Evans, the author's own Leyenda
  { a: 900100, aName: 'Jaden Evans', b: 100234, bName: 'Endou Mamoru', kind: 'familia', reason: tr('¿Padre e hijo? Jaden lleva el apellido de Mark adulto y juega con su mismo corazón. Nadie lo ha confirmado.'),
    source: 'Personaje del autor (Road to Fútbol Frontier); vínculo pedido por el autor.' },
  { a: 900100, aName: 'Jaden Evans', b: 100773, bName: 'David Evans', kind: 'familia', reason: tr('Los Evans: el cuaderno de entrenamiento de David llega hasta Jaden.'),
    source: 'Personaje del autor (Road to Fútbol Frontier); vínculo pedido por el autor.' },
  { a: 900100, aName: 'Jaden Evans', b: 1621, bName: 'Silvia Woods', kind: 'familia', reason: tr('Silvia lo cuida como cuidó al Raimon de Mark… y dicen que Jaden tiene su misma mirada. ¿Será su madre?'),
    source: 'Personaje del autor (Road to Fútbol Frontier); vínculo pedido por el autor.' },
];

/** 2.3 (author): Axel Blaze Encapuchado is Axel (systems/identity.ts), so he keeps every bond of Axel Blaze */
const AXEL = 10, HOODED = { id: 1085, name: 'Axel Blaze Encapuchado' };
for (const b of AURA_BONDS.filter((x) => x.a === AXEL || x.b === AXEL)) {
  AURA_BONDS.push(b.a === AXEL ? { ...b, a: HOODED.id, aName: HOODED.name } : { ...b, b: HOODED.id, bName: HOODED.name });
}
