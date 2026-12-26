/**
 * Pixel art of the moves of the whole game (sources in tools/tec_fx): elements, giant hands, the Majins, dragons, penguins and
 * the animals that ride the ball. Only a look: damage, reach and timings stay in the arena. Every function answers false or
 * null while its sheet isn't loaded and the caller draws its old Graphics.
 */
import { areaOf } from './tecArea';
import { dribbleArt } from './tecDribble';
import { sceneOf } from './tecScene';
import Phaser from 'phaser';
import { pixelFxSet } from './pixelFx';

const LOOKS = ['emperor', 'red', 'purple', 'black', 'space', 'feral', 'r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6'] as const;
type Look = (typeof LOOKS)[number];
const DRAGONS = ['verde', 'azul', 'rojo', 'oro', 'violeta'] as const;
type Color = (typeof DRAGONS)[number];
const ELEMENTS = ['llamas', 'torbellino', 'rayos', 'hielo', 'rocas', 'raices', 'viento', 'sombras', 'orbe', 'estrella', 'explosion',
  'escudo', 'cola_fuego', 'cola_hielo', 'cola_viento', 'cola_rayo', 'cola_bosque', 'cola_tierra', 'cola_sombra', 'cola_energia'] as const; // the shield and the wake of each kind of shot
const AREAS = ['majin_ares', 'mega_manos', 'ultra_manos', 'mano_diamante', 'asura', 'red_caza', 'carnivora', 'muro_total', 'despeje_virtual', 'escudo_cuerpo', 'gran_seismo', 'gracia_hielo', 'garra_divina', 'abrazo', 'formula', 'peonza_suelo', 'anillos', 'eclipse', 'brazo_ext', 'leon', 'corona_solar', 'torre_perfecta',
  'muro', 'ola', 'garra', 'tajo', 'hacha', 'telarana', 'gravedad', 'mazo', 'agujero', 'pison', 'calor', 'bloque', 'cupula',
  'giroparada', 'velo_sir', 'shoot_eater', 'kirakira', 'kinako', 'sigma_z', 'duo_magma', 'laflamme', 'einsatz',
  'escudo_tierra', 'combustion', 'muro_antidist', 'salto_cisne', 'parada_ard', 'campo_fuerza', 'desliza_port', 'repulsion', 'capoeira', 'aguijon_par', 'muro_dimen', 'coliseo', 'superpeonza', 'vendimia', 'zona_segura', 'giro_supremo', 'cometa_def', 'circense', 'copia', 'cartas_def', 'emboscada', 'zarcillo',
  'destrozataladros', 'mano_espiritual', 'olvido', 'agujero_gusano', 'abrazo_oso', 'escudo_fuerza', 'barrera_cristal', 'cortina_aurora', 'campo_defensivo', 'zona_sagrada', 'robo_fantastico', 'zona_perimetral', 'juego_piernas', 'sorpresa', 'ozono', 'yoyo', 'flecha_viento', 'infinitas', 'punos_cohete', 'arana', 'procyon', 'sube_luz',
  'cinto', 'escaner', 'sueno', 'baile', 'foton', 'vacio', 'ballena', 'tren', 'henge', 'hierro', 'montana', 'doble', 'pilar_luz', 'calavera', 'diablo', 'surco_fuego', 'bomba', 'sandia',
  'zarpa_osa', 'voltaje', 'hojarasca', 'rompehielos', 'sigilo', 'iman', 'flores', 'ancla', 'puente', 'estrella_total', 'manos_rojas',
  'omega', 'rayo_puno', 'negativo', 'palma_tinta', 'cohete', 'cocodrilo', 'puno_arena', 'asteroca', 'broca_fuego', 'juicio', 'ecuacion', 'ptero',
  'patada', 'arco', 'tifon', 'temblor', 'volcan', 'niebla', 'fogonazo', 'carga', 'colmillos', 'manos_sombra', 'iceberg'] as const; // tecArea.ts
