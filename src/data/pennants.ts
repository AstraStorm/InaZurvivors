/**
 * v1.65 (author): profile banners. A banner hangs next to the player's name in the ranking and on their profile (their
 * own and the one others open). Fifteen original designs in the Inazuma style, drawn here as SVG (no third-party art):
 * three sold in the shop, two earned as achievements, ten that drop from the limited-time banner event (one Mítico
 * only obtainable there, at 3%).
 */
import type { Rarity } from './manifest';
import { tr } from '../i18n/i18n';

export type PennantSource = 'tienda' | 'logro' | 'evento' | 'codigo' | 'clan' | 'colab' | 'pase' | 'temporada' | 'sector' | 'anonuevo';
export type PennantPattern = 'franjas' | 'diagonal' | 'llamas' | 'estrellas' | 'arcoiris' | 'cuadros' | 'tiza' | 'olas' | 'rayos' | 'copos' | 'espiral' | 'nebulosa' | 'rejilla' | 'huracan' | 'ukiyo' | 'luna' | 'pelota';
export type PennantEmblem = 'balon' | 'rayo' | 'llama' | 'caravana' | 'corona' | 'neumatico' | 'pizarra' | 'olas' | 'viento' | 'copo' | 'espiral' | 'mano' | 'reloj' | 'planeta' | 'ojo' | 'bluelock' | 'sendokai' | 'cuernos' | 'todopoderoso' | 'sector' | 'resistencia' | 'creador' | 'ukiyo' | 'luna' | 'pelota' | 'arbol' | 'regalo' | 'gta' | 'fuegos';

export interface PennantDef {
  id: string; name: string; rarity: Rarity; source: PennantSource;
  /** v1.65 (author): 'marco' is an avatar frame (same shop / achievements / event as the banners); absent = a banner */
  kind?: 'marco';
  /** frames: wings on the sides (Legendario and above) */
  wings?: boolean;
  /** shop price in coins */
  price?: number;
  /** 16.6 (author: «mejora el banner del ukiyo-e con la foto»): a picture (public/, relative path, public domain) that is
   *  the banner's cloth instead of the pattern and the emblem; its aspect ratio (width / height) */
  photo?: { src: string; ratio: number; x: number; y: number };
  /** 16.5 (author: «que salga un nuevo en la tienda»): shown as ¡NUEVO! in the shop until this date (ISO) */
  newUntil?: string;
  /** how an achievement banner is earned */
  how?: string;
  /** cloth gradient (top, bottom), emblem/pattern colour */
  c1: string; c2: string; accent: string;
  pattern: PennantPattern; emblem: PennantEmblem;
  tagline: string;
}

/** 16.5: the 16.3 shop banners and frames are new for two weeks */
const NEW_16_3 = '2026-11-29T23:59:59+01:00';
/** the shop's novelties of the moment: the menu tile shows NUEVO until the shop is opened with this key seen */
export const SHOP_NEW_KEY = 'pn-3.73';
/** 3.73: the ten new pairs (author: «añade 10 marcos y banners a la tienda») */
const NEW_3_73 = '2027-01-12T23:59:59+01:00';
export const isNewPennant = (p: PennantDef, now: number) => !!p.newUntil && now < Date.parse(p.newUntil);

