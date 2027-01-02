/**
 * What the PUBLIC sees: the first public version is InaZurvivors v1.0. The internal history (changelog.ts, git tags
 * v2.8…v4.x) stays for development and is never shown to players. BUILD is the internal version, kept in bug reports
 * and in Credits so a report can be traced to the code. RELEASED turns true only once a public deployment exists and
 * has been checked; until then the game says "pre-lanzamiento".
 */
import { CHANGELOG } from './changelog';
import { tr } from '../i18n/i18n';

export const BUILD = CHANGELOG[0].version;
export const RELEASED = true; // (author) 2.0: the «pre» phase is over
export const TIKTOK_URL = 'https://www.tiktok.com/@aastra.__';
/** (author) 3.76: the game's own account on X, and the Simple Icons glyph (CC0) used only as a link to it */
export const X_URL = 'https://x.com/inazurvivors';
export const X_PATH = 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z';
/** 3.0: the author's launch video */
export const TIKTOK_30_URL = 'https://www.tiktok.com/@aastra.__/video/7709273900152065302';
/** 3.0 part 2: the author's Modo Duelo video ('' until it is up: its button stays hidden) */
export const TIKTOK_DUEL_URL = '';
/** 3.8 (author): the AstralGames Launcher installer, always the newest release (a file of the public repository's Releases) */
export const PC_INSTALLER_URL = 'https://github.com/AstraStorm/InaZurvivors/releases/latest/download/AstralGames-Instalador.exe';
/** the author's other games (informative only: no payments inside InaZurvivors; support goes through KOFI_URL, an outside link) */
export const CREATOR_GAMES_URL = 'https://astrastorm.itch.io/';
/** (author) 3.2: support button on the main menu, Ko-fi page of the creator */
/** 3.4 (author): Inazuma Rogue's social links for its announcement (label + url); empty until the author gives them */
export const ROGUE_SOCIALS: { label: string; url: string }[] = [
  { label: tr('Jugar a Inazuma Rogue'), url: 'https://franmndezzzz.github.io/Inazuma-Rogue/juego/' },
  { label: 'YouTube', url: 'https://www.youtube.com/channel/UClunzXVbqu8sKtWmAeR-mZg' },
  { label: 'Twitch', url: 'https://www.twitch.tv/franmen_' },
  { label: 'TikTok', url: 'https://www.tiktok.com/@inazumaroguefg' },
];
export const KOFI_URL = 'https://ko-fi.com/astraastra85316';
/** (author) 3.3: the InaZurvivors Discord server: a button on the main menu and a banner at its top */
export const DISCORD_URL = 'https://discord.gg/jpKqqS8sNK';
/** Simple Icons "Discord" glyph (CC0), used only as a link to the game's server. */
export const DISCORD_PATH = 'M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z';
/** Simple Icons "TikTok" glyph (CC0), used only as a link to the author's profile. */
export const TIKTOK_PATH = 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z';

export interface PublicRelease {
  version: string;
  /** Fix 1.32: publication day (YYYY-MM-DD), for the news board */
  date: string;
  title: string;
  tagline: string;
  intro: string;
  /** each card says what is there; `online` cards need the online service of the build */
  features: { icon: string; title: string; text: string; online?: boolean }[];
  start: string[];
  /** 3.0: a version announced for a day and hour (ISO) stays out of the game, the news and the version stamp until then */
  from?: string;
  /** 3.42: the version's banner (path under public/), which Destin_Bot puts in its #actualizaciones post */
  image?: string;
}

/**
 * Versions announced for a day and hour (author, 4.0: «que se desbloquee todo a su fecha»). Apart from ALL_RELEASES, and with
 * `from` first, on purpose: Destin_Bot reads the big list straight from the published code without looking at `from`, and
 * would announce them on Discord at once. Once out, the next version moves the entry to the top of PAST_RELEASES.
 */