const DRIBBLES = ['shiny', 'ufo_mira', 'atlas_sw', 'ikaros', 'riel', 'inmersion', 'garza', 'mecha', 'potencia', 'champis', 'ruta_seda', 'ojo_huracan', 'guardia_acrobatica', 'corte_flamigero', 'sello_gigante', 'corriente', 'resplandor', 'rodillazos', 'mono', 'ignicion', 'tacon_infernal', 'salto_bomba', 'sorteo', 'polvo_azul', 'relampago_dorado', 'giro_chispas',
  'ilusion', 'polvareda', 'rafaga', 'chispas', 'topo', 'carrera_fuego', 'cruz_sur', 'chispazo', 'chicle',
  'visor', 'cortafuegos', 'taladro', 'minas', 'angel_nieve', 'sonica', 'esferas', 'patin', 'duna', 'arco_psi', 'copias', 'meteoros', 'lava', 'holograma', 'laberinto',
  'circo', 'tronco', 'mortal_luna', 'cintas', 'bumeran', 'galgo', 'rodillo', 'fugaz',
  'capote', 'elastica', 'pasos', 'dragon_sube', 'tunel', 'traslado', 'espada_rey', 'latido', 'anillo_hielo', 'geiser', 'balonazo', 'pared', 'aikido', 'canguro', 'mirada', 'acorde', 'barrena', 'chistera',
  'maldito', 'aurora', 'warp', 'luna_llena', 'abanico', 'cuchillas', 'diva', 'aro_fuego', 'vendaval', 'golpazo', 'relampago', 'armadillo', 'disco', 'senuelos'] as const; // tecDribble.ts