export const PENNANTS: PennantDef[] = [
  // ---- shop
  { id: 'raimon', name: tr('Banderín del Raimon'), rarity: 'comun', source: 'tienda', price: 2500, c1: '#2a62d8', c2: '#0d2a6a', accent: '#ffd23f', pattern: 'franjas', emblem: 'balon', tagline: tr('El de toda la vida, el del club del instituto.') },
  { id: 'relampago', name: tr('Relámpago Inazuma'), rarity: 'raro', source: 'tienda', price: 8000, c1: '#1a2f66', c2: '#071233', accent: '#ffe94a', pattern: 'diagonal', emblem: 'rayo', tagline: tr('Un rayo amarillo sobre la noche: el once del relámpago.') },
  { id: 'goleador', name: tr('Llama del Goleador'), rarity: 'epico', source: 'tienda', price: 20000, c1: '#ff7a1a', c2: '#6a0d00', accent: '#ffe08a', pattern: 'llamas', emblem: 'llama', tagline: tr('Para quien remata cada balón con fuego.') },
  // ---- 16.3 (author: «uno ukiyo-e en épico, raro una luna carmesí y el común como una pelota de fútbol»)
  { id: 'balon-reglamento', name: tr('Balón de Reglamento'), rarity: 'comun', source: 'tienda', price: 2500, newUntil: NEW_16_3, c1: '#f4f6fa', c2: '#aab4c4', accent: '#1a1f2a', pattern: 'pelota', emblem: 'pelota', tagline: tr('Paneles negros, costuras blancas: el balón de siempre, hecho banner.') },
  { id: 'luna-carmesi', name: tr('Luna Carmesí'), rarity: 'raro', source: 'tienda', price: 8000, newUntil: NEW_16_3, c1: '#4a0a1c', c2: '#0a0206', accent: '#ff2a3a', pattern: 'luna', emblem: 'luna', tagline: tr('Esta noche la luna sale roja, y un balón cruza por delante.') },
  // 16.4 (author: «mejora el de ukiyo-e y hazlo legendario», with Hokusai's print as reference)
  { id: 'gran-ola', name: tr('La Gran Ola'), rarity: 'legendario', source: 'tienda', price: 45000, newUntil: NEW_16_3, c1: '#ece1c6', c2: '#cbbd9c', accent: '#1b3a6b', pattern: 'ukiyo', emblem: 'ukiyo',
    tagline: tr('Una ola enorme de espuma, el sol rojo y el Fuji nevado al fondo.') },
  // ---- 3.73 (author: «añade y renueva todos los marcos y banners de la tienda»; art: tools/tienda_pennants.py)
  { id: 'aurora-polar', name: tr('Aurora Polar'), rarity: 'raro', source: 'tienda', price: 8000, newUntil: NEW_3_73, c1: '#1c4c84', c2: '#04081c', accent: '#8cffc8', pattern: 'copos', emblem: 'copo', tagline: tr('Luces verdes y violetas sobre las cumbres nevadas.') },
  { id: 'arrecife', name: tr('Arrecife Secreto'), rarity: 'epico', source: 'tienda', price: 20000, newUntil: NEW_3_73, c1: '#1c8cd8', c2: '#08083c', accent: '#ff74cc', pattern: 'olas', emblem: 'olas', tagline: tr('Una medusa que brilla entre corales, en lo más hondo del mar.') },
  { id: 'galaxia', name: tr('Galaxia Infinita'), rarity: 'legendario', source: 'tienda', price: 45000, newUntil: NEW_3_73, c1: '#6420a8', c2: '#04020c', accent: '#ffc068', pattern: 'nebulosa', emblem: 'planeta', tagline: tr('Un universo entero girando detrás de tu nombre.') },
  { id: 'selva-viva', name: tr('Selva Viva'), rarity: 'comun', source: 'tienda', price: 2500, newUntil: NEW_3_73, c1: '#38b84c', c2: '#04241c', accent: '#ffb42c', pattern: 'franjas', emblem: 'viento', tagline: tr('Un tucán vigila el campo desde la jungla.') },
  { id: 'golosinas', name: tr('Golosinas'), rarity: 'comun', source: 'tienda', price: 2500, newUntil: NEW_3_73, c1: '#ff8cc0', c2: '#d02878', accent: '#6cd4ff', pattern: 'diagonal', emblem: 'espiral', tagline: tr('Una piruleta gigante bajo una lluvia de caramelos.') },
  { id: 'arcade', name: tr('Arcade Retro'), rarity: 'raro', source: 'tienda', price: 8000, newUntil: NEW_3_73, c1: '#6c1c98', c2: '#0c0428', accent: '#28d8f8', pattern: 'rejilla', emblem: 'reloj', tagline: tr('Neón, píxeles y un sol que se pone en la recreativa.') },
  { id: 'templo-desierto', name: tr('Templo del Desierto'), rarity: 'raro', source: 'tienda', price: 8000, newUntil: NEW_3_73, c1: '#48a8b8', c2: '#b46c24', accent: '#ffd040', pattern: 'franjas', emblem: 'ojo', tagline: tr('Un escarabajo sagrado con el sol a cuestas, entre pirámides.') },
  { id: 'dragon-esmeralda', name: tr('Dragón Esmeralda'), rarity: 'epico', source: 'tienda', price: 20000, newUntil: NEW_3_73, c1: '#24bc70', c2: '#04382c', accent: '#ffd040', pattern: 'olas', emblem: 'llama', tagline: tr('Escamas de jade y dos ojos que no pierden el balón de vista.') },
  { id: 'codigo-samurai', name: tr('Código Samurái'), rarity: 'epico', source: 'tienda', price: 20000, newUntil: NEW_3_73, c1: '#e84c30', c2: '#1c1020', accent: '#ffd040', pattern: 'diagonal', emblem: 'corona', tagline: tr('El casco del guerrero en un bosque de bambú al anochecer.') },
  { id: 'paraiso', name: tr('Alas del Paraíso'), rarity: 'legendario', source: 'tienda', price: 45000, newUntil: NEW_3_73, c1: '#6cace8', c2: '#fff8ec', accent: '#ffd040', pattern: 'estrellas', emblem: 'balon', tagline: tr('Un balón de oro con alas y aureola, por encima de las nubes.') },
  // the New Year gifts (systems/anoNuevoLogin.ts): seen only by whoever has it
  { id: 'ano-nuevo-2027', name: tr('Banner 2027'), rarity: 'legendario', source: 'codigo', how: tr('Regalos de Año Nuevo'), c1: '#44309c', c2: '#04041c', accent: '#ffd23f', pattern: 'estrellas', emblem: 'regalo', tagline: tr('El cielo entero de fuegos artificiales para recibir 2027.') },
  // ---- achievements
  { id: 'caravana', name: tr('Caravana Inazuma'), rarity: 'legendario', source: 'logro', how: tr('Consigue 200 futbolistas'), c1: '#1f47a8', c2: '#081a45', accent: '#ffd23f', pattern: 'estrellas', emblem: 'caravana', tagline: tr('Doscientos fichajes: la caravana ya no cabe más.') },
  { id: 'once-leyenda', name: tr('Once de Leyenda'), rarity: 'leyenda', source: 'logro', how: tr('Consigue un futbolista Leyenda'), c1: '#3a1270', c2: '#0a0420', accent: '#fff6c8', pattern: 'arcoiris', emblem: 'corona', tagline: tr('Solo para quien tiene una Leyenda en su club.') },
  // ---- limited-time event
  { id: 'neumatico', name: tr('Neumático de Entrenamiento'), rarity: 'comun', source: 'evento', c1: '#4a4a52', c2: '#1a1a20', accent: '#ff9a3a', pattern: 'cuadros', emblem: 'neumatico', tagline: tr('Arrastrarlo por la orilla, día tras día.') },
  { id: 'pizarra', name: tr('Pizarra del Míster'), rarity: 'comun', source: 'evento', c1: '#2a5a3e', c2: '#0d2a1c', accent: '#eef6e6', pattern: 'tiza', emblem: 'pizarra', tagline: tr('Equis, círculos y una flecha: el plan está claro.') },
  { id: 'ribera', name: tr('Ribera del Río'), rarity: 'comun', source: 'evento', c1: '#2a8ad8', c2: '#0d3a6a', accent: '#bfe8ff', pattern: 'olas', emblem: 'olas', tagline: tr('Donde se entrena al atardecer.') },
  { id: 'viento-celestial', name: tr('Viento Celestial'), rarity: 'raro', source: 'evento', c1: '#fff0b8', c2: '#b8861a', accent: '#ffffff', pattern: 'rayos', emblem: 'viento', tagline: tr('Una ráfaga dorada que dibuja una S.') },
  { id: 'ventisca', name: tr('Ventisca Eterna'), rarity: 'raro', source: 'evento', c1: '#a8ecff', c2: '#1a5a9a', accent: '#ffffff', pattern: 'copos', emblem: 'copo', tagline: tr('Frío que no se derrite nunca.') },
  { id: 'tornado-fuego', name: tr('Tornado de Fuego'), rarity: 'raro', source: 'evento', c1: '#ff6a2a', c2: '#4a0a00', accent: '#ffd23f', pattern: 'espiral', emblem: 'espiral', tagline: tr('Gira, sube y arde.') },
  { id: 'mano-celestial', name: tr('Mano Celestial'), rarity: 'epico', source: 'evento', c1: '#ffd84a', c2: '#9a5a0a', accent: '#fff8d8', pattern: 'rayos', emblem: 'mano', tagline: tr('La mano que lo para todo.') },
  { id: 'hora-celestial', name: tr('Hora Celestial'), rarity: 'epico', source: 'evento', c1: '#c8a8ff', c2: '#2e1470', accent: '#ffffff', pattern: 'estrellas', emblem: 'reloj', tagline: tr('Detén el tiempo y avanza con calma.') },
  { id: 'la-tierra', name: tr('La Tierra'), rarity: 'legendario', source: 'evento', c1: '#1e62e0', c2: '#04103a', accent: '#5ee07a', pattern: 'estrellas', emblem: 'planeta', tagline: tr('Tres corazones, un solo planeta.') },
  { id: 'supernova', name: tr('Supernova Oscura'), rarity: 'mitico', source: 'evento', c1: '#2a0a4a', c2: '#050010', accent: '#ff3a1a', pattern: 'nebulosa', emblem: 'ojo', tagline: tr('Materia oscura con un ojo rojo. Solo en el evento, 3%.') },
  // ---- 1.81 (author): only through the code INA483; invisible to anyone who hasn't redeemed it
  { id: 'inazuma', name: tr('Banner Inazuma'), rarity: 'mitico', source: 'codigo', how: tr('Código especial'), c1: '#0fd8c8', c2: '#02141c', accent: '#ffd23f', pattern: 'rayos', emblem: 'rayo', tagline: tr('Un rayo dorado sobre el turquesa: solo para quien tiene el código.') },
  // ---- 2.3 (author): content creators, only through the code INA303
  { id: 'creador', name: tr('Creador de contenido'), rarity: 'mitico', source: 'codigo', how: tr('Código de creadores de contenido'), c1: '#ff3a7a', c2: '#1a0430', accent: '#ffffff', pattern: 'estrellas', emblem: 'creador', tagline: tr('Grabas, editas y subes: InaZurvivors llega más lejos gracias a ti.') },
  // ---- 1.93 (author): only in the clan shop, the weeks the author puts it there (systems/clans.ts CLAN_SHOP_WEEKS)
  // ---- (author) the InaZurvivors x BlueLock celebration: earned while the collab is open (systems/collabEvent.ts),
  //      with the BlueLock logo; hidden until it opens, kept for good by whoever earns it
  { id: 'colab-bluelock', name: tr('InaZurvivors x BlueLock'), rarity: 'mitico', source: 'colab', how: tr('gana 3 partidas mientras esté abierta'), c1: '#1f5bff', c2: '#02061a', accent: '#5fd8ff', pattern: 'rejilla', emblem: 'bluelock', tagline: tr('Ego, fútbol y un candado azul: la colaboración, en tu perfil.') },
  // ---- 2.9 (author): the InaZurvivors x Desafío Sendokai celebration, the same way (the author's drawing, the series' logo)
  // (author) InaZurvivors x GTA VI: the author's ribbon and frames (tools/gta_players.py); the pennant is its sunset on the gold cloth
  { id: 'colab-rogue', name: tr('InaZurvivors x Inazuma Rogue'), rarity: 'mitico', source: 'codigo', how: tr('Evento Inazuma Rogue, capítulo 3'), photo: { src: 'art/rogue/pennant.webp', ratio: 1.6, x: 0.5, y: 0.5 }, c1: '#4a6a2a', c2: '#0a1206', accent: '#c8ff6a', pattern: 'diagonal', emblem: 'rayo', tagline: tr('Los que siguieron en pie cuando todo cayó.') },
  { id: 'colab-gta', name: tr('InaZurvivors x GTA VI'), rarity: 'mitico', source: 'colab', how: tr('gana 3 partidas mientras esté abierta'), c1: '#ff4fb4', c2: '#1a0628', accent: '#ffb04a', pattern: 'rayos', emblem: 'gta', tagline: tr('Palmeras, neón y un atardecer en Vice City: la colaboración, en tu perfil.') },
  { id: 'colab-sendokai', name: tr('InaZurvivors x Desafío Sendokai'), rarity: 'mitico', source: 'colab', how: tr('gana 3 partidas mientras esté abierta'), c1: '#ff7a1a', c2: '#3a1004', accent: '#ffd23f', pattern: 'llamas', emblem: 'sendokai', tagline: tr('Cinco Sen-Kuns y un maestro: la colaboración, en tu perfil.') },
  // ---- 2.1 (author): the season pass, Temporada 1 «Soy todopoderoso» (systems/seasonPass.ts); hidden until owned
  { id: 'pase-dominio', name: tr('Dominio de Zanark'), rarity: 'raro', source: 'pase', how: tr('Pase de la Temporada 1, nivel 20'), c1: '#0f6a72', c2: '#021a1e', accent: '#ff3a5a', pattern: 'diagonal', emblem: 'cuernos', tagline: tr('El territorio de Zanark: aquí manda él.') },
  { id: 'pase-cuernos', name: tr('Furia del Dominio'), rarity: 'epico', source: 'pase', how: tr('Pase de la Temporada 1, nivel 40'), c1: '#2a1a5a', c2: '#06021a', accent: '#5fe8f0', pattern: 'rayos', emblem: 'cuernos', tagline: tr('Cuernos al viento y ojos rojos: el Dominio de Zanark entra en el campo.') },
  // Temporada 2 (author: «marcos y banners en el pase: épico, legendario y leyenda; el épico va en el gratis»; «un nuevo
  // marco y banner raros, el Cagatió»): drawn by the author (C:/Users/axelc/Sprites Inazuma/Custom/Navidad, tools/navidad_pennants.py)
  { id: 'pase-cagatio', name: tr('Caga Tió'), rarity: 'raro', source: 'pase', how: tr('Pase de la Temporada 2 (fila gratuita)'), c1: '#c86a1a', c2: '#3a1a06', accent: '#ffd23f', pattern: 'copos', emblem: 'arbol', tagline: tr('El tronco más feliz de la Navidad, con su barretina y su manta.') },
  { id: 'pase-nochebuena', name: tr('Nochebuena en el campo'), rarity: 'epico', source: 'pase', how: tr('Pase de la Temporada 2 (fila gratuita)'), c1: '#c8202a', c2: '#3a0408', accent: '#ffd23f', pattern: 'copos', emblem: 'regalo', tagline: tr('Lazos, acebo y regalos: la Nochebuena llega al vestuario.') },
  { id: 'pase-campanas', name: tr('Campanas de oro'), rarity: 'legendario', source: 'pase', how: tr('Pase premium de la Temporada 2'), c1: '#ffcc2a', c2: '#4a2a00', accent: '#ffe94a', pattern: 'estrellas', emblem: 'arbol', tagline: tr('Las campanas suenan cuando el balón entra.') },
  { id: 'pase-estrella', name: tr('Estrella de invierno'), rarity: 'leyenda', source: 'pase', how: tr('Pase premium de la Temporada 2'), c1: '#3a8fd0', c2: '#0a1a3a', accent: '#bfeaff', pattern: 'copos', emblem: 'copo', tagline: tr('Una estrella de hielo bajo la aurora: la noche más larga del año.') },
  { id: 'todopoderoso', name: tr('Soy todopoderoso'), rarity: 'legendario', source: 'pase', how: tr('Pase premium de la Temporada 1, nivel 25'), c1: '#ffcc2a', c2: '#4a2a00', accent: '#ffe94a', pattern: 'huracan', emblem: 'todopoderoso', tagline: tr('Una tormenta de oro con truenos azules: así tira Zanark.') },
  // ---- 2.1 (author): the final ranking of Temporada 1 (migration ranking_season); hidden until owned
  { id: 't1-campeon', name: tr('Campeón de la Temporada 1'), rarity: 'mitico', source: 'temporada', how: tr('Top 1 del ranking de la Temporada 1'), c1: '#ffd23f', c2: '#5a1a00', accent: '#fff6c8', pattern: 'huracan', emblem: 'corona', tagline: tr('El número uno del mundo en la Temporada 1. Solo hay uno.') },
  { id: 't1-podio', name: tr('Podio de la Temporada 1'), rarity: 'legendario', source: 'temporada', how: tr('Top 3 del ranking de la Temporada 1'), c1: '#e8ecff', c2: '#2a3060', accent: '#ffcc2a', pattern: 'estrellas', emblem: 'corona', tagline: tr('Plata y estrellas: subiste al podio de la Temporada 1.') },
  { id: 't1-top8', name: tr('Top 8 de la Temporada 1'), rarity: 'epico', source: 'temporada', how: tr('Top 8 del ranking de la Temporada 1'), c1: '#5a2ad8', c2: '#100430', accent: '#ffcc2a', pattern: 'rayos', emblem: 'rayo', tagline: tr('Entre los ocho mejores del mundo en la Temporada 1.') },
  { id: 't1-top15', name: tr('Top 15 de la Temporada 1'), rarity: 'raro', source: 'temporada', how: tr('Top 15 del ranking de la Temporada 1'), c1: '#1a5ad8', c2: '#041030', accent: '#7fd3ff', pattern: 'diagonal', emblem: 'balon', tagline: tr('En la tabla de honor de la Temporada 1.') },
  { id: 'clan-cerezo', name: tr('Banderín del Cerezo'), rarity: 'epico', source: 'clan', how: tr('Tienda del clan'), c1: '#ffb8d8', c2: '#7a1a4a', accent: '#ffffff', pattern: 'copos', emblem: 'balon', tagline: tr('Pétalos sobre el balón: la Colina de los Cerezos.') },
  // ---- 3.3 (author): los seis de festividades de la tienda del evento de Año Nuevo (systems/newYear.ts; arte del autor,
  // tools/anonuevo_pennants.py); ocultos hasta tenerlos
  { id: 'anonuevo-torii', name: tr('Amanecer del Fuji'), rarity: 'legendario', source: 'anonuevo', how: tr('Tienda del evento de Año Nuevo'), c1: '#1a2a8a', c2: '#06051e', accent: '#ffd23f', pattern: 'estrellas', emblem: 'fuegos', tagline: tr('El primer sol del año sobre el Fuji, entre cerezos nevados.') },
  { id: 'anonuevo-fuegos', name: tr('Fuegos de Nochevieja'), rarity: 'mitico', source: 'anonuevo', how: tr('Tienda del evento de Año Nuevo'), c1: '#1a2a8a', c2: '#06051e', accent: '#ffd23f', pattern: 'estrellas', emblem: 'fuegos', tagline: tr('Fuegos artificiales sobre las casas nevadas: así empezó el 2027.') },
  { id: 'anonuevo-mochi', name: tr('Kagami Mochi'), rarity: 'legendario', source: 'anonuevo', how: tr('Tienda del evento de Año Nuevo'), c1: '#1a2a8a', c2: '#06051e', accent: '#ffd23f', pattern: 'estrellas', emblem: 'fuegos', tagline: tr('El kagami mochi, el bambú y las camelias de la casa en Año Nuevo.') },
  { id: 'anonuevo-puente', name: tr('Linternas del Puente'), rarity: 'legendario', source: 'anonuevo', how: tr('Tienda del evento de Año Nuevo'), c1: '#1a2a8a', c2: '#06051e', accent: '#ffd23f', pattern: 'estrellas', emblem: 'fuegos', tagline: tr('Farolillos flotando bajo el puente rojo en la noche de Año Nuevo.') },
  { id: 'anonuevo-hielo', name: tr('Cristales de Invierno'), rarity: 'legendario', source: 'anonuevo', how: tr('Tienda del evento de Año Nuevo'), c1: '#1a2a8a', c2: '#06051e', accent: '#ffd23f', pattern: 'estrellas', emblem: 'fuegos', tagline: tr('Un bosque de bambú helado con cristales de hielo bajo la nieve.') },
  { id: 'anonuevo-feria', name: tr('Feria de Año Nuevo'), rarity: 'legendario', source: 'anonuevo', how: tr('Tienda del evento de Año Nuevo'), c1: '#1a2a8a', c2: '#06051e', accent: '#ffd23f', pattern: 'estrellas', emblem: 'fuegos', tagline: tr('Los puestos de la feria de Año Nuevo, con sus farolillos encendidos.') },
  { id: 'clan-fortaleza', name: tr('Banderín de la Fortaleza'), rarity: 'legendario', source: 'clan', how: tr('Tienda del clan'), c1: '#ffd56a', c2: '#1a2a6a', accent: '#ffffff', pattern: 'rejilla', emblem: 'corona', tagline: tr('Las murallas del clan, con su corona en lo alto.') },
];

