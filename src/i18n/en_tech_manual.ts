/**
 * 2.3: English names that tools/i18n_tech_names.py can't find in any official source. MY translations (official dub names
 * where I know them): for the author to review. Names already in English in the game keep them. Talents are keyed by
 * their Spanish name too; official dub names except where noted.
 */
export const EN_TECH_MANUAL: Record<string, string> = {
  'Alba oscura': "Black Dawn",
  'Mangual letal': "Death Break",
  'Colapso del Cielo y la Tierra': "Crack Shot",
  'Mano mágica (Ares)': 'Majin The Hand (Ares)', 'Mega Manos Mágicas': 'Mega Majin', 'Mano de Diamante': 'Diamond Hand', 'Parada de Asura': 'Majin Merge',
  'Aire en Cadena GGG': 'Triple G Strike', 'Pingüino emperador n.º 2 + Tiburón': 'Emperor Penguin No. 2 feat. Shark',
  'Acelerón': 'Speed Burst', 'Ataque afilado': 'Sharp Attack', 'Ataque cóndor': 'Condor Attack', 'Ataque sombrío': 'Shadow Attack',
  'Balón rodante': 'Rolling Ball', 'Bombazo': 'Bomb Shot', 'Carrera a 3 piernas': 'Three-Legged Race', 'Chut de 200 toques': '200-Touch Shot',
  'Cometa': 'Comet Shot', 'Corte flamígero': 'Blazing Cut', 'Coz': 'Mule Kick', 'Coz 2': 'Mule Kick 2', 'Defensa múltiple': 'Multi Defence',
  'Deslizamiento': 'Slide Tackle', 'Empuje trillizo': 'Triple Boost', 'Escáner ataque': 'Attack Scan', 'Escáner defensa': 'Defence Scan',
  'Espejismo': 'Mirage', 'Espiral distorsión': 'Spiral Distortion', 'Flash de fotones': 'Photon Flash', 'Giro bobina': 'Coil Spin',
  'Golf total': 'Total Golf', 'Pase cruzado': 'Cross Pass', 'Pingüino emp. n.~1': 'Emperor Penguin No. 1', 'Pingüino emp. n.~2': 'Emperor Penguin No. 2',
  'Remate Tarzán': 'Tarzan Kick', 'Remate de Gaia': 'Gaia Shot', 'Remate de seguridad': 'Safety Shot', 'Remate en V': 'V Shot',
  'Remate espiral': 'Spiral Shot', 'Remate halcón': 'Falcon Shot', 'Remate serpiente': 'Snake Shot', 'Robo rápido': 'Quick Steal',
  'Rompehielos': 'Ice Breaker', 'Sismo': 'Earthquake', 'Sprint triple': 'Triple Dash', 'Superpeonza': 'Super Spinning Top',
  'Teleportación': 'Teleport', 'Tiro básico': 'Basic Shot', 'Tiro chispadraco': 'Dragon Spark Shot', 'Torbellino dragón': 'Dragon Whirlwind',
  'Tormenta ardiente': 'Blazing Storm', 'Tornillo ardiente': 'Burning Screw', 'Trama': 'Scheme', 'Tuya-mía doble': 'Double One-Two',
  'Vendimia': 'Harvest', 'Zapatazo dual': 'Dual Shot', 'Zigzag chispeante': 'Zigzag Spark', 'Zona de seguridad': 'Safe Zone',
  'Tenkuu Otoshi': 'Sky Drop', 'Tatsumaki Otoshi': 'Tornado Drop', 'Fuusen Gum': 'Bubble Gum',
  // Navidad y Reyes: original moves of the event, my names
  "Tronco de Navidad": "Christmas Log", "¡Caga, Tió!": "Poop, Log!", "Raíz escarlata": "Scarlet Root", "Ventisca del Ocaso": "Twilight Blizzard", "Pupilas de Escarcha": "Frost Pupils", "Cometa de Pascua": "Poinsettia Comet", "Guardia de la corona": "Crown's Guard", "Cabalgata dorada": "Golden Cavalcade", "Incensario real": "Royal Censer", "Asistencia a contrapié": "Wrong-Foot Assist", "Ámbar imperial": "Imperial Amber", "Ginga de Baltasar": "Balthazar's Ginga", "El último regalo": "The Last Present", "Segunda floración": "Second Bloom", "Paso de rey": "King's Step", "Juego sucio de Gaspar": "Caspar's Dirty Play", "Ofrenda de mirra": "Myrrh Offering", "Cabalgata de Oriente": "Eastern Cavalcade",
};