const SCENES = ['alius_brota', 'doble_sh', 'bola_doble_sh', 'atomico', 'bola_atomico', 'god_canon', 'bola_god_canon', 'espada_bici', 'bola_espada_bici', 'parkour', 'bola_parkour', 'yakimochi', 'bola_yakimochi', 'kazanrai', 'bola_kazanrai', 'shirousagi', 'bola_shirousagi', 'mermaid_sm', 'bola_mermaid_sm', 'carnaval', 'bola_carnaval', 'bigbang_sl', 'bola_bigbang_sl', 'glorious', 'bola_glorious', 'tenkuu', 'bola_tenkuu', 'galactica_f', 'bola_galactica_f', 'orbital_dr', 'bola_orbital_dr', 'perseo_orb', 'bola_perseo_orb', 'penguin_gd', 'bola_penguin_gd', 'dartagnan', 'bola_dartagnan', 'fenrir_g', 'bola_fenrir_g', 'azufre_ll', 'bola_azufre_ll', 'eden_g', 'bola_eden_g',
  'salto_inc', 'bola_salto_inc', 'estrella_osc', 'bola_estrella_osc', 'rotativo', 'bola_rotativo', 'bomba_acro', 'bola_acro', 'triangulo_z', 'bola_triangulo_z', 'conejo', 'bola_conejo', 'elementos', 'bola_elementos', 'catapulta', 'bola_catapulta', 'fuego_rapido', 'bola_fuego_rapido', 'golpe_catac', 'bola_golpe_catac', 'tiro_vendaval', 'bola_tiro_vendaval', 'colmillo', 'bola_colmillo', 'roca_volc', 'bola_roca_volc', 'petroleo', 'bola_petroleo', 'pentagrama', 'bola_pentagrama', 'misil_arena', 'bola_misil_arena', 'pase_cruz', 'bola_pase_cruz', 'remate_v', 'bola_remate_v', 'galactico', 'bola_galactico', 'neo_galactico', 'bola_neo_galactico', 'super_relamp', 'bola_super_relamp', 'tornado_tc', 'bola_tornado_tc', 'ventisca_triple', 'bola_ventisca_triple', 'gran_explosion', 'bola_gran_explosion', 'tormenta_tigre', 'bola_tormenta_tigre', 'bestia_trueno', 'bola_bestia_trueno', 'reaccion', 'bola_reaccion', 'amenaza', 'bola_amenaza', 'trueno_prim', 'bola_trueno_prim', 'campo_carga', 'campo_onda',
  'alba_oscura', 'bola_alba', 'mangual', 'bola_mangual', 'inocente', 'bola_inocente', 'vibora', 'bola_vibora', 'sobrenatural', 'bola_sobrenatural', 'proyectil', 'bola_proyectil', 'aguijon_letal', 'bola_aguijon_letal', 'viento_celestial', 'bola_viento_celestial', 'tormenta_triple', 'bola_tormenta_triple', 'furia_oso', 'bola_furia_oso', 'ocaso', 'bola_ocaso', 'aurora_nace', 'bola_aurora_nace', 'tornado_dd', 'bola_tornado_dd', 'combo_cosmico', 'bola_combo_cosmico', 'equipo_def', 'bola_equipo_def', 'ultimo_sigma', 'bola_ultimo_sigma', 'ultimo_dragon', 'bola_ultimo_dragon', 'kiku', 'bola_kiku', 'yoyo_cabeza', 'bola_yoyo_cabeza', 'corredor', 'bola_corredora', 'cascabel', 'bola_cascabel', 'trayectoria', 'bola_exacta', 'rapto', 'bola_rapto', 'gemelo', 'bola_gemela', 'nordica', 'bola_nordica', 'frente_frio', 'bola_frente', 'colapso', 'bola_colapso', 'ventisca_guiverno', 'bola_guiverno_hielo', 'huracan', 'bola_huracan', 'tornado_dragon', 'bola_tornado_dragon', 'ventisca_fuego', 'bola_ventisca_fuego', 'licantropo', 'bola_licantropo', 'monstruos', 'bola_monstruos', 'fragmentos', 'bola_fragmentos', 'destructor_planeta', 'bola_destructor', 'colapso_fin', 'estelar_fin', 'aro_supremo', 'pilar_fuego', 'rastro_fuego', 'bola_suprema', 'columna_fuego', 'cortina_fuego', 'muro_fuego', 'portal_pinguino', 'fenix_sombra', 'gallo_fuego', 'aguila', 'bahamut', 'bola_bahamut', 'destello', 'bola_destello', 'remolino_blanco', 'bola_remolino', 'parte_sol', 'bola_parte_sol', 'trueno_cielo', 'bola_trueno', 'gungnir', 'bola_gungnir', 'sonico', 'bola_sonica', 'canon_dragon', 'bola_dragon', 'clones', 'bola_clones', 'ping_perfecto', 'bola_perfecta', 'ping_aereo', 'bola_aerea', 'creciente', 'bola_creciente', 'lanza_real', 'bola_lanza_real', 'gaviota', 'bola_gaviota', 'limonada', 'bola_limonada', 'tormenta_estelar', 'bola_tormenta_estelar', 'centrifugo', 'bola_centrifuga', 'zigzag_veloz', 'sapo', 'ggg', 'bola_ggg', 'jauria', 'bola_jauria',
  'nova', 'bola_nova', 'canon', 'bola_canon', 'descenso', 'bola_descenso', 'alas', 'bola_sabia', 'alas_oro', 'bola_sagrada', 'nubes', 'bola_celeste', 'globo', 'bola_tierra',
  'ventisca', 'bola_ventisca', 'sol', 'bola_atomica', 'excalibur', 'bola_excalibur', 'ceniza', 'bola_ceniza', 'estrella_negra', 'ciclon', 'bola_ciclon', 'rizo', 'bola_rizo', 'luna', 'bola_luna', 'equis', 'bola_equis',
  'caos', 'bola_caos', 'cometa', 'bola_cometa', 'atomo', 'bola_bigbang', 'magnum', 'bola_magnum', 'templo', 'hora',
  'inverso', 'bola_inversa', 'astro', 'bola_astro', 'congela', 'bola_congela', 'triangulo', 'bola_letal', 'cruz', 'bola_cruz', 'tripegaso', 'pira', 'ruptura', 'bola_ruptura', 'brisa', 'torre',
  'fantasma', 'bola_fantasma', 'ganimedes', 'bola_ganimedes', 'misil', 'bola_misil', 'granada', 'bola_granada', 'cegador', 'bola_luz', 'giratorio', 'bola_giro', 'kungfu', 'bola_kungfu',
  'selva', 'bola_selva', 'fango', 'bola_fango', 'flechas', 'bola_flecha', 'cruzada', 'bola_cruzada', 'rebote', 'bola_rebote', 'bate',
  'psico', 'bola_psico', 'megaton', 'bola_megaton', 'estrellado', 'bola_estrellado', 'dinamita', 'bola_dinamita', 'oscuro', 'bola_oscura', 'rosas', 'bola_rosas', 'espiral', 'bola_espiral',
  'solar', 'bola_solar', 'brasa_total', 'bola_brasa', 'cien', 'bola_cien', 'abismo', 'bola_abismo', 'lluvia_negra', 'bola_negra', 'detonador', 'bola_detonador', 'tormenta', 'bola_tormenta', 'diamante', 'bola_diamante', 'umbrio', 'bola_umbria', 'planeta', 'bola_planeta', 'helice', 'bola_helice', 'bazuca', 'burbujas', 'bola_burbuja', 'pica', 'bola_pica', 'daruma', 'bola_daruma', 'pisa', 'engranajes', 'bola_rueda', 'habichuela', 'aguijones', 'bola_aguijon',
  'ultimo', 'bola_ultima', 'valiente', 'bola_valiente', 'dragon_crash', 'bola_crash', 'iceball', 'bola_ice', 'masivo', 'bola_masiva', 'rosa_negra', 'bola_rosa_negra', 'dino', 'cupido', 'bola_cupido', 'plasma', 'bola_plasma', 'balista', 'bola_balista', 'peces', 'bola_pez', 'oro', 'bola_oro', 'vampiro', 'bola_vampira', 'saltarina',
  'meteorico', 'bola_meteorica', 'crater', 'talon', 'bola_talon', 'terrestre', 'bola_terrestre', 'rodante', 'condor', 'bola_condor', 'espectral', 'bola_espectral', 'arco_luz', 'bola_arcoiris', 'miraje', 'tifon_azul', 'bola_tifon', 'lanza_letal', 'bola_lanza', 'paladin', 'bola_paladin', 'samba', 'bola_samba', 'gaia', 'guiverno', 'bola_guiverno', 'mandibulas', 'bola_mandibulas', 'materia', 'bola_materia', 'gladius', 'bola_gladius', 'trampolin', 'bola_trampolin', 'seguridad', 'bola_segura', 'puerta', 'cosmico', 'bola_cosmica', 'canonazo', 'eiffel', 'angelical', 'bola_angel', 'diabolico', 'bola_diablo',
  'prisma', 'bola_prisma', 'arcoiris_fin', 'maximo', 'bola_maxima',
  'tsunami', 'bola_tsunami', 'odin', 'bola_odin', 'canones', 'mariposa', 'bola_mariposa'] as const; // tecScene.ts
