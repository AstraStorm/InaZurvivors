/**
 * The pixel art of what a keeper or a defender raises: walls, waves, shields, claws, blades... (sources in tools/tec_fx). Before
 * this most of those moves only drew a ring. The name of the move says which; the engine still decides reach and damage.
 */
import Phaser from 'phaser';
import { around, BEHIND, dragonColor, face, fit, GIANT_ALPHA, tecFx, type TecFxName } from './tecFx';

type S = Phaser.Scene;
/** where it stands: a giant behind everybody, all round the footballer, in front towards the rival, flat on the grass, a fist that flies, turned from the hands to the rival */
type Place = 'behind' | 'around' | 'front' | 'floor' | 'fist' | 'aim';
interface Area { n: TecFxName; at: Place; /** the move's own colour over its white light */ tint?: boolean; /** a colour that is always the same */ color?: number; /** half its width in the sheet, to fit the reach */ half: number; ms: number }
const RULES: [RegExp, Area][] = [
  // the thirteenth batch
  [/^(giroparada|gyro-blocker)$/i, { n: 'giroparada', at: 'behind', half: 74, ms: 1240 }],
  [/^(velo de sirena|mermaid's veil)$/i, { n: 'velo_sir', at: 'behind', half: 92, ms: 1320 }],
  [/^(cometiros|goal gobbler)$/i, { n: 'shoot_eater', at: 'behind', half: 90, ms: 1320 }],
  [/^(ilusi[oó]n deslumbrante|oglitteration)$/i, { n: 'kirakira', at: 'behind', half: 94, ms: 1380 }],
  [/^(grumo pegapasta|goopy gloopy goo)$/i, { n: 'kinako', at: 'around', half: 78, ms: 1240 }],
  [/^(zona sigma)$/i, { n: 'sigma_z', at: 'behind', half: 94, ms: 1280 }],
  [/^(d[uú]o magma|dual storm)$/i, { n: 'duo_magma', at: 'around', half: 80, ms: 1240 }],
  [/^(la flamme)$/i, { n: 'laflamme', at: 'behind', half: 92, ms: 1280 }],
  [/^(clave de sol|einsatz)$/i, { n: 'einsatz', at: 'around', half: 78, ms: 1280 }],
  // the twelfth batch
  [/^(escudo protector|table-turner)$/i, { n: 'escudo_tierra', at: 'behind', half: 90, ms: 1200 }],
  [/^(combusti[oó]n|burnout)$/i, { n: 'combustion', at: 'behind', half: 92, ms: 1140 }],
  [/^(muralla de escudos|safety first)$/i, { n: 'muro_antidist', at: 'behind', half: 98, ms: 1180 }],
  [/^(salto del cisne|swan dive)$/i, { n: 'salto_cisne', at: 'behind', half: 92, ms: 1140 }],
  [/^(parada ardiente|combustion catch)$/i, { n: 'parada_ard', at: 'behind', half: 92, ms: 1100 }],
  [/^(campo de fuerza|field of force)$/i, { n: 'campo_fuerza', at: 'behind', half: 92, ms: 1140 }],
  [/^(deslizamiento( de porter[ií]a)?|sliding goal)$/i, { n: 'desliza_port', at: 'behind', half: 84, ms: 1140 }],
  [/^(repulsi[oó]n|rejection)$/i, { n: 'repulsion', at: 'behind', half: 92, ms: 1100 }],
  [/^(parada de capoeira|capoeira grab)$/i, { n: 'capoeira', at: 'around', half: 76, ms: 1140 }],
  [/^(aguij[oó]n|the stinger)$/i, { n: 'aguijon_par', at: 'aim', half: 128, ms: 920 }],
  [/^(muro dimensional|temporal wall)$/i, { n: 'muro_dimen', at: 'behind', half: 92, ms: 1280 }],
  [/^(guardia del coliseo|colosseum guard)$/i, { n: 'coliseo', at: 'behind', half: 95, ms: 1240 }],
  [/^(superpeonza)$/i, { n: 'superpeonza', at: 'around', half: 80, ms: 1100 }],
  [/^(vendimia)$/i, { n: 'vendimia', at: 'around', half: 80, ms: 1140 }],
  [/^(zona de seguridad)$/i, { n: 'zona_segura', at: 'around', half: 84, ms: 1140 }],
  [/^(giro supremo|supreme spin)$/i, { n: 'giro_supremo', at: 'around', half: 84, ms: 1140 }],
  [/^(cometa)$/i, { n: 'cometa_def', at: 'around', half: 76, ms: 1060 }],
  [/^(voltereta circense|circus block)$/i, { n: 'circense', at: 'around', half: 80, ms: 1100 }],
  [/^(copia y corta|copy cut)$/i, { n: 'copia', at: 'around', half: 62, ms: 1100 }],
  [/^(coleccionista de cartas|card shark)$/i, { n: 'cartas_def', at: 'around', half: 76, ms: 1100 }],
  [/^(emboscada defensiva|no escape)$/i, { n: 'emboscada', at: 'behind', half: 98, ms: 1200 }],
  [/^(presa de zarcillo|bindweed)$/i, { n: 'zarcillo', at: 'around', half: 80, ms: 1200 }],
  // the eleventh batch
  [/^(destrozataladros|drill smasher)$/i, { n: 'destrozataladros', at: 'aim', half: 128, ms: 960 }],
  [/^(mano espiritual|soul hand)$/i, { n: 'mano_espiritual', at: 'behind', half: 86, ms: 1220 }],
  [/^(agujero de gusano|wormhole)$/i, { n: 'agujero_gusano', at: 'behind', half: 80, ms: 1200 }],
  [/^(abrazo del oso|ursa binder)$/i, { n: 'abrazo_oso', at: 'behind', half: 84, ms: 1200 }],
  // the tenth batch
  [/^(escudo de fuerza|force shield)$/i, { n: 'escudo_fuerza', at: 'behind', half: 84, ms: 1080 }],
  [/^(barrera de cristal|crystal barrier)$/i, { n: 'barrera_cristal', at: 'behind', half: 78, ms: 1140 }],
  [/^(cortina aurora|aurora curtain)$/i, { n: 'cortina_aurora', at: 'behind', half: 92, ms: 1180 }],
  [/^(campo de fuerza defensivo|shot pocket)$/i, { n: 'campo_defensivo', at: 'behind', half: 84, ms: 1140 }],
  [/^(zona sagrada|holy zone)$/i, { n: 'zona_sagrada', at: 'behind', half: 86, ms: 1180 }],
  [/^(robo fant[aá]stico|wonder trap)$/i, { n: 'robo_fantastico', at: 'aim', half: 150, ms: 860 }],
  [/^(zona perimetral|profile zone)$/i, { n: 'zona_perimetral', at: 'around', half: 88, ms: 1160 }],
  [/^(juego de piernas|footwork)$/i, { n: 'juego_piernas', at: 'aim', half: 140, ms: 900 }],
  // the ninth batch
  [/^(mano m[aá]gica \(ares\))$/i, { n: 'majin_ares', at: 'behind', half: 86, ms: 1080 }],
  [/^(mega manos m[aá]gicas|mega majin)$/i, { n: 'mega_manos', at: 'behind', half: 98, ms: 1120 }],
  [/^(ultra manos m[aá]gicas|mega majin trio)$/i, { n: 'ultra_manos', at: 'behind', half: 104, ms: 1240 }],
  [/^((mano|brazo) de diamante|diamond (hand|arm))$/i, { n: 'mano_diamante', at: 'behind', half: 62, ms: 1040 }],
  [/^(parada de asura|majin merge)$/i, { n: 'asura', at: 'behind', half: 100, ms: 1400 }],
  [/^(red de caza|hunter.s net)$/i, { n: 'red_caza', at: 'around', half: 72, ms: 1000 }],
  [/^(trampa vegetal)$/i, { n: 'carnivora', at: 'behind', half: 76, ms: 1050 }],
  [/^(escudo de fuerza total|full power shield)$/i, { n: 'muro_total', at: 'behind', half: 84, ms: 1050 }],
  [/^(despeje virtual)$/i, { n: 'despeje_virtual', at: 'behind', half: 78, ms: 1000 }],
  [/^(escudo corporal|body shield)$/i, { n: 'escudo_cuerpo', at: 'around', half: 66, ms: 960 }],
  [/^(gran se[ií]smo|mega ?quake)$/i, { n: 'gran_seismo', at: 'floor', half: 92, ms: 1050 }],
  [/^(gracia glacial)$/i, { n: 'gracia_hielo', at: 'behind', half: 84, ms: 1100 }],
  [/^(deflectores divinos)$/i, { n: 'garra_divina', at: 'behind', half: 84, ms: 1050 }],
  [/^(parada celestial)$/i, { n: 'abrazo', at: 'behind', half: 80, ms: 1100 }],
  [/^(f[oó]rmula de bloqueo)$/i, { n: 'formula', at: 'behind', half: 80, ms: 1050 }],
  [/^(entrada rodante|rolling slide)$/i, { n: 'peonza_suelo', at: 'aim', half: 122, ms: 860 }],
  [/^(anillos de artemisa|force shield)$/i, { n: 'anillos', at: 'behind', half: 84, ms: 1050 }],
  [/^(eclipse lunar|lunar eclipse)$/i, { n: 'eclipse', at: 'behind', half: 76, ms: 1080 }],
  [/^(brazo extensible|grabber arm)$/i, { n: 'brazo_ext', at: 'aim', half: 134, ms: 940 }],
  [/^(le[oó]n devorador|last lion of defen[cs]e)$/i, { n: 'leon', at: 'behind', half: 76, ms: 1000 }],
  [/^(corona din[aá]mica|sun block)$/i, { n: 'corona_solar', at: 'behind', half: 84, ms: 1080 }],
  [/^(torre perfecta|perfect tower)$/i, { n: 'torre_perfecta', at: 'behind', half: 84, ms: 1150 }],
  // the eighth batch
  [/^(sorpresa|about face)$/i, { n: 'sorpresa', at: 'behind', half: 78, ms: 1050 }],
  [/^(proyectil de ozono|ozone flayer)$/i, { n: 'ozono', at: 'aim', half: 122, ms: 900 }],
  [/^(engaño yoy[oó]|yo-?yo ball)$/i, { n: 'yoyo', at: 'aim', half: 122, ms: 1000 }],
  [/^(flecha hurac[aá]n|hurricane arrow)$/i, { n: 'flecha_viento', at: 'aim', half: 126, ms: 820 }],
  [/^(zigzag de fuego|zigzag flame)$/i, { n: 'carrera_fuego', at: 'aim', half: 130, ms: 640 }],
  [/^(robo planeta|planet shield)$/i, { n: 'cinto', at: 'behind', half: 88, ms: 1000 }],
  [/^(defensa m[uú]ltiple|parada m[uú]ltiple|clone block)$/i, { n: 'doble', at: 'around', half: 76, ms: 960 }],
  [/^(manos infinitas|mugen the hand)$/i, { n: 'infinitas', at: 'behind', half: 88, ms: 1250 }],
  [/^(mill[oó]n de manos|million hands)$/i, { n: 'manos_rojas', at: 'behind', half: 80, ms: 1000 }],
  [/^(pu[ñn]os voladores|double rocket)$/i, { n: 'punos_cohete', at: 'aim', half: 122, ms: 920 }],
  [/^(ara[ñn]a gigante|giant spider)$/i, { n: 'arana', at: 'behind', half: 86, ms: 1200 }],
  [/^(constelaci[oó]n estelar|procyon net)$/i, { n: 'procyon', at: 'behind', half: 84, ms: 1100 }],
  [/^(golpes de luz|flash upper)$/i, { n: 'sube_luz', at: 'behind', half: 74, ms: 980 }],
  [/^(tormenta de p[eé]talos|flower power)$/i, { n: 'flores', at: 'around', half: 80, ms: 1080 }],
  [/^(presa de sombras|shadow catch)$/i, { n: 'manos_sombra', at: 'around', half: 76, ms: 980 }],
  [/^(hojarasca|mistral)$/i, { n: 'hojarasca', at: 'around', half: 54, ms: 1040 }],
  [/^(torbellino|whirlwind)$/i, { n: 'tifon', at: 'around', half: 62, ms: 940 }],
  [/^(sim[uú]n|storm rider|corte de arena|rotary sander)$/i, { n: 'tifon', at: 'around', color: 0xeec27c, half: 62, ms: 940 }],
  [/^(cicl[oó]n oscuro)$/i, { n: 'tifon', at: 'around', color: 0x8a5cf0, half: 62, ms: 940 }],
  // GO, Ares, Orion and Victory Road
  [/^mirada ladrona$/i, { n: 'visor', at: 'behind', half: 86, ms: 1000 }],
  [/^(mano omega|omega hand|omega the hand)$/i, { n: 'omega', at: 'behind', half: 74, ms: 1250 }],
  [/^(rayo de pu[ñn]o|fist beam)$/i, { n: 'rayo_puno', at: 'aim', half: 120, ms: 950 }],
  [/^(recepci[oó]n negativa|negative feedback)$/i, { n: 'negativo', at: 'behind', half: 76, ms: 1000 }],
  [/^(romance de los tres reinos)$/i, { n: 'palma_tinta', at: 'behind', half: 84, ms: 1250 }],
  [/^(cohete al espacio)$/i, { n: 'cohete', at: 'behind', half: 62, ms: 1200 }],
  [/^(colmillo de cocodrilo|crocodile crunch)$/i, { n: 'cocodrilo', at: 'aim', half: 104, ms: 950 }],
  [/^(pu[ñn]o de arena|sand blaster)$/i, { n: 'puno_arena', at: 'aim', half: 122, ms: 980 }],
  [/^(estrella de roca|asterock)$/i, { n: 'asteroca', at: 'behind', half: 74, ms: 1050 }],
  [/^(barreno de fuego|fire drill)$/i, { n: 'broca_fuego', at: 'aim', half: 130, ms: 860 }],
  [/^(rayo del juicio|judge?ment ray)$/i, { n: 'juicio', at: 'around', half: 74, ms: 1100 }],
  [/^(ecuaci[oó]n defensiva|defence equation)$/i, { n: 'ecuacion', at: 'behind', half: 82, ms: 1150 }],
  [/^(ca[ií]da prehist[oó]rica|pterodactyl swoop)$/i, { n: 'ptero', at: 'behind', half: 80, ms: 1050 }],
  [/^obstrucci[oó]n el[eé]ctrica$|^bobina el[eé]ctrica$|^giro (de )?bobina$/i, { n: 'voltaje', at: 'around', half: 60, ms: 960 }],
  [/^bola de hojas$|^trampa vegetal$/i, { n: 'hojarasca', at: 'around', half: 54, ms: 1040 }],
  [/^rompehielos$/i, { n: 'rompehielos', at: 'behind', half: 74, ms: 960 }],
  [/^cortafuegos$/i, { n: 'cortafuegos', at: 'behind', half: 92, ms: 1040 }],
  [/^robo sigiloso$/i, { n: 'sigilo', at: 'aim', half: 125, ms: 760 }],
  [/^magnetismo$/i, { n: 'iman', at: 'behind', half: 62, ms: 1020 }],
  [/^tuneladora$/i, { n: 'taladro', at: 'front', half: 52, ms: 1000 }],
  [/^campo minado$/i, { n: 'minas', at: 'floor', half: 82, ms: 1080 }],
  [/^[aá]ngel de nieve$/i, { n: 'angel_nieve', at: 'behind', half: 80, ms: 1060 }],
  [/^fiesta floral$/i, { n: 'flores', at: 'around', half: 80, ms: 1080 }],
  [/^ancla de nav[ií]o$/i, { n: 'ancla', at: 'behind', half: 62, ms: 1080 }],
  [/^puente sin final$/i, { n: 'puente', at: 'behind', half: 74, ms: 1120 }],
  [/^estrella reflectante$/i, { n: 'estrella_total', at: 'behind', half: 78, ms: 1060 }],
  [/^manos liberadas$/i, { n: 'manos_rojas', at: 'behind', half: 80, ms: 960 }],
  [/^campo de contenci[oó]n$/i, { n: 'holograma', at: 'around', half: 80, ms: 1040 }],
  [/^meteor storm$/i, { n: 'meteoros', at: 'behind', half: 88, ms: 1160 }],
  [/^ultrasonidos$/i, { n: 'sonica', at: 'around', color: 0xc79cff, half: 80, ms: 960 }],
  [/^(campo torbellino|gran torbellino|trampa tornado)$/i, { n: 'tifon', at: 'around', half: 62, ms: 940 }],
  [/^parada remolino$/i, { n: 'tifon', at: 'around', color: 0x8fd8ff, half: 62, ms: 940 }],
  [/^vuelo volc[aá]nico$/i, { n: 'volcan', at: 'front', half: 62, ms: 880 }],
  // drawn after their scenes: the most used moves first
  [/^barrido defensivo$|killer slide/i, { n: 'patada', at: 'front', half: 84, ms: 560 }],
  [/^corte girato?rio$|spinning cut/i, { n: 'arco', at: 'front', half: 62, ms: 800 }],
  [/^cicl[oó]n( doble)?$|^cyclone$|^fuerza centr[ií]fuga$|^remolino polvoriento$/i, { n: 'tifon', at: 'around', half: 62, ms: 900 }],
  [/pisot[oó]n de sumo|sumo stomp|terremoto|^sismo$|se[ií]smo/i, { n: 'temblor', at: 'floor', half: 86, ms: 860 }],
  [/^corte volc[aá]nico$/i, { n: 'volcan', at: 'front', half: 62, ms: 880 }],
  [/^la niebla$|^niebla m[ií]stica$/i, { n: 'niebla', at: 'around', half: 92, ms: 1100 }],
  [/^luz cegadora$|^flash de fotones$/i, { n: 'fogonazo', at: 'behind', half: 80, ms: 860 }],
  [/^placaje extremo$|power charge|^embestida$|horn train/i, { n: 'carga', at: 'aim', half: 110, ms: 600 }],
  [/^cinto astral$|asteroid belt/i, { n: 'cinto', at: 'behind', half: 88, ms: 1000 }],
  [/esc[aá]ner|escaneo/i, { n: 'escaner', at: 'behind', half: 80, ms: 920 }],
  [/^olor embriagador$|sleeping dust|good smell/i, { n: 'sueno', at: 'around', half: 80, ms: 1050 }],
  [/^baile de llamas$|flame dance/i, { n: 'baile', at: 'around', half: 78, ms: 920 }],
  [/^choque fot[oó]nico$|photon crash/i, { n: 'foton', at: 'behind', half: 84, ms: 920 }],
  [/^golpe de vac[ií]o$|vac attack/i, { n: 'vacio', at: 'aim', half: 125, ms: 760 }],
  [/^ataque de la ballena$|whale guard/i, { n: 'ballena', at: 'behind', half: 88, ms: 1150 }],
  [/^a todo vapor$|mad express/i, { n: 'tren', at: 'behind', half: 80, ms: 940 }],
  [/^jaula de piedra$|stone prison/i, { n: 'henge', at: 'around', half: 64, ms: 1000 }],
  [/^muro de hierro$|iron wall/i, { n: 'hierro', at: 'behind', half: 80, ms: 960 }],
  [/^la monta[ñn]a$|^muralla de las monta[ñn]as$|the mountain/i, { n: 'montana', at: 'behind', half: 92, ms: 1050 }],
  [/^doppelg[aä]nger$|^defensa clon$/i, { n: 'doble', at: 'around', half: 76, ms: 940 }],
  [/^subida a los cielos$|dawnrise/i, { n: 'pilar_luz', at: 'around', half: 58, ms: 920 }],
  [/^ca[ií]da a los infiernos$|duskfall/i, { n: 'pilar_luz', at: 'around', color: 0x7a58f0, half: 58, ms: 920 }],
  [/^escudo b[aá]rbaro$|barbarian shield/i, { n: 'calavera', at: 'behind', half: 78, ms: 980 }],
  [/^corte diab[oó]lico$|diabolical cut/i, { n: 'diablo', at: 'behind', half: 74, ms: 880 }],
  [/^estela [ií]gnea$|ignited steal/i, { n: 'surco_fuego', at: 'aim', half: 130, ms: 820 }],
  [/^bomba falsa$|fake bomber/i, { n: 'bomba', at: 'front', half: 60, ms: 940 }],
  [/^bola falsa$|fake ball/i, { n: 'sandia', at: 'front', half: 62, ms: 920 }],
  [/^robo (veloz|r[aá]pido)$|quick draw/i, { n: 'rafaga', at: 'aim', half: 135, ms: 460 }],
  [/^tormenta de arena$|desert blast/i, { n: 'tifon', at: 'around', color: 0xeec27c, half: 62, ms: 900 }],
  [/^dientes de roca$/i, { n: 'colmillos', at: 'around', half: 62, ms: 920 }],
  [/^ataque (sombr[ií]o|de las sombras)$|shadow stitch/i, { n: 'manos_sombra', at: 'around', half: 76, ms: 980 }],
  [/^paisaje helado$|ice ground|land of ice/i, { n: 'iceberg', at: 'behind', half: 84, ms: 1100 }],
  [/telara[ñn]a|spider ?web|red de caza|malla letal/i, { n: 'telarana', at: 'floor', half: 84, ms: 1050 }],
  [/^gravedad|gravedad grave|gravitaci[oó]n|centro de gravedad/i, { n: 'gravedad', at: 'around', half: 74, ms: 1000 }],
  [/apisonadora|sabaki/i, { n: 'pison', at: 'front', half: 78, ms: 1050 }], // «Divine Stamp»: a giant golden foot from the sky
  [/^bloque de hielo/i, { n: 'bloque', at: 'aim', half: 92, ms: 800 }], // a blow with the fist inside a block of ice
  [/lanzallamas/i, { n: 'calor', at: 'aim', half: 120, ms: 820 }], // a gust of heat
  [/maza rocosa|aplanadora/i, { n: 'mazo', at: 'front', half: 70, ms: 1000 }],
  [/agujero (de gusano|negro|blanco)|espiral (de )?distorsi[oó]n|salto dimensional/i, { n: 'agujero', at: 'behind', half: 66, ms: 1000 }],
  [/tsunami|atlantis|coral|catarata|ola m[aá]gica/i, { n: 'ola', at: 'behind', half: 82, ms: 1050 }],
  [/^barrera de cristal/i, { n: 'hielo', at: 'around', half: 52, ms: 900 }],
  [/despeje de le[ñn]ador/i, { n: 'hacha', at: 'front', half: 60, ms: 880 }],
  [/garra|u[ñn]as|zarpazo|mandril|ataque cortante|pinzas cortantes/i, { n: 'garra', at: 'front', tint: true, half: 48, ms: 560 }],
  [/cuchilla|espada defensora|ataque afilado|corte m[aá]gico|corte diab[oó]lico|siega/i, { n: 'tajo', at: 'front', tint: true, half: 70, ms: 620 }],
  [/escudo|campo de fuerza|campo de contenci[oó]n|cortina aurora|zona (sagrada|de seguridad|perimetral|sigma)|repulsi[oó]n|la burbuja|velo de sirena|guardia del coliseo/i, { n: 'escudo', at: 'around', tint: true, half: 56, ms: 950 }],
  [/^torre (inexpugnable|perfecta)/i, { n: 'torre', at: 'behind', half: 66, ms: 1120 }], // «The Tower»: a spiral of rock, and lightning from its top
  [/muro|muralla|fortal|falange|torre (inexpugnable|perfecta)|bloque dureza|barrera de gaia|puerta del castillo|la monta[ñn]a|defensa triple/i, { n: 'muro', at: 'behind', half: 72, ms: 1050 }],
  [/^despeje|rechace de fuego|contragolpe|golpe abrasador|rompetiros|destrozataladros|cabezoner[ií]a|bombazo/i, { n: 'puno', at: 'fist', tint: true, half: 40, ms: 420 }],
  [/combusti[oó]n|parada ardiente|atajo tornado/i, { n: 'llamas', at: 'around', half: 48, ms: 800 }],
];
/** Mano ultradimensional is a hand of its own and «El Olvido» its own hole; everything else, by name */
export const areaOf = (name: string): Area | null => (/dimensi/i.test(name) && !/salto|^(muro dimensional|temporal wall)$/i.test(name) ? null : RULES.find(([r]) => r.test(name.normalize('NFC').trim()))?.[1] ?? null);

/** draws it for a reach `r` at the feet (x, y), looking at `ang`; false when its sheet is not loaded and the old drawing has to do */
/** all of them play this much slower than drawn: at 1 they were over before the eye found them */
const SLOW = 1.25;
/** ms from the cast to the blow of a block: the lunge, the contact and the damage meet there */
export const areaBeat = (a: Area): number => (a.n === 'pison' ? 340 : a.n === 'mazo' ? 240 : Phaser.Math.Clamp(a.ms * (a.at === 'behind' ? 0.34 : 0.26), 180, 360));
export function drawArea(scene: S, a: Area, x: number, y: number, r: number, ang: number, color: number, follow?: { x: number; y: number }): boolean {
  if (!tecFx.has(scene, a.n)) return false;
  const k = Phaser.Math.Clamp(r / a.half, 0.75, 1.5), left = Math.cos(ang) < 0;
  if (a.at === 'behind') return !!fit(scene, a.n, x, y + 6, BEHIND, k, a.ms * SLOW)?.setAlpha(GIANT_ALPHA);
  if (a.at === 'floor') return !!fit(scene, a.n, x, y, -9000, k, a.ms * SLOW);
  if (a.at === 'around') return !!around(scene, a.n, x, y + 6, k, a.ms * SLOW, 16, a.color ?? (a.tint ? color : undefined), follow);
  if (a.at === 'aim') { const o = fit(scene, a.n, x + Math.cos(ang) * 6, y - 16, 8804, Math.max(0.85, Math.min(1.35, k)), a.ms * SLOW); if (o) face(o, ang); return !!o; }
  if (a.at === 'front') {
    const d = a.n === 'pison' ? 50 : Math.min(26, r * 0.4), o = fit(scene, a.n, x + (left ? -d : d), y + 4, 8804, Math.min(1.25, k), a.ms * SLOW);
    if (!o) return false;
    if (left) o.setFlipX(true).setOrigin(1 - o.originX, o.originY);
    if (a.tint) o.setTint(color);
    return true;
  }
  // a great fist that meets the ball and bursts
  const o = tecFx.play(scene, a.n, x, y - 14, 8805);
  if (!o) return false;
  const to = Math.min(70, r * 0.9), ex = x + Math.cos(ang) * to, ey = y - 14 + Math.sin(ang) * to;
  face(o.setTint(color), ang).setScale(0.35);
  scene.tweens.add({ targets: o, x: ex, y: ey, scale: Math.min(1.25, k) * 0.8, duration: 170, ease: 'Cubic.easeIn', onComplete: () => {
    if (dragonColor(color) === 'rojo' || dragonColor(color) === 'oro') fit(scene, 'explosion', ex, ey + 18, BEHIND, 0.85)?.setAlpha(0.85);
    scene.tweens.add({ targets: o, alpha: 0, x: ex + Math.cos(ang) * 14, y: ey + Math.sin(ang) * 14, delay: 110, duration: 180, onComplete: () => o.destroy() });
  } });
  return true;
}
/** hands and fists with a scene of their own: the family drawing of fxTech.ts steps aside for them */
export const ownHand = (name: string): boolean => ['omega', 'rayo_puno', 'puno_arena', 'cohete', 'infinitas', 'punos_cohete', 'manos_rojas', 'brazo_ext', 'mano_espiritual'].includes(areaOf(name)?.n ?? '');
/** the giants of Ares: ms from the cast to their blow, or 0 when the move is not one of them */
export const giantBlow = (name: string): number => ({ majin_ares: 470, mega_manos: 510, ultra_manos: 690, mano_diamante: 470 } as Record<string, number>)[areaOf(name)?.n ?? ''] ?? 0;