/** the talents (systems/talents.ts), by their Spanish name */
export const EN_TALENTS: Record<string, string> = {
  'Portero+': 'Keeper Plus', 'Rapidez+': 'Speed Plus', 'Tiro+': 'Shoot Plus', 'Defensa+': 'Defence Plus', 'Ataque+': 'Offence Plus',
  'Recobro': 'Recovery', 'Piscinazo': 'Trickery!', 'Femme fatale': 'Charm Up!', 'Casanova': 'Cool Up!', 'Ahorro': 'Economy!',
  'Ultratécnica': 'Big Moves!', 'Carga elemental': 'Power Element', 'Repaso': 'Study', 'Vagueza': 'Slack Off', 'Lance crítico': 'Critical!',
  'Anti afinidades': 'No Element', 'Suerte': 'Lucky!', 'Gafe': 'Unlucky!', 'Fuerza veloz': 'Speed Force', 'Fuerza de tiro': 'Shot Force',
  'Fuerza defensiva': 'Defence Force', 'Fuerza ofensiva': 'Offence Force', 'Siempre a muerte': 'Never Give Up', '¡Vamos!': 'Move It!',
  '¡Vamos todos!': 'Everyone Move It!', '¡Resurgir!': 'Comeback Kid!', 'Mejor garantía': 'Best Guarantee', '¡Como el viento!': 'Like the Wind!',
  '¡Como el bosque!': 'Like the Forest!', '¡Como el fuego!': 'Like Fire!', '¡Como la montaña!': 'Like the Mountain!',
  // Temporada 2 (Navidad): original moves of the event, my names
  'Zancada de Rodolfo': "Rudolph's Stride", 'Cometa de Nochebuena': 'Christmas Eve Comet', 'Marcha de plomo': 'Tin Soldier March', 'Vals de cristal': 'Crystal Waltz',
  'Manto de Nochebuena': 'Christmas Eve Mantle', 'Reparto de regalos': 'Gift Delivery', 'Robo de la estrella': 'Star Heist', 'Carbón de medianoche': 'Midnight Coal',
  'Cinta de envolver': 'Wrapping Tape', 'Rebote del taller': 'Workshop Bounce', 'Aliento de canela': 'Cinnamon Breath', 'Colmillo de jengibre': 'Gingerbread Fang',
  'Nariz guía': 'Guiding Nose', 'Al tercer compás': 'On the Third Beat', 'Regalo reservado': 'Saved Gift', 'Aguafiestas': 'Party Pooper', 'Yo no he sido': "Wasn't Me", 'Recién horneado': 'Fresh from the Oven',
  'Colapso del Cielo y la Tierra': "Crack Shot",
  'Alba oscura': "Black Dawn",
  'Mangual letal': "Death Break",
  // 3.4 Victory Road (mine, for the author to review; Carnaval centelleante: the wiki's official names)
  "Destello de fuerza": "Power Flash", "Tiro remolino": "Whirl Shot", "Gracia Glacial": "Glacial Grace", "Deflectores divinos": "God Fingers", "Espada Solar": "Sunshine Blade", "Gran resplandor": "Overglow", "Fórmula de bloqueo": "The Matrix", "Tornado de fuego meteoro": "Meteoric Fire Tornado", "Remate Bahamut": "Bahamut Crash", "Trueno celestial": "Sky Thunder", "Trueno de primavera": "Spring Thunderclap", "Tornado de fuego meteoro V": "Meteoric Fire Tornado V", "Carnaval centelleante": "Dazzling Carnival",
};