const REYES = ['rey_ambar', 'rey_bola', 'rey_camello', 'rey_carril', 'rey_cometa', 'rey_corona', 'rey_escudo', 'rey_esquirla', 'rey_flor', 'rey_florece', 'rey_gota', 'rey_guardia', 'rey_humo', 'rey_incensario', 'rey_miel', 'rey_nube', 'rey_ofrenda', 'rey_oriente', 'rey_paquete', 'rey_pase', 'rey_petalo', 'rey_petalos', 'rey_raiz', 'rey_regalo', 'rey_rompe', 'rey_tio', 'rey_tronco', 'rey_trono'] as const; // fxReyes.ts
const BEASTS = ['lobo', 'tigre', 'leopardo', 'pantera', 'fenix', 'fenix_oscuro', 'ave', 'tiburon', 'serpiente', 'pegaso'] as const;
export type Beast = (typeof BEASTS)[number];
const HANDS = ['mano_oro', 'mano_azul', 'mano_roja', 'mano_violeta', 'mano_naranja', 'mano_v', 'mano_v_naranja', 'mano_bi', 'mano_bi_naranja', 'mano_tri'] as const;
const MAJINS = ['majin_naranja', 'majin_azul', 'majin_violeta', 'majin_diablo'] as const;
const ALL = [...ELEMENTS, ...AREAS, ...DRIBBLES, ...SCENES, ...REYES, ...BEASTS, ...HANDS, ...MAJINS, 'majin_fuego', 'bola_fuego', 'bola_sol', 'torbellino_fuego', 'palma', 'puno', 'cuerpo_serpiente',
  ...DRAGONS.map((c) => `dragon_${c}` as const), ...DRAGONS.map((c) => `cuerpo_${c}` as const), ...LOOKS.map((l) => `ping_${l}` as const), ...LOOKS.map((l) => `pie_${l}` as const)] as const;
export type TecFxName = (typeof ALL)[number];

