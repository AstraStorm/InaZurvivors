/**
 * 3.3 (author: «un jugador nuevo en el modo duelo ... que es el propio discord», «solo existe en el modo duelo»): Discord,
 * a Mítico midfielder of Aire, the prize for linking the Discord account (migration discord_link). He is not in the
 * manifest, the machines or the arena: only the duel knows him, from this entry shaped like a roster one (teamOf,
 * duelStats). His portrait is the author's (Custom/discord/Discord.png → public/art/duel/jugador-discord.png); his
 * moves are his own. Owned through save.duelPlayers.
 */
export const DISCORD_ID = 990900;
export const DISCORD_ART = 'art/duel/jugador-discord.png';

/** a Mítico's budget (Byron 502, Fey 494): control and speed first, the one who keeps the team connected */
export const DISCORD_ENTRY = {
  id: DISCORD_ID, name: 'Discord', nickname: 'Discord', position: 'MF' as const, element: 'Aire', rarity: 'mitico' as const,
  teams: [] as string[], // no club: the collection's card draws no crest
  stats: { kick: 70, body: 66, guard: 68, control: 80, speed: 76, guts: 68, stamina: 70 },
  techniques: [
    { id: 990901, name: '@everyone', type: 'tiro', element: 'Aire', power: 104 },
    { id: 990902, name: 'Canal de voz', type: 'regate', element: 'Aire', power: 95 },
    { id: 990903, name: 'Servidor Nitro', type: 'tiro', element: 'Aire', power: 118 },
  ],
};

/** the footballers that only the duel has (none of them in the manifest) */
export const DUEL_ONLY_ENTRIES = [DISCORD_ENTRY];