/**
 * v1.65 (author): avatar frames, "la idea de los banners pero con marcos". They go around the player's avatar in the
 * rankings and on the profiles: a ring in the cloth colours, the pattern turned into ornaments (flames, lightning,
 * ice, stars...), the emblem as a crest on top and wings from Legendario up.
 */
export const FRAMES: PennantDef[] = [
  // ---- shop
  { id: 'marco-raimon', kind: 'marco', name: tr('Marco del Raimon'), rarity: 'comun', source: 'tienda', price: 2000, c1: '#2a62d8', c2: '#0d2a6a', accent: '#ffd23f', pattern: 'franjas', emblem: 'balon', tagline: tr('Azul y amarillo, como la equipación del club.') },
  { id: 'marco-trueno', kind: 'marco', name: tr('Marco del Trueno'), rarity: 'raro', source: 'tienda', price: 6000, c1: '#3a5ad8', c2: '#0a1440', accent: '#ffe94a', pattern: 'diagonal', emblem: 'rayo', tagline: tr('Chispas amarillas alrededor del retrato.') },
  { id: 'marco-fuego', kind: 'marco', name: tr('Marco Llameante'), rarity: 'epico', source: 'tienda', price: 15000, c1: '#ff7a1a', c2: '#7a1000', accent: '#ffe08a', pattern: 'llamas', emblem: 'llama', tagline: tr('El retrato rodeado de fuego.') },
  // ---- 16.3 (author)
  { id: 'marco-aurora', kind: 'marco', name: tr('Marco de la Aurora'), rarity: 'raro', source: 'tienda', price: 6000, newUntil: NEW_3_73, c1: '#1c4c84', c2: '#04081c', accent: '#8cffc8', pattern: 'copos', emblem: 'copo', tagline: tr('Cristales de hielo alrededor de tu retrato.') },
  { id: 'marco-arrecife', kind: 'marco', name: tr('Marco del Arrecife'), rarity: 'epico', source: 'tienda', price: 15000, newUntil: NEW_3_73, c1: '#1c8cd8', c2: '#08083c', accent: '#ff74cc', pattern: 'olas', emblem: 'olas', tagline: tr('Corales de colores, burbujas y una medusa en lo alto.') },
  { id: 'marco-galaxia', kind: 'marco', name: tr('Marco de la Galaxia'), rarity: 'legendario', source: 'tienda', price: 35000, newUntil: NEW_3_73, wings: true, c1: '#6420a8', c2: '#04020c', accent: '#ffc068', pattern: 'nebulosa', emblem: 'planeta', tagline: tr('Planetas en órbita y dos alas de polvo de estrellas.') },
  { id: 'marco-selva', kind: 'marco', name: tr('Marco de la Selva'), rarity: 'comun', source: 'tienda', price: 2000, newUntil: NEW_3_73, c1: '#38b84c', c2: '#04241c', accent: '#ffb42c', pattern: 'franjas', emblem: 'viento', tagline: tr('Ramas, hojas y flores alrededor de tu retrato.') },
  { id: 'marco-golosinas', kind: 'marco', name: tr('Marco de Golosinas'), rarity: 'comun', source: 'tienda', price: 2000, newUntil: NEW_3_73, c1: '#ff8cc0', c2: '#d02878', accent: '#6cd4ff', pattern: 'diagonal', emblem: 'espiral', tagline: tr('Un bastón de caramelo hecho círculo.') },
  { id: 'marco-arcade', kind: 'marco', name: tr('Marco Arcade'), rarity: 'raro', source: 'tienda', price: 6000, newUntil: NEW_3_73, c1: '#6c1c98', c2: '#0c0428', accent: '#28d8f8', pattern: 'rejilla', emblem: 'reloj', tagline: tr('Bloques de neón y vidas extra para tu retrato.') },
  { id: 'marco-desierto', kind: 'marco', name: tr('Marco del Desierto'), rarity: 'raro', source: 'tienda', price: 6000, newUntil: NEW_3_73, c1: '#48a8b8', c2: '#b46c24', accent: '#ffd040', pattern: 'franjas', emblem: 'ojo', tagline: tr('Oro y lapislázuli con los rayos del sol.') },
  { id: 'marco-dragon', kind: 'marco', name: tr('Marco del Dragón'), rarity: 'epico', source: 'tienda', price: 15000, newUntil: NEW_3_73, c1: '#24bc70', c2: '#04382c', accent: '#ffd040', pattern: 'olas', emblem: 'llama', tagline: tr('Un dragón de jade enroscado en tu retrato.') },
  { id: 'marco-samurai', kind: 'marco', name: tr('Marco Samurái'), rarity: 'epico', source: 'tienda', price: 15000, newUntil: NEW_3_73, c1: '#e84c30', c2: '#1c1020', accent: '#ffd040', pattern: 'diagonal', emblem: 'corona', tagline: tr('Dos katanas cruzadas detrás de la armadura.') },
  { id: 'marco-paraiso', kind: 'marco', name: tr('Marco del Paraíso'), rarity: 'legendario', source: 'tienda', price: 35000, newUntil: NEW_3_73, wings: true, c1: '#6cace8', c2: '#fff8ec', accent: '#ffd040', pattern: 'estrellas', emblem: 'balon', tagline: tr('Mármol, oro, nubes y dos alas blancas.') },
  { id: 'marco-ano-nuevo', kind: 'marco', name: tr('Marco 2027'), rarity: 'legendario', source: 'codigo', how: tr('Regalos de Año Nuevo'), c1: '#44309c', c2: '#04041c', accent: '#ffd23f', pattern: 'estrellas', emblem: 'regalo', tagline: tr('Cohetes de colores para estrenar el año.') },
  { id: 'marco-balon', kind: 'marco', name: tr('Marco del Balón'), rarity: 'comun', source: 'tienda', price: 2000, newUntil: NEW_16_3, c1: '#f4f6fa', c2: '#5a6270', accent: '#1a1f2a', pattern: 'pelota', emblem: 'pelota', tagline: tr('Tu retrato cosido dentro de un balón.') },
  { id: 'marco-luna', kind: 'marco', name: tr('Marco de la Luna Carmesí'), rarity: 'raro', source: 'tienda', price: 6000, newUntil: NEW_16_3, c1: '#7a0a20', c2: '#1a0208', accent: '#ff2a3a', pattern: 'luna', emblem: 'luna', tagline: tr('Medias lunas rojas y nubes de noche alrededor del retrato.') },
  { id: 'marco-ukiyo', kind: 'marco', name: tr('Marco Ukiyo-e'), rarity: 'legendario', source: 'tienda', price: 35000, newUntil: NEW_16_3, wings: true, c1: '#ece1c6', c2: '#1b3a6b', accent: '#2a5a9a', pattern: 'ukiyo', emblem: 'ukiyo', tagline: tr('Dos grandes olas abren el marco como alas, con espuma salpicando alrededor.') },
  // ---- achievements
  { id: 'marco-caravana', kind: 'marco', name: tr('Marco de la Caravana'), rarity: 'legendario', source: 'logro', how: tr('Consigue 200 futbolistas'), wings: true, c1: '#ffd23f', c2: '#8a5a00', accent: '#ffffff', pattern: 'estrellas', emblem: 'caravana', tagline: tr('Oro y alas para un club de doscientos.') },
  { id: 'marco-leyenda', kind: 'marco', name: tr('Marco de Leyenda'), rarity: 'leyenda', source: 'logro', how: tr('Consigue un futbolista Leyenda'), wings: true, c1: '#fff6c8', c2: '#6a3aa8', accent: '#fff6c8', pattern: 'arcoiris', emblem: 'corona', tagline: tr('Corona y arcoíris: solo con una Leyenda en el club.') },
  // ---- limited-time event
  { id: 'marco-entreno', kind: 'marco', name: tr('Marco de Entrenamiento'), rarity: 'comun', source: 'evento', c1: '#5a5a62', c2: '#1a1a20', accent: '#ff9a3a', pattern: 'cuadros', emblem: 'neumatico', tagline: tr('Cuerda, neumático y muchas horas.') },
  { id: 'marco-pizarra', kind: 'marco', name: tr('Marco de la Pizarra'), rarity: 'comun', source: 'evento', c1: '#2a5a3e', c2: '#0d2a1c', accent: '#eef6e6', pattern: 'tiza', emblem: 'pizarra', tagline: tr('Trazado con tiza por el míster.') },
  { id: 'marco-rio', kind: 'marco', name: tr('Marco del Río'), rarity: 'comun', source: 'evento', c1: '#2a8ad8', c2: '#0d3a6a', accent: '#bfe8ff', pattern: 'olas', emblem: 'olas', tagline: tr('Agua fresca de la ribera.') },
  { id: 'marco-viento', kind: 'marco', name: tr('Marco del Viento'), rarity: 'raro', source: 'evento', c1: '#fff0b8', c2: '#b8861a', accent: '#ffffff', pattern: 'rayos', emblem: 'viento', tagline: tr('Una corriente dorada que no para.') },
  { id: 'marco-hielo', kind: 'marco', name: tr('Marco de Hielo'), rarity: 'raro', source: 'evento', c1: '#a8ecff', c2: '#1a5a9a', accent: '#ffffff', pattern: 'copos', emblem: 'copo', tagline: tr('Cristales de escarcha que no se funden.') },
  { id: 'marco-tornado', kind: 'marco', name: tr('Marco del Tornado'), rarity: 'raro', source: 'evento', c1: '#ff6a2a', c2: '#4a0a00', accent: '#ffd23f', pattern: 'espiral', emblem: 'espiral', tagline: tr('Un remolino de fuego alrededor.') },
  { id: 'marco-mano', kind: 'marco', name: tr('Marco de la Mano Celestial'), rarity: 'epico', source: 'evento', c1: '#ffd84a', c2: '#9a5a0a', accent: '#fff8d8', pattern: 'rayos', emblem: 'mano', tagline: tr('Rayos dorados de la mano que lo para todo.') },
  { id: 'marco-reloj', kind: 'marco', name: tr('Marco del Tiempo'), rarity: 'epico', source: 'evento', c1: '#c8a8ff', c2: '#2e1470', accent: '#ffffff', pattern: 'estrellas', emblem: 'reloj', tagline: tr('Las horas marcadas en el borde.') },
  { id: 'marco-tierra', kind: 'marco', name: tr('Marco de La Tierra'), rarity: 'legendario', source: 'evento', wings: true, c1: '#1e62e0', c2: '#04103a', accent: '#5ee07a', pattern: 'estrellas', emblem: 'planeta', tagline: tr('El planeta en órbita sobre tu retrato.') },
  { id: 'marco-supernova', kind: 'marco', name: tr('Marco Supernova Oscura'), rarity: 'mitico', source: 'evento', wings: true, c1: '#5a1a9a', c2: '#050010', accent: '#ff3a1a', pattern: 'nebulosa', emblem: 'ojo', tagline: tr('Alas de materia oscura y un ojo rojo. Solo en el evento, 3%.') },
  // ---- 1.93 (author): only in the clan shop, the weeks the author puts it there (systems/clans.ts CLAN_SHOP_WEEKS)
  { id: 'marco-cerezo', kind: 'marco', name: tr('Marco del Cerezo'), rarity: 'epico', source: 'clan', how: tr('Tienda del clan'), c1: '#ffb8d8', c2: '#7a1a4a', accent: '#ffffff', pattern: 'copos', emblem: 'espiral', tagline: tr('Pétalos de la colina donde juegan los clanes.') },
  { id: 'marco-fortaleza', kind: 'marco', name: tr('Marco de la Fortaleza'), rarity: 'legendario', wings: true, source: 'clan', how: tr('Tienda del clan'), c1: '#ffd56a', c2: '#1a2a6a', accent: '#ffffff', pattern: 'rejilla', emblem: 'corona', tagline: tr('El oro de las murallas, alrededor de tu icono.') },
  // ---- 2.1 (author): the season pass, Temporada 1
  { id: 'marco-dominio', kind: 'marco', name: tr('Marco del Dominio'), rarity: 'epico', source: 'pase', how: tr('Pase de la Temporada 1, nivel 60'), c1: '#0f6a72', c2: '#021a1e', accent: '#ff3a5a', pattern: 'diagonal', emblem: 'cuernos', tagline: tr('Rayos rojos alrededor del retrato, como los ojos de Zanark.') },
  { id: 'marco-cagatio', kind: 'marco', name: tr('Marco del Caga Tió'), rarity: 'raro', source: 'pase', how: tr('Pase de la Temporada 2 (fila gratuita)'), c1: '#c86a1a', c2: '#3a1a06', accent: '#ffd23f', pattern: 'copos', emblem: 'arbol', tagline: tr('Farolillos, regalos y el Tió asomado bajo el retrato.') },
  { id: 'marco-nochebuena', kind: 'marco', name: tr('Marco de Nochebuena'), rarity: 'epico', source: 'pase', how: tr('Pase de la Temporada 2 (fila gratuita)'), c1: '#c8202a', c2: '#3a0408', accent: '#ffd23f', pattern: 'copos', emblem: 'regalo', tagline: tr('Un gran lazo rojo arriba y regalos a los pies del retrato.') },
  { id: 'marco-campanas', kind: 'marco', name: tr('Marco de las Campanas'), rarity: 'legendario', source: 'pase', how: tr('Pase premium de la Temporada 2'), c1: '#ffcc2a', c2: '#4a2a00', accent: '#ffe94a', pattern: 'estrellas', emblem: 'arbol', tagline: tr('Oro, nieve y dos campanas que repican sobre el retrato.') },
  { id: 'marco-estrella', kind: 'marco', name: tr('Marco de la Estrella de invierno'), rarity: 'leyenda', source: 'pase', how: tr('Pase premium de la Temporada 2'), c1: '#3a8fd0', c2: '#0a1a3a', accent: '#bfeaff', pattern: 'copos', emblem: 'copo', tagline: tr('Hielo, cristales y una estrella alada coronando el retrato.') },
  { id: 'marco-todopoderoso', kind: 'marco', name: tr('Marco Todopoderoso'), rarity: 'legendario', source: 'pase', how: tr('Pase premium de la Temporada 1, nivel 75'), c1: '#ffcc2a', c2: '#4a2a00', accent: '#ffe94a', pattern: 'huracan', emblem: 'corona', tagline: tr('Rizos de huracán amarillos y electricidad azul por todo el borde, con una corona arriba.') }, // author's sketch: no wings, a crown on top
  // ---- 2.1 (author): the final ranking of Temporada 1
  // 2.2 Sector Quinto: each side's frame, for its members the first week their side wins (sector.ts SIDES)
  { id: 'marco-sector-quinto', kind: 'marco', name: tr('Marco del Sector Quinto'), rarity: 'legendario', source: 'sector', how: tr('Gana una semana con el Sector Quinto'), wings: true, c1: '#2a4dff', c2: '#04083a', accent: '#e8f0ff', pattern: 'rejilla', emblem: 'sector', tagline: tr('Alas blancas sobre azul: el fútbol, bajo control.') },
  { id: 'marco-resistencia', kind: 'marco', name: tr('Marco de la Resistencia'), rarity: 'legendario', source: 'sector', how: tr('Gana una semana con la Resistencia'), wings: true, c1: '#ffb020', c2: '#5a2a00', accent: '#ffe94a', pattern: 'rayos', emblem: 'resistencia', tagline: tr('Un rayo sobre el escudo: el fútbol es libre.') },
  { id: 'marco-t1-campeon', kind: 'marco', name: tr('Marco del Campeón (T1)'), rarity: 'mitico', source: 'temporada', how: tr('Top 1 del ranking de la Temporada 1'), wings: true, c1: '#ffd23f', c2: '#5a1a00', accent: '#fff6c8', pattern: 'huracan', emblem: 'corona', tagline: tr('Alas de oro y una corona: el campeón de la Temporada 1.') },
  { id: 'marco-t1-podio', kind: 'marco', name: tr('Marco del Podio (T1)'), rarity: 'legendario', source: 'temporada', how: tr('Top 3 del ranking de la Temporada 1'), wings: true, c1: '#e8ecff', c2: '#2a3060', accent: '#ffcc2a', pattern: 'estrellas', emblem: 'corona', tagline: tr('Alas de plata para el podio de la Temporada 1.') },
  // ---- (author) InaZurvivors x BlueLock: for whoever has both its footballers
  { id: 'marco-rogue', kind: 'marco', name: tr('Marco del Superviviente'), rarity: 'mitico', source: 'codigo', how: tr('Termina el evento Inazuma Rogue'), wings: true, c1: '#6aa82a', c2: '#0a1206', accent: '#ffd23f', pattern: 'rayos', emblem: 'rayo', tagline: tr('Veinticinco noches entre infectados y sigues aquí.') },
  { id: 'marco-gta', kind: 'marco', name: tr('Marco GTA VI'), rarity: 'mitico', source: 'colab', how: tr('ficha a Jason y a Lucia'), c1: '#ff4fb4', c2: '#1a0628', accent: '#ffb04a', pattern: 'rayos', emblem: 'gta', tagline: tr('El «VI» rodeando tu retrato: Jason y Lucia ya juegan en tu club.') },
  { id: 'marco-gta-vice', kind: 'marco', name: tr('Marco Vice City'), rarity: 'mitico', source: 'colab', how: tr('completa el Golpe en Leonida'), c1: '#ff4fb4', c2: '#1a0628', accent: '#ffb04a', pattern: 'rayos', emblem: 'gta', tagline: tr('Palmeras, rascacielos y el coche de la huida alrededor del retrato.') },
  { id: 'marco-bluelock', kind: 'marco', name: tr('Marco BlueLock'), rarity: 'mitico', source: 'colab', how: tr('ficha a Nagi y a Isagi'), wings: true, c1: '#1f5bff', c2: '#02061a', accent: '#5fd8ff', pattern: 'rejilla', emblem: 'bluelock', tagline: tr('Cadenas azules y alas: Nagi e Isagi ya juegan en tu club.') },
  // ---- 2.9 (author) InaZurvivors x Desafío Sendokai: the series' goal around the portrait, for whoever has the five
  { id: 'marco-sendokai', kind: 'marco', name: tr('Marco Desafío Sendokai'), rarity: 'mitico', source: 'colab', how: tr('ficha a los cinco de Desafío Sendokai'), wings: true, c1: '#ff7a1a', c2: '#3a1004', accent: '#ffd23f', pattern: 'llamas', emblem: 'sendokai', tagline: tr('La portería del Sendokai alrededor de tu retrato: los cinco Sen-Kuns ya juegan en tu club.') },
  // ---- 2.3 (author): content creators, only through the code INA303
  { id: 'marco-creador', kind: 'marco', name: tr('Marco de Creador'), rarity: 'mitico', source: 'codigo', how: tr('Código de creadores de contenido'), wings: true, c1: '#ff3a7a', c2: '#1a0430', accent: '#ffffff', pattern: 'estrellas', emblem: 'creador', tagline: tr('Un botón de play con alas: el marco de quien graba InaZurvivors.') },
  // ---- 3.3 (author): los seis marcos de festividades de la tienda del evento de Año Nuevo
  { id: 'marco-anonuevo-torii', kind: 'marco', name: tr('Marco del Torii'), rarity: 'legendario', source: 'anonuevo', how: tr('Tienda del evento de Año Nuevo'), wings: true, c1: '#1a2a8a', c2: '#06051e', accent: '#ffd23f', pattern: 'estrellas', emblem: 'fuegos', tagline: tr('Un torii rojo y ramas de cerezo alrededor de tu retrato.') },
  { id: 'marco-anonuevo-fuegos', kind: 'marco', name: tr('Marco de los Fuegos'), rarity: 'mitico', source: 'anonuevo', how: tr('Tienda del evento de Año Nuevo'), wings: true, c1: '#1a2a8a', c2: '#06051e', accent: '#ffd23f', pattern: 'estrellas', emblem: 'fuegos', tagline: tr('Cohetes de colores estallando sobre tu retrato.') },
  { id: 'marco-anonuevo-mochi', kind: 'marco', name: tr('Marco del Kagami Mochi'), rarity: 'legendario', source: 'anonuevo', how: tr('Tienda del evento de Año Nuevo'), wings: true, c1: '#1a2a8a', c2: '#06051e', accent: '#ffd23f', pattern: 'estrellas', emblem: 'fuegos', tagline: tr('Un lazo dorado, bambú y kagami mochi alrededor de tu retrato.') },
  { id: 'marco-anonuevo-puente', kind: 'marco', name: tr('Marco del Puente'), rarity: 'legendario', source: 'anonuevo', how: tr('Tienda del evento de Año Nuevo'), wings: true, c1: '#1a2a8a', c2: '#06051e', accent: '#ffd23f', pattern: 'estrellas', emblem: 'fuegos', tagline: tr('El puente rojo y sus farolillos alrededor de tu retrato.') },
  { id: 'marco-anonuevo-hielo', kind: 'marco', name: tr('Marco de Cristal'), rarity: 'legendario', source: 'anonuevo', how: tr('Tienda del evento de Año Nuevo'), wings: true, c1: '#1a2a8a', c2: '#06051e', accent: '#ffd23f', pattern: 'estrellas', emblem: 'fuegos', tagline: tr('Copos y cristales de hielo alrededor de tu retrato.') },
  { id: 'marco-anonuevo-feria', kind: 'marco', name: tr('Marco de la Feria'), rarity: 'legendario', source: 'anonuevo', how: tr('Tienda del evento de Año Nuevo'), wings: true, c1: '#1a2a8a', c2: '#06051e', accent: '#ffd23f', pattern: 'estrellas', emblem: 'fuegos', tagline: tr('Los puestos de la feria y sus farolillos alrededor de tu retrato.') },
  // ---- 1.81 (author): only through the code INA483
  { id: 'marco-inazuma', kind: 'marco', name: tr('Marco Inazuma'), rarity: 'mitico', source: 'codigo', how: tr('Código especial'), wings: true, c1: '#0fd8c8', c2: '#02141c', accent: '#ffd23f', pattern: 'rayos', emblem: 'rayo', tagline: tr('Alas de oro y rayos turquesa: solo para quien tiene el código.') },
];