/** the animal a move calls, by its name */
export function beastOf(name: string): Beast | null {
  const n = name.normalize('NFC');
  if (/huargo|guiverno|ping[uü]in|penguin/i.test(n)) return null; // these have their own drawings
  if (/lobo|\bwolf/i.test(n)) return 'lobo';
  if (/leopardo|leopard/i.test(n)) return 'leopardo';
  if (/tigre|tiger/i.test(n)) return 'tigre';
  if (/pantera|panther|\ble[oó]n(?![a-zñ])|\blion\b/i.test(n)) return 'pantera';
  if (/f[eé]nix oscuro|dark ?phoenix|cuervo|crow|raven/i.test(n)) return 'fenix_oscuro';
  if (/f[eé]nix|phoenix|p[aá]jaro de fuego|fire ?bird/i.test(n)) return 'fenix';
  if (/pegaso|pegasus/i.test(n)) return 'pegaso';
  if (/c[oó]ndor|halc[oó]n|[aá]guila|eagle|falcon|hawk/i.test(n)) return 'ave';
  if (/megalodon|tibur[oó]n|shark/i.test(n)) return 'tiburon';
  if (/serpiente|serpent|snake|cobra|v[ií]bora/i.test(n)) return 'serpiente';
  return null;
}
export const isBird = (b: Beast | null) => b === 'fenix' || b === 'fenix_oscuro' || b === 'ave';

/** Mano celestial and its forms: X red with its two slashes, V with its wings of light, two and three hands; Mark's orange, Darren's blue */
export function heavenlyHand(name: string, owner: 'mark' | 'darren' | null): TecFxName {
  const n = name.toLowerCase(), mark = owner === 'mark';
  return /\bx\b/.test(n) ? 'mano_roja' : /trimano|triple/.test(n) ? 'mano_tri' : /bimano|doble|double/.test(n) ? (mark ? 'mano_bi_naranja' : 'mano_bi')
    : /\bv\b/.test(n) ? (mark ? 'mano_v_naranja' : 'mano_v') : mark ? 'mano_naranja' : owner === 'darren' ? 'mano_azul' : 'mano_oro';
}
/** ms from the cast to the push of the palm: the blow lands with it */
export const HAND_PUSH = 300, MAJIN_PUSH = 370;

/** Navidad y Reyes (fxReyes.ts): the sheets of each move */
const REYES_MOVES: [RegExp, TecFxName[]][] = [
  [/^tronco de navidad$/i, ['rey_tio', 'rey_tronco', 'rey_regalo']], [/caga, ti[oó]/i, ['rey_tio', 'rey_paquete']],
  [/^ra[ií]z escarlata$/i, ['rey_raiz', 'rey_flor']], [/^cometa de pascua$/i, ['rey_cometa', 'rey_florece', 'rey_flor', 'rey_petalo', 'rey_petalos']],
  [/^guardia de la corona$/i, ['rey_guardia', 'rey_ofrenda']], [/^cabalgata dorada$/i, ['rey_carril', 'rey_camello', 'rey_escudo']],
  [/^incensario real$/i, ['rey_incensario', 'rey_humo', 'rey_nube', 'rey_corona', 'rey_ofrenda']], [/^asistencia a contrapi[eé]$/i, ['rey_pase', 'rey_humo']],
  [/^[aá]mbar imperial$/i, ['rey_ambar', 'rey_trono', 'rey_esquirla', 'rey_rompe', 'rey_ofrenda', 'rey_bola', 'rey_oriente']], [/^ginga de baltasar$/i, ['rey_gota', 'rey_miel']],
];