const SCHEDULED: PublicRelease[] = [
  // 4.0 (author: «publicala el 30 pero que se abra el 1 de enero a las 10», later «mañana 1 de enero a las 12 pm»): the Inazuma Rogue event (ROGUE_EVENT.opensAt)
  {
    from: '2027-01-01T12:00:00+01:00', version: '4.0', date: '2027-01-01',
    title: tr("InaZurvivors 4.0 — InaZurvivors x Inazuma Rogue"),
    tagline: tr("Se abre el 1 de enero a las 12:00 (hora de España)"),
    image: 'art/rogue/banner.webp',
    intro: tr("La colaboración con Inazuma Rogue llega con su propia historia, y podrás vincular tus cuentas de los dos juegos. El evento dura hasta el 15 de enero y sus textos están en español."),
    features: [
      { icon: '🧟', title: tr("Una historia de 25 partidas"), text: tr("Han pasado cinco meses desde el incidente del Mundial. Reúne a los supervivientes y recupera a tus cinco compañeros infectados.") },
      { icon: '🔗', title: tr("Vincula los dos juegos"), text: tr("Une una sola vez tu cuenta de InaZurvivors y la de Inazuma Rogue desde el evento. Al terminar la historia, Shaxel te esperará en Inazuma Rogue.") },
      { icon: '🐉', title: tr("Rugares, Mixi Max nuevo"), text: tr("Ryugel y Gandares en un solo delantero Mítico. Solo se consigue ganando la Cadena de InaZurvivors en Inazuma Rogue con las cuentas vinculadas.") },
    ],
    start: [],
  },
];
/** Public news, newest first. Starts at v1.0: the internal versions before it are not part of the public history. */
const PAST_RELEASES: PublicRelease[] = [
  // 4.1 (author): the new way in (ui/firstMatch.ts, systems/entryTheme.ts)
  {
    version: '4.1', date: '2027-01-02',
    title: tr("InaZurvivors 4.1 — Nueva entrada al juego"),
    tagline: tr("Del logo al campo en un momento"),
    intro: tr("Pantalla de carga, inicio y registro nuevos, y un primer partido que enseña a jugar jugando."),
    features: [
      { icon: '⚽', title: tr("Carga e inicio nuevos"), text: tr("El balón rueda hasta la portería mientras carga el juego, y al volver te recibe tu equipo corriendo con tu escudo y tus victorias.") },
      { icon: '🎓', title: tr("Primer partido guiado"), text: tr("Los clubes nuevos aprenden en un partido de poco más de un minuto en el que no se puede perder, y ganan 80 fichas y 2.000 monedas. Si ya juegas, lo tienes en «¿Cómo se juega?», sin premio.") },
      { icon: '🛡️', title: tr("Crear tu club, en 2 pasos"), text: tr("Nombre y equipo favorito, y a abrir tus 5 primeras cápsulas.") },
      { icon: '🎉', title: tr("La entrada se viste de evento"), text: tr("Ahora, de Inazuma Rogue; del 5 al 7 de enero, de Reyes. Cambia sola con cada evento.") },
    ],
    start: [],
  },
  // 4.02 (author): the clan's Camino semanal (systems/clans.ts CLAN_PATH), clans of 30 and the fixes of the day
  {
    version: '4.02', date: '2027-01-02',
    title: tr("InaZurvivors 4.02 — Los Juegos del Clan, con premio"),
    tagline: tr("Juega por tu clan y cobra cada semana"),
    intro: tr("Un camino de premios para ti, sitio para más gente en cada clan y varios ajustes."),
    features: [
      { icon: '🏆', title: tr("Camino semanal del clan"), text: tr("Juega partidas de los Juegos del Clan, una al día, y cobra por las tuyas: con 1, 10.000 monedas y 100 fichas; con 3, 30.000 monedas, 200 fichas y 2 Fichas EG; con 5, 60.000 monedas, 300 fichas, 3 Fichas EG y un Legendario o más. Se reinicia los lunes y las de esta semana ya cuentan.") },
      { icon: '👥', title: tr("Clanes de hasta 30"), text: tr("El máximo sube de 20 a 30 miembros: hay sitio otra vez en los clanes abiertos.") },
      { icon: '🎨', title: tr("Las skins de los demás"), text: tr("El ranking, los perfiles y la Sala de jugadores enseñan la skin que lleva cada uno.") },
      { icon: '💪', title: tr("Personajes del evento, más fuertes"), text: tr("Julia, Dash, Reef, Bobby, Nakata, Hatch y Blasi suben mucho y quedan a la altura de Axel, Jude y Erik, que también mejoran un poco.") },
    ],
    start: [],
  },
  // 4.01 (author): the Inazuma Rogue event goes from 25 matches to 15, and shorter (data/rogue.ts ROGUE_MATCHES, rogueMatchSec)
  {
    version: '4.01', date: '2027-01-01',
    title: tr("InaZurvivors 4.01 — Inazuma Rogue, más directo"),
    tagline: tr("Menos partidas antes de cada jefe"),
    intro: tr("La historia del evento pasa de 25 a 15 partidas, más cortas, y da los mismos premios en total."),
    features: [
      { icon: '🧟', title: tr("Dos partidas y el jefe"), text: tr("Cada capítulo tenía cuatro partidas antes del jefe y ahora tiene dos. Si ya habías empezado, conservas todo tu progreso.") },
      { icon: '⏱️', title: tr("Menos espera"), text: tr("La primera partida dura 1 minuto. Las demás, entre 1:30 y 2 minutos, o hasta cumplir un objetivo que ahora pide menos.") },
      { icon: '👹', title: tr("Los jefes, igual que antes"), text: tr("Las cinco partidas de jefe siguen durando 3 minutos más el combate.") },
    ],
    start: [],
  },
  // 3.95: the draw of the Inaz-Lotería, loaded late; the menu only shows it to whoever has a prize to collect
  {
    version: '3.95', date: '2026-12-31',
    title: tr("InaZurvivors 3.95 — Arreglos de fin de año"),
    tagline: tr("Un menú más despejado"),
    intro: tr("Pequeños ajustes antes de empezar 2027."),
    features: [
      { icon: '🎟️', title: tr("Premios de la Inaz-Lotería"), text: tr("Si tu billete tiene premio, verás «Lotería» en el menú: entra y cóbralo antes del 7 de enero. Si no lo ves, esta vez no ha habido suerte.") },
    ],
    start: [],
  },
  // 3.94 (author): the New Year event (systems/newYear.ts) and Rango Ω, both open since 31 December at 12:00
  {
    version: '3.94', date: '2026-12-31',
    title: tr("InaZurvivors 3.94 — Año Nuevo y Rango Ω"),
    tagline: tr("Despide el año en la estación de Inazuma"),
    image: 'art/anonuevo/banner-top.webp',
    intro: tr("Partido especial, tienda propia y un rango nuevo por encima del Z."),
    features: [
      { icon: '🎆', title: tr("Partido de Año Nuevo"), text: tr("Gana Monedas de Año Nuevo en la plaza de la estación hasta el 4 de enero. La tienda cierra un día después, al acabar el 5.") },
      { icon: '🎟️', title: tr("Elige a tu colaborador"), text: tr("Con los Tickets de evento eliges a un futbolista de las colaboraciones con otras series. En la tienda hay también 6 banners, 6 marcos, Piedras Alius, Fichas EG y una Moneda de Despertar.") },
      { icon: '👑', title: tr("Rango Ω"), text: tr("Por encima del Z. Recompensas ×4,5, 100 fichas la primera victoria por arena, 5 Fichas EG por mapa y ×10 de puntos en el ranking.") },
    ],
    start: [],
  },
  // 3.93 (author: «más épico, juiced y bonito»): the new show of the capsule machine (ui/gachaFx.ts, ui/gachaEntrance.ts)
  {
    version: '3.93', date: '2026-12-30',
    title: tr("InaZurvivors 3.93 — Fichajes de leyenda"),
    tagline: tr("Cada tirada es un espectáculo"),
    intro: tr("La máquina de fichajes tiene animaciones y sonidos nuevos. Las probabilidades no cambian."),
    features: [
      { icon: '🔮', title: tr("La cápsula, protagonista"), text: tr("Sale de la máquina, bota y se carga antes de abrirse. Algunas esconden su rareza y van cambiando de color hasta enseñarla. En la ×10 caen las diez, una tras otra, y siempre termina con el resumen.") },
      { icon: '👑', title: tr("Entradas a la altura"), text: tr("Los Legendarios, los Míticos y las Leyendas tienen cada uno su propia entrada, más espectacular cuanto mayor es la rareza.") },
    ],
    start: [],
  },
  // 3.92: fixes from the Discord reports (shop renewal, zoom)
  {
    version: '3.92', date: '2026-12-29',
    title: tr("InaZurvivors 3.92 — Arreglos en la Tienda y la cámara"),
    tagline: tr("Renovar la Tienda ya no pierde ofertas"),
    intro: tr("Pequeños arreglos a partir de vuestros reportes."),
    features: [
      { icon: '🛒', title: tr("Destacados se renueva bien"), text: tr("Al renovar después de comprar podían desaparecer la oferta de tu equipo o un destacado. Ahora cada oferta conserva su hueco, y el botón «Renovar» sale también en Destacados: cambia las dos secciones por el mismo precio.") },
      { icon: '🔍', title: tr("Zoom bajo control"), text: tr("En el móvil, las pantallas de carga ya no se amplían con los dedos. Y la cámara no se queda demasiado cerca si un jefe cambia de fase durante una definitiva.") },
    ],
    start: [],
  },
  // 3.91 (author): «Trae a un amigo» (systems/referral.ts), invitations in one tap, skins by rotation, touch stick
  {
    version: '3.91', date: '2026-12-29',
    title: tr("InaZurvivors 3.91 — Trae a un amigo"),
    tagline: tr("Invita a alguien y ganáis los dos"),
    intro: tr("Tu enlace tiene premio, y jugar con un amigo ya no necesita códigos."),
    features: [
      { icon: '🎁', title: tr("Premio para los dos"), text: tr("Pasa tu enlace desde «Amigos». Cuando tu amigo gane 2 arenas, los dos recibís 50.000 monedas y 3 Fichas EG, y él, además, 500 fichas. Puedes traer hasta a 10, con premios extra al 3.º, al 5.º y al 10.º.") },
      { icon: '🤝', title: tr("Invita de un toque"), text: tr("El botón «Invitar» de tu lista de amigos crea la sala del cooperativo y le avisa.") },
      { icon: '👕', title: tr("Las skins van por rotación"), text: tr("Las 79 de la tienda se pueden comprar hasta el 28 de enero a las 12:00. Las que compres son tuyas para siempre.") },
      { icon: '🕹️', title: tr("Joystick táctil arreglado"), text: tr("Un segundo dedo ya no le quita el control al pulgar, y el capitán no sigue andando solo. Añadir amigos tampoco distingue ya mayúsculas de minúsculas.") },
    ],
    start: [],
  },
  // 3.9 (author): the Tienda de skins (systems/skins.ts, ui/skinShop.ts)
  {
    version: '3.9', date: '2026-12-28',
    title: tr("InaZurvivors 3.9 — Tienda de skins"),
    tagline: tr("Dale otro aspecto a tus futbolistas"),
    image: 'art/tienda/skins-banner.webp',
    intro: tr("Abre el probador: 79 skins para empezar, que se ven en el retrato y en el campo."),
    features: [
      { icon: '👕', title: tr("63 trajes nuevos"), text: tr("Mark Evans Adulto, Victor Blade, Xavier Foster y Aiden Froste estrenan skins legendarias, míticas y de leyenda, con retrato y cuerpo propios. Algunas se mueven en Mi Equipo. Y hay 16 recoloreadas para otros futbolistas. Solo cambian el aspecto: ni estadísticas ni técnicas.") },
      { icon: '🎟️', title: tr("Tickets de skin"), text: tr("Un ticket cuesta 100.000 monedas en la misma tienda. Precios en tickets: común 1, rara 2, épica 3, legendaria 5, mítica 8 y leyenda 12.") },
      { icon: '🎆', title: tr("Fuegos de Año Nuevo"), text: tr("El 31 de diciembre y el 1 de enero, el fondo del menú se llena de fuegos artificiales.") },
      { icon: '🪞', title: tr("Pruébalas antes"), text: tr("Míralas en el escenario junto al aspecto original y ponlas o quítalas cuando quieras, también desde la ficha del futbolista.") },
    ],
    start: [],
  },
  // 3.82 (author): small boosts for ten weak captains, only in the arenas (systems/arenaTune.ts)
  {
    version: '3.82', date: '2026-12-28',
    title: tr("InaZurvivors 3.82 — Refuerzos en las arenas"),
    tagline: tr("Diez futbolistas hacen algo más de daño"),
    intro: tr("Eran los que peor rendían como capitanes. En los duelos no cambia nada."),
    features: [
      { icon: '💪', title: tr("Un 10 % más de daño"), text: tr("Seishiro Nagi, Zak, Gazelle Cascanueces Real, Jude Sharp y Zanark Avalonic.") },
      { icon: '⚽', title: tr("Un 7 % más de daño"), text: tr("Yoichi Isagi, Tezcat, Sol Daystar y Claude Beacons.") },
      { icon: '✨', title: tr("Un 5 % más de daño"), text: tr("Cronus Fourseasons.") },
    ],
    start: [],
  },
  // 3.81 (author): the rainbow ring of the Mixi Max (game/mixiAura.ts), and the Alius' ring back
  {
    version: '3.81', date: '2026-12-27',
    title: tr("InaZurvivors 3.81 — Aura arcoíris"),
    tagline: tr("Los Mixi Max brillan con todos los colores"),
    intro: tr("Un detalle nuevo en el campo y un arreglo para los Alius."),
    features: [
      { icon: '🌈', title: tr("Aura arcoíris"), text: tr("Todos los futbolistas Mixi Max llevan un anillo de colores a los pies durante la partida. Solo cambia el dibujo.") },
      { icon: '💜', title: tr("El aura morada de los Alius"), text: tr("Su anillo desaparecía al empezar la partida: ahora se ve hasta el final.") },
    ],
    start: [],
  },
  // 3.8 (author: «lo podemos subir al juego»): the Windows launcher, downloaded from the menu
  {
    version: '3.8', date: '2026-12-27',
    title: tr("InaZurvivors 3.8 — InaZurvivors para PC"),
    tagline: tr("El juego estrena launcher para Windows, con instalador propio"),
    image: 'art/v38/banner.webp',
    intro: tr("Descarga el AstralGames Launcher, entra con Google y sigue con tu club de siempre."),
    features: [
      { icon: '🖥️', title: tr("InaZurvivors en tu PC"), text: tr("En su propia ventana y a pantalla completa, con su icono en el escritorio. El launcher se actualiza solo.") },
      { icon: '☁️', title: tr("Tu misma cuenta"), text: tr("Entra con Google y tendrás el mismo club que en el navegador y el móvil. Si juegas como invitado, entra antes con Google en el navegador para llevarte tu progreso.") },
      { icon: '🎮', title: tr("Más juegos de AstraStorm"), text: tr("World Sim, Eclipsia, La Abadía del Ramen y más se instalan y se abren desde el mismo launcher.") },
    ],
    start: [tr("En un ordenador con Windows, pulsa «PC» arriba en el menú."), tr("Si Windows avisa de «editor desconocido», pulsa «Más información» y «Ejecutar de todas formas».")],
  },
  // 3.76 (author): the card frames of the collaborations (ui/collabCards.ts)
  {
    version: '3.76', date: '2026-12-26',
    title: tr("InaZurvivors 3.76 — Cartas de otros mundos"),
    tagline: tr("Los futbolistas de las colaboraciones estrenan carta con el marco de su historia"),
    intro: tr("Vienen de otro mundo, y ahora se nota nada más ver su carta en Mi Equipo."),
    features: [
      { icon: '🃏', title: tr("Cinco colaboraciones, cinco cartas"), text: tr("Attack on Titan, Nanatsu no Taizai, Blue Lock, Sendokai y GTA VI: cada una con su marco, su emblema y su fondo.") },
      { icon: '⭐', title: tr("También en las plazas del equipo"), text: tr("La rareza, las estrellas y las estadísticas se ven igual que siempre: solo cambia el marco.") },
    ],
    start: [],
  },
  // 3.75 (author): the Alius version of each Alius footballer's best known move (game/aliusTec.ts)
  {
    version: '3.75', date: '2026-12-26',
    title: tr("InaZurvivors 3.75 — Técnicas Alius"),
    tagline: tr("Cada futbolista Alius estrena su técnica más representativa, corrompida por la Piedra"),
    intro: tr("La Piedra Alius ya no solo cambia a los futbolistas: también cambia cómo se ve su mejor técnica."),
    features: [
      { icon: '💜', title: tr("28 técnicas en versión Alius"), text: tr("Una por futbolista Alius: sombras violetas, luces de su propio color y fragmentos de la Piedra que brotan del suelo. Byron, por ejemplo, abre unas alas negras.") },
      { icon: '🎨', title: tr("Solo cambia el dibujo"), text: tr("El daño y el alcance son los mismos, y los futbolistas originales conservan su técnica de siempre.") },
    ],
    start: [],
  },
  // 3.74 (author): the thirteenth batch of drawings, after their scenes (tecScene, tecArea, tecDribble)
  {
    version: '3.74', date: '2026-12-26',
    title: tr("InaZurvivors 3.74 — Como en el anime"),
    tagline: tr("Seis combinadas y 28 técnicas más con dibujo nuevo"),
    intro: tr("Otra tanda de técnicas en pixel art, dibujadas a partir de su escena original."),
    features: [
      { icon: '🤝', title: tr("Seis combinadas redibujadas"), text: tr("Orbe de Perseo, Pingüinos de luz y sombra, Uno para todos, Gran lobo, Lluvia de azufre y Grito del Edén.") },
      { icon: '🎨', title: tr("28 técnicas más"), text: tr("Tiros, paradas, defensas y regates con su propio dibujo, robots incluidos. El daño y el alcance no cambian.") },
      { icon: '🎁', title: tr("Regalos de Año Nuevo"), text: tr("Siguen abiertos hasta la noche del 1 de enero: entra y recoge los que te falten.") },
    ],
    start: [],
  },
  // 3.73 (author): three batches of drawings (tecScene, tecArea, tecDribble), the shop's banners and frames, New Year gifts (anoNuevoLogin.ts)
  {
    version: '3.73', date: '2026-12-26',
    title: tr("InaZurvivors 3.73 — Feliz 2027"),
    tagline: tr("Regalos de Año Nuevo, más de cien técnicas redibujadas y tienda renovada"),
    intro: tr("Despide el año con un regalo al día, muchas técnicas con su propio dibujo, cuatro combinadas nuevas y banners y marcos para estrenar."),
    features: [
      { icon: '🎁', title: tr("Regalos de Año Nuevo"), text: tr("Siete regalos, uno más cada día hasta el 1 de enero. Si te saltas un día no lo pierdes: te espera hasta que acabe el evento. Los dos últimos traen el Banner 2027 y el Marco 2027.") },
      { icon: '🎨', title: tr("Más de cien técnicas redibujadas"), text: tr("Tiros, paradas, defensas, regates y combinadas estrenan dibujo en pixel art, y Tormenta estelar ya es la de Ozrock. El daño y el alcance no cambian.") },
      { icon: '🤝', title: tr("Cuatro combinadas nuevas"), text: tr("Colapso del Cielo y la Tierra, Ventisca guiverno, Alba oscura y Mangual letal.") },
      { icon: '🖼️', title: tr("Diez banners y diez marcos nuevos"), text: tr("Selva, golosinas, arcade, desierto, aurora, dragón, samurái, arrecife, paraíso y galaxia. Los que ya había, y los del clan, también están redibujados.") },
      { icon: '🔥', title: tr("Racha del Pase semanal"), text: tr("Mejores premios y fichas extra por entrar varios días seguidos: hasta 50 más al día.") },
    ],
    start: [],
  },
  // 3.72 (author): no see-through when many moves meet, and the drawings along a dash keep their height (tecDribble.ts PATH_H)
  {
    version: '3.72', date: '2026-12-26',
    title: tr("InaZurvivors 3.72 — Técnicas nítidas"),
    tagline: tr("Sin transparencias y con la Corriente negra a su tamaño"),
    intro: tr("Varios ajustes en los dibujos de las técnicas. El daño y el alcance no cambian."),
    features: [
      { icon: '✨', title: tr("Sin transparencias"), text: tr("Las técnicas ya no se vuelven transparentes cuando salen muchas a la vez.") },
      { icon: '🧤', title: tr("Manos a medio camino"), text: tr("Las manos y los gigantes de los porteros vuelven a crecer un poco: ni enormes ni diminutos.") },
      { icon: '🌊', title: tr("Corriente negra"), text: tr("La ola mide siempre lo mismo de alto, esté cerca o lejos el rival. También en otros regates con recorrido.") },
    ],
    start: [],
  },
  // 3.71 (author: «no veo casi nada»): the drawings of the moves smaller, and thinner when many meet (tecFx.ts room)
  {
    version: '3.71', date: '2026-12-26',
    title: tr("InaZurvivors 3.71 — Técnicas más pequeñas"),
    tagline: tr("Ahora se ve el campo, también con muchas técnicas a la vez"),
    intro: tr("Los dibujos nuevos eran demasiado grandes y tapaban la partida. Los hemos reducido sin tocar el daño ni el alcance."),
    features: [
      { icon: '📏', title: tr("Todo a su tamaño"), text: tr("Manos, gigantes, animales y balones ocupan cerca de la mitad que antes.") },
      { icon: '👀', title: tr("Muchas técnicas a la vez"), text: tr("Cuantas más coinciden en pantalla, más pequeñas y transparentes se dibujan.") },
      { icon: '💥', title: tr("Menos fogonazos"), text: tr("Los destellos blancos de los impactos son más pequeños y suaves.") },
    ],
    start: [],
  },
  // 3.7 (author: «súbelo como siempre»): the techniques in pixel art (tecFx.ts), Mark Evans de Ares and six combined ones
  {
    version: '3.7', date: '2026-12-26',
    title: tr("InaZurvivors 3.7 — Supertécnicas en pixel art"),
    tagline: tr("Cientos de técnicas redibujadas y Mark Evans de Ares"),
    intro: tr("Las supertécnicas estrenan dibujos en pixel art, hechos a partir de sus escenas: tiros, paradas, defensas y regates. Además llegan Mark Evans de Ares y seis técnicas combinadas."),
    features: [
      { icon: '🎨', title: tr("Técnicas redibujadas"), text: tr("Gigantes, animales, dragones, manos celestiales y muchas más, con su propia animación. El daño y el alcance no cambian.") },
      { icon: '🧤', title: tr("Mark Evans de Ares"), text: tr("Legendario en el banner de Ares, con Mano mágica, Mega Manos Mágicas, Mano de Diamante y Mejor garantía.") },
      { icon: '🤝', title: tr("Seis técnicas combinadas"), text: tr("Parada de Asura, Ultra Manos Mágicas, Aire en Cadena GGG, Pingüino emperador n.º 2 + Tiburón, Torre perfecta y Fénix oscuro.") },
      { icon: '💥', title: tr("El golpe, con el dibujo"), text: tr("En las defensas y los regates, el jugador embiste a la vez que su técnica alcanza al rival.") },
    ],
    start: [],
  },
  // 3.62 (player report): gifts lost when choosing between the local and the cloud copy (app.ts giftsSync, recover_gifts)
  {
    version: '3.62', date: '2026-12-24',
    title: tr("InaZurvivors 3.62 — Regalos y guardado en la nube"),
    tagline: tr("Los regalos ya no se pierden al sincronizar"),
    intro: tr("Si el juego te pedía elegir entre tu progreso y el de la nube, un regalo recién recibido podía perderse con la copia que no elegías. Ya está arreglado, y los regalos perdidos se recuperan solos."),
    features: [
      { icon: '🎁', title: tr("Regalos recuperados"), text: tr("Si perdiste un regalo o un código al elegir copia, lo recibirás al abrir el juego con tu cuenta, sin hacer nada.") },
      { icon: '☁️', title: tr("Primero eliges, luego llegan"), text: tr("Los regalos esperan a que elijas con qué progreso jugar.") },
      { icon: '✅', title: tr("Menos preguntas"), text: tr("Si tu último guardado llegó a la nube pero la respuesta se cortó, el juego lo reconoce y ya no te pide elegir.") },
    ],
    start: [],
  },
  // 3.61 (author): a right click while moving left the key held and the captain walking alone (game/controls.ts)
  {
    version: '3.61', date: '2026-12-24',
    title: tr("InaZurvivors 3.61 — Arreglo del clic derecho"),
    tagline: tr("El capitán ya no se queda andando solo"),
    intro: tr("Si pulsabas el clic derecho sin querer mientras te movías con el teclado, el capitán seguía andando solo en esa dirección. Ya está arreglado."),
    features: [
      { icon: '🖱️', title: tr("Clic derecho en partida"), text: tr("Durante la partida ya no abre el menú del navegador, así que no te corta el movimiento.") },
      { icon: '⌨️', title: tr("Teclas atascadas"), text: tr("Si el menú del navegador se abre en otra pantalla, el juego suelta todas las teclas: nada se queda pulsado.") },
    ],
    start: [],
  },
  // 3.6 (author: «añade en la tienda cosas que se puedan comprar con las monedas y darles más usos»; aura de los Alius)
  {
    version: '3.6', date: '2026-12-23',
    title: tr("InaZurvivors 3.6 — Más usos para tus monedas"),
    tagline: tr("Intercambio, mejoras para la partida y ofertas renovables en la Tienda"),
    image: 'art/v36/banner.webp',
    intro: tr("La Tienda estrena mostrador: cambia monedas por fichas cada semana, prepara mejoras para tu próxima partida y renueva los futbolistas del día. Y los Alius ahora brillan con un aura morada oscura que sigue su silueta."),
    features: [
      { icon: '🔁', title: tr("Intercambio de monedas"), text: tr("Cada semana: 10 Fichas de Fichaje, 3 fichas de entrenamiento y 1 Ficha EG a cambio de monedas, con unas pocas compras de cada una. Se renueva el lunes.") },
      { icon: '🎒', title: tr("Para tu próxima partida"), text: tr("Revivir de reserva, Cofre de técnica inicial y Amuleto de la fortuna (+50 % de monedas). Guarda hasta 5 de cada; se gasta uno de cada al empezar una partida normal y puedes pausarlos.") },
      { icon: '↻', title: tr("Renovar ofertas del día"), text: tr("¿No te convencen los futbolistas del día? Renuévalos hasta 3 veces al día. Lo que ya compraste se queda.") },
      { icon: '💜', title: tr("Aura de los Alius"), text: tr("Los futbolistas Alius llevan un borde morado oscuro pegado a su silueta en el campo.") },
    ],
    start: [tr("Abre la Tienda desde el menú: el mostrador nuevo está entre los marcos y los destacados.")],
  },
  // 3.5 (author: «sube lo del launcher ya … como 3.5 y haz un banner por la ocasión»): the game installs as an app
  {
    version: '3.5', date: '2026-12-23',
    title: tr("InaZurvivors 3.5 — ¡Instala el juego!"),
    tagline: tr("Con su propio icono, en PC y en el móvil"),
    image: 'art/v35/banner.webp',
    intro: tr("InaZurvivors ya se puede instalar como una app: su icono en el escritorio o en la pantalla de inicio y su propia ventana, sin la barra del navegador. Es el mismo juego y la misma partida: no hay nada aparte que descargar y se actualiza solo."),
    features: [
      { icon: '💻', title: tr("Instálalo en el PC"), text: tr("En Chrome o Edge, pulsa «Instalar» arriba en el menú, junto a Noticias. También está en Ajustes → Instalar el juego.") },
      { icon: '📱', title: tr("Y en el móvil"), text: tr("En Android, el mismo botón «Instalar». En iPhone y iPad: botón Compartir de Safari y «Añadir a pantalla de inicio».") },
      { icon: '🔔', title: tr("Aviso de actualizaciones"), text: tr("Si sale una versión nueva mientras juegas, te avisa arriba. En partida te deja acabarla: el juego nunca se recarga solo.") },
    ],
    start: [tr("Pulsa «Instalar» arriba en el menú o toca el banner de la 3.5 en el carrusel.")],
  },
  // 3.42 (author: «gracias por los 300 jugadores y más de 400 cuentas … 5 multis gratis del victory road, 5 piedras alius, 5 fichas EG y 10k monedas de evento»)
  {
    version: '3.42', date: '2026-12-22',
    title: tr("InaZurvivors 3.42 — ¡Gracias por los 300 jugadores!"),
    tagline: tr("Más de 400 cuentas: un regalo para todos"),
    image: 'art/gracias300/banner.webp',
    intro: tr("Ya sois más de 300 jugadores y más de 400 cuentas. Para celebrarlo, toca el banner del menú y recoge tu regalo: una vez por cuenta, hasta el 1 de febrero."),
    features: [
      { icon: '🎁', title: tr("El regalo"), text: tr("5 ×10 gratis de Victory Road, 5 Piedras Alius, 5 Fichas EG y 10.000 fichas de evento.") },
      { icon: '🎰', title: tr("×10 gratis de Victory Road"), text: tr("En la máquina de Victory Road aparece el botón «×10 GRATIS» hasta que gastes las cinco.") },
      { icon: '🛠️', title: tr("Máquinas de Inazuma Eleven 1, 2 y 3"), text: tr("Arreglado: en los idiomas que no eran el español, Fútbol Frontier, Invasión Alius y Mundial FFI salían vacías y no se podía tirar.") },
    ],
    start: [tr("En el menú, toca el primer banner del carrusel: «¡Gracias por los 300 jugadores y más de 400 cuentas!».")],
  },
  // 3.41 (author: «en españa mañana es la loteria nacional ... los que canjeen el codigo "LOTERIA" reciben un ticket»)
  {
    version: '3.41', date: '2026-12-21',
    title: tr("InaZurvivors 3.41 — Inaz-Lotería"),
    tagline: tr("Un billete gratis que juega con el Sorteo de Navidad"),
    image: 'art/loteria/panel.webp',
    intro: tr("Canjea el código LOTERIA hoy o mañana y recibe un billete de la Inaz-Lotería con un número al azar del 00000 al 99999. Juega con el Sorteo de Navidad de la Lotería Nacional del 22 de diciembre."),
    features: [
      { icon: '🎟️', title: tr("Tu billete"), text: tr("Uno por cuenta; el número lo elige el servidor. Míralo cuando quieras en el menú, en «Lotería», junto al Bingo.") },
      { icon: '🏆', title: tr("Premios"), text: tr("El Gordo: 5.000 fichas, 3.000.000 de monedas, 30 Fichas EG y 25 Piedras Alius. También hay segundo, tercero, cuartos y quintos premios, las dos últimas cifras del Gordo y el reintegro.") },
      { icon: '📺', title: tr("Con el sorteo de verdad"), text: tr("Cuando salgan los números premiados del Sorteo de Navidad, abre tu billete para ver si te ha tocado y cobrar el premio.") },
    ],
    start: [tr("En el menú, pulsa «Códigos» y escribe LOTERIA, o pulsa «Lotería», junto al Bingo.")],
  },
  // (author: «el gacha sale mañana a las 12h ... el banner del carrusel ya saldrá para verlo y salta a la noticia de inazurvivors 3.4»)
  {
    version: '3.4', date: '2026-12-21',
    title: tr("InaZurvivors 3.4 — Victory Road"),
    tagline: tr("Diez futbolistas de Victory Road, el 22 de diciembre a las 12:00"),
    image: 'art/vr/banner.webp',
    intro: tr("El 22 de diciembre a las 12:00 abre la máquina de Victory Road con diez futbolistas nuevos, cada uno con sus supertécnicas de Victory Road. Hasta entonces todavía no se pueden fichar."),
    features: [
      { icon: '🌟', title: tr("Diez futbolistas nuevos"), text: tr("Destin, Victorio, Briar, Raika, Alix, Nikas, Cedric, Harper, Thierry Reyes y Mark Evans Mayor. Hay Leyendas, Míticos y Legendarios.") },
      { icon: '🎰', title: tr("Máquina Victory Road"), text: tr("Abre el 22 de diciembre a las 12:00 en Fichajes, con fichas normales.") },
      { icon: '👻', title: tr("Dos Espíritus Guerreros nuevos"), text: tr("Niké, de Harper, y el Animador, de Cedric, cada uno con su definitiva propia.") },
      { icon: '⚡', title: tr("Trueno de primavera"), text: tr("La técnica combinada de Briar y Raika.") },
      { icon: '📋', title: tr("Destin, entrenador"), text: tr("Destin Billows también sale en la máquina como entrenador.") },
      { icon: '🦸', title: tr("InaZurvivors x My Hero Academia"), text: tr("La colaboración con My Hero Academia llega muy pronto.") },
      { icon: '🧟', title: tr("InaZurvivors x Inazuma Rogue"), text: tr("Colaboración con Inazuma Rogue el 1 de enero (fecha provisional).") },
    ],
    start: [tr("El 22 de diciembre a las 12:00, entra en Fichajes y elige la máquina Victory Road.")],
  },
  // (author: «en el release solo debe salir la 3.3 con lo del discord y ya, nada más»)
  {
    version: '3.3', date: '2026-12-20',
    title: tr("InaZurvivors 3.3 — Únete al Discord"),
    tagline: tr("InaZurvivors ya tiene servidor de Discord"),
    intro: tr("Abrimos el Discord de InaZurvivors: entra para enterarte antes que nadie de las novedades, proponer ideas, avisar de bugs y jugar con la comunidad."),
    features: [
      { icon: '💬', title: tr("Servidor de Discord"), text: tr("Botón «Discord» en la barra del menú y un aviso arriba para unirte con un toque.") },
    ],
    start: [tr("Pulsa «Discord» en el menú y únete al servidor.")],
  },
  // (author: «añade un anuncio nuevo de la nueva versión con las cartas nuevas y lo del clan»)
  {
    version: '3.2', date: '2026-12-17',
    title: tr("InaZurvivors 3.2 — Duelo navideño y clanes"),
    tagline: tr("15 cartas nuevas en el Modo Duelo y un clan con mejoras"),
    intro: tr("Llegan 15 futbolistas al Modo Duelo, entre ellos 7 de Navidad y Reyes, y el clan estrena mejoras y una tienda mucho más grande."),
    features: [
      { icon: '🎄', title: tr("Bonus de Navidad hasta el 24"), text: tr("×2 Piedras Alius, ×1,5 monedas, ×1,25 fichas de evento y ×1,5 de experiencia del pase hasta el 24 de diciembre incluido.") },
      { icon: '❄️', title: tr("Noah Froste en Road to FF"), text: tr("El hijo de Shawn, Leyenda de Aire con Chione, Ventisca del Ocaso y Pupilas de Escarcha: completa Máxima 3 veces para ficharlo.") },
      { icon: '🃏', title: tr("15 futbolistas nuevos en el Modo Duelo"), text: tr("Shawn Reno, Gazelle Cascanueces, Shadow Robanavidades, Kevin Dragón de Canela, Tom Tió, Xavier Flor de Nochebuena y Caleb Gaspar, más Endou Mamoru, Archer Hawkins, Sael, Destra, Astaroth, Janus, Yurika y Dvalin.") },
      { icon: '❄️', title: tr("Técnicas con sus efectos"), text: tr("Cada carta hace lo que su supertécnica en el campo: el Vals de cristal congela, el Aliento de canela quema, la Raíz escarlata aturde y ¡Caga, Tió! te deja una carta de regalo.") },
      { icon: '📊', title: tr("Tier list al día"), text: tr("Los 67 futbolistas del modo, equilibrados y ordenados de mejor a peor.") },
      { icon: '🛡️', title: tr("Mejoras del clan"), text: tr("Botín, Suerte, Almacén y Premio: más objetos y mejores, más existencias en la tienda y más monedas en los Juegos del Clan. Se compran con objetos del clan y son tuyas.") },
      { icon: '🏪', title: tr("Tienda del clan ampliada"), text: tr("Piedras Alius (caras), Moneda de Despertar, fichas de entrenamiento, más monedas y fichas, cambio de objetos, un futbolista Leyenda y el Banderín y el Marco de la Fortaleza.") },
      { icon: '🤖', title: tr("Duelo contra la CPU más justo"), text: tr("En Fácil el rival llega sin entrenador, más débil y falla más; en Normal, un poco más débil. Y el modo historia ya no se queda sin actualizar.") },
    ],
    start: [tr("Abre el Modo Duelo y prueba a los nuevos en tu equipo."), tr("Entra en tu clan y mira la pestaña Mejoras.")],
  },
  // (author: «prepáralo para que salga el anuncio y así el 12 se activa»): out when the first season of the pass ends
  {
    version: '3.1', date: '2026-12-12', from: '2026-12-12T15:00:00+01:00',
    title: tr("InaZurvivors 3.1 — Navidad y GTA VI"),
    tagline: tr("Temporada 2 del pase e InaZurvivors x GTA VI"),
    intro: tr("Empieza la Temporada 2 del pase con seis futbolistas navideños y llega la colaboración InaZurvivors x GTA VI con Jason y Lucia."),
    features: [
      { icon: '🎄', title: tr("Temporada 2: Navidad"), text: tr("Clear Mamá Noel en la fila gratuita; Gazelle, Shadow, Scotty, Kevin y Shawn Reno en la premium. Cada uno con dos supertécnicas nuevas y su talento.") },
      { icon: '🎅', title: tr("Hillman Santa Claus"), text: tr("Entrenador para quien tenga a los seis navideños: su saco atrapa balones rivales, despeja la zona del capitán y da más daño a los navideños.") },
      { icon: '🎁', title: tr("Banners y marcos de Navidad"), text: tr("Caga Tió, Nochebuena, Campanas de oro y Estrella de invierno, a lo largo del pase.") },
      { icon: '🌴', title: tr("InaZurvivors x GTA VI"), text: tr("Jason y Lucia, Míticos, en su banner durante una semana. Se paga con fichas de evento.") },
      { icon: '🚗', title: tr("Golpe en Leonida"), text: tr("Gana 5 partidas en Rango A o más con Jason y Lucia en tu equipo: Marco Vice City y 150 fichas de evento.") },
    ],
    start: [tr("Abre el pase desde el menú: la Temporada 2 ya está en marcha."), tr("Entra en la máquina de fichajes y busca el banner InaZurvivors x GTA VI.")],
  },
  {
    version: '3.0', date: '2026-11-25', from: '2026-11-25T12:00:00+01:00',
    title: tr("InaZurvivors 3.0 — La Piedra Alius"),
    tagline: tr("Ha caído la Piedra Alius"),
    intro: tr("Un meteorito ha traído la Piedra Alius y algunos futbolistas ya no son los mismos. 29 transformaciones con su propia pasiva, una rareza nueva con tres categorías y el Altar de la Piedra Alius para desbloquearlas para siempre."),
    features: [
      { icon: '☄️', title: tr("29 transformaciones Alius"), text: tr("28 futbolistas y Lina Schiller, que llega como entrenadora. Se desbloquean para siempre en el Altar con Piedras Alius.") },
      { icon: '✨', title: tr("Pasivas exclusivas"), text: tr("Cada Alius trae una pasiva que nadie más tiene: explosiones, espejos, eclipses, gravedad… En el campo al 100 %, como Aura al 40 %.") },
      { icon: '💠', title: tr("Rareza Alius y categorías"), text: tr("Empiezan en 3ª categoría y suben a 2ª y 1ª con duplicados del original: +10 a todas las estadísticas en cada subida.") },
      { icon: '🔮', title: tr("Resonancia Alius"), text: tr("Hasta tres Alius en el equipo. Con los tres, sus ataques hacen un 3 % más.") },
      { icon: '🤝', title: tr("Cooperativo infinito"), text: tr("Juega con un amigo y, al vencer al jefe, la partida sigue en supervivencia infinita.") },
      { icon: '🪙', title: tr("Desafío del Despertar"), text: tr("La primera semana, gana 5 partidas en rango A o más y llévate otra Moneda de Despertar: un HÉROE pasa a Campeón.") },
      { icon: '🔐', title: tr("Pase de temporada más seguro"), text: tr("Las llaves, la EXP y los niveles del pase se guardan en el servidor: nadie puede regalárselos editando la partida."), online: true },
      { icon: '🛣️', title: tr("Después: Victory Road"), text: tr("Los futbolistas de Victory Road son lo siguiente. Muy pronto.") },
    ],
    start: [tr("Gana arenas en rango B o más para conseguir Piedras Alius."), tr("Abre el Altar Alius del menú y transforma a tu primer futbolista.")],
  },
  {
    version: '2.9', date: '2026-11-18',
    title: tr("InaZurvivors 2.9 — Mejoras automáticas"),
    tagline: tr("Tu equipo mejora aunque no mires"),
    intro: tr("Las cartas de subida de nivel pueden elegirse solas, en el orden que tú decidas. Y los premios de los clanes y del Sector Quinto ahora dan muchas más monedas."),
    features: [
      { icon: '🤖', title: tr("Mejoras automáticas"), text: tr("Pulsa AUTO en las cartas y se elegirá la mejor según tu orden. Ideal para dejar la partida jugando.") },
      { icon: '📋', title: tr("Tú eliges la prioridad"), text: tr("En Opciones ordenas los tipos de carta: técnicas combinadas, fichajes, subir técnicas, pasivas, estadísticas o curación.") },
      { icon: '❤️', title: tr("Curar cuando hace falta"), text: tr("Con poca vida la curación pasa delante; con la vida llena nunca se gasta una carta en curar.") },
      { icon: '🏆', title: tr("Premios de clan de hasta 600.000 monedas"), text: tr("Top 1 600.000, top 3 300.000, top 8 150.000 y el resto 60.000 cada semana."), online: true },
      { icon: '⚔️', title: tr("Sector Quinto con más monedas"), text: tr("La semana ganada da 600.000 monedas y la perdida 200.000."), online: true },
    ],
    start: [tr("Empieza una partida y pulsa AUTO cuando salgan las cartas."), tr("Ajusta el orden en Opciones > Mejoras automáticas.")],
  },
  {
    version: '2.8', date: '2026-11-15',
    title: tr("InaZurvivors 2.8 — Nuevo aspecto"),
    tagline: tr("Todo el juego, dibujado de nuevo"),
    intro: tr("InaZurvivors se pone guapo: logo nuevo, menú con iconos y botones dibujados, banners y marcos con arte propio y animaciones, y un Mi Equipo rediseñado. Además, el cooperativo ya no acaba en el jefe."),
    features: [
      { icon: '⚡', title: tr("Logo nuevo"), text: tr("La Z cae, chispea y las letras se unen a ella al entrar en el juego.") },
      { icon: '🎨', title: tr("Menú dibujado"), text: tr("Cada sección del menú tiene su icono, y los botones y paneles tienen arte nuevo. Los títulos se leen mejor.") },
      { icon: '🏳️', title: tr("Banners y marcos nuevos"), text: tr("Todos los banners y marcos tienen arte propio: los banderines se mecen, los emblemas brillan y los marcos llevan luces, destellos y alas que aletean.") },
      { icon: '🔗', title: tr("Mi Equipo rediseñado"), text: tr("Técnicas combinadas unidas por un rayo, resonancias con sus pasos, el entrenador en su banquillo y la media del equipo con medalla.") },
      { icon: '🤝', title: tr("Cooperativo infinito"), text: tr("Al vencer al jefe, la partida en pareja sigue en supervivencia infinita.") },
    ],
    start: [tr("Abre tu Perfil y equípate un marco."), tr("Juega en cooperativo y no pares en el jefe.")],
  },
  {
    version: '2.7', date: '2026-11-15',
    title: tr("InaZurvivors 2.7 — Guía, tutorial y media del equipo"),
    tagline: tr("Cada pantalla te explica para qué sirve"),
    intro: tr("El juego ha crecido mucho y el tutorial se había quedado atrás. Ahora todo se explica: un tutorial nuevo, un recorrido por el menú y un botón ? en cada pantalla."),
    features: [
      { icon: '📘', title: tr("Tutorial nuevo"), text: tr("Diez pasos con lo que de verdad importa en el campo: el capitán, las ultis de los Espíritus, los altares, las formaciones y los rangos de C a Z.") },
      { icon: '🔦', title: tr("Recorrido por el menú"), text: tr("Te señalamos cada sección del menú, una a una: qué hay en Tu Club, Fichajes y Competición y dónde está cada cosa.") },
      { icon: '❓', title: tr("Un botón ? en cada pantalla"), text: tr("La primera vez que abres una pantalla te explica para qué sirve. Después lo tienes siempre en el ? de arriba.") },
      { icon: '📊', title: tr("Media del equipo"), text: tr("Mi Equipo muestra la media total de tus siete candidatos (con sus Auras), la de cada estadística y la de tu capitán.") },
    ],
    start: [tr("Pulsa «¿Cómo se juega?» en el menú."), tr("Abre MI EQUIPO y mira la media de tu equipo.")],
  },
  {
    version: '2.6', date: '2026-11-14',
    title: tr("InaZurvivors 2.6 — Victory Road, muy pronto"),
    tagline: tr("Diez futbolistas nuevos esperan su turno"),
    intro: tr("Victory Road llega muy pronto a InaZurvivors. Ya puedes ver a sus diez futbolistas en el menú y en Fichajes, aunque todavía no se pueden fichar."),
    features: [
      { icon: '🌟', title: tr("Diez futbolistas nuevos"), text: tr("Destin, Victorio, Briar, Raika, Alix, Nikas, Cedric, Harper, Reyes y Mark adulto, con sus caras nuevas. Hay Leyendas, Míticos y Legendarios.") },
      { icon: '🎰', title: tr("Su propia máquina"), text: tr("Llegarán con su propia máquina de fichajes. Mientras tanto, en Fichajes ya está su sitio, cerrado con candado.") },
      { icon: '📣', title: tr("Cartel al entrar"), text: tr("Al abrir el juego, un cartel grande de Victory Road te presenta a todos.") },
    ],
    start: [tr("Mira el carrusel del menú: «Victory Road»."), tr("Abre FICHAJES y busca la máquina con candado.")],
  },
  {
    version: '2.5', date: '2026-11-14',
    title: tr("InaZurvivors 2.5 — Ya en catalán y portugués"),
    tagline: tr("InaZurvivors, ara en català · agora em português"),
    intro: tr("El juego entero se puede jugar en catalán y en portugués de Brasil: menús, partidas, datos, noticias y todo el historial de versiones. Si tu navegador está en uno de esos idiomas, se abre solo en él."),
    features: [
      { icon: '🌐', title: tr('Siete idiomas'), text: tr("Elige el idioma en Ajustes > Idioma (español, inglés, francés, italiano, alemán, catalán o portugués), o déjalo en «Automático» para que siga al navegador. Al cambiarlo, el juego se recarga y tu partida no cambia.") },
      { icon: '⚡', title: tr('Nombres oficiales'), text: tr("Las supertécnicas llevan el nombre del doblaje de cada idioma cuando existe: Tornado de Foc y Mà Celestial en catalán, como en el Super3; Furacão de Fogo y Mão Fantasma en portugués, como en Super Onze. Los elementos son Foc, Aire, Bosc y Muntanya en catalán, y Fogo, Vento, Floresta y Montanha en portugués.") },
      { icon: '🏳️', title: tr('Banderas en la presentación'), text: tr("Al abrir la versión nueva, las banderas de los siete idiomas giran alrededor del número.") },
      { icon: '📝', title: tr('Registro en tu idioma'), text: tr("Los pasos del registro y la comprobación del nombre ya salen en tu idioma, también en inglés, francés, italiano y alemán.") },
      { icon: '🔢', title: tr('Números a su manera'), text: tr("Cifras y fechas en el formato de cada idioma: 1.000 en catalán y en portugués.") },
    ],
    start: [tr('Abre Ajustes y mira la nueva opción Idioma.'), tr("Pásale el juego a tus amigos de Cataluña, Portugal y Brasil.")],
  },
  {
    version: '2.4', date: '2026-11-14',
    title: tr('InaZurvivors 2.4 — Ya en francés, italiano y alemán'),
    tagline: tr('InaZurvivors, maintenant en français · ora in italiano · jetzt auf Deutsch'),
    intro: tr('El juego entero se puede jugar en francés, en italiano y en alemán: menús, partidas, datos, noticias y todo el historial de versiones. Si tu navegador está en uno de esos idiomas, se abre solo en él.'),
    features: [
      { icon: '🌐', title: tr('Cinco idiomas'), text: tr('Elige el idioma en Ajustes > Idioma (español, inglés, francés, italiano o alemán), o déjalo en «Automático» para que siga al navegador. Al cambiarlo, el juego se recarga y tu partida no cambia.') },
      { icon: '⚡', title: tr('Nombres oficiales'), text: tr('Las supertécnicas, las combinadas y los talentos llevan su nombre oficial de los juegos y el anime de cada idioma: Tornade de Feu y Main Céleste en francés, Tornado di Fuoco y Mano di Luce en italiano, Feuertornado y Himmelshand en alemán. Los elementos son Feu, Air, Bois y Terre en francés, Fuoco, Vento, Foresta y Montagna en italiano, y Feuer, Wind, Holz y Erde en alemán.') },
      { icon: '⌨️', title: tr('Teclados AZERTY'), text: tr('El movimiento va por la posición de las teclas y no por la letra: en un teclado francés te mueves con ZQSD.') },
      { icon: '🎮', title: tr('Más juegos de AstraStorm'), text: tr('En la barra de arriba del menú y en Créditos, el botón de itch.io lleva a la página de AstraStorm, el creador, con sus otros juegos. Si quieres apoyar sus próximos proyectos, ahí lo tienes.') },
      { icon: '🔢', title: tr('Números a su manera'), text: tr('Cifras y fechas en el formato de cada idioma: 1 000 en francés, 1.000 en italiano y en alemán.') },
    ],
    start: [tr('Abre Ajustes y mira la nueva opción Idioma.'), tr('Pásale el juego a tus amigos de Francia, Italia y Alemania.')],
  },
  {
    version: '2.3', date: '2026-11-12',
    title: tr('InaZurvivors 2.3 — Ya en inglés'),
    tagline: tr('InaZurvivors, now in English'),
    intro: tr('El juego entero se puede jugar en inglés: menús, partidas, datos, noticias y todo el historial de versiones. Si tu navegador está en inglés se abre solo en inglés; si no, sigue en español.'),
    features: [
      { icon: '🌐', title: tr('Español o inglés'), text: tr('Elige el idioma en Ajustes > Idioma, o déjalo en «Automático» para que siga al navegador. Al cambiarlo, el juego se recarga en el idioma nuevo y tu partida no cambia.') },
      { icon: '⚡', title: tr('Nombres oficiales'), text: tr('En inglés, las supertécnicas y las técnicas combinadas llevan su nombre del doblaje oficial (Fire Tornado, God Hand, Crossfire…), y los elementos son Fire, Wind, Wood y Earth.') },
      { icon: '📰', title: tr('Noticias en los dos idiomas'), text: tr('Las noticias y todas las versiones desde la v1.0 se pueden leer en inglés.') },
      { icon: '👥', title: tr('Sala de jugadores renovada'), text: tr('Cada jugador lleva su equipación, tus amigos salen en verde, el top 3 con su corona y, sobre el nombre, el escudo de su clan y su bando. Haz clic (o toca su ficha) para abrir su perfil.') },
      { icon: '📳', title: tr('Más vivo en el móvil'), text: tr('El móvil vibra al recibir un golpe, al subir de nivel, con las definitivas, al llegar el jefe y al fichar un Legendario o mejor (se quita en Ajustes). Los botones responden al tocarlos y los avisos ya no tapan la partida.') },
      { icon: '🔢', title: tr('Números a su manera'), text: tr('En inglés, las cifras y las fechas salen con el formato inglés (1,000 monedas, 0.5 %).') },
    ],
    start: [tr('Abre Ajustes y mira la nueva opción Idioma.'), tr('Pásale el juego a tus amigos que no hablan español.')],
  },
  {
    version: '2.2', date: '2026-11-12',
    title: tr('InaZurvivors 2.2 — Sector Quinto'),
    tagline: tr('¿Sector Quinto o Resistencia?'),
    intro: tr('Desde hoy, 12 de noviembre, y hasta el final de la Temporada 1, elige bando: Sector Quinto o Resistencia. Cada semana gana el bando que mejor juegue.'),
    features: [
      { icon: '⚔️', title: tr('Elige bando'), text: tr('Sector Quinto o Resistencia, para toda la temporada (no se puede cambiar). Para que sea justo, el bando que va por delante en miembros no admite a nadie más hasta que el otro lo alcance.'), online: true },
      { icon: '📜', title: tr('Decretos del Sector'), text: tr('Antes de cada partida el Sector impone un decreto: acátalo o rebélate. Rebelarse quita el decreto, pero los rivales tienen más vida y aparecen muchos más SEED; a cambio, tu victoria vale ×1,5 para tu bando.') },
      { icon: '🗓️', title: tr('Decreto semanal'), text: tr('Cada semana un elemento hace +20 % de daño para todo el mundo.') },
      { icon: '🏅', title: tr('Premios cada semana'), text: tr('El jueves a las 12:00 se cuenta la semana: gana el bando con más puntos de media por jugador activo. El ganador se lleva 300 fichas, 15.000 monedas, una copia de sus tres estrellas y el marco de su bando; el otro, 100 fichas y 5.000 monedas si jugó.'), online: true },
      { icon: '👾', title: tr('Rivales SEED'), text: tr('Durante el evento aparecen SEED del Sector: rivales de élite en azul, con el escudo del Sector Quinto sobre la cabeza y un anillo a los pies.') },
      { icon: '🔢', title: tr('Números de la saga'), text: tr('Daño, reloj y contadores con los números de los juegos; insignia VS al aparecer el jefe y al comparar futbolistas.') },
      { icon: '📱', title: tr('Móvil más estable'), text: tr('La partida ya no se reinicia sola en el móvil: cada estadio se libera de la memoria al empezar otra partida.') },
    ],
    start: [
      tr('Desde hoy, mira el carrusel del menú: «¿Sector Quinto o Resistencia?».'),
      tr('Conecta tu cuenta (Perfil) para poder elegir bando.'),
      tr('Gana partidas para sumar puntos a tu bando; si te atreves, rebélate.'),
    ],
  },
  {
    version: '2.1', date: '2026-11-11',
    title: tr('InaZurvivors 2.1 — Llegan las temporadas'),
    tagline: tr('El pase de temporada'),
    intro: tr('El 12 de noviembre a las 12:00 empieza la Temporada 1: un pase de 125 niveles con dos futbolistas nuevos, una llave normal y otra dorada, y el ranking por temporadas.'),
    features: [
      { icon: '🎟️', title: tr('Pase de temporada'), text: tr('125 niveles que se suben jugando: cada minuto da EXP, más cuanto más alto el rango. Fila normal con la Llave normal (15.000 monedas en la Tienda) y fila premium con la Llave dorada, que cae al derrotar rivales (0,005% por rival, el doble en cooperativo).') },
      { icon: '⭐', title: tr('Dos fichajes secretos'), text: tr('Uno Legendario al abrir la fila premium y uno Leyenda en el nivel 100, con una copia más cada 5 niveles hasta el 125. Míralos en silueta en el menú hasta el 12 de noviembre.') },
      { icon: '🏆', title: tr('Ranking por temporadas'), text: tr('El ranking termina con el pase, el 12 de diciembre a las 15:00, con premios para el top 1, 3, 8 y 15 y para todos los demás.'), online: true },
      { icon: '🎮', title: tr('Otros juegos del creador'), text: tr('En la barra de arriba del menú y en Créditos, un botón lleva a los demás juegos de AstraStorm en itch.io. La barra de arriba ahora cabe en cualquier pantalla.') },
    ],
    start: [
      tr('Mira el carrusel del menú: «Próximo pase».'),
      tr('Ahorra 15.000 monedas para la Llave normal.'),
    ],
  },
  {
    version: '2.02', date: '2026-11-11',
    title: tr('InaZurvivors 2.02 — Jaden antes y Shawn defensa'),
    tagline: tr('Jaden a las 3 victorias'),
    intro: tr('Jaden Evans llega mucho antes en Road to Fútbol Frontier, Shawn Froste se une al Alpino como defensa y el juego empieza a guardar algunas partidas para ayudar a equilibrarlo.'),
    features: [
      { icon: '🛣', title: tr('Jaden a las 3 victorias'), text: tr('En Road to Fútbol Frontier, Jaden Evans sale ahora a las 3 victorias en Máxima (antes 10) y después una copia cada 5 victorias (antes cada 10). Si ya llevabas victorias, recibes al entrar los Jaden que te tocan con la regla nueva.') },
      { icon: '❄', title: tr('Shawn Froste defensa'), text: tr('Shawn antes de fusionarse con Aiden: defensa Épico del Alpino, con Paisaje helado, Ciclón, Giro bobina y Ciclón doble. Sale en las máquinas como cualquier futbolista del Alpino. No puede jugar en el mismo equipo que el otro Shawn.') },
      { icon: '🎥', title: tr('Partidas grabadas'), text: tr('Con la sesión iniciada, cada partida en solitario se graba (posiciones, técnicas y cartas elegidas, nada personal) para que el autor vea cómo se juega y equilibre el juego. Se guardan tus 3 últimas y las de tus marcas del ranking. Puedes desactivarlo en Ajustes > Privacidad > «Compartir mis partidas».'), online: true },
    ],
    start: [
      tr('Abre ROAD TO FÚTBOL FRONTIER y mira cuántas victorias te faltan para Jaden.'),
      tr('Busca a Shawn Froste Defensa en las máquinas del Alpino.'),
    ],
  },
  {
    version: '2.01', date: '2026-11-10',
    title: tr('InaZurvivors 2.01 — Tiradas ×100 y fichas de clan'),
    tagline: tr('Cien fichajes de golpe'),
    intro: tr('Primera mejora de la 2.0: tiradas de cien, la ficha de cada clan, la dificultad de cada arena a la vista en el ranking y un arreglo para que las partidas más bestias cuenten.'),
    features: [
      { icon: '🎰', title: tr('Tiradas ×100'), text: tr('Cada máquina tiene ahora un botón ×100: cuesta lo mismo que diez ×10 y lleva un Épico o mejor asegurado en cada diez. Solo se animan los Legendarios o mejores; el resto sale de golpe en el resumen, con los repetidos agrupados (×2, ×3...).') },
      { icon: '🏯', title: tr('Ficha de cada clan'), text: tr('Toca un clan en el ranking, en el ranking de clanes o en el buscador para ver su información (líder, equipación, desde cuándo existe), sus puntos de esta semana, la semana pasada y en total, su mejor puesto y todos sus miembros con sus puntos. Desde ahí puedes unirte o ver el perfil de cada miembro.'), online: true },
      { icon: '🗺', title: tr('La dificultad de la arena, a la vista'), text: tr('Cada arena multiplica los puntos del ranking un 5% por etapa del camino, también las nuevas (Torre de hierro ×1,85). Ahora se ve en el ranking (en cada marca y en los filtros), en la explicación de los puntos y en la ficha de cada arena.') },
      { icon: '🛡', title: tr('Las partidas más fuertes cuentan'), text: tr('El control anti-trampas rechazaba partidas reales muy largas en Rango Z con espíritus por hacer demasiado daño por segundo. Ahora el límite es cuatro veces mayor y una partida que lo pase ya no se pierde: cuenta su tiempo y el daño hasta el límite.'), online: true },
      { icon: '🏟', title: tr('Sala de jugadores'), text: tr('En Competición, la SALA: los jugadores del ranking pasean por el campo de Raimon con su capitán. Muévete con el tuyo y acércate a alguien para ver su ficha.'), online: true },
      { icon: '👻', title: tr('Espíritus en cooperativo'), text: tr('Cuando tu compañero lanza su definitiva, en tu pantalla aparece su Espíritu Guerrero sobre él.'), online: true },
    ],
    start: [
      tr('Abre FICHAJES y prueba el botón ×100.'),
      tr('En el ranking, toca el nombre de un clan para ver su ficha.'),
    ],
  },
  {
    version: '2.0', date: '2026-11-10',
    title: tr('InaZurvivors 2.0 — ¡Espíritus Guerreros!'),
    tagline: tr('Despierta el espíritu que llevan dentro'),
    intro: tr('La actualización más grande del juego. Llegan los Espíritus Guerreros con sus definitivas, el Rango Z, seis arenas nuevas, técnicas combinadas de leyenda y mucho más. Se acabó la fase «pre»: esto ya es la versión 2.0.'),
    features: [
      { icon: '👻', title: tr('Espíritus Guerreros'), text: tr('19 espíritus de los juegos GO (Grandius, Pegaso, Lancelot, Atenea, Demogorgo, Zodíaco, Evera, Surtur, Eris...) que viven dentro de algunos futbolistas. Despiértalos con Fichas EG y súbelos del nivel I al Ω: cada nivel sube un % la estadística de su técnica y refuerza su pasiva, que ayuda a todo el equipo. Los futbolistas que llevan uno tienen su insignia.') },
      { icon: '⚡', title: tr('Definitivas con la R'), text: tr('El espíritu del futbolista más a la izquierda de tu equipo es el activo: su definitiva se lanza con R, con Y/Triángulo en el mando o con su botón, cada 30 s (la mejora «Espíritu despierto» la baja hasta 15 s). Cada una tiene su propia escena, dibujada desde el juego original. Los demás espíritus del equipo dan su pasiva.') },
      { icon: '🎴', title: tr('Cómo conseguir Fichas EG'), text: tr('1 por cada mapa superado en rango X y 3 en rango Z; 3 con el código EGu3rr3r0 (una vez); hasta 6 por semana en la tienda del clan; y en los premios semanales del clan: 12 el primero, 8 el top 3, 5 el top 8 y 2 el resto.') },
      { icon: '🔥', title: tr('Cada espíritu, con su afinidad'), text: tr('El color, el marco y el sonido de cada espíritu van por su elemento: fuego, aire, montaña o bosque. El marco crece con el nivel (adornos nuevos, brillo, doble borde en Ω) y al despertarlo suena una fanfarria distinta para cada elemento.') },
      { icon: '🏔', title: tr('Rango Z'), text: tr('Más allá del X, desde el martes 10 a las 12:00: los rivales más duros del juego, recompensas ×3,2, 60 fichas la primera victoria en cada arena, 3 Fichas EG por mapa y ×7 de puntos en el ranking.') },
      { icon: '🗺', title: tr('Seis arenas nuevas'), text: tr('Puerto de Ehime, Academia Alius, Instituto en ruinas, el Parque de la calle comercial, la Plaza nevada del Alpino y la Torre de hierro al atardecer, cada una con su equipo y su jefe.') },
      { icon: '🔗', title: tr('Técnicas combinadas nuevas'), text: tr('Escena nocturna (cualquier Desmodus con cualquier Wolfram), la familia del Último recurso (el normal o el Σ con Hikaru, y el Dragón de Petronio encima), Impulso del equipo definitivo, Lluvia oscura, Lluvia de azufre, Triple amenaza, Grito del Edén y Pingüino emperador n.º 3, todas con su escena.') },
      { icon: '🎬', title: tr('Técnicas redibujadas'), text: tr('Golpe cataclismo, Ceniza negra, Impulso efímero y las de Victor Blade, dibujadas de nuevo fotograma a fotograma desde sus escenas.') },
      { icon: '🏯', title: tr('Clanes'), text: tr('Una partida al día por jugador en la Colina de los Cerezos, misiones semanales nuevas (como jugar 5 días distintos), más premios y Fichas EG en la tienda y en los premios de cada lunes.'), online: true },
      { icon: '🤫', title: tr('Una nueva colaboración'), text: tr('Cuando termine el Banner de agradecimiento llega una colaboración nueva. ¿Quiénes serán? El menú te dirá cuántos días faltan.') },
      { icon: '🤝', title: tr('Cooperativo, amigos, entrenadores y Road to FF'), text: tr('Todo lo de la fase previa ya es parte de la 2.0: juega con un amigo, añade amigos, ficha entrenadores que dan ventajas desde el banquillo y gana a Jaden Evans en Road to Fútbol Frontier.'), online: true },
      { icon: '✨', title: tr('Y más'), text: tr('Pantalla de carga con tu equipo corriendo, interfaz que se adapta a la pantalla, cartas de espíritu en 3D que giran y se voltean, iconos de elemento originales y muchos arreglos.') },
    ],
    start: [
      tr('Abre ESPÍRITUS GUERREROS desde el menú y mira qué futbolistas de tu colección llevan uno.'),
      tr('Consigue tus primeras Fichas EG: canjea EGu3rr3r0 en CÓDIGOS y supera mapas en rango X.'),
      tr('Pon al futbolista con el espíritu más a la izquierda de tu equipo y pulsa R en la partida.'),
    ],
  },
  {
    version: '1.94-pre2.0', date: '2026-11-06',
    title: tr('InaZurvivors 1.94-pre2.0 — Ráfagas de daño y altares nuevos'),
    tagline: tr('Cuando el daño se dispara, se nota'),
    intro: tr('Más espectáculo en cada partida: los golpes fuertes se ven, las ráfagas se celebran y los altares brillan.'),
    features: [
      { icon: '💥', title: tr('Contador de ráfagas'), text: tr('Cuando haces mucho más daño de golpe que tu ritmo normal (una combinada, una evolución, una técnica de área llena de rivales), aparece arriba un contador con los golpes y el daño total que sube de rango: ¡COMBO!, ¡GENIAL!, ¡BRUTAL!, ¡IMPARABLE! e ¡INAZUMA!, con destellos y chispas.') },
      { icon: '🌸', title: tr('Tienda del clan'), text: tr('Esta semana, el Marco del Cerezo (flores en el aro y pétalos que caen). Los marcos y banners de la tienda irán cambiando cada semana.'), online: true },
      { icon: '🏅', title: tr('Podio del menú'), text: tr('El ranking del menú ya pone siempre al 2.º más alto que al 3.º, con una base de oro, plata y bronce.') },
      { icon: '🔢', title: tr('Números de daño nuevos'), text: tr('Los golpes saltan con fuerza y en arco: blancos los normales, dorados con «!» los grandes y críticos, y rojos y más grandes los enormes (comparados con tu golpe habitual). Las curaciones salen en verde.') },
      { icon: '✨', title: tr('Altares renovados'), text: tr('Los altares llegan con un rayo del cielo y una onda, tienen un círculo de runas que gira, una columna de luz con chispas y orbes alrededor, y un anillo que se va llenando mientras cumples la prueba.') },
    ],
    start: [],
  },
  {
    version: '1.93-pre2.0', date: '2026-11-06',
    title: tr('InaZurvivors 1.93-pre2.0 — Clanes y Juegos del Clan'),
    tagline: tr('Funda tu clan, jugad juntos cada día y ganad premios cada semana'),
    intro: tr('Llegan los clanes: un nombre, un escudo y una equipación propios, y una arena nueva solo para ellos.'),
    features: [
      { icon: '🛡️', title: tr('Clanes'), text: tr('Funda un clan por 15.000 monedas con su nombre, escudo y equipación, o únete a uno (hasta 20 miembros). Los nombres pasan un filtro de palabras prohibidas.'), online: true },
      { icon: '📨', title: tr('Solicitudes y rangos'), text: tr('Un clan puede ser abierto o con solicitud. Cada miembro lleva su rango: Líder, Oficial o Miembro. En Administrar, el líder acepta solicitudes, asciende oficiales, expulsa, cede el liderazgo y cambia nombre, escudo, equipación y entrada; los oficiales aceptan solicitudes y expulsan a miembros.'), online: true },
      { icon: '🌸', title: tr('Juegos del Clan'), text: tr('Una arena nueva, la Colina de los Cerezos, solo para clanes. Cada miembro juega 3 partidas al día con la equipación del clan y sus puntos se suman al total del clan.'), online: true },
      { icon: '🏆', title: tr('Premios de cada lunes'), text: tr('TOP 1: fichas para 5 ×10, 100.000 monedas y 2 Míticos o más. TOP 3: 3 ×10, 50.000 y 2 Legendarios o más. TOP 8: 3 ×10, 25.000, un Legendario o más y 2 Épicos o más. El resto: un ×10, 10.000 y un Épico o más.'), online: true },
      { icon: '🎯', title: tr('Misiones del clan'), text: tr('Cinco misiones semanales para todo el clan (partidas, victorias, rivales, puntos y que juegue todo el mundo) con monedas y fichas para cada miembro que haya jugado.'), online: true },
      { icon: '🍢', title: tr('Objetos y Tienda del clan'), text: tr('En los Juegos del Clan las monedas y fichas son la mitad, pero caen Pinchitos supremos, Galletas de ciervo, Néctar, Chapas viejas y Artefactos raros. Se canjean en la Tienda del clan, que cambia cada semana: monedas, fichas para un ×10, futbolistas Épicos, Legendarios y Míticos, y banners y marcos exclusivos.') },
      { icon: '📋', title: tr('En el menú'), text: tr('Tu clan sale arriba del todo, con su puesto y sus puntos de la semana, y tiene su propia casilla y su anuncio en el carrusel.') },
      { icon: '🏅', title: tr('Ranking renovado'), text: tr('Cada jugador lleva la insignia de su clan en el ranking. El podio es nuevo: el 1.º siempre más alto que el 2.º y el 2.º que el 3.º, con focos y el número en cada escalón.'), online: true },
      { icon: '🌸', title: tr('Marcos del clan'), text: tr('El Marco del Clan lleva escudo, corona y laurel; el del Cerezo, flores y pétalos que caen.') },
    ],
    start: [],
  },
  {
    version: '1.92-pre2.0', date: '2026-11-06',
    title: tr('InaZurvivors 1.92-pre2.0 — Menú nuevo y tierlists'),
    tagline: tr('Un menú con más vida y tus tierlists a la vista de todos'),
    intro: tr('El menú se renueva con un carrusel de novedades y llegan las tierlists de la comunidad.'),
    features: [
      { icon: '🎠', title: tr('Carrusel de novedades'), text: tr('Arriba del menú, en grande: el banner especial, la máquina destacada del día (cambia cada día), los eventos, Road to Fútbol Frontier y las últimas noticias. Pasa solo, y puedes deslizarlo o tocar los puntos.') },
      { icon: '📊', title: tr('Tierlists'), text: tr('Desde la casilla TIERLISTS ordena a tus futbolistas de S a D (los mejores, por posición o tus favoritos): toca un futbolista y luego una fila, o arrástralo.') },
      { icon: '🌍', title: tr('Para que todos las vean'), text: tr('Publica la tuya y aparecerá en la pestaña Comunidad y en el menú de todos los jugadores. Una por cuenta: si publicas otra, sustituye a la anterior.'), online: true },
      { icon: '✨', title: tr('Menú con más vida'), text: tr('JUGAR late, los avisos rebotan y los botones responden al pasar y al pulsar.') },
      { icon: '🃏', title: tr('Cartas de mejora nuevas'), text: tr('Las cartas al subir de nivel parecen cartas coleccionables: marco del color de la carta, ilustración con rayos y un halo en fichajes, combinadas y evoluciones.') },
      { icon: '🌊', title: tr('Ribera del río'), text: tr('El río ya tiene agua y desaparece la franja rayada que cruzaba el parque.') },
      { icon: '🧣', title: tr('Jaden Evans'), text: tr('Su retrato ya lleva cuerpo y en Road to Fútbol Frontier se ve en color, con un candado mientras no lo tengas.') },
    ],
    start: [],
  },
  {
    version: '1.91-pre2.0', date: '2026-11-06',
    title: tr('InaZurvivors 1.91-pre2.0 — Cooperativo online y Road to Fútbol Frontier'),
    tagline: tr('Juega con un amigo y recorre el camino al Fútbol Frontier'),
    intro: tr('La antesala de la próxima gran versión. El cooperativo está en pruebas: si veis fallos, reportadlos desde el 🐞.'),
    features: [
      { icon: '🤝', title: tr('Cooperativo online (en pruebas)'), text: tr('Desde la casilla COOP, crea una sala y pasa su código o únete con el de otro. Cada uno lleva su equipo y su vida; los rivales y la barra de experiencia son de los dos, y si uno cae el otro lo levanta.'), online: true },
      { icon: '👥', title: tr('Amigos'), text: tr('Añade amigos desde la casilla AMIGOS o desde su perfil en el ranking, mira quién está conectado e invítale a tu sala.'), online: true },
      { icon: '📱', title: tr('Cooperativo en móvil'), text: tr('En el móvil, el panel de tu compañero ocupa una sola línea (nombre, vida, Auras ✦ y combinadas 🔗) y la sala de espera cabe en horizontal.'), online: true },
      { icon: '🏆', title: tr('Road to Fútbol Frontier'), text: tr('Cinco jugadores del Raimon o de Inazuma Japan, sin Auras pero con tu entrenador, en 3, 4 o 5 partidos según la dificultad: el primero dura 1 minuto, el segundo 2 y así hasta 5 en la final. En Máxima te aseguras un Legendario o más.') },
      { icon: '🌊', title: tr('Jaden Evans'), text: tr('Mediocentro de Montaña, Leyenda: gánalo superando el Road en Máxima 10 veces (y una copia cada 10 más). Con Corriente negra y Corte volcánico redibujadas.') },
      { icon: '🔥', title: tr('Elementos corregidos'), text: tr('118 técnicas tenían el elemento mal: ahora llevan el suyo.') },
      { icon: '🐉', title: tr('Rizo de dragón y Ciclón blanco'), text: tr('Redibujadas como en sus escenas.') },
      { icon: '💥', title: tr('Las técnicas de área, en área'), text: tr('Los tiros que explotan (Rizo de dragón, Orbe de Perseo y el resto de combinadas, entre otros) estallan donde dan al primer rival y siguen atravesando; antes solo estallaban al final de su recorrido, muchas veces fuera de la pantalla. Hora celestial daña a todos los rivales de la zona que detiene.') },
      { icon: '🌀', title: tr('Campo de fuerza'), text: tr('La combinada de Jude y Caleb ya no es un tiro: es un golpe en área. El remolino morado baja del balón y barre a todos los rivales de alrededor.') },
      { icon: '🎯', title: tr('Tiros bien dirigidos'), text: tr('Las combinadas y los tiros ya no salen hacia un rival que acaba de caer: buscan al más cercano que sigue en pie.') },
    ],
    start: [],
  },
  {
    version: '1.9', date: '2026-11-06',
    title: tr('InaZurvivors 1.9 — Entrenadores'),
    tagline: tr('Los entrenadores de Inazuma Eleven 3 llegan al banquillo'),
    intro: tr('Un entrenador en el banquillo de Mi Equipo potencia a todo tu equipo durante la partida.'),
    features: [
      { icon: '📋', title: tr('Entrenadores'), text: tr('Once entrenadores de Inazuma Eleven 3, con su retrato: Seymour Hillman, Percy Travis, Ray Dark, David Evans, Mister D, Zoolan Rice, Mr Veteran y los de Alpino, Claustro Sagrado, Fauxshore y Mary Times.') },
      { icon: '✨', title: tr('Pasivas'), text: tr('Cada uno tiene una o dos: potenciar una formación (más daño o menos daño recibido), más suerte con los objetos raros, afinidad con un elemento, más daño, más defensa o técnicas combinadas más fuertes.') },
      { icon: '🎰', title: tr('En las máquinas'), text: tr('Salen en la máquina de su saga (Fútbol Frontier, Alius o FFI), con un 2% en cada cápsula mientras te falte alguno de esa máquina, y con su propia presentación al salir.') },
      { icon: '🪑', title: tr('El banquillo'), text: tr('En Mi Equipo hay un hueco especial para tu entrenador: pulsa «Cambiar» para elegir otro. La sección Entrenadores muestra todos, los que tienes y lo que hace cada uno.') },
    ],
    start: [],
  },
  {
    version: '1.88', date: '2026-11-05',
    title: tr('InaZurvivors Fix 1.88 — Vuelven las estrellas de HÉROE y combinadas nuevas'),
    tagline: tr('Tus HÉROE ★, ★★ y ★★★ vuelven a ser como eran'),
    intro: tr('Un arreglo urgente sobre la 1.87.'),
    features: [
      { icon: '★', title: tr('Estrellas de HÉROE devueltas'), text: tr('Por error, la 1.84 quitó las estrellas de HÉROE (★, ★★, ★★★) y el reinicio de estrellas las borró. Vuelven todas: se recuperan a partir de los duplicados que gastaste en ellas, y siguen subiéndose con duplicados en la ascensión. Solo se reiniciaron las estrellas nuevas de monedas.') },
      { icon: '✦', title: tr('Estrellas extra aparte'), text: tr('Las 3 estrellas extra de HÉROES y Campeones (con monedas) van aparte de las de HÉROE, y cuentan como estrellas en partida.') },
      { icon: '🐻', title: tr('Furia de Oso'), text: tr('El oso es más pequeño y del mismo tamaño en todos los niveles.') },
      { icon: '🌌', title: tr('Combinadas nuevas'), text: tr('Combo cósmico (Xavier y Kira Hiroto), Gran explosión (Bai Long y Victor), Pingüinos de luz y sombra (Haizaki y Kira Hiroto) y Campo de fuerza (Jude y Caleb), como en sus escenas.') },
      { icon: '💥', title: tr('El Detonador'), text: tr('La técnica de Kira Hiroto, redibujada: un cometa rosa sube al cielo, se abre una nebulosa y el balón baja como un haz con bolas de fuego.') },
      { icon: '👥', title: tr('Xavier y Kira Hiroto'), text: tr('Ahora son personajes distintos: pueden jugar juntos en el mismo equipo.') },
      { icon: '⚔', title: tr('Excalibur y Espada de Odín'), text: tr('Redibujadas como en el anime: con Excalibur sube una hélice de runas y una espada de cristal gigante cae y parte el campo; con la Espada de Odín se abre un círculo mágico bajo un cielo estrellado y una espada dorada gigante barre el campo.') },
      { icon: '💬', title: tr('Respuestas a tus reportes'), text: tr('Cuando respondamos a un bug que hayas reportado o lo corrijamos, te llegará una notificación arriba del menú: tócala para leerla y quítala con ✕.'), online: true },
      { icon: '🔗', title: tr('Combinadas más claras'), text: tr('Las técnicas combinadas se ven con las caras de quienes la lanzan, el nivel que necesita cada uno, su elemento, su poder y si está lista. Menos texto.') },
      { icon: '🔎', title: tr('Filtro por rareza de origen'), text: tr('En Mi Equipo puedes marcar varias rarezas a la vez; cuenta la rareza con la que salió cada futbolista, aunque lo hayas ascendido.') },
      { icon: '💡', title: tr('Recomendaciones'), text: tr('¿Tienes una idea para el juego? Envíala desde Ajustes » Recomendaciones y sigue si queda pendiente, aceptada o descartada en «Mis recomendaciones». Si la aceptamos, te avisamos.'), online: true },
      { icon: '🐯', title: tr('Ocho combinadas más'), text: tr('Tormenta del tigre (Axel y Austin), Bestia del trueno (Thor y Shawn), El huracán (Nathan y Shawn), Tiro a reacción (Mark, Axel y Austin), Uno para todos (Li Hao, Malik y Lus), Cometa legendario (Jude y Axel), Tripegaso (Erik, Bobby y Mark) y Gran lobo (Dylan, Erik y Mark Krueger), como en sus escenas.') },
      { icon: '🔥', title: tr('El Fénix o Tripegaso'), text: tr('Erik, Bobby y Mark solo pueden aprender una de las dos, como Lanza y Frente frío. El Fénix, redibujado: un ave de fuego de alas abiertas. Fénix oscuro, igual pero en morado.') },
      { icon: '🐅', title: tr('Remate del tigre'), text: tr('Austin la tiene desde el nivel 1, y ahora salta el tigre dorado rugiendo. Quien tenía Gran lobo (ahora combinada) recibe el talento Ataque+.') },
      { icon: '🧤', title: tr('Endou y Mark'), text: tr('Endou Mamoru cuenta como Mark Evans en las técnicas combinadas, igual que con el Aura.') },
    ],
    start: [],
  },
  {
    version: '1.87', date: '2026-11-05',
    title: tr('InaZurvivors Fix 1.87 — Furia de Oso'),
    tagline: tr('La Furia de Oso de Aiden, como en el anime'),
    intro: tr('Un parche sobre la 1.86.'),
    features: [
      { icon: '🐻', title: tr('Furia de Oso'), text: tr('Aiden carga un aura roja en la mano y lanza zarpazos de llama; al impactar, el oso aparece detrás de una X de rayos rojos y el corte 斬 lo remata.') },
    ],
    start: [],
  },
  {
    version: '1.86', date: '2026-11-05',
    title: tr('InaZurvivors Fix 1.86 — Más monedas'),
    tagline: tr('Las partidas, las misiones y el pase dan el doble de monedas'),
    intro: tr('Un parche sobre la 1.85.'),
    features: [
      { icon: '◉', title: tr('Monedas ×2'), text: tr('Cada partida paga el doble de monedas (eliminaciones, tiempo, minijefes, jefe, victoria, cofres y supervivencia infinita), las misiones y los logros también, y los días de monedas del pase dan 1.600 y 3.000.') },
      { icon: '🔧', title: tr('Arreglo'), text: tr('Las misiones que regalan una copia de un futbolista ya no suben también una estrella gratis: las estrellas se compran en su ficha.') },
    ],
    start: [],
  },
  {
    version: '1.85', date: '2026-11-05',
    title: tr('InaZurvivors Fix 1.85 — Recompensa por bugs'),
    tagline: tr('Reporta bugs y gana 100 fichas por cada uno que se corrija'),
    intro: tr('Un parche sobre la 1.84.'),
    features: [
      { icon: '🐞', title: tr('Recompensa por bugs'), text: tr('Cada bug que reportes y se corrija te da 100 fichas automáticamente, con un aviso al abrir el juego. Repórtalos desde el 🐞 del menú o en Ajustes.'), online: true },
      { icon: '★', title: tr('Estrellas reiniciadas'), text: tr('Con las estrellas nuevas (se compran con monedas y suben el límite de una estadística), las estrellas de todos vuelven a empezar desde cero.') },
      { icon: '⏩', title: tr('Todo de golpe'), text: tr('Sube varias estrellas a la vez eligiendo la estadística de cada una, y asciende de una vez a todos los futbolistas que tengan duplicados suficientes con «ASCENDER TODOS» en la Enciclopedia.') },
    ],
    start: [],
  },
  {
    version: '1.84', date: '2026-11-05',
    title: tr('InaZurvivors Fix 1.84 — Estrellas'),
    tagline: tr('Las estrellas ahora se compran y suben el límite de la estadística que elijas'),
    intro: tr('Un parche sobre la 1.83.'),
    features: [
      { icon: '★', title: tr('Estrellas con monedas'), text: tr('Las estrellas se suben en la ficha del futbolista con monedas: 10.000 la primera, 20.000 la segunda… hasta 50.000 la quinta. Ya no hacen falta duplicados: los duplicados sirven para ascender.') },
      { icon: '⬆', title: tr('Más límite'), text: tr('Cada estrella sube +5 el límite de la estadística que elijas, y puedes repetir la misma. Las estrellas que ya tenías te dejan elegir su mejora gratis.') },
      { icon: '✦', title: tr('Estrellas extra'), text: tr('Los HÉROES y los Campeones tienen 3 estrellas extra cuando completan las 5: 100.000, 110.000 y 120.000 monedas.') },
      { icon: '♛', title: tr('Campeón+ y Campeón++'), text: tr('Cada nivel de Campeón tiene su propia carta y su distintivo; el Campeón++ brilla con todos los colores.') },
      { icon: '☠', title: tr('El jefe, en persona'), text: tr('La barra del jefe muestra su retrato con la equipación de su equipo.') },
      { icon: '🔢', title: tr('Logos de nivel'), text: tr('Las técnicas usan los logos «+» hasta 85 de poder, «N» de 86 a 105 y «G» desde 106.') },
    ],
    start: [],
  },
  {
    version: '1.83', date: '2026-11-05',
    title: tr('InaZurvivors Fix 1.83 — Combinadas nuevas'),
    tagline: tr('Seis técnicas combinadas nuevas y técnicas redibujadas como en el anime'),
    intro: tr('Un parche sobre la 1.82.'),
    features: [
      { icon: '🔺', title: tr('Triángulo letal'), text: tr('David Samford, Derek Swing y Daniel Hatch. Y Triángulo letal 2, con Mark, Bobby y Jude.') },
      { icon: '🔥', title: tr('Tornado dirección doble y triple'), text: tr('Arion y Victor lanzan la doble; con Goldie, la triple.') },
      { icon: '✨', title: tr('Orbe de Perseo'), text: tr('Clario, Haizaki y Erik Eagle: un tiro de Bosque de 120 de poder.') },
      { icon: '❄', title: tr('Ventisca triple'), text: tr('Nae, Aiden y Shawn: un tiro de Aire de 100. Nae sube a Épico, con velocidad 95.') },
      { icon: '🐉', title: tr('Técnicas redibujadas'), text: tr('Tornado dragón, Disparo sagrado, Apisonadora, Mano Diabólica y Lluvia de meteoros, como en sus escenas. Lluvia de meteoros pasa a ser de Fuego, con 80 de poder.') },
      { icon: '🔗', title: tr('Qué técnica subir'), text: tr('En el HUD se marca la técnica concreta que cuenta para cada combinada y el nivel que necesita. El aviso de combinada nueva es nuevo y ya no da tirones.') },
    ],
    start: [],
  },
  {
    version: '1.82', date: '2026-11-05',
    title: tr('InaZurvivors Fix 1.82 — Jefes con peligro'),
    tagline: tr('Los jefes llegan con alarma y pelean con todo, y una pausa nueva'),
    intro: tr('Un parche sobre la 1.81.'),
    features: [
      { icon: '⚠', title: tr('¡Peligro!'), text: tr('Antes de que salga el jefe suena la alarma, el campo se tiñe de rojo y lo anuncia el HUD. Al llegar, el campo tiembla y su nombre cruza la pantalla.') },
      { icon: '💥', title: tr('Peleas con más fuerza'), text: tr('Cada golpe al jefe se nota. Al cambiar de fase ruge y aparta a los rivales que tiene cerca; al final de su vida se enfurece, y cuando cae lo hace con una cadena de explosiones.') },
      { icon: '♛', title: tr('Barra de jefe nueva'), text: tr('Con sus fases, el daño que le vas haciendo y un aviso de cada fase nueva.') },
      { icon: '⏸', title: tr('Pausa nueva'), text: tr('Cómo va la partida de un vistazo, ajustes rápidos y tu formación, tu capitán y las combinadas ordenados.') },
      { icon: '🪽', title: tr('Marcos en el ranking'), text: tr('Los marcos con alas ya no salen pequeños en las filas del ranking.') },
    ],
    start: [],
  },
  {
    version: '1.81', date: '2026-11-05',
    title: tr('InaZurvivors Fix 1.81 — Logos de nivel'),
    tagline: tr('Tus técnicas suben de categoría con su logo, y arreglos en las combinadas'),
    intro: tr('Un parche sobre la 1.8.'),
    features: [
      { icon: '⬆', title: tr('Logos de nivel'), text: tr('Cada 2 subidas, una técnica sube de categoría y lo ves con su logo junto al nombre. Hasta 70 de poder: +1, +2, +3, +4 y +5. De 71 a 100: N2, N3, N4, S y ∞ al nivel 10. Más de 100: G2, G3, G4, G5 y GO.') },
      { icon: '🔗', title: tr('Combinadas a la vista'), text: tr('Las técnicas combinadas del HUD ya no quedan tapadas por el equipo cuando llevas muchos jugadores.') },
      { icon: '🔥', title: tr('Axel Encapuchado'), text: tr('Ya puede hacer Fuego cruzado y Tornado dragón: como no tiene Tornado de fuego, cuenta su mejor técnica.') },
      { icon: '🔊', title: tr('Música en iPhone'), text: tr('La música de Inazuma Eleven ya respeta el volumen y el silencio en iPhone y iPad.') },
      { icon: '🪽', title: tr('Marcos con alas'), text: tr('Las alas de los marcos de perfil ya no tapan la cara ni el texto de al lado.') },
    ],
    start: [],
  },
  {
    version: '1.8', date: '2026-11-04',
    title: tr('InaZurvivors 1.8 — La GTS'),
    tagline: tr('La Estación Global de Intercambio: cambia futbolistas con jugadores de todo el mundo'),
    intro: tr('Llega la GTS, un banco online de futbolistas. Deja una copia repetida, pide el futbolista que te falta y recoge tu cambio cuando vuelvas.'),
    features: [
      { icon: '🌐', title: tr('Deja un futbolista'), text: tr('Elige una copia repetida (nunca la única que tienes) y el futbolista que quieres a cambio. Se va a la GTS con su animación y espera a que alguien te lo cambie, aunque no estés conectado.') },
      { icon: '🔍', title: tr('Busca y cambia'), text: tr('Busca los depósitos de otros jugadores. Si tienes repetido el futbolista que piden, cámbialo al momento: el tuyo se va y el suyo llega a tu club.') },
      { icon: '↩', title: tr('Recupéralo cuando quieras'), text: tr('Mientras nadie lo cambie, puedes recuperar tu futbolista. Y si te lo cambian, al volver te espera el que pediste.') },
      { icon: '🔒', title: tr('Reglas'), text: tr('Los Leyenda y los futbolistas de evento no se pueden dejar; las copias repetidas de un HÉROE ascendido, sí. La copia que viaja va sin entrenamiento, estrellas ni ascensión: tu futbolista se queda con todo. No se puede repetir un cambio que ya hiciste. Necesitas entrar con tu cuenta.') },
      { icon: '⬆', title: tr('Ventanilla GTS'), text: tr('Empiezas con 1 hueco para dejar futbolistas. Mejora la «Ventanilla GTS» en Mejoras para tener hasta 5.') },
      { icon: '📺', title: tr('En el menú'), text: tr('El menú de inicio muestra los últimos movimientos de la GTS.') },
      { icon: '♛', title: tr('Campeón'), text: tr('Los Leyenda ya no se hacen HÉROE: suben a Campeón, Campeón+ y Campeón++ (1, 2 y 3 duplicados). Cada nivel sube 10 el límite de sus estadísticas (de 99 a 109, 119 y 129), mejora sus estadísticas y le da 5 puntos más de entrenamiento. Los Leyenda que ya eran HÉROE pasan a Campeón, y sus estrellas, a los niveles siguientes.') },
      { icon: '👥', title: tr('Un solo jugador de cada'), text: tr('No puede haber dos veces el mismo personaje en tu equipo ni como Aura: ni dos Axel (Axel y Axel Encapuchado), ni dos Mark, ni una versión Oscuro junto a la normal, ni una fusión Miximax con uno de sus dos jugadores.') },
      { icon: '⚡', title: tr('Sin tirones con las combinadas'), text: tr('El juego ya no se traba al conseguir una técnica combinada.') },
      { icon: '❄', title: tr('Aiden en el Alpino'), text: tr('Aiden Froste juega ahora en el Alpino, con su hermano Shawn: sale en la máquina de la Invasión Alius y en el banner de equipo del Alpino.') },
    ],
    start: [],
  },
  {
    version: '1.77', date: '2026-11-04',
    title: tr('InaZurvivors Fix 1.77 — Manos con su color y técnicas nuevas'),
    tagline: tr('Cada portero con el color de su mano, y más técnicas redibujadas'),
    intro: tr('Un parche sobre la 1.76.'),
    features: [
      { icon: '✋', title: tr('Mano Mágica y Mano Celestial'), text: tr('Cada portero con su color, como en el anime: las de Mark son amarillo-naranja y las de Darren, azules (la mano y también el espíritu de la Mano Mágica).') },
      { icon: '💎', title: tr('Diamantes de Clario'), text: tr('Rayo de Diamante, Rayo de Diamante Curvo y Filo de Diamante: una noche violeta, un arco de luz y el balón convertido en un diamante tallado.') },
      { icon: '🐍', title: tr('Víbora de Orión'), text: tr('Yurika saca un clon oscuro de sí misma que chuta con ella; el balón vuela entre dos víboras de fuego rojo y negro.') },
      { icon: '🎵', title: tr('Himno de Atenea'), text: tr('Luz dorada, columnas de templo y un pentagrama que encandila a los rivales cercanos, que se ralentizan un momento.') },
    ],
    start: [],
  },
  {
    version: '1.76', date: '2026-11-04',
    title: tr('InaZurvivors 1.76 — Altar de despido'),
    tagline: tr('Echa a quien no te sirva y deja sitio a otro fichaje.'),
    intro: tr('Un altar nuevo, Leyendas que por fin se notan y varios arreglos que pedisteis.'),
    features: [
      { icon: '✖', title: tr('Altar de despido'), text: tr('Quédate un momento junto a él y elige a un compañero para echarlo de la partida (nunca al capitán). Se lleva sus técnicas y su parte de la vida, su hueco queda libre para otro fichaje y no vuelve a salir en esa partida.') },
      { icon: '★', title: tr('Leyendas más fuertes'), text: tr('Los Leyenda ya no se quedan en 95 por estadística: su media sube a 94-95 (Axel Encapuchado, 95). Los porteros Leyenda pegan mucho más con sus paradas, curan más y suman el escudo de todas ellas.') },
      { icon: '🔗', title: tr('Mejoras de técnicas combinadas'), text: tr('La carta de mejora de una técnica combinada dice qué gana: daño, recarga, rivales que atraviesa, tamaño de la explosión y, en La Tierra, cometas.') },
      { icon: '👥', title: tr('5 equipos en Mi Equipo'), text: tr('Guarda hasta 5 equipos distintos, cada uno con sus Auras y su formación, ponles nombre y cambia entre ellos con un toque. Y ahora, al quitar a un futbolista del equipo, su Aura se quita con él.') },
      { icon: '⚡', title: tr('Once técnicas redibujadas'), text: tr('Campo Umbrío, Círculo de Espadas, Llamarada atómica, Ruptura relámpago, Súper relámpago, Ataque Omega, Lanza de Odín, Sabiduría divina, Espada real, El ojo del huracán y Hora celestial, cada una como en su escena del anime. Lanza de Odín y El ojo del huracán pasan a ser de Bosque y Espada real de Montaña.') },
      { icon: '📚', title: tr('Colección'), text: tr('La Enciclopedia se ordena por rareza y tiene un filtro nuevo: «Se pueden mejorar», con los futbolistas que ya puedes ascender, hacer HÉROE o subir de estrella.') },
      { icon: '🔗', title: tr('Combinadas nuevas'), text: tr('Zero Magnum de Bailong y Tezcat, como en la película de GO. La Aurora ahora también la hacen Byron y Tezcat. Súper relámpago pasa a ser la combinada de Mark y Axel. Y los hermanos Shawn y Aiden tienen dos: Lanza Nórdica Congelada y Frente Frío; en cada partida te sale una de las dos.') },
      { icon: '🌠', title: tr('Descenso Estelar y Mano Celestial X'), text: tr('Redibujadas desde su escena: Xavier hace caer una roca envuelta en luz morada desde un cielo estrellado, y la Mano Celestial X es ahora una mano gigante de luz roja.') },
      { icon: '💥', title: tr('Big Bang'), text: tr('Ahora explota en el primer rival que toca y daña a todos los que pilla su explosión, tan grande como se ve.') },
      { icon: '🔥', title: tr('Fuego cruzado renovado'), text: tr('Redibujado desde la escena del anime: Axel se envuelve en una esfera de fuego y Shawn en una de hielo, giran en un cielo estrellado entre cintas de hielo y chutan juntos un solo balón, que vuela con el fuego y el hielo trenzados y estalla en una X.') },
      { icon: '👤', title: tr('Perfiles del ranking'), text: tr('Al abrir a un jugador del ranking ves su ficha igual que la tuya: banner, marco, escudo, equipo favorito, su mejor futbolista con su media, fichajes, colección, logros y héroes, además de su equipo y sus mejores marcas.') },
      { icon: '🔧', title: tr('Arreglos'), text: tr('Quitar la sacudida de cámara funciona de verdad, también desde la pausa y en las técnicas Keshin y especiales. Las resonancias ya no tapan las bajas. Axel Encapuchado ya no parpadea al correr.') },
    ],
    start: [],
  },
  {
    version: '1.75', date: '2026-11-04',
    title: tr('InaZurvivors 1.75 — Banner de agradecimiento'),
    tagline: tr('¡Gracias por ser más de 50 personas jugando!'),
    intro: tr('Para celebrarlo llega un banner especial durante una semana, con futbolistas que solo salen ahí, y un regalo para todos.'),
    features: [
      { icon: '♥', title: tr('Banner de agradecimiento'), text: tr('Del 4 de noviembre a las 15:00 durante 7 días. Levi, Eren, Mikasa, Armin y Erwin de Ataque a los Titanes; Meliodas, Escanor y Ban de Los Siete Pecados Capitales; y Axel Encapuchado, con su sudadera de Okinawa. Todos Legendarios (Axel, Leyenda) y solo salen aquí.') },
      { icon: '◆', title: tr('Fichas de evento'), text: tr('El banner se paga con fichas de evento: 15 la tirada y 150 el ×10. Cada partida en Rango S o X te da tantas fichas de evento como fichas normales mientras dura el evento.') },
      { icon: '🎁', title: tr('Código GRACIAS'), text: tr('Canjéalo en CÓDIGOS: un ×10 gratis del Banner de agradecimiento y 10.000 monedas.') },
      { icon: '🔗', title: tr('Técnicas combinadas nuevas'), text: tr('Mikasa, Armin y Eren lanzan Big Bang; Escanor, Ban y Meliodas, La Tierra. Y Fuego total (Xavier, Austin y Axel), que Axel Encapuchado también lanza en solitario.') },
      { icon: '◈', title: tr('Elemento Neutro'), text: tr('Llega el quinto elemento, el Neutro (el cubo morado): ni fuerte ni débil contra nadie. Meliodas es Neutro, y las técnicas que la wiki marca como Vacío también, como Ataque Omega, Regate supersónico o Salto dimensional.') },
    ],
    start: [],
  },
  {
    version: '1.7', date: '2026-11-05',
    title: tr('InaZurvivors 1.7 — Camino de arenas'),
    tagline: tr('Seis arenas nuevas y un camino que se pone más difícil a cada paso'),
    intro: tr('Las arenas ya no son una lista: son un recorrido, del parque del río hasta el bosque del Fuji.'),
    features: [
      { icon: '🗺', title: tr('Camino de arenas'), text: tr('El selector es ahora un camino con 12 paradas. Cada arena abre la siguiente, y el color del camino pasa de verde a rojo y morado según aprieta la dificultad. Toca una parada para ver su jefe, su duración y cuánto más fuertes son los rivales.') },
      { icon: '★', title: '6 arenas nuevas', text: tr('Ribera del río, Parque de los Ciervos (Nara), Gran Llanura Nevada, Naniwaland, Instituto Yokato y Mar de Árboles, con la Tormenta de Géminis, Polvo de Diamantes, el Triple C, Épsilon, Prominence y Génesis.') },
      { icon: '🔥', title: tr('Dificultad por etapa'), text: tr('Cada parada del camino endurece a los rivales: de la primera a la última, hasta +66% de vida y +44% de daño, además del rango que elijas.') },
      { icon: '🏖', title: tr('Isla Mary Times'), text: tr('Ya se puede bajar a la playa: la ladera de césped y el camino de arena dejaban de ser un muro invisible.') },
      { icon: '🏅', title: tr('Logros'), text: tr('Un logro por cada arena nueva y uno por completar el camino entero.') },
      { icon: '🔗', title: tr('Pistas de técnicas combinadas'), text: tr('Las cartas de subir nivel que acercan una técnica combinada llevan una franja dorada que dice cuál y qué nivel pide. En el HUD, las técnicas que hay que subir van marcadas, y en la pausa ves cada combinada con lo que le falta a cada jugador.') },
      { icon: '✚', title: tr('Revivir a la vista'), text: tr('Debajo de la vida de tu capitán ves cuántas cargas de Revivir te quedan.') },
      { icon: '🏆', title: tr('Ranking'), text: tr('El ranking volvía a no cargar: un guardado desfasado en la nube se reintentaba sin parar y bloqueaba el servidor. Arreglado.') },
    ],
    start: [],
  },
  {
    version: '1.66', date: '2026-11-05',
    title: tr('InaZurvivors Fix 1.66 — Escudo sobre el marco'),
    tagline: tr('El escudo de tu equipo vuelve a verse encima del marco en tu perfil'),
    intro: tr('Un parche pequeño sobre la 1.65.'),
    features: [
      { icon: '◎', title: tr('Escudo y marco'), text: tr('Con un marco puesto, el escudo de tu equipo quedaba por debajo del marco en la cabecera de tu perfil. Ahora va por encima.') },
    ],
    start: [],
  },
  {
    version: '1.65', date: '2026-11-05',
    title: tr('InaZurvivors 1.65 — Banners (semiactualización)'),
    tagline: tr('Banners y marcos de perfil para lucir en el ranking y en tu perfil, y un evento de 3 días con veinte premios nuevos'),
    intro: tr('Una semiactualización para presumir de club: quince banners al estilo Inazuma que cuelgan junto a tu nombre.'),
    features: [
      { icon: '⚑', title: tr('Banners de perfil'), text: tr('Cintas a lo ancho, con su emblema y su corte en cola de golondrina: ocupan tu fila entera en el ranking del menú, en la pantalla de ranking, en tu perfil y en el perfil que abren los demás. Equípalos o quítalos desde Perfil.') },
      { icon: '🛒', title: tr('En la tienda'), text: tr('Banderín del Raimon (Común, 2.500 monedas), Relámpago Inazuma (Raro, 8.000) y Llama del Goleador (Épico, 20.000), en la sección «Banners de perfil» de la tienda.') },
      { icon: '★', title: tr('Logros'), text: tr('Caravana Inazuma (Legendario) al conseguir 200 futbolistas, y Once de Leyenda (Leyenda) al conseguir tu primer futbolista Leyenda. Se entregan solos.') },
      { icon: '◎', title: tr('Marcos de perfil'), text: tr('Quince marcos para tu icono, con llamas, rayos, hielo, estrellas o alas: rodean tu icono en el ranking y en los perfiles. En la tienda el Marco del Raimon (2.000), el del Trueno (6.000) y el Llameante (15.000); por logro el de la Caravana (200 futbolistas) y el de Leyenda (un Leyenda).') },
      { icon: '✦', title: tr('Evento: Banners y marcos de leyenda'), text: tr('Solo 3 días. Tirada con monedas: 1.500 la simple y 10.000 la ×10. Diez banners y diez marcos exclusivos de Común a Legendario, y los dos Míticos Supernova Oscura, banner y marco, que solo salen aquí (3% cada uno). Un premio repetido devuelve monedas.') },
      { icon: '⚡', title: tr('Regates contra jefes'), text: tr('Los compañeros con regates ya no se quedan pegados a un jefe hasta tumbarlo: hacen su regate, vuelven a la formación y repiten.') },
    ],
    start: [],
  },
  {
    version: '1.6', date: '2026-11-05',
    title: tr('InaZurvivors 1.6 — Campo de entrenamiento'),
    tagline: tr('Prueba cualquier técnica de tus futbolistas al nivel que quieras, combinadas incluidas, y abre el perfil de cualquier jugador del ranking'),
    intro: tr('Dos novedades para conocer mejor tu club y el de los demás: un campo donde probar técnicas sin presión y los perfiles de los otros jugadores.'),
    features: [
      { icon: '◎', title: tr('Campo de entrenamiento'), text: tr('En el menú, Tu club » Entrenamiento. Elige hasta cinco de tus futbolistas, qué técnicas usa cada uno (hasta cuatro, también las de su Aura) y a qué nivel, del 1 al 10.') },
      { icon: '✦', title: tr('Combinadas a tu gusto'), text: tr('Si los futbolistas que eliges pueden hacer una técnica combinada juntos (o con sus Auras), puedes activarla y elegir su nivel. Si falta alguien, te dice quién.') },
      { icon: '♥', title: tr('Sin presión'), text: tr('En el entrenamiento nadie recibe daño y siempre hay rivales a los que apuntar. No da recompensas, ni cuenta para misiones ni para el ranking. Sales desde Pausa.') },
      { icon: '⌕', title: tr('Filtros en la tienda de técnicas'), text: tr('Busca futbolistas por nombre o por técnica y filtra tu plantilla por rareza, elemento, tipo de técnica o solo los que aún tienen algo por comprar.') },
      { icon: '☺', title: tr('Perfiles de jugadores'), text: tr('Toca un nombre en el ranking para ver su perfil: icono, escudo, equipo favorito, partidas y victorias, su equipo con capitán, Auras y estrellas, y sus mejores marcas.'), online: true },
    ],
    start: [],
  },
  {
    version: '1.53', date: '2026-11-05',
    title: tr('InaZurvivors Fix 1.53 — Vuelve el título'),
    tagline: tr('La pantalla de título se ve otra vez, y quien ascendió a Drakul recibe 3 copias'),
    intro: tr('Un parche rápido sobre el 1.52.'),
    features: [
      { icon: '▶', title: tr('Pantalla de título'), text: tr('Al volver al juego, la pantalla de «¡Hola de nuevo!» se quedaba en blanco sobre el estadio y no se veía el botón para continuar. Ya se ve.') },
      { icon: '◆', title: tr('Técnica inicial'), text: tr('En Mi Equipo ya no se puede elegir para empezar una técnica que aún no está desbloqueada: solo las disponibles desde el nivel 1 o las compradas en la tienda de técnicas.') },
      { icon: '●', title: tr('La Tierra'), text: tr('Rehecha según su escena: el aura crece y crece, aparece el planeta con su órbita y estalla en cometas de luz en todas direcciones, más a cada nivel.') },
      { icon: '✊', title: tr('Puño de Furia'), text: tr('Mark cambia La Tierra (que es solo la combinada con Axel y Shawn) por Puño de Furia, con animación nueva según su escena: aura dorada, el gigante dorado y su puñetazo. En partida aparece desde el nivel 5.') },
      { icon: '✦', title: tr('Remate caótico'), text: tr('Byron necesita Disparo sagrado (nivel 3), no su técnica más fuerte.') },
      { icon: '▲', title: tr('HÉROE más caro desde abajo'), text: tr('Llegar a HÉROE con un futbolista nacido Común, Raro o Épico cuesta el doble de duplicados: 20, 16 y 12 (antes 10, 8 y 6). Legendarios, Míticos y Leyendas no cambian.') },
      { icon: '◎', title: tr('Máquina Chrono Stone'), text: tr('Pasa a ser la máquina más cara: 100 fichas la tirada y 1000 la ×10, con muchos menos Raros (55%) y más Épicos (30%), Legendarios (11%) y Míticos (4%). Mecha-Mark sale cuatro veces menos que otro Raro.') },
      { icon: '✷', title: tr('Supernova'), text: tr('Crece con el nivel: la esfera de materia oscura y la cruz del chute son mucho más grandes a nivel 10, y su golpe abarca más.') },
      { icon: '★', title: tr('Compensación de Drakul'), text: tr('Si ascendiste a Desmodus Drakul cuando era Raro, recibes 3 copias suyas ahora que es Legendario.') },
    ],
    start: [],
  },
  {
    version: '1.52', date: '2026-11-05',
    title: tr('InaZurvivors Fix 1.52 — Ascensión paso a paso'),
    tagline: tr('Ascender sube de rareza de una en una hasta Mítico, y Drakul y Yurika estrenan rareza'),
    intro: tr('Un parche corto para la ascensión, que se saltaba rarezas, y dos rarezas corregidas.'),
    features: [
      { icon: '▲', title: tr('Ascensión paso a paso'), text: tr('Cada ascensión sube una rareza (Común, Raro, Épico, Legendario, Mítico) y sus estadísticas con ella; HÉROE llega después de Mítico. Antes un Épico ascendía una vez y pasaba directo a HÉROE.') },
      { icon: '★', title: tr('Rarezas corregidas'), text: tr('Desmodus Drakul pasa de Raro a Legendario y Yurika Beor de Legendario a Mítico.') },
    ],
    start: [],
  },
  {
    version: '1.51', date: '2026-11-05',
    title: tr('InaZurvivors Fix 1.51 — Combinadas más fáciles, técnicas como en el anime y adiós a las alas'),
    tagline: tr('Las dos técnicas combinadas de Torch y Gazelle redibujadas mirando sus escenas, y Gazelle vuelve a empezar con su Balón Iceberg'),
    intro: tr('Un parche para dos técnicas combinadas que no se parecían a las del anime, y para un fallo que impedía aprender Ventisca de fuego.'),
    features: [
      { icon: '🔥', title: tr('Ventisca de fuego'), text: tr('Torch y Gazelle saltan envueltos en un torbellino de ventisca, chutan a la vez en un anillo de fuego con rayos dorados y el balón sale con una gran espiral de fuego y viento helado detrás.') },
      { icon: '☀', title: tr('Remate caótico'), text: tr('El balón sube y se convierte en un sol, los tres suben entre llamas y chutan a la vez en un abanico de destellos dorados; un fogonazo y el balón sale en un remolino de hielo y fuego.') },
      { icon: '💥', title: tr('Big Bang'), text: tr('Nueva técnica combinada de Xavier, Jude y Shawn: un átomo que se forma en un vórtice, crece hasta ser un sol y sale con una estela de fuego enorme hasta una explosión que lo llena todo.') },
      { icon: '🌌', title: tr('Supernova'), text: tr('La X de energía del chute y la esfera de materia oscura con su ojo rojo, como en el anime. 2 esferas a nivel 5 y 3 a nivel 10, cada una a un rival.') },
      { icon: '👥', title: tr('Contrapartes'), text: tr('Xene, Kira Hiroto y Jordan + Xavier cuentan como Xavier en las técnicas combinadas, y Shawn + Axel como Shawn.') },
      { icon: '❄', title: tr('Gazelle con su Balón Iceberg'), text: tr('Gazelle empieza con Balón Iceberg: Ventisca de fuego es una técnica combinada, no suya sola.') },
      { icon: '🔗', title: tr('Combinadas más fáciles'), text: tr('Las de dos piden una técnica a nivel 3 y otra a nivel 5; las de tres, dos a nivel 3 y una a nivel 5. Ventisca de fuego ya se puede aprender (pedía una técnica que Torch no tiene).') },
      { icon: '✨', title: tr('Sin alas'), text: tr('Las técnicas divinas (celestial, sagrada, ángel...) abren un círculo de luz con haces que caen alrededor, en vez de las alas de ángel. Las de sombra tampoco sacan alas.') },
      { icon: '♛', title: tr('Ranking justo'), text: tr('Solo cuentan para el ranking las partidas completadas: perder o abandonar ya no sube marcas.'), online: true },
    ],
    start: [],
  },
  {
    version: '1.5', date: '2026-11-05',
    title: tr('InaZurvivors 1.5 — Auras'),
    tagline: tr('Cada futbolista puede llevar a otro como Aura: estadísticas hasta 120, técnicas heredadas y técnicas conjuntas con quien no está en el campo'),
    intro: tr('Llega la mayor novedad de estrategia hasta ahora. En Mi Equipo, cada plaza tiene una carta pequeña enganchada: su Aura. Pon ahí a un Legendario, Mítico o Leyenda de tu colección y tu futbolista ganará sus mejores estadísticas, dos de sus técnicas y su afinidad elemental. Y si los dos tienen historia juntos, más todavía.'),
    features: [
      { icon: '✦', title: tr('Auras'), text: tr('Arrastra un Legendario, Mítico o Leyenda a la carta pequeña de una plaza, o tócala y elígelo en tu colección. Cualquier futbolista puede llevar una, también un Común.') },
      { icon: '▲', title: tr('Hasta 120'), text: tr('El Aura suma el 15% de sus tres mejores estadísticas. Lo propio sigue en 99, pero con el Aura una estadística llega hasta 120, y en el combate se nota.') },
      { icon: '♥', title: tr('Compatibles'), text: tr('Si tienen historia (Axel y Shawn, Mark y Nathan, Jude y Celia...) el Aura da el 20%. Más de 20 parejas de técnica, amistad, familia o rivalidad.') },
      { icon: '⚡', title: tr('Técnicas heredadas'), text: tr('Dos técnicas del Aura: una empieza la partida en una ranura extra y la otra llega como carta al subir de nivel. No sustituyen a las suyas.') },
      { icon: '🔗', title: tr('Técnicas conjuntas con el Aura'), text: tr('Axel con Shawn de Aura puede lanzar Fuego cruzado: Shawn aparece a su lado para el tiro. La Tierra sigue pidiendo a Mark en el campo.') },
      { icon: '🌌', title: tr('La Aurora'), text: tr('Nueva técnica combinada de Xavier y Shawn, con cortinas de aurora en el cielo. También con Shawn como Aura de Xavier.') },
      { icon: '📊', title: tr('Gráficos a dos colores'), text: tr('El radar enseña en cian lo que aporta el Aura, y la ficha del Aura cada estadística como propia + Aura = total.') },
      { icon: '🏆', title: tr('Más logros'), text: tr('Logros de Auras, colección (Legendarios, Míticos, Leyendas, eras), combate (los cinco rangos, 200 jefes, 20 minutos) y progresión.') },
      { icon: '🌪', title: tr('Viento celestial nuevo'), text: tr('Sin alas: el viento se arremolina y sale como una ráfaga que dibuja una S hasta el rival y va golpeando todo lo que cruza.') },
      { icon: '🔥', title: tr('Tornado de fuego propio'), text: tr('El tirador gira dentro de una espiral de llamas y el balón sale envuelto en dos lenguas de fuego que estallan en un anillo de llamas.') },
      { icon: '🏆', title: tr('Logros con medalla'), text: tr('Cada logro enseña su categoría y su medalla (bronce, plata u oro), y al conseguir uno aparece el aviso «¡Logro conseguido!».') },
      { icon: '✨', title: tr('Pantalla de título'), text: tr('Al pulsar Continuar el logo sale disparado con un destello en vez de cortarse de golpe.') },
    ],
    start: [tr('Abre Mi Equipo y toca la carta «+ AURA» de una plaza.'), tr('Elige un Legendario o superior: los compatibles salen primero, con ♥.'), tr('Toca el Aura equipada para ver todo lo que aporta.')],
  },
  {
    version: '1.41', date: '2026-11-03',
    title: tr('InaZurvivors Fix 1.41 — Cartas de nivel que se dejan elegir'),
    tagline: tr('Las mejoras de la partida se eligen a la primera, las cartas se inclinan en 3D de verdad y los fixes tienen su propio color en el tablón'),
    intro: tr('Un parche corto para lo que más molestaba de la 1.4: algunas cartas de subir de nivel no hacían caso al pulsarlas.'),
    features: [
      { icon: '🃏', title: tr('Mejoras a la primera'), text: tr('Al pulsar una carta de nivel (o el hueco alrededor), se elige siempre. Antes, con la carta inclinada, el clic se perdía en media carta.') },
      { icon: '✦', title: tr('Inclinación 3D visible'), text: tr('Las cartas se inclinan hacia el ratón con más ángulo, una sombra que se mueve y un reflejo más marcado, sin temblar al pasar por el borde.') },
      { icon: '📰', title: tr('Fixes en naranja'), text: tr('En el tablón, los fixes (1.41, 1.32, 1.31…) van siempre en naranja con su llave inglesa; las actualizaciones (1.3, 1.4) siguen en verde.') },
    ],
    start: [],
  },
  {
    version: '1.4', date: '2026-11-03',
    title: tr('InaZurvivors 1.4 — Todo nuevo por dentro y por fuera'),
    tagline: tr('Menús, HUD, cartas de nivel, recompensas, pase y perfil rediseñados; técnica inicial para cada jugador y técnicas de Arion, Axel y Bai Long redibujadas'),
    intro: tr('Toda la interfaz se renueva: un menú principal más claro con tus botones agrupados, tu capitán en el centro del estadio, un ranking con podio, tiendas con tarjetas de producto, máquinas de fichajes con su estrella y arenas a pantalla grande. También en el móvil.'),
    features: [
      { icon: '▶', title: tr('Menú principal nuevo'), text: tr('Botón JUGAR grande, Mi Equipo con las caras de tu equipo, y el resto agrupado en Tu club, Fichajes y Competición, con iconos nuevos. Noticias, Ajustes, sonido y reportar un bug, arriba a la derecha.') },
      { icon: '♛', title: tr('Ranking con podio'), text: tr('Los tres primeros en un podio con su capitán, y filtros de un toque por puntos, rango, tiempo, daño y arena.'), online: true },
      { icon: '◎', title: tr('Máquinas de fichajes'), text: tr('Cada máquina enseña a su mejor futbolista y su precio; la elegida, sus destacados, precios y garantía de un vistazo.') },
      { icon: '★', title: tr('Tiendas'), text: tr('Ofertas como tarjetas de producto con el color de su rareza. En la tienda de técnicas eliges futbolista en una lista y ves cada técnica con sus manuales.') },
      { icon: '⚽', title: tr('Arenas y dificultad'), text: tr('Las arenas con su mapa en grande, duración, rivales y jefe, y los rangos como insignias.') },
      { icon: '✦', title: tr('Todo a juego'), text: tr('Barra de título, paneles, botones, pestañas, misiones y mejoras con el mismo estilo, también en el móvil.') },
      { icon: '⚡', title: tr('HUD y cartas de nivel'), text: tr('Vida con corazón, reloj que se llena hasta el jefe, formaciones en un interruptor y fichas del equipo con sus técnicas. Las cartas de subir de nivel entran boca abajo, se dan la vuelta y se inclinan en 3D.') },
      { icon: '★', title: tr('Técnica inicial'), text: tr('En Mi Equipo eliges con qué técnica empieza cada futbolista (no solo el capitán).') },
      { icon: '🎁', title: tr('Recompensas con chispa'), text: tr('Misiones y logros con sello «¡COBRADA!», monedas que vuelan al monedero y un resumen con confeti. Pase semanal y perfil rediseñados; el equipo favorito ya es para siempre.') },
      { icon: '🔥', title: tr('Técnicas como en el anime'), text: tr('Viento celestial, Tormenta, tornado, huracán, Tormenta de fuego, Ciclón blanco y Brisa deslizante, redibujadas a partir de sus escenas.') },
      { icon: '🛠', title: tr('Correcciones'), text: tr('Arion vuelve a ser de Aire y otros 11 futbolistas tienen su elemento correcto; avisos que salían sin nada; HUD del móvil sin solapes.') },
    ],
    start: [tr('Pulsa JUGAR'), tr('Mira el podio en Ranking')],
  },
  {
    version: '1.32', date: '2026-11-02',
    title: tr('InaZurvivors Fix 1.32 — Tablón de noticias'),
    tagline: tr('Tablón de noticias, tarjetas rediseñadas como cromos y un Mi Equipo más cómodo que enseña tus técnicas combinadas'),
    intro: tr('Novedades se convierte en Noticias: a la izquierda tienes todas las entradas, con su etiqueta y su fecha, y a la derecha la noticia completa. Ahí verás los avisos y novedades del desarrollo y el registro de todas las actualizaciones desde la v1.0.'),
    features: [
      { icon: '📰', title: tr('Tablón de noticias'), text: tr('Lista de noticias con etiquetas (Novedad, Aviso, Actualización, Evento), noticias fijadas, fecha y aviso de las que aún no has leído.') },
      { icon: '📜', title: tr('Registro completo'), text: tr('Todas las actualizaciones públicas, de la v1.0 a hoy, se quedan guardadas para consultarlas cuando quieras.') },
      { icon: '🃏', title: tr('Tarjetas nuevas'), text: tr('Rediseñadas como cromos: cada rareza tiene su propio marco (bronce, plata, amatista, oro, holográfico, aurora y fuego para HÉROE), con el retrato sobre su elemento, media, estadísticas y efectos de brillo, holografía y chispas.') },
      { icon: '🔗', title: tr('Técnicas combinadas a la vista'), text: tr('Mi Equipo enseña arriba las sinergias y qué futbolistas pueden hacer juntos una técnica combinada, y marca en tu colección a quien la completaría.') },
      { icon: '♜', title: tr('Mi Equipo más cómodo'), text: tr('Coge las tarjetas y muévelas de verdad a sus plazas o entre ellas; o pulsa para añadir y quitar. Autocompletar con tus mejores, Vaciar, y orden por media, rareza o nombre.') },
    ],
    start: [tr('Abre Noticias desde el menú'), tr('Lee las que tienen el punto de no leída')],
  },
  {
    version: '1.31', date: '2026-11-02',
    title: tr('InaZurvivors Fix 1.31 — Pingüinos, sagas y ranking por puntos'),
    tagline: tr('Una máquina por saga con precios claros, técnicas de pingüinos, flores y tiburones dibujadas, ranking por puntos y muchos más logros'),
    intro: tr('Cada saga tiene su máquina de fichajes y cuanto más Míticos tiene, más cuesta. Los Pingüinos emperador, Tiburón de las profundidades, Lecho de rosas y compañía se ven como en la serie. El ranking ordena por puntos (el rango es lo que más cuenta) y se puede filtrar por tiempo, daño o rango.'),
    features: [
      { icon: '◎', title: tr('Una máquina por saga'), text: tr('Fútbol Frontier, Alius, FFI, GO, Chrono Stone, Galaxy, Ares, Orion y Fichatrón. Precio redondo según sus Míticos: 5, 10, 15 o 20 fichas.') },
      { icon: '🐧', title: tr('Técnicas de la naturaleza'), text: tr('Pingüinos emperador (n.º 1, 2, 3, 7 y X), Pingüino espacial, perfecto y aéreo, Mano de pingüinos, rosas, flores, hojas, tiburón, orca y ballena, cada una como en la wiki.') },
      { icon: '♛', title: tr('Ranking por puntos'), text: tr('Puntos = (segundos × 10 + √daño × 2) × rango. También puedes ordenar por tiempo, daño o rango, y filtrar por arena y rango.'), online: true },
      { icon: '★', title: tr('Más logros'), text: tr('Unos 70 logros en tres niveles (10, 20 y 50 fichas).') },
      { icon: '⚡', title: tr('Sinergias visibles'), text: tr('Resonancia de elementos, química de club y sinergia del capitán, grandes en la partida y en Mi Equipo.') },
      { icon: '▲', title: tr('Legendarios y Míticos más fuertes'), text: tr('Legendarios con medias de 80 y pico, Míticos cerca de 90; ascender pide menos duplicados.') },
      { icon: '★', title: tr('Estrellas de héroe'), text: tr('Un Mítico o una Leyenda asciende directamente a HÉROE, y cada HÉROE gana hasta 3 estrellas de héroe con más duplicados. Los Míticos que ya habías ascendido pasan a HÉROE.') },
      { icon: '🛡', title: tr('Blindaje'), text: tr('Nueva mejora permanente y nueva carta en la partida que restan daño fijo a cada golpe que recibe el capitán.') },
      { icon: '⏭', title: tr('Gacha más claro'), text: tr('Al saltar ves todo lo que has fichado; estrellas dibujadas y el brillo ya no tapa al jugador.') },
      { icon: '♜', title: tr('Retratos de IE3 con sus colores'), text: tr('Cada equipo pinta su torso con su propia paleta de la ROM.') },
    ],
    start: [tr('Prueba la máquina de tu saga favorita'), tr('Mira las sinergias en Mi Equipo'), tr('Busca tu posición en el ranking por puntos')],
  },
  {
    version: '1.3', date: '2026-11-02',
    title: tr('InaZurvivors 1.3 — Asciende, entrena y juega más duro'),
    tagline: tr('Todos pueden llegar a HÉROE, los duplicados están equilibrados, los rivales aprietan más y las equipaciones de IE3 por fin cuadran'),
    intro: tr('Cualquier futbolista, también los Comunes, puede ascender y convertirse en HÉROE con sus duplicados; cuanto más fácil es que salga, más copias pide. Los bustos de Inazuma Japón, Zero y el resto de equipos de IE3 llevan su propia equipación, y el gacha se salta con Espacio.'),
    features: [
      { icon: '▲', title: tr('Ascensión para todos'), text: tr('Ascendido (una rareza más, hasta Mítico) y HÉROE para cualquier futbolista, con un coste según su rareza.') },
      { icon: '★', title: tr('Duplicados equilibrados'), text: tr('Las estrellas de los Comunes cuestan más copias y las copias sobrantes se guardan para ascender.') },
      { icon: '♜', title: tr('Bustos de IE3 corregidos'), text: tr('Inazuma Japón, Zero y los demás equipos de IE3 con su equipación de verdad.') },
      { icon: '⏭', title: tr('Gacha más ágil'), text: tr('Espacio o Intro saltan la animación y aceptan la tarjeta; Esc salta toda la tirada ×10.') },
      { icon: '✦', title: tr('Talentos claros'), text: tr('Al mejorar un talento ves lo que gana de verdad; ¡Resurgir! cura más con cada nivel.') },
      { icon: '☠', title: tr('Más reto'), text: tr('Los rivales se endurecen cada minuto y la recta final llega antes; sin nada que mejorar, subir de nivel te cura directamente.') },
      { icon: '◎', title: tr('Más fichas, precios claros'), text: tr('Una tirada cuesta 10 fichas y diez, 100; las partidas largas pagan muchas más fichas.') },
      { icon: '⚑', title: tr('Cada uno en su máquina'), text: tr('Los futbolistas de GO y Victory Road ya solo salen en la máquina de su era.') },
      { icon: '▲', title: tr('Estadísticas por rareza y entrenamiento'), text: tr('Cada rareza tiene su banda de estadísticas, ascender las sube y puedes repartir hasta 20 puntos con Fichas de entrenamiento.') },
    ],
    start: [tr('Entrena a tu capitán en su ficha'), tr('Mira qué futbolistas puedes ascender en la Enciclopedia'), tr('Tira en la máquina y pulsa Espacio')],
  },
  {
    version: '1.22', date: '2026-11-02',
    title: tr('InaZurvivors Fix 1.22 — Tarjetas, estadísticas y un gacha memorable'),
    tagline: tr('Cada rareza se ve distinta, las estadísticas por fin cuentan y conseguir un Legendario es un momento'),
    intro: tr('Las tarjetas tienen un lenguaje propio por rareza y ya no cortan sus efectos al seleccionarlas. Las estadísticas de cada futbolista afectan a la partida y se explican en su ficha, donde además puedes comparar dos jugadores. Los Legendarios, Míticos y Leyendas llegan con una escena propia.'),
    features: [
      { icon: '★', title: tr('Gacha nuevo'), text: tr('Apertura rápida para Común, Raro y Épico; para Legendario, Mítico y Leyenda, tu futbolista entra en silueta y usa su técnica emblemática para romper la cápsula.') },
      { icon: '◆', title: tr('Tarjetas por rareza'), text: tr('Remates para Raro, pulso de energía para Épico, doble marco dorado para Legendario, holográfico con chispas para Mítico y aro de luz con corona para Leyenda.') },
      { icon: '▲', title: tr('Estadísticas reales'), text: tr('Tiro, Control, Defensa, Físico, Velocidad, Agallas y Aguante cambian la partida; la ficha dice cuánto, y puedes comparar dos futbolistas.') },
      { icon: '♜', title: tr('Bustos con equipación'), text: tr('Los retratos llevan la equipación de los equipos de IE3, Zero incluido.') },
      { icon: '⚡', title: tr('Tormenta de fuego'), text: tr('Con su Majin de fuego, el giro y la volea.') },
      { icon: '✦', title: tr('HUD móvil'), text: tr('Panel compacto, minimapa sin solapes y compañeros que se distinguen.') },
      { icon: '♟', title: tr('Formaciones ajustadas'), text: tr('Ofensiva, equilibrada y defensiva siguen marcando la diferencia, pero ya no deciden la partida solas.') },
    ],
    start: [tr('Tira en la máquina de fichajes'), tr('Compara a dos futbolistas en la Enciclopedia'), tr('Prueba a Axel con Tormenta de fuego')],
  },
  {
    version: '1.21', date: '2026-11-02',
    title: tr('InaZurvivors Fix 1.21 — Talentos, tarjetas y equipaciones de IE3'),
    tagline: tr('Talentos que se notan, tarjetas que brillan y 54 equipaciones nuevas'),
    intro: tr('Los talentos funcionan siempre y con sus nombres de la saga, las técnicas básicas dejan sitio a talentos, las tarjetas brillan según su rareza y casi todos los equipos de IE3 estrenan su equipación. Los rivales pegan más fuerte.'),
    features: [
      { icon: '✦', title: tr('Talentos de verdad'), text: tr('Siempre activos, con sus nombres: Femme fatale, Casanova, Ultratécnica, Carga elemental, Mejor garantía, Gafe...') },
      { icon: '★', title: tr('Tarjetas nuevas'), text: tr('Brillo según la rareza, media de estadísticas y radar en la ficha y en tu equipo.') },
      { icon: '♜', title: tr('Equipaciones de IE3'), text: tr('Earth Eleven, Zero, Protocol Omega, Orion y muchas más, con los colores del juego.') },
      { icon: '⚡', title: tr('Técnicas'), text: tr('Nombres de la saga en español y Tiro Supermasivo con animación propia.') },
      { icon: '▲', title: tr('Más reto'), text: tr('Los rivales pegan más y tus compañeros suman menos vida.') },
      { icon: '◆', title: tr('Móvil'), text: tr('La interfaz se ajusta sola a pantallas pequeñas.') },
    ],
    start: [tr('Mira el radar de tus futbolistas en la Enciclopedia'), tr('Prueba una equipación de IE3'), tr('Sobrevive a la recta final')],
  },
  {
    version: '1.2', date: '2026-11-02',
    title: tr('InaZurvivors v1.2 — Miximax, técnicas propias y tres arenas nuevas'),
    tagline: tr('Las fusiones llegan como Míticos, cada futbolista lleva sus técnicas y hay tres arenas más'),
    intro: tr('Tezcat + Bailong, Mark + Arion y las demás fusiones Miximax ya se pueden fichar. Casi todo el plantel recupera sus técnicas firma, Ares y Orion incluidos, y estrenamos el Parque del Alpino, el Claustro Sagrado y la Isla Mary Times.'),
    features: [
      { icon: '★', title: tr('Miximax Míticos'), text: tr('36 formas Miximax, todas Mítico, con las técnicas de su forma.') },
      { icon: '⚡', title: tr('Técnicas propias'), text: tr('Todos con cuatro técnicas: Rayo de Diamante de Clario, Tiro supermasivo de Flora y muchas más.') },
      { icon: '◆', title: tr('Tres arenas nuevas'), text: tr('Parque del Alpino, Claustro Sagrado e Isla Mary Times, cada una con sus rivales y su jefe.') },
      { icon: '♜', title: tr('Estadio Zeus renovado'), text: tr('Un gran estadio dorado y azul.') },
      { icon: '▲', title: tr('Recta final'), text: tr('Los últimos minutos antes del jefe aprietan: más rivales, con más vida y más daño.') },
      { icon: '☼', title: tr('Economía'), text: tr('Las monedas cuestan un poco más de ganar, en partidas y misiones.') },
      { icon: '✦', title: tr('Mejor en móvil'), text: tr('Subida de nivel, resultados, barra del jefe y selector de dificultad caben y se leen.') },
    ],
    start: [tr('Busca un Miximax en los fichajes'), tr('Mira las técnicas nuevas de tus futbolistas en la Enciclopedia'), tr('Supera el Estadio Zeus para abrir el Parque del Alpino')],
  },
  {
    version: '1.12', date: '2026-11-02',
    title: tr('InaZurvivors Fix 1.12 — Más impacto, mejor en móvil'),
    tagline: tr('Técnicas combinadas nuevas, tienda renovada, códigos de regalo y un menú con ranking y pase a lo grande'),
    intro: tr('El combate pega más fuerte, llegan El Fénix, La Tierra y Remate caótico, y los eventos tienen a su robot. Además: tienda con diez ofertas, códigos promocionales, una dificultad más progresiva y un móvil mucho más cómodo.'),
    features: [
      { icon: '★', title: tr('Técnicas combinadas'), text: tr('El Fénix, La Tierra, Remate caótico, Ventisca de fuego y La Tierra ∞, cada una con su animación.') },
      { icon: '⚡', title: tr('Más impacto'), text: tr('Críticos, barridas de grupos y técnicas evolucionadas que se notan al golpear.') },
      { icon: '☼', title: tr('Tienda renovada'), text: tr('Seis ofertas diarias, dos destacadas, una de tu equipo y una semanal.') },
      { icon: '♛', title: tr('Ranking y pase'), text: tr('Grandes y a la vista en el menú, con podio y los siete días del pase.') },
      { icon: '✉', title: tr('Códigos'), text: tr('Canjea regalos desde el menú. Una vez por cuenta.') },
      { icon: '◆', title: tr('Eventos'), text: tr('El robot de las cadenas de partidos, flechas más claras y paneles que no tapan nada.') },
      { icon: '▲', title: tr('Dificultad y móvil'), text: tr('Curva más suave al principio y controles táctiles para todo.') },
    ],
    start: [tr('Reclama tu pase semanal desde el menú'), tr('Canjea tu código en CÓDIGOS'), tr('Junta a Erik, Bobby y Mark para El Fénix')],
  },
  {
    version: '1.11', date: '2026-11-01',
    title: tr('InaZurvivors Fix 1.11 — El capitán manda'),
    tagline: tr('Solo tu capitán recibe daño, gachas por saga y un pase semanal gratis'),
    intro: tr('Tus compañeros son apoyo invulnerable y solo el capitán puede caer. Llegan gachas por saga y por equipo con probabilidades exactas, un pase semanal gratuito, más misiones, objetos y mejoras, y una economía más exigente.'),
    features: [
      { icon: '♜', title: tr('Solo el capitán'), text: tr('Los compañeros no reciben daño ni bloquean tiros; la formación te da extras de ataque o de defensa.') },
      { icon: '◎', title: tr('Gachas por saga'), text: tr('Inazuma Eleven, GO y Victory Road, más una por equipo; probabilidades exactas a la vista.') },
      { icon: '✦', title: tr('Pase semanal'), text: tr('Siete recompensas gratis: tiradas, monedas y futbolistas Épico o superior.') },
      { icon: '☼', title: tr('Tienda ampliada'), text: tr('Diez ofertas al día con destacado, oferta y un fichaje de tu equipo favorito.') },
      { icon: '✚', title: tr('Revivir y más objetos'), text: tr('Revivir, Barrera, Protección elemental, Cazador de élites y más.') },
      { icon: '✖', title: tr('Causa de la derrota'), text: tr('Sabrás qué te derribó y cómo evitarlo.') },
      { icon: '▲', title: tr('HUD nuevo'), text: tr('Vida y experiencia grandes, estado crítico y escudo del equipo.') },
      { icon: '⚡', title: tr('Técnicas'), text: tr('Araña Gigante, Mordisco de serpiente y Telaraña con efectos propios; nivel visible (+X, Lv X o GX).') },
    ],
    start: [tr('Elige tu formación: ahora cambia cómo protegen tus compañeros'), tr('Reclama el día 1 del pase semanal'), tr('Prueba la gacha de tu equipo favorito')],
  },
  {
    version: '1.1', date: '2026-11-01',
    title: tr('InaZurvivors v1.1 — Más técnicas, más fichajes'),
    tagline: tr('Técnicas de GO, nueva máquina de fichajes y vuelve la introducción'),
    intro: tr('Los futbolistas de GO, Chrono Stone y Galaxy aprenden sus técnicas de los juegos originales, la máquina de fichajes gira como una de verdad y conseguir fichas es más rápido.'),
    features: [
      { icon: '⚡', title: tr('Técnicas de GO'), text: tr('Hasta cuatro técnicas jugables por futbolista de GO, Chrono Stone y Galaxy.') },
      { icon: '◎', title: tr('Máquina nueva'), text: tr('Manivela, cápsula que rueda y apertura con la intensidad de su rareza.') },
      { icon: '▲', title: tr('Más fichas'), text: tr('La tirada cuesta 8 fichas y las primeras partidas dan un extra.') },
      { icon: '★', title: tr('Basara'), text: tr('Los Basara de Victory Road son, como mínimo, Legendarios.') },
      { icon: '▶', title: tr('Introducción'), text: tr('Vuelve la presentación animada al abrir el juego.') },
    ],
    start: [tr('Abre el juego y disfruta la introducción'), tr('Pulsa Continuar con tu club'), tr('Prueba la nueva máquina de fichajes')],
  },
  {
    version: '1.0', date: '2026-11-01',
    title: tr('InaZurvivors v1.0 — ¡Comienza la aventura!'),
    tagline: tr('La primera versión pública'),
    intro: tr('Un fangame roguelite de supervivencia inspirado en el universo de Inazuma Eleven: recluta futbolistas, mejora sus supertécnicas y aguanta oleadas de rivales cada vez más duras.'),
    features: [
      { icon: '◆', title: tr('Más de 2.000 futbolistas'), text: tr('Catalogados por equipo y saga, de Raimon al Mundial y la era GO.') },
      { icon: '◎', title: tr('Máquina de fichajes'), text: tr('Colección con rarezas, duplicados y estrellas.') },
      { icon: '⚡', title: tr('Supertécnicas'), text: tr('Técnicas por jugador, combinadas y nivel de maestría.') },
      { icon: '♜', title: tr('Equipo y formaciones'), text: tr('Elige capitán, 7 candidatos y tu formación.') },
      { icon: '⚑', title: tr('Arenas y dificultades'), text: tr('Varios estadios y rangos de C a X.') },
      { icon: '▲', title: tr('Mejoras permanentes'), text: tr('Tu club se hace más fuerte partida a partida.') },
      { icon: '✔', title: tr('Misiones y desafíos'), text: tr('Diarias, semanales y logros con recompensas.') },
      { icon: '♦', title: tr('Equipaciones y escudos'), text: tr('Viste a tu equipo y desbloquea bonificaciones.') },
      { icon: '★', title: tr('Ascensión'), text: tr('Lleva a tus leyendas a Mítico y a Héroe.') },
      { icon: '∞', title: tr('Supervivencia infinita'), text: tr('Tras el jefe, sigue mientras aguantes.') },
      { icon: 'G', title: tr('Cuenta con Google'), text: tr('Nombre único y guardado en la nube.'), online: true },
      { icon: '♛', title: tr('Ranking mundial'), text: tr('Compite por el TOP 15 de cada arena.'), online: true },
    ],
    start: [tr('Entra con Google o juega como invitado'), tr('Crea tu perfil'), tr('Elige tu club favorito'), tr('Consigue tus 5 primeros futbolistas'), tr('Prepara tu plantilla'), tr('Sobrevive, recluta y mejora tus técnicas')],
  },
];
// 4.0 goes right after 4.02 and 4.01 and stays out of PAST_RELEASES: it had its own post on Discord, and Destin_Bot (still at 3.95) would
// announce it again. Once the bot has posted 4.01, 4.0 can move there and this goes back to SCHEDULED.concat(PAST_RELEASES).
const ALL_RELEASES = [...PAST_RELEASES.slice(0, 3), ...SCHEDULED, ...PAST_RELEASES.slice(3)];
/** the versions already out (read once when the game loads: whoever is in at 12:00 sees the 3.0 when they reload) */
export const PUBLIC_RELEASES = ALL_RELEASES.filter((r) => !r.from || Date.now() >= Date.parse(r.from));
/** a version announced but not out yet (the 3.0 presentation, in its «Próximamente» form) */
export const NEXT_RELEASE = ALL_RELEASES.find((r) => r.from && Date.now() < Date.parse(r.from)) ?? null;
export const releaseByVersion = (v: string) => ALL_RELEASES.find((r) => r.version === v);
export const PUBLIC_VERSION = PUBLIC_RELEASES[0].version;
export const VERSION_LABEL = RELEASED ? `v${PUBLIC_VERSION}` : `v${PUBLIC_VERSION} · pre-lanzamiento`;
export const CURRENT_PUBLIC = PUBLIC_RELEASES[0];
/** real captures of the game, in public/devlog */
export const DEVLOG_SHOTS = [
  { src: 'devlog/partida.webp', caption: tr('Oleadas de rivales y supertécnicas') },
  { src: 'devlog/menu.webp', caption: tr('Tu club, listo para saltar al campo') },
  { src: 'devlog/coleccion.webp', caption: tr('Colección de futbolistas') },
];