/** banners and frames by id (the ids never clash) */
export const PENNANT_BY_ID = new Map([...PENNANTS, ...FRAMES].map((p) => [p.id, p]));
export const isFrame = (p: PennantDef | undefined) => p?.kind === 'marco';

/** v1.65: the limited-time event: 3 days, paid with coins, drops only its own ten banners */
export const PENNANT_EVENT = {
  id: 'estandartes-leyenda',
  name: tr('Evento: Banners y marcos de leyenda'),
  /** Madrid midnight; three days from here (the server's clock decides) */
  start: '2026-11-04T00:00:00+01:00',
  days: 3,
  cost: 1500,
  multiCost: 10000, // v1.65 (author): 1500 / 10000 (were 5000 / 50000)
  /** chance of each rarity (percent), split among its banners and frames; each Mítico (banner and frame, only here) 3% */
  odds: { comun: 47, raro: 30, epico: 12, legendario: 5, mitico: 6 } as Partial<Record<Rarity, number>>,
  /** coins back for a banner already owned */
  refund: { comun: 150, raro: 300, epico: 600, legendario: 1200, mitico: 2500 } as Partial<Record<Rarity, number>>,
};
export const EVENT_POOL = [...PENNANTS, ...FRAMES].filter((p) => p.source === 'evento');