/** the sheets these footballers' moves can ask for (phones: nothing else is kept in memory) */
export function tecFxFor(players: Iterable<{ name: string; techniques: readonly { name: string }[] }>): Set<TecFxName> {
  const out = new Set<TecFxName>(ELEMENTS);
  for (const p of players) {
    const mark = /^mark evans$|\+ mark$|^mark \+/i.test(p.name.trim()), darren = /^darren lachance$/i.test(p.name.trim());
    for (const { name: n } of p.techniques) {
      const b = beastOf(n);
      for (const [re, sheets] of REYES_MOVES) if (re.test(n.normalize('NFC'))) sheets.forEach((s) => out.add(s));
      if (b) out.add(b);
      const area = areaOf(n);
      if (area) out.add(area.n);
      const dri = dribbleArt(n);
      if (dri) out.add(dri.n);
      const sc = sceneOf(n);
      if (sc) { out.add(sc.charge); out.add(sc.ball); if (sc.end) out.add(sc.end); }
      if (/^himno de atenea$/i.test(n)) out.add('templo');
      if (/^fuego supremo$|maximum fire/i.test(n)) for (const s of ['aro_supremo', 'pilar_fuego', 'rastro_fuego', 'bola_suprema', 'columna_fuego'] as const) out.add(s); // fxFuego.ts
      if (/^fuego total$|grand fire/i.test(n)) { out.add('cortina_fuego'); out.add('muro_fuego'); out.add('explosion'); }
      if (/olvido|the end/i.test(n)) out.add('olvido');
      if (/^hora celestial$/i.test(n)) out.add('hora');
      if (/danza del viento|soyokaze|brisa deslizante/i.test(n)) out.add('brisa');
      if (b === 'serpiente') out.add('cuerpo_serpiente');
      if (/tormenta de fuego|bakunetsu|fire ?storm/i.test(n)) { out.add('majin_fuego'); out.add('bola_fuego'); }
      if (/llamarada|tornillo ardiente|inferno|blaze|flame/i.test(n)) out.add('bola_fuego');
      if (/tornado|torbellino|cicl[oó]n/i.test(n)) out.add('torbellino_fuego');
      if (/drag[oó]n|wyvern/i.test(n)) for (const c of DRAGONS) { out.add(`dragon_${c}`); out.add(`cuerpo_${c}`); }
      if (/mano diab[oó]lica|maou/i.test(n)) out.add('majin_diablo');
      if (/m[aá]gica|majin/i.test(n)) out.add(mark ? 'majin_naranja' : darren ? 'majin_azul' : 'majin_violeta');
      if (/mano|hand|palma|brazo|zarpazo|pu[ñn]o|fist|punch/i.test(n)) {
        out.add('palma'); out.add('puno');
        if (/celest|divin|dios|god/i.test(n)) out.add(heavenlyHand(n, mark ? 'mark' : darren ? 'darren' : null));
        if (/ultradimensi/i.test(n)) out.add('cupula'); else if (/dimensi/i.test(n)) out.add('mano_violeta');
      }
      if (/ping[uü]in|penguin/i.test(n)) {
        const looks: Look[] = /mano|hand/i.test(n) ? ['red'] : /espacial|space/i.test(n) ? ['space'] : /perfect|\bX\b/i.test(n) ? ['black']
          : /\b7\b/.test(n) ? ['r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6'] : /3/.test(n) ? ['purple'] : /1/.test(n) ? ['feral'] : ['emperor'];
        if (looks[0] === 'feral') out.add('bola_sol');
        for (const l of looks) { out.add(`ping_${l}`); out.add(`pie_${l}`); }
      }
    }
  }
  return out;
}
export const tecFx = pixelFxSet<TecFxName>('tec', ALL, () => ELEMENTS);

type S = Phaser.Scene;
type Pos = { x: number; y: number };
type Sprite = Phaser.GameObjects.Sprite;

/** the closest dragon to a colour of the engine */
export function dragonColor(c: number): Color {
  const { h, s } = Phaser.Display.Color.RGBToHSV((c >> 16) & 255, (c >> 8) & 255, c & 255) as { h: number; s: number }, d = h * 360;
  return s < 0.15 ? 'azul' : d < 24 || d > 335 ? 'rojo' : d < 65 ? 'oro' : d < 170 ? 'verde' : d < 245 ? 'azul' : 'violeta';
}
/** the Majin of a keeper's colour (violet for everyone without one) */
export const majinOf = (main?: number): TecFxName => (main === undefined ? 'majin_violeta' : dragonColor(main) === 'azul' ? 'majin_azul' : 'majin_naranja');

/** the giants stand on the pitch behind everybody, a little see-through: they never hide the boss, a rival or the team */
export const BEHIND = 2, GIANT_ALPHA = 0.86;

/**
 * Author: the drawings are not to get in the way (the screen shows some 290 px of pitch and a footballer is about 40 tall). Whatever
 * stands behind everybody (giant hands, Majins, scenes) and whatever goes round or in front of a footballer is drawn smaller and
 * never over a top size; the ball's drawing too. Only the look: reach and damage don't read these.
 */
export const BIG = 0.56, HAND = 0.76, NEAR = 0.7, BALL = 0.55;
/** (author: «un término medio») the hands and the Majins are what a keeper is about: halfway between the first size and the small one */
const isHand = (n: string) => /^(mano_|majin_|manos_|mega_manos|ultra_manos|asura|omega|infinitas|palma|abrazo|garra_divina)/.test(n);
const top = (o: Sprite, h: number, w: number) => Math.min(h / o.height, w / o.width);
/** the ball's drawing, smaller; the ones that were small already stay as they are */
export const ballSize = (scale: number) => Math.max(scale * BALL, Math.min(scale, 0.32));

/** Author (18 moves in one team): the more drawings born in the last second, the smaller the next ones (never see-through: he didn't like it) */
let born: { n: string; t: number }[] = [];
function join(scene: S, n: string) {
  const t = scene.time.now;
  born = born.filter((b) => t >= b.t && t - b.t < 1000);
  if (!born.some((b) => b.n === n && t - b.t < 30)) born.push({ n, t }); // the two halves of `around` are one drawing
}
/** 1 with up to three drawings in the last second, down to 0 with twelve */
export const room = (scene: S): number => { const t = scene.time.now; return Phaser.Math.Clamp(1 - (born.filter((b) => t >= b.t && t - b.t < 1000).length - 3) / 9, 0, 1); };
/** an effect fitted into `ms`, at its size on the pitch */
export function fit(scene: S, n: TecFxName, x: number, y: number, depth: number, scale: number, ms?: number): Sprite | null {
  const o = fitExact(scene, n, x, y, depth, scale, ms);
  if (o && isHand(n)) return o.setScale((0.88 + 0.12 * room(scene)) * Math.min(scale * HAND, top(o, 128, 156)));
  return o && o.setScale((0.65 + 0.35 * room(scene)) * (depth === BEHIND ? Math.min(scale * BIG, top(o, 94, 118)) : Math.min(scale * NEAR, top(o, 112, 140))));
}
/** the same at the very scale asked: what has to measure what it hurts or the way it runs */
export function fitExact(scene: S, n: TecFxName, x: number, y: number, depth: number, scale: number, ms?: number): Sprite | null {
  const o = tecFx.play(scene, n, x, y, depth);
  if (!o) return null;
  join(scene, n);
  if (ms && o.anims.currentAnim) o.anims.timeScale = Phaser.Math.Clamp(o.anims.currentAnim.duration / ms, 0.6, 2.4);
  return o.setScale(scale);
}

/** something that surrounds a footballer: whole behind them, and its near half (from `cut` px over the feet) again in front */
export function around(scene: S, n: TecFxName, x: number, y: number, scale: number, ms: number, cut = 0, tint?: number, follow?: { x: number; y: number }): Sprite | null {
  const back = fit(scene, n, x, y, y - 12, scale, ms);
  if (!back) return null;
  const front = fit(scene, n, x, y, y + 24, scale, ms)!, top = Math.max(0, Math.round(front.displayOriginY - cut));
  front.setCrop(0, top, front.width, front.height - top);
  if (tint !== undefined) { back.setTint(tint); front.setTint(tint); }
  if (follow) { // it goes with the footballer who lunges
    const dx = x - follow.x, dy = y - follow.y;
    const step = () => { back.setPosition(follow.x + dx, follow.y + dy).setDepth(follow.y + dy - 12); front.setPosition(back.x, back.y).setDepth(back.y + 24); };
    scene.events.on('update', step);
    back.once('destroy', () => scene.events.off('update', step));
  }
  return back;
}

/** turns a sprite drawn looking right, never upside down */
export const face = <T extends Sprite>(o: T, a: number): T => o.setRotation(a).setFlipY(Math.cos(a) < -0.01);

/** the animal rises roaring behind the shooter, looking at the goal, and leaps when the ball leaves */
export function beastCharge(scene: S, n: Beast, x: number, y: number, tx: number, lv: number, ms: number): boolean {
  const flying = isBird(n), dir = tx < x ? -1 : 1, big = (1 + lv * 0.05) * 0.6;
  const o = tecFx.play(scene, n, x, y - 10, BEHIND);
  if (!o) return false;
  if (flying) o.setAngle(-90); else if (dir < 0) o.setFlipX(true).setOrigin(1 - o.originX, o.originY);
  o.setScale(big * 0.3).setAlpha(0);
  scene.tweens.add({ targets: o, y: y - 32, scale: big, alpha: GIANT_ALPHA, duration: ms * 0.5, ease: 'Back.easeOut' });
  scene.tweens.add({ targets: o, x: x + (flying ? 0 : dir * 34), y: flying ? y - 60 : y - 18, scale: big * 1.12, alpha: 0, delay: ms * 0.86, duration: 200, ease: 'Quad.easeIn', onComplete: () => o.destroy() });
  return true;
}

/** rides the ball turned to where it flies, and bursts forward where it stops */
export function rider(scene: S, n: TecFxName, ball: Phaser.GameObjects.Image, scale: number, ahead = 0, end?: TecFxName): boolean {
  const o = tecFx.play(scene, n, ball.x, ball.y, 8902);
  if (!o) return false;
  let px = ball.x, py = ball.y, a = 0, seen = false;
  join(scene, n);
  const k = room(scene), skin = tecFx.skinOf(o);
  scale = ballSize(scale) * (0.75 + 0.25 * k); ahead *= BALL;
  o.setScale(scale).setVisible(false);
  const tick = () => {
    if (!ball.active) {
      scene.events.off('update', tick);
      if (end) tecFx.withSkin(skin, () => fitExact(scene, end, px, py, 8903, scale));
      scene.tweens.add({ targets: o, x: px + Math.cos(a) * 22, y: py + Math.sin(a) * 22, scale: scale * 1.35, alpha: 0, duration: 240, ease: 'Quad.easeOut', onComplete: () => o.destroy() });
      return;
    }
    if (Math.hypot(ball.x - px, ball.y - py) > 0.5) { a = Math.atan2(ball.y - py, ball.x - px); seen = true; }
    px = ball.x; py = ball.y;
    face(o, a).setPosition(px + Math.cos(a) * ahead, py + Math.sin(a) * ahead).setVisible(seen);
  };
  scene.events.on('update', tick);
  scene.events.once('shutdown', () => scene.events.off('update', tick));
  return true;
}

/** a long body of links behind a head, along `path(u, t)` with u 0 the tail and 1 the head */
export function chain(scene: S, headN: TecFxName, linkN: TecFxName, scale: number, ms: number, ease: string, path: (u: number, t: number) => Pos, depth = 8850): boolean {
  if (!tecFx.has(scene, linkN)) return false;
  scale *= 0.62;
  const head = tecFx.play(scene, headN, 0, 0, depth);
  if (!head) return false;
  const links = Array.from({ length: 26 }, () => tecFx.play(scene, linkN, 0, 0, depth)).filter((l): l is Sprite => !!l);
  const at = path(1, 0); // the group stands where the head is born: the culling of what is off camera looks at its position
  const c = scene.add.container(at.x, at.y, [...[...links].reverse(), head]).setDepth(depth).setAlpha(0), N = 48, gap = 12 * scale, st = { t: 0 };
  const draw = () => {
    const p = Array.from({ length: N + 1 }, (_, i) => { const q = path(1 - i / N, st.t); return { x: q.x - at.x, y: q.y - at.y }; });
    face(head, Math.atan2(p[0].y - p[2].y, p[0].x - p[2].x)).setScale(scale).setPosition(p[0].x, p[0].y);
    let left = gap * 0.6, i = 0;
    for (let k = 0; k < N && i < links.length; k++) {
      const dx = p[k + 1].x - p[k].x, dy = p[k + 1].y - p[k].y, d = Math.hypot(dx, dy) || 0.001;
      for (; left <= d && i < links.length; i++, left += gap) { // thinner towards the tail
        face(links[i], Math.atan2(-dy, -dx)).setPosition(p[k].x + dx * left / d, p[k].y + dy * left / d).setScale(scale * (0.32 + 0.68 * Math.sqrt(Math.max(0, 1 - (k + left / d) / N)))).setVisible(true);
      }
      left -= d;
    }
    for (; i < links.length; i++) links[i].setVisible(false);
  };
  draw();
  scene.tweens.add({ targets: c, alpha: 1, duration: 110 });
  scene.tweens.add({ targets: st, t: 1, duration: ms, ease, onUpdate: draw });
  scene.tweens.add({ targets: c, alpha: 0, delay: ms, duration: 220, onComplete: () => c.destroy() });
  return true;
}

/** a penguin on its feet, or diving like a torpedo (turn it with `face`). Colours of the rainbow come as numbers */
export function penguin(scene: S, look: string | number, rainbow: readonly number[], flying: boolean, x: number, y: number, depth: number): Sprite | null {
  const l = typeof look === 'number' ? (rainbow.includes(look) ? LOOKS[6 + rainbow.indexOf(look)] : null) : look === 'jet' ? 'black' : (LOOKS as readonly string[]).includes(look) ? (look as Look) : null;
  return l ? tecFx.play(scene, flying ? `ping_${l}` : `pie_${l}`, x, y, depth) : null;
}
