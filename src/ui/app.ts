/** HTML/CSS front-end: onboarding, main menu, captain/map select, collection, gacha (IE3 capsule machine), upgrades,
 *  options, profile, HUD, level-up, pause and results. */
import { artUrl as duelArt } from './duelArt';
import { duelOpen, setDuelAdmin } from '../systems/duel/open';
import { DUEL_BY_ID, DUEL_PLAYERS } from '../systems/duel/cards';
import { DISCORD_ART, DISCORD_ID, DUEL_ONLY_ENTRIES } from '../systems/duel/discordPlayer';
import type Phaser from 'phaser';
import { omegaEmblem, rankMark, zEmblem } from './rankZ';
import type { Manifest, MapInfo, Rarity, RosterEntry, Technique } from '../data/manifest';
import { ICON, RARITY_LABEL, RARITY_ORDER } from '../data/manifest';
import { uiIcon, type UiIconName } from './uiIcons';
import { guideEntries, guideFor, guideHub, menuTourSteps, runTour, showTip } from './guide';
import { deathCause } from '../systems/deathCause';
import { serverNow, syncServerTime, timeSource, trustedClock } from '../online/serverTime';
import { NEW_YEAR_GIFTS, claimNewYear, newYearClaimed, newYearDue, newYearLeftMs, newYearOpen, newYearOpensAt } from '../systems/anoNuevoLogin';
import { PASS, PASS_TOTAL, claimPass, passStatus, passStreak, streakBonus, type PassReward } from '../systems/weeklyPass';
import { THANKS300, spendVrMulti, thanks300Claimed, thanks300Open, vrMultisLeft } from '../systems/thanks300';
import { LOTTERY_CODE, LOTTERY_ORDER, LOTTERY_PRIZES, lotteryCodeOpen, lotteryLabel, lotteryNumber, lotteryShown, type LotteryCategory, type LotteryStatus } from '../systems/lottery';
import { xPostOpen, xPostUrl, type XPost } from '../systems/xPost';
import { readGameLink, REFERRAL_EACH, REFERRAL_EXTRA, REFERRAL_MAX, REFERRAL_WELCOME, REFERRAL_WINS, referralLink, type GameLink, type ReferralPrize, type ReferralStatus } from '../systems/referral';
import { applyReward, codePlayer, creatorGiftINA483, hasRedeemed, INA483_ODDS, normalizeCode, redeemLocal, type CodeReward } from '../systems/promo';
import { LOSE_PRIZE, matchDecree, paySectorPrize, REBEL_ENEMY_HP, REBEL_POINTS, SECTOR_START, sectorOf, sectorOpen, sectorRun, sectorWeek, sectorWeekEnd, SIDES, weeklyDecree, WIN_PRIZE, type MatchDecree, type SectorRun, type SideId } from '../systems/sector';
import { activeSeason, addRunXp, adoptServerSeason, buyNormalKey, payLevel, canClaim as canClaimLevel, claimable, claimLevel, daysTo, giveGoldKey, goldKeyChance, levelOf, levelProgress, rowOpen, seasonEnd, seasonOf, seasonStart, upcomingSeason,
  GOLD_KEY_CHANCE, GOLD_KEY_COOP, LEVEL_XP, LEVELS, PASS_SERVER_AT, MULTI_FICHAS, NORMAL_KEY_PRICE, RANK_PRIZES, RANK_XP, SEASONS, XP_PER_MIN, passPlayersHidden, payRankPrize, type Granted, type SeasonDef, type SeasonReward, type SeasonTrack } from '../systems/seasonPass';
import { claimSeasonRewards, duelFinish, duelPvpEnd, duelPvpJoin, duelPvpLeave, duelPvpMove, duelPvpPoll, duelPvpSync, duelRanking, duelStart, type PvpPlate } from '../online/client';
import { clearRoad, compensateJaden202, compensateJaden3, jadenProgress, JADEN_EVERY, JADEN_FIRST, JADEN_ID, ROAD_JADEN_ON, ROAD_PRIZE_ID, ROAD_BY_ID, ROAD_DIFFS, ROAD_SQUAD, roadEligible, roadMatchSec, roadOf, type RoadDiff } from '../systems/road';
import { whereFinder } from '../systems/whereToGet';
import { BANNERS, BANNER_ORDER, bannerPool, bannerPrice, eraOf, featured, featuredMachine, FEATURED_BOOST, perPlayerOdds, rarityOdds, teamChoices, type BannerId } from '../systems/banners';
import { exportSave, importSave, remapIds, remapTechSlots, storeSave, type SaveData, type ParticleLevel, type Rank } from '../systems/save';
import { addCopy, eligibleTeams, pull, recordHistory, DUPLICATE_REFUND_BY, PULL_COST, MAX_STARS, starBonus, onboardingPull, type PullResult } from '../systems/gacha';
import { applyRun, isMapUnlocked, mapTierScale, type RunResult } from '../systems/economy';
import { clearRunCheckpoint, dropRunCheckpoint, lastRunCut, stashCutRun, readRunCheckpoint, RUN_CP_MAX_AGE, RUN_CP_QUIET, saveRunCheckpoint } from '../systems/runCheckpoint';
import { DROPS } from '../systems/items';
import { STAT_INFO } from '../systems/playerStats';
import { statChanges, TYPE_LABEL, MAX_TECH_LEVEL } from '../systems/techniques';
import { evolutionLabel, evolvesAt, comboLabel } from '../systems/evolution';
import { modDef } from '../systems/runmods';
import { FORMATIONS, FORMATION_ORDER, type FormationId } from '../systems/formations';
import { CATEGORY_BONUS, MILESTONES, PERKS, PERK_CATEGORIES, buyPerk, categoryLevels, perkCost, perkLevel, perkEffects, perkValue, refundPerks, spentOn, type PerkCategory } from '../systems/perks';
import { dayKey, MISSIONS, addCounter, claimAllMissions, claimMission, recordCollection, isClaimable, isClaimed, missionProgress, pendingClaims, recordRun, rollPeriods, setPeriodClock, type MissionKind } from '../systems/missions';
import { MAX_TECH_BOOST, boostCost, buyTechBoost, buyTechUnlock, isBought, isLocked, unlockCost } from '../systems/shop';
import { GEAR_SLOTS, applyGear, buildGear, buyGear, equipGear, type GearItem } from '../systems/gear';
import { SAGAS, sagaOf, setTeamLabels, setTeamSagas, teamLabel, teamNames } from '../data/sagas';
import { canClaim, claimAllTeamRewards, claimTeamReward, grantFavorite, hasCrest, hasKit, teamCaptain, teamMembers, teamProgress, type TeamRewardKind } from '../systems/teamRewards';
import { buyOffer, isBought as isOfferBought, msToNextDay, msToNextWeek, PRICE, rerollDaily, rollDaily, type Offer } from '../systems/dailyShop';
import { AMULET_BONUS, BOOSTS, BOOST_STOCK_MAX, EXCHANGE, REROLL_MAX, boostOn, boostStock, buyBoost, buyExchange, exchangeLeft, rerollCost, takeBoosts, toggleBoost, type BoostId, type ExchangeId } from '../systems/coinShop';
import { rankDef, rankLetter, RANKS, RANK_ORDER, RANK_O_OPENS, rankOLeftMs, rankOOpen, rankZDaysLeft, rankZLeftMs, rankZOpen } from '../systems/difficulty';
import { squadCombos, COMBOS, COMBO_MAX_LEVEL, comboDamage, playsAs } from '../systems/combos';
/** machines paid with Fichas de evento */
const EVENT_PAID: BannerId[] = ['evento', 'bluelock', 'sendokai', 'gta'];
/** v1.6: training field limits: footballers on the pitch and active techniques each */
const TRAIN_TEAM = 5, TRAIN_SLOTS = 4;
import { CLUB_CHEMISTRY, kitBonus } from '../systems/kitBonus';
import { squadPotential } from '../systems/synergy';
import { championsTable, recordTriumph } from '../systems/hallOfFame';
import { canGetPc, canInstall, installHint, isInstalledApp, onInstallChange, promptInstall } from './appUpdate';
/** 3.5: the «Instala InaZurvivors» slide of the carousel, until then */
const V35_SLIDE_END = '2027-01-15T00:00:00+01:00';
/** 3.8: the «InaZurvivors para PC» slide, until then (Windows only; it takes the place of the 3.5 one) */
const PC_SLIDE_END = '2027-02-01T00:00:00+01:00';
import { BUILD, CREATOR_GAMES_URL, CURRENT_PUBLIC, DISCORD_PATH, DISCORD_URL, KOFI_URL, NEXT_RELEASE, PC_INSTALLER_URL, PUBLIC_RELEASES, PUBLIC_VERSION, releaseByVersion, TIKTOK_30_URL, TIKTOK_DUEL_URL, TIKTOK_PATH, TIKTOK_URL, VERSION_LABEL, X_PATH, X_URL } from '../data/release';
import { vrIsNew, vrLeftMs, vrOpen } from '../systems/vrEvent';
/** the My Hero Academia «Próximamente» banner, until its own release */
const BNH_SOON_END = '2027-01-07T12:00:00+01:00';
/** the New Year event (author's header banner): announced until it starts */
const NY_SOON_END = '2026-12-31T12:00:00+01:00';
import { allNews, latestNewsId, NEWS_KIND_LABEL, type NewsItem, type NewsKind } from '../data/news';
/** Fix 1.32: news text: escaped, **bold** allowed */
const newsText = (t: string) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
/** «Hoy», «Ayer», «Hace 3 días» or «2 nov» */
function newsRelDate(d: string) {
  const days = Math.round((new Date().setHours(12, 0, 0, 0) - new Date(`${d}T12:00:00`).getTime()) / 86400000);
  return days <= 0 ? tr('Hoy') : days === 1 ? tr('Ayer') : days < 7 ? tr('Hace {days} días', { days }) : new Date(`${d}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
}
import { buildMeta, CATEGORIES, crashNotes, withNotes, SEVERITIES, SHOT_MAX_BYTES, SHOT_MAX_SIDE, SHOT_TYPES, STATUS_LABEL, TECH_FIELDS, validateBug, validateShot } from '../systems/bugReport';
import { elementIcon, setElementArt } from './elements';
import { prefetchRunArt, showRunLoader } from './runLoader';
import { EXTRA_STARS_MAX, affordableStars, assignPick, buyStars, resetStars185, restoreHeroStars188, capBonusOf, extraStarsOf, hasExtraStars, nextStar, pendingPicks, STAR_CAP_STEP } from '../systems/stars';
import { CHAMPION_CAP, CHAMPION_STATS, CHAMPION_TRAIN, RARITY_STAT_MEAN, playerStats, resetTraining, statCapOf, trainingOf, trainingUsed, trainMaxOf, trainRoom, trainStat, trimTraining, type StatKey } from '../systems/training';
import { AURA_PCT, AURA_ELEMENT_BONUS, AURA_TECH_DAMAGE, BOND_PCT, EFFECTIVE_STAT_MAX, auraBonus, auraOf, bondOf, canBeAura, carrierForRun, carrierOf, equipAura, inheritedTechs, removeAura, sanitizeAuras, withAura, type AuraBonus } from '../systems/auras';
import { BOND_KIND_LABEL } from '../data/auraBonds';
import { awaken, awakenCoins, awakenLevel, canAwaken, giveAwakenGift, ascendAll, ascendableCount, ASC_BONUS, ASC_COSTS, CHAMPION_COSTS, CHAMPION_LABEL, CHAMPION_MAX, HERO_AURA, HERO_STARS_MAX, championOf, compensateDrakul153, migrateChampions18, migrateHeroes131, type AscStep, ascend, ascMultipliers, effectiveRarity, isHero, isTopRarity, nextStep, rarityUp, sparesOf } from '../systems/ascension';
import { USERNAME_MAX, validateUsername } from '../systems/username';
import { ALTAR_COLOR, ALTAR_ICON, ALTAR_INFO, ALTAR_LABEL, ALTAR_MODE, ALTAR_REWARD } from '../systems/altars';
import { adaptedPassive, passiveText, talentChanges, talentText } from '../systems/talents';
import { irLinkCode, irSync, irUnlink, irWin, type IrState } from '../online/client';
import { adminSuggestions, adminUpdateSuggestion, claimBugNotices, claimBugRewards, claimSuggestionNotices, discordLink, discordSync, recoverGifts, lotteryClaim, lotteryStatus, mySuggestions, redeemCode, xPostNow, submitSuggestion, twitchCode, twitchSync, twitchUnlink, type SuggestionRow } from '../online/client';
import { TWITCH_CHANNEL, TWITCH_COACH, TWITCH_PATH, TWITCH_REWARDS, TWITCH_URL } from '../systems/twitch';
/** 3.3: the /vincular token of Discord, kept in this browser until the player is signed in */
const DISCORD_TOKEN = 'inaz-discord-link';
/** who brought this player (?amigo=), kept until the account can say it */
const REFERRAL_KEY = 'inaz-amigo';
import { boostLabel, boostOf } from '../systems/xmasBoost';
import { THANKS_EVENT, addThanksTokens, thanksActive, thanksLeftMs, thanksTokens } from '../systems/thanksEvent';
import { GTA_EVENT, GTA_HEIST, GTA_WINS_FOR_BANNER, gtaActive, gtaDaysToStart, gtaDuo, gtaLeftMs, gtaOwned, gtaUpcoming, recordGtaWin } from '../systems/collabEvent';
import { BLUELOCK_EVENT, BLUELOCK_WINS_FOR_BANNER, SENDOKAI_EVENT, bluelockActive, bluelockDaysToStart, bluelockLeftMs, bluelockUpcoming, recordBluelockWin, sendokaiActive, sendokaiDaysToStart, sendokaiLeftMs, sendokaiLineup, sendokaiOwned, sendokaiUpcoming, recordSendokaiWin, SENDOKAI_WINS_FOR_BANNER } from '../systems/collabEvent';
import { gtsDeposit, gtsFeed, gtsMine, gtsSearch, gtsTake, gtsWithdraw, type GtsOffer } from '../online/client';
import { submitTierlist, tierlistFeed, type TierlistRow } from '../online/client';
import { championOfRows, clanInfo, clanOf, clanAnswer, clanCancelRequest, clanClaimMission, clanClaimPrizes, clanCreate, clanKick, clanLastWeek, clanLeave, clanRanking, clanRequest, clanRequests, clanSearch, clanSetRole, clanSubmitRun, clanUpdate, myClan, myClanRequests, type ClanMember, type ClanMission, type ClanPrize, type ClanRole, type MyClan } from '../online/client';
import { addBag, buyClanUpg, CLAN_UPGRADES, clanUpg, type ClanUpgId, boughtThisWeek, canPay, CLAN_COST, CLAN_ERRORS, CLAN_ITEMS, CLAN_MAX, CLAN_MISSION_TEXT, CLAN_PRIZES, CLAN_REWARD_MULT, CLAN_ROLE_LABEL, CLAN_RUNS_PER_DAY, clanDrops, clanError, clanNameProblem, clanPlayer, clanShop, clanWeekKey, clanWeekLeftMs, payBag, recordBuy, tierOfPos, type ClanBag, type ClanOffer, type ClanTier } from '../systems/clans';
import { cleanTiers, placeIn, tierCount, topicLabel, TIER_COLOR, TIER_MAX, TIER_MIN, TIER_TOPICS, TIERS, type Tier, type Tiers } from '../systems/tierlist';
import { CoopLink, type CoopMsg } from '../online/coop';
import { coopInvite, coopInvitesClaim, coopStatus, type CoopStatus, referralStatus, referralUse, friendHeartbeat, friendList, friendRemove, friendRequest, friendRespond, lobbyInfo, type FriendRow, type LobbyInfo } from '../online/client';
import type { CoopRun } from '../game/coopArena';
import { ALIUS, ALIUS_BY_ID, ALIUS_BY_KEY, ALIUS_CONFIG, ALIUS_EXCLUSIVE, ALIUS_PASSIVES, ALIUS_OPEN_AT, ALIUS_TEAM, TIER_LABEL, aliusLeftMs, aliusOpen, TIER_SHORT, isAliusId, passiveTextAt, recolourTorsoSkin, type AliusDef, type AliusPassiveId, type AliusTier } from '../data/alius';
import { aliusRun, aliusStatus, originalOk, resonanceState, unlockedCount, type AliusStatus } from '../systems/alius';
import { aliusState, aliusStones, aliusTier, aliusTierUp, awardAliusStones, originalSpares, tierCost, unlockAlius, undoUnlock } from '../systems/aliusSave';
import { applyCoachPerks, COACH_BY_ID, COACH_PULL_CHANCE, COACHES, coachesOfMachine, rewardCoachesDue, coachRun, PASSIVE_ICON, passiveText as coachPassiveText, type CoachDef } from '../data/coaches';
import { NAVIDAD_EXCLUSIVE, NAVIDAD_PLAYERS, navidadHidden } from '../systems/navidad';
import { REYES_COACH, REYES_EXCLUSIVE } from '../systems/reyes';
import { NEWYEAR, NY_DROPS, NY_ITEM, NY_MATCH_MAX, NY_PICK_MAX, NY_POOL_SERIES, NY_SHOP, awardNyCoins, inNyPool, nyActive, nyBuy, nyCanBuy, nyCoins, nyLeft, nyLeftMs, nyShopLeftMs, nyShopOpen, nySpendTicket, nyTickets, nyUpcoming, type NyItemId } from '../systems/newYear';
import { newyearBuy } from '../online/client';
import { REYES_GIFT, claimReyesGift, reyesGiftClaimed, reyesGiftMissing, reyesGiftNext, reyesGiftOpen, reyesHidden } from '../systems/reyesGift';
import { clashWith } from '../systems/identity';
import { applyGtsLedger, canLeave, gtsBanned, gtsError, gtsSlots, gtsSpare, type GtsRow } from '../systems/gts';
import { fmtNum, getLang, LANGS, locale, resolveLang, setLang, tr, type Lang } from '../i18n/i18n';
import { tEl, tTech } from '../i18n/data';
import { buzz, HAPTIC, setHaptics } from '../game/haptics';
import { accountId, adminBannerVotes, adminBugReports, aliusEventClaim, bannerVoteTop, castBannerVote, myBannerVote, adminDuelMetrics, adminMetrics, adminPlayerStats, adminUpdateBug, amIAdmin, consumeAuthRedirect, deleteAccount, deleteMyBugReports, deleteShot, myBugReports, notifyBug, shotUrl, submitBugReport, uploadShot, getCloudSave, leaderboard, seasonBuyNormalKey, seasonClaimLevels, seasonRunFinish, seasonRunStart, seasonRunTick, seasonState, myPosition, passHolders, sectorSides, profileBanners, profileFrames, profileSkins, sectorClaim, sectorCredit, sectorJoin, sectorStatus, type SectorPrize, type SectorStatus, publicProfile, type PublicProfile, myProfile, onlineConfigured, putCloudSave, reserveUsername, resetMyProgress, signedEmail, signedIn, signInWithGoogle, signOut, submitScore, usernameAvailable, type BoardQuery, type BoardRow, type BugFilter, type BugRow, type CloudSave } from '../online/client';
import { backup, isOwnUpload, linkPlan, markPush, progressOf, summarize, type SaveSummary } from '../online/cloudSync';
import { epochOf, freshProgress, resetSummary } from '../systems/resetProgress';
import { scoreOf, localBoard, mapMult, recordBest } from '../systems/leaderboard';
import { coachRequirement, emblemUnlocked, iconAllowed, machineCoachIcon, machineCoachIcons, DEFAULT_EMBLEM } from '../systems/profileUnlocks';
import { INTRO } from './cinematics';
import { SIGNATURE } from '../data/signatures';
import { bindStick, initGamepad } from './gamepad';
import { confetti, countUp, flyTo } from './rewardFx';
import { frameSvg, hasFrameArt, pennantEmblem, pennantRibbon, pennantSvg, setPennantLogos } from './pennantArt';
import { collabClass, collabLayers } from './collabCards';
import { SKINS_SLIDE_END, SKINS, skinIn, skinsOf, wornSkin } from '../systems/skins';
import { skinLive, pickSkinOf, skinShop } from './skinShop';
import { FRAMES, isFrame, isNewPennant, PENNANTS, PENNANT_BY_ID, PENNANT_EVENT, SHOP_NEW_KEY, type PennantDef } from '../data/pennants';
import { buyPennant, equipFrame, equippedFrame, equipPennant, equippedPennant, eventActive, eventLeftMs, eventOdds, givePennant, grantAchievementPennants, hasPennant, pullEvent, visiblePennant, type PennantPull } from '../systems/pennants';
import { MASTERY_BONUS, MASTERY_USES, masteryLevel, recordMastery } from '../systems/mastery';
import { MAX_TEAM, canStartWith, startingTech, type Card } from '../systems/cards';
import { AUTO_HEAL_BELOW, autoChoose, autoSettings, moveKind, type AutoKind } from '../systems/autoPick';
import { COMMUNITY_BANNER, SUPPORT_VOTE, communityActive, communityLeftMs, communityUpcoming, giveSupportGift, searchPlayers, voteLeftMs, voteOpen } from '../systems/supportVote';
import { AWAKEN_EVENT, awakenEventActive, awakenEventDone, awakenEventLeftMs, awakenEventWins, recordAwakenWin } from '../systems/awakenEvent';
import { ALIUS_EVENT, aliusEventActive, aliusEventDone, aliusEventLeftMs, aliusEventWins, recordAliusEventWin } from '../systems/aliusEvent';
import { clearSquad, renameSquad, savedSquads, setSquad, SQUAD_SIZE, fillSquad, makeCaptain, placeInSquad, removeFromSquad, squadOf, switchSquad, syncActiveSquad, squadAliusProblem } from '../systems/squad';
import type { ArenaInit, ArenaScene, HudState, MarkerState, Poi, TrainingSetup } from '../game/ArenaScene';
import type { LobbyInit, LobbyPlayer } from '../game/LobbyScene';
import type { ReplayInit, ReplayScene } from '../game/ReplayScene';
import { readReplay, type ReplayEvent } from '../game/replay';
import { adminPruneReplays, adminReplays, adminSpiritStats, recordSpiritRun, replayFile, uploadReplay, type ReplayRow, type SpiritStat } from '../online/client';
import { BOSS_WARN_SEC } from '../systems/bossKit';
import { canLevel, egTokens, KESHIN_BY_ID, type KeshinId, giveKeshinGift, keshinElClass, KESHIN_LABEL, KESHIN_MAX, KESHINS, keshinForRun, keshinLevel, keshinOf, keshinStepCost, levelKeshin, nextCost, passiveText as keshinPassiveText, statBonus, techFor, withKeshinStats, type KeshinDef } from '../systems/keshin';
import { charCanvas, initPreviews, lookHead, mountPreviews, setLook, setPreviewKit } from './sprites';
import { setHeadSkin } from '../game/Footballer';
import { egAwaken, gachaSfx, sfx, setVolume } from '../game/sfx';
import { bestOf, capsuleRain, climb, disguise, GachaFx, gachaPalette, isStill, type CapsuleArt } from './gachaFx';
import { starEntrance, type StarRarity } from './gachaEntrance';
import { firstPad, moveKey } from '../game/controls';
import { setEgArt } from '../game/fxKeshin';
import { currentTrack, initMusic, setMusicContext, setMusicSource, setMusicVolume, musicUnlocked } from '../game/music';
import { LOW_FX } from '../systems/perf';
import { openRogue, type RogueMatchEnd } from './rogue/screens';
import { rogueArena, rogueMap } from './rogue/setup';
import { ROGUE_RANK } from '../data/rogue';
import { IZ_LOGO_HTML, ROGUE_BY_ID, ROGUE_CODE, ROGUE_EVENT, ROGUE_INFECTED, ROGUE_MATCHES, ROGUE_SURVIVORS, rogueNo, rogueVisible } from '../data/rogue';
import { canAfford, nextMatch, rogueOf, rogueRecovered, wonCount } from '../systems/rogue';
import { winterOn } from '../systems/winter';
import { fireworksOn, menuFireworks } from './fireworks';
import { dressMenu } from './winterMenu';
import { dressRogueMenu, rogueTheme } from './rogueMenu';
import { playTrailer, trailerSeen } from './rogueTrailer';

type Frames = Record<string, { frame: { x: number; y: number; w: number; h: number }; sheet?: number }>;

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
/** 1.84: a faceted star (body, a lit facet and a glint), coloured by CSS (.st / .hst, .on) */
const starIcon = (cls: string) => `<svg class="${cls}" viewBox="0 0 24 24"><path class="s-b" d="M12 1.8l3.1 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.6l-6.4 3.6 1.5-7.1L1.7 9.2l7.2-.8z"/>`
  + `<path class="s-f" d="M12 1.8l3.1 6.6 7.2.8L12 12zM1.7 9.2l7.2-.8L12 12z"/><circle class="s-g" cx="9.4" cy="7.6" r="1.3"/></svg>`;
/** pre-2.0: what a player shows of himself in a co-op room */
interface CoopProfile { coach?: string | null; name: string; icon: { kind: 'emblem' | 'player' | 'coach'; id: number } | null; crest: string; kit: string; pennant: string | null; frame: string | null; wins: number; squad: { id: number; r: string; st: number; hero: boolean }[] }
/** the author's other games (Créditos and the menu bar): a controller */
/** (2026-12-22) install the game as an app */
const INSTALL_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3h2v9.2l3.3-3.3 1.4 1.4L12 16l-5.7-5.7 1.4-1.4 3.3 3.3V3ZM4 15h2v3h12v-3h2v5H4v-5Z"/></svg>';
const GAMEPAD_SVG = '<svg class="dg-pad" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10a5 5 0 0 1 4.8 6.4l-1.2 4A2.8 2.8 0 0 1 15.9 18l-1.6-2H9.7l-1.6 2a2.8 2.8 0 0 1-4.7-.6l-1.2-4A5 5 0 0 1 7 7Zm0 3v1.5H5.5v1.5H7v1.5h1.5V13H10v-1.5H8.5V10H7Zm9.3.2a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Zm-2 2.3a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z"/></svg>';
const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** how big the opening of a capsule is */
const LEVEL: Partial<Record<Rarity, number>> = { comun: 0, raro: 1, epico: 2, legendario: 3, mitico: 4, leyenda: 5 };
const RARITY_COLOR: Record<Rarity, string> = { comun: '#9fb0c8', raro: '#4fb3ff', epico: '#b36bff', legendario: '#ffb020', mitico: '#ff4f8b', leyenda: '#fff6c8', alius: '#9a4dff', superviviente: '#c8b040', zombi: '#7fd040' };
const ELEMENT_COLOR: Record<string, string> = { Fuego: '#ff6a2a', Aire: '#6ad8ff', Bosque: '#5ee05a', 'Montaña': '#d9a440', Neutro: '#c45aff' };
// 2.3: not tr(): «DEF» is also the Guard stat (GRD)
// 2.5 (author: «pon las banderitas en lo de 2.4 que da vueltas»): the languages' flags for the launch intro (drawn, so they look
// the same everywhere: Windows has no flag emoji); English is the Union Jack, Portuguese Brazil's (the game speaks pt-BR)
const FLAG_SVG: Record<string, string> = {
  es: '<rect width="30" height="20" fill="#c60b1e"/><rect y="5" width="30" height="10" fill="#ffc400"/>',
  en: '<rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.6"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6"/><path d="M15 0V20M0 10H30" stroke="#c8102e" stroke-width="3.4"/>',
  fr: '<rect width="10" height="20" fill="#0055a4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ef4135"/>',
  it: '<rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce2b37"/>',
  de: '<rect width="30" height="7" fill="#000"/><rect y="6.6" width="30" height="7" fill="#dd0000"/><rect y="13.3" width="30" height="6.7" fill="#ffce00"/>',
  ca: '<rect width="30" height="20" fill="#fcdd09"/>' + [1, 3, 5, 7].map((i) => `<rect y="${(i * 20) / 9}" width="30" height="${20 / 9}" fill="#da121a"/>`).join(''),
  pt: '<rect width="30" height="20" fill="#009c3b"/><path d="M15 2.5L27.5 10L15 17.5L2.5 10Z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.6" fill="#002776"/><path d="M10.6 9.2Q15 7.6 19.4 10.6" stroke="#fff" stroke-width=".7" fill="none"/>',
};
const POS_LABEL: Record<string, string> = getLang() === 'en' ? { GK: 'GK', DF: 'DF', MF: 'MF', FW: 'FW' }
  : getLang() === 'fr' ? { GK: 'GB', DF: 'DÉF', MF: 'MIL', FW: 'ATT' } : getLang() === 'it' ? { GK: 'POR', DF: 'DIF', MF: 'CEN', FW: 'ATT' }
  : getLang() === 'de' ? { GK: 'TW', DF: 'AB', MF: 'MF', FW: 'ST' }
  : getLang() === 'ca' ? { GK: 'POR', DF: 'DEF', MF: 'MIG', FW: 'DAV' } : getLang() === 'pt' ? { GK: 'GOL', DF: 'ZAG', MF: 'MEI', FW: 'ATA' }
  : { GK: 'POR', DF: 'DEF', MF: 'MED', FW: 'DEL' };
const FORMATION_ICON = (f: FormationId, size = 46) => {
  const F = FORMATIONS[f];
  const dots = F.slots.map(([x, y]) => `<circle cx="${23 + x * 0.27}" cy="${24 - y * 0.27}" r="3.4" fill="#7fd3ff" stroke="#0a1d48"/>`).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 46 46"><rect x="2" y="2" width="42" height="42" rx="6" fill="#0d3a1e" stroke="#5ab45a"/>
    <line x1="2" y1="23" x2="44" y2="23" stroke="#5ab45a" stroke-width="1"/><polygon points="23,5 19,10 27,10" fill="#ffe24a"/>${dots}
    <circle cx="23" cy="24" r="4.2" fill="#f07a12" stroke="#fff" stroke-width="1"/></svg>`;
};

/** marks the public news as read; changes with each public version */
/** Fix 1.32: the menu marks Noticias until the newest item has been seen (timed items count once they show) */
const newsKey = () => `noticias-${latestNewsId(serverNow())}`;
/**
 * The interface was laid out for screens about 460 px on their short side; a phone is smaller (≈330 px tall in landscape),
 * so on touch screens it shrinks to fit, never under 60%. The player's own scale setting multiplies this.
 */
const STAT_SHORT: Record<string, string> = { kick: tr('TIR'), body: tr('FÍS'), guard: tr('DEF'), control: tr('CON'), speed: tr('VEL'), guts: tr('AGA'), stamina: tr('AGU') };
/** Mean of a footballer's stats, rounded: the number shown on the cards. */
export const statMean = (stats: Record<string, number>) => { const v = Object.values(stats); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0; };
/** Fix 1.22: the pixel football of the matches (makeFxTextures in fx.ts), as a data URL for the gacha scene. */
let ballUrl = '';
export function footballUrl() {
  if (ballUrl) return ballUrl;
  const rows = ['....####....', '..##wwww##..', '.#wwwwwwww#.', '.#ww##www#w#', '#ww####wwww#', '#www##wwww##', '#wwwwwww####', '##wwwwwww##w', '.#w##wwwwww#', '.##www##ww#.', '..##ww##w#..', '....####....'];
  const c = document.createElement('canvas'); c.width = c.height = 12;
  const g = c.getContext('2d')!;
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = ch === '#' ? '#202020' : '#ffffff'; g.fillRect(x, y, 1, 1); } }));
  g.fillStyle = '#d8d8e8'; g.fillRect(3, 9, 2, 1); g.fillRect(8, 2, 2, 1);
  return (ballUrl = c.toDataURL());
}
/** Fix 1.13: the stats as a radar, the usual polygon of the games (one corner per stat, 0-100 scale, guides every 25). */
export function statRadar(stats: Record<string, number>, names: Record<string, string>, color: string, aura?: Partial<Record<string, number>>) {
  const keys = Object.keys(stats), n = keys.length, R = 62, cx = 100, cy = 84;
  // v1.5: with an Aura the scale goes to 120 (the effective maximum); the dashed ring marks 99, the normal maximum
  const hasAura = !!aura && keys.some((k) => (aura[k] ?? 0) > 0);
  // 1.8: a Campeón's own stats go past 100 (up to 129): the scale grows with them
  const top = Math.max(hasAura ? EFFECTIVE_STAT_MAX : 100, ...keys.map((k) => (stats[k] ?? 0) + (aura?.[k] ?? 0)));
  const at = (i: number, r: number) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  const poly = (r: (i: number) => number) => keys.map((_, i) => at(i, r(i)).map((v) => v.toFixed(1)).join(',')).join(' ');
  const grid = [0.25, 0.5, 0.75, 1].map((k) => `<polygon points="${poly(() => R * k)}" class="rg"/>`).join('')
    + (top > 100 ? `<polygon points="${poly(() => R * 99 / top)}" class="rg r99"/>` : '');
  const axes = keys.map((_, i) => { const [x, y] = at(i, R); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="rg"/>`; }).join('');
  const eff = (k: string) => Math.min(top, stats[k] + (aura?.[k] ?? 0));
  const labels = keys.map((k, i) => {
    const [x, y] = at(i, R + 10), side = x > cx + 4 ? 'start' : x < cx - 4 ? 'end' : 'middle';
    const plus = aura?.[k] ? `<tspan class="ra">+${aura[k]}</tspan>` : '';
    return `<text x="${x.toFixed(1)}" y="${(y + (y > cy ? 9 : y < cy - R ? -2 : 3)).toFixed(1)}" text-anchor="${side}">${esc(names[k] ?? k)} <tspan>${hasAura ? eff(k) : stats[k]}</tspan>${plus}</text>`;
  }).join('');
  const base = `<polygon points="${poly((i) => R * Math.min(top, stats[keys[i]]) / top)}" class="rv" style="--rc:${color}"/>`;
  const extra = hasAura ? `<polygon points="${poly((i) => R * eff(keys[i]) / top)}" class="rv-aura"/>` : '';
  return `<svg viewBox="-30 0 260 180" role="img" aria-label="${tr('Estadísticas{x1}', { x1: hasAura ? tr(' (en cian, lo que aporta el Aura)') : '' })}">${grid}${axes}${extra}${base}${labels}</svg>`;
}
export function autoUiScale() {
  const touch = window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;
  return touch ? Math.max(0.6, Math.min(1, Math.min(window.innerWidth, window.innerHeight) / 460)) : 1;
}

/** Fits a screenshot in SHOT_MAX_SIDE and the 2 MB limit, re-encoded (which also drops any metadata of the file). */
async function shrinkShot(src: Blob | HTMLImageElement): Promise<Blob> {
  const img = src instanceof Blob ? await createImageBitmap(src) : src;
  const k = Math.min(1, SHOT_MAX_SIDE / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  for (const q of [0.85, 0.7, 0.5, 0.35]) {
    const b = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/webp', q));
    if (b && b.size <= SHOT_MAX_BYTES) return b;
  }
  throw new Error(tr('La imagen es demasiado pesada incluso reducida. Prueba con otra.'));
}

export class App {
  private root = document.getElementById('ui')!;
  private byId: Map<number, RosterEntry>;
  /** v1.5: the footballers as the current run plays them (Aura and HÉROE techniques included): what level-up cards show */
  private runById = new Map<number, RosterEntry>();
  /** width of each mugshot sheet: the last sheet of the atlas is smaller than the others */
  private mugW: number[] = [];
  private iconW: number;
  private collectionFilter = { q: '', rarity: '', team: '', pos: '', element: '', saga: '', owned: false, upgrade: false };
  private collectionView: 'equipos' | 'todos' | 'fichatron' | 'alius' = 'equipos';
  private collectionLimit = 36;
  /** Fix 1.22: first footballer of a comparison, waiting for the second */
  private compareWith: number | null = null;
  private gear: GearItem[];
  private pulling = false;
  private pullAt = 0; // 1.88: when the pull started (a pull with nothing left on screen no longer locks the machine)
  private tapAt = 0;
  private screenKey = '';
  private perkTab: PerkCategory = 'Combate';
  private lastMusicCtx = '';
  private hudTeamKey = '';
  private lastBannerAt = -1;
  private captainId: number | null;
  private squadSlot = 0;
  private menuKit = '';
  private missionTab: MissionKind = 'diaria';
  private missionFilter: 'todas' | 'disponibles' | 'pendientes' | 'reclamadas' = 'todas';
  private squadFilter = { q: '', rarity: '', pos: '', el: '', sort: 'media' };
  /** Fix 1.32: the player chose a slot on purpose (the next pick goes there) */
  private squadPicked = false;
  private squadLimit = 48;

  constructor(private game: Phaser.Game, private m: Manifest, private save: SaveData,
    private mugFrames: Frames, private iconFrames: Frames) {
    // 2.2: the logos inside banners and frames, by the manifest's paths (the published build renames every file)
    setPennantLogos({ bluelock: m.collab?.bluelock, sendokai: m.collab?.sendokai, sendokaiPlate: m.collab?.sendokai_desafio, sector: m.sector?.sector, resistencia: m.sector?.resistencia });
    // author: InaZurvivors x BlueLock is a surprise until it opens — its footballers stay out of the encyclopedia, lists
    // and searches (unless already owned, e.g. the QA accounts); the menu teaser only shows their silhouettes
    if (bluelockUpcoming(serverNow())) m.roster = m.roster.filter((p) => p.exclusive !== 'bluelock' || !!save.owned[String(p.id)]);
    // 2.9 (author: «cuando lo subamos ha de estar en oculto»): the Sendokai five don't exist until their banner opens
    if (sendokaiUpcoming(serverNow())) m.roster = m.roster.filter((p) => p.exclusive !== 'sendokai' || !!save.owned[String(p.id)]);
    // InaZurvivors x GTA VI: shown before it opens (the presentation), but nobody can sign them until then
    if (gtaUpcoming(serverNow())) m.roster = m.roster.filter((p) => p.exclusive !== 'gta' || !!save.owned[String(p.id)]);
    // 3.4 (author: «los jugadores no se pueden obtener hasta mañana»): Victory Road's ten, until its machine opens
    if (!vrOpen(serverNow())) m.roster = m.roster.filter((p) => p.exclusive !== 'vr' || !!save.owned[String(p.id)]);
    // 3.0 (author: «la fecha es para el 25 de noviembre»): the Alius don't exist until the Altar opens
    if (!aliusOpen(serverNow())) m.roster = m.roster.filter((p) => p.exclusive !== ALIUS_EXCLUSIVE || !!save.owned[String(p.id)]);
    // 2.02 (author): «próximamente» footballers are a secret: nowhere in the game until they are owned
    m.roster = m.roster.filter((p) => p.exclusive !== 'proximamente' || !!save.owned[String(p.id)]);
    // 2.1: the season pass footballers are a surprise until the season opens (the teaser shows them in silhouette)
    if (passPlayersHidden(serverNow())) m.roster = m.roster.filter((p) => p.exclusive !== 'pase' || !!save.owned[String(p.id)]);
    // Temporada 2: the Christmas footballers are a surprise until the second season opens (systems/navidad.ts)
    if (navidadHidden(serverNow())) m.roster = m.roster.filter((p) => p.exclusive !== NAVIDAD_EXCLUSIVE || !!save.owned[String(p.id)]);
    // Navidad y Reyes: the Kings appear with their gift (6-1); Tom and Xavier until the author gives them a source (systems/reyesGift.ts)
    m.roster = m.roster.filter((p) => p.exclusive !== REYES_EXCLUSIVE || !!save.owned[String(p.id)] || !reyesHidden(p.id, serverNow()));
    // evento Inazuma Rogue: its footballers and Rugares don't exist until it opens (unless already owned). Decided once, on
    // loading: whoever has the game open at midnight sees the event on the next load
    this.rogueShown = rogueVisible(import.meta.env.DEV, new URLSearchParams(location.search).get('qa'), serverNow());
    if (!this.rogueShown) m.roster = m.roster.filter((p) => (p.exclusive !== 'vinculo' && p.exclusive !== ROGUE_EVENT.exclusive) || !!save.owned[String(p.id)]);
    this.byId = new Map(m.roster.map((p) => [p.id, p]));
    setElementArt(m.elements); // author: the original element icons, in every menu from the start
    // the loading screen's runners: their sprites in the cache before the first run (ui/runLoader.ts)
    window.setTimeout(() => prefetchRunArt(m, (save.squad ?? []).map((id) => this.byId.get(id)?.head.texture ?? '').filter(Boolean), m.kits?.[save.kit]?.field ?? null), 1500);
    // 1.93: the clan arena is only for the Juegos del Clan: out of the arena path, the training field and the lists
    this.clanMap = m.maps.find((x) => x.clanOnly) ?? null;
    this.nyMap = m.maps.find((x) => x.eventOnly && x.id === NEWYEAR.map) ?? null; // 3.3: the Partido de Año Nuevo's arena
    m.maps = m.maps.filter((x) => !x.clanOnly && !x.eventOnly);
    for (const f of Object.values(mugFrames)) { const s = f.sheet ?? 0; this.mugW[s] = Math.max(this.mugW[s] ?? 0, f.frame.x + f.frame.w); }
    this.iconW = Math.max(...Object.values(iconFrames).map((f) => f.frame.x + f.frame.w));
    this.captainId = save.captainId;
    this.gear = buildGear(m.items.items);
    setPeriodClock(serverNow, trustedClock); // Fix 1.23: missions change day on the server's clock, never the device's
    rollPeriods(save);
    if (remapIds(save, m.idAliases)) storeSave(save); // characters now on another ROM record keep their progress
    if (remapTechSlots(save, m.techRemaps) >= 0) storeSave(save); // repertoires that changed order keep their purchases
    if (migrateHeroes131(save, m.roster)) storeSave(save); // Fix 1.31: Míticos ascended the old way become HÉROE
    if (migrateChampions18(save, m.roster)) storeSave(save); // 1.8: Leyenda HÉROES become Campeón
    if (restoreHeroStars188(save, m.roster)) storeSave(save); // 1.88: the HÉROE hero stars come back
    if (resetStars185(save, m.roster)) storeSave(save); // 1.85: everyone's stars start again under the coin rules
    if (compensateDrakul153(save)) storeSave(save); // Fix 1.53: 3 copies of Drakul for whoever ascended him
    if (creatorGiftINA483(save)) storeSave(save); // 2.3: INA483 also gives the content creators' banner and frame
    if (giveAwakenGift(save)) storeSave(save); // 2.8: the Moneda de Despertar of the 200 registered players
    if (giveSupportGift(save)) storeSave(save); // (author) the celebration of the support: another Moneda de Despertar
    // 2.02: Jaden at 3 clears, a copy every 5; 2.3: a copy every 3
    const jadenOwed = compensateJaden202(save, this.byId.get(JADEN_ID)) + compensateJaden3(save, this.byId.get(JADEN_ID));
    this.jadenNotice(jadenOwed);
    if (save.jaden202 || save.jaden3) storeSave(save);
    if (save.auras && sanitizeAuras(save, new Map(m.roster.map((p) => [p.id, p])))) storeSave(save); // v1.5: Auras no longer valid are dropped
    if (this.trimAllTraining(save, m.roster)) storeSave(save); // Fix 1.31: points stuck above 99 come back
    if (m.profile && !iconAllowed(save, m.roster, m.profile.emblems, m.profile.coaches)) save.profile.icon = { kind: 'emblem', id: DEFAULT_EMBLEM };
    initPreviews(m);
    setTeamSagas(m.teamSagas);
    // 1.81: a winged frame reaches 30% of the avatar's width past each side: keep that room so it covers nothing
    // (never where the host sits in a fixed column, as in the ranking rows: there the margin squeezed the avatar to 22 px;
    // those rows give the avatar column room instead, style14.css)
    const roomForWings = (n: ParentNode) => n.querySelectorAll?.<HTMLElement>('.fr-host.wide').forEach((h) => {
      const w = h.offsetWidth;
      h.style.marginInline = `${Math.round(w * 0.3)}px`;
      if (h.offsetWidth < w - 1) h.style.marginInline = '';
    });
    new MutationObserver((list) => { for (const m of list) m.addedNodes.forEach((n) => { if (n instanceof HTMLElement) { if (n.matches('.fr-host.wide')) roomForWings(n.parentElement ?? n); else roomForWings(n); } }); })
      .observe(document.body, { childList: true, subtree: true });
    // Fix 1.32: cards tilt towards the pointer and a glare follows it (CSS reads --rx --ry --gx --gy); mouse only
    let tiltRaf = 0;
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || tiltRaf) return;
      tiltRaf = requestAnimationFrame(() => {
        tiltRaf = 0;
        // v1.4: the level-up cards tilt too; Fix 1.41: measured on their wrapper (.lvc), which does not move, so the angle
        // does not feed back on itself, and tilted harder (up to ±11°) so it can actually be seen
        const card = (e.target as Element | null)?.closest?.('.pcard:not(.locked), .lvc, .eg-card') as HTMLElement | null;
        if (!card) return;
        const lv = card.classList.contains('lvc'), eg = card.classList.contains('eg-card'); // author: the spirits' cards tilt gently (they are wide)
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--ry', `${((x - 0.5) * (lv ? 22 : eg ? 6 : 14)).toFixed(1)}deg`);
        card.style.setProperty('--rx', `${((0.5 - y) * (lv ? 18 : eg ? 5 : 12)).toFixed(1)}deg`);
        card.style.setProperty('--ry-n', ((x - 0.5) * 2).toFixed(2));
        card.style.setProperty('--rx-n', ((0.5 - y) * 2).toFixed(2));
        card.style.setProperty('--gx', `${Math.round(x * 100)}%`);
        card.style.setProperty('--gy', `${Math.round(y * 100)}%`);
      });
    }, { passive: true });
    setLang(resolveLang(save.settings.lang)); // 2.3: before anything is drawn
    setTeamLabels(m.teamLabels);
    setPreviewKit(m.kits?.[save.kit] ?? null);
    initMusic(m.music?.tracks ?? [], m.music?.contexts);
    setMusicSource(save.settings.musicSource);
    this.applyAudio();
    this.applyMotion();
    window.addEventListener('resize', () => this.applyMotion());
    document.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('button')) sfx('click'); });
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) document.body.classList.add('touch');
    initGamepad(() => {
      if (document.getElementById('pause')) (document.getElementById('resume') as HTMLElement).click();
      else if (document.getElementById('hud')) this.pauseFromHud();
    });
    document.addEventListener('mouseover', (e) => {
      const b = (e.target as HTMLElement).closest('button, .pcard, .team-card');
      if (b && !b.contains(e.relatedTarget as Node)) sfx('hover');
    });
  }

  /**
   * Entry point. The Google session is settled first (so a returning account lands on its own progress), then the intro:
   * whole the first time, only the animated logo afterwards. New players go on to profile creation (with the Google /
   * guest choice when there is no session); anyone with a profile gets a title screen to continue as they are.
   */
  async start() {
    // the install button appears or goes away when the browser offers it (or the game was just installed)
    onInstallChange(() => { const b = document.getElementById('m4install'); if (b) b.hidden = !canInstall() || canGetPc(); });
    this.startSocial(); // pre-2.0: friends online, co-op invitations
    void syncServerTime().then(() => rollPeriods(this.save)); // daily shop, pass and missions rotate on the server's clock
    let after: (() => void | Promise<void>) | null = null;
    // «Trae a un amigo» and the launcher's invitations: an address that opens a room or remembers who brought the player
    let link = readGameLink(location.search);
    if (link.friend || link.room || link.invite) history.replaceState(null, '', location.pathname);
    if (link.friend) try { localStorage.setItem(REFERRAL_KEY, link.friend); } catch { /* blocked: the name can be typed in Amigos */ }
    window.addEventListener('iz-enlace', (e) => this.openLink(readGameLink(String((e as CustomEvent).detail)))); // the game was already open
    if (onlineConfigured()) {
      // 3.3: the button of /vincular in Discord; kept until the player is signed in (a guest signs in with Google first)
      const dq = new URLSearchParams(location.search).get('discord');
      if (dq) {
        if (/^[0-9a-f]{64}$/.test(dq)) try { localStorage.setItem(DISCORD_TOKEN, dq); } catch { /* blocked: not linked */ }
        history.replaceState(null, '', location.pathname);
      }
      const ret = await consumeAuthRedirect();
      if (ret?.error) window.setTimeout(() => this.toast(tr('No se pudo entrar con Google: {error}', { error: ret.error }), 5000), 600);
      // Fix 1.32: the game never waits long for the server: after 6 s it opens and the account resolves in the background
      if (signedIn()) {
        // admins get into the Modo Duelo before the 3.0 (duel/open.ts): the menu is drawn again when the answer comes
        void amIAdmin().then((yes) => { if (!yes || duelOpen()) return; setDuelAdmin(true); if (this.screenKey === 'menu-mode') this.mainMenu(); }).catch(() => undefined);
        const acct = this.resolveAccount();
        after = await Promise.race([acct, new Promise<null>((ok) => window.setTimeout(() => ok(null), 6000))]);
        if (!after) void acct.then((fn) => fn?.()).then(() => this.giftsSync()).catch(() => undefined);
      }
      if (ret?.signedIn && !after) window.setTimeout(() => this.toast(this.save.onlineName ? tr('¡Hola de nuevo, {onlineName}!', { onlineName: this.save.onlineName }) : tr('¡Conectado con Google!'), 3500), 600);
    }
    const returning = this.save.onboardingDone;
    void this.intro(this.save.introSeen).then(() => {
      if (!returning) { this.afterIntro(); after?.(); return; }
      this.titleScreen(() => {
        // evento Inazuma Rogue (autor): el tráiler al abrir el juego, la primera vez; el menú espera debajo
        if (this.rogueThemed() && !trailerSeen()) { playTrailer(this.save.settings, open); return; }
        open();
      });
      const open = () => {
        this.mainMenu(); void Promise.resolve(after?.()).then(() => { void this.giftsSync(); this.openLink(link); link = {}; });
        // 3.3: the rewards of a Twitch stream watched with the game open, out of a match
        window.setInterval(() => { if (!document.hidden && !document.getElementById('hud')) void this.giftsSync(); }, 10 * 60_000);
      };
    });
  }

  /**
   * 3.62: everything the server hands over on its own (gifts lost before, Discord, Twitch). Never while the copy to play
   * with is still to be chosen: the server marks a gift as used at once, and it was lost with the copy not chosen.
   */
  private async giftsSync() {
    void this.xPostSync();
    await this.recoverLostGifts();
    await this.discordSync();
    await this.twitchSync();
    await this.referralSync();
  }

  /** the launcher's «Invitar» (makes the room and invites that friend) and «Jugar» of an invitation (joins it) */
  private openLink(l: GameLink) {
    if (!l.room && !l.invite) return;
    if (this.arena()?.scene.isActive() || document.getElementById('hud') || this.coop?.open || this.coopAbort) { this.toast(tr('Termina lo que estás jugando y vuelve a intentarlo.'), 4000); return; }
    if (l.room) { void coopInvitesClaim().catch(() => undefined); this.coopLobby({ join: l.room }); } // claimed: it is not announced again
    else this.coopLobby({ invite: l.invite });
  }

  /** «Trae a un amigo»: says who brought this player, asks how the friends brought are doing and collects the prizes */
  private referral: ReferralStatus | null = null;
  private referralBusy: Promise<void> | null = null;
  private referralAsked = false;
  private referralSync() { return (this.referralBusy ??= this.referralRun().catch(() => undefined).finally(() => { this.referralBusy = null; })); } // offline: tried again next time
  private async referralRun() {
    let from: string | null = null;
    try { from = localStorage.getItem(REFERRAL_KEY); } catch { /* blocked */ }
    if (!onlineConfigured()) return;
    if (!signedIn() || !this.save.onlineName) {
      if (from && !this.referralAsked && this.save.onboardingDone) { this.referralAsked = true; this.toast(tr('Vienes de parte de {name}: entra con Google (en Perfil) y tendréis premio los dos.', { name: from }), 6000); }
      return;
    }
    if (from) {
      const done = () => { try { localStorage.removeItem(REFERRAL_KEY); } catch { /* blocked */ } };
      try {
        const r = await referralUse(from);
        done();
        if (r === 'ok') this.toast(tr('¡{name} y tú ya sois amigos! Gana {n} arenas y tendréis premio los dos.', { name: from, n: REFERRAL_WINS }), 6000);
      } catch (e) { if ([tr('No hay ningún jugador con ese nombre global.'), tr('Ese eres tú.')].includes((e as Error).message)) done(); else throw e; }
    }
    const st = this.referral = await referralStatus();
    if (!this.cloudLinked) return; // 3.62: see giftsSync
    for (const g of st.gifts) {
      if (hasRedeemed(this.save, g.code)) continue;
      const r = await redeemCode(g.code);
      if (r.status !== 'ok' || !r.reward) continue;
      applyReward(this.save, g.code, r.reward, this.byId, serverNow());
      this.persist();
      sfx('legend');
      this.toast(`${g.step ? tr('🎁 ¡Has traído a {n} de {max} amigos!', { n: g.step, max: REFERRAL_MAX }) : tr('🎁 ¡Premio de bienvenida por venir de un amigo!')} ${this.referralPrize(r.reward)}`, 6000);
      if (this.screenKey === 'menu-mode') this.mainMenu();
    }
  }
  private referralPrize(p: Partial<ReferralPrize>) {
    return [p.coins ? tr('{x1} monedas', { x1: p.coins.toLocaleString(locale()) }) : '', p.tokens ? tr('{tokens} fichas', { tokens: p.tokens }) : '', p.egTokens ? tr('{egTokens} Fichas EG', { egTokens: p.egTokens }) : '',
      p.aliusStones ? tr('{n} Piedras Alius', { n: p.aliusStones }) : '', p.skinTickets ? tr('{n} tickets de skin', { n: p.skinTickets }) : ''].filter(Boolean).join(', ');
  }
  /** the panel at the top of Amigos: the link, how many are in and what each step gives */
  private referralHtml(st: ReferralStatus) {
    const name = this.save.onlineName!, text = encodeURIComponent(`${tr('Juega conmigo a InaZurvivors: gratis y en el navegador. Entra con mi enlace y tenemos premio los dos.')} ${referralLink(name)}`);
    const step = (n: number) => `<li class="${st.done >= n ? 'got' : st.done === n - 1 ? 'next' : ''}${REFERRAL_EXTRA[n] ? ' big' : ''}"><b>${st.done >= n ? '✔' : n}</b>${REFERRAL_EXTRA[n] ? `<small>+${this.referralPrize(REFERRAL_EXTRA[n])}</small>` : ''}</li>`;
    return `<div class="panel cp-panel rf"><h3>${uiIcon('gift')}${tr('Trae a un amigo')} <small>${st.done}/${REFERRAL_MAX}</small></h3>
      <p>${tr('Pásale tu enlace a alguien que no juegue todavía. Cuando gane {n} arenas, tendréis premio los dos.', { n: REFERRAL_WINS })}</p>
      <div class="rf-two"><span><small>${tr('PARA TI, POR CADA UNO')}</small><b>${this.referralPrize(REFERRAL_EACH)}</b></span><span><small>${tr('PARA TU AMIGO')}</small><b>${this.referralPrize(REFERRAL_WELCOME)}</b></span></div>
      <ol class="rf-steps">${Array.from({ length: REFERRAL_MAX }, (_, i) => step(i + 1)).join('')}</ol>
      <div class="rf-share"><code>${esc(referralLink(name).replace('https://', ''))}</code><button class="btn" id="rfcopy">${tr('Copiar enlace')}</button>
        <a class="btn small blue" href="https://wa.me/?text=${text}" target="_blank" rel="noopener noreferrer">WhatsApp</a><a class="btn small blue" href="https://x.com/intent/post?text=${text}" target="_blank" rel="noopener noreferrer">X</a></div>
      ${st.pending.length ? `<p class="note">${tr('En camino:')} ${st.pending.map((p) => `<b>${esc(p.name)}</b> ${p.wins}/${REFERRAL_WINS}`).join(' · ')}</p>` : ''}
      ${st.from && !st.from.done ? `<p class="note">${tr('Vienes de parte de {name}: llevas {x1} de {n} arenas ganadas.', { name: esc(st.from.name), x1: st.from.wins, n: REFERRAL_WINS })}</p>` : ''}
      ${st.can ? `<div class="cp-join"><input id="rfwho" maxlength="20" placeholder="${tr('¿Quién te ha traído?')}" autocomplete="off" spellcheck="false"><button class="btn small blue" id="rfwhogo">${tr('Guardar')}</button></div>` : ''}</div>`;
  }
  private async referralPanel() {
    await this.referralSync();
    const box = document.getElementById('frref'), st = this.referral;
    if (!box || !st || !this.save.onlineName) return;
    box.innerHTML = this.referralHtml(st);
    box.querySelector('#rfcopy')!.addEventListener('click', () => { void navigator.clipboard?.writeText(referralLink(this.save.onlineName!)).then(() => this.toast(tr('Enlace copiado'))).catch(() => undefined); });
    box.querySelector('#rfwhogo')?.addEventListener('click', () => {
      const name = (box.querySelector('#rfwho') as HTMLInputElement).value.trim();
      if (!name) return;
      referralUse(name).then((r) => { this.toast(r === 'ok' ? tr('¡{name} y tú ya sois amigos! Gana {n} arenas y tendréis premio los dos.', { name, n: REFERRAL_WINS }) : tr('Solo vale para cuentas de menos de 7 días y con alguien que ya jugaba antes.'), 5000); if (r === 'ok') void this.friendsScreen(); })
        .catch((e: Error) => this.toast(e.message, 4000));
    });
  }

  private async recoverLostGifts() {
    if (!onlineConfigured() || !signedIn() || !this.cloudLinked) return;
    try {
      let n = 0;
      for (const g of await recoverGifts(this.save.redeemedCodes ?? [])) {
        if (hasRedeemed(this.save, g.code)) continue;
        applyReward(this.save, g.code, g.reward, this.byId, serverNow());
        n++;
      }
      if (!n) return;
      this.persist();
      sfx('legend');
      this.toast(tr('🎁 Hemos recuperado {n} regalo(s) que se perdieron al sincronizar tu progreso.', { n }), 6000);
      if (this.screenKey === 'menu-mode') this.mainMenu();
    } catch { /* offline: tried again next time */ }
  }

  /**
   * 3.3: Discord. A pending /vincular link is used once signed in (a guest is asked to sign in with Google), then the
   * gifts given with /dar are redeemed like any code (redeem_code: once per account, let through by the economy cap).
   */
  private async discordSync() {
    let token: string | null = null;
    try { token = localStorage.getItem(DISCORD_TOKEN); } catch { /* blocked */ }
    if (!onlineConfigured() || !signedIn()) {
      if (token) this.toast(tr('Entra con Google (en Perfil) para vincular tu cuenta de Discord.'), 4500);
      return;
    }
    try {
      if (token) {
        const r = await discordLink(token);
        try { localStorage.removeItem(DISCORD_TOKEN); } catch { /* blocked */ }
        this.toast(r.status === 'ok' ? tr('¡Cuenta de Discord vinculada ({name})! Los regalos de Discord llegarán aquí.', { name: r.discord_name ?? '' }) : tr('El enlace de Discord caducó: vuelve a usar /vincular en Discord.'), 4500);
      }
      if (!this.cloudLinked) return; // 3.62: see giftsSync
      const got: CodeReward[] = [];
      for (const g of (await discordSync()).gifts) {
        if (hasRedeemed(this.save, g.code)) continue;
        const r = await redeemCode(g.code);
        if (r.status === 'ok' && r.reward) { applyReward(this.save, g.code, r.reward, this.byId, serverNow()); got.push(r.reward); }
      }
      if (!got.length) return;
      this.persist();
      const sum = (k: 'coins' | 'tokens' | 'eventTokens' | 'egTokens' | 'aliusStones') => got.reduce((n, r) => n + (r[k] ?? 0), 0);
      const parts = [sum('coins') ? tr('{x1} monedas', { x1: sum('coins').toLocaleString(locale()) }) : '', sum('tokens') ? tr('{tokens} fichas', { tokens: sum('tokens') }) : '',
        sum('eventTokens') ? tr('{eventTokens} fichas de evento', { eventTokens: sum('eventTokens') }) : '', sum('egTokens') ? tr('{egTokens} Fichas EG', { egTokens: sum('egTokens') }) : '',
        sum('aliusStones') ? tr('{n} Piedras Alius', { n: sum('aliusStones') }) : '',
        got.some((r) => r.duelPlayers?.includes(DISCORD_ID)) ? tr('¡Discord, Mítico del Modo Duelo!') : ''].filter(Boolean);
      window.setTimeout(() => { sfx('legend'); this.toast(tr('🎁 Regalo de Discord: {x1}', { x1: parts.join(', ') }), 5000); if (this.screenKey === 'menu-mode') this.mainMenu(); }, token ? 4700 : 0);
    } catch { /* offline: tried again next time */ }
  }

  /**
   * 3.3: Twitch. The coins and drops of the author's streams (migration twitch) wait on the server as codes of this
   * account and are redeemed like the gifts of Discord: on start, every 10 minutes out of a match, and in the Twitch window.
   * Answers the server's state (null offline or signed out) for that window.
   */
  private async twitchSync(quiet = false) {
    if (!onlineConfigured() || !signedIn()) return null;
    try {
      const st = await twitchSync();
      const got: CodeReward[] = [];
      for (const g of this.cloudLinked ? st.gifts : []) { // 3.62: see giftsSync
        if (hasRedeemed(this.save, g.code)) continue;
        const r = await redeemCode(g.code);
        if (r.status === 'ok' && r.reward) { applyReward(this.save, g.code, r.reward, this.byId, serverNow()); got.push(r.reward); }
      }
      if (got.length) {
        this.persist();
        const sum = (k: 'coins' | 'tokens' | 'egTokens' | 'aliusStones') => got.reduce((n, r) => n + (r[k] ?? 0), 0);
        const coach = got.some((r) => r.coaches?.includes(TWITCH_COACH));
        const parts = [sum('coins') ? tr('{x1} monedas', { x1: sum('coins').toLocaleString(locale()) }) : '', sum('tokens') ? tr('{tokens} fichas', { tokens: sum('tokens') }) : '',
          sum('egTokens') ? tr('{egTokens} Fichas EG', { egTokens: sum('egTokens') }) : '', sum('aliusStones') ? tr('{n} Piedras Alius', { n: sum('aliusStones') }) : '',
          coach ? tr('¡el Entrenador Twitch!') : ''].filter(Boolean);
        if (!quiet || coach) { sfx('legend'); this.toast(tr('📺 Recompensa de Twitch: {x1}', { x1: parts.join(', ') }), 5000); }
        if (this.screenKey === 'menu-mode') this.mainMenu();
      }
      return st;
    } catch { return null; } // offline: tried again next time
  }

  /** 3.3: the Twitch window of the menu: link with «!vincular CODE», the rewards and the Entrenador Twitch */
  private twitchModal() {
    if (document.querySelector('.tw-modal')) return;
    const box = document.createElement('div');
    box.className = 'tut-modal tw-modal';
    document.body.appendChild(box);
    const close = () => box.remove();
    const R = TWITCH_REWARDS, n = (x: number) => x.toLocaleString(locale());
    const head = `<div class="tw-head"><span class="tw-coach" style="background-image:url(${this.coachTex(TWITCH_COACH)})"></span><div>
      <h2><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TWITCH_PATH}"/></svg> ${tr('Directos de Twitch')}</h2>
      <p class="note">${tr('Vincula tu cuenta y mira los directos de <b>{x1}</b>: mientras estés en el chat ganas recompensas en el juego.', { x1: TWITCH_CHANNEL })}</p></div></div>`;
    const prizes = `<ul class="tw-prizes">
      <li>${tr('🔗 Al vincular: <b>{x1}</b> monedas (una vez).', { x1: n(R.linkCoins) })}</li>
      <li>${tr('⏱ Cada {x1} minutos en el chat del directo: <b>{x2}</b> monedas (hasta {x3} veces por directo).', { x1: R.tickMinutes, x2: n(R.tickCoins), x3: R.ticksPerStream })}</li>
      <li>${tr('🎲 Drops muy raros cada {x1} minutos: {x2} fichas ({x3} %), {x4} Piedras Alius ({x5} %), {x6} Fichas EG ({x7} %).', { x1: R.tickMinutes, x2: R.drops.tokens.n, x3: n(R.drops.tokens.pct), x4: R.drops.alius.n, x5: n(R.drops.alius.pct), x6: R.drops.eg.n, x7: n(R.drops.eg.pct) })}</li>
      <li>${tr('🏆 El drop más raro: el <b>Entrenador Twitch</b>, épico ({x1} %). Si no te sale, es tuyo seguro tras {x2} recompensas de directo.', { x1: n(R.drops.coach.pct), x2: R.coachSure })}</li></ul>`;
    const nav = (extra = '') => `<div class="tut-nav"><button class="btn small blue" id="twclose">${tr('Cerrar')}</button>${extra}<span class="spacer"></span><a class="btn tw-go" href="${TWITCH_URL}" target="_blank" rel="noopener noreferrer">${tr('Ver el directo')}</a></div>`;
    const wire = () => box.querySelector('#twclose')?.addEventListener('click', close);
    if (!onlineConfigured() || !signedIn()) {
      box.innerHTML = `<div class="panel tw-card">${head}${prizes}<p class="note">${onlineConfigured() ? tr('Para vincular Twitch necesitas entrar con Google.') : tr('Twitch no está disponible en esta versión.')}</p>
        ${nav(onlineConfigured() ? `<button class="btn google-btn" id="twgoogle"><span class="g-logo">G</span> ${tr('Continuar con Google')}</button>` : '')}</div>`;
      wire();
      box.querySelector('#twgoogle')?.addEventListener('click', () => { void signInWithGoogle(); });
      return;
    }
    type St = Awaited<ReturnType<typeof twitchSync>> | null;
    const draw = (st: St, code?: string) => {
      if (!box.isConnected) return;
      const owned = !!this.save.coaches?.owned.includes(TWITCH_COACH);
      const status = !st ? `<p class="note">${tr('No se pudo conectar. Inténtalo más tarde.')}</p>`
        : st.twitch_name ? `<p class="tw-linked">${tr('✔ Vinculado como <b>{x1}</b>', { x1: esc(st.twitch_name) })}</p>
          <p class="note">${owned || st.coach ? tr('🏆 ¡Ya tienes el Entrenador Twitch!') : tr('Recompensas de directo: <b>{x1}/{x2}</b> para el Entrenador Twitch seguro.', { x1: Math.min(st.ticks, R.coachSure), x2: R.coachSure })}</p>`
        : '';
      const codeHtml = code ? `<div class="tw-code"><small>${tr('Escribe esto en el chat del directo (vale 30 minutos):')}</small><b>!vincular ${esc(code)}</b>
          <button class="btn small blue" id="twcopy">${tr('Copiar')}</button></div>` : '';
      box.innerHTML = `<div class="panel tw-card">${head}${status}${codeHtml}${prizes}
        ${nav(st ? `<button class="btn small blue" id="twcodebtn">${st.twitch_name ? tr('Vincular otra cuenta') : tr('Conseguir código')}</button>${st.twitch_name ? `<button class="btn small" id="twunlink">${tr('Desvincular')}</button>` : ''}` : '')}</div>`;
      wire();
      box.querySelector('#twcopy')?.addEventListener('click', () => { void navigator.clipboard?.writeText(`!vincular ${code}`).then(() => this.toast(tr('Copiado'))).catch(() => undefined); });
      box.querySelector('#twcodebtn')?.addEventListener('click', () => { void twitchCode().then((c) => draw(st, c.code)).catch(() => this.toast(tr('No se pudo conectar. Inténtalo más tarde.'))); });
      box.querySelector('#twunlink')?.addEventListener('click', () => { void twitchUnlink().then(() => this.twitchSync(true)).then((x) => draw(x)).catch(() => undefined); });
    };
    box.innerHTML = `<div class="panel tw-card">${head}<p class="note">${tr('Cargando…')}</p>${nav()}</div>`;
    wire();
    void this.twitchSync().then((st) => draw(st));
  }

  private afterIntro() {
    if (!this.save.onboardingDone) this.createProfile(onlineConfigured() && !signedIn() ? 0 : 1);
    else this.mainMenu();
  }

  /**
   * v1.4: the version stamped onto the opening (it follows PUBLIC_VERSION, so 1.5 shows by itself); the first time a new
   * version is opened it also says «¡NUEVA VERSIÓN!». Remembered in this browser only (a cosmetic, nothing to sync).
   */
  private versionStamp() {
    let fresh = false;
    try { fresh = localStorage.getItem('iz-intro-version') !== PUBLIC_VERSION; localStorage.setItem('iz-intro-version', PUBLIC_VERSION); } catch { /* private window: just the stamp */ }
    const [major, minor = '0'] = PUBLIC_VERSION.split('-')[0].split('.'); // 1.91-pre2.0: the stamp shows 1.91
    return `<div class="vs4${fresh ? ' fresh' : ''}"><i class="vs4-ring"></i><small>${tr('VERSIÓN')}</small><b><span class="vs4-maj">${esc(major)}</span><em>.</em><span class="vs4-min">${esc(minor)}</span></b>${fresh ? `<span class="vs4-new">${tr('¡NUEVA VERSIÓN!')}</span>` : ''}</div>`;
  }

  /** v1.4: the backdrop of the intro and the title: a night stadium, its sweeping lights, speed lines and floating dust. */
  private cineStage() {
    return `<div class="cine-stage"><i class="cs-pitch"></i><i class="cs-light l1"></i><i class="cs-light l2"></i><i class="cs-light l3"></i><i class="cs-lines"></i>${Array.from({ length: 16 }, (_, k) => `<i class="cs-dust" style="--x:${(k * 37) % 100}%;--d:${(k % 8) * -0.9}s;--s:${1 + (k % 3)}px"></i>`).join('')}</div>`;
  }

  /** Returning player: their club is already here, one click (or key) carries on. A guest can still link Google. */
  private titleScreen(next: () => void) {
    const name = this.save.onlineName ?? this.save.profile.name;
    const guest = onlineConfigured() && !signedIn();
    this.show(`<div class="cine cine4 title-screen">${this.cineStage()}<div class="cine-shot in"><div class="logo cine-logo ib-logo4 lg-host idle">${this.artLogo(true)}
      <div class="sub">${tr('ROGUELITE DE FÚTBOL · FANGAME')}</div></div>
      <p class="cine-text">${tr('¡Hola de nuevo, {name}!', { name: esc(name) })}</p>
      <p class="wiz-next"><button class="btn big" id="tscont">${tr('Continuar ▶')}</button></p>
      ${guest ? `<p class="wiz-next"><button class="btn google-btn" id="tsgoogle"><span class="g-logo">G</span> ${tr('Entrar con Google')}</button></p><p class="note">${tr('Ahora juegas como invitado: tu progreso está en este navegador.')}</p>` : ''}
      </div></div>`, 'title');
    let gone = false;
    // v1.5 (author): a real exit instead of a cut — the logo charges at the camera, the rest drops away, a flash of light
    // covers the change and the menu comes in under it (only transform/opacity: no repaint-heavy animation)
    const go = () => {
      if (gone) return;
      gone = true;
      window.removeEventListener('keydown', key);
      const scr = document.querySelector<HTMLElement>('.title-screen');
      if (!scr || document.body.classList.contains('reduced-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches) { next(); return; }
      sfx('whoosh');
      scr.classList.add('leaving');
      scr.insertAdjacentHTML('beforeend', '<i class="ts-flash"></i>');
      // 16.7 (author: «mírate bien la animación de salida, que es horrible»): the words fly apart, the Z crackles and
      // charges at the camera, and the menu is swapped in under a short white flash
      window.setTimeout(() => {
        next();
        // the flash keeps fading over the new screen so the change has no hard edge
        const f = document.createElement('i');
        f.className = 'ts-flash after';
        document.body.appendChild(f);
        window.setTimeout(() => f.remove(), 380);
      }, 520);
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') go(); };
    window.addEventListener('keydown', key);
    document.getElementById('tscont')!.addEventListener('click', go);
    document.getElementById('tsgoogle')?.addEventListener('click', () => { void signInWithGoogle(); });
  }

  /**
   * After every Google sign-in. Returning account (it has a global name): its cloud progress is loaded straight away
   * when this browser has none, or the player picks one copy when both have progress. First connection: nothing goes to
   * the cloud until a name is reserved, either in profile creation or, for a guest who already played, in a short
   * welcome step. Returns what must be shown once the screen is up (a choice or that welcome), if anything.
   */
  private async resolveAccount(): Promise<(() => void | Promise<void>) | null> {
    try {
      const profile = await myProfile();
      if (!profile) {
        this.save.onlineName = undefined;
        return this.save.onboardingDone ? () => this.welcomeOnline() : null;
      }
      this.save.onlineName = profile.username;
      const cloud = await getCloudSave();
      // progress restarted on another device: this browser's copy is older than the reset and never wins
      if (cloud && epochOf(cloud.data) > epochOf(this.save)) { this.adoptCloud(cloud, this.save.onboardingDone, tr('Tu progreso se reinició: empiezas de nuevo con tu cuenta (la copia anterior de este navegador queda como respaldo).')); return null; }
      const local = summarize(this.save), remote = cloud ? summarize(cloud.data as SaveData) : null;
      const plan = linkPlan(this.save.onboardingDone ? local : null, remote);
      if (plan === 'bajar-nube' && cloud) this.adoptCloud(cloud, this.save.onboardingDone);
      else if (plan === 'elegir' && cloud && this.save.cloudVersion !== cloud.version && !isOwnUpload(this.save, cloud)) return () => this.linkCloud(true).then(() => { if (document.querySelector('.menu-root')) this.mainMenu(); });
      else if (this.save.onboardingDone) await this.linkCloud();
      void this.linkGuestCodes();
      void this.seasonSync(); // 3.0: the pass as the server keeps it
      this.claimName();
      storeSave(this.save);
      return null;
    } catch (e) {
      this.cloudState = { status: 'error', at: Date.now(), msg: (e as Error).message };
      return null;
    }
  }

  /**
   * Fix 1.12: codes redeemed as a guest are recorded on the account when the player signs in, so the account can't
   * redeem them again (the reward is already in this save).
   */
  private async linkGuestCodes() {
    for (const code of [...(this.save.guestCodes ?? [])]) {
      try {
        const r = await redeemCode(code, true);
        if (r.status === 'linked' || r.status === 'used' || r.status === 'invalid') this.save.guestCodes = (this.save.guestCodes ?? []).filter((c) => c !== code);
      } catch { return; } // offline: tried again next time
    }
    this.persist();
  }

  /** Fix 1.12: a combined technique was learned in the run: the participants' portraits close in and its name. */
  /** 1.8: decodes the mugshot sheets once (kept referenced), so the first portrait shown during a run doesn't stall it. */
  private mugWarm: HTMLImageElement[] = [];
  private warmMugs() {
    const sheets = this.m.atlases.mugshots.images ?? [this.m.atlases.mugshots.image];
    if (!this.mugWarm.length) for (const src of sheets) { const i = new Image(); i.src = src; void i.decode?.().catch(() => undefined); this.mugWarm.push(i); }
    // and the notice itself painted once off screen with the squad's faces: layer, fonts and portraits are ready before it is needed
    const box = document.createElement('div');
    box.className = 'combo-unlock';
    box.style.cssText = 'left:-3000px;top:-3000px;animation:none';
    box.innerHTML = `<div class="cu-mugs">${squadOf(this.save, this.byId).slice(0, 7).map((p) => `<span>${this.mug(p.id, 64)}</span>`).join('')}</div><small>${tr('¡NUEVA TÉCNICA COMBINADA!')}</small><b>${tr('Fuego cruzado')}</b>`;
    document.body.appendChild(box);
    window.setTimeout(() => box.remove(), 600);
  }

  /**
   * 1.83 (author: the notice looked odd and still lagged): a portrait drawn once on a 64 px canvas from the decoded sheet,
   * so the browser never scales the whole mugshot sheet (the hitch); null when the sheet isn't decoded yet.
   */
  private mugCanvas(id: number): HTMLCanvasElement | null {
    if (this.skinArt(id)) return null; // 3.9: drawn by mug()
    const entry = this.mugFrames[String(id)], f = entry?.frame;
    const img = this.mugWarm[entry?.sheet ?? 0];
    if (!f || !img?.complete || !img.naturalWidth) return null;
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    c.getContext('2d')?.drawImage(img, f.x, f.y, f.w ?? 64, f.h ?? 64, 0, 0, 64, 64);
    return c;
  }

  /**
   * Fix 1.12 / 1.83: a combined technique was just learned. A slanted golden band sweeps across (like the boss card) with
   * the participants' portraits and names, the name of the technique, its element and power. Only transform and opacity
   * are animated, and the portraits are small canvases.
   */
  private comboUnlock(c: { name: string; ids: number[] }) {
    document.querySelector('.combo-unlock')?.remove();
    const def = COMBOS.find((d) => d.name === c.name);
    const box = document.createElement('div');
    box.className = 'combo-unlock cu2';
    box.style.setProperty('--ec', ELEMENT_COLOR[def?.element ?? ''] ?? '#ffd23f');
    box.innerHTML = `<div class="cu2-band"><i class="cu2-stripes"></i>
      <div class="cu2-mugs">${c.ids.map((id, i) => `<span class="cu2-mug" style="--i:${i}" data-id="${id}"><i></i><small>${esc(this.byId.get(id)?.name.split(' ')[0] ?? '')}</small></span>`).join('')}</div>
      <div class="cu2-tx"><small>${tr('¡NUEVA TÉCNICA COMBINADA!')}</small><b>${esc(c.name)}</b>${def ? `<span class="cu2-meta">${tr('{elementIcon} {element} · Poder {power}', { elementIcon: elementIcon(def.element, 12), element: esc(def.element), power: def.power })}</span>` : ''}</div></div>`;
    for (const slot of box.querySelectorAll<HTMLElement>('.cu2-mug')) {
      const id = Number(slot.dataset.id), cv = this.mugCanvas(id);
      if (cv) slot.querySelector('i')!.replaceWith(cv); else slot.querySelector('i')!.outerHTML = this.mug(id, 64);
    }
    document.body.appendChild(box);
    sfx('legend');
    setTimeout(() => box.classList.add('out'), 2100);
    setTimeout(() => box.remove(), 2600);
  }


  /** 3.41 Inaz-Lotería: the ticket on the author's panel, the draw (once the numbers are in), the prize and «Cobrar».
   *  `fresh`: the ticket was just given (the figures roll in). */
  /** 3.42: the carousel's thank-you gift (systems/thanks300.ts): the code GRACIAS300, online on the server, as a guest on this device */
  private thanks300Busy = false;
  private async thanks300Claim() {
    if (this.thanks300Busy) return;
    this.thanks300Busy = true;
    const code = THANKS300.code;
    let status: string, reward: CodeReward | undefined;
    try {
      if (onlineConfigured() && signedIn()) {
        const r = await redeemCode(code);
        status = r.status; reward = r.reward ?? undefined;
        if (status === 'ok' && reward) applyReward(this.save, code, reward, this.byId, serverNow());
        if (status === 'used' && !hasRedeemed(this.save, code)) (this.save.redeemedCodes ??= []).push(code);
      } else ({ status, reward } = redeemLocal(this.save, code, this.m.roster, Math.random, serverNow()));
    } catch { status = 'error'; }
    this.thanks300Busy = false;
    if (status === 'used') { this.persist(); this.toast(tr('Ya has recogido este regalo.')); if (this.screenKey === 'menu-mode') this.mainMenu(); return; }
    if (status !== 'ok' || !reward) { sfx('error'); this.toast(status === 'closed' || status === 'invalid' ? tr('Este regalo ya no está disponible.') : tr('Error de conexión. Inténtalo de nuevo.')); return; }
    this.persist();
    sfx('legend');
    document.querySelector('.g300-modal')?.remove();
    const box = document.createElement('div');
    box.className = 'tut-modal g300-modal';
    const row = (n: number | string, what: string) => `<li><b>${n}</b><span>${what}</span></li>`;
    box.innerHTML = `<div class="panel g300-panel"><img class="g300-art" src="art/gracias300/banner.webp" alt=""><h2>${tr('¡Gracias por los 300 jugadores y más de 400 cuentas!')}</h2>
      <ul class="g300-list">${row('5', tr('×10 gratis de Victory Road'))}${row(reward.aliusStones ?? 0, tr('Piedras Alius'))}${row(reward.egTokens ?? 0, tr('Fichas EG'))}${row((reward.eventTokens ?? 0).toLocaleString(locale()), tr('fichas de evento'))}</ul>
      <p class="note">${tr('Las ×10 gratis se usan en la máquina de Victory Road.')}</p>
      <div class="tut-nav"><button class="btn small blue" id="g300-close">${tr('Cerrar')}</button><span class="spacer"></span><button class="btn" id="g300-go">${tr('Ir a Victory Road')}</button></div></div>`;
    document.body.appendChild(box);
    box.querySelector('#g300-close')!.addEventListener('click', () => { box.remove(); if (this.screenKey === 'menu-mode') this.mainMenu(); });
    box.querySelector('#g300-go')!.addEventListener('click', () => { box.remove(); this.gachaBanner = 'vr'; this.gacha(); });
  }

  /** 3.95 (author: «sigo viendo lo del billete de lotería»): the draw is over, so the menu only shows the lottery to whoever
   *  has a prize to collect. Asked once per session; a failed call is tried again on the next visit to the menu */
  private lotDue = false;
  private lotChecked = false;
  private async lotteryCheck() {
    if (this.lotChecked || !lotteryShown(serverNow()) || !onlineConfigured() || !signedIn()) return;
    this.lotChecked = true;
    try {
      const st = await lotteryStatus();
      this.lotDue = !!st.prize && !st.claimed;
      if (this.lotDue && this.screenKey === 'menu-mode') this.mainMenu();
    } catch { this.lotChecked = false; }
  }
  private async lotteryScreen(fresh = false) {
    document.querySelector('.lot-modal')?.remove();
    const box = document.createElement('div');
    box.className = 'tut-modal lot-modal';
    document.body.appendChild(box);
    const online = onlineConfigured() && signedIn();
    let st: LotteryStatus | null = null;
    if (online) { try { st = await lotteryStatus(); } catch { st = null; } }
    const n = st?.ticket ?? this.save.lottery?.number ?? null;
    if (st?.ticket !== null && st?.ticket !== undefined && this.save.lottery?.number !== st.ticket) { this.save.lottery = { number: st.ticket }; this.persist(); }
    const digits = n === null ? '?????' : lotteryNumber(n);
    const prizeRow = (c: LotteryCategory) => { const p = LOTTERY_PRIZES[c]; return [p.tokens ? tr('{tokens} fichas', { tokens: p.tokens }) : '', p.coins ? tr('{x1} monedas', { x1: p.coins.toLocaleString(locale()) }) : '', p.egTokens ? tr('{egTokens} Fichas EG', { egTokens: p.egTokens }) : '', p.aliusStones ? tr('{n} Piedras Alius', { n: p.aliusStones }) : ''].filter(Boolean).join(' · '); };
    const d = st?.draw ?? null;
    const drawHtml = d ? `<div class="lot-draw"><h3>${tr('Números premiados')}</h3><ul>
        <li><b>${lotteryLabel('gordo')}</b><span>${lotteryNumber(d.gordo)}</span></li><li><b>${lotteryLabel('segundo')}</b><span>${lotteryNumber(d.segundo)}</span></li>
        <li><b>${lotteryLabel('tercero')}</b><span>${lotteryNumber(d.tercero)}</span></li><li><b>${tr('Cuartos premios')}</b><span>${d.cuartos.map(lotteryNumber).join(' · ')}</span></li>
        <li><b>${tr('Quintos premios')}</b><span>${d.quintos.map(lotteryNumber).join(' · ')}</span></li></ul></div>` : '';
    const result = !online ? tr('Entra con tu cuenta para participar: el número lo da el servidor, uno por cuenta.')
      : n === null ? (lotteryCodeOpen(serverNow()) ? tr('Aún no tienes billete. Canjea el código LOTERIA y el servidor te dará un número al azar del 00000 al 99999.') : tr('El código LOTERIA ya ha caducado.'))
      : !d ? tr('Tu número juega en el Sorteo de Navidad de la Lotería Nacional del 22 de diciembre. En cuanto salgan los números premiados, vuelve aquí para ver si te ha tocado.')
      : st?.prize ? (st.claimed ? tr('¡Te ha tocado {x1}! Premio cobrado.', { x1: lotteryLabel(st.prize) }) : tr('¡Te ha tocado {x1}!', { x1: lotteryLabel(st.prize) }))
      : tr('Esta vez no ha habido suerte. ¡Gracias por jugar!');
    const canClaim = online && !!d && !!st?.prize && !st.claimed;
    if (st) this.lotDue = canClaim;
    const canRedeem = online && n === null && lotteryCodeOpen(serverNow());
    box.innerHTML = `<div class="panel lot-panel"><div class="lot-ticket${fresh ? ' fresh' : ''}"><img src="art/loteria/panel.webp" alt="${tr('Inaz-Lotería')}">
        ${[...digits].map((c, i) => `<b class="lot-d" style="--i:${i}">${esc(c)}</b>`).join('')}</div>
      <p class="lot-result${st?.prize ? ' win' : ''}">${esc(result)}</p>${drawHtml}
      <div class="lot-prizes"><button class="btn small blue lot-ptoggle" id="lot-ptoggle" aria-expanded="false">${tr('Premios')}</button><div class="lot-pbody"><ul>${LOTTERY_ORDER.map((c) => `<li><b>${lotteryLabel(c)}</b><span>${prizeRow(c)}</span></li>`).join('')}</ul>
        <p class="note">${tr('Gana el mejor premio que coincida: El Gordo, el segundo, el tercero, los dos cuartos y los ocho quintos premios del Sorteo de Navidad; las dos últimas cifras del Gordo y el reintegro (su última cifra).')}</p></div></div>
      <div class="tut-nav">${canRedeem ? `<button class="btn" id="lot-get">${tr('Conseguir mi billete')}</button>` : ''}${canClaim ? `<button class="btn big" id="lot-claim">${tr('Cobrar premio')}</button>` : ''}<span class="spacer"></span><button class="btn small blue" id="lot-close">${tr('Cerrar')}</button></div></div>`;
    box.querySelector('#lot-close')!.addEventListener('click', () => { box.remove(); if (this.screenKey === 'menu-mode') this.mainMenu(); });
    // (author: «si abro los premios no puedo volver a cerrar»): a plain button instead of <details>, it opens and closes
    box.querySelector('#lot-ptoggle')?.addEventListener('click', (e) => { e.stopPropagation(); const open = box.querySelector('.lot-prizes')!.classList.toggle('open'); (e.currentTarget as HTMLElement).setAttribute('aria-expanded', String(open)); });
    box.querySelector('#lot-get')?.addEventListener('click', async (e) => {
      (e.currentTarget as HTMLButtonElement).disabled = true;
      try {
        const r = await redeemCode(LOTTERY_CODE);
        if (r.status === 'ok' && r.reward) { applyReward(this.save, LOTTERY_CODE, r.reward, this.byId, serverNow()); this.persist(); sfx('legend'); void this.lotteryScreen(true); return; }
        if (r.status === 'used') { void this.lotteryScreen(); return; }
        this.toast(r.status === 'closed' ? tr('El código LOTERIA ya ha caducado.') : tr('Error de conexión. Inténtalo de nuevo.'));
      } catch { this.toast(tr('Error de conexión. Inténtalo de nuevo.')); }
      (e.currentTarget as HTMLButtonElement).disabled = false;
    });
    box.querySelector('#lot-claim')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget as HTMLButtonElement;
      btn.disabled = true;
      try {
        const c = await lotteryClaim();
        if (c.status === 'ok' && c.code) {
          const r = await redeemCode(c.code);
          if (r.status === 'ok' && r.reward) { applyReward(this.save, c.code, r.reward, this.byId, serverNow()); this.persist(); sfx('legend'); this.toast(tr('¡Premio cobrado! {x1}', { x1: prizeRow(c.category as LotteryCategory) }), 4000); }
        }
      } catch { this.toast(tr('Error de conexión. Inténtalo de nuevo.')); }
      void this.lotteryScreen();
    });
  }

  /** Fix 1.12: promotional codes. Online the server decides (once per account); guests redeem on this device. */
  codesModal(prefill = '', back: () => void = () => this.mainMenu()) {
    document.querySelector('.codes-modal')?.remove();
    const box = document.createElement('div');
    box.className = 'tut-modal codes-modal';
    const online = onlineConfigured() && signedIn();
    box.innerHTML = `<div class="panel codes-panel"><h2>${tr('✉ Canjear código')}</h2>
      <p class="note">${online ? tr('Cada código se canjea una sola vez por cuenta, en cualquier dispositivo.') : tr('Como invitado el código se canjea en este navegador. Al entrar con Google tu cuenta quedará marcada y no podrás canjearlo otra vez.')}</p>
      <div class="codes-row"><input id="code-in" maxlength="32" autocomplete="off" spellcheck="false" placeholder="${tr('CÓDIGO')}"><button class="btn" id="code-go">${tr('Canjear')}</button></div>
      <p id="code-msg" class="code-msg" aria-live="polite"></p>
      ${xPostOpen(this.xPost, serverNow()) && this.xPost.code ? `<a class="codes-x" href="${xPostUrl(this.xPost)}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${X_PATH}"/></svg><span><b>${tr('¡Hay un código especial en nuestro último post!')}</b><small>${tr('Ver el post')} ›</small></span></a>` : ''}
      <div class="tut-nav"><span class="spacer"></span><button class="btn small blue" id="code-close">${tr('Cerrar')}</button></div></div>`;
    document.body.appendChild(box);
    const input = box.querySelector('#code-in') as HTMLInputElement, msg = box.querySelector('#code-msg') as HTMLElement, go = box.querySelector('#code-go') as HTMLButtonElement;
    const say = (text: string, ok = false) => { msg.textContent = text; msg.className = `code-msg ${ok ? 'ok' : 'bad'}`; };
    box.querySelector('#code-close')!.addEventListener('click', () => { box.remove(); back(); });
    input.value = prefill;
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go.click(); });
    input.focus();
    go.addEventListener('click', async () => {
      const code = normalizeCode(input.value);
      if (!code) return;
      go.disabled = true;
      say(tr('Comprobando…'));
      let status: string, reward: CodeReward | undefined;
      try {
        if (online) {
          const r = await redeemCode(code);
          status = r.status; reward = r.reward ?? undefined;
          if (status === 'ok' && reward) applyReward(this.save, code, reward, this.byId, serverNow());
          if (status === 'used' && !hasRedeemed(this.save, code)) (this.save.redeemedCodes ??= []).push(code);
        } else ({ status, reward } = redeemLocal(this.save, code, this.m.roster, Math.random, serverNow()));
      } catch { status = 'error'; }
      go.disabled = false;
      if (status === 'invalid') { sfx('error'); return say(tr('Ese código no existe.')); }
      if (status === 'used') { sfx('error'); return say(tr('Ya has canjeado este código.')); }
      if (status === 'closed') { sfx('error'); return say(tr('Este código ya ha caducado.')); }
      if (status !== 'ok' || !reward) { sfx('error'); return say(tr('Error de conexión. Inténtalo de nuevo.')); }
      this.persist();
      void this.xPostSync(); // the notice of the post goes once its code is redeemed
      if (typeof reward.lotteryTicket === 'number') { sfx('legend'); box.remove(); void this.lotteryScreen(true); return; } // 3.41: your ticket
      const gifts = (reward.pennants ?? []).map((id) => PENNANT_BY_ID.get(id)).filter((d): d is PennantDef => !!d).map((d) => `${isFrame(d) ? tr('el marco') : tr('el banner')} «${d.name}»`);
      say(tr('¡Código válido! Recibes {x1}{x2}.', { x1: [reward.tokens ? tr('{tokens} fichas', { tokens: reward.tokens }) : '', reward.eventTokens ? tr('{eventTokens} fichas de evento', { eventTokens: reward.eventTokens }) : '', reward.egTokens ? tr('{egTokens} Fichas EG', { egTokens: reward.egTokens }) : '', reward.coins ? tr('{x1} monedas', { x1: reward.coins.toLocaleString(locale()) }) : '', reward.goldKey ? tr('la Llave dorada del pase') : '', reward.aliusStones ? tr('{n} Piedras Alius', { n: reward.aliusStones }) : '', reward.skinTickets ? tr('{n} tickets de skin', { n: reward.skinTickets }) : '', reward.players?.length ? tr('{n} futbolistas', { n: reward.players.length }) : '', ...gifts].filter(Boolean).join(', '), x2: reward.player !== null ? tr(' y un futbolista {x1}', { x1: RARITY_LABEL[this.byId.get(reward.player)?.rarity ?? 'legendario'] }) : '' }), true);
      sfx('legend');
      // 2.3: INA303 gives several footballers at once (reward.players), shown together
      const got = [reward.player, ...(reward.players ?? [])].map((id) => id !== null ? this.byId.get(id) : undefined).filter((x): x is RosterEntry => !!x);
      if (got.length) {
        box.remove();
        await this.capsuleShow(got.map((p) => { const o = this.save.owned[String(p.id)]; return { player: p, isNew: o?.copies === 1, stars: o?.stars ?? 0, refund: 0 }; }), code === 'ASTRA17' ? tr('¡Regalo de bienvenida ASTRA17!') : tr('Código {code}', { code }));
        if (reward.tokens || reward.coins || gifts.length) this.toast(tr('+{tokens} fichas · +{coins} monedas{x1}', { tokens: reward.tokens, coins: reward.coins, x1: gifts.length ? tr(' · banner y marco en tu Perfil') : '' }), 3500);
        back();
      }
    });
  }
  /** (autor: «que en la máquina salga el código para que se pueda canjear») */
  private rogueCodeBox() {
    if (+serverNow() >= Date.parse(ROGUE_CODE.until)) return '';
    const used = hasRedeemed(this.save, ROGUE_CODE.code);
    return `<div class="iz-rcode${used ? ' used' : ''}"><div><small>${tr('CÓDIGO DE REGALO')}</small><b>${ROGUE_CODE.code}</b><span>${tr('Igno y Volt, uno de cada, una vez por cuenta')}</span></div>${used ? `<em>✓ ${tr('Canjeado')}</em>` : `<button class="btn" id="rgcode">${tr('Canjear')}</button>`}</div>`;
  }

  /** The reserved global name is the profile name on every device. */
  private claimName() {
    if (!this.save.onlineName) return;
    this.save.profile.name = this.save.onlineName;
    this.save.nameLocked = true;
  }

  /** First Google connection of a guest who already has progress: reserve the global name, then that progress goes up. */
  private welcomeOnline() {
    if (document.querySelector('.welcome-online')) return;
    const box = document.createElement('div');
    box.className = 'tut-modal welcome-online';
    box.innerHTML = `<div class="panel" style="max-width:520px"><h2>${tr('¡Bienvenido a InaZurvivors online!')}</h2>
      <p class="note">${tr('Es la primera vez que entras con esta cuenta de Google. Reserva tu nombre en todo el mundo: aparecerá en el ranking y es <b>permanente</b>. Después tu progreso de este navegador se guardará en la nube.')}</p>
      <div class="filters"><input id="wo-name" maxlength="${USERNAME_MAX}" autocomplete="off" spellcheck="false" value="${esc(this.save.profile.name)}"><span id="wo-check" class="pcheck"></span></div>
      <div class="tut-nav"><button class="btn small blue" id="wo-later">${tr('Ahora no')}</button><span class="spacer"></span><button class="btn" id="wo-ok">${tr('Reservar nombre y guardar en la nube')}</button></div></div>`;
    document.body.appendChild(box);
    const input = box.querySelector('#wo-name') as HTMLInputElement, out = box.querySelector('#wo-check') as HTMLElement, ok = box.querySelector('#wo-ok') as HTMLButtonElement;
    this.liveNameCheck(input, out, ok);
    box.querySelector('#wo-later')!.addEventListener('click', () => { box.remove(); this.toast(tr('Puedes reservar tu nombre cuando quieras en Perfil.'), 3500); });
    ok.addEventListener('click', () => {
      const v = validateUsername(input.value);
      if (!v.ok) { this.toast(v.reason); return; }
      ok.disabled = true;
      reserveUsername(v.name, String(this.save.profile.icon.id), this.save.crest)
        .then(async (n) => { this.save.onlineName = n; this.claimName(); storeSave(this.save); box.remove(); await this.linkCloud(); this.toast(tr('Nombre «{n}» reservado. Tu progreso ya está en la nube.', { n }), 4000); this.mainMenu(); })
        .catch((e: Error) => { ok.disabled = false; this.toast(/taken/.test(e.message) ? tr('Ese nombre ya está ocupado: prueba otro') : e.message, 3500); });
    });
  }

  /** Rules at once, global availability after a short pause; `button` is enabled only for a free, valid name. */
  private liveNameCheck(input: HTMLInputElement, out: HTMLElement, button?: HTMLButtonElement) {
    let timer = 0, seq = 0;
    const check = () => {
      const v = validateUsername(input.value);
      window.clearTimeout(timer);
      if (!v.ok) { out.className = 'pcheck bad'; out.textContent = v.reason; if (button) button.disabled = true; return; }
      out.className = 'pcheck'; out.textContent = tr('Comprobando…'); if (button) button.disabled = true;
      const mine = ++seq;
      timer = window.setTimeout(() => usernameAvailable(v.name).then((free) => {
        if (mine !== seq) return;
        out.className = `pcheck ${free ? 'ok' : 'bad'}`; out.textContent = free ? tr('Disponible') : tr('Ocupado'); if (button) button.disabled = !free;
      }).catch(() => { if (mine === seq) { out.className = 'pcheck'; out.textContent = tr('No se pudo comprobar ahora'); if (button) button.disabled = false; } }), 450);
    };
    input.addEventListener('input', check);
    check();
  }

  // ------------------------------------------------------------- helpers
  /** (2026-12-22, author: «un launcher del juego») the browser's install dialog: the game as an app with its own icon and window */
  private async installApp() {
    const ok = await promptInstall();
    if (ok) this.toast(tr('¡Instalado! Ya puedes abrir InaZurvivors desde su icono.'), 4000);
  }
  /** 3.8 (author): the Windows installer, in the launcher's red and black; a guest is told first that the launcher cannot
   *  read this browser's save */
  private pcModal() {
    document.querySelector('.pc-modal')?.remove();
    const guest = onlineConfigured() && !signedIn(), back = document.activeElement as HTMLElement | null;
    const box = document.createElement('div');
    box.className = 'tut-modal pc-modal';
    box.innerHTML = `<div class="pc-box" role="dialog" aria-modal="true" aria-labelledby="pc-h">
      <div class="pc-art"><img src="art/v38/banner.webp" alt=""><img class="pc-logo" src="art/logo/logo.png" alt=""><i class="pc-ball"></i></div>
      <button class="pc-x" id="pc-close" aria-label="${tr('Cerrar')}">✕</button>
      <h2 id="pc-h">${tr('InaZurvivors para PC')}</h2>
      <p>${guest ? tr('Juegas como invitado: tu progreso está solo en este navegador y en el PC empezarías de cero. Entra antes con Google y tendrás tu club en los dos sitios.') : tr('Un instalador de 2 MB: ábrelo, pulsa Instalar y entra con tu cuenta de Google. Él descarga el resto (111 MB).')}</p>
      <div class="pc-go">${guest ? `<button class="btn google-btn" id="pc-google"><span class="g-logo">G</span> ${tr('Entrar con Google')}</button>` : ''}<a class="pc-get${guest ? ' second' : ''}" id="pc-get" href="${PC_INSTALLER_URL}" rel="noopener">${guest ? tr('Descargar de todas formas') : tr('Descargar gratis')}</a></div>
      <small>${tr('Si Windows avisa de «editor desconocido», pulsa «Más información» y «Ejecutar de todas formas».')}</small></div>`;
    document.body.appendChild(box);
    const close = () => { box.remove(); back?.focus?.(); };
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    box.querySelector('#pc-close')!.addEventListener('click', close);
    box.querySelector('#pc-google')?.addEventListener('click', () => { void signInWithGoogle(); });
    (box.querySelector(guest ? '#pc-google' : '#pc-get') as HTMLElement).focus();
  }
  /** (2026-12-22) before an update reload (ui/appUpdate.ts) */
  saveNow() { storeSave(this.save); }
  private persist() { this.applySkins(); syncActiveSquad(this.save); storeSave(this.save); void this.pushCloud(); } // 1.76: the live team also refreshes its saved slot
  private owned(id: number) { return this.save.owned[String(id)]; }
  private unlockedRoster() { return this.m.roster.filter((p) => this.owned(p.id)); }
  private applyAudio() {
    setHaptics(this.save.settings.vibration !== false); // 2.3: applied with the rest of the settings
    setVolume(this.save.settings.muted ? 0 : this.save.settings.volume);
    setMusicVolume(this.save.settings.musicVolume, this.save.settings.muted);
  }
  private applyMotion() {
    document.body.classList.toggle('reduced-motion', this.save.settings.reducedMotion);
    document.documentElement.style.setProperty('--ui-scale', String(Math.round(this.save.settings.uiScale * autoUiScale() * 100) / 100));
    // 2.0 (author: «¿crees que es visible?» on a big monitor): the run HUD was laid out for 1366×768 and stayed that size
    // on big screens; on a computer it now grows with the window (up to 1.6×), so it always looks as designed
    const touch = window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;
    const hud = touch ? 1 : Math.max(1, Math.min(1.45, window.innerWidth / 1600, window.innerHeight / 900)); // (author: «redúcelo un poco»)
    document.documentElement.style.setProperty('--hud-scale', String(Math.round(hud * 100) / 100));
  }

  // ---- kit portraits: original head portrait + the ROM's portrait torso of the equipped kit, composed once and cached
  private portraitFrames: Frames | null = null;
  private kitShots = new Map<string, string>();
  private kitWaiting = new Set<string>();
  private imgCache = new Map<string, Promise<HTMLImageElement>>();
  private loadImg(src: string) {
    let p = this.imgCache.get(src);
    if (!p) {
      p = new Promise((ok, ko) => { const im = new Image(); im.onload = () => ok(im); im.onerror = ko; im.src = src; });
      this.imgCache.set(src, p);
    }
    return p;
  }
  /** Data URL of a player wearing the equipped kit, or null (no kit, no torso data, or still being drawn). */
  private kitPortrait(id: number): string | null {
    const kit = this.save.kit ? this.m.kits?.[this.save.kit] : undefined;
    const p = this.byId.get(id);
    if (this.skinArt(id)?.full) return null; // 3.9: a redesigned skin brings its own clothes
    if (!kit?.group || !p?.torso || !this.m.atlases.portraits) return null;
    const key = this.kitShotKey(this.save.kit, id);
    const hit = this.kitShots.get(key);
    if (hit !== undefined) return hit || null;
    // Fix 1.23: the torso kind of this kit's wearset (field / goalkeeper), when it isn't the plain 1 / 2
    const torso = kit.bustKinds ? { ...p.torso, kind: kit.bustKinds[p.torso.kind === 2 ? 1 : 0] } : p.torso;
    if (!this.kitWaiting.has(key)) { this.kitWaiting.add(key); void this.drawKitPortrait(key, id, kit.group, torso); }
    return null;
  }
  /** evento Inazuma Rogue: el retrato de un futbolista con la equipación `kitKey` (la de una escena), o null */
  private async kitMugOf(id: number, kitKey: string): Promise<string | null> {
    const key = `${kitKey}:${id}`;
    const hit = this.kitShots.get(key);
    if (hit !== undefined) return hit || null;
    const kit = this.m.kits?.[kitKey], p = this.byId.get(id);
    if (!kit?.group || !p?.torso || !this.m.atlases.portraits) return null;
    const torso = kit.bustKinds ? { ...p.torso, kind: kit.bustKinds[p.torso.kind === 2 ? 1 : 0] } : p.torso;
    await this.drawKitPortrait(key, id, kit.group, torso);
    return this.kitShots.get(key) || null;
  }
  /** 3.9: with a skin on, the bodyshot is another one */
  private kitShotKey(kit: string, id: number) { const on = this.wornBy(id); return `${kit}:${id}${on ? `~${on.id}` : ''}`; }
  private async drawKitPortrait(key: string, id: number, group: number, t: { kind: number; build: number; variant: number }) {
    try {
      if (!this.portraitFrames) this.portraitFrames = (await (await fetch(this.m.atlases.portraits!.json)).json()).frames as Frames;
      const al = this.aliusArt(id); // 3.0: an Alius wears the kit with his own head and his portrait's skin
      const sk = key.includes('~') ? this.skinArt(id) : null;
      const fr = al ? null : this.portraitFrames[String(id)];
      const have = new Set(this.m.kitBusts ?? []);
      const base = group * 1000000 + t.kind * 10000;
      const bust = [base + t.build * 100 + t.variant, base + t.build * 100, base].find((k) => have.has(k));
      if ((!fr && !al) || bust === undefined) { this.kitShots.set(key, ''); return; }
      const [torso, sheet] = await Promise.all([this.loadImg(this.m.kitBustFiles?.[bust] ?? `generated/kitbusts/${bust}.png`), this.loadImg(al ? al.head : sk ? sk.face : this.m.atlases.portraits!.images[fr!.sheet ?? 0])]);
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d')!;
      g.drawImage(torso, 0, 0);
      const arms = al?.skin ?? sk?.skin;
      if (arms) { const d = g.getImageData(0, 0, 64, 64); recolourTorsoSkin(d.data, 64, 64, arms); g.putImageData(d, 0, 0); }
      if (al) g.drawImage(sheet, al.offset?.[0] ?? 0, al.offset?.[1] ?? 0, 64, 64); else if (sk) g.drawImage(sheet, 0, 0, 64, 64); else g.drawImage(sheet, fr!.frame.x, fr!.frame.y, 64, 64, 0, 0, 64, 64);
      const url = c.toDataURL();
      this.kitShots.set(key, url);
      if (this.save.kit && key === this.kitShotKey(this.save.kit, id)) {
        document.querySelectorAll<HTMLElement>(`[data-kitmug="${id}"]`).forEach((el) => {
          el.style.backgroundImage = `url(${url})`;
          el.style.backgroundPosition = '0 0';
          el.style.backgroundSize = '100% 100%';
        });
      }
    } catch { this.kitShots.set(key, ''); }
  }

  /** Bodyshot of a player. With a kit equipped (Equipaciones), the torso is that kit's (falls back to Raimon while it draws). */
  /** 2.6: a Victory Road teaser face (its own file: the teaser footballers are not in the roster) */
  private vrMug(p: NonNullable<Manifest['vrTeaser']>[number], size = 64) {
    return `<span class="mug vr-mug" style="width:${size}px;height:${size}px;background-image:url(${p.mug})"></span>`;
  }
  private vrName(p: NonNullable<Manifest['vrTeaser']>[number]) { return p.id === 900509 ? tr('Mark Evans Adulto') : p.name; }
  /** 2.6 (author: «cuando entran les sale el banner en grande de victory road con los jugadores»): the Victory Road poster, on
   *  entry once per browser (it is the 2.6 launch intro) and from the menu slide and the locked machine in Fichajes */
  private vrTeaserPoster() {
    try { localStorage.setItem(`iz-launch-${PUBLIC_VERSION}`, '1'); } catch { /* private window: it may show again */ }
    const ps = this.m.vrTeaser ?? [];
    if (!ps.length || document.querySelector('.vrt')) return;
    const box = document.createElement('div');
    box.className = 'vrt';
    box.innerHTML = `<i class="vrt-rays"></i><i class="vrt-flash"></i><div class="vrt-main"><small class="vrt-kick">${tr('PRÓXIMAMENTE')}</small>
      <div class="vrt-logo"><b>VICTORY</b><b>ROAD</b></div><p class="vrt-text">${tr('Diez futbolistas nuevos de Victory Road llegan muy pronto con su propia máquina. Todavía no se pueden fichar: ¿a quién quieres primero?')}</p>
      <div class="vrt-grid">${ps.map((p, i) => `<div class="vrt-card r-${p.rarity}" title="${esc(this.vrName(p))}" style="--rc:${RARITY_COLOR[p.rarity]};--d:${600 + i * 90}ms"><i class="vrt-lock">${uiIcon('lock')}</i>${this.vrMug(p, 72)}
        <b>${esc(p.nickname)}</b><small><em>${esc(RARITY_LABEL[p.rarity])}</em> · ${esc(POS_LABEL[p.position] ?? p.position)}</small></div>`).join('')}</div>
      <p class="vrt-note">${tr('Todavía no se pueden fichar ni tirar: llegarán muy pronto con su propia máquina.')}</p>
      <div class="vrt-btns"><button class="btn big blue" data-vrnews>${tr('Ver la noticia')}</button><button class="btn big" data-vrgo>${tr('¡A jugar! ▶')}</button></div></div>
      <button class="vrt-skip" data-vrgo>${tr('Saltar')}</button>`;
    document.body.appendChild(box);
    window.setTimeout(() => sfx('boom'), 150);
    window.setTimeout(() => sfx('legend'), 900);
    let closed = false;
    const close = (news: boolean) => {
      if (closed) return; closed = true;
      document.removeEventListener('keydown', onKey);
      box.classList.add('out');
      window.setTimeout(() => { box.remove(); if (news) this.devlog(`version-${PUBLIC_VERSION}`); }, 420);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(false); };
    document.addEventListener('keydown', onKey);
    box.querySelectorAll('[data-vrgo]').forEach((b) => b.addEventListener('click', () => close(false)));
    box.querySelector('[data-vrnews]')!.addEventListener('click', () => close(true));
  }
  /** 3.0: the art of an Alius footballer (tools/alius_assets.py) or of the Alius coach by key; null for anyone else */
  private aliusArt(id: number) { const a = ALIUS_BY_ID.get(id); return a ? this.m.alius?.[a.key] ?? null : null; }
  mug(id: number, size = 64) {
    // evento Inazuma Rogue: los mugshots del autor (64 px)
    const rgc = ROGUE_BY_ID.get(id);
    if (rgc) return `<span class="mug rg-m" style="width:${size}px;height:${size}px;background-image:url(${rgc.art.mug});background-size:100% 100%;image-rendering:pixelated"></span>`;
    // 3.3: a footballer of the Modo Duelo only (Discord) has his own 64 px portrait, drawn pixelated like every .mug
    const only = DUEL_ONLY_ENTRIES.find((p) => p.id === id);
    if (only) return `<span class="mug" data-kitmug="${id}" style="width:${size}px;height:${size}px;background-image:url(${DISCORD_ART});background-size:100% 100%"></span>`;
    // 4.01: someone else's footballer with their skin on (never redrawn with the own kit, so no data-kitmug)
    const theirs = this.viewSkins ? this.skinArt(id) : null;
    if (theirs) return `<span class="mug" style="width:${size}px;height:${size}px;background-image:url(${theirs.mug});background-size:100% 100%"></span>`;
    const kitted = this.kitPortrait(id);
    if (kitted) return `<span class="mug" data-kitmug="${id}" style="width:${size}px;height:${size}px;background-image:url(${kitted});background-size:100% 100%"></span>`;
    // 3.0: an Alius has his own portrait file (64 px, drawn pixelated like every .mug); no mugshot sheet frame
    const al = this.aliusArt(id);
    if (al) return `<span class="mug al-mug" data-kitmug="${id}" style="width:${size}px;height:${size}px;background-image:url(${al.bust ?? al.head});background-size:100% 100%"></span>`;
    const sk = this.skinArt(id); // 3.9
    if (sk) return `<span class="mug" data-kitmug="${id}" style="width:${size}px;height:${size}px;background-image:url(${sk.mug});background-size:100% 100%"></span>`;
    return this.sheetMug(id, size);
  }
  /** the footballer's own bodyshot from the sheets: no kit, no skin */
  private sheetMug(id: number, size: number) {
    const entry = this.mugFrames[String(id)], f = entry?.frame;
    if (!f) return `<span class="mug" style="width:${size}px;height:${size}px"></span>`;
    const k = size / 64;
    const sheet = this.m.atlases.mugshots.images?.[entry.sheet ?? 0] ?? this.m.atlases.mugshots.image;
    const live = this.viewSkins && wornSkin(this.save, id) ? '' : ` data-kitmug="${id}"`; // the own skin must not land on someone else's
    return `<span class="mug"${live} style="width:${size}px;height:${size}px;background-image:url(${sheet});`
      + `background-position:-${f.x * k}px -${f.y * k}px;background-size:${(this.mugW[entry.sheet ?? 0] ?? 0) * k}px auto"></span>`;
  }
  icon(code: number, scale = 1) {
    const f = this.iconFrames[String(code)]?.frame;
    if (!f) return '<span class="icon"></span>';
    return `<span class="icon" style="width:${16 * scale}px;height:${16 * scale}px;background-image:url(${this.m.atlases.items.image});`
      + `background-position:-${f.x * scale}px -${f.y * scale}px;background-size:${this.iconW * scale}px auto"></span>`;
  }
  private profileIcon(size = 56, ic: { kind: 'emblem' | 'player' | 'coach'; id: number } | null = this.save.profile.icon) {
    if (ic?.kind === 'player' && this.byId.has(ic.id)) return `<span class="avatar" style="width:${size}px;height:${size}px">${this.mug(ic.id, size as 64)}</span>`;
    // machine coaches (Mi Equipo) have their own icon ids (profileUnlocks.machineCoachIcon)
    const mc = ic?.kind === 'coach' ? this.m.coaches?.find((c) => machineCoachIcon(c.id) === ic.id) : undefined;
    const list = ic?.kind === 'coach' ? this.m.profile?.coaches : this.m.profile?.emblems;
    const e = mc ?? (ic ? list?.find((x) => (ic.kind === 'coach' ? x.index : x.teamId) === ic.id) : undefined) ?? this.m.profile?.emblems?.[0];
    return `<span class="avatar" style="width:${size}px;height:${size}px">${e ? `<img src="${e.texture}" alt="">` : ''}</span>`;
  }

  /**
   * 1.76 (author): the player card of the Perfil screen, shared with the profile opened from the ranking so both look the
   * same. `fav` is the favourite-team block (the own one can still be chosen there); unknown numbers show «—».
   */
  private playerCard(v: { tag: string; name: string; icon: string; frame?: string | null; crest?: string | null; pennant?: string | null;
    wins: number; owned: number; heroes: number; fav: string; best: { id: number; mean: number; rarity: Rarity } | null; bestLabel: string;
    runs: number; kills: number; bestTimeSec: number; pulls: number | null; achv: number | null }) {
    const pn = v.pennant && PENNANT_BY_ID.has(v.pennant) ? v.pennant : null;
    const achvAll = MISSIONS.filter((d) => d.kind === 'logro').length;
    const tile = (icon: UiIconName, label: string, val: string | number, cls = '') => `<div class="pf-stat ${cls}"><span class="m4-ic">${uiIcon(icon)}</span><span><small>${label}</small><b>${val}</b></span></div>`;
    return `<div class="pf-card${pn ? ' has-pn' : ''}">${pennantRibbon(pn, false)}<i class="rw-rays"></i>
        <div class="pf-avatar">${this.framed(v.icon, v.frame, true)}${v.crest && this.emblemOf(v.crest) ? `<img class="pf-crest" src="${this.emblemOf(v.crest)}" alt="">` : ''}</div>
        <div class="pf-main"><small>${v.tag}</small><b class="pf-name">${esc(v.name)}</b>
          <div class="pf-tags"><span class="pf-tag">${uiIcon('trophy')}${v.wins} ${v.wins === 1 ? 'victoria' : 'victorias'}</span><span class="pf-tag">${uiIcon('cards')}${v.owned}/${this.m.roster.length}</span>${v.heroes ? `<span class="pf-tag hero">${tr('★ {heroes} HÉROE', { heroes: v.heroes })}</span>` : ''}</div>
          <div class="pf-fav">${v.fav}</div></div>
        ${pn ? `<div class="pf-flag" title="${esc(PENNANT_BY_ID.get(pn)!.name)}">${pennantEmblem(pn)}</div>` : ''}
        ${v.best ? `<div class="pf-best" style="--rc:${RARITY_COLOR[v.best.rarity]}"><small>${v.bestLabel}</small>${this.mug(v.best.id, 72)}<b>${esc(this.byId.get(v.best.id)?.name ?? '')}</b><span>${tr('Media {mean}', { mean: v.best.mean })}</span></div>` : ''}</div>
      <div class="pf-stats">${tile('pitch', tr('Partidas'), v.runs)}${tile('trophy', tr('Victorias'), v.wins, 'gold')}${tile('fire', tr('Eliminaciones'), v.kills.toLocaleString(locale()))}${tile('clock', tr('Mejor tiempo'), fmtTime(v.bestTimeSec))}
        ${tile('capsule', tr('Fichajes'), v.pulls ?? '—')}${tile('cards', tr('Colección'), `${v.owned}/${this.m.roster.length}`)}${tile('crown', tr('Logros'), v.achv === null ? '—' : `${v.achv}/${achvAll}`)}${tile('perks', 'Héroes', v.heroes)}</div>`;
  }
  /** Fix 1.3: the stats the game really uses (rarity band, ascension, HÉROE, training: training.ts); null without data. */
  private statsOf(p: RosterEntry): Record<string, number> | null {
    // 2.0: with his warrior spirit's percentage on the stat of its technique (keshin.ts)
    return p.stats ? withKeshinStats(playerStats(this.save, p, effectiveRarity(this.save, p), isHero(this.save, p.id)), keshinOf(p.id), keshinLevel(this.save, p.id)) : null;
  }
  private rar(p: RosterEntry) {
    if (isAliusId(p.id)) return this.aliusRar(p.id); // 3.0: ALIUS and his category
    const r = effectiveRarity(this.save, p);
    // 1.8: a Leyenda's Campeón level
    const ch = championOf(this.save, p.id);
    if (ch) return `<span class="rar heroe campeon c${ch}">${CHAMPION_LABEL[ch]}</span>`;
    // Fix 1.31: a HÉROE is shown as HÉROE (with its hero stars), not as the rarity it came from
    if (isHero(this.save, p.id)) { const hs = this.owned(p.id)?.heroStars ?? 0; return `<span class="rar heroe">${tr('HÉROE{x1}', { x1: hs ? ` ${'★'.repeat(hs)}` : '' })}</span>`; }
    return `<span class="rar ${r}">${RARITY_LABEL[r].toUpperCase()}</span>`;
  }
  /** Type icon (generic manual of its category) framed in the element colour, plus element and category chips. */
  private techBadge(t: Technique, scale = 3) {
    const e = t.element ?? '';
    return `<span class="lv-techicon" style="--ec:${ELEMENT_COLOR[e] ?? '#8a9bbd'}">${this.icon(ICON.manual[t.type], scale)}<span class="lv-elic">${elementIcon(t.element, 10 + scale * 4)}</span></span>`;
  }
  private techChips(t: Technique) {
    const e = t.element ?? tr('Sin elemento');
    return `<div class="tchips"><span class="tcat">${TYPE_LABEL[t.type]}</span><span class="elem" style="--ec:${ELEMENT_COLOR[e] ?? '#ccc'}">${elementIcon(t.element, 12)}${esc(e)}</span></div>`;
  }
  private elem(p: RosterEntry) {
    const e = String(p.element);
    return `<span class="elem" style="--ec:${ELEMENT_COLOR[e] ?? '#ccc'}">${elementIcon(e, 12)}${esc(e)}</span>`;
  }
  private show(html: string, cls = '') {
    // the Modo Duelo slid the menu away and paused it (duelNav.leaveMenu): with no duel screen left, it comes back
    if (!document.querySelector('.dh:not(.dn-out), .dt:not(.dn-out), .dbo:not(.dn-out), .dm')) {
      this.root.classList.remove('dn-hid');
      for (const a of this.root.getAnimations()) if (a.id === 'duel-under') a.cancel();
    }
    document.getElementById('notibar')?.remove(); // 1.88: the report notifications live on the menu only
    // refreshing the same screen must not replay entrances, lose the scroll or restart CSS animations
    const key = /<h2>(.*?)<\/h2>/.exec(html)?.[1] ?? cls;
    const same = key === this.screenKey;
    const top = same ? this.root.querySelector('.screen, .menu-root')?.scrollTop ?? 0 : 0;
    if (!same) document.querySelectorAll('.toast.screen-bound').forEach((t) => t.remove());
    if (!same) document.getElementById('zabel')?.remove(); // 2.3: Zabel's notice belongs to the screen that opened it (it stayed over the run on phones)
    if (!same) document.getElementById('gdtip')?.remove(); // 2.7: a screen's tip leaves with it
    this.screenKey = key;
    this.root.innerHTML = html.replace(/<img /g, '<img decoding="sync" ');
    // Fix 1.22: looping effects (card glows, sheens...) are anchored to the document clock, so a repaint (selecting a card
    // repaints the screen) continues them exactly where they were instead of restarting them
    for (const a of this.root.getAnimations({ subtree: true })) if (a.effect?.getTiming().iterations === Infinity) a.startTime = 0;
    this.root.className = `${cls}${same ? ' still' : ''}`;
    const first = this.root.firstElementChild;
    if (!same) first?.classList.add('enter');
    if (top && first) first.scrollTop = top;
    mountPreviews();
    if (!same) this.screenTip();
    // Fix 1.32 perf: a full-screen menu covers the game canvas: the game loop sleeps (it kept drawing the menu pitch and
    // its players 60 times a second under Mi Equipo, the collection, the shop...) and wakes on the main menu and runs
    const covered = !!this.root.querySelector(':scope > .screen');
    const loop = this.game.loop;
    if (covered && loop.running) loop.sleep();
    else if (!covered && !loop.running) loop.wake();
  }
  /** the duel's screens cover the whole game but live outside the menu's root: while any is open the game loop sleeps
   *  (the menu pitch kept drawing under the match at the screen's full rate; the author's Twitch broadcast froze) */
  private duelWatch?: MutationObserver;
  private duelSlept = false;
  private sleepUnderDuel() {
    const check = () => {
      const loop = this.game.loop;
      if (document.querySelector('.dh, .dm, .dt, .dbo, .dq, .dst, .dsc, .dsv, .dsd, .db-wrap, .l30, .ldu')) { if (loop.running) { loop.sleep(); this.duelSlept = true; } return; }
      if (this.duelSlept && !loop.running && !this.root.querySelector(':scope > .screen') && !this.game.scene.isActive('Arena')) loop.wake();
      this.duelSlept = false;
    };
    if (!this.duelWatch) { this.duelWatch = new MutationObserver(check); this.duelWatch.observe(document.body, { childList: true }); }
    queueMicrotask(check);
  }
  /** 2.7: the «?» of the titlebar explains its screen; the first visit explains it on its own (once per screen, until tipsOff) */
  private helpWired = false;
  private screenTip() {
    if (!this.helpWired) {
      this.helpWired = true;
      this.root.addEventListener('click', (e) => {
        if (!(e.target as HTMLElement).closest?.('[data-help]')) return;
        const g = guideFor(this.root.querySelector('.titlebar h2')?.textContent ?? '');
        if (g) showTip(g, false, () => undefined);
      });
    }
    const g = guideFor(this.root.querySelector('.titlebar h2')?.textContent ?? '');
    if (!g || !this.save.onboardingDone || this.save.tipsOff || (this.save.helpSeen ?? []).includes(g.id)) return;
    const key = this.screenKey;
    window.setTimeout(() => {
      if (this.screenKey !== key || document.querySelector('.gd-layer, #tut, .modal, .launch20, .eg-intro') || this.game.scene.isActive('Arena')) return;
      this.save.helpSeen = [...(this.save.helpSeen ?? []), g.id];
      this.persist();
      showTip(g, true, (off) => { if (off) { this.save.tipsOff = true; this.persist(); this.toast(tr('Consejos desactivados. Puedes volver a activarlos en «¿Cómo se juega?».'), 3500); } });
    }, 650);
  }
  /** 2.7: «¿Cómo se juega?»: the tutorial, the menu tour and the guide of every screen */
  private howToPlay() {
    guideHub({ tipsOn: !this.save.tipsOff, onTutorial: () => this.tutorial(), onTour: () => this.menuTour(),
      onTips: (on) => { this.save.tipsOff = !on; if (on) this.save.helpSeen = []; this.persist(); } });
  }
  /** 2.7: the spotlight tour of the main menu (it opens the menu first when called from elsewhere) */
  menuTour() {
    const run = () => runTour(menuTourSteps(), () => { this.save.menuTourSeen = true; this.persist(); document.querySelector('.m4-play')?.scrollIntoView({ block: 'nearest' }); });
    if (this.screenKey === 'menu-mode') { run(); return; }
    this.mainMenu();
    window.setTimeout(run, 450);
  }
  private on(sel: string, ev: string, fn: (e: Event, el: HTMLElement) => void, scope: ParentNode = this.root) {
    scope.querySelectorAll<HTMLElement>(sel).forEach((el) => el.addEventListener(ev, (e) => fn(e, el)));
  }
  /**
   * 1.88: a tap that always counts. Some Android Chrome never turned a tap on a banner or frame into a click
   * (BUG-954A1821: only the Banner de agradecimiento could be used), so a short touch without movement also fires it,
   * once (the click that may follow is ignored).
   */
  private onTap(sel: string, fn: (el: HTMLElement) => void, scope: ParentNode = this.root) {
    scope.querySelectorAll<HTMLElement>(sel).forEach((el) => {
      let at: { x: number; y: number; id: number } | null = null;
      // shared: the screen is redrawn on the tap, so the click that follows lands on the new copy of the button
      const fire = () => { if (performance.now() - this.tapAt < 600) return; this.tapAt = performance.now(); fn(el); };
      el.addEventListener('pointerdown', (e) => { at = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY, id: e.pointerId }; });
      el.addEventListener('pointerup', (e) => {
        const a = at; at = null;
        if (a && a.id === e.pointerId && Math.hypot(e.clientX - a.x, e.clientY - a.y) < 12) fire();
      });
      el.addEventListener('pointercancel', () => { at = null; });
      el.addEventListener('click', fire);
    });
  }
  /** Two-step purchase button: the first click arms it, the second confirms. */
  private armed(el: HTMLElement, fn: () => void) {
    if (el.dataset.armed) { fn(); return; }
    el.dataset.armed = '1';
    const label = el.innerHTML; // v1.4: buttons can hold icons and price chips
    el.textContent = tr('¿Confirmar?');
    el.classList.add('arm');
    window.setTimeout(() => {
      if (!el.isConnected) return;
      delete el.dataset.armed;
      el.innerHTML = label ?? '';
      el.classList.remove('arm');
    }, 2500);
  }
  private toast(text: string, ms = 2600) {
    document.querySelectorAll('.toast').forEach((o) => o.remove()); // Fix 1.31: a new notice replaces the old one instead of piling up
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = text;
    document.body.appendChild(t);
    window.setTimeout(() => t.remove(), ms);
  }
  /** Small centred card listing what was just earned; closes itself. */
  private rewardSummary(title: string, lines: string[]) {
    document.getElementById('rsum')?.remove();
    const box = document.createElement('div');
    box.id = 'rsum';
    box.className = 'reward-summary';
    box.innerHTML = `<b>${esc(title)}</b>${lines.map((l) => `<span>${esc(l)}</span>`).join('')}`;
    box.addEventListener('click', () => box.remove());
    document.body.appendChild(box);
    window.setTimeout(() => box.remove(), 3200);
  }
  private emblemOf(team: string) { const n = teamNames(team); return this.m.profile?.emblems?.find((e) => n.includes(e.name))?.texture ?? ''; }
  /** v1.4: the technique a footballer starts each run with: the one chosen (loadout) or his first active one. */
  private startOf(p: RosterEntry) {
    const c = this.save.loadout[String(p.id)];
    return c !== undefined && this.canStartWith(p, c) ? c : startingTech(p);
  }
  /** talents are passive; techniques that only appear later in a run (or only in the shop) must be bought first */
  private canStartWith(p: RosterEntry, i: number) {
    return canStartWith(p, i, this.save.shop.techUnlocks[String(p.id)] ?? []);
  }
  /** Fix 1.53: choices saved before the lock rule fall back to the default technique in a run */
  private validLoadout() {
    return Object.fromEntries(Object.entries(this.save.loadout).filter(([id, i]) => { const p = this.byId.get(Number(id)); return !!p && this.canStartWith(p, i); }));
  }
  private setStart(key: string) {
    const [id, i] = key.split(':').map(Number);
    const p = this.byId.get(id);
    if (!p || !this.canStartWith(p, i)) { sfx('error'); return; }
    this.save.loadout[String(id)] = i;
    this.persist();
    sfx('click');
    this.toast(tr('{pName} empezará con {x1}', { pName: p.name, x1: p.techniques[i].name }), 1800);
  }
  private titlebar(title: string, back?: string) {
    return `<div class="titlebar">${back ? `<button class="tb-back" data-back><span>‹</span>${esc(tr(back))}</button>` : ''}
      <h2>${esc(tr(title))}</h2>${guideFor(tr(title)) ? `<button class="tb-help" data-help title="${tr('¿Para qué sirve?')}" aria-label="${tr('¿Para qué sirve?')}">?</button>` : ''}<span class="spacer"></span><span class="tb-wallet"><span class="tokens" title="${tr('Fichas de Fichaje')}">${this.save.tokens}</span><span class="coins" title="${tr('Monedas')}">${this.save.coins}</span></span></div>`;
  }
  private techHtml(t: Technique) {
    return `<div class="tech">${this.icon(ICON.manual[t.type], 2)}<div><div class="tn">${esc(tTech(t.name))}</div>
      <div class="td">${t.type === 'talento' ? `Talento pasivo · ${esc(talentText(t.id, 1) || tr('sin efecto'))}` : `${TYPE_LABEL[t.type]} · ${esc(t.element ? tEl(t.element) : '—')} · poder ${t.power}`}</div><div class="td">${esc(t.description)}</div></div></div>`;
  }
  /** Player card: bodyshot (torso + head portrait) first, animated minisprite as a corner detail. */
  private pcard(p: RosterEntry, opts: { locked?: boolean; sel?: boolean; badge?: string; captain?: boolean; anim?: number; big?: boolean } = {}) {
    /**
     * Fix 1.32: the card, redrawn as a collectible card of InaZurvivors. A frame of its own per rarity (shape, corners,
     * ornaments and metal), the portrait over the colour of its element with the club crest as a watermark, the mean in a
     * medallion, the name on a ribbon, the stats as small bars, and effects layered by rarity (sweep, foil, sparkles,
     * fire). Everything is inner elements: the old pseudo-element effects stay off this card.
     */
    const o = this.owned(p.id);
    const locked = !!opts.locked;
    const er = locked ? p.rarity : effectiveRarity(this.save, p);
    const hero = !locked && isHero(this.save, p.id);
    const starSvg = (cls: string) => starIcon(cls);
    // 1.84: the 3 extra stars of a HÉROE (crimson) or a Campeón (prismatic)
    const xs = !locked && o && hasExtraStars(this.save, p) ? extraStarsOf(this.save, p.id) : -1;
    // 1.88: the coin extra stars (violet) and, apart, the HÉROE hero stars (crimson, paid with duplicates) as before
    const extra = xs > 0 ? `<span class="hero-stars champ" title="${tr('{xs} de {EXTRA_STARS_MAX} estrellas extra', { xs, EXTRA_STARS_MAX })}">${Array.from({ length: xs }, () => starSvg('hst on')).join('')}</span>` : '';
    const hsN = hero ? Math.min(HERO_STARS_MAX, o?.heroStars ?? 0) : 0;
    const heroStars = extra + (hero ? `<span class="hero-stars" title="${tr('{hsN} de {HERO_STARS_MAX} estrellas de héroe', { hsN, HERO_STARS_MAX })}">${Array.from({ length: HERO_STARS_MAX }, (_, i) => starSvg(`hst${i < hsN ? ' on' : ''}`)).join('')}</span>` : '');
    const stars = !locked && o ? `<div class="stars" title="${tr('{stars} de {MAX_STARS} estrellas', { stars: o.stars, MAX_STARS })}">${Array.from({ length: MAX_STARS }, (_, i) => starSvg(`st${i < o.stars ? ' on' : ''}`)).join('')}${heroStars}</div>` : '<div class="stars"></div>';
    const spare = !locked && o ? sparesOf(this.save, p.id) : 0, step = !locked && o ? nextStep(this.save, p) : null;
    const canAsc = !!step && spare >= step.cost;
    const dup = canAsc ? `<span class="card-dup can-asc" title="${tr('¡Puedes ascender! ({spare} duplicados)', { spare })}">${this.uiPiece('chevron', 'up') || '▲'} ${spare}</span>`
      : spare ? `<span class="card-dup" title="${tr('Duplicados sin usar{x1}', { x1: step ? ` (${step.step === 'heroe' ? tr('HÉROE') : step.step === 'estrella' ? tr('estrella de héroe') : step.step === 'campeon' ? CHAMPION_LABEL[championOf(this.save, p.id) + 1] : 'ascenso'}: ${step.cost})` : '' })}">+${spare}${step ? ` <i>${spare}/${step.cost}</i>` : ''}</span>` : '<span></span>';
    const top = `${opts.badge ? `<span class="badge">${esc(opts.badge)}</span>` : ''}${opts.captain ? '<span class="captain-badge">C</span>' : ''}`;
    const st = !locked && p.stats ? this.statsOf(p) : null;
    const e = String(p.element ?? '');
    const crest = p.teams[0] ? this.emblemOf(p.teams[0]) : ''; // special footballers have no team
    const statKeys = ['kick', 'control', 'guard', 'body', 'speed', 'guts'] as const;
    const bars = st ? `<div class="cc-stats">${statKeys.map((k) => `<span><small>${STAT_SHORT[k]}</small><i style="--v:${st[k]}%"></i><b>${st[k]}</b></span>`).join('')}</div>` : '<div class="cc-stats empty"></div>';
    const tier = hero ? 'heroe' : er;
    const champ = !locked && o ? championOf(this.save, p.id) : 0; // 1.84: Campeón, Campeón+ and Campeón++ look different
    const al = ALIUS_BY_ID.get(p.id); // 3.0: an Alius gets a card of his own (styleAlius.css .pcard.alius)
    if (al) {
      const at = aliusTier(this.save, al.key), nx = !locked ? tierCost(p.baseRarity ?? 'leyenda', at) : null, can = nx !== null && originalSpares(this.save, al.base!) >= nx;
      return `<div class="pcard cc alius al-t${at}${locked ? ' locked' : ''}${opts.sel ? ' sel' : ''}${opts.big ? ' big' : ''}" data-id="${p.id}" style="--rc:${RARITY_COLOR.alius};--ec:${ELEMENT_COLOR[e] ?? '#8a9bbd'}">
      ${top ? `<div class="pc-top">${top}</div>` : ''}
      <div class="cc-frame al-frame"><i class="al-fr-runes"></i><i class="al-fr-corner tl"></i><i class="al-fr-corner tr"></i><i class="al-fr-corner bl"></i><i class="al-fr-corner br"></i>
        <div class="cc-face">
          <div class="cc-art${locked ? ' dark' : ''}"><span class="al-pc-stone">${this.stoneIcon(28)}</span><i class="al-pc-mist"></i>
            ${this.mug(p.id, opts.big ? 152 : 112)}${locked ? `<span class="qmark">?</span><span class="lock-tag">${tr('Altar Alius')}</span>` : opts.big || opts.anim !== undefined ? `<span class="minisprite">${charCanvas(p.id, 2, opts.anim ?? 4)}</span>` : ''}
            <div class="cc-gem" title="${esc(e)}">${locked ? '' : elementIcon(e, 16)}</div>
            ${st ? `<div class="cc-ovr al-ovr"><b>${statMean(st)}</b><small>${POS_LABEL[p.position] ?? p.position}</small></div>` : `<div class="cc-ovr pos"><small>${POS_LABEL[p.position] ?? p.position}</small></div>`}
            <div class="cc-name al-name"><span>${esc(p.name.replace(/ Alius$/, ''))}</span></div></div>
          <div class="al-title">${esc(al.title)}</div>
          <div class="cc-rar al-rarrow">${this.aliusRar(p.id)}${locked ? '' : this.tierGems(at, 'mini')}${can ? `<span class="card-dup can-asc al-can" title="${tr('¡Puede subir de categoría!')}">▲</span>` : ''}</div>
          <div class="al-pc-pass"><i>◆</i><span>${esc(ALIUS_PASSIVES[al.passive].name)}</span></div>
          ${bars}
        </div>
        <i class="al-pc-sheen"></i><i class="pc-glare"></i>
      </div></div>`;
    }
    return `<div class="pcard cc${collabClass(p.id)} t-${tier} r-${er}${champ ? ` champ champ-${champ}` : ''}${locked ? ' locked' : ''}${opts.sel ? ' sel' : ''}${opts.big ? ' big' : ''}${hero ? ' hero' : ''}" data-id="${p.id}" style="--rc:${RARITY_COLOR[er]};--ec:${ELEMENT_COLOR[e] ?? '#8a9bbd'}">
      ${top ? `<div class="pc-top">${top}</div>` : ''}
      <div class="cc-frame"><i class="cc-bevel"></i><i class="cc-crown"></i><i class="cc-orn tl"></i><i class="cc-orn tr"></i><i class="cc-orn bl"></i><i class="cc-orn br"></i>
        <div class="cc-face">
          <div class="cc-art${locked ? ' dark' : ''}">${crest ? `<img class="cc-crest" src="${crest}" alt="">` : ''}<i class="cc-rays"></i>
            ${this.mug(p.id, opts.big ? 152 : 112)}${locked ? '<span class="qmark">?</span><span class="lock-tag">Bloqueado</span>' : opts.big || opts.anim !== undefined ? `<span class="minisprite">${charCanvas(p.id, 2, opts.anim ?? 4)}</span>` : ''}
            <div class="cc-gem" title="${esc(e)}">${locked ? '' : elementIcon(e, 16)}</div>${this.egBadge(p.id, 'cc-eg')}
            ${st ? `<div class="cc-ovr" title="${tr('Media de estadísticas')}"><b>${statMean(st)}</b><small>${POS_LABEL[p.position] ?? p.position}</small></div>` : `<div class="cc-ovr pos"><small>${POS_LABEL[p.position] ?? p.position}</small></div>`}
            <div class="cc-name"><span>${locked ? '???' : esc(p.name)}</span></div></div>
          <div class="cc-rar">${locked ? `<span class="rar ${er}">${RARITY_LABEL[er].toUpperCase()}</span>` : this.rar(p)}</div>
          ${bars}
          <div class="pc-foot">${dup}${stars}${opts.sel ? '<span class="card-check">✔</span>' : '<span></span>'}</div>
        </div>
        <i class="cc-sweep"></i><i class="cc-foil"></i><i class="cc-sparks"></i>${collabLayers(p.id)}<i class="pc-glare"></i>
      </div></div>`;
  }

  // ------------------------------------------------------------- intro cinematic
  /** `short`: only the animated logo (every visit after the first). */
  private intro(short = false): Promise<void> {
    this.stopScenes();
    setMusicContext('menu');
    const cast = [...this.m.roster].sort((a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity)).slice(0, 5);
    return new Promise((resolve) => {
      // its own screen key: with an empty key show() took it for a repeat of the empty start screen and froze its animations
      this.show(`<div class="cine cine4">${this.cineStage()}<div class="cine-shot" id="shot"></div><i class="cine-bar top"></i><i class="cine-bar bot"></i><button class="btn small blue cine-skip" id="skip">${tr('Saltar ▶▶')}</button></div>`, 'intro');
      let i = 0, timer = 0, done = false;
      const finish = () => {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        this.save.introSeen = true;
        this.persist();
        resolve();
      };
      const play = () => {
        const shot = (short ? INTRO.filter((s) => s.kind === 'logo') : INTRO)[i++];
        const box = document.getElementById('shot');
        if (!shot || !box) { finish(); return; }
        // v1.4: the words come in one by one; the last one of each sentence lands in yellow
        const words = (t: string, d0 = 0) => t.split(' ').map((w, k, a) => `<span class="cw${k === a.length - 1 ? ' hi' : ''}" style="--d:${d0 + k * 70}ms">${esc(w)}</span>`).join(' ');
        if (shot.kind === 'text') box.innerHTML = `<i class="cine-slash"></i><p class="cine-text">${words(shot.text)}</p>`;
        else if (shot.kind === 'cast') box.innerHTML = `<div class="cine-cast">${cast.map((p, k) => `<span class="cc4" style="--rc:${RARITY_COLOR[p.rarity]};--k:${k}"><i class="cc4-flash"></i>${this.mug(p.id, 128)}<b>${esc(p.name)}</b></span>`).join('')}</div><p class="cine-text">${words(shot.text, 900)}</p>`;
        else if (shot.kind === 'video') box.innerHTML = `<video src="${shot.src}" autoplay muted></video>`;
        else { // own animated title: lightning strikes, the logo slams in, the four elements orbit, balls fly past
          const bolts = Array.from({ length: 5 }, (_, k) => `<svg class="ib-bolt" style="--x:${10 + k * 20}%;--d:${k * 0.12}s" viewBox="0 0 60 100"><polygon points="38,0 6,56 26,56 16,100 56,38 34,38"/></svg>`).join('');
          const orbs = ['Fuego', 'Aire', 'Bosque', 'Montaña'].map((e, k) => `<span class="ib-orb" style="--k:${k}">${elementIcon(e, 40)}</span>`).join('');
          const balls = Array.from({ length: 6 }, (_, k) => `<i class="ib-ball" style="--y:${15 + k * 13}%;--d:${0.4 + k * 0.18}s">⚽</i>`).join('');
          const sparks = Array.from({ length: 18 }, (_, k) => `<i class="ib-spark" style="--a:${k * 20}deg;--r:${120 + (k % 3) * 60}px;--d:${0.95 + (k % 4) * 0.03}s"></i>`).join('');
          box.innerHTML = `<div class="intro-burst">${bolts}${balls}<div class="ib-orbit">${orbs}</div><i class="ib-flash"></i><i class="ib-ring"></i><i class="ib-ring r2"></i>${sparks}
            <div class="logo cine-logo ib-logo4 lg-host">${this.artLogo(true)}<div class="sub">${words(tr('ROGUELITE DE FÚTBOL · FANGAME'), 1300)}</div><span class="ver-badge ib-ver">${esc(VERSION_LABEL)}</span></div>${this.versionStamp()}</div>`;
          if (!this.save.settings.reducedMotion) window.setTimeout(() => { sfx('boom'); if (this.save.settings.shake <= 0) return; document.querySelector('.cine4')?.classList.add('shake'); window.setTimeout(() => document.querySelector('.cine4')?.classList.remove('shake'), 420); }, 950);
          if (!this.save.settings.reducedMotion) sfx('legend');
        }
        box.classList.remove('in');
        void box.offsetWidth;
        box.classList.add('in');
        timer = window.setTimeout(play, this.save.settings.reducedMotion ? Math.min(shot.ms, 1500) : shot.ms);
      };
      document.getElementById('skip')!.addEventListener('click', finish);
      play();
    });
  }

  // ------------------------------------------------------------- profile creation (once per profile)
  private createProfile(step = 1, draft = { name: this.save.profile.name, emblem: this.save.profile.icon.id, team: '' }) {
    this.stopScenes();
    setMusicContext('menu');
    // story teams only, those with both crest and kit first; a team without kit art is labelled, not offered as complete
    const mainTeams = new Set(this.m.mainTeams ?? []);
    const teams = eligibleTeams(this.m.roster).filter((t) => mainTeams.has(t) && !!this.emblemOf(t));
    const fullKit = (t: string) => !!this.m.kits?.[t];
    const emblems = (this.m.profile?.emblems ?? []).filter((e, i, a) => e.name !== '???' && a.findIndex((x) => x.name === e.name) === i).slice(0, 36);
    const steps = [tr('Nombre'), tr('Avatar'), tr('Equipo favorito'), tr('Confirmar')];
    const dots = step === 0 ? '' : steps.map((t, i) => `<span class="${i + 1 === step ? 'on' : i + 1 < step ? 'done' : ''}">${i + 1}. ${t}</span>`).join('');
    let body = '';
    const nameOk = validateUsername(draft.name).ok;
    const fixedName = this.save.onlineName; // a Google account that already reserved its name keeps it
    if (fixedName) draft.name = fixedName;
    if (step === 0) {
      body = `<h3>${tr('¡Bienvenido, entrenador!')}</h3>
        <p>${tr('Entra con Google para reservar tu nombre en todo el mundo, aparecer en el ranking mundial y guardar tu progreso en la nube. Si ya jugaste en otro dispositivo, recuperas tu club.')}</p>
        <p class="wiz-next"><button class="btn big google-btn" id="google"><span class="g-logo">G</span> ${tr('Continuar con Google')}</button></p>
        <p class="wiz-next"><button class="btn blue" id="guest">${tr('Jugar como invitado')}</button></p>
        <p class="note">${tr('Como invitado tu progreso se guarda solo en este navegador; puedes entrar con Google más tarde desde Perfil sin perderlo.')}
          <a href="privacidad.html" target="_blank" rel="noopener">${tr('Privacidad y condiciones')}</a></p>`;
    } else if (step === 1 && fixedName) {
      body = `<h3>${tr('¡Hola de nuevo! Tu nombre global ya está reservado')}</h3>
        <div class="name-field"><b class="fixed-name">${esc(fixedName)}</b></div>
        <p class="note">${tr('Es permanente y es el que aparece en el ranking.')}</p>
        <p class="wiz-next"><button class="btn big" id="next">${tr('Siguiente ▶')}</button></p>`;
    } else if (step === 1) {
      body = `<h3>${tr('¡Bienvenido, entrenador! ¿Cómo se llama el capitán de este club?')}</h3>
        <div class="name-field"><input id="pname" maxlength="${USERNAME_MAX}" autocomplete="off" spellcheck="false" value="${esc(draft.name)}" placeholder="${tr('Tu nombre de usuario')}"><span id="pcheck" class="pcheck"></span></div>
        <p class="note">${tr('{x1} <b>{x2}</b>: no se podrá cambiar después. {x3}', { x1: tr('3-20 caracteres: letras sin tildes, números y _.'), x2: tr('El nombre es permanente'), x3: !onlineConfigured() ? tr('Ranking online sin conectar: el nombre es solo de este navegador.') : signedIn() ? tr('Se reserva en todo el mundo para tu cuenta de Google al crear el perfil.') : tr('Como invitado es solo de este navegador; al entrar con Google se reserva en todo el mundo si está libre.') })}</p>
        <p class="wiz-next"><button class="btn big" id="next" ${nameOk ? '' : 'disabled'}>${tr('Siguiente ▶')}</button></p>`;
    } else if (step === 2) {
      body = `<h3>${tr('Elige el escudo de tu avatar')}</h3>
        <div class="crest-pick">${emblems.map((e) => `<button class="crest-btn${e.teamId === draft.emblem ? ' on' : ''}" data-e="${e.teamId}" title="${esc(e.name)}"><img src="${e.texture}" alt=""><small>${esc(e.name)}</small></button>`).join('')}</div>
        <p class="wiz-next"><button class="btn blue" id="prev">${tr('◀ Atrás')}</button> <button class="btn big" id="next">${tr('Siguiente ▶')}</button></p>`;
    } else if (step === 3) {
      body = `<h3>${tr('¿Cuál es tu equipo favorito?')}</h3><p class="note">${tr('Empiezas con su escudo y, si está disponible, su equipación ya puesta. Uno de tus 5 primeros fichajes será de este equipo, con rareza Épica o superior.')}</p>
        <div class="team-picks">${SAGAS.map((sg) => { const list = teams.filter((t) => sagaOf(t) === sg); return list.length ? `<h4>${tr(sg)}</h4><div class="team-grid">${list.map((t) => `<button class="team-card${t === draft.team ? ' on' : ''}" data-t="${esc(t)}">${this.emblemOf(t) ? `<img src="${this.emblemOf(t)}" alt="">` : '<span class="noemblem">⚽</span>'}<span>${esc(teamLabel(t))}</span><small class="fav-tag ${fullKit(t) ? 'full' : ''}">${fullKit(t) ? tr('Escudo y equipación') : tr('Solo escudo')}</small></button>`).join('')}</div>` : ''; }).join('')}</div>
        <p class="wiz-next"><button class="btn blue" id="prev">${tr('◀ Atrás')}</button> <button class="btn big" id="next" ${draft.team ? '' : 'disabled'}>${tr('Siguiente ▶')}</button></p>`;
    } else {
      const em = this.m.profile?.emblems.find((e) => e.teamId === draft.emblem);
      body = `<h3>${tr('Confirma tu club')}</h3>
        <div class="club-card">${em ? `<img src="${em.texture}" alt="">` : ''}<div><b>${esc(draft.name)}</b><small>${tr('Entrenador · nombre permanente')}</small>
          <span>${tr('Equipo favorito: {x1}{x2}', { x1: this.emblemOf(draft.team) ? `<img class="mini-crest" src="${this.emblemOf(draft.team)}" alt="">` : '', x2: esc(teamLabel(draft.team)) })}</span></div></div>
        <p>${tr('{x1} La máquina te dará <b>{x2}</b>, y al menos uno será de {x3} con rareza Épica o superior. Este regalo solo ocurre una vez.', { x1: this.m.kits?.[draft.team] ? tr('Empiezas con la equipación y el escudo de {x1}.', { x1: esc(teamLabel(draft.team)) }) : tr('Empiezas con el escudo de {x1}; este equipo aún no tiene equipación de combate disponible.', { x1: esc(teamLabel(draft.team)) }), x2: tr('5 futbolistas distintos'), x3: esc(teamLabel(draft.team)) })}</p>
        <p class="wiz-next"><button class="btn blue" id="prev">${tr('◀ Atrás')}</button> <button class="btn big" id="go">${tr('Crear perfil y abrir mis 5 cápsulas ▶')}</button></p>`;
    }
    this.show(`<div class="screen center"><div class="logo lg-host">${this.artLogo()}<div class="sub">${tr('ROGUELITE DE FÚTBOL · FANGAME')}</div></div>
      <div class="panel welcome"><div class="wiz-steps">${dots}</div>${body}</div></div>`);
    const keepName = () => { const n = (document.getElementById('pname') as HTMLInputElement | null)?.value.trim(); if (n) draft.name = n; };
    this.on('[data-e]', 'click', (_e, el) => {
      draft.emblem = Number(el.dataset.e);
      this.root.querySelectorAll('.crest-btn').forEach((b) => b.classList.toggle('on', b === el));
      sfx('powerup');
    });
    document.getElementById('google')?.addEventListener('click', () => { void signInWithGoogle(); });
    document.getElementById('guest')?.addEventListener('click', () => this.createProfile(1, draft));
    this.on('[data-t]', 'click', (_e, el) => { const top = this.root.querySelector('.team-picks')?.scrollTop ?? 0; draft.team = el.dataset.t!; this.createProfile(3, draft); this.root.querySelector('.team-picks')!.scrollTop = top; });
    // live name check: rules at once; global availability (only when the online service exists) after a short pause
    const input = document.getElementById('pname') as HTMLInputElement | null;
    if (input) {
      let timer = 0, seq = 0;
      const check = () => {
        const v = validateUsername(input.value);
        const out = document.getElementById('pcheck')!, next = document.getElementById('next') as HTMLButtonElement;
        draft.name = input.value.trim();
        window.clearTimeout(timer);
        if (!v.ok) { out.className = 'pcheck bad'; out.textContent = v.reason; next.disabled = true; return; }
        if (!onlineConfigured()) { out.className = 'pcheck ok'; out.textContent = tr('Válido'); next.disabled = false; return; }
        out.className = 'pcheck'; out.textContent = tr('Comprobando…'); next.disabled = true;
        const mine = ++seq;
        timer = window.setTimeout(() => {
          usernameAvailable(v.name).then((free) => {
            if (mine !== seq) return;
            out.className = `pcheck ${free ? 'ok' : 'bad'}`; out.textContent = free ? tr('Disponible') : tr('Ocupado'); next.disabled = !free;
          }).catch(() => { if (mine === seq) { out.className = 'pcheck'; out.textContent = tr('No se pudo comprobar ahora'); next.disabled = false; } });
        }, 450);
      };
      input.addEventListener('input', check);
      check();
    }
    document.getElementById('next')?.addEventListener('click', () => { keepName(); this.createProfile(step + 1, draft); });
    document.getElementById('prev')?.addEventListener('click', () => this.createProfile(step - 1, draft));
    document.getElementById('go')?.addEventListener('click', async (e) => {
      if (this.save.onboardingDone) return;
      const btn = e.currentTarget as HTMLButtonElement;
      btn.disabled = true;
      // first Google connection: the name is reserved now; if someone took it meanwhile, back to step 1
      if (onlineConfigured() && signedIn() && !this.save.onlineName) {
        try { this.save.onlineName = await reserveUsername(draft.name.trim(), String(draft.emblem), ''); } catch (err) {
          const m = (err as Error).message;
          this.toast(/taken/.test(m) ? tr('Alguien acaba de reservar ese nombre: elige otro') : m, 4000);
          if (/taken|invalid_username/.test(m)) this.createProfile(1, draft); else btn.disabled = false;
          return;
        }
      }
      this.save.profile.name = validateUsername(draft.name).ok ? draft.name.trim() : 'Entrenador';
      this.save.nameLocked = true; // permanent from here on
      this.save.profile.icon = { kind: 'emblem', id: draft.emblem };
      // the crest picked as the first avatar is the player's from the start (so it stays valid after a reload)
      const picked = this.m.profile?.emblems.find((e) => e.teamId === draft.emblem);
      const pickedTeam = picked ? [...new Set(this.m.roster.flatMap((p) => p.teams))].find((t) => teamNames(t).includes(picked.name)) : undefined;
      if (pickedTeam) (this.save.teamRewards[pickedTeam] ??= {}).crest = true;
      this.save.favoriteTeam = draft.team;
      grantFavorite(this.save, draft.team, !!this.m.kits?.[draft.team]);
      setPreviewKit(this.m.kits?.[this.save.kit] ?? null);
      const got = onboardingPull(this.m.roster, this.save, Math.random, draft.team);
      this.save.captainId = got[0]?.id ?? null;
      this.captainId = this.save.captainId;
      this.persist();
      if (onlineConfigured() && signedIn() && this.save.onlineName) void this.linkCloud(); // the new club goes up to the cloud
      await this.capsuleShow(got.map((p) => ({ player: p, isNew: true, stars: 0, refund: 0 })), tr('Tus primeros fichajes'));
      this.onboardingSummary(got);
    });
  }

  private onboardingSummary(got: RosterEntry[]) {
    this.show(`<div class="screen">${this.titlebar(tr('¡Tu equipo inicial!'))}
      <div class="panel" style="margin-bottom:12px"><p>${tr('Estos {gotLength} futbolistas ya forman parte de tu colección. En cada partida empiezas con tu capitán y fichas compañeros al subir de nivel (máximo {MAX_TEAM}). Consigue más en la máquina de fichajes.', { gotLength: got.length, MAX_TEAM })}</p></div>
      <div class="grid">${got.map((p, i) => this.pcard(p, { captain: i === 0, anim: 12, big: true })).join('')}</div>
      <p style="text-align:center;margin-top:16px"><button class="btn big" id="menu">${tr('Ir al menú ▶')}</button></p></div>`);
    document.getElementById('menu')!.addEventListener('click', () => this.mainMenu());
  }

  // ------------------------------------------------------------- main menu
  private stopScenes() {
    if (this.game.scene.isActive('Menu') || this.game.scene.isPaused('Menu')) this.game.scene.stop('Menu');
    if (this.game.scene.isActive('Arena') || this.game.scene.isPaused('Arena')) this.game.scene.stop('Arena');
    if (this.game.scene.isActive('Lobby') || this.game.scene.isPaused('Lobby')) this.game.scene.stop('Lobby');
    if (this.game.scene.isActive('Replay') || this.game.scene.isPaused('Replay')) this.game.scene.stop('Replay');
  }

  /** 3.9: every footballer with a skin on takes its field head, arms and portrait; the usual ones are kept to go back */
  private skinBase = new Map<number, { head: RosterEntry['head']; skin: RosterEntry['skin']; full?: boolean }>();
  private applySkins() {
    for (const id of new Set(SKINS.map((s) => s.player))) {
      const p = this.byId.get(id);
      if (!p) continue;
      let base = this.skinBase.get(id);
      if (!base) { this.skinBase.set(id, base = { head: p.head, skin: p.skin, full: p.fullBody }); setLook(`normal:${id}`, { head: p.head.texture, skin: p.skin, cell: p.head }); for (const s of skinsOf(id)) { const a = this.m.skins?.[s.id]; if (a) setLook(s.id, a); } }
      const on = wornSkin(this.save, id), art = on ? this.m.skins?.[on.id] : null;
      p.head = art ? lookHead(base.head, art) : base.head;
      p.fullBody = art?.full || base.full;
      p.skin = art?.skin ?? base.skin;
      setHeadSkin(id, art ? on!.id : null);
    }
  }
  /** 3.9 (author: «animar algunos en el modo Mi Equipo»): the portrait, moving if the skin on has its strip of 12 frames */
  private liveMug(id: number, size: number) { const a = this.skinArt(id)?.anim; return a ? skinLive(a, size, id) : this.mug(id, size); }
  /** 4.01: while someone else's footballers are being drawn, the skins THEY wear (null = one's own) */
  private viewSkins: Record<string, string> | null = null;
  private skinCache = new Map<string, Record<string, string>>();
  private wornBy(id: number) { return this.viewSkins ? skinIn(this.viewSkins, id) : wornSkin(this.save, id); }
  /** draws with the skins of `name`; one's own name keeps the own ones */
  private asPlayer<T>(name: string, draw: () => T): T {
    const before = this.viewSkins, own = (this.save.onlineName ?? this.save.profile.name).toLowerCase() === name.toLowerCase();
    this.viewSkins = own ? null : this.skinCache.get(name.toLowerCase()) ?? {};
    try { return draw(); } finally { this.viewSkins = before; }
  }
  private async loadSkins(names: string[]) {
    const want = [...new Set(names.filter(Boolean))];
    if (!want.length || !onlineConfigured()) return;
    try {
      const got = await profileSkins(want);
      for (const n of want) this.skinCache.delete(n.toLowerCase());
      for (const r of got) this.skinCache.set(r.username.toLowerCase(), r.skins);
    } catch { /* without skins (the function may not be on the server yet) */ }
  }
  /** someone else's footballer for a scene: their skin (or none), never the own one */
  private dressedAs(name: string, p: RosterEntry): RosterEntry {
    const base = this.skinBase.get(p.id);
    if (!base) return p; // no skins for this footballer
    const on = skinIn(this.skinCache.get(name.toLowerCase()), p.id), art = on ? this.m.skins?.[on.id] : null;
    return { ...p, head: art ? lookHead(base.head, art) : base.head, skin: art?.skin ?? base.skin, fullBody: art?.full || base.full, headTex: art ? `head:${p.id}~${on!.id}` : `head:${p.id}` };
  }
  private skinArt(id: number) { const on = this.wornBy(id); return on ? this.m.skins?.[on.id] ?? null : null; }
  /** 3.9: the Tienda de skins (ui/skinShop.ts), on this footballer's skin if given */
  skins(player?: number, back?: () => void) {
    setMusicContext('menu');
    if (player) pickSkinOf(player);
    skinShop({ save: this.save, m: this.m, byId: this.byId, show: (h) => this.show(h), on: (s, e, f) => this.on(s, e, f), armed: (el, f) => this.armed(el, f), toast: (t, ms) => this.toast(t, ms),
      titlebar: (t, b) => this.titlebar(t, b), plainMug: (id, size) => this.sheetMug(id, size), persist: () => this.persist(), leftText: (ms) => this.leftText(ms), backLabel: back ? tr('Volver') : tr('Menú'), back: back ?? (() => this.mainMenu()) });
  }
  mainMenu() {
    this.applySkins();
    if (this.recoverRun()) return;
    void this.lotteryCheck();
    if (!this.referral && this.save.onlineName) void this.referralSync(); // a new player who came with a link has just taken a name
    const owned = this.unlockedRoster();
    // restarted when the kit changed, so the players jogging on the menu pitch wear the equipped one
    if (!this.game.scene.isActive('Menu') || this.menuKit !== this.save.kit) {
      this.stopScenes();
      this.menuKit = this.save.kit;
      this.game.scene.start('Menu', { manifest: this.m, players: owned.slice(0, 8), kit: this.m.kits?.[this.save.kit] ?? null });
    }
    setMusicContext('menu');
    rollPeriods(this.save);
    const feat = this.byId.get(this.save.captainId ?? -1) ?? owned[0] ?? null;
    const pending = pendingClaims(this.save);
    const claims = this.collectionClaims();
    const challenges = MISSIONS.filter((d) => d.kind === 'diaria' || d.kind === 'semanal').filter((d) => !isClaimed(this.save, d)).slice(0, 3);
    // 2.7 (author: «mejórame el menú»): groups by what you do there, own icons, tooltips from the guide and «hot» only when
    // something is waiting (it used to be on for eight tiles all the time, so nothing stood out)
    const tips = new Map(guideEntries().map((g) => [g.id, g.what]));
    const TIP_ID: Record<string, string> = { shop: 'techshop', pass: 'weekly', lobby: 'lobby', gacha: 'gacha' };
    const tip = (go: string) => tips.get(TIP_ID[go] ?? go) ?? '';
    const tile = (go: string, icon: UiIconName, label: string, sub: string, badge = 0, hot = false, tag = '') => `<button class="m4-tile${hot ? ' hot' : ''}" data-go="${go}"${tip(go) ? ` title="${esc(tip(go))}"` : ''}>${tag ? `<em class="m4-new">${tag}</em>` : ''}<span class="m4-ic${go === 'coaches' || go === 'alius' || this.menuArt(go) ? ' m4-art' : ''}">${go === 'coaches' ? this.tmIcon('whistle') : go === 'alius' ? this.stoneIcon(40) : this.menuArt(go) || uiIcon(icon)}</span><span class="m4-tx"><b>${label}</b><small>${sub}</small></span>${badge ? `<span class="m4-badge">${badge}</span>` : ''}</button>`;
    const group = (cls: string, icon: UiIconName, title: string, tiles: string) => `<div class="m4-group ${cls}"><h4>${this.menuArt(cls, 'm4-hic') || uiIcon(icon)}<span>${title}</span></h4><div class="m4-grid">${tiles}</div></div>`;
    const squad = squadOf(this.save, this.byId);
    const unseenLog = this.save.devlogSeen !== newsKey();
    const pass = passStatus(this.save, serverNow());
    const news = allNews(true, serverNow())[0];
    const featR = feat ? effectiveRarity(this.save, feat) : 'comun';
    const featStats = feat ? this.statsOf(feat) : null;
    const promo = this.promoSlides();
    const seasonNow = activeSeason(serverNow()); // 2.1
    this.show(`<div class="menu-root m4"><div class="menu-lights"><i></i><i></i><i></i><b></b><b></b><b></b></div>
      <header class="m4-top">
        <button class="m4-profile" data-go="profile">${this.framed(this.profileIcon(46), equippedFrame(this.save)?.id, true)}${this.save.crest && this.emblemOf(this.save.crest) ? `<img class="m4-crest" src="${this.emblemOf(this.save.crest)}" alt="">` : ''}
          <span><b>${esc(this.save.profile.name)}</b><small>${tr('{ownedLength}/{rosterLength} futbolistas · {wins} victorias', { ownedLength: owned.length, rosterLength: this.m.roster.length, wins: this.save.stats.wins })}</small></span></button>
        <button class="m4-clanchip" id="m4clan" data-go="clan">${this.clanChipHtml()}</button>
        <span class="spacer"></span>
        <div class="m4-wallet"><span class="tokens" title="${tr('Fichas de Fichaje')}">${this.save.tokens}</span><span class="coins" title="${tr('Monedas')}">${this.save.coins}</span><span class="egt" title="${tr('Fichas EG')}">${this.egIcon(16)}${egTokens(this.save)}</span>${awakenCoins(this.save) ? `<button class="awk-chip" id="m4awk" title="${tr('Monedas de Despertar')}">${this.awakenIcon(16)}${awakenCoins(this.save)}</button>` : ''}</div>
        <nav class="m4-tools">${this.tiktokLink()}${this.xLink()}
          <a class="m4-tool m4-discord" href="${DISCORD_URL}" target="_blank" rel="noopener noreferrer" title="${tr('Únete al Discord de InaZurvivors')}" aria-label="${tr('Únete al Discord de InaZurvivors (se abre en una pestaña nueva)')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${DISCORD_PATH}"/></svg><span>Discord</span></a>
          <button class="m4-tool m4-twitch" id="m4twitch" title="${tr('Directos de Twitch: recompensas y el Entrenador Twitch')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TWITCH_PATH}"/></svg><span>Twitch</span></button>
          <a class="m4-tool m4-kofi" href="${KOFI_URL}" target="_blank" rel="noopener noreferrer" title="${tr('Apoyar al creador en Ko-fi')}" aria-label="${tr('Apoyar al creador en Ko-fi (se abre en una pestaña nueva)')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h13a3.5 3.5 0 0 1 0 7h-1v1a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V6Zm12 2v3h1a1.5 1.5 0 0 0 0-3h-1Zm-6 1.6c-.6-.9-2.4-.7-2.4.7 0 1.2 1.4 2.1 2.4 2.9 1-.8 2.4-1.7 2.4-2.9 0-1.4-1.8-1.6-2.4-.7Z"/></svg><span>${tr('Apoyar')}</span></a>
          <a class="m4-tool m4-itch" href="${CREATOR_GAMES_URL}" target="_blank" rel="noopener noreferrer" title="${tr('Otros juegos del creador')}" aria-label="${tr('Otros juegos del creador (se abre en una pestaña nueva)')}">${GAMEPAD_SVG}</a>
          ${canGetPc() ? `<button class="m4-tool m4-install" id="m4pc" title="${tr('Descargar InaZurvivors para Windows')}">${INSTALL_SVG}<span>PC</span></button>` : ''}
          <button class="m4-tool m4-install" id="m4install" title="${tr('Instalar el juego como app')}"${canInstall() && !canGetPc() ? '' : ' hidden'}>${INSTALL_SVG}<span>${tr('Instalar')}</span></button>
          <button class="m4-tool" data-go="devlog" title="${tr('Noticias')}">${uiIcon('news')}<span>${tr('Noticias')}</span>${unseenLog ? '<i class="m4-dot"></i>' : ''}</button>
          <button class="m4-tool" data-go="options" title="${tr('Ajustes')}">${uiIcon('cog')}<span>${tr('Ajustes')}</span></button>
          <button class="m4-tool" id="mute" title="${tr('Sonido')}" aria-pressed="${!this.save.settings.muted}">${uiIcon(this.save.settings.muted ? 'soundOff' : 'soundOn')}</button>
          <button class="m4-tool" id="menubug" title="${tr('Reportar un bug')}">${uiIcon('bug')}</button></nav>
      </header>${this.xPostBar()}${this.discordBar()}${this.twitchBar()}${this.cd30Html()}
      <div class="m4-stage">
        <section class="m4-left">
          ${this.promoHtml(promo)}
          <div class="logo menu-logo brand"><svg class="logo-bolt" viewBox="0 0 60 100"><polygon points="38,0 6,56 26,56 16,100 56,38 34,38"/></svg>
            ${this.artLogo()}<div class="sub">${tr('ROGUELITE DE FÚTBOL · FANGAME')} <span class="ver-badge">${esc(VERSION_LABEL)}</span></div></div>
          <div class="m4-main">
            <button class="m4-play" data-go="play"><i class="m4-shine"></i><span class="m4-play-ic">${uiIcon('play')}</span>
              <span class="m4-tx"><b>${tr('JUGAR')}</b><small>${squad[0] ? tr('Capitán: {x1} · Rango {difficulty}', { x1: esc(squad[0].name), difficulty: rankLetter(this.save.difficulty) }) : tr('Prepara tu equipo')}</small></span></button>
            <button class="m4-team" data-go="squad"><span class="m4-tx"><b>${tr('MI EQUIPO')}</b><small>${tr('{squadLength}/{SQUAD_SIZE} candidatos', { squadLength: squad.length, SQUAD_SIZE })}</small>${this.teamChips(squad)}</span>
              <span class="m4-faces">${squad.length ? this.teamFaces(squad) : uiIcon('team')}</span></button>
          </div>
          <div class="m4-next-mob">${this.menuNext(squad, pending, claims, pass.available, 'm4nextm')}</div>
          ${duelOpen() ? `<button class="m4-duel" data-go="duel"><img class="m4-duel-bg" src="${duelArt('mesa-horizontal')}" alt="">
            <span class="m4-duel-cards"><span class="m4-dc"><span class="m4-dcf">${this.mug(1, 40)}</span><img src="${duelArt('carta-r2')}" alt=""></span><span class="m4-dc"><span class="m4-dcf">${this.mug(10, 40)}</span><img src="${duelArt('carta-ulti')}" alt=""></span><span class="m4-dc"><img src="${duelArt('carta-reverso')}" alt=""></span></span>
            <span class="m4-duel-tx"><em>${tr('NUEVO')}</em><b>${tr('MODO DUELO')}</b><small>${this.save.duel?.tutorial ? tr('Contra la CPU · {n} victorias', { n: this.save.duel.wins ?? 0 }) : tr('Cartas al estilo Grand Cross con tus futbolistas')}</small></span>
            <span class="m4-duel-go">${this.save.duel?.tutorial ? tr('¡Jugar!') : tr('Tutorial')} ›</span></button>` : ''}
          ${this.rogueCard()}
          ${group('g-rew', 'gift', tr('PREMIOS DE HOY'), tile('missions', 'missions', tr('MISIONES'), pending ? tr('¡{n} por recoger!', { n: pending }) : tr('Objetivos con premio'), pending, !!pending)
            + tile('pass', 'ticket', tr('PASE SEMANAL'), pass.available ? tr('¡Recompensa lista!') : tr('Un premio cada día'), pass.available ? 1 : 0, pass.available)
            + (newYearOpen(serverNow()) ? (() => { const n = newYearDue(this.save, serverNow()).length; return tile('newyear', 'gift', tr('AÑO NUEVO'), n === 1 ? tr('¡Tienes un regalo por abrir!') : n ? tr('¡{n} regalos por abrir!', { n }) : tr('Regalos hasta el 1 de enero'), n, !!n, tr('EVENTO')); })() : '')
            // 3.41 (author: «haz que haya un sitio para ver el billete ... en el menu donde sale el bingo»): the Inaz-Lotería
            + (this.lotDue && lotteryShown(serverNow()) ? tile('loteria', 'ticket', tr('LOTERÍA'), tr('¡Recompensa lista!'), 1, true, tr('EVENTO')) : '')
            + (nyShopOpen(serverNow()) || nyTickets(this.save) ? tile('anonuevo', 'ticket', tr('Evento de Año Nuevo'), nyTickets(this.save) ? tr('{n} tickets para la Pool', { n: nyTickets(this.save) }) : tr('{n} Monedas de Año Nuevo', { n: nyCoins(this.save) }), nyTickets(this.save), nyActive(serverNow()) || !!nyTickets(this.save), tr('EVENTO')) : '')
            + (seasonNow ? (() => { const st = seasonOf(this.save, seasonNow), n = claimable(st, 'normal').length + claimable(st, 'premium').length;
              return tile('season', 'star', tr('TEMPORADA'), n ? tr('¡Premios por reclamar!') : tr('Pase · nivel {levelOf}', { levelOf: levelOf(st.xp) }), n, !!n); })() : ''))}
          ${group('g-club', 'perks', tr('HAZ MÁS FUERTE A TU EQUIPO'), tile('collection', 'cards', tr('COLECCIÓN'), claims ? tr('¡Recompensas!') : tr('Asciende y pon estrellas'), claims, !!claims)
            + `<button class="m4-tile eg-tile" data-go="keshin" title="${esc(tip('keshin'))}"><span class="m4-ic m4-art">${this.menuArt('keshin')}</span><span class="m4-tx"><b>${tr('ESPÍRITUS')}</b><small>${tr('{egTokens} Fichas EG', { egTokens: egTokens(this.save) })}</small></span></button>`
            + tile('perks', 'perks', tr('MEJORAS'), tr('Vida, daño, imán…')) + tile('shop', 'bolt', tr('TÉCNICAS'), tr('Manuales para tu equipo'))
            + tile('gear', 'boot', tr('EQUIPAMIENTO'), tr('Botas, guantes…')) + (aliusOpen(serverNow()) ? tile('alius', 'star', tr('ALTAR ALIUS'), tr('{x1} piedras · {x2}/{x3}', { x1: aliusStones(this.save), x2: unlockedCount(this.save), x3: ALIUS.length }), ALIUS.some((a) => aliusStatus(this.save, this.m.roster, a) === 'disponible') ? 1 : 0)
              : tile('alius', 'star', tr('PIEDRA ALIUS'), tr('25 de noviembre · 12:00'), 0, false, tr('PRONTO'))) + tile('coaches', 'whistle', tr('ENTRENADORES'), tr('{x1} de {COACHESLength}', { x1: this.save.coaches?.owned.length ?? 0, COACHESLength: COACHES.length }))
            + tile('kits', 'shirt', tr('EQUIPACIONES'), tr('Uniforme y escudo')) + tile('training', 'target', tr('ENTRENAMIENTO'), tr('Prueba técnicas')))}
          ${group('g-sign', 'capsule', tr('CONSIGUE FUTBOLISTAS'), tile('gacha', 'capsule', tr('MÁQUINA'), tr('{tokens} fichas', { tokens: this.save.tokens })) + (thanksActive(serverNow()) ? tile('thanksev', 'gift', tr('AGRADECIMIENTO'), tr('{x1} fichas de evento', { x1: this.save.eventTokens ?? 0 }), 0, true) : '') + (eventActive(serverNow()) ? tile('pnevent', 'gift', tr('EVENTO'), tr('Banners de leyenda'), 0, true) : '') + (this.shopNews() ? tile('daily', 'shop', tr('TIENDA'), tr('¡Banners y marcos nuevos!'), 0, true, tr('NUEVO')) : tile('daily', 'shop', tr('TIENDA'), tr('Ofertas del día'))) + tile('skins', 'shirt', tr('SKINS'), tr('Cambia su aspecto'), 0, false, this.save.skins ? '' : tr('NUEVO')) + tile('gts', 'gts', tr('GTS'), tr('Intercambia online')) + tile('codes', 'key', tr('CÓDIGOS'), tr('Canjea regalos')))}
          ${group('g-mode', 'play', tr('MODOS DE JUEGO'), tile('road', 'flag', tr('ROAD TO FF'), this.save.road?.active ? tr('Partido {x1} en juego', { x1: this.save.road.active.level + 1 }) : tr('Arenas seguidas'), 0, !!this.save.road?.active)
            + tile('clan', 'shield', tr('CLANES'), this.save.clanSeen ? esc(this.save.clanSeen.name) : tr('Juegos del Clan')) + tile('coop', 'team', tr('COOP'), tr('Con un amigo · beta')))}
          ${group('g-comp', 'crown', tr('COMUNIDAD'), tile('ranking', 'chart', tr('RANKING'), onlineConfigured() ? tr('Global') : tr('Tus marcas')) + tile('lobby', 'pitch', tr('SALA'), tr('Todos los jugadores'))
            + tile('tierlist', 'list', tr('TIERLISTS'), tr('Crea y comparte')) + tile('friends', 'heart', tr('AMIGOS'), tr('Invita y gana')) + tile('hall', 'trophy', tr('SALÓN'), tr('{x1} victorias', { x1: (this.save.hall ?? []).length })))}
        </section>
        ${feat ? `<section class="m4-hero" data-go="squad" style="--rc:${RARITY_COLOR[featR]}"><div class="m4-aura"></div><div class="m4-ring"></div>
          <div class="m4-hero-art">${this.mug(feat.id, 256)}<span class="m4-hero-sprite">${charCanvas(feat.id, 3, 12)}</span></div>
          <div class="m4-plate"><small>${this.captainId === feat.id ? tr('TU CAPITÁN') : tr('TU ESTRELLA')}</small><b>${esc(feat.name)}</b><div class="m4-tags">${this.rar(feat)} ${this.elem(feat)}</div>
            ${featStats ? `<div class="m4-hstats"><span class="m4-ovr"><small>${tr('MEDIA')}</small>${statMean(featStats)}</span><div class="hero-stats">${statRadar(featStats, STAT_SHORT, RARITY_COLOR[featR])}</div></div>
            <button class="btn small blue" data-sheet="${feat.id}">${tr('Ver ficha')}</button>` : ''}</div></section>` : '<span class="m4-hero"></span>'}
        <aside class="m4-right">
          <button class="m4-news" data-go="devlog"><span class="m4-news-head">${tr('{x1}NOTICIAS{x2}', { x1: uiIcon('news'), x2: unseenLog ? '<em>NUEVO</em>' : '' })}</span>
            <b>${esc(news?.title ?? CURRENT_PUBLIC.title)}</b><span>${esc(news?.summary ?? CURRENT_PUBLIC.tagline)}</span><small>${tr('{VERSION_LABEL} · Leer más ›', { VERSION_LABEL: esc(VERSION_LABEL) })}</small></button>
          ${this.menuNext(squad, pending, claims, pass.available, 'm4next')}
          ${this.voteCardHtml()}
          <div class="m4-card"><h3>${tr('{x1}Desafíos', { x1: uiIcon('target') })}</h3>${challenges.map((d) => { const pc = Math.min(100, Math.round(missionProgress(this.save, d) / d.goal * 100)); return `<div class="m4-chal"><span>${esc(d.label)}</span><em>${pc}%</em><i style="--p:${pc}%"></i></div>`; }).join('') || `<div class="note">${tr('¡Todo completado por hoy!')}</div>`}</div>
          ${this.menuProgress()}
          <div class="m4-card m4-tier" data-go="tierlist"><h3>${tr('{x1}Tierlists de la comunidad', { x1: uiIcon('cards') })}</h3><div id="menutier">${onlineConfigured() ? '<div class="note">Cargando…</div>' : `<div class="note">${tr('Disponible con el servicio online.')}</div>`}</div></div>
          <div class="m4-card m4-gts" data-go="gts"><h3>${tr('{x1}GTS · Intercambios', { x1: uiIcon('gts') })}</h3><div id="menugts">${onlineConfigured() ? '<div class="note">Cargando…</div>' : `<div class="note">${tr('Disponible con el servicio online.')}</div>`}</div></div>
          <button class="m4-help" data-go="tutorial">${tr('{x1}¿Cómo se juega?', { x1: uiIcon('help') })}</button>
        </aside>
      </div>
      <section class="m4-wide">
        <div class="m4-card wide-rank"><div class="wide-head"><h3>${tr('{x1}Ranking mundial', { x1: uiIcon('crown') })}</h3><button class="btn small" data-go="ranking">${tr('Ver todo')}</button></div>
          <div id="menurank">${onlineConfigured() ? '<div class="note">Cargando…</div>' : `<div class="note">${tr('Disponible cuando se active el servicio online.')}</div>`}</div></div>
        <div class="m4-card wide-pass" id="widepass">${this.passWidget()}</div>
      </section>
      <footer class="menu-foot legal-foot"><span>${tr('Fangame gratuito, sin ánimo de lucro y no oficial, creado por AstraStorm17. Inazuma Eleven y todos sus derechos pertenecen a LEVEL-5 y sus respectivos titulares. Este proyecto no está afiliado, patrocinado ni aprobado por LEVEL-5. ·')} <button id="credits" class="legal-link">${tr('Aviso legal')}</button> · ${esc(VERSION_LABEL)}</span></footer>
      ${musicUnlocked() ? '' : `<div class="audio-hint">${tr('Haz clic en cualquier parte para activar la música')}</div>`}</div>`, 'menu-mode');
    const themed = this.rogueThemed(); // evento Inazuma Rogue: el Raimon destruido de noche (sin los fuegos de Año Nuevo encima)
    if (themed) dressRogueMenu(this.root, this.m, this.save.settings, () => playTrailer(this.save.settings, () => undefined));
    if (fireworksOn() && !themed) menuFireworks(this.root, this.save.settings); // 3.9: 31 December and 1 January
    if (winterOn()) dressMenu(this.root, this.save.settings); // snow and Santa hats, 1 to 29 December
    this.on('[data-sheet]', 'click', (e, el) => { e.stopPropagation(); this.collection(Number(el.dataset.sheet)); });
    // Fix 1.31: notice when the Colección has something new to collect (once per new reward, not on every visit)
    if (claims > Math.max(0, this.claimsAnnounced)) window.setTimeout(() => { if (this.screenKey === 'menu-mode') this.claimNotice(this.teamClaimList(), tr('¡Para recoger en la Colección!')); }, 400);
    this.claimsAnnounced = claims;
    // 2.0 (author): the launch intro, once per browser, before anything else of the menu; 2.4 (author: «que salga en pantalla la
    // alerta al entrar x first time»): the current version's, so everyone sees the new one once
    if (this.launchPending()) window.setTimeout(() => { if (this.screenKey === 'menu-mode' && !this.game.scene.isActive('Arena')) this.launch20(); }, 300); // 2.6 showed the Victory Road poster here (vrTeaserPoster)
    // 3.0: until the 25th, the meteor teaser once per browser (after the Sendokai one, which has the menu until it opens)
    else if (NEXT_RELEASE?.version === '3.0' && !aliusOpen(serverNow()) && !(sendokaiUpcoming(serverNow()) && this.sdTeaserPending()) && this.save.onboardingDone && this.teaser30Pending()) window.setTimeout(() => { if (this.screenKey === 'menu-mode' && !this.game.scene.isActive('Arena')) this.launch30(true); }, 300);
    // 2.0: the Espíritus Guerreros were introduced once per save; 3.3 (author: «que deje de salir lo de los EG, hace ya la tira»):
    // the flag is still set (KESHIN_GIFT is 0), but the 2.0 intro no longer shows
    if (giveKeshinGift(this.save)) this.persist();
    // v1.5: an achievement just completed is announced once, with its medal (the claim itself stays in Recompensas)
    recordCollection(this.save, this.m.roster, this.m.mainTeams ?? [], this.auraMaxStat());
    const newFlags = grantAchievementPennants(this.save, this.m.roster); // v1.65: 200 footballers, a Leyenda
    if (newFlags.length) { this.persist(); window.setTimeout(() => this.toast(tr('¡Logro! {x1}. Póntelo en tu Perfil.', { x1: newFlags.map((f) => /^(Marco|Banner|Banderín) /.test(f.name) ? f.name : `${isFrame(f) ? 'Marco' : 'Banner'} ${f.name}`).join(', ') }), 5000), 1500); }
    const shown = new Set(this.save.achShown ?? []);
    const fresh = MISSIONS.filter((d) => d.kind === 'logro' && isClaimable(this.save, d) && !shown.has(d.id));
    if (fresh.length) {
      this.save.achShown = [...shown, ...fresh.map((d) => d.id)];
      this.persist();
      window.setTimeout(() => { if (this.screenKey === 'menu-mode') this.achPop(fresh.map((d) => d.label), fresh[0].tokens); }, claims > 0 ? 2600 : 900);
    }
    document.getElementById('xpclose')?.addEventListener('click', () => { // 3.9: the notice of the post on X, hidden on this browser
      try { localStorage.setItem('iz-x-post', this.xPost?.id ?? ''); } catch { /* no storage: hidden until the menu redraws */ }
      document.getElementById('xpbar')?.remove();
    });
    document.getElementById('dcclose')?.addEventListener('click', () => { // 3.3: the Discord banner, hidden on this browser
      try { localStorage.setItem('iz-discord-bar', 'off'); } catch { /* no storage: hidden until the menu redraws */ }
      document.getElementById('dcbar')?.remove();
    });
    document.getElementById('twbaropen')?.addEventListener('click', () => this.twitchModal()); // 3.3: the Twitch banner
    document.getElementById('twclosebar')?.addEventListener('click', () => {
      try { localStorage.setItem('iz-twitch-bar', 'off'); } catch { /* no storage: hidden until the menu redraws */ }
      document.getElementById('twbar')?.remove();
    });
    this.on('[data-go]', 'click', (_e, el) => {
      const go = el.dataset.go;
      if (go === 'play') {
        if (!this.save.squad.length && this.unlockedRoster().length) { fillSquad(this.save, this.m.roster); this.persist(); } // first game: best seven
        if (squadOf(this.save, this.byId).length) this.mapSelect(); else this.captainSelect();
      }
      if (go === 'squad') this.captainSelect();
      if (go === 'training') this.trainingField(); // v1.6
      if (go === 'coaches') this.coachesScreen(); // pre-2.0
      if (go === 'reyes') this.reyesGiftModal(); // Navidad y Reyes
      if (go === 'alius') { if (aliusOpen(serverNow())) this.aliusAltar(); else this.launch30(true); } // 3.0: before the 25th, its teaser
      if (go === 'keshin') this.keshinScreen(); // 2.0
      if (go === 'duel') this.duelScreen(); // Modo Duelo
      if (go === 'rogue' && !(_e.target as HTMLElement).closest('.inf-b')) this.rogueEvent('hub'); // evento Inazuma Rogue (la «i» abre su información)
      if (go === 'rogueinfo') this.rogueEvent('info');
      if (go === 'road') this.roadScreen();
      if (go === 'tierlist') this.tierlistScreen(); // 1.9
      if (go === 'clan') void this.clanScreen(); // 1.93
      if (go === 'pnevent') this.pennantEvent(); // v1.65
      if (go === 'thanksev') { this.gachaBanner = 'evento'; this.gacha(); } // 1.75
      if (go === 'collection') this.collection();
      if (go === 'awaken') this.awakenPicker(); // 2.8
      if (go === 'vote') this.voteModal(); // (author) the community banner
      if (go === 'loteria') void this.lotteryScreen(); // 3.41 Inaz-Lotería
      if (go === 'anonuevo') this.nyScreen(); // 3.3 evento de Año Nuevo
      if (go === 'gts') void this.gts(); // 1.8
      if (go === 'coop') this.coopLobby(); // pre-2.0
      if (go === 'friends') void this.friendsScreen();
      if (go === 'gacha') this.gacha();
      if (go === 'missions') this.missions();
      if (go === 'perks') this.perks();
      if (go === 'shop') this.shop();
      if (go === 'daily') this.dailyShop();
      if (go === 'skins') this.skins();
      if (go === 'kits') this.kits();
      if (go === 'gear') this.gearScreen();
      if (go === 'options') this.options();
      if (go === 'profile') this.profile();
      if (go === 'devlog') this.devlog();
      if (go === 'ranking') this.ranking();
      if (go === 'lobby') void this.lobbyScreen();
      if (go === 'hall') this.hallOfFame();
      if (go === 'pass') this.weeklyPass();
      if (go === 'newyear') this.newYearLogin();
      if (go === 'season') this.seasonScreen(); // 2.1
      if (go === 'codes') this.codesModal();
      if (go === 'tutorial') this.howToPlay(); // 2.7: the tutorial, the menu tour and the guide
    });
    document.getElementById('credits')!.addEventListener('click', () => this.credits());
    document.getElementById('menubug')!.addEventListener('click', () => this.bugReportModal());
    document.getElementById('m4twitch')?.addEventListener('click', () => this.twitchModal()); // 3.3
    document.getElementById('m4pc')?.addEventListener('click', () => { sfx('click'); this.pcModal(); });
    document.getElementById('m4install')?.addEventListener('click', () => { void this.installApp(); });
    // toggled in place: the menu is never rebuilt for a button press
    document.getElementById('mute')!.addEventListener('click', (e) => {
      this.save.settings.muted = !this.save.settings.muted;
      this.persist();
      this.applyAudio();
      const b = e.currentTarget as HTMLElement;
      b.innerHTML = uiIcon(this.save.settings.muted ? 'soundOff' : 'soundOn');
      b.setAttribute('aria-pressed', String(!this.save.settings.muted));
    });
    document.addEventListener('pointerdown', () => document.querySelector('.audio-hint')?.remove(), { once: true });
    if (onlineConfigured()) void this.fillMenuRank();
    if (onlineConfigured()) void this.fillMenuGts(); // 1.8
    if (onlineConfigured()) void this.fillMenuVote(); // (author) the community banner's live top
    if (onlineConfigured()) { this.tierFeedCache = null; void this.fillTierFeed('menutier', 1, 24); } // 1.9
    this.wirePromo(promo); // 1.9
    this.goldKeyUnlock(); // 2.1: the Llave dorada's unlock, once
    void this.seasonPrizes(); // 2.1: the final ranking of a season that ended
    void this.sectorSync(); // 2.2: the side, the weeks to collect and the week's decree
    void this.fillMenuClan(); // 1.93: the clan chip and the weekly clan prizes
    void this.rogueLinkSync(); // vínculo con Inazuma Rogue
    this.linkPrizeNotice(); // Rugares, si aún no ha visto su ventana
    void this.claimBugBounty(); // 1.85: rewards for fixed bug reports
    this.notiBar(); // 1.88
    document.getElementById('m4awk')?.addEventListener('click', () => this.awakenPicker());
    { const rc = this.rewardCoach(); if (rc) { this.persist(); window.setTimeout(() => this.coachReveal(rc), 900); } } // 2.9: Tampo, when the five arrived some other way (GTS)
    if (onlineConfigured() && signedIn()) void this.gtsSync().catch(() => undefined); // 1.8: a trade that happened while away arrives here
    document.getElementById('wpclaim')?.addEventListener('click', (e) => { (e.target as HTMLButtonElement).disabled = true; this.claimPassNow(() => this.mainMenu()); });
    if (this.save.tutorial === 'pendiente' && this.save.onboardingDone) window.setTimeout(() => { if (this.screenKey === 'menu-mode') this.tutorial(); }, 400);
    // 3.2 (author: «cambia la forma de anunciar noticias, los pop-ups del principio»): a big news item comes as a special edition, once
    else if (this.save.onboardingDone && this.newsToAnnounce()) this.afterIntros(() => { const n = this.newsToAnnounce(); if (n) this.newsAnnounce(n); });
    // 2.9 (author: «que avise, próximamente nuevo banner, a la gente que entra»): once per visit while it is still a secret
    else if (sendokaiUpcoming(serverNow()) && this.save.onboardingDone && this.sdTeaserPending()) window.setTimeout(() => { if (this.screenKey === 'menu-mode') this.sendokaiTeaser(); }, 700);
    // Navidad y Reyes: the gift, offered once when the menu opens while the Kings are still to be collected
    else if (reyesGiftOpen(serverNow()) && reyesGiftMissing(this.save, serverNow()).length && !reyesGiftClaimed(this.save) && this.save.onboardingDone) this.afterIntros(() => this.reyesGiftModal());
    // 3.73: the New Year gifts, offered once a visit while there is one to open
    else if (!this.newYearShown && newYearDue(this.save, serverNow()).length && this.save.onboardingDone) { this.newYearShown = true; this.afterIntros(() => { if (this.screenKey === 'menu-mode') this.newYearLogin(); }); }
    // (author: «una presentación de que la colabo sale el 12 con el pase»): once per browser until it opens
    else if (gtaUpcoming(serverNow()) && this.save.onboardingDone && this.gtaPresentationPending()) this.afterIntros(() => this.gtaPresentation());
    // (author: «que a cada uno le salga como un anuncio al entrar»): the celebration, its coin and the banner vote, once
    else if (this.save.supportGift && !this.save.supportSeen && this.save.onboardingDone) this.afterIntros(() => this.supportNotice());
    // 2.8 (author): the Moneda de Despertar of the 200 registered players, explained once
    else if (this.save.awakenGift200 && !this.save.awakenSeen && this.save.onboardingDone) window.setTimeout(() => { if (this.screenKey === 'menu-mode') this.awakenNotice(); }, 600);
    // 1.75 (author): the thank-you notice, once, while the Banner de agradecimiento is open
    else if (thanksActive(serverNow()) && !this.save.thanksSeen && this.save.onboardingDone) window.setTimeout(() => { if (this.screenKey === 'menu-mode') this.thanksNotice(); }, 600);
    else if (!this.save.roadIntroSeen && this.save.onboardingDone) window.setTimeout(() => { if (this.screenKey === 'menu-mode') this.roadIntro(); }, 700); // pre-2.0
  }

  /** 2.7: «Qué hacer ahora»: up to three next steps, the most urgent first, each one a button to where it is done */
  private menuNext(squad: RosterEntry[], pending: number, claims: number, passReady: boolean, id: string) {
    const steps: { go: string; icon: UiIconName; text: string }[] = [];
    const st = activeSeason(serverNow()) ? seasonOf(this.save, activeSeason(serverNow())!) : null;
    const seasonN = st ? claimable(st, 'normal').length + claimable(st, 'premium').length : 0;
    if (pending) steps.push({ go: 'missions', icon: 'missions', text: tr('Recoge {n} premios de misiones', { n: pending }) });
    if (newYearDue(this.save, serverNow()).length) steps.push({ go: 'newyear', icon: 'gift', text: tr('Abre tu regalo de Año Nuevo de hoy') });
    if (passReady) steps.push({ go: 'pass', icon: 'ticket', text: tr('Reclama el premio del pase semanal') });
    if (seasonN) steps.push({ go: 'season', icon: 'star', text: tr('Reclama {n} niveles del pase de temporada', { n: seasonN }) });
    if (claims) steps.push({ go: 'collection', icon: 'cards', text: tr('Recoge las recompensas de la Colección') });
    if (awakenCoins(this.save) && this.m.roster.some((p) => canAwaken(this.save, p))) steps.push({ go: 'awaken', icon: 'star', text: tr('Usa tu Moneda de Despertar: un HÉROE pasa a Campeón') });
    if (reyesGiftOpen(serverNow()) && reyesGiftMissing(this.save, serverNow()).length) steps.unshift({ go: 'reyes', icon: 'gift', text: tr('Regalo de Reyes: hoy te espera un Rey Mago, gratis') });
    if (aliusEventActive(serverNow()) && !aliusEventDone(this.save)) { // 3.0
      steps.unshift({ go: 'play', icon: 'star', text: tr('Reto de la Piedra Alius: gana {x1} partidas en rango A o más ({wins}/{x1}) y llévate {n} Piedras Alius · quedan {x2}', { x1: ALIUS_EVENT.wins, wins: aliusEventWins(this.save), n: ALIUS_EVENT.stones, x2: this.leftText(aliusEventLeftMs(serverNow())) }) });
    }
    if (awakenEventActive(serverNow()) && !awakenEventDone(this.save)) { // 3.0
      steps.unshift({ go: 'play', icon: 'star', text: tr('Desafío del Despertar: gana {x1} partidas en rango A o más ({wins}/{x1}) y llévate una Moneda de Despertar · quedan {x2}', { x1: AWAKEN_EVENT.wins, wins: awakenEventWins(this.save), x2: this.leftText(awakenEventLeftMs(serverNow())) }) });
    }
    if (this.shopNews()) steps.push({ go: 'daily', icon: 'shop', text: tr('Mira los banners y marcos nuevos de la Tienda') });
    if (squad.length < SQUAD_SIZE && this.unlockedRoster().length > squad.length) steps.push({ go: 'squad', icon: 'team', text: tr('Completa tus {n} candidatos en Mi Equipo', { n: SQUAD_SIZE }) });
    if (this.save.tokens >= PULL_COST * 10) steps.push({ go: 'gacha', icon: 'capsule', text: tr('Tienes {n} fichas: haz una tirada ×10', { n: this.save.tokens }) });
    const next = this.m.maps.find((mp) => !this.save.clearedMaps.includes(mp.id) && isMapUnlocked(mp, this.save));
    steps.push({ go: 'play', icon: 'play', text: next ? tr('Gana {map} para abrir la siguiente arena', { map: next.name }) : tr('Sube de rango: prueba un rango más difícil') });
    return `<div class="m4-card m4-next" id="${id}"><h3>${tr('{x1}Qué hacer ahora', { x1: uiIcon('target') })}</h3>
      ${steps.slice(0, 3).map((s, i) => `<button class="m4-step" data-go="${s.go}" style="--i:${i}"><span class="m4-ic">${uiIcon(s.icon)}</span><span>${esc(s.text)}</span><em>›</em></button>`).join('')}</div>`;
  }
  /** 16.5: the shop has novelties not owned and not seen yet */
  private shopNews() {
    const now = serverNow().getTime();
    return this.save.shopNewSeen !== SHOP_NEW_KEY && [...PENNANTS, ...FRAMES].some((d) => d.source === 'tienda' && isNewPennant(d, now) && !hasPennant(this.save, d.id));
  }
  /** 2.7: the arenas as a summary (won of total, the highest rank, the next one) instead of a list of every arena */
  private menuProgress() {
    const maps = this.m.maps, won = maps.filter((mp) => this.save.clearedMaps.includes(mp.id)).length;
    const best = [...RANK_ORDER].reverse().find((r) => Object.values(this.save.clearedRanks ?? {}).some((l) => l.includes(r)));
    const pc = Math.round(won / Math.max(1, maps.length) * 100);
    return `<div class="m4-card m4-prog" data-go="play"><h3>${tr('{x1}Tu progreso', { x1: uiIcon('pitch') })}</h3>
      <div class="m4-prog-row"><span><b>${won}</b>/${maps.length}</span><small>${tr('arenas ganadas')}</small><i style="--p:${pc}%"></i></div>
      <div class="m4-prog-row"><span class="m4-prog-rank">${best ? rankMark(best) : '—'}</span><small>${best ? tr('mejor rango superado') : tr('aún sin victorias: empieza en rango C')}</small></div>
      <div class="m4-best">${tr('{x1}Mejor tiempo <b>{bestTimeSec}</b> · <b>{kills}</b> {x2}', { x1: uiIcon('clock'), bestTimeSec: fmtTime(this.save.stats.bestTimeSec), kills: this.save.stats.kills, x2: tr('eliminaciones') })}</div></div>`;
  }

  // ---- 1.9 (author: a juicier menu with the news and new banners in big): the promo carousel at the top of the menu
  private promoTimer = 0;
  private promoIndex = 0;
  private promoSlides() {
    const now = serverNow();
    const art = (ids: number[], size = 128) => ids.map((id, i) => `<span class="m5-who" style="--i:${i}">${this.mug(id, size as 64)}</span>`).join('');
    // 2.9 (author: «el principal es Zak»): the Sendokai five with Zak in the middle, bigger and in front
    const sdArt = () => sendokaiLineup().map((id, i) => `<span class="m5-who${id === SENDOKAI_EVENT.star ? ' sd-main' : ''}" style="--i:${i};--aura:${SENDOKAI_EVENT.aura[id] ?? '#ffb02e'}">${this.mug(id, 128 as 64)}</span>`).join('');
    const slides: { kicker: string; title: string; text: string; cta: string; color: string; art: string; tag?: string; act: () => void }[] = [];
    // evento Inazuma Rogue (solo si está visible): banner con los dos logos, aviso de evento especial e información
    if (this.rogueOn()) slides.push({ kicker: +now < Date.parse(ROGUE_EVENT.opensAt) + 12 * 3600_000 ? tr('HOY · YA DISPONIBLE') : tr('EVENTO ESPECIAL'), title: 'InaZurvivors × Inazuma Rogue', text: ROGUE_EVENT.description, cta: rogueOf(this.save).started ? tr('Continuar') : tr('¡Jugar evento!'), color: '#4a5a3a', tag: tr('NUEVO'),
      art: `<span class="m5-full m5-full-rogue"><img class="m5-full-bg" src="art/rogue/banner.webp" alt=""><span class="m5-full-logos"><img src="art/logo/logo.png" alt="InaZurvivors"><i>×</i><img src="art/rogue/logo.webp" alt="Inazuma Rogue"></span></span>`, act: () => this.rogueEvent('hub') });
    const news = allNews(true, serverNow())[0];
    // Navidad y Reyes: the Kings' gift, first while it can be collected
    if (reyesGiftOpen(now) && reyesGiftMissing(this.save, now).length) slides.push({ kicker: tr('REGALO DE REYES'), title: tr('Los Reyes Magos'), text: tr('Melchor el 5, Gaspar el 6 y Baltasar el 7: un Rey Mago gratis cada día. Quedan {x1}.', { x1: this.leftText(Date.parse(REYES_GIFT.to) - +now) }),
      cta: tr('¡Recoger!'), color: '#b8860b', tag: tr('GRATIS'), art: art(REYES_GIFT.players), act: () => this.reyesGiftModal() });
    if (thanksActive(now)) {
      const pool = bannerPool(this.m.roster, 'evento').filter((p) => p.exclusive);
      slides.push({ kicker: tr('BANNER ESPECIAL'), title: BANNERS.evento.label, text: BANNERS.evento.tagline, cta: tr('¡Fichar ahora!'), color: BANNERS.evento.color, tag: tr('LIMITADO'),
        art: art(featured(pool, 3).map((p) => p.id)), act: () => { this.gachaBanner = 'evento'; this.gacha(); } });
    }
    // author: InaZurvivors x BlueLock — once open, its slide; before, «Próximamente» with the days left and only silhouettes
    if (bluelockActive(now)) slides.push({ kicker: tr('COLABORACIÓN · LIMITADO'), title: tr('InaZurvivors x BlueLock'), text: tr('Nagi e Isagi, solo en su banner. Termina en {x1}.', { x1: this.leftText(bluelockLeftMs(now)) }), cta: tr('¡Fichar ahora!'), color: BANNERS.bluelock.color, tag: tr('NUEVO'),
      art: `<span class="m5-bl">${this.blLogo()}<span class="m5-bl-who">${art(BLUELOCK_EVENT.players)}</span></span>`, act: () => { this.gachaBanner = 'bluelock'; this.gacha(); } });
    else if (bluelockUpcoming(now)) {
      const d = bluelockDaysToStart(now);
      slides.unshift({ kicker: tr('PRÓXIMAMENTE'), title: tr('Nueva colaboración'), text: d > 1 ? tr('Faltan {d} días. ¿Quiénes serán?', { d }) : tr('¡Mañana! ¿Quiénes serán?'), cta: `${d > 1 ? tr('{d} días', { d }) : 'Mañana'}`, color: '#2a5ad8', tag: d > 1 ? tr('{d} DÍAS', { d }) : tr('MAÑANA'),
        art: `<span class="m5-soon"><span class="m5-sil">${art(BLUELOCK_EVENT.players)}</span><b class="m5-q">?</b></span>`, act: () => this.toast(d > 1 ? tr('La nueva colaboración llega en {d} días', { d }) : tr('La nueva colaboración llega mañana')) });
    }
    // 2.9 (author): InaZurvivors x Desafío Sendokai — the same: its slide once open, before only «Próximamente» and silhouettes
    if (sendokaiActive(now)) slides.unshift({ kicker: tr('COLABORACIÓN · LIMITADO'), title: tr('InaZurvivors x Desafío Sendokai'), text: tr('Zak, Cloe, Kiet, Fenzy y Lon, solo en su banner. Ficha a los cinco y Tampo será tu entrenador. Termina en {x1}.', { x1: this.leftText(sendokaiLeftMs(now)) }), cta: tr('¡Fichar ahora!'), color: BANNERS.sendokai.color, tag: tr('NUEVO'),
      art: `<span class="m5-bl m5-sd">${this.collabLogo('sendokai')}<span class="m5-bl-who">${sdArt()}</span></span>`, act: () => { this.gachaBanner = 'sendokai'; this.gacha(); } });
    else if (sendokaiUpcoming(now)) {
      const d = sendokaiDaysToStart(now);
      slides.unshift({ kicker: tr('PRÓXIMAMENTE'), title: tr('Nueva colaboración'), text: d > 1 ? tr('Faltan {d} días. ¿Quiénes serán?', { d }) : tr('¡Mañana! ¿Quiénes serán?'), cta: `${d > 1 ? tr('{d} días', { d }) : 'Mañana'}`, color: '#ff7a1a', tag: d > 1 ? tr('{d} DÍAS', { d }) : tr('MAÑANA'),
        art: `<span class="m5-soon m5-soon5"><span class="m5-sil">${sdArt()}</span><b class="m5-q">?</b></span>`, act: () => this.toast(d > 1 ? tr('La nueva colaboración llega en {d} días', { d }) : tr('La nueva colaboración llega mañana')) });
    }
    // (author) InaZurvivors x GTA VI: its slide once open; before, the logo, both of them and the date (no silhouettes)
    const gtaArt = () => `<span class="m5-bl m5-gta">${this.collabLogo('gta')}<span class="m5-bl-who">${GTA_EVENT.players.map((id, i) => `<span class="m5-who" style="--i:${i};--aura:${GTA_EVENT.aura[id]}">${this.mug(id, 128 as 64)}</span>`).join('')}</span></span>`;
    if (gtaActive(now)) slides.unshift({ kicker: tr('COLABORACIÓN · LIMITADO'), title: tr('InaZurvivors x GTA VI'), text: tr('Jason y Lucia, Míticos, solo en su banner. Golpe en Leonida: gana con los dos en tu equipo. Termina en {x1}.', { x1: this.leftText(gtaLeftMs(now)) }), cta: tr('¡Fichar ahora!'), color: BANNERS.gta.color, tag: tr('NUEVO'),
      art: gtaArt(), act: () => { this.gachaBanner = 'gta'; this.gacha(); } });
    else if (gtaUpcoming(now)) {
      const d = gtaDaysToStart(now);
      slides.unshift({ kicker: tr('PRÓXIMA COLABORACIÓN'), title: tr('InaZurvivors x GTA VI'), text: tr('Jason y Lucia llegan el {when} con la Temporada 2 del pase.', { when: this.gtaWhen() }), cta: tr('Ver la presentación'), color: BANNERS.gta.color, tag: d > 1 ? tr('{d} DÍAS', { d }) : tr('MAÑANA'),
        art: gtaArt(), act: () => this.gtaPresentation() });
    }
    // 2.1 (author): the season pass — once open, its slide; before, «Próximo pase» with its date and the two stars in silhouette
    const sOpen = activeSeason(now), sNext = upcomingSeason(now);
    if (sOpen) slides.unshift({ kicker: tr('{x1} · PASE', { x1: sOpen.name.toUpperCase() }), title: sOpen.subtitle, text: tr('{LEVELS} niveles jugando partidas. Llave normal en la tienda, llave dorada en los rivales: {x2} al instante y {x3} en el nivel 100. Termina en {x1}.', { LEVELS, x1: this.leftText(seasonEnd(sOpen) - +now), x2: this.byId.get(sOpen.stars[0])?.name ?? '?', x3: this.byId.get(sOpen.stars[1])?.name ?? '?' }),
      cta: tr('Ver el pase'), color: '#ffcc2a', tag: tr('NUEVO'), art: `<span class="m5-sp">${this.m.pase ? `<img class="m5-key" src="${this.m.pase.dorada}" alt="">` : ''}${art(sOpen.stars)}</span>`, act: () => this.seasonScreen() });
    else if (sNext) {
      const d = daysTo(seasonStart(sNext), now), when = new Date(seasonStart(sNext)).toLocaleString(locale(), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' });
      slides.unshift({ kicker: tr('PRÓXIMO PASE'), title: `${sNext.name}: ${sNext.subtitle}`, text: tr('Llega el {when}: {LEVELS} niveles, una llave normal y una dorada, y dos futbolistas nuevos. ¿Quiénes serán?', { when, LEVELS }),
        cta: d > 1 ? tr('{d} días', { d }) : 'Mañana', color: '#ffcc2a', tag: d > 1 ? tr('{d} DÍAS', { d }) : tr('MAÑANA'),
        art: `<span class="m5-soon"><span class="m5-sil">${art(sNext.stars)}</span><b class="m5-q">?</b></span>`, act: () => (sNext.id === 'T2' ? this.gtaPresentation() : this.devlog('pase-temporada-1')) });
    }
    // (author) Rango Z: the Tuesday update at 12:00; before it, the days left, then a week of «Nuevo»
    if (!rankZOpen(now)) slides.unshift({ kicker: tr('PRÓXIMAMENTE · MARTES 12:00'), title: tr('Rango Z'), text: tr('Más allá del X: más difícil que nada, más puntos en el ranking y las mejores recompensas. {rankZCountdown}.', { rankZCountdown: this.rankZCountdown(true) }),
      cta: this.rankZCountdown(), color: '#ff2a45', tag: rankZDaysLeft(now) > 1 ? tr('{rankZDaysLeft} DÍAS', { rankZDaysLeft: rankZDaysLeft(now) }) : tr('MAÑANA'), art: `<span class="m5-big m5-rz">${zEmblem()}</span>`, act: () => this.toast(tr('El Rango Z llega el martes 10 a las 12:00 · {rankZCountdown}', { rankZCountdown: this.rankZCountdown(true) })) });
    else if (rankZLeftMs(now) === 0 && +now - Date.parse('2026-11-10T12:00:00+01:00') < 7 * 86_400_000) slides.unshift({ kicker: tr('NUEVO RANGO'), title: tr('Rango Z'), text: tr('Más allá del X. Recompensas ×3,2, 60 fichas la primera victoria por arena, 3 Fichas EG por mapa y ×7 de puntos en el ranking.'),
      cta: tr('¡Atrévete!'), color: '#ff2a45', tag: tr('NUEVO'), art: `<span class="m5-big m5-rz">${zEmblem()}</span>`, act: () => { this.save.difficulty = 'Z'; this.persist(); this.mapSelect(); } });
    // a saga machine in the spotlight, a different one each day
    const b = featuredMachine(now); // (author) and its good rarities are likelier today (banners.FEATURED_BOOST)
    slides.push({ kicker: tr('MÁQUINA DESTACADA DE HOY'), title: BANNERS[b].label, text: BANNERS[b].tagline, cta: tr('¡A fichar!'), color: BANNERS[b].color, tag: tr('HOY'),
      art: art(featured(bannerPool(this.m.roster, b), 3).map((p) => p.id)), act: () => { this.gachaBanner = b; this.gacha(); } });
    if (eventActive(now)) slides.push({ kicker: tr('EVENTO'), title: tr('Banners de leyenda'), text: tr('Banners y marcos de perfil por tiempo limitado.'), cta: tr('Ver el evento'), color: '#ffd84a', tag: tr('EVENTO'), art: `<span class="m5-big m5-mis">${this.misArt('event')}</span>`, act: () => this.pennantEvent() });
    if (this.byId.has(ROAD_PRIZE_ID)) slides.push({ kicker: tr('MODO DESAFÍO'), title: tr('Road to Fútbol Frontier'), text: tr('Gana en Máxima y llévate a Noah Froste.'), cta: tr('Jugar el camino'), color: '#ff8a2a', tag: tr('EXCLUSIVO'),
      art: art([ROAD_PRIZE_ID], 160), act: () => this.roadScreen() });
    // 3.4 (author: «puedes quitar ... juegos del clan»): the Juegos del Clan slide is gone
    // 3.4 (author: «puedes quitar ... crea tu tierlist»): the tierlist slide is gone
    if (news) slides.push({ kicker: `NOTICIAS · ${VERSION_LABEL}`, title: news.title, text: news.summary, cta: tr('Leer más'), color: '#4fb3ff', tag: this.save.devlogSeen !== newsKey() ? tr('NUEVO') : undefined,
      art: `<span class="m5-big">${uiIcon('news')}</span>`, act: () => this.devlog() });
    // 2.0 (author) opened the carousel with the update's slide; 3.3 (author: «que deje de salir el anuncio de la 2.0 arriba»): gone
    // 2.2 (author): the Sector Quinto, first: choose a side for good; afterwards, the side's week
    if (sectorOpen(now)) {
      const sd = this.save.sector?.side, wk = weeklyDecree(now);
      const logos = this.m.sector ? `<span class="m5-sq"><img src="${this.m.sector.sector}" alt=""><b>${this.uiPiece('vs') || 'VS'}</b><img src="${this.m.sector.resistencia}" alt=""></span>` : '';
      slides.unshift(sd
        ? { kicker: tr('SECTOR QUINTO · SEMANA {x1}', { x1: (sectorWeek(now) ?? 0) + 1 }), title: tr('Tu bando: {x1}', { x1: SIDES[sd].name }), text: tr('{x1}Cada victoria suma para tu bando; el jueves a las 12:00 se cuenta la semana.', { x1: wk ? tr('{element} +20 % esta semana. ', { element: wk.element }) : '' }),
          cta: tr('Ver la semana'), color: SIDES[sd].color, tag: tr('SEMANA'), art: logos, act: () => void this.sectorScreen() }
        : { kicker: tr('NUEVO · SECTOR QUINTO'), title: tr('¿Sector Quinto o Resistencia?'), text: tr('Elige tu bando para toda la temporada. Cada semana gana el que mejor juegue: marco, fichas, monedas y copias de sus tres estrellas.'),
          cta: tr('Elegir bando'), color: '#3f6bff', tag: tr('NUEVO'), art: logos, act: () => void this.sectorScreen() });
    }
    // 2.1 (author): the season pass (or its teaser) leads the carousel
    const sp = slides.findIndex((x) => x.kicker === tr('PRÓXIMO PASE') || x.kicker.endsWith(tr('{x1} · PASE', { x1: '' }))); // 2.3: the kickers are translated
    if (sp > 0) slides.unshift(...slides.splice(sp, 1));
    // 2.2: until the player has a side, «elige tu bando» goes before the pass; afterwards right behind it
    const sq = slides.findIndex((x) => x.kicker.includes(tr('SECTOR QUINTO')));
    if (sq > 0) slides.splice(this.save.sector?.side ? 1 : 0, 0, ...slides.splice(sq, 1));
    // 2.6 (author: «que se vea en el menu el banner de coming soon del victory road con los mugshots»): first of all
    // 3.4 (author: «puedes quitar el de victory road antiguo»): the 2.6 teaser slide is gone (the 3.4 one is below)
    // 2.9 (author: «que salga como principal»): the new collab's slide, open or still a secret, goes first
    const sd = slides.findIndex((x) => x.art.includes('m5-sd') || x.art.includes('m5-soon5'));
    if (sd > 0) slides.unshift(...slides.splice(sd, 1));
    // 3.0 (author): La Piedra Alius, before anything else: «Próximamente» with the date, then the update itself
    const stoneArt = `<span class="m5-al">${this.stoneIcon(92)}<span class="m5-al-who">${['kira', 'byron', 'nosaka'].map((k, i) => { const a = ALIUS_BY_KEY.get(k); return a ? `<span style="--i:${i}">${this.aliusMug(a, 104)}</span>` : ''; }).join('')}</span></span>`;
    // 3.3 (author): the old «NUEVA VERSIÓN» slide of the 3.0 is gone too (the Altar has its own tile); only the teaser
    // before the 25th stays, for an old clock
    if (!aliusOpen(now)) slides.unshift({ kicker: tr('PRÓXIMAMENTE · 25 NOV 12:00'), title: tr('InaZurvivors 3.0 · La Piedra Alius'), text: tr('Algo ha caído del cielo y algunos futbolistas ya no son los mismos. Faltan {x1}.', { x1: this.leftText(aliusLeftMs(now)) }),
      cta: tr('Ver el avance'), color: '#9a4dff', tag: '3.0', art: stoneArt.replace('m5-al"', 'm5-al m5-al-soon"'), act: () => this.launch30(true) });
    // (author) the Banner de la comunidad: today 12:00, a week; its slide goes first while it is on (before: «hoy a las 12:00»)
    const cmArt = `<span class="m5-cm">${COMMUNITY_BANNER.players.slice(0, 5).map((id, i) => `<span class="m5-who" style="--i:${i}">${this.mug(id, 128 as 64)}</span>`).join('')}</span>`;
    if (communityActive(now)) slides.unshift({ kicker: tr('LA COMUNIDAD HA VOTADO'), title: tr('Banner de la comunidad'), text: tr('Los 10 futbolistas más votados, con fichas normales. Termina en {x1}.', { x1: this.leftText(communityLeftMs(now)) }), cta: tr('¡Fichar ahora!'), color: '#ffd23f', tag: tr('NUEVO'),
      art: cmArt, act: () => { this.gachaBanner = 'comunidad'; this.gacha(); } });
    else if (communityUpcoming(now)) slides.unshift({ kicker: tr('HOY · 12:00'), title: tr('Banner de la comunidad'), text: tr('Los 10 más votados llegan hoy a las 12:00, con fichas normales.'), cta: tr('Ver los votados'), color: '#ffd23f', tag: tr('HOY'),
      art: cmArt, act: () => this.gtaPresentation() });
    // (author) InaZurvivors x GTA VI goes first, before and while it is open
    const gi = slides.findIndex((x) => x.art.includes('m5-gta'));
    if (gi > 0) slides.unshift(...slides.splice(gi, 1));
    const ci = slides.findIndex((x) => x.art.includes('m5-cm')); // the community's week: it goes before everything
    if (ci > 0 && communityActive(now)) slides.unshift(...slides.splice(ci, 1));
    // (author) 3.3: the Discord, the first slide of the version
    slides.unshift({ kicker: tr('NUEVA VERSIÓN · 3.3'), title: tr('¡InaZurvivors tiene Discord!'), text: tr('Únete al servidor: novedades antes que nadie, ideas, bugs y la comunidad del juego.'),
      cta: tr('Unirme'), color: '#5865f2', tag: '3.3', // (author) with Discord's big head in front of the logo
      art: `<span class="m5-dc m5-dcmug"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${DISCORD_PATH}"/></svg>${art([DISCORD_ID], 160)}</span>`,
      act: () => { window.open(DISCORD_URL, '_blank', 'noopener,noreferrer'); } });
    // 3.3: the Twitch streams, right after the Discord: the Entrenador Twitch in front of the Twitch logo; it opens the Twitch window
    slides.splice(1, 0, { kicker: tr('NUEVO · DIRECTOS DE TWITCH'), title: tr('¡Recompensas en los directos de Twitch!'), text: tr('Vincula tu cuenta, mira los directos y gana monedas, drops y el Entrenador Twitch.'),
      cta: tr('Vincular'), color: '#9146ff', tag: 'TWITCH',
      art: `<span class="m5-dc m5-dcmug m5-tw"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TWITCH_PATH}"/></svg><span class="m5-who" style="--i:0"><span class="mug" style="width:160px;height:160px;background-image:url(${this.coachTex(TWITCH_COACH)});background-size:100% 100%"></span></span></span>`,
      act: () => this.twitchModal() });
    // 3.4 (author: «el banner del carrusel ya saldrá para verlo y salta a la noticia»): Victory Road with the author's banner,
    // first of all until its machine opens; (author: «el de boku no hero (solo el banner) y que salga próximamente») second
    if (+now < Date.parse(BNH_SOON_END)) slides.unshift({ kicker: tr('PRÓXIMAMENTE'), title: tr('InaZurvivors x My Hero Academia'), text: tr('La colaboración con My Hero Academia llega muy pronto.'),
      cta: tr('Muy pronto'), color: '#2a6bff', tag: tr('MUY PRONTO'), art: `<span class="m5-full m5-full-bnh"><img class="m5-full-bg" src="art/bnh/promo.webp" alt=""><span class="m5-full-logos"><img src="art/logo/logo.png" alt="InaZurvivors"><i>×</i><img src="art/bnh/logo.webp" alt="My Hero Academia"></span></span>`,
      act: () => this.toast(tr('La colaboración con My Hero Academia llega muy pronto.')) });
    // (author: «añade el banner para avisar de la colabo con el rogue ... los logos con el x con ambos. Solo la info»): 1 January, provisional
    // (author: «el banner solo de la promoción de navidad que hicimos para el 31 ... que se use como los otros»): info only
    // (author: «solo el banner, sin fecha»): just the picture and its button, no text over it
    if (+now < Date.parse(NY_SOON_END)) slides.unshift({ kicker: '', title: tr('Evento de Año Nuevo'), text: '',
      cta: tr('Evento de Año Nuevo'), color: '#ffd23f', art: `<span class="m5-full m5-full-ny"><img class="m5-full-bg" src="art/anonuevo/banner-top.webp" alt=""></span>`,
      act: () => (newYearOpen(serverNow()) ? this.newYearLogin() : this.toast(tr('El evento de Año Nuevo llega muy pronto.'))) });
    if (!this.rogueOn()) slides.unshift({ kicker: tr('HOY · A LAS 12:00'), title: tr('InaZurvivors x Inazuma Rogue'), text: tr("Colaboración con Inazuma Rogue: se abre hoy a las 12:00 (hora de España)."),
      cta: tr('Ver el tráiler'), color: '#7ad83a', tag: tr('HOY'), art: `<span class="m5-full m5-full-rogue"><img class="m5-full-bg" src="art/rogue/banner.webp" alt=""><span class="m5-full-logos"><img src="art/logo/logo.png" alt="InaZurvivors"><i>×</i><img src="art/rogue/logo.webp" alt="Inazuma Rogue"></span></span>`,
      act: () => { window.open(ROGUE_EVENT.trailer, '_blank', 'noopener,noreferrer'); } });
    if (vrIsNew(now)) slides.unshift({ kicker: tr('NUEVO · VICTORY ROAD'), title: tr('InaZurvivors 3.4 · Victory Road'), text: tr('Los diez futbolistas de Victory Road ya están en su máquina, con Niké y el Animador como Espíritus Guerreros y Destin de entrenador.'),
      cta: tr('¡Fichar ahora!'), color: '#19c3b4', tag: tr('NUEVO'), art: `<span class="m5-full m5-full-vr"><img class="m5-full-bg" src="art/vr/banner.webp" alt=""></span>`,
      act: () => { this.gachaBanner = 'vr'; this.gacha(); } });
    // 3.94: Rango Ω, a week of «Nuevo» like the Z had
    if (rankOOpen(now) && +now - Date.parse(RANK_O_OPENS) < 7 * 86_400_000) slides.unshift({ kicker: tr('NUEVO RANGO'), title: tr('Rango Ω'), text: tr('Por encima del Z. Recompensas ×4,5, 100 fichas la primera victoria por arena, 5 Fichas EG por mapa y ×10 de puntos en el ranking.'),
      cta: tr('¡Atrévete!'), color: '#ffd23f', tag: tr('NUEVO'), art: `<span class="m5-big m5-rz">${omegaEmblem()}</span>`, act: () => { this.save.difficulty = 'O'; this.persist(); this.mapSelect(); } });
    // 3.3: el evento de Año Nuevo, mientras se juega su partido
    if (nyActive(now)) slides.unshift({ kicker: tr('EVENTO · AÑO NUEVO'), title: tr('¡Feliz 2027!'), text: tr('Partido especial en la estación de Inazuma: gana Monedas de Año Nuevo y cámbialas por Piedras Alius, Fichas EG, una Moneda de Despertar y tickets para elegir colaboradores. Termina en {x1}.', { x1: this.leftText(nyLeftMs(now)) }),
      cta: tr('¡A jugar!'), color: '#ffd23f', tag: tr('EVENTO'), art: `<span class="m5-full m5-full-ny"><img class="m5-full-bg" src="art/anonuevo/banner-top.webp" alt=""></span>`, act: () => this.nyScreen() });
    if (!vrOpen(now)) slides.unshift({ kicker: tr('PRÓXIMAMENTE · 22 DIC 12:00'), title: tr('InaZurvivors 3.4 · Victory Road'), text: tr('Diez futbolistas de Victory Road con su propia máquina, Niké y el Animador como Espíritus Guerreros y Destin de entrenador. Faltan {x1}.', { x1: this.leftText(vrLeftMs(now)) }),
      cta: tr('Ver la noticia'), color: '#19c3b4', tag: '3.4', art: `<span class="m5-full m5-full-vr"><img class="m5-full-bg" src="art/vr/banner.webp" alt=""></span>`,
      act: () => this.devlog('version-3.4') });
    // 3.41: the Inaz-Lotería goes first while its code lasts
    const li = slides.findIndex((x) => x.art.includes('m5-full-lot'));
    if (li > 0 && lotteryCodeOpen(now)) slides.unshift(...slides.splice(li, 1));
    // 3.5 (author): the game installs as an app; the slide installs it right away when the browser allows it, else opens its news
    // 3.8 (author): on Windows, the launcher with its installer
    if (+now < Date.parse(PC_SLIDE_END) && canGetPc()) slides.unshift({ kicker: tr('NUEVO · VERSIÓN 3.8'), title: tr('InaZurvivors para PC'),
      text: tr('Tu mismo club, ahora con launcher propio.'),
      cta: tr('Descargar gratis'), color: '#ff1028', art: `<span class="m5-full"><img class="m5-full-bg" src="art/v38/banner.webp" alt=""></span>`,
      act: () => this.pcModal() });
    else if (+now < Date.parse(V35_SLIDE_END) && !isInstalledApp()) slides.unshift({ kicker: tr('NUEVO · VERSIÓN 3.5'), title: tr('¡Instala InaZurvivors!'),
      text: tr('Con su icono y su propia ventana, en PC y en el móvil. El mismo juego y la misma partida.'),
      cta: canInstall() ? tr('Instalar ahora') : tr('Cómo instalarlo'), color: '#3fd46a', tag: '3.5', art: `<span class="m5-full m5-full-v35"><img class="m5-full-bg" src="art/v35/banner.webp" alt=""></span>`,
      act: () => { if (canInstall()) void this.installApp(); else this.devlog('version-3.5'); } });
    // 3.9 (author): the Tienda de skins with the author's banner; no text over the portraits, only its button
    if (+now < Date.parse(SKINS_SLIDE_END)) slides.unshift({ kicker: '', title: tr('Tienda de skins'), text: '', cta: tr('SKINS'), color: '#ffc834', tag: tr('NUEVO'),
      art: '<span class="m5-full m5-full-ny m5-full-sk"><img class="m5-full-bg" src="art/tienda/skins-banner.webp" alt=""></span>', act: () => this.skins() });
    // 3.42 (author): thanks for the 300 players and 400+ accounts, with the author's banner; a tap gives the gift (once), first of all
    if (thanks300Open(now) && !thanks300Claimed(this.save)) slides.unshift({ kicker: tr('REGALO PARA TODOS'), title: tr('¡Gracias por los 300 jugadores y más de 400 cuentas!'),
      text: tr('Toca y llévate 5 ×10 gratis de Victory Road, 5 Piedras Alius, 5 Fichas EG y 10.000 fichas de evento.'),
      cta: tr('¡Recoger regalo!'), color: '#ffcc2a', tag: tr('GRATIS'), art: `<span class="m5-full m5-full-g300"><img class="m5-full-bg" src="art/gracias300/banner.webp" alt=""></span>`,
      act: () => void this.thanks300Claim() });
    if (onlineConfigured() && this.save.onlineName && (this.referral?.done ?? 0) < REFERRAL_MAX) slides.push({ kicker: tr('PREMIO PARA LOS DOS'), title: tr('Trae a un amigo'),
      text: tr('{x1} por cada amigo que empiece a jugar con tu enlace.', { x1: this.referralPrize(REFERRAL_EACH) }), cta: tr('Mi enlace'), color: '#1fae6a', art: art(squadOf(this.save, this.byId).slice(0, 3).map((p) => p.id)), act: () => void this.friendsScreen() });
    const xp = this.xPost; // 3.9: the post on X with a code inside, before everything else
    if (xPostOpen(xp, now)) slides.unshift({ kicker: tr('NUEVO POST EN X'), title: xp.code ? tr('¡Código especial escondido en el post!') : tr('¡Nuevo post en X!'),
      text: xp.code ? tr('Encuéntralo y canjéalo en «Códigos».') : tr('Míralo en la cuenta de InaZurvivors.'), cta: tr('Ver el post'), color: '#ffd23f', tag: xp.code ? tr('CÓDIGO') : tr('NUEVO'),
      art: `<span class="m5-full m5-full-x"><img class="m5-full-bg" src="art/tienda/skins-banner.webp" alt=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${X_PATH}"/></svg></span>`,
      act: () => { window.open(xPostUrl(xp), '_blank', 'noopener'); } });
    // evento Inazuma Rogue: con el menú temático, su banner va el primero
    if (this.rogueThemed()) { const i = slides.findIndex((x) => x.title === 'InaZurvivors × Inazuma Rogue'); if (i > 0) slides.unshift(...slides.splice(i, 1)); }
    return slides;
  }
  private promoHtml(slides: ReturnType<App['promoSlides']>) {
    const i = this.promoIndex % slides.length;
    return `<section class="m5-promo" id="m5promo" style="--pc:${slides[i].color}"><div class="m5-track">${slides.map((s, k) => `<button class="m5-slide${k === i ? ' on' : ''}" data-promo="${k}" style="--pc:${s.color}" ${k === i ? '' : 'tabindex="-1" aria-hidden="true"'}>
        <span class="m5-bg"></span><i class="m5-shine"></i><span class="m5-art">${s.art}</span>
        <span class="m5-txt"><small>${esc(s.kicker)}</small><b>${esc(s.title)}</b><span>${esc(s.text)}</span><em class="m5-cta">${esc(s.cta)} ›</em></span>${s.tag ? `<span class="m5-tag">${esc(s.tag)}</span>` : ''}</button>`).join('')}</div>
      <div class="m5-dots">${slides.map((_s, k) => `<i class="${k === i ? 'on' : ''}" data-pdot="${k}"></i>`).join('')}</div>
      <button class="m5-arrow l" data-pmove="-1" aria-label="${tr('Anterior')}">‹</button><button class="m5-arrow r" data-pmove="1" aria-label="${tr('Siguiente')}">›</button></section>`;
  }
  private wirePromo(slides: ReturnType<App['promoSlides']>) {
    const box = document.getElementById('m5promo');
    if (!box) return;
    window.clearInterval(this.promoTimer);
    const go = (k: number) => {
      this.promoIndex = (k + slides.length) % slides.length;
      box.style.setProperty('--pc', slides[this.promoIndex].color);
      box.querySelectorAll<HTMLElement>('.m5-slide').forEach((el, j) => { const on = j === this.promoIndex; el.classList.toggle('on', on); el.tabIndex = on ? 0 : -1; el.setAttribute('aria-hidden', String(!on)); });
      box.querySelectorAll<HTMLElement>('[data-pdot]').forEach((el, j) => el.classList.toggle('on', j === this.promoIndex));
    };
    const restart = () => {
      window.clearInterval(this.promoTimer);
      this.promoTimer = window.setInterval(() => { if (!document.body.contains(box)) { window.clearInterval(this.promoTimer); return; } if (!document.hidden) go(this.promoIndex + 1); }, 5500);
    };
    restart();
    let downX: number | null = null, swiped = false;
    box.addEventListener('pointerdown', (e) => { downX = e.clientX; swiped = false; });
    box.addEventListener('pointerup', (e) => {
      if (downX === null) return;
      const dx = e.clientX - downX; downX = null;
      if (Math.abs(dx) > 40) { swiped = true; go(this.promoIndex + (dx < 0 ? 1 : -1)); restart(); sfx('whoosh'); }
    });
    this.on('[data-pdot]', 'click', (e, el) => { e.stopPropagation(); go(Number(el.dataset.pdot)); restart(); }, box);
    this.on('[data-pmove]', 'click', (e, el) => { e.stopPropagation(); go(this.promoIndex + Number(el.dataset.pmove)); restart(); sfx('click'); }, box);
    this.on('[data-promo]', 'click', (_e, el) => { if (swiped) { swiped = false; return; } window.clearInterval(this.promoTimer); sfx('click'); slides[Number(el.dataset.promo)].act(); }, box);
  }

  // ---- 1.93 (author): clans — create or join (by request or open), the clan's screen and its management, the
  // Juegos del Clan (3 a day on the clan arena, in the clan's kit), weekly prizes and missions, the clan shop
  private clanMap: MapInfo | null = null;
  private clanMatch = false;
  /** evento Inazuma Rogue: la partida en juego y a quién devolverle el resultado */
  private rogueMatch: { n: number; hard?: boolean; help?: number; end: (r: RogueMatchEnd) => void } | null = null;
  /** 3.3: the Partido de Año Nuevo: its arena and whether the run being played is one */
  private nyMap: MapInfo | null = null;
  private nyMatch = false;
  private clanData: MyClan | null | undefined;
  private clanTab: 'clan' | 'juegos' | 'ranking' | 'tienda' | 'mejoras' | 'admin' = 'clan';
  private clanQuery = '';

  private clanCrest(crest: string, size = 40) {
    const src = crest ? this.emblemOf(crest) : '';
    return `<span class="cl-crest" style="width:${size}px;height:${size}px">${src ? `<img src="${src}" alt="">` : uiIcon('team')}</span>`;
  }
  private clanTag(role: ClanRole) { return `<em class="cl-tag r-${role}">${CLAN_ROLE_LABEL[role]}</em>`; }
  private clanBagHtml(bag: ClanBag, empty = '') {
    const parts = CLAN_ITEMS.filter((it) => (bag[it.id] ?? 0) > 0).map((it) => `<span class="cl-item r-${it.rarity}" title="${esc(it.name)}">${this.icon(it.icon, 1.5)}<b>${bag[it.id]}</b></span>`);
    return parts.join('') || empty;
  }
  private clanChipHtml() {
    const c = this.save.clanSeen;
    return c ? `${this.clanCrest(c.crest, 26)}<span><small>${tr('MI CLAN')}</small><b>${esc(c.name)}</b><em>${tr('{x1}{x2} pts', { x1: c.pos ? `#${c.pos} · ` : '', x2: c.points.toLocaleString(locale()) })}</em></span>`
      : `<span class="cl-crest" style="width:26px;height:26px">${uiIcon('team')}</span><span><small>${tr('CLANES')}</small><b>${tr('Únete a un clan')}</b><em>${tr('Juegos del Clan')}</em></span>`;
  }
  private clanCrestChoices() { return [...new Set(this.m.mainTeams ?? [])].filter((t) => this.emblemOf(t)); }
  private clanKitChoices() { return ['', ...Object.keys(this.m.kits ?? {})]; }

  /** the clan screen: loads the player's clan from the server first */
  async clanScreen(tab?: App['clanTab']) {
    if (tab) this.clanTab = tab;
    setMusicContext('menu');
    if (!onlineConfigured() || !signedIn()) {
      this.show(`<div class="screen clan-screen">${this.titlebar(tr('Clanes'), tr('Menú'))}<div class="panel cl-intro"><h3>${tr('{x1}Clanes', { x1: uiIcon('team') })}</h3>
        <p>${tr('Crea un clan o únete a uno, jugad los <b>Juegos del Clan</b> en la Colina de los Cerezos y competid cada semana por premios: fichas para varios ×10, monedas y futbolistas Míticos, Legendarios y Épicos.')}</p>
        <p class="note">${tr('Para entrar en un clan conéctate con tu cuenta y reserva tu nombre en Perfil.')}</p><button class="btn big" id="clprof">${tr('Ir a Perfil')}</button></div></div>`);
      this.on('[data-back]', 'click', () => this.mainMenu());
      document.getElementById('clprof')!.addEventListener('click', () => this.profile());
      return;
    }
    if (this.clanData === undefined) this.show(`<div class="screen clan-screen">${this.titlebar(tr('Clanes'), tr('Menú'))}<div class="panel"><div class="note">${tr('Cargando tu clan…')}</div></div></div>`);
    try { this.clanData = await myClan(); } catch { if (this.clanData === undefined) { this.toast(tr('Los clanes no responden ahora')); this.mainMenu(); return; } }
    this.rememberClan();
    if (this.clanData) this.clanHome(); else void this.clanJoinScreen();
  }
  private rememberClan() {
    const c = this.clanData;
    this.save.clanSeen = c ? { name: c.name, crest: c.crest, pos: c.pos ?? null, points: Number(c.weekPoints) || 0 } : null;
    this.persist();
  }

  /** no clan yet: found one (15.000 coins) or look for one and ask to join */
  private async clanJoinScreen() {
    const crests = this.clanCrestChoices(), kits = this.clanKitChoices();
    const sample = this.unlockedRoster()[0];
    this.show(`<div class="screen clan-screen">${this.titlebar(tr('Clanes'), tr('Menú'))}
      <div class="cl-grid">
        <div class="panel cl-create"><h3>${tr('{x1}Fundar un clan', { x1: uiIcon('crown') })} <small>${CLAN_COST.toLocaleString(locale())} ◉</small></h3>
          <label class="cl-field">${tr('Nombre')}<input id="clname" maxlength="20" placeholder="${tr('De 3 a 20 caracteres')}"></label><small class="cl-err" id="clnameerr"></small>
          <div class="cl-field">${tr('Escudo')}<div class="cl-crests" id="clcrests">${crests.map((t, i) => `<button class="iconpick${i === 0 ? ' on' : ''}" data-ccrest="${esc(t)}" title="${esc(teamLabel(t))}"><img src="${this.emblemOf(t)}" alt=""></button>`).join('')}</div></div>
          <label class="cl-field">${tr('Equipación')}<select id="clkit">${kits.map((k) => `<option value="${esc(k)}">${esc(k ? teamLabel(k) : 'Raimon')}</option>`).join('')}</select></label>
          <div class="cl-kitprev" id="clkitprev">${sample ? charCanvas(sample.id, 3, 12, '', '') : ''}</div>
          <button class="btn big" id="clcreate" ${this.save.coins >= CLAN_COST ? '' : 'disabled'}>${this.save.coins >= CLAN_COST ? tr('Fundar por {x1} ◉', { x1: CLAN_COST.toLocaleString(locale()) }) : `Necesitas ${CLAN_COST.toLocaleString(locale())} ◉`}</button>
          <p class="note">${tr('Tus compañeros jugarán los Juegos del Clan con esta equipación. El nombre pasa un filtro de palabras prohibidas.')}</p></div>
        <div class="panel cl-find"><h3>${tr('{x1}Buscar clan', { x1: uiIcon('target') })}</h3>
          <div class="filters"><input id="clq" placeholder="${tr('Nombre del clan')}" value="${esc(this.clanQuery)}"><button class="btn small blue" id="clqgo">${tr('Buscar')}</button></div>
          <div id="clmyreq"></div><div class="cl-list" id="cllist"><div class="note">${tr('Cargando…')}</div></div></div>
      </div></div>`);
    mountPreviews();
    this.on('[data-back]', 'click', () => this.mainMenu());
    let crest = crests[0] ?? '';
    this.on('[data-ccrest]', 'click', (_e, el) => { crest = el.dataset.ccrest!; document.querySelectorAll('[data-ccrest]').forEach((b) => b.classList.toggle('on', b === el)); sfx('click'); });
    const kitSel = document.getElementById('clkit') as HTMLSelectElement;
    kitSel.addEventListener('change', () => { if (sample) { document.getElementById('clkitprev')!.innerHTML = charCanvas(sample.id, 3, 12, '', kitSel.value); mountPreviews(); } });
    const nameIn = document.getElementById('clname') as HTMLInputElement;
    nameIn.addEventListener('input', () => { document.getElementById('clnameerr')!.textContent = nameIn.value ? clanNameProblem(nameIn.value) ?? '' : ''; });
    document.getElementById('clcreate')!.addEventListener('click', async (e) => {
      const b = e.currentTarget as HTMLButtonElement;
      const bad = clanNameProblem(nameIn.value);
      if (bad) { document.getElementById('clnameerr')!.textContent = bad; return; }
      if (this.save.coins < CLAN_COST) return;
      b.disabled = true;
      try {
        await clanCreate(nameIn.value.trim().replace(/\s+/g, ' '), crest, kitSel.value);
        this.save.coins -= CLAN_COST; this.persist();
        sfx('legend'); if (this.save.settings.particles !== 'desactivado') confetti(80);
        this.toast(tr('¡Clan {trim} fundado!', { trim: nameIn.value.trim() }));
        this.clanTab = 'clan'; void this.clanScreen();
      } catch (err) { document.getElementById('clnameerr')!.textContent = clanError(String((err as Error)?.message ?? err)); b.disabled = false; }
    });
    const search = async () => {
      const box = document.getElementById('cllist');
      if (!box) return;
      try {
        const [rows, mine] = await Promise.all([clanSearch(this.clanQuery), myClanRequests().catch(() => [])]);
        if (!document.body.contains(box)) return;
        const asked = new Set(mine.map((r) => r.id));
        document.getElementById('clmyreq')!.innerHTML = mine.length ? `<div class="cl-myreq"><small>${tr('TUS SOLICITUDES')}</small>${mine.map((r) => `<span>${this.clanCrest(r.crest, 20)}${esc(r.name)}<button class="btn small blue" data-clcancel="${r.id}">${tr('Cancelar')}</button></span>`).join('')}</div>` : '';
        box.innerHTML = rows.map((c) => `<div class="cl-row"><span class="cl-tap cl-row-main" data-clanid="${c.id}" title="${tr('Ver el clan')}">${this.clanCrest(c.crest, 36)}<span class="cl-row-tx"><b>${esc(c.name)}</b><small>${tr('{members}/{CLAN_MAX} miembros · {x1} pts esta semana · {x2}', { members: c.members, CLAN_MAX, x1: Number(c.week_points ?? 0).toLocaleString(locale()), x2: c.mode === 'abierto' ? 'Abierto' : tr('Con solicitud') })}</small></span></span>
          ${asked.has(c.id) ? '<em class="cl-pend">Solicitud enviada</em>' : c.members >= CLAN_MAX ? '<em class="cl-pend">Lleno</em>' : `<button class="btn small" data-cljoin="${c.id}">${c.mode === 'abierto' ? 'Unirse' : 'Solicitar'}</button>`}</div>`).join('')
          || `<div class="note">${tr('No hay clanes con ese nombre. ¡Funda el tuyo!')}</div>`;
        this.on('[data-cljoin]', 'click', async (_e, el) => {
          (el as HTMLButtonElement).disabled = true;
          try {
            const r = await clanRequest(Number(el.dataset.cljoin));
            if (r === 'joined') { sfx('evolve'); this.toast(tr('¡Ya eres del clan!')); void this.clanScreen('clan'); }
            else { sfx('click'); this.toast(tr('Solicitud enviada: el líder o un oficial la aceptará')); void search(); }
          } catch (err) { this.toast(clanError(String((err as Error)?.message ?? err))); (el as HTMLButtonElement).disabled = false; }
        }, box);
        this.bindClans(box);
        this.on('[data-clcancel]', 'click', async (_e, el) => { await clanCancelRequest(Number(el.dataset.clcancel)).catch(() => undefined); void search(); });
      } catch { box.innerHTML = `<div class="note">${tr('La búsqueda no responde ahora.')}</div>`; }
    };
    const q = document.getElementById('clq') as HTMLInputElement;
    document.getElementById('clqgo')!.addEventListener('click', () => { this.clanQuery = q.value; void search(); });
    q.addEventListener('keydown', (e) => { if (e.key === 'Enter') { this.clanQuery = q.value; void search(); } });
    void search();
  }

  /** the player's clan: a header, then Clan · Juegos · Ranking · Tienda (· Administrar for leaders and officers) */
  private clanHome() {
    const c = this.clanData!;
    const manager = c.me === 'lider' || c.me === 'oficial';
    if (this.clanTab === 'admin' && !manager) this.clanTab = 'clan';
    const left = Math.max(0, CLAN_RUNS_PER_DAY - c.runsToday);
    const tabs: [App['clanTab'], string, number][] = [['clan', 'Clan', 0], ['juegos', tr('Juegos del Clan'), left], ['ranking', 'Ranking', 0], ['tienda', 'Tienda', 0], ['mejoras', tr('Mejoras'), 0], ...(manager ? [['admin', 'Administrar', c.requests] as [App['clanTab'], string, number]] : [])];
    const sample = this.unlockedRoster()[0];
    this.show(`<div class="screen clan-screen">${this.titlebar(tr('Mi clan'), 'Menú')}
      <div class="cl-head"><div class="cl-head-art">${this.clanCrest(c.crest, 84)}${sample ? `<span class="cl-head-kit">${charCanvas(sample.id, 3, 12, '', c.kit)}</span>` : ''}</div>
        <div class="cl-head-tx"><small>${tr('CLAN · {x1}', { x1: c.mode === 'abierto' ? tr('ABIERTO') : tr('CON SOLICITUD') })}</small><b>${esc(c.name)}</b>
          <span class="cl-head-tags">${this.clanTag(c.me)}<span>${uiIcon('team')}${c.members}/${CLAN_MAX}</span><span>${uiIcon('shirt')}${esc(c.kit ? teamLabel(c.kit) : 'Raimon')}</span></span></div>
        <div class="cl-head-score"><small>${tr('ESTA SEMANA')}</small><b>${Number(c.weekPoints).toLocaleString(locale())}</b><em>${c.pos ? tr('Puesto {pos} de {clans}', { pos: c.pos, clans: c.clans }) : tr('Sin puntos aún')}</em><i>${tr('Cierra en {x1}', { x1: this.leftText(clanWeekLeftMs(serverNow())) })}</i></div></div>
      <div class="tl-tabs cl-tabs">${tabs.map(([id, label, n]) => `<button class="tab${this.clanTab === id ? ' on' : ''}" data-cltab="${id}">${label}${n ? `<span class="m4-badge">${n}</span>` : ''}</button>`).join('')}</div>
      <div id="clbody"></div></div>`);
    mountPreviews();
    this.on('[data-back]', 'click', () => this.mainMenu());
    this.on('[data-cltab]', 'click', (_e, el) => { this.clanTab = el.dataset.cltab as App['clanTab']; sfx('click'); this.clanHome(); });
    const body = document.getElementById('clbody')!;
    if (this.clanTab === 'clan') this.clanTabClan(body);
    else if (this.clanTab === 'juegos') this.clanTabGames(body);
    else if (this.clanTab === 'ranking') void this.clanTabRanking(body);
    else if (this.clanTab === 'tienda') this.clanTabShop(body);
    else if (this.clanTab === 'mejoras') this.clanTabUpgrades(body);
    else void this.clanTabAdmin(body);
  }

  private clanTabClan(body: HTMLElement) {
    const c = this.clanData!;
    const done = (m: ClanMission) => Number(m.progress) >= Number(m.goal);
    const played = c.roster.some((m) => m.username === this.save.onlineName && m.week > 0);
    body.innerHTML = `<div class="cl-grid">
      <div class="panel"><h3>${tr('{x1}Miembros', { x1: uiIcon('team') })} <small>${c.members}/${CLAN_MAX}</small></h3><div class="cl-members">${c.roster.map((m) => `<div class="cl-mem${m.username === this.save.onlineName ? ' me' : ''}">
          ${this.clanTag(m.role)}<b>${esc(m.username)}</b><span class="cl-dots" title="${tr('Partidas de hoy')}">${Array.from({ length: CLAN_RUNS_PER_DAY }, (_x, i) => `<i class="${i < m.today ? 'on' : ''}"></i>`).join('')}</span><em>${tr('{x1} pts', { x1: Number(m.week).toLocaleString(locale()) })}</em></div>`).join('')}</div>
        <button class="btn small blue cl-leave" id="clleave">${tr('Salir del clan')}</button></div>
      <div class="panel"><h3>${tr('{x1}Misiones del clan', { x1: uiIcon('missions') })} <small>${tr('semanales')}</small></h3><div class="cl-missions">${c.missions.map((m) => { const pc = Math.min(100, Math.round(Number(m.progress) / Math.max(1, Number(m.goal)) * 100));
          return `<div class="cl-mis${done(m) ? ' done' : ''}${m.claimed ? ' claimed' : ''}"><span class="cl-mis-tx"><b>${esc(CLAN_MISSION_TEXT[m.id] ?? m.id)}</b><small>${Number(m.progress).toLocaleString(locale())} / ${Number(m.goal).toLocaleString(locale())}</small><i class="cl-bar"><i style="width:${pc}%"></i></i></span>
          <span class="cl-mis-rw">${m.coins ? `${m.coins.toLocaleString(locale())} ◉` : ''}${m.tokens ? tr(' · {tokens} fichas', { tokens: m.tokens }) : ''}</span>
          ${m.claimed ? '<em class="cl-pend">Cobrada</em>' : `<button class="btn small" data-clmis="${m.id}" ${done(m) && played ? '' : 'disabled'}>${tr('Cobrar')}</button>`}</div>`; }).join('')}</div>
        <p class="note">${tr('Cobra cada miembro que haya jugado al menos una partida del clan esta semana. Se reinician los lunes.')}</p></div></div>`;
    this.on('[data-clmis]', 'click', async (_e, el) => {
      (el as HTMLButtonElement).disabled = true;
      try {
        const r = await clanClaimMission(el.dataset.clmis!);
        this.save.coins += r.coins; this.save.tokens += r.tokens; this.persist();
        sfx('powerup'); this.toast(tr('+{x1} ◉ · +{tokens} fichas', { x1: r.coins.toLocaleString(locale()), tokens: r.tokens }));
        void this.clanScreen();
      } catch (err) { this.toast(clanError(String((err as Error)?.message ?? err))); }
    }, body);
    document.getElementById('clleave')!.addEventListener('click', (e) => this.armed(e.currentTarget as HTMLElement, async () => {
      try { await clanLeave(); this.clanData = null; this.rememberClan(); this.toast(tr('Has salido del clan')); void this.clanScreen(); } catch (err) { this.toast(clanError(String((err as Error)?.message ?? err))); }
    }));
  }

  private clanTabGames(body: HTMLElement) {
    const c = this.clanData!;
    const left = Math.max(0, CLAN_RUNS_PER_DAY - c.runsToday);
    const squad = squadOf(this.save, this.byId);
    const mp = this.clanMap;
    body.innerHTML = `<div class="cl-grid">
      <div class="panel cl-games"><div class="cl-games-art">${mp?.minimapTexture ? `<img src="${mp.minimapTexture}" alt="">` : ''}<span><small>${tr('ARENA EXCLUSIVA DE CLANES')}</small><b>${esc(mp?.name ?? tr('Juegos del Clan'))}</b></span></div>
        <p>${tr('{x1} Juegas con <b>{x2}</b> ({x3}) y tu Rango actual (<b>{difficulty}</b>{x4}', { x1: esc(mp?.blurb ?? ''), x2: tr('la equipación del clan'), x3: esc(c.kit ? teamLabel(c.kit) : 'Raimon'), difficulty: rankLetter(this.save.difficulty), x4: tr('): cuanto más alto, más puntos.') })}</p>
        <div class="cl-left"><span class="cl-dots big">${Array.from({ length: CLAN_RUNS_PER_DAY }, (_x, i) => `<i class="${i < c.runsToday ? 'on' : ''}"></i>`).join('')}</span><b>${left ? tr('Te queda tu partida de hoy') : tr('Ya has jugado tu partida de hoy: vuelve mañana')}</b></div>
        <button class="btn big cl-play" id="clplay" ${left && squad.length && mp ? '' : 'disabled'}>${tr('{x1}¡Jugar por el clan!', { x1: uiIcon('play') })}</button>
        <p class="note">${tr('Puntos: rivales derrotados, tiempo aguantado, daño y +300 por ganar, por el Rango (C ×1 · B ×1,25 · A ×1,5 · S ×1,8 · X ×2,2 · Z ×2,8). La partida da sus monedas y fichas normales y, además, objetos del clan.')}</p></div>
      <div class="panel"><h3>${tr('{x1}Objetos del clan', { x1: uiIcon('gift') })}</h3><div class="cl-bag">${CLAN_ITEMS.map((it) => `<span class="cl-item big r-${it.rarity}" title="${esc(it.name)}">${this.icon(it.icon, 2.5)}<b>${this.save.clanItems?.[it.id] ?? 0}</b><small>${esc(it.name)}</small></span>`).join('')}</div>
        <p class="note">${tr('Caen en los Juegos del Clan: 3 cada 60 rivales, 9 más si ganas y más cuanto más alto el Rango. Se gastan en la Tienda del clan.')}</p>
        <button class="btn blue" id="clshop">${tr('Ir a la tienda')}</button></div></div>`;
    document.getElementById('clplay')?.addEventListener('click', () => this.clanPlay());
    document.getElementById('clshop')!.addEventListener('click', () => { this.clanTab = 'tienda'; this.clanHome(); });
  }

  private async clanTabRanking(body: HTMLElement) {
    const c = this.clanData!;
    const prizes = (Object.entries(CLAN_PRIZES) as [ClanTier, (typeof CLAN_PRIZES)[ClanTier]][]).map(([t, p]) => `<div class="cl-prize t-${t}"><b>${p.label}</b><span>${tr('{tokens} fichas · {eg} Fichas EG · {x1} ◉', { tokens: p.tokens, eg: p.eg, x1: p.coins.toLocaleString(locale()) })}</span><small>${p.players.map((x) => `${x.n} ${x.label}`).join(' · ')}</small></div>`).join('');
    body.innerHTML = `<div class="cl-grid"><div class="panel"><h3>${tr('{x1}Ranking de la semana', { x1: uiIcon('crown') })}</h3><div id="clrank" class="cl-list"><div class="note">${tr('Cargando…')}</div></div></div>
      <div class="panel"><h3>${tr('{x1}Premios del lunes', { x1: uiIcon('trophy') })}</h3><div class="cl-prizes">${prizes}</div><p class="note">${tr('Los recibe cada miembro que jugó al menos una partida por el clan esa semana (TOP 1 el primero, TOP 3 hasta el 3.º, TOP 8 hasta el 8.º, el resto si sumó puntos). Se cobran al entrar al menú.')}</p>
        <h3>${tr('{x1}La semana pasada', { x1: uiIcon('clock') })}</h3><div id="cllast" class="cl-list"><div class="note">${tr('Cargando…')}</div></div></div></div>`;
    try {
      const [rows, last] = await Promise.all([clanRanking(), clanLastWeek()]);
      const box = document.getElementById('clrank'), lb = document.getElementById('cllast');
      if (!box || !lb) return;
      box.innerHTML = rows.map((r) => `<div class="cl-row cl-tap${r.id === c.id ? ' me' : ''}" data-clanid="${r.id}" title="${tr('Ver el clan')}"><span class="cl-pos t-${tierOfPos(Number(r.pos))}">${r.pos}</span>${this.clanCrest(r.crest, 30)}<span class="cl-row-tx"><b>${esc(r.name)}</b><small>${tr('{members} miembros', { members: r.members })}</small></span><em>${tr('{x1} pts', { x1: Number(r.points).toLocaleString(locale()) })}</em></div>`).join('') || `<div class="note">${tr('Nadie ha jugado aún esta semana.')}</div>`;
      lb.innerHTML = last.map((r) => `<div class="cl-row cl-tap" data-clan="${esc(r.name)}" title="${tr('Ver el clan')}"><span class="cl-pos t-${r.tier}">${r.pos}</span><span class="cl-row-tx"><b>${esc(r.name)}</b></span><em>${tr('{x1} pts', { x1: Number(r.points).toLocaleString(locale()) })}</em></div>`).join('') || `<div class="note">${tr('Aún no hay semanas cerradas.')}</div>`;
      this.bindClans(box); this.bindClans(lb); // 2.01: tap a clan to see its card
    } catch { const box = document.getElementById('clrank'); if (box) box.innerHTML = `<div class="note">${tr('El ranking no responde ahora.')}</div>`; }
  }

  private clanTabShop(body: HTMLElement) {
    const week = clanWeekKey(serverNow());
    const offers = clanShop(week, clanUpg(this.save, 'almacen'));
    const bag = this.save.clanItems ?? {};
    const costHtml = (cost: ClanBag) => CLAN_ITEMS.filter((it) => cost[it.id]).map((it) => `<span class="cl-item${(bag[it.id] ?? 0) >= (cost[it.id] ?? 0) ? '' : ' short'}" title="${esc(it.name)}">${this.icon(it.icon, 1.25)}<b>${cost[it.id]}</b></span>`).join('');
    const ic = (n: string) => `<img class="tn-art" src="art/tienda/${n}.webp" alt="">`; // 3.73: tools/tienda_iconos.py
    const rarOf = (o: ClanOffer) => o.kind === 'jugador' ? o.rarity : o.kind === 'pennant' ? PENNANT_BY_ID.get(o.pennant)!.rarity : o.kind === 'alius' || o.kind === 'despertar' ? 'legendario' : o.kind === 'eg' || o.id === 'monedas-xl' || o.id === 'fichas' ? 'epico' : o.kind === 'cambio' || o.id === 'monedas-l' ? 'raro' : 'comun';
    const GROUPS: [string, ClanOffer['kind'][]][] = [[tr('Banners y marcos del clan'), ['pennant']], [tr('Futbolistas'), ['jugador']], [tr('Recursos'), ['monedas', 'fichas', 'eg', 'alius', 'train', 'despertar']], [tr('Cambio de objetos'), ['cambio']]];
    const art = (o: ClanOffer) => o.kind === 'monedas' ? `${ic(o.id)}<b>${tr('{x1} monedas', { x1: o.coins.toLocaleString(locale()) })}</b>`
      : o.kind === 'fichas' ? `${ic(o.tokens >= 100 ? 'fichas' : 'fichas-s')}<b>${tr('{tokens} fichas', { tokens: o.tokens })}</b>${o.tokens >= 100 ? `<small>${tr('un ×10')}</small>` : ''}`
      : o.kind === 'eg' ? `${ic('eg')}<b>${tr('{egTokens} Ficha EG', { egTokens: o.egTokens })}</b><small>${tr('Espíritus Guerreros')}</small>`
      : o.kind === 'alius' ? `<span class="cl-off-ic alius">${this.stoneIcon(34)}</span><b>${tr('{n} Piedra Alius', { n: o.stones })}</b><small>${tr('Altar Alius')}</small>`
      : o.kind === 'train' ? `${ic('train')}<b>${tr('{n} fichas de entrenamiento', { n: o.train })}</b>`
      : o.kind === 'despertar' ? `${ic('despertar')}<b>${tr('{n} Moneda de Despertar', { n: o.awaken })}</b><small>${tr('Despierta a un futbolista')}</small>`
      : o.kind === 'cambio' ? `<span class="cl-off-ic swap">${CLAN_ITEMS.filter((it) => o.give[it.id]).map((it) => this.icon(it.icon, 2)).join('')}</span><b>${CLAN_ITEMS.filter((it) => o.give[it.id]).map((it) => `${o.give[it.id]} ${esc(it.name)}`).join(' · ')}</b><small>${tr('Cambio de objetos')}</small>`
      : o.kind === 'pennant' ? (() => { const d = PENNANT_BY_ID.get(o.pennant)!; return `${isFrame(d) ? `<span class="fr-prev">${this.framed(this.frameFace(), d.id)}</span>` : `<span class="pn-prev">${pennantRibbon(d)}</span>`}<b>${esc(d.name)}</b><small>${tr('{x1} exclusivo', { x1: isFrame(d) ? 'Marco' : 'Banner' })}</small>`; })()
      : `${ic(`carta-${o.rarity}`)}<b>${tr('Futbolista')}</b><small>${esc(o.label)}</small>`;
    body.innerHTML = `<div class="panel cl-shop cl-shop2"><header class="cl-sign"><img class="cl-sign-logo" src="art/tienda/logo-clan.webp" alt=""><span><h3>${tr('{x1}Tienda del clan', { x1: '' })}</h3><small>${uiIcon('clock')} ${tr('se renueva en {x1}', { x1: this.leftText(clanWeekLeftMs(serverNow())) })}</small></span></header>
      <div class="cl-bag small">${this.clanBagHtml(bag, `<span class="note">${tr('Aún no tienes objetos: juega los Juegos del Clan.')}</span>`)}</div>
      ${GROUPS.map(([title, kinds]) => `<h4 class="cl-sec">${title}</h4><div class="cl-offers">${offers.filter((o) => kinds.includes(o.kind)).map((o) => { const left = o.stock - boughtThisWeek(this.save, week, o.id); const owned = o.kind === 'pennant' && hasPennant(this.save, o.pennant);
        return `<div class="cl-off k-${o.kind}${left <= 0 || owned ? ' out' : ''}" style="--rc:${RARITY_COLOR[rarOf(o)]}">${art(o)}<div class="cl-off-cost">${costHtml(o.cost)}</div><small class="cl-stock">${owned ? tr('Ya lo tienes') : `Quedan ${left}/${o.stock}`}</small>
          <button class="btn small" data-cloff="${o.id}" ${left > 0 && !owned && canPay(this.save, o.cost) ? '' : 'disabled'}>${tr('Canjear')}</button></div>`; }).join('')}</div>`).join('')}</div>`;
    this.on('[data-cloff]', 'click', (_e, el) => {
      const o = offers.find((x) => x.id === el.dataset.cloff);
      if (!o || !canPay(this.save, o.cost) || boughtThisWeek(this.save, week, o.id) >= o.stock) return;
      payBag(this.save, o.cost); recordBuy(this.save, week, o.id);
      if (o.kind === 'monedas') { this.save.coins += o.coins; this.toast(`+${o.coins.toLocaleString(locale())} ◉`); }
      else if (o.kind === 'fichas') { this.save.tokens += o.tokens; this.toast(tr('+{tokens} fichas', { tokens: o.tokens })); }
      else if (o.kind === 'eg') { this.save.egTokens = (this.save.egTokens ?? 0) + o.egTokens; this.toast(tr('+{egTokens} Ficha EG', { egTokens: o.egTokens })); }
      else if (o.kind === 'alius') { aliusState(this.save).stones += o.stones; this.toast(tr('+{n} Piedra Alius', { n: o.stones })); }
      else if (o.kind === 'train') { this.save.trainTokens = (this.save.trainTokens ?? 0) + o.train; this.toast(tr('+{n} fichas de entrenamiento', { n: o.train })); }
      else if (o.kind === 'despertar') { this.save.awakenCoins = (this.save.awakenCoins ?? 0) + o.awaken; this.toast(tr('+{n} Moneda de Despertar', { n: o.awaken })); }
      else if (o.kind === 'cambio') { addBag(this.save, o.give); this.toast(tr('Objetos cambiados')); }
      else if (o.kind === 'pennant') { givePennant(this.save, o.pennant); this.toast(tr('¡{x1}! Póntelo en tu Perfil.', { x1: PENNANT_BY_ID.get(o.pennant)?.name })); }
      this.persist(); sfx('powerup');
      if (o.kind === 'jugador') {
        const p = clanPlayer(this.m.roster, o.odds, Math.random);
        if (p) { const res = addCopy(this.save, p); this.persist(); void this.capsuleShow([{ player: p, ...res }], tr('Tienda del clan')).then(() => void this.clanScreen('tienda')); return; }
      }
      this.clanHome();
    }, body);
  }

  /** 3.2 (author: «añade mejoras»): the Mejoras del clan, bought level by level with the clan items */
  private clanTabUpgrades(body: HTMLElement) {
    const bag = this.save.clanItems ?? {};
    const costHtml = (cost: ClanBag) => CLAN_ITEMS.filter((it) => cost[it.id]).map((it) => `<span class="cl-item${(bag[it.id] ?? 0) >= (cost[it.id] ?? 0) ? '' : ' short'}" title="${esc(it.name)}">${this.icon(it.icon, 1.25)}<b>${cost[it.id]}</b></span>`).join('');
    body.innerHTML = `<div class="panel cl-shop"><h3>${tr('{x1}Mejoras del clan', { x1: uiIcon('perks') })} <small>${tr('son tuyas: se quedan aunque cambies de clan')}</small></h3>
      <div class="cl-bag small">${this.clanBagHtml(bag, `<span class="note">${tr('Aún no tienes objetos: juega los Juegos del Clan.')}</span>`)}</div>
      <div class="cl-upgs">${CLAN_UPGRADES.map((u) => { const lv = clanUpg(this.save, u.id), top = lv >= u.max, cost = top ? {} : u.cost(lv);
        return `<div class="cl-upg${top ? ' top' : ''}"><span class="cl-upg-ic">${this.icon(u.icon, 2.5)}</span><div class="cl-upg-tx"><b>${esc(u.name)} <em>${tr('Nv. {lv}/{max}', { lv, max: u.max })}</em></b>
          <span class="cl-upg-lv">${Array.from({ length: u.max }, (_x, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span>
          <small>${lv ? esc(u.text(lv)) : tr('Sin mejorar')}${top ? '' : ` → <b>${esc(u.text(lv + 1))}</b>`}</small></div>
          ${top ? `<em class="cl-pend">${tr('Al máximo')}</em>` : `<div class="cl-off-cost">${costHtml(cost)}</div><button class="btn small" data-clupg="${u.id}" ${canPay(this.save, cost) ? '' : 'disabled'}>${tr('Mejorar')}</button>`}</div>`; }).join('')}</div>
      <p class="note">${tr('Los objetos del clan caen en los Juegos del Clan. Con las mejoras caen más y mejores, la tienda tiene más existencias y las partidas del clan pagan más.')}</p></div>`;
    this.on('[data-clupg]', 'click', (_e, el) => {
      if (!buyClanUpg(this.save, el.dataset.clupg as ClanUpgId)) return;
      this.persist(); sfx('powerup'); this.toast(tr('¡Mejora comprada!'));
      this.clanHome();
    }, body);
  }

  private async clanTabAdmin(body: HTMLElement) {
    const c = this.clanData!;
    const lead = c.me === 'lider';
    const crests = this.clanCrestChoices(), kits = this.clanKitChoices();
    const act = (m: ClanMember) => {
      if (m.username === this.save.onlineName) return `<em class="cl-pend">${tr('Tú')}</em>`;
      const b: string[] = [];
      if (lead && m.role === 'miembro') b.push(`<button class="btn small" data-clrole="${esc(m.username)}" data-r="oficial">${tr('Ascender a oficial')}</button>`);
      if (lead && m.role === 'oficial') b.push(`<button class="btn small blue" data-clrole="${esc(m.username)}" data-r="miembro">${tr('Quitar oficial')}</button>`);
      if (lead) b.push(`<button class="btn small blue" data-clrole="${esc(m.username)}" data-r="lider">${tr('Ceder liderazgo')}</button>`);
      if (lead || m.role === 'miembro') b.push(`<button class="btn small danger" data-clkick="${esc(m.username)}">${tr('Expulsar')}</button>`);
      return b.join('');
    };
    body.innerHTML = `<div class="cl-grid">
      <div class="panel"><h3>${tr('{x1}Solicitudes', { x1: uiIcon('gift') })} <small>${c.requests}</small></h3><div id="clreqs" class="cl-list"><div class="note">${tr('Cargando…')}</div></div></div>
      <div class="panel"><h3>${tr('{x1}Miembros y rangos', { x1: uiIcon('team') })}</h3><div class="cl-members admin">${c.roster.map((m) => `<div class="cl-mem${m.username === this.save.onlineName ? ' me' : ''}">${this.clanTag(m.role)}<b>${esc(m.username)}</b><span class="cl-acts">${act(m)}</span></div>`).join('')}</div>
        <p class="note">${tr('El líder lo gestiona todo. Los oficiales aceptan solicitudes y pueden expulsar a miembros.')}</p></div>
      ${lead ? `<div class="panel cl-edit"><h3>${tr('{x1}Ajustes del clan', { x1: uiIcon('cog') })}</h3>
        <label class="cl-field">${tr('Nombre')}<input id="clename" maxlength="20" value="${esc(c.name)}"></label><small class="cl-err" id="cleerr"></small>
        <div class="cl-field">${tr('Escudo')}<div class="cl-crests">${crests.map((t) => `<button class="iconpick${c.crest === t ? ' on' : ''}" data-ecrest="${esc(t)}" title="${esc(teamLabel(t))}"><img src="${this.emblemOf(t)}" alt=""></button>`).join('')}</div></div>
        <label class="cl-field">${tr('Equipación')}<select id="clekit">${kits.map((k) => `<option value="${esc(k)}" ${k === c.kit ? 'selected' : ''}>${esc(k ? teamLabel(k) : 'Raimon')}</option>`).join('')}</select></label>
        <label class="cl-field">${tr('Entrada')}<select id="clemode"><option value="solicitud" ${c.mode === 'solicitud' ? 'selected' : ''}>${tr('Con solicitud (aceptáis vosotros)')}</option><option value="abierto" ${c.mode === 'abierto' ? 'selected' : ''}>${tr('Abierto (entra cualquiera)')}</option></select></label>
        <button class="btn big" id="clesave">${tr('Guardar cambios')}</button></div>` : ''}</div>`;
    const err = (e: unknown) => this.toast(clanError(String((e as Error)?.message ?? e)));
    this.on('[data-clrole]', 'click', (_e, el) => this.armed(el, async () => { try { await clanSetRole(el.dataset.clrole!, el.dataset.r as ClanRole); sfx('click'); void this.clanScreen('admin'); } catch (e) { err(e); } }), body);
    this.on('[data-clkick]', 'click', (_e, el) => this.armed(el, async () => { try { await clanKick(el.dataset.clkick!); void this.clanScreen('admin'); } catch (e) { err(e); } }), body);
    let crest = c.crest;
    this.on('[data-ecrest]', 'click', (_e, el) => { crest = el.dataset.ecrest!; body.querySelectorAll('[data-ecrest]').forEach((b) => b.classList.toggle('on', b === el)); }, body);
    document.getElementById('clesave')?.addEventListener('click', async (e) => {
      const name = (document.getElementById('clename') as HTMLInputElement).value.trim().replace(/\s+/g, ' ');
      const bad = name !== c.name ? clanNameProblem(name) : null;
      if (bad) { document.getElementById('cleerr')!.textContent = bad; return; }
      (e.currentTarget as HTMLButtonElement).disabled = true;
      try {
        await clanUpdate(name !== c.name ? name : null, crest, (document.getElementById('clekit') as HTMLSelectElement).value, (document.getElementById('clemode') as HTMLSelectElement).value as 'abierto' | 'solicitud');
        sfx('powerup'); this.toast(tr('Clan actualizado')); void this.clanScreen('admin');
      } catch (x) { document.getElementById('cleerr')!.textContent = clanError(String((x as Error)?.message ?? x)); (e.currentTarget as HTMLButtonElement).disabled = false; }
    });
    try {
      const reqs = await clanRequests();
      const box = document.getElementById('clreqs');
      if (!box) return;
      box.innerHTML = reqs.map((r) => `<div class="cl-row"><span class="cl-row-tx"><b>${esc(r.username)}</b><small>${new Date(r.created_at).toLocaleString(locale())}</small></span>
        <button class="btn small" data-clans="${esc(r.username)}" data-ok="1">${tr('Aceptar')}</button><button class="btn small blue" data-clans="${esc(r.username)}" data-ok="">${tr('Rechazar')}</button></div>`).join('') || `<div class="note">${tr('No hay solicitudes pendientes.')}</div>`;
      this.on('[data-clans]', 'click', async (_e, el) => {
        (el as HTMLButtonElement).disabled = true;
        try { await clanAnswer(el.dataset.clans!, !!el.dataset.ok); sfx(el.dataset.ok ? 'evolve' : 'click'); void this.clanScreen('admin'); } catch (e) { err(e); void this.clanScreen('admin'); }
      }, box);
    } catch (e) { const box = document.getElementById('clreqs'); if (box) box.innerHTML = `<div class="note">${esc(clanError(String((e as Error)?.message ?? e)))}</div>`; }
  }

  /** a Juegos del Clan match: the squad, on the clan arena, in the clan's kit */
  private clanPlay() {
    const c = this.clanData;
    const squad = squadOf(this.save, this.byId);
    if (!c || !this.clanMap) return;
    if (c.runsToday >= CLAN_RUNS_PER_DAY) { this.toast(CLAN_ERRORS.clan_daily_limit); return; }
    if (!squad.length) { this.captainSelect(); return; }
    this.clanMatch = true;
    this.startRun(this.clanMap.id, [squad[0]], squad);
  }

  // ---- 3.3 (author): el evento de Año Nuevo (systems/newYear.ts): su partido, su tienda y la Pool de colaboraciones
  private nyCoinIcon(size = 16) { return `<img class="ny-ico" src="art/anonuevo/moneda.png" alt="${tr('Monedas de Año Nuevo')}" style="width:${size}px;height:${size}px">`; }
  private nyTicketIcon(size = 16) { return `<img class="ny-ico" src="art/anonuevo/ticket.png" alt="${tr('Ticket de evento')}" style="height:${size}px;width:auto">`; }
  /** el Partido de Año Nuevo: el equipo de siempre en la plaza de la estación de Inazuma */
  private nyPlay() {
    const now = serverNow();
    if (!nyActive(now) || !this.nyMap) { this.toast(nyUpcoming(now) ? tr('El evento de Año Nuevo empieza el 31 de diciembre a las 12:00.') : tr('El Partido de Año Nuevo ha terminado.')); return; }
    const squad = squadOf(this.save, this.byId);
    if (!squad.length) { this.captainSelect(); return; }
    this.nyMatch = true;
    this.startRun(this.nyMap.id, [squad[0]], squad);
  }
  /** end of the New Year match: the normal results with its coins on top (results() reads nyMatch) */
  private nyEnd(r: RunResult & { level: number }) {
    try { this.results(r); } finally { this.nyMatch = false; }
  }
  private nyItemArt(id: NyItemId) {
    switch (id) {
      case 'alius': return this.stoneIcon(34);
      case 'eg': return this.egIcon(34);
      case 'awaken': return '<img class="ny-ico" src="art/anonuevo/despertar.png" alt="" style="width:46px;height:46px">';
      case 'coins': return '<b class="ny-coins">◉</b>';
      case 'ticket': return this.nyTicketIcon(36);
    }
    const pn = NY_ITEM.get(id)?.pennant ?? '';
    return pn.startsWith('marco-') ? `<span class="ny-pn ny-fr">${frameSvg(pn, !hasFrameArt(pn))}</span>` : `<span class="ny-pn">${pennantSvg(pn, 46)}</span>`;
  }
  /** la pantalla del evento: el partido, las monedas y los tickets, la tienda y la Pool */
  private nyScreen() {
    const now = serverNow();
    if (!nyShopOpen(now) && !nyTickets(this.save)) { this.toast(nyUpcoming(now) ? tr('El evento de Año Nuevo empieza el 31 de diciembre a las 12:00.') : tr('El evento de Año Nuevo ha terminado.')); return; }
    const open = nyActive(now), shop = nyShopOpen(now);
    const card = (it: (typeof NY_SHOP)[number]) => {
      const left = nyLeft(this.save, it.id), err = nyCanBuy(this.save, it.id, now);
      return `<div class="ny-item${left ? '' : ' sold'}"><span class="ny-art">${this.nyItemArt(it.id)}</span><b>${esc(it.label)}</b><small>${esc(it.desc)}</small>
        <span class="ny-stock">${left ? tr('Quedan {n} de {m}', { n: left, m: it.stock }) : tr('Agotado')}</span>
        <button class="btn small${err === 'monedas' ? ' blue' : ''}" data-nybuy="${it.id}"${err ? ' disabled' : ''}>${left ? `${this.nyCoinIcon(14)} ${it.price}` : '✔'}</button></div>`;
    };
    const items = NY_SHOP.filter((it) => !it.pennant).map(card).join('');
    const pns = NY_SHOP.filter((it) => it.pennant).map(card).join('');
    this.show(`<div class="screen ny-screen">${this.titlebar(tr('Año Nuevo'), 'Menú')}
      <img class="ny-top" src="art/anonuevo/banner-top.webp" alt="${tr('Evento de Año Nuevo')}">
      <div class="panel ny-head"><div class="ny-title"><small>${tr('EVENTO · 31 DE DICIEMBRE → 4 DE ENERO')}</small><b>${tr('¡Feliz 2027!')}</b>
        <span>${open ? tr('El partido termina en {x1}', { x1: this.leftText(nyLeftMs(now)) }) : shop ? tr('Partido terminado · la tienda cierra en {x1}', { x1: this.leftText(nyShopLeftMs(now)) }) : tr('Evento terminado · aún te quedan tickets')}</span></div>
        <div class="ny-wallet"><span>${this.nyCoinIcon(26)}<b>${nyCoins(this.save)}</b><small>${tr('Monedas de Año Nuevo')}</small></span><span>${this.nyTicketIcon(22)}<b>${nyTickets(this.save)}</b><small>${tr('Tickets de evento')}</small></span></div>
        <div class="ny-acts"><button class="btn big" id="nyplay"${open ? '' : ' disabled'}>${tr('▶ Partido de Año Nuevo')}</button><button class="btn blue" id="nypool">${tr('Pool de colaboraciones')}</button></div></div>
      <p class="note ny-how">${tr('Juega en la plaza de la estación de Inazuma: los rivales sueltan Monedas de Año Nuevo (cada minijefe {m} y el jefe {b}) y ganar suma {w}. Solo sirven en esta tienda, que sigue abierta un día más que el partido.', { m: NY_DROPS.miniboss, b: NY_DROPS.boss, w: NY_DROPS.win })} ${tr('Cada partido da {n} como mucho.', { n: NY_MATCH_MAX })}</p>
      ${shop ? `<div class="ny-shop">${items}</div><h3 class="ny-sub">${tr('Banners y marcos de festividades')}</h3><div class="ny-shop ny-pns">${pns}</div>` : ''}</div>`, 'ny-mode');
    this.on('[data-back]', 'click', () => this.mainMenu());
    document.getElementById('nyplay')?.addEventListener('click', () => this.nyPlay());
    document.getElementById('nypool')?.addEventListener('click', () => this.nyPool());
    this.on('[data-nybuy]', 'click', (_e, el) => { (el as HTMLButtonElement).disabled = true; void this.nyBuyItem(el.dataset.nybuy as NyItemId); });
  }
  /** una compra: las monedas y las piedras se apuntan antes en el servidor (si no, el tope de la nube las recortaría) */
  private async nyBuyItem(id: NyItemId) {
    const it = NY_ITEM.get(id);
    if (!it || nyCanBuy(this.save, id, serverNow())) { this.nyScreen(); return; }
    if (it.server && onlineConfigured() && signedIn()) {
      const res = await newyearBuy(NEWYEAR.id, id as 'coins' | 'alius').catch(() => null);
      if (res && !res.paid) { this.toast(tr('Tu cuenta ya ha comprado todas las de la tienda.')); this.nyScreen(); return; }
    }
    const err = nyBuy(this.save, id, serverNow());
    this.persist();
    if (!err) { sfx('buy'); this.toast(tr('¡Comprado: {x1}!', { x1: it.label })); }
    this.nyScreen();
  }
  /** la Pool de colaboraciones: un Ticket de evento por futbolista, el que tú elijas (repetir suma una copia) */
  private nyPool() {
    const t = nyTickets(this.save);
    const groups = Object.entries(NY_POOL_SERIES).map(([ex, name]) => {
      const ps = this.m.roster.filter((p) => p.exclusive === ex && inNyPool(p));
      if (!ps.length) return '';
      return `<section class="ny-series"><h3>${esc(name)}</h3><div class="ny-pgrid">${ps.map((p) => { const o = this.save.owned[String(p.id)];
        return `<button class="ny-pc" data-nypick="${p.id}" style="--rc:${RARITY_COLOR[p.rarity]}"${t ? '' : ' disabled'}>${this.mug(p.id, 64)}<b>${esc(p.name)}</b><small>${esc(RARITY_LABEL[p.rarity])} · ${o ? tr('Tienes {n}', { n: o.copies }) : tr('Nuevo')}</small></button>`; }).join('')}</div></section>`;
    }).join('');
    this.show(`<div class="screen ny-screen ny-poolscr">${this.titlebar(tr('Pool de colaboraciones'), 'Año Nuevo')}
      <div class="panel ny-head"><div class="ny-wallet"><span>${this.nyTicketIcon(22)}<b>${t}</b><small>${tr('Tickets de evento')}</small></span></div>
        <p class="note">${t ? tr('Elige a quién te llevas: un ticket por futbolista. Puedes repetir para sumar copias y ascenderlo. Un ticket gastado no se devuelve.') : tr('No te quedan tickets: se compran en la tienda de Año Nuevo.')}</p></div>
      ${groups}</div>`, 'ny-mode');
    this.on('[data-back]', 'click', () => this.nyScreen());
    this.on('[data-nypick]', 'click', (_e, el) => this.nyConfirm(Number(el.dataset.nypick)));
  }
  /** (author) «antes de comprarlos te piden confirmación» */
  private nyConfirm(id: number) {
    const p = this.byId.get(id);
    if (!p || !nyTickets(this.save) || document.querySelector('.ny-confirm')) return;
    const box = document.createElement('div');
    box.className = 'tut-modal ny-confirm';
    box.innerHTML = `<div class="panel"><h2>${tr('¿Gastar un ticket?')}</h2><div class="ny-cwho">${this.mug(p.id, 96)}<b>${esc(p.name)}</b><small>${esc(RARITY_LABEL[p.rarity])}</small></div>
      <p>${this.save.owned[String(p.id)] ? tr('Ya lo tienes: te llevas una copia más para ascenderlo.') : tr('Se une a tu club.')} ${tr('El ticket no se devuelve.')}</p>
      <div class="tut-nav"><button class="btn small blue" id="nyno">${tr('Cancelar')}</button><span class="spacer"></span><button class="btn" id="nyyes">${tr('Gastar 1 ticket')} ${this.nyTicketIcon(14)}</button></div></div>`;
    box.querySelector('#nyno')!.addEventListener('click', () => box.remove());
    box.querySelector('#nyyes')!.addEventListener('click', () => {
      box.remove();
      const got = nySpendTicket(this.save, p);
      if (!got) return;
      this.persist();
      sfx('legend'); confetti(40);
      this.toast(got.isNew ? tr('¡{x1} se une a tu club!', { x1: p.name }) : got.refund ? tr('{x1} repetido: +{n} monedas', { x1: p.name, n: got.refund }) : tr('{x1}: una copia más para ascenderlo', { x1: p.name }), 4000);
      this.nyPool();
    });
    document.body.appendChild(box);
    sfx('reveal');
  }

  /** end of a clan match: the normal results (half coins and fichas), then the points sent and the items found */
  private clanEnd(r: RunResult & { level: number }) {
    r.runId ??= `${Date.now()}`;
    this.results(r);
    this.clanMatch = false;
    const bag = clanDrops({ kills: r.kills, victory: r.victory, rank: r.rank }, Math.random, { botin: clanUpg(this.save, 'botin'), suerte: clanUpg(this.save, 'suerte') });
    addBag(this.save, bag);
    this.persist();
    const box = document.createElement('div');
    box.className = 'modal clan-end';
    const draw = (score: string) => {
      box.innerHTML = `<div class="panel cl-end-card"><small>${tr('JUEGOS DEL CLAN · {x1}', { x1: esc(this.clanData?.name ?? '') })}</small><h2>${r.victory ? tr('¡Victoria para el clan!') : tr('Partida del clan')}</h2>
        <div class="cl-end-score">${score}</div><h3>${tr('Objetos encontrados')}</h3><div class="cl-bag">${this.clanBagHtml(bag, `<span class="note">${tr('Esta vez no ha caído nada.')}</span>`)}</div>
        <div class="cp-actions"><button class="btn big" id="clendok">${tr('Ver el clan')}</button><button class="btn blue" id="clendx">${tr('Cerrar')}</button></div></div>`;
      box.querySelector('#clendok')!.addEventListener('click', () => { box.remove(); void this.clanScreen('juegos'); });
      box.querySelector('#clendx')!.addEventListener('click', () => box.remove());
    };
    draw(`<div class="note">${tr('Enviando los puntos…')}</div>`);
    (document.body.querySelector('#ui') ?? this.root).appendChild(box);
    clanSubmitRun(r.runId, r.kills, r.timeSec, r.damage ?? 0, r.rank ?? 'C', r.victory)
      .then((res) => {
        if (this.clanData) { this.clanData.runsToday += 1; this.clanData.weekPoints = Number(res.weekPoints); }
        this.save.clanSeen = this.save.clanSeen ? { ...this.save.clanSeen, points: Number(res.weekPoints) } : this.save.clanSeen; this.persist();
        sfx('powerup');
        draw(`<b class="cl-pts">${tr('+{x1} pts', { x1: res.points.toLocaleString(locale()) })}</b><span>${tr('El clan suma')} <b>${Number(res.weekPoints).toLocaleString(locale())}</b> ${tr('esta semana · te quedan')} <b>${res.left}</b> ${tr('partidas hoy')}</span>`);
      })
      .catch((err) => draw(`<div class="note">${esc(clanError(String((err as Error)?.message ?? err)))}</div>`));
  }

  /** menu: the clan chip and, once a week, the clan prizes */
  private async fillMenuClan() {
    if (!onlineConfigured() || !signedIn()) return;
    try {
      this.clanData = await myClan();
      this.rememberClan();
      const chip = document.getElementById('m4clan');
      if (chip) chip.innerHTML = this.clanChipHtml();
      const prizes = await clanClaimPrizes();
      if (prizes.length) void this.clanPrizeShow(prizes);
    } catch { /* the chip keeps the last known clan */ }
  }
  private async clanPrizeShow(prizes: ClanPrize[]) {
    const won: PullResult[] = [];
    for (const z of prizes) {
      this.save.coins += z.coins; this.save.tokens += z.tokens;
      this.save.egTokens = (this.save.egTokens ?? 0) + (CLAN_PRIZES[z.tier]?.eg ?? 0); // author: Fichas EG by position
      for (const g of CLAN_PRIZES[z.tier]?.players ?? []) for (let i = 0; i < g.n; i++) {
        const p = clanPlayer(this.m.roster, g.odds, Math.random);
        if (p) won.push({ player: p, ...addCopy(this.save, p) });
      }
    }
    this.persist();
    const box = document.createElement('div');
    box.className = 'modal clan-end';
    box.innerHTML = `<div class="panel cl-end-card"><small>${tr('PREMIOS DE CLAN')}</small><h2>${tr('¡Cierre de la semana!')}</h2>${prizes.map((z) => `<div class="cl-prize t-${z.tier}"><b>${tr('{x1} · puesto {pos}', { x1: CLAN_PRIZES[z.tier]?.label ?? z.tier, pos: z.pos })}</b><span>${esc(z.clan)}</span><small>${tr('+{tokens} fichas · +{x1} Fichas EG · +{x2} ◉ · {x3}', { tokens: z.tokens, x1: CLAN_PRIZES[z.tier]?.eg ?? 0, x2: z.coins.toLocaleString(locale()), x3: (CLAN_PRIZES[z.tier]?.players ?? []).map((g) => `${g.n} ${g.label}`).join(' · ') })}</small></div>`).join('')}
      <div class="cp-actions"><button class="btn big" id="clprok">${won.length ? tr('¡Abrir los fichajes!') : 'Genial'}</button></div></div>`;
    (document.body.querySelector('#ui') ?? this.root).appendChild(box);
    if (this.save.settings.particles !== 'desactivado') confetti(120);
    sfx('legend');
    box.querySelector('#clprok')!.addEventListener('click', () => { box.remove(); if (won.length) void this.capsuleShow(won, tr('Premios de clan')).then(() => this.mainMenu()); });
  }

  // ---- 1.9 (author): tier lists — make your own, publish it, everyone sees the latest ones in the menu
  private tierTab: 'comunidad' | 'crear' = 'comunidad';
  private tierPick: number | null = null;
  private tierQuery = '';
  private tierOwnedOnly = false;
  private tierFeedCache: TierlistRow[] | null = null;

  /** A tier list drawn like a screenshot: coloured tier labels and the bodyshots in each row. */
  /** a footballer of a tierlist: the roster's, or one that only the Modo Duelo has (3.3: Discord, in the «Modo Duelo» topic) */
  private tierById(id: number) { return this.byId.get(id) ?? (DUEL_ONLY_ENTRIES.find((d) => d.id === id) as RosterEntry | undefined); }
  private tierBoard(tiers: Tiers, size = 40, edit = false) {
    return `<div class="tl-board${edit ? ' edit' : ''}">${TIERS.map((k) => `<div class="tl-row" data-tier="${k}" style="--tc:${TIER_COLOR[k]}"><b class="tl-lab">${k}</b>
      <div class="tl-cells">${(tiers[k] ?? []).filter((id) => this.tierById(id)).map((id) => `<span class="tl-p${this.tierPick === id ? ' on' : ''}" data-tp="${id}" ${edit ? 'draggable="true"' : ''} title="${esc(this.tierById(id)!.name)}">${this.mug(id, size as 64)}</span>`).join('')
        || (edit ? `<em class="tl-empty">${tr('Toca un futbolista y luego esta fila')}</em>` : '')}</div></div>`).join('')}</div>`;
  }
  private tierCard(r: TierlistRow, size = 32) {
    const tiers = cleanTiers(r.tiers, (id) => !!this.tierById(id));
    return `<div class="tl-card"><div class="tl-card-head"><b>${esc(topicLabel(r.topic))}</b><small>${tr('de')} <b>${esc(r.username)}</b> · ${new Date(r.updated_at).toLocaleDateString(locale())}</small></div>${this.tierBoard(tiers, size)}</div>`;
  }

  tierlistScreen() {
    setMusicContext('menu');
    const draft = this.save.tierDraft ?? { topic: 'general', tiers: {} };
    const tiers = cleanTiers(draft.tiers, (id) => !!this.tierById(id));
    // the Modo Duelo's topic only while the mode is open
    const topics = TIER_TOPICS.filter((t) => !t.duel || duelOpen());
    const topic = topics.find((t) => t.id === draft.topic) ?? topics[0];
    const placed = new Set(TIERS.flatMap((k) => tiers[k] ?? []));
    const q = this.tierQuery.trim().toLowerCase();
    const owned = new Set([...this.unlockedRoster().map((p) => p.id), ...(this.save.duelPlayers ?? [])]);
    const pool = [...this.m.roster, ...(topic.duel ? DUEL_ONLY_ENTRIES as unknown as RosterEntry[] : [])].filter((p) => !placed.has(p.id) && (!topic.pos || p.position === topic.pos) && (!topic.duel || DUEL_BY_ID.has(p.id)) && (!this.tierOwnedOnly || owned.has(p.id))
      && (!q || p.name.toLowerCase().includes(q))).sort((a, b) => Number(owned.has(b.id)) - Number(owned.has(a.id)) || this.meanOf(b) - this.meanOf(a)).slice(0, 80);
    const n = tierCount(tiers);
    const online = onlineConfigured() && signedIn();
    const body = this.tierTab === 'comunidad'
      ? `<div class="panel"><h3>${tr('{x1}Tierlists de la comunidad', { x1: uiIcon('crown') })} <small>${tr('las últimas publicadas')}</small></h3><div id="tlfeed" class="tl-feed">${onlineConfigured() ? '<div class="note">Cargando…</div>' : `<div class="note">${tr('Disponible con el servicio online.')}</div>`}</div></div>`
      : `<div class="panel tl-editor"><div class="tl-topics">${topics.map((t) => `<button class="pill${t.id === topic.id ? ' on' : ''}" data-ttopic="${t.id}">${esc(t.label)}</button>`).join('')}</div>
          <div class="tl-shot" id="tlshot"><div class="tl-card-head"><b>${esc(topic.label)}</b><small>${tr('de <b>{profileName}</b> · {n}/{TIER_MAX}', { profileName: esc(this.save.profile.name), n, TIER_MAX })}</small></div>${this.tierBoard(tiers, 44, true)}</div>
          <div class="cp-actions"><button class="btn big" id="tlpub" ${n >= TIER_MIN ? '' : 'disabled'}>${n >= TIER_MIN ? tr('Publicar para todos ▶') : tr('Coloca al menos {TIER_MIN}', { TIER_MIN })}</button><button class="btn blue" id="tlclear" ${n ? '' : 'disabled'}>${tr('Vaciar')}</button></div>
          ${online ? '' : `<p class="note">${tr('Para publicarla conéctate con tu cuenta (Perfil). Mientras, se guarda aquí.')}</p>`}</div>
        <div class="panel"><h3>${tr('{x1}Futbolistas', { x1: uiIcon('team') })} <small>${this.tierPick ? `<b>${esc(this.tierById(this.tierPick)?.name ?? '')}</b> ${tr('elegido: toca una fila')}` : tr('toca uno y luego una fila, o arrástralo')}</small></h3>
          <div class="filters"><input id="tlq" placeholder="${tr('Buscar futbolista')}" value="${esc(this.tierQuery)}"><button class="pill${this.tierOwnedOnly ? ' on' : ''}" id="tlowned">${tr('Solo los míos')}</button></div>
          <div class="tl-pool">${pool.map((p) => `<span class="tl-p${this.tierPick === p.id ? ' on' : ''}${owned.has(p.id) ? '' : ' nown'}" data-tp="${p.id}" draggable="true" title="${esc(p.name)}">${this.mug(p.id, 44)}<small>${esc(p.name)}</small></span>`).join('') || `<div class="note">${tr('Nadie con ese nombre.')}</div>`}</div></div>`;
    this.show(`<div class="screen tierlist-screen">${this.titlebar(tr('Tierlists'), tr('Menú'))}
      <div class="tl-tabs"><button class="tab${this.tierTab === 'comunidad' ? ' on' : ''}" data-ttab="comunidad">${tr('{x1}Comunidad', { x1: uiIcon('crown') })}</button><button class="tab${this.tierTab === 'crear' ? ' on' : ''}" data-ttab="crear">${tr('{x1}Crear la mía', { x1: uiIcon('cards') })}</button></div>
      ${body}</div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    this.on('[data-ttab]', 'click', (_e, el) => { this.tierTab = el.dataset.ttab as 'comunidad' | 'crear'; sfx('click'); this.tierlistScreen(); });
    if (this.tierTab === 'comunidad') { void this.fillTierFeed('tlfeed', 20, 40); return; }
    const saveDraft = (t: Tiers, topicId: string = topic.id) => { this.save.tierDraft = { topic: topicId, tiers: t as Record<string, number[]> }; this.persist(); };
    this.on('[data-ttopic]', 'click', (_e, el) => { saveDraft(tiers, el.dataset.ttopic!); sfx('click'); this.tierlistScreen(); });
    const keepScroll = () => { const y = document.querySelector('.screen')?.scrollTop ?? 0; this.tierlistScreen(); const s = document.querySelector('.screen'); if (s) s.scrollTop = y; };
    // tap: pick a footballer (from the pool or a row), then a row puts him there; a picked one tapped again leaves the list
    this.on('[data-tp]', 'click', (e, el) => {
      e.stopPropagation();
      const id = Number(el.dataset.tp);
      if (this.tierPick === id) { this.tierPick = null; if (placed.has(id)) { saveDraft(placeIn(tiers, id, null)); sfx('click'); } }
      else this.tierPick = id;
      keepScroll();
    });
    this.on('.tl-board.edit .tl-row', 'click', (_e, el) => {
      if (this.tierPick === null) return;
      saveDraft(placeIn(tiers, this.tierPick, el.dataset.tier as Tier)); this.tierPick = null; sfx('pickup'); keepScroll();
    });
    // drag and drop (desktop)
    this.on('[data-tp]', 'dragstart', (e, el) => { (e as DragEvent).dataTransfer?.setData('text/plain', el.dataset.tp!); });
    this.on('.tl-board.edit .tl-row', 'dragover', (e) => e.preventDefault());
    this.on('.tl-board.edit .tl-row', 'drop', (e, el) => {
      e.preventDefault();
      const id = Number((e as DragEvent).dataTransfer?.getData('text/plain'));
      if (id) { saveDraft(placeIn(tiers, id, el.dataset.tier as Tier)); this.tierPick = null; sfx('pickup'); keepScroll(); }
    });
    this.on('.tl-pool', 'dragover', (e) => e.preventDefault());
    this.on('.tl-pool', 'drop', (e) => { e.preventDefault(); const id = Number((e as DragEvent).dataTransfer?.getData('text/plain')); if (placed.has(id)) { saveDraft(placeIn(tiers, id, null)); keepScroll(); } });
    const qi = document.getElementById('tlq') as HTMLInputElement;
    let qt = 0;
    qi.addEventListener('input', () => { window.clearTimeout(qt); qt = window.setTimeout(() => { this.tierQuery = qi.value; this.tierlistScreen(); const n2 = document.getElementById('tlq') as HTMLInputElement; n2.focus(); n2.setSelectionRange(n2.value.length, n2.value.length); }, 250); });
    document.getElementById('tlowned')!.addEventListener('click', () => { this.tierOwnedOnly = !this.tierOwnedOnly; this.tierlistScreen(); });
    document.getElementById('tlclear')!.addEventListener('click', () => { saveDraft({}); this.tierPick = null; this.tierlistScreen(); });
    document.getElementById('tlpub')!.addEventListener('click', async (e) => {
      if (!onlineConfigured() || !signedIn()) { this.toast(tr('Conéctate con tu cuenta en Perfil para publicarla')); return; }
      const b = e.currentTarget as HTMLButtonElement;
      b.disabled = true;
      try {
        await submitTierlist(topic.id, tiers as Record<string, number[]>);
        sfx('evolve'); this.toast(tr('¡Publicada! Ya sale en el menú de todos'));
        this.tierFeedCache = null; this.tierTab = 'comunidad'; this.tierlistScreen();
      } catch (err) {
        const m = String((err as Error)?.message ?? err);
        this.toast(/too_fast/.test(m) ? tr('Acabas de publicar: espera un minuto') : /no_username/.test(m) ? tr('Reserva tu nombre en Perfil para publicar') : /invalid_tiers/.test(m) ? tr('La lista no es válida') : tr('No se pudo publicar ahora'));
        b.disabled = false;
      }
    });
  }

  private async fillTierFeed(boxId: string, limit: number, size: number) {
    const box = document.getElementById(boxId);
    if (!box || !onlineConfigured()) return;
    try {
      const rows = this.tierFeedCache ?? (this.tierFeedCache = await tierlistFeed(20));
      if (!document.body.contains(box)) return;
      const shown = rows.filter((r) => tierCount(cleanTiers(r.tiers, (id) => this.byId.has(id))) >= TIER_MIN).slice(0, limit);
      box.innerHTML = shown.map((r) => this.tierCard(r, size)).join('') || `<div class="note">${tr('Aún no hay ninguna. ¡Publica la primera!')}</div>`;
    } catch { box.innerHTML = `<div class="note">${tr('Las tierlists no responden ahora.')}</div>`; }
  }

  /** Fix 1.31: training points that no stat can use (it already reaches 99) go back to the player, on load. */
  private trimAllTraining(save: SaveData, roster: RosterEntry[]) {
    let back = 0;
    for (const p of roster) if (save.owned[String(p.id)]?.train && p.stats) back += trimTraining(save, p, effectiveRarity(save, p), isHero(save, p.id));
    return back;
  }

  // ------------------------------------------------------------- ascension
  /** Ascension screen: current and next stage, duplicates, cost, before/after, unlocks, confirm and transformation. */
  ascension(id: number, back: () => void) {
    const p = this.byId.get(id);
    if (!p || !this.owned(id)) return;
    const next = nextStep(this.save, p);
    const spares = sparesOf(this.save, id);
    const now = ascMultipliers(this.save, p);
    const after = next ? { damage: now.damage * ASC_BONUS[next.step].damage, hp: now.hp * ASC_BONUS[next.step].hp } : now;
    const curR = effectiveRarity(this.save, p);
    const hs = this.owned(id)?.heroStars ?? 0;
    // Fix 1.51: the next rarity counts from the one he already reached (an Épico ascended to Legendario goes on to Mítico)
    const ch = championOf(this.save, id);
    const up = rarityUp(curR), label = next?.step === 'ascenso' ? `${RARITY_LABEL[up].toUpperCase()}${up === curR ? ' +' : ''}` : next?.step === 'estrella' ? tr('HÉROE {x1}', { x1: '★'.repeat(hs + 1) }) : next?.step === 'campeon' ? CHAMPION_LABEL[ch + 1] : tr('HÉROE');
    const pct = (v: number) => `+${Math.round((v - 1) * 100)}%`;
    const starUnlocks = [tr('Estrella de héroe {x1} de {HERO_STARS_MAX}: +{x2}% daño, +{x3}% vida y +1 a todas sus estadísticas', { x1: hs + 1, HERO_STARS_MAX, x2: Math.round((ASC_BONUS.estrella.damage - 1) * 100), x3: Math.round((ASC_BONUS.estrella.hp - 1) * 100) })];
    // 1.8: what each Campeón level brings
    const champUnlocks = [tr('{x1}: el límite de sus estadísticas sube de {x2} a {x3}', { x1: CHAMPION_LABEL[ch + 1], x2: statCapOf(this.save, p), x3: statCapOf(this.save, p) + CHAMPION_CAP }),
      tr('+{CHAMPION_STATS} a todas sus estadísticas y +{CHAMPION_TRAIN} puntos de entrenamiento para repartir', { CHAMPION_STATS, CHAMPION_TRAIN }),
      tr('+{x1}% daño y +{x2}% vida en partida', { x1: Math.round((ASC_BONUS.campeon.damage - 1) * 100), x2: Math.round((ASC_BONUS.campeon.hp - 1) * 100) }),
      ch + 1 < CHAMPION_MAX ? tr('Después: {x1} ({x2} duplicados)', { x1: CHAMPION_LABEL[ch + 2], x2: p.rarity === 'leyenda' ? CHAMPION_COSTS[ch + 1] : (ASC_COSTS[p.rarity] ?? ASC_COSTS.legendario).estrella }) : tr('Es el último nivel: Campeón++')];
    const unlocks = next?.step === 'campeon' ? champUnlocks : !next && ch ? [tr('{x1}: estadísticas hasta {x2} y {x3} puntos de entrenamiento', { x1: CHAMPION_LABEL[ch], x2: statCapOf(this.save, p), x3: trainMaxOf(this.save, id) })]
      : next?.step === 'estrella' ? starUnlocks : next?.step === 'heroe' || (!next && isHero(this.save, id))
      ? [tr('Técnica de HÉROE: {x1}', { x1: p.heroTech ? tTech(p.heroTech.name) : tr('ninguna documentada para este jugador') }), tr('{label} (habilidad original de InaZurvivors): {description}', { label: HERO_AURA.label, description: HERO_AURA.description }), tr('Marco dorado e insignia HÉROE en la colección')]
      : [up === curR ? tr('Ascendido: sigue siendo {x1}, con la bonificación de ascensión', { x1: RARITY_LABEL[up] }) : tr('Rareza {x1} (sin cambiar de personaje): sus estadísticas suben a las de un {x2}', { x1: RARITY_LABEL[up], x2: RARITY_LABEL[up] }),
        isTopRarity(up) ? tr('Después, la ascensión HÉROE ({x1} duplicados)', { x1: (ASC_COSTS[p.rarity] ?? ASC_COSTS.legendario).heroe }) : tr('Después, la siguiente ascensión: {x1} ({x2} duplicados)', { x1: RARITY_LABEL[rarityUp(up)], x2: ASC_COSTS[up].ascenso })];
    // 2.8: a HÉROE (not a Leyenda) can be awakened to Campeón with a Moneda de Despertar
    const awk = canAwaken(this.save, p), awkLv = awk ? awakenLevel(this.save, id) : 0, coins = awakenCoins(this.save);
    const awkBox = awk ? `<div class="awk-box${coins ? ' ok' : ''}">${this.awakenIcon(34)}<div><b>${tr('Despertar: {x1} » {x2}', { x1: tr('HÉROE{x1}', { x1: hs ? ` ${'★'.repeat(hs)}` : '' }), x2: CHAMPION_LABEL[awkLv] })}</b>
        <small>${tr('Con una Moneda de Despertar (tienes {n}): límite de estadísticas {x1}, +{x2} a todas, +{x3} puntos de entrenamiento y +{x4}% daño por nivel. Sigue siendo HÉROE.', { n: coins, x1: statCapOf(this.save, p) + CHAMPION_CAP * awkLv, x2: CHAMPION_STATS * awkLv, x3: CHAMPION_TRAIN * awkLv, x4: Math.round((ASC_BONUS.campeon.damage - 1) * 100) })}</small></div>
        <button class="btn" id="awkgo" ${coins ? '' : 'disabled'}>${tr('Despertar')}</button></div>` : '';
    const box = document.createElement('div');
    box.className = 'tut-modal asc-modal';
    box.innerHTML = `<div class="panel asc-card${isHero(this.save, id) ? ' is-hero' : ''}" style="--rc:${RARITY_COLOR[curR]}">
      <h2>${next ? (next.step === 'estrella' ? tr('Estrellas de héroe') : next.step === 'campeon' ? tr('Camino del Campeón') : 'Ascensión') : ch ? `¡${CHAMPION_LABEL[ch]}!` : tr('¡HÉROE {x1}!', { x1: '★'.repeat(hs) })}</h2>
      <div class="asc-row"><div class="asc-art">${this.mug(id, 128)}${charCanvas(id, 3, 12)}</div>
        <div class="asc-info"><b>${esc(p.name)}</b>
          <div class="asc-step">${this.rar(p)}${next ? ` <em>»</em> <span class="rar ${next.step === 'ascenso' ? up : 'heroe'}">${label}</span>` : ''}</div>
          ${next ? `<div class="asc-cost${spares >= next.cost ? ' ok' : ''}">${tr('Duplicados:')} <b>${spares}/${next.cost}</b>${spares >= next.cost ? '' : ` · te faltan ${next.cost - spares}`}</div>` : ''}
          <div class="asc-stats"><span>${tr('Daño en partida')}</span><b>${pct(now.damage)}</b>${next ? `<em>»</em><b class="up">${pct(after.damage)}</b>` : ''}
            <span>${tr('Vida aportada')}</span><b>${pct(now.hp)}</b>${next ? `<em>»</em><b class="up">${pct(after.hp)}</b>` : ''}</div>
          <ul class="gi-list">${unlocks.map((u) => `<li>${esc(u)}</li>`).join('')}</ul>
          <div class="note">${tr('Los duplicados se consumen; las estrellas ya ganadas se conservan.')}</div></div></div>${awkBox}
      <div class="tut-nav"><button class="btn small blue" id="ascclose">${tr('Cerrar')}</button><span class="spacer"></span>
        ${next ? `<button class="btn big" id="ascgo" ${spares >= next.cost ? '' : 'disabled'}>${tr('Ascender ({cost} duplicados)', { cost: next.cost })}</button>` : ''}</div></div>`;
    document.body.appendChild(box);
    mountPreviews();
    const close = () => { box.remove(); back(); };
    box.querySelector('#ascclose')!.addEventListener('click', close);
    const awkGo = box.querySelector('#awkgo') as HTMLButtonElement | null;
    awkGo?.addEventListener('click', () => this.armed(awkGo, async () => {
      awkGo.disabled = true;
      if (!awaken(this.save, p)) { sfx('error'); return; }
      this.persist();
      box.querySelector('.asc-card')!.classList.add('transform');
      sfx('legend'); sfx('thunder'); // 3.0 (author): a bolt when a footballer goes up
      if (this.save.settings.particles !== 'desactivado') confetti(120);
      await wait(1400);
      box.remove();
      await this.ascensionCard(p, 'campeon');
      this.ascension(id, back);
    }));
    const go = box.querySelector('#ascgo') as HTMLButtonElement | null;
    go?.addEventListener('click', () => this.armed(go, async () => {
      go.disabled = true; // one operation: the button can't fire twice while the animation plays
      const step = ascend(this.save, p);
      if (!step) { sfx('error'); return; }
      // Fix 1.31: training points the new stats can't use any more come back
      const returned = trimTraining(this.save, p, effectiveRarity(this.save, p), isHero(this.save, p.id));
      this.persist();
      if (returned) window.setTimeout(() => this.toast(tr('Te devolvemos {returned} {x1} de entrenamiento: esas estadísticas ya llegan a su máximo', { returned, x1: returned === 1 ? 'punto' : 'puntos' }), 4500), 1600);
      box.querySelector('.asc-card')!.classList.add('transform');
      sfx('legend'); sfx('thunder'); // 3.0 (author): a bolt when a footballer goes up
      if (this.save.settings.particles !== 'desactivado') confetti(step === 'ascenso' ? 50 : 90);
      await wait(1400);
      box.remove();
      await this.ascensionCard(p, step);
      this.ascension(id, back);
    }));
  }

  /** Fix 1.23: the new card after an ascension, with the same entrance as a gacha reveal (rays, flash, rarity shine). */
  private ascensionCard(p: RosterEntry, step: AscStep) {
    return new Promise<void>((resolve) => {
      const r = effectiveRarity(this.save, p), hero = step !== 'ascenso';
      const heroLabel = step === 'campeon' ? CHAMPION_LABEL[championOf(this.save, p.id)] : step === 'estrella' ? tr('HÉROE {x1}', { x1: '★'.repeat(this.owned(p.id)?.heroStars ?? 1) }) : tr('HÉROE');
      const tier = r === 'leyenda' || hero ? 3 : r === 'mitico' ? 2 : r === 'legendario' ? 1 : 0;
      const ov = document.createElement('div');
      ov.className = `reveal asc-reveal${tier >= 1 ? ' legend' : ''}${tier >= 2 ? ' myth' : ''}${hero ? ' leyenda' : ''}`;
      ov.style.setProperty('--rc', `${RARITY_COLOR[r]}55`);
      ov.innerHTML = `<div class="rays"></div><div class="flash go"></div>
        <div class="reveal-card from-scene"><div class="rarity-big t${tier}" style="color:${hero ? '#ffd21f' : RARITY_COLOR[r]}">${hero ? heroLabel : RARITY_LABEL[r].toUpperCase()}</div>
          ${this.pcard(p, { anim: 12, big: true })}<div class="newtag">${step === 'campeon' ? `¡${CHAMPION_LABEL[championOf(this.save, p.id)]}!` : step === 'estrella' ? tr('¡NUEVA ESTRELLA DE HÉROE!') : hero ? tr('¡HÉROE!') : tr('¡ASCENDIDO!')}</div><button class="btn big">${tr('Aceptar')}</button></div>`;
      document.body.appendChild(ov);
      mountPreviews();
      sfx(hero ? 'leyenda' : tier >= 2 ? 'myth' : 'legend');
      const close = () => { window.removeEventListener('keydown', keys, true); ov.remove(); resolve(); };
      const keys = (e: KeyboardEvent) => { if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
      window.addEventListener('keydown', keys, true);
      ov.querySelector('.btn')!.addEventListener('click', close);
    });
  }

  // ------------------------------------------------------------- hall of fame
  /** Every victory with the squad that won it, plus the players who have won the most. */
  hallOfFame() {
    setMusicContext('menu');
    const hall = this.save.hall ?? [];
    const mapName = (id: string) => this.m.maps.find((x) => x.id === id)?.name ?? id;
    const champs = championsTable(this.save).slice(0, 10).filter((c) => this.byId.has(c.id));
    const top = champs.map((c, i) => { const p = this.byId.get(c.id)!; return `<div class="hof-champ${i < 3 ? ` top${i + 1}` : ''}" style="--rc:${RARITY_COLOR[p.rarity]};--d:${i * 50}ms">
      <span class="rk-pos">${i < 3 ? ['🥇', '🥈', '🥉'][i] : `#${i + 1}`}</span>${this.mug(p.id, 64)}<b>${esc(p.name)}</b>
      <small>${tr('{wins} {x1} · {captain} de capitán · mejor rango {best}', { wins: c.wins, x1: c.wins === 1 ? 'victoria' : 'victorias', captain: c.captain, best: c.best })}</small></div>`; }).join('');
    const rows = hall.slice(0, 60).map((t, i) => `<div class="hof-run" style="--d:${Math.min(i, 15) * 40}ms">
      <span class="rank-btn r-${t.rank} rk-r">${rankMark(t.rank)}</span>
      <span class="hof-meta"><b>${esc(mapName(t.map))}</b><small>${tr('{x1} · {time} · {kills} eliminaciones · {x2} daño{x3}', { x1: new Date(t.at).toLocaleDateString(locale()), time: fmtTime(t.time), kills: t.kills, x2: t.damage.toLocaleString(locale()), x3: t.endless ? ` · ∞ ${fmtTime(t.endless)}` : '' })}</small></span>
      <span class="hof-team">${t.team.filter((id) => this.byId.has(id)).map((id, k) => `<span class="hof-p${k === 0 ? ' cap' : ''}" title="${esc(this.byId.get(id)!.name)}">${this.mug(id, 44)}${k === 0 ? '<i>C</i>' : ''}</span>`).join('')}</span></div>`).join('');
    const byMap = this.m.maps.map((mp) => `${esc(mp.name)}: ${hall.filter((t) => t.map === mp.id).length}`).join(' · ');
    this.show(`<div class="screen">${this.titlebar(tr('Salón de la fama'), 'Menú')}
      <div class="panel"><b class="hof-total">${hall.length} ${hall.length === 1 ? 'victoria' : 'victorias'}</b><div class="note">${byMap}${this.save.stats.bestEndless ? tr(' · Récord infinito {bestEndless}', { bestEndless: fmtTime(this.save.stats.bestEndless) }) : ''}</div></div>
      ${champs.length ? `<div class="panel"><h3>${tr('Leyendas de tu club')}</h3><div class="hof-champs">${top}</div></div>` : ''}
      <div class="panel"><h3>${tr('Victorias')}</h3><div class="hof-list">${rows || `<div class="note">${tr('Aún no has ganado ninguna partida. ¡La primera victoria quedará aquí con tu equipo!')}</div>`}</div></div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
  }

  // ------------------------------------------------------------- ranking
  private rankQuery: BoardQuery = { map: null, rank: null, order: 'score' };

  /** TOP 15 + my position. Online when the service is configured; otherwise this device's best marks. */
  ranking() {
    setMusicContext('menu');
    const q = this.rankQuery;
    const online = onlineConfigured();
    // v1.4: the filters are chips (one tap) instead of drop-down lists
    const multTxt = (id: string) => `×${String(+mapMult(id).toFixed(2)).replace('.', ',')}`; // 2.01: the arena's difficulty, visible
    const chips = (key: 'map' | 'rank' | 'order', opts: [string, string][], cur: string) => `<div class="rk-chips" data-rq="${key}">${opts.map(([v, l]) => `<button class="rk-chip${cur === v ? ' on' : ''}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
    this.show(`<div class="screen rk-screen">${this.titlebar(tr('Ranking'), tr('Menú'))}
      <div class="rk-hero"><span class="rk-hero-ic">${uiIcon('crown')}</span><div><b>${online ? tr('RANKING MUNDIAL') : tr('TUS MARCAS')}</b>
        <small>${online ? tr('Top 15 de todos los jugadores, cada uno con su mejor marca.') : tr('El servicio online no está activado en esta versión: solo aparecen las marcas de este dispositivo.')}</small></div>
        <details class="rk-how"><summary>${tr('{x1}¿Cómo se calculan los puntos?', { x1: uiIcon('help') })}</summary><div>${tr('Puntos = (segundos × 10 + √daño × 2) × rango × arena. El rango es lo que más cuenta: C ×1, B ×1,6, A ×2,4, S ×3,4, X ×4,8 y Z ×7. La arena suma un 5% por cada etapa del camino, también las nuevas: {x1}.', { x1: this.m.maps.map((mp) => `${esc(mp.name)} ${multTxt(mp.id)}`).join(' · ') })}</div></details></div>
      ${online ? this.rankSeasonStrip() : ''}
      <div class="rk-filters">
        <div class="rk-fg"><small>${tr('{x1}Ordenar', { x1: uiIcon('target') })}</small>${chips('order', [['score', tr('Puntos')], ['rank', tr('Rango')], ['time', tr('Tiempo')], ['damage', tr('Daño')]], q.order)}</div>
        <div class="rk-fg"><small>${tr('{x1}Rango', { x1: uiIcon('crown') })}</small>${chips('rank', [['', tr('Todos')], ...RANK_ORDER.map((r) => [r, rankLetter(r)] as [string, string])], q.rank ?? '')}</div>
        <div class="rk-fg wide"><small>${tr('{x1}Arena', { x1: uiIcon('pitch') })}</small>${chips('map', [['', tr('Todas')], ...this.m.maps.map((mp) => [mp.id, `${mp.name} ${multTxt(mp.id)}`] as [string, string])], q.map ?? '')}</div></div>
      <div class="rank-list" id="rlist"><div class="note">${tr('Cargando…')}</div></div><div id="rme" class="rk-me"></div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    this.on('.rk-chip', 'click', (_e, el) => {
      const key = (el.parentElement as HTMLElement).dataset.rq as 'map' | 'rank' | 'order', v = el.dataset.v ?? '';
      el.parentElement!.querySelectorAll('.rk-chip').forEach((c) => c.classList.toggle('on', c === el));
      this.rankQuery = { ...this.rankQuery, [key]: key === 'order' ? v as BoardQuery['order'] : v || null };
      void this.fillRanking();
    });
    void this.fillRanking();
  }

  private async fillRanking() {
    const q = this.rankQuery;
    const list = document.getElementById('rlist'), me = document.getElementById('rme');
    if (!list || !me) return;
    const mapName = (id: string) => `${this.m.maps.find((x) => x.id === id)?.name ?? id} · ×${String(+mapMult(id).toFixed(2)).replace('.', ',')}`; // 2.01: with the arena's multiplier
    const row = (pos: number, name: string, captain: number, crest: string, map: string, rank: string, time: number, damage: number, mine = false, score?: number) => {
      const p = this.byId.get(captain), pts = score ?? scoreOf({ map, rank, time, damage }), rb = this.flagMini(name);
      return `<div class="rank-row${pos <= 3 ? ` top${pos}` : ''}${mine ? ' mine' : ''}${rb ? ' has-pn' : ''}" style="--d:${Math.min(pos, 15) * 40}ms"${onlineConfigured() ? ` data-user="${esc(name)}" title="${tr('Ver el perfil de {name}', { name: esc(name) })}"` : ''}>
        ${rb}<span class="rk-pos">${pos <= 3 ? ['🥇', '🥈', '🥉'][pos - 1] : `#${pos}`}</span>
        ${this.framed(`<span class="rk-av${p ? ` r-${p.rarity}` : ''}${this.champLevel(name, captain) ? ' champ' : ''}">${p ? this.asPlayer(name, () => this.mug(p.id, 48)) : ''}</span>`, this.frameOf(name))}
        <span class="rk-name"><b class="${this.goldName(name).trim()}">${esc(name)}</b>${this.clanBadge(name)}${this.sideBadge(name)}${this.champTag(name, captain)}<small>${esc(mapName(map))}</small></span>
        ${crest && this.emblemOf(crest) ? `<img class="rk-crest" src="${this.emblemOf(crest)}" alt="">` : '<span class="rk-crest"></span>'}
        <span class="rank-btn r-${rank} rk-r">${rankMark(rank)}</span>
        <span class="rk-num rk-pts${q.order === 'score' || q.order === 'rank' ? ' on' : ''}"><b>${pts.toLocaleString(locale())}</b><small>${tr('puntos')}</small></span>
        <span class="rk-num${q.order === 'time' ? ' on' : ''}"><b>${fmtTime(time)}</b><small>${tr('tiempo')}</small></span><span class="rk-num${q.order === 'damage' ? ' on' : ''}"><b>${damage.toLocaleString(locale())}</b><small>${tr('daño')}</small></span></div>`;
    };
    type RowArgs = readonly [number, string, number, string, string, string, number, number, boolean, number | undefined];
    const metric = (time: number, damage: number, pts: number) => q.order === 'time' ? [fmtTime(time), 'tiempo'] : q.order === 'damage' ? [damage.toLocaleString(locale()), 'daño'] : [pts.toLocaleString(locale()), 'puntos'];
    const podium = (top: readonly RowArgs[]) => `<div class="rk-podium">${top.map(([pos, name, captain, crest, map, rank, time, damage, , score]) => {
      const p = this.byId.get(captain), pts = score ?? scoreOf({ map, rank, time, damage }), [big, unit] = metric(time, damage, pts);
      return `<div class="rk-pod p${pos}" style="--d:${pos * 90}ms"${onlineConfigured() ? ` data-user="${esc(name)}" title="${tr('Ver el perfil de {name}', { name: esc(name) })}"` : ''}><span class="rk-medal">${pos}</span>
        ${this.framed(`<span class="rk-pmug${p ? ` r-${p.rarity}` : ''}${this.champLevel(name, captain) ? ' champ' : ''}">${p ? this.asPlayer(name, () => this.mug(p.id, pos === 1 ? 112 : 88)) : ''}</span>`, this.frameOf(name))}
        ${this.namePlate('rk-pname', name)}${this.clanBadge(name)}${this.sideBadge(name)}${this.champTag(name, captain)}<small>${p ? esc(p.name) : ''} · ${esc(mapName(map))}</small>
        <div class="rk-pbig"><b>${big}</b><small>${unit}</small></div>
        <div class="rk-pmeta">${crest && this.emblemOf(crest) ? `<img class="rk-crest" src="${this.emblemOf(crest)}" alt="">` : ''}<span class="rank-btn r-${rank}">${rankMark(rank)}</span>
          <span><b>${fmtTime(time)}</b><small>${tr('tiempo')}</small></span><span><b>${damage.toLocaleString(locale())}</b><small>${tr('daño')}</small></span></div>
        <i class="rk-step"><b>${pos}</b></i></div>`;
    }).join('')}</div>`;
    if (!onlineConfigured()) {
      const rows = localBoard(this.save, q.map, q.rank, q.order);
      const all = rows.slice(0, 15).map((m) => [m.pos, this.save.profile.name, m.captainId, this.save.crest, m.map, m.rank, m.time, m.damage, true, m.score] as const);
      list.innerHTML = all.length ? podium(all.slice(0, 3)) + all.slice(3).map((r) => row(...r)).join('') : `<div class="note">${tr('Aún no hay marcas: termina una partida.')}</div>`;
      me.innerHTML = '';
      return;
    }
    try {
      const rows = await leaderboard(q);
      await Promise.all([this.loadFlags(rows.map((r) => r.username)), this.loadChamps(rows.map((r) => ({ username: r.username, captain: r.captain_id })))]); // v1.65; 2.0 champions
      const all = rows.map((r) => [Number(r.pos), r.username, r.captain_id, r.crest, r.map, r.rank, r.time_sec, Number(r.damage), false, r.score == null ? undefined : Number(r.score)] as const);
      list.innerHTML = all.length ? podium(all.slice(0, 3)) + all.slice(3).map((r) => row(...r)).join('') : `<div class="note">${tr('Nadie ha jugado este tablero todavía.')}</div>`;
      const mine = signedIn() ? await myPosition(q) : null;
      me.innerHTML = mine ? `<h3>${tr('{x1}Mi posición', { x1: uiIcon('target') })}</h3>${row(Number(mine.pos), mine.username, mine.captain_id, mine.crest, mine.map, mine.rank, mine.time_sec, Number(mine.damage), true, mine.score == null ? undefined : Number(mine.score))}`
        : `<div class="note">${signedIn() ? tr('Aún no tienes marca en este tablero.') : tr('Conecta tu cuenta en Perfil para aparecer aquí.')}</div>`;
      this.bindUsers(list); this.bindUsers(me);
    } catch (err) {
      // Fix 1.32: a clear message and a retry instead of the server's raw text
      void err;
      list.innerHTML = `<div class="panel rank-down"><b>${tr('El ranking no está disponible ahora mismo')}</b><div class="note">${tr('El servidor está saturado o no hay conexión. Tu partida y tus marcas no se pierden.')}</div><button class="btn small" id="rretry">${tr('Reintentar')}</button></div>`;
      document.getElementById('rretry')?.addEventListener('click', () => { list.innerHTML = '<div class="note">Cargando…</div>'; void this.fillRanking(); });
    }
  }

  // ------------------------------------------------------------- v1.65 profile banners
  /** banner of each name on the ranking (lowercase name → id), filled before a board is drawn */
  private flagCache = new Map<string, string>();
  private async loadFlags(names: string[]) {
    const want = [...new Set(names.filter(Boolean))];
    if (!want.length || !onlineConfigured()) return;
    await Promise.all([
      this.loadSkins(want), // 4.01
      profileBanners(want).then((got) => { for (const n of want) this.flagCache.delete(n.toLowerCase()); for (const r of got) if (PENNANT_BY_ID.has(r.banner)) this.flagCache.set(r.username.toLowerCase(), r.banner); }).catch(() => { /* the board shows without banners */ }),
      profileFrames(want).then((got) => { for (const n of want) this.frameCache.delete(n.toLowerCase()); for (const r of got) if (isFrame(PENNANT_BY_ID.get(r.frame))) this.frameCache.set(r.username.toLowerCase(), r.frame); }).catch(() => { /* without frames */ }),
      passHolders(want).then((got) => { for (const n of want) this.goldCache.delete(n.toLowerCase()); for (const r of got) this.goldCache.add(r.username.toLowerCase()); }).catch(() => { /* names in white (the function may not be on the server yet) */ }), // 2.11
      clanOf(want).then((got) => { for (const n of want) this.clanCache.delete(n.toLowerCase()); for (const r of got) this.clanCache.set(r.username.toLowerCase(), { name: r.clan, crest: r.crest }); }).catch(() => { /* without clans */ }), // 1.93
      sectorSides(want).then((got) => { for (const n of want) this.sideCache.delete(n.toLowerCase()); for (const r of got) if (r.side in SIDES) this.sideCache.set(r.username.toLowerCase(), r.side as SideId); }).catch(() => { /* without sides */ }), // 2.2
    ]);
  }
  /** 2.0 (author: «que en el ranking se vea si es campeón o no»): the Camino del Campeón level of each row's captain
   *  (lowercase name|captain → 1..3); one's own comes from the save */
  private champCache = new Map<string, number>();
  private async loadChamps(rows: { username: string; captain: number }[]) {
    if (!rows.length || !onlineConfigured()) return;
    try {
      const got = await championOfRows(rows);
      for (const r of rows) this.champCache.delete(`${r.username.toLowerCase()}|${r.captain}`);
      for (const r of got) if (r.champion > 0) this.champCache.set(`${r.username.toLowerCase()}|${r.captain_id}`, r.champion);
    } catch { /* the board shows without it (the function may not be on the server yet) */ }
  }
  private champLevel(name: string, captain: number) {
    const me = (this.save.onlineName ?? this.save.profile.name).toLowerCase() === name.toLowerCase();
    return me ? championOf(this.save, captain) : this.champCache.get(`${name.toLowerCase()}|${captain}`) ?? 0;
  }
  private champTag(name: string, captain: number) {
    const c = this.champLevel(name, captain);
    return c ? `<span class="rk-champ c${c}" title="${tr('Su capitán es {x1}', { x1: CHAMPION_LABEL[c] })}">♛ ${CHAMPION_LABEL[c]}</span>` : '';
  }
  /** 1.93: the clan of each name on the ranking (lowercase name → clan) */
  private clanCache = new Map<string, { name: string; crest: string }>();
  private clanBadge(name: string) {
    const me = (this.save.onlineName ?? this.save.profile.name).toLowerCase() === name.toLowerCase();
    const c = me && this.save.clanSeen ? { name: this.save.clanSeen.name, crest: this.save.clanSeen.crest } : this.clanCache.get(name.toLowerCase());
    return c ? `<span class="rk-clan" data-clan="${esc(c.name)}" title="${tr('Ver el clan {cName}', { cName: esc(c.name) })}">${c.crest && this.emblemOf(c.crest) ? `<img src="${this.emblemOf(c.crest)}" alt="">` : uiIcon('team')}<em>${esc(c.name)}</em></span>` : '';
  }
  /** 2.2 (author: «que se vea en el ranking el bando»): Sector Quinto or Resistencia next to the name (lowercase name → side) */
  private sideCache = new Map<string, SideId>();
  private sideBadge(name: string) {
    const me = (this.save.onlineName ?? this.save.profile.name).toLowerCase() === name.toLowerCase();
    const id = me && signedIn() ? sectorOf(this.save).side ?? this.sideCache.get(name.toLowerCase()) : this.sideCache.get(name.toLowerCase());
    const s = id ? SIDES[id] : null, logo = id ? this.m.sector?.[id] : null;
    return s ? `<span class="rk-side sd-${s.id}" title="${tr('Bando: {sName}', { sName: esc(s.name) })}">${logo ? `<img src="${logo}" alt="">` : ''}<em>${esc(s.name)}</em></span>` : '';
  }
  /** v1.65: avatar frame of each name on the ranking (lowercase name → id) */
  private frameCache = new Map<string, string>();
  private frameOf(name: string) {
    const me = (this.save.onlineName ?? this.save.profile.name).toLowerCase() === name.toLowerCase();
    return me ? equippedFrame(this.save)?.id : this.frameCache.get(name.toLowerCase());
  }
  /** an avatar inside its frame (unchanged without one); `square` for the profile icons */
  private framed(html: string, id: string | null | undefined, square = false) {
    // 16.7 (author: «se sigue viendo cuadrado en el perfil»): a drawn frame is round everywhere; a square icon inside it is cut round
    const art = hasFrameArt(id), sq = square && !art;
    const svg = frameSvg(id, sq);
    const wide = !!(id && PENNANT_BY_ID.get(id)?.wings); // 1.81: winged frames are wider and keep room for their wings
    return svg ? `<span class="fr-host${sq ? ' sq' : ''}${square && art ? ' rnd' : ''}${wide ? ' wide' : ''}">${html}<span class="fr-ov">${svg}</span></span>` : html;
  }
  /** 2.11: a number in the saga's digits (tools/ui_assets.py), each glyph cut from its strip; other characters stay text */
  private digitsHtml(text: string, colour: 'naranja' | 'morado' = 'naranja') {
    const d = this.m.ui?.digits?.[colour];
    if (!d) return esc(text);
    return `<span class="dgs" style="--dg:url(${d.png})">${[...text].map((ch) => {
      const n = ch.charCodeAt(0) - 48;
      if (n < 0 || n > 9) return ch === ' ' ? '<span class="dg-sp"></span>' : `<span class="dg-t">${esc(ch)}</span>`;
      const [x, w] = d.glyphs[n];
      return `<i class="dg" style="width:${w}px;background-position:-${x}px 0"></i>`;
    }).join('')}</span>`;
  }
  /** 2.11: a detail of the saga's interface (VS badge, chevron, lightning hexagon); '' without it */
  private uiPiece(id: 'vs' | 'chevron' | 'chevron_azul' | 'rayo_hex' | 'rayo_hex_rojo', cls = '') {
    const src = this.m.ui?.pieces?.[id];
    return src ? `<img class="ui-pc ui-${id}${cls ? ` ${cls}` : ''}" src="${src}" alt="">` : '';
  }
  /** the face a frame is shown on in the cards: the captain, or the profile icon */
  private frameFace() {
    const cap = this.save.captainId != null && this.byId.has(this.save.captainId) ? this.save.captainId : null;
    return `<span class="fr-face">${cap != null ? this.mug(cap, 56) : this.profileIcon(56)}</span>`;
  }
  /** the banner ribbon behind a name on a board: mine from my save, the rest from the server ('' without one) */
  private flagMini(name: string) {
    const me = (this.save.onlineName ?? this.save.profile.name).toLowerCase() === name.toLowerCase();
    const id = me ? equippedPennant(this.save)?.id : this.flagCache.get(name.toLowerCase());
    return id ? pennantRibbon(id) : '';
  }
  /** 2.11 (author): the names of whoever holds this season's Llave dorada go in gold on the boards; mine from my save */
  private goldCache = new Set<string>();
  private goldName(name: string) {
    const me = (this.save.onlineName ?? this.save.profile.name).toLowerCase() === name.toLowerCase();
    const def = me ? activeSeason(serverNow()) : null;
    return (me ? !!def && this.save.season?.id === def.id && this.save.season.gold : this.goldCache.has(name.toLowerCase())) ? ' pass-gold' : '';
  }
  /** a podium name on its banner ribbon (author: banners across, Clash Royale style) */
  private namePlate(cls: string, name: string) {
    const rb = this.flagMini(name);
    return `<b class="${cls}${rb ? ' pn-plate' : ''}${this.goldName(name)}">${rb}<span>${esc(name)}</span></b>`;
  }
  private pennantCard(def: PennantDef, extra = '', attrs = '') {
    return `<div class="pn-card r-${def.rarity}" style="--rc:${RARITY_COLOR[def.rarity]}" ${attrs} title="${esc(def.tagline)}">${isFrame(def) ? `<span class="fr-prev">${this.framed(this.frameFace(), def.id)}</span>` : `<span class="pn-prev">${pennantRibbon(def)}</span>`}<b>${esc(def.name)}</b><small>${RARITY_LABEL[def.rarity]}</small>${extra}</div>`;
  }
  /** Perfil: every banner, the owned ones to wear (tap again to take it off), the rest with how to get them */
  private pennantPanel() {
    // 1.81: a code's banner is only listed for whoever owns it
    const list = PENNANTS.filter((d) => visiblePennant(this.save, d));
    const eq = this.save.pennants?.equipped, owned = list.filter((d) => hasPennant(this.save, d.id)).length;
    const how = (d: PennantDef) => d.source === 'tienda' ? tr('Tienda · {x1} ◉', { x1: d.price?.toLocaleString(locale()) }) : d.source === 'logro' ? tr('Logro: {how}', { how: d.how }) : d.source === 'codigo' ? (d.how ?? tr('Código')) : d.source === 'clan' ? tr('Tienda del clan') : d.source === 'anonuevo' ? (d.how ?? '') : d.source === 'colab' ? tr('Colaboración BlueLock: {how}{x1}', { how: d.how, x1: d.id === 'colab-bluelock' && !hasPennant(this.save, d.id) ? ` (${Math.min(this.save.blWins ?? 0, BLUELOCK_WINS_FOR_BANNER)}/${BLUELOCK_WINS_FOR_BANNER})` : '' }) : tr('Evento por tiempo limitado');
    return `<div class="panel pf-pennants"><h3>${tr('{x1}Banners', { x1: uiIcon('crown') })} <small>${owned}/${list.length}</small></h3>
      <p class="note">${tr('Tu banner sale junto a tu nombre en el ranking y en tu perfil, también cuando otros lo abren.')}</p>
      <div class="pn-grid">${list.map((d) => { const own = hasPennant(this.save, d.id);
        return `<button class="pn-pick${own ? '' : ' locked'}${eq === d.id ? ' on' : ''}" data-pn="${d.id}">${this.pennantCard(d, `<span class="pn-how">${own ? (eq === d.id ? '★ Equipado' : 'Equipar') : esc(how(d))}</span>`)}</button>`; }).join('')}</div></div>
      ${this.framePanel(how)}`;
  }
  /** v1.65 (author): Perfil » Marcos — like the banners: wear one around your avatar, tap again to take it off */
  private framePanel(how: (d: PennantDef) => string) {
    const list = FRAMES.filter((d) => visiblePennant(this.save, d));
    const eq = this.save.pennants?.frame, owned = list.filter((d) => hasPennant(this.save, d.id)).length;
    return `<div class="panel pf-pennants pf-frames"><h3>${tr('{x1}Marcos', { x1: uiIcon('crown') })} <small>${owned}/${list.length}</small></h3>
      <p class="note">${tr('Tu marco rodea tu icono en el ranking y en tu perfil, también cuando otros lo abren.')}</p>
      <div class="pn-grid">${list.map((d) => { const own = hasPennant(this.save, d.id);
        return `<button class="pn-pick${own ? '' : ' locked'}${eq === d.id ? ' on' : ''}" data-fr="${d.id}">${this.pennantCard(d, `<span class="pn-how">${own ? (eq === d.id ? '★ Equipado' : 'Equipar') : esc(how(d))}</span>`)}</button>`; }).join('')}</div></div>`;
  }
  private leftText(ms: number) {
    const d = Math.floor(ms / 86_400_000), h = Math.floor(ms / 3_600_000) % 24, m = Math.floor(ms / 60_000) % 60;
    return d ? `${d} d ${h} h` : `${h} h ${m} min`;
  }
  private eventLeftText(now: number | Date) {
    const ms = eventLeftMs(now), d = Math.floor(ms / 86_400_000), h = Math.floor(ms / 3_600_000) % 24, m = Math.floor(ms / 60_000) % 60;
    return d ? `${d} d ${h} h` : `${h} h ${m} min`;
  }
  /**
   * v1.65 (author): the limited-time banner event — three days, paid with coins (1.500 a pull, 10.000 the ×10), it
   * drops only its ten banners; the Mítico Supernova Oscura only comes from here, at 3%. A banner already owned gives
   * coins back.
   */
  private pennantEvent(results?: PennantPull[]) {
    setMusicContext('gacha');
    const now = serverNow(), open = eventActive(now), c = this.save.coins;
    const odds = eventOdds();
    const res = results ? `<div class="panel pn-results"><h3>${results.some((r) => r.isNew) ? tr('¡Premios nuevos!') : 'Resultado'}</h3><div class="pn-grid pn-reveal">${results.map((r, k) =>
      this.pennantCard(r.def, r.isNew ? `<em class="pn-new">${tr('¡NUEVO!')}</em>` : `<em class="pn-dup">${tr('Repetido · +{refund} ◉', { refund: r.refund })}</em>`, `data-k="${k}" style="--rc:${RARITY_COLOR[r.def.rarity]};--k:${k}"`)).join('')}</div></div>` : '';
    this.show(`<div class="screen pn-screen">${this.titlebar(PENNANT_EVENT.name, tr('Menú'))}
      <div class="panel pn-hero"><div class="pn-hero-art">${pennantRibbon('supernova')}</div>
        <div class="pn-hero-tx"><small>${tr('EVENTO POR TIEMPO LIMITADO')}</small><b>${tr('Banners y marcos de leyenda')}</b>
          <p>${tr('Diez banners y diez marcos nuevos para tu perfil, del Neumático de Entrenamiento a La Tierra. Los dos <b>Míticos Supernova Oscura</b> (banner y marco) solo salen aquí, con un 3% cada uno. Si te sale uno que ya tienes, recuperas monedas.')}</p>
          <div class="pn-left">${open ? `${tr('Termina en <b>{eventLeftText}</b>', { eventLeftText: this.eventLeftText(now) })}` : +now < Date.parse(PENNANT_EVENT.start) ? tr('Todavía no ha empezado') : tr('El evento ha terminado')}</div>
          <div class="pn-buy"><button class="btn big" id="pn1" ${!open || c < PENNANT_EVENT.cost ? 'disabled' : ''}>${tr('Tirada · {x1} ◉', { x1: PENNANT_EVENT.cost.toLocaleString(locale()) })}</button>
            <button class="btn big blue" id="pn10" ${!open || c < PENNANT_EVENT.multiCost ? 'disabled' : ''}>×10 · ${PENNANT_EVENT.multiCost.toLocaleString(locale())} ◉</button></div>
          <small class="note">${tr('Tienes {x1} ◉', { x1: c.toLocaleString(locale()) })}</small></div></div>
      ${res}
      <div class="panel"><h3>${tr('{x1}Banners y marcos del evento', { x1: uiIcon('capsule') })}</h3><div class="pn-grid">${odds.map((o) =>
        this.pennantCard(o.def, `<span class="pn-odds">${+o.pct.toFixed(2)}%</span>${hasPennant(this.save, o.def.id) ? '<span class="pn-own">✔ Tuyo</span>' : ''}`)).join('')}</div></div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    const pull = (n: 1 | 10) => {
      const r = pullEvent(this.save, n, serverNow());
      if (!r) { sfx('error'); this.toast(eventActive(serverNow()) ? tr('No tienes monedas suficientes') : tr('El evento no está activo')); return; }
      this.persist();
      const best = r.some((x) => x.def.rarity === 'mitico' || x.def.rarity === 'legendario');
      sfx(best ? 'legend' : 'buy');
      if (best && this.save.settings.particles !== 'desactivado') confetti(80);
      this.pennantEvent(r);
    };
    document.getElementById('pn1')?.addEventListener('click', () => pull(1));
    document.getElementById('pn10')?.addEventListener('click', (e) => this.armed(e.currentTarget as HTMLElement, () => pull(10)));
  }

  /** v1.6 (author): another player's club, opened from the ranking — icon, crest, favourite team, totals and squad */
  // ------------------------------------------------------------- pre-2.0 Road to Fútbol Frontier
  /** the road match being played (diff, level), so the end of the run goes to the road */
  private roadMatch: { diff: RoadDiff; level: number } | null = null;
  private roadPick: number[] = [];
  private roadDiff: RoadDiff = 'facil';

  /** the notice of the new mode, once */
  private roadIntro() {
    if (document.querySelector('.road-intro')) return;
    sfx('reveal');
    const jaden = this.byId.get(JADEN_ID);
    const box = document.createElement('div');
    box.className = 'modal road-intro';
    box.innerHTML = `<div class="panel road-intro-card"><small>${tr('¡NUEVO MODO!')}</small><h2>${tr('Road to Fútbol Frontier')}</h2>
      <p>${tr('Elige a <b>5 futbolistas del Raimon o de Inazuma Japan</b> (sin Auras; tu entrenador sí cuenta) y supera <b>3, 4 o 5 partidos seguidos</b> hasta la final del Estadio Zeus. Si pierdes uno, se acaba el camino.')}</p>
      <ul><li>${tr('En <b>Máxima</b>, un <b>Legendario o mejor</b> asegurado al completarlo.')}</li>${ROAD_JADEN_ON ? `<li>${tr('{x1} <b>{x2}</b> {x3} <b>{x4}</b>{x5}; cada {JADEN_EVERY} más, otra copia suya.', { x1: tr('Complétalo en Máxima'), x2: tr('{JADEN_FIRST} veces', { JADEN_FIRST }), x3: tr('y ficharás a la Leyenda'), x4: tr('Jaden Evans'), x5: jaden ? ` <span class="road-jmug">${this.mug(JADEN_ID, 40)}</span>` : '', JADEN_EVERY })}</li>` : `<li>${tr('{x1} <b>{x2}</b> {x3} <b>{x4}</b>{x5}; cada {JADEN_EVERY} más, otra copia suya.', { x1: tr('Complétalo en Máxima'), x2: tr('{JADEN_FIRST} veces', { JADEN_FIRST }), x3: tr('y ficharás a la Leyenda'), x4: 'Noah Froste', x5: this.byId.has(ROAD_PRIZE_ID) ? ` <span class="road-jmug">${this.mug(ROAD_PRIZE_ID, 40)}</span>` : '', JADEN_EVERY })}</li>`}<li>${tr('Nuevos logros en Misiones.')}</li></ul>
      <div class="cp-actions"><button class="btn big" id="rdgo">${tr('¡Vamos!')}</button><button class="btn blue" id="rdlater">${tr('Más tarde')}</button></div></div>`;
    this.root.appendChild(box);
    const done = () => { box.remove(); this.save.roadIntroSeen = true; this.persist(); };
    box.querySelector('#rdgo')!.addEventListener('click', () => { done(); this.roadScreen(); });
    box.querySelector('#rdlater')!.addEventListener('click', done);
  }

  /** pre-2.0: the mode's screen — difficulty, the five, the coach, the road in progress and the way to Jaden */
  roadScreen() {
    setMusicContext('menu');
    const road = roadOf(this.save), active = road.active;
    const pool = this.unlockedRoster().filter(roadEligible).sort((a, b2) => this.meanOf(b2) - this.meanOf(a));
    this.roadPick = this.roadPick.filter((id) => pool.some((p) => p.id === id)).slice(0, ROAD_SQUAD);
    const coach = this.benchCoach();
    // 3.2: the way to the road's prize (Noah Froste), counted from 3.2 on
    const { left: toJaden, frac: jadenFrac } = jadenProgress(road.prize ?? 0);
    const ownsJaden = !!this.save.owned[String(ROAD_PRIZE_ID)];
    const mapName = (id: string) => this.m.maps.find((m) => m.id === id)?.name ?? id;
    const diffs = ROAD_DIFFS.map((d) => `<button class="rd-diff${d.id === this.roadDiff ? ' on' : ''} d-${d.id}" data-rdiff="${d.id}" ${active ? 'disabled' : ''}>
        <small>${tr('{mapsLength} PARTIDOS · RANGO {rank}', { mapsLength: d.maps.length, rank: d.rank })}</small><b>${d.label}</b>
        <span class="rd-path">${d.maps.map((m, i) => `<i title="${esc(mapName(m))}">${i + 1}</i>`).join('<em></em>')}</span>
        <span class="rd-prize">${tr('{x1} ◉ · {tokens} fichas{x2}', { x1: d.coins.toLocaleString(locale()), tokens: d.tokens, x2: d.legendary ? ' · <b>Legendario+ asegurado</b>' : '' })}</span>
        <span class="rd-clears">${tr('Completado {x1} {x2}', { x1: road.clears[d.id] ?? 0, x2: (road.clears[d.id] ?? 0) === 1 ? 'vez' : 'veces' })}</span></button>`).join('');
    const slots = Array.from({ length: ROAD_SQUAD }, (_, i) => { const p = this.byId.get(this.roadPick[i]); return `<span class="rd-slot${p ? ' full' : ''}${i === 0 ? ' cap' : ''}">${p ? `${this.mug(p.id, 48)}<small>${esc(p.name)}</small>` : `<b>${i + 1}</b>`}${i === 0 ? '<em>C</em>' : ''}</span>`; }).join('');
    const grid = pool.map((p) => { const r = effectiveRarity(this.save, p), on = this.roadPick.includes(p.id);
      return `<button class="rd-pick r-${r}${on ? ' on' : ''}" data-rpick="${p.id}" style="--rc:${RARITY_COLOR[r]}">${this.mug(p.id, 40)}<span><b>${esc(p.name)}</b><small>${esc(teamLabel(p.teams.find((t) => t.includes('Inazuma') || t.includes('Raimon')) ?? ''))}</small></span></button>`; }).join('');
    const act = active ? ROAD_BY_ID.get(active.diff)! : null;
    this.show(`<div class="screen road-screen">${this.titlebar(tr('Road to Fútbol Frontier'), 'Menú')}
      <div class="rd-hero"><div><small>${tr('MODO DESAFÍO')}</small><b>${tr('Road to Fútbol Frontier')}</b><span>${tr('5 futbolistas del Raimon o de Inazuma Japan, sin Auras, partido tras partido hasta la final del Estadio Zeus. Si pierdes uno, se acaba el camino.')}</span></div>
        <div class="rd-jaden noah${ownsJaden ? ' own' : ''}"><span class="rd-jart">${this.mug(ROAD_PRIZE_ID, 80)}${ownsJaden ? '' : '<i class="rd-lock">🔒</i>'}</span><span><small>${ownsJaden ? tr('OTRA COPIA DE NOAH EN') : tr('NOAH FROSTE EN')}</small><b>${tr('{toJaden} {x1} en Máxima', { toJaden, x1: toJaden === 1 ? 'victoria' : 'victorias' })}</b><i style="width:${jadenFrac * 100}%"></i></span></div></div>
      ${active && act ? `<div class="panel rd-active"><h3>${tr('{x1}Camino en curso · {label}', { x1: uiIcon('trophy'), label: act.label })}</h3>
          <span class="rd-path big">${act.maps.map((m, i) => `<i class="${i < active.level ? 'done' : i === active.level ? 'now' : ''}" title="${esc(mapName(m))}">${i < active.level ? '✔' : i + 1}</i>`).join('<em></em>')}</span>
          <p class="note">${tr('{x1} <b>{x2}</b> (partido {x3} de {mapsLength}, {x4} min).', { x1: tr('Siguiente:'), x2: esc(mapName(act.maps[active.level])), x3: active.level + 1, mapsLength: act.maps.length, x4: active.level + 1 })}</p>
          <div class="rd-squad">${active.squad.map((id, i) => `<span class="rd-slot full${i === 0 ? ' cap' : ''}">${this.mug(id, 48)}<small>${esc(this.byId.get(id)?.name ?? '?')}</small>${i === 0 ? '<em>C</em>' : ''}</span>`).join('')}</div>
          <div class="cp-actions"><button class="btn big" id="rdnext">${tr('Jugar el partido {x1} ▶', { x1: active.level + 1 })}</button><button class="btn blue" id="rdquit">${tr('Abandonar el camino')}</button></div></div>`
        : `<div class="panel"><h3>${tr('{x1}Dificultad', { x1: uiIcon('target') })}</h3><div class="rd-diffs">${diffs}</div></div>
      <div class="panel"><h3>${tr('{x1}Tus 5', { x1: uiIcon('team') })} <small>${tr('{roadPickLength}/{ROAD_SQUAD} · el primero es el capitán · sin Auras', { roadPickLength: this.roadPick.length, ROAD_SQUAD })}</small></h3><div class="rd-squad">${slots}</div>
        <div class="rd-coach">${coach ? `${this.coachArt(coach, 40)}<span><small>${tr('ENTRENADOR')}</small><b>${esc(coach.name)}</b></span>` : `<span class="note">${tr('Sin entrenador en el banquillo.')}</span>`}<button class="btn small blue" id="rdcoach">${coach ? 'Cambiar' : tr('Elegir entrenador')}</button></div>
        <button class="btn big rd-start" id="rdstart" ${this.roadPick.length === ROAD_SQUAD ? '' : 'disabled'}>${this.roadPick.length === ROAD_SQUAD ? tr('¡Empezar en {x1}! ▶', { x1: ROAD_BY_ID.get(this.roadDiff)!.label }) : tr('Elige {x1} más', { x1: ROAD_SQUAD - this.roadPick.length })}</button></div>
      <div class="panel"><h3>${tr('{x1}Raimon e Inazuma Japan', { x1: uiIcon('cards') })} <small>${tr('{poolLength} en tu colección', { poolLength: pool.length })}</small></h3>${pool.length ? `<div class="rd-grid">${grid}</div>` : `<p class="note">${tr('Aún no tienes futbolistas del Raimon o de Inazuma Japan: consíguelos en la máquina Fútbol Frontier o Mundial FFI.')}</p>`}</div>`}
    </div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    this.on('[data-rdiff]', 'click', (_e, el) => { this.roadDiff = el.dataset.rdiff as RoadDiff; this.roadScreen(); });
    this.on('[data-rpick]', 'click', (_e, el) => {
      const id = Number(el.dataset.rpick);
      if (this.roadPick.includes(id)) this.roadPick = this.roadPick.filter((x) => x !== id);
      else if (this.roadPick.length < ROAD_SQUAD) this.roadPick.push(id);
      else { sfx('error'); this.toast(tr('Ya tienes 5: quita uno para cambiarlo')); return; }
      sfx('click'); this.roadScreen();
    });
    document.getElementById('rdcoach')?.addEventListener('click', () => this.coachesScreen('road'));
    document.getElementById('rdstart')?.addEventListener('click', () => {
      if (this.roadPick.length !== ROAD_SQUAD) return;
      roadOf(this.save).active = { diff: this.roadDiff, level: 0, squad: [...this.roadPick] };
      this.persist();
      this.roadPlay();
    });
    document.getElementById('rdnext')?.addEventListener('click', () => this.roadPlay());
    document.getElementById('rdquit')?.addEventListener('click', (e) => this.armed(e.currentTarget as HTMLElement, () => { delete roadOf(this.save).active; this.persist(); this.roadScreen(); }));
  }

  /** the next match of the road in progress */
  private roadPlay() {
    const a = this.save.road?.active, d = a ? ROAD_BY_ID.get(a.diff) : undefined;
    const squad = (a?.squad ?? []).map((id) => this.byId.get(id)!).filter((p) => p && this.owned(p.id));
    if (!a || !d || squad.length !== ROAD_SQUAD) { this.toast(tr('No se pudo empezar el partido')); return; }
    this.roadMatch = { diff: a.diff, level: a.level };
    this.startRun(d.maps[a.level], [squad[0]], squad);
  }

  /** the end of a road match: the normal results, and on top of them where the road goes */
  private roadEnd(r: RunResult & { level: number }) {
    const m = this.roadMatch!;
    this.results(r);
    this.roadMatch = null;
    const road = roadOf(this.save), d = ROAD_BY_ID.get(m.diff)!;
    const box = document.createElement('div');
    box.className = 'modal road-end';
    const mapName = (id: string) => this.m.maps.find((x) => x.id === id)?.name ?? id;
    const finish = (html: string, onOk: () => void, okLabel: string, extra = '') => {
      box.innerHTML = `<div class="panel road-end-card">${html}<div class="cp-actions"><button class="btn big" id="rdok">${okLabel}</button>${extra}</div></div>`;
      document.body.querySelector('#ui')?.appendChild(box) ?? this.root.appendChild(box);
      box.querySelector('#rdok')!.addEventListener('click', () => { box.remove(); onOk(); });
      box.querySelector('#rdlater')?.addEventListener('click', () => box.remove());
    };
    if (!r.victory) {
      delete road.active; this.persist();
      finish(`<small>${tr('ROAD TO FÚTBOL FRONTIER · {toUpperCase}', { toUpperCase: d.label.toUpperCase() })}</small><h2>${tr('Eliminados')}</h2><p>${tr('{x1} <b>{x2} de {mapsLength}</b> ({x3}). El camino vuelve a empezar.', { x1: tr('Caísteis en el partido'), x2: m.level + 1, mapsLength: d.maps.length, x3: esc(mapName(d.maps[m.level])) })}</p>`,
        () => this.roadScreen(), tr('Volver a intentarlo'), '<button class="btn blue" id="rdlater">Cerrar</button>');
      return;
    }
    const level = m.level + 1;
    if (level < d.maps.length) {
      road.active = { ...road.active!, level }; this.persist();
      finish(`<small>${tr('ROAD TO FÚTBOL FRONTIER · {toUpperCase}', { toUpperCase: d.label.toUpperCase() })}</small><h2>${tr('¡Partido {level} superado!', { level })}</h2>
        <span class="rd-path big">${d.maps.map((_x, i) => `<i class="${i < level ? 'done' : i === level ? 'now' : ''}">${i < level ? '✔' : i + 1}</i>`).join('<em></em>')}</span>
        <p>${tr('Siguiente:')} <b>${esc(mapName(d.maps[level]))}</b>.</p>`, () => this.roadPlay(), tr('Jugar el partido {x1} ▶', { x1: level + 1 }), `<button class="btn blue" id="rdlater">${tr('Más tarde')}</button>`);
      return;
    }
    // the road is cleared
    const { jaden, prize, clears } = clearRoad(this.save, m.diff);
    this.save.coins += d.coins; this.save.tokens += d.tokens;
    addCounter(this.save, `road_${m.diff}`, 1);
    const prizes: PullResult[] = [];
    if (d.legendary) {
      const id = codePlayer(this.m.roster, INA483_ODDS, Math.random), p = id === null ? undefined : this.byId.get(id);
      if (p) prizes.push({ player: p, ...addCopy(this.save, p) });
    }
    const j = jaden ? this.byId.get(JADEN_ID) : undefined;
    if (j) prizes.push({ player: j, ...addCopy(this.save, j) });
    const np = prize ? this.byId.get(ROAD_PRIZE_ID) : undefined; // 3.2: Noah Froste
    if (np) prizes.push({ player: np, ...addCopy(this.save, np) });
    this.persist();
    if (this.save.settings.particles !== 'desactivado') confetti(120);
    sfx('legend');
    finish(`<small>${tr('ROAD TO FÚTBOL FRONTIER · {toUpperCase}', { toUpperCase: d.label.toUpperCase() })}</small><h2>${tr('¡Camino completado!')}</h2>
      <p>${tr('Habéis ganado los {mapsLength} partidos hasta la final del Estadio Zeus. Completado', { mapsLength: d.maps.length })} <b>${clears} ${clears === 1 ? 'vez' : 'veces'}</b> ${tr('en {label}.', { label: d.label })}</p>
      <p class="rd-prize big">${tr('+{x1} ◉ · +{tokens} fichas{x2}{x3}', { x1: d.coins.toLocaleString(locale()), tokens: d.tokens, x2: d.legendary ? tr(' · un Legendario o mejor') : '', x3: prize ? ` · ${prize === 'new' ? tr('¡NOAH FROSTE!') : tr('otra copia de Noah Froste')}` : jaden ? ` · ${jaden === 'new' ? tr('¡JADEN EVANS!') : tr('otra copia de Jaden Evans')}` : '' })}</p>
      ${m.diff === 'maxima' && !prize ? `<p class="note">${tr('{x1} en {left} victorias más en Máxima.', { x1: this.save.owned[String(ROAD_PRIZE_ID)] ? tr('Otra copia de Noah Froste') : 'Noah Froste', left: jadenProgress(roadOf(this.save).prize ?? 0).left })}</p>` : ''}`,
      () => { if (prizes.length) void this.capsuleShow(prizes, tr('Road to Fútbol Frontier')).then(() => this.roadScreen()); else this.roadScreen(); }, prizes.length ? tr('¡Abrir premios!') : 'Genial');
  }

  // ------------------------------------------------------------- pre-2.0 coaches
  /** the coach on the bench (owned), if any */
  private benchCoach(): CoachDef | undefined {
    const id = this.save.coaches?.bench;
    return id && this.save.coaches?.owned.includes(id) ? COACH_BY_ID.get(id) : undefined;
  }
  /** Modo Duelo: its screen (ui/duelHub.ts), with your collection; winning the tutorial and the matches is saved */
  /** evento Inazuma Rogue: visible desde ROGUE_EVENT.opensAt; en desarrollo siempre */
  private rogueShown = false;
  private rogueOn() { return this.rogueShown; }
  /** evento Inazuma Rogue: el menú lleva su tema mientras dura */
  private rogueThemed() { return this.rogueShown && rogueTheme(import.meta.env.DEV, new URLSearchParams(location.search).get('qa'), serverNow()); }
  /** la tarjeta del evento, justo debajo de Modo Duelo: progreso, infectados recuperados y aviso si hay algo pendiente */
  private rogueCard() {
    if (!this.rogueOn()) return '';
    const r = rogueOf(this.save), rec = rogueRecovered(r), n = nextMatch(r);
    const pending = !r.started || !!r.resume || [...ROGUE_BY_ID.values()].some((c) => canAfford(r, c.key) && !r.bought[c.key]);
    return `<button class="m4-rogue" data-go="rogue">${pending ? '<i class="dot"></i>' : ''}<span class="lgs">${IZ_LOGO_HTML}<b>×</b><img class="lg" src="${ROGUE_EVENT.art.logoRogue}" alt="Inazuma Rogue"></span>
      <span class="tx"><em>EVENTO ESPECIAL · COLABORACIÓN</em><b>InaZurvivors × Inazuma Rogue</b><small>${wonCount(r)}/${ROGUE_MATCHES.length} partidas · Infectados recuperados: ${rec}/5${n && r.started ? ` · Partida ${rogueNo(n)}` : ''}</small></span>
      <span class="mugs">${[...ROGUE_SURVIVORS, ...ROGUE_INFECTED].slice(0, 6).map((c) => `<img src="${c.art.mug}" alt="">`).join('')}</span>
      <span class="go">${r.started ? 'CONTINUAR' : 'JUGAR EVENTO'} ›</span><span class="inf-b" data-go="rogueinfo" title="Información">i</span></button>`;
  }
  private irAt = 0;
  /**
   * El vínculo con Inazuma Rogue: dice al servidor que el evento está terminado (aunque aún no haya vínculo) y canjea lo que
   * haya llegado de allí como cualquier código (redeem_code: una vez por cuenta). null = sin conexión. Desde el menú, como
   * mucho una vez por minuto.
   */
  private async rogueLinkSync(force = false): Promise<IrState | null> {
    if (!this.rogueOn() || !onlineConfigured() || !signedIn() || (!force && Date.now() - this.irAt < 60000)) return null;
    this.irAt = Date.now();
    try {
      if (rogueOf(this.save).done) await irWin(ROGUE_EVENT.link.id);
      const st = await irSync();
      const got: CodeReward[] = [];
      for (const g of this.cloudLinked ? st.gifts : []) { // nunca antes de elegir con qué copia se juega: el regalo se perdería
        if (hasRedeemed(this.save, g.code)) continue;
        const r = await redeemCode(g.code);
        if (r.status === 'ok' && r.reward) { applyReward(this.save, g.code, r.reward, this.byId, serverNow()); got.push(r.reward); }
      }
      if (got.length) {
        this.persist();
        const names = got.flatMap((r) => [r.player, ...(r.players ?? [])]).filter((id) => id !== ROGUE_EVENT.link.prizeId).map((id) => (id !== null ? this.byId.get(id)?.name : undefined)).filter(Boolean);
        if (names.length || !this.linkPrizeDue()) { sfx('legend'); this.toast(`🎁 Premio por pasarte el evento de Inazuma Rogue${names.length ? `: ${names.join(', ')}` : ''}`, 5000); }
      }
      this.linkPrizeNotice();
      return st;
    } catch { return null; }
  }
  /** 4.01 (autor): Rugares llegaba con un aviso de 5 segundos y nadie se enteraba: una ventana que hay que cerrar, una vez por
   *  cuenta; también a quien ya lo tenía de antes */
  private linkPrizeDue() { const id = ROGUE_EVENT.link.prizeId; return !!this.owned(id) && this.byId.has(id) && !rogueOf(this.save).seen.includes('premio-vinculo'); }
  private linkPrizeNotice() {
    if (!this.linkPrizeDue()) return;
    if (this.screenKey === 'rogue') this.linkPrizeModal(); // llega mientras mira la pantalla de vincular
    else this.afterIntros(() => this.linkPrizeModal());
  }
  private linkPrizeModal() {
    if (!this.linkPrizeDue() || document.querySelector('.lp-modal')) return;
    const p = this.byId.get(ROGUE_EVENT.link.prizeId)!;
    rogueOf(this.save).seen.push('premio-vinculo');
    this.persist();
    sfx('legend');
    const box = document.createElement('div');
    box.className = 'tut-modal lp-modal';
    box.innerHTML = `<div class="panel lp-panel" role="dialog" aria-modal="true" style="--rc:${RARITY_COLOR[p.rarity]}"><h2>${tr('¡FUTBOLISTA CONSEGUIDO!')}</h2>
      <div class="lp-art"><i></i>${this.mug(p.id, 128)}</div><b class="lp-name">${esc(p.name)}</b><span class="lp-rar">${esc(RARITY_LABEL[p.rarity])} · Mixi Max</span>
      <p>${tr('Has ganado la Cadena de InaZurvivors en Inazuma Rogue y se une a tu club. Ya está en tu colección: mételo en tu equipo cuando quieras.')}</p>
      <div class="tut-nav"><button class="btn small blue" data-x>${tr('Cerrar')}</button><span class="spacer"></span><button class="btn" data-go>${tr('Ver su ficha')}</button></div></div>`;
    document.body.appendChild(box);
    box.querySelector('[data-x]')!.addEventListener('click', () => box.remove());
    box.querySelector('[data-go]')!.addEventListener('click', () => { box.remove(); this.stopScenes(); this.collection(p.id); });
  }
  /** abre el evento; sus partidas usan el motor normal (startRun) y devuelven el resultado al evento */
  private rogueEvent(go: 'hub' | 'story' | 'shop' | 'info') {
    this.stopScenes(); this.screenKey = 'rogue'; // the menu's notices (New Year gifts, La Gaceta...) wait until the player is back in the menu
    openRogue({
      m: this.m, save: this.save, dev: import.meta.env.DEV || this.save.profile.name === 'QA_EG',
      persist: () => this.persist(),
      diskRogue: () => { try { return (JSON.parse(localStorage.getItem('ie-survivors-save') ?? 'null') as { rogue?: ReturnType<typeof rogueOf> } | null)?.rogue; } catch { return undefined; } },
      mug: (id, size) => this.mug(id, size as 64),
      kitMug: (id, kit) => this.kitMugOf(id, kit),
      rosterName: (id) => this.byId.get(id)?.name ?? '',
      itemIcon: (code, scale) => this.icon(code, scale),
      toast: (msg) => this.toast(msg),
      gacha: () => { this.gachaBanner = 'rogue'; this.gacha(); },
      give: (id) => { const p = this.byId.get(id); if (p) addCopy(this.save, { id, rarity: p.rarity }); },
      prize: (p) => {
        const s = this.save;
        s.tokens += p.tokens ?? 0; s.coins += p.coins ?? 0;
        if (p.egTokens) s.egTokens = (s.egTokens ?? 0) + p.egTokens;
        if (p.eventTokens) s.eventTokens = (s.eventTokens ?? 0) + p.eventTokens;
        for (const id of p.pennants ?? []) givePennant(s, id);
      },
      pennantArt: (id) => { const d = PENNANT_BY_ID.get(id); return { html: isFrame(d) ? frameSvg(id) : pennantSvg(id, 34), name: d?.name ?? id }; },
      startMatch: (n, team, end, opt) => {
        const map = rogueMap(this.m, n);
        if (!map) { this.toast('Escenario no disponible'); return; }
        this.rogueMatch = { n, end, ...opt };
        this.startRun(map.id, team, team); // la escuadra sale junta: en las misiones cortas los demás no llegaban a jugar
        if (import.meta.env.DEV) { // herramientas de pruebas del evento dentro de la partida
          const bar = document.createElement('div');
          bar.className = 'rg-dev rg-devrun';
          bar.innerHTML = '<b>DEV Rogue</b><button data-d="boss">Saltar a 03:00</button><button data-d="phase2">Fase 2 (66%)</button><button data-d="phase3">Fase 3 (33%)</button><button data-d="win">Victoria</button><button data-d="form">Transformar</button>';
          bar.querySelectorAll<HTMLElement>('[data-d]').forEach((b) => b.addEventListener('click', () => (this.arena() as unknown as { rogueDebug(w: string): void } | null)?.rogueDebug(b.dataset.d!)));
          document.getElementById('hud')?.appendChild(bar);
        }
      },
      exit: () => this.mainMenu(),
      link: {
        available: () => (!onlineConfigured() ? 'sin-servidor' : signedIn() ? 'ok' : 'invitado'),
        state: () => this.rogueLinkSync(true), code: irLinkCode, unlink: irUnlink,
      },
    }, go);
  }

  private duelScreen() {
    this.sleepUnderDuel();
    // 3.3: plus the footballers that only the duel has (Discord), yours when save.duelPlayers has them
    const byId = new Map<number, unknown>([...this.m.roster.map((p) => [p.id, p] as const), ...DUEL_ONLY_ENTRIES.map((p) => [p.id, p] as const)]) as Map<number, RosterEntry>;
    void import('./duelHub').then(({ openDuelHub }) => openDuelHub({
      byId: byId as never, mug: (pid, size) => this.mug(pid, size), name: (pid) => byId.get(pid)?.nickname ?? byId.get(pid)?.name ?? '?',
      rarity: (pid) => byId.get(pid)?.rarity ?? 'legendario', coachArt: (id) => this.coachTex(id),
      // your plate in the match: profile icon in its frame and the name on your banner (the rival's comes with the online)
      plate: (side) => {
        if (side !== 0) return '';
        const name = this.save.onlineName ?? this.save.profile.name, pn = equippedPennant(this.save)?.id;
        return `<span class="dmp-ic">${this.framed(this.profileIcon(38), equippedFrame(this.save)?.id, true)}</span><span class="dmp-tx${pn ? ' rb' : ''}">${pn ? pennantRibbon(pn) : ''}<b class="dmp-name${this.goldName(name)}">${esc(name)}</b><small>${esc(tr('Tú'))}</small></span>`;
      },
      owned: [...Object.keys(this.save.owned).map(Number), ...(this.save.duelPlayers ?? [])], coaches: this.save.coaches?.owned ?? [], benchCoach: this.save.coaches?.bench,
      progress: { ...this.save.duel },
      team: this.save.duel?.team,
      saveTeam: (t) => { (this.save.duel ??= {}).team = t; this.persist(); },
      storyCleared: (id) => { const d = (this.save.duel ??= {}); if (!(d.story ??= []).includes(id)) d.story.push(id); addCounter(this.save, 'duel_story', 1); this.persist(); },
      // the collection's card; a duel-only footballer (Discord) gets the same card from his own entry
      card: (pid) => { const p = this.byId.get(pid) ?? (DUEL_ONLY_ENTRIES.find((d) => d.id === pid) as RosterEntry | undefined); return p ? this.pcard(p) : ''; },
      ranking: (week) => (onlineConfigured() ? duelRanking(week) : Promise.resolve(null)),
      rankPlates: async (names) => {
        await this.loadFlags(names);
        return (name, avatar) => ({ face: this.framed(this.profileIcon(40, this.iconFrom(avatar ?? '')), this.frameOf(name), true), ribbon: this.flagMini(name), nameCls: this.goldName(name).trim(), clan: this.clanBadge(name) });
      },
      // online duels need the service and an account with its name
      pvp: onlineConfigured() && signedIn() && this.save.onlineName ? {
        join: duelPvpJoin, poll: duelPvpPoll, leave: duelPvpLeave, move: duelPvpMove, sync: duelPvpSync, end: duelPvpEnd,
        me: (): PvpPlate => ({ name: this.save.onlineName ?? this.save.profile.name, icon: this.save.profile.icon ?? null, frame: equippedFrame(this.save)?.id ?? null, pennant: equippedPennant(this.save)?.id ?? null }),
        // a player's plate from what the server keeps (the rival's: whatever they sent is only drawn if it exists)
        plate: (p: PvpPlate, you: boolean) => {
          const name = String(p?.name ?? '?').slice(0, 24), pn = typeof p?.pennant === 'string' ? p.pennant : null;
          let ribbon = '';
          try { ribbon = pn ? pennantRibbon(pn) : ''; } catch { ribbon = ''; }
          const ic = p?.icon && typeof p.icon === 'object' && ['emblem', 'player', 'coach'].includes(p.icon.kind) ? { kind: p.icon.kind, id: Number(p.icon.id) } : null;
          return `<span class="dmp-ic">${this.framed(this.profileIcon(38, ic), typeof p?.frame === 'string' ? p.frame : null, true)}</span><span class="dmp-tx${ribbon ? ' rb' : ''}">${ribbon}<b class="dmp-name${this.goldName(name)}">${esc(name)}</b><small>${esc(you ? tr('Tú') : tr('Rival'))}</small></span>`;
        },
      } : undefined,
      // the tier lists are the players' own: the duel's topic of the community tier lists
      makeTierlist: () => {
        document.querySelectorAll('.dh, .dbo, .dbo-tip').forEach((e) => e.remove());
        const d = this.save.tierDraft;
        this.save.tierDraft = d?.topic === 'duelo' ? d : { topic: 'duelo', tiers: {} };
        this.tierTab = 'crear';
        this.tierlistScreen();
      },
      me: this.save.onlineName ?? this.save.profile.name,
      finished: (won, tutorial) => {
        const d = (this.save.duel ??= {});
        if (tutorial && won) d.tutorial = true;
        if (!tutorial && won) d.wins = (d.wins ?? 0) + 1;
        this.persist();
      },
      // with an account the server opens the match and pays it (systems: duel_runs); without one, a guest's own daily cap
      begin: (level, info) => (onlineConfigured() && signedIn() ? duelStart(level, info) : Promise.resolve(null)),
      pay: async (won, tutorial, stats, ticket, level) => {
        const d = (this.save.duel ??= {});
        addCounter(this.save, 'duel_merges', stats.merges);
        addCounter(this.save, 'duel_combos', stats.combos);
        addCounter(this.save, 'duel_ultis', stats.ultis);
        if (tutorial) {
          if (won && !this.save.missions.counters.duel_tutorial) addCounter(this.save, 'duel_tutorial', 1);
          this.persist();
          return null;
        }
        if (won) { addCounter(this.save, 'duel_wins', 1); if (level) addCounter(this.save, `duel_wins_${level}`, 1); }
        let coins = 0, note = '';
        if (ticket) {
          const r = await duelFinish(ticket, won, stats).catch(() => null);
          coins = r?.coins ?? 0;
          if (won && !r) note = tr('Sin conexión: esta victoria no da monedas.');
          else if (won && r?.why === 'cap') note = tr('Ya has cobrado las 10 victorias de hoy.');
          else if (won && r?.why === 'short') note = tr('Partida demasiado corta para cobrar.');
          else if (coins && r) note = tr('Te quedan {n} victorias con premio hoy.', { n: r.left });
        } else if (won && onlineConfigured() && signedIn()) note = tr('Sin conexión: esta victoria no da monedas.');
        else if (won) {
          const today = dayKey(serverNow());
          if (d.day !== today) { d.day = today; d.paid = 0; }
          if ((d.paid ?? 0) < 10) { coins = 30000; d.paid = (d.paid ?? 0) + 1; note = tr('Te quedan {n} victorias con premio hoy.', { n: 10 - d.paid }); }
          else note = tr('Ya has cobrado las 10 victorias de hoy.');
        }
        this.save.coins += coins;
        this.persist();
        return { coins, note };
      },
      close: () => { if (this.screenKey === 'menu-mode') this.mainMenu(); },
      under: this.root,
    }));
  }
  private coachTex(id: string) { return this.m.coaches?.find((c) => c.id === id)?.texture ?? ''; }
  /** a coach's portrait in a frame of his rarity; locked = a silhouette */
  private coachArt(c: CoachDef, size: number, locked = false) {
    const tex = this.coachTex(c.id);
    return `<span class="co-art r-${c.rarity}${locked ? ' locked' : ''}" style="--rc:${RARITY_COLOR[c.rarity]};width:${size}px;height:${size}px">${tex ? `<img src="${tex}" alt="">` : ''}${locked ? '<b>?</b>' : ''}</span>`;
  }
  private coachPassives(c: CoachDef) {
    return `<ul class="co-passives">${c.passives.map((p) => `<li><i>${PASSIVE_ICON[p.kind]}</i>${esc(coachPassiveText(p))}</li>`).join('')}</ul>`;
  }
  private machineLabel(id: string) { return (BANNERS as Record<string, { label: string }>)[id]?.label ?? id; }

  /** a pull of `n` capsules at machine `m`: 2% each for a coach of that machine not owned yet */
  private rollCoach(m: string, n: number): CoachDef | null {
    const owned = new Set(this.save.coaches?.owned ?? []);
    const pool = coachesOfMachine(m as never).filter((c) => !owned.has(c.id));
    if (!pool.length) return null;
    for (let k = 0; k < n; k++) {
      if (Math.random() >= COACH_PULL_CHANCE) continue;
      const c = pool[Math.floor(Math.random() * pool.length)];
      this.save.coaches = { owned: [...owned, c.id], bench: this.save.coaches?.bench ?? c.id }; // the first one goes straight to the bench
      return c;
    }
    return null;
  }

  /** the row of a machine's coaches, under its featured players */
  private machineCoaches(m: string) {
    const list = coachesOfMachine(m as never);
    if (!list.length) return '';
    const owned = new Set(this.save.coaches?.owned ?? []);
    return `<div class="feat-row co-row"><small>${tr('ENTRENADORES · {x1}% por cápsula', { x1: Math.round(COACH_PULL_CHANCE * 100) })}</small><div>${list.map((c) => `<span class="co-feat${owned.has(c.id) ? ' own' : ''}" title="${esc(c.name)}${owned.has(c.id) ? tr(' (ya lo tienes)') : ''}">${this.coachArt(c, 44, !owned.has(c.id))}<small>${esc(c.name)}</small></span>`).join('')}</div></div>`;
  }

  /** a new coach: his card, big, with his passives */
  private coachReveal(c: CoachDef) {
    sfx('legend');
    if (this.save.settings.particles !== 'desactivado') confetti(60);
    const box = document.createElement('div');
    box.className = 'modal co-reveal';
    box.innerHTML = `<div class="panel co-reveal-card r-${c.rarity}" style="--rc:${RARITY_COLOR[c.rarity]}"><small>${tr('¡NUEVO ENTRENADOR!')}</small>${this.coachArt(c, 160)}
      <h2>${esc(c.name)}</h2><span class="rar ${c.rarity}">${RARITY_LABEL[c.rarity].toUpperCase()}</span><em>${esc(c.team)}</em><p class="co-quote">«${esc(c.quote)}»</p>${this.coachPassives(c)}
      <p class="note">${this.save.coaches?.bench === c.id ? tr('Ya está en tu banquillo.') : tr('Ponlo en el banquillo en Mi Equipo o en Entrenadores.')}</p><button class="btn big">${tr('¡Genial!')}</button></div>`;
    this.root.appendChild(box);
    box.querySelector('.btn')!.addEventListener('click', () => box.remove());
  }

  /** Mi Equipo: the bench, with the coach and what he gives */
  private benchPanel() {
    const c = this.benchCoach(), n = this.save.coaches?.owned.length ?? 0;
    // 16.7 (author: «mejora lo del entrenador»): a dugout: the coach under a spotlight on his bench, passives as chips
    return `<div class="panel bench-panel tm-bench${c ? ` r-${c.rarity}` : ' empty'}" ${c ? `style="--rc:${RARITY_COLOR[c.rarity]}"` : ''}>
      <div class="bench-tag">${this.tmIcon('whistle')}${tr('BANQUILLO')}</div>
      ${c ? `<div class="tm-coach">${this.coachArt(c, 96)}<i class="tm-spot"></i></div><div class="bench-tx"><small>${tr('ENTRENADOR · {team}', { team: esc(c.team) })}</small><b>${esc(c.name)}</b><span class="rar ${c.rarity}">${RARITY_LABEL[c.rarity].toUpperCase()}</span>${this.coachPassives(c)}</div>`
        : `<div class="tm-coach"><span class="co-art empty-art">${this.tmIcon('whistle')}</span></div><div class="bench-tx"><small>${tr('ENTRENADOR')}</small><b>${tr('Banquillo vacío')}</b><p class="note">${n ? tr('Elige a uno de tus entrenadores.') : tr('Los entrenadores salen en las máquinas de fichajes de su saga ({x1}% por cápsula). Cada uno da pasivas a todo el equipo.', { x1: Math.round(COACH_PULL_CHANCE * 100) })}</p></div>`}
      <button class="btn small blue" data-go-coaches>${c ? 'Cambiar' : tr('Ver entrenadores')}</button></div>`;
  }

  /** pre-2.0: every coach — owned ones can go on the bench, the rest say where they come from */
  coachesScreen(back: 'menu' | 'squad' | 'road' = 'menu') {
    setMusicContext('menu');
    const owned = new Set(this.save.coaches?.owned ?? []), bench = this.save.coaches?.bench;
    const order = (c: CoachDef) => (owned.has(c.id) ? 0 : 100) - RARITY_ORDER.indexOf(c.rarity);
    const shown = COACHES.filter((c) => (c.machine !== 'sendokai' || owned.has(c.id) || !sendokaiUpcoming(serverNow())) // 2.9: a surprise until it opens
      && (!c.altar || owned.has(c.id) || aliusOpen(serverNow())) // 3.0: Lina Alius, the same
      && (c.id !== REYES_COACH || owned.has(c.id))); // Navidad y Reyes: Jude Relojero has no source yet (the author decides)
    const cards = [...shown].sort((a, b2) => order(a) - order(b2)).map((c) => {
      const own = owned.has(c.id);
      return `<div class="co-card r-${c.rarity}${own ? '' : ' locked'}${bench === c.id ? ' on' : ''}" style="--rc:${RARITY_COLOR[c.rarity]}">
        ${this.coachArt(c, 112, !own)}<div class="co-card-tx"><small>${esc(c.team)}</small><b>${own ? esc(c.name) : '???'}</b><span class="rar ${c.rarity}">${RARITY_LABEL[c.rarity].toUpperCase()}</span>
        ${own ? `<p class="co-quote">«${esc(c.quote)}»</p>` : ''}${this.coachPassives(c)}
        ${own ? `<button class="btn small${bench === c.id ? ' blue' : ''}" data-bench="${c.id}">${bench === c.id ? tr('✔ En el banquillo') : tr('Al banquillo')}</button>`
          : c.altar ? `<p class="co-where">${tr('🔒 Desbloquéala en el <b>Altar de la Piedra Alius</b>')}</p>`
          : c.id === TWITCH_COACH ? `<p class="co-where">${tr('🔒 Drop muy raro de los <b>directos de Twitch</b> (botón Twitch del menú)')}</p>`
          : c.reward ? `<p class="co-where">${tr('🔒 Ficha a los {x1} de <b>{x2}</b> · {n}/{x1}', { x1: c.reward.length, x2: esc(this.machineLabel(c.machine)), n: c.reward.filter((id) => !!this.save.owned[String(id)]).length })}</p>`
          : `<p class="co-where">${tr('{x1} <b>{x2}</b> ({x3}% por cápsula)', { x1: tr('🔒 Sale en la máquina'), x2: esc(this.machineLabel(c.machine)), x3: Math.round(COACH_PULL_CHANCE * 100) })}</p>`}</div></div>`;
    }).join('');
    this.show(`<div class="screen coaches-screen">${this.titlebar('Entrenadores', back === 'squad' ? tr('Mi Equipo') : back === 'road' ? tr('Road to FF') : 'Menú')}
      <div class="panel co-head"><b>${tr('{size} de {COACHESLength} entrenadores', { size: owned.size, COACHESLength: shown.length })}</b><p class="note">${tr('Uno se sienta en el <b>banquillo</b> y da sus pasivas a todo el equipo durante la partida: su formación, objetos raros, afinidad con un elemento, daño, defensa o técnicas combinadas.')}</p></div>
      <div class="co-grid">${cards}</div></div>`);
    this.on('[data-back]', 'click', () => (back === 'squad' ? this.captainSelect() : back === 'road' ? this.roadScreen() : this.mainMenu()));
    this.on('[data-bench]', 'click', (_e, el) => {
      const id = el.dataset.bench!;
      this.save.coaches = { owned: [...owned], ...(bench === id ? {} : { bench: id }) };
      this.persist(); sfx('click'); this.coachesScreen(back);
    });
  }

  // ------------------------------------------------------------- 2.0 Espíritus Guerreros (keshin.ts)
  /** the Ficha EG icon (its own pixel art) */
  /** (author) the collab's celebration in its machine: the banner (3 wins while open) and the frame (Nagi and Isagi), with progress */
  private blRewards() {
    const wins = Math.min(this.save.blWins ?? 0, BLUELOCK_WINS_FOR_BANNER);
    const item = (art: string, label: string, done: boolean, prog: string) =>
      `<span class="bl-rw${done ? ' done' : ''}"><span class="bl-rw-art">${art}</span><span><b>${label}</b><em>${done ? tr('¡Conseguido! Póntelo en tu Perfil') : prog}</em></span></span>`;
    return `<div class="bl-rewards"><small>${tr('RECOMPENSAS DE LA COLABORACIÓN')}</small><div>
      ${item(pennantSvg('colab-bluelock', 30), tr('Banner InaZurvivors x BlueLock'), hasPennant(this.save, 'colab-bluelock'), tr('Gana {BLUELOCK_WINS_FOR_BANNER} partidas · {wins}/{BLUELOCK_WINS_FOR_BANNER}', { BLUELOCK_WINS_FOR_BANNER, wins }))}
      ${item(`<span class="bl-rw-fr">${frameSvg('marco-bluelock')}</span>`, tr('Marco BlueLock'), hasPennant(this.save, 'marco-bluelock'), tr('Ficha a Nagi y a Isagi · {x1}/2', { x1: BLUELOCK_EVENT.players.filter((id) => this.save.owned[String(id)]).length }))}
    </div></div>`;
  }

  /** 2.9: «InaZurvivors x <collab>» with that collab's logo (generated/collab) */
  private collabLogo(id: 'bluelock' | 'sendokai' | 'gta') {
    if (id === 'bluelock') return this.blLogo();
    const logo = this.m.collab?.[id], name = id === 'gta' ? 'GTA VI' : tr('Desafío Sendokai');
    return `<span class="bl-logo sd-logo${id === 'gta' ? ' gta-logo' : ''}"><img class="sd-iz" src="art/logo/logo.png" alt="InaZurvivors"><i class="bl-x">×</i>${logo ? `<img src="${logo}" alt="${name}">` : `<b>${name}</b>`}</span>`;
  }
  /** the Banner de la comunidad: each one's votes, under the machine */
  private communityNote() {
    return `<div class="bl-rewards cm-votes"><small>${tr('LOS MÁS VOTADOS')}</small><div>${COMMUNITY_BANNER.players.map((id, i) => { const p = this.byId.get(id);
      return p ? `<span class="bl-rw${this.owned(id) ? ' done' : ''}"><span class="bl-rw-art">${this.mug(id, 40)}</span><span><b>${i + 1}. ${esc(p.name)}</b><em>${tr('{n} votos', { n: COMMUNITY_BANNER.votes[id] ?? 0 })}</em></span></span>` : ''; }).join('')}</div></div>`;
  }
  /** InaZurvivors x GTA VI: the opening, in the player's language and Madrid's hour */
  private gtaWhen() { return new Date(Date.parse(GTA_EVENT.start)).toLocaleString(locale(), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }); }
  /** InaZurvivors x GTA VI: the banner's rewards (its banner, the «VI» frame) and the mini event Golpe en Leonida */
  private gtaRewards() {
    const n = gtaOwned(this.save), wins = Math.min(this.save.gtaWins ?? 0, GTA_WINS_FOR_BANNER), heist = this.save.gtaHeist?.wins ?? 0;
    const item = (art: string, label: string, got: boolean, prog: string) =>
      `<span class="bl-rw${got ? ' done' : ''}"><span class="bl-rw-art">${art}</span><span><b>${label}</b><em>${got ? tr('¡Conseguido! Póntelo en tu Perfil') : prog}</em></span></span>`;
    return `<div class="bl-rewards gta-rewards"><small>${tr('RECOMPENSAS DE LA COLABORACIÓN')}</small><div>`
      + item(pennantSvg('colab-gta', 30), tr('Banner InaZurvivors x GTA VI'), hasPennant(this.save, 'colab-gta'), tr('Gana {x1} partidas · {wins}/{x1}', { x1: GTA_WINS_FOR_BANNER, wins }))
      + item(`<span class="bl-rw-fr">${frameSvg('marco-gta')}</span>`, tr('Marco GTA VI'), hasPennant(this.save, 'marco-gta'), tr('Ficha a Jason y a Lucia · {n}/{x1}', { n, x1: GTA_EVENT.players.length }))
      + item(`<span class="bl-rw-fr">${frameSvg('marco-gta-vice')}</span>`, tr('Golpe en Leonida: Marco Vice City y {x1} fichas de evento', { x1: GTA_HEIST.tokens }), !!this.save.gtaHeist?.done,
        tr('Gana {x1} partidas en Rango A o más con Jason y Lucia en tu equipo · {x2}/{x1}', { x1: GTA_HEIST.wins, x2: heist }) + (gtaDuo(this.save) ? '' : tr(' (ahora no están los dos)')))
      + '</div></div>';
  }
  /** 2.9: the Sendokai banner's reward: Tampo the coach for owning the five */
  private sdRewards() {
    const tampo = COACH_BY_ID.get('tampo'), n = sendokaiOwned(this.save), done = !!this.save.coaches?.owned.includes('tampo');
    const wins = Math.min(this.save.sdWins ?? 0, SENDOKAI_WINS_FOR_BANNER);
    const item = (art: string, label: string, got: boolean, prog: string) =>
      `<span class="bl-rw${got ? ' done' : ''}"><span class="bl-rw-art">${art}</span><span><b>${label}</b><em>${got ? tr('¡Conseguido! Póntelo en tu Perfil') : prog}</em></span></span>`;
    const pn = item(pennantSvg('colab-sendokai', 30), tr('Banner InaZurvivors x Desafío Sendokai'), hasPennant(this.save, 'colab-sendokai'), tr('Gana {x1} partidas · {wins}/{x1}', { x1: SENDOKAI_WINS_FOR_BANNER, wins }))
      + item(`<span class="bl-rw-fr">${frameSvg('marco-sendokai')}</span>`, tr('Marco Desafío Sendokai'), hasPennant(this.save, 'marco-sendokai'), tr('Ficha a los cinco · {n}/{x1}', { n, x1: SENDOKAI_EVENT.players.length }));
    return tampo ? `<div class="bl-rewards"><small>${tr('RECOMPENSAS DE LA COLABORACIÓN')}</small><div>${pn}<span class="bl-rw sd-rw${done ? ' done' : ''}"><span class="bl-rw-art">${this.coachArt(tampo, 40, !done && n < SENDOKAI_EVENT.players.length)}</span>
      <span><b>${tr('Tampo, entrenador {x1}', { x1: RARITY_LABEL[tampo.rarity] })}</b><em>${done ? tr('¡Conseguido! Ya está en Entrenadores') : tr('Ficha a los cinco · {n}/{x1}', { n, x1: SENDOKAI_EVENT.players.length })}</em></span></span></div>${this.coachPassives(tampo)}</div>` : '';
  }
  /** 2.9: reward coaches (Tampo) that the collection has just earned; the first one goes to an empty bench */
  private rewardCoach(): CoachDef | null {
    const due = rewardCoachesDue((id) => !!this.save.owned[String(id)], this.save.coaches?.owned ?? []);
    if (!due.length) return null;
    this.save.coaches = { owned: [...(this.save.coaches?.owned ?? []), ...due.map((c) => c.id)], bench: this.save.coaches?.bench ?? due[0].id };
    return due[0];
  }
  /** author: «InaZurvivors x BlueLock» — the game's name, an x and the BlueLock logo */
  private blLogo() {
    const logo = this.m.collab?.bluelock;
    return `<span class="bl-logo"><b class="bl-iz">InaZurvivors</b><i class="bl-x">×</i>${logo ? `<img src="${logo}" alt="${tr('BlueLock')}">` : '<b>BlueLock</b>'}</span>`;
  }
  private egIcon(size = 18) { const src = this.m.eg?.ficha; return src ? `<img class="eg-fic" src="${src}" alt="${tr('Ficha EG')}" style="width:${size}px;height:${size}px">` : '<b class="eg-fic">EG</b>'; }
  /** the symbol of a spirit level: II…Ω are drawn; level I has none */
  private egLevel(lv: number, h = 26) {
    const src = this.m.eg?.levels[String(lv)];
    // the symbols are the games' pixel art (24 px high): shown at whole multiples of it, never smoothed
    return lv >= 2 ? (src ? `<img class="eg-lvsym" src="${src}" alt="${KESHIN_LABEL[lv]}" style="height:${Math.max(12, Math.round(h / 12) * 12)}px">` : `<b class="eg-lvsym">${KESHIN_LABEL[lv]}</b>`) : '';
  }
  /** 2.0 (author: «mejora los logos de los miembros del equipo en el botón de Mi Equipo»): the captain bigger with his C,
   *  rarity rings that glow, each awakened warrior spirit as a tiny medal, the free places as dashed rings; they fan out on hover */
  private teamFaces(squad: RosterEntry[]) {
    const faces = squad.slice(0, SQUAD_SIZE).map((p, i) => {
      const r = effectiveRarity(this.save, p), k = keshinOf(p.id), lv = k ? keshinLevel(this.save, p.id) : 0;
      return `<span class="m4-face r-${r}${i === 0 ? ' cap' : ''}" style="--rc:${RARITY_COLOR[r]};--i:${i}" title="${esc(p.name)}">${this.mug(p.id, i === 0 ? 38 : 30)}`
        + `${i === 0 ? '<b class="m4-c">C</b>' : ''}${k && lv ? `<i class="m4-eg" style="--kc:${k.color}">${this.egArt(k)}</i>` : ''}</span>`;
    });
    for (let i = squad.length; i < SQUAD_SIZE; i++) faces.push(`<span class="m4-face empty" style="--i:${i}"><b>+</b></span>`);
    return faces.join('');
  }
  /** the footballer whose spirit is the active one in this run (its ultimate on R), for the signing cards */
  private ultActiveId: number | null = null;
  private ultCalmTimer = 0;
  /** 2.0 (author: «haz más visible lo de la ulti»): when the ultimate fills, a big call in the middle of the screen */
  private ultToast(k: KeshinDef, tech: string) {
    document.querySelector('.ult-toast')?.remove();
    const pad = !!firstPad(), touch = document.body.classList.contains('touch');
    const box = document.createElement('div');
    box.className = 'ult-toast';
    box.style.setProperty('--kc', k.color);
    box.innerHTML = `<i class="ut-rays"></i><span class="ut-art">${this.egArt(k)}</span><div class="ut-tx"><small>${tr('¡DEFINITIVA LISTA!')}</small><b>${esc(tech)}</b>
      <em>${pad ? `${tr('Pulsa')} <kbd>Y</kbd>` : touch ? tr('Toca su botón') : `${tr('Pulsa')} <kbd>R</kbd>`}</em></div>`;
    document.getElementById('hud')?.appendChild(box);
    setTimeout(() => box.classList.add('out'), 1500);
    setTimeout(() => box.remove(), 1900);
  }
  /** 2.0 (author: «cuando fiches a un jugador que salga EG si tiene, hazlo chulo y juiced»): his warrior spirit bursts
   *  out behind him in its colour, its name and level, and whether it is the team's active one or gives its passive */
  private egJoin(e: { playerId: number; active: boolean }) {
    const k = keshinOf(e.playerId), p = this.byId.get(e.playerId), lv = keshinLevel(this.save, e.playerId);
    if (!k || !p) return;
    document.querySelector('.eg-join')?.remove();
    const box = document.createElement('div');
    box.className = `eg-join${e.active ? ' active' : ''}`;
    box.style.setProperty('--kc', k.color);
    box.innerHTML = `<i class="ej-flash"></i><i class="ej-rays"></i>
      <div class="ej-card"><span class="ej-art">${this.egArt(k)}${lv >= 2 ? `<span class="ej-lv">${this.egLevel(lv, 22)}</span>` : ''}
          <span class="ej-mug">${this.mug(p.id, 72)}<small>${esc(p.name)}</small></span></span>
        <div class="ej-tx"><small>${tr('¡FICHAJE! {x1} TRAE SU', { x1: esc(p.name.toUpperCase()) })}</small><em>${tr('ESPÍRITU GUERRERO')}</em><b>${esc(k.name)}</b>
          <span class="ej-role">${e.active ? `${tr('★ ACTIVO · Definitiva')} <i>${esc(tTech(techFor(k, lv).name))}</i> ${tr('con R')}` : `PASIVA · ${esc(k.passive.name)}: ${esc(keshinPassiveText(k, lv))}`}</span></div></div>`;
    document.getElementById('hud')?.appendChild(box);
    sfx('legend');
    setTimeout(() => box.classList.add('out'), 2300);
    setTimeout(() => box.remove(), 2800);
  }
  /** 2.0 (author: «las ultis con la R»): the active warrior spirit's button, bottom right. Its portrait fills up as it
   *  charges; when the ultimate is ready the button springs out, glows in the spirit's colour and shows how to fire it:
   *  R on a keyboard, Y / Triangle on a pad, a tap on a touch screen */
  private renderUlts(s: HudState) {
    const dock = document.getElementById('ultdock');
    if (!dock) return;
    const u = s.ults?.[0], k = u ? keshinOf(u.playerId) : null;
    this.ultActiveId = u?.playerId ?? null;
    const sig = u && k ? String(u.playerId) : '';
    if (dock.dataset.sig !== sig) {
      dock.dataset.sig = sig;
      dock.innerHTML = u && k ? `<button class="ult-btn" data-ult="${u.playerId}" title="${esc(u.tech)} · ${esc(k.name)} (R)">
          <i class="ult-ring"></i>${this.egArt(k, 'ult-art')}<b class="ult-t"></b><em class="ult-pc"></em><kbd class="ult-key"></kbd>${this.uiPiece('rayo_hex', 'ult-bolt')}</button>
        <div class="ult-info"><small>${esc(k.name.toUpperCase())}</small><b>${esc(u.tech)}</b><em class="ult-state"></em></div>` : '';
      dock.classList.remove('ready');
    }
    if (!u || !k) return;
    // (author: «ponlo abajo a la izquierda») on a computer it sits bottom-left (styleHud20.css .ult-dock.left)
    dock.classList.toggle('left', window.matchMedia('(min-width: 901px) and (min-height: 521px)').matches);
    const ready = u.cd <= 0, pad = !!firstPad(), touch = document.body.classList.contains('touch');
    dock.style.setProperty('--cd', String(u.cd)); dock.style.setProperty('--kc', k.color);
    if (ready !== dock.classList.contains('ready')) {
      dock.classList.toggle('ready', ready);
      const hudEl = document.getElementById('hud');
      hudEl?.classList.toggle('ult-ready', ready); // the edges of the screen glow in its colour
      hudEl?.style.setProperty('--ultc', k.color);
      // (author: «que no salga todo el rato, que salga las 3 veces indicando y se apague») when it fills it springs out and
      // flashes three times with the screen's edges, says so in the middle of the screen, then calms down until it is used
      window.clearTimeout(this.ultCalmTimer);
      dock.classList.remove('pop', 'calm');
      if (ready) {
        void dock.offsetWidth; dock.classList.add('pop'); sfx('powerup');
        this.ultToast(k, u.tech);
        this.ultCalmTimer = window.setTimeout(() => dock.classList.add('calm'), 3400);
      }
    }
    const key = pad ? 'Y' : touch ? '' : 'R';
    const kb = dock.querySelector<HTMLElement>('.ult-key')!;
    if (kb.textContent !== key) kb.textContent = key;
    kb.hidden = !key;
    const t = dock.querySelector<HTMLElement>('.ult-t')!, txt = ready ? '' : String(Math.ceil(u.left));
    if (t.textContent !== txt) t.textContent = txt;
    const pc = dock.querySelector<HTMLElement>('.ult-pc')!, pcTxt = ready ? tr('¡YA!') : `${Math.floor((1 - u.cd) * 100)}%`;
    if (pc.textContent !== pcTxt) pc.textContent = pcTxt;
    const st = dock.querySelector<HTMLElement>('.ult-state')!, stTxt = ready ? (pad ? tr('¡LISTA! Pulsa Y') : touch ? tr('¡LISTA! Tócala') : tr('¡LISTA! Pulsa R')) : `Cargando ${Math.round((1 - u.cd) * 100)}%`;
    if (st.textContent !== stTxt) st.textContent = stTxt;
  }
  private egArt(k: KeshinDef, cls = '') { const src = this.m.eg?.spirits[k.id]; return src ? `<img class="eg-art-img ${cls}" src="${src}" alt="${esc(k.name)}">` : `<b class="eg-art-img ${cls}">${esc(k.name[0])}</b>`; }
  /** the badge of a footballer who can call a spirit (lit once unlocked, with its level symbol) */
  private egBadge(id: number, cls = '') {
    if (!keshinOf(id) || !this.m.eg) return '';
    const lv = keshinLevel(this.save, id);
    // (author: «que los EGs se vean más grandes»): the spirit's own portrait, with the EG badge on its corner
    const k = keshinOf(id)!;
    return `<span class="eg-badge ${cls}${lv ? ' on' : ''}" style="--kc:${k.color}" title="${esc(k.name)}${lv ? tr(' · nivel {x1}', { x1: KESHIN_LABEL[lv] }) : tr(' · sin despertar')}"><span class="eg-bart">${this.egArt(k)}</span><img class="eg-bins" src="${this.m.eg.insignia}" alt="${tr('EG')}">${lv >= 2 ? this.egLevel(lv, 14) : ''}</span>`;
  }
  /** the spirit's portrait beside a footballer's face in Mi Equipo (grey until it is awakened) */
  private egMedal(id: number) {
    const k = keshinOf(id);
    if (!k || !this.m.eg) return '';
    const lv = keshinLevel(this.save, id);
    return `<span class="sq-eg${lv ? ' on' : ''}" style="--kc:${k.color}" title="${esc(k.name)}${lv ? tr(' · nivel {x1}', { x1: KESHIN_LABEL[lv] }) : tr(' · sin despertar')}"><span class="sq-eg-art">${this.egArt(k)}</span>${lv >= 2 ? this.egLevel(lv, 14) : ''}</span>`;
  }
  private egTypeLabel(k: KeshinDef) { return k.type === 'parada' ? 'Parada' : k.type === 'regate' ? 'Regate' : k.type === 'defensa' ? 'Defensa' : 'Tiro'; }

  /** 2.0: every warrior spirit, who calls it and the level of each one; unlocked and levelled with Fichas EG */
  keshinScreen(back: 'menu' | number = 'menu', focus?: number) {
    setMusicContext('collection');
    const have = egTokens(this.save);
    const pips = (lv: number) => `<span class="eg-pips">${Array.from({ length: KESHIN_MAX }, (_, i) => `<i class="${i < lv ? 'on' : ''}${i === KESHIN_MAX - 1 ? ' om' : ''}">${KESHIN_LABEL[i + 1]}</i>`).join('')}</span>`;
    const holderRow = (k: KeshinDef, h: { id: number; name: string }) => {
      const p = this.byId.get(h.id);
      if (!p) return '';
      const own = !!this.owned(h.id), lv = keshinLevel(this.save, h.id), cost = nextCost(this.save, h.id), why = canLevel(this.save, h.id);
      const b = statBonus(k, Math.max(1, lv));
      const btn = !own ? `<span class="eg-need">${tr('🔒 Consíguelo en Fichajes')}</span>`
        : cost === null ? `<span class="eg-max">${tr('{egLevel} MÁXIMO', { egLevel: this.egLevel(KESHIN_MAX, 22) })}</span>`
        : `<button class="btn small eg-buy${why === 'ok' ? ' can' : ''}" data-eglv="${h.id}" ${why === 'ok' ? '' : 'disabled'}>${lv ? `Subir a ${KESHIN_LABEL[lv + 1]}` : 'Desbloquear'} · ${this.egIcon(14)} ${cost}</button>`;
      return `<div class="eg-holder${own ? '' : ' off'}${lv ? ' lit' : ''}${focus === h.id ? ' focus' : ''}" data-egh="${h.id}">
        <span class="eg-hmug">${this.mug(h.id, 44)}</span>
        <div class="eg-htx"><b>${esc(p.name)}</b>${lv ? `<span class="eg-hlv">${this.egLevel(lv, 18) || `<em>${tr('Nivel I')}</em>`}<small>+${Math.round(b.pct * 100)}% ${STAT_SHORT[b.key]}</small></span>` : `<small class="note">${own ? tr('Sin despertar') : tr('No está en tu colección')}</small>`}
          ${pips(lv)}</div>${btn}</div>`;
    };
    const cards = KESHINS.map((k) => {
      const best = Math.max(0, ...k.holders.map((h) => keshinLevel(this.save, h.id)));
      const shown = Math.max(1, best);
      const t = techFor(k, shown);
      return `<article class="eg-card ${keshinElClass(k)}${best ? ' awake' : ''}${best >= KESHIN_MAX ? ' omega' : ''}" style="--kc:${k.color};--ec:${ELEMENT_COLOR[k.element]}" data-egcard="${k.id}">
        <div class="eg-stage" data-egview="${k.id}" title="${tr('Ver la carta')}"><i class="eg-rays"></i><i class="eg-ring"></i><i class="eg-embers"></i>${this.egArt(k)}<span class="eg-zoom">${tr('VER CARTA')}</span>
          <span class="eg-elem">${elementIcon(k.element, 18)}</span>${best >= 2 ? `<span class="eg-best">${this.egLevel(best, 30)}</span>` : ''}</div>
        <div class="eg-body"><small class="eg-title">${esc(k.title)}</small><h3>${esc(k.name)}</h3>
          <div class="eg-chips"><span class="eg-chip el">${esc(tEl(k.element))}</span><span class="eg-chip">${this.egTypeLabel(k)}</span><span class="eg-chip st">+${STAT_SHORT[statBonus(k, 1).key]}</span></div>
          <div class="eg-tech"><span class="eg-k">${tr('DEFINITIVA · tecla R')}</span><b>${esc(tTech(t.name))}</b><small>${tr('Potencia {power}{x1} · la lanzas tú con R o su botón (cada {ultCooldownSec} s; mejórala en Mejoras · «Espíritu despierto»)', { power: t.power, x1: best ? '' : tr(' (nivel I)'), ultCooldownSec: perkEffects(this.save).ultCooldownSec })}</small></div>
          <div class="eg-pas"><span class="eg-k">${tr('PASIVA · {passiveName}', { passiveName: esc(k.passive.name) })}</span><p>${esc(keshinPassiveText(k, shown))}${best ? '' : ` <small>${tr('(nivel I)')}</small>`}</p><small class="eg-game">${tr('En GO: «{game}»', { game: esc(k.passive.game) })}</small></div>
          <div class="eg-holders">${k.holders.map((h) => holderRow(k, h)).join('')}</div></div>${this.egFrame(best)}</article>`;
    }).join('');
    const awake = Object.keys(this.save.keshin ?? {}).filter((id) => keshinOf(Number(id))).length;
    const total = KESHINS.reduce((n, k) => n + k.holders.filter((h) => this.byId.has(h.id)).length, 0);
    this.show(`<div class="screen eg-screen">${this.titlebar(tr('Espíritus Guerreros'), back === 'menu' ? 'Menú' : 'Colección')}
      <header class="eg-head"><i class="eg-head-glow"></i>
        <div class="eg-logo"><small>${tr('INAZURVIVORS 2.0')}</small><b>${tr('ESPÍRITUS GUERREROS')}</b><span>${tr('Despierta el espíritu que llevan dentro tus futbolistas')}</span></div>
        <div class="eg-wallet" title="${tr('Fichas EG')}">${this.egIcon(30)}<span><small>${tr('FICHAS EG')}</small><b>${have}</b></span></div>
        <div class="eg-howto">
          <div><b>${awake}/${total}</b><small>${tr('despertados')}</small></div>
          <div><b>${tr('Despertar')}</b><small>${this.egIcon(12)} ${keshinStepCost(1)}</small></div>
          <div><b>${tr('Subir nivel')}</b><small>${tr('II {egIcon}1 · III 2 · IV 3 · V 4 · Ω 5', { egIcon: this.egIcon(12) })}</small></div>
          <div class="eg-levels">${[2, 3, 4, 5, 6].map((l) => this.egLevel(l, 22)).join('')}</div>
          <p class="note">${tr('Mientras su futbolista juega, el espíritu da su <b>pasiva a todo el equipo</b>, sube un <b>% la estadística</b> de su técnica (se acumula con cada nivel) y le enseña su <b>supertécnica</b>. Las Fichas EG se ganan venciendo arenas en rango A, S y X, superando rangos por primera vez y aguantando en el infinito.')}</p></div>
      </header>
      <div class="eg-grid">${cards}</div></div>`);
    this.on('[data-back]', 'click', () => (back === 'menu' ? this.mainMenu() : this.collection(back)));
    this.on('[data-eglv]', 'click', (_e, el) => {
      const id = Number(el.dataset.eglv), k = keshinOf(id)!, before = keshinLevel(this.save, id);
      const r = levelKeshin(this.save, id);
      if (typeof r !== 'number') { sfx('error'); this.toast(r === 'poor' ? tr('Te faltan Fichas EG') : tr('No se puede ahora')); return; }
      this.persist();
      const y = window.scrollY;
      this.keshinSummon(k, id, before, r, () => { this.keshinScreen(back, id); window.scrollTo(0, y); });
    });
    this.on('[data-egview]', 'click', (_e, el) => this.keshinCard(el.dataset.egview as KeshinDef['id']));
    if (focus) window.setTimeout(() => this.root.querySelector(`[data-egh="${focus}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
  }

  /** (author: «juiced y currada, que deje ver la tarjeta con lo 3D») the spirit's trading card, big: it turns in 3D after the
   *  pointer (or a finger), floats on its own and shines like foil; a tap turns it over (who calls it and what each level
   *  gives), a drag spins it, the arrows go through the spirits; Esc or a tap outside closes it */
  private keshinCard(id: KeshinDef['id']) {
    const i0 = KESHINS.findIndex((k) => k.id === id);
    if (i0 < 0) return;
    document.querySelector('.egx')?.remove();
    const box = document.createElement('div');
    box.className = 'egx';
    document.body.appendChild(box);
    sfx('whoosh');
    let idx = i0, base = 0, dragX = 0, dragging = false, moved = false, x0 = 0, rx = 0, ry = 0, raf = 0;
    const t0 = performance.now();
    const render = () => {
      const k = KESHINS[idx];
      const best = Math.max(0, ...k.holders.map((h) => keshinLevel(this.save, h.id))), shown = Math.max(1, best), t = techFor(k, shown), sb = statBonus(k, 1).key;
      const holders = k.holders.filter((h) => this.byId.has(h.id)).map((h) => {
        const lv = keshinLevel(this.save, h.id), own = !!this.owned(h.id);
        return `<div class="egx-h${own ? '' : ' off'}${lv ? ' lit' : ''}">${this.mug(h.id, 40)}<b>${esc(this.byId.get(h.id)!.name)}</b><span>${lv ? (this.egLevel(lv, 18) || tr('Nivel I')) : own ? tr('Sin despertar') : tr('No lo tienes')}</span></div>`;
      }).join('');
      const rows = Array.from({ length: KESHIN_MAX }, (_, n) => n + 1).map((lv) => `<tr class="${lv <= best ? 'on' : ''}${lv === KESHIN_MAX ? ' om' : ''}"><th>${lv >= 2 ? this.egLevel(lv, 16) : 'I'}</th><td>+${Math.round(statBonus(k, lv).pct * 100)}% ${STAT_SHORT[sb]}</td><td>${techFor(k, lv).power}</td><td>${esc((keshinPassiveText(k, lv).match(/[+-]\d+(?:,\d+)?%/g) ?? []).join(' ') || '—')}</td></tr>`).join('');
      box.className = `egx ${keshinElClass(k)}${best ? ' awake' : ''}${best >= KESHIN_MAX ? ' omega' : ''}`;
      box.style.setProperty('--kc', k.color);
      box.style.setProperty('--ec', ELEMENT_COLOR[k.element]);
      box.innerHTML = `<i class="egx-bg"></i><i class="egx-rays"></i>
        <button class="egx-nav prev" aria-label="${tr('Anterior')}">‹</button>
        <div class="egx-scene"><div class="egx-card in">
          <div class="egx-face egx-front"><i class="egx-foil"></i>
            <div class="egx-top">${elementIcon(k.element, 26)}<small>${esc(k.title)}</small>${best >= 2 ? `<span class="egx-lv">${this.egLevel(best, 34)}</span>` : ''}</div>
            <div class="egx-art"><i class="egx-art-rays"></i>${this.egArt(k)}${best ? '' : `<span class="egx-sleep">${tr('SIN DESPERTAR')}</span>`}</div>
            <h2>${esc(k.name)}</h2>
            <div class="egx-chips"><span>${esc(tEl(k.element))}</span><span>${this.egTypeLabel(k)}</span><span>+${STAT_SHORT[sb]}</span></div>
            <div class="egx-box"><small>${tr('DEFINITIVA · R')}</small><b>${esc(tTech(t.name))}</b><em>${tr('Potencia {power}', { power: t.power })}</em></div>
            <div class="egx-box pas"><small>${tr('PASIVA · {passiveName}', { passiveName: esc(k.passive.name) })}</small><p>${esc(keshinPassiveText(k, shown))}</p></div>
            <div class="egx-foot"><span>${tr('{x1}ESPÍRITU GUERRERO', { x1: this.m.eg ? `<img src="${this.m.eg.insignia}" alt="">` : '' })}</span><span>${idx + 1}/${KESHINS.length}</span></div>
            <i class="egx-glare"></i>${this.egFrame(best)}</div>
          <div class="egx-face egx-back"><i class="egx-foil"></i>
            <div class="egx-back-logo">${this.m.eg ? `<img src="${this.m.eg.insignia}" alt="">` : ''}<b>${esc(k.name)}</b><small>${tr('En GO: «{game}»', { game: esc(k.passive.game) })}</small></div>
            <h3>${tr('Lo despiertan')}</h3><div class="egx-hs">${holders}</div>
            <h3>${tr('Por nivel')}</h3><p class="egx-pt">${esc(k.passive.name)}: ${esc(keshinPassiveText(k, 1).replace(/^[+-]\d+(?:,\d+)?%\s*/, ''))}</p><table class="egx-t"><tr><th></th><th>${tr('Estad.')}</th><th>${tr('Pot.')}</th><th>${esc(k.passive.name)}</th></tr>${rows}</table>
            <i class="egx-glare"></i></div>
        </div></div>
        <button class="egx-nav next" aria-label="${tr('Siguiente')}">›</button>
        <div class="egx-hint">${tr('Mueve el ratón o arrastra para girarla · tócala para darle la vuelta · ← → otro espíritu · Esc para cerrar')}</div>
        <button class="btn small egx-close">${tr('Cerrar')}</button>`;
      const card = box.querySelector<HTMLElement>('.egx-card')!;
      box.querySelector('.prev')!.addEventListener('click', (e) => { e.stopPropagation(); go(-1); });
      box.querySelector('.next')!.addEventListener('click', (e) => { e.stopPropagation(); go(1); });
      box.querySelector('.egx-close')!.addEventListener('click', close);
      const scene = box.querySelector<HTMLElement>('.egx-scene')!;
      scene.addEventListener('pointerdown', (e) => { dragging = true; moved = false; x0 = e.clientX; dragX = 0; scene.setPointerCapture(e.pointerId); });
      scene.addEventListener('pointermove', (e) => {
        const r = scene.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        if (dragging) { dragX = e.clientX - x0; if (Math.abs(dragX) > 6) moved = true; }
        ry = (x - 0.5) * 30; rx = (0.5 - y) * 24;
        card.style.setProperty('--gx', `${Math.round(x * 100)}%`); card.style.setProperty('--gy', `${Math.round(y * 100)}%`);
      });
      scene.addEventListener('pointerup', () => {
        if (!dragging) return;
        dragging = false;
        if (!moved) { base += 180; sfx('whoosh'); } // a tap turns it over
        else base = Math.round((base + dragX * 0.6) / 180) * 180; // a drag spins it, and it settles on a face
        dragX = 0;
      });
      scene.addEventListener('pointerleave', () => { if (!dragging) { rx = 0; ry = 0; } });
    };
    const go = (d: number) => { idx = (idx + d + KESHINS.length) % KESHINS.length; base = 0; sfx('click'); render(); };
    const tick = () => {
      if (!box.isConnected) return;
      const card = box.querySelector<HTMLElement>('.egx-card'), t = (performance.now() - t0) / 1000;
      if (card) { // it floats and sways on its own, plus the pointer's tilt and the turn
        const turn = base + ry + Math.sin(t * 0.9) * 4 + dragX * 0.6;
        card.style.transform = `translateY(${(Math.sin(t * 1.6) * 6).toFixed(1)}px) rotateX(${(rx + Math.cos(t * 1.1) * 3).toFixed(1)}deg) rotateY(${turn.toFixed(1)}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === ' ') { e.preventDefault(); base += 180; }
    };
    const close = () => { cancelAnimationFrame(raf); document.removeEventListener('keydown', key); box.classList.add('out'); window.setTimeout(() => box.remove(), 220); };
    box.addEventListener('click', (e) => { const el = e.target as HTMLElement; if (el === box || el.classList.contains('egx-bg') || el.classList.contains('egx-rays')) close(); });
    document.addEventListener('keydown', key);
    render();
    raf = requestAnimationFrame(tick);
  }

  /** the awakening (or a new level): the spirit comes out of the dark over its footballer, its level symbol falls in */
  private keshinSummon(k: KeshinDef, id: number, from: number, to: number, done: () => void) {
    const p = this.byId.get(id)!, b = statBonus(k, to), t = techFor(k, to);
    const box = document.createElement('div');
    box.className = `eg-summon ${keshinElClass(k)}${from ? ' up' : ' first'}${to >= KESHIN_MAX ? ' omega' : ''}`;
    box.style.setProperty('--kc', k.color);
    box.style.setProperty('--ec', ELEMENT_COLOR[k.element]);
    box.innerHTML = `<i class="es-dark"></i><i class="es-burst"></i><i class="es-rays"></i><i class="es-ring r1"></i><i class="es-ring r2"></i><i class="es-sparks">${Array.from({ length: 18 }, (_, i) => `<b style="--a:${i * 20}deg;--d:${(i % 6) * 70}ms"></b>`).join('')}</i>
      <div class="es-center"><div class="es-fw"><div class="es-spirit">${this.egArt(k, 'es-img')}</div>${this.egFrame(from || to)}</div><div class="es-player">${this.mug(id, 64)}</div></div>
      <div class="es-text"><small>${from ? tr('¡EL ESPÍRITU CRECE!') : tr('¡ESPÍRITU GUERRERO DESPERTADO!')}</small><b>${esc(k.name)}</b><span>${esc(p.name)} · ${esc(k.title)}</span>
        <div class="es-lv">${to >= 2 ? this.egLevel(to, 64) : `<em>${tr('NIVEL I')}</em>`}</div>
        <ul class="es-gain"><li>+${Math.round(b.pct * 100)}% ${STAT_SHORT[b.key]}</li><li>${esc(k.passive.name)}: ${esc(keshinPassiveText(k, to))}</li><li>${tr('Definitiva (R): {tName} · potencia {power}', { tName: esc(tTech(t.name)), power: t.power })}</li></ul>
        <button class="btn big es-ok">${tr('¡Genial!')}</button></div>`;
    document.body.appendChild(box);
    egAwaken(k.element, to >= KESHIN_MAX ? 'omega' : from ? 'up' : 'first'); // 2.1 (author): epic, and by its affinity
    window.setTimeout(() => sfx('thunder'), 120); // 3.0 (author): and a bolt
    if (from) window.setTimeout(() => { // (author) a level up makes the frame burst and grow
      const fr = box.querySelector('.es-fw .eg-frame');
      if (fr) { fr.className = `eg-frame fl-${Math.min(KESHIN_MAX, to)} grow`; }
    }, 1000);
    if (this.save.settings.particles !== 'desactivado') window.setTimeout(() => confetti(), 900);
    let closed = false;
    const close = () => { if (closed) return; closed = true; box.classList.add('out'); window.setTimeout(() => { box.remove(); done(); }, 260); };
    window.setTimeout(() => box.querySelector('.es-ok')?.addEventListener('click', close), 500);
  }

  /** 2.1 (author): the frame of a spirit by its affinity, growing with its level (1..6 = I..Ω; 0 shows as I): a border,
   *  corner ornaments, edge ornaments from III, a pulsing glow from V, a double border at Ω (styleEgFrames.css) */
  private egFrame(lv: number) {
    const n = Math.max(1, Math.min(KESHIN_MAX, lv));
    return `<i class="eg-frame fl-${n}"><i class="ef-ring"></i>${['c1', 'c2', 'c3', 'c4'].map((c) => `<i class="ef-c ${c}"></i>`).join('')}${['m1', 'm2', 'm3', 'm4'].map((c) => `<i class="ef-m ${c}"></i>`).join('')}</i>`;
  }

  /** the panel of a footballer's spirit in his sheet (Colección) */
  private keshinPanel(d: RosterEntry) {
    const k = keshinOf(d.id);
    if (!k) return '';
    const lv = keshinLevel(this.save, d.id), b = statBonus(k, Math.max(1, lv));
    return `<div class="eg-panel ${keshinElClass(k)}${lv ? ' lit' : ''}" style="--kc:${k.color};--ec:${ELEMENT_COLOR[k.element]}">${this.egFrame(lv)}
      <span class="eg-pimg">${this.egArt(k)}</span>
      <div class="eg-ptx"><small>${tr('ESPÍRITU GUERRERO')}</small><b>${esc(k.name)} ${lv >= 2 ? this.egLevel(lv, 20) : lv ? `<em>${tr('Nivel I')}</em>` : ''}</b>
        <span>${lv ? `+${Math.round(b.pct * 100)}% ${STAT_SHORT[b.key]} · ${esc(k.passive.name)} · ${esc(tTech(techFor(k, lv).name))}` : tr('Sin despertar · {passiveName} y {techName}', { passiveName: esc(k.passive.name), techName: esc(k.tech.name) })}</span></div>
      <button class="btn small${lv ? ' blue' : ''}" data-keshin="${d.id}">${lv ? tr('Ver espíritu') : `Despertar · ${this.egIcon(14)} ${nextCost(this.save, d.id)}`}</button></div>`;
  }

  /** 2.0 launch notice: the gift of Fichas EG (once) */
  /**
   * 2.0 (author: «muy épico»): the launch intro, once per browser — a lightning bolt and a shockwave, the logo slams in,
   * a giant «2.0» drops with electricity, the 19 spirits light up in a ring round it in their affinity colours, the
   * novelties come in one by one, and the board's 2.0 news is one click away.
   */
  /**
   * (author) the spirits orbit the «2.0»: an oval sized by the number every frame (so it never reaches «ESPÍRITUS
   * GUERREROS» below, on any screen), in front bigger and over the number, behind smaller, dimmer and under it; the
   * pointer (mouse or finger) pushes the nearby ones away and they drift back to their orbit.
   */
  private launchOrbit(box: HTMLElement) {
    const wrap = box.querySelector('.l2-vw') as HTMLElement | null, num = box.querySelector('.l2-v') as HTMLElement | null;
    const spans = [...box.querySelectorAll<HTMLElement>('.l2-ring span')];
    if (!wrap || !num || !spans.length) return;
    const push = spans.map(() => ({ x: 0, y: 0 }));
    let px = -9999, py = -9999;
    box.addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; });
    box.addEventListener('pointerdown', (e) => { px = e.clientX; py = e.clientY; });
    box.addEventListener('pointerleave', () => { px = -9999; py = -9999; });
    const t0 = performance.now();
    const frame = (now: number) => {
      if (!box.isConnected) return;
      const t = (now - t0) / 1000, w = wrap.getBoundingClientRect(), r = num.getBoundingClientRect();
      const cx = r.left - w.left + r.width / 2, cy = r.top - w.top + r.height * 0.44;
      const Rx = Math.min(r.width * 1.05 + 60, window.innerWidth / 2 - 22), Ry = r.height * 0.36; // wide, with depth
      spans.forEach((s, i) => {
        const a = (i / spans.length) * Math.PI * 2 + t * 0.32, depth = Math.sin(a); // +1 in front (bottom of the oval), -1 behind
        const x = cx + Math.cos(a) * Rx, y = cy + depth * Ry;
        const p = push[i], dx = w.left + x + p.x - px, dy = w.top + y + p.y - py, d = Math.hypot(dx, dy) || 1;
        if (d < 120) { const f = ((120 - d) / 120) * 7; p.x += (dx / d) * f; p.y += (dy / d) * f; }
        p.x *= 0.92; p.y *= 0.92;
        const appear = Math.max(0, Math.min(1, (t - 1.2 - i * 0.06) / 0.45)), sc = (0.55 + (depth + 1) * 0.4) * (0.5 + 0.5 * appear); // (author) the nearer, the bigger: 0.55 behind, 1.35 in front
        s.style.transform = `translate(${(x + p.x).toFixed(1)}px, ${(y + p.y).toFixed(1)}px) scale(${sc.toFixed(3)})`;
        s.style.zIndex = depth > 0 ? '3' : '1';
        s.style.opacity = (appear * (0.4 + (depth + 1) * 0.3)).toFixed(3);
      });
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  private launchPending() {
    try { return localStorage.getItem(`iz-launch-${PUBLIC_VERSION}`) !== '1'; } catch { return false; }
  }
  /** the launch intro of a version (the current one by default): its number, its tagline and its features. 2.0 is the
   *  spirits' (and its news button replays it); 2.4 orbits the five languages, 2.5 the seven, with their flags */
  private launch20(version = PUBLIC_VERSION) {
    if (version === '2.8') { this.launch28(); return; }
    if (version === '3.0') { this.launch30(false); return; }
    // 3.2 (author: «cambia los pop-ups del principio, cúrratelo»): a version whose news is marked `announce` comes as the
    // special edition of La Gaceta instead of the spirits' ring (it was the same ring for every version)
    // 3.62 (author: «que ya no salga lo de los EG, siempre sale eso»): any other version comes in La Gaceta too, with its own
    // news; the spirits' ring is only 2.0's
    const news = allNews(onlineConfigured(), serverNow());
    const special = news.find((n) => n.announce && n.date === PUBLIC_RELEASES.find((r) => r.version === version)?.date)
      ?? (['2.0', '2.4', '2.5', '2.7'].includes(version) ? undefined : news.find((n) => n.id === `version-${version}`));
    if (special) { try { localStorage.setItem(`iz-launch-${version}`, '1'); } catch { /* private window */ } this.newsAnnounce(special, version); return; }
    try { localStorage.setItem(`iz-launch-${version}`, '1'); } catch { /* private window: it may show again */ }
    const rel = PUBLIC_RELEASES.find((r) => r.version === version) ?? PUBLIC_RELEASES[0];
    const spirits = version === '2.0';
    const sub = spirits ? tr('ESPÍRITUS GUERREROS') : version === '2.4' ? tr('CINCO IDIOMAS') : version === '2.5' ? tr('SIETE IDIOMAS') : version === '2.7' ? tr('GUÍA Y TUTORIAL') : tr('NUEVA VERSIÓN');
    const guide = version === '2.7'; // 2.7: its main button starts the menu tour
    const langs = version === '2.4' ? LANGS.filter((l) => ['es', 'en', 'fr', 'it', 'de'].includes(l.id)) : LANGS;
    const newsId = spirits ? 'version-2-0-espiritus' : `version-${rel.version}`;
    const box = document.createElement('div');
    box.className = 'launch20';
    const LANG_COLORS = ['#ffd23a', '#5ad8ff', '#6a8cff', '#5ee05a', '#ff6a2a', '#ff4f8b', '#b36bff']; // 2.5: seven languages
    const ring = spirits || (version !== '2.4' && version !== '2.5')
      ? KESHINS.map((k, i) => `<span style="--d:${i * 60}ms;--kc:${k.color}">${this.egArt(k)}</span>`).join('')
      : [...langs, ...langs, ...langs].map((l, i) => `<span class="l2-lang" style="--d:${i * 60}ms;--kc:${LANG_COLORS[i % langs.length]}"><svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${FLAG_SVG[l.id] ?? ''}</svg><b>${l.id.toUpperCase()}</b></span>`).join('');
    const feats = rel.features.slice(0, 10).map((f, i) => `<b style="--d:${i * 110}ms">${f.icon} ${esc(f.title)}</b>`).join('');
    box.innerHTML = `<i class="l2-rays"></i><i class="l2-glow"></i><i class="l2-shock"></i><i class="l2-bolt"></i><i class="l2-flash"></i>
      <div class="l2-main"><div class="l2-logo">INAZURVIVORS</div><div class="l2-vw"><div class="l2-ring">${ring}</div><div class="l2-v">${esc(rel.version)}</div></div><div class="l2-sub">${sub}</div>
        <div class="l2-feats">${feats}</div>
        <div class="l2-btns"><button class="btn big blue" data-l2news>${tr('Ver todas las novedades')}</button>${guide ? `<button class="btn big" data-l2tour>${tr('Ver el recorrido ▶')}</button>` : `<button class="btn big" data-l2go>${tr('¡A jugar! ▶')}</button>`}</div></div>
      <button class="l2-skip" data-l2go>${tr('Saltar')}</button>`;
    document.body.appendChild(box);
    this.launchOrbit(box);
    window.setTimeout(() => sfx('boom'), 150);
    if (spirits) window.setTimeout(() => egAwaken('Fuego', 'omega'), 450);
    window.setTimeout(() => sfx('legend'), 2200);
    if (this.save.settings.particles !== 'desactivado') window.setTimeout(() => confetti(140), 1200);
    let closed = false;
    const close = (news: boolean) => {
      if (closed) return; closed = true;
      document.removeEventListener('keydown', onKey);
      box.classList.add('out');
      window.setTimeout(() => { box.remove(); if (news) this.devlog(newsId); }, 420);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(false); };
    document.addEventListener('keydown', onKey);
    box.querySelectorAll('[data-l2go]').forEach((b) => b.addEventListener('click', () => close(false)));
    box.querySelector('[data-l2news]')!.addEventListener('click', () => close(true));
    box.querySelector('[data-l2tour]')?.addEventListener('click', () => { close(false); window.setTimeout(() => this.menuTour(), 450); });
  }

  /**
   * 2.8 (author: «un anuncio del estilo de los EG, pero estilo diferente, que no sea lo mismo»): a poster premiere instead
   * of the spirits' ring. Light sweeps a dark stage, the new logo builds itself, a «2.8 · NUEVO ASPECTO» seal stamps in,
   * a line of captains in the new drawn frames pops up, banners swing in from the top, and the news land as stickers.
   */
  private launch28() {
    try { localStorage.setItem('iz-launch-2.8', '1'); } catch { /* private window: it may show again */ }
    const rel = PUBLIC_RELEASES.find((r) => r.version === '2.8') ?? PUBLIC_RELEASES[0];
    const frames = ['marco-leyenda', 'marco-inazuma', 'marco-bluelock', 'marco-ukiyo', 'marco-supernova'];
    const banners = ['once-leyenda', 'inazuma', 'gran-ola', 'supernova'];
    const face = this.frameFace();
    const box = document.createElement('div');
    box.className = 'l28';
    box.innerHTML = `<i class="l28-sweep"></i><i class="l28-sweep s2"></i><i class="l28-grain"></i>
      <div class="l28-flags">${banners.map((b, i) => `<span style="--i:${i}">${pennantSvg(b, 64)}</span>`).join('')}</div>
      <div class="l28-main">
        <div class="l28-logo lg-host">${this.artLogo(true)}</div>
        <div class="l28-seal"><small>${tr('VERSIÓN')}</small><b>${esc(rel.version)}</b><em>${tr('NUEVO ASPECTO')}</em></div>
        <div class="l28-row">${frames.map((f, i) => `<span class="l28-fr" style="--i:${i}">${this.framed(face, f)}</span>`).join('')}</div>
        <div class="l28-stk">${rel.features.map((f, i) => `<span style="--i:${i};--r:${[-3, 2, -2, 3, -1][i % 5]}deg"><i>${f.icon}</i><b>${esc(f.title)}</b><small>${esc(f.text)}</small></span>`).join('')}</div>
        <div class="l28-btns"><button class="btn big blue" data-l2news>${tr('Ver todas las novedades')}</button><button class="btn big" data-l2go>${tr('¡A jugar! ▶')}</button></div>
      </div>
      <button class="l2-skip" data-l2go>${tr('Saltar')}</button>`;
    document.body.appendChild(box);
    window.setTimeout(() => sfx('boom'), 300);
    window.setTimeout(() => sfx('legend'), 1500);
    if (this.save.settings.particles !== 'desactivado') window.setTimeout(() => confetti(90), 1700);
    let closed = false;
    const close = (news: boolean) => {
      if (closed) return; closed = true;
      document.removeEventListener('keydown', onKey);
      box.classList.add('out');
      window.setTimeout(() => { box.remove(); if (news) this.devlog('version-2.8'); }, 420);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(false); };
    document.addEventListener('keydown', onKey);
    box.querySelectorAll('[data-l2go]').forEach((b) => b.addEventListener('click', () => close(false)));
    box.querySelector('[data-l2news]')!.addEventListener('click', () => close(true));
  }

  /** 3.0 (author: «de mientras que salga un banner de contador»): the week before the 25th, a live countdown under the
   *  header that opens the teaser; from the 25th, for a week, «ya disponible» and it takes you to the author's TikTok video */
  /** 3.9 (author): the newest post on X with a code inside (systems/xPost.ts); asked on start and every 10 minutes */
  private xPost: XPost | null = null;
  private async xPostSync() {
    if (!onlineConfigured()) return;
    try {
      const was = this.xPost?.id, p = await xPostNow();
      this.xPost = xPostOpen(p, serverNow()) ? p : null;
      if (was !== this.xPost?.id && this.screenKey === 'menu-mode' && !document.querySelector('.tut-modal, .na-layer')) this.mainMenu();
    } catch { /* offline: tried again next time */ }
  }
  private xPostBar() {
    const p = this.xPost;
    if (!xPostOpen(p, serverNow())) return '';
    try { if (localStorage.getItem('iz-x-post') === p.id) return ''; } catch { /* no storage: always shown */ }
    return `<div class="m4-dcbar m4-xbar" id="xpbar"><a class="m4-dc-link" href="${xPostUrl(p)}" target="_blank" rel="noopener noreferrer">
      <span class="m4-dc-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${X_PATH}"/></svg></span>
      <span class="m4-dc-tx"><b>${p.code ? tr('¡NUEVO POST EN X CON CÓDIGO ESPECIAL!') : tr('¡Nuevo post en X!')}</b><small>${p.code ? tr('Hay un código escondido en el post: búscalo y canjéalo en «Códigos».') : tr('Míralo en la cuenta de InaZurvivors.')}</small></span>
      <span class="m4-dc-go">${tr('Ver el post')} ›</span></a>
      <button class="m4-dc-x" id="xpclose" title="${tr('Ocultar')}" aria-label="${tr('Ocultar el aviso del post')}">×</button></div>`;
  }

  /** (author) 3.3: the invitation to the Discord server at the top of the menu; its × hides it on this browser */
  private discordBar() {
    try { if (localStorage.getItem('iz-discord-bar') === 'off') return ''; } catch { /* no storage: always shown */ }
    return `<div class="m4-dcbar" id="dcbar"><a class="m4-dc-link" href="${DISCORD_URL}" target="_blank" rel="noopener noreferrer">
      <span class="m4-dc-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${DISCORD_PATH}"/></svg></span>
      <span class="m4-dc-tx"><b>${tr('¡Únete al Discord de InaZurvivors!')}</b><small>${tr('Novedades antes que nadie, ideas, bugs y la comunidad del juego.')}</small></span>
      <span class="m4-dc-go">${tr('Unirme')} ›</span></a>
      <button class="m4-dc-x" id="dcclose" title="${tr('Ocultar')}" aria-label="${tr('Ocultar el aviso de Discord')}">×</button></div>`;
  }
  /** 3.3: the same banner for the Twitch streams (rewards and the Entrenador Twitch); it opens the Twitch window */
  private twitchBar() {
    try { if (localStorage.getItem('iz-twitch-bar') === 'off') return ''; } catch { /* no storage: always shown */ }
    return `<div class="m4-dcbar m4-twbar" id="twbar"><button class="m4-dc-link" id="twbaropen">
      <span class="m4-dc-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TWITCH_PATH}"/></svg></span>
      <span class="m4-dc-tx"><b>${tr('¡Recompensas en los directos de Twitch!')}</b><small>${tr('Vincula tu cuenta, mira los directos y gana monedas, drops y el Entrenador Twitch.')}</small></span>
      <span class="m4-dc-go">${tr('Vincular')} ›</span></button>
      <button class="m4-dc-x" id="twclosebar" title="${tr('Ocultar')}" aria-label="${tr('Ocultar el aviso de Twitch')}">×</button></div>`;
  }
  private cd30Html() {
    const now = serverNow(), left = aliusLeftMs(now);
    if (left > 8 * 86_400_000 || (left === 0 && +now - Date.parse(ALIUS_OPEN_AT) > 7 * 86_400_000)) return '';
    const inner = `<span class="cd30-stone">${this.stoneIcon(34)}</span><span class="cd30-tx"><small>${left ? tr('PRÓXIMAMENTE · 25 NOV 12:00') : tr('¡YA DISPONIBLE!')}</small><b>${tr('InaZurvivors 3.0 · La Piedra Alius')}</b></span>`;
    if (!left) return `<a class="cd30 open" href="${TIKTOK_30_URL}" target="_blank" rel="noopener noreferrer">${inner}<span class="cd30-go">${tr('Ver el vídeo')} ▶</span></a>`;
    window.setTimeout(() => this.cd30Tick(), 0);
    return `<button class="cd30" id="cd30" type="button">${inner}<span class="cd30-clock" id="cd30left">${this.cd30Parts(left)}</span></button>`;
  }
  private cd30Parts(ms: number) {
    const v = [Math.floor(ms / 86_400_000), Math.floor(ms / 3_600_000) % 24, Math.floor(ms / 60_000) % 60, Math.floor(ms / 1000) % 60];
    return v.map((n, i) => `<i><b>${String(n).padStart(2, '0')}</b><small>${[tr('días'), tr('horas'), tr('min'), tr('seg')][i]}</small></i>`).join('');
  }
  private cd30Tick() {
    const btn = document.getElementById('cd30');
    if (!btn || btn.dataset.wired) return;
    btn.dataset.wired = '1';
    btn.addEventListener('click', () => this.launch30(true));
    const t = window.setInterval(() => {
      const el = document.getElementById('cd30left');
      if (!el) { window.clearInterval(t); return; }
      const left = aliusLeftMs(serverNow());
      if (!left) { window.clearInterval(t); if (this.screenKey === 'menu-mode') this.mainMenu(); return; } // 12:00 on the 25th: the menu opens the 3.0
      el.innerHTML = this.cd30Parts(left);
    }, 1000);
  }
  private tiktok30Btn() {
    return `<a class="btn big l30-tt" href="${TIKTOK_30_URL}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TIKTOK_PATH}"/></svg>${tr('Ver el vídeo en TikTok')}</a>`;
  }
  private teaser30Pending() {
    try { return localStorage.getItem('iz-teaser-3.0') !== '1'; } catch { return false; }
  }
  /** one of the 29 around the fallen stone: the original, and his Alius over him once the stone's bolt reaches him */
  private l30Who(a: AliusDef, i: number) {
    return `<div class="l30-who" data-l30who style="--i:${(i * 0.25).toFixed(2)}" title="${esc(a.baseName.trim())} Alius"><span class="l30-pic"><span class="l30-orig">${this.originalMug(a, 64)}</span><span class="l30-al">${this.aliusMug(a, 64)}</span><i class="l30-burst"></i></span></div>`;
  }
  /**
   * 3.0 (author: «como que cae el meteorito de la piedra alius y entonces se van viendo como algunos jugadores se van
   * transformando… que se vea lo del coop infinito. Y jugadores del victory road como segundo. Que diga que hay mecánicas
   * de pasivas»; «que saliesen todos en la animación de la piedra»): the Piedra Alius falls as a meteor into the middle of
   * all 29 (two rings around it) and its bolts turn them into their Alius one after another, sweeping round; then the 3.0 seal, the news (passives, categories, resonance, co-op infinito) and
   * Victory Road as what comes next. Before 25 November it is the «Próximamente» teaser with the countdown (menu tile and
   * carousel); from then on it is the launch intro, with a button to the Altar.
   */
  private launch30(soon = !aliusOpen(serverNow())) {
    try { localStorage.setItem(soon ? 'iz-teaser-3.0' : 'iz-launch-3.0', '1'); } catch { /* private window: it may show again */ }
    if (document.querySelector('.l30')) return;
    this.sleepUnderDuel(); // the game loop sleeps under it too
    const rel = releaseByVersion('3.0')!;
    const vr = [...(this.m.vrTeaser ?? [])].sort((a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity)).slice(0, 6);
    const lite = this.save.settings.particles === 'desactivado';
    const box = document.createElement('div');
    box.className = `l30${soon ? ' soon' : ''}`;
    box.innerHTML = `<i class="l30-sky"></i><canvas class="l30-fx"></canvas><i class="l30-flash"></i>
      <div class="l30-main">
        <div class="l30-ring"><div class="l30-core"><i class="l30-crater"></i><span class="l30-stone">${this.stoneIcon(84)}</span></div>
          ${ALIUS.map((a, i) => this.l30Who(a, i)).join('')}</div>
        <div class="l30-head"><div class="l30-logo lg-host">${this.artLogo(true)}</div>
          <div class="l30-seal"><b>3.0</b><em>${tr('LA PIEDRA ALIUS')}</em></div>
          <div class="l30-date">${soon ? `<small>${tr('PRÓXIMAMENTE')}</small><b>${tr('25 DE NOVIEMBRE · 12:00')}</b><span data-l30left></span>` : `<b>${tr('¡YA DISPONIBLE!')}</b>`}</div></div>
        <div class="l30-feats">${rel.features.filter((f) => f.icon !== '🛣️').map((f, i) => `<span style="--i:${i}"><i>${f.icon}</i><b>${esc(f.title)}</b><small>${esc(f.text)}</small></span>`).join('')}</div>
        ${vr.length ? `<div class="l30-vr"><div class="l30-vr-tx"><small>${tr('Y DESPUÉS…')}</small><b>VICTORY ROAD</b><em>${tr('Muy pronto')}</em></div>
          <div class="l30-vr-row">${vr.map((p, i) => `<span style="--i:${i};--rc:${RARITY_COLOR[p.rarity]}">${this.vrMug(p, 60)}</span>`).join('')}</div></div>` : ''}
        <button class="l30-p2" type="button" data-l30p2><img class="l30-p2-bg" src="${duelArt('mesa-horizontal')}" alt="">
          <span class="l30-p2-tx"><small>${tr('PARTE 2')}</small><b>${tr('MODO DUELO')}</b><em>${tr('Ver la presentación ▶')}</em></span>
          <span class="l30-p2-cards">${[10, 157, 1].map((pid, i) => `<span class="m4-dc"><span class="m4-dcf">${this.mug(pid, 40)}</span><img src="${duelArt(['carta-r3', 'carta-ulti', 'carta-r2'][i])}" alt=""></span>`).join('')}</span></button>
        <div class="l30-btns">${this.tiktok30Btn()}${soon ? `<button class="btn big al-btn" data-l2go>${tr('¡Nos vemos el 25! ▶')}</button>`
          : `<button class="btn big blue" data-l2news>${tr('Ver todas las novedades')}</button><button class="btn big al-btn" data-l30altar>${tr('Ir al Altar ▶')}</button>`}</div>
      </div>
      <button class="l2-skip" data-l2go>${tr('Saltar')}</button>`;
    document.body.appendChild(box);
    const left = box.querySelector<HTMLElement>('[data-l30left]');
    const tickLeft = () => { if (left) left.textContent = tr('Faltan {x1}', { x1: this.leftText(aliusLeftMs(serverNow())) }); };
    tickLeft();
    const timer = window.setInterval(tickLeft, 15_000);

    // the meteor, the shockwave, the beams to each footballer and the embers: one canvas over the sky, under the cards
    const cv = box.querySelector<HTMLCanvasElement>('.l30-fx')!, g = cv.getContext('2d')!;
    // at most 1.5× the screen's pixels (1 on modest devices): at 2× a full-window canvas of glowing bolts lagged the
    // whole intro (author: «va lagueadísima»)
    const fit = () => { const d = Math.min(LOW_FX ? 1 : 1.5, window.devicePixelRatio || 1); cv.width = window.innerWidth * d; cv.height = window.innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); };
    fit();
    window.addEventListener('resize', fit);
    let pos: { c: { x: number; y: number }; who: { x: number; y: number }[] } | null = null;
    const img = new Image();
    img.src = this.m.alius?._piedra?.head ?? '';
    const centre = (el: Element | null) => { const r = el?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: window.innerWidth / 2, y: window.innerHeight / 3 }; };
    const core = box.querySelector('.l30-core'), whos = [...box.querySelectorAll<HTMLElement>('[data-l30who]')];
    const ring = box.querySelector<HTMLElement>('.l30-ring')!, INNER = 12, angles: number[] = [];
    const layout = () => {
      const W = ring.clientWidth, H = ring.clientHeight, sz = Math.round(Math.max(30, Math.min(64, Math.min(W, H) * 0.115)));
      whos.forEach((w, i) => {
        const outer = i >= INNER, k = outer ? i - INNER : i, cnt = outer ? whos.length - INNER : INNER;
        const a = -Math.PI / 2 + ((k + (outer ? 0.5 : 0)) / cnt) * Math.PI * 2;
        const rx = (W / 2 - sz / 2 - 4) * (outer ? 1 : 0.6), ry = (H / 2 - sz / 2 - 4) * (outer ? 1 : 0.58);
        w.style.left = `${(W / 2 + Math.cos(a) * rx - sz / 2).toFixed(1)}px`; w.style.top = `${(H / 2 + Math.sin(a) * ry - sz / 2).toFixed(1)}px`;
        w.style.setProperty('--s', `${sz}px`);
        angles[i] = (a + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2) + (outer ? 0.001 : 0);
      });
      pos = null;
    };
    layout();
    window.addEventListener('resize', layout);
    // where the stone and each footballer are, measured once (and again after a resize), not 30 times a frame
    const where = () => (pos ??= { c: centre(core), who: whos.map((w) => centre(w.querySelector('.l30-pic'))) });
    // one after another, sweeping round from the top (inner and outer together), 0.1 s apart
    const T_FIRST = 2.0, STEP = 0.1, turnAt: number[] = [];
    [...whos.keys()].sort((x, y) => angles[x] - angles[y]).forEach((i, rank) => { turnAt[i] = T_FIRST + rank * STEP; });
    const COLS = ['#f2dcff', '#c08aff', '#9a4dff', '#6f2bd9', '#5ee0ff'];
    type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; c: string; grav: number };
    const sparks: Spark[] = [], rings: { x: number; y: number; t: number; c: string }[] = [];
    const MAX_SPARKS = lite || LOW_FX ? 250 : 600;
    const spark = (x: number, y: number, n: number, speed: number, grav = 0, size = 3) => {
      for (let k = 0; k < (lite ? Math.ceil(n / 4) : n) && sparks.length < MAX_SPARKS; k++) {
        const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random() * 0.7), max = 0.5 + Math.random() * 0.9;
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: max, max, size: size * (0.5 + Math.random()), c: COLS[(Math.random() * COLS.length) | 0], grav });
      }
    };
    const bolt = (a: { x: number; y: number }, b: { x: number; y: number }, w: number, col: string) => {
      g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a.x, a.y);
      const n = 9, nx = -(b.y - a.y), ny = b.x - a.x, l = Math.hypot(nx, ny) || 1;
      for (let k = 1; k < n; k++) { const j = (Math.random() - 0.5) * 34; g.lineTo(a.x + (b.x - a.x) * k / n + nx / l * j, a.y + (b.y - a.y) * k / n + ny / l * j); }
      g.lineTo(b.x, b.y); g.stroke();
    };
    const T_HIT = 1.4, T_TITLE = T_FIRST + whos.length * STEP + 0.5;
    let hit = false, titled = false, last = performance.now();
    const t0 = last;
    const frame = (now: number) => {
      if (!box.isConnected) return;
      const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000), W = window.innerWidth, H = window.innerHeight;
      last = now;
      g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      const c = where().c;
      if (t < T_HIT) { // the fall: from the top right corner, faster and faster, with a tail of fire
        const k = t / T_HIT, e = k * k, sx = W * 0.92, sy = -90, x = sx + (c.x - sx) * e, y = sy + (c.y - sy) * e;
        const halo = g.createRadialGradient(x, y, 0, x, y, 90 + k * 50);
        halo.addColorStop(0, '#f3e2ffcc'); halo.addColorStop(0.35, '#a05cffaa'); halo.addColorStop(1, '#5a1fb000');
        g.fillStyle = halo; g.beginPath(); g.arc(x, y, 90 + k * 50, 0, Math.PI * 2); g.fill();
        const dx = c.x - sx, dy = c.y - sy, dl = Math.hypot(dx, dy);
        for (let k2 = 0; k2 < (lite ? 2 : 7) && sparks.length < MAX_SPARKS; k2++) sparks.push({ x: x + (Math.random() - 0.5) * 22, y: y + (Math.random() - 0.5) * 22, vx: -dx / dl * (180 + Math.random() * 260) + (Math.random() - 0.5) * 90, vy: -dy / dl * (180 + Math.random() * 260) + (Math.random() - 0.5) * 90, life: 0.6, max: 0.6, size: 4 + Math.random() * 6, c: COLS[(Math.random() * 4) | 0], grav: 0 });
        if (img.complete && img.naturalWidth) {
          g.globalCompositeOperation = 'source-over';
          const h = 46 + k * 40, w = h * img.naturalWidth / img.naturalHeight;
          g.save(); g.translate(x, y); g.rotate(t * 7); g.imageSmoothingEnabled = false; g.drawImage(img, -w / 2, -h / 2, w, h); g.restore();
          g.globalCompositeOperation = 'lighter';
        }
      } else if (!hit) { // the impact
        hit = true;
        box.classList.add('hit');
        sfx('boom'); sfx('thunder');
        spark(c.x, c.y, 160, 900, 520, 4);
        rings.push({ x: c.x, y: c.y, t, c: '#c08aff' }, { x: c.x, y: c.y, t: t + 0.12, c: '#5ee0ff' }, { x: c.x, y: c.y, t: t + 0.26, c: '#f2dcff' });
      }
      // the footballers, one after another: a bolt from the stone, a flash, and the Alius takes his place
      turnAt.forEach((tt, i) => {
        const who = whos[i];
        if (!who || t < tt - 0.3) return;
        const p = where().who[i];
        // the bolt while his moment lasts; the glow is a wide faint stroke (shadowBlur was the costliest thing drawn)
        if (t <= tt + 0.15) { bolt(c, p, 16, '#9a4dff40'); bolt(c, p, 7, '#9a4dffcc'); bolt(c, p, 2.5, '#ffffff'); }
        // he turns even if a slow frame skipped his moment (some used to stay as they were)
        if (t >= tt && !who.classList.contains('on')) {
          who.classList.add('on');
          sfx('zap');
          if (tt === Math.max(...turnAt)) { sfx('legend'); sfx('thunder'); } else if (Math.round((tt - T_FIRST) / STEP) % 4 === 0) sfx('evolve');
          spark(p.x, p.y, 26, 420, 260, 3);
          rings.push({ x: p.x, y: p.y, t, c: '#c08aff' });
        }
      });
      if (!titled && t >= T_TITLE) { titled = true; box.classList.add('titled'); sfx('reveal'); if (!lite) confetti(70); }
      if (hit && !lite && sparks.length < MAX_SPARKS && Math.random() < 0.6) sparks.push({ x: c.x + (Math.random() - 0.5) * 60, y: c.y + 20, vx: (Math.random() - 0.5) * 40, vy: -60 - Math.random() * 90, life: 1.6, max: 1.6, size: 2 + Math.random() * 3, c: COLS[(Math.random() * 4) | 0], grav: -10 });
      for (let k = rings.length - 1; k >= 0; k--) { // shockwaves
        const r = rings[k], a = (t - r.t) / 0.9;
        if (a < 0) continue;
        if (a >= 1) { rings.splice(k, 1); continue; }
        g.strokeStyle = r.c; g.globalAlpha = 1 - a; g.lineWidth = 10 * (1 - a) + 1;
        g.beginPath(); g.ellipse(r.x, r.y, a * Math.max(W, H) * 0.55, a * Math.max(W, H) * 0.2, 0, 0, Math.PI * 2); g.stroke();
      }
      g.globalAlpha = 1;
      for (let k = sparks.length - 1; k >= 0; k--) {
        const p = sparks[k];
        p.life -= dt;
        if (p.life <= 0) { sparks.splice(k, 1); continue; }
        p.vy += p.grav * dt; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt;
        g.globalAlpha = p.life / p.max; g.fillStyle = p.c;
        g.beginPath(); g.arc(p.x, p.y, p.size * (0.4 + 0.6 * p.life / p.max), 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    window.setTimeout(() => sfx('whoosh'), 250);

    let closed = false;
    const close = (then?: () => void) => {
      if (closed) return; closed = true;
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', fit);
      window.removeEventListener('resize', layout);
      window.clearInterval(timer);
      box.classList.add('out');
      window.setTimeout(() => { box.remove(); then?.(); }, 420);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    box.querySelectorAll('[data-l2go]').forEach((b) => b.addEventListener('click', () => close()));
    box.querySelector('[data-l2news]')?.addEventListener('click', () => close(() => this.devlog('version-3.0')));
    box.querySelector('[data-l30altar]')?.addEventListener('click', () => close(() => this.aliusAltar()));
    box.querySelector('[data-l30p2]')?.addEventListener('click', () => close(() => this.launchDuel()));
  }

  /**
   * 3.0 part 2 (author: «añádelo como en la carátula de bienvenida de la Alius y que sea la parte 2… que se vea el modo
   * duelo y se presente guay»): the Modo Duelo's presentation, opened from the 3.0 one. A deck in the middle deals three
   * cards to each side, they turn into two trios (Raimon and the Alius / Zeus), clash with a VS, and the «Parte 2 · Modo
   * Duelo» seal comes with the mode's news; a button to the duel once it is open.
   */
  private launchDuel() {
    if (document.querySelector('.ldu')) return;
    this.sleepUnderDuel(); // the game loop sleeps under it too
    try { localStorage.setItem('iz-launch-duelo', '1'); } catch { /* private window */ }
    const open = duelOpen(), lite = this.save.settings.particles === 'desactivado';
    const FR: Record<string, string> = { leyenda: 'marco-leyenda', mitico: 'marco-mitico' };
    const card = (pid: number, side: 0 | 1, i: number) => {
      const p = this.byId.get(pid), name = p?.nickname ?? p?.name ?? '';
      return `<div class="ldu-c s${side}" style="--i:${i};--k:${side ? i : 2 - i}"><div class="ldu-flip">
        <img class="ldu-back" src="${duelArt('carta-reverso')}" alt="">
        <div class="ldu-front"><span class="ldu-port">${this.mug(pid, 64)}</span><img src="${duelArt(FR[p?.rarity ?? ''] ?? 'marco-legendario')}" alt=""><b>${esc(name)}</b></div></div></div>`;
    };
    const tech = (file: string, pid: number, label: string, i: number) =>
      `<span class="ldu-tc" style="--i:${i}"><span class="m4-dcf">${this.mug(pid, 40)}</span><img src="${duelArt(file)}" alt=""><em>${label}</em></span>`;
    const feats: [string, string, string][] = [
      ['🃏', tr('50 futbolistas, 150 cartas'), tr('Cada futbolista trae dos técnicas y su ulti. Monta tu equipo de cuatro con tu colección y un entrenador.')],
      ['✨', tr('Fusiona tus cartas'), tr('Dos cartas iguales juntas suben de rango: R1 → R2 → R3. Y las de compañeros se combinan en técnicas combinadas.')],
      ['⚡', tr('Ultis y estados'), tr('Llena la garra para lanzar la ulti. Quemadura, congelado, electrizado, aturdido, provocar…')],
      ['🌐', tr('Duelos online'), tr('Cola en directo, turnos de 60 s y, si nadie aparece en 1:30, un bot.')],
      ['🪙', tr('30.000 monedas por victoria'), tr('Hasta 10 victorias al día contra la CPU, misiones con Fichas EG y ranking semanal.')],
    ];
    const box = document.createElement('div');
    box.className = `ldu${lite ? ' lite' : ''}`;
    box.innerHTML = `<img class="ldu-table" src="${duelArt('mesa-vertical')}" alt=""><i class="ldu-glow"></i><canvas class="l30-fx"></canvas><i class="ldu-flash"></i>
      <div class="ldu-main">
        <div class="ldu-arena">
          <div class="ldu-deck"><img src="${duelArt('carta-reverso')}" alt=""><img src="${duelArt('carta-reverso')}" alt=""><img src="${duelArt('carta-reverso')}" alt=""></div>
          <div class="ldu-side s0">${[10, 1, 1513].map((pid, i) => card(pid, 0, i)).join('')}</div>
          <div class="ldu-vs"><b>VS</b></div>
          <div class="ldu-side s1">${[157, 101722, 1371].map((pid, i) => card(pid, 1, i)).join('')}</div>
        </div>
        <div class="ldu-head"><div class="l30-logo lg-host">${this.artLogo(true)}</div>
          <div class="ldu-seal"><small>3.0 · ${tr('PARTE 2')}</small><b>${tr('MODO DUELO')}</b></div>
          <div class="l30-date">${open ? `<b>${tr('¡YA DISPONIBLE!')}</b>` : `<small>${tr('PRÓXIMAMENTE')}</small><b>${tr('25 DE NOVIEMBRE · 12:00')}</b>`}</div></div>
        <div class="ldu-techs">${tech('carta-r1', 10, 'R1', 0)}<i>+</i>${tech('carta-r1', 10, 'R1', 1)}<i>→</i>${tech('carta-r2', 10, 'R2', 2)}<i>→</i>${tech('carta-r3', 10, 'R3', 3)}<i>·</i>${tech('carta-ulti', 1, 'ULTI', 4)}</div>
        <div class="l30-feats ldu-feats">${feats.map(([ic, t, x], i) => `<span style="--i:${i}"><i>${ic}</i><b>${esc(t)}</b><small>${esc(x)}</small></span>`).join('')}</div>
        <div class="l30-btns ldu-btns">${TIKTOK_DUEL_URL ? `<a class="btn big l30-tt" href="${TIKTOK_DUEL_URL}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TIKTOK_PATH}"/></svg>${tr('Ver el vídeo en TikTok')}</a>` : ''}
          <button class="btn big blue" data-ldu1>${tr('◀ Parte 1: La Piedra Alius')}</button>
          ${open ? `<button class="btn big ldu-go" data-ldugo>${tr('¡A duelear! ▶')}</button>` : `<button class="btn big ldu-go" data-l2go>${tr('¡Nos vemos pronto! ▶')}</button>`}</div>
      </div>
      <button class="l2-skip" data-l2go>${tr('Saltar')}</button>`;
    document.body.appendChild(box);
    setMusicContext('duel');

    // sparks and the clash: the same kind of canvas as the 3.0 one
    const cv = box.querySelector<HTMLCanvasElement>('.l30-fx')!, g = cv.getContext('2d')!;
    // at most 1.5× the screen's pixels (1 on modest devices): at 2× a full-window canvas of glowing bolts lagged the
    // whole intro (author: «va lagueadísima»)
    const fit = () => { const d = Math.min(LOW_FX ? 1 : 1.5, window.devicePixelRatio || 1); cv.width = window.innerWidth * d; cv.height = window.innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); };
    fit();
    window.addEventListener('resize', fit);
    type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; c: string };
    const sparks: Spark[] = [], waves: { x: number; y: number; t: number; c: string }[] = [];
    const burst = (x: number, y: number, n: number, speed: number, cols: string[]) => {
      for (let k = 0; k < (lite ? Math.ceil(n / 4) : n); k++) {
        const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random() * 0.7), max = 0.5 + Math.random() * 0.8;
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: max, max, size: 2 + Math.random() * 4, c: cols[(Math.random() * cols.length) | 0] });
      }
    };
    const at = (el: Element | null) => { const r = el?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: window.innerWidth / 2, y: window.innerHeight / 3 }; };
    const BLUE = ['#5ad8ff', '#9fe9ff', '#ffffff', '#2f8cff'], RED = ['#ff7a2a', '#ffc35a', '#ffffff', '#ff3d3d'];
    const T_DEAL = 0.5, T_FLIP = 1.45, T_CLASH = 2.35, T_TITLE = 3.1;
    const t0 = performance.now();
    let last = t0, step = 0;
    const frame = (now: number) => {
      if (!box.isConnected) return;
      const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000), W = window.innerWidth, H = window.innerHeight;
      last = now;
      if (step === 0 && t >= T_DEAL) { step = 1; box.classList.add('deal'); sfx('whoosh'); [0, 1, 2, 3, 4, 5].forEach((k) => window.setTimeout(() => sfx('click', 1.2), k * 90)); }
      if (step === 1 && t >= T_FLIP) {
        step = 2; box.classList.add('flip'); sfx('reveal');
        box.querySelectorAll('.ldu-c').forEach((c, i) => window.setTimeout(() => { const p = at(c); burst(p.x, p.y, 18, 300, c.classList.contains('s0') ? BLUE : RED); }, 120 + (i % 3) * 90));
      }
      if (step === 2 && t >= T_CLASH) {
        step = 3; box.classList.add('clash'); sfx('boom'); sfx('thunder');
        const v = at(box.querySelector('.ldu-vs'));
        burst(v.x, v.y, 70, 900, BLUE); burst(v.x, v.y, 70, 900, RED);
        waves.push({ ...v, t, c: '#5ad8ff' }, { ...v, t: t + 0.1, c: '#ff7a2a' }, { ...v, t: t + 0.22, c: '#fff3b0' });
      }
      if (step === 3 && t >= T_TITLE) { step = 4; box.classList.add('titled'); sfx('legend'); if (!lite) confetti(60); }
      g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      if (step >= 3 && !lite && Math.random() < 0.5) { const v = at(box.querySelector('.ldu-vs')); burst(v.x + (Math.random() - 0.5) * 50, v.y, 1, 120, Math.random() < 0.5 ? BLUE : RED); }
      for (let k = waves.length - 1; k >= 0; k--) {
        const r = waves[k], a = (t - r.t) / 0.8;
        if (a < 0) continue;
        if (a >= 1) { waves.splice(k, 1); continue; }
        g.strokeStyle = r.c; g.globalAlpha = 1 - a; g.lineWidth = 12 * (1 - a) + 1;
        g.beginPath(); g.ellipse(r.x, r.y, a * Math.max(W, H) * 0.6, a * Math.max(W, H) * 0.25, 0, 0, Math.PI * 2); g.stroke();
      }
      for (let k = sparks.length - 1; k >= 0; k--) {
        const p = sparks[k];
        p.life -= dt;
        if (p.life <= 0) { sparks.splice(k, 1); continue; }
        p.vy += 260 * dt; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt;
        g.globalAlpha = p.life / p.max; g.fillStyle = p.c;
        g.beginPath(); g.arc(p.x, p.y, p.size * (0.4 + 0.6 * p.life / p.max), 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);

    let closed = false;
    const close = (then?: () => void) => {
      if (closed) return; closed = true;
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', fit);
      box.classList.add('out');
      window.setTimeout(() => { box.remove(); if (!then || then !== go) setMusicContext('menu'); then?.(); }, 420);
    };
    const go = () => this.duelScreen();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    box.querySelectorAll('[data-l2go]').forEach((b) => b.addEventListener('click', () => close()));
    box.querySelector('[data-ldugo]')?.addEventListener('click', () => close(go));
    box.querySelector('[data-ldu1]')?.addEventListener('click', () => close(() => this.launch30()));
  }


  // ------------------------------------------------------------- pre-2.0 co-op
  private coop: CoopLink | null = null;
  /** pre-2.0: the partner's card (squad, kit, name, icon, crest, banner, frame), from his «hello»; a co-op run in progress */
  private coopPartner: CoopProfile | null = null;
  private coopTick = 0;
  private coopOnEvent: ((m: CoopMsg) => void) | null = null;
  private coopRunActive = false;
  private coopMap = '';
  private coopAbort: AbortController | null = null;

  /** what this player shows of himself in the room */
  private coopMe(): CoopProfile {
    const squad = squadOf(this.save, this.byId);
    return {
      name: this.save.onlineName || this.save.profile.name, icon: this.save.profile.icon, crest: this.save.crest ?? '', kit: this.save.kit,
      pennant: this.save.pennants?.equipped ?? null, frame: this.save.pennants?.frame ?? null, wins: this.save.stats.wins, coach: this.benchCoach()?.id ?? null,
      squad: squad.map((p) => ({ id: p.id, r: effectiveRarity(this.save, p), st: (this.save.owned[String(p.id)]?.stars ?? 0) + (this.save.owned[String(p.id)]?.extraStars ?? 0), hero: isHero(this.save, p.id) })),
    };
  }

  /** a player's card in the room: his banner across the top, framed icon, crest, and his squad with the captain first */
  private coopCard(p: CoopProfile, mine: boolean) {
    const cap = this.byId.get(p.squad[0]?.id ?? -1);
    const emblem = p.crest ? this.emblemOf(p.crest) : '';
    const squad = p.squad.map((c, i) => {
      if (!this.byId.has(c.id)) return '';
      const r = (c.r in RARITY_COLOR ? c.r : 'comun') as Rarity;
      return `<span class="cp-mug r-${r}${i === 0 ? ' cap' : ''}${c.hero ? ' hero' : ''}" style="--rc:${RARITY_COLOR[r]}" title="${esc(this.byId.get(c.id)!.name)}">${this.mug(c.id, i === 0 ? 64 : 40)}${i === 0 ? '<em class="cp-c">C</em>' : ''}${c.st ? `<small>★${c.st}</small>` : ''}</span>`;
    }).join('');
    return `<div class="cp-pc${mine ? ' me' : ' them'}">
      <div class="cp-ribbon">${p.pennant ? pennantRibbon(p.pennant) : '<i class="cp-noribbon"></i>'}</div>
      <div class="cp-id">${this.framed(this.profileIcon(72, p.icon), p.frame)}
        <div class="cp-who"><small>${mine ? 'TÚ' : tr('TU COMPAÑERO')}</small><b>${esc(p.name)}</b>
          <span>${tr('{x1}{x2} · {wins} victorias', { x1: emblem ? `<img src="${emblem}" alt="">` : '', x2: esc(p.crest ? teamLabel(p.crest) : tr('Sin escudo')), wins: p.wins })}</span></div></div>
      <div class="cp-capline"><span>${cap ? `${tr('Capitán: <b>{capName}</b>', { capName: esc(cap.name) })}` : tr('Sin capitán')}</span><span>${tr('{squadLength} en el equipo', { squadLength: p.squad.length })}</span></div>
      <div class="cp-squad">${squad || `<span class="note">${tr('Sin equipo todavía')}</span>`}</div>
      ${(() => { const co = p.coach ? COACH_BY_ID.get(p.coach) : undefined; return co ? `<div class="cp-coach">${this.coachArt(co, 34)}<span><small>${tr('ENTRENADOR')}</small><b>${esc(co.name)}</b></span></div>` : ''; })()}</div>`;
  }

  /**
   * pre-2.0 (author): co-op for two, by room code or a friend's invitation. Linked, the room shows both players' cards
   * (banner, frame, crest and squad); the host picks the arena and starts. Only for signed-in players.
   */
  coopLobby(state: { busy?: string; code?: string; error?: string; join?: string; /** a friend to invite as soon as the room is made */ invite?: string } = {}) {
    setMusicContext('menu');
    const link = this.coop?.open ? this.coop : null;
    const ok = onlineConfigured() && signedIn();
    const hero = `<div class="cp-hero"><div class="cp-hero-tx"><small>${tr('MODO COOPERATIVO')}</small><b>${tr('Juega con un amigo')}</b>
        <span>${tr('Cada uno con su equipo, los mismos rivales y una sola barra de experiencia. Si uno cae, el otro lo levanta.')}</span>${activeSeason(serverNow()) && !this.save.season?.gold ? `<span class="cp-gold">${tr('{x1}Llave dorada ×{GOLD_KEY_COOP} en cooperativo: {x2}% por rival', { x1: this.m.pase ? `<img src="${this.m.pase.dorada}" alt="">` : '', GOLD_KEY_COOP, x2: (GOLD_KEY_CHANCE * GOLD_KEY_COOP * 100).toLocaleString(locale(), { maximumFractionDigits: 3 }) })}</span>` : ''}</div>
      <span class="cp-test" title="${tr('Puede tener fallos: si ves alguno, repórtalo desde el 🐞')}">${tr('EN PRUEBAS')}</span></div>`;
    let body: string;
    if (!ok) body = `<div class="panel cp-panel"><p class="note">${tr('El cooperativo necesita una cuenta: entra con Google en Ajustes.')}</p></div>`;
    else if (link) {
      const me = this.coopMe(), pa = this.coopPartner;
      const maps = this.m.maps.filter((mp) => isMapUnlocked(mp, this.save));
      if (!maps.some((mp) => mp.id === this.coopMap)) this.coopMap = maps[0]?.id ?? '';
      body = `<div class="cp-room">
        <div class="cp-vs">${this.coopCard(me, true)}
          <div class="cp-mid"><b class="cp-hands">${uiIcon('team')}</b><span class="cp-chip" id="cpping">${tr('Ping…')}</span><span class="cp-chip" id="cproute"></span><small>${tr('Sala {code}', { code: esc(link.code) })}</small></div>
          ${pa ? this.coopCard(pa, false) : `<div class="cp-pc them wait"><i class="cp-dots"><b></b><b></b><b></b></i><span>${tr('Preparando a {partner}…', { partner: esc(link.partner) })}</span></div>`}</div>
        ${link.role === 'host' ? `<div class="panel cp-panel"><h3>${tr('{x1}Elige la arena', { x1: uiIcon('pitch') })} <small>${tr('con tu rango {difficulty}', { difficulty: esc(rankLetter(this.save.difficulty)) })}</small></h3>
            <div class="cp-maps">${maps.map((mp) => `<button class="cp-map-card${mp.id === this.coopMap ? ' on' : ''}" data-cpmap="${esc(mp.id)}"><small>${uiIcon('clock')}${fmtTime(mp.durationSec)}</small><b>${esc(mp.name)}</b>${mp.boss !== null ? `<span class="cp-boss">${this.mug(mp.boss, 40)}</span>` : ''}</button>`).join('')}</div>
            <button class="btn big cp-go" id="cpgo" ${pa ? '' : 'disabled'}>${pa ? tr('¡A jugar juntos! ▶') : tr('Esperando el equipo de tu compañero…')}</button></div>`
          : `<div class="panel cp-panel cp-waitpanel"><i class="cp-dots"><b></b><b></b><b></b></i><p>${pa ? `${tr('Esperando a que <b>{partner}</b> elija la arena y empiece…', { partner: esc(link.partner) })}` : 'Preparando…'}</p></div>`}
        <div class="cp-actions"><button class="btn" id="cpleave">${tr('Salir de la sala')}</button></div></div>`;
    } else if (state.code) {
      body = `<div class="cp-two"><div class="panel cp-panel cp-codebox"><small>${tr('CÓDIGO DE LA SALA')}</small><b class="cp-code">${esc(state.code)}</b>
          <button class="btn small blue" id="cpcopy">${tr('Copiar código')}</button><p class="note">${tr('Pásaselo a tu compañero o invita a un amigo. Esperando a que entre… (la sala dura 15 minutos)')}</p>
          <i class="cp-dots"><b></b><b></b><b></b></i><button class="btn" id="cpcancel">${tr('Cancelar')}</button></div>
        <div class="panel cp-panel"><h3>${tr('{x1}Invita a un amigo', { x1: uiIcon('team') })}</h3><div class="cp-friends" id="cpfriends"><p class="note">${tr('Cargando amigos…')}</p></div></div></div>`;
    } else if (state.busy) body = `<div class="panel cp-panel cp-waitpanel"><i class="cp-dots"><b></b><b></b><b></b></i><p>${esc(state.busy)}</p><button class="btn" id="cpcancel">${tr('Cancelar')}</button></div>`;
    else body = `<div class="cp-two">
        <div class="panel cp-panel cp-choice"><span class="cp-big-ic">${uiIcon('crown')}</span><b>${tr('Crear sala')}</b><p class="note">${tr('Eres el anfitrión: eliges la arena y se juega con tu rango.')}</p><button class="btn big" id="cpcreate">${tr('Crear sala')}</button></div>
        <div class="panel cp-panel cp-choice"><span class="cp-big-ic">${uiIcon('team')}</span><b>${tr('Unirse')}</b><p class="note">${tr('Escribe el código que te ha pasado tu compañero.')}</p>
          <div class="cp-join"><input id="cpcode" maxlength="6" placeholder="${tr('CÓDIGO')}" autocomplete="off" spellcheck="false" value="${esc(state.join ?? '')}"><button class="btn big blue" id="cpjoin">${tr('Unirse')}</button></div></div></div>
      <div class="panel cp-panel"><h3>${tr('{x1}Amigos', { x1: uiIcon('team') })} <button class="btn small blue" id="cpfriendsbtn">${tr('Gestionar amigos')}</button></h3><div class="cp-friends" id="cpfriends"><p class="note">${tr('Cargando amigos…')}</p></div></div>`;
    // 2.8 (author): co-op goes on in endless survival for now, and nobody knows yet how many effects two teams can take
    const inf = `<div class="panel cp-panel cp-inf"><span class="cp-inf-ic">∞</span><div><b>${tr('De momento, el cooperativo es infinito')}</b>
        <p>${tr('Al vencer al jefe la partida sigue en supervivencia infinita. Aún no sabemos cuántos efectos a la vez aguanta con dos equipos: si se pone lenta o se corta, repórtalo desde el 🐞.')}</p></div></div>`;
    this.show(`<div class="screen coop-screen">${this.titlebar(tr('Cooperativo'), tr('Menú'))}${hero}${inf}${state.error ? `<p class="cp-err">${esc(state.error)}</p>` : ''}${body}</div>`);
    this.on('[data-back]', 'click', () => { this.coopAbort?.abort(); this.mainMenu(); });
    const fail = (e: unknown) => { this.coopAbort = null; if ((e as Error).message !== 'cancelado') this.coopLobby({ error: (e as Error).message }); };
    const adopt = (l: CoopLink) => { this.coopAbort = null; this.coop = l; this.coopPartner = null; this.coopLobby(); };
    const host = (friend?: string) => {
      this.coopAbort = new AbortController();
      this.coopLobby({ busy: tr('Creando la sala…') });
      CoopLink.host((code) => {
        this.coopLobby({ code });
        if (friend) coopInvite(friend, code).then(() => this.toast(tr('Invitación enviada a {name}', { name: friend }), 4000)).catch((e: Error) => this.toast(e.message, 4000));
      }, this.coopAbort.signal).then(adopt, fail);
    };
    const join = (raw?: string) => {
      const code = (raw ?? (document.getElementById('cpcode') as HTMLInputElement | null)?.value ?? '').trim().toUpperCase();
      if (!/^[A-Z2-9]{6}$/.test(code)) { this.coopLobby({ error: tr('El código tiene 6 letras y números.'), join: code }); return; }
      this.coopAbort = new AbortController();
      this.coopLobby({ busy: tr('Entrando en la sala {code}…', { code }) });
      CoopLink.join(code, this.coopAbort.signal).then(adopt, fail);
    };
    document.getElementById('cpcreate')?.addEventListener('click', () => host());
    document.getElementById('cpjoin')?.addEventListener('click', () => join());
    document.getElementById('cpcode')?.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') join(); });
    document.getElementById('cpcancel')?.addEventListener('click', () => { this.coopAbort?.abort(); this.coopAbort = null; this.coopLobby(); });
    document.getElementById('cpcopy')?.addEventListener('click', () => { void navigator.clipboard?.writeText(state.code ?? '').then(() => this.toast(tr('Código copiado'))).catch(() => undefined); });
    document.getElementById('cpfriendsbtn')?.addEventListener('click', () => this.friendsScreen());
    document.getElementById('cpleave')?.addEventListener('click', () => { this.coop?.close(); this.coop = null; this.coopPartner = null; this.coopLobby(); });
    this.on('[data-cpmap]', 'click', (_e, el) => { this.coopMap = el.dataset.cpmap!; this.root.querySelectorAll('.cp-map-card').forEach((b) => b.classList.toggle('on', b === el)); });
    document.getElementById('cpgo')?.addEventListener('click', () => {
      if (!this.coopMap || !this.coopPartner || !this.coop?.open) return;
      const seed = Math.floor(Math.random() * 1e9);
      this.coop.send({ t: 'go', map: this.coopMap, rank: this.save.difficulty, seed });
      this.coopStart(this.coopMap, this.save.difficulty);
    });
    if (ok && !link) void this.coopFriendsPanel(state.code ?? null);
    if (ok && !link && !state.code && !state.busy) void this.coopCapacity();
    if (state.join && !state.error && !state.busy) join(state.join); // from a friend's invitation
    else if (state.invite && ok && !link) { host(state.invite); return; } // «Invitar» in Amigos or in the launcher
    clearInterval(this.coopTick);
    if (link) {
      if (link.onEvent !== this.coopOnEvent) this.coopListen(link); // a new link, or back from a run (it cleared them)
      void link.route().then((r) => { const el = document.getElementById('cproute'); if (el) el.textContent = r === 'retransmitida' ? tr('Por servidor de paso') : tr('Conexión directa'); });
      // one timer per render (cleared above), and the chip only changes when the reading does: no flicker
      const ping = () => {
        const el = document.getElementById('cpping');
        if (!el || !this.coop?.open) { clearInterval(this.coopTick); return; }
        const tx = this.coop.rtt ? `Ping ${this.coop.rtt} ms` : 'Ping…';
        if (el.textContent !== tx) el.textContent = tx;
      };
      ping();
      this.coopTick = window.setInterval(ping, 500);
    }
  }

  /** 16.7 (author: «antes de llegar al límite del servidor pare de ofrecer partidas y avise»): co-op is endless, so the
   *  server closes new rooms before its monthly budget runs out; then the lobby offers none and says why and until when */
  private coopCap: { at: number; s: CoopStatus | null } | null = null;
  private async coopCapacity() {
    if (!this.coopCap || Date.now() - this.coopCap.at > 60_000) {
      try { this.coopCap = { at: Date.now(), s: await coopStatus() }; } catch { return; } // unknown: the server still says no on create
    }
    const s = this.coopCap.s;
    const screen = this.root.querySelector('.coop-screen');
    if (!s || s.open || !screen || screen.querySelector('.cp-cap')) return;
    const when = new Date(s.reopens).toLocaleDateString(locale(), { day: 'numeric', month: 'long' });
    const box = document.createElement('div');
    box.className = 'panel cp-panel cp-cap';
    box.innerHTML = `<span class="cp-cap-ic">${uiIcon('lock')}</span><div><b>${tr('Cooperativo en pausa')}</b><p>${s.reason === 'lleno'
      ? tr('Hay demasiadas partidas a la vez y el servidor está al límite. Prueba otra vez en unos minutos.')
      : tr('El servidor ha gastado casi todo su margen de este mes, así que no se abren salas nuevas para no pasarnos. Vuelve el {when}.', { when })}</p>
      <small>${tr('Las partidas que ya están en juego siguen sin problema.')}</small></div>`;
    screen.querySelector('.cp-two')?.before(box);
    screen.querySelectorAll<HTMLButtonElement>('#cpcreate, #cpjoin').forEach((b) => { b.disabled = true; });
    screen.querySelector('.cp-two')?.classList.add('cp-closed');
  }

  /** the room's friends list: who is online, and an «Invitar» button while this player hosts an empty room */
  private async coopFriendsPanel(code: string | null) {
    const box = () => document.getElementById('cpfriends');
    let rows: FriendRow[] = [];
    try { rows = (await friendList()).filter((f) => f.status === 'amigo'); } catch (e) { const b = box(); if (b) b.innerHTML = `<p class="note">${esc((e as Error).message)}</p>`; return; }
    const b = box();
    if (!b) return;
    if (!rows.length) { b.innerHTML = `<p class="note">${tr('Aún no tienes amigos añadidos. Añádelos en «Gestionar amigos» o desde su perfil en el ranking.')}</p>`; return; }
    b.innerHTML = rows.map((f) => `<div class="cp-fr${f.online ? ' on' : ''}">${this.profileIcon(32, this.iconFrom(f.avatar))}<b>${esc(f.username)}</b><span class="cp-dot">${f.online ? tr('En línea') : 'Desconectado'}</span>
      ${code ? `<button class="btn small" data-invite="${esc(f.username)}">${tr('Invitar')}</button>` : ''}</div>`).join('');
    this.on('[data-invite]', 'click', (_e, el) => {
      const name = el.dataset.invite!;
      (el as HTMLButtonElement).disabled = true;
      coopInvite(name, code!).then(() => { el.textContent = tr('Invitado ✔'); this.toast(tr('Invitación enviada a {name}', { name })); })
        .catch((err: Error) => { (el as HTMLButtonElement).disabled = false; this.toast(err.message, 4000); });
    }, b);
  }

  /** the avatar a friend row carries (the same text the profile keeps) */
  private iconFrom(avatar: string): { kind: 'emblem' | 'player' | 'coach'; id: number } | null {
    const id = Number(avatar);
    if (!avatar || !Number.isFinite(id)) return null;
    // the server keeps the number only: a crest when there is one with that id (the default icons), else a footballer
    return { kind: this.m.profile?.emblems?.some((e) => e.teamId === id) || !this.byId.has(id) ? 'emblem' : 'player', id };
  }

  /** pre-2.0: friends — add by global name, answer requests, see who is online, remove */
  async friendsScreen() {
    setMusicContext('menu');
    const ok = onlineConfigured() && signedIn();
    this.show(`<div class="screen friends-screen">${this.titlebar(tr('Amigos'), tr('Cooperativo'))}
      <div class="panel cp-panel"><h3>${tr('{x1}Añadir amigo', { x1: uiIcon('team') })}</h3>${ok ? `<div class="cp-join"><input id="fradd" maxlength="20" placeholder="${tr('Nombre global')}" autocomplete="off" spellcheck="false"><button class="btn blue" id="fraddgo">${tr('Enviar solicitud')}</button></div>
        <p class="note">${tr('También puedes añadir a alguien desde su perfil en el ranking.')}</p>` : `<p class="note">${tr('Necesitas una cuenta: entra con Google en Ajustes.')}</p>`}</div>
      <div id="frref"></div><div id="frlist"><p class="note">${tr('Cargando…')}</p></div></div>`);
    this.on('[data-back]', 'click', () => this.coopLobby());
    if (!ok) return;
    void this.referralPanel();
    const send = () => {
      const name = (document.getElementById('fradd') as HTMLInputElement).value.trim();
      if (!name) return;
      friendRequest(name).then((r) => { this.toast(r === 'aceptada' ? tr('¡Ahora eres amigo de {name}!', { name }) : r === 'ya_amigos' ? tr('Ya eres amigo de {name}', { name }) : `Solicitud enviada a ${name}`); void this.friendsScreen(); })
        .catch((e: Error) => this.toast(e.message, 4000));
    };
    document.getElementById('fraddgo')?.addEventListener('click', send);
    document.getElementById('fradd')?.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') send(); });
    let rows: FriendRow[] = [];
    try { rows = await friendList(); } catch (e) { const l = document.getElementById('frlist'); if (l) l.innerHTML = `<p class="note">${esc((e as Error).message)}</p>`; return; }
    const list = document.getElementById('frlist');
    if (!list) return;
    const row = (f: FriendRow, actions: string) => `<div class="cp-fr${f.online ? ' on' : ''}">${this.profileIcon(36, this.iconFrom(f.avatar))}<b data-user="${esc(f.username)}">${esc(f.username)}</b>
      ${f.status === 'amigo' ? `<span class="cp-dot">${f.online ? tr('En línea') : 'Desconectado'}</span>` : ''}<span class="spacer"></span>${actions}</div>`;
    const got = rows.filter((f) => f.status === 'recibida'), mine = rows.filter((f) => f.status === 'amigo'), sent = rows.filter((f) => f.status === 'enviada');
    list.innerHTML = `${got.length ? `<div class="panel cp-panel"><h3>${tr('{x1}Solicitudes', { x1: uiIcon('gift') })} <small>${got.length}</small></h3>${got.map((f) => row(f, `<button class="btn small" data-fra="${esc(f.username)}">${tr('Aceptar')}</button><button class="btn small blue" data-frx="${esc(f.username)}">${tr('Rechazar')}</button>`)).join('')}</div>` : ''}
      <div class="panel cp-panel"><h3>${tr('{x1}Tus amigos', { x1: uiIcon('team') })} <small>${mine.length}/100</small></h3>${mine.length ? mine.map((f) => row(f, `${f.online ? `<button class="btn small" data-frinv="${esc(f.username)}">${tr('Invitar')}</button>` : ''}<button class="btn small blue" data-frrm="${esc(f.username)}">${tr('Quitar')}</button>`)).join('') : `<p class="note">${tr('Todavía ninguno.')}</p>`}</div>
      ${sent.length ? `<div class="panel cp-panel"><h3>${tr('{x1}Enviadas', { x1: uiIcon('clock') })}</h3>${sent.map((f) => row(f, `<button class="btn small blue" data-frrm="${esc(f.username)}">${tr('Cancelar')}</button>`)).join('')}</div>` : ''}`;
    const act = (p: Promise<unknown>, msg: string) => p.then(() => { this.toast(msg); void this.friendsScreen(); }).catch((e: Error) => this.toast(e.message, 4000));
    this.on('[data-fra]', 'click', (_e, el) => act(friendRespond(el.dataset.fra!, true), tr('¡Ahora eres amigo de {fra}!', { fra: el.dataset.fra })), list);
    this.on('[data-frx]', 'click', (_e, el) => act(friendRespond(el.dataset.frx!, false), tr('Solicitud rechazada')), list);
    this.on('[data-frinv]', 'click', (_e, el) => this.coopLobby({ invite: el.dataset.frinv }), list);
    this.on('[data-frrm]', 'click', (_e, el) => this.armed(el, () => act(friendRemove(el.dataset.frrm!), 'Hecho')), list);
    this.bindUsers(list);
  }

  /**
   * pre-2.0: while the game is open with an account, it tells the server once a minute (friends see «en línea») and looks
   * for co-op invitations every 15 seconds outside a run; an invitation asks right away whether to join.
   */
  private socialStarted = false;
  private startSocial() {
    if (this.socialStarted) return;
    this.socialStarted = true;
    const live = () => onlineConfigured() && signedIn() && document.visibilityState === 'visible';
    const beat = () => { if (live()) void friendHeartbeat().catch(() => undefined); };
    beat();
    window.setInterval(beat, 60_000);
    window.setInterval(() => {
      if (!live() || this.arena()?.scene.isActive() || this.coop?.open || document.querySelector('.coop-invite')) return;
      void coopInvitesClaim().then((rows) => { const r = rows[rows.length - 1]; if (r) this.coopInviteNotice(r.from_name, r.code); }).catch(() => undefined);
    }, 15_000);
  }

  private coopInviteNotice(from: string, code: string) {
    sfx('reveal');
    const box = document.createElement('div');
    box.className = 'modal coop-invite';
    box.innerHTML = `<div class="panel cp-panel cp-invite"><span class="cp-big-ic">${uiIcon('team')}</span><h2>${tr('¡{from} te invita!', { from: esc(from) })}</h2>
      <p>${tr('Quiere jugar contigo en <b>cooperativo</b>. La invitación dura dos minutos.')}</p>
      <div class="cp-actions"><button class="btn big" id="cpinvok">${tr('Unirme')}</button><button class="btn blue" id="cpinvno">${tr('Ahora no')}</button></div></div>`;
    this.root.appendChild(box);
    box.querySelector('#cpinvok')!.addEventListener('click', () => { box.remove(); this.coopLobby({ join: code }); });
    box.querySelector('#cpinvno')!.addEventListener('click', () => box.remove());
  }

  /**
   * pre-2.0: the lobby's side of the link, hooked once per link: cards are exchanged, and the host's «go» starts the run
   * on both screens. A «hello» is answered once per link (marked as a reply), never from a render, and the room repaints
   * only when the partner's card changed: answering on every repaint made the two lobbies repaint each other without end
   * (the ping blinked, «¡A jugar juntos!» could not be clicked), and a partner still on that build must not restart it.
   */
  private coopListen(link: CoopLink) {
    let answered = false;
    link.onEvent = this.coopOnEvent = (m: CoopMsg) => {
      if (m.t === 'hello') {
        const p = m.me as CoopProfile;
        const before = JSON.stringify(this.coopPartner);
        this.coopPartner = { ...p, squad: (p.squad ?? []).filter((c) => this.byId.has(c.id)) };
        if (!m.reply && !answered) { answered = true; link.send({ t: 'hello', me: this.coopMe(), reply: true }); }
        if (this.screenKey === tr('Cooperativo') && this.coop === link && JSON.stringify(this.coopPartner) !== before) this.coopLobby();
      } else if (m.t === 'go' && link.role === 'guest') this.coopStart(String(m.map), m.rank as Rank);
    };
    link.onClose = (why) => { this.coop = null; this.coopPartner = null; if (this.screenKey === tr('Cooperativo')) this.coopLobby({ error: `Sala cerrada: ${why}` }); };
    link.send({ t: 'hello', me: this.coopMe() });
  }

  /** both screens start the same arena; each one plays with his own squad */
  private coopStart(mapId: string, rank: Rank) {
    const link = this.coop, partner = this.coopPartner;
    const squad = squadOf(this.save, this.byId);
    if (!link?.open || !partner || !squad.length || !this.m.maps.some((mp) => mp.id === mapId)) { this.toast(tr('No se pudo empezar la partida juntos')); return; }
    const team = partner.squad.map((c) => this.byId.get(c.id)!).filter(Boolean);
    this.startRun(mapId, [squad[0]], squad, undefined, { role: link.role, link, rank, partner: { name: partner.name || link.partner, team, kit: this.m.kits?.[partner.kit] ?? null } });
  }

  private async otherProfile(username: string) {
    document.getElementById('opf')?.remove();
    const box = document.createElement('div');
    box.className = 'modal';
    box.id = 'opf';
    box.innerHTML = `<div class="panel opf-panel"><div class="note">${tr('Cargando el perfil de {username}…', { username: esc(username) })}</div></div>`;
    this.root.appendChild(box);
    const close = () => box.remove();
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    let p: PublicProfile | null = null;
    try { [p] = await Promise.all([publicProfile(username), this.loadSkins([username])]); } catch { /* shown below */ }
    if (!box.isConnected) return;
    const mug = (id: number, size: number) => this.asPlayer(username, () => this.mug(id, size)); // 4.01: with the skins they wear
    if (!p) { box.innerHTML = `<div class="panel opf-panel"><p>${tr('No se pudo cargar el perfil de {username}.', { username: esc(username) })}</p><button class="btn" data-close>${tr('Cerrar')}</button></div>`; box.querySelector('[data-close]')!.addEventListener('click', close); return; }
    const mapName = (id: string) => this.m.maps.find((x) => x.id === id)?.name ?? id;
    // 2.2 (author): their footballers as they really are: Campeón level, HÉROE stars, ascension, and normal + coin stars
    const level = (e: RosterEntry, o: { hero?: boolean; heroStars?: number; asc?: boolean; ascMitico?: boolean; ascRarity?: string | null; champion?: number }) => {
      const ch = Math.max(0, Math.min(CHAMPION_MAX, o.champion ?? 0));
      if (ch) return { label: CHAMPION_LABEL[ch], color: '#ffd84a', cls: ` champ c${ch}`, rank: 300 + ch };
      if (o.hero) return { label: tr('HÉROE{x1}', { x1: o.heroStars ? ' ' + '★'.repeat(o.heroStars) : '' }), color: '#ffd84a', cls: ' hero', rank: 200 + (o.heroStars ?? 0) };
      const r = ((o.asc || o.ascMitico) ? (o.ascRarity ?? 'mitico') : e.rarity) as Rarity;
      return { label: RARITY_LABEL[r] ?? r, color: RARITY_COLOR[r] ?? '#8a9bbd', cls: '', rank: RARITY_ORDER.indexOf(r) };
    };
    const starTxt = (n: number, x: number) => (n || x ? ` · ${'★'.repeat(n)}${x ? `<em class="opf-xs">+${x}★</em>` : ''}` : '');
    const squad = p.squad.filter((s) => this.byId.has(s.id)).map((s) => {
      const e = this.byId.get(s.id)!, lv = level(e, s);
      const aura = s.aura ? this.byId.get(Number(s.aura)) : undefined;
      return `<div class="opf-pl${lv.cls}" style="--rc:${lv.color}">${p!.captain === s.id ? '<span class="opf-cap">C</span>' : ''}${mug(s.id, 64)}
        <b>${esc(e.name)}</b><small>${esc(lv.label)}${starTxt(s.stars, s.extraStars ?? 0)}</small>
        ${aura ? `<span class="opf-aura" title="${tr('Aura: {auraName}', { auraName: esc(aura.name) })}">${tr('{mug}<em>Aura</em>', { mug: mug(aura.id, 24) })}</span>` : ''}</div>`;
    }).join('');
    // 2.2 (author): «que se puedan ver los jugadores de los demás maxeados»: their Campeones and HÉROES from the whole
    // collection, highest first (Campeón++ … HÉROE), up to 12
    const maxed = Object.entries(p.collection ?? {}).flatMap(([id, o]) => {
      const e = this.byId.get(Number(id));
      if (!e || !(o.champion || o.hero)) return [];
      return [{ e, o, lv: level(e, o) }];
    }).sort((a, b) => b.lv.rank - a.lv.rank || (b.o.stars ?? 0) + (b.o.extraStars ?? 0) - (a.o.stars ?? 0) - (a.o.extraStars ?? 0)).slice(0, 12);
    const maxedHtml = maxed.map(({ e, o, lv }) => `<div class="opf-pl${lv.cls}" style="--rc:${lv.color}">${mug(e.id, 56)}<b>${esc(e.name)}</b><small>${esc(lv.label)}${starTxt(o.stars ?? 0, o.extraStars ?? 0)}</small></div>`).join('');
    // 1.76: the best footballer and his mean, worked out from their collection exactly like the own Perfil does
    const theirs = { owned: p.collection ?? {} } as unknown as SaveData;
    let best: { id: number; mean: number; rarity: Rarity } | null = null;
    for (const id of Object.keys(p.collection ?? {})) {
      const e = this.byId.get(Number(id));
      if (!e?.stats) continue;
      const r = effectiveRarity(theirs, e), mean = statMean(playerStats(theirs, e, r, isHero(theirs, e.id)));
      if (!best || mean > best.mean) best = { id: e.id, mean, rarity: r };
    }
    const claimed = new Set(p.achievements ?? []);
    const fav = p.favorite ? `${this.emblemOf(p.favorite) ? `<img src="${this.emblemOf(p.favorite)}" alt="">` : ''}<span><small>${tr('EQUIPO FAVORITO')}</small><b>${esc(teamLabel(p.favorite))}</b></span>`
      : `<span><small>${tr('EQUIPO FAVORITO')}</small><b>${tr('Aún sin elegir')}</b></span>`;
    box.innerHTML = `<div class="panel opf-panel opf-full"><button class="btn small blue opf-x" data-close>✕</button>
      ${this.asPlayer(username, () => this.playerCard({ tag: tr('PERFIL DE JUGADOR{x1}', { x1: p.joined ? ` · desde ${esc(new Date(p.joined).toLocaleDateString(locale()))}` : '' }), name: p.username, icon: this.profileIcon(112, p.icon),
        frame: p.frame, crest: p.crest, pennant: p.banner ?? null, wins: p.stats.wins, owned: p.owned, heroes: p.heroes, fav, best, bestLabel: tr('SU MEJOR FUTBOLISTA'),
        runs: p.stats.runs, kills: p.stats.kills, bestTimeSec: p.stats.bestTimeSec, pulls: p.stats.pulls ?? null,
        achv: p!.achievements ? MISSIONS.filter((d) => d.kind === 'logro' && claimed.has(d.id)).length : null }))}
      <h3>${tr('{x1}Su equipo', { x1: uiIcon('team') })}</h3><div class="opf-squad">${squad || `<div class="note">${tr('Todavía no ha elegido equipo.')}</div>`}</div>
      ${maxedHtml ? `<h3>${tr('{x1}Sus futbolistas al máximo', { x1: uiIcon('crown') })}</h3><div class="opf-squad opf-maxed">${maxedHtml}</div>` : ''}
      ${p.marks.length ? `<h3>${tr('{x1}Mejores marcas', { x1: uiIcon('crown') })}</h3><div class="opf-marks">${p.marks.map((m) => `<span class="opf-mark"><span class="rank-btn r-${esc(m.rank)}">${rankMark(esc(m.rank))}</span>${esc(mapName(m.map))}<b>${fmtTime(m.time_sec)}</b><small>${tr('{x1} daño', { x1: Number(m.damage).toLocaleString(locale()) })}</small></span>`).join('')}</div>` : ''}
    </div>`;
    box.querySelector('[data-close]')!.addEventListener('click', close);
    // pre-2.0: add as a friend (for the co-op)
    if (onlineConfigured() && signedIn() && p.username !== this.save.onlineName) {
      const add = document.createElement('button');
      add.className = 'btn small opf-friend';
      add.textContent = tr('+ Añadir amigo');
      add.addEventListener('click', () => { add.disabled = true; friendRequest(p.username).then((r) => { add.textContent = r === 'enviada' ? tr('Solicitud enviada ✔') : tr('¡Ya sois amigos! ✔'); }).catch((e: Error) => { add.disabled = false; this.toast(e.message, 4000); }); });
      box.querySelector('.opf-panel')?.insertBefore(add, box.querySelector('.opf-panel h3'));
    }
  }

  /** v1.6: every ranking name opens that player's profile */
  private bindUsers(root: HTMLElement | null) {
    root?.querySelectorAll<HTMLElement>('[data-user]').forEach((el) => el.addEventListener('click', () => void this.otherProfile(el.dataset.user!)));
    this.bindClans(root);
  }
  /** 2.01: a clan's name or crest (ranking badges, clan ranking, search) opens its card; it wins over the player's row */
  private bindClans(root: HTMLElement | null) {
    root?.querySelectorAll<HTMLElement>('[data-clan], [data-clanid]').forEach((el) => el.addEventListener('click', (e) => {
      e.stopPropagation();
      void this.clanCard(el.dataset.clanid ? { id: Number(el.dataset.clanid) } : { name: el.dataset.clan! });
    }));
  }

  /** 2.01 (author): the card of any clan: its information, its points (this week, last week, in total) and its members */
  private async clanCard(q: { id?: number; name?: string }) {
    document.querySelector('.cl-info-modal')?.remove();
    const box = document.createElement('div');
    box.className = 'tut-modal cl-info-modal';
    box.innerHTML = `<div class="panel cl-info"><button class="cl-info-x" data-x title="${tr('Cerrar')}">✕</button><div class="note">${tr('Cargando el clan…')}</div></div>`;
    document.body.appendChild(box);
    sfx('click');
    const close = () => { window.removeEventListener('keydown', keys, true); box.remove(); };
    const keys = (e: KeyboardEvent) => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
    window.addEventListener('keydown', keys, true);
    box.addEventListener('click', (e) => { if (e.target === box || (e.target as HTMLElement).closest('[data-x]')) close(); });
    let c: Awaited<ReturnType<typeof clanInfo>>;
    try { c = await clanInfo(q); } catch { c = undefined as never; }
    const panel = box.querySelector('.cl-info');
    if (!panel || !document.body.contains(box)) return;
    if (!c) { panel.innerHTML = `<button class="cl-info-x" data-x title="${tr('Cerrar')}">✕</button><div class="note">${c === null ? tr('Ese clan ya no existe.') : tr('Los clanes no responden ahora.')}</div>`; return; }
    const n = (v: number) => Number(v || 0).toLocaleString(locale());
    const mine = this.save.clanSeen?.name.toLowerCase() === c.name.toLowerCase();
    const canJoin = !this.save.clanSeen && signedIn() && c.members < CLAN_MAX;
    const sample = this.unlockedRoster()[0];
    const top = Math.max(1, ...c.roster.map((m) => Number(m.week)));
    const lw = c.lastWeek;
    panel.innerHTML = `<button class="cl-info-x" data-x title="${tr('Cerrar')}">✕</button>
      <div class="cl-head cl-info-head"><div class="cl-head-art">${this.clanCrest(c.crest, 72)}${sample ? `<span class="cl-head-kit">${charCanvas(sample.id, 3, 12, '', c.kit)}</span>` : ''}</div>
        <div class="cl-head-tx"><small>${tr('CLAN · {x1}{x2}', { x1: c.mode === 'abierto' ? tr('ABIERTO') : tr('CON SOLICITUD'), x2: mine ? tr(' · EL TUYO') : '' })}</small><b>${esc(c.name)}</b>
          <span class="cl-head-tags"><span>${uiIcon('team')}${c.members}/${CLAN_MAX}</span><span>${uiIcon('shirt')}${esc(c.kit ? teamLabel(c.kit) : 'Raimon')}</span>${c.leader ? `<span>${uiIcon('crown')}${esc(c.leader)}</span>` : ''}<span>${tr('{x1}Desde {x2}', { x1: uiIcon('clock'), x2: new Date(c.created_at).toLocaleDateString(locale()) })}</span></span></div>
        <div class="cl-head-score"><small>${tr('ESTA SEMANA')}</small><b>${n(c.weekPoints)}</b><em>${c.pos ? tr('Puesto {pos} de {clans}', { pos: c.pos, clans: c.clans }) : tr('Sin puntos aún')}</em></div></div>
      <div class="cl-info-stats">
        <span><small>${tr('Semana pasada')}</small><b>${lw ? `#${lw.pos}` : '—'}</b><em>${lw ? `${n(lw.points)} pts` : tr('sin jugar')}</em></span>
        <span><small>${tr('Mejor puesto')}</small><b>${c.bestPos ? `#${c.bestPos}` : '—'}</b><em>${c.titles ? `${c.titles} ${c.titles === 1 ? 'semana' : 'semanas'} TOP 1` : tr('sin títulos')}</em></span>
        <span><small>${tr('Puntos totales')}</small><b>${n(c.totalPoints)}</b><em>${tr('desde que se fundó')}</em></span>
        <span><small>${tr('Partidas')}</small><b>${n(c.runs)}</b><em>${c.runs ? `${Math.round(c.wins / c.runs * 100)}% ganadas` : '—'}</em></span></div>
      <h3>${tr('{x1}Miembros', { x1: uiIcon('team') })}</h3>
      <div class="cl-members cl-info-mem">${c.roster.map((m) => `<div class="cl-mem${m.username === this.save.onlineName ? ' me' : ''}" data-user="${esc(m.username)}" title="${tr('Ver el perfil de {username}', { username: esc(m.username) })}">
          ${this.clanTag(m.role)}<b>${esc(m.username)}</b><span class="cl-info-bar"><i style="width:${Math.round(Number(m.week) / top * 100)}%"></i></span>
          <em>${tr('{n} pts', { n: n(m.week) })}<small>${tr('{n} en total', { n: n(m.total) })}</small></em></div>`).join('') || `<div class="note">${tr('Sin miembros.')}</div>`}</div>
      <div class="cl-info-foot"><small>${tr('Puntos de esta semana y del total con este clan. Toca a un miembro para ver su perfil.')}</small>
        ${mine ? '<button class="btn small" data-go-clan>Ir a mi clan</button>' : canJoin ? `<button class="btn small" data-join>${c.mode === 'abierto' ? 'Unirse' : tr('Solicitar unirse')}</button>` : ''}</div>`;
    mountPreviews();
    panel.querySelectorAll<HTMLElement>('[data-user]').forEach((el) => el.addEventListener('click', () => { close(); void this.otherProfile(el.dataset.user!); }));
    panel.querySelector('[data-go-clan]')?.addEventListener('click', () => { close(); void this.clanScreen('clan'); });
    panel.querySelector<HTMLButtonElement>('[data-join]')?.addEventListener('click', async (e) => {
      const b = e.currentTarget as HTMLButtonElement;
      b.disabled = true;
      try {
        const r = await clanRequest(c!.id);
        close();
        if (r === 'joined') { sfx('evolve'); this.toast(tr('¡Ya eres del clan!')); void this.clanScreen('clan'); }
        else { sfx('click'); this.toast(tr('Solicitud enviada: el líder o un oficial la aceptará')); }
      } catch (err) { this.toast(clanError(String((err as Error)?.message ?? err))); b.disabled = false; }
    });
  }

  /** Main-menu TOP 5 of the global board (time survived, all arenas and ranks) and the player's own position. */
  /**
   * Fix 1.12: the big ranking of the main menu, from the real Supabase board: a podium for the top 3 (captain portrait,
   * crest, rank, time, damage), places 4-15 in a scrolling list and the player's own position pinned below.
   */
  // ------------------------------------------------------------- 1.8 GTS
  private gtsTab: 'mios' | 'buscar' | 'historial' = 'mios';
  private gtsQuery = '';
  private gtsOnlyMine = false;
  private gtsRows: GtsRow[] = [];
  private gtsOffers: GtsOffer[] | null = null;

  /** Reads the ledger and applies to the save whatever is new; plays the arrival of what came in. */
  private async gtsSync(animate = true) {
    if (!onlineConfigured() || !signedIn()) return [];
    this.gtsRows = await gtsMine();
    const ev = applyGtsLedger(this.save, this.gtsRows);
    if (ev.length) { this.persist(); void this.pushCloud(true); }
    if (animate) for (const e of ev.filter((x) => x.kind === 'recibido')) await this.gtsAnim('vuelve', e.arrived!, tr('¡Te han cambiado a {x1}! Llega {x2}{x3}.', { x1: this.byId.get(e.left!)?.name ?? '?', x2: this.byId.get(e.arrived!)?.name ?? '?', x3: e.other ? tr(' de {other}', { other: e.other }) : '' }));
    return ev;
  }

  /**
   * The footballer leaving (runs up into a beam of light and goes off as a capsule) or arriving (the capsule comes down,
   * opens and he lands). Resolves when it ends or is clicked.
   */
  private gtsAnim(kind: 'se-va' | 'vuelve', id: number, text: string, other?: number): Promise<void> {
    return new Promise((resolve) => {
      const p = this.byId.get(id);
      const box = document.createElement('div');
      box.className = `modal gts-anim ${kind}`;
      box.innerHTML = `<div class="gts-stage"><i class="gts-beam"></i><i class="gts-ring"></i><span class="gts-capsule">${uiIcon('capsule')}</span>
        <span class="gts-runner">${charCanvas(id, 4, kind === 'se-va' ? 8 : 4)}</span>
        ${other !== undefined ? `<span class="gts-runner gts-other">${charCanvas(other, 4, 4)}</span>` : ''}</div>
        <div class="gts-caption"><span class="gts-mug" style="--rc:${p ? RARITY_COLOR[p.rarity] : '#8a9bbd'}">${this.mug(id, 64)}</span><b>${esc(text)}</b><small>${tr('Toca para seguir')}</small></div>`;
      this.root.appendChild(box);
      mountPreviews();
      sfx(kind === 'se-va' ? 'whoosh' : 'legend');
      let gone = false;
      const done = () => { if (gone) return; gone = true; box.remove(); resolve(); };
      box.addEventListener('click', () => { if (performance.now() - t0 > 500) done(); });
      const t0 = performance.now();
      window.setTimeout(done, 3600);
    });
  }

  /** The GTS: your deposits (slots), search other players' deposits, and the history of your exchanges. */
  async gts() {
    setMusicContext('menu');
    const online = onlineConfigured() && signedIn();
    const render = () => {
      const slots = gtsSlots(this.save);
      const open = this.gtsRows.filter((r) => r.role === 'deposito' && r.status === 'open');
      const name = (id: number) => esc(this.byId.get(id)?.name ?? '?');
      const face = (id: number, size = 48) => { const p = this.byId.get(id); return `<span class="gts-face" style="--rc:${p ? RARITY_COLOR[p.rarity] : '#8a9bbd'}">${this.mug(id, size as 64)}</span>`; };
      const pair = (give: number, want: number) => `<div class="gts-pair">${face(give)}<span class="gts-arrow">⇄</span>${face(want)}</div><div class="gts-names"><b>${name(give)}</b><span>${tr('por')}</span><b>${name(want)}</b></div>`;
      let body = '';
      if (!online) body = `<div class="panel"><p>${tr('La GTS es un banco online de futbolistas: dejas una copia repetida pidiendo otro futbolista a cambio, y cualquiera que tenga el que pides puede cambiártelo aunque no estés conectado.')}</p>
        <p class="note">${tr('Para usarla tienes que entrar con tu cuenta.')}</p><p><button class="btn" data-go2="profile">${tr('Ir a Perfil para entrar')}</button></p></div>`;
      else if (this.gtsTab === 'mios') {
        body = `<div class="gts-slots">${Array.from({ length: 5 }, (_, i) => {
          const r = open[i];
          if (r) return `<div class="gts-slot on">${pair(r.give_id, r.want_id)}<small>${tr('Esperando desde {x1}', { x1: new Date(r.created_at).toLocaleDateString(locale()) })}</small><button class="btn small blue" data-withdraw="${r.id}">${tr('Recuperar')}</button></div>`;
          if (i < slots) return `<button class="gts-slot free" id="${i === open.length ? 'gtsnew' : ''}"><span class="gts-plus">+</span><b>${tr('Dejar un futbolista')}</b><small>${tr('Solo copias repetidas')}</small></button>`;
          return `<div class="gts-slot locked"><span class="gts-plus">🔒</span><small>${tr('Mejora la «Ventanilla GTS» en Mejoras')}</small></div>`;
        }).join('')}</div>
        <p class="note">${tr('Huecos: {openLength}/{slots}. La copia que dejas va sin entrenamiento, estrellas ni ascensión: tu futbolista se queda con todo. Un HÉROE ascendido sí puede dejar sus copias repetidas. No se pueden dejar Leyenda ni futbolistas de evento, ni repetir un cambio.', { openLength: open.length, slots })}</p>`;
      } else if (this.gtsTab === 'buscar') {
        const q = this.gtsQuery.trim().toLowerCase();
        const offers = (this.gtsOffers ?? []).filter((o) => !q || (this.byId.get(o.give_id)?.name ?? '').toLowerCase().includes(q) || (this.byId.get(o.want_id)?.name ?? '').toLowerCase().includes(q))
          .filter((o) => !this.gtsOnlyMine || gtsSpare(this.save, o.want_id) > 0);
        body = `<div class="filters"><input id="gtsq" placeholder="${tr('Buscar futbolista (el que quieres o el que piden)')}" value="${esc(this.gtsQuery)}">
          <label class="note"><input type="checkbox" id="gtsmine" ${this.gtsOnlyMine ? 'checked' : ''}> ${tr('Solo los que puedo cambiar')}</label><button class="btn small blue" id="gtsreload">${tr('↻ Actualizar')}</button></div>
          <div class="gts-list">${this.gtsOffers === null ? '<div class="note">Cargando…</div>' : offers.map((o) => {
            const can = gtsSpare(this.save, o.want_id) > 0;
            return `<div class="gts-offer${can ? ' can' : ''}"><div class="gts-who"><small>${tr('{username} deja', { username: esc(o.username) })}</small></div>${pair(o.give_id, o.want_id)}
              <button class="btn small${can ? '' : ' blue'}" data-take="${o.id}" ${can ? '' : 'disabled'} title="${can ? tr('Das tu copia repetida y te llevas el suyo') : tr('Necesitas una copia repetida del que pide')}">${can ? 'Cambiar' : tr('No lo tienes repetido')}</button></div>`;
          }).join('') || `<div class="note">${tr('No hay depósitos que coincidan.')}</div>`}</div>`;
      } else {
        const hist = this.gtsRows.filter((r) => r.status !== 'open');
        body = `<div class="gts-list">${hist.map((r) => `<div class="gts-offer"><div class="gts-who"><small>${r.role === 'tomado' ? tr('Cambiaste con {x1}', { x1: esc(r.other ?? '?') }) : r.status === 'traded' ? tr('{x1} te lo cambió', { x1: esc(r.other ?? '?') }) : tr('Lo recuperaste')}</small></div>
          ${r.role === 'tomado' ? pair(r.want_id, r.give_id) : pair(r.give_id, r.want_id)}<small>${new Date(r.closed_at ?? r.created_at).toLocaleDateString(locale())}</small></div>`).join('') || `<div class="note">${tr('Todavía no has hecho ningún cambio.')}</div>`}</div>`;
      }
      this.show(`<div class="screen gts-screen">${this.titlebar(tr('GTS · Estación de intercambio'), 'Menú')}
        <div class="gts-hero"><span class="gts-globe">${uiIcon('gts')}</span><div><b>${tr('Estación Global de Intercambio')}</b><small>${tr('Deja una copia repetida, pide el futbolista que te falta y recoge tu cambio cuando vuelvas.')}</small></div></div>
        ${online ? `<div class="rw-tabs gts-tabs">${([['mios', tr('Mis depósitos')], ['buscar', tr('Buscar')], ['historial', tr('Historial')]] as const).map(([k, l]) => `<button class="rw-tab${this.gtsTab === k ? ' on' : ''}" data-gtab="${k}"><span class="rw-tab-tx"><b>${l}</b></span></button>`).join('')}</div>` : ''}
        ${body}</div>`);
      this.on('[data-back]', 'click', () => this.mainMenu());
      this.on('[data-go2]', 'click', () => this.profile());
      this.on('[data-gtab]', 'click', (_e, el) => { this.gtsTab = el.dataset.gtab as typeof this.gtsTab; if (this.gtsTab === 'buscar' && this.gtsOffers === null) void loadOffers(); render(); });
      document.getElementById('gtsnew')?.addEventListener('click', () => this.gtsDepositModal(() => { render(); }));
      this.on('[data-withdraw]', 'click', (_e, el) => this.armed(el, async () => {
        try {
          const id = Number(el.dataset.withdraw);
          if (!(await gtsWithdraw(id))) { this.toast(tr('Ese depósito ya no está: puede que alguien te lo acabe de cambiar.')); await this.gtsSync(); render(); return; }
          const row = this.gtsRows.find((r) => r.id === id);
          await this.gtsSync(false);
          if (row) await this.gtsAnim('vuelve', row.give_id, tr('{x1} vuelve a tu club.', { x1: this.byId.get(row.give_id)?.name ?? '?' }));
          render();
        } catch (e) { this.toast(gtsError(e), 4000); }
      }));
      this.on('[data-take]', 'click', (_e, el) => this.armed(el, async () => {
        const o = this.gtsOffers?.find((x) => x.id === Number(el.dataset.take));
        if (!o) return;
        try {
          await this.pushCloud(true); // the server checks the spare copy against the cloud save
          await gtsTake(o.id);
          await this.gtsSync(false);
          await this.gtsAnim('se-va', o.want_id, tr('{x1} se va con {username}…', { x1: this.byId.get(o.want_id)?.name ?? '?', username: o.username }));
          await this.gtsAnim('vuelve', o.give_id, tr('¡Llega {x1}!', { x1: this.byId.get(o.give_id)?.name ?? '?' }));
          this.gtsOffers = this.gtsOffers?.filter((x) => x.id !== o.id) ?? null;
          render();
        } catch (e) { this.toast(gtsError(e), 4000); void loadOffers(); }
      }));
      document.getElementById('gtsq')?.addEventListener('change', (e) => { this.gtsQuery = (e.target as HTMLInputElement).value; render(); });
      document.getElementById('gtsmine')?.addEventListener('change', (e) => { this.gtsOnlyMine = (e.target as HTMLInputElement).checked; render(); });
      document.getElementById('gtsreload')?.addEventListener('click', () => void loadOffers());
    };
    const loadOffers = async () => {
      try { this.gtsOffers = await gtsSearch(null, null); } catch { this.gtsOffers = []; this.toast(tr('No se pudo cargar la GTS.')); }
      if (this.screenKey === 'gts' || document.querySelector('.gts-screen')) render();
    };
    render();
    if (online) {
      try { await this.gtsSync(); } catch (e) { this.toast(gtsError(e), 4000); }
      if (this.gtsTab === 'buscar') await loadOffers(); else render();
    }
  }

  /** Two steps: the spare copy to leave, then the footballer asked for in exchange. */
  private gtsDepositModal(after: () => void) {
    let give: number | null = null, q = '';
    const box = document.createElement('div');
    box.className = 'modal';
    this.root.appendChild(box);
    const close = () => box.remove();
    const draw = () => {
      const ql = q.trim().toLowerCase();
      const list = give === null
        ? this.unlockedRoster().filter((p) => !canLeave(this.save, p)).sort((a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity) || a.name.localeCompare(b.name, 'es'))
        : this.m.roster.filter((p) => p.id !== give && !gtsBanned(p)).sort((a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity) || a.name.localeCompare(b.name, 'es'));
      const shown = list.filter((p) => !ql || p.name.toLowerCase().includes(ql)).slice(0, 120);
      box.innerHTML = `<div class="panel gts-pick"><div class="gts-pick-head"><b>${give === null ? tr('1. ¿Qué copia repetida dejas?') : tr('2. ¿Qué futbolista pides a cambio de {x1}?', { x1: esc(this.byId.get(give)?.name ?? '') })}</b>
        <button class="btn small blue" id="gpclose">✕</button></div>
        <input id="gpq" placeholder="${tr('Buscar por nombre')}" value="${esc(q)}">
        <div class="gts-pick-grid">${shown.map((p) => `<button class="gts-pickcard" data-pick="${p.id}" style="--rc:${RARITY_COLOR[p.rarity]}">${this.mug(p.id, 48)}<b>${esc(p.name)}</b><small>${RARITY_LABEL[p.rarity]}${give === null ? tr(' · {gtsSpare} de sobra', { gtsSpare: gtsSpare(this.save, p.id) }) : this.save.owned[String(p.id)] ? tr(' · lo tienes') : ''}</small></button>`).join('')
          || `<div class="note">${give === null ? tr('No tienes copias repetidas que se puedan dejar.') : tr('Nadie con ese nombre.')}</div>`}</div>
        ${give !== null ? `<p><button class="btn small blue" id="gpback">${tr('‹ Elegir otra copia')}</button></p>` : ''}</div>`;
      box.querySelector('#gpclose')!.addEventListener('click', close);
      box.querySelector('#gpback')?.addEventListener('click', () => { give = null; q = ''; draw(); });
      const inp = box.querySelector('#gpq') as HTMLInputElement;
      inp.addEventListener('change', () => { q = inp.value; draw(); });
      box.querySelectorAll<HTMLElement>('[data-pick]').forEach((el) => el.addEventListener('click', async () => {
        const id = Number(el.dataset.pick);
        if (give === null) { give = id; q = ''; draw(); return; }
        const want = id, left = give;
        close();
        try {
          await this.pushCloud(true);
          await gtsDeposit(left, want);
          await this.gtsSync(false);
          await this.gtsAnim('se-va', left, tr('{x1} se va a la GTS. Pides a {x2}.', { x1: this.byId.get(left)?.name ?? '?', x2: this.byId.get(want)?.name ?? '?' }));
        } catch (e) { this.toast(gtsError(e), 4500); }
        after();
      }));
    };
    draw();
  }

  /**
   * 1.85 (author): bug bounty. Every report the admin marks «corregido» gives its reporter 100 fichas (the server keeps
   * them until claimed). Checked when the main menu opens (at most once a minute), then a thank-you notice.
   */
  private bugBountyAt = 0;
  private async claimBugBounty() {
    if (!onlineConfigured() || !signedIn() || !this.cloudLinked || Date.now() - this.bugBountyAt < 60000) return; // 3.62: see giftsSync
    this.bugBountyAt = Date.now();
    let rows: { code: string; title: string; tokens: number }[] = [];
    let notes: { code: string; title: string; status: string; reply: string }[] = [];
    let ideas: { code: string; title: string; status: string; reply: string }[] = [];
    try { [rows, notes, ideas] = await Promise.all([claimBugRewards().catch(() => []), claimBugNotices().catch(() => []), claimSuggestionNotices().catch(() => [])]); } catch { return; }
    notes = [...(notes ?? []), ...(ideas ?? []).filter((n) => n.status !== 'descartada')];
    rows ??= []; notes ??= [];
    // 1.88 (author): replies and fixed reports go to the notification bar at the top; a discarded report tells nothing
    const keep = notes.filter((n) => n.status !== 'descartado' && (n.reply || n.status === 'corregido'));
    if (keep.length) {
      const inbox = (this.save.bugInbox ??= []);
      for (const n of keep) { const k = inbox.findIndex((x) => x.code === n.code); const item = { ...n, at: Date.now() }; if (k >= 0) inbox[k] = item; else inbox.unshift(item); }
      this.save.bugInbox = inbox.slice(0, 20);
      this.persist();
      this.notiBar();
    }
    if (!rows.length) return;
    const total = rows.reduce((a, r) => a + (r.tokens ?? 0), 0);
    this.save.tokens += total;
    this.persist();
    document.querySelector('.bounty-modal')?.remove();
    const box = document.createElement('div');
    box.className = 'tut-modal bounty-modal';
    box.innerHTML = `<div class="panel bounty-panel"><div class="bn-ic">🐞</div><h2>${tr('¡Gracias por ayudar!')}</h2>
      <p>${rows.length === 1 ? tr('Tu reporte se ha corregido') : tr('{rowsLength} reportes tuyos se han corregido', { rowsLength: rows.length })}:</p>
      <ul class="bn-list">${rows.slice(0, 6).map((r) => `<li><b>${esc(r.code)}</b> ${esc(r.title)} <em>+${r.tokens}</em></li>`).join('')}</ul>
      <div class="bn-total">${tr('+{total} fichas', { total })}</div>
      <p class="note">${tr('Cada bug que reportes y se corrija te da 100 fichas. Repórtalos desde el 🐞 del menú o en Ajustes.')}</p>
      <div class="tut-nav"><span class="spacer"></span><button class="btn" data-close>${tr('¡Genial!')}</button></div></div>`;
    document.body.appendChild(box);
    sfx('legend');
    box.querySelector('[data-close]')!.addEventListener('click', () => { box.remove(); this.mainMenu(); });
  }

  /**
   * 1.88 (author): answers to the player's bug reports as a notification at the top of the menu: tap to read it, ✕ to
   * delete it. They stay (in the save) until he deletes them.
   */
  private notiBar() {
    document.getElementById('notibar')?.remove();
    const inbox = this.save.bugInbox ?? [];
    if (!inbox.length || !document.querySelector('.m4-stage')) return;
    const bar = document.createElement('div');
    bar.id = 'notibar';
    bar.className = 'notibar';
    bar.innerHTML = inbox.slice(0, 3).map((n, i) => `<div class="nb-item" data-i="${i}">
      <button class="nb-head" data-open="${i}"><span class="nb-ic">${n.status === 'corregido' ? '✅' : n.code.startsWith('IDEA') ? '💡' : '💬'}</span>
        <span class="nb-tx"><b>${n.status === 'corregido' ? tr('Tu reporte se ha corregido') : n.status === 'aceptada' ? tr('¡Tu recomendación ha sido aceptada!') : n.code.startsWith('IDEA') ? tr('Respuesta a tu recomendación') : tr('Respuesta a tu reporte')}</b><small>${esc(n.code)} · ${esc(n.title)}</small></span><em>${tr('Ver')}</em></button>
      <button class="nb-x" data-del="${i}" title="${tr('Borrar')}">✕</button>
      <div class="nb-body" hidden>${n.reply ? `<p>${esc(n.reply)}</p>` : n.status === 'aceptada' ? `<p>${tr('¡Gracias por la idea! La tendremos en cuenta.')}</p>` : `<p>${tr('¡Gracias por avisar! Ya está arreglado.')}</p>`}</div></div>`).join('')
      + (inbox.length > 3 ? `<div class="nb-more">${tr('+{x1} más', { x1: inbox.length - 3 })}</div>` : '');
    document.body.appendChild(bar);
    bar.querySelectorAll<HTMLElement>('[data-open]').forEach((b) => b.addEventListener('click', () => {
      const body = b.parentElement!.querySelector('.nb-body') as HTMLElement;
      body.hidden = !body.hidden; b.querySelector('em')!.textContent = body.hidden ? 'Ver' : 'Ocultar';
    }));
    bar.querySelectorAll<HTMLElement>('[data-del]').forEach((b) => b.addEventListener('click', () => {
      (this.save.bugInbox ?? []).splice(Number(b.dataset.del), 1);
      this.persist(); sfx('click'); this.notiBar();
    }));
  }

  /** Main menu: the latest movements of the GTS, loaded after the menu is shown. */
  private async fillMenuGts() {
    const box = document.getElementById('menugts');
    if (!box || !onlineConfigured()) return;
    try {
      const rows = (await gtsFeed()).filter((r) => this.byId.has(r.give_id) && this.byId.has(r.want_id)).slice(0, 4);
      if (!document.body.contains(box)) return;
      box.innerHTML = rows.map((r) => `<div class="gts-feed${r.status === 'traded' ? ' done' : ''}">${this.mug(r.give_id, 26 as 64)}<span>${r.status === 'traded' ? '⇄' : '→'}</span>${this.mug(r.want_id, 26 as 64)}
        <small><b>${esc(r.username)}</b> ${r.status === 'traded' ? 'cambió' : 'deja'} ${esc(this.byId.get(r.give_id)!.name)}</small></div>`).join('') || `<div class="note">${tr('Aún no hay intercambios. ¡Sé el primero!')}</div>`;
    } catch { box.innerHTML = `<div class="note">${tr('La GTS no responde ahora.')}</div>`; }
  }

  private async fillMenuRank() {
    const box = document.getElementById('menurank');
    if (!box) return;
    try {
      const q: BoardQuery = { map: null, rank: null, order: 'score' }; // Fix 1.31: the menu shows the points ranking
      const [top, mine] = await Promise.all([leaderboard(q), signedIn() ? myPosition(q) : Promise.resolve(null)]);
      await Promise.all([this.loadFlags(top.map((r) => r.username)), this.loadChamps(top.map((r) => ({ username: r.username, captain: r.captain_id })))]); // v1.65; 2.0 champions
      const el = document.getElementById('menurank');
      if (!el) return;
      const crest = (c: string) => (c && this.emblemOf(c) ? `<img class="wr-crest" src="${this.emblemOf(c)}" alt="">` : '<span class="wr-crest"></span>');
      const cap = (id: number) => this.byId.get(id);
      const pts = (r: BoardRow) => r.score == null ? scoreOf({ map: r.map, rank: r.rank, time: r.time_sec, damage: Number(r.damage) }) : Number(r.score);
      const podium = top.slice(0, 3).map((r) => {
        const p = cap(r.captain_id), pos = Number(r.pos);
        return `<div class="wr-pod p${pos}" data-user="${esc(r.username)}" title="${tr('Ver el perfil de {username}', { username: esc(r.username) })}"><span class="wr-medal">${['🥇', '🥈', '🥉'][pos - 1]}</span>
          ${this.framed(`<span class="wr-mug${p ? ` r-${p.rarity}` : ''}${this.champLevel(r.username, r.captain_id) ? ' champ' : ''}">${p ? this.asPlayer(r.username, () => this.mug(p.id, pos === 1 ? 96 : 80)) : ''}</span>`, this.frameOf(r.username))}
          ${this.namePlate('wr-name', r.username)}${this.clanBadge(r.username)}${this.champTag(r.username, r.captain_id)}<small class="wr-cap">${p ? esc(p.name) : ''}</small>
          <div class="wr-pts"><b>${pts(r).toLocaleString(locale())}</b> <small>${tr('puntos')}</small></div>
          <div class="wr-stats">${crest(r.crest)}<span class="rank-btn r-${r.rank}">${rankMark(r.rank)}</span><span><b>${fmtTime(r.time_sec)}</b><small>${tr('tiempo')}</small></span><span><b>${Number(r.damage).toLocaleString(locale())}</b><small>${tr('daño')}</small></span></div></div>`;
      }).join('');
      const row = (r: BoardRow, me = false) => {
        const p = cap(r.captain_id), rb = this.flagMini(r.username);
        return `<div class="wr-row${me ? ' me' : ''}${rb ? ' has-pn' : ''}" data-user="${esc(r.username)}" title="${tr('Ver el perfil de {username}', { username: esc(r.username) })}">${rb}<span class="wr-pos">#${r.pos}</span>${this.framed(`<span class="wr-mini">${p ? this.asPlayer(r.username, () => this.mug(p.id, 40)) : ''}</span>`, this.frameOf(r.username))}
          <span class="wr-who"><b class="${this.goldName(r.username).trim()}">${esc(r.username)}</b>${this.clanBadge(r.username)}${this.champTag(r.username, r.captain_id)}<small>${p ? esc(p.name) : ''}</small></span>${crest(r.crest)}
          <span class="rank-btn r-${r.rank}">${rankMark(r.rank)}</span><span class="wr-num"><b>${tr('{x1} pts', { x1: pts(r).toLocaleString(locale()) })}</b><small>${tr('{time_sec} · {x1} daño', { time_sec: fmtTime(r.time_sec), x1: Number(r.damage).toLocaleString(locale()) })}</small></span></div>`;
      };
      el.innerHTML = top.length
        ? `<div class="wr-podium">${podium}</div><div class="wr-list">${top.slice(3, 15).map((r) => row(r)).join('')}</div>`
          + (mine ? `<div class="wr-mine"><small>${tr('Tu posición')}</small>${row(mine, true)}</div>` : signedIn() ? `<div class="note">${tr('Juega una partida para aparecer en el ranking.')}</div>` : `<div class="note">${tr('Entra con Google para aparecer en el ranking.')}</div>`)
        : `<div class="note">${tr('Aún nadie en el ranking: ¡sé el primero!')}</div>`;
      this.bindUsers(el);
    } catch { const el = document.getElementById('menurank'); if (el) el.innerHTML = `<div class="note">${tr('El ranking no está disponible ahora mismo.')} <button class="linkbtn" id="mrretry">${tr('Reintentar')}</button></div>`; document.getElementById('mrretry')?.addEventListener('click', () => void this.fillMenuRank()); }
  }

  /**
   * Sala de jugadores: everyone on the points ranking (one row per player, their best mark; 2.2: all of them, no longer only the top 100) walking about as
   * the captain of that mark; the own captain is the current one and is walked by hand. Pointer over someone (or, on a
   * touch screen, walking up to them) shows their card: captain's mugshot, name and ranking.
   */
  private async lobbyScreen() {
    this.stopScenes();
    setMusicContext('menu');
    const myCap = this.byId.get(this.save.captainId ?? -1) ?? squadOf(this.save, this.byId)[0] ?? this.unlockedRoster()[0] ?? null;
    this.show(`<div class="lobby" id="lobby">${this.titlebar(tr('Sala de jugadores'), 'Menú')}
      <div class="lb-info" id="lbinfo">${uiIcon('team')}<span>${tr('Cargando jugadores…')}</span></div><div class="lb-card" id="lbcard" hidden></div><div class="joy" id="joy"><b><i></i></b></div></div>`, 'lobby-mode');
    const key = this.screenKey;
    this.on('[data-back]', 'click', () => this.mainMenu());
    bindStick(document.getElementById('joy')!);
    type Row = { name: string; captain: RosterEntry; pos: number | null; rank: string | null; pts: number | null; me: boolean; kit?: string; friend?: boolean };
    const rows = new Map<string, Row>();
    let note = '';
    const pts = (r: BoardRow) => r.score == null ? scoreOf({ map: r.map, rank: r.rank, time: r.time_sec, damage: Number(r.damage) }) : Number(r.score);
    let mine: BoardRow | null = null;
    if (onlineConfigured()) {
      try {
        const q: BoardQuery = { map: null, rank: null, order: 'score' };
        const [top, me] = await Promise.all([leaderboard(q, 1000), signedIn() ? myPosition(q).catch(() => null) : Promise.resolve(null)]);
        mine = me;
        for (const r of top) {
          const cap = this.byId.get(r.captain_id);
          if (cap && !(mine && r.username.toLowerCase() === mine.username.toLowerCase())) rows.set(`u:${r.username.toLowerCase()}`, { name: r.username, captain: cap, pos: Number(r.pos), rank: r.rank, pts: pts(r), me: false });
        }
        note = tr('{x1} jugadores en la sala', { x1: rows.size + (myCap ? 1 : 0) });
        // 2.3 (author): kit, side, clan, banner and frame of everyone in one call, and who are one's friends
        const names = [...rows.values()].map((r) => r.name);
        const [info, friends] = await Promise.all([
          lobbyInfo(names).catch(() => [] as LobbyInfo[]),
          signedIn() ? friendList().catch(() => [] as FriendRow[]) : Promise.resolve([] as FriendRow[]),
          this.loadSkins(names), // 4.01
        ]);
        const pals = new Set(friends.filter((f) => f.status === 'amigo').map((f) => f.username.toLowerCase()));
        for (const i of info) {
          const n = i.username.toLowerCase(), r = rows.get(`u:${n}`);
          if (r) r.kit = i.kit;
          this.flagCache.delete(n); this.frameCache.delete(n); this.clanCache.delete(n); this.sideCache.delete(n);
          if (i.banner && PENNANT_BY_ID.has(i.banner)) this.flagCache.set(n, i.banner);
          if (i.frame && isFrame(PENNANT_BY_ID.get(i.frame))) this.frameCache.set(n, i.frame);
          if (i.clan) this.clanCache.set(n, { name: i.clan, crest: i.crest ?? '' });
          if (i.side && i.side in SIDES) this.sideCache.set(n, i.side as SideId);
        }
        for (const [k, r] of rows) if (pals.has(k.slice(2))) r.friend = true;
      } catch { note = tr('El ranking no responde ahora: solo estás tú en la sala.'); }
    } else note = tr('El servicio online no está activado en esta versión: solo estás tú en la sala.');
    if (this.screenKey !== key) return; // left while the players were loading
    if (myCap) rows.set('me', { name: mine?.username ?? this.save.onlineName ?? this.save.profile.name, captain: myCap, pos: mine ? Number(mine.pos) : null, rank: mine?.rank ?? null, pts: mine ? pts(mine) : null, me: true, kit: this.save.kit });
    const touch = document.body.classList.contains('touch');
    const info = document.getElementById('lbinfo');
    if (info) info.innerHTML = `${uiIcon('team')}<span>${esc(note)}<small>${touch ? tr('Muévete con el joystick y acércate a alguien para ver su ficha; tócala para abrir su perfil.') : tr('Muévete con WASD o flechas y pasa el ratón por encima de alguien para ver su ficha; haz clic para abrir su perfil.')}</small></span>
      <span class="lb-legend"><i class="t1">♛</i>${tr('Top 3')} <i class="fr">♥</i>${tr('Amigos')}</span>`;
    const card = document.getElementById('lbcard')!;
    const zoom = parseFloat(getComputedStyle(this.root).zoom) || 1;
    let shown: string | null = null;
    const onFocus: LobbyInit['onFocus'] = (k, x, y, feet) => {
      const r = k ? rows.get(k) : undefined;
      if (!r) { if (shown !== null) { card.hidden = true; shown = null; } return; }
      if (shown !== k) {
        shown = k;
        const c = r.captain, rar = r.me ? effectiveRarity(this.save, c) : c.rarity; // the others' ascensions are not public
        card.style.setProperty('--rc', RARITY_COLOR[rar]);
        // 2.3: the same look as the profile and the ranking (banner, frame, clan, side), plus friend and podium tags
        const kitName = r.kit && this.m.kits?.[r.kit] ? teamLabel(r.kit) : '';
        const tags = `${r.me ? `<em>${tr('TÚ')}</em>` : ''}${r.friend ? `<em class="fr">${tr('♥ AMIGO')}</em>` : ''}${r.pos !== null && r.pos <= 3 ? `<em class="top t${r.pos}">♛ TOP ${r.pos}</em>` : ''}`;
        card.innerHTML = `<span class="lb-mug r-${rar}">${this.framed(r.me ? this.mug(c.id, 64) : this.asPlayer(r.name, () => this.mug(c.id, 64)), this.frameOf(r.name), true)}</span><div class="lb-txt">${this.namePlate('lb-name', r.name)}
          ${tags ? `<span class="lb-tags">${tags}</span>` : ''}<small>${tr('Capitán: {cName}', { cName: esc(c.name) })}${kitName ? ` · ${tr('Equipación: {x1}', { x1: esc(kitName) })}` : ''}</small>
          ${this.clanBadge(r.name) || this.sideBadge(r.name) ? `<span class="lb-badges">${this.clanBadge(r.name)}${this.sideBadge(r.name)}</span>` : ''}
          ${r.pos !== null && r.rank ? `<span class="lb-rank"><span class="lb-pos">#${r.pos}</span><span class="rank-btn r-${r.rank}">${rankMark(r.rank)}</span><span class="lb-pts"><b>${r.pts!.toLocaleString(locale())}</b> ${tr('pts')}</span></span>` : `<span class="lb-rank none">${tr('Sin marca en el ranking')}</span>`}
          ${r.me ? '' : `<span class="lb-open">${touch ? tr('Toca para ver su perfil') : tr('Clic para ver su perfil')}</span>`}</div>`;
        card.dataset.user = r.me ? '' : r.name;
        card.hidden = false;
      }
      // over the head; under the feet when the bar would cover it, and never past the sides of the screen
      const cx = x / zoom, cy = y / zoom, w = card.offsetWidth, h = card.offsetHeight, vw = this.root.clientWidth;
      const top = (document.querySelector('#lobby .titlebar')?.getBoundingClientRect().bottom ?? 0) / zoom + 6;
      const below = cy - h - 8 < top, left = Math.min(Math.max(cx - w / 2, 6), Math.max(6, vw - w - 6));
      card.classList.toggle('below', below);
      card.style.setProperty('--ax', `${Math.round(cx - left)}px`);
      card.style.transform = `translate(${Math.round(left)}px, ${Math.round(below ? feet / zoom + 8 : cy - h)}px)`;
    };
    // 2.3: on touch screens the card itself opens the profile; with a mouse, a click on the player (onPick)
    card.classList.toggle('tap', touch);
    card.addEventListener('click', () => { if (card.dataset.user) void this.otherProfile(card.dataset.user); });
    const icons = (r: Row) => {
      const c = this.clanBadge(r.name) ? (r.me && this.save.clanSeen ? this.save.clanSeen.crest : this.clanCache.get(r.name.toLowerCase())?.crest) : '';
      const sideId = r.me && signedIn() ? sectorOf(this.save).side : this.sideCache.get(r.name.toLowerCase());
      return [c ? this.emblemOf(c) : '', sideId ? this.m.sector?.[sideId] ?? '' : ''].filter(Boolean);
    };
    const players: LobbyPlayer[] = [...rows].map(([k, r]) => ({ key: k, name: r.name, captain: r.me ? r.captain : this.dressedAs(r.name, r.captain), me: r.me, kit: r.kit ? this.m.kits?.[r.kit] ?? null : null,
      friend: r.friend, top: r.pos !== null && r.pos <= 3 ? r.pos : undefined, icons: icons(r),
      clanmate: !r.me && !!this.save.clanSeen && this.clanCache.get(r.name.toLowerCase())?.name === this.save.clanSeen.name }));
    const onPick = (k: string) => { const r = rows.get(k); if (r && !r.me) void this.otherProfile(r.name); };
    const init: LobbyInit = { manifest: this.m, players, kit: this.m.kits?.[this.save.kit] ?? null, moveKeys: this.save.settings.moveKeys, touch, onFocus, onPick };
    this.game.scene.start('Lobby', init);
  }

  /** Fix 1.12: the weekly pass in the main menu, the seven days at a glance (days 1, 4 and 7 stand out). */
  /** 2.0: the art of a pass reward — the IE3 capsule machine's own pieces (blue capsule = ×10 pull, gold coin, gold capsule =
   *  footballer) and, on day 7, the crest of the chosen team */
  private passArt(i: number, cls = '') {
    const r = PASS[i];
    const team = r.jugador?.team ? this.emblemOf(this.passTeam || this.save.favoriteTeam || '') : '';
    const src = team || (r.kind === 'fichas' ? this.cap('cap_azul_spin0') : r.kind === 'monedas' ? this.cap('coin_oro') : this.cap('cap_amarillo_spin0'));
    return src ? `<img class="wp2-art ${cls}${team ? ' crest' : ''}" src="${src}" alt="">` : `<span class="wp2-art ${cls}">${r.kind === 'monedas' ? '◉' : '★'}</span>`;
  }
  /** 2.0: everything a day gives, as chips (fichas, coins, the footballer) */
  private passItems(r: PassReward) {
    return `<span class="wp3-items">${r.jugador ? `<i class="wp3-it pl">★ ${esc(r.jugador.label)}</i>` : ''}${r.fichas ? `<i class="wp3-it tk">${tr('{x1}+{fichas} fichas', { x1: this.cap('cap_azul_spin0') ? `<img src="${this.cap('cap_azul_spin0')}" alt="">` : '', fichas: r.fichas })}</i>` : ''}${r.monedas ? `<i class="wp3-it cn">◉ +${r.monedas.toLocaleString(locale())}</i>` : ''}${r.eg ? `<i class="wp3-it eg"><img src="art/tienda/eg.webp" alt="">+${r.eg} EG</i>` : ''}</span>`;
  }
  /** 2.0: the odds of a footballer reward, as a bar of rarity colours with its legend */
  private passOdds(r: PassReward) {
    if (!r.jugador) return '';
    const parts = RARITY_ORDER.filter((x) => (r.jugador!.odds[x] ?? 0) > 0);
    return `<span class="wp3-odds" title="${parts.map((x) => `${RARITY_LABEL[x]} ${r.jugador!.odds[x]}%`).join(' · ')}"><span class="wp3-bar">${parts.map((x) => `<i style="flex:${r.jugador!.odds[x]};--rc:${RARITY_COLOR[x]}"></i>`).join('')}</span>
      <small>${parts.map((x) => `<b style="color:${RARITY_COLOR[x]}">${RARITY_LABEL[x].slice(0, 3)}</b> ${r.jugador!.odds[x]}%`).join(' · ')}</small></span>`;
  }
  private passCount(left: number) { return `${Math.floor(left / 3600000)} h ${String(Math.floor(left / 60000) % 60).padStart(2, '0')} min`; }

  private passWidget() {
    const now = serverNow(), st = passStatus(this.save, now), left = msToNextDay(now);
    const days = PASS.map((r, i) => {
      const state = i < st.index ? 'reclamado' : i === st.index ? (st.available ? 'disponible' : 'siguiente') : 'bloqueado';
      return `<div class="wp2-mini ${state}${i === PASS.length - 1 ? ' grand' : ''}" title="${tr('Día {x1}: {label}', { x1: i + 1, label: esc(r.label) })}"><small>${i + 1}</small>${this.passArt(i)}${state === 'reclamado' ? '<i class="wp2-ok">✔</i>' : ''}</div>`;
    }).join('<i class="wp2-link"></i>');
    return `<div class="wide-head"><h3>${tr('✦ Pase semanal')}</h3><small>${st.available ? tr('¡Tienes una recompensa lista!') : tr('Siguiente en {passCount}', { passCount: this.passCount(left) })}</small></div>
      <div class="wp2-strip" style="--p:${st.index / (PASS.length - 1)}">${days}</div>
      <div class="wp-foot"><span>${tr('Día {x1} de {PASSLength} · {x2}', { x1: st.index + 1, PASSLength: PASS.length, x2: esc(PASS[st.index].label) })}</span>${st.available ? '<button class="btn" id="wpclaim">Reclamar</button>' : '<button class="btn small" data-go="pass">Ver pase</button>'}</div>`;
  }

  /** Claims today's pass reward (team reward: the favourite team, or the one chosen on the pass screen). */
  private claimPassNow(after: () => void) {
    // Fix 1.23: a new day of the pass needs the server's clock (a different date on the device paid it again)
    if (!trustedClock()) { void syncServerTime(); sfx('error'); this.toast(tr('Necesitas conexión para reclamar el pase (hora del servidor).')); after(); return; }
    const res = claimPass(this.save, this.m.roster, serverNow(), Math.random, bannerPool(this.m.roster, 'equipo', this.passTeam || this.save.favoriteTeam || ''));
    if (!res) { sfx('error'); after(); return; }
    this.persist();
    sfx('legend');
    if (res.player) void this.capsuleShow([{ player: res.player, isNew: this.save.owned[String(res.player.id)]?.copies === 1, stars: this.save.owned[String(res.player.id)]?.stars ?? 0, refund: 0 }], tr('Pase semanal')).then(after);
    else { this.toast(`¡${res.reward.label}!`); after(); }
    if (res.bonus) this.toast(tr('Racha de {n} días: +{bonus} fichas', { n: res.streak, bonus: res.bonus }), 3500);
  }

  /** Online account box (profile screen). Without a configured service it only says so: nothing pretends to be online. */
  private accountPanel() {
    if (!onlineConfigured()) {
      return `<div class="panel"><h3>${tr('Cuenta online')}</h3><div class="note">${tr('El servicio online no está activado en esta versión. Tu progreso se guarda en este navegador (Ajustes » Exportar/Importar para llevarlo a otro). Con el servicio activo podrás entrar con Google, reservar tu nombre en todo el mundo, aparecer en el ranking global y guardar en la nube.')}</div></div>`;
    }
    if (!signedIn()) {
      return `<div class="panel account"><h3>${tr('Cuenta online')}</h3><div class="note">${tr('Estás jugando como invitado: tu progreso se guarda solo en este navegador. Entra con Google para reservar tu nombre en todo el mundo, aparecer en el ranking y guardar en la nube. Tu correo es privado: nunca aparece en el ranking.')}</div>
        <p><button class="btn google-btn" id="acgoogle"><span class="g-logo">G</span> ${tr('Continuar con Google')}</button></p>
        <p class="note"><a href="privacidad.html" target="_blank" rel="noopener">${tr('Privacidad y condiciones')}</a></p></div>`;
    }
    const cs = this.cloudState;
    return `<div class="panel account"><h3>${tr('Cuenta online')}</h3><div class="note">${tr('Conectado con Google{x1} (solo tú lo ves).', { x1: signedEmail() ? ` como ${esc(signedEmail())}` : '' })}</div>
      ${this.save.onlineName ? `<p>${tr('Nombre global: <b>{onlineName}</b> (permanente)', { onlineName: esc(this.save.onlineName) })}</p>` : `<p class="note">${tr('Reserva tu nombre global. Si «{profileName}» ya está ocupado, elige otro: tu progreso no se toca.', { profileName: esc(this.save.profile.name) })}</p>
        <div class="filters"><input id="acname" maxlength="${USERNAME_MAX}" value="${esc(this.save.profile.name)}"><span id="acnamecheck" class="pcheck"></span><button class="btn small" id="acreserve">${tr('Reservar nombre')}</button></div>`}
      <p class="note">${tr('Nube: {x1}', { x1: cs.status === 'ok' ? tr('sincronizado (versión {x1}{x2})', { x1: this.save.cloudVersion ?? 0, x2: cs.at ? `, ${new Date(cs.at).toLocaleTimeString(locale())}` : '' }) : cs.status === 'pendiente' ? tr('cambios pendientes de subir…') : cs.status === 'conflicto' ? `<b>${tr('conflicto')}</b>${tr(': otro dispositivo guardó una versión más nueva')}` : cs.status === 'error' ? `error (${esc(cs.msg)})` : tr('sin vincular todavía') })}</p>
      <p><button class="btn small" id="aclink">${tr('Revisar guardado en la nube')}</button> <button class="btn small blue" id="acout">${tr('Cerrar sesión')}</button> <button class="btn small" id="acdel">${tr('Eliminar cuenta y datos')}</button></p>
      <p class="note"><a href="privacidad.html" target="_blank" rel="noopener">${tr('Privacidad y condiciones')}</a></p></div>`;
  }

  private bindAccount(refresh: () => void) {
    const val = (id: string) => (document.getElementById(id) as HTMLInputElement | null)?.value.trim() ?? '';
    const fail = (e: Error) => this.toast(e.message, 4000);
    document.getElementById('acgoogle')?.addEventListener('click', () => { void signInWithGoogle(); });
    const nameInput = document.getElementById('acname') as HTMLInputElement | null;
    if (nameInput) this.liveNameCheck(nameInput, document.getElementById('acnamecheck')!);
    document.getElementById('acreserve')?.addEventListener('click', () => {
      const v = validateUsername(val('acname'));
      if (!v.ok) { this.toast(v.reason); return; }
      reserveUsername(v.name, String(this.save.profile.icon.id), this.save.crest)
        .then(async (n) => { this.save.onlineName = n; this.claimName(); storeSave(this.save); await this.linkCloud(); this.toast(tr('Nombre reservado. Tu progreso ya está en la nube.'), 3500); refresh(); })
        .catch((e: Error) => this.toast(/taken/.test(e.message) ? tr('Ese nombre ya está ocupado: prueba otro') : e.message, 3500));
    });
    document.getElementById('aclink')?.addEventListener('click', () => { void this.linkCloud(true).then(refresh); });
    document.getElementById('acout')?.addEventListener('click', () => {
      void this.pushCloud(true).finally(() => { signOut(); this.cloudLinked = false; this.cloudState = { status: 'nada', at: 0, msg: '' }; this.toast(tr('Sesión cerrada. Sigues jugando como invitado en este navegador.'), 3500); refresh(); });
    });
    const del = document.getElementById('acdel');
    del?.addEventListener('click', () => this.armed(del, () => {
      deleteAccount().then(() => { this.save.onlineName = undefined; this.save.cloudVersion = undefined; this.cloudLinked = false; this.persist(); this.toast(tr('Cuenta y datos online eliminados. Tu guardado local sigue aquí.'), 4500); refresh(); }).catch(fail);
    }));
  }

  private eventKey = '';
  private eventTimer = 0;
  /** arena and rank of the run being played, for bug reports */
  private runInfo: { map: string; difficulty: string } | null = null;

  // ---- «Reiniciar progreso»: start again as a new player, keeping the Google account and the global name
  private resetProgressModal() {
    if (document.querySelector('.reset-modal')) return;
    const online = onlineConfigured() && signedIn() && !!this.save.onlineName;
    const word = online ? this.save.onlineName! : tr('REINICIAR');
    const r = resetSummary(this.save);
    const box = document.createElement('div');
    box.className = 'tut-modal reset-modal';
    box.innerHTML = `<div class="panel" style="max-width:640px"><h2>${tr('Reiniciar progreso')}</h2>
      <p>${tr('Vuelves a empezar como un jugador nuevo: intro, equipo favorito, tus 5 primeros fichajes y tutorial.')}</p>
      <h4>${tr('Se borra')}</h4><ul class="reset-list">
        <li>${tr('Colección: {players} futbolistas, {duplicates} duplicados, {ascended} ascendidos (Mítico/Héroe)', { players: r.players, duplicates: r.duplicates, ascended: r.ascended })}</li>
        <li>${tr('{coins} monedas y {tokens} fichas', { coins: r.coins, tokens: r.tokens })}</li>
        <li>${tr('Mejoras permanentes ({upgrades} niveles), {gear} objetos de equipo, técnicas compradas y maestría', { upgrades: r.upgrades, gear: r.gear })}</li>
        <li>${tr('Equipaciones y escudos desbloqueados ({kits} equipaciones) y recompensas de equipo', { kits: r.kits })}</li>
        <li>${tr('Misiones ({missionsClaimed} cobradas) y tienda del día', { missionsClaimed: r.missionsClaimed })}</li>
        <li>${tr('Estadísticas ({runs} partidas, {wins} victorias), {bests} récords, salón de la fama ({hall}) y arenas superadas', { runs: r.runs, wins: r.wins, bests: r.bests, hall: r.hall })}</li>
        <li>${tr('Equipo favorito, Mi Equipo, capitán y onboarding')}</li>
        ${online ? `<li>${tr('Tus marcas del ranking mundial (las de los demás no se tocan)')}</li>` : ''}
      </ul>
      <h4>${tr('Se conserva')}</h4><ul class="reset-list keep">
        ${online ? `<li>${tr('Tu cuenta de Google y tu nombre global <b>{word}</b> (sigue siendo tuyo)', { word: esc(word) })}</li>` : `<li>${tr('Nada de cuenta online (juegas como invitado): el nombre lo eliges otra vez, con el actual como sugerencia')}</li>`}
        <li>${tr('Ajustes de sonido, gráficos y controles')}</li>
      </ul>
      <p class="note">${tr('Antes de borrar se guarda una copia{x1} en este navegador, por si hubiera que recuperarla. {x2}', { x1: online ? tr(' en el servidor y otra') : '', x2: online ? tr('Los demás dispositivos con tu cuenta también empezarán de cero al conectarse: su copia antigua no puede sobrescribir la nueva.') : '' })}</p>
      <div class="filters"><input id="rs-word" autocomplete="off" spellcheck="false" placeholder="${tr('Escribe {word} para confirmar', { word: esc(word) })}"></div>
      <div class="tut-nav"><button class="btn small blue" id="rs-no">${tr('Cancelar')}</button><span class="spacer"></span><button class="btn" id="rs-ok" disabled>${tr('Reiniciar mi progreso')}</button></div></div>`;
    document.body.appendChild(box);
    const input = box.querySelector('#rs-word') as HTMLInputElement, ok = box.querySelector('#rs-ok') as HTMLButtonElement;
    input.addEventListener('input', () => { ok.disabled = input.value.trim() !== word; });
    box.querySelector('#rs-no')!.addEventListener('click', () => box.remove());
    ok.addEventListener('click', () => {
      ok.disabled = true;
      this.resetProgress(online).then(() => box.remove()).catch((e: Error) => { ok.disabled = false; this.toast(tr('No se pudo reiniciar: {message}', { message: e.message }), 5000); });
    });
  }

  /** Backup first, then the server (online) or this browser only (guest); nothing local changes if the server says no. */
  private async resetProgress(online: boolean) {
    window.clearTimeout(this.cloudTimer); // a pending upload of the old progress must not go out
    const fresh = freshProgress(this.save);
    if (online) {
      const r = await resetMyProgress(fresh);
      fresh.progressEpoch = r.epoch;
      fresh.cloudVersion = r.version;
    }
    backup('local', this.save);
    this.replaceSave(fresh);
    this.cloudLinked = online;
    this.cloudState = online ? { status: 'ok', at: Date.now(), msg: '' } : { status: 'nada', at: 0, msg: '' };
    this.toast(tr('Progreso reiniciado. ¡Bienvenido de nuevo, entrenador!'), 4000);
    void this.intro().then(() => this.afterIntro());
  }

  /** Swaps the whole save in place (other parts of the game hold this object) and stores it. */
  private replaceSave(next: SaveData) {
    for (const k of Object.keys(this.save)) delete (this.save as unknown as Record<string, unknown>)[k];
    Object.assign(this.save, next);
    this.captainId = this.save.captainId;
    setPreviewKit(this.m.kits?.[this.save.kit] ?? null);
    setLang(resolveLang(this.save.settings.lang)); // 2.3
    this.applyAudio();
    storeSave(this.save);
  }

  /** Another device reset the progress: this one drops its stale copy (kept as backup) and starts again too. */
  private reloadAfterReset(cloud: CloudSave) {
    this.adoptCloud(cloud, true, tr('Tu progreso se reinició desde otro dispositivo: empiezas de nuevo (la copia anterior queda como respaldo).'));
    if (!document.getElementById('hud')) this.afterIntro();
  }

  // ---- cloud save: link on sign-in, debounced push after every save, conflicts never overwrite silently
  private cloudState: { status: 'nada' | 'ok' | 'pendiente' | 'conflicto' | 'error'; at: number; msg: string } = { status: 'nada', at: 0, msg: '' };
  private cloudTimer = 0;
  private cloudLinked = false;

  /**
   * First sign-in on this device (or «Revisar guardado»): compare the local and the cloud copies and let the player choose.
   * Whatever is replaced is kept as a recoverable backup in this browser first.
   */
  private async linkCloud(ask = false) {
    if (!onlineConfigured() || !signedIn() || !this.save.onlineName) return; // no cloud copy before the name exists
    try {
      const cloud = await getCloudSave();
      if (cloud && epochOf(cloud.data) > epochOf(this.save)) { this.reloadAfterReset(cloud); return; }
      const local = summarize(this.save), remote = cloud ? summarize(cloud.data as SaveData) : null;
      const plan = linkPlan(local, remote);
      if (plan === 'subir-local' || (plan === 'nada' && !cloud)) { this.cloudLinked = true; this.save.cloudVersion = 0; await this.pushCloud(true); return; }
      if (plan === 'bajar-nube' && cloud) { this.adoptCloud(cloud); return; }
      if (cloud && this.save.cloudVersion !== cloud.version && isOwnUpload(this.save, cloud)) { // 3.62: our own last upload
        this.cloudLinked = true; this.save.cloudVersion = cloud.version; await this.pushCloud(true); return;
      }
      if (cloud && (ask || this.save.cloudVersion !== cloud.version)) {
        const choice = await this.chooseSave(local, remote!, cloud.updated_at);
        if (choice === 'nube') this.adoptCloud(cloud);
        else if (choice === 'local') { backup('nube', cloud.data); this.cloudLinked = true; this.save.cloudVersion = cloud.version; await this.pushCloud(true); }
        return;
      }
      this.cloudLinked = true;
      this.cloudState = { status: 'ok', at: Date.now(), msg: '' };
    } catch (e) { this.cloudState = { status: 'error', at: Date.now(), msg: (e as Error).message }; }
  }

  /** `hadLocal`: this browser had progress of its own (kept as a backup); false on a fresh device. */
  private adoptCloud(cloud: CloudSave, hadLocal = true, note = '') {
    if (hadLocal) backup('local', this.save);
    const next = importSave(JSON.stringify(cloud.data));
    const name = this.save.onlineName ?? next.onlineName; // the account's name, whatever the copy says
    for (const k of Object.keys(this.save)) delete (this.save as unknown as Record<string, unknown>)[k];
    Object.assign(this.save, next, { cloudVersion: cloud.version, onlineName: name });
    setLang(resolveLang(this.save.settings.lang)); // 2.3
    remapIds(this.save, this.m.idAliases);
    remapTechSlots(this.save, this.m.techRemaps);
    migrateHeroes131(this.save, this.m.roster);
    migrateChampions18(this.save, this.m.roster);
    restoreHeroStars188(this.save, this.m.roster); // 1.88
    resetStars185(this.save, this.m.roster); // 1.85
    compensateDrakul153(this.save);
    creatorGiftINA483(this.save); // 2.3
    giveAwakenGift(this.save); // 2.8
    giveSupportGift(this.save); // (author) the celebration of the support
    this.jadenNotice(compensateJaden202(this.save, this.byId.get(JADEN_ID)) + compensateJaden3(this.save, this.byId.get(JADEN_ID))); // 2.02, 2.3
    if (this.save.auras) sanitizeAuras(this.save, this.byId); // v1.5
    this.trimAllTraining(this.save, this.m.roster);
    this.captainId = this.save.captainId;
    this.cloudLinked = true;
    this.cloudState = { status: 'ok', at: Date.now(), msg: '' };
    this.claimName();
    storeSave(this.save);
    this.toast(note || (hadLocal ? tr('Progreso de la nube cargado (tu copia local anterior se guardó como respaldo).') : tr('Progreso recuperado de la nube.')), 4500);
  }

  private chooseSave(local: SaveSummary, cloud: SaveSummary, at: string): Promise<'local' | 'nube' | 'cancelar'> {
    return new Promise((resolve) => {
      const row = (t: string, s: SaveSummary, best: boolean) => `<div class="save-pick${best ? ' best' : ''}"><b>${t}</b><span>${esc(s.name)}</span>
        <small>${tr('{players} futbolistas · {heroes} héroes · {wins} victorias · {runs} partidas · {coins} monedas · {tokens} fichas', { players: s.players, heroes: s.heroes, wins: s.wins, runs: s.runs, coins: s.coins, tokens: s.tokens })}</small></div>`;
      const box = document.createElement('div');
      box.className = 'tut-modal';
      box.innerHTML = `<div class="panel" style="max-width:620px"><h2>${tr('¿Qué progreso quieres usar?')}</h2>
        <p class="note">${tr('Hay un guardado en la nube ({x1}) distinto del de este navegador. El que no elijas se guarda como respaldo aquí; nada se pierde.', { x1: new Date(at).toLocaleString(locale()) })}</p>
        ${row(tr('Este navegador'), local, progressOf(local) >= progressOf(cloud))}${row('Nube', cloud, progressOf(cloud) > progressOf(local))}
        <div class="tut-nav"><button class="btn small blue" data-c="cancelar">${tr('Ahora no')}</button><span class="spacer"></span><button class="btn" data-c="local">${tr('Usar este navegador')}</button><button class="btn" data-c="nube">${tr('Usar la nube')}</button></div></div>`;
      document.body.appendChild(box);
      box.querySelectorAll<HTMLElement>('[data-c]').forEach((b) => b.addEventListener('click', () => { box.remove(); resolve(b.dataset.c as 'local' | 'nube' | 'cancelar'); }));
    });
  }

  private cloudBusy = false;
  private cloudAgain = false;
  /** Uploads the save on top of the version it was based on. A newer copy elsewhere stops it: conflict, not overwrite. */
  private async pushCloud(now = false) {
    if (!onlineConfigured() || !signedIn() || !this.cloudLinked) return;
    window.clearTimeout(this.cloudTimer);
    const go = async () => {
      // Fix 1.32: never two uploads at once (they queued on the same row and wedged the database); what changes during
      // an upload goes in the next one
      if (this.cloudBusy) { this.cloudAgain = true; return; }
      this.cloudBusy = true;
      try {
        markPush(this.save); storeSave(this.save); // 3.62: noted before sending, in case the answer never arrives
        const v = await putCloudSave(this.save, this.save.cloudVersion ?? 0);
        this.save.cloudVersion = v;
        storeSave(this.save);
        this.cloudState = { status: 'ok', at: Date.now(), msg: '' };
      } catch (e) {
        const m = (e as Error).message;
        if (/progress_reset/.test(m)) { const cloud = await getCloudSave(); if (cloud) this.reloadAfterReset(cloud); }
        else if (/version_conflict/.test(m) && await getCloudSave().then((c) => !!c && isOwnUpload(this.save, c) && (this.save.cloudVersion = c.version, true)).catch(() => false)) this.cloudAgain = true; // 3.62: our own upload, answered too late
        else if (/version_conflict/.test(m)) { this.cloudState = { status: 'conflicto', at: Date.now(), msg: m }; this.cloudLinked = false; this.toast(tr('Otro dispositivo guardó un progreso más nuevo. Revisa Perfil » Vincular.'), 5000); }
        else if (/too_fast/.test(m)) this.cloudTimer = window.setTimeout(() => void go(), 3000);
        else { this.cloudState = { status: 'error', at: Date.now(), msg: m }; this.cloudTimer = window.setTimeout(() => void go(), 30000); } // retry calmly
      } finally {
        this.cloudBusy = false;
        if (this.cloudAgain) { this.cloudAgain = false; this.cloudTimer = window.setTimeout(() => void go(), 2500); }
      }
    };
    if (now) await go();
    else { this.cloudState = { ...this.cloudState, status: 'pendiente' }; this.cloudTimer = window.setTimeout(() => void go(), 5000); }
  }

  // ------------------------------------------------------------- news board (Fix 1.32)
  private newsSel = '';
  /** 3.0 (author: «haz un filtro en el buzón por tipo de noticia»): the kind the list shows, or all of them / the unread */
  private newsFilter: NewsKind | 'todas' | 'sinleer' = 'todas';
  /** Noticias: every news item on the left (tag, pinned, date, unread dot), the chosen one in full on the right. */
  devlog(sel?: string) {
    setMusicContext('menu');
    const items = allNews(onlineConfigured(), serverNow());
    // first visit to the board: the old updates count as read, only the news of this version shows as new; (author: «solo
    // que salga de la ultima») the author's news older than a week too
    const weekAgo = new Date(+serverNow() - 7 * 864e5).toISOString().slice(0, 10);
    if (!this.save.newsRead) this.save.newsRead = items.filter((n) => n.version ? n.version !== PUBLIC_VERSION : n.date < weekAgo).map((n) => n.id);
    this.save.devlogSeen = newsKey();
    const read = new Set(this.save.newsRead);
    const shown = items.filter((n) => this.newsFilter === 'todas' || (this.newsFilter === 'sinleer' ? !read.has(n.id) || n.id === (sel ?? this.newsSel) : n.kind === this.newsFilter));
    const cur = items.find((n) => n.id === (sel ?? this.newsSel) && shown.includes(n)) ?? shown[0] ?? items[0];
    this.newsSel = cur?.id ?? '';
    if (cur && !this.save.newsRead.includes(cur.id)) this.save.newsRead = [...this.save.newsRead, cur.id].slice(-200);
    this.persist();
    const listTop = this.root.querySelector('.nb-list')?.scrollTop ?? 0;
    const kinds: (NewsKind | 'todas' | 'sinleer')[] = ['todas', 'sinleer', 'actualizacion', 'novedad', 'evento', 'fix', 'aviso'];
    const count = (k: typeof kinds[number]) => k === 'todas' ? items.length : k === 'sinleer' ? items.filter((n) => !read.has(n.id)).length : items.filter((n) => n.kind === k).length;
    const filter = `<div class="nb-filter" role="tablist">${kinds.filter((k) => k === 'todas' || k === 'sinleer' || count(k)).map((k) => `<button class="nb-f k-${k}${this.newsFilter === k ? ' on' : ''}" data-nf="${k}">${k === 'todas' ? tr('Todas') : k === 'sinleer' ? tr('Sin leer') : NEWS_KIND_LABEL[k]}<small>${count(k)}</small></button>`).join('')}</div>`;
    const list = shown.length ? shown.map((n) => `<button class="nb-item k-${n.kind}${n.id === cur?.id ? ' on' : ''}" data-news="${esc(n.id)}">
        <span class="nb-ic">${this.newsLogo(n)}</span><span class="nb-txt"><span class="nb-meta"><em class="nb-tag">${NEWS_KIND_LABEL[n.kind]}</em>${n.pinned ? '<i class="nb-pin">📌</i>' : ''}<small>${esc(newsRelDate(n.date))}</small>${this.save.newsRead!.includes(n.id) ? '' : `<i class="nb-dot" title="${tr('Sin leer')}"></i>`}</span>
        <b>${esc(n.title)}</b><small class="nb-sum">${esc(n.summary)}</small></span></button>`).join('') : `<p class="note nb-empty">${tr('Nada por aquí: estás al día.')}</p>`;
    this.show(`<div class="screen news-board">${this.titlebar(tr('Noticias'), tr('Menú'))}
      <div class="nb-mast"><svg class="nb-mast-bolt" viewBox="0 0 60 100"><polygon points="38,0 6,56 26,56 16,100 56,38 34,38"/></svg><div><b>${tr('LA GACETA {x1}', { x1: '<span>INAZURVIVORS</span>' })}</b>
        <small>${tr('Noticias, avisos y todas las actualizaciones · {VERSION_LABEL}', { VERSION_LABEL: esc(VERSION_LABEL) })}</small></div><span class="nb-mast-n">${items.filter((x) => !this.save.newsRead!.includes(x.id)).length || '✔'}<small>${items.some((x) => !this.save.newsRead!.includes(x.id)) ? tr('sin leer') : tr('al día')}</small></span></div>
      ${filter}<div class="nb"><aside class="nb-list">${list}</aside><article class="nb-detail" id="nbdetail">${cur?.id === 'version-2-0-espiritus' ? `<p class="nb-replay"><button class="btn big" id="newsl2">${tr('▶ Ver la presentación de la 2.0')}</button></p>` : ''}${cur?.id === 'llega-3-0' || cur?.id === 'version-3.0' ? `<p class="nb-replay"><button class="btn big al-btn" id="newsl30">${tr('▶ Ver la presentación de la 3.0')}</button></p>` : ''}${cur ? this.newsDetail(cur) : ''}</article></div></div>`);
    const listEl = this.root.querySelector('.nb-list');
    if (listEl) listEl.scrollTop = listTop; // choosing an item keeps the list where it was
    this.on('[data-back]', 'click', () => this.mainMenu());
    this.on('[data-news]', 'click', (_e, el) => { this.devlog(el.dataset.news); document.getElementById('nbdetail')?.scrollTo(0, 0); if (window.innerWidth < 760) document.getElementById('nbdetail')?.scrollIntoView({ behavior: 'smooth' }); });
    document.getElementById('newsplay')?.addEventListener('click', () => { this.mainMenu(); (this.root.querySelector('[data-go="play"]') as HTMLElement | null)?.click(); });
    document.getElementById('newsbug')?.addEventListener('click', () => this.bugReportModal());
    document.getElementById('newsl2')?.addEventListener('click', () => this.launch20('2.0')); // (author) the 2.0 intro, again
    document.getElementById('newsl30')?.addEventListener('click', () => this.launch30()); // 3.0: its teaser, or the launch once out
    this.on('[data-nf]', 'click', (_e, el) => { this.newsFilter = el.dataset.nf as typeof this.newsFilter; sfx('click'); this.devlog(); });
  }

  /** 3.2: the newest news item marked `announce`, if this save has not been shown it yet. 3.3 (author: «solo la 3.3»):
   *  only the newest one: older announcements no longer queue up behind it for a new profile */
  private newsToAnnounce(): NewsItem | null {
    const seen = new Set(this.save.newsAnnounced ?? []);
    const n = allNews(onlineConfigured(), serverNow()).find((x) => x.announce);
    return n && !seen.has(n.id) ? n : null;
  }
  /**
   * 3.2 (author: «cambia la forma de enseñar y anunciar noticias, cúrratelo»): the announcement over the menu, a special
   * edition of La Gaceta: the paper spins in like in the films, «¡ÚLTIMA HORA!» is stamped on it, its footballers step
   * forward one by one and the sections of the news show what it brings. «Leer la noticia» opens it in Noticias.
   */
  private newsAnnounce(n: NewsItem, version?: string) {
    if (document.querySelector('.na-layer')) return;
    this.save.newsAnnounced = [...(this.save.newsAnnounced ?? []), n.id].slice(-50);
    this.persist();
    const C: Record<string, string> = { actualizacion: '#2fbf62', fix: '#ff9a2a', novedad: '#3a7bff', aviso: '#e8484e', evento: '#b36bff' };
    const ac = n.accent ?? C[n.kind] ?? '#3a7bff';
    const art = (n.art ?? []).filter((id) => this.byId.has(id)).slice(0, 5);
    const rel = PUBLIC_RELEASES.find((r) => n.id === `version-${r.version}`); // a version's own news: what it brings, one by one
    const parts = rel ? rel.features.filter((x) => !x.online || onlineConfigured()).slice(0, 4).map((x) => ({ h: x.title, icon: x.icon }))
      : n.blocks.filter((b): b is { h: string; icon?: string } => 'h' in b).slice(0, 4);
    const long = new Date(`${n.date}T12:00:00`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const box = document.createElement('div');
    box.className = 'na-layer';
    box.style.setProperty('--ac', ac);
    box.innerHTML = `<i class="na-rays"></i>${Array.from({ length: 18 }, (_, i) => `<i class="na-flake" style="--x:${(i * 53) % 100}%;--d:${(i * 0.37) % 4}s;--s:${0.6 + ((i * 7) % 5) / 6}"></i>`).join('')}
      <div class="na-paper" role="dialog" aria-label="${esc(n.title)}">
        <header class="na-mast"><svg viewBox="0 0 60 100" aria-hidden="true"><polygon points="38,0 6,56 26,56 16,100 56,38 34,38"/></svg>
          <div><b>${tr('LA GACETA {x1}', { x1: '<span>INAZURVIVORS</span>' })}</b><small>${esc(long)} · ${esc(VERSION_LABEL)}</small></div><em class="na-ed">${tr('EDICIÓN ESPECIAL')}</em></header>${version ? `<span class="na-ver"><small>${tr('NUEVA VERSIÓN')}</small><b>${esc(version)}</b></span>` : ''}
        <span class="na-stamp">${tr('¡ÚLTIMA HORA!')}</span>
        ${n.banner ? `<figure class="na-banner"><img src="${esc(n.banner)}" alt=""></figure>` : ''}
        <h2 class="na-head">${esc(n.title)}</h2>
        <p class="na-deck">${newsText(n.summary)}</p>
        ${art.length ? (() => { const fig = (id: number, i: number) => { const p = this.byId.get(id)!; return `<figure class="na-fig${i === 0 ? ' hero' : ''}" style="--i:${i};--rc:${RARITY_COLOR[p.rarity]}"><span class="na-mug">${this.mug(id, i === 0 ? 112 : 64)}</span><figcaption>${esc(p.nickname ?? p.name)}</figcaption></figure>`; };
          return `<div class="na-art${art.length > 1 ? '' : ' solo'}">${fig(art[0], 0)}${art.length > 1 ? `<div class="na-crew">${art.slice(1).map((id, i) => fig(id, i + 1)).join('')}</div>` : ''}</div>`; })() : ''}
        ${parts.length ? `<div class="na-parts"><small>${tr('En esta edición')}</small>${parts.map((b, i) => `<span class="na-part" style="--i:${i}">${b.icon ? `<i>${esc(b.icon)}</i>` : ''}${newsText(b.h)}</span>`).join('')}</div>` : ''}
        <div class="na-actions"><button class="btn big" id="naread">${tr('Leer la noticia completa ▶')}</button><button class="btn blue" id="nalater">${tr('Más tarde')}</button></div>
      </div>`;
    this.root.appendChild(box);
    sfx('reveal');
    window.setTimeout(() => { if (box.isConnected) sfx('legend'); }, 950); // the stamp
    const close = (then?: () => void) => { box.classList.add('out'); window.setTimeout(() => { box.remove(); then?.(); }, 260); };
    box.querySelector('#naread')!.addEventListener('click', () => { sfx('click'); close(() => this.devlog(n.id)); });
    box.querySelector('#nalater')!.addEventListener('click', () => { sfx('whoosh'); close(); });
  }

  /**
   * v1.4: the logo of a news item, an original crest per kind: updates carry the InaZurvivors bolt and their version,
   * news a newspaper, notices an exclamation mark and events a star.
   */
  private newsLogo(n: NewsItem) {
    const C: Record<string, [string, string]> = { actualizacion: ['#2fbf62', '#0a4a22'], fix: ['#ff9a2a', '#6a2a00'], novedad: ['#3a7bff', '#0a2a6a'], aviso: ['#e8484e', '#5a0a10'], evento: ['#b36bff', '#3a0a6a'] };
    const [c1, c2] = C[n.kind] ?? C.novedad;
    const inner = n.kind === 'fix' ? '<path d="M39 14a9 9 0 0 0-11 11L16 37a4 4 0 0 0 6 6l12-12a9 9 0 0 0 11-11l-6 6-5-1-1-5z" fill="#fff" stroke="#5a2a00" stroke-width="1.5"/>'
      : n.kind === 'actualizacion' ? '<polygon points="29,8 15,33 24,33 19,52 37,26 28,26" fill="#ffe24a" stroke="#5a3a00" stroke-width="1.5"/>'
      : n.kind === 'aviso' ? '<rect x="27" y="12" width="6" height="24" rx="3" fill="#fff"/><circle cx="30" cy="44" r="4" fill="#fff"/>'
      : n.kind === 'evento' ? '<path d="m30 12 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffe24a" stroke="#5a3a00" stroke-width="1.5"/>'
      : '<rect x="16" y="15" width="28" height="30" rx="2" fill="#fff"/><rect x="20" y="19" width="20" height="6" fill="#0a2a6a"/><rect x="20" y="29" width="20" height="2.5" fill="#7f95b5"/><rect x="20" y="34" width="20" height="2.5" fill="#7f95b5"/><rect x="20" y="39" width="13" height="2.5" fill="#7f95b5"/>';
    const ver = n.version ? `<text x="30" y="66" text-anchor="middle" font-size="10" fill="#fff" stroke="#000" stroke-width="2.5" paint-order="stroke" font-family="'Press Start 2P', monospace">${esc(n.version)}</text>` : '';
    return `<svg class="nb-logo" viewBox="0 0 60 ${n.version ? 70 : 60}" aria-hidden="true"><defs><linearGradient id="nbg-${n.kind}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
      <path d="M30 2 54 10v18c0 14-10 24-24 30C16 52 6 42 6 28V10z" fill="url(#nbg-${n.kind})" stroke="#fff" stroke-width="2.5"/><path d="M30 7 49 13v15c0 11-8 19-19 24" fill="none" stroke="#ffffff55" stroke-width="2"/>${inner}${ver}</svg>`;
  }

  private newsDetail(n: NewsItem) {
    const body = n.blocks.map((b) => {
      if ('h' in b) return `<h3 class="nb-h">${b.icon ? `<span>${esc(b.icon)}</span>` : ''}${newsText(b.h)}</h3>`;
      if ('p' in b) return `<p>${newsText(b.p)}</p>`;
      if ('list' in b) return `<ul class="nb-ul">${b.list.map((x) => `<li>${newsText(x)}</li>`).join('')}</ul>`;
      if ('callout' in b) return `<div class="nb-box ${b.callout}"><em>${b.callout === 'aviso' ? tr('AVISO') : b.callout === 'nuevo' ? tr('NUEVO') : tr('INFO')}</em><p>${newsText(b.text)}</p></div>`;
      if ('link' in b) return `<p class="nb-link"><a class="btn big" href="${esc(b.link)}" target="_blank" rel="noopener noreferrer">${esc(b.label)}</a></p>`;
      if ('video' in b) return `<div class="nb-video"><video controls playsinline preload="metadata" src="${esc(b.video)}"${b.poster ? ` poster="${esc(b.poster)}"` : ''}></video></div>`;
      return '<hr class="nb-hr">';
    }).join('');
    const long = new Date(`${n.date}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' });
    // 3.42 (author): the version's banner over the article, like the official game notices
    return `${n.banner ? `<figure class="nb-banner"><img src="${esc(n.banner)}" alt="" loading="lazy"></figure>` : ''}<header class="nb-hero k-${n.kind}"><span class="nb-ic big">${this.newsLogo(n)}</span><div>
        <div class="nb-meta"><em class="nb-tag">${NEWS_KIND_LABEL[n.kind]}</em>${n.pinned ? '<i class="nb-pin">📌 Fijada</i>' : ''}<small>${esc(long)}</small>${n.version ? `<small>· v${esc(n.version)}</small>` : ''}</div>
        <h2>${esc(n.title)}</h2><p>${esc(n.summary)}</p></div></header>
      <div class="nb-body">${body}</div>
      <footer class="nb-foot"><button class="btn" id="newsplay">${tr('▶ Jugar')}</button><button class="btn blue" id="newsbug">${tr('Reportar un bug')}</button>${this.tiktokLink(tr('Vídeos del desarrollo'))}${this.xLink('@inazurvivors')}</footer>`;
  }

  /** the game's account on X, dressed like the TikTok link */
  private xLink(label = '') {
    return `<a class="tiktok xlink${label ? ' wide' : ''}" href="${X_URL}" target="_blank" rel="noopener noreferrer" title="${tr('Síguenos en X')}" aria-label="${tr('Síguenos en X (se abre en una pestaña nueva)')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${X_PATH}"/></svg>${label ? `<span>${esc(label)}</span>` : ''}</a>`;
  }

  private tiktokLink(label = '') {
    return `<a class="tiktok${label ? ' wide' : ''}" href="${TIKTOK_URL}" target="_blank" rel="noopener noreferrer" title="${tr('Síguenos en TikTok')}" aria-label="${tr('Síguenos en TikTok')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="tk-a" d="${TIKTOK_PATH}"/><path class="tk-b" d="${TIKTOK_PATH}"/><path d="${TIKTOK_PATH}"/></svg>${label ? `<span>${esc(label)}</span>` : ''}</a>`;
  }

  // ------------------------------------------------------------- bug reports
  /** Report form. Works over the pause menu too: the keyboard goes to the form while it is open. */
  private bugReportModal() {
    if (document.querySelector('.bug-modal')) return;
    const kb = this.game.input.keyboard;
    const hadCapture = kb?.preventDefault ?? false;
    if (kb) kb.preventDefault = false;
    const box = document.createElement('div');
    box.className = 'tut-modal bug-modal';
    document.body.appendChild(box);
    const close = () => { box.remove(); if (kb) kb.preventDefault = hadCapture; };
    const inRun = !!document.getElementById('hud');
    if (!onlineConfigured() || !signedIn()) {
      box.innerHTML = `<div class="panel bug-card"><h2>${tr('Reportar un bug')}</h2>
        <p class="note">${onlineConfigured() ? tr('Para enviar un reporte necesitas entrar con Google: así evitamos el spam y puedes seguir el estado de tus reportes.') : tr('El envío de reportes no está disponible en esta versión.')}${inRun && onlineConfigured() ? tr(' Termina la partida y entra desde Perfil.') : ''}</p>
        <div class="tut-nav"><button class="btn small blue" id="bgclose">${tr('Cerrar')}</button><span class="spacer"></span>${onlineConfigured() && !inRun ? `<button class="btn google-btn" id="bggoogle"><span class="g-logo">G</span> ${tr('Continuar con Google')}</button>` : ''}</div></div>`;
      box.querySelector('#bgclose')!.addEventListener('click', close);
      box.querySelector('#bggoogle')?.addEventListener('click', () => { void signInWithGoogle(); });
      return;
    }
    const clientId = crypto.randomUUID(); // one form, one report, however many times the button is pressed
    let shot: Blob | null = null, uploadedPath: string | null = null, shotUrlLocal = '';
    box.innerHTML = `<div class="panel bug-card"><h2>${tr('Reportar un bug')}</h2>
      <div class="bug-grid">
        <label>${tr('Categoría')}<select id="bgcat"><option value="">${tr('Elige…')}</option>${CATEGORIES.map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
        <label>${tr('Gravedad')}<select id="bgsev"><option value="">${tr('Elige…')}</option>${SEVERITIES.map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
      </div>
      <label>${tr('Título')}<input id="bgtitle" maxlength="120" autocomplete="off" placeholder="${tr('Resume el problema en una frase')}"></label>
      <label>${tr('¿Qué ha ocurrido?')}<textarea id="bgdesc" maxlength="4000" rows="4" placeholder="${tr('Qué esperabas y qué ha pasado')}"></textarea></label>
      <label>${tr('Pasos para reproducirlo (opcional)')}<textarea id="bgsteps" maxlength="4000" rows="2" placeholder="1. … 2. …"></textarea></label>
      <div class="bug-shot"><button class="btn small blue" id="bgfile">${tr('Adjuntar captura')}</button>${inRun ? `<button class="btn small blue" id="bgsnap">${tr('Usar la pantalla de la partida')}</button>` : ''}
        <input id="bgfileinput" type="file" accept="${SHOT_TYPES.join(',')}" hidden><span id="bgshotinfo" class="note">${tr('PNG, JPG o WebP. Se reduce a 2 MB como máximo.')}</span></div>
      <details class="bug-tech"><summary>${tr('Qué información técnica se envía')}</summary><ul>${TECH_FIELDS.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <p class="note">${tr('Nunca se envían tu correo, tu sesión ni tu partida guardada. Solo tú y el administrador podéis ver el reporte y su captura.')} <a href="privacidad.html" target="_blank" rel="noopener">${tr('Privacidad')}</a></p></details>
      <div id="bgerr" class="bug-err" role="alert"></div>
      <div class="tut-nav"><button class="btn small blue" id="bgclose">${tr('Cerrar')}</button><button class="btn small blue" id="bgmine">${tr('Mis reportes')}</button><button class="btn small blue" id="bgidea">${tr('💡 Recomendar algo')}</button><span class="spacer"></span><button class="btn" id="bgsend">${tr('Enviar reporte')}</button></div></div>`;
    const $ = <T extends HTMLElement>(id: string) => box.querySelector(`#${id}`) as T;
    const err = (t: string) => { $('bgerr').textContent = t; };
    $('bgidea')?.addEventListener('click', () => { close(); this.suggestionModal(); }); // 1.88
    const setShot = async (src: Blob | HTMLImageElement) => {
      try {
        shot = await shrinkShot(src);
        uploadedPath = null;
        if (shotUrlLocal) URL.revokeObjectURL(shotUrlLocal);
        shotUrlLocal = URL.createObjectURL(shot);
        $('bgshotinfo').innerHTML = `<img class="bug-thumb" src="${shotUrlLocal}" alt="${tr('Captura adjunta')}"> ${Math.ceil(shot.size / 1024)} KB`;
      } catch (e) { shot = null; err((e as Error).message); }
    };
    $('bgclose').addEventListener('click', close);
    $('bgmine').addEventListener('click', () => { close(); this.myBugsModal(); });
    const input = $<HTMLInputElement>('bgfileinput');
    $('bgfile').addEventListener('click', () => input.click());
    input.addEventListener('change', () => {
      const f = input.files?.[0];
      if (!f) return;
      const bad = validateShot(f);
      if (bad) { err(bad); return; }
      err('');
      void setShot(f);
    });
    box.querySelector('#bgsnap')?.addEventListener('click', () => {
      this.game.renderer.snapshot((img) => { void setShot(img as HTMLImageElement); });
    });
    $('bgsend').addEventListener('click', async () => {
      const val = (id: string) => $<HTMLInputElement>(id).value;
      const form = { category: val('bgcat'), severity: val('bgsev'), title: val('bgtitle'), description: val('bgdesc'), steps: val('bgsteps') };
      const bad = validateBug(form);
      if (bad) { err(bad); return; }
      const btn = $<HTMLButtonElement>('bgsend');
      btn.disabled = true; btn.textContent = 'Enviando…'; err('');
      try {
        if (shot && !uploadedPath) {
          const path = `${accountId()}/${clientId}.${shot.type === 'image/webp' ? 'webp' : 'jpg'}`;
          await uploadShot(path, shot);
          uploadedPath = path;
        }
        const run = inRun && this.runInfo ? { ...this.runInfo, runTimeSec: this.arena()?.elapsedSec ?? 0 } : null;
        const meta = buildMeta(PUBLIC_VERSION, BUILD, navigator.userAgent, { w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio || 1 }, run);
        let lastErr: string | null = null;
        try { lastErr = localStorage.getItem('ie-survivors-last-error'); } catch { /* blocked storage */ }
        const code = await submitBugReport({ clientId, ...form, steps: withNotes(form.steps, crashNotes(lastRunCut(), lastErr)), meta, screenshot: uploadedPath });
        void notifyBug(code);
        sfx('powerup');
        box.innerHTML = `<div class="panel bug-card bug-ok"><div class="bug-tick">✔</div><h2>${tr('¡Reporte enviado!')}</h2><p>${tr('Gracias por ayudar a mejorar InaZurvivors.')}</p>
          <p class="bug-code" id="bgcode">${esc(code)}</p><p class="note">${tr('Guarda este código. Puedes seguir su estado en «Mis reportes».')}</p>
          <div class="tut-nav"><button class="btn small blue" id="bgmine">${tr('Mis reportes')}</button><span class="spacer"></span><button class="btn" id="bgclose">${tr('Cerrar')}</button></div></div>`;
        $('bgclose').addEventListener('click', close);
        $('bgmine').addEventListener('click', () => { close(); this.myBugsModal(); });
      } catch (e) {
        const m = (e as Error).message;
        err(/too_fast/.test(m) ? tr('Acabas de enviar un reporte: espera un minuto antes del siguiente.') : /daily_limit/.test(m) ? tr('Has llegado al límite de 10 reportes al día. ¡Gracias! Vuelve mañana.')
          : /invalid_screenshot/.test(m) ? tr('La captura no se ha podido validar. Vuelve a adjuntarla.') : /Failed to fetch|NetworkError/i.test(m) ? tr('Sin conexión con el servidor. Tu texto sigue aquí: prueba otra vez.') : tr('No se pudo enviar: {m}', { m }));
        btn.disabled = false; btn.textContent = tr('Enviar reporte');
      }
    });
  }

  private async myBugsModal() {
    const box = document.createElement('div');
    box.className = 'tut-modal bug-modal';
    box.innerHTML = '<div class="panel bug-card"><h2>Mis reportes</h2><div id="mblist" class="note">Cargando…</div><div class="tut-nav"><button class="btn small blue" id="mbclose">Cerrar</button><span class="spacer"></span><button class="btn small" id="mbdel" hidden>Borrar mis reportes</button></div></div>';
    document.body.appendChild(box);
    box.querySelector('#mbclose')!.addEventListener('click', () => box.remove());
    const list = box.querySelector('#mblist') as HTMLElement;
    try {
      const rows = await myBugReports();
      list.innerHTML = rows.map((r) => `<div class="bug-row"><code>${esc(r.code)}</code><b>${esc(r.title)}</b><span class="bug-st st-${esc(r.status)}">${esc(STATUS_LABEL[r.status] ?? r.status)}</span><small>${new Date(r.created_at).toLocaleDateString(locale())}</small></div>`).join('') || tr('Todavía no has enviado ningún reporte.');
      const del = box.querySelector('#mbdel') as HTMLButtonElement;
      if (rows.length) del.hidden = false;
      del.addEventListener('click', () => this.armed(del, async () => {
        const paths = await deleteMyBugReports();
        await Promise.all(paths.filter((x): x is string => !!x).map((x) => deleteShot(x)));
        box.remove();
        this.toast(tr('Tus reportes y sus capturas se han borrado.'), 3500);
      }));
    } catch (e) { list.textContent = tr('No se pudieron cargar: {x1}', { x1: (e as Error).message }); }
  }

  /**
   * 1.88 (author): recommendations, next to the bug reports. A signed-in player sends an idea and follows it in «Mis
   * recomendaciones» (Pendiente / Aceptada / Descartada); the admin panel marks them and can answer.
   */
  private static readonly IDEA_STATUS: Record<string, string> = { pendiente: 'Pendiente', aceptada: 'Aceptada', descartada: 'Descartada' };
  private suggestionModal() {
    document.querySelector('.idea-modal')?.remove();
    const box = document.createElement('div');
    box.className = 'tut-modal bug-modal idea-modal';
    document.body.appendChild(box);
    const kb = this.game.input.keyboard, had = kb?.preventDefault ?? false;
    if (kb) kb.preventDefault = false;
    const close = () => { box.remove(); if (kb) kb.preventDefault = had; };
    if (!onlineConfigured() || !signedIn()) {
      box.innerHTML = `<div class="panel bug-card"><h2>${tr('💡 Recomendaciones')}</h2><p class="note">${onlineConfigured() ? tr('Para enviar una recomendación necesitas entrar con tu cuenta.') : tr('No disponible en esta versión.')}</p>
        <div class="tut-nav"><span class="spacer"></span><button class="btn small blue" data-close>${tr('Cerrar')}</button></div></div>`;
      box.querySelector('[data-close]')!.addEventListener('click', close);
      return;
    }
    box.innerHTML = `<div class="panel bug-card"><h2>${tr('💡 Recomendaciones')}</h2>
      <p class="note">${tr('¿Una idea para el juego? Cuéntanosla. Verás si la aceptamos en «Mis recomendaciones».')}</p>
      <label>${tr('Título')}<input id="idtitle" maxlength="120" autocomplete="off" placeholder="${tr('Tu idea en una frase')}"></label>
      <label>${tr('Cuéntanos más')}<textarea id="iddesc" maxlength="4000" rows="5" placeholder="${tr('Qué te gustaría ver y por qué')}"></textarea></label>
      <div id="iderr" class="bug-err" role="alert"></div>
      <div class="tut-nav"><button class="btn small blue" data-close>${tr('Cerrar')}</button><button class="btn small blue" id="idmine">${tr('Mis recomendaciones')}</button><span class="spacer"></span><button class="btn" id="idsend">${tr('Enviar')}</button></div></div>`;
    box.querySelector('[data-close]')!.addEventListener('click', close);
    box.querySelector('#idmine')!.addEventListener('click', () => { close(); void this.mySuggestionsModal(); });
    const send = box.querySelector('#idsend') as HTMLButtonElement, err = box.querySelector('#iderr') as HTMLElement;
    send.addEventListener('click', async () => {
      const title = (box.querySelector('#idtitle') as HTMLInputElement).value.trim(), desc = (box.querySelector('#iddesc') as HTMLTextAreaElement).value.trim();
      if (title.length < 4) { err.textContent = tr('Ponle un título (4 letras como mínimo).'); return; }
      if (desc.length < 10) { err.textContent = tr('Cuéntanos un poco más (10 letras como mínimo).'); return; }
      send.disabled = true; err.textContent = '';
      try {
        const code = await submitSuggestion(title, desc);
        sfx('powerup');
        box.querySelector('.bug-card')!.innerHTML = `<h2>${tr('¡Gracias!')}</h2><p>${tr('Hemos recibido tu recomendación.')}</p><p class="bug-code">${esc(code)}</p>
          <div class="tut-nav"><button class="btn small blue" id="idmine2">${tr('Mis recomendaciones')}</button><span class="spacer"></span><button class="btn" data-close2>${tr('Cerrar')}</button></div>`;
        box.querySelector('[data-close2]')!.addEventListener('click', close);
        box.querySelector('#idmine2')!.addEventListener('click', () => { close(); void this.mySuggestionsModal(); });
      } catch (e) {
        send.disabled = false;
        const m = (e as Error).message;
        err.textContent = /too_fast/.test(m) ? tr('Espera un minuto antes de enviar otra.') : /daily_limit/.test(m) ? tr('Has enviado 5 hoy: vuelve mañana.') : tr('No se pudo enviar: {m}', { m });
      }
    });
  }
  private async mySuggestionsModal() {
    const box = document.createElement('div');
    box.className = 'tut-modal bug-modal idea-modal';
    box.innerHTML = '<div class="panel bug-card"><h2>Mis recomendaciones</h2><div id="milist" class="note">Cargando…</div><div class="tut-nav"><span class="spacer"></span><button class="btn small blue" data-close>Cerrar</button></div></div>';
    document.body.appendChild(box);
    box.querySelector('[data-close]')!.addEventListener('click', () => box.remove());
    const list = box.querySelector('#milist') as HTMLElement;
    try {
      const rows = await mySuggestions();
      list.className = '';
      list.innerHTML = rows.length ? rows.map((r) => `<div class="bug-row"><code>${esc(r.code)}</code><b>${esc(r.title)}</b><span class="bug-st idea-${esc(r.status)}">${esc(App.IDEA_STATUS[r.status] ?? r.status)}</span><small>${new Date(r.created_at).toLocaleDateString(locale())}</small></div>`).join('')
        : `<p class="note">${tr('Aún no has enviado ninguna.')}</p>`;
    } catch (e) { list.textContent = tr('No se pudieron cargar: {x1}', { x1: (e as Error).message }); }
  }
  private async adminSuggestionsPanel(status: string | null = null) {
    setMusicContext('menu');
    this.show(`<div class="screen">${this.titlebar(tr('Panel de recomendaciones'), 'Ajustes')}<div class="panel"><div class="seg" id="idst">
      ${[['', tr('Todas')], ...Object.entries(App.IDEA_STATUS)].map(([k, t]) => `<button data-v="${k}" class="${(status ?? '') === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div id="idlist" class="note">${tr('Cargando…')}</div></div></div>`);
    this.on('[data-back]', 'click', () => this.options());
    this.on('#idst button', 'click', (_e, el) => { void this.adminSuggestionsPanel(el.dataset.v || null); });
    const list = document.getElementById('idlist')!;
    try {
      const rows = await adminSuggestions(status);
      if (!document.getElementById('idlist')) return;
      list.className = '';
      list.innerHTML = rows.length ? rows.map((r, i) => `<button class="bug-row admin" data-i="${i}"><code>${esc(r.code)}</code><b>${esc(r.title)}</b><span class="bug-st idea-${esc(r.status)}">${esc(App.IDEA_STATUS[r.status] ?? r.status)}</span><small>${esc(r.username ?? '')} · ${new Date(r.created_at).toLocaleDateString(locale())}</small></button>`).join('')
        : `<p class="note">${tr('No hay recomendaciones.')}</p>`;
      this.on('#idlist .bug-row.admin', 'click', (_e, el) => this.adminSuggestionDetail(rows[Number(el.dataset.i)], status));
    } catch (e) { list.textContent = /forbidden/.test((e as Error).message) ? tr('No tienes permiso para ver este panel.') : tr('No se pudo cargar: {x1}', { x1: (e as Error).message }); }
  }
  private adminSuggestionDetail(r: SuggestionRow, back: string | null) {
    const box = document.createElement('div');
    box.className = 'tut-modal bug-modal';
    box.innerHTML = `<div class="panel bug-card wide"><h2>${esc(r.code)}</h2><h3>${esc(r.title)}</h3><p class="note">${esc(r.username ?? tr('(sin nombre)'))} · ${new Date(r.created_at).toLocaleString(locale())}</p>
      <p class="bug-text">${esc(r.description ?? '')}</p>
      <h4>${tr('Estado')}</h4><div class="seg" id="sdst">${Object.entries(App.IDEA_STATUS).map(([k, t]) => `<button data-v="${k}" class="${k === r.status ? 'on' : ''}">${t}</button>`).join('')}</div>
      <h4>${tr('Respuesta al jugador')}</h4><textarea id="sdreply" rows="3" maxlength="2000" placeholder="${tr('Opcional: le saldrá como notificación')}">${esc(r.reply ?? '')}</textarea>
      <p class="note">${tr('Si la aceptas o le respondes, le llega una notificación. Si la descartas, no recibe nada.')}</p>
      <div class="tut-nav"><button class="btn small blue" data-close>${tr('Cerrar')}</button><span class="spacer"></span><button class="btn" id="sdsave">${tr('Guardar')}</button></div></div>`;
    document.body.appendChild(box);
    let st = r.status;
    box.querySelectorAll<HTMLElement>('#sdst button').forEach((b) => b.addEventListener('click', () => { st = b.dataset.v!; box.querySelectorAll('#sdst button').forEach((x) => x.classList.toggle('on', x === b)); }));
    box.querySelector('[data-close]')!.addEventListener('click', () => box.remove());
    box.querySelector('#sdsave')!.addEventListener('click', () => {
      adminUpdateSuggestion(r.code, st, (box.querySelector('#sdreply') as HTMLTextAreaElement).value)
        .then(() => { box.remove(); this.toast(tr('Recomendación actualizada')); void this.adminSuggestionsPanel(back); }).catch((e: Error) => this.toast(e.message, 4000));
    });
  }

  /** Bug panel. The button only appears for admins, but what protects the data is the server, which refuses everyone else. */
  private async adminBugs(filter: BugFilter = { category: null, severity: null, status: null, from: null, to: null, order: 'fecha' }) {
    setMusicContext('menu');
    const opt = (list: readonly (readonly [string, string])[], cur: string | null, all: string) => `<option value="">${all}</option>${list.map(([k, t]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${t.split(' · ')[0]}</option>`).join('')}`;
    this.show(`<div class="screen">${this.titlebar(tr('Panel de bugs'), 'Ajustes')}<div class="panel"><div class="filters">
      <select id="adcat">${opt(CATEGORIES, filter.category, tr('Todas las categorías'))}</select><select id="adsev">${opt(SEVERITIES, filter.severity, tr('Toda gravedad'))}</select>
      <select id="adst">${opt(Object.entries(STATUS_LABEL), filter.status, tr('Todos los estados'))}</select>
      <label class="note">${tr('Desde')} <input id="adfrom" type="date" value="${(filter.from ?? '').slice(0, 10)}"></label><label class="note">${tr('Hasta')} <input id="adto" type="date" value="${(filter.to ?? '').slice(0, 10)}"></label>
      <select id="adord"><option value="fecha"${filter.order === 'fecha' ? ' selected' : ''}>${tr('Más recientes')}</option><option value="prioridad"${filter.order === 'prioridad' ? ' selected' : ''}>${tr('Prioridad')}</option></select></div>
      <div id="adlist" class="note">${tr('Cargando…')}</div></div></div>`);
    this.on('[data-back]', 'click', () => this.options());
    const read = (id: string) => (document.getElementById(id) as HTMLInputElement).value || null;
    ['adcat', 'adsev', 'adst', 'adfrom', 'adto', 'adord'].forEach((id) => document.getElementById(id)!.addEventListener('change', () => {
      const to = read('adto');
      void this.adminBugs({ category: read('adcat'), severity: read('adsev'), status: read('adst'), from: read('adfrom'), to: to ? new Date(new Date(to).getTime() + 86400000).toISOString().slice(0, 10) : null, order: (read('adord') ?? 'fecha') as BugFilter['order'] });
    }));
    const list = document.getElementById('adlist')!;
    try {
      const rows = await adminBugReports(filter);
      if (!document.getElementById('adlist')) return;
      list.innerHTML = rows.length ? rows.map((r, i) => `<button class="bug-row admin" data-i="${i}"><code>${esc(r.code)}</code><b>${esc(r.title)}</b><span class="bug-sev sv-${esc(r.severity)}">${esc(r.severity)}</span><span class="bug-st st-${esc(r.status)}">${esc(STATUS_LABEL[r.status] ?? r.status)}</span><small>${esc(r.category)} · v${esc(r.game_version ?? '')} · ${new Date(r.created_at).toLocaleString(locale())}${r.screenshot_path ? ' · 📷' : ''}</small></button>`).join('') : tr('No hay reportes con estos filtros.');
      this.on('.bug-row.admin', 'click', (_e, el) => this.adminBugDetail(rows[Number(el.dataset.i)], filter));
    } catch (e) { list.textContent = /forbidden/.test((e as Error).message) ? tr('No tienes permiso para ver este panel.') : tr('No se pudo cargar: {x1}', { x1: (e as Error).message }); }
  }

  /** Fix 1.41: how many people play (accounts only: guests never reach the server). The server refuses non-admins. */
  private async adminPlayers(tab: 'players' | 'metrics' | 'duel' | 'replays' | 'votes' = 'players', days = 30) {
    this.show(`<div class="screen">${this.titlebar(tr('Panel de jugadores'), 'Ajustes')}<div class="panel"><div class="seg" id="aptabs"><button data-t="players" class="${tab === 'players' ? 'on' : ''}">${tr('Jugadores')}</button><button data-t="metrics" class="${tab === 'metrics' ? 'on' : ''}">${tr('Métricas')}</button><button data-t="duel" class="${tab === 'duel' ? 'on' : ''}">Duelo</button><button data-t="replays" class="${tab === 'replays' ? 'on' : ''}">${tr('Repeticiones')}</button><button data-t="votes" class="${tab === 'votes' ? 'on' : ''}">Votación</button></div><div id="aplist" class="note">${tr('Cargando…')}</div></div></div>`);
    this.on('[data-back]', 'click', () => this.options());
    this.on('#aptabs button', 'click', (_e, el) => { void this.adminPlayers(el.dataset.t as 'players' | 'metrics' | 'duel' | 'replays' | 'votes', days); });
    if (tab === 'metrics') return this.adminMetricsView(days);
    if (tab === 'duel') return this.adminDuelView(days);
    if (tab === 'replays') return this.adminReplaysView();
    if (tab === 'votes') return this.adminVotesView();
    const box = document.getElementById('aplist')!;
    const ago = (iso: string | null) => {
      if (!iso) return '—';
      const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
      return m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} d`;
    };
    try {
      const s = await adminPlayerStats(200);
      if (!document.getElementById('aplist')) return;
      const tile = (n: number, t: string) => `<div class="ap-tile"><b>${n.toLocaleString(locale())}</b><span>${t}</span></div>`;
      box.className = '';
      box.innerHTML = `<div class="ap-tiles">${tile(s.accounts, 'cuentas')}${tile(s.played, 'han jugado')}${tile(s.runs, 'partidas')}${tile(s.active_24h, 'activos 24 h')}${tile(s.active_7d, tr('activos 7 días'))}${tile(s.new_7d, tr('nuevos 7 días'))}${tile(s.ranked_runs, tr('partidas al ranking'))}${tile(s.kills, tr('rivales derrotados'))}</div>
        <p class="note">${tr('Solo cuenta cuentas con sesión iniciada: quien juega como invitado guarda en su navegador y el servidor no sabe de él. {x1} cuenta(s) aún sin nombre de usuario.', { x1: s.accounts - s.with_name })}</p>
        <div class="ap-table"><div class="ap-row ap-head"><span>${tr('Usuario')}</span><span>${tr('Última vez')}</span><span>${tr('Partidas')}</span><span>${tr('Ranking')}</span><span>${tr('Mejor tiempo')}</span><span>${tr('Colección')}</span><span>${tr('Alta')}</span></div>
        ${s.players.map((p) => `<div class="ap-row"><b>${esc(p.username ?? tr('(sin nombre)'))}</b><span>${ago(p.last_seen)}</span><span>${p.runs}</span><span>${p.ranked_runs}</span><span>${Math.floor(p.best_time / 60)}:${String(p.best_time % 60).padStart(2, '0')}</span><span>${p.owned}</span><span>${new Date(p.created_at).toLocaleDateString(locale())}</span></div>`).join('')}</div>`;
    } catch (e) { box.textContent = /forbidden/.test((e as Error).message) ? tr('No tienes permiso para ver este panel.') : tr('No se pudo cargar: {x1}', { x1: (e as Error).message }); }
  }

  // ---- 2.1 (author): the ranking by seasons — its strip on the ranking screen and the final prizes on the menu
  private seasonPrizesAt = 0;
  /** the prizes of a ranking season that ended: asked at most every 10 minutes from the menu, shown once */
  private async seasonPrizes() {
    if (!onlineConfigured() || !signedIn() || !SEASONS.some((d) => +serverNow() >= seasonEnd(d))) return;
    if (Date.now() - this.seasonPrizesAt < 600_000) return;
    this.seasonPrizesAt = Date.now();
    let rows: Awaited<ReturnType<typeof claimSeasonRewards>>;
    try { rows = await claimSeasonRewards(); } catch { this.seasonPrizesAt = 0; return; }
    if (!rows?.length) return;
    for (const r of rows) {
      const got = payRankPrize(this.save, r, this.byId);
      this.persist();
      this.seasonPrizeModal(r, got.players.map((x) => x.player));
    }
  }
  private seasonPrizeModal(r: { season: string; pos: number; tokens: number; coins: number; eg: number; pennants: string[] }, players: RosterEntry[] = []) {
    const def = SEASONS.find((d) => d.id === r.season);
    sfx(r.pos <= 3 ? 'legend' : 'buy');
    if (r.pos <= 15 && this.save.settings.particles !== 'desactivado') confetti(r.pos <= 3 ? 160 : 90);
    const medal = r.pos === 1 ? '🥇' : r.pos === 2 ? '🥈' : r.pos === 3 ? '🥉' : `#${r.pos}`;
    document.body.insertAdjacentHTML('beforeend', `<div class="gk-unlock rs-end" id="rsend"><div class="gk-u-in">
      <span class="gk-u-rays"></span><span class="rs-medal${r.pos <= 3 ? ' top' : ''}">${medal}</span>
      <small>${tr('{x1} · RANKING FINAL', { x1: esc((def?.name ?? r.season).toUpperCase()) })}</small><b>${r.pos <= 15 ? tr('¡Puesto {pos} del mundo!', { pos: r.pos }) : `Puesto ${r.pos}`}</b>
      <div class="rs-gifts"><span><b>${r.tokens.toLocaleString(locale())}</b> ${tr('fichas')}</span><span><b>${r.coins.toLocaleString(locale())}</b> ${tr('monedas')}</span><span>${tr('{egIcon}<b>{eg}</b> Fichas EG', { egIcon: this.egIcon(18), eg: r.eg })}</span></div>
      ${players.length || r.pennants.length ? `<div class="rs-extra">${players.map((player) => `<span class="gk-u-star">${this.mug(player.id, 64)}<span><em>${RARITY_LABEL[player.rarity].toUpperCase()}</em>${esc(player.name)}</span></span>`).join('')}
        ${r.pennants.map((id) => PENNANT_BY_ID.get(id)).filter((d): d is PennantDef => !!d).map((d) => `<span class="rs-pn">${isFrame(d) ? this.framed(this.frameFace(), d.id) : pennantSvg(d, 40)}<small>${esc(d.name)}</small></span>`).join('')}</div>` : ''}
      <p class="note">${tr('El ranking empieza de cero en la nueva temporada. ¡A por el siguiente!')}</p>
      <div class="gk-u-btns"><button class="btn" id="rsok">${tr('¡Genial!')}</button></div></div></div>`);
    document.getElementById('rsok')!.addEventListener('click', () => document.getElementById('rsend')?.remove());
  }
  /** the ranking screen: the season under way, its time left and what each place wins */
  private rankSeasonStrip() {
    const now = serverNow(), def = activeSeason(now), next = upcomingSeason(now);
    const d = def ?? next;
    if (!d) return '';
    const prizes = RANK_PRIZES.map((p) => {
      const pn = p.pennants(d.id).map((id) => PENNANT_BY_ID.get(id)).filter((x): x is PennantDef => !!x);
      const pl = p.players.map((id) => this.byId.get(id));
      return `<div class="rs-tier t-${p.tier}"><span class="rs-tl">${p.tier === 'top1' ? '🥇' : p.tier === 'top3' ? '🥈🥉' : ''}<b>${esc(p.label)}</b></span>
        <span class="rs-tg">${tr('{x1} fichas · {x2} ◉ · {eg} Fichas EG{x3}', { x1: p.fichas.toLocaleString(locale()), x2: p.monedas.toLocaleString(locale()), eg: p.eg, x3: pl.map((x) => ` · <em>${x ? esc(x.name) : '¿?'}</em>`).join('') })}</span>
        <span class="rs-tp">${pn.map((x) => isFrame(x) ? `<span class="rs-fr${x.wings ? ' w' : ''}" title="${esc(x.name)}">${frameSvg(x)}</span>` : `<span title="${esc(x.name)}">${pennantSvg(x, 22)}</span>`).join('')}</span></div>`;
    }).join('');
    return `<details class="rs-strip" ${def ? '' : 'open'}><summary><span class="rs-sic">${uiIcon('trophy')}</span><span><small>${def ? tr('{x1} · TERMINA EN {x2}', { x1: esc(def.name.toUpperCase()), x2: esc(this.leftText(seasonEnd(def) - +now)) }) : tr('EMPIEZA EL {x1}', { x1: new Date(seasonStart(d)).toLocaleString(locale(), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }).toUpperCase() })}</small>
      <b>${tr('Ranking por temporadas · premios al terminar')}</b></span><em class="rs-more">${tr('Ver premios')}</em></summary>
      <div class="rs-tiers">${prizes}</div><p class="note">${tr('Cuenta tu mejor marca en la clasificación general (por puntos). Al terminar la temporada, los premios te llegan al entrar en el juego y el ranking empieza de cero.')}</p></details>`;
  }

  // ---- 2.1 (author): the season pass (systems/seasonPass.ts)
  /** a run's pass EXP (not training), said in a toast; levels gained are shown in the pass */
  private seasonRunXp(r: RunResult & { level: number }) {
    window.clearInterval(this.passTick);
    if (this.lastRunTraining) return;
    const def = activeSeason(serverNow());
    if (def && this.passOnline() && r.runId) { // 3.0: with an account the server works the EXP out
      const from = levelOf(seasonOf(this.save, def).xp);
      void seasonRunFinish(r.runId, r.timeSec, r.rank ?? 'C', r.kills ?? 0).then((f) => {
        adoptServerSeason(this.save, def, f);
        this.persist();
        const to = levelOf(f.xp);
        if (f.gained) window.setTimeout(() => this.toast(to > from ? tr('Pase de temporada: +{xp} EXP · ¡nivel {to}!', { xp: f.gained, to }) : tr('Pase de temporada: +{xp} EXP', { xp: f.gained }), 3500), 900);
      }).catch((e: Error) => console.warn('[pase]', e.message)); // a run the server never saw begin (offline at the start) gives no EXP
      return;
    }
    const got = addRunXp(this.save, r.timeSec, (r.rank ?? 'C') as Rank, serverNow());
    if (!got || !got.xp) return;
    this.persist();
    window.setTimeout(() => this.toast(got.to > got.from ? tr('Pase de temporada: +{xp} EXP · ¡nivel {to}!', { xp: got.xp, to: got.to }) : tr('Pase de temporada: +{xp} EXP', { xp: got.xp }), 3500), 900);
  }

  /** 3.0: with an account the pass lives on the server from 3.0 on (migration season_pass_server); a guest's stays in the save */
  private passOnline() { return onlineConfigured() && signedIn() && +serverNow() >= Date.parse(PASS_SERVER_AT) && !!activeSeason(serverNow()); }
  private passTick = 0;
  /** 3.0: the server learns when the run began and, about every half minute, rolls the Llave dorada for the rivals knocked out */
  private passRunStart(init: ArenaInit, coop: boolean | null) {
    window.clearInterval(this.passTick);
    const runId = crypto.randomUUID?.();
    if (coop === null || !runId || !this.passOnline()) return;
    init.runId = runId;
    if (init.goldKey) init.goldKey.chance = 0; // never rolled here: the server tells the scene (goldKeyNow)
    void seasonRunStart(runId, coop).catch((e: Error) => console.warn('[pase]', e.message));
    this.passTick = window.setInterval(() => {
      const a = this.arena();
      if (!a?.scene.isActive()) return;
      void seasonRunTick(runId, a.knockOuts).then((t) => { if (t.dropped) this.arena()?.goldKeyNow(); }).catch(() => undefined);
    }, 30_000);
  }
  /** 3.0: the server's pass into the save (keys, EXP, claimed levels) */
  private async seasonSync() {
    const def = activeSeason(serverNow());
    if (!def || !this.passOnline()) return;
    try { adoptServerSeason(this.save, def, await seasonState()); this.persist(); } catch (e) { console.warn('[pase]', (e as Error).message); }
  }
  private seasonSyncedAt = 0;
  private seasonBusy = false;
  /** the Llave normal: with an account the server sells it (the coins must already be in the cloud save) */
  private buyPassKey(msg: string, after: () => void) {
    const def = activeSeason(serverNow());
    if (!def || !this.passOnline()) {
      if (buyNormalKey(this.save, serverNow())) { this.persist(); sfx('buy'); this.toast(msg, 4000); } else sfx('error');
      after();
      return;
    }
    if (seasonOf(this.save, def).normal || this.save.coins < NORMAL_KEY_PRICE || this.seasonBusy) { sfx('error'); return; }
    this.seasonBusy = true;
    void seasonBuyNormalKey().then((srv) => {
      if (!seasonOf(this.save, def).normal) this.save.coins -= NORMAL_KEY_PRICE;
      adoptServerSeason(this.save, def, srv);
      this.persist(); sfx('buy'); this.toast(msg, 4000);
    }).catch((e: Error) => {
      sfx('error');
      this.toast(/not_enough_coins/.test(e.message) ? tr('Tus monedas aún se están guardando en la nube. Prueba otra vez en unos segundos.') : tr('Pase: {message}', { message: e.message }), 4500);
    }).finally(() => { this.seasonBusy = false; after(); });
  }

  /** the Llave dorada dropped in a run: unlocked at once, the big notice over the HUD */
  private goldKeyDropped() {
    if (!giveGoldKey(this.save, serverNow())) return;
    this.persist();
    const key = this.m.pase?.dorada;
    document.getElementById('hud')?.insertAdjacentHTML('beforeend', `<div class="gk-flow" id="gkflow"><span class="gk-rays"></span>${key ? `<img class="gk-key" src="${key}" alt="">` : ''}
      <span class="gk-tx"><small>${tr('LLAVE DORADA')}</small><b>${tr('¡Has obtenido el pase premium!')}</b><em>${tr('Ábrelo en el menú al terminar la partida')}</em></span></div>`);
    window.setTimeout(() => document.getElementById('gkflow')?.remove(), 4200);
  }

  /** the menu after a Llave dorada: its unlock, once (the key turns into the lock, the premium row opens) */
  private goldKeyUnlock() {
    const def = activeSeason(serverNow());
    if (!def || !this.save.season || this.save.season.id !== def.id || !this.save.season.gold || this.save.season.goldSeen !== false) return;
    this.save.season.goldSeen = true;
    this.persist();
    sfx('legend');
    if (this.save.settings.particles !== 'desactivado') confetti(140);
    const key = this.m.pase?.dorada, star = def.stars[0];
    document.body.insertAdjacentHTML('beforeend', `<div class="gk-unlock" id="gkunlock"><div class="gk-u-in">
      <span class="gk-u-rays"></span><span class="gk-u-lock"><i></i>${key ? `<img class="gk-u-key" src="${key}" alt="">` : ''}</span>
      <small>${esc(def.name.toUpperCase())} · ${esc(def.subtitle.toUpperCase())}</small><b>${tr('PASE PREMIUM DESBLOQUEADO')}</b>
      ${star ? `<span class="gk-u-star">${this.mug(star, 96)}<span><em>${tr('Nivel 1')}</em>${tr('{x1} ya te espera', { x1: esc(this.byId.get(star)?.name ?? '') })}</span></span>` : ''}
      <div class="gk-u-btns"><button class="btn" id="gkgo">${tr('Ver el pase')}</button><button class="btn blue" id="gkclose">${tr('Cerrar')}</button></div></div></div>`);
    const close = () => document.getElementById('gkunlock')?.remove();
    document.getElementById('gkclose')!.addEventListener('click', close);
    document.getElementById('gkgo')!.addEventListener('click', () => { close(); this.seasonScreen(); });
  }

  /** a reward's picture and its words */
  private seasonRewardArt(r: SeasonReward, small = false): { art: string; label: string; rar?: Rarity } {
    switch (r.kind) {
      case 'monedas': return { art: `<span class="sp-ic sp-coin">◉</span>`, label: tr('{x1} monedas', { x1: r.n.toLocaleString(locale()) }) };
      case 'fichas': return { art: `<span class="sp-ic sp-tok">${uiIcon('capsule')}</span>`, label: tr('{rN} fichas', { rN: r.n }) };
      case 'multi': return { art: `<span class="sp-ic sp-multi">${uiIcon('capsule')}<b>×10</b></span>`, label: tr('Tirada ×10 ({MULTI_FICHAS} fichas)', { MULTI_FICHAS }) };
      case 'eg': return { art: `<span class="sp-ic sp-eg">${this.egIcon(small ? 22 : 28)}</span>`, label: r.n > 1 ? tr('{rN} Fichas EG', { rN: r.n }) : tr('{rN} Ficha EG', { rN: r.n }) };
      case 'jugador': { const p = this.byId.get(r.id); return { art: `<span class="sp-mug">${this.mug(r.id, small ? 40 : 56)}</span>`, label: p?.name ?? 'Futbolista', rar: p?.rarity }; }
      case 'banner': { const d = PENNANT_BY_ID.get(r.id); return { art: `<span class="sp-pn">${pennantSvg(r.id, small ? 26 : 34)}</span>`, label: `Banner: ${d?.name ?? r.id}`, rar: d?.rarity }; }
      case 'marco': { const d = PENNANT_BY_ID.get(r.id); return { art: `<span class="sp-fr">${this.framed(this.frameFace(), r.id)}</span>`, label: `Marco: ${d?.name ?? r.id}`, rar: d?.rarity }; }
    }
  }

  /** pays some levels; says what came in one toast (and a footballer's arrival on its own) */
  private seasonClaim(levels: [SeasonTrack, number][]) {
    const def = activeSeason(serverNow());
    if (!def) return;
    if (this.passOnline()) { void this.seasonClaimOnline(def, levels); return; }
    const got: Granted[] = [];
    let waiting = false;
    for (const [track, lv] of levels) { const g = claimLevel(this.save, def, track, lv, this.byId); if (g) got.push(g); else waiting = true; }
    this.seasonGranted(got, waiting);
  }

  /** 3.0: with an account the server pays the levels (season_claim) and the save takes exactly what it answered */
  private async seasonClaimOnline(def: SeasonDef, levels: [SeasonTrack, number][]) {
    if (this.seasonBusy) return;
    this.seasonBusy = true;
    const got: Granted[] = [];
    let waiting = false, asked = 0;
    try {
      for (const track of ['normal', 'premium'] as SeasonTrack[]) {
        const want = levels.filter(([t, lv]) => t === track && canClaimLevel(seasonOf(this.save, def), t, lv)).map(([, lv]) => lv).filter((lv) => {
          const rw = def[track][lv - 1]; // a footballer not loaded in this session waits (nothing is asked for)
          if (rw?.kind === 'jugador' && !this.byId.has(rw.id)) { waiting = true; return false; }
          return true;
        });
        if (!want.length) continue;
        asked += want.length;
        for (const c of await seasonClaimLevels(track, want)) got.push(payLevel(this.save, def, c.track, c.level, c.reward, this.byId));
      }
    } catch (e) {
      this.toast(tr('Pase: {message}', { message: (e as Error).message }), 4000);
    } finally { this.seasonBusy = false; }
    if (got.length < asked) await this.seasonSync(); // the server saw something else (another device, an old copy): its pass wins
    this.seasonGranted(got, waiting);
  }

  /** what some claimed levels gave, in one toast (and a footballer's arrival on its own) */
  private seasonGranted(got: Granted[], waiting: boolean) {
    if (!got.length) { if (waiting) this.toast(tr('Recarga el juego para recibir este premio.')); sfx('error'); this.seasonScreen(); return; }
    this.persist();
    sfx(got.some((g) => g.player && (g.player.rarity === 'leyenda' || g.player.rarity === 'legendario')) ? 'legend' : 'buy');
    const sum = { monedas: 0, fichas: 0, eg: 0 };
    for (const g of got) {
      if (g.reward.kind === 'monedas') sum.monedas += g.reward.n;
      if (g.reward.kind === 'fichas') sum.fichas += g.reward.n;
      if (g.reward.kind === 'multi') sum.fichas += MULTI_FICHAS;
      if (g.reward.kind === 'eg') sum.eg += g.reward.n;
    }
    const parts = [sum.monedas && tr('{x1} monedas', { x1: sum.monedas.toLocaleString(locale()) }), sum.fichas && tr('{fichas} fichas', { fichas: sum.fichas }), sum.eg && tr('{eg} Fichas EG', { eg: sum.eg }),
      ...got.filter((g) => g.player).map((g) => `${g.player!.name}${g.isNew ? tr(' (¡nuevo!)') : ''}`),
      ...got.filter((g) => g.reward.kind === 'banner' || g.reward.kind === 'marco').map((g) => PENNANT_BY_ID.get((g.reward as { id: string }).id)?.name ?? '')].filter(Boolean);
    this.toast(tr('Pase: {x1}', { x1: parts.join(' · ') }), 4500);
    if (got.some((g) => g.player && (g.player.rarity === 'leyenda' || g.player.rarity === 'legendario')) && this.save.settings.particles !== 'desactivado') confetti(90);
    this.seasonScreen();
  }

  /** the pass: level and EXP, the two keys, and the two rows of 100 levels side by side */
  seasonScreen() {
    setMusicContext('menu');
    const now = serverNow(), def = activeSeason(now);
    if (!def) { this.toast(tr('El pase de temporada aún no ha empezado.')); this.mainMenu(); return; }
    if (this.passOnline() && Date.now() - this.seasonSyncedAt > 60_000) { // 3.0: shown at once, then refreshed from the server
      this.seasonSyncedAt = Date.now();
      void this.seasonSync().then(() => { if (document.querySelector('.sp-head')) this.seasonScreen(); });
    }
    const st = seasonOf(this.save, def), lv = levelOf(st.xp), keys = this.m.pase;
    const ready = (['normal', 'premium'] as SeasonTrack[]).reduce((n, t) => n + claimable(st, t).length, 0);
    const cell = (track: SeasonTrack, level: number) => {
      const r = (track === 'normal' ? def.normal : def.premium)[level - 1];
      const { art, label, rar } = this.seasonRewardArt(r, true);
      const done = (track === 'normal' ? st.claimedNormal : st.claimedPremium).includes(level);
      const open = rowOpen(st, track), reached = level <= lv, can = canClaimLevel(st, track, level);
      const big = r.kind === 'jugador' || r.kind === 'banner' || r.kind === 'marco';
      // 2.11: amounts big with their unit under them; prizes say their rarity; a shut row shows its key, not a padlock
      const words = r.kind === 'monedas' ? `<b class="sp-amt coin">${r.n.toLocaleString(locale())}</b><small>${tr('monedas')}</small>`
        : r.kind === 'fichas' ? `<b class="sp-amt tok">${r.n}</b><small>${tr('fichas')}</small>`
        : r.kind === 'eg' ? `<b class="sp-amt eg">${r.n}</b><small>${r.n > 1 ? tr('Fichas EG') : tr('Ficha EG')}</small>`
        : r.kind === 'multi' ? `<small class="sp-nm">${tr('Tirada ×10')}</small>`
        : `<small class="sp-nm">${esc(label.replace(/^(Banner|Marco): /, ''))}</small>${rar ? `<em class="sp-tag">${r.kind === 'jugador' ? RARITY_LABEL[rar] : r.kind === 'marco' ? 'Marco' : 'Banner'}</em>` : ''}`;
      const key = keys?.[track === 'normal' ? 'normal' : 'dorada'];
      return `<button class="sp-cell ${track} k-${r.kind}${done ? ' done' : can ? ' can' : ''}${reached ? '' : ' far'}${open ? '' : ' shut'}${big ? ' big' : ''}" ${can ? `data-claim="${track}:${level}"` : 'tabindex="-1"'}
        style="${rar ? `--rc:${RARITY_COLOR[rar]}` : ''}" title="${esc(label)}">${art}${words}${done ? '<i class="sp-ok">✔</i>' : !open ? `<i class="sp-lock">${key ? `<img src="${key}" alt="">` : '🔒'}</i>` : ''}</button>`;
    };
    // the next big prize ahead (a footballer, banner or frame), to have something to aim at
    const next = Array.from({ length: LEVELS - lv }, (_, k) => lv + 1 + k).flatMap((n) => (['premium', 'normal'] as SeasonTrack[]).map((t) => [t, n] as [SeasonTrack, number]))
      .find(([t, n]) => ['jugador', 'banner', 'marco'].includes((t === 'normal' ? def.normal : def.premium)[n - 1].kind));
    const nextTxt = next ? (() => { const { label } = this.seasonRewardArt((next[0] === 'normal' ? def.normal : def.premium)[next[1] - 1]);
      return `${tr('Próximo gran premio: <b>{label}</b> · nivel {x1} {x2} · faltan {x3}', { label: esc(label), x1: next[1], x2: next[0] === 'premium' ? '(premium)' : '', x3: next[1] - lv })}`; })() : tr('¡Todos los grandes premios alcanzados!');
    const finale = def.premium[LEVELS - 1]?.kind === 'jugador' ? (def.premium[LEVELS - 1] as { id: number }).id : null;
    const keyCard = (kind: 'normal' | 'dorada') => {
      const has = kind === 'normal' ? st.normal : st.gold, img = keys?.[kind];
      return `<div class="sp-key ${kind}${has ? ' has' : ''}">${img ? `<img src="${img}" alt="">` : ''}<span><b>${kind === 'normal' ? tr('Llave normal') : tr('Llave dorada')}</b>
        <small>${kind === 'normal' ? (has ? tr('Fila normal abierta') : tr('Abre la fila normal · Tienda')) : (has ? tr('¡Fila premium abierta!') : tr('Cae al derrotar rivales: {x1}% por rival · ×{GOLD_KEY_COOP} en cooperativo', { x1: (GOLD_KEY_CHANCE * 100).toLocaleString(locale(), { maximumFractionDigits: 3 }), GOLD_KEY_COOP }))}</small></span>
        ${kind === 'normal' && !has ? `<button class="btn small" id="spbuy" ${this.save.coins < NORMAL_KEY_PRICE ? 'disabled' : ''}>${NORMAL_KEY_PRICE.toLocaleString(locale())} ◉</button>` : has ? '<em class="sp-has">✔</em>' : ''}</div>`;
    };
    const left = seasonEnd(def) - +now;
    // the season's star prizes, up front: where they are and whether they are already yours
    const stars = ([['premium', 1], ['premium', 25], ['premium', 75], ['premium', 100]] as [SeasonTrack, number][]).map(([t, n]) => {
      const r = (t === 'normal' ? def.normal : def.premium)[n - 1], { art, label, rar } = this.seasonRewardArt(r);
      const done = (t === 'normal' ? st.claimedNormal : st.claimedPremium).includes(n);
      return `<div class="sp-star${done ? ' done' : ''}" style="--rc:${rar ? RARITY_COLOR[rar] : '#ffcc2a'}">${art}<span><em>${rar ? RARITY_LABEL[rar].toUpperCase() : ''}</em><b>${esc(label.replace(/^(Banner|Marco): /, ''))}</b><small>${tr('{x1} · nivel {n}{x2}', { x1: t === 'premium' ? 'Premium' : 'Normal', n, x2: done ? ' · ✔ tuyo' : '' })}</small></span></div>`;
    }).join('');
    const showcase = `<span class="sp-show-t">${tr('PREMIOS ESTRELLA')}</span>${stars}`;
    this.show(`<div class="screen sp-screen">${this.titlebar(tr('Pase de temporada'), 'Menú')}
      <section class="sp-head">${finale != null ? `<span class="sp-hero" aria-hidden="true">${this.mug(finale, 160)}</span>` : ''}<div class="sp-lv"><small>${tr('NIVEL')}</small><b>${lv}</b><em>/ ${LEVELS}</em></div>
        <div class="sp-info"><small>${tr('{x1} · TERMINA EN {x2}', { x1: esc(def.name.toUpperCase()), x2: esc(this.leftText(left)) })}</small><b>${esc(def.subtitle)}</b>
          <div class="sp-xp"><i style="width:${(levelProgress(st.xp) * 100).toFixed(1)}%"></i><span>${lv >= LEVELS ? tr('¡Pase completo!') : `${st.xp % LEVEL_XP} / ${LEVEL_XP} EXP`}</span></div>
          <span class="sp-how">${tr('EXP por minuto jugado ({XP_PER_MIN}/min) × rango: {x1}', { XP_PER_MIN, x1: RANK_ORDER.map((k) => `${rankLetter(k)} ×${RANK_XP[k].toLocaleString(locale())}`).join(' · ') })}</span></div>
        <div class="sp-keys">${keyCard('normal')}${keyCard('dorada')}</div></section>
      <section class="sp-show">${showcase}</section>
      <div class="sp-bar"><span class="sp-next">${nextTxt}</span><button class="btn small" id="spall" ${ready ? '' : 'disabled'}>${tr('Reclamar todo{x1}', { x1: ready ? ` (${ready})` : '' })}</button></div>
      <div class="sp-wrap"><div class="sp-rows" aria-hidden="true"><span class="sp-rl"></span><span class="sp-rl normal">${keys ? `<img src="${keys.normal}" alt="">` : ''}<b>${tr('NORMAL')}</b></span><span class="sp-rl premium">${keys ? `<img src="${keys.dorada}" alt="">` : ''}<b>${tr('PREMIUM')}</b></span></div>
      <div class="sp-track" id="sptrack">${Array.from({ length: LEVELS }, (_, k) => k + 1).map((n) => `<div class="sp-col${n <= lv ? ' got' : ''}${n === lv ? ' now' : ''}${n % 10 === 0 ? ' ten' : ''}" data-lv="${n}">
        <span class="sp-n">${n}${n === lv ? `<i class="sp-you">${tr('TÚ')}</i>` : ''}</span>${cell('normal', n)}${cell('premium', n)}</div>`).join('')}</div></div>
      <p class="note">${tr('Las llaves y los niveles son de esta temporada: cuando termine, empieza una nueva con su propio pase. La EXP cuenta aunque no tengas llave: al abrir una fila puedes reclamar todo lo que ya hayas alcanzado.')}</p></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    const track = document.getElementById('sptrack')!;
    const at = track.querySelector<HTMLElement>(`[data-lv="${Math.max(1, Math.min(LEVELS, lv))}"]`);
    if (at) track.scrollLeft = Math.max(0, at.offsetLeft - track.clientWidth / 2 + at.offsetWidth / 2);
    track.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { track.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    this.on('[data-claim]', 'click', (_e, el) => { const [t, n] = el.dataset.claim!.split(':'); this.seasonClaim([[t as SeasonTrack, Number(n)]]); });
    document.getElementById('spall')?.addEventListener('click', () => this.seasonClaim((['normal', 'premium'] as SeasonTrack[]).flatMap((t) => claimable(st, t).map((n) => [t, n] as [SeasonTrack, number]))));
    const buy = document.getElementById('spbuy');
    if (buy) buy.addEventListener('click', () => this.armed(buy, () => {
      this.buyPassKey(tr('¡Llave normal! La fila normal del pase está abierta.'), () => this.seasonScreen());
    }));
  }

  // ------------------------------------------------------------- 2.2 Sector Quinto
  /** the decree chosen for the match about to start, the run's changes, and whether a won run credits the side */
  private sectorChoice: { decree: MatchDecree; rebel: boolean } | null = null;
  private runSector: SectorRun | null = null;
  private runSectorCredit: { rebel: boolean } | null = null;
  private sectorAt = 0;
  private sectorLast: SectorStatus | null = null;

  /** Zabel speaks: his bust and a box with his words; `extra` goes under them; each button resolves with its value */
  private zabelSay(o: { kicker: string; lines: string[]; extra?: string; buttons: [string, string, string][] }): Promise<string> {
    return new Promise((resolve) => {
      document.getElementById('zabel')?.remove();
      const z = this.m.goCoaches?.find((c) => c.id === 'zabel'), logo = this.m.sector?.sector;
      document.body.insertAdjacentHTML('beforeend', `<div class="zb-wrap" id="zabel"><div class="zb-in">
        ${z ? `<img class="zb-bust" src="${z.bust}" alt="">` : ''}
        <div class="zb-box">${logo ? `<img class="zb-logo" src="${logo}" alt="">` : ''}<small>${esc(o.kicker)}</small><b class="zb-name">${tr('Zabel · Emperador Sagrado')}</b>
          ${o.lines.map((l, i) => `<p style="--i:${i}">${esc(l)}</p>`).join('')}${o.extra ?? ''}
          <div class="zb-btns">${o.buttons.map(([l, c, v]) => `<button class="btn ${c}" data-zb="${esc(v)}">${l}</button>`).join('')}</div></div></div></div>`);
      document.querySelectorAll<HTMLElement>('#zabel [data-zb]').forEach((b) => b.addEventListener('click', () => { sfx('click'); document.getElementById('zabel')?.remove(); resolve(b.dataset.zb!); }));
    });
  }

  /** before a plain match of a side's member: the Sector's decree, accepted or defied */
  private zabelDecree(d: MatchDecree, go: (rebel: boolean) => void) {
    const wk = weeklyDecree(serverNow());
    sfx('bossdrop');
    void this.zabelSay({ kicker: tr('DECRETO DEL SECTOR QUINTO'), lines: [d.line],
      extra: `<div class="zb-dec"><b>${esc(d.title)}</b>${wk ? `<small>${tr('Y para todos esta semana: {element} +{x1} %', { element: esc(tEl(wk.element)), x1: Math.round(wk.bonus * 100) })}</small>` : ''}</div>
        <div class="zb-opts"><span><b>${tr('Acatar')}</b>${tr('Se aplica el decreto. Puntos normales para tu bando.')}</span>
          <span class="rb"><b>${tr('Rebelarse')}</b>${tr('Sin decreto, pero el Sector envía a sus SEED: rivales +{x1} % de vida y muchos más SEED. Puntos ×{x2}.', { x1: Math.round((REBEL_ENEMY_HP - 1) * 100), x2: String(REBEL_POINTS).replace('.', ',') })}</span></div>`,
      buttons: [[tr('Acatar'), 'blue', 'a'], [tr('¡Rebelarse! ×{x1}', { x1: fmtNum(REBEL_POINTS) }), 'sq-rebel', 'r'], [tr('Volver'), 'small ghost', 'x']] })
      .then((v) => { if (v !== 'x') go(v === 'r'); });
  }

  /** the side as the server says (every 5 minutes from the menu), the weeks to collect (shown once) and, once a week,
   *  Zabel's new weekly decree */
  private async sectorSync(force = false): Promise<SectorStatus | null> {
    const now = serverNow();
    if (!onlineConfigured() || +now < Date.parse(SECTOR_START)) return null;
    if (!force && Date.now() - this.sectorAt < 300_000) return this.sectorLast;
    this.sectorAt = Date.now();
    try { this.sectorLast = await sectorStatus(); } catch { this.sectorAt = 0; return null; }
    const st = sectorOf(this.save);
    if (signedIn() && (st.side ?? null) !== this.sectorLast.side) { st.side = this.sectorLast.side; this.persist(); }
    if (signedIn() && this.sectorLast.side) {
      try {
        for (const r of await sectorClaim()) {
          const got = paySectorPrize(this.save, r, this.byId);
          if (got.paid) { this.persist(); this.sectorPrizeModal(r, got); }
        }
      } catch { /* collected next time */ }
    }
    const w = sectorWeek(now), wk = weeklyDecree(now);
    if (w !== null && wk && st.weekSeen !== w && this.screenKey === 'menu-mode' && !document.getElementById('zabel')) {
      st.weekSeen = w;
      this.persist();
      void this.zabelSay({ kicker: tr('SECTOR QUINTO · SEMANA {x1}', { x1: w + 1 }), lines: [wk.line], extra: `<div class="zb-dec"><b>${esc(wk.title)}</b><small>${tr('Para todos, hasta el jueves a las 12:00')}</small></div>`,
        buttons: [[tr('Entendido'), 'blue', 'ok'], [tr('Ver el Sector'), '', 'go']] }).then((v) => { if (v === 'go') void this.sectorScreen(); });
    }
    return this.sectorLast;
  }

  /** a collected week: who won, what came in */
  private sectorPrizeModal(r: SectorPrize, got: ReturnType<typeof paySectorPrize>) {
    const side = SIDES[r.side], other = SIDES[r.side === 'sector' ? 'resistencia' : 'sector'], logo = this.m.sector?.[r.winner === 'empate' ? r.side : r.winner];
    sfx(r.won ? 'legend' : 'buy');
    if (r.won && this.save.settings.particles !== 'desactivado') confetti(120);
    const title = r.winner === 'empate' ? tr('¡Empate! Los dos bandos ganan la semana') : r.won ? tr('¡{sideName} gana la semana!', { sideName: side.name }) : tr('Esta semana gana {otherName}', { otherName: other.name });
    document.body.insertAdjacentHTML('beforeend', `<div class="gk-unlock rs-end sq-end" id="sqend"><div class="gk-u-in">
      <span class="gk-u-rays"></span>${logo ? `<img class="sq-end-logo" src="${logo}" alt="">` : ''}
      <small>${tr('SECTOR QUINTO · SEMANA {x1} · TU BANDO: {x2}', { x1: r.week + 1, x2: esc(side.name.toUpperCase()) })}</small><b>${esc(title)}</b>
      <div class="rs-gifts"><span><b>${r.tokens}</b> ${tr('fichas')}</span><span><b>${r.coins.toLocaleString(locale())}</b> ◉</span>
        ${got.players.map((x) => `<span>${this.mug(x.player.id, 32)}<b>${esc(x.player.name)}</b>${x.isNew ? tr(' ¡nuevo!') : tr(' +1 copia')}</span>`).join('')}</div>
      ${got.frame ? `<div class="rs-extra"><span class="rs-pn">${this.framed(this.frameFace(), side.frame)}<small>${esc(PENNANT_BY_ID.get(side.frame)?.name ?? '')}</small></span></div>` : ''}
      ${r.won ? '' : `<p class="note">${tr('Por jugar con tu bando esta semana. ¡A por la siguiente!')}</p>`}
      <div class="gk-u-btns"><button class="btn" id="sqok">${tr('¡Vamos!')}</button></div></div></div>`);
    document.getElementById('sqok')!.addEventListener('click', () => document.getElementById('sqend')?.remove());
  }

  /** the event's screen: the week's decree, the two sides and their standing, the prizes, past weeks, joining */
  async sectorScreen() {
    setMusicContext('menu');
    this.show(`<div class="screen sq-screen">${this.titlebar(tr('Sector Quinto'), 'Menú')}<div id="sqbody"><div class="note">${tr('Cargando…')}</div></div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    const st = sectorOf(this.save);
    if (!st.introSeen) {
      st.introSeen = true;
      this.persist();
      await this.zabelSay({ kicker: tr('SECTOR QUINTO'), lines: [tr('El fútbol necesita orden. A partir de hoy, el Sector Quinto decide cómo se juega cada partido.'),
        tr('Únete a nosotros… o intenta resistir. Cada semana veremos qué bando juega mejor.')], buttons: [[tr('Continuar'), 'blue', 'ok']] });
    }
    const s = await this.sectorSync(true);
    const body = document.getElementById('sqbody');
    if (!body) return;
    const now = serverNow(), w = sectorWeek(now), wk = weeklyDecree(now), logos = this.m.sector;
    const mine = s?.side ?? st.side ?? null;
    const z = this.m.goCoaches?.find((c) => c.id === 'zabel');
    const card = (id: SideId) => {
      const d = SIDES[id], can = s?.canJoin[id] ?? false;
      const join = mine ? (mine === id ? `<em class="sq-you">${tr('TU BANDO')}</em>` : '') : !signedIn() ? ''
        : `<button class="btn${can ? '' : ' off'}" data-join="${id}" ${can ? '' : 'disabled'}>${can ? `Unirme a ${esc(d.short)}` : tr('Va por delante: entra en el otro')}</button>`;
      return `<div class="sq-side s-${id}${mine === id ? ' mine' : ''}" style="--sc:${d.color}">${logos ? `<img class="sq-logo" src="${logos[id]}" alt="">` : ''}
        <b>${esc(d.name)}</b><small>${esc(d.motto)}</small><span class="sq-n">${s ? (s.members[id] === 1 ? tr('1 miembro') : tr('{members} miembros', { members: s.members[id] })) : ''}</span>
        <div class="sq-stars">${d.players.map((pid) => { const p = this.byId.get(pid); return p ? `<span class="r-${p.rarity}" title="${esc(p.name)}">${this.mug(pid, 44)}</span>` : ''; }).join('')}</div>${join}</div>`;
    };
    const a = { sector: s?.avg.sector ?? 0, resistencia: s?.avg.resistencia ?? 0 }, tot = Math.max(1, a.sector + a.resistencia);
    const left = w !== null ? this.leftText(sectorWeekEnd(w) - +now) : '';
    const frame = (id: SideId) => `<span class="sq-fr">${this.framed(this.frameFace(), SIDES[id].frame)}</span>`;
    body.innerHTML = `
      ${wk ? `<section class="sq-dec">${z ? `<img class="sq-zb" src="${z.face}" alt="">` : ''}<div><small>${tr('DECRETO DE LA SEMANA {x1} · SE CUENTA EN {x2}', { x1: (w ?? 0) + 1, x2: esc(left.toUpperCase()) })}</small>
        <b>${esc(wk.title.replace('Decreto semanal: ', ''))}</b><p>«${esc(wk.line)}»</p></div></section>` : `<p class="note">${tr('El Sector Quinto ha terminado esta temporada.')}</p>`}
      <section class="sq-sides">${card('sector')}<span class="sq-vs">${this.uiPiece('vs') || 'VS'}</span>${card('resistencia')}</section>
      ${s && w !== null ? `<section class="sq-stand"><small>${tr('ESTA SEMANA · MEDIA POR JUGADOR ACTIVO')}</small>
        <div class="sq-bar"><i class="b-sector" style="width:${(a.sector / tot * 100).toFixed(1)}%"></i><i class="b-resistencia" style="width:${(a.resistencia / tot * 100).toFixed(1)}%"></i></div>
        <div class="sq-nums"><span><b>${a.sector.toLocaleString(locale())}</b> ${tr('· {sector} activos', { sector: s.active.sector })}</span><span>${tr('{resistencia} activos ·', { resistencia: s.active.resistencia })} <b>${a.resistencia.toLocaleString(locale())}</b></span></div>
        ${mine ? `<p class="sq-me">${tr('{x1} <b>{x2}</b> · suma ganando partidas (rebelarte da ×{x3})', { x1: tr('Tus puntos esta semana:'), x2: s.myPoints.toLocaleString(locale()), x3: String(REBEL_POINTS).replace('.', ',') })}</p>` : ''}</section>` : ''}
      <section class="sq-prizes"><small>${tr('PREMIOS DE CADA SEMANA')}</small>
        <div><b>${tr('Bando ganador')}</b><span>${tr('{tokens} fichas · {x1} ◉ · una copia de sus tres estrellas · el marco del bando (la primera vez)', { tokens: WIN_PRIZE.tokens, x1: WIN_PRIZE.coins.toLocaleString(locale()) })}</span>${mine ? frame(mine) : `${frame('sector')}${frame('resistencia')}`}</div>
        <div><b>${tr('Bando perdedor')}</b><span>${tr('{tokens} fichas · {x1} ◉ si jugaste esa semana', { tokens: LOSE_PRIZE.tokens, x1: LOSE_PRIZE.coins.toLocaleString(locale()) })}</span></div></section>
      ${s?.results.length ? `<section class="sq-hist"><small>${tr('SEMANAS ANTERIORES')}</small>${s.results.map((r) => `<div><b>${tr('Semana {x1}', { x1: r.week + 1 })}</b><span>${r.winner === 'empate' ? 'Empate' : `Gana ${esc(SIDES[r.winner].name)}`}</span><em>${r.sector.toLocaleString(locale())} – ${r.resistencia.toLocaleString(locale())}</em></div>`).join('')}</section>` : ''}
      <p class="note">${tr('{x1}El bando es para toda la temporada y no se puede cambiar. Para que la lucha sea justa, el bando que vaya por delante en miembros no admite a nadie más hasta que el otro lo alcance. Cuentan las victorias de partidas normales (sin cooperativo, Road, clan ni entrenamiento).', { x1: !signedIn() ? tr('Para elegir bando necesitas conectar tu cuenta (Perfil): los bandos se cuentan en el servidor. ') : '' })}</p>`;
    this.on('[data-join]', 'click', (_e, el) => void this.sectorJoinFlow(el.dataset.join as SideId));
  }

  private async sectorJoinFlow(id: SideId) {
    const d = SIDES[id];
    const ok = await this.zabelSay({ kicker: tr('UNA DECISIÓN PARA TODA LA TEMPORADA'), lines: [tr('¿{x1}? Piénsalo bien: no podrás cambiar de bando hasta que termine la temporada.', { x1: d.name })],
      buttons: [[tr('Sí, {x1}', { x1: esc(d.short) }), 'blue', 'ok'], [tr('Pensarlo'), 'small ghost', 'no']] });
    if (ok !== 'ok') return;
    try {
      await sectorJoin(id);
      sectorOf(this.save).side = id;
      this.persist();
      sfx('legend');
      await this.zabelSay({ kicker: d.name.toUpperCase(), lines: id === 'sector'
        ? [tr('Bienvenido al Sector Quinto. Aquí el fútbol se juega como yo digo.'), tr('Acata mis decretos y tu bando ganará.')]
        : [tr('La Resistencia… Veremos cuánto aguanta vuestro viento.'), tr('Rebélate si quieres: el Sector Quinto también sabe jugar duro.')], buttons: [[tr('¡A jugar!'), 'blue', 'ok']] });
    } catch (e) {
      const m = (e as Error).message;
      this.toast(/side_full/.test(m) ? tr('{dName} va por delante en miembros: ahora solo se puede entrar en el otro bando.', { dName: d.name })
        : /already_in_side/.test(m) ? tr('Ya tienes bando.') : /no_username/.test(m) ? tr('Primero reserva tu nombre en Perfil.') : /sector_closed/.test(m) ? tr('El Sector Quinto no está abierto ahora.') : tr('No se pudo unir al bando. Inténtalo de nuevo.'), 5000);
    }
    this.sectorAt = 0;
    void this.sectorScreen();
  }

  /** 2.02: the Jadens given for clears made under the old Road rule, said once the menu is up */
  private jadenNotice(n: number) {
    if (n > 0) window.setTimeout(() => this.toast(tr('Road to Fútbol Frontier: ahora Jaden sale a las 3 victorias en Máxima y otra copia cada 3. Por tus victorias recibes {x1}.', { x1: n === 1 ? 'a Jaden Evans' : tr('{n} Jaden Evans (él y sus copias)', { n }) }), 7000), 2500);
  }

  /** 2.02: the run's recording goes to the server in the background (a failure only loses this replay) */
  private sendReplay(r: RunResult & { level: number }) {
    // 2.02 Métricas: which spirit played and what its ultimates did (added up per day on the server, no account kept)
    const sp = this.arena()?.spiritStats();
    if (sp && r.timeSec >= 30 && onlineConfigured() && signedIn()) void recordSpiritRun(sp.spirit, sp.casts, sp.damage).catch((e) => console.warn('[spirits]', e));
    const rec = this.arena()?.takeReplay();
    if (!rec || r.timeSec < 60 || !r.runId) return;
    const runId = r.runId;
    void rec.finish()
      .then((blob) => uploadReplay(runId, blob, { map: r.mapId, rank: r.rank ?? 'C', timeSec: r.timeSec, victory: r.victory, kills: r.kills, level: r.level,
        captainId: r.captainId ?? null, team: r.teamIds ?? [], version: PUBLIC_VERSION }))
      .catch((e) => console.warn('[replay]', e));
  }

  /** 2.02 (admin): the recorded runs, newest first, filtered by player */
  private async adminReplaysView(user = '') {
    const box = document.getElementById('aplist');
    if (!box) return;
    box.className = '';
    box.innerHTML = `<div class="rp-bar"><input id="rpuser" placeholder="${tr('Usuario (vacío = todos)')}" value="${esc(user)}" maxlength="20" autocomplete="off">
      <button class="btn small blue" id="rpfind">${tr('Buscar')}</button><span class="spacer"></span><button class="btn small" id="rpprune">${tr('Borrar las de más de 30 días (no las del ranking)')}</button></div>
      <div id="rprows" class="note">${tr('Cargando…')}</div>`;
    const find = () => { void this.adminReplaysView((document.getElementById('rpuser') as HTMLInputElement).value.trim()); };
    document.getElementById('rpfind')!.addEventListener('click', find);
    document.getElementById('rpuser')!.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') find(); });
    const prune = document.getElementById('rpprune') as HTMLButtonElement;
    prune.addEventListener('click', async () => {
      if (!prune.classList.contains('sure')) { prune.classList.add('sure'); prune.textContent = tr('¿Seguro? Pulsa otra vez'); return; }
      prune.disabled = true;
      try { this.toast(tr('{x1} repeticiones borradas', { x1: await adminPruneReplays(30) })); } catch (e) { this.toast((e as Error).message); }
      void this.adminReplaysView(user);
    });
    const list = document.getElementById('rprows')!;
    try {
      const rows = await adminReplays(user || null, 150);
      if (!document.getElementById('rprows')) return;
      if (!rows.length) { list.textContent = user ? tr('No hay repeticiones de {user}.', { user }) : tr('Aún no hay repeticiones: se graban las partidas en solitario de quien juega con sesión iniciada.'); return; }
      const mapName = (id: string) => this.m.maps.find((m) => m.id === id)?.name ?? id;
      const kb = rows.reduce((n, r) => n + r.bytes, 0) / 1024;
      list.className = '';
      list.innerHTML = `<p class="note">${tr('{rowsLength} repeticiones · {x1} en total. Cada jugador guarda sus 3 últimas y las de sus marcas del ranking.', { rowsLength: rows.length, x1: kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.round(kb)} KB` })}</p>
        <div class="ap-table rp-table"><div class="ap-row ap-head"><span>${tr('Usuario')}</span><span>${tr('Fecha')}</span><span>${tr('Arena')}</span><span>${tr('Rango')}</span><span>${tr('Duración')}</span><span>${tr('Resultado')}</span><span>${tr('Capitán')}</span><span></span></div>
        ${rows.map((r, i) => { const cap = r.captain_id !== null ? this.byId.get(r.captain_id) : undefined; return `<div class="ap-row">
          <b>${esc(r.username)}</b><span>${new Date(r.created_at).toLocaleString(locale(), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
          <span>${esc(mapName(r.map))}</span><span><span class="rank-btn r-${esc(r.rank)} rp-rank">${rankMark(r.rank)}</span></span><span>${fmtTime(r.time_sec)}</span>
          <span class="${r.victory ? 'rp-win' : 'rp-loss'}">${tr('{x1} · Nv {level}', { x1: r.victory ? 'Victoria' : 'Derrota', level: r.level })}</span><span class="rp-cap">${cap ? `${this.mug(cap.id, 24)}${esc(cap.name)}` : '—'}</span>
          <span><button class="btn small blue" data-rp="${i}">${tr('▶ Ver')}</button></span></div>`; }).join('')}</div>`;
      this.on('[data-rp]', 'click', (_e, el) => { void this.replayViewer(rows[Number(el.dataset.rp)], user); }, list);
    } catch (e) { list.textContent = /forbidden/.test((e as Error).message) ? tr('No tienes permiso para ver este panel.') : tr('No se pudo cargar: {x1}', { x1: (e as Error).message }); }
  }

  /** a line of the replay's log, or null for what is not worth a line (shots: they are seen on the pitch) */
  private replayEventText(e: ReplayEvent): string | null {
    const who = (id: unknown) => this.byId.get(Number(id))?.name ?? `#${id}`;
    const tech = (id: unknown, i: unknown) => this.byId.get(Number(id))?.techniques[Number(i)]?.name ?? 'técnica';
    switch (e.k) {
      case 'card': {
        const c = e.card as { kind: string; playerId?: number; tech?: number; toLevel?: number; id?: string; amount?: number };
        const txt = c.kind === 'recruit' ? tr('Ficha a {who}', { who: who(c.playerId) })
          : c.kind === 'learn' ? `${who(c.playerId)} aprende ${tech(c.playerId, c.tech)}`
          : c.kind === 'upgrade' ? `${tech(c.playerId, c.tech)} (${who(c.playerId)}) a Nv ${c.toLevel}`
          : c.kind === 'combo' ? `Combinada ${COMBOS.find((x) => x.id === c.id)?.name ?? c.id} Nv ${c.toLevel}`
          : c.kind === 'heal' ? tr('+{x1}% de vida', { x1: Math.round((c.amount ?? 0) * 100) })
          : modDef(String(c.id))?.label ?? String(c.id);
        return `<b class="rl-card">${tr('Nv {lv}', { lv: e.lv })}</b> ${esc(txt)}`;
      }
      case 'hurt': return e.atk === 'entrada' && e.dmg < 15 ? null : `<b class="rl-hurt">−${e.dmg}</b> ${esc(e.by || 'Rival')} · ${esc(e.atk)}`;
      case 'boss': return `<b class="rl-boss">${tr('JEFE')}</b> ${tr('¡Llega {eName}!', { eName: esc(e.name) })}`;
      case 'ult': return `<b class="rl-ult">${tr('ULTI')}</b> ${esc(who(e.id))}`;
      case 'formation': return `<b class="rl-form">${tr('Formación')}</b> ${esc(FORMATIONS[e.f as FormationId]?.label ?? e.f)}`;
      case 'end': return `<b class="${e.win ? 'rl-win' : 'rl-hurt'}">${tr('FIN')}</b> ${tr('{x1} · {x2} rivales · Nv {level}', { x1: e.win ? 'Victoria' : 'Derrota', x2: e.kills.toLocaleString(locale()), level: e.level })}`;
      default: return null;
    }
  }

  /** 2.02 (admin): watching one recorded run, with play/pause, speed, the timeline and a log of what happened */
  private async replayViewer(row: ReplayRow, backUser: string) {
    this.stopScenes();
    const cap = row.captain_id !== null ? this.byId.get(row.captain_id) : undefined;
    const mapName = this.m.maps.find((m) => m.id === row.map)?.name ?? row.map;
    this.show(`<div class="rplay" id="rplay">${this.titlebar(tr('Repetición'), tr('Panel'))}
      <div class="rp-info">${cap ? `<span class="rp-mug">${this.mug(cap.id, 40)}</span>` : ''}<span><b>${esc(row.username)}</b><small>${tr('{mapName} · Rango {rank} · {x1} · v{version}', { mapName: esc(mapName), rank: esc(row.rank), x1: new Date(row.created_at).toLocaleString(locale()), version: esc(row.version) })}</small></span></div>
      <div class="rp-log" id="rplog"></div>
      <div class="rp-load" id="rpload">${tr('Descargando la repetición…')}</div>
      <div class="rp-ctl" id="rpctl" hidden>
        <button class="btn small blue rp-play" id="rpplay" title="${tr('Espacio')}">❚❚</button>
        <span class="rp-time" id="rptime">0:00</span>
        <div class="rp-track"><div class="rp-marks" id="rpmarks"></div><input type="range" id="rpseek" min="0" max="1" step="0.1" value="0"></div>
        <div class="seg rp-speed" id="rpspeed">${[1, 2, 4, 8].map((x) => `<button data-x="${x}" class="${x === 1 ? 'on' : ''}">×${x}</button>`).join('')}</div>
        <div class="rp-hp" title="${tr('Vida del equipo')}"><i id="rphp"></i></div>
      </div></div>`, 'replay-mode');
    const key = this.screenKey;
    const keys = new AbortController();
    const leave = () => { keys.abort(); this.stopScenes(); void this.adminPlayers('replays').then(() => { if (backUser) void this.adminReplaysView(backUser); }); };
    this.on('[data-back]', 'click', leave);
    const load = document.getElementById('rpload')!;
    let rp: Awaited<ReturnType<typeof readReplay>>;
    try { rp = await readReplay(await replayFile(row.path)); } catch (e) { load.textContent = (e as Error).message; return; }
    if (this.screenKey !== key) return;
    load.remove();
    document.getElementById('rpctl')!.hidden = false;
    const seek = document.getElementById('rpseek') as HTMLInputElement, time = document.getElementById('rptime')!, play = document.getElementById('rpplay')!;
    const hp = document.getElementById('rphp')!, log = document.getElementById('rplog')!;
    seek.max = String(rp.duration);
    const dur = Math.max(1, rp.duration);
    // the timeline: bosses, cards and the hard hits
    document.getElementById('rpmarks')!.innerHTML = rp.events.filter(({ e }) => e.k === 'boss' || e.k === 'card' || (e.k === 'hurt' && e.dmg >= 15))
      .map(({ t, e }) => `<i class="rm-${e.k}" style="left:${(t / dur * 100).toFixed(2)}%"></i>`).join('');
    const scene = () => this.game.scene.getScene('Replay') as ReplayScene | null;
    let dragging = false;
    const init: ReplayInit = {
      manifest: this.m, replay: rp, roster: this.byId, settings: this.save.settings,
      onTick: (s) => {
        time.textContent = `${fmtTime(s.t)} / ${fmtTime(s.duration)}`;
        if (!dragging) seek.value = String(s.t);
        play.textContent = s.playing ? '❚❚' : '▶';
        hp.style.width = `${Math.max(0, Math.min(100, (s.hp / Math.max(1, s.max)) * 100))}%`;
      },
      onEvent: (t, e) => {
        const txt = this.replayEventText(e);
        if (!txt) return;
        log.insertAdjacentHTML('afterbegin', `<div><em>${fmtTime(t)}</em> ${txt}</div>`);
        while (log.children.length > 8) log.lastElementChild!.remove();
      },
    };
    this.game.scene.start('Replay', init);
    const toggle = () => { const s = scene(); if (!s) return; if (!s.playing && seek.valueAsNumber >= rp.duration - 0.1) s.seek(0); s.playing = !s.playing; };
    play.addEventListener('click', toggle);
    seek.addEventListener('input', () => { dragging = true; scene()?.seek(seek.valueAsNumber); log.innerHTML = ''; });
    seek.addEventListener('change', () => { dragging = false; });
    this.on('#rpspeed button', 'click', (_e, el) => {
      const s = scene(); if (s) s.speed = Number(el.dataset.x);
      document.querySelectorAll('#rpspeed button').forEach((b) => b.classList.toggle('on', b === el));
    });
    document.addEventListener('keydown', (e) => {
      if (this.screenKey !== key) { keys.abort(); return; }
      if ((e.target as HTMLElement).closest('input:not([type=range]), textarea')) return;
      const s = scene();
      if (!s) return;
      if (e.key === ' ') { e.preventDefault(); toggle(); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); s.seek(seek.valueAsNumber + (e.key === 'ArrowRight' ? 5 : -5)); log.innerHTML = ''; }
    }, { signal: keys.signal });
  }

  /** Métricas: activity per Madrid day, peak hours, retention and what people play. Plain CSS bars, no chart library. */
  private async adminMetricsView(days: number) {
    const box = document.getElementById('aplist')!;
    try {
      const [m, sp] = await Promise.all([adminMetrics(days), adminSpiritStats(days).catch(() => [] as SpiritStat[])]);
      if (!document.getElementById('aplist')) return;
      const n = (v: number) => v.toLocaleString(locale());
      const pct = (a: number, b: number) => b ? `${Math.round((a / b) * 100)} %` : '—';
      const tile = (v: string, t: string) => `<div class="ap-tile"><b>${v}</b><span>${t}</span></div>`;
      const sum = (k: 'new' | 'players' | 'runs') => m.daily.reduce((a, d) => a + d[k], 0);
      const today = m.daily[m.daily.length - 1];
      const step = Math.max(1, Math.ceil(m.daily.length / 8));
      const cols = (vals: number[], labels: string[], tips: string[]) => {
        const max = Math.max(1, ...vals);
        return `<div class="mt-cols">${vals.map((v, i) => `<div class="mt-col" title="${esc(tips[i])}"><i style="height:${Math.round((v / max) * 100)}%"></i><small>${esc(labels[i])}</small></div>`).join('')}</div>`;
      };
      const daily = (k: 'new' | 'players' | 'runs', title: string) => `<h4>${title} <small>${tr('(máx. {x1} · total {x2})', { x1: n(Math.max(0, ...m.daily.map((d) => d[k]))), x2: n(sum(k)) })}</small></h4>`
        + cols(m.daily.map((d) => d[k]),
          m.daily.map((d, i) => (m.daily.length - 1 - i) % step === 0 ? `${d.day.slice(8)}/${d.day.slice(5, 7)}` : ''),
          m.daily.map((d) => `${new Date(d.day + 'T12:00').toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' })}: ${d[k]}`));
      const rows = (items: { label: string; n: number }[]) => {
        const max = Math.max(1, ...items.map((x) => x.n)), tot = items.reduce((a, x) => a + x.n, 0);
        return items.length ? `<div class="mt-rows">${items.map((x) => `<div class="mt-row"><span>${esc(x.label)}</span><div><i style="width:${(x.n / max) * 100}%"></i></div><b>${n(x.n)} <small>${pct(x.n, tot)}</small></b></div>`).join('')}</div>` : `<p class="note">${tr('Sin datos todavía.')}</p>`;
      };
      const mapName = (id: string) => this.m.maps.find((x) => x.id === id)?.name ?? id;
      box.className = '';
      box.innerHTML = `<div class="seg small" id="mtdays">${[7, 30, 90].map((d) => `<button data-d="${d}" class="${d === days ? 'on' : ''}">${tr('{d} días', { d })}</button>`).join('')}</div>
        <div class="ap-tiles">${tile(n(m.online_now), 'conectados ahora')}${tile(n(m.online_1h), tr('conectados última hora'))}${tile(n(today.players), 'han jugado hoy')}${tile(n(today.runs), tr('partidas hoy'))}${tile(n(today.new), 'cuentas nuevas hoy')}${tile(pct(m.retention.d1, m.retention.d1_base), tr('vuelven al día siguiente ({d1}/{d1_base})', { d1: m.retention.d1, d1_base: m.retention.d1_base }))}${tile(pct(m.retention.d7, m.retention.d7_base), tr('siguen tras 7 días ({d7}/{d7_base})', { d7: m.retention.d7, d7_base: m.retention.d7_base }))}${tile(pct(m.totals.wins, m.totals.runs), tr('partidas ganadas'))}${tile(n(m.totals.pulls), tr('fichajes en la máquina'))}</div>
        ${daily('players', tr('Jugadores por día'))}${daily('runs', tr('Partidas por día'))}${daily('new', tr('Cuentas nuevas por día'))}
        <h4>${tr('Horas punta')} <small>${tr('(partidas de los últimos {days} días, hora de España)', { days: m.days })}</small></h4>
        ${cols(m.hours, m.hours.map((_, h) => h % 3 === 0 ? `${h}h` : ''), m.hours.map((v, h) => tr('{h}:00–{h}:59: {v} partidas', { h, v })))}
        <div class="mt-split"><div><h4>${tr('Arenas más jugadas')}</h4>${rows(m.maps.map((x) => ({ label: mapName(x.map), n: x.n })))}</div>
        <div><h4>${tr('Rangos')}</h4>${rows(m.ranks.map((x) => ({ label: tr('Rango {rank}', { rank: x.rank }), n: x.n })))}</div>
        <div><h4>${tr('Capitanes favoritos')}</h4>${rows(m.captains.map((x) => ({ label: this.byId.get(x.id)?.name ?? `#${x.id}`, n: x.n })))}</div></div>
        ${this.spiritMetrics(sp, days)}
        <h4>${tr('Comunidad')}</h4><div class="ap-tiles">${tile(n(m.social.friendships), 'amistades')}${tile(n(m.social.clans), 'clanes')}${tile(n(m.social.clan_members), tr('miembros de clan'))}${tile(n(m.social.coop_7d), tr('partidas co-op (7 días)'))}${tile(n(m.social.tierlists), 'tierlists')}${tile(n(m.social.bugs_open), 'bugs abiertos')}${tile(n(m.social.ideas_open), 'ideas pendientes')}</div>
        <p class="note">${tr('Partidas por día, horas, arenas, rangos y capitanes salen de las partidas enviadas al ranking (solo cuentas con sesión; los invitados no cuentan). Arenas, rangos y capitanes son de todo el historial.')}</p>`;
      this.on('#mtdays button', 'click', (_e, el) => { void this.adminPlayers('metrics', Number(el.dataset.d)); });
    } catch (e) { box.textContent = /forbidden/.test((e as Error).message) ? tr('No tienes permiso para ver este panel.') : tr('No se pudo cargar: {x1}', { x1: (e as Error).message }); }
  }

  /** 3.0 Métricas del Modo Duelo (author: «pj más usados, victorias y eso»): matches against the CPU and online, the
   *  footballers and coaches most used with their win share, the levels, the story chapters and how online matches end.
   *  Admins also get into the mode from here before it opens (duel/open.ts). Admin-only text, in Spanish. */
  private async adminDuelView(days: number) {
    const box = document.getElementById('aplist')!;
    try {
      const m = await adminDuelMetrics(days);
      if (!document.getElementById('aplist')) return;
      const n = (v: number) => Number(v ?? 0).toLocaleString(locale());
      const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)} %` : '—');
      const tile = (v: string, t: string) => `<div class="ap-tile"><b>${v}</b><span>${t}</span></div>`;
      const name = (pid: number) => this.byId.get(pid)?.nickname ?? this.byId.get(pid)?.name ?? `#${pid}`;
      const rows = (items: { label: string; n: number; sub: string }[]) => {
        const max = Math.max(1, ...items.map((x) => x.n));
        return items.length ? `<div class="mt-rows">${items.map((x) => `<div class="mt-row"><span>${esc(x.label)}</span><div><i style="width:${(x.n / max) * 100}%"></i></div><b>${n(x.n)} <small>${esc(x.sub)}</small></b></div>`).join('')}</div>` : '<p class="note">Sin datos todavía.</p>';
      };
      const max = Math.max(1, ...m.daily.map((d) => d.cpu + d.pvp)), step = Math.max(1, Math.ceil(m.daily.length / 8));
      const cols = `<div class="mt-cols">${m.daily.map((d, i) => `<div class="mt-col" title="${esc(`${d.day}: ${d.cpu} contra la CPU · ${d.pvp} online · ${d.players} jugadores`)}"><i style="height:${Math.round(((d.cpu + d.pvp) / max) * 100)}%"></i><small>${(m.daily.length - 1 - i) % step === 0 ? `${d.day.slice(8)}/${d.day.slice(5, 7)}` : ''}</small></div>`).join('')}</div>`;
      const LV: Record<string, string> = { facil: 'Fácil', normal: 'Normal', dificil: 'Difícil' };
      const REASON: Record<string, string> = { win: 'Partida terminada', surrender: 'Rendición', gone: 'Rival desconectado' };
      const COACH = (id: string) => COACH_BY_ID.get(id)?.name ?? id;
      const t = m.totals, open = Date.now() >= Date.parse(m.opens_at);
      const top = [...m.players_top], best = top.filter((p) => p.n >= 10).sort((a, b) => b.wins / b.n - a.wins / a.n);
      const STORY = await import('../systems/duel/story').then((x) => x.STORY_CHAPTERS).catch(() => []);
      box.className = '';
      box.innerHTML = `<div class="seg small" id="mtdays">${[7, 30, 90].map((d) => `<button data-d="${d}" class="${d === days ? 'on' : ''}">${d} días</button>`).join('')}</div>
        <p class="note">${open ? 'El Modo Duelo está abierto para todos.' : `El Modo Duelo abre para todos el ${new Date(m.opens_at).toLocaleString(locale())}. Hasta entonces solo entran los admins.`}
          <button class="btn small" id="adduel">⚔️ Entrar al Modo Duelo</button></p>
        <div class="ap-tiles">${tile(n(t.cpu), 'duelos contra la CPU')}${tile(pct(t.cpu_wins, t.cpu), `ganados (${n(t.cpu_wins)})`)}${tile(n(t.players), 'jugadores distintos')}${tile(n(t.pvp), 'duelos online')}${tile(n(t.pvp_players), 'jugadores online')}${tile(n(t.coins), 'monedas pagadas')}${tile(t.turns_avg == null ? '—' : String(t.turns_avg), 'turnos de media')}${tile(n(t.merges), 'fusiones')}${tile(n(t.combos), 'combinadas')}${tile(n(t.ultis), 'ultis')}</div>
        <h4>Duelos por día <small>(CPU + online)</small></h4>${cols}
        <div class="mt-split"><div><h4>Futbolistas más usados <small>(CPU: tu equipo · online: los dos)</small></h4>${rows(top.slice(0, 15).map((p) => ({ label: name(p.id), n: p.n, sub: `${pct(p.wins, p.n)} gana · ${p.cpu} CPU / ${p.pvp} online` })))}</div>
        <div><h4>Los que más ganan <small>(10+ duelos)</small></h4>${rows(best.slice(0, 15).map((p) => ({ label: name(p.id), n: p.wins, sub: `de ${p.n} · ${pct(p.wins, p.n)}` })))}</div></div>
        <div class="mt-split"><div><h4>Dificultad contra la CPU</h4>${rows(m.levels.map((x) => ({ label: LV[x.level] ?? x.level, n: x.n, sub: `${pct(x.wins, x.n)} ganados` })))}</div>
        <div><h4>Entrenadores</h4>${rows(m.coaches.map((x) => ({ label: COACH(x.id), n: x.n, sub: `${pct(x.wins, x.n)} gana` })))}</div>
        <div><h4>Cómo acaban los online</h4>${rows(m.pvp_end.map((x) => ({ label: REASON[x.reason] ?? x.reason, n: x.n, sub: pct(x.n, t.pvp) })))}</div></div>
        <h4>Modo historia</h4>${rows(m.story.map((x) => ({ label: `${x.chapter} · ${STORY.find((c) => c.id === x.chapter)?.title ?? ''}`, n: x.players, sub: `jugadores lo superan · ${x.n} intentos · ${pct(x.wins, x.n)} ganados` })))}
        <p class="note">Solo cuentan los duelos de cuentas con sesión (los invitados no llegan al servidor). Los equipos y estadísticas se guardan desde la 3.0; los duelos online, desde que se terminan.</p>`;
      this.on('#mtdays button', 'click', (_e, el) => { void this.adminPlayers('duel', Number(el.dataset.d)); });
      this.on('#adduel', 'click', () => { setDuelAdmin(true); this.mainMenu(); this.duelScreen(); });
    } catch (e) { box.textContent = /forbidden/.test((e as Error).message) ? tr('No tienes permiso para ver este panel.') : tr('No se pudo cargar: {x1}', { x1: (e as Error).message }); }
  }

  /** 2.02 Métricas: the warrior spirits most played and the ones whose ultimates take the most health */
  private spiritMetrics(sp: SpiritStat[], days: number) {
    if (!sp.length) return `<h4>${tr('Espíritus guerreros')}</h4><p class="note">${tr('Sin datos todavía: se cuentan las partidas terminadas desde la 2.02.')}</p>`;
    const n = (v: number) => Math.round(v).toLocaleString(locale());
    const name = (id: string) => KESHIN_BY_ID.get(id as KeshinId)?.name ?? id;
    const list = (items: { id: string; v: number; sub: string }[]) => {
      const max = Math.max(1, ...items.map((x) => x.v));
      return `<div class="mt-rows">${items.map((x) => `<div class="mt-row"><span>${esc(name(x.id))}</span><div><i style="width:${(x.v / max) * 100}%"></i></div><b>${n(x.v)} <small>${esc(x.sub)}</small></b></div>`).join('')}</div>`;
    };
    const used = [...sp].sort((a, b) => b.runs - a.runs).map((x) => ({ id: x.spirit, v: x.runs, sub: tr('partidas · {n} ultis', { n: n(x.casts) }) }));
    const dmg = [...sp].filter((x) => x.casts > 0).sort((a, b) => b.damage / b.casts - a.damage / a.casts)
      .map((x) => ({ id: x.spirit, v: x.damage / x.casts, sub: tr('por ulti · {n} en total', { n: n(x.damage) }) }));
    return `<div class="mt-split"><div><h4>${tr('Espíritus más usados')} <small>${tr('({days} días)', { days })}</small></h4>${list(used)}</div>
      <div><h4>${tr('Espíritus que más vida quitan')} <small>${tr('(media por ulti)')}</small></h4>${dmg.length ? list(dmg) : `<p class="note">${tr('Aún nadie ha lanzado una ulti.')}</p>`}</div></div>
      <p class="note">${tr('Cuenta el espíritu activo del equipo (el primero por la izquierda) en cada partida terminada con sesión iniciada. El daño es el que hace el equipo en los 3 s siguientes a cada ulti.')}</p>`;
  }

  private adminBugDetail(r: BugRow, filter: BugFilter) {
    const box = document.createElement('div');
    box.className = 'tut-modal bug-modal';
    const f = (k: string, v: unknown) => v || v === 0 ? `<div><small>${k}</small>${esc(String(v))}</div>` : '';
    box.innerHTML = `<div class="panel bug-card wide"><h2>${esc(r.code)}</h2><h3>${esc(r.title)}</h3>
      <div class="bug-facts">${f('Categoría', r.category)}${f('Gravedad', r.severity)}${f('Versión', r.game_version)}${f('Compilación', r.build)}${f('Jugador', r.username)}${f('Navegador', r.browser)}${f('Sistema', r.os)}${f('Pantalla', r.screen)}${f('Arena', r.map)}${f('Dificultad', r.difficulty)}${f(tr('Tiempo (s)'), r.run_time_sec)}${f('Fecha', new Date(r.created_at).toLocaleString(locale()))}</div>
      <h4>${tr('Qué ha ocurrido')}</h4><p class="bug-text">${esc(r.description ?? '')}</p>${r.steps ? `<h4>${tr('Pasos')}</h4><p class="bug-text">${esc(r.steps)}</p>` : ''}
      <div id="adshot" class="note">${r.screenshot_path ? tr('Cargando captura…') : tr('Sin captura.')}</div>
      <h4>${tr('Estado')}</h4><div class="seg" id="adstatus">${Object.entries(STATUS_LABEL).map(([k, t]) => `<button data-v="${k}" class="${k === r.status ? 'on' : ''}">${t}</button>`).join('')}</div>
      <h4>${tr('Notas privadas')}</h4><textarea id="adnotes" rows="3" maxlength="4000">${esc(r.admin_notes ?? '')}</textarea>
      <h4>${tr('Respuesta al jugador')}</h4><textarea id="adreply" rows="3" maxlength="2000" placeholder="${tr('Le saldrá al jugador la próxima vez que abra el juego')}">${esc(r.reply ?? '')}</textarea>
      <p class="note">${tr('Al responder, o al marcarlo como corregido o descartado, el jugador recibe un aviso. Las notas privadas nunca las ve.')}</p>
      <div class="tut-nav"><button class="btn small blue" id="adclose">${tr('Cerrar')}</button><span class="spacer"></span><button class="btn" id="adsave">${tr('Guardar')}</button></div></div>`;
    document.body.appendChild(box);
    let status = r.status, url = '';
    if (r.screenshot_path) shotUrl(r.screenshot_path).then((u) => { url = u; box.querySelector('#adshot')!.innerHTML = `<a href="${u}" target="_blank" rel="noopener"><img class="bug-full" src="${u}" alt="${tr('Captura del reporte')}"></a>`; }).catch((e: Error) => { box.querySelector('#adshot')!.textContent = e.message; });
    const shut = () => { if (url) URL.revokeObjectURL(url); box.remove(); };
    box.querySelectorAll<HTMLElement>('#adstatus button').forEach((b) => b.addEventListener('click', () => { status = b.dataset.v!; box.querySelectorAll('#adstatus button').forEach((x) => x.classList.toggle('on', x === b)); }));
    box.querySelector('#adclose')!.addEventListener('click', shut);
    box.querySelector('#adsave')!.addEventListener('click', () => {
      adminUpdateBug(r.code, status, (box.querySelector('#adnotes') as HTMLTextAreaElement).value, (box.querySelector('#adreply') as HTMLTextAreaElement).value)
        .then(() => { shut(); this.toast(tr('Reporte actualizado')); void this.adminBugs(filter); }).catch((e: Error) => this.toast(e.message, 4000));
    });
  }

  // ------------------------------------------------------------- tutorial
  /**
   * Short visual tour; can be skipped at any step, and replayed from «¿Cómo se juega?» or the options.
   * 2.7 (author: «el tutorial se quedó atrás con las cosas nuevas»): rewritten. Only the captain takes damage (the old
   * «vida compartida» slide said otherwise), plus the warrior spirits' ultimates, altars and ranks; the last slide hands
   * over to the spotlight tour of the menu. Slides enter from the side they come from; ← → and swipes move between them.
   */
  tutorial(step = 0, dir = 1) {
    const squad = squadOf(this.save, this.byId);
    const cap = squad[0] ?? this.unlockedRoster()[0];
    const mate = squad[1] ?? this.unlockedRoster()[1];
    const mugs = squad.slice(0, 5).map((p, i) => `<span class="tut-pop" style="--i:${i}">${this.mug(p.id, 40)}</span>`).join('');
    const altars = ['entrenamiento', 'cofre', 'minijefe', 'defensa'] as const;
    const rankHue: Record<string, string> = { C: '#5ee05a', B: '#4fb3ff', A: '#ffb020', S: '#ff5a1f', X: '#ff2a6a', Z: '#b04aff', O: '#ffc83a' };
    const field = tr('EN EL CAMPO'), club = tr('EN EL MENÚ');
    const slides: { kicker: string; title: string; text: string; art: string }[] = [
      { kicker: field, title: tr('Sobrevive y gana'), text: tr('Aguanta las oleadas de rivales hasta que llegue el jefe y derrótalo. Solo tu capitán recibe daño: los compañeros son invulnerables y atacan por su cuenta. Si su vida llega a cero, pierdes (pero te quedas las monedas).'),
        art: cap ? `<div class="tut-hero">${this.mug(cap.id, 96)}${charCanvas(cap.id, 3, 12)}</div><div class="tut-caphp"><small>${tr('CAPITÁN')}</small><div class="tut-hp"><i></i></div></div>` : '' },
      { kicker: field, title: tr('Muévete'), text: tr('WASD o flechas, el joystick táctil o el mando. Las técnicas se lanzan solas: tú solo te colocas. ¡Prueba a mover a tu capitán!'),
        art: `<div class="tut-pitch" id="tutpitch"><span class="tut-ball" id="tutball">${cap ? charCanvas(cap.id, 2, 12) : '⚽'}</span></div><div class="keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></div>` },
      { kicker: field, title: tr('Ficha en la partida'), text: tr('Empiezas solo con el capitán. Al subir de nivel aparecen cartas para fichar a tus candidatos de Mi Equipo (máximo {MAX_TEAM} en el campo).', { MAX_TEAM }),
        art: `<div class="tut-row"><span class="tut-card tut-pop" style="--i:0">${mate ? this.mug(mate.id, 40) : ''}<b>${tr('¡NUEVO FICHAJE!')}</b></span><span class="tut-card tut-pop" style="--i:1">${this.icon(ICON.manual.tiro, 2)}<b>${tr('MEJORA · TIRO')}</b></span><span class="tut-card tut-pop" style="--i:2">${this.icon(ICON.riceBall, 2)}<b>${tr('OBJETO')}</b></span></div>` },
      { kicker: field, title: tr('Supertécnicas'), text: tr('Tiro, regate, defensa y parada atacan solas; los talentos son pasivos. Cada carta de mejora las sube de nivel y a nivel 10 evolucionan. Si varios compañeros tienen sus técnicas al nivel justo, aparece la carta de una técnica combinada.'),
        art: `<div class="tut-row">${(['tiro', 'regate', 'defensa', 'parada', 'talento'] as const).map((t, i) => `<span class="tut-type tut-pop" style="--i:${i}">${this.icon(ICON.manual[t], 3)}<small>${TYPE_LABEL[t]}</small></span>`).join('')}</div>
          <div class="tut-row"><span class="tut-chip">${tr('Nv. 10 → EVOLUCIÓN')}</span><span class="tut-chip hot">${tr('¡TÉCNICA COMBINADA!')}</span></div>` },
      { kicker: field, title: tr('Espíritus Guerreros'), text: tr('Si un futbolista tiene su Espíritu Guerrero desbloqueado, en el campo carga una ulti. Cuando brille, pulsa R, Y en el mando o su botón en pantalla. Los golpes encadenados (¡GENIAL!, ¡BRUTAL!…) la cargan antes.'),
        art: `<div class="tut-ult"><span class="tut-ring"></span>${this.m.eg ? `<img src="${this.m.eg.insignia}" alt="">` : uiIcon('fire')}</div><div class="keys"><kbd>R</kbd><kbd class="pad">Y</kbd></div>` },
      { kicker: field, title: tr('Formaciones'), text: tr('Teclas 1, 2 y 3 (o los botones LB y RB del mando). Ofensiva: más daño y más riesgo. Equilibrada: técnicas combinadas más fuertes. Defensiva: menos daño recibido. Toca una:'),
        art: `<div class="tut-row" id="tutform">${FORMATION_ORDER.map((f) => `<button class="tut-f" data-f="${f}">${FORMATION_ICON(f, 56)}<small>[${FORMATIONS[f].key}] ${FORMATIONS[f].label}</small></button>`).join('')}</div><div class="note" id="tutfdesc"></div>` },
      { kicker: field, title: tr('Altares'), text: tr('A veces aparece una zona marcada en el campo. Entra en ella para empezar un reto (entrenar, defender, abrir un cofre, un minijefe…) y llevarte un premio. Si la ignoras, no pasa nada.'),
        art: `<div class="tut-altar"><i></i><i></i><b>${ALTAR_ICON.cofre}</b></div><div class="tut-row">${altars.map((a, i) => `<span class="tut-chip tut-pop" style="--i:${i};--ac:#${ALTAR_COLOR[a].toString(16).padStart(6, '0')}">${ALTAR_ICON[a]} ${esc(ALTAR_LABEL[a])}</span>`).join('')}</div>` },
      { kicker: field, title: tr('Objetos y experiencia'), text: tr('Chispa verde, balón azul y rayo dorado dan experiencia (de menos a más). La comida cura y los objetos especiales te ayudan un rato.'),
        art: `<div class="tut-row"><span class="orb o0 tut-pop" style="--i:0"></span><span class="orb o1 tut-pop" style="--i:1"></span><span class="orb o2 tut-pop" style="--i:2"></span>${this.icon(206, 3)}${this.icon(303, 3)}</div>` },
      { kicker: field, title: tr('Rangos de dificultad'), text: tr('Antes de cada partida eliges arena y rango. C es el más fácil y Ω el más difícil: cuanto más alto, más monedas y fichas. Ganar en X, Z o Ω da Fichas EG para los Espíritus. Gana una arena para abrir la siguiente.'),
        art: `<div class="tut-row tut-ranks">${RANK_ORDER.map((r, i) => `<span class="tut-rank tut-pop" style="--i:${i};--rk:${rankHue[r]}">${rankMark(r)}</span>`).join('')}</div><div class="tut-row"><span class="tut-chip">${tr('X · Z · Ω → {x1} Fichas EG', { x1: this.egIcon(14) })}</span></div>` },
      { kicker: club, title: tr('Tu club te espera'), text: tr('Entre partidas está el menú: allí fichas, haces a tu equipo más fuerte para siempre y compites con todo el mundo. ¿Te enseñamos dónde está cada cosa?'),
        art: `<div class="tut-row">${mugs}</div><div class="tut-row"><span class="tut-chip big tut-pop" style="--i:3">${uiIcon('team')}${tr('TU CLUB')}</span><span class="tut-chip big tut-pop" style="--i:4">${uiIcon('capsule')}${tr('FICHAJES')}</span><span class="tut-chip big tut-pop" style="--i:5">${uiIcon('crown')}${tr('COMPETICIÓN')}</span></div>` },
    ];
    step = Math.max(0, Math.min(step, slides.length - 1));
    const s = slides[step];
    const last = step >= slides.length - 1;
    document.getElementById('tut')?.remove();
    const box = document.createElement('div');
    box.id = 'tut';
    box.className = 'tut-modal gd-layer';
    box.innerHTML = `<div class="tut-card-main panel ${dir < 0 ? 'from-l' : 'from-r'}"><div class="tut-bar"><b style="width:${(step + 1) / slides.length * 100}%"></b></div>
      <div class="tut-step"><small>${esc(s.kicker)}</small>${step + 1}/${slides.length}</div><h2>${esc(s.title)}</h2>
      <div class="tut-art">${s.art}</div><p>${esc(s.text)}</p>
      <div class="tut-dots">${slides.map((_, i) => `<i class="${i === step ? 'on' : i < step ? 'done' : ''}"></i>`).join('')}</div>
      <div class="tut-nav"><button class="btn small blue" id="tutskip">${last ? tr('Ahora no') : tr('Saltar tutorial')}</button><span class="spacer"></span>
        ${step ? `<button class="btn small blue" id="tutprev">${tr('◀ Atrás')}</button>` : ''}<button class="btn" id="tutnext">${last ? tr('Enséñame el menú ▶') : tr('Siguiente ▶')}</button></div></div>`;
    document.body.appendChild(box);
    mountPreviews();
    const close = (state: 'hecho' | 'omitido') => {
      window.removeEventListener('keydown', keys);
      box.remove();
      if (this.save.tutorial !== 'hecho') this.save.tutorial = state;
      this.persist();
    };
    const goto = (i: number) => { window.removeEventListener('keydown', keys); this.tutorial(i, i < step ? -1 : 1); };
    // the movement slide is playable: the captain follows WASD/arrows inside its little pitch
    let bx = 50, by = 50;
    const moving = !!document.getElementById('tutball');
    const keys = (e: KeyboardEvent) => {
      const k = moveKey(e);
      const ball = document.getElementById('tutball');
      if (ball && ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        bx = Math.max(5, Math.min(95, bx + (k === 'd' || k === 'arrowright' ? 6 : k === 'a' || k === 'arrowleft' ? -6 : 0)));
        by = Math.max(10, Math.min(90, by + (k === 's' || k === 'arrowdown' ? 8 : k === 'w' || k === 'arrowup' ? -8 : 0)));
        ball.style.left = `${bx}%`; ball.style.top = `${by}%`;
        if (k === 'a' || k === 'arrowleft') ball.classList.add('flip');
        if (k === 'd' || k === 'arrowright') ball.classList.remove('flip');
        e.preventDefault();
        return;
      }
      if (k === 'enter') document.getElementById('tutnext')?.click();
      if (!moving && k === 'arrowright' && !last) goto(step + 1);
      if (!moving && k === 'arrowleft' && step) goto(step - 1);
      if (k === 'escape') close('omitido');
    };
    window.addEventListener('keydown', keys);
    // swipes on touch screens (not on the playable pitch)
    let sx = 0, sy = 0;
    box.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
    box.addEventListener('pointerup', (e) => {
      if ((e.target as HTMLElement).closest('#tutpitch')) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0 && !last) goto(step + 1); else if (dx > 0 && step) goto(step - 1); }
    });
    box.querySelectorAll<HTMLElement>('.tut-f').forEach((b) => b.addEventListener('click', () => {
      box.querySelectorAll('.tut-f').forEach((x) => x.classList.toggle('on', x === b));
      document.getElementById('tutfdesc')!.textContent = FORMATIONS[b.dataset.f as FormationId].description;
    }));
    box.querySelectorAll<HTMLElement>('.tut-dots i').forEach((d, i) => d.addEventListener('click', () => { if (i !== step) goto(i); }));
    document.getElementById('tutskip')!.addEventListener('click', () => close(last ? 'hecho' : 'omitido'));
    document.getElementById('tutprev')?.addEventListener('click', () => goto(step - 1));
    document.getElementById('tutnext')!.addEventListener('click', () => {
      if (last) { close('hecho'); this.menuTour(); return; }
      goto(step + 1);
    });
  }

  // ------------------------------------------------------------- play flow: Mi Equipo -> arena -> run (team starts with the captain only)
  /** Fix 1.31: the team synergies of the seven candidates, big and clear (element resonance, club chemistry, captain).
   *  16.7 (author: «haz más bonita cómo se expresan las técnicas combinadas, los elementos y sinergias»): combined
   *  techniques as duo/trio cards joined by an energy beam (it runs when the combination is ready), resonances as
   *  gauges with their two steps (3 → +8%, 5 → +15%) marked, and ForgeGUI pixel emblems on each block */
  /** 16.7 (author: «antes de entrar al juego debería aparecer la Z y entonces hacer la animación, y en el menú que no esté
   *  animado, y que se junten bien las letras con la Z»): the game's logo, from the art in public/art/logo */
  private artLogo(intro = false, extra = '') {
    return `<h1 class="lg-art${intro ? ' lg-intro' : ''}" aria-label="InaZurvivors"><img class="lg-ina" src="art/logo/ina.png" alt=""><span class="lg-zw"><img class="lg-zs" src="art/logo/z.png" alt="">${intro ? '<i class="lg-z" style="background-image:url(art/logo/z-anim.png)"></i><i class="lg-flash"></i>' : ''}</span><img class="lg-urv" src="art/logo/urvivors.png" alt="">${extra}</h1>`;
  }
  /** 16.7: the menu's art (the author's ChatGPT UI pack cut by tools/gpt_ui.py into public/art/ui/menu-iconos.png, 27
   *  cells of 128 px in this order) */
  private static readonly MENU_ART = ['missions', 'pass', 'season', 'collection', 'keshin', 'perks', 'shop', 'gear', 'kits',
    'gacha', 'capsula', 'gift', 'daily', 'gts', 'codes', 'road', 'clan', 'coop', 'ranking', 'lobby', 'tierlist', 'friends', 'hall',
    'training', 'captain', 'crown', 'modes'];
  private static readonly MENU_ART_ALIAS: Record<string, string> = { thanksev: 'gift', pnevent: 'gift', 'g-rew': 'gift', 'g-club': 'perks', 'g-sign': 'capsula', 'g-mode': 'modes', 'g-comp': 'crown' };
  private menuArt(name: string, cls = '') {
    if (name === 'loteria') return `<img class="mart lot-ic${cls ? ` ${cls}` : ''}" src="art/loteria/billete.webp" alt="" aria-hidden="true">`; // 3.41: the author's ticket
    if (name === 'skins') return `<img class="mart sk-mart${cls ? ` ${cls}` : ''}" src="art/tienda/skins-tienda.webp" alt="" aria-hidden="true">`; // 3.9: the author's shop
    const i = App.MENU_ART.indexOf(App.MENU_ART_ALIAS[name] ?? name);
    if (i < 0) return '';
    return `<i class="mart${cls ? ` ${cls}` : ''}" style="--mi:${i};background-image:url(art/ui/menu-iconos.png)" aria-hidden="true"></i>`;
  }
  /** 3.0: the rewards screen's art (the author's strip cut by tools/gpt_ui.py misiones into public/art/ui/misiones-iconos.png,
   *  20 cells of 128 px in this order) */
  private static readonly MISSION_ART = ['daily', 'weekly', 'match', 'trophy', 'ready', 'claimed', 'combat', 'collection', 'progression',
    'auras', 'duel', 'duelwin', 'fusion', 'ulti', 'combo', 'eg', 'train', 'dupe', 'event', 'medals'] as const;
  private misArt(name: (typeof App.MISSION_ART)[number], cls = '') {
    return `<i class="mart mis${cls ? ` ${cls}` : ''}" style="--mi:${App.MISSION_ART.indexOf(name)};background-image:url(art/ui/misiones-iconos.png)" aria-hidden="true"></i>`;
  }
  /** a mission's own picture: the duel ones by what they count, achievements by their category, the rest by their tab */
  private missionArt(d: (typeof MISSIONS)[number], cat: string | null): (typeof App.MISSION_ART)[number] {
    if (/duelo_ultis/.test(d.id)) return 'ulti';
    if (/duelo_combos/.test(d.id)) return 'combo';
    if (/duelo_fusion/.test(d.id)) return 'fusion';
    if (/^l_duelo_(1|25|100|dificil)$/.test(d.id)) return 'duelwin';
    if (/duelo/.test(d.id)) return 'duel';
    if (cat) return ({ aura: 'auras', col: 'collection', prog: 'progression', comb: 'combat' } as const)[cat as 'aura'] ?? 'trophy';
    return d.kind === 'diaria' ? 'daily' : d.kind === 'semanal' ? 'weekly' : 'match';
  }
  /** 16.7: the Mi Equipo emblems (ForgeGUI pixel art, one sheet public/art/team/iconos.png of 84 px cells) */
  private tmIcon(name: 'combo' | 'whistle' | 'chemistry' | 'medal' | 'resonance' | string, cls = '') {
    const i = ['combo', 'whistle', 'chemistry', 'medal', 'resonance'].indexOf(name);
    return `<i class="tm-ic${cls ? ` ${cls}` : ''}" style="--ti:${Math.max(0, i)};background-image:url(art/team/iconos.png)" aria-hidden="true"></i>`;
  }
  private squadSynergyPanel(squad: RosterEntry[]) {
    if (!squad.length) return '';
    const kit = this.save.kit || 'Raimon';
    const pot = squadPotential(squad, kit, teamLabel(kit), perkEffects(this.save).synergy);
    const el = pot.elements.map((x) => {
      const ec = ELEMENT_COLOR[x.element] ?? '#ccc';
      const steps = Array.from({ length: 5 }, (_, i) => `<i class="${i < x.techs ? 'on' : ''}${i === 2 || i === 4 ? ' mk' : ''}">${i === 2 ? '<u>+8%</u>' : i === 4 ? '<u>+15%</u>' : ''}</i>`).join('');
      return `<div class="rs-card${x.reach ? ' on' : ''}" style="--ec:${ec};--p:${Math.min(1, x.techs / 5)}"><span class="rs-ring">${elementIcon(x.element, 26)}</span>
        <div class="rs-body"><b>${tr('Resonancia {element}', { element: esc(tEl(x.element)) })}</b><span class="rs-steps">${steps}</span>
        <small>${x.techs === 1 ? tr('1 técnica de {element} en el equipo', { element: esc(tEl(x.element)) }) : tr('{techs} técnicas de {element} en el equipo', { techs: x.techs, element: esc(tEl(x.element)) })} · ${x.players === 1 ? tr('1 futbolista') : tr('{players} futbolistas', { players: x.players })}</small></div>
        <em class="rs-bonus">${x.reach ? `+${Math.round(x.reach * 100)}%` : `${x.techs}/3`}</em></div>`;
    }).join('');
    const ch = pot.chemistry, cap = pot.captain;
    // Fix 1.32: combined techniques of the squad, two (or three) footballers linked by a chain; the missing ones greyed out
    const byName = new Map(this.m.roster.map((x) => [x.name, x]));
    // v1.5 (author): Auras count here too — a participant carried as Aura shows as present, with its carrier named
    const carrierOfName = new Map<string, string>();
    for (const q of squad) { const an = this.auraEntryOf(q.id)?.name; if (an) carrierOfName.set(an, q.name); }
    const list = squadCombos(squad, [...carrierOfName.keys()]);
    const combos = list.map((c) => {
      const who = c.combo.needs.map((n) => {
        // Fix 1.51: a counterpart (Xene for Xavier, Shawn + Axel for Shawn...) plays the part too
        const x = squad.find((q) => playsAs(q.name, n.player)) ?? byName.get(n.player);
        const self = squad.some((q) => playsAs(q.name, n.player)), viaKey = !self ? [...carrierOfName.keys()].find((an) => playsAs(an, n.player)) : undefined;
        const via = viaKey ? carrierOfName.get(viaKey) : undefined, here = self || !!via;
        return `<span class="cb3-who${here ? '' : ' miss'}${via ? ' via-aura' : ''}" title="${tr('{player}{x1} · Nv {level}{x2}', { player: esc(n.player), x1: n.tech ? ` · ${esc(n.tech)}` : '', level: n.level, x2: via ? tr(' (Aura de {via})', { via: esc(via) }) : here ? '' : tr(' (no está)') })}">${x ? this.mug(x.id, 48) : ''}${here ? '' : '<b class="cb3-q">?</b>'}<em>${tr('Nv{level}', { level: n.level })}</em></span>`;
      }).join('<i class="cb3-beam"><b></b></i>');
      // 1.88 (author: less text): name, element, power and one state pill
      return `<div class="cb3${c.ready ? ' ready' : ''}${c.viaAura.length ? ' with-aura' : ''}" style="--ec:${ELEMENT_COLOR[c.combo.element] ?? '#ffe27a'};--pw:${Math.min(1, c.combo.power / 200)}">
        <div class="cb3-team">${who}</div>
        <div class="cb3-info"><b>${esc(tTech(c.combo.name))}</b>
          <span class="cb3-pow">${elementIcon(c.combo.element, 14)}<i><s></s></i><em>${this.uiPiece('rayo_hex', 'inl') || '⚡'}${c.combo.power}</em></span>
          ${c.ready ? `<em class="cb3-state ok">${tr('¡Lista!')}</em>` : `<em class="cb3-state">${c.missing.length > 1 ? tr('Faltan {missingLength}', { missingLength: c.missing.length }) : tr('Falta {missingLength}', { missingLength: c.missing.length })}</em>`}</div></div>`;
    }).join('');
    const head = (icon: string, title: string, extra = '') => `<div class="tm-head">${this.tmIcon(icon)}${title}${extra}</div>`;
    return `<div class="panel tm-syn">
      ${combos ? `<section class="tm-sec">${head('combo', `<h3>${tr('Técnicas combinadas')}</h3>`, `<span class="tm-count">${tr('{x1} listas', { x1: list.filter((c) => c.ready).length })} / ${list.length}</span>`)}
        <div class="cb3-grid">${combos}</div><p class="note tm-legend">${tr('El nivel bajo cada cara es el que necesita su técnica en la partida.')}</p></section>` : ''}
      <section class="tm-sec">${head('resonance', `<h3>${tr('Elementos y química')}</h3>`)}
        <p class="note tm-legend">${tr('Resonancia: 3 técnicas activas del mismo elemento dan <b>+8%</b> de daño a esas técnicas, 5 dan <b>+15%</b>. Las técnicas activas se eligen al subir de nivel en la partida.')}</p>
        <div class="rs-grid">${el}
          <div class="rs-card rs-wide${ch.bonus ? ' on' : ''}" style="--ec:#7dff9a;--p:${Math.min(1, ch.count / Math.max(1, ch.goal))}"><span class="rs-ring">${this.tmIcon('chemistry')}</span><div class="rs-body"><b>${tr('Química de club')}</b><span class="rs-steps">${Array.from({ length: ch.goal }, (_, i) => `<i class="${i < ch.count ? 'on' : ''}"></i>`).join('')}</span><small>${tr('{hint} (equipación {x1})', { hint: esc(ch.hint), x1: esc(teamLabel(kit)) })}</small></div><em class="rs-bonus">${ch.bonus ? `+${Math.round(ch.bonus * 100)}%` : `${ch.count}/${ch.goal}`}</em></div>
          ${cap ? `<div class="rs-card rs-wide${cap.bonus ? ' on' : ''}" style="--ec:${ELEMENT_COLOR[String(cap.element)] ?? '#ffe27a'};--p:${cap.bonus ? 1 : 0}"><span class="rs-ring">${this.menuArt('captain', 'tm-ic')}</span><div class="rs-body"><b>${esc(cap.label)}</b><small>${esc(cap.hint)}</small></div><em class="rs-bonus">${cap.bonus ? `+${(cap.bonus * 100).toFixed(1).replace('.', ',')}%` : '—'}</em></div>`
            : `<div class="rs-card rs-wide" style="--ec:#ffe27a;--p:0"><span class="rs-ring">${this.menuArt('captain', 'tm-ic')}</span><div class="rs-body"><b>${tr('Sinergia elemental')}</b><small>${tr('Compra la mejora «Sinergia elemental»: más daño por cada compañero del elemento del capitán.')}</small></div><em class="rs-bonus">—</em></div>`}
          ${(() => { const r = resonanceState(this.save); return r.n ? `<div class="rs-card rs-wide al-rs${r.on ? ' on' : ''}" style="--ec:#9a4dff;--p:${r.n / 3}"><span class="rs-ring">${this.stoneIcon(26)}</span><div class="rs-body"><b>${tr('Resonancia Alius')}</b><span class="rs-steps">${[0, 1, 2].map((i) => `<i class="${i < r.n ? 'on' : ''}"></i>`).join('')}</span><small>${r.on ? tr('Tres Alius: sus ataques hacen un {x1} más con uno en el campo', { x1: `${Math.round(ALIUS_CONFIG.resonanceDamage * 100)}%` }) : tr('{n}/3 futbolistas Alius equipados (máximo {max})', { n: r.n, max: ALIUS_CONFIG.maxEquipped })}</small></div><em class="rs-bonus">${r.on ? `+${Math.round(ALIUS_CONFIG.resonanceDamage * 100)}%` : `${r.n}/3`}</em></div>` : ''; })()}
        </div></section></div>`;
  }

  // ------------------------------------------------------------- v1.5: Auras
  /** carrier whose Aura is being chosen from the collection (tap flow, also on touch screens) */
  private auraPick: number | null = null;
  /** carrier whose socket has just received a card (plays its landing once) */
  private auraLanded: number | null = null;
  private auraEntryOf(carrierId: number) { const a = auraOf(this.save, carrierId); return a === null ? undefined : this.byId.get(a); }
  private auraBonusOf(p: RosterEntry): AuraBonus | null { const ae = this.auraEntryOf(p.id); return ae ? auraBonus(this.save, p.id, ae) : null; }
  /** own stats (≤ 99), Aura points and effective stats (≤ 120) of a footballer */
  /** 2.7 (author: «añade una media total a mi equipo»): the mean of the seven candidates (Auras included, as on their
   *  slots), coloured by the rarity band it reaches, with the team's average of every stat and the captain's own mean */
  /** 16.7: the menu's Mi Equipo card shows the team average (medal, rarity colour) and the combined techniques ready */
  private teamChips(squad: RosterEntry[]) {
    const effs = squad.map((p) => this.statSplit(p).eff).filter((e): e is NonNullable<typeof e> => !!e);
    if (!effs.length) return '';
    const avg = Math.round(effs.reduce((a, e) => a + statMean(e), 0) / effs.length);
    const tier = [...RARITY_ORDER].reverse().find((r) => avg >= RARITY_STAT_MEAN[r] - 3) ?? 'comun';
    const auras = squad.map((x) => this.auraEntryOf(x.id)?.name).filter((x): x is string => !!x);
    const ready = squadCombos(squad, auras).filter((c) => c.ready).length;
    return `<span class="m4-tchips"><span class="m4-tchip" style="--rc:${RARITY_COLOR[tier]}" title="${tr('MEDIA DEL EQUIPO')}">${this.tmIcon('medal')}<b>${avg}</b></span>${ready ? `<span class="m4-tchip cb" title="${tr('Técnicas combinadas')}">${this.tmIcon('combo')}<b>${ready}</b></span>` : ''}</span>`;
  }
  private squadAverage(squad: RosterEntry[]) {
    const effs = squad.map((p) => this.statSplit(p).eff).filter((e): e is NonNullable<typeof e> => !!e);
    if (!effs.length) return '';
    const means = effs.map((e) => statMean(e));
    const avg = Math.round(means.reduce((a, b) => a + b, 0) / means.length);
    const tier = [...RARITY_ORDER].reverse().find((r) => avg >= RARITY_STAT_MEAN[r] - 3) ?? 'comun';
    const next = RARITY_ORDER[RARITY_ORDER.indexOf(tier) + 1];
    const keys = Object.keys(STAT_SHORT).filter((k) => effs.every((e) => typeof (e as Record<string, number>)[k] === 'number'));
    const per = keys.map((k) => ({ k, v: Math.round(effs.reduce((a, e) => a + (e as Record<string, number>)[k], 0) / effs.length) }));
    const best = per.reduce((a, b) => (b.v > a.v ? b : a), per[0]);
    const capMean = squad[0] && this.statSplit(squad[0]).eff ? means[0] : null;
    // 16.7 (author: «mejora lo de la media de equipo»): a medal with the number, the band it reaches and how far the next
    // one is, and the seven stats as an equaliser (the best one lit)
    return `<div class="tm-avg" style="--rc:${RARITY_COLOR[tier]}">
      <div class="tm-medal">${this.tmIcon('medal')}<b>${avg}</b></div>
      <div class="tm-avg-tx"><small>${tr('MEDIA DEL EQUIPO')}</small><em class="rar ${tier}">${RARITY_LABEL[tier]}</em>
        ${next ? `<span class="tm-next" style="--nc:${RARITY_COLOR[next]}">${tr('{n} para {rarity}', { n: Math.max(1, RARITY_STAT_MEAN[next] - 3 - avg), rarity: RARITY_LABEL[next] })}</span>` : ''}
        <span class="tm-side">${capMean !== null ? `${tr('Capitán')} <b>${capMean}</b> · ` : ''}${tr('{n} de {SQUAD_SIZE} candidatos', { n: effs.length, SQUAD_SIZE })}</span></div>
      <div class="tm-eq">${per.map((x) => `<span class="${x.k === best?.k ? 'top' : ''}" style="--p:${Math.max(6, Math.min(100, (x.v - 40) / 0.6))}%"><b>${x.v}</b><i></i><small>${STAT_SHORT[x.k]}</small></span>`).join('')}</div></div>`;
  }
  private statSplit(p: RosterEntry) {
    const own = this.statsOf(p) as Record<StatKey, number> | null;
    const b = this.auraBonusOf(p);
    return { own, bonus: b, add: (b?.add ?? {}) as Partial<Record<string, number>>, eff: own ? withAura(own, b) : null };
  }

  /** The small linked card under a squad slot: the Aura (portrait, rarity frame, percentage) or an empty socket. */
  private auraMini(p: RosterEntry) {
    const ae = this.auraEntryOf(p.id);
    const picking = this.auraPick === p.id ? ' picking' : '';
    if (!ae) return `<button class="aura-mini empty${picking}" data-aura-slot="${p.id}" title="${tr('Equipar un Aura (Legendario, Mítico o Leyenda)')}"><span class="am-plus">+</span><small>${tr('AURA')}</small></button>`;
    const er = effectiveRarity(this.save, ae), tier = isHero(this.save, ae.id) ? 'heroe' : er;
    const b = auraBonus(this.save, p.id, ae);
    return `<button class="aura-mini t-${tier}${b.bond ? ' bond' : ''}${picking}${this.auraLanded === p.id ? ' landed' : ''}" data-aura-slot="${p.id}" data-aura-open="${p.id}" style="--rc:${RARITY_COLOR[er]};--ec:${ELEMENT_COLOR[String(ae.element)] ?? '#8a9bbd'}" title="${tr('Aura: {aeName} · pulsa para ver lo que aporta', { aeName: esc(ae.name) })}">
      <span class="am-mug">${this.mug(ae.id, 40)}</span><span class="am-txt"><small>${tr('AURA')}</small><b>${esc(ae.name.split(' ')[0])}</b><em>${b.bond ? '♥ ' : ''}+${Math.round(b.pct * 100)}%</em></span><i class="am-shine"></i></button>`;
  }

  /** Everything an Aura gives its carrier, in a sheet (tap on the small card). */
  private auraInfo(carrierId: number) {
    const p = this.byId.get(carrierId), ae = this.auraEntryOf(carrierId);
    if (!p || !ae) return;
    const b = auraBonus(this.save, p.id, ae), s = this.statSplit(p);
    const er = effectiveRarity(this.save, ae);
    const inh = inheritedTechs(p, ae);
    const sq = squadOf(this.save, this.byId);
    const auraNames = sq.map((x) => this.auraEntryOf(x.id)?.name).filter((x): x is string => !!x);
    const joint = squadCombos(sq, auraNames).filter((c) => c.combo.needs.some((n) => playsAs(ae.name, n.player)) && c.combo.needs.some((n) => playsAs(p.name, n.player) || sq.some((q) => playsAs(q.name, n.player))));
    const rows = STAT_INFO.map((si) => {
      const k = si.key as StatKey, own = s.own?.[k] ?? 0, add = b.add[k] ?? 0, tot = Math.min(EFFECTIVE_STAT_MAX, own + add);
      return `<tr class="${add ? 'up' : ''}"><th>${si.name}</th><td>${own}</td><td class="ai-add">${add ? `+${add}` : '—'}</td><td><b>${tot}</b><small>/${add ? EFFECTIVE_STAT_MAX : 99}</small></td><td class="ai-from">${add ? `${b.from[k]} × ${Math.round(b.pct * 100)}%` : ''}</td></tr>`;
    }).join('');
    const box = document.createElement('div');
    box.className = 'tut-modal aura-modal';
    box.innerHTML = `<div class="panel aura-sheet" style="--rc:${RARITY_COLOR[er]};--ec:${ELEMENT_COLOR[String(ae.element)] ?? '#8a9bbd'}">
      <div class="ai-head"><div class="ai-cards"><div class="ai-carrier">${this.mug(p.id, 64)}<small>${esc(p.name)}</small></div><i class="ai-link">${b.bond ? '♥' : '✦'}</i><div class="ai-aura t-${isHero(this.save, ae.id) ? 'heroe' : er}">${this.mug(ae.id, 64)}<small>${esc(ae.name)}</small></div></div>
        <div><h2>${tr('Aura: {aeName}', { aeName: esc(ae.name) })}</h2><div class="sq-tags">${this.rar(ae)} ${this.elem(ae)} <span class="pos">${esc(ae.teams.slice(0, 2).map(teamLabel).join(' · '))}</span></div>
        <div class="ai-pct${b.bond ? ' bond' : ''}">${tr('{x1} de {x2}', { x1: b.bond ? `♥ Compatibles (${esc(BOND_KIND_LABEL[b.bond.kind])}): <b>${Math.round(BOND_PCT * 100)}%</b>` : `Aura normal: <b>${Math.round(AURA_PCT * 100)}%</b>`, x2: b.keys.length >= 7 ? `<b>${tr('todas')}</b> ${tr('sus estadísticas (Aura legendaria)')}` : tr('sus tres mejores estadísticas') })}</div>
        ${b.bond ? `<p class="note">${esc(b.bond.reason)}</p>` : `<p class="note">${tr('Sin vínculo especial con {pName}. Un compañero de historia, familia o técnica conjunta daría {x1}%.', { pName: esc(p.name), x1: Math.round(BOND_PCT * 100) })}</p>`}</div></div>
      <div class="ai-cols"><div><h3>${tr('Estadísticas de {pName}', { pName: esc(p.name) })}</h3><table class="ai-table"><tr><th></th><th>${tr('Propia')}</th><th>${tr('Aura')}</th><th>${tr('Total')}</th><th></th></tr>${rows}</table>
        <p class="note">${tr('Bonificación = estadística del Aura × {x1}%, redondeada. Lo propio sigue en 99 como máximo; con el Aura, hasta {EFFECTIVE_STAT_MAX}.', { x1: Math.round(b.pct * 100), EFFECTIVE_STAT_MAX })}</p></div>
        <div class="stat-radar">${s.own ? statRadar(s.own, STAT_SHORT, RARITY_COLOR[effectiveRarity(this.save, p)], s.add) : ''}</div></div>
      <h3>${tr('✦ Técnicas heredadas')}</h3><div class="ai-techs">${inh.length ? inh.map((t) => `<span class="ai-tech">${this.icon(ICON.manual[t.type], 1)} ${esc(tTech(t.name))} <small>${tr('{x1} · {x2} · poder {power}', { x1: TYPE_LABEL[t.type], x2: esc(String(t.element ?? '')), power: t.power })}</small></span>`).join('') : `<span class="note">${tr('Ninguna nueva: ya conoce todas las de su Aura.')}</span>`}</div>
      <p class="note">${tr('La primera empieza la partida en una ranura extra de Aura; la segunda puede aprenderse al subir de nivel. Golpean al {x1}% (son una técnica activa de más). No sustituyen a las suyas y desaparecen si quitas el Aura.', { x1: Math.round(AURA_TECH_DAMAGE * 100) })}</p>
      <h3>${tr('{x1} Afinidad de {x2}', { x1: elementIcon(String(ae.element), 18), x2: esc(String(ae.element)) })}</h3><p class="note">${tr('Las técnicas de {pName} de elemento {x1} (también las heredadas) hacen <b>+{x2}%</b> de daño. {pName} sigue siendo de {x3} para todo lo demás.', { pName: esc(p.name), x1: esc(String(ae.element)), x2: Math.round(AURA_ELEMENT_BONUS * 100), x3: esc(tEl(String(p.element))) })}</p>
      ${joint.length ? `<h3>${tr('🔗 Técnicas conjuntas')}</h3><div class="ai-techs">${joint.map((c) => `<span class="ai-tech${c.ready ? ' ready' : ''}"><b>${esc(tTech(c.combo.name))}</b> <small>${c.ready ? tr('¡disponible con este equipo!') : `falta: ${esc(c.missing.join(', '))}`}</small></span>`).join('')}</div>` : ''}
      <div class="tut-nav"><button class="btn small blue" id="aiclose">${tr('Cerrar')}</button><span class="spacer"></span><button class="btn small blue" id="aichange">${tr('Cambiar Aura')}</button><button class="btn small" id="airemove">${tr('Quitar Aura')}</button></div></div>`;
    document.body.appendChild(box);
    const shut = () => box.remove();
    box.addEventListener('click', (e) => { if (e.target === box) shut(); });
    box.querySelector('#aiclose')!.addEventListener('click', shut);
    box.querySelector('#airemove')!.addEventListener('click', () => { removeAura(this.save, p.id); this.persist(); sfx('click'); shut(); this.toast(tr('{aeName} ya no es el Aura de {pName}', { aeName: ae.name, pName: p.name })); this.captainSelect(); });
    box.querySelector('#aichange')!.addEventListener('click', () => { shut(); this.startAuraPick(p.id); });
  }

  /** v1.5: highest effective stat among all carriers (achievements 110 / 120) */
  private auraMaxStat() {
    let best = 0;
    for (const k of Object.keys(this.save.auras ?? {})) {
      const p = this.byId.get(Number(k));
      const e = p?.stats ? this.statSplit(p).eff : null;
      if (e && this.auraEntryOf(p!.id)) best = Math.max(best, ...Object.values(e));
    }
    return best;
  }

  /** 1.75 (author): «¡Gracias por ser más de 50 jugando!» — the Banner de agradecimiento and the code GRACIAS, shown once. */
  /** 2.8 (author: «un recolor de alguna ficha»): the Moneda de Despertar is the red star coin of the machine, repainted
   *  at runtime in the Campeón colours (violet field, gold ring and star), so no new picture has to ship */
  private awakenSrc = '';
  private awakenArt() {
    const from = this.cap('coin_rojo');
    if (this.awakenSrc || !from) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d')!; g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height), px = d.data;
      for (let i = 0; i < px.length; i += 4) {
        if (!px[i + 3]) continue;
        const r = px[i] / 255, gr = px[i + 1] / 255, b = px[i + 2] / 255, v = Math.max(r, gr, b), n = Math.min(r, gr, b);
        let h = 0; if (v !== n) h = v === r ? ((gr - b) / (v - n) + 6) % 6 : v === gr ? (b - r) / (v - n) + 2 : (r - gr) / (v - n) + 4;
        h /= 6; let sat = v ? (v - n) / v : 0, val = v;
        if (h < 0.03 || h > 0.95) h = 0.78; // the red field turns violet
        else { h = 0.12; sat = Math.min(1, sat * 2.6); val = Math.min(1, val * 1.08); } // the cream ring and star turn gold
        const k = (m: number) => { const x = (m + h * 6) % 6; return val - val * sat * Math.max(0, Math.min(x, 4 - x, 1)); };
        px[i] = Math.round(k(5) * 255); px[i + 1] = Math.round(k(3) * 255); px[i + 2] = Math.round(k(1) * 255);
      }
      g.putImageData(d, 0, 0);
      this.awakenSrc = c.toDataURL();
      document.querySelectorAll<HTMLImageElement>('img.awk-ic').forEach((el) => { el.src = this.awakenSrc; el.classList.remove('raw'); });
    };
    img.src = from;
  }
  private awakenIcon(size = 18) {
    this.awakenArt();
    const src = this.awakenSrc || this.cap('coin_rojo');
    return src ? `<img class="awk-ic${this.awakenSrc ? '' : ' raw'}" src="${src}" alt="${tr('Moneda de Despertar')}" style="width:${size}px;height:${size}px">` : '<b class="awk-ic">✦</b>';
  }
  /** InaZurvivors x GTA VI (author: «una presentación de que la colabo sale el 12 con el pase de batalla; que se vea la
   *  siguiente actu y que sale cuando acabe el otro pase»): the logo, Jason and Lucia, the date and a live countdown, and
   *  below what else the update brings — the second season of the pass with the Christmas footballers — which starts when
   *  the first one ends (the same moment). Once per browser by itself; the carousel opens it again */
  private gtaPresentationPending() {
    try { return localStorage.getItem('iz-presentacion-gta') !== '1'; } catch { return false; }
  }
  private gtaPresentation() {
    if (document.querySelector('.gta-pres')) return;
    try { localStorage.setItem('iz-presentacion-gta', '1'); } catch { /* private window: it may show again */ }
    const start = Date.parse(GTA_EVENT.start), t1 = SEASONS[0];
    const box = document.createElement('div');
    box.className = 'tut-modal gta-pres';
    box.innerHTML = `<div class="panel"><small class="gta-kick">${tr('PRÓXIMA ACTUALIZACIÓN')}</small>
      <div class="gta-logo-big">${this.collabLogo('gta')}</div>
      <div class="gta-duo">${GTA_EVENT.players.map((id) => `<span class="gta-who" style="--aura:${GTA_EVENT.aura[id]}">${this.mug(id, 128 as 64)}<b>${id === 900800 ? 'Jason' : 'Lucia'}</b><em>${tr('MÍTICO')}</em></span>`).join('')}</div>
      <p class="gta-when">${tr('Llega el <b>{when}</b>, con la Temporada 2 del pase de batalla.', { when: this.gtaWhen() })}</p>
      <div class="sd-t-left gta-left">${uiIcon('clock')}<b id="gtaleft">${this.leftText(Math.max(0, start - serverNow().getTime()))}</b></div>
      <div class="gta-cm"><small>${communityUpcoming(serverNow()) ? tr('HOY A LAS 12:00') : tr('YA DISPONIBLE · TERMINA EN {x1}', { x1: this.leftText(communityLeftMs(serverNow())) })}</small><b>${tr('Banner de la comunidad')}</b>
        <span class="gta-xmas">${COMMUNITY_BANNER.players.map((id) => this.mug(id, 64)).join('')}</span>
        <em>${tr('Los 10 futbolistas más votados por vosotros, una semana. Con fichas normales: {cost} la tirada y {multi} la ×10.', { cost: COMMUNITY_BANNER.cost, multi: COMMUNITY_BANNER.multiCost })}</em></div>
      <ul class="gta-list"><li>${tr('<b>Banner InaZurvivors x GTA VI</b>: Jason y Lucia, Míticos, durante una semana. Se paga con fichas de evento.')}</li>
        <li>${tr('<b>Golpe en Leonida</b>: gana {x1} partidas en Rango A o más con los dos en tu equipo y te llevas el Marco Vice City y {x2} fichas de evento.', { x1: GTA_HEIST.wins, x2: GTA_HEIST.tokens })}</li>
        <li>${tr('<b>Banner y marcos de la colaboración</b> para tu perfil.')}</li></ul>
      <div class="gta-next"><small>${tr('Y EN LA MISMA ACTUALIZACIÓN')}</small><b>${tr('Temporada 2 del pase: Navidad')}</b>
        <span class="gta-xmas">${NAVIDAD_PLAYERS.map((id) => this.mug(id, 64)).join('')}</span>
        <em>${tr('Seis navideños, Hillman Santa Claus de entrenador y los banners y marcos de Navidad. Empieza cuando termina la {x1}.', { x1: t1.name })}</em></div>
      <div class="tut-nav"><span class="spacer"></span><button class="btn" id="gtaok">${tr('¡Qué ganas!')}</button><span class="spacer"></span></div></div>`;
    document.body.appendChild(box);
    const tick = window.setInterval(() => {
      const el = document.getElementById('gtaleft');
      if (!el) { window.clearInterval(tick); return; }
      el.textContent = this.leftText(Math.max(0, start - serverNow().getTime()));
    }, 1000);
    box.querySelector('#gtaok')!.addEventListener('click', () => { window.clearInterval(tick); box.remove(); });
    sfx('legend');
  }
  /** 2.9: «Próximamente, nuevo banner»: the five as silhouettes (Zak in the middle), the live countdown, never a name */
  private sdTeaserPending() { // author: «sigue saltando el pop up de sendokai una vez lo quité»: once per browser, not per visit
    try { return localStorage.getItem('iz-teaser-sendokai') !== '1'; } catch { return false; }
  }
  private sendokaiTeaser() {
    if (document.querySelector('.sd-teaser')) return;
    try { localStorage.setItem('iz-teaser-sendokai', '1'); } catch { /* private window: it may show again */ }
    const start = Date.parse(SENDOKAI_EVENT.start);
    const when = new Date(start).toLocaleString(locale(), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    const box = document.createElement('div');
    box.className = 'tut-modal sd-teaser';
    box.innerHTML = `<div class="panel"><small class="sd-t-kick">${tr('PRÓXIMAMENTE')}</small><h2>${tr('¡Nuevo banner de colaboración!')}</h2>
      <div class="sd-t-sil">${sendokaiLineup().map((id) => `<span class="sd-t-who${id === SENDOKAI_EVENT.star ? ' sd-main' : ''}">${this.mug(id, 128 as 64)}</span>`).join('')}<b class="sd-t-q">?</b></div>
      <p>${tr('Cinco futbolistas nuevos y un entrenador llegan el <b>{when}</b>. ¿Quiénes serán?', { when })}</p>
      <div class="sd-t-left">${uiIcon('clock')}<b id="sdtleft">${this.leftText(Math.max(0, start - serverNow().getTime()))}</b></div>
      <p class="note">${tr('Ve guardando fichas de evento: se ganan en Rango S o X.')}</p>
      <div class="tut-nav"><span class="spacer"></span><button class="btn" id="sdtok">${tr('¡Qué ganas!')}</button><span class="spacer"></span></div></div>`;
    document.body.appendChild(box);
    const tick = window.setInterval(() => {
      const el = document.getElementById('sdtleft');
      if (!el) { window.clearInterval(tick); return; }
      el.textContent = this.leftText(Math.max(0, start - serverNow().getTime()));
    }, 1000);
    box.querySelector('#sdtok')!.addEventListener('click', () => { window.clearInterval(tick); box.remove(); });
    sfx('legend');
  }
  /** 2.8: the gift's notice, once */
  private awakenNotice() {
    if (document.querySelector('.awk-notice')) return;
    const heroes = this.m.roster.filter((p) => canAwaken(this.save, p));
    const box = document.createElement('div');
    box.className = 'tut-modal awk-notice';
    box.innerHTML = `<div class="panel"><div class="awk-big">${this.awakenIcon(96)}</div><h2>${tr('¡Ya somos más de 200 registrados!')}</h2>
      <p>${tr('Para celebrarlo te regalamos una <b>Moneda de Despertar</b>: convierte a uno de tus HÉROES en <b>Campeón</b>.')}</p>
      <p>${tr('Sus estrellas de héroe cuentan: HÉROE pasa a Campeón, HÉROE ★ a Campeón+ y HÉROE ★★ o más a Campeón++. Sigue siendo HÉROE, con su técnica y su aura.')}</p>
      ${heroes.length ? `<div class="th-row">${heroes.slice(0, 8).map((p) => this.mug(p.id, 44)).join('')}</div>` : `<p class="note">${tr('Aún no tienes ningún HÉROE: guárdala y úsala cuando asciendas a uno (los Leyenda ya tienen su propio Camino del Campeón).')}</p>`}
      <div class="tut-nav"><button class="btn small blue" id="awkclose">${tr('Cerrar')}</button><span class="spacer"></span>${heroes.length ? `<button class="btn" id="awkgo">${tr('Elegir HÉROE')}</button>` : ''}</div></div>`;
    const done = () => { box.remove(); this.save.awakenSeen = true; this.persist(); };
    box.querySelector('#awkclose')!.addEventListener('click', done);
    box.querySelector('#awkgo')?.addEventListener('click', () => { done(); this.awakenPicker(); });
    document.body.appendChild(box);
    sfx('legend');
  }
  /** 2.8: the HÉROES that can be awakened; picking one opens his ascension card, where the coin is spent */
  private awakenPicker() {
    document.querySelector('.awk-picker')?.remove();
    const heroes = this.m.roster.filter((p) => canAwaken(this.save, p)).sort((a, b) => awakenLevel(this.save, b.id) - awakenLevel(this.save, a.id));
    const box = document.createElement('div');
    box.className = 'tut-modal awk-picker';
    box.innerHTML = `<div class="panel"><h2>${this.awakenIcon(28)} ${tr('Monedas de Despertar: {n}', { n: awakenCoins(this.save) })}</h2>
      ${heroes.length ? `<p class="note">${tr('Elige el HÉROE que despertará como Campeón.')}</p><div class="awk-list">${heroes.map((p) => `<button class="awk-pl" data-awk="${p.id}">${this.mug(p.id, 48)}<b>${esc(p.name)}</b><span>${this.rar(p)} <em>»</em> <span class="rar heroe campeon c${awakenLevel(this.save, p.id)}">${CHAMPION_LABEL[awakenLevel(this.save, p.id)]}</span></span></button>`).join('')}</div>`
        : `<p class="note">${tr('Aún no tienes ningún HÉROE: guárdala y úsala cuando asciendas a uno (los Leyenda ya tienen su propio Camino del Campeón).')}</p>`}
      <div class="tut-nav"><button class="btn small blue" id="awkclose">${tr('Cerrar')}</button></div></div>`;
    box.querySelector('#awkclose')!.addEventListener('click', () => box.remove());
    box.querySelectorAll<HTMLElement>('[data-awk]').forEach((el) => el.addEventListener('click', () => { box.remove(); this.ascension(Number(el.dataset.awk), () => this.mainMenu()); }));
    document.body.appendChild(box);
  }

  /** a menu notice that waits until the launch intros, other notices and any run are gone (never on top of them) */
  private afterIntros(show: () => void, tries = 90) {
    window.setTimeout(() => {
      if (this.screenKey !== 'menu-mode') return;
      if ((document.querySelector('.launch20, .l30, .ldu, .na-layer, .tut-modal, .eg-intro, .modal, .gd-layer, #tut, #zabel') || this.game.scene.isActive('Arena')) && tries) { this.afterIntros(show, tries - 1); return; }
      show();
    }, tries === 90 ? 700 : 1000);
  }
  /** (author) the celebration of the support: a Moneda de Despertar for everyone and the vote of the community banner,
   *  once per save; whoever closes it can still vote from the menu card (voteModal) */
  private supportNotice() {
    if (document.querySelector('.sv-notice')) return;
    const box = document.createElement('div');
    box.className = 'tut-modal sv-notice';
    const open = voteOpen(serverNow());
    box.innerHTML = `<div class="panel"><div class="sv-hearts"><i>♥</i><i>♥</i><i>♥</i></div><h2>${tr('¡Gracias por el gran apoyo!')}</h2>
      <p>${tr('Cada día sois más jugando a InaZurvivors. Para celebrarlo, un regalo para ti y un banner que elegís vosotros.')}</p>
      <div class="sv-gift">${this.awakenIcon(56)}<div><b>${tr('Regalo: 1 Moneda de Despertar')}</b><small>${tr('Convierte a uno de tus HÉROES en Campeón. Ya está en tu cartera.')}</small></div></div>
      ${open ? `<h3 class="sv-h">${tr('Vota el banner de la comunidad')}</h3>
      <p class="note">${tr('Elige 3 futbolistas, cualquiera del juego, también los de evento. Los {n} más votados saldrán en un banner promocional. Puedes cambiar tu voto hasta el cierre (quedan {left}).', { n: SUPPORT_VOTE.top, left: this.leftText(voteLeftMs(serverNow())) })}</p>
      <div id="svform"></div>` : ''}
      <div class="tut-nav"><button class="btn small blue" id="svclose">${tr('Cerrar')}</button><span class="spacer"></span>${awakenCoins(this.save) && this.m.roster.some((p) => canAwaken(this.save, p)) ? `<button class="btn small" id="svawk">${tr('Usar la moneda')}</button>` : ''}</div></div>`;
    const done = () => { box.remove(); this.save.supportSeen = true; this.persist(); if (this.screenKey === 'menu-mode') void this.fillMenuVote(); };
    box.querySelector('#svclose')!.addEventListener('click', done);
    box.querySelector('#svawk')?.addEventListener('click', () => { done(); this.awakenPicker(); });
    document.body.appendChild(box);
    const form = box.querySelector<HTMLElement>('#svform');
    if (form) this.voteForm(form, () => undefined);
    sfx('legend');
  }

  /** the vote: three slots, each a name to type with suggestions from the whole roster (event footballers too) */
  private voteForm(host: HTMLElement, onSent: () => void) {
    if (!onlineConfigured()) { host.innerHTML = `<p class="note">${tr('Disponible con el servicio online.')}</p>`; return; }
    if (!signedIn()) {
      host.innerHTML = `<p class="note">${tr('Para votar necesitas una cuenta: así cada persona vota una sola vez.')}</p><button class="btn google-btn" id="svgoogle"><span class="g-logo">G</span> ${tr('Entrar con Google')}</button>`;
      host.querySelector('#svgoogle')!.addEventListener('click', () => { void signInWithGoogle(); });
      return;
    }
    const picks: (number | null)[] = [0, 1, 2].map((i) => this.save.supportVote?.[i] ?? null);
    const render = (focus = -1) => {
      host.innerHTML = `<div class="sv-slots">${picks.map((id, i) => {
        const p = id != null ? this.byId.get(id) : undefined;
        return p ? `<div class="sv-slot full"><span class="sv-n">${i + 1}</span>${this.mug(p.id, 40)}<b>${esc(p.name)}</b><button class="sv-x" data-x="${i}" title="${tr('Quitar')}">✕</button></div>`
          : `<div class="sv-slot"><span class="sv-n">${i + 1}</span><input class="sv-in" data-i="${i}" type="text" maxlength="40" autocomplete="off" spellcheck="false" placeholder="${tr('Escribe un nombre…')}"><div class="sv-sug" data-s="${i}"></div></div>`;
      }).join('')}</div>
      <div class="sv-send"><button class="btn" id="svsend"${picks.every((x) => x != null) ? '' : ' disabled'}>${this.save.supportVote?.length ? tr('Cambiar mi voto') : tr('Enviar voto')}</button><span class="sv-msg" id="svmsg"></span></div>`;
      host.querySelectorAll<HTMLElement>('[data-x]').forEach((el) => el.addEventListener('click', () => { picks[Number(el.dataset.x)] = null; render(Number(el.dataset.x)); }));
      host.querySelectorAll<HTMLInputElement>('.sv-in').forEach((inp) => {
        const i = Number(inp.dataset.i), sug = host.querySelector<HTMLElement>(`[data-s="${i}"]`)!;
        const choose = (id: number) => { picks[i] = id; render(picks.findIndex((x) => x == null)); };
        const fill = () => {
          const found = searchPlayers(this.m.roster, inp.value).filter((p) => !picks.includes(p.id));
          sug.innerHTML = found.map((p) => `<button class="sv-opt" data-id="${p.id}">${this.mug(p.id, 28)}<b>${esc(p.name)}</b>${this.rar(p)}</button>`).join('')
            || (inp.value.trim().length >= 2 ? `<span class="note">${tr('Nadie se llama así')}</span>` : '');
          sug.querySelectorAll<HTMLElement>('[data-id]').forEach((b) => b.addEventListener('mousedown', (e) => { e.preventDefault(); choose(Number(b.dataset.id)); }));
        };
        inp.addEventListener('input', fill);
        // typing must not reach the game's keyboard shortcuts
        inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { const first = sug.querySelector<HTMLElement>('[data-id]'); if (first) choose(Number(first.dataset.id)); } });
        inp.addEventListener('keyup', (e) => e.stopPropagation());
        inp.addEventListener('blur', () => window.setTimeout(() => { if (sug.isConnected) sug.innerHTML = ''; }, 150));
      });
      if (focus >= 0) host.querySelector<HTMLInputElement>(`.sv-in[data-i="${focus}"]`)?.focus();
      host.querySelector('#svsend')!.addEventListener('click', async (e) => {
        const btn = e.currentTarget as HTMLButtonElement, msg = host.querySelector('#svmsg')!;
        btn.disabled = true;
        try {
          this.save.supportVote = await castBannerVote(picks as number[]);
          this.persist();
          sfx('legend');
          render();
          host.querySelector('#svmsg')!.textContent = tr('¡Voto guardado! Gracias por elegir el banner.');
          onSent();
        } catch (err) {
          msg.textContent = /vote_closed/.test((err as Error).message) ? tr('La votación ya ha cerrado.') : tr('No se pudo enviar: {x1}', { x1: (err as Error).message });
          btn.disabled = false;
        }
      });
    };
    render();
    // the vote kept on the server wins (it may have been sent from another device)
    if (!this.save.supportVote) void myBannerVote().then((v) => { if (v?.length === 3 && host.isConnected && !picks.some((x) => x != null)) { this.save.supportVote = v; v.forEach((id, i) => { picks[i] = id; }); render(); } }).catch(() => undefined);
  }

  /** the menu card: the live top of the most voted footballers (the final one once it closed, for a week) */
  private voteCardHtml() {
    if (!onlineConfigured() || +serverNow() > Date.parse(SUPPORT_VOTE.to) + 7 * 86_400_000) return '';
    const open = voteOpen(serverNow());
    return `<div class="m4-card sv-card" data-go="vote"><h3>${tr('{x1}Banner de la comunidad', { x1: uiIcon('crown') })}${open ? `<em class="sv-tag">${tr('VOTA')}</em>` : ''}</h3>
      <div id="menuvote"><div class="note">${tr('Cargando…')}</div></div>
      <small class="sv-foot">${open ? (this.save.supportVote?.length ? tr('Ya has votado · cambiar ›') : tr('Elige a 3 futbolistas ›')) : (communityActive(serverNow()) ? tr('¡Ya está el banner! Fíchalos ›') : tr('Votación cerrada: el banner llega hoy a las 12:00'))}</small></div>`;
  }
  private async fillMenuVote() {
    const box = document.getElementById('menuvote');
    if (!box) return;
    try {
      const rows = await bannerVoteTop(SUPPORT_VOTE.top);
      if (!box.isConnected) return;
      const max = Math.max(1, ...rows.map((r) => r.votes));
      box.innerHTML = rows.length ? `<ol class="sv-top">${rows.map((r, i) => { const p = this.byId.get(r.player_id);
        return `<li><span class="sv-pos">${i + 1}</span>${p ? this.mug(p.id, 28) : ''}<b>${esc(p?.name ?? `#${r.player_id}`)}</b><i style="--p:${Math.round((r.votes / max) * 100)}%"></i><em>${r.votes}</em></li>`; }).join('')}</ol>`
        : `<div class="note">${tr('Aún no hay votos: ¡sé el primero!')}</div>`;
    } catch { box.innerHTML = `<div class="note">${tr('No se pudo cargar.')}</div>`; }
  }
  private voteModal() {
    document.querySelector('.sv-modal')?.remove();
    const open = voteOpen(serverNow());
    const box = document.createElement('div');
    box.className = 'tut-modal sv-modal';
    box.innerHTML = `<div class="panel"><h2>${tr('{x1}Banner de la comunidad', { x1: uiIcon('crown') })}</h2>
      <p class="note">${open ? tr('Los {n} futbolistas más votados saldrán en un banner promocional. Cierra en {left}.', { n: SUPPORT_VOTE.top, left: this.leftText(voteLeftMs(serverNow())) }) : tr('La votación ha cerrado. Estos son los {n} del banner:', { n: SUPPORT_VOTE.top })}</p>
      <div class="sv-live" id="menuvote"><div class="note">${tr('Cargando…')}</div></div>
      ${open ? `<h3 class="sv-h">${tr('Tu voto')}</h3><div id="svform"></div>` : ''}
      <div class="tut-nav"><button class="btn small blue" id="svclose">${tr('Cerrar')}</button></div></div>`;
    box.querySelector('#svclose')!.addEventListener('click', () => { box.remove(); if (this.screenKey === 'menu-mode') this.mainMenu(); });
    document.body.appendChild(box);
    void this.fillMenuVote();
    const form = box.querySelector<HTMLElement>('#svform');
    if (form) this.voteForm(form, () => void this.fillMenuVote());
  }

  /** admin: every footballer voted and every ballot (author: «yo recibo la información en algún lado») */
  private async adminVotesView() {
    const box = document.getElementById('aplist')!;
    try {
      const v = await adminBannerVotes();
      if (!document.getElementById('aplist')) return;
      const name = (id: number) => this.byId.get(id)?.name ?? `#${id}`;
      const max = Math.max(1, ...v.players.map((x) => x.votes));
      box.className = '';
      box.innerHTML = `<div class="ap-tiles"><div class="ap-tile"><b>${v.voters}</b><span>personas han votado</span></div><div class="ap-tile"><b>${v.players.length}</b><span>futbolistas distintos</span></div><div class="ap-tile"><b>${new Date(v.closes_at).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</b><span>cierre</span></div></div>
        <h4>Ranking (los ${SUPPORT_VOTE.top} primeros van al banner)</h4>
        <div class="mt-rows">${v.players.map((x, i) => `<div class="mt-row${i < SUPPORT_VOTE.top ? ' sv-in-banner' : ''}"><span>${i + 1}. ${this.mug(x.id, 24)} ${esc(name(x.id))} <small>#${x.id}</small></span><div><i style="width:${(x.votes / max) * 100}%"></i></div><b>${x.votes}</b></div>`).join('') || '<p class="note">Sin votos todavía.</p>'}</div>
        <h4>Votos</h4>
        <div class="sv-ballots">${v.ballots.map((b) => `<div><b>${esc(b.username)}</b><span>${b.picks.map((id) => esc(name(id))).join(' · ')}</span><small>${new Date(b.at).toLocaleString(locale())}</small></div>`).join('')}</div>
        <p><button class="btn small" id="svcsv">Copiar ranking</button></p>`;
      document.getElementById('svcsv')!.addEventListener('click', () => { void navigator.clipboard.writeText(v.players.map((x, i) => `${i + 1}\t${name(x.id)}\t${x.id}\t${x.votes}`).join('\n')).then(() => this.toast('Copiado')); });
    } catch (e) { box.textContent = /forbidden/.test((e as Error).message) ? tr('No tienes permiso para ver este panel.') : tr('No se pudo cargar: {x1}', { x1: (e as Error).message }); }
  }

  /** Navidad y Reyes: the Kings' gift (systems/reyesGift.ts). The claim is one synchronous call that sets the flag and adds only
   *  the Kings not owned yet, so a double click, a reload or a retry never duplicates them */
  private reyesGiftModal() {
    const reyesOffering = (i: number, on: boolean) => `art/reyes/${['oro', 'incienso', 'mirra'][i]}_${on ? 'abierto' : 'cerrado'}.png`; // tools/reyes_cofres.py
    if (document.querySelector('.reyes-gift')) return;
    const kings = REYES_GIFT.players, names = [tr('Melchor, Rey del Oro'), tr('Gaspar de la Corona Torcida'), tr('Baltasar de Ámbar')];
    const box = document.createElement('div');
    box.className = 'tut-modal reyes-gift';
    const state = () => { const missing = reyesGiftMissing(this.save, serverNow()).length; return { missing, open: reyesGiftOpen(serverNow()) }; };
    const label = () => { const st = state(), next = reyesGiftNext(serverNow()); return st.missing && st.open ? tr('Recoger el regalo de hoy') : next ? tr('Vuelve mañana: llega otro Rey') : st.open || reyesGiftClaimed(this.save) ? tr('✔ Ya son tuyos') : tr('Regalo cerrado'); };
    box.innerHTML = `<div class="panel"><div class="rg-crowns">♛ ♛ ♛</div><h2>${tr('Regalo de Reyes')}</h2>
      <p>${tr('Un Rey Mago cada día, gratis: Melchor el 5, Gaspar el 6 y Baltasar el 7 de enero.')}</p>
      <div class="rg-row">${kings.map((id, i) => { const day = REYES_GIFT.days[i], due = serverNow().getTime() >= Date.parse(day.from), own = !!this.save.owned[String(id)];
        return `<figure class="rg-k rg-k${i}${due ? '' : ' rg-wait'}">${due || own ? this.mug(id, 72) : '<span class="mug rg-q" style="width:72px;height:72px">?</span>'}<img class="rg-of" src="${reyesOffering(i, due)}" alt=""><figcaption>${esc(names[i])}<br><small>${own ? tr('✔ Tuyo') : tr('{x1} de enero', { x1: 5 + i })}</small></figcaption></figure>`; }).join('')}</div>
      <p class="rg-hint">${tr('Juntos en el campo llenan el <b>Cofre de los Reyes</b> (oro, incienso y mirra): con las tres ofrendas, el siguiente tiro de Baltasar es la <b>Cabalgata de Oriente</b>.')}</p>
      <div class="tut-nav"><button class="btn small blue" id="rgclose">${tr('Cerrar')}</button><span class="spacer"></span><button class="btn" id="rgclaim">${label()}</button></div></div>`;
    const claim = box.querySelector<HTMLButtonElement>('#rgclaim')!;
    const sync = () => { const st = state(); claim.textContent = label(); claim.disabled = !st.missing || !st.open; };
    sync();
    box.querySelector('#rgclose')!.addEventListener('click', () => box.remove());
    claim.addEventListener('click', () => {
      claim.disabled = true;
      const got = claimReyesGift(this.save, serverNow(), (id) => this.byId.get(id)?.rarity ?? 'legendario');
      this.persist();
      sync();
      if (!got.length) return;
      sfx('legend'); confetti(40);
      this.toast(got.length > 1 ? tr('¡Los Reyes Magos ya están en tu colección!') : tr('¡Un Rey Mago se une a tu colección!'), 3500);
      if (got.some((id) => !this.byId.has(id))) window.setTimeout(() => location.reload(), 1200); // the menu was loaded before the 6th: they were still hidden
    });
    document.body.appendChild(box);
    sfx('reveal');
  }

  private thanksNotice() {
    if (document.querySelector('.thanks-notice')) return;
    const stars = bannerPool(this.m.roster, 'evento').filter((p) => p.exclusive);
    const box = document.createElement('div');
    box.className = 'tut-modal thanks-notice';
    box.innerHTML = `<div class="panel"><div class="th-big">♥</div><h2>${tr('¡Gracias por ser más de 50 personas jugando!')}</h2>
      <p>${tr('Para celebrarlo abrimos el <b>Banner de agradecimiento</b> durante {days} días: Ataque a los Titanes, Los Siete Pecados Capitales y Axel Encapuchado, solo aquí.', { days: THANKS_EVENT.days })}</p>
      <div class="th-row">${stars.map((p) => this.mug(p.id, 44)).join('')}</div>
      <p>${tr('Se tira con <b>fichas de evento</b>: cada partida en <b>Rango S o X</b> te da tantas como fichas normales. {cost} la tirada, {multiCost} el ×10.', { cost: THANKS_EVENT.cost, multiCost: THANKS_EVENT.multiCost })}</p>
      <p>${tr('Y un regalo: canjea el código')}</p><div class="th-code">${tr('GRACIAS')}</div><p>${tr('para un <b>×10 gratis</b> del banner y <b>10.000 monedas</b>.')}</p>
      <div class="tut-nav"><button class="btn small blue" id="thclose">${tr('Cerrar')}</button><span class="spacer"></span><button class="btn small blue" id="thcode">${tr('Canjear código')}</button><button class="btn" id="thgo">${tr('Ir al banner')}</button></div></div>`;
    const done = () => { box.remove(); this.save.thanksSeen = true; this.persist(); };
    box.querySelector('#thclose')!.addEventListener('click', done);
    box.querySelector('#thcode')!.addEventListener('click', () => { done(); this.codesModal(); });
    box.querySelector('#thgo')!.addEventListener('click', () => { done(); this.gachaBanner = 'evento'; this.gacha(); });
    document.body.appendChild(box);
    sfx('legend');
  }

  /** v1.5 (author): the first visit to Mi Equipo explains Auras in four short pages; never again after closing it. */
  private auraIntro() {
    if (document.querySelector('.aura-intro')) return;
    const pages = [
      { ic: '✦', h: tr('¡Nuevo: Auras!'), p: `${tr('Cada plaza de tu equipo tiene ahora una <b>{x1}</b> {x2} <b>{x3}</b>. Ahí pones a otro futbolista de tu colección para que apoye al de la plaza. El Aura no juega: lo potencia.', { x1: tr('carta pequeña'), x2: tr('debajo: su'), x3: tr('Aura') })}`,
        li: [`${tr('Solo pueden ser Aura los <b>Legendarios, Míticos y Leyendas</b>.')}`, tr('Cualquier futbolista puede llevar una, también un Común.'), tr('Una por futbolista. No se gasta nada: tu colección no cambia.')] },
      { ic: '▲', h: tr('Estadísticas hasta 120'), p: `${tr('El Aura suma el <b>{x1}%</b> {x2} <b>{x3}</b> a las mismas del portador.', { x1: Math.round(AURA_PCT * 100), x2: tr('de sus'), x3: tr('tres mejores estadísticas') })}`,
        li: [`${tr('Ejemplo: Tiro 90 + Aura con Tiro 95 » 90 + 14 = <b>104</b>.')}`, `${tr('Lo propio sigue en 99 como máximo; con el Aura, hasta <b>120</b>, y en el combate se nota.')}`, `${tr('En el radar, lo que aporta el Aura se ve en <b style="color:#7ff6ff">cian</b>.')}`] },
      { ic: '♥', h: `Compatibles: ${Math.round(BOND_PCT * 100)}%`, p: `${tr('Si los dos tienen historia (técnica conjunta, amistad, familia o rivalidad), el Aura da el <b>{x1}%</b>{x2} <b>♥</b>.', { x1: Math.round(BOND_PCT * 100), x2: tr('. Al elegir, los compatibles salen primero con') })}`,
        li: [tr('Axel y Shawn, Mark y Nathan, Jude y Celia, Arion y Riccardo...'), tr('Estar en el mismo equipo no basta.')] },
      { ic: '⚡', h: tr('Técnicas y elemento'), p: `${tr('El portador hereda <b>{x1}</b> del Aura: una empieza la partida en una ranura extra y la otra llega como carta al subir de nivel. No sustituyen a las suyas.', { x1: tr('dos técnicas') })}`,
        li: [`${tr('Sus técnicas del elemento del Aura hacen <b>+{x1}%</b>.', { x1: Math.round(AURA_ELEMENT_BONUS * 100) })}`, `${tr('Con el Aura puede lanzar <b>{x1}</b>: Axel con Shawn de Aura, Fuego cruzado.', { x1: tr('técnicas conjuntas') })}`, `<b>${tr('Cómo equiparla:')}</b> ${tr('toca «+ AURA» y elige en tu colección, o arrastra la carta encima.')}`] },
    ];
    let i = 0;
    const box = document.createElement('div');
    box.className = 'tut-modal aura-intro';
    const close = () => {
      box.remove();
      this.save.auraIntroSeen = true; this.persist();
      // point at the first empty socket so the next step is obvious
      const s = document.querySelector<HTMLElement>('.aura-mini.empty');
      if (s) { s.scrollIntoView({ behavior: 'smooth', block: 'center' }); s.classList.add('picking'); window.setTimeout(() => s.classList.remove('picking'), 2400); }
    };
    const draw = () => {
      const pg = pages[i];
      box.innerHTML = `<div class="panel aura-intro-card"><div class="ain-ic">${pg.ic}</div><h2>${pg.h}</h2><p>${pg.p}</p><ul>${pg.li.map((x) => `<li>${x}</li>`).join('')}</ul>
        <div class="ain-dots">${pages.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
        <div class="tut-nav">${i ? `<button class="btn small blue" id="ainback">${tr('‹ Atrás')}</button>` : '<button class="btn small blue" id="ainskip">Saltar</button>'}<span class="spacer"></span>
        <button class="btn" id="ainnext">${i < pages.length - 1 ? tr('Siguiente ›') : tr('¡A equipar!')}</button></div></div>`;
      box.querySelector('#ainnext')!.addEventListener('click', () => { if (i < pages.length - 1) { i++; sfx('click'); draw(); } else close(); });
      box.querySelector('#ainback')?.addEventListener('click', () => { i--; sfx('click'); draw(); });
      box.querySelector('#ainskip')?.addEventListener('click', close);
    };
    draw();
    document.body.appendChild(box);
  }

  /** v1.5: «¡LOGRO!» banner: medal of its tier (bronze 10, silver 20, gold 50 fichas), the name and how many more there are. */
  private achPop(labels: string[], tokens: number) {
    document.querySelector('.ach-pop')?.remove();
    const tier = tokens >= 50 ? 'g' : tokens >= 20 ? 's' : 'b';
    const el = document.createElement('button');
    el.className = `ach-pop t-${tier}`;
    el.innerHTML = `<span class="ach-medal">${this.misArt('trophy')}</span><span class="ach-tx"><small>${tr('¡LOGRO CONSEGUIDO!')}</small><b>${esc(labels[0])}</b>${labels.length > 1 ? `<em>${tr('y {x1} más · recógelos en Recompensas', { x1: labels.length - 1 })}</em>` : `<em>${tr('Recógelo en Recompensas')}</em>`}</span><i class="ach-shine"></i>`;
    el.addEventListener('click', () => { el.remove(); this.missions('logro'); });
    document.body.appendChild(el);
    sfx('legend');
    window.setTimeout(() => el.classList.add('out'), 4200);
    window.setTimeout(() => el.remove(), 4700);
  }

  private startAuraPick(carrierId: number) {
    this.auraPick = carrierId;
    this.squadPicked = false;
    this.squadFilter = { ...this.squadFilter, rarity: '' };
    this.captainSelect();
    document.querySelector('.sq-picker')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Equips (from a tap in the collection or a drop on the socket) and tells what happened. */
  private tryEquipAura(carrierId: number, auraId: number) {
    const p = this.byId.get(carrierId), ae = this.byId.get(auraId);
    if (!p || !ae) return false;
    const r = equipAura(this.save, p, ae, this.byId); // 1.8: never the same character twice
    if (!r.ok) { this.toast(r.why, 3500); sfx('error'); return false; }
    this.persist();
    const b = auraBonus(this.save, p.id, ae);
    sfx(b.bond ? 'legend' : 'powerup');
    if (b.bond) confetti(18);
    this.toast(tr('{aeName} es el Aura de {pName}{x1}{x2}{x3}', { aeName: ae.name, pName: p.name, x1: b.bond ? tr(' · ♥ ¡compatibles! 20%') : ' · 15%', x2: r.leftSquad ? tr(' (sale del equipo)') : '', x3: r.movedFrom !== null ? ` (deja a ${this.byId.get(r.movedFrom)?.name ?? tr('su portador')})` : '' }), 3500);
    this.auraPick = null;
    this.save.achAura = { ...(this.save.achAura ?? {}), equipped: true, bond: this.save.achAura?.bond || !!b.bond };
    return true;
  }

  /** 1.76 (author): the five saved teams of Mi Equipo — captain portrait, name and size; the open one has its name field. */
  private teamBar() {
    const list = savedSquads(this.save), on = this.save.activeSquad ?? 0;
    return `<div class="team-bar">${list.map((q, i) => {
      const ids = i === on ? squadOf(this.save, this.byId).map((p) => p.id) : q.squad.filter((id) => this.byId.has(id) && this.owned(id));
      return `<button class="team-tab${i === on ? ' on' : ''}" data-team="${i}">${ids[0] !== undefined ? this.mug(ids[0], 32 as 64) : '<span class="team-empty">+</span>'}
        <span><b>${esc(q.name)}</b><small>${ids.length}/${SQUAD_SIZE}</small></span></button>`;
    }).join('')}<label class="team-name">✎ <input id="tmname" maxlength="16" value="${esc(list[on].name)}" aria-label="${tr('Nombre del equipo')}"></label></div>`;
  }

  /** "Mi Equipo": seven candidates (captain first), the captain's starting technique and the starting formation. */
  captainSelect(slot = this.squadSlot) {
    // only the very first time: a saved team switched to empty stays empty until the player fills it (★ Autocompletar)
    if (!this.save.squads && !this.save.squad.length && this.unlockedRoster().length) { fillSquad(this.save, this.m.roster); this.persist(); }
    const squad = squadOf(this.save, this.byId);
    this.captainId = squad[0]?.id ?? null;
    this.squadSlot = Math.max(0, Math.min(slot, squad.length < SQUAD_SIZE ? squad.length : SQUAD_SIZE - 1));
    const cap = squad[0];
    const cur = (this.save.formation as FormationId) in FORMATIONS ? this.save.formation as FormationId : 'equilibrada';
    setMusicContext('map');
    const comboOf = new Map<string, string>();
    const auraNames = squad.map((x) => this.auraEntryOf(x.id)?.name).filter((x): x is string => !!x);
    for (const c of squadCombos(squad, auraNames)) if (c.ready) for (const n of c.combo.needs) if (!comboOf.has(n.player)) comboOf.set(n.player, c.combo.name);
    // a carrier also shows the combination his Aura takes part in
    for (const x of squad) { const an = this.auraEntryOf(x.id)?.name; if (an && comboOf.has(an) && !comboOf.has(x.name)) comboOf.set(x.name, comboOf.get(an)!); }
    const slots = Array.from({ length: SQUAD_SIZE }, (_, i) => {
      const p = squad[i];
      const editing = i === this.squadSlot ? ' editing' : '';
      if (!p) return `<button class="sq-slot empty${editing}" data-slot="${i}"><span class="sq-plus">+</span><small>${i === 0 ? 'Capitán' : tr('Plaza libre')}</small><em>${tr('Arrastra aquí')}</em></button>`;
      // Fix 1.32 (author's choice): the slot keeps its radar and techniques, in a frame of its rarity, and can be dragged
      const er = effectiveRarity(this.save, p), split = p.stats ? this.statSplit(p) : null, st = split?.own ?? null;
      const ae = this.auraEntryOf(p.id), inh = ae ? inheritedTechs(p, ae) : [];
      const al = ALIUS_BY_ID.get(p.id); // 3.0: an Alius slot looks like an Alius card and shows his passive
      return `<div class="sq-slot ccs${collabClass(p.id)}${al ? ` alius al-t${aliusTier(this.save, al.key)}` : ''}${ae ? ' has-aura' : ''} t-${isHero(this.save, p.id) ? 'heroe' : er} rs-${isHero(this.save, p.id) ? 'heroe' : er}${editing}${i === 0 ? ' cap' : ''}${isHero(this.save, p.id) ? ' hero' : ''}${this.squadLanded === i ? ' landed' : ''}" data-slot="${i}" data-drag="${p.id}" style="--rc:${RARITY_COLOR[er]};--ec:${ELEMENT_COLOR[String(p.element)] ?? '#8a9bbd'}">
        ${i === 0 ? '<span class="captain-badge">C</span>' : `<button class="sq-act" data-captain="${p.id}" title="${tr('Hacer capitán')}">★</button>`}
        <button class="sq-act x" data-remove="${p.id}" title="${tr('Quitar')}">✕</button>
        <div class="sq-head">${this.egMedal(p.id)}<div class="sq-mug">${this.liveMug(p.id, 64)}${st ? `<span class="sq-ovr${ae ? ' aura' : ''}" title="${tr('Media{x1}', { x1: ae ? tr(' con su Aura') : '' })}">${statMean(split!.eff!)}</span>` : ''}</div></div>
        <b class="sq-name">${esc(p.name)}</b>
        <div class="sq-tags"><span class="pos">${POS_LABEL[p.position] ?? p.position}</span>${this.elem(p)}${this.rar(p)}</div>
        ${al ? `<span class="sq-alpass" title="${esc(passiveTextAt(ALIUS_PASSIVES[al.passive]))}">${this.stoneIcon(14)} ${esc(ALIUS_PASSIVES[al.passive].name)}</span>` : ''}
        ${comboOf.get(p.name) ? `<span class="sq-combo" title="${tr('Técnica combinada: {x1}', { x1: esc(comboOf.get(p.name)!) })}">🔗 ${esc(comboOf.get(p.name)!)}</span>` : ''}
        ${st ? `<div class="sq-radar">${statRadar(st, STAT_SHORT, RARITY_COLOR[er], split!.add)}</div>` : ''}
        <div class="sq-techs"><small>${tr('TÉCNICA INICIAL')}</small>${p.techniques.slice(0, 5).map((t, ti) => { const usable = this.canStartWith(p, ti), on = this.startOf(p) === ti;
          return `<button class="sq-tech${on ? ' on' : ''}" data-start="${p.id}:${ti}" ${usable ? '' : 'disabled'} title="${esc(tTech(t.name))}${usable ? (on ? tr(' · empieza con esta') : tr(' · pulsa para empezar con esta')) : t.type === 'talento' ? ' · talento pasivo: siempre activo' : tr(' · bloqueada: {x1} en la tienda de técnicas', { x1: isLocked(t) ? tr('solo se aprende comprándola') : tr('aparece en partida desde el nivel {x1}; cómprala para empezar con ella', { x1: Math.floor(t.unlockLevel / 6) }) })}">${this.icon(ICON.manual[t.type], 1)}<span>${esc(tTech(t.name))}</span>${on ? '<em>★</em>' : ''}</button>`; }).join('')}</div>
        ${inh.length ? `<div class="sq-techs aura-techs"><small>${tr('✦ DEL AURA')}</small>${inh.map((t) => `<span class="sq-tech aura" title="${tr('{tName} · heredada de {x1}', { tName: esc(tTech(t.name)), x1: esc(ae!.name) })}">${this.icon(ICON.manual[t.type], 1)}<span>${esc(t.name)}</span></span>`).join('')}</div>` : ''}
        ${this.auraMini(p)}
        <i class="cc-sweep"></i><i class="cc-foil"></i><i class="cc-sparks"></i><i class="cc-bevel"></i><i class="cc-crown"></i>${collabLayers(p.id)}</div>`;
    }).join('');
    this.show(`<div class="screen">${this.titlebar(tr('Mi Equipo'), 'Menú')}
      ${this.squadSynergyPanel(squad)}
      ${this.benchPanel()}
      <div class="panel"><div class="note">${tr('Tienes <b>5 equipos</b>: cambia entre ellos arriba. Elige <b>7 candidatos</b>. Empiezas solo con el <b>capitán</b>; al subir de nivel podrás fichar a los otros seis (máximo {MAX_TEAM} en el campo). Pulsa un futbolista de tu colección para añadirlo o quitarlo, pulsa una plaza para cambiarla, o arrastra para colocar e intercambiar. Se guarda solo.', { MAX_TEAM })}</div>
        ${this.teamBar()}
        ${this.squadAverage(squad)}
        <div class="squad-row">${slots}</div></div>
      <div class="panel sq-picker"><div class="sq-pick-head"><h3>${tr('Tu colección')}</h3>
          <span class="note">${this.auraPick !== null ? `<span class="aura-pick-note">${tr('{x1} <b>Aura de {x2}</b>{x3}', { x1: tr('✦ Elige el'), x2: esc(this.byId.get(this.auraPick)?.name ?? ''), x3: tr(': un Legendario, Mítico o Leyenda (♥ = compatible, 20%)') })}</span> · <button class="linkbtn" id="aucancel">${tr('cancelar')}</button>` : this.squadPicked ? `${tr('Elige quién va a la <b>{x1}</b> ·', { x1: tr('plaza {x1}{x2}', { x1: this.squadSlot + 1, x2: this.squadSlot === 0 ? ' (capitán)' : '' }) })} <button class="linkbtn" id="sqcancel">${tr('cancelar')}</button>` : squad.length < SQUAD_SIZE ? tr('Pulsa un futbolista para añadirlo o quitarlo · o cógelo y arrástralo a una plaza') : tr('Equipo completo: pulsa una plaza para cambiarla, o un futbolista del equipo para quitarlo')}</span>
          <span class="spacer"></span><button class="btn small" id="sqauto" title="${tr('Rellena las plazas libres con tus mejores futbolistas')}">${tr('★ Autocompletar')}</button><button class="btn small blue" id="sqclear" title="${tr('Deja solo al capitán')}">${tr('Vaciar')}</button></div>
        <div class="filters"><input id="sqq" placeholder="${tr('Buscar nombre o equipo')}" value="${esc(this.squadFilter.q)}">
          <div class="sq-rars" id="sqr" title="${tr('Rareza con la que salió (aunque haya ascendido)')}">${RARITY_ORDER.map((r) => `<button class="rar ${r}${this.squadFilter.rarity.split(',').includes(r) ? ' on' : ''}" data-rar="${r}">${RARITY_LABEL[r]}</button>`).join('')}</div>
          <select id="sqp"><option value="">${tr('Posición')}</option>${Object.entries(POS_LABEL).map(([k, v]) => `<option value="${k}" ${this.squadFilter.pos === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <select id="sqe"><option value="">${tr('Elemento')}</option>${['Fuego', 'Aire', 'Bosque', 'Montaña', 'Neutro'].map((e) => `<option value="${e}" ${this.squadFilter.el === e ? 'selected' : ''}>${e}</option>`).join('')}</select>
          <select id="sqs">${[['media', tr('Ordenar: media')], ['rareza', tr('Ordenar: rareza')], ['nombre', tr('Ordenar: nombre')]].map(([v, l]) => `<option value="${v}" ${this.squadFilter.sort === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="grid" id="sqgrid" style="margin-top:10px"></div></div>
      ${cap ? `<div class="panel detail" style="--rc:${RARITY_COLOR[cap.rarity]}"><div class="art">${this.liveMug(cap.id, 128)}${charCanvas(cap.id, 3, 12)}</div><div>
        <h3>${tr('Capitán: {capName} {rar} {elem}', { capName: esc(cap.name), rar: this.rar(cap), elem: this.elem(cap) })}</h3>
        <div class="note" style="margin-top:6px">${tr('★ La <b>técnica inicial</b> de cada futbolista se elige en su plaza, arriba: pulsa la técnica con la que quieres que empiece.')}</div>
        <h3 style="margin-top:10px">${tr('Formación inicial')}</h3><div class="formation-pick">${FORMATION_ORDER.map((f) => this.formationCard(f, f === cur)).join('')}</div>
        <p style="text-align:right"><button class="btn big" id="next">${tr('Elegir arena ▶')}</button></p></div></div>` : (this.unlockedRoster().length ? `<div class="panel"><div class="note">${tr('Este equipo está vacío: elige a tus futbolistas en tu colección o pulsa <b>★ Autocompletar</b>.')}</div></div>` : `<div class="panel"><div class="note">${tr('Aún no tienes futbolistas: consíguelos en Fichajes.')}</div></div>`)}
</div>`);
    this.squadGrid();
    this.on('[data-back]', 'click', () => this.mainMenu());
    this.on('[data-slot]', 'click', (e, el) => {
      if ((e.target as HTMLElement).closest('.sq-act, .sq-tech, .aura-mini') || performance.now() - this.dragEndedAt < 300) return;
      const i = Number(el.dataset.slot);
      // Fix 1.32: a slot is «picked» on purpose; clicking it again unpicks it
      this.squadPicked = !(this.squadPicked && this.squadSlot === i);
      this.captainSelect(i);
      if (this.squadPicked) document.querySelector('.sq-picker')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    this.squadDrag(); // Fix 1.32: pick a card up and move it (slots and collection)
    // 1.76 (author): five teams to rotate between; the open one can be renamed
    this.on('[data-team]', 'click', (_e, el) => {
      const i = Number(el.dataset.team);
      if (i === (this.save.activeSquad ?? 0)) return;
      switchSquad(this.save, i); this.persist(); sfx('powerup'); this.squadPicked = false; this.auraPick = null;
      this.toast(`${savedSquads(this.save)[i].name}: ${this.save.squad.length ? 'cargado' : tr('vacío, elige a tus futbolistas')}`);
      this.captainSelect(0);
    });
    document.getElementById('tmname')?.addEventListener('change', (e) => { renameSquad(this.save, this.save.activeSquad ?? 0, (e.target as HTMLInputElement).value); this.persist(); this.captainSelect(); });
    this.squadLanded = -1;
    // v1.5: the Aura socket: an equipped Aura opens its sheet, an empty one starts choosing from the collection
    this.on('[data-aura-slot]', 'click', (e, el) => {
      e.stopPropagation();
      if (performance.now() - this.dragEndedAt < 300) return;
      const id = Number(el.dataset.auraSlot);
      if (el.dataset.auraOpen) { this.auraInfo(id); return; }
      if (this.auraPick === id) { this.auraPick = null; this.captainSelect(); return; }
      this.startAuraPick(id);
    });
    document.getElementById('aucancel')?.addEventListener('click', () => { this.auraPick = null; this.captainSelect(); });
    this.on('[data-go-coaches]', 'click', () => this.coachesScreen('squad')); // pre-2.0: the bench
    if (!this.save.auraIntroSeen && squad.length) this.auraIntro(); // v1.5 (author): how Auras work, the first time
    document.getElementById('sqcancel')?.addEventListener('click', () => { this.squadPicked = false; this.captainSelect(); });
    document.getElementById('sqauto')?.addEventListener('click', () => {
      // the best owned footballers by their real mean (ascension, HÉROE and training included) fill the free slots
      const ids = squadOf(this.save, this.byId).map((p) => p.id);
      const pool = this.unlockedRoster().filter((p) => !ids.includes(p.id)).sort((a, b) => this.meanOf(b) - this.meanOf(a));
      const taken = () => [...ids, ...ids.map((c) => this.save.auras?.[String(c)]).filter((a): a is number => a !== undefined)].map((x) => this.byId.get(x)!).filter(Boolean);
      for (const p of pool) { if (ids.length >= SQUAD_SIZE) break; if (clashWith(p, taken()) || carrierOf(this.save, p.id) !== null) continue; ids.push(p.id); } // 1.8: one of each character
      setSquad(this.save, ids); this.persist(); sfx('powerup'); this.squadPicked = false; this.captainSelect();
    });
    document.getElementById('sqclear')?.addEventListener('click', (e) => this.armed(e.currentTarget as HTMLElement, () => {
      clearSquad(this.save, this.byId); // 1.76: the ones who leave take their Auras off
      this.persist(); sfx('click'); this.squadPicked = false; this.captainSelect(1);
    }));
    this.on('[data-captain]', 'click', (_e, el) => { makeCaptain(this.save, this.byId, Number(el.dataset.captain)); this.persist(); sfx('powerup'); this.captainSelect(0); });
    this.on('[data-remove]', 'click', (_e, el) => { removeFromSquad(this.save, this.byId, Number(el.dataset.remove)); this.persist(); this.captainSelect(); });
    this.on('.fcard', 'click', (_e, el) => { this.save.formation = el.dataset.f!; this.persist(); this.captainSelect(); });
    this.on('[data-start]', 'click', (e, el) => { e.stopPropagation(); this.setStart(el.dataset.start!); this.captainSelect(this.squadSlot); });
    const refilter = () => {
      const v = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLSelectElement).value;
      // 1.88 (author): several base rarities at once; a footballer counts by the rarity he came out with, not the one he ascended to
      const rars = [...document.querySelectorAll<HTMLElement>('#sqr [data-rar].on')].map((b) => b.dataset.rar).join(',');
      this.squadFilter = { q: v('sqq'), rarity: rars, pos: v('sqp'), el: v('sqe'), sort: v('sqs') || 'media' };
      this.squadLimit = 48;
      this.squadGrid();
    };
    document.getElementById('sqq')!.addEventListener('input', refilter);
    document.querySelectorAll<HTMLElement>('#sqr [data-rar]').forEach((b) => b.addEventListener('click', () => { b.classList.toggle('on'); refilter(); }));
    document.getElementById('sqp')!.addEventListener('change', refilter);
    document.getElementById('sqe')!.addEventListener('change', refilter);
    document.getElementById('sqs')!.addEventListener('change', refilter);
    document.getElementById('next')?.addEventListener('click', () => this.mapSelect());
  }

  private dragEndedAt = 0;
  private squadLanded = -1;
  private dragReady = false;
  /**
   * Fix 1.32: cards of Mi Equipo can be picked up for real: with the mouse (or a pen) a card lifts, follows the pointer
   * leaning with the movement, the slot under it lights up, and on release it flies into that slot (swapping when it
   * was in another one); dropped elsewhere it flies back. A card taken out of the slots and dropped outside them leaves
   * the squad. Touch keeps the taps (dragging would fight the page scroll).
   */
  private squadDrag() {
    if (this.dragReady) return;
    this.dragReady = true;
    type St = { id: number; el: HTMLElement; x0: number; y0: number; pid: number; fromSlot: number; ghost?: HTMLElement; over?: HTMLElement | null; lx: number; tilt: number; auraOk: boolean; snapped: boolean };
    let st: St | null = null;
    let preview: HTMLElement | null = null;
    // v1.5: the Aura sockets are small: within this many pixels of one, the card is pulled into it (magnet)
    const MAGNET = 26;
    const socketNear = (x: number, y: number) => {
      let best: HTMLElement | null = null, bd = Infinity;
      for (const s of document.querySelectorAll<HTMLElement>('.squad-row [data-aura-slot]')) {
        const r = s.getBoundingClientRect();
        const ddx = Math.max(r.left - x, 0, x - r.right), ddy = Math.max(r.top - y, 0, y - r.bottom), d = Math.hypot(ddx, ddy);
        if (d <= MAGNET && d < bd) { bd = d; best = s; }
      }
      return best;
    };
    /** where the ghost goes to sit inside a socket: centred on it and scaled to its size (transform from its start box) */
    const fitInto = (g: HTMLElement, to: DOMRect, extra = 1) => {
      const x0 = parseFloat(g.style.left), y0 = parseFloat(g.style.top), w = g.offsetWidth, h = g.offsetHeight;
      const k = Math.min(to.width / w, to.height / h) * extra;
      return `translate(${(to.left + to.width / 2 - (x0 + w / 2)).toFixed(1)}px, ${(to.top + to.height / 2 - (y0 + h / 2)).toFixed(1)}px) rotate(0deg) scale(${k.toFixed(3)})`;
    };
    this.root.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      const t = e.target as HTMLElement;
      const el = t.closest<HTMLElement>('[data-drag]');
      if (!el || t.closest('.sq-act, button, select, input')) return;
      const slot = el.closest<HTMLElement>('[data-slot]');
      const dp = this.byId.get(Number(el.dataset.drag));
      st = { id: Number(el.dataset.drag), el, x0: e.clientX, y0: e.clientY, pid: e.pointerId, fromSlot: slot ? Number(slot.dataset.slot) : -1, lx: e.clientX, tilt: 0,
        auraOk: !!dp && canBeAura(this.save, dp) && this.save.captainId !== dp.id, snapped: false };
    });
    window.addEventListener('pointermove', (e) => {
      if (!st || e.pointerId !== st.pid) return;
      const dx = e.clientX - st.x0, dy = e.clientY - st.y0;
      if (!st.ghost) {
        if (Math.hypot(dx, dy) < 7) return;
        const card = st.el.matches('.pcard') ? st.el : st.el.querySelector<HTMLElement>('.pcard') ?? st.el;
        const r = card.getBoundingClientRect();
        const g = card.cloneNode(true) as HTMLElement;
        g.classList.add('drag-ghost');
        Object.assign(g.style, { width: `${r.width}px`, left: `${r.left}px`, top: `${r.top}px` });
        document.body.appendChild(g);
        st.ghost = g;
        st.el.classList.add('drag-src');
        document.body.classList.add('dragging-card', st.auraOk ? 'drag-aura-ok' : 'drag-aura-no'); // v1.5: sockets show if it fits
        sfx('click');
      }
      e.preventDefault();
      // the card leans towards where it is going, and settles when the pointer slows down
      st.tilt = st.tilt * 0.8 + Math.max(-14, Math.min(14, (e.clientX - st.lx) * 0.9)) * 0.2;
      st.lx = e.clientX;
      // v1.5: an Aura socket (under the pointer or within the magnet distance) wins over the slot itself
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const sock = hit?.closest<HTMLElement>('[data-aura-slot]') ?? socketNear(e.clientX, e.clientY);
      const under = sock ?? hit?.closest<HTMLElement>('[data-slot]') ?? null;
      const snap = !!sock && st.auraOk && Number(sock.dataset.auraSlot) !== st.id;
      if (snap !== st.snapped) { st.ghost.style.transition = 'transform .14s ease-out'; window.setTimeout(() => { if (st?.ghost) st.ghost.style.transition = ''; }, 150); st.snapped = snap; }
      if (snap) {
        // the card shrinks into the socket and the socket shows the Aura exactly as it will look once dropped
        // (portrait, name and percentage framed in the socket), so the fit is never in doubt
        st.ghost.style.transformOrigin = '50% 50%';
        st.ghost.style.transform = fitInto(st.ghost, sock!.getBoundingClientRect(), 1.15);
        const r = sock!.getBoundingClientRect();
        if (!preview || preview.dataset.for !== sock!.dataset.auraSlot) {
          preview?.remove();
          const p = this.byId.get(st.id)!, bond = bondOf(Number(sock!.dataset.auraSlot), p.id);
          preview = document.createElement('div');
          preview.dataset.for = sock!.dataset.auraSlot;
          preview.className = `aura-mini aura-preview t-${isHero(this.save, p.id) ? 'heroe' : effectiveRarity(this.save, p)}${bond ? ' bond' : ''}`;
          preview.style.cssText = `--rc:${RARITY_COLOR[effectiveRarity(this.save, p)]};--ec:${ELEMENT_COLOR[String(p.element)] ?? '#8a9bbd'}`;
          preview.innerHTML = `<span class="am-mug">${this.mug(p.id, 40)}</span><span class="am-txt"><small>${tr('SOLTAR')}</small><b>${esc(p.name.split(' ')[0])}</b><em>${bond ? '♥ ' : ''}+${Math.round((bond ? BOND_PCT : AURA_PCT) * 100)}%</em></span>`;
          document.body.appendChild(preview);
        }
        Object.assign(preview.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
        st.ghost.style.opacity = '0.25';
      } else {
        preview?.remove(); preview = null;
        st.ghost.style.opacity = '';
        st.ghost.style.transformOrigin = '';
        st.ghost.style.transform = `translate(${dx}px, ${dy}px) rotate(${st.tilt.toFixed(1)}deg) scale(1.08)`;
      }
      st.ghost.classList.toggle('in-socket', snap);
      if (under !== st.over) {
        st.over?.classList.remove('drop', 'drop-bad');
        under?.classList.add(under.dataset.auraSlot && !snap ? 'drop-bad' : 'drop');
        st.over = under;
        if (under) sfx(under.dataset.auraSlot && !snap ? 'error' : 'click');
      }
    }, { passive: false });
    const end = (e: PointerEvent) => {
      if (!st || e.pointerId !== st.pid) return;
      const s0 = st; st = null;
      if (!s0.ghost) return; // no movement: it was a click
      this.dragEndedAt = performance.now();
      document.body.classList.remove('dragging-card', 'drag-aura-ok', 'drag-aura-no');
      preview?.remove(); preview = null;
      s0.over?.classList.remove('drop', 'drop-bad');
      const g = s0.ghost;
      const fly = (to: DOMRect | null, after: () => void) => {
        const r = g.getBoundingClientRect();
        if (to) {
          g.style.transition = 'transform .22s cubic-bezier(.2,.9,.3,1.2), opacity .22s';
          const base = { x: parseFloat(g.style.left), y: parseFloat(g.style.top) };
          g.style.transform = `translate(${to.left - base.x + (to.width - r.width) / 2}px, ${to.top - base.y}px) rotate(0deg) scale(1)`;
        } else { g.style.transition = 'transform .2s, opacity .2s'; g.style.opacity = '0'; }
        window.setTimeout(() => { g.remove(); after(); }, 220);
      };
      const inRow = !!document.elementFromPoint(e.clientX, e.clientY)?.closest('.squad-row');
      if (s0.over?.dataset.auraSlot) {
        const carrier = Number(s0.over.dataset.auraSlot);
        const okDrop = s0.auraOk && s0.id !== carrier;
        if (okDrop) {
          // it settles into the socket (centred, at the socket's size) and fades as the real small card appears there
          g.style.transformOrigin = '50% 50%';
          g.style.transition = 'transform .18s cubic-bezier(.2,.9,.3,1.1), opacity .18s .06s';
          g.style.transform = fitInto(g, s0.over.getBoundingClientRect(), 1);
          g.style.opacity = '0.2';
          window.setTimeout(() => {
            g.remove();
            s0.el.classList.remove('drag-src');
            if (this.tryEquipAura(carrier, s0.id)) this.auraLanded = carrier;
            this.captainSelect();
            this.auraLanded = null;
          }, 190);
        } else {
          fly(s0.el.getBoundingClientRect(), () => { s0.el.classList.remove('drag-src'); this.tryEquipAura(carrier, s0.id); this.captainSelect(); });
        }
      } else if (s0.over) {
        const slot = Number(s0.over.dataset.slot);
        const target = (s0.over.querySelector('.pcard') ?? s0.over).getBoundingClientRect();
        fly(target, () => {
          const capWhy = squadAliusProblem(this.save, this.byId, slot, s0.id); // 3.0
          if (capWhy) { this.toast(capWhy, 3800); sfx('error'); this.captainSelect(); return; }
          const clash = placeInSquad(this.save, this.byId, slot, s0.id);
          if (clash) { this.toast(tr('{x1} es el mismo personaje que {clashName}: no pueden estar los dos en tu equipo.', { x1: this.byId.get(s0.id)?.name ?? '', clashName: clash.name }), 3800); sfx('error'); this.captainSelect(); return; }
          this.persist(); sfx('powerup'); this.squadPicked = false; this.squadLanded = slot;
          this.captainSelect(slot);
        });
      } else if (s0.fromSlot >= 0 && !inRow && squadOf(this.save, this.byId).length > 1) {
        // a card taken out of the squad and dropped outside: it leaves
        fly(null, () => { removeFromSquad(this.save, this.byId, s0.id); this.persist(); sfx('click'); this.captainSelect(); });
      } else {
        fly(s0.el.getBoundingClientRect(), () => s0.el.classList.remove('drag-src'));
      }
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  }

  /** real stat mean of an owned footballer (0 when it has no stats) */
  private meanOf(p: RosterEntry) { const st = this.statsOf(p); return st ? statMean(st) : 0; }

  /** Owned players for the picker, redrawn alone so typing in the search box keeps its focus. */
  private squadGrid() {
    const box = document.getElementById('sqgrid');
    if (!box) return;
    const f = this.squadFilter, q = f.q.trim().toLowerCase();
    const inSquad = new Set(squadOf(this.save, this.byId).map((p) => p.id));
    const meanCache = new Map<number, number>();
    const mean = (p: RosterEntry) => { let v = meanCache.get(p.id); if (v === undefined) { v = this.meanOf(p); meanCache.set(p.id, v); } return v; };
    const rarSet = f.rarity ? new Set(f.rarity.split(',')) : null; // base rarity (p.rarity), never the ascended one
    const list = this.unlockedRoster().filter((p) => (!rarSet || rarSet.has(p.rarity)) && (!f.pos || p.position === f.pos) && (!f.el || String(p.element) === f.el)
      && (!q || p.name.toLowerCase().includes(q) || p.teams.some((t) => teamLabel(t).toLowerCase().includes(q))))
      .sort((a, b) => f.sort === 'nombre' ? a.name.localeCompare(b.name)
        : f.sort === 'rareza' ? RARITY_ORDER.indexOf(effectiveRarity(this.save, b)) - RARITY_ORDER.indexOf(effectiveRarity(this.save, a)) || mean(b) - mean(a)
        : mean(b) - mean(a) || a.name.localeCompare(b.name));
    const sq = squadOf(this.save, this.byId);
    const partners = new Map<string, string>();
    for (const c of squadCombos(sq, sq.map((x) => this.auraEntryOf(x.id)?.name).filter((x): x is string => !!x))) if (!c.ready && c.missing.length === 1) partners.set(c.missing[0], c.combo.name);
    // v1.5: while choosing an Aura, those who can be one come first (compatible ones before all), the rest greyed out
    const ap = this.auraPick;
    if (ap !== null) list.sort((a, b) => Number(canBeAura(this.save, b) && b.id !== ap) - Number(canBeAura(this.save, a) && a.id !== ap) || Number(!!bondOf(ap, b.id)) - Number(!!bondOf(ap, a.id)));
    const auraBadge = (p: RosterEntry) => {
      const c = carrierOf(this.save, p.id);
      if (ap !== null) return !canBeAura(this.save, p) || p.id === ap ? undefined : bondOf(ap, p.id) ? '♥ COMPATIBLE 20%' : c !== null ? tr('✦ AURA DE {x1}', { x1: (this.byId.get(c)?.name ?? '').split(' ')[0].toUpperCase() }) : '✦ AURA 15%';
      return c !== null ? tr('✦ AURA DE {x1}', { x1: (this.byId.get(c)?.name ?? '').split(' ')[0].toUpperCase() }) : undefined;
    };
    box.innerHTML = list.slice(0, this.squadLimit).map((p) => this.pcard(p, { sel: inSquad.has(p.id), badge: auraBadge(p) ?? (inSquad.has(p.id) ? tr('✔ EQUIPO') : partners.has(p.name) ? `🔗 ${partners.get(p.name)}` : undefined) })
      .replace('<div class="pcard', `<div data-drag="${p.id}" class="pcard${inSquad.has(p.id) ? ' in-squad' : ''}${ap !== null ? (canBeAura(this.save, p) && p.id !== ap ? ' aura-ok' : ' aura-no') : ''}${ap !== null && bondOf(ap, p.id) ? ' aura-bond' : ''}`)).join('')
      + (list.length > this.squadLimit ? `<button class="btn blue" id="sqmore">${tr('Mostrar más ({x1})', { x1: list.length - this.squadLimit })}</button>` : '')
      + (list.length ? '' : `<div class="note">${tr('Nadie coincide con el filtro.')}</div>`);
    mountPreviews();
    box.querySelectorAll<HTMLElement>('.pcard[data-id]').forEach((el) => {
      el.addEventListener('click', () => {
        if (performance.now() - this.dragEndedAt < 300) return; // the end of a drag is not a click
        // Fix 1.32: one click adds (first free slot, or the slot picked on purpose) or removes; a full squad asks for a slot
        const id = Number(el.dataset.id), squad = squadOf(this.save, this.byId);
        if (this.auraPick !== null) { // v1.5: choosing an Aura: the tap equips (or explains why not)
          if (this.tryEquipAura(this.auraPick, id)) this.captainSelect();
          return;
        }
        if (inSquad.has(id) && !this.squadPicked) {
          if (squad.length === 1) { this.toast(tr('Tu equipo necesita al menos al capitán')); sfx('error'); return; }
          removeFromSquad(this.save, this.byId, id); sfx('click');
        } else if (this.squadPicked || squad.length < SQUAD_SIZE) {
          const was = carrierOf(this.save, id); // v1.5: an Aura that joins the squad stops being an Aura: say so
          const capWhy = squadAliusProblem(this.save, this.byId, this.squadPicked ? this.squadSlot : squad.length, id); // 3.0
          if (capWhy) { this.toast(capWhy, 3800); sfx('error'); return; }
          const clash = placeInSquad(this.save, this.byId, this.squadPicked ? this.squadSlot : squad.length, id);
          if (clash) { this.toast(tr('{x1} es el mismo personaje que {clashName}: no pueden estar los dos en tu equipo.', { x1: this.byId.get(id)?.name ?? '', clashName: clash.name }), 3800); sfx('error'); return; }
          sfx('powerup');
          if (was !== null) this.toast(tr('{x1} entra en el equipo y deja de ser el Aura de {x2}', { x1: this.byId.get(id)?.name ?? '', x2: this.byId.get(was)?.name ?? '' }), 3500);
        } else {
          this.toast(tr('Equipo completo: pulsa la plaza que quieres cambiar o quita a alguien')); sfx('error');
          document.querySelector('.squad-row')?.classList.add('ping'); window.setTimeout(() => document.querySelector('.squad-row')?.classList.remove('ping'), 700);
          return;
        }
        this.persist();
        this.squadPicked = false;
        const n = squadOf(this.save, this.byId).length;
        this.captainSelect(n < SQUAD_SIZE ? n : SQUAD_SIZE - 1);
      });
    });
    document.getElementById('sqmore')?.addEventListener('click', () => { this.squadLimit += 48; this.squadGrid(); });
  }

  private formationCard(f: FormationId, on: boolean) {
    const F = FORMATIONS[f];
    return `<button class="fcard${on ? ' on' : ''}" data-f="${f}">${FORMATION_ICON(f, 56)}<div><span class="fk">[${F.key}]</span> <b>${F.label}</b>
      <div class="note">${esc(F.description)}</div></div></button>`;
  }

  /** v1.7: the arena picked on the map path (the next one to beat by default) */
  private mapPick: string | null = null;

  /** v1.7: map path. The arenas as stops of a winding road, each one harder than the one before; a side panel shows the picked one. */
  mapSelect() {
    const maps = this.m.maps;
    const state = (mp: (typeof maps)[number]) => this.save.clearedMaps.includes(mp.id) ? 'cleared' : isMapUnlocked(mp, this.save) ? 'open' : 'locked';
    const next = maps.find((mp) => state(mp) === 'open');
    if (!this.mapPick || !maps.some((mp) => mp.id === this.mapPick)) this.mapPick = next?.id ?? maps[maps.length - 1]?.id ?? null;
    const cleared = maps.filter((mp) => state(mp) === 'cleared').length;
    // snake layout: rows left to right, then right to left; 2 per row on narrow screens
    const per = window.innerWidth < 620 ? 2 : maps.length > 8 ? 4 : 3;
    const rows = Math.ceil(maps.length / per);
    const pos = maps.map((_, i) => {
      const r = Math.floor(i / per), c = i % per;
      const col = r % 2 ? per - 1 - c : c;
      return { x: (col + 0.5) / per * 100, y: (r + 0.5) / rows * 100, r };
    });
    const road = pos.slice(1).map((b, k) => {
      const a = pos[k], mp = maps[k + 1];
      const ax = a.x * 10, ay = a.y * 10, bx = b.x * 10, by = b.y * 10;
      const d = a.r === b.r ? `M${ax} ${ay} C${(ax + bx) / 2} ${ay - 45} ${(ax + bx) / 2} ${by + 45} ${bx} ${by}`
        : `M${ax} ${ay} C${ax + (ax > 500 ? 1 : -1) * 150} ${ay} ${bx + (bx > 500 ? 1 : -1) * 150} ${by} ${bx} ${by}`;
      return `<path class="mp-seg ${state(mp)}" style="--tc:${this.tierColor(mp.tier ?? k + 2)}" d="${d}" vector-effect="non-scaling-stroke"/>`;
    }).join('');
    const nodes = maps.map((mp, i) => {
      const st = state(mp), done = this.save.clearedRanks[mp.id] ?? [];
      return `<button class="mp-node st-${st}${mp.id === next?.id ? ' st-next' : ''}${mp.id === this.mapPick ? ' sel' : ''}" data-pick="${mp.id}"
        style="left:${pos[i].x}%;top:${pos[i].y}%;--tc:${this.tierColor(mp.tier ?? i + 1)}" title="${esc(mp.name)}">
        <span class="mp-disc">${mp.minimapTexture ? `<img src="${mp.minimapTexture}" alt="" loading="lazy">` : ''}
          <i class="mp-num">${mp.tier ?? i + 1}</i>${st === 'locked' ? '<i class="mp-lock">🔒</i>' : st === 'cleared' ? '<i class="mp-ok">✔</i>' : ''}</span>
        <span class="mp-name">${esc(mp.name)}</span>
        <span class="mp-pips">${RANK_ORDER.map((id) => `<i class="${done.includes(id) ? 'on' : ''}"></i>`).join('')}</span></button>`;
    }).join('');
    if (this.save.difficulty === 'O' && !rankOOpen(serverNow())) this.save.difficulty = 'Z'; // 3.3: Ω isn't open yet
    const rk = this.save.difficulty;
    const zShut = !rankZOpen(serverNow()), oShut = !rankOOpen(serverNow());
    const ranks = RANK_ORDER.map((id) => {
      const R = RANKS[id], shut = (id === 'Z' && zShut) || (id === 'O' && oShut);
      return `<button class="rk4 r-${id}${id === rk ? ' on' : ''}${shut ? ' rk4-shut' : ''}" data-rank="${id}"${shut ? ` title="${id === 'O' ? tr('El Rango Ω llega el 31 de diciembre a las 12:00') : tr('El Rango Z llega el martes a las 12:00')}"` : ''}><span class="rk4-l${id === 'Z' && !shut ? ' rk4-z' : id === 'O' ? ' rk4-z rk4-o' : ''}">${shut ? '🔒' : id === 'Z' ? zEmblem() : id === 'O' ? omegaEmblem() : id}</span><small>${shut ? (id === 'O' ? this.leftShort(rankOLeftMs(serverNow())) : this.rankZCountdown()) : `×${R.reward}`}</small></button>`;
    }).join('');
    this.show(`<div class="screen ms-screen mp-screen">${this.titlebar(tr('Camino de arenas'), tr('Mi Equipo'))}
      <div class="ms-diff r-${rk}"><div class="ms-dl"><small>${tr('DIFICULTAD')}</small><b>${tr('Rango {x1}', { x1: rk === 'Z' ? zEmblem('z-inl') : rk === 'O' ? omegaEmblem('z-inl') : rk })}</b><p>${tr('{x1} Recompensas ×{x2}.', { x1: esc(rankDef(rk).blurb), x2: RANKS[rk].reward })}</p></div><div class="ms-ranks">${ranks}</div></div>
      <div class="ms-team"><span><small>${tr('TU EQUIPO')}</small><b>${tr('{x1} (capitán) · {squadOfLength}/{SQUAD_SIZE}', { x1: esc(squadOf(this.save, this.byId)[0]?.name ?? '—'), squadOfLength: squadOf(this.save, this.byId).length, SQUAD_SIZE })}</b></span>
        <span class="m4-faces">${squadOf(this.save, this.byId).slice(0, 7).map((p) => { const ae = this.auraEntryOf(p.id); return `<span class="m4-face${ae ? ' with-aura' : ''}" style="--rc:${RARITY_COLOR[effectiveRarity(this.save, p)]}" title="${esc(p.name)}${ae ? ` · Aura: ${esc(ae.name)}` : ''}">${this.mug(p.id, 38)}${ae ? `<i class="ms-aura">${this.mug(ae.id, 40)}</i>` : ''}</span>`; }).join('')}</span>
        <button class="btn small" id="toteam">${tr('{x1} Cambiar equipo', { x1: uiIcon('team') })}</button></div>
      <div class="mp-wrap">
        <div class="mp-board">
          <div class="mp-head"><span><small>${tr('TU RECORRIDO')}</small><b>${tr('{cleared}/{mapsLength} arenas superadas', { cleared, mapsLength: maps.length })}</b></span>
            <span class="mp-prog"><i style="width:${cleared / Math.max(1, maps.length) * 100}%"></i></span>
            <span class="mp-legend"><i class="e"></i>${tr('Fácil')}<i class="h"></i>${tr('Difícil')}<i class="x"></i>${tr('Brutal')}</span></div>
          <div class="mp-road" style="height:${rows * (per === 2 ? 150 : 168)}px">
            <svg class="mp-svg" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">${road}</svg>${nodes}</div>
        </div>
        <aside class="mp-detail" id="mpdetail"></aside>
      </div></div>`);
    const detail = () => {
      const box = document.getElementById('mpdetail');
      const mp = maps.find((x) => x.id === this.mapPick);
      if (!box || !mp) return;
      const i = maps.indexOf(mp), tier = mp.tier ?? i + 1, st = state(mp), done = this.save.clearedRanks[mp.id] ?? [];
      const sc = mapTierScale(tier);
      const prev = maps.find((x) => `clear:${x.id}` === mp.unlock);
      const bossName = mp.boss !== null ? this.byId.get(mp.boss)?.name ?? this.m.units.find((u) => u.id === mp.boss)?.name ?? '—' : '—';
      const label = ['Paseo', 'Fácil', 'Normal', 'Exigente', 'Difícil', tr('Muy difícil'), 'Brutal', 'Leyenda'][Math.min(7, Math.floor((tier - 1) / maps.length * 8))];
      box.style.setProperty('--tc', this.tierColor(tier));
      box.className = `mp-detail st-${st}`;
      box.innerHTML = `<div class="mp-art">${mp.minimapTexture ? `<img src="${mp.minimapTexture}" alt="">` : ''}
          <span class="mp-stage">${tr('ETAPA {tier} / {mapsLength}', { tier, mapsLength: maps.length })}</span>${st === 'cleared' ? '<span class="mc4-ok">✔ SUPERADA</span>' : ''}
          <h3>${esc(mp.name)}</h3>${st === 'locked' ? `<div class="mc4-lock"><span>🔒</span>${tr('Supera {x1}', { x1: esc(prev?.name ?? tr('la arena anterior')) })}</div>` : ''}</div>
        <div class="mp-body">
          <div class="mp-diffbar"><small>${tr('DIFICULTAD')}</small><span class="mp-meter">${maps.map((_, k) => `<i class="${k < tier ? 'on' : ''}" style="--tc:${this.tierColor(k + 1)}"></i>`).join('')}</span><b>${label}</b></div>
          ${mp.blurb ? `<p class="mp-blurb">${esc(mp.blurb)}</p>` : ''}
          <div class="mp-boss">${mp.boss !== null ? this.mug(mp.boss, 52) : ''}<div><small>${tr('JEFE FINAL')}</small><b>${esc(bossName)}</b></div></div>
          <div class="mc4-chips"><span>${uiIcon('clock')}${fmtTime(mp.durationSec)}</span><span>${tr('{x1}{enemiesLength} rivales', { x1: uiIcon('team'), enemiesLength: mp.enemies.length })}</span><span title="${tr('Multiplicador de puntos del ranking por la dificultad de la arena')}">${tr('{x1}Ranking ×{x2}', { x1: uiIcon('crown'), x2: String(+mapMult(mp.id).toFixed(2)).replace('.', ',') })}</span>${tier > 1 ? `<span class="hard">${tr('{x1}Rivales +{x2}% vida · +{x3}% daño', { x1: uiIcon('fire'), x2: Math.round((sc.hp - 1) * 100), x3: Math.round((sc.damage - 1) * 100) })}</span>` : ''}</div>
          <div class="m4-ranks mc4-ranks">${RANK_ORDER.map((id) => `<i class="${done.includes(id) ? 'on' : ''} r-${id}">${rankLetter(id)}</i>`).join('')}<small>${tr('{doneLength}/{RANK_ORDERLength} rangos', { doneLength: done.length, RANK_ORDERLength: RANK_ORDER.length })}</small></div>
          <button class="btn mp-go" data-map="${mp.id}" ${st === 'locked' ? 'disabled' : ''}>${st === 'locked' ? '🔒 Bloqueada' : tr('¡Saltar al campo! ▶')}</button>
        </div>`;
      this.on('[data-map]', 'click', () => {
        const squad = squadOf(this.save, this.byId);
        if (squad.length) this.startRun(mp.id, [squad[0]], squad);
      }, box);
    };
    detail();
    this.on('[data-pick]', 'click', (_e, el) => {
      this.mapPick = el.dataset.pick!;
      document.querySelectorAll('.mp-node.sel').forEach((n) => n.classList.remove('sel'));
      el.classList.add('sel');
      sfx('click');
      detail();
      if (window.innerWidth < 900) document.getElementById('mpdetail')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    document.querySelector('.mp-node.sel')?.scrollIntoView({ block: 'nearest' });
    document.getElementById('toteam')?.addEventListener('click', () => this.captainSelect());
    this.on('[data-rank]', 'click', (_e, el) => {
      if (el.dataset.rank === 'O' && !rankOOpen(serverNow())) { this.toast(tr('El Rango Ω llega el 31 de diciembre a las 12:00 · faltan {x1}', { x1: this.leftText(rankOLeftMs(serverNow())) }), 3000); return; }
      if (el.dataset.rank === 'Z' && !rankZOpen(serverNow())) { this.toast(tr('El Rango Z llega el martes 10 a las 12:00 · {rankZCountdown}', { rankZCountdown: this.rankZCountdown(true) }), 3000); return; }
      this.save.difficulty = el.dataset.rank as Rank; this.persist(); this.mapSelect();
    });
    this.on('[data-back]', 'click', () => this.captainSelect());
  }
  /** 3.3: days, or hours on the last day, of a countdown (the locked rank buttons) */
  private leftShort(ms: number) {
    const h = Math.ceil(ms / 3_600_000);
    return h <= 24 ? `${h} h` : tr('{d} días', { d: Math.ceil(ms / 86_400_000) });
  }
  /** days (or hours, on the last day) until Rango Z opens; `long` for a sentence */
  private rankZCountdown(long = false) {
    const now = serverNow(), ms = rankZLeftMs(now), d = rankZDaysLeft(now), h = Math.ceil(ms / 3_600_000);
    if (ms <= 0) return long ? tr('Ya está aquí') : 'Abierto';
    if (h <= 24) return long ? `Faltan ${h} h` : `${h} h`;
    return long ? tr('Faltan {d} días', { d }) : tr('{d} días', { d });
  }
  /** green for the first arenas, then yellow, red and purple for the last ones */
  private tierColor(tier: number) {
    const n = Math.max(2, this.m.maps.length);
    const h = (135 - (tier - 1) / (n - 1) * 195 + 360) % 360;
    return `hsl(${h.toFixed(0)} 80% 55%)`;
  }

  // ------------------------------------------------------------- collection
  /** Fix 1.31: team rewards (crest, kit, captain) ready to collect in the Colección, counted like its own «!» marks. */
  private collectionClaims() { return this.teamClaimList().length; }
  /** v1.4: every team reward ready to collect, with its team, so the notices can say which ones */
  private teamClaimList() {
    const main = new Set(this.m.mainTeams ?? []);
    const teams = [...new Set(this.m.roster.flatMap((p) => p.teams))].filter((t) => main.has(t));
    return teams.flatMap((t) => (['crest', 'kit', 'captain'] as TeamRewardKind[])
      .filter((k) => (k !== 'kit' || !!this.m.kits?.[t]) && canClaim(this.save, this.m.roster, t, k)).map((k) => ({ team: t, kind: k })));
  }
  /** «Raimon: escudo y equipación · Royal Academy: duplicado del capitán» */
  private claimText(list: { team: string; kind: TeamRewardKind }[]) {
    const NAME: Record<TeamRewardKind, string> = { crest: 'escudo', kit: 'equipación', captain: tr('duplicado del capitán') };
    const by = new Map<string, string[]>();
    for (const c of list) by.set(c.team, [...(by.get(c.team) ?? []), NAME[c.kind]]);
    const parts = [...by].map(([t, ks]) => `${teamLabel(t)}: ${ks.length > 1 ? `${ks.slice(0, -1).join(', ')} y ${ks[ks.length - 1]}` : ks[0]}`);
    return parts.length > 3 ? tr('{x1} y {x2} equipo(s) más', { x1: parts.slice(0, 3).join(' · '), x2: parts.length - 3 }) : parts.join(' · ');
  }
  /** a notice that belongs to the screen it was shown on: it leaves with it, and a tap opens the Colección */
  private claimNotice(list: { team: string; kind: TeamRewardKind }[], lead: string) {
    if (!list.length) return;
    this.toast(`${lead} ${this.claimText(list)}`, 5000);
    const t = document.querySelector<HTMLElement>('.toast');
    if (!t) return;
    t.classList.add('screen-bound', 'tappable');
    t.addEventListener('click', () => { t.remove(); this.collectionView = 'equipos'; this.collection(); });
  }
  /** claims already announced, so the notice shows only when something new became collectable */
  private claimsAnnounced = -1;

  collection(detailId?: number) {
    setMusicContext('collection');
    const f = this.collectionFilter;
    const d = detailId ? this.byId.get(detailId) : undefined;
    // the index shows the teams of the story; everyone else is a Fichatrón scout, still fully playable (their ROM groups stay in the data)
    const main = new Set(this.m.mainTeams ?? []);
    const allTeams = [...new Set(this.m.roster.flatMap((p) => p.teams))].filter((t) => main.has(t)).sort();
    const scouts = this.m.roster.filter((p) => !p.teams.some((t) => main.has(t)) && !isAliusId(p.id));
    const elements = [...new Set(this.m.roster.map((p) => String(p.element)))];
    const filtered = this.m.roster.filter((p) => (!f.rarity || p.rarity === f.rarity) && (!f.pos || p.position === f.pos)
      && (!f.element || String(p.element) === f.element) && (!f.team || p.teams.includes(f.team))
      && (this.collectionView !== 'fichatron' || f.q !== '' || (!p.teams.some((t) => main.has(t)) && !isAliusId(p.id)))
      && (this.collectionView !== 'alius' || p.teams.includes(ALIUS_TEAM))
      && (!f.saga || p.teams.some((t) => sagaOf(t) === f.saga)) && (!f.owned || this.owned(p.id)) && (!f.upgrade || this.canUpgrade(p))
      && (!f.q || `${p.name} ${p.nickname}`.toLowerCase().includes(f.q.toLowerCase())))
      // 1.76 (author): by rarity (HÉROE first, then the rarity each one really has), owned before locked, then by name
      .sort((a, b) => this.rarityRank(b) - this.rarityRank(a) || Number(!!this.owned(b.id)) - Number(!!this.owned(a.id)) || a.name.localeCompare(b.name, 'es'));
    const select = (id: string, label: string, opts: [string, string][], cur: string) => `<select id="${id}"><option value="">${label}</option>${opts.map(([v, l]) => `<option value="${esc(v)}" ${cur === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const showTeams = this.collectionView === 'equipos' && !f.team && !f.q && !f.upgrade;
    if (this.collectionView === 'alius') this.collectionLimit = Math.max(this.collectionLimit, 30); // 3.0: the 28 at once
    const upgradable = this.m.roster.filter((p) => this.canUpgrade(p)).length;
    const rewardOk = (team: string, k: TeamRewardKind) => k !== 'kit' || !!this.m.kits?.[team];
    const teamClaims = allTeams.reduce((n, t) => n + (['crest', 'kit', 'captain'] as TeamRewardKind[]).filter((k) => rewardOk(t, k) && canClaim(this.save, this.m.roster, t, k)).length, 0);
    const teams = allTeams.filter((t) => !f.saga || sagaOf(t) === f.saga);
    const teamCards = SAGAS.map((sg) => {
      const list = teams.filter((t) => sagaOf(t) === sg);
      return list.length ? `<h3 class="saga">${tr(sg)}</h3><div class="team-grid">${list.map((t) => {
        const tp = teamProgress(this.save, this.m.roster, t);
        const claimable = (['crest', 'kit', 'captain'] as TeamRewardKind[]).some((k) => rewardOk(t, k) && canClaim(this.save, this.m.roster, t, k));
        return `<button class="team-card big" data-team="${esc(t)}">${this.emblemOf(t) ? `<img src="${this.emblemOf(t)}" alt="">` : '<span class="noemblem">⚽</span>'}<span class="tc-body"><b>${esc(teamLabel(t))}</b><i class="tc-bar"><i style="width:${tp.owned / Math.max(1, tp.total) * 100}%"></i></i><small>${tr('{owned}/{total} futbolistas', { owned: tp.owned, total: tp.total })}</small></span>${claimable ? '<span class="notif">!</span>' : ''}</button>`;
      }).join('')}</div>` : '';
    }).join('');
    const list = filtered.slice(0, this.collectionLimit);
    const ownedN = this.m.roster.filter((p) => this.owned(p.id)).length;
    this.show(`<div class="screen col-screen">${this.titlebar(tr('Enciclopedia'), tr('Menú'))}
      <div class="col-hero"><span class="col-hero-ic">${uiIcon('cards')}</span><div class="col-hero-tx"><small>${tr('TU COLECCIÓN')}</small><b>${ownedN} <em>${tr('de {rosterLength} futbolistas', { rosterLength: this.m.roster.length })}</em></b>
        <i class="col-bar"><i style="width:${ownedN / Math.max(1, this.m.roster.length) * 100}%"></i></i>
        <div class="col-rars">${RARITY_ORDER.map((r) => `<span class="rar ${r}">${RARITY_LABEL[r]} ${this.m.roster.filter((p) => p.rarity === r && this.owned(p.id)).length}/${this.m.roster.filter((p) => p.rarity === r).length}</span>`).join('')}</div></div>
        ${teamClaims ? `<button class="rw-all" id="teamall"><i class="m4-shine"></i>${tr('RECLAMAR TODO<em>{teamClaims}</em>', { teamClaims })}</button>` : ''}
        ${(() => { const n = ascendableCount(this.save, this.m.roster); return n ? `<button class="rw-all asc-all" id="ascall" title="${tr('Asciende a todos los que tienen duplicados suficientes')}"><i class="m4-shine"></i>${tr('ASCENDER TODOS<em>{n}</em>', { n })}</button>` : ''; })()}</div>
      ${d && this.compareWith && this.compareWith !== d.id && this.byId.get(this.compareWith) ? this.compareHtml(this.byId.get(this.compareWith)!, d) : ''}
      ${d ? this.playerDetail(d) : ''}
      <div class="mis-top"><div class="seg" id="views"><button data-v="equipos" class="${this.collectionView === 'equipos' ? 'on' : ''}">${tr('Por equipos')}</button><button data-v="fichatron" class="${this.collectionView === 'fichatron' ? 'on' : ''}">${tr('Fichatrón')}</button><button data-v="todos" class="${this.collectionView === 'todos' ? 'on' : ''}">${tr('Todos')}</button>${aliusOpen(serverNow()) ? `<button data-v="alius" class="al-view ${this.collectionView === 'alius' ? 'on' : ''}">${tr('Alius {x1}/{x2}', { x1: this.m.roster.filter((p) => isAliusId(p.id) && this.owned(p.id)).length, x2: this.m.roster.filter((p) => isAliusId(p.id)).length })}</button>` : ''}</div>
        ${this.collectionView === 'alius' ? `<span class="note">${tr('Transformaciones de la Piedra Alius: se desbloquean en el Altar. Toca una bloqueada para ir al Altar.')}</span>` : ''}
        ${this.collectionView === 'fichatron' ? `<span class="note">${tr('Jugadores de Fichatrón / Ojeadores: {x1} de {scoutsLength}. No pertenecen a un equipo de la historia, pero juegan igual que los demás.', { x1: scouts.filter((p) => this.owned(p.id)).length, scoutsLength: scouts.length })}</span>` : ''}
</div>
      ${f.team ? `<button class="btn small blue" id="clearteam">${tr('◀ Ver equipos')}</button>${this.teamHeader(f.team)}` : ''}
      <div class="filters"><input id="fq" placeholder="${tr('Buscar futbolista por nombre')}" value="${esc(f.q)}">
        ${select('fsa', tr('Saga'), SAGAS.map((x) => [x, tr(x)]), f.saga)}
        ${select('fr', tr('Rareza'), RARITY_ORDER.map((r) => [r, RARITY_LABEL[r]]), f.rarity)}
        ${select('fp', tr('Posición'), ['GK', 'DF', 'MF', 'FW'].map((x) => [x, POS_LABEL[x]]), f.pos)}
        ${select('fe', tr('Elemento'), elements.map((x) => [x, tEl(x)]), f.element)}
        <label class="note"><input type="checkbox" id="fo" ${f.owned ? 'checked' : ''}> ${tr('Solo desbloqueados')}</label>
        <label class="note"><input type="checkbox" id="fu" ${f.upgrade ? 'checked' : ''}> ${tr('Se pueden mejorar ({upgradable})', { upgradable })}</label>
</div>
      ${showTeams ? teamCards : `<div class="grid">${list.map((p) => this.pcard(p, { locked: !this.owned(p.id), sel: p.id === detailId })).join('')}</div>
        ${filtered.length > list.length ? `<p style="text-align:center"><button class="btn blue" id="more">${tr('Ver más ({x1})', { x1: filtered.length - list.length })}</button></p>` : ''}`}</div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    this.on('.pcard[data-id]', 'click', (_e, el) => {
      const id = Number(el.dataset.id);
      if (!this.owned(id) && isAliusId(id)) { this.aliusAltar(ALIUS_BY_ID.get(id)!.key); return; } // 3.0: a locked Alius opens the Altar
      if (this.owned(id)) { this.collection(id); this.root.querySelector('.screen')?.scrollTo(0, 0); }
    });
    this.on('[data-alorig]', 'click', (_e, el) => this.collection(Number(el.dataset.alorig)));
    this.on('[data-altar]', 'click', (_e, el) => this.aliusAltar(el.dataset.altar));
    this.on('[data-keshin]', 'click', (_e, el) => this.keshinScreen(Number(el.dataset.keshin), Number(el.dataset.keshin))); // 2.0
    this.on('[data-ascend]', 'click', (_e, el) => this.ascension(Number(el.dataset.ascend), () => this.collection(Number(el.dataset.ascend))));
    this.on('[data-starbuy]', 'click', (_e, el) => this.starStatPicker(Number(el.dataset.starbuy), 'buy')); // 1.84
    document.getElementById('ascall')?.addEventListener('click', (e) => this.armed(e.currentTarget as HTMLElement, () => { // 1.85: everyone at once
      const done = ascendAll(this.save, this.m.roster);
      if (!done.length) { sfx('error'); return; }
      this.persist(); sfx('legend');
      const steps = done.reduce((a, d) => a + d.steps.length, 0);
      this.toast(`${done.length} ${done.length === 1 ? tr('futbolista ascendido') : tr('futbolistas ascendidos')} (${steps} ${steps === 1 ? 'paso' : 'pasos'}): ${done.slice(0, 4).map((d) => this.byId.get(d.id)?.name ?? '').join(', ')}${done.length > 4 ? '…' : ''}`, 4500);
      this.collection();
    }));
    this.on('[data-starpick]', 'click', (_e, el) => this.starStatPicker(Number(el.dataset.starpick), 'pick'));
    this.on('[data-train]', 'click', (_e, el) => {
      const id = Number(el.dataset.pid);
      const p = this.byId.get(id), key = el.dataset.train as StatKey;
      const room = p?.stats ? trainRoom(this.save, p, effectiveRarity(this.save, p), isHero(this.save, id))[key] : Infinity;
      if (trainStat(this.save, id, key, room)) { this.persist(); sfx('powerup'); this.collection(id); } else sfx('error');
    });
    this.on('[data-trainreset]', 'click', (_e, el) => this.armed(el, () => { const id = Number(el.dataset.trainreset); resetTraining(this.save, id); this.persist(); sfx('click'); this.collection(id); }));
    this.on('[data-compare]', 'click', (_e, el) => { const id = Number(el.dataset.compare); this.compareWith = this.compareWith === id ? null : id; this.collection(id); });
    this.on('[data-skinof]', 'click', (_e, el) => { const id = Number(el.dataset.skinof); this.skins(id, () => this.collection(id)); }); // 3.9
    this.on('[data-uncompare]', 'click', () => { this.compareWith = null; this.collection(detailId); });
    this.on('[data-start]', 'click', (_e, el) => { this.setStart(el.dataset.start!); this.collection(detailId); });
    this.on('[data-aura-info]', 'click', (_e, el) => this.auraInfo(Number(el.dataset.auraInfo))); // v1.5
    this.on('[data-team]', 'click', (_e, el) => { f.team = el.dataset.team!; this.collectionLimit = 36; this.collection(); });
    this.on('[data-reward]', 'click', (_e, el) => {
      if (claimTeamReward(this.save, this.m.roster, f.team, el.dataset.reward as TeamRewardKind)) { this.persist(); sfx('evolve'); confetti(30); this.toast(tr('¡{x1}: {x2} conseguido!', { x1: teamLabel(f.team), x2: ({ crest: tr('escudo'), kit: tr('equipación'), captain: tr('duplicado del capitán') } as Record<string, string>)[el.dataset.reward!] })); }
      this.collection(detailId);
    });
    document.getElementById('teamall')?.addEventListener('click', () => {
      const got = claimAllTeamRewards(this.save, this.m.roster, rewardOk);
      if (!got.length) return;
      this.persist();
      sfx('legend');
      confetti(40);
      const n = (k: TeamRewardKind) => got.filter((g) => g.kind === k).length;
      this.collection(detailId);
      this.rewardSummary(tr('¡Recompensas de equipo!'), [`${n('crest')} escudos`, `${n('kit')} equipaciones`, tr('{x1} duplicados de capitán', { x1: n('captain') })].filter((l) => !l.startsWith('0 ')).concat(this.claimText(got)));
    });
    this.on('#views button', 'click', (_e, el) => { this.collectionView = el.dataset.v as 'equipos' | 'todos' | 'fichatron' | 'alius'; f.team = ''; this.collection(); });
    document.getElementById('clearteam')?.addEventListener('click', () => { f.team = ''; this.collectionView = 'equipos'; this.collection(); });
    document.getElementById('more')?.addEventListener('click', () => {
      const y = this.root.querySelector('.screen')!.scrollTop;
      this.collectionLimit += 36;
      this.collection(detailId);
      this.root.querySelector('.screen')!.scrollTop = y;
    });
    const upd = () => {
      f.q = (document.getElementById('fq') as HTMLInputElement).value;
      f.saga = (document.getElementById('fsa') as HTMLSelectElement).value;
      f.rarity = (document.getElementById('fr') as HTMLSelectElement).value;
      f.pos = (document.getElementById('fp') as HTMLSelectElement).value;
      f.element = (document.getElementById('fe') as HTMLSelectElement).value;
      f.owned = (document.getElementById('fo') as HTMLInputElement).checked;
      f.upgrade = (document.getElementById('fu') as HTMLInputElement).checked;
      this.collectionLimit = 36;
      this.collection(detailId);
    };
    document.getElementById('fq')!.addEventListener('change', upd);
    ['fsa', 'fr', 'fp', 'fe', 'fo', 'fu'].forEach((id) => document.getElementById(id)!.addEventListener('change', upd));
  }

  /** 1.76: owned and with enough spare copies for its next step right now (ascension, HÉROE or a hero star). */
  private canUpgrade(p: RosterEntry) {
    const next = this.owned(p.id) ? nextStep(this.save, p) : null;
    return !!next && sparesOf(this.save, p.id) >= next.cost;
  }
  /** 1.76: sort key of the collection: HÉROE above every rarity; an owned footballer counts with the rarity he reached. */
  private rarityRank(p: RosterEntry) {
    if (!this.owned(p.id)) return RARITY_ORDER.indexOf(p.rarity);
    const ch = championOf(this.save, p.id); // 1.8: Campeón above HÉROE
    if (ch) return RARITY_ORDER.length + ch;
    return isHero(this.save, p.id) ? RARITY_ORDER.length : RARITY_ORDER.indexOf(effectiveRarity(this.save, p));
  }

  private teamHeader(team: string) {
    const tp = teamProgress(this.save, this.m.roster, team);
    const cap = teamCaptain(teamMembers(this.m.roster, team));
    const rewards: [TeamRewardKind, string, boolean][] = [['crest', tr('Escudo del equipo'), true], ['kit', 'Equipación', !!this.m.kits?.[team]], ['captain', tr('Duplicado de {x1}', { x1: this.owned(cap.id) ? cap.name : tr('su capitán') }), true]];
    return `<div class="panel team-head">${this.emblemOf(team) ? `<img src="${this.emblemOf(team)}" alt="">` : ''}
      <div class="th-main"><h3>${esc(teamLabel(team))}</h3><div class="note">${tr('{sagaOf} · {owned}/{total} futbolistas', { sagaOf: tr(sagaOf(team)), owned: tp.owned, total: tp.total })}</div><i class="tc-bar wide"><i style="width:${tp.owned / Math.max(1, tp.total) * 100}%"></i></i></div>
      <div class="th-rewards">${rewards.map(([k, label, ok]) => {
        const got = tp.claimed[k], can = ok && canClaim(this.save, this.m.roster, team, k);
        return `<div class="th-r${got ? ' got' : ''}"><span>${esc(label)}</span><small>${!ok ? tr('Sin recursos') : `${Math.min(tp.owned, tp.goal[k])}/${tp.goal[k]}`}</small><button class="btn small" data-reward="${k}" ${can ? '' : 'disabled'}>${got ? 'Conseguido' : 'Reclamar'}</button></div>`;
      }).join('')}</div></div>`;
  }

  /**
   * Fix 1.12 shop: a featured strip (2 featured, the favourite team's offer, the weekly special) over a grid of the six
   * daily offers, with a rarity filter. Every offer shows portrait, name, rarity, team, price, state and time left.
   */
  /**
   * (author: «más usos para las monedas») the Tienda's coin counter (systems/coinShop.ts): fichas for coins a few times a
   * week, and boosts for the next match kept in stock (each can be paused).
   */
  private coinCounterHtml(now: number, weekLeft: string) {
    const d = new Date(now);
    const exArt = (id: ExchangeId) => id === 'fichas' ? `<span class="cl-off-ic tokens">${uiIcon('capsule')}</span>` : id === 'entreno' ? `<span class="cl-off-ic train">${uiIcon('perks')}</span>` : `<span class="cl-off-ic eg">${this.egIcon(30)}</span>`;
    const have: Record<ExchangeId, number> = { fichas: this.save.tokens, entreno: this.save.trainTokens ?? 0, eg: this.save.egTokens ?? 0 };
    const BOOST_ICON: Record<BoostId, string> = { revivir: '✚', mejora: '✪', amuleto: '◉' };
    const ex = EXCHANGE.map((it) => { const left = exchangeLeft(this.save, it.id, d);
      return `<article class="shop-card cs-card${left ? '' : ' sold'}"><div class="shop-tag tag-semanal">${tr('◆ SEMANAL')}</div><div class="shop-art cs-art">${exArt(it.id)}</div>
        <b class="shop-name">${esc(it.label)}</b><small class="shop-left">${esc(it.desc)}</small>
        <div class="shop-state">${tr('Quedan {x1}/{x2} esta semana · tienes {x3}', { x1: left, x2: it.perWeek, x3: have[it.id].toLocaleString(locale()) })}</div>
        <button class="btn small" data-csx="${it.id}" ${left && this.save.coins >= it.price ? '' : 'disabled'}>${left ? `${it.price.toLocaleString(locale())} ◉` : tr('Agotado')}</button></article>`; }).join('');
    const bo = BOOSTS.map((it) => { const st = boostStock(this.save, it.id), on = boostOn(this.save, it.id), full = st >= BOOST_STOCK_MAX;
      return `<article class="shop-card cs-card cs-boost${st ? ' has' : ''}"><div class="shop-tag tag-destacado">${tr('PRÓXIMA PARTIDA')}</div><div class="shop-art cs-art"><span class="cs-bic b-${it.id}">${BOOST_ICON[it.id]}</span></div>
        <b class="shop-name">${esc(it.label)}</b><small class="shop-left">${esc(it.desc)}</small>
        <div class="shop-state">${tr('En reserva: {x1}/{x2}', { x1: st, x2: BOOST_STOCK_MAX })}${st ? ` · <button class="chip${on ? ' on' : ''}" data-cst="${it.id}">${on ? tr('✔ Se usará') : tr('En pausa')}</button>` : ''}</div>
        <button class="btn small" data-csb="${it.id}" ${!full && this.save.coins >= it.price ? '' : 'disabled'}>${full ? tr('Reserva llena') : `${it.price.toLocaleString(locale())} ◉`}</button></article>`; }).join('');
    return `<h3 class="shop-sec">${tr('Intercambio de monedas')} <small class="cs-note">${tr('se renueva en {weekLeft}', { weekLeft })}</small></h3><div class="shop-grid cs-grid">${ex}</div>
      <h3 class="shop-sec">${tr('Para tu próxima partida')} <small class="cs-note">${tr('una de cada al empezar una partida normal (no en entrenamiento, cooperativo, Road, clan ni Año Nuevo)')}</small></h3><div class="shop-grid cs-grid">${bo}</div>`;
  }

  private shopFilter = 'todas';
  dailyShop() {
    setMusicContext('menu');
    const now = serverNow();
    if (this.save.shopNewSeen !== SHOP_NEW_KEY) this.save.shopNewSeen = SHOP_NEW_KEY; // 16.5: the menu tile stops saying NUEVO
    const offers = rollDaily(this.save, this.m.roster, now);
    this.persist();
    const hm = (ms: number) => ms >= 86400000 ? `${Math.floor(ms / 86400000)} d ${Math.floor(ms / 3600000) % 24} h` : `${Math.floor(ms / 3600000)} h ${Math.floor(ms / 60000) % 60} min`;
    const dayLeft = hm(msToNextDay(now)), weekLeft = hm(msToNextWeek(now));
    const TAG: Record<string, string> = { destacado: '★ DESTACADO', favorito: tr('♥ TU EQUIPO'), semanal: '◆ SEMANAL', diaria: tr('DEL DÍA') };
    const card = (o: Offer) => {
      const p = this.byId.get(o.playerId)!;
      const sold = isOfferBought(this.save, o);
      const team = p.teams[0] ? teamLabel(p.teams[0]) : '';
      const owned = !!this.save.owned[String(p.id)];
      return `<article class="shop-card r-${p.rarity}${sold ? ' sold' : ''}" data-rar="${p.rarity}" style="--rc:${RARITY_COLOR[p.rarity]}">
        <div class="shop-tag tag-${o.tag ?? 'diaria'}">${TAG[o.tag ?? 'diaria']}</div>
        ${o.discount ? `<div class="shop-off">-${o.discount}%</div>` : ''}
        <div class="shop-art">${this.mug(p.id, 96)}</div>
        <b class="shop-name">${esc(p.name)}</b>
        <div class="shop-meta">${this.rar(p)}<small>${esc(team)}</small></div>
        <div class="shop-state">${sold ? '✔ Comprado' : owned ? tr('Ya lo tienes: cuenta como duplicado') : tr('Nuevo para tu colección')}</div>
        <small class="shop-left">${o.tag === 'semanal' ? tr('Cambia en {weekLeft}', { weekLeft }) : tr('Cambia en {dayLeft}', { dayLeft })}</small>
        <button class="btn small" data-offer="${o.playerId}" ${sold || this.save.coins < o.price ? 'disabled' : ''}>${sold ? 'Comprado' : `${o.discount ? `<s>${PRICE[p.rarity]}</s> ` : ''}${o.price} ◉`}</button>
      </article>`;
    };
    const top = offers.filter((o) => o.tag && o.tag !== 'diaria'), day = offers.filter((o) => !o.tag || o.tag === 'diaria');
    // 3.92: the same renewal button on both sections, it changes both
    const reroll = (() => { const n = this.save.daily.rerolls ?? 0, c = rerollCost(n); // Tienda: renew today's footballers
        return `<button class="btn small blue cs-reroll" data-reroll ${n >= REROLL_MAX || this.save.coins < c ? 'disabled' : ''} title="${tr('Cambia los futbolistas de Destacados y Del día que no has comprado. Hasta {x1} veces al día.', { x1: REROLL_MAX })}">${n >= REROLL_MAX ? tr('Sin renovaciones hoy') : `${tr('↻ Renovar')} · ${c.toLocaleString(locale())} ◉ <small>${n}/${REROLL_MAX}</small>`}</button>`; })();
    const rars = ['todas', ...RARITY_ORDER.filter((r) => offers.some((o) => this.byId.get(o.playerId)?.rarity === r))];
    this.show(`<div class="screen shop-screen">${this.titlebar(tr('Tienda'), tr('Menú'))}
      <header class="cl-sign shop-sign"><img class="cl-sign-logo" src="art/tienda/logo-tienda.webp" alt=""><span><h3>${tr('Tienda')}</h3><small>${tr('Banners, marcos, futbolistas y más')}</small></span></header>
      <div class="shop-head"><span>${tr('{offersLength} ofertas · {x1}', { offersLength: offers.length, x1: timeSource() === 'servidor' ? tr('hora del servidor') : tr('hora de este dispositivo') })}</span><span>${tr('Diarias: {dayLeft} · Semanal: {weekLeft}', { dayLeft, weekLeft })}</span></div>
      ${eventActive(serverNow()) ? `<button class="pn-eventcta" id="pnevent"><span class="pn-cta-art">${pennantSvg('supernova', 44)}</span><span><small>${tr('EVENTO · TERMINA EN {x1}', { x1: this.eventLeftText(serverNow()) })}</small><b>${tr('Banners y marcos de leyenda')}</b><em>${tr('{x1} ◉ la tirada · Míticos al 3%', { x1: PENNANT_EVENT.cost.toLocaleString(locale()) })}</em></span></button>` : ''}
      ${(() => { const sd = activeSeason(serverNow()); if (!sd) return ''; const has = seasonOf(this.save, sd).normal; // 2.1
        return `<h3 class="shop-sec">${tr('Pase de temporada')}</h3><div class="shop-grid"><article class="shop-card sp-shopkey r-raro" style="--rc:${RARITY_COLOR.raro}"><div class="shop-art">${this.m.pase ? `<img class="sp-shopimg" src="${this.m.pase.normal}" alt="">` : ''}</div>
          <b class="shop-name">${tr('Llave normal')}</b><small class="shop-left">${tr('Abre la fila normal del pase de {sdName}: monedas, fichas, tiradas, los jugadores del Dominio de Zanark, banners y un marco.', { sdName: esc(sd.name) })}</small>
          <button class="btn small" id="shopkey" ${has || this.save.coins < NORMAL_KEY_PRICE ? 'disabled' : ''}>${has ? '✔ Tuya' : `${NORMAL_KEY_PRICE.toLocaleString(locale())} ◉`}</button></article></div>`; })()}
      ${([[tr('Banners de perfil'), PENNANTS], [tr('Marcos de perfil'), FRAMES]] as const).map(([title, list]) => `<h3 class="shop-sec">${title}</h3><div class="shop-grid pn-shop">${list.filter((d) => d.source === 'tienda').sort((a, b) => Number(isNewPennant(b, now.getTime())) - Number(isNewPennant(a, now.getTime()))).map((d) => { const own = hasPennant(this.save, d.id);
        const fresh = !own && isNewPennant(d, now.getTime()); // 16.5: ¡NUEVO! on the novelties not owned yet
        return `<article class="shop-card pn-shopcard r-${d.rarity}${fresh ? ' is-new' : ''}" style="--rc:${RARITY_COLOR[d.rarity]}">${fresh ? `<span class="shop-tag tag-nuevo">${tr('¡NUEVO!')}</span>` : ''}${isFrame(d) ? `<div class="shop-art fr-prev">${this.framed(this.frameFace(), d.id)}</div>` : `<div class="shop-art pn-prev">${pennantRibbon(d)}</div>`}<b class="shop-name">${esc(d.name)}</b>
          <div class="shop-meta"><span class="rar ${d.rarity}">${RARITY_LABEL[d.rarity].toUpperCase()}</span></div><small class="shop-left">${esc(d.tagline)}</small>
          <button class="btn small" data-pnbuy="${d.id}" ${own || this.save.coins < (d.price ?? 0) ? 'disabled' : ''}>${own ? '✔ Tuyo' : `${d.price?.toLocaleString(locale())} ◉`}</button></article>`; }).join('')}</div>`).join('')}
      ${this.coinCounterHtml(+now, weekLeft)}
      <h3 class="shop-sec">${tr('Destacados')} ${reroll}</h3><div class="shop-grid shop-top">${top.map(card).join('')}</div>
      <h3 class="shop-sec">${tr('Del día')} ${reroll} <span class="shop-filters">${rars.map((r) => `<button class="chip${this.shopFilter === r ? ' on' : ''}" data-sf="${r}">${r === 'todas' ? 'Todas' : RARITY_LABEL[r as Rarity]}</button>`).join('')}</span></h3>
      <div class="shop-grid shop-day">${day.filter((o) => this.shopFilter === 'todas' || this.byId.get(o.playerId)?.rarity === this.shopFilter).map(card).join('') || `<p class="note">${tr('Nada de esta rareza hoy.')}</p>`}</div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    this.on('[data-sf]', 'click', (_e, el) => { this.shopFilter = el.dataset.sf ?? 'todas'; this.dailyShop(); });
    document.getElementById('pnevent')?.addEventListener('click', () => this.pennantEvent());
    const sk = document.getElementById('shopkey'); // 2.1
    if (sk) sk.addEventListener('click', () => this.armed(sk, () => {
      this.buyPassKey(tr('¡Llave normal! Abre el pase desde Competición > Temporada.'), () => this.dailyShop());
    }));
    this.on('[data-pnbuy]', 'click', (_e, el) => this.armed(el, () => {
      const d = PENNANT_BY_ID.get(el.dataset.pnbuy!);
      if (d && buyPennant(this.save, d.id)) { this.persist(); sfx('buy'); this.toast(tr('¡{dName} es tuyo! Póntelo en tu Perfil.', { dName: d.name }), 3500); } else sfx('error');
      this.dailyShop();
    }));
    this.on('[data-reroll]', 'click', (_e, el) => this.armed(el, () => {
      if (rerollDaily(this.save, this.m.roster, serverNow())) { this.persist(); sfx('buy'); this.toast(tr('¡Destacados y ofertas del día renovados!')); } else sfx('error');
      this.dailyShop();
    }));
    this.on('[data-csx]', 'click', (_e, el) => this.armed(el, () => {
      const it = EXCHANGE.find((x) => x.id === el.dataset.csx);
      if (it && buyExchange(this.save, it.id, new Date(serverNow()))) { this.persist(); sfx('powerup'); this.toast(`+${it.label}`); } else sfx('error');
      this.dailyShop();
    }));
    this.on('[data-csb]', 'click', (_e, el) => this.armed(el, () => {
      const it = BOOSTS.find((x) => x.id === el.dataset.csb);
      if (it && buyBoost(this.save, it.id, new Date(serverNow()))) { this.persist(); sfx('buy'); this.toast(tr('¡{x1}! Se usará en tu próxima partida.', { x1: it.label }), 3500); } else sfx('error');
      this.dailyShop();
    }));
    this.on('[data-cst]', 'click', (_e, el) => { toggleBoost(this.save, el.dataset.cst as BoostId, new Date(serverNow())); this.persist(); this.dailyShop(); });
    this.on('[data-offer]', 'click', (_e, el) => this.armed(el, () => {
      if (buyOffer(this.save, this.m.roster, Number(el.dataset.offer), serverNow())) { this.persist(); sfx('buy'); this.toast(tr('¡Fichado!')); } else sfx('error');
      this.dailyShop();
    }));
  }

  /** 3.73: Regalos de Año Nuevo (systems/anoNuevoLogin.ts): seven presents, one more to open each day until the 1st */
  private newYearShown = false;
  private newYearLogin() {
    setMusicContext('menu');
    const now = serverNow(), got = newYearClaimed(this.save), due = newYearDue(this.save, now);
    const fmt = (i: number) => new Date(newYearOpensAt(i)).toLocaleDateString(locale(), { day: 'numeric', month: 'short', timeZone: 'Europe/Madrid' });
    const chips = (g: (typeof NEW_YEAR_GIFTS)[number]) => [g.fichas && `<i class="tk"><img src="art/tienda/fichas.webp" alt="">+${g.fichas}</i>`, g.monedas && `<i class="cn"><img src="art/tienda/monedas-s.webp" alt="">+${g.monedas.toLocaleString(locale())}</i>`,
      g.eg && `<i><img src="art/tienda/eg.webp" alt="">+${g.eg}</i>`, g.alius && `<i>${this.stoneIcon(16)}+${g.alius}</i>`, g.despertar && `<i><img src="art/tienda/despertar.webp" alt="">+${g.despertar}</i>`, g.pennant && `<i class="pn">${esc(PENNANT_BY_ID.get(g.pennant)!.name)}</i>`].filter(Boolean).join('');
    const art = (g: (typeof NEW_YEAR_GIFTS)[number]) => (g.art === 'alius' ? this.stoneIcon(64) : `<img class="tn-art" src="art/tienda/${g.art}.webp" alt="">`);
    this.show(`<div class="screen ny-screen">${this.titlebar(tr('Regalos de Año Nuevo'), tr('Menú'))}
      <header class="ny-hero"><img src="art/anonuevo/banner-top.webp" alt="${esc(tr('Evento de Año Nuevo'))}"></header>
      <div class="ny-info"><b>${due.length === 1 ? tr('¡Tienes un regalo por abrir!') : due.length ? tr('¡Tienes {n} regalos por abrir!', { n: due.length }) : got.length === NEW_YEAR_GIFTS.length ? tr('¡Feliz 2027! Ya tienes todos los regalos.') : tr('Vuelve mañana: se abre otro regalo.')}</b><span>${uiIcon('clock')} ${tr('Termina en {x1}', { x1: this.leftText(newYearLeftMs(now)) })}</span><small>${tr('Cada día se abre un regalo más y te espera hasta el final: si te saltas un día, no lo pierdes.')}</small></div>
      <div class="ny-row">${NEW_YEAR_GIFTS.map((g, i) => { const st = got.includes(i) ? 'got' : due.includes(i) ? 'due' : 'wait', last = i === NEW_YEAR_GIFTS.length - 1;
        return `<article class="ny-day ${st}${last ? ' last' : ''}" style="--d:${i * 60}ms"><small>${esc(fmt(i))}</small><span class="ny-art">${st === 'wait' ? '<img class="tn-art" src="art/tienda/regalo.webp" alt="">' : art(g)}</span>
          <b>${esc(g.label)}</b><span class="ny-chips">${chips(g)}</span>${g.pennant ? `<span class="ny-pn">${isFrame(PENNANT_BY_ID.get(g.pennant)) ? this.framed(this.frameFace(), g.pennant) : pennantSvg(g.pennant, 40)}</span>` : ''}
          ${st === 'due' ? `<button class="btn small" data-ny="${i}">${tr('¡Abrir!')}</button>` : `<em>${st === 'got' ? tr('✔ Abierto') : tr('Se abre el {x1}', { x1: fmt(i) })}</em>`}</article>`; }).join('')}</div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    this.on('[data-ny]', 'click', (_e, el) => {
      if (!trustedClock()) { void syncServerTime(); sfx('error'); this.toast(tr('Necesitas conexión para abrir el regalo (hora del servidor).')); return; }
      (el as HTMLButtonElement).disabled = true;
      const res = claimNewYear(this.save, this.m.roster, Number(el.dataset.ny), serverNow());
      if (!res) { sfx('error'); this.newYearLogin(); return; }
      this.persist(); sfx('legend'); confetti(50);
      flyTo(el, '.coins', 8); if (res.gift.fichas) flyTo(el, '.tokens', 6);
      this.toast(`¡${res.gift.label}!`, 3500);
      const own = res.player && this.save.owned[String(res.player.id)];
      if (res.player) void this.capsuleShow([{ player: res.player, isNew: own?.copies === 1, stars: own?.stars ?? 0, refund: 0 }], tr('Regalos de Año Nuevo')).then(() => this.newYearLogin());
      else window.setTimeout(() => this.newYearLogin(), 700);
    });
  }

  /** Free weekly pass: seven rewards, one claim per day (server day online), skipping days loses nothing. */
  private passTeam = '';
  weeklyPass() {
    setMusicContext('menu');
    const now = serverNow();
    const st = passStatus(this.save, now);
    const teams = teamChoices(this.m.roster, this.m.mainTeams ?? []);
    if (!teams.some((t) => t.team === this.passTeam)) this.passTeam = (teams.find((t) => t.team === this.save.favoriteTeam) ?? teams[0])?.team ?? '';
    // 2.0 (author: «mejora mucho la interfaz del pase»): a road of seven tickets joined by a path that fills, the game's own
    // art on each one, a stamp on the claimed ones, today's ticket glowing, and day 7 as the grand prize
    const left = msToNextDay(now);
    const days = PASS.map((r, i) => {
      const state = i < st.index ? 'reclamado' : i === st.index ? (st.available ? 'disponible' : 'siguiente') : 'bloqueado';
      const grand = i === PASS.length - 1;
      return `<div class="wp2-day ${state}${grand ? ' grand' : ''}${r.tier === 'plus' ? ' plus' : ''} k-${r.kind}" style="--d:${i * 70}ms">
        <span class="wp2-node">${i + 1}</span>
        <div class="wp2-card">${grand ? '<i class="wp3-crown">👑</i><i class="wp3-sparks"></i>' : ''}<small>${tr('DÍA {x1}{x2}', { x1: i + 1, x2: grand ? ' · GRAN PREMIO' : r.tier === 'plus' ? ' · PLUS' : '' })}</small>
          <span class="wp2-stage"><i class="wp2-rays"></i>${this.passArt(i)}</span>${this.passItems(r)}${this.passOdds(r)}
          <em>${state === 'reclamado' ? 'Cobrado' : state === 'disponible' ? tr('¡HOY!') : state === 'siguiente' ? tr('En {passCount}', { passCount: this.passCount(left) }) : 'Bloqueado'}</em>
          ${state === 'reclamado' ? '<i class="wp2-stamp">COBRADO</i>' : state === 'bloqueado' ? '<i class="wp2-lock">🔒</i>' : ''}</div></div>`;
    }).join('');
    const next = PASS[st.index];
    const teamPick = next.jugador?.team ? `<label class="team-sel wp2-team">${tr('Equipo:')} <select id="passteam">${teams.map((t) => `<option value="${esc(t.team)}" ${t.team === this.passTeam ? 'selected' : ''}>${esc(teamLabel(t.team))}</option>`).join('')}</select></label>` : '';
    this.show(`<div class="screen wp2-screen">${this.titlebar(tr('Pase semanal'), 'Menú')}
      <header class="wp2-hero${st.available ? ' hot' : ''}"><i class="wp2-glow"></i>
        <div class="wp2-title"><small>${tr('GRATIS · CICLO DE {PASSLength} DÍAS', { PASSLength: PASS.length })}</small><b>${tr('PASE SEMANAL')}</b>
          <span>${tr('{x1} Si te saltas días no pierdes nada: el pase te espera.', { x1: st.available ? tr('Tu recompensa de hoy te está esperando.') : `${tr('Ya has cobrado hoy. La siguiente llega en <em id="pscount">{passCount}</em>.', { passCount: this.passCount(left) })}` })}</span>
          <div class="wp2-dots">${PASS.map((_, i) => `<i class="${i < st.index ? 'on' : i === st.index ? 'now' : ''}"></i>`).join('')}<small>${st.index}/${PASS.length}</small></div>
          <div class="wp3-streak"><img src="art/tienda/racha.webp" alt=""><b>${passStreak(this.save, now) === 1 ? tr('Racha: 1 día') : tr('Racha: {n} días', { n: passStreak(this.save, now) })}</b><small>${streakBonus(passStreak(this.save, now)) ? tr('+{bonus} fichas hoy', { bonus: streakBonus(passStreak(this.save, now)) }) : tr('Entra mañana y suma fichas extra')}</small></div>
          <div class="wp3-total"><small>${tr('CADA SEMANA')}</small><span>${this.cap('cap_azul_spin0') ? `<img src="${this.cap('cap_azul_spin0')}" alt="">` : ''}<b>${PASS_TOTAL.fichas}</b> ${tr('fichas')}</span><span><b>◉ ${PASS_TOTAL.monedas.toLocaleString(locale())}</b> ${tr('monedas')}</span><span><b>★ ${PASS_TOTAL.jugadores}</b> ${tr('futbolistas, hasta Leyenda')}</span></div></div>
        <div class="wp2-today${st.available ? '' : ' wait'}"><small>${st.available ? tr('RECOMPENSA DE HOY') : tr('SIGUIENTE')}</small>
          <span class="wp2-stage big"><i class="wp2-rays"></i>${this.passArt(st.index, 'big')}</span>${this.passItems(next)}${this.passOdds(next)}
          ${st.available ? `${teamPick}<button class="rw-all wp2-claim" id="passclaim"><i class="m4-shine"></i>${tr('¡RECLAMAR!')}</button>` : `<span class="wp2-wait">${uiIcon('clock')} ${this.passCount(left)}</span>`}</div></header>
      <div class="wp2-road" style="--p:${st.index / (PASS.length - 1)}"><i class="wp2-path"><i></i></i>${days}</div>
      <div class="ps4-foot">${tr('{x1}{x2} · tras el día {PASSLength} empieza un ciclo nuevo', { x1: uiIcon('clock'), x2: timeSource() === 'servidor' ? tr('Hora del servidor') : tr('Hora de este dispositivo'), PASSLength: PASS.length })}</div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    // 2.0: the countdown ticks live while the screen is open
    const tick = window.setInterval(() => {
      const el = document.getElementById('pscount'), w = this.root.querySelector('.wp2-wait'), n = this.root.querySelector('.wp2-day.siguiente em');
      if (!el && !w) { window.clearInterval(tick); return; }
      const t = this.passCount(msToNextDay(serverNow()));
      if (el) el.textContent = t;
      if (w) w.innerHTML = `${uiIcon('clock')} ${t}`;
      if (n) n.textContent = tr('En {t}', { t });
    }, 1000);
    document.getElementById('passteam')?.addEventListener('change', (e) => { this.passTeam = (e.target as HTMLSelectElement).value; this.weeklyPass(); });
    document.getElementById('passclaim')?.addEventListener('click', (e) => {
      const b = e.currentTarget as HTMLButtonElement;
      b.disabled = true;
      // today's ticket pops and gets its stamp before the reward shows
      const day = this.root.querySelector<HTMLElement>('.wp2-day.disponible');
      day?.classList.add('claiming');
      if (day) { flyTo(day, '.coins', 8); flyTo(day, '.tokens', 6); }
      confetti(40);
      window.setTimeout(() => this.claimPassNow(() => this.weeklyPass()), 650);
    });
  }

  kits() {
    setMusicContext('menu');
    const available = Object.keys(this.m.kits ?? {}).filter((t) => hasKit(this.save, t));
    const crests = Object.keys(this.save.teamRewards).filter((t) => hasCrest(this.save, t));
    const sample = this.unlockedRoster()[0];
    const card = (team: string, label: string) => {
      const b = kitBonus(team, this.m.roster);
      return `<button class="kit-card${this.save.kit === team ? ' on' : ''}" data-kit="${esc(team)}">${sample ? charCanvas(sample.id, 3, 12, '', team) : ''}<span>${esc(label)}</span><b class="kit-bonus">${esc(b.name)}</b><small class="kit-desc">${esc(b.description)}</small></button>`;
    };
    this.show(`<div class="screen">${this.titlebar(tr('Equipaciones'), tr('Menú'))}
      <div class="panel"><div class="note">${tr('{x1} <b>{x2}</b>, y si llevas {min} o más jugadores de ese equipo en el campo, «Química de club»: +{x3}% de daño.', { x1: tr('Elige el uniforme de tu escuadra: cambia el cuerpo y conserva la cabeza original y todas las animaciones. Se consiguen con las recompensas de equipo de la Enciclopedia.'), x2: tr('Cada equipación da un bonus'), min: CLUB_CHEMISTRY.min, x3: Math.round((CLUB_CHEMISTRY.damage - 1) * 100) })}</div>
      <div class="kit-grid">${card('', 'Raimon')}${available.map((t) => card(t, teamLabel(t))).join('')}</div></div>
      <div class="panel" style="margin-top:10px"><h3>${tr('Escudo de perfil')}</h3><div class="icon-grid">${crests.filter((t) => this.emblemOf(t)).map((t) => `<button class="iconpick${this.save.crest === t ? ' on' : ''}" data-crest="${esc(t)}" title="${esc(teamLabel(t))}"><img src="${this.emblemOf(t)}" alt=""></button>`).join('') || `<div class="note">${tr('Aún no tienes escudos: reúne 3 futbolistas de un equipo.')}</div>`}</div></div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    this.on('[data-kit]', 'click', (_e, el) => {
      this.save.kit = el.dataset.kit!;
      setPreviewKit(this.m.kits?.[this.save.kit] ?? null);
      this.persist();
      this.kits();
    });
    this.on('[data-crest]', 'click', (_e, el) => { this.save.crest = el.dataset.crest!; this.persist(); this.kits(); });
  }

  /** Fix 1.22: two footballers side by side: stats with their difference, techniques, talents, rarity and what they share. */
  private compareHtml(a: RosterEntry, b: RosterEntry) {
    const sa = this.statsOf(a) ?? {}, sb = this.statsOf(b) ?? {};
    const rows = STAT_INFO.map((s) => {
      const va = sa[s.key] ?? 0, vb = sb[s.key] ?? 0, d = vb - va;
      return `<tr><td>${s.name}</td><td>${va}</td><td>${vb}</td><td class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d > 0 ? '+' : ''}${d}</td></tr>`;
    }).join('');
    const techs = (p: RosterEntry) => p.techniques.map((t) => `<li>${this.icon(ICON.manual[t.type], 1)} ${esc(tTech(t.name))} <small>${TYPE_LABEL[t.type]}${t.type === 'talento' ? '' : ` · ${t.power}`}</small></li>`).join('');
    const shared = [...new Set(a.teams.filter((t) => b.teams.includes(t) && (this.m.mainTeams ?? []).includes(t)))].map(teamLabel);
    const notes = [a.position !== b.position ? tr('Posiciones distintas ({x1} / {x2}): la comparación es orientativa.', { x1: POS_LABEL[a.position], x2: POS_LABEL[b.position] }) : '',
      a.element === b.element ? tr('Mismo elemento ({element}): suman resonancia de elemento juntos.', { element: a.element }) : '',
      shared.length ? tr('Comparten equipo: {x1} (química de club con 3 o más en el campo).', { x1: esc(shared.slice(0, 3).join(', ')) }) : ''].filter(Boolean);
    return `<div class="panel compare"><h3>${tr('Comparación')} <button class="btn small blue" data-uncompare="1">${tr('✕ Cerrar')}</button></h3>
      <div class="cmp-head">${[a, b].map((p) => `<div>${this.mug(p.id, 64)}<b>${esc(p.name)}</b>${this.rar(p)}<small>${POS_LABEL[p.position]} · ${esc(tEl(String(p.element)))}</small></div>`).join(this.uiPiece('vs', 'cmp-vs') || '<span>VS</span>')}</div>
      <table class="cmp-stats"><tr><th></th><th>${esc(a.nickname || a.name)}</th><th>${esc(b.nickname || b.name)}</th><th>${tr('Dif.')}</th></tr>${rows}</table>
      <div class="cmp-techs"><ul>${techs(a)}</ul><ul>${techs(b)}</ul></div>
      ${notes.map((n) => `<div class="note">${n}</div>`).join('')}</div>`;
  }

  /**
   * 1.84 (author): the stars of an owned footballer: the 5 (copies unlock them, coins buy them) and the 3 extra of a
   * HÉROE or Campeón; the next one with its price and what it still needs; the limits each one raised; picks pending.
   */
  private starPanel(d: RosterEntry) {
    const o = this.owned(d.id)!;
    const xsOk = hasExtraStars(this.save, d), xs = extraStarsOf(this.save, d.id);
    const next = nextStar(this.save, d), pend = pendingPicks(this.save, d.id), caps = capBonusOf(this.save, d.id);
    const names: Record<string, string> = Object.fromEntries(STAT_INFO.map((x) => [x.key, x.short]));
    const big = (on: boolean, cls: string) => starIcon(`${cls}${on ? ' on' : ''}`);
    const capList = Object.entries(caps).filter(([, v]) => v).map(([k, v]) => `<span><b>${names[k] ?? k}</b> ${statCapOf(this.save, d, k as StatKey)} <em>+${v}</em></span>`).join('');
    const why = next && (!next.copiesOk ? tr('Faltan duplicados: {x1} más', { x1: Math.max(0, next.copiesNeed - (o.copies - 1)) }) : !next.coinsOk ? tr('Faltan {x1} monedas', { x1: (next.cost - this.save.coins).toLocaleString(locale()) }) : '');
    return `<div class="star-panel${xsOk ? ' has-x' : ''}${isHero(this.save, d.id) ? ' hero' : championOf(this.save, d.id) ? ' champ' : ''}">
      <div class="sp-row"><span class="sp-stars">${Array.from({ length: MAX_STARS }, (_, i) => big(i < o.stars, 'st')).join('')}</span>
        ${xsOk ? `<span class="sp-x">${Array.from({ length: EXTRA_STARS_MAX }, (_, i) => big(i < xs, 'hst')).join('')}</span>` : ''}</div>
      <div class="sp-info">${tr('{x1} <b>{stars}/{MAX_STARS}</b>{x2} · daño ×{toFixed} · vida ×{toFixed2} · duplicados libres {sparesOf}', { x1: tr('Estrellas'), stars: o.stars, MAX_STARS, x2: xsOk ? ` · extra <b>${xs}/${EXTRA_STARS_MAX}</b>` : '', toFixed: starBonus(o.stars).damage.toFixed(2), toFixed2: starBonus(o.stars).hp.toFixed(2), sparesOf: sparesOf(this.save, d.id) })}</div>
      ${capList ? `<div class="sp-caps">${capList}</div>` : ''}
      ${pend ? `<button class="btn small" data-starpick="${d.id}">${tr('✦ Elige {x1} de límite (+{STAR_CAP_STEP})', { x1: pend === 1 ? tr('la mejora') : `${pend} mejoras`, STAR_CAP_STEP })}</button>` : ''}
      ${next ? `<div class="sp-next"><button class="btn ${next.copiesOk && next.coinsOk ? '' : 'blue'}" data-starbuy="${d.id}" ${next.copiesOk && next.coinsOk ? '' : 'disabled'}>
          ${next.kind === 'extra' ? tr('Estrella extra') : tr('Subir estrella')} ${next.kind === 'extra' ? MAX_STARS + next.n : next.n} · ${next.cost.toLocaleString(locale())} ◉</button>
          <small>${why || tr('+{STAR_CAP_STEP} al límite de la estadística que elijas', { STAR_CAP_STEP })}</small></div>`
        : `<div class="note">${o.stars >= MAX_STARS && !xsOk ? tr('Estrellas completas. Hazlo HÉROE (o Campeón si es Leyenda) para desbloquear 3 estrellas extra.') : tr('¡Todas las estrellas!')}</div>`}
    </div>`;
  }

  /**
   * 1.84 / 1.85 (author): pick the stats whose limits the stars raise. Buying, several stars can go at once (as many as
   * the coins pay, in order): each tap on a stat adds one star to it, − takes it back. Pending picks (stars from before)
   * are given the same way.
   */
  private starStatPicker(id: number, mode: 'buy' | 'pick') {
    const p = this.byId.get(id);
    if (!p) return;
    document.querySelector('.star-pick-modal')?.remove();
    const box = document.createElement('div');
    box.className = 'tut-modal star-pick-modal';
    const aff = affordableStars(this.save, p);
    const max = mode === 'buy' ? aff.n : pendingPicks(this.save, id);
    if (!max) { sfx('error'); return; }
    const order: StatKey[] = [];
    const draw = () => {
      const n = order.length, cost = aff.costs.slice(0, n).reduce((a, b) => a + b, 0);
      const count = (k: string) => order.filter((x) => x === k).length;
      box.innerHTML = `<div class="panel sp-pick"><h2>${mode === 'buy' ? tr('Subir estrellas') : tr('Mejoras de límite')}</h2>
        <p class="note">${tr('Toca una estadística por cada estrella: su límite sube +{STAR_CAP_STEP}. Puedes repetir la misma.{x1}', { STAR_CAP_STEP, x1: mode === 'buy' ? ` ${tr('Te llega para <b>{max}</b> {x1}.', { max, x1: max === 1 ? 'estrella' : 'estrellas' })}` : ` Te quedan <b>${max}</b>.` })}</p>
        <div class="sp-grid">${STAT_INFO.map((x) => { const c = count(x.key), cap = statCapOf(this.save, p, x.key as StatKey);
          return `<div class="sp-opt${c ? ' on' : ''}"><button class="sp-add" data-k="${x.key}" ${n >= max ? 'disabled' : ''}><b>${x.short}</b><span>${cap} → <em>${cap + STAR_CAP_STEP * c}</em></span><small>${esc(x.name)}</small></button>${c ? `<button class="sp-rm" data-rm="${x.key}">−${c > 1 ? ` ${c}` : ''}</button>` : ''}</div>`; }).join('')}</div>
        <div class="tut-nav"><button class="btn small blue" data-close>${tr('Cancelar')}</button><span class="spacer"></span>
          <button class="btn" data-ok ${n ? '' : 'disabled'}>${mode === 'buy' ? `Subir ${n} ${n === 1 ? 'estrella' : 'estrellas'}${n ? ` · ${cost.toLocaleString(locale())} ◉` : ''}` : `Aplicar ${n}`}</button></div></div>`;
      box.querySelector('[data-close]')!.addEventListener('click', () => box.remove());
      box.querySelectorAll<HTMLElement>('.sp-add').forEach((b) => b.addEventListener('click', () => { if (order.length < max) { order.push(b.dataset.k as StatKey); sfx('click'); draw(); } }));
      box.querySelectorAll<HTMLElement>('.sp-rm').forEach((b) => b.addEventListener('click', () => { const k = order.lastIndexOf(b.dataset.rm as StatKey); if (k >= 0) order.splice(k, 1); draw(); }));
      box.querySelector('[data-ok]')!.addEventListener('click', () => {
        const done = mode === 'buy' ? buyStars(this.save, p, order) : order.filter((k) => assignPick(this.save, id, k)).length;
        box.remove();
        if (!done) { sfx('error'); return; }
        this.persist(); sfx(mode === 'buy' ? 'legend' : 'powerup'); if (mode === 'buy') sfx('thunder'); // 3.0: a bolt with each star
        this.toast(mode === 'buy' ? `${p.name}: +${done} ${done === 1 ? 'estrella' : 'estrellas'}` : tr('{pName}: {done} {x1} de límite', { pName: p.name, done, x1: done === 1 ? 'mejora' : 'mejoras' }), 3000);
        this.collection(id);
      });
    };
    document.body.appendChild(box);
    draw();
  }

  /** Fix 1.3: training of an owned footballer: up to 20 points, one Ficha de entrenamiento each, freely returned. */
  private trainingHtml(d: RosterEntry) {
    if (!this.owned(d.id)) return '';
    const used = trainingUsed(this.save, d.id), trained = trainingOf(this.save, d.id), have = this.save.trainTokens ?? 0;
    const tmax = trainMaxOf(this.save, d.id), cap = statCapOf(this.save, d); // 1.8: a Campeón trains more and higher
    const can = have > 0 && used < tmax;
    const room = d.stats ? trainRoom(this.save, d, effectiveRarity(this.save, d), isHero(this.save, d.id)) : null;
    return `<div class="train-box"><div class="train-head"><b>${tr('Entrenamiento {used}/{tmax}', { used, tmax })}</b><span>${tr('Fichas de entrenamiento: <b>{have}</b>', { have })}</span>
      ${used ? `<button class="btn small blue" data-trainreset="${d.id}">${tr('Devolver puntos')}</button>` : ''}</div>
      <div class="train-row">${STAT_INFO.map((s) => { const full = (room?.[s.key as StatKey] ?? 1) <= 0; // Fix 1.31: a stat at 99 takes no more points
        return `<button class="btn small${full ? ' maxed' : ''}" data-train="${s.key}" data-pid="${d.id}" ${can && !full ? '' : 'disabled'} title="${full ? tr('Al máximo ({cap})', { cap }) : ''}">${s.short}${trained[s.key as StatKey] ? ` +${trained[s.key as StatKey]}` : ''} ${full ? tr('MÁX') : '＋'}</button>`; }).join('')}</div>
      <div class="note">${tr('Cada ficha suma 1 punto a la estadística que elijas (máximo {tmax} para este futbolista). Se ganan con victorias, rangos superados, supervivencia infinita, misiones semanales y logros.', { tmax })}</div></div>`;
  }

  private playerDetail(d: RosterEntry) {
    if (isAliusId(d.id)) return this.aliusDetail(d); // 3.0
    const o = this.owned(d.id);
    const statNames: Record<string, string> = { kick: 'Tiro', body: 'Físico', guard: 'Defensa', control: 'Control', speed: 'Velocidad', guts: 'Agallas', stamina: 'Aguante' };
    const active = this.startOf(d);
    const reps = Array.from({ length: Math.max(4, d.techniques.length) }, (_, i) => d.techniques[i]); // GO players can know more than 4
    return `<div class="panel detail r-${d.rarity}${isHero(this.save, d.id) ? ' is-hero' : ''}" style="--rc:${RARITY_COLOR[d.rarity]}"><div class="art">${this.mug(d.id, 128)}${charCanvas(d.id, 3, 12)}</div><div>
      <h3>${esc(d.name)}${d.nickname && d.nickname !== d.name ? ` “${esc(d.nickname)}”` : ""} ${this.rar(d)} ${this.elem(d)}</h3>
      <div class="note">${POS_LABEL[d.position]} · ${esc(d.teams.filter((t) => (this.m.mainTeams ?? []).includes(t)).slice(0, 5).map(teamLabel).join(', ') || (d.exclusive === 'bluelock' ? tr('Colaboración InaZurvivors x BlueLock') : d.exclusive === 'vr' ? 'Victory Road' : d.exclusive === 'sendokai' ? tr('Colaboración InaZurvivors x Desafío Sendokai') : d.exclusive === 'gta' ? tr('Colaboración InaZurvivors x GTA VI') : d.exclusive === 'vinculo' ? 'Premio de la Cadena de InaZurvivors en Inazuma Rogue' : d.exclusive === 'evento' ? tr('Colaboración · Banner de agradecimiento') : tr('Jugador de Fichatrón / Ojeador')))}${(() => { const sg = [...new Set(d.teams.map(sagaOf).filter(Boolean))]; return sg.length ? ` · Saga: ${esc(sg.join(', '))}` : ''; })()}</div>
      ${o ? `<p><button class="btn small blue" data-compare="${d.id}">${this.compareWith === d.id ? tr('Elige otro futbolista para comparar…') : tr('⇄ Comparar con otro')}</button>${skinsOf(d.id).length ? ` <button class="btn small" data-skinof="${d.id}"><img class="sk-mart" src="art/tienda/skins-percha.webp" alt="">${tr('Aspecto')}</button>` : ''}</p>` : ''}
      ${o ? this.starPanel(d) : ''}
      ${o && (nextStep(this.save, d) || isHero(this.save, d.id) || championOf(this.save, d.id)) ? `<p><button class="btn ${nextStep(this.save, d) ? 'big' : 'blue'}" data-ascend="${d.id}">${!nextStep(this.save, d) ? (championOf(this.save, d.id) ? tr('★ Ver {x1}', { x1: CHAMPION_LABEL[championOf(this.save, d.id)] }) : tr('★ Ver HÉROE')) : nextStep(this.save, d)!.step === 'campeon' ? `♛ ${CHAMPION_LABEL[championOf(this.save, d.id) + 1]} (${sparesOf(this.save, d.id)}/${nextStep(this.save, d)!.cost})` : nextStep(this.save, d)!.step === 'estrella' ? tr('★ Estrella de héroe ({sparesOf}/{x1})', { sparesOf: sparesOf(this.save, d.id), x1: nextStep(this.save, d)!.cost }) : tr('▲ Ascensión ({sparesOf}/{x1})', { sparesOf: sparesOf(this.save, d.id), x1: nextStep(this.save, d)!.cost })}</button></p>` : ''}
      ${this.keshinPanel(d)}
      ${d.heroTech ? `<div class="note">${tr('Técnica de HÉROE:')} <b>${esc(tTech(d.heroTech.name))}</b>${isHero(this.save, d.id) ? tr(' (desbloqueada)') : ''}</div>` : ''}
      ${(() => { const pa = adaptedPassive(d); return (pa ? `<div class="note">${tr('Pasiva:')} <b>${esc(pa.name)}</b> · ${esc(passiveText(pa))} <small>${tr('(adaptación de InaZurvivors)')}</small></div>` : '') + d.techniques.filter((t) => t.type === 'talento').map((t) => `<div class="note">${tr('Talento:')} <b>${esc(t.name)}</b> · ${esc(talentText(t.id, 1))} <small>${tr('(efecto adaptado; sube con el nivel de la técnica)')}</small></div>`).join(''); })()}
      <h3 style="margin-top:8px">${tr('Repertorio (2 técnicas activas en combate)')}</h3>
      ${reps.map((t, i) => (t ? `<div class="rep">${i === active ? '<span class="tag start">★ Inicial</span>' : o && this.canStartWith(d, i) ? `<button class="ts-start" data-start="${d.id}:${i}">${tr('☆ Empezar con esta')}</button>` : isLocked(t) && !isBought(this.save, d.id, i) ? '<span class="tag">Tienda</span>' : ''}${this.techHtml(t)}<div class="note">${tr('Maestría {x1}/{MASTERY_USESLength} · +{x2}% daño · {x3} usos', { x1: masteryLevel(this.save.mastery[String(t.id)] ?? 0), MASTERY_USESLength: MASTERY_USES.length, x2: masteryLevel(this.save.mastery[String(t.id)] ?? 0) * MASTERY_BONUS * 100, x3: this.save.mastery[String(t.id)] ?? 0 })}</div></div>`
        : `<div class="rep"><div class="tech"><div class="note">${tr('Ficha pendiente: sin datos de origen para esta técnica.')}</div></div></div>`)).join('')}
      ${d.stats ? (() => { const sp = this.statSplit(d), ae = this.auraEntryOf(d.id), eff: Record<string, number> = sp.eff ?? this.statsOf(d)!; return `<h3 style="margin-top:8px">${tr('Estadísticas · media {statMean}{x1}', { statMean: statMean(eff), x1: ae ? ` <small class="note">${tr('(con su Aura {aeName}; propia {x1})', { aeName: esc(ae.name), x1: statMean(sp.own!) })}</small>` : '' })}</h3><div class="stat-radar">${statRadar(sp.own ?? this.statsOf(d)!, statNames, RARITY_COLOR[effectiveRarity(this.save, d)], sp.add)}</div>
        ${ae ? `<p><button class="btn small blue" data-aura-info="${d.id}">${tr('✦ Ver su Aura')}</button></p>` : ''}
        ${this.trainingHtml(d)}
        <div class="stat-explain">${STAT_INFO.map((s) => { const add = sp.add[s.key] ?? 0, own = sp.own?.[s.key as StatKey] ?? eff[s.key]; return `<div><b>${s.name} ${eff[s.key] ?? '—'}${add ? ` <small class="ai-break">${own} + <i>${tr('{add} Aura', { add })}</i> = ${eff[s.key]}/${EFFECTIVE_STAT_MAX}</small>` : ''}</b><span>${esc(s.what(eff[s.key] ?? 60))}</span></div>`; }).join('')}</div>
        <div class="note">${tr('Valores centrados en 60: por encima suman, por debajo restan. Cada técnica usa las estadísticas de su futbolista. Lo propio llega a 99; con un Aura, hasta {EFFECTIVE_STAT_MAX}.', { EFFECTIVE_STAT_MAX })}</div><div class="bars-mini">${Object.entries(eff).map(([k, v]) => `<span>${statNames[k] ?? k}</span><i style="width:${Math.min(100, v / EFFECTIVE_STAT_MAX * 100)}%"></i>`).join('')}</div>${d.statsSource === 'derivado' ? `<div class="note">${tr('Estadísticas estimadas por posición y rareza: las de IE3 aún no se han descifrado.')}</div>` : ''}`; })() : ''}
      </div></div>`;
  }

  // ------------------------------------------------------------- 3.0 Altar de la Piedra Alius
  /** the Piedra Alius (the author's sprite, tools/alius_assets.py); a drawn star only if the file is missing */
  private stoneIcon(size = 20) {
    const src = this.m.alius?._piedra?.head;
    return src ? `<img class="al-stone" src="${src}" alt="" style="height:${size}px;width:auto">` : `<span class="al-stone al-stone-fb" style="width:${size}px;height:${size}px">${uiIcon('star')}</span>`;
  }
  /** portrait of an Alius by key: his bodyshot (or Lina's head) */
  private aliusMug(a: AliusDef, size: number) {
    if (a.id !== undefined) return this.mug(a.id, size);
    const art = this.m.alius?.[a.key];
    return `<span class="mug al-mug" style="width:${size}px;height:${size}px;background-image:url(${art?.head ?? ''});background-size:100% 100%"></span>`;
  }
  /** portrait of the original: the footballer's mugshot, or Lina's profile portrait */
  private originalMug(a: AliusDef, size: number) {
    if (a.base !== undefined) return this.mug(a.base, size);
    const c = this.m.profile?.coaches?.find((x) => x.index === 1076);
    return `<span class="mug" style="width:${size}px;height:${size}px;background-image:url(${c?.texture ?? ''});background-size:100% 100%"></span>`;
  }
  private aliusStatusLabel(st: AliusStatus) {
    return ({ 'sin-original': tr('Falta el original'), 'sin-piedras': tr('Faltan Piedras Alius'), disponible: tr('¡Disponible!'), desbloqueado: tr('Desbloqueado') } as Record<AliusStatus, string>)[st];
  }
  /** the three category gems of an Alius (lit up to his category; 1ª = all three) */
  private tierGems(tier: AliusTier, cls = '') {
    return `<span class="al-gems ${cls}" title="${esc(TIER_LABEL[tier])}">${[3, 2, 1].map((t) => `<i class="${t >= tier ? 'on' : ''}"></i>`).join('')}</span>`;
  }
  /** an Alius's rarity chip: ALIUS and his category */
  private aliusRar(id: number) {
    const a = ALIUS_BY_ID.get(id)!, t = aliusTier(this.save, a.key);
    return `<span class="rar alius t${t}">ALIUS ${TIER_SHORT[t]}</span>`;
  }
  /**
   * A passive as a panel of its own: trigger, numbers (as chips) and text; `k` the share it plays at (1 = pitch). Shows
   * what changes as an Aura.
   */
  private passiveBox(id: AliusPassiveId, opts: { aura?: boolean; compact?: boolean } = {}) {
    const def = ALIUS_PASSIVES[id], p = def.params;
    const trig: Record<string, [string, string]> = { periodico: ['⟳', tr('Periódica')], ataque: ['⚔', tr('Al atacar')], impacto: ['✸', tr('Al golpear')], eliminacion: ['☠', tr('Al eliminar')],
      vida: ['♥', tr('Con poca vida')], 'dano-recibido': ['⛨', tr('Al recibir daño')], entrenador: ['◈', tr('Desde el banquillo')] };
    const [ic, tl] = trig[def.trigger] ?? ['◆', ''];
    const s1 = (v: number) => `${Math.round(v * 10) / 10}`.replace('.', ',');
    const chips = [p.every ? tr('cada {x1} s', { x1: s1(p.every) }) : '', p.cd ? tr('recarga {x1} s', { x1: s1(p.cd) }) : '', p.dur ? tr('dura {x1} s', { x1: s1(p.dur) }) : '', p.nth ? tr('cada {x1}.º', { x1: p.nth }) : '']
      .filter(Boolean).map((c) => `<em>${esc(c)}</em>`).join('');
    return `<div class="al-pbox t-${def.trigger}${opts.compact ? ' compact' : ''}"><span class="al-pic">${ic}</span><div class="al-pbody">
      <div class="al-ptop"><small>${esc(tl)}</small><b>${esc(def.name)}</b></div><div class="al-pchips">${chips}</div>
      <p>${esc(passiveTextAt(def))}</p>
      ${opts.aura ? `<p class="al-paura">✦ ${tr('Como Aura ({x1}): {x2}', { x1: `${Math.round(ALIUS_CONFIG.slotScale.aura * 100)}%`, x2: esc(passiveTextAt(def, ALIUS_CONFIG.slotScale.aura)) })}</p>` : ''}</div></div>`;
  }
  private aliusSel = 'kira';
  private aliusFilter: 'todos' | 'disponibles' | 'desbloqueados' | 'bloqueados' = 'todos';
  aliusAltar(key?: string) {
    setMusicContext('collection');
    if (key && ALIUS_BY_KEY.has(key)) this.aliusSel = key;
    const a = ALIUS_BY_KEY.get(this.aliusSel) ?? ALIUS[0];
    const stones = aliusStones(this.save), cost = ALIUS_CONFIG.unlockCost;
    const st = aliusStatus(this.save, this.m.roster, a), orig = originalOk(this.save, this.m.roster, a);
    const base = a.base !== undefined ? this.byId.get(a.base) : undefined;
    const res = resonanceState(this.save);
    const n = unlockedCount(this.save);
    const tier = aliusTier(this.save, a.key);
    const card = (x: AliusDef) => {
      const s2 = aliusStatus(this.save, this.m.roster, x), t2 = aliusTier(this.save, x.key);
      return `<button class="al-card st-${s2}${x.key === a.key ? ' sel' : ''}${x.coach ? ' coach' : ''}" data-alk="${x.key}"><i class="al-card-glow"></i><span class="al-card-art">${this.aliusMug(x, 64)}</span>
        ${s2 === 'desbloqueado' && x.id !== undefined ? this.tierGems(t2, 'mini') : ''}
        <b>${esc(x.baseName.trim())}</b><small>${esc(x.title)}</small><em class="al-chip st-${s2}">${s2 === 'desbloqueado' ? (x.id !== undefined ? `✔ ${TIER_SHORT[t2]}` : '✔') : s2 === 'sin-original' ? uiIcon('lock') : ''}${s2 === 'desbloqueado' ? '' : esc(this.aliusStatusLabel(s2))}</em></button>`;
    };
    const list = ALIUS.filter((x) => { const s2 = aliusStatus(this.save, this.m.roster, x); return this.aliusFilter === 'todos' || (this.aliusFilter === 'disponibles' ? s2 === 'disponible' : this.aliusFilter === 'desbloqueados' ? s2 === 'desbloqueado' : s2 === 'sin-original' || s2 === 'sin-piedras'); });
    const count = (f: typeof this.aliusFilter) => ALIUS.filter((x) => { const s2 = aliusStatus(this.save, this.m.roster, x); return f === 'disponibles' ? s2 === 'disponible' : f === 'desbloqueados' ? s2 === 'desbloqueado' : s2 !== 'disponible' && s2 !== 'desbloqueado'; }).length;
    // the category block of an unlocked footballer: his gems, the +10s and the next step paid with the original's duplicates
    const tierBlock = (() => {
      if (st !== 'desbloqueado' || a.id === undefined || !base) return '';
      const next = tierCost(base.rarity, tier), spare = originalSpares(this.save, base.id), bonus = ALIUS_CONFIG.tierStats * (3 - tier);
      return `<div class="al-tier t${tier}"><div class="al-tier-head">${this.tierGems(tier)}<b>${esc(TIER_LABEL[tier])}</b>${bonus ? `<em>+${bonus} ${tr('a todas sus estadísticas')}</em>` : ''}</div>
        <div class="al-tier-steps">${([3, 2, 1] as AliusTier[]).map((t) => `<span class="${t >= tier ? 'on' : ''}${t === tier ? ' cur' : ''}"><b>${TIER_SHORT[t]}</b><small>${t === 3 ? tr('Transformación') : `+${ALIUS_CONFIG.tierStats * (3 - t)}`}</small></span>`).join('<i></i>')}</div>
        ${next === null ? `<p class="al-done">${tr('★ Categoría máxima: el Alius más poderoso')}</p>`
          : `<button class="btn big al-up" id="altier" ${spare >= next ? '' : 'disabled'}>▲ ${tr('Subir a {x1} · {cost} duplicados de {name} ({spare})', { x1: TIER_LABEL[(tier - 1) as AliusTier], cost: next, name: esc(a.baseName.trim()), spare })}</button>
            <p class="note">${tr('Cada categoría suma +{x1} a todas sus estadísticas. Se paga con duplicados del original, como una ascensión.', { x1: ALIUS_CONFIG.tierStats })}</p>`}</div>`;
    })();
    const devStones = import.meta.env.DEV && location.hostname !== 'localhost'; // pruebas: never on the author's localhost save
    this.show(`<div class="screen al-screen">${this.titlebar('Altar de la Piedra Alius', 'Menú')}
      <div class="al-hero"><i class="al-glow"></i><i class="al-runes"></i>
        <div class="al-logo"><i class="al-logo-ring"></i><i class="al-logo-ring r2"></i><span class="al-logo-stone">${this.stoneIcon(120)}</span>${Array.from({ length: 8 }, (_, i) => `<i class="al-ember" style="--i:${i}"></i>`).join('')}</div>
        <div class="al-hero-tx"><small>${tr('PIEDRA ALIUS')}</small><b>${tr('ALTAR DE LA PIEDRA ALIUS')}</b>
          <p>${tr('El poder de la Piedra Alius corrompe para siempre a algunos futbolistas: versiones oscuras con su propia pasiva. El original sigue en tu colección.')}</p>
          <div class="al-prog"><i style="width:${n / ALIUS.length * 100}%"></i><span>${tr('{n} de {total} transformaciones', { n, total: ALIUS.length })}</span></div>
          <div class="al-legend"><span>${this.tierGems(3, 'mini')} 3ª · ${tr('al transformar')}</span><span>${this.tierGems(2, 'mini')} 2ª · +${ALIUS_CONFIG.tierStats}</span><span>${this.tierGems(1, 'mini')} 1ª · +${ALIUS_CONFIG.tierStats * 2}</span></div></div>
        <div class="al-purse"><span class="al-purse-n">${this.stoneIcon(40)}<b>${stones}</b></span><small>${tr('Piedras Alius')}</small>
          <span class="al-purse-sub">${tr('Ganas Piedras al superar arenas (rango B o más, máximo {x1} al día)', { x1: ALIUS_CONFIG.stones.dailyCap })}</span>
          ${devStones ? `<button class="btn small" id="aldev" title="Solo en desarrollo">+10 (pruebas)</button>` : ''}</div></div>
      <div class="panel al-sel st-${st}">
        <div class="al-duo"><div class="al-from">${this.originalMug(a, 112)}<small>${tr('ORIGINAL')}</small></div><i class="al-arrow"><b>»</b></i>
          <div class="al-to${st === 'desbloqueado' ? ' on' : ''}">${this.aliusMug(a, 112)}<small>${tr('ALIUS')}${st === 'desbloqueado' && a.id !== undefined ? ` ${TIER_SHORT[tier]}` : ''}</small></div></div>
        <div class="al-info"><small class="al-title">${esc(a.title)}</small><h3>${esc(a.baseName.trim())} ${a.id !== undefined ? this.aliusRar(a.id) : `<span class="al-tag coach">${tr('Entrenadora')}</span>`}${base ? ` ${this.elem(base)}` : ''}</h3>
          ${this.passiveBox(a.passive, { aura: !a.coach })}
          ${tierBlock}
          ${base ? `<div class="al-techs"><small>${tr('Supertécnicas conservadas del original')}</small><div>${base.techniques.map((t) => `<span class="al-tech" style="--ec:${ELEMENT_COLOR[t.element ?? ''] ?? '#8a9bbd'}">${elementIcon(t.element, 12)}${esc(tTech(t.name))}</span>`).join('')}</div></div>` : ''}
          ${st === 'desbloqueado' ? `${a.id !== undefined ? `<button class="btn blue" data-alcard="${a.id}">${tr('Ver su ficha')}</button>` : `<p class="al-done">${tr('✔ Transformación desbloqueada')}</p><button class="btn blue" id="alcoach">${tr('Ir a Entrenadores')}</button>`}`
            : `<div class="al-req"><span class="${orig.ok ? 'ok' : 'bad'}">${orig.ok ? '✔' : '✘'} ${esc(orig.label)}</span>
              <span class="${stones >= cost ? 'ok' : 'bad'}">${stones >= cost ? '✔' : '✘'} ${this.stoneIcon(16)} ${tr('{cost} Piedras Alius (tienes {stones})', { cost, stones })}</span></div>
              <button class="btn big al-go" id="alunlock" ${st === 'disponible' ? '' : 'disabled'}>${this.stoneIcon(22)} ${tr('Corromper por {cost}', { cost })}</button>`}</div></div>
      <div class="panel al-res${res.on ? ' on' : ''}"><span class="al-res-ic">${this.stoneIcon(28)}</span><div><b>${tr('RESONANCIA ALIUS')}</b> <span>${tr('{n}/3 Alius en tu equipo', { n: res.n })}</span>
        <p class="note">${tr('Con exactamente tres futbolistas Alius equipados (titulares, banquillo y Auras; la entrenadora no cuenta) y al menos uno en el campo, sus ataques hacen un {x1} más. Máximo {max} Alius en el equipo.', { x1: `${Math.round(ALIUS_CONFIG.resonanceDamage * 100)}%`, max: ALIUS_CONFIG.maxEquipped })}</p></div></div>
      <div class="seg al-tabs">${(['todos', 'disponibles', 'desbloqueados', 'bloqueados'] as const).map((f) => `<button data-alf="${f}" class="${this.aliusFilter === f ? 'on' : ''}">${({ todos: tr('Todos'), disponibles: tr('Disponibles'), desbloqueados: tr('Desbloqueados'), bloqueados: tr('Bloqueados') })[f]}${f === 'todos' ? '' : ` <em>${count(f)}</em>`}</button>`).join('')}</div>
      <div class="al-grid">${list.map(card).join('') || `<p class="note">${tr('Nada por aquí todavía.')}</p>`}</div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    this.on('[data-alk]', 'click', (_e, el) => { sfx('click'); this.aliusAltar(el.dataset.alk); });
    this.on('[data-alf]', 'click', (_e, el) => { this.aliusFilter = el.dataset.alf as typeof this.aliusFilter; sfx('click'); this.aliusAltar(); });
    this.on('[data-alcard]', 'click', (_e, el) => this.collection(Number(el.dataset.alcard)));
    document.getElementById('alcoach')?.addEventListener('click', () => this.coachesScreen());
    document.getElementById('aldev')?.addEventListener('click', () => { this.save.alius = { ...(this.save.alius ?? { unlocked: [] }), stones: aliusStones(this.save) + 10 }; this.persist(); this.aliusAltar(); });
    const btn = document.getElementById('alunlock');
    if (btn) btn.addEventListener('click', () => this.armed(btn, () => this.unlockAliusNow(a)));
    const up = document.getElementById('altier');
    if (up) up.addEventListener('click', () => this.armed(up, () => this.tierUpNow(a)));
  }
  /** the transformation: checked and paid at once; a save that can't be written is undone (no stone lost) */
  private unlockAliusNow(a: AliusDef) {
    const r = unlockAlius(this.save, a.key, originalOk(this.save, this.m.roster, a).ok);
    if (!r.ok) { this.toast(r.why, 3500); sfx('error'); return; }
    syncActiveSquad(this.save);
    if (!storeSave(this.save)) { undoUnlock(this.save, a.key); this.toast(tr('No se pudo guardar: no se ha gastado ninguna piedra.'), 4000); sfx('error'); return; }
    void this.pushCloud();
    this.aliusCeremony(a, 'transform');
  }
  /** one category up with the original's duplicates; a save that can't be written is undone */
  private tierUpNow(a: AliusDef) {
    const base = this.byId.get(a.base!)!;
    const before = this.statsOf(this.byId.get(a.id!)!);
    const snap = JSON.stringify({ o: this.save.owned[String(a.base)], t: this.save.alius?.tiers });
    const r = aliusTierUp(this.save, a.key, base.rarity);
    if (!r.ok) { this.toast(r.why, 3500); sfx('error'); return; }
    if (!storeSave(this.save)) {
      const back = JSON.parse(snap) as { o: SaveData['owned'][string]; t: Record<string, 1 | 2> | undefined };
      this.save.owned[String(a.base)] = back.o; this.save.alius!.tiers = back.t;
      this.toast(tr('No se pudo guardar: no se ha gastado ningún duplicado.'), 4000); sfx('error'); return;
    }
    void this.pushCloud();
    this.aliusCeremony(a, 'tier', before);
  }
  /**
   * The corruption and the category step, as one scene with weight (CSS and a small particle canvas; no new art): the
   * Piedra Alius comes down spinning, the sigil lights up, the original cracks into shards and the Alius rises out of the
   * flash; for a category step, his gems light up one by one and the stats count up +10. Click or wait to close.
   */
  private aliusCeremony(a: AliusDef, mode: 'transform' | 'tier', before: Record<string, number> | null = null) {
    document.querySelector('.alc')?.remove();
    const tier = aliusTier(this.save, a.key);
    const after = mode === 'tier' && a.id !== undefined ? this.statsOf(this.byId.get(a.id)!) : null;
    const shards = Array.from({ length: 9 }, (_, i) => `<span class="alc-shard" style="--i:${i};--a:${i * 40 + 10}deg">${this.originalMug(a, 168)}</span>`).join('');
    const box = document.createElement('div');
    box.className = `alc ${mode}`;
    box.innerHTML = `<canvas class="alc-fx"></canvas><i class="alc-vig"></i><i class="alc-flash"></i>
      <div class="alc-stage"><i class="alc-sigil"></i><i class="alc-sigil s2"></i>
        <span class="alc-stone">${this.stoneIcon(96)}</span>
        ${mode === 'transform' ? `<div class="alc-from">${shards}</div>` : ''}
        <div class="alc-to">${this.aliusMug(a, 168)}<i class="alc-aura"></i></div>
      </div>
      <div class="alc-tx"><small>${mode === 'transform' ? tr('¡TRANSFORMACIÓN ALIUS!') : tr('¡SUBE DE CATEGORÍA!')}</small>
        <b>${esc(a.baseName.trim())}</b><em class="alc-title">${esc(a.title)}</em>
        ${a.id !== undefined ? `<div class="alc-tier">${this.tierGems(tier)}<span>${esc(TIER_LABEL[tier])}</span></div>` : ''}
        ${mode === 'transform' ? `<div class="alc-pass">${this.passiveBox(a.passive, { compact: true })}</div>`
          : before && after ? `<div class="alc-stats">${Object.keys(after).map((k, i) => `<span style="--i:${i}"><small>${STAT_SHORT[k as keyof typeof STAT_SHORT] ?? k}</small><b data-from="${before[k]}" data-to="${after[k]}">${before[k]}</b><em>+${after[k] - before[k]}</em></span>`).join('')}</div>` : ''}
        <p class="alc-skip">${tr('Toca para continuar')}</p></div>`;
    document.body.appendChild(box);
    // embers: drawn on one small canvas, pulled into the stone then thrown out with the flash
    const cv = box.querySelector<HTMLCanvasElement>('.alc-fx')!, g = cv.getContext('2d');
    const reduced = this.save.settings.reducedMotion || this.save.settings.particles === 'desactivado';
    cv.width = innerWidth; cv.height = innerHeight;
    const sr = box.querySelector('.alc-stage')!.getBoundingClientRect(); // the embers gather on the portrait
    const cx = sr.left + sr.width / 2, cy = sr.top + sr.height / 2, burstAt = mode === 'transform' ? 1250 : 900;
    const parts = reduced ? [] : Array.from({ length: 140 }, () => ({ a: Math.random() * Math.PI * 2, r: 200 + Math.random() * Math.max(cv.width, cv.height) * 0.5, v: 0.5 + Math.random(), s: 1 + Math.random() * 3, c: Math.random() < 0.75 ? '#b56bff' : '#ff3a6a' }));
    const t0 = performance.now();
    let raf = 0;
    const draw = (now: number) => {
      const t = now - t0;
      if (!g || !box.isConnected) return;
      g.clearRect(0, 0, cv.width, cv.height);
      for (const p of parts) {
        if (t < burstAt) p.r = Math.max(8, p.r * (1 - 0.012 * p.v * 3)); // drawn in
        else p.r += p.v * 9; // thrown out
        p.a += 0.02 * p.v;
        const x = cx + Math.cos(p.a) * p.r, y = cy + Math.sin(p.a) * p.r * 0.8;
        g.globalAlpha = t < burstAt ? 0.8 : Math.max(0, 1 - (t - burstAt) / 1400);
        g.fillStyle = p.c;
        g.fillRect(Math.round(x), Math.round(y), Math.ceil(p.s), Math.ceil(p.s)); // square pixels, like the rest of the game
      }
      if (t < 3600) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    sfx('whoosh');
    window.setTimeout(() => sfx('powerup'), 450);
    window.setTimeout(() => { sfx('boom'); sfx('thunder'); box.classList.add('burst'); }, burstAt);
    window.setTimeout(() => sfx('legend'), burstAt + 350);
    if (mode === 'tier') window.setTimeout(() => {
      sfx('evolve');
      box.querySelectorAll<HTMLElement>('.alc-stats b').forEach((b) => countUp(b, Number(b.dataset.from), Number(b.dataset.to), 700));
    }, burstAt + 600);
    if (!reduced) window.setTimeout(() => confetti(30), burstAt + 200);
    let closed = false;
    const close = () => {
      if (closed) return; closed = true;
      cancelAnimationFrame(raf);
      box.classList.add('out');
      window.setTimeout(() => box.remove(), 380);
      this.aliusAltar(a.key);
    };
    const timer = window.setTimeout(close, mode === 'transform' ? 5200 : 4800);
    window.setTimeout(() => box.addEventListener('click', () => { window.clearTimeout(timer); close(); }), 500); // a stray click doesn't skip it at once
  }
  /** an Alius footballer's card: his own portrait, category and passive; the rest of his progress is his original's */
  private aliusDetail(d: RosterEntry) {
    const a = ALIUS_BY_ID.get(d.id)!, base = this.byId.get(a.base!)!;
    const st = this.statsOf(d), tier = aliusTier(this.save, a.key);
    const statNames: Record<string, string> = { kick: 'Tiro', body: 'Físico', guard: 'Defensa', control: 'Control', speed: 'Velocidad', guts: 'Agallas', stamina: 'Aguante' };
    const next = tierCost(base.rarity, tier), spare = originalSpares(this.save, base.id);
    return `<div class="panel detail al-detail t${tier}"><i class="al-detail-glow"></i><div class="art">${this.mug(d.id, 128)}${charCanvas(d.id, 3, 12)}<span class="al-detail-stone">${this.stoneIcon(34)}</span></div><div>
      <small class="al-title">${esc(a.title)}</small>
      <h3>${esc(d.name)} ${this.aliusRar(d.id)} ${this.elem(d)}</h3>
      <div class="note">${tr('Versión Alius de {x1} · {x2}', { x1: esc(base.name), x2: POS_LABEL[d.position] ?? d.position })}</div>
      ${this.passiveBox(a.passive, { aura: true })}
      <div class="al-tier t${tier}"><div class="al-tier-head">${this.tierGems(tier)}<b>${esc(TIER_LABEL[tier])}</b>${tier < 3 ? `<em>+${ALIUS_CONFIG.tierStats * (3 - tier)} ${tr('a todas sus estadísticas')}</em>` : ''}</div>
        ${next === null ? '' : `<p class="note">${tr('Siguiente: {x1} por {cost} duplicados de {name} (tienes {spare}).', { x1: TIER_LABEL[(tier - 1) as AliusTier], cost: next, name: esc(base.name), spare })}</p>`}</div>
      <p class="note">${tr('Juega con el progreso de {x1} (estrellas, ascensión, HÉROE, entrenamiento y técnicas compradas): mejóralo a él.', { x1: esc(base.name) })}</p>
      <p><button class="btn small blue" data-alorig="${base.id}">${tr('Ver a {x1}', { x1: esc(base.name) })}</button> <button class="btn small al-go" data-altar="${a.key}">${this.stoneIcon(16)} ${tr('Altar Alius')}${next !== null && spare >= next ? ' ▲' : ''}</button></p>
      <h3 style="margin-top:8px">${tr('Supertécnicas (las del original)')}</h3>
      ${d.techniques.map((t) => `<div class="rep">${this.techHtml(t)}</div>`).join('')}
      ${st ? `<h3 style="margin-top:8px">${tr('Estadísticas · media {statMean}', { statMean: statMean(st) })}</h3><div class="bars-mini">${Object.entries(st).map(([k, v]) => `<span>${statNames[k] ?? k}</span><i style="width:${Math.min(100, v / EFFECTIVE_STAT_MAX * 100)}%"></i><b>${v}</b>`).join('')}</div>` : ''}
      </div></div>`;
  }

  // ------------------------------------------------------------- gacha: IE3 capsule machine (sheet pieces)
  private cap(name: string) { const c = this.m.capsule; return c?.pieces[name] ? `${c.base}${c.pieces[name].file}` : ''; }
  private capColor(r: Rarity) { return this.m.capsule?.rarityColor?.[r] ?? 'rojo'; }

  private gachaBanner: BannerId = 'evento'; // the special banner opens first
  private gachaTeam = '';
  /** la máquina de Igno y Volt: se abre al terminar la historia del evento */
  private rogueGacha() { return this.rogueShown && !!this.save.rogue?.done; }
  private whereQ = '';
  private tabScroll = 0;
  /** 1.88: a pull is only in progress while its knob turns or its capsule is on screen; a lost one frees the machine */
  private pullBusy() { return this.pulling && (performance.now() - this.pullAt < 5000 || !!this.root.querySelector('.reveal')); }
  gacha() {
    const thanksOpen = thanksActive(serverNow()), blOpen = bluelockActive(serverNow()), sdOpen = sendokaiActive(serverNow()), gtOpen = gtaActive(serverNow()), cmOpen = communityActive(serverNow());
    if (this.gachaBanner === 'evento' && !thanksOpen) this.gachaBanner = blOpen ? 'bluelock' : 'ff'; // 1.75: only while the event is open
    if (this.gachaBanner === 'bluelock' && !blOpen) this.gachaBanner = 'ff'; // author: InaZurvivors x BlueLock, only while it is open
    if (this.gachaBanner === 'sendokai' && !sdOpen) this.gachaBanner = 'ff'; // 2.9: InaZurvivors x Desafío Sendokai, the same
    if (this.gachaBanner === 'gta' && !gtOpen) this.gachaBanner = 'ff'; // InaZurvivors x GTA VI, the same
    if (this.gachaBanner === 'comunidad' && !cmOpen) this.gachaBanner = 'ff'; // the Banner de la comunidad, its week
    const vrIsOpen = vrOpen(serverNow());
    if (this.gachaBanner === 'vr' && !vrIsOpen) this.gachaBanner = 'ff'; // 3.4: Victory Road, from the 22nd at 12:00
    const rgOpen = this.rogueGacha();
    if (this.gachaBanner === 'rogue' && !rgOpen) this.gachaBanner = 'ff'; // Inazuma Rogue: al terminar su historia
    const banner = BANNERS[this.gachaBanner];
    const collab = banner.id === 'bluelock' || banner.id === 'sendokai' || banner.id === 'gta' ? banner.id : null;
    const ev = banner.id === 'evento' || !!collab, wallet = ev ? this.save.eventTokens ?? 0 : this.save.tokens, unit = ev ? tr('fichas de evento') : 'fichas';
    const teams = teamChoices(this.m.roster, this.m.mainTeams ?? []);
    if (banner.id === 'equipo' && !teams.some((t) => t.team === this.gachaTeam)) this.gachaTeam = (teams.find((t) => t.team === this.save.favoriteTeam) ?? teams[0])?.team ?? '';
    const pool = bannerPool(this.m.roster, banner.id, this.gachaTeam);
    const hot = featuredMachine(serverNow()) === banner.id; // (author) today's featured machine: better odds
    const real = rarityOdds(pool, banner.id, hot);
    const each = perPlayerOdds(pool, banner.id, hot);
    const price = bannerPrice(pool, banner.id); // Fix 1.31: by how many Míticos the machine holds
    const PULL_COST = price.cost, MULTI_COST = price.multiCost, HUNDRED_COST = MULTI_COST * 10; // 2.01: ×100 = ten ×10
    const isOpen = (b: BannerId) => (b !== 'evento' || thanksOpen) && (b !== 'bluelock' || blOpen) && (b !== 'sendokai' || sdOpen) && (b !== 'gta' || gtOpen) && (b !== 'comunidad' || cmOpen) && (b !== 'vr' || vrIsOpen) && (b !== 'rogue' || rgOpen);
    const tabs = BANNER_ORDER.filter(isOpen).map((b) => {
      const bp = bannerPool(this.m.roster, b, this.gachaTeam);
      const pr = b === 'equipo' ? { cost: BANNERS.equipo.cost } : bannerPrice(bp, b);
      const star = featured(bp, 1)[0]; // v1.4: each machine shows its best player
      return `<button class="banner-tab bt4${b === banner.id ? ' on' : ''}${featuredMachine(serverNow()) === b ? ' hot' : ''}" data-banner="${b}" style="--bc:${BANNERS[b].color}">${featuredMachine(serverNow()) === b ? '<i class="bt-hot">HOY ★</i>' : ''}
        <span class="bt-art">${star ? this.mug(star.id, 64) : uiIcon('capsule')}</span>
        <span class="bt-tx"><b>${esc(BANNERS[b].label)}</b><small>${esc(BANNERS[b].tagline)}</small></span><em class="bt-price">${pr.cost}</em></button>`;
    }).join('');
    const teamSel = banner.id === 'equipo' ? `<label class="team-sel">${tr('Equipo:')} <select id="gteam">${teams.map((t) => `<option value="${esc(t.team)}" ${t.team === this.gachaTeam ? 'selected' : ''}>${esc(teamLabel(t.team))} (${t.size})</option>`).join('')}</select></label>` : '';
    // the special banner shows all its stars
    const featList = banner.id === 'comunidad' ? pool.slice(0, COMMUNITY_BANNER.players.length) : featured(pool, ev || banner.id === 'rogue' ? pool.filter((p) => p.exclusive).length : 5); // the 10 voted, by votes
    if (collab === 'sendokai') featList.sort((a, b) => Number(b.id === SENDOKAI_EVENT.star) - Number(a.id === SENDOKAI_EVENT.star)); // 2.9: Zak first, the main one
    const feat = featList.map((p) => { const main = collab === 'sendokai' && p.id === SENDOKAI_EVENT.star;
      return `<span class="feat r-${p.rarity}${main ? ' sd-main' : ''}" style="--rc:${RARITY_COLOR[p.rarity]}${collab === 'sendokai' ? `;--aura:${SENDOKAI_EVENT.aura[p.id] ?? '#ffb02e'}` : ''}" title="${esc(p.name)}">${this.mug(p.id, collab === 'sendokai' ? 96 : 48)}<small>${esc(p.name)}</small></span>`; }).join('');
    const odds = RARITY_ORDER.map((r) => `<div class="odd"><span class="rar ${r}">${RARITY_LABEL[r].toUpperCase()}</span><i style="--w:${Math.max(1.5, real[r])}%;--c:${RARITY_COLOR[r]}"></i><b>${real[r] ? tr('{x1}% · c/u {x2}%', { x1: (+real[r].toFixed(2)).toLocaleString(locale()), x2: (+each[r].toFixed(3)).toLocaleString(locale()) }) : tr('vacía')}</b></div>`).join('');
    const empty = RARITY_ORDER.filter((r) => !real[r]).map((r) => RARITY_LABEL[r]);
    const hist = (this.save.gachaHistory ?? []).slice(0, 12).map((h) => {
      const p = this.byId.get(h.id);
      return p ? `<span class="hist r-${p.rarity}" style="--rc:${RARITY_COLOR[p.rarity]}" title="${esc(p.name)}">${this.mug(p.id, 40)}${h.isNew ? '<em>NUEVO</em>' : ''}</span>` : '';
    }).join('');
    const sb = starBonus(1);
    const has = !!this.m.capsule;
    // 3.42: the free ×10 of Victory Road (GRACIAS300), only on its machine
    const freeN = banner.id === 'vr' ? vrMultisLeft(this.save) : 0;
    const freeBtn = freeN ? `<button class="btn g300-free" data-pull="10" data-free="1">${tr('×10 GRATIS · quedan {n}', { n: freeN })}</button>` : '';
    setMusicContext('gacha');
    this.show(`<div class="screen gacha-screen">${this.titlebar(tr('Máquina de fichajes'), 'Menú')}
      <div class="wh"><label><span>${tr('¿Dónde sale cada futbolista?')}</span><input id="whq" type="search" autocomplete="off" spellcheck="false" placeholder="${tr('Escribe su nombre…')}" value="${esc(this.whereQ)}"></label><div class="wh-list" id="whlist" aria-live="polite"></div></div>
      ${thanksOpen && !ev ? `<button class="pn-eventcta thanks-cta" id="thanksev"><span class="th-faces">${bannerPool(this.m.roster, 'evento').filter((p) => p.exclusive).slice(0, 5).map((p) => this.mug(p.id, 40)).join('')}</span><span><small>${tr('EVENTO · TERMINA EN {x1}', { x1: this.leftText(thanksLeftMs(serverNow())) })}</small><b>${tr('Banner de agradecimiento')}</b><em>${tr('Ataque a los Titanes, Los Siete Pecados Capitales y Axel Encapuchado · {cost} fichas de evento la tirada', { cost: THANKS_EVENT.cost })}</em></span></button>` : ''}
      ${blOpen && banner.id !== 'bluelock' ? `<button class="pn-eventcta bl-cta" id="blev"><span class="th-faces">${BLUELOCK_EVENT.players.map((id) => this.mug(id, 40)).join('')}</span><span><small>${tr('COLABORACIÓN · TERMINA EN {x1}', { x1: this.leftText(bluelockLeftMs(serverNow())) })}</small><b>${tr('InaZurvivors x BlueLock')}</b><em>${tr('Nagi e Isagi · {cost} fichas de evento la tirada', { cost: BLUELOCK_EVENT.cost })}</em></span></button>` : ''}
      ${cmOpen && banner.id !== 'comunidad' ? `<button class="pn-eventcta cm-cta" id="cmev"><span class="th-faces">${COMMUNITY_BANNER.players.slice(0, 5).map((id) => this.mug(id, 40)).join('')}</span><span><small>${tr('LA COMUNIDAD HA VOTADO · TERMINA EN {x1}', { x1: this.leftText(communityLeftMs(serverNow())) })}</small><b>${tr('Banner de la comunidad')}</b><em>${tr('Los 10 más votados · {cost} fichas la tirada, {multi} la ×10', { cost: COMMUNITY_BANNER.cost, multi: COMMUNITY_BANNER.multiCost })}</em></span></button>` : ''}
      ${gtOpen && banner.id !== 'gta' ? `<button class="pn-eventcta bl-cta gta-cta" id="gtev"><span class="th-faces">${GTA_EVENT.players.map((id) => this.mug(id, 40)).join('')}</span><span><small>${tr('COLABORACIÓN · TERMINA EN {x1}', { x1: this.leftText(gtaLeftMs(serverNow())) })}</small><b>${tr('InaZurvivors x GTA VI')}</b><em>${tr('Jason y Lucia, Míticos · {cost} fichas de evento la tirada', { cost: GTA_EVENT.cost })}</em></span></button>` : ''}
      ${sdOpen && banner.id !== 'sendokai' ? `<button class="pn-eventcta bl-cta sd-cta" id="sdev"><span class="th-faces">${SENDOKAI_EVENT.players.map((id) => this.mug(id, 40)).join('')}</span><span><small>${tr('COLABORACIÓN · TERMINA EN {x1}', { x1: this.leftText(sendokaiLeftMs(serverNow())) })}</small><b>${tr('InaZurvivors x Desafío Sendokai')}</b><em>${tr('Los cinco Sen-Kuns y Tampo de entrenador · {cost} fichas de evento la tirada', { cost: SENDOKAI_EVENT.cost })}</em></span></button>` : ''}
      ${eventActive(serverNow()) ? `<button class="pn-eventcta" id="pnevent"><span class="pn-cta-art">${pennantSvg('supernova', 44)}</span><span><small>${tr('EVENTO · TERMINA EN {x1}', { x1: this.eventLeftText(serverNow()) })}</small><b>${tr('Banners de leyenda')}</b><em>${tr('Se paga con monedas · Mítico al 3%')}</em></span></button>` : ''}
      ${this.m.vrTeaser?.length && !vrIsOpen ? `<button class="pn-eventcta vr-cta" id="vrsoon"><span class="th-faces">${this.m.vrTeaser.slice(0, 5).map((p) => this.vrMug(p, 40)).join('')}</span><span><small>${tr('PRÓXIMAMENTE')}</small><b>Victory Road</b><em>${tr('{n} futbolistas · todavía no se pueden fichar', { n: this.m.vrTeaser.length })}</em></span></button>` : ''}
      <div class="banner-tabs">${tabs}${this.m.vrTeaser?.length && !vrIsOpen ? `<button class="banner-tab bt4 bt-soon" data-vrsoon style="--bc:#19c3b4"><i class="bt-hot">${tr('MUY PRONTO')}</i><span class="bt-art">${this.vrMug(this.m.vrTeaser[0], 64)}</span>
        <span class="bt-tx"><b>Victory Road</b><small>${esc(this.m.vrTeaser.filter((p) => p.rarity === 'leyenda').map((p) => p.nickname).join(', '))}…</small></span><em class="bt-price">${uiIcon('lock')}</em></button>` : ''}</div>
      <div class="banner-head bh4${collab ? ' bh-bl' : ''}${collab === 'sendokai' ? ' bh-sd' : ''}" style="--bc:${banner.color}"><div class="bh-tx"><small>${collab ? tr('COLABORACIÓN') : tr('MÁQUINA')}</small>${collab ? this.collabLogo(collab) : `<b>${esc(banner.label)}</b>`}<span>${tr('{tagline} · {poolLength} futbolistas', { tagline: esc(banner.tagline), poolLength: pool.length })}</span> ${teamSel}
          <div class="bh-chips"><span>${uiIcon('capsule')}×1 · <b>${PULL_COST}</b>${ev ? tr(' de evento') : ''}</span><span>${uiIcon('capsule')}×10 · <b>${MULTI_COST}</b>${ev ? tr(' de evento') : ''}</span><span>${uiIcon('capsule')}×100 · <b>${HUNDRED_COST}</b>${ev ? tr(' de evento') : ''}</span>${ev ? `<span>${tr('Termina en')} <b>${this.leftText(banner.id === 'bluelock' ? bluelockLeftMs(serverNow()) : banner.id === 'sendokai' ? sendokaiLeftMs(serverNow()) : banner.id === 'gta' ? gtaLeftMs(serverNow()) : thanksLeftMs(serverNow()))}</b></span>` : ''}<span class="ok">${tr('×10: Épico o mejor asegurado')}</span>${hot ? `<span class="hot">${tr('★ Destacada hoy: Épico ×{x1} · Legendario, Mítico y Leyenda ×{x2}', { x1: String(FEATURED_BOOST.epico).replace('.', ','), x2: String(FEATURED_BOOST.legendario).replace('.', ',') })}</span>` : ''}</div>
          ${banner.id === 'rogue' ? this.rogueCodeBox() : ''}${freeBtn ? `<div class="g300-row">${freeBtn}</div>` : ''}<details class="rk-how"><summary>${tr('{x1}Precio y reglas', { x1: uiIcon('help') })}</summary><div>${ev ? tr('Los futbolistas especiales solo salen aquí, con {x1} Comunes, Raros y Épicos de relleno. Se paga con fichas de evento: cada partida en Rango S o X te da tantas como fichas normales mientras dura el evento.', { x1: pool.filter((p) => !p.exclusive).length }) : banner.id === 'equipo' ? tr('Solo futbolistas del equipo elegido; las rarezas altas tienen un tope por jugador.') : tr('Cada futbolista sale en una sola máquina: la de la primera saga en la que aparece. Precio según sus Míticos ({mythics}): sin estrellas 5 · sin Míticos 10 · de 1 a 5 Míticos 15 · 6 o más 20.', { mythics: price.mythics })}</div></details>${banner.id === 'bluelock' ? this.blRewards() : banner.id === 'sendokai' ? this.sdRewards() : banner.id === 'gta' ? this.gtaRewards() : banner.id === 'comunidad' ? this.communityNote() : ''}</div>
        <div class="feat-row"><small>${tr('DESTACADOS')}</small><div>${feat}</div></div>${this.machineCoaches(banner.id)}</div>
      <div class="ie3-machine">${has ? `<div class="ds-top"><img id="globe" src="${this.cap('globe0')}" alt=""></div>
        <div class="ds-bottom" style="background-image:url(${this.cap('panel_bottom')})">
          <img class="goal" src="${this.cap('goal_slot')}" alt=""><div class="knobwrap"><img class="kbase" src="${this.cap('knob_base')}" alt="">
          <img id="knob" class="knob" src="${this.cap('knob00')}" alt=""></div>
          <div class="coins-row"><button class="coinbtn" data-pull="1" ${wallet < PULL_COST ? 'disabled' : ''}><img src="${this.cap('coin_rojo')}" alt=""><span>×1<br>${PULL_COST}</span></button>
          <button class="coinbtn" data-pull="10" ${wallet < MULTI_COST ? 'disabled' : ''}><img src="${this.cap('coin_oro')}" alt=""><span>×10<br>${MULTI_COST}</span></button>
          <button class="coinbtn c100" data-pull="100" ${wallet < HUNDRED_COST ? 'disabled' : ''}><img src="${this.cap('coin_oro')}" alt=""><span>×100<br>${HUNDRED_COST}</span></button></div>
        </div>` : `<div class="own-machine"><div class="om-dome">${Array.from({ length: 14 }, (_, i) => `<i style="--x:${(i * 37) % 80 + 6}%;--y:${(i * 53) % 60 + 25}%;--c:${['#ff4f5a', '#4fb3ff', '#ffe24a', '#5cdc6a', '#b36bff', '#ff9a3a'][i % 6]};--d:${(i % 5) * 0.3}s"></i>`).join('')}</div>
          <div class="om-body"><div class="om-knob" id="ownknob"><b></b></div><div class="om-slot"></div></div>
          <div class="coins-row"><button class="btn" data-pull="1" ${wallet < PULL_COST ? 'disabled' : ''}>×1 · ${PULL_COST} ${unit}</button>
          <button class="btn" data-pull="10" ${wallet < MULTI_COST ? 'disabled' : ''}>×10 · ${MULTI_COST} ${unit}</button>
          <button class="btn c100" data-pull="100" ${wallet < HUNDRED_COST ? 'disabled' : ''}>×100 · ${HUNDRED_COST} ${unit}</button></div></div>`}</div>
      <div class="gacha-info">
        <div class="panel gi gi-wallet"><h3>${tr('{x1}Tus {unit}', { x1: uiIcon('capsule'), unit })}</h3><div class="gi-big"><span class="tokens${ev ? ' ev-tok' : ''}">${wallet}</span></div>
          <div class="note">${tr('{x1} <b>{PULL_COST}</b> {x2} <b>{MULTI_COST}</b> {x3} <b>{HUNDRED_COST}</b> (diez ×10 de golpe, un Épico o mejor asegurado en cada diez). {x4}{x5}', { x1: tr('×1 cuesta'), PULL_COST, x2: tr('· ×10 cuesta'), MULTI_COST, x3: tr('(con un Épico o mejor asegurado) · ×100 cuesta'), HUNDRED_COST, x4: wallet < PULL_COST ? `Te faltan ${PULL_COST - wallet}.` : tr('Te llega para {x1} tirada(s).', { x1: Math.floor(wallet / PULL_COST) }), x5: ev ? tr(' Las fichas de evento se ganan jugando en Rango S o X.') : '' })}</div></div>
        <div class="panel gi"><h3>${tr('{x1}Cómo conseguir fichas', { x1: uiIcon('gift') })}</h3><ul class="gi-list"><li>${tr('Jugar partidas (más si ganas)')}</li><li>${tr('Misiones diarias, semanales y logros')}</li><li>${tr('Altares y fichas en el campo')}</li><li>${tr('Primera victoria en cada arena y rango')}</li></ul></div>
        <details class="panel gi gi-rules"><summary><h3>${tr('{x1}Nuevo, duplicado y ascensión', { x1: uiIcon('help') })}</h3></summary><ul class="gi-list"><li><b class="newtag">${tr('NUEVO')}</b>${tr(': se desbloquea para siempre y ya puede ir en Mi Equipo.')}</li>
          <li><b>${tr('Duplicado')}</b>${tr(': sirve para ascender al futbolista; si ya no puede ascender más, se convierte en monedas.')}</li><li><b>${tr('Estrellas')}</b> ${tr('(hasta {MAX_STARS}): se compran con monedas en su ficha (10.000, 20.000… 50.000). Cada una da +{x1}% daño, +{x2}% vida y +5 al límite de la estadística que elijas. Los HÉROES y Campeones tienen 3 estrellas extra (100.000, 110.000 y 120.000).', { MAX_STARS, x1: Math.round((sb.damage - 1) * 100), x2: Math.round((sb.hp - 1) * 100) })}</li>
          <li>${tr('Los duplicados también pagan la <b>ascensión</b> de cualquier futbolista (Fix 1.53): cada ascensión sube una rareza y cuesta según la rareza desde la que sube (Común {ascenso}, Raro {ascenso2}, Épico {ascenso3}, Legendario {ascenso4}). Al llegar a Mítico, el HÉROE cuesta según la rareza con la que nació: Común {heroe}, Raro {heroe2}, Épico {heroe3}, Legendario {heroe4}, Mítico {heroe5} y Leyenda {heroe6}. Después, cada HÉROE gana hasta {HERO_STARS_MAX} estrellas de héroe (Mítico {estrella} duplicados cada una).', { ascenso: ASC_COSTS.comun.ascenso, ascenso2: ASC_COSTS.raro.ascenso, ascenso3: ASC_COSTS.epico.ascenso, ascenso4: ASC_COSTS.legendario.ascenso, heroe: ASC_COSTS.comun.heroe, heroe2: ASC_COSTS.raro.heroe, heroe3: ASC_COSTS.epico.heroe, heroe4: ASC_COSTS.legendario.heroe, heroe5: ASC_COSTS.mitico.heroe, heroe6: ASC_COSTS.leyenda.heroe, HERO_STARS_MAX, estrella: ASC_COSTS.mitico.estrella })}</li>
          <li>${tr('Con {MAX_STARS} estrellas y HÉROE, cada copia da monedas (de {comun} a {leyenda} según la rareza).', { MAX_STARS, comun: DUPLICATE_REFUND_BY.comun, leyenda: DUPLICATE_REFUND_BY.leyenda })}</li></ul></details>
        <div class="panel gi gi-odds"><h3>${tr('{x1}Probabilidades', { x1: uiIcon('target') })}</h3><div class="odds">${odds}</div>${empty.length ? `<div class="note">${tr('{x1}: sin futbolistas por ahora; su probabilidad pasa a la rareza inferior.', { x1: esc(empty.join(', ')) })}</div>` : ''}</div>
      </div>
      <div class="panel gi-hist"><h3>${tr('{x1}Últimas tiradas', { x1: uiIcon('clock') })}</h3><div class="hist-row">${hist || `<span class="note">${tr('Aún no has tirado.')}</span>`}</div>
        <div class="note">${tr('Fichas = máquina de cápsulas · Monedas = mejoras y tiendas. Gráficos de la máquina: Inazuma Eleven 3 (hoja de The Spriters Resource, ripeada por Avegaille), recurso local.')}</div></div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    document.getElementById('pnevent')?.addEventListener('click', () => { if (!this.pulling) this.pennantEvent(); });
    // 1.88: the tab row keeps its scroll when the machine changes, and the chosen one stays in sight
    const row = this.root.querySelector<HTMLElement>('.banner-tabs');
    if (row) {
      row.scrollLeft = this.tabScroll;
      const on = row.querySelector<HTMLElement>('.banner-tab.on');
      if (on && (on.offsetLeft < row.scrollLeft || on.offsetLeft + on.offsetWidth > row.scrollLeft + row.clientWidth)) row.scrollLeft = on.offsetLeft - 8;
      row.addEventListener('scroll', () => { this.tabScroll = row.scrollLeft; }, { passive: true });
      this.tabScroll = row.scrollLeft;
    }
    const pick = (b: BannerId) => { if (this.pullBusy()) return; this.pulling = false; this.gachaBanner = b; this.gacha(); };
    this.bindWhere(isOpen, (b, team) => {
      if (this.pullBusy()) return;
      if (team) this.gachaTeam = team;
      this.whereQ = '';
      pick(b);
      this.root.querySelector('.banner-head, .bnh-step')?.scrollIntoView({ block: 'start' });
    });
    this.onTap('#rgcode', () => { if (!this.pullBusy()) this.codesModal(ROGUE_CODE.code, () => this.gacha()); });
    this.onTap('#thanksev', () => pick('evento'));
    this.onTap('#blev', () => pick('bluelock'));
    this.onTap('#sdev', () => pick('sendokai'));
    this.onTap('#gtev', () => pick('gta'));
    this.onTap('#cmev', () => pick('comunidad'));
    this.onTap('#vrsoon, [data-vrsoon]', () => this.vrTeaserPoster()); // 2.6: only the poster: they can't be pulled
    this.onTap('[data-banner]', (el) => pick(el.dataset.banner as BannerId));
    document.getElementById('gteam')?.addEventListener('change', (e) => { this.gachaTeam = (e.target as HTMLSelectElement).value; this.gacha(); });
    this.on('[data-pull]', 'click', async (_e, el) => {
      if (this.pullBusy()) return; // one transaction at a time: a double click can never charge twice
      this.pulling = true;
      this.pullAt = performance.now();
      const b = BANNERS[this.gachaBanner];
      const bpool = bannerPool(this.m.roster, b.id, this.gachaTeam);
      const bp = bannerPrice(bpool, b.id);
      const claimsBefore = new Set(this.teamClaimList().map((c) => `${c.team}|${c.kind}`));
      const free = !!el.dataset.free && b.id === 'vr' && vrMultisLeft(this.save) > 0; // 3.42: a free ×10 of Victory Road
      if (el.dataset.free && !free) { this.pulling = false; return; }
      const res = pull(bpool, this.save, free ? 10 : Number(el.dataset.pull) as 1 | 10 | 100, Math.random, { cost: bp.cost, multiCost: free ? 0 : bp.multiCost, odds: rarityOdds(bpool, b.id, featuredMachine(serverNow()) === b.id), currency: b.id === 'evento' || b.id === 'bluelock' || b.id === 'sendokai' || b.id === 'gta' ? 'eventTokens' : 'tokens' });
      if (!res) { this.pulling = false; return; }
      if (free) spendVrMulti(this.save);
      recordHistory(this.save, res);
      addCounter(this.save, 'news', res.filter((x) => x.isNew).length);
      const coachGot = this.rollCoach(b.id, res.length) ?? this.rewardCoach(); // pre-2.0; 2.9: Tampo for the five
      this.persist();
      this.root.querySelectorAll<HTMLButtonElement>('[data-pull], [data-back]').forEach((b) => (b.disabled = true));
      try {
        const shown = res.map((x) => disguise(x.player.rarity));
        await this.turnKnob(el, bestOf(shown));
        await this.capsuleShow(res, res.length > 1 ? `Fichaje ×${res.length}` : 'Fichaje', shown);
      } finally {
        this.pulling = false;
      }
      this.gachaSummary(res);
      if (coachGot) window.setTimeout(() => this.coachReveal(coachGot), 350);
      // v1.4: a pull that completes a team reward (crest, kit, captain) says which team, right away
      const fresh = this.teamClaimList().filter((c) => !claimsBefore.has(`${c.team}|${c.kind}`));
      if (fresh.length) window.setTimeout(() => this.claimNotice(fresh, tr('¡Nueva recompensa de equipo!')), 300);
      this.claimsAnnounced = this.collectionClaims(); // already told: the menu does not repeat it
    });
    if (has) this.animateGlobe();
  }

  /** the «¿Dónde sale?» finder on top of the machines (systems/whereToGet.ts): each match with its machines, tap to open one */
  private bindWhere(isOpen: (b: BannerId) => boolean, go: (b: BannerId, team?: string) => void) {
    const input = document.getElementById('whq') as HTMLInputElement | null, list = document.getElementById('whlist');
    if (!input || !list) return;
    let find: ReturnType<typeof whereFinder> | null = null;
    const draw = () => {
      this.whereQ = input.value;
      if (input.value.trim().length < 2) { list.innerHTML = ''; return; }
      find ??= whereFinder(this.m.roster, this.m.mainTeams ?? [], isOpen, +serverNow());
      const hits = searchPlayers(this.m.roster, input.value, 8);
      list.innerHTML = hits.map((p) => {
        const w = find!(p);
        const ms = w.machines.map((x) => {
          const v = { x1: (+x.odds.toFixed(3)).toLocaleString(locale()), x2: x.cost };
          const event = EVENT_PAID.includes(x.banner);
          return `<button class="wh-m" data-wh="${x.banner}" data-wht="${esc(x.team ?? '')}" style="--bc:${BANNERS[x.banner].color}"><b>${esc(BANNERS[x.banner].label)}${x.team ? `: ${esc(teamLabel(x.team))}` : ''}${x.hot ? ' ★' : ''}</b><small>${event ? tr('{x1}% por tirada · {x2} fichas de evento', v) : tr('{x1}% por tirada · {x2} fichas', v)}</small></button>`;
        }).join('');
        const more = [
          w.pass ? tr('Sale en el pase de temporada.') : '',
          w.road ? tr('Es el premio de Road to Fútbol Frontier: completa Máxima 3 veces.') : '',
          w.altar ? tr('Se desbloquea en el Altar Alius.') : '',
          w.rogue ? tr('Su máquina se abre al terminar la historia de Inazuma Rogue.') : '',
          w.kings ? tr('Se consigue con el Regalo de Reyes.') : '',
          w.shop ? tr('Puede aparecer en la Tienda por {x1} monedas.', { x1: w.shop.toLocaleString(locale()) }) : '',
        ].filter(Boolean);
        if (!ms && !more.length) more.push(tr('Ahora mismo no se puede conseguir.'));
        if (w.past.length) more.push(tr('Salió en: {x1}.', { x1: w.past.map((b) => BANNERS[b].label).join(', ') }));
        return `<div class="wh-one" style="--rc:${RARITY_COLOR[p.rarity]}">${this.mug(p.id, 48)}<div class="wh-tx"><b>${esc(p.name)}<span class="rar ${p.rarity}">${RARITY_LABEL[p.rarity]}</span></b>${ms}${more.map((t) => `<span>${esc(t)}</span>`).join('')}</div></div>`;
      }).join('') || `<span class="note">${tr('Ningún futbolista se llama así.')}</span>`;
      this.onTap('[data-wh]', (el) => go(el.dataset.wh as BannerId, el.dataset.wht || undefined), list);
    };
    input.addEventListener('input', draw);
    draw();
  }

  /** ms between globe frames: idle shuffle, faster while the knob turns */
  private globeMs = 520;
  private animateGlobe() {
    let i = 0;
    const tick = () => {
      const g = document.getElementById('globe') as HTMLImageElement | null;
      if (!g) return;
      g.src = this.cap(`globe${i++ % 3}`);
      setTimeout(tick, this.globeMs);
    };
    tick();
  }

  /** `from`: the coin button pressed; `glow`: the best colour in sight, which lights the machine from inside */
  private async turnKnob(from: HTMLElement, glow: Rarity) {
    const box = document.querySelector<HTMLElement>('.ie3-machine'), still = isStill(this.save.settings);
    box?.style.setProperty('--gc', gachaPalette(glow)[0]);
    this.root.querySelector('.gacha-screen')?.classList.add('gx-pulling');
    const own = document.getElementById('ownknob');
    if (own) { // web build machine: one smooth eased turn
      sfx('whoosh');
      own.classList.add('turn');
      document.querySelector('.own-machine')?.classList.add('shake');
      await wait(650);
      document.querySelector('.own-machine')?.classList.remove('shake');
      return;
    }
    const k = document.getElementById('knob') as HTMLImageElement | null;
    if (!k) return;
    // one clockwise turn like a real crank: it starts heavy, runs, and brakes; a ratchet click every quarter turn
    const TURN_MS = 950;
    const coin = from.querySelector('img'), slot = document.querySelector('.knobwrap .kbase');
    if (coin && slot && !still) { // the coin jumps from its button into the crank
      const a = coin.getBoundingClientRect(), b = slot.getBoundingClientRect(), fly = document.createElement('img');
      fly.src = coin.src; fly.className = 'gx-coin';
      fly.style.cssText = `left:${a.x}px;top:${a.y}px;width:${a.width}px;height:${a.height}px`;
      document.body.appendChild(fly);
      const dx = b.x + b.width / 2 - a.x - a.width / 2, dy = b.y + b.height * 0.35 - a.y - a.height / 2;
      const jump = fly.animate([{ transform: 'none' }, { transform: `translate(${dx * 0.5}px,${Math.min(dy, 0) - 60}px) scale(1.5) rotateY(360deg)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) scale(.4) rotateY(720deg)` }], { duration: 340, easing: 'ease-in' });
      jump.onfinish = () => fly.remove();
      window.setTimeout(() => fly.remove(), 600);
      await wait(320);
    }
    gachaSfx('coin');
    if (!still) box?.classList.add('gx-rumble');
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    const timeAt = (p: number) => { let lo = 0, hi = 1; for (let n = 0; n < 20; n++) { const m = (lo + hi) / 2; if (ease(m) < p) lo = m; else hi = m; } return lo * TURN_MS; };
    const show = (f: number) => { k.src = this.cap(`knob${String(f).padStart(2, '0')}`); };
    this.globeMs = 110;
    let prev = 0;
    for (let f = 1; f <= 24; f++) {
      const at = timeAt(f / 24);
      await wait(at - prev);
      prev = at;
      show(f % 24);
      if (f % 3 === 0) gachaSfx('ratchet', f / 3);
      box?.style.setProperty('--gp', String(f / 24)); // the light inside grows with the turn
    }
    // the spring of the crank pushes it a hair past and back
    show(1); await wait(70); show(0);
    this.globeMs = 520;
    box?.classList.remove('gx-rumble');
    if (still) { sfx('kick'); await wait(200); return; }
    // the ball drops out of the slot, bounces and jumps at the screen
    box?.classList.add('shake');
    sfx('kick');
    const goal = document.querySelector('.ds-bottom .goal')?.getBoundingClientRect(), art = this.capsuleArt();
    if (goal?.width) {
      const ball = document.createElement('img'), w = goal.width * 0.62, x = goal.x + goal.width / 2 - w / 2, y = goal.y + goal.height * 0.42;
      ball.src = art.src(art.color(glow), 'spin0'); ball.className = 'gx-ball';
      ball.style.cssText = `left:${x}px;top:${y}px;width:${w}px;--gc:${gachaPalette(glow)[0]}`;
      document.body.appendChild(ball);
      const cx = window.innerWidth / 2 - x - w / 2, cy = window.innerHeight / 2 - y - w / 2, big = Math.max(window.innerWidth, window.innerHeight) / w * 1.6;
      const out = ball.animate([
        { transform: 'translateY(-60%) scale(.5)', opacity: 0 }, { transform: 'translateY(35%) scale(1.1,.85)', opacity: 1, offset: 0.2, easing: 'ease-out' },
        { transform: 'translateY(-55%) rotate(120deg)', offset: 0.38, easing: 'ease-in' }, { transform: 'translateY(35%) scale(1.15,.8) rotate(200deg)', offset: 0.54, easing: 'ease-in' },
        { transform: `translate(${cx}px,${cy}px) scale(${big}) rotate(420deg)`, opacity: 1 }], { duration: 760, fill: 'forwards' });
      window.setTimeout(() => gachaSfx('land', 1), 150);
      window.setTimeout(() => gachaSfx('land', 3), 410);
      await Promise.race([out.finished.catch(() => undefined), wait(900)]);
      window.setTimeout(() => ball.remove(), 40); // the show is already behind it
    } else await wait(380);
    box?.classList.remove('shake');
  }
  private capsuleArt(): CapsuleArt { return { src: (c, piece) => this.cap(`cap_${c}_${piece}`), color: (r) => this.capColor(r) }; }

  /** Capsule falls (spin frames), wobbles, opens (open + halves) and reveals the card. Used by gacha and onboarding. */
  private async capsuleShow(results: PullResult[], title: string, shown: Rarity[] = results.map((r) => disguise(r.player.rarity))) {
    let skip = false;
    this.revealSpeed = 1;
    // a ×10 or ×100 opens with all its capsules falling
    if (results.length >= 10 && this.m.capsule && await capsuleRain(this.root, this.save.settings, this.capsuleArt(), shown, title, tr('Saltar todo'), this.revealSpeed)) return this.skippedSummary(results, title);
    if (results.length > 10) { // 2.01: a ×100 only plays its Legendario-or-better capsules, then shows everything at once
      const best = results.filter((r) => RARITY_ORDER.indexOf(r.player.rarity) >= RARITY_ORDER.indexOf('legendario'));
      const seen = best.map((r) => shown[results.indexOf(r)]);
      for (let i = 0; i < best.length && !skip; i++) skip = await this.revealOne(best[i], true, `${title} · lo mejor ${i + 1}/${best.length}`, seen[i], { all: best, shown: seen, i });
      await this.skippedSummary(results, title);
      return;
    }
    for (let i = 0; i < results.length && !skip; i++) skip = await this.revealOne(results[i], results.length > 1, `${title} ${results.length > 1 ? `${i + 1}/${results.length}` : ''}`, shown[i], results.length > 1 ? { all: results, shown, i } : undefined);
    if (skip || results.length >= 10) await this.skippedSummary(results, title); // a ×10 always ends with everything it gave
  }
  /** 2.01: the same player pulled several times in a big pull is one card with ×n (the new copy first) */
  private groupPulls(results: PullResult[]) {
    const by = new Map<number, { r: PullResult; n: number }>();
    for (const r of results) {
      const g = by.get(r.player.id);
      if (!g) by.set(r.player.id, { r, n: 1 });
      else { g.n++; if (r.isNew) g.r = r; }
    }
    return [...by.values()];
  }

  /** Fix 1.31: after «Saltar todo», everything the pull gave at once (best first), closed with a click or Space/Enter/Esc. */
  private skippedSummary(results: PullResult[], title: string): Promise<void> {
    return new Promise((resolve) => {
      const rank = (r: PullResult) => RARITY_ORDER.indexOf(r.player.rarity) * 2 + (r.isNew ? 1 : 0);
      const groups = results.length > 10 ? this.groupPulls(results) : results.map((r) => ({ r, n: 1 }));
      const sorted = groups.sort((a, b) => rank(b.r) - rank(a.r));
      const badge = (r: PullResult) => r.isNew ? tr('NUEVO') : r.refund ? `+${r.refund} ◉` : r.starReady ? `★${r.starReady} lista` : r.toStar ? `${r.toStar[0]}/${r.toStar[1]} ★` : r.forAscension ? '+1 ascenso' : `★${r.stars}`;
      const main = new Set(this.m.mainTeams ?? []);
      const teamOf = (r: PullResult) => teamLabel(r.player.teams.find((t) => main.has(t)) ?? r.player.teams[0] ?? '') || 'Fichatrón';
      const what = (r: PullResult) => r.isNew ? `<em class="ps-new">${tr('¡NUEVO!')}</em>` : r.refund ? `<em>${tr('Duplicado · +{refund} monedas', { refund: r.refund })}</em>` : r.starReady ? `<em class="ps-star">${tr('¡Estrella {starReady} lista! Súbela en su ficha', { starReady: r.starReady })}</em>` : nextStep(this.save, r.player) && sparesOf(this.save, r.player.id) >= nextStep(this.save, r.player)!.cost ? `<em class="ps-asc">${tr('Duplicado · ¡ya puede ascender!')}</em>` : r.toStar ? `<em>${tr('Duplicado · {x1}/{x2} hacia ★', { x1: r.toStar[0], x2: r.toStar[1] })}</em>` : '<em>Duplicado</em>';
      const dupTeams = new Map<string, number>();
      for (const r of results) if (!r.isNew) dupTeams.set(teamOf(r), (dupTeams.get(teamOf(r)) ?? 0) + 1);
      const news = results.filter((r) => r.isNew).length;
      const ov = document.createElement('div');
      ov.className = `reveal pull-summary gx${isStill(this.save.settings) ? ' gx-still' : ''}`;
      ov.innerHTML = `<div class="gx-bg"></div><div class="pull-summary-box"><h3>${tr('{title} · todo lo que has fichado', { title: esc(title) })}</h3>
        <div class="note">${[news ? `${news} ${news === 1 ? 'fichaje nuevo' : 'fichajes nuevos'}` : '', results.length - news ? `${results.length - news} ${results.length - news === 1 ? 'duplicado' : 'duplicados'}` : ''].filter(Boolean).join(' · ')}</div>
        ${dupTeams.size ? `<div class="ps-teams">${tr('Duplicados por equipo: {x1}', { x1: [...dupTeams].map(([t, n]) => `<span>${esc(t)} ×${n}</span>`).join('') })}</div>` : ''}
        <div class="grid">${sorted.map(({ r, n }, k) => `<div class="ps-item r-${r.player.rarity}${r.isNew ? ' is-new' : ''}" style="--i:${Math.min(k, 24)}">${this.pcard(r.player, { badge: badge(r) })}${n > 1 ? `<i class="ps-n">×${n}</i>` : ''}<div class="ps-cap"><b>${esc(teamOf(r))}</b>${what(r)}</div></div>`).join('')}</div>
        <button class="btn big">${tr('Aceptar')}</button></div>`;
      const top = bestOf(results.map((r) => r.player.rarity)), pal = gachaPalette(top);
      ov.style.setProperty('--gc', pal[0]);
      this.root.appendChild(ov);
      mountPreviews();
      const fx = new GachaFx(ov, this.save.settings);
      fx.embers(pal, 14);
      if (['legendario', 'mitico', 'leyenda'].includes(top)) fx.confetti(pal, 110);
      sfx('reveal');
      for (let k = 0; k < Math.min(sorted.length, 10); k++) window.setTimeout(() => { if (ov.isConnected) gachaSfx('deal', 9 - k); }, 120 + k * 55);
      const shownAt = performance.now();
      const close = () => { window.removeEventListener('keydown', keys, true); ov.remove(); resolve(); };
      const keys = (e: KeyboardEvent) => {
        if (e.repeat || performance.now() - shownAt < 200) return;
        if (!['Space', 'Enter', 'NumpadEnter', 'Escape'].includes(e.code)) return;
        e.preventDefault(); e.stopPropagation(); close();
      };
      window.addEventListener('keydown', keys, true);
      ov.querySelector('.btn')!.addEventListener('click', close);
    });
  }

  /** Fix 1.22: ×2 in multi pulls, remembered while the pull lasts */
  private revealSpeed = 1;

  private revealOne(r: PullResult, multi: boolean, title: string, shown: Rarity = r.player.rarity, row?: { all: PullResult[]; shown: Rarity[]; i: number }): Promise<boolean> {
    return new Promise((resolve) => {
      const p = r.player;
      const special = p.rarity === 'legendario' || p.rarity === 'mitico' || p.rarity === 'leyenda';
      const S = this.save.settings, still = isStill(S), pal = gachaPalette(p.rarity);
      let look: Rarity = shown; // the rarity the ball shows right now: it climbs to its own while it charges
      const ov = document.createElement('div');
      ov.className = `reveal${p.rarity === 'legendario' ? ' legend' : ''}${p.rarity === 'mitico' ? ' myth' : ''}${p.rarity === 'leyenda' ? ' myth leyenda' : ''}`;
      const tier = p.rarity === 'leyenda' ? 3 : p.rarity === 'mitico' ? 2 : special ? 1 : 0;
      ov.classList.add('gx', `gx-${p.rarity}`);
      if (still) ov.classList.add('gx-still');
      if (!S.flashes) ov.classList.add('gx-noflash');
      ov.style.setProperty('--rc', `${RARITY_COLOR[p.rarity]}55`);
      ov.style.setProperty('--gc', gachaPalette(look)[0]);
      const has = !!this.m.capsule;
      const art = this.capsuleArt();
      const strip = row && has ? `<div class="gx-strip">${row.all.map((x, k) => (k < row.i ? `<span class="got r-${x.player.rarity}" style="--gc:${gachaPalette(x.player.rarity)[0]}">${this.mug(x.player.id, 32)}</span>`
        : `<span class="c-${row.shown[k]}${k === row.i ? ' now' : ''}" style="--gc:${gachaPalette(row.shown[k])[0]}"><img src="${art.src(art.color(row.shown[k]), 'spin0')}" alt=""></span>`)).join('')}</div>` : '';
      ov.innerHTML = `<div class="gx-bg"></div><div class="rays"></div><div class="reveal-title">${esc(title)}</div>${strip}
        ${has ? '<img class="cap-sprite" id="capimg" alt="">' : `<div class="capsule" style="--c:${RARITY_COLOR[p.rarity]}"><div class="top"></div><div class="bot"></div></div>`}
        <div class="flash"></div><button class="btn small blue skip">${multi ? tr('Saltar todo') : 'Saltar'}</button>${multi ? `<button class="btn small speed${this.revealSpeed > 1 ? ' on' : ''}">×2</button>` : ''}`;
      this.root.appendChild(ov);
      const fx = new GachaFx(ov, S);
      fx.rate = this.revealSpeed;
      let done = false;
      const finish = (skipAll: boolean) => { if (done) return; done = true; window.removeEventListener('keydown', keys, true); ov.remove(); resolve(skipAll); };
      let skipAnim = false;
      // Fix 1.23: Space (or Enter) skips the animation and, on the card, accepts it; Esc skips the whole ×10
      const shownAt = performance.now();
      const keys = (e: KeyboardEvent) => {
        if (e.repeat || performance.now() - shownAt < 120) return; // a press held from the previous card doesn't count
        if (e.code === 'Escape' && multi) { e.preventDefault(); e.stopPropagation(); finish(true); return; }
        if (e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'NumpadEnter') return;
        e.preventDefault(); e.stopPropagation();
        const accept = ov.querySelector<HTMLElement>('.reveal-card .btn');
        if (accept) accept.click(); else skipAnim = true;
      };
      window.addEventListener('keydown', keys, true);
      ov.querySelector('.skip')?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (multi) finish(true);
        else skipAnim = true; // single pull: jump to the card, the result is still shown
      });
      const img = ov.querySelector('#capimg') as HTMLImageElement | null;
      // frames differ in size: draw each at 3x its real pixels instead of stretching them to one box
      const frame = (name: string) => {
        const k = `cap_${this.capColor(look)}_${name}`;
        const piece = this.m.capsule?.pieces[k];
        if (!img || !piece) return;
        img.src = this.cap(k);
        img.style.width = `${piece.w * 3}px`;
        img.style.height = `${piece.h * 3}px`;
      };
      ov.querySelector('.speed')?.addEventListener('click', (e) => { e.stopPropagation(); this.revealSpeed = this.revealSpeed > 1 ? 1 : 2; fx.rate = this.revealSpeed; (e.currentTarget as HTMLElement).classList.toggle('on', this.revealSpeed > 1); });
      const pause = async (ms: number) => { for (const from = performance.now(); !skipAnim;) { const left = ms / this.revealSpeed - (performance.now() - from); if (left <= 0) break; await wait(Math.min(30, Math.max(1, left))); } };
      const jolt = (hard = false) => { // a knock on the whole scene, within the player's shake setting
        if (S.shake <= 0 || still) return;
        ov.classList.remove('gx-jolt', 'gx-jolt2'); void ov.offsetWidth; ov.classList.add(hard ? 'gx-jolt2' : 'gx-jolt');
      };
      /** the ball falls out of the machine, bounces, and charges: a disguised one climbs a rarity with each charge */
      const fall = async () => {
        if (!img) return;
        frame('spin0');
        img.classList.add('gx-drop');
        gachaSfx('land', 0);
        for (let k = 0; k < 10 && !skipAnim; k++) { frame(`spin${k % 6}`); await wait(26 / this.revealSpeed); }
        if (skipAnim) return;
        frame('spin0');
        const [x, y] = fx.at(img);
        fx.dust([x, y + 0.08], gachaPalette(look)[0]); fx.ring([x, y + 0.06], gachaPalette(look)[0], 46, 0.3, 2);
        sfx('kick');
        await pause(230); // the second, smaller bounce
        img.classList.remove('gx-drop');
        const ups = climb(look, p.rarity);
        // one that shows its colour from the start still charges once from Épico up, so the opening has its beat
        const beats = ups.length ? ups : p.rarity === 'epico' || special ? [p.rarity] : [];
        for (let b = 0; b < beats.length && !skipAnim; b++) {
          const at = fx.at(img), next = gachaPalette(beats[b]);
          img.classList.add('gx-charge');
          fx.implode(at, next); gachaSfx('charge', b);
          await pause(250 + b * 45);
          img.classList.remove('gx-charge');
          if (skipAnim) break;
          look = beats[b];
          frame('spin0');
          ov.style.setProperty('--gc', next[0]);
          img.classList.toggle('gx-prism', look === 'leyenda');
          img.classList.remove('gx-up'); void img.offsetWidth; img.classList.add('gx-up');
          fx.ring(at, next[0], 80 + b * 26, 0.45, 5); fx.burst(at, next, 26 + b * 12, 0.6 + b * 0.12);
          if (look === 'mitico' || look === 'leyenda') fx.lightning(at, next[0]);
          jolt(b > 1); gachaSfx('upgrade', b);
          await pause(230 + b * 30);
        }
        look = p.rarity;
        img.classList.remove('gx-up'); // or the rainbow of a Leyenda would not come back
        ov.style.setProperty('--gc', pal[0]);
        img.classList.toggle('gx-prism', look === 'leyenda');
        frame('spin0');
      };
      /** a sheet of light in the rarity's colour crosses the screen; the scene changes behind it */
      const wipe = async () => {
        if (still || skipAnim) return;
        const w = document.createElement('div'); w.className = 'gx-wipe';
        ov.appendChild(w);
        sfx('whoosh');
        window.setTimeout(() => w.remove(), 700);
        await pause(210);
      };
      /**
       * Fix 1.22: Legendario, Mítico and Leyenda get a scene instead of the plain capsule. The real minisprite of the
       * footballer, hidden as a silhouette, walks in, stops, gets a ball and kicks it into the capsule, which breaks open;
       * then the bodyshot and the card. Same story for the three, a different staging for each: gold and an elegant
       * flash for Legendario; energy around the player, tension and a prismatic burst for Mítico; a spotlight, a crown,
       * a dramatic pause and a shattering capsule for Leyenda. The reward was already saved before any of this.
       */
      const cine = async () => {
        ov.classList.add('cine', `cine-${p.rarity}`);
        const stage = document.createElement('div');
        stage.className = 'cr-stage';
        stage.innerHTML = `<div class="cr-bg"></div><div class="cr-floor"></div>${p.rarity === 'leyenda' ? '<div class="cr-spot"></div><div class="cr-crown">♛</div>' : ''}
          <div class="cr-runner"><div class="cr-aura"></div>${charCanvas(p.id, 4, 10, 'cr-sil')}</div>${['', ' ghost g1', ' ghost g2', ' ghost g3'].map((g) => `<div class="cr-ball${g}"><i style="background-image:url(${footballUrl()})"></i></div>`).join('')}<div class="cr-hand">✋</div>
          <div class="cr-burst"></div><div class="cr-flash"></div><div class="cr-mug"><div class="cr-halo"></div>${this.mug(p.id, 128)}</div><i class="gx-bar top"></i><i class="gx-bar bot"></i>`;
        // the footballer's own technique: a goalkeeper stops the ball, a shooter kicks it, a dribbler or defender charges
        const actives = p.techniques.filter((t) => t.type !== 'talento');
        const best = (type: string) => actives.filter((t) => t.type === type).sort((x, y) => y.power - x.power)[0];
        const shot = actives.find((t) => t.name === SIGNATURE[p.name]) ?? (p.position === 'GK' ? best('parada') : best('tiro')) ?? actives[0];
        const act = shot?.type === 'parada' ? 'parada' : shot?.type === 'regate' || shot?.type === 'defensa' ? 'carga' : 'tiro';
        const ec = ELEMENT_COLOR[String(shot?.element ?? p.element)] ?? RARITY_COLOR[p.rarity];
        stage.style.setProperty('--ec', ec);
        if (shot) stage.insertAdjacentHTML('beforeend', `<div class="cr-cutin"><div class="ci-band"><span class="ci-mug">${this.mug(p.id, 64)}</span><span class="ci-text"><b>¡${esc(shot.name.toUpperCase())}!</b><small>${esc(p.name)}</small></span></div></div>`);
        ov.insertBefore(stage, ov.firstChild);
        mountPreviews();
        const runner = stage.querySelector('.cr-runner') as HTMLElement, sprite = stage.querySelector('canvas.char') as HTMLCanvasElement;
        const balls = [...stage.querySelectorAll('.cr-ball')] as HTMLElement[];
        const ball = balls[0];
        if (img) { img.classList.add('cr-cap'); img.style.setProperty('--glow', RARITY_COLOR[p.rarity]); frame('spin0'); }
        fx.embers(pal, p.rarity === 'leyenda' ? 34 : 22);
        const T = { legendario: { walk: 1100, pose: 350, hold: 0 }, mitico: { walk: 1200, pose: 650, hold: 0 }, leyenda: { walk: 1500, pose: 500, hold: 1000 } }[p.rarity as 'legendario']!;
        if (p.rarity === 'leyenda') { sfx('whoosh'); await pause(700); } // the spotlight and the crown come first
        runner.style.transition = `transform ${T.walk / this.revealSpeed}ms linear`;
        await wait(20);
        runner.classList.add('walk');
        for (let s = 0; s < T.walk && !skipAnim; s += 300) { sfx('click'); await pause(300); }
        sprite.dataset.anim = '2'; // standing, facing the capsule
        stage.classList.add('pose');
        if (p.rarity === 'mitico') { for (let b = 0; b < 3 && !skipAnim; b++) { sfx('click'); await pause(T.pose / 3); } } else await pause(T.pose);
        if (T.hold) { stage.classList.add('hold'); await pause(T.hold); stage.classList.remove('hold'); } // the dramatic pause of Leyenda
        if (act !== 'parada') { ball.classList.add('in'); await pause(220); }
        // the name of the technique crosses the screen, as when a supertechnique is used in a match
        if (shot) { stage.classList.add('cutin'); sfx('whoosh'); fx.lines([0.5, 0.52], ec, 0.7); await pause(p.rarity === 'leyenda' ? 950 : 800); stage.classList.remove('cutin'); stage.classList.add('cutout'); }
        if (act === 'parada') {
          // the capsule fires the ball at the goalkeeper, who stops it with the technique's hand; the stop breaks it open
          sfx('kick');
          for (const b of balls) b.classList.add('save');
          await pause(420);
          for (const b of balls) b.classList.add('caught');
          stage.classList.add('catch'); sfx('hit');
          await pause(520);
        } else if (act === 'carga') {
          sprite.dataset.anim = '10'; // a burst run with the ball at the feet, straight into the capsule
          sfx('sweep');
          runner.style.transition = 'transform .34s cubic-bezier(.5,0,.9,.6)';
          runner.classList.add('dash'); for (const b of balls) b.classList.add('dash');
          await pause(340);
        } else {
          sprite.dataset.anim = '18'; // the kick
          sfx('kick');
          await pause(160);
          for (const b of balls) b.classList.add('shot');
          await pause(380);
        }
        // the capsule breaks open: a frozen frame of the blow, then everything flies
        sfx('boom'); gachaSfx('open', p.rarity === 'leyenda' ? 5 : p.rarity === 'mitico' ? 4 : 3); HAPTIC.legend();
        const hit = fx.at(img);
        if (S.flashes && !still && !skipAnim) { ov.classList.add('gx-freeze'); await pause(110); ov.classList.remove('gx-freeze'); }
        fx.ring(hit, '#ffffff', 90, 0.35, 8); fx.ring(hit, pal[0], 190, 0.6, 7); fx.ring(hit, pal[1], 280, 0.9, 4);
        fx.burst(hit, pal, p.rarity === 'leyenda' ? 220 : 150, 1.5); fx.lines(hit, pal[0], 0.55);
        if (p.rarity !== 'legendario') fx.lightning(hit, pal[0], 6);
        jolt(true);
        if (img) { frame('open'); await pause(110); for (const h of ['half0', 'half1', 'half2']) { frame(h); await pause(70); } img.classList.add('pop'); }
        stage.classList.add('open');
        sprite.classList.remove('cr-sil'); // the silhouette shows who it is
        sprite.dataset.anim = '12';
        ov.classList.remove('quake');
        await pause(160);
        const team = p.teams.find((t) => (this.m.mainTeams ?? []).includes(t)) ?? p.teams[0];
        await starEntrance(ov, { rarity: p.rarity as StarRarity, name: p.name, sub: [team ? teamLabel(team) : '', POS_LABEL[p.position] ?? p.position].filter(Boolean).join(' · '), pal,
          mug: (size) => this.mug(p.id, size), fx, pause, jolt, skipped: () => skipAnim || done, rate: this.revealSpeed });
        stage.classList.add('to-card'); // ...then it hands over to the card, crossfading (no cut)
      };
      const seq = async () => {
        await fall();
        if (special) { await wipe(); await cine(); }
        else if (img) {
          const at = fx.at(img), n = LEVEL[p.rarity] ?? 2;
          if (p.rarity === 'raro') ov.classList.add('rare-flash');
          frame('open');
          gachaSfx('open', n);
          fx.ring(at, pal[0], 70 + n * 35, 0.45, 3 + n); fx.burst(at, pal, 34 + n * 30, 0.8 + n * 0.2);
          if (n === 2) { fx.lines(at, pal[0], 0.35); fx.pillar([0.5, 0.5], pal[0]); jolt(); }
          await pause(90);
          // the two halves fly apart (the sheet's own frames) and the player comes out
          for (const h of ['half0', 'half1', 'half2']) { frame(h); await pause(60); }
          img.classList.add('pop');
        } else {
          await wait(900);
          ov.querySelector('.capsule')?.classList.add('open');
        }
        sfx(p.rarity === 'epico' ? 'legend' : (['reveal', 'legend', 'myth', 'leyenda'] as const)[tier]);
        if (special && this.save.settings.flashes) ov.querySelector('.flash')!.classList.add('go');
        fx.embers(pal, [6, 12, 20, 26, 32, 42][LEVEL[p.rarity] ?? 2]); // motes behind the card while it is on screen
        if (special) fx.confetti(pal, p.rarity === 'leyenda' ? 170 : 90);
        if (special) fx.pillar([0.5, 0.5], pal[0]);
        await wait(special ? 220 : 120);
        const card = document.createElement('div');
        card.className = 'reveal-card';
        card.innerHTML = `<div class="rarity-big t${tier}" style="color:${RARITY_COLOR[p.rarity]}">${RARITY_LABEL[p.rarity].toUpperCase()}</div>
          ${this.pcard(p, { anim: 12, big: true })}${duelOpen() && DUEL_PLAYERS.some((d) => d.id === p.id) ? `<div class="duel-tag"><img src="${duelArt('carta-reverso')}" alt=""><b>${tr('MODO DUELO')}</b></div>` : ''}<div class="${r.isNew ? 'newtag' : 'stars'}">${r.isNew ? tr('¡NUEVO FICHAJE!') : r.refund ? tr('Al máximo: +{refund} monedas', { refund: r.refund }) : r.starReady ? tr('¡Estrella {starReady} lista para subir!', { starReady: r.starReady }) : r.toStar ? tr('Duplicado · {x1}/{x2} para la siguiente ★', { x1: r.toStar[0], x2: r.toStar[1] }) : r.forAscension ? tr('Duplicado · +1 para ascender') : tr('Duplicado · {x1}', { x1: '★'.repeat(r.stars) })}</div>
          <button class="btn big">${multi ? tr('Siguiente ▶') : 'Aceptar'}</button>`;
        ov.appendChild(card);
        if (special) card.classList.add('from-scene');
        mountPreviews();
        const face = card.querySelector<HTMLElement>('.pcard');
        if (face) this.tiltCard(ov, face);
        ov.querySelector('.gx-strip .now')?.classList.add('hit');
        if (r.isNew) window.setTimeout(() => { // «¡nuevo fichaje!» comes down like a stamp
          if (!ov.isConnected) return;
          gachaSfx('stamp'); fx.dust(fx.at(card.querySelector('.newtag')), '#7dff9a', 20);
        }, (still ? 0 : 430) / this.revealSpeed);
        card.querySelector('.btn')!.addEventListener('click', () => finish(false));
      };
      // 1.88: a failing animation never leaves the pull hanging (the reward was already saved)
      seq().catch((e) => { console.error('reveal', e); finish(false); });
    });
  }

  /** the revealed card leans towards the mouse, like one held in the hand */
  private tiltCard(ov: HTMLElement, card: HTMLElement) {
    if (isStill(this.save.settings) || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    ov.addEventListener('pointermove', (e) => {
      const b = ov.getBoundingClientRect();
      card.style.setProperty('--ty', `${((e.clientX - b.x) / b.width - 0.5) * 22}deg`);
      card.style.setProperty('--tx', `${(0.5 - (e.clientY - b.y) / b.height) * 16}deg`);
    });
  }

  private gachaSummary(res: PullResult[]) {
    this.gacha();
    const panel = document.createElement('div');
    panel.className = 'panel';
    panel.style.marginTop = '14px';
    const groups = res.length > 10 ? this.groupPulls(res) : res.map((r) => ({ r, n: 1 })); // 2.01: ×100 grouped
    panel.innerHTML = `<h3>${tr('Resultado ({resLength})', { resLength: res.length })}</h3><div class="grid">${groups.map(({ r, n }) => this.pcard(r.player, {
      badge: `${r.isNew ? tr('NUEVO') : r.refund ? `+${r.refund}` : `★${r.stars}`}${n > 1 ? ` ×${n}` : ''}` })).join('')}</div>`;
    this.root.querySelector('.screen')!.appendChild(panel);
    mountPreviews();
  }

  // ------------------------------------------------------------- upgrades, options, profile
  perks(cat: PerkCategory = this.perkTab) {
    setMusicContext('menu');
    this.perkTab = cat;
    const levels = categoryLevels(this.save, cat);
    const next = MILESTONES.find((m) => levels < m);
    // v1.4: each category with its own colour and icon; cards with the level, now » next and the price on the button
    const CAT: Record<PerkCategory, [UiIconName, string]> = { Supervivencia: ['soundOn', '#5cdc6a'], Combate: ['fire', '#ff6a3a'], Progresión: ['perks', '#4fd8ff'], Economía: ['shop', '#ffd23f'], Equipo: ['team', '#c58bff'] };
    CAT.Supervivencia[0] = 'target';
    const [cic, cc] = CAT[cat];
    const top = MILESTONES[MILESTONES.length - 1];
    const cards = PERKS.filter((p) => p.category === cat).map((p, i) => {
      const lv = perkLevel(this.save, p.id);
      const cost = perkCost(p, lv);
      const max = lv >= p.max;
      const blocked = !!p.requires && !perkLevel(this.save, p.requires);
      const poor = !max && !blocked && this.save.coins < cost;
      return `<div class="pk-card${max ? ' max' : ''}${blocked ? ' blocked' : ''}${lv ? ' some' : ''}" style="--d:${i * 40}ms">
        <div class="pk-top"><span class="pk-ic">${uiIcon(cic)}</span><b>${esc(p.label)}</b><span class="pk-lv"><em>${lv}</em>/${p.max}</span></div>
        <div class="pk-desc">${esc(p.description)}</div>
        <div class="pk-val"><span class="now">${lv ? perkValue(p, lv) : '—'}</span>${max ? `<span class="maxed">${tr('MÁXIMO')}</span>` : `<i>›</i><span class="nx">${perkValue(p, lv + 1)}</span>`}</div>
        <div class="pk-pips">${Array.from({ length: p.max }, (_, k) => `<i class="${k < lv ? 'on' : ''}"></i>`).join('')}</div>
        <button class="pk-buy${poor ? ' poor' : ''}" data-perk="${p.id}" ${max || blocked || poor ? 'disabled' : ''}>${max ? '✔ COMPLETA' : blocked ? tr('🔒 Requiere la anterior') : `<span class="rw-chip c">${cost}</span>${poor ? tr('Te faltan monedas') : tr('MEJORAR')}`}</button></div>`;
    }).join('');
    this.show(`<div class="screen pk-screen" style="--cc:${cc}">${this.titlebar(tr('Mejoras permanentes'), 'Menú')}
      <div class="pk-tabs" id="cats">${PERK_CATEGORIES.map((c) => `<button data-c="${c}" class="pk-tab${c === cat ? ' on' : ''}" style="--cc:${CAT[c][1]}"><span class="m4-ic">${uiIcon(CAT[c][0])}</span><b>${tr(c)}</b><small>${tr('{categoryLevels} niveles', { categoryLevels: categoryLevels(this.save, c) })}</small></button>`).join('')}</div>
      <div class="pk-hero"><span class="pk-hero-ic">${uiIcon(cic)}</span><div class="pk-hero-tx"><small>${tr('BONIFICACIÓN DE {toUpperCase}', { toUpperCase: tr(cat).toUpperCase() })}</small><b>${esc(CATEGORY_BONUS[cat])}</b>
        <div class="pk-track"><i style="width:${Math.min(100, levels / top * 100)}%"></i>${MILESTONES.map((m) => `<span class="pk-ms${levels >= m ? ' got' : ''}" style="left:${m / top * 100}%"><em>${m}</em></span>`).join('')}</div>
        <span class="note">${next ? tr('{levels}/{next} niveles en esta categoría para el siguiente premio (acumulable).', { levels, next }) : tr('¡Todos los premios de esta categoría conseguidos!')}</span></div></div>
      <div class="pk-cards">${cards}</div>
      <div class="pk-foot"><span>${tr('Invertido: <b>{spentOn}</b> monedas · pulsa dos veces para confirmar cada compra', { spentOn: spentOn(this.save) })}</span><button class="btn small blue" id="refund" ${spentOn(this.save) ? '' : 'disabled'}>${tr('Reiniciar y recuperar todo')}</button></div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    this.on('#cats button', 'click', (_e, el) => this.perks(el.dataset.c as PerkCategory));
    document.getElementById('refund')!.addEventListener('click', (e) => this.armed(e.currentTarget as HTMLElement, () => { refundPerks(this.save); this.persist(); sfx('buy'); this.perks(); }));
    this.on('[data-perk]', 'click', (_e, el) => this.armed(el, () => {
      const ok = buyPerk(this.save, el.dataset.perk!);
      if (ok) { this.persist(); sfx('powerup'); } else sfx('error');
      const id = el.dataset.perk;
      this.perks();
      if (ok) document.querySelector(`[data-perk="${id}"]`)?.closest('.pk-card')?.classList.add('bought');
    }));
  }

  /** v1.4: one pending refresh of the rewards screen after the claim animations (several quick claims share it) */
  private misRefresh = 0;
  missions(kind: MissionKind = this.missionTab, filter = this.missionFilter) {
    setMusicContext('menu');
    rollPeriods(this.save);
    recordCollection(this.save, this.m.roster, this.m.mainTeams ?? [], this.auraMaxStat());
    this.missionTab = kind;
    this.missionFilter = filter;
    window.clearTimeout(this.misRefresh);
    const mult = perkEffects(this.save).missionMult;
    const TABS: [MissionKind, string, UiIconName, string][] = [['diaria', tr('Diarias'), 'clock', tr('Se reinician a medianoche')], ['semanal', tr('Semanales'), 'missions', tr('Se reinician el lunes')],
      ['partida', tr('De partida'), 'pitch', tr('En una sola partida')], ['logro', tr('Logros'), 'trophy', tr('Para siempre')]];
    const state = (d: (typeof MISSIONS)[number]) => (isClaimed(this.save, d) ? 'reclamadas' : isClaimable(this.save, d) ? 'disponibles' : 'pendientes');
    const ready = MISSIONS.filter((d) => isClaimable(this.save, d));
    const pend = (k: MissionKind) => ready.filter((d) => d.kind === k).length;
    const sumCoins = ready.reduce((n, d) => n + Math.round(d.coins * mult), 0), sumTokens = ready.reduce((n, d) => n + d.tokens, 0);
    const list = MISSIONS.filter((d) => d.kind === kind && (filter === 'todas' || state(d) === filter))
      .sort((x, y) => ['disponibles', 'pendientes', 'reclamadas'].indexOf(state(x)) - ['disponibles', 'pendientes', 'reclamadas'].indexOf(state(y)));
    const rows = list.map((d, i) => {
      const p = Math.min(d.goal, missionProgress(this.save, d)), st = state(d), pc = Math.round(p / d.goal * 100);
      // v1.5: achievements show their category and a medal of their tier (bronze 10, silver 20, gold 50 fichas)
      const cat = d.kind !== 'logro' ? null : /^a_/.test(d.id) ? ['aura', '✦ AURAS'] : /^c_|col|equipo|mitico|heroe|ascenso|fichajes|eras/.test(d.id) ? ['col', tr('★ COLECCIÓN')]
        : /^g_|niveles|combos/.test(d.id) ? ['prog', tr('▲ PROGRESIÓN')] : ['comb', '⚔ COMBATE'];
      const tier = d.kind !== 'logro' ? '' : d.tokens >= 50 ? ' tier-g' : d.tokens >= 20 ? ' tier-s' : ' tier-b';
      return `<div class="rw-card ${st}${tier}" data-mid="${d.id}" style="--d:${Math.min(i, 12) * 35}ms;--w:${pc}%"><i class="rw-shine"></i>
        <span class="rw-ic">${this.misArt(st === 'reclamadas' ? 'claimed' : st === 'disponibles' && !cat ? 'ready' : this.missionArt(d, cat && cat[0]))}</span>
        <div class="rw-body">${cat ? `<small class="rw-cat c-${cat[0]}">${cat[1]}</small>` : ''}<b>${esc(d.label)}</b><div class="rw-bar"><i></i><span>${p.toLocaleString(locale())} / ${d.goal.toLocaleString(locale())}</span></div></div>
        <div class="rw-rew"><span class="rw-chip c">${Math.round(d.coins * mult)}</span>${d.tokens ? `<span class="rw-chip t">${d.tokens}</span>` : ''}${d.train ? `<span class="rw-chip tr" title="${tr('Fichas de entrenamiento')}">${this.misArt('train')}${tr('+{train} ENT', { train: d.train })}</span>` : ''}${d.eg ? `<span class="rw-chip eg" title="${tr('Fichas EG')}">${this.misArt('eg')}${tr('+{n} EG', { n: d.eg })}</span>` : ''}${d.dupe ? `<span class="rw-chip dp" title="${tr('Duplicado de uno de tus Legendarios o Míticos')}">${this.misArt('dupe')}${tr('+1 DUP')}</span>` : ''}</div>
        ${st === 'disponibles' ? `<button class="rw-btn" data-claim="${d.id}">${tr('¡RECLAMAR!')}</button>` : st === 'reclamadas' ? '<span class="rw-done">✔ COBRADA</span>' : `<span class="rw-pc">${pc}%</span>`}
        <span class="rw-stamp">${tr('¡COBRADA!')}</span></div>`;
    }).join('') || `<div class="rw-empty">${tr('{x1}Nada en esta lista.', { x1: uiIcon('target') })}</div>`;
    this.show(`<div class="screen rw-screen">${this.titlebar(tr('Recompensas'), tr('Menú'))}
      <div class="rw-hero${ready.length ? ' hot' : ''}"><span class="rw-hero-ic">${this.misArt(ready.length ? 'ready' : 'claimed')}</span>
        <div class="rw-hero-tx"><small>${tr('MISIONES Y LOGROS')}</small><b>${ready.length ? (ready.length === 1 ? tr('¡1 recompensa lista!') : tr('¡{n} recompensas listas!', { n: ready.length })) : tr('Todo cobrado')}</b>
          <div class="rw-sum">${ready.length ? `<span class="rw-chip c big">${sumCoins}</span><span class="rw-chip t big">${sumTokens}</span>` : `<span class="note">${tr('Juega partidas para completar más misiones.')}</span>`}</div></div>
        <button class="rw-all" id="claimall" ${ready.length ? '' : 'disabled'}><i class="m4-shine"></i>${tr('RECLAMAR TODO{x1}', { x1: ready.length ? `<em>${ready.length}</em>` : '' })}</button></div>
      <div class="rw-tabs" id="tabs">${TABS.map(([k, l, , sub]) => { const all = MISSIONS.filter((d) => d.kind === k), done = all.filter((d) => isClaimed(this.save, d)).length;
        return `<button data-k="${k}" class="rw-tab${k === kind ? ' on' : ''}"><span class="m4-ic rw-tic">${this.misArt(({ diaria: 'daily', semanal: 'weekly', partida: 'match', logro: 'trophy' } as const)[k])}</span><span class="rw-tab-tx"><b>${l}</b><small>${sub}</small><i style="--p:${Math.round(done / Math.max(1, all.length) * 100)}%"></i></span>${pend(k) ? `<span class="m4-badge">${pend(k)}</span>` : ''}</button>`; }).join('')}</div>
      <div class="rk-chips rw-filter" id="mfilter">${[['todas', tr('Todas')], ['disponibles', tr('Para cobrar')], ['pendientes', tr('En curso')], ['reclamadas', tr('Cobradas')]].map(([k, l]) => `<button data-f="${k}" class="rk-chip${k === filter ? ' on' : ''}">${l}</button>`).join('')}</div>
      <div class="rw-list">${rows}</div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    this.on('#tabs button', 'click', (_e, el) => this.missions(el.dataset.k as MissionKind));
    this.on('#mfilter button', 'click', (_e, el) => this.missions(kind, el.dataset.f as typeof filter));
    const wallet = () => [this.root.querySelector<HTMLElement>('.titlebar .coins'), this.root.querySelector<HTMLElement>('.titlebar .tokens')] as const;
    const tick = (c0: number, t0: number) => { // the wallet counts up as the coins land
      const [wc, wt] = wallet();
      window.setTimeout(() => { if (wc) countUp(wc, c0, this.save.coins, 650); if (wt) countUp(wt, t0, this.save.tokens, 650); }, 420);
    };
    const refreshSoon = (ms: number) => { window.clearTimeout(this.misRefresh); this.misRefresh = window.setTimeout(() => { if (this.screenKey === tr('Recompensas')) this.missions(kind, filter); }, ms); }; // same screen: show() keeps the scroll
    const celebrate = (card: HTMLElement) => {
      card.classList.add('claiming');
      const btn = card.querySelector('.rw-btn, .rw-rew') ?? card;
      flyTo(btn, '.coins', 9);
      if (card.querySelector('.rw-chip.t')) flyTo(btn, '.tokens', 5);
    };
    document.getElementById('claimall')?.addEventListener('click', (e) => {
      const b = e.currentTarget as HTMLButtonElement;
      if (b.disabled) return;
      b.disabled = true;
      const c0 = this.save.coins, t0 = this.save.tokens, dupeBefore = this.save.missions.lastDupe;
      const cards = [...this.root.querySelectorAll<HTMLElement>('.rw-card.disponibles')];
      const got = claimAllMissions(this.save, mult, this.m.roster);
      if (!got.count) return;
      this.persist(); // saved before any animation, so closing the tab can't lose it
      sfx('legend');
      // the cards of this list pop one after another; the other tabs are paid in the same go
      cards.forEach((c, i) => window.setTimeout(() => { celebrate(c); sfx('pickup', 1 + i * 0.05); }, i * 90));
      if (!cards.length) { flyTo(b, '.coins', 16); if (got.tokens) flyTo(b, '.tokens', 8); }
      tick(c0, t0);
      const dupe = this.save.missions.lastDupe !== dupeBefore && this.save.missions.lastDupe ? this.byId.get(this.save.missions.lastDupe) : undefined;
      window.setTimeout(() => { confetti(50); this.rewardBurst(got, dupe?.name); }, Math.min(900, cards.length * 90 + 350));
      refreshSoon(Math.min(900, cards.length * 90 + 350) + 200);
    });
    this.on('[data-claim]', 'click', (_e, el) => {
      const card = el.closest('.rw-card') as HTMLElement;
      if (!card || card.classList.contains('claiming')) return;
      const c0 = this.save.coins, t0 = this.save.tokens;
      const coins = claimMission(this.save, el.dataset.claim!, mult, this.m.roster);
      if (!coins && this.save.tokens === t0) { sfx('error'); return; }
      this.persist();
      sfx('buy');
      (el as HTMLButtonElement).disabled = true;
      celebrate(card);
      tick(c0, t0);
      refreshSoon(1100);
    });
  }

  /** v1.4: the summary after «Reclamar todo»: the totals count up in big numbers, then it closes itself. */
  private rewardBurst(got: { count: number; coins: number; tokens: number }, dupe?: string) {
    document.getElementById('rsum')?.remove();
    const box = document.createElement('div');
    box.id = 'rsum';
    box.className = 'rw-burst';
    box.innerHTML = `<div class="rw-burst-card"><i class="rw-rays"></i><small>${got.count} ${got.count === 1 ? tr('MISIÓN COBRADA') : tr('MISIONES COBRADAS')}</small><b>${tr('¡Recompensas!')}</b>
      <div class="rw-burst-row"><span class="rw-chip c huge"><em id="rbc">+0</em></span>${got.tokens ? `<span class="rw-chip t huge"><em id="rbt">+0</em></span>` : ''}</div>
      ${dupe ? `<div class="rw-burst-dupe">${tr('+1 duplicado de <b>{dupe}</b>', { dupe: esc(dupe) })}</div>` : ''}<span class="note">${tr('Toca para cerrar')}</span></div>`;
    const close = () => { box.classList.add('out'); window.setTimeout(() => box.remove(), 220); };
    box.addEventListener('click', close);
    document.body.appendChild(box);
    countUp(box.querySelector('#rbc') as HTMLElement, 0, got.coins, 900, '+');
    const t = box.querySelector('#rbt') as HTMLElement | null;
    if (t) countUp(t, 0, got.tokens, 900, '+');
    window.setTimeout(close, 3200);
  }

  /** v1.6 (author): filters of the technique shop's squad list, kept while the game is open */
  private techShopFilter = { q: '', rarity: '', element: '', type: '', pending: false };

  /** True when this footballer still has something to buy: a technique to unlock or a manual short of the maximum */
  private shopPending(p: RosterEntry) {
    return p.techniques.some((t, i) => (i !== startingTech(p) && i !== this.startOf(p) && !isBought(this.save, p.id, i) && t.type !== 'talento')
      || (this.save.shop.techBoosts[String(t.id)] ?? 0) < MAX_TECH_BOOST);
  }

  shop(playerId?: number) {
    setMusicContext('menu');
    const owned = this.unlockedRoster();
    const f = this.techShopFilter;
    const elements = [...new Set(owned.map((o) => String(o.element)))].sort((a, b) => a.localeCompare(b, 'es'));
    const types = (['tiro', 'regate', 'defensa', 'parada', 'talento'] as const).filter((t) => owned.some((o) => o.techniques.some((x) => x.type === t)));
    const p = this.byId.get(playerId ?? this.captainId ?? owned[0]?.id ?? -1);
    const rows = p?.techniques.map((t, i) => {
      const lv = this.save.shop.techBoosts[String(t.id)] ?? 0;
      const locked = isLocked(t) && !isBought(this.save, p.id, i);
      const bought = isBought(this.save, p.id, i);
      const start = i === this.startOf(p);
      const state = start ? ['★ INICIAL', 'ok'] : bought ? [tr('DESBLOQUEADA'), 'ok'] : locked ? [tr('SOLO COMPRANDO'), 'lock'] : [tr('DESDE NIVEL {x1}', { x1: Math.floor(t.unlockLevel / 6) }), 'lv'];
      return `<div class="ts-tech ${state[1]}" style="--d:${i * 50}ms">${this.techHtml(t)}
        <div class="ts-status"><span class="ts-badge ${state[1]}">${state[0]}</span>
          <div class="ts-pips" title="${tr('Manuales de daño')}">${Array.from({ length: MAX_TECH_BOOST }, (_, k) => `<i class="${k < lv ? 'on' : ''}"></i>`).join('')}<small>${tr('Manual {lv}/{MAX_TECH_BOOST} · +{x1}% daño', { lv, MAX_TECH_BOOST, x1: lv * 5 })}</small></div>
          <small class="ts-why">${locked ? tr('Solo se aprende comprándola.') : bought || start ? tr('Aparece desde el nivel 1 de la partida.') : tr('Aparece sola en partida a partir del nivel {x1}; comprándola, desde el 1.', { x1: Math.floor(t.unlockLevel / 6) })}</small></div>
        <div class="shop-btns">${t.type === 'talento' ? '' : start ? `<span class="ts-start on">${tr('★ Técnica inicial')}</span>` : this.canStartWith(p, i) ? `<button class="ts-start" data-start="${p.id}:${i}">${tr('☆ Empezar con esta')}</button>` : ''}
        ${start || i === startingTech(p) || bought ? '' : `<button class="btn small" data-unlock="${i}" ${this.save.coins < unlockCost(t) ? 'disabled' : ''}>${tr('Desbloquear · {unlockCost} ◉', { unlockCost: unlockCost(t) })}</button>`}
        <button class="btn small blue" data-boost="${i}" ${lv >= MAX_TECH_BOOST || this.save.coins < boostCost(t, lv) ? 'disabled' : ''}>${lv >= MAX_TECH_BOOST ? tr('Manual MÁX') : `Manual · ${boostCost(t, lv)} ◉`}</button></div></div>`;
    }).join('') ?? '';
    const pr = p ? effectiveRarity(this.save, p) : 'comun';
    this.show(`<div class="screen ts-screen">${this.titlebar(tr('Tienda de técnicas'), 'Menú')}
      <div class="ts-wrap">
        <aside class="ts-side"><h4>${tr('{x1}Tu plantilla', { x1: uiIcon('team') })} <small id="tscount">${owned.length}</small></h4>
          <div class="ts-filters"><input id="tsq" type="search" placeholder="${tr('Buscar futbolista o técnica…')}" value="${esc(f.q)}" autocomplete="off">
            <div class="ts-frow"><select id="tsr"><option value="">${tr('Rareza')}</option>${RARITY_ORDER.map((r) => `<option value="${r}" ${f.rarity === r ? 'selected' : ''}>${RARITY_LABEL[r]}</option>`).join('')}<option value="heroe" ${f.rarity === 'heroe' ? 'selected' : ''}>${tr('HÉROE')}</option></select>
              <select id="tse"><option value="">${tr('Elemento')}</option>${elements.map((e) => `<option value="${esc(e)}" ${f.element === e ? 'selected' : ''}>${esc(tEl(e))}</option>`).join('')}</select></div>
            <div class="ts-frow"><select id="tst"><option value="">${tr('Tipo de técnica')}</option>${types.map((t) => `<option value="${t}" ${f.type === t ? 'selected' : ''}>${esc(TYPE_LABEL[t])}</option>`).join('')}</select>
              <label class="ts-chk"><input type="checkbox" id="tsp" ${f.pending ? 'checked' : ''}>${tr('Por comprar')}</label></div></div>
          <div class="ts-list">${owned.map((o) => { const r = effectiveRarity(this.save, o); return `<button class="ts-pick${o.id === p?.id ? ' on' : ''}" data-p="${o.id}" style="--rc:${RARITY_COLOR[r]}"
              data-name="${esc([o.name, o.nameEn ?? '', ...o.techniques.map((t) => t.name)].join(' ').toLowerCase())}" data-r="${isHero(this.save, o.id) ? 'heroe' : r}" data-el="${esc(String(o.element))}"
              data-types="${[...new Set(o.techniques.map((t) => t.type))].join(' ')}" data-pend="${this.shopPending(o) ? 1 : 0}">${this.mug(o.id, 36)}<span><b>${esc(o.name)}</b><small>${tr('{x1} · {techniquesLength} técnicas', { x1: RARITY_LABEL[r], techniquesLength: o.techniques.length })}</small></span></button>`; }).join('')}</div></aside>
        <section class="ts-main">${p ? `<div class="ts-head" style="--rc:${RARITY_COLOR[pr]}"><span class="ts-mug">${this.mug(p.id, 96)}</span>
            <div><small>${tr('REPERTORIO')}</small><b>${esc(p.name)}</b><div class="ts-tags">${this.rar(p)} ${this.elem(p)}</div>
            <p>${tr('Cada futbolista solo usa su propio repertorio. Aquí desbloqueas sus técnicas y compras <b>manuales</b> de daño permanente (subir de nivel una técnica en partida es aparte).')}</p></div></div>
          <div class="ts-techs">${rows}</div>` : `<div class="note">${tr('Aún no tienes futbolistas.')}</div>`}</section>
      </div></div>`);
    { const list = this.root.querySelector<HTMLElement>('.ts-list'), on = this.root.querySelector<HTMLElement>('.ts-pick.on');
      if (list && on) list.scrollTop = on.offsetTop - list.offsetTop - list.clientHeight / 2 + on.offsetHeight / 2; } // the chosen player stays in view, the page does not jump
    this.on('[data-back]', 'click', () => this.mainMenu());
    this.on('[data-p]', 'click', (_e, el) => this.shop(Number(el.dataset.p)));
    // v1.6: the list is filtered in place (no redraw), so typing keeps the focus
    const apply = () => {
      const q = f.q.trim().toLowerCase();
      let shown = 0;
      this.root.querySelectorAll<HTMLElement>('.ts-pick').forEach((b) => {
        const ok = (!q || (b.dataset.name ?? '').includes(q)) && (!f.rarity || b.dataset.r === f.rarity) && (!f.element || b.dataset.el === f.element)
          && (!f.type || (b.dataset.types ?? '').split(' ').includes(f.type)) && (!f.pending || b.dataset.pend === '1');
        b.hidden = !ok;
        if (ok) shown++;
      });
      const c = document.getElementById('tscount');
      if (c) c.textContent = shown === owned.length ? String(owned.length) : `${shown}/${owned.length}`;
    };
    document.getElementById('tsq')?.addEventListener('input', (e) => { f.q = (e.target as HTMLInputElement).value; apply(); });
    document.getElementById('tsr')?.addEventListener('change', (e) => { f.rarity = (e.target as HTMLSelectElement).value; apply(); });
    document.getElementById('tse')?.addEventListener('change', (e) => { f.element = (e.target as HTMLSelectElement).value; apply(); });
    document.getElementById('tst')?.addEventListener('change', (e) => { f.type = (e.target as HTMLSelectElement).value; apply(); });
    document.getElementById('tsp')?.addEventListener('change', (e) => { f.pending = (e.target as HTMLInputElement).checked; apply(); });
    apply();
    this.on('[data-start]', 'click', (_e, el) => { this.setStart(el.dataset.start!); this.shop(p?.id); });
    this.on('[data-unlock]', 'click', (_e, el) => this.armed(el, () => { if (p && buyTechUnlock(this.save, p, Number(el.dataset.unlock))) { this.persist(); sfx('buy'); } this.shop(p?.id); }));
    this.on('[data-boost]', 'click', (_e, el) => this.armed(el, () => { if (p && buyTechBoost(this.save, p, Number(el.dataset.boost))) { this.persist(); sfx('buy'); } this.shop(p?.id); }));
  }

  gearScreen() {
    setMusicContext('menu');
    const g = this.save.gear;
    const cols = GEAR_SLOTS.map((sl) => `<h3 class="saga">${sl.label}</h3><div class="perk-grid">${this.gear.filter((i) => i.slot === sl.id).map((it) => {
      const mine = g.owned.includes(it.id), on = g.equipped[it.slot] === it.id;
      return `<div class="perk gear${on ? ' on' : ''}"><div class="gear-row">${this.icon(it.icon, 2)}<div><b>${esc(it.name)}</b><div class="note">${esc(it.effect)}${it.note ? ` · ${esc(it.note)}` : ''}</div></div></div>
        ${mine ? `<button class="btn small blue" data-eq="${it.id}">${on ? 'Quitar' : 'Equipar'}</button>` : `<button class="btn small" data-buy="${it.id}" ${this.save.coins < it.price ? 'disabled' : ''}>${it.price} ◉</button>`}</div>`;
    }).join('')}</div>`).join('');
    this.show(`<div class="screen">${this.titlebar(tr('Equipamiento'), tr('Menú'))}<div class="panel"><div class="note">${tr('Bonificaciones para todo el equipo. No cambian la equipación Raimon que se ve en combate.')}</div>${cols}</div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    const keep = (fn: () => void) => { const y = this.root.querySelector('.screen')!.scrollTop; fn(); this.gearScreen(); this.root.querySelector('.screen')!.scrollTop = y; };
    this.on('[data-buy]', 'click', (_e, el) => this.armed(el, () => keep(() => { const it = this.gear.find((x) => x.id === el.dataset.buy); if (it && buyGear(this.save, it)) { this.persist(); sfx('buy'); } })));
    this.on('[data-eq]', 'click', (_e, el) => keep(() => { const it = this.gear.find((x) => x.id === el.dataset.eq); if (it && equipGear(this.save, it)) this.persist(); }));
  }

  /** Credits and legal notice. Only verifiable authorship and real licences; no permission is claimed for anything. */
  credits() {
    setMusicContext('menu');
    const link = (href: string, text: string) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;
    this.show(`<div class="screen">${this.titlebar(tr('Créditos y aviso legal'), 'Menú')}<div class="panel legal">
      <h3>${tr('InaZurvivors — Proyecto de fans no oficial')}</h3>
      <p>${tr('InaZurvivors es un fangame independiente y gratuito desarrollado por AstraStorm17, inspirado en la franquicia Inazuma Eleven.')}</p>
      <p>${tr('Inazuma Eleven, sus personajes, nombres, diseños, logotipos, música y materiales originales son propiedad de LEVEL-5 y/o sus respectivos titulares.')}</p>
      <p>${tr('Este proyecto no está afiliado, patrocinado ni aprobado por LEVEL-5.')}</p>
      <p>${tr('El código y los materiales originales desarrollados específicamente para InaZurvivors pertenecen a sus respectivos autores.')}</p>
      <p>${tr('Los recursos gráficos y sonoros de terceros conservan sus derechos originales.')}</p>
      <p>${tr('La inclusión de créditos y este aviso no implica la existencia de una licencia o autorización para distribuir material protegido.')}</p>
      <h3>${tr('Desarrollo')}</h3>
      <ul><li>${tr('Diseño, dirección y desarrollo: AstraStorm17.')}</li><li>${tr('Programación con asistencia de Claude (Anthropic).')}</li></ul>
      <h3>${tr('Recursos de terceros y su procedencia')}</h3>
      <ul>
        <li>${tr('Futbolistas, retratos, cuerpos, escudos, objetos, arenas y música: Inazuma Eleven 2 (LEVEL-5), extraídos de una copia propia del juego.')}</li>
        <li>${tr('Futbolistas, retratos y escudos de las sagas Mundial, GO, Chrono Stones, Galaxy, Ares y Orion: Inazuma Eleven 3 (LEVEL-5) con el parche de fans «Great Road of Heroes 3.1». Autoría del parche: no verificada; base y añadidos del parche no se pueden separar.')}</li>
        <li>${tr('Máquina de cápsulas: gráficos de Inazuma Eleven 3 (LEVEL-5), hoja publicada en {x1}, ripeada por Avegaille.', { x1: link('https://www.spriters-resource.com/', tr('The Spriters Resource')) })}</li>
        <li>${tr('Nombres en español e inglés de parte de las técnicas: {x1} (Fandom), contenido bajo {x2}.', { x1: link('https://inazuma-eleven.fandom.com/', tr('Inazuma Eleven Wiki')), x2: link('https://www.fandom.com/licensing', tr('CC BY-SA')) })}</li>
        <li>${tr('Motor: {x1} © Richard Davey, Phaser Studio Inc. ({x2}). Herramienta: {x3} (MIT).', { x1: link('https://phaser.io/', 'Phaser'), x2: link('https://opensource.org/license/mit', 'licencia MIT'), x3: link('https://vite.dev/', 'Vite') })}</li>
        <li>${tr('Fuente: Press Start 2P © The Press Start 2P Project Authors ({x1}), vía Fontsource.', { x1: link('https://openfontlicense.org/', tr('SIL Open Font License 1.1')) })}</li>
        <li>${tr('Creados para InaZurvivors: efectos de supertécnicas, efectos de sonido, iconos de elemento, orbes, música «Generada» e interfaz.')}</li>
      </ul>
      <h3>${tr('Redes sociales')}</h3><p class="social-row">${this.tiktokLink(tr('Síguenos en TikTok'))}${this.xLink(tr('Síguenos en X'))}</p>
      <h3>${tr('Sobre el desarrollador')}</h3><p>${tr('AstraStorm también ha creado otros videojuegos.')}</p>
      <p><a class="btn small blue dev-games" id="devgames" href="${CREATOR_GAMES_URL}" target="_blank" rel="noopener noreferrer" aria-label="${tr('Otros juegos del creador (se abre en una pestaña nueva)')}">${GAMEPAD_SVG}<span>${tr('Otros juegos del creador')}</span><svg class="dg-ext" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6h-2V7.4l-7.3 7.3-1.4-1.4L16.6 6H14V4ZM5 6h6v2H6v10h10v-5h2v7H4V6h1Z"/></svg></a></p>
      <h3>${tr('Enlaces oficiales')}</h3><p>${link('https://www.level5.co.jp/', tr('LEVEL-5'))} · ${link('https://www.inazuma.jp/', tr('Inazuma Eleven'))}</p>
      <h3>${tr('Privacidad')}</h3><p>${tr('Sin cuenta, InaZurvivors no recopila datos personales: tu progreso se guarda solo en este navegador. Con cuenta online (Google) se guardan tu correo de Google (privado), tu nombre, tus marcas y tu guardado.')} <a href="privacidad.html" target="_blank" rel="noopener">${tr('Privacidad y condiciones')}</a></p>
      <p class="note">${tr('{VERSION_LABEL} · compilación interna {BUILD}', { VERSION_LABEL: esc(VERSION_LABEL), BUILD: esc(BUILD) })}</p></div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
  }

  options() {
    setMusicContext('menu');
    const s = this.save.settings, ap = autoSettings(s.autoPick);
    const autoLabel = (k: AutoKind) => ({ combo: tr('Técnica combinada'), recruit: tr('Fichar futbolista'), upgrade: tr('Subir técnica'), learn: tr('Aprender técnica'),
      passive: tr('Pasiva'), stat: tr('Estadística'), heal: tr('Curación') })[k];
    const seg = (id: string, vals: [string, string][], cur: string) => `<div class="seg" data-seg="${id}">${vals.map(([v, l]) => `<button data-v="${v}" class="${cur === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    this.show(`<div class="screen">${this.titlebar(tr('Opciones'), tr('Menú'))}<div class="panel">
      <h3>${tr('Sonido')}</h3>
      <div class="opt-row"><span>${tr('Música')}</span><input type="range" id="mvol" min="0" max="1" step="0.05" value="${s.musicVolume}"></div>
      <div class="opt-row"><span>${tr('Efectos')}</span><input type="range" id="vol" min="0" max="1" step="0.05" value="${s.volume}"></div>
      <div class="opt-row"><span>${tr('Silenciar todo')}</span>${seg('muted', [['0', tr('No')], ['1', tr('Sí')]], s.muted ? '1' : '0')}</div>
      <div class="opt-row"><span>${tr('Fuente de música')}</span>${seg('musicSource', [['local', tr('Inazuma Eleven (ROM)')], ['original', tr('Generada')]], s.musicSource)}</div>
      <div class="note">${tr('Ahora suena: {x1}. Por defecto suena la música de Inazuma Eleven exportada de tu copia. «Generada» usa temas creados para este proyecto.', { x1: esc(currentTrack() || '—') })}</div>
      <h3 style="margin-top:12px">${tr('Efectos visuales')}</h3>
      <div class="opt-row"><span>${tr('Partículas')}</span>${seg('particles', [['completo', tr('Completas')], ['reducido', tr('Reducidas')], ['desactivado', tr('Desactivadas')]], s.particles)}</div>
      <div class="opt-row"><span>${tr('Sacudida de cámara')}</span><input type="range" id="shake" min="0" max="1" step="0.05" value="${s.shake}"></div>
      <div class="opt-row"><span>${tr('Destellos')}</span>${seg('flashes', [['1', tr('Activados')], ['0', tr('Desactivados')]], s.flashes ? '1' : '0')}</div>
      <div class="opt-row"><span>${tr('Reducir movimiento')}</span>${seg('reducedMotion', [['0', tr('No')], ['1', tr('Sí')]], s.reducedMotion ? '1' : '0')}</div>
      <div class="opt-row"><span>${tr('Vibración (móvil)')}</span>${seg('vibration', [['1', tr('Activada')], ['0', tr('Desactivada')]], s.vibration === false ? '0' : '1')}</div>
      <div class="opt-row"><span>${tr('Números de daño')}</span>${seg('damageNumbers', [['1', tr('Visibles')], ['0', tr('Ocultos')]], s.damageNumbers ? '1' : '0')}</div>
      <div class="opt-row"><span>${tr('Calidad gráfica')}</span>${seg('quality', [['alta', tr('Alta')], ['media', tr('Media')], ['baja', tr('Baja')]], s.quality)}</div>
      <h3 style="margin-top:12px">${tr('Pantalla y controles')}</h3>
      ${canGetPc() ? `<div class="opt-row"><span>${tr('InaZurvivors para PC')}</span><button class="btn small blue" id="optpc">${tr('Descargar')}</button></div>` : ''}
      <div class="opt-row"><span>${tr('Instalar el juego')}</span>${canInstall() ? `<button class="btn small blue" id="optinstall">${tr('Instalar')}</button>` : `<small class="opt-hint">${installHint()}</small>`}</div>
      <div class="opt-row"><span>${tr('Pantalla completa')}</span><button class="btn small blue" id="fs">${document.fullscreenElement ? 'Salir' : 'Activar'}</button></div>
      <div class="opt-row"><span>${tr('Cámara')}</span>${seg('camera', [['cerca', tr('Cerca')], ['normal', tr('Normal')], ['lejos', tr('Lejos')]], s.camera)}</div>
      <div class="opt-row"><span>${tr('Escala de interfaz')}</span>${seg('uiScale', [['0.85', '85%'], ['1', '100%'], ['1.15', '115%'], ['1.3', '130%']], String(s.uiScale))}</div>
      <div class="opt-row"><span>${tr('Movimiento')}</span>${seg('moveKeys', [['ambos', tr('WASD y flechas')], ['wasd', tr('Solo WASD')], ['flechas', tr('Solo flechas')]], s.moveKeys)}</div>
      <div class="opt-row"><span>${tr('Idioma')}</span>${seg('lang', [['', tr('Automático (navegador)')], ...LANGS.map((l): [string, string] => [l.id, l.label])], s.lang ?? '')}</div>
      <div class="opt-row"><span>${tr('Tutorial')}</span><button class="btn small blue" id="tutagain">${tr('Ver otra vez')}</button></div>
      <div class="opt-row"><span>${tr('Recorrido por el menú')}</span><button class="btn small blue" id="touragain">${tr('Ver otra vez')}</button></div>
      <div class="opt-row"><span>${tr('Explicar cada pantalla la primera vez que la abro')}</span>${seg('tips', [['on', tr('Sí')], ['off', tr('No')]], this.save.tipsOff ? 'off' : 'on')}</div>
      <h3 style="margin-top:12px">${tr('Mejoras automáticas')}</h3>
      <div class="opt-row"><span>${tr('Elegir las mejoras solas')}<small class="opt-note">${tr('Al subir de nivel se coge la mejor carta según este orden. También se activa con el botón AUTO de las cartas.')}</small></span>${seg('autoPick', [['1', tr('Sí')], ['0', tr('No')]], ap.on ? '1' : '0')}</div>
      <div class="opt-row"><span>${tr('Curar primero con poca vida')}<small class="opt-note">${tr('Por debajo del {x1} % de vida la curación pasa delante.', { x1: Math.round(AUTO_HEAL_BELOW * 100) })}</small></span>${seg('autoHeal', [['1', tr('Sí')], ['0', tr('No')]], ap.healBelow > 0 ? '1' : '0')}</div>
      <ol class="auto-order">${ap.order.map((k, i) => `<li><b>${i + 1}</b><span>${esc(autoLabel(k))}</span>
        <button class="btn small blue" data-automove="${k}" data-by="-1" ${i ? '' : 'disabled'} aria-label="${tr('Subir')}">▲</button><button class="btn small blue" data-automove="${k}" data-by="1" ${i < ap.order.length - 1 ? '' : 'disabled'} aria-label="${tr('Bajar')}">▼</button></li>`).join('')}</ol>
      <h3 style="margin-top:12px">${tr('Privacidad')}</h3>
      <div class="opt-row"><span>${tr('Compartir mis partidas')}<small class="opt-note">${tr('Con la sesión iniciada, cada partida en solitario se graba (posiciones, técnicas y cartas, sin nada personal) para que el autor vea cómo se juega y equilibre el juego. Se guardan tus 3 últimas y las de tus marcas del ranking.')}</small></span>${seg('shareReplays', [['1', tr('Sí')], ['0', tr('No')]], s.shareReplays === false ? '0' : '1')}</div>
      <h3 style="margin-top:12px">${tr('Copia de seguridad')}</h3>
      <div class="opt-row"><span>${tr('Tu progreso')}</span><div><button class="btn small" id="export">${tr('Exportar')}</button> <button class="btn small blue" id="import">${tr('Importar')}</button><input type="file" id="importfile" accept=".json,application/json" hidden></div></div>
      <h3 style="margin-top:12px">${tr('Ayuda')}</h3>
      <div class="opt-row"><span>${tr('¿Algo no funciona?')}</span><div><button class="btn small" id="optbug">${tr('Reportar un bug')}</button> <button class="btn small" id="optidea">${tr('Recomendaciones')}</button> <button class="btn small blue" id="optadmin" hidden>${tr('Panel de bugs')}</button> <button class="btn small blue" id="optideas" hidden>${tr('Panel de recomendaciones')}</button> <button class="btn small blue" id="optplayers" hidden>${tr('Panel de jugadores')}</button></div></div>
      <h3 style="margin-top:12px">${tr('Empezar de cero')}</h3>
      <div class="opt-row"><span>${tr('Reiniciar progreso')}</span><button class="btn small" id="resetprog">${tr('Reiniciar progreso…')}</button></div>
      <p class="note">${tr('Vuelves a empezar como un jugador nuevo{x1}. No es lo mismo que eliminar la cuenta.', { x1: this.save.onlineName ? tr(', conservando tu cuenta de Google y tu nombre «{onlineName}»', { onlineName: esc(this.save.onlineName) }) : '' })}</p>
      <p class="note">${tr('Controles: WASD/flechas mover · 1/2/3 formación · R ulti · Esc/P pausa.')}</p>
      <p class="note">${tr('Tu progreso se guarda en este navegador.{x1}', { x1: onlineConfigured() ? tr(' Si entras con Google, también en la nube y en todos tus dispositivos.') : tr(' Usa Exportar/Importar para llevarlo contigo.') })}</p></div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    document.getElementById('mvol')!.addEventListener('input', (e) => { s.musicVolume = Number((e.target as HTMLInputElement).value); this.applyAudio(); this.persist(); });
    document.getElementById('vol')!.addEventListener('input', (e) => { s.volume = Number((e.target as HTMLInputElement).value); this.applyAudio(); this.persist(); });
    document.getElementById('shake')!.addEventListener('input', (e) => { s.shake = Number((e.target as HTMLInputElement).value); this.persist(); });
    document.getElementById('tutagain')!.addEventListener('click', () => this.tutorial());
    document.getElementById('touragain')!.addEventListener('click', () => this.menuTour());
    document.getElementById('resetprog')!.addEventListener('click', () => this.resetProgressModal());
    document.getElementById('optbug')!.addEventListener('click', () => this.bugReportModal());
    document.getElementById('optadmin')!.addEventListener('click', () => { void this.adminBugs(); });
    document.getElementById('optidea')!.addEventListener('click', () => this.suggestionModal()); // 1.88
    document.getElementById('optideas')!.addEventListener('click', () => { void this.adminSuggestionsPanel(); });
    document.getElementById('optplayers')!.addEventListener('click', () => { void this.adminPlayers(); });
    if (onlineConfigured() && signedIn()) amIAdmin().then((yes) => { for (const id of ['optadmin', 'optplayers', 'optideas']) { const b = document.getElementById(id); if (b) b.hidden = !yes; } }).catch(() => undefined);
    document.getElementById('optpc')?.addEventListener('click', () => this.pcModal());
    document.getElementById('optinstall')?.addEventListener('click', () => { void this.installApp().then(() => this.options()); });
    document.getElementById('fs')!.addEventListener('click', () => {
      const done = () => this.options();
      (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).then(done, done);
    });
    document.getElementById('export')!.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([exportSave(this.save)], { type: 'application/json' }));
      a.download = `inazurivors-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      this.toast(tr('Copia exportada'));
    });
    const file = document.getElementById('importfile') as HTMLInputElement;
    document.getElementById('import')!.addEventListener('click', (e) => this.armed(e.currentTarget as HTMLElement, () => file.click()));
    file.addEventListener('change', async () => {
      const f = file.files?.[0];
      if (!f) return;
      try {
        const next = importSave(await f.text());
        for (const k of Object.keys(this.save)) delete (this.save as unknown as Record<string, unknown>)[k];
        Object.assign(this.save, next);
        this.captainId = this.save.captainId;
        setLang(resolveLang(this.save.settings.lang)); // 2.3
        this.persist();
        this.applyAudio();
        this.toast(tr('Copia importada'));
        this.mainMenu();
      } catch (err) {
        sfx('error');
        this.toast((err as Error).message);
      }
    });
    this.on('[data-automove]', 'click', (_e, el) => {
      s.autoPick = moveKind(ap, el.dataset.automove as AutoKind, Number(el.dataset.by) as -1 | 1);
      sfx('click');
      this.persist();
      this.options();
    });
    this.on('[data-seg] button', 'click', (_e, el) => {
      const key = el.parentElement!.dataset.seg!;
      const v = el.dataset.v!;
      if (key === 'particles') s.particles = v as ParticleLevel;
      if (key === 'tips') { this.save.tipsOff = v === 'off'; if (v === 'on') this.save.helpSeen = []; } // 2.7
      if (key === 'flashes') s.flashes = v === '1';
      if (key === 'damageNumbers') s.damageNumbers = v === '1';
      if (key === 'vibration') { s.vibration = v === '1'; if (s.vibration) buzz(40); }
      if (key === 'autoPick') s.autoPick = { ...ap, on: v === '1' }; // 3.0
      if (key === 'autoHeal') s.autoPick = { ...ap, healBelow: v === '1' ? AUTO_HEAL_BELOW : 0 };
      if (key === 'shareReplays') s.shareReplays = v === '1';
      if (key === 'muted') s.muted = v === '1';
      if (key === 'reducedMotion') { s.reducedMotion = v === '1'; this.applyMotion(); }
      if (key === 'uiScale') { s.uiScale = Number(v); this.applyMotion(); }
      if (key === 'quality') s.quality = v as 'alta' | 'media' | 'baja';
      if (key === 'moveKeys') s.moveKeys = v as 'ambos' | 'wasd' | 'flechas';
      if (key === 'camera') s.camera = v as 'cerca' | 'normal' | 'lejos';
      if (key === 'musicSource') { s.musicSource = v as 'original' | 'local'; setMusicSource(s.musicSource); }
      if (key === 'lang') { s.lang = v as '' | Lang; if (resolveLang(s.lang) !== getLang()) { this.persist(); location.reload(); return; } }
      this.applyAudio();
      this.persist();
      this.options();
    });
  }

  profile(tab: 'emblem' | 'player' | 'coach' = this.save.profile.icon.kind) {
    setMusicContext('menu');
    const ic = this.save.profile.icon;
    // only what the player has earned can be equipped; the rest shows its lock and how to get it
    type Pick = { id: number; html: string; label: string; ok: boolean; why: string };
    const items: Pick[] = tab === 'emblem'
      ? (this.m.profile?.emblems ?? []).map((e) => ({ id: e.teamId!, html: `<img src="${e.texture}" alt="">`, label: e.name, ok: emblemUnlocked(this.save, e), why: tr('Reclama el escudo en la Enciclopedia (3 futbolistas del equipo)') }))
        .sort((a, b) => Number(b.ok) - Number(a.ok))
      : tab === 'coach' ? [...(this.m.profile?.coaches ?? []).map((e) => { const r = coachRequirement(this.save, this.m.roster, e.index!); return { id: e.index!, html: `<img src="${e.texture}" alt="">`, label: e.name, ok: r.ok, why: r.label }; }),
        // (author) the coaches of the machines, only once owned; the ones not out yet (Destin, Tampo before his event) don't show
        ...machineCoachIcons(this.save, +serverNow()).flatMap(({ coach, icon, ok, why }) => { const t = this.m.coaches?.find((c) => c.id === coach.id)?.texture; return t ? [{ id: icon, html: `<img src="${t}" alt="">`, label: coach.name, ok, why }] : []; })]
          .sort((a, b) => Number(b.ok) - Number(a.ok))
        : this.unlockedRoster().map((p) => ({ id: p.id, html: this.mug(p.id, 48), label: p.name, ok: true, why: '' }));
    const got = items.filter((x) => x.ok).length;
    const st = this.save.stats;
    const teams = eligibleTeams(this.m.roster);
    // v1.4: a player card at the top; the favourite team is chosen once and then stays (it shapes the shop and the pass)
    const fav = this.save.favoriteTeam;
    const owned = this.unlockedRoster();
    const heroes = Object.values(this.save.owned).filter((o) => o.hero).length;
    const achv = MISSIONS.filter((d) => d.kind === 'logro' && isClaimed(this.save, d)).length;
    const best = owned.slice().sort((x, y) => this.meanOf(y) - this.meanOf(x))[0];
    const tabs: ['emblem' | 'player' | 'coach', string, UiIconName][] = [['emblem', tr('Escudos de equipo'), 'shirt'], ['player', 'Jugadores', 'team'], ['coach', 'Entrenadores', 'crown']];
    this.show(`<div class="screen pf-screen">${this.titlebar(tr('Perfil'), tr('Menú'))}
      ${this.playerCard({ tag: signedIn() ? tr('JUGADOR CON CUENTA') : tr('JUGADOR INVITADO'), name: this.save.onlineName || this.save.profile.name, icon: this.profileIcon(112),
        frame: equippedFrame(this.save)?.id, crest: this.save.crest, pennant: equippedPennant(this.save)?.id ?? null, wins: st.wins, owned: owned.length, heroes,
        fav: fav ? `${this.emblemOf(fav) ? `<img src="${this.emblemOf(fav)}" alt="">` : ''}<span><small>${tr('EQUIPO FAVORITO')}</small><b>${esc(teamLabel(fav))}</b></span><em title="${tr('El equipo favorito se elige una vez y no se puede cambiar')}">${tr('🔒 Para siempre')}</em>`
          : `<span><small>${tr('EQUIPO FAVORITO')}</small><b>${tr('Aún sin elegir')}</b></span><select id="pteam"><option value="">${tr('Elige… (solo una vez)')}</option>${teams.map((t) => `<option value="${esc(t)}">${esc(teamLabel(t))}</option>`).join('')}</select>`,
        best: best ? { id: best.id, mean: this.meanOf(best), rarity: effectiveRarity(this.save, best) } : null, bestLabel: tr('TU MEJOR FUTBOLISTA'),
        runs: st.runs, kills: st.kills, bestTimeSec: st.bestTimeSec, pulls: st.pulls, achv })}
      ${this.pennantPanel()}
      ${this.accountPanel()}
      <div class="panel pf-icons"><h3>${tr('{x1}Icono de perfil', { x1: uiIcon('target') })} <small>${tr('{got}/{itemsLength} desbloqueados{x1}', { got, itemsLength: items.length, x1: tab === 'player' ? tr(' · los de tu colección') : '' })}</small></h3>
        <div class="rw-tabs pf-tabs" id="tabs">${tabs.map(([k, l, i]) => `<button data-t="${k}" class="rw-tab${tab === k ? ' on' : ''}"><span class="m4-ic">${uiIcon(i)}</span><span class="rw-tab-tx"><b>${l}</b></span></button>`).join('')}</div>
        <div class="icon-grid">${items.map((it) => `<button class="iconpick${ic.kind === tab && ic.id === it.id ? ' on' : ''}${it.ok ? '' : ' locked'}" data-id="${it.id}" ${it.ok ? '' : 'disabled'} title="${esc(it.label)}${it.ok ? '' : ` · ${esc(it.why)}`}">${it.html}${it.ok ? '' : '<span class="lockic">🔒</span>'}</button>`).join('')}</div></div></div>`);
    this.on('[data-back]', 'click', () => this.mainMenu());
    document.getElementById('pteam')?.addEventListener('change', (e) => {
      const sel = e.target as HTMLSelectElement, v = sel.value;
      if (!v) return;
      // chosen once: a second tap confirms, then it is fixed
      if (sel.dataset.armed !== v) { sel.dataset.armed = v; this.toast(tr('¿Seguro? {teamLabel} será tu equipo favorito para siempre. Elígelo otra vez para confirmar.', { teamLabel: teamLabel(v) }), 4000); sel.value = ''; return; }
      this.save.favoriteTeam = v; this.persist(); sfx('legend'); confetti(30); this.profile(tab);
    });
    this.on('#tabs button', 'click', (_e, el) => this.profile(el.dataset.t as 'emblem' | 'player' | 'coach'));
    this.bindAccount(() => this.profile(tab));
    this.onTap('[data-pn]', (el) => { // v1.65: wear a banner, or take it off with a second tap
      const id = el.dataset.pn!;
      if (!hasPennant(this.save, id)) { sfx('error'); return; }
      equipPennant(this.save, this.save.pennants?.equipped === id ? null : id);
      this.persist(); sfx('click'); this.profile(tab);
    });
    this.onTap('[data-fr]', (el) => { // v1.65: wear a frame, or take it off with a second tap
      const id = el.dataset.fr!;
      if (!hasPennant(this.save, id)) { sfx('error'); return; }
      equipFrame(this.save, this.save.pennants?.frame === id ? null : id);
      this.persist(); sfx('click'); this.profile(tab);
    });
    this.on('.iconpick', 'click', (_e, el) => {
      const it = items.find((x) => x.id === Number(el.dataset.id));
      if (!it?.ok) { sfx('error'); this.toast(it?.why ?? 'Bloqueado'); return; }
      this.save.profile.icon = { kind: tab, id: it.id };
      this.persist();
      this.profile(tab);
    });
  }

  // ------------------------------------------------------------- v1.6 training field
  /** v1.6 (author): what the training field remembers while the game is open (players, techniques and levels, combos, arena) */
  private train: { ids: number[]; techs: Record<number, Record<number, number>>; combos: Record<string, number>; map: string } | null = null;
  private inTraining = false;

  /**
   * v1.6 (author): the training field. Up to five of your footballers, the techniques each one uses and at which level
   * (all of his repertoire, Aura techniques included), and the combined techniques they can perform together. Played on
   * a pitch with a steady crowd of rivals: nobody gets hurt, nothing is earned and nothing counts for missions or ranking.
   */
  private trainingField() {
    this.stopScenes();
    setMusicContext('menu');
    const owned = this.unlockedRoster();
    if (!this.train) {
      const ids = squadOf(this.save, this.byId).slice(0, TRAIN_TEAM).map((p) => p.id);
      this.train = { ids: ids.length ? ids : owned.slice(0, 1).map((p) => p.id), techs: {}, combos: {}, map: this.m.maps[0]?.id ?? '' };
    }
    const trn = this.train;
    trn.ids = trn.ids.filter((id) => this.owned(id) && this.byId.has(id));
    const team = trn.ids.map((id) => this.runEntry(this.byId.get(id)!));
    for (const p of team) if (!trn.techs[p.id]) { // first time: his first three techniques (talents are passive) at level 5
      const idx = p.techniques.map((t, i) => (t.type === 'talento' ? -1 : i)).filter((i) => i >= 0).slice(0, 3);
      trn.techs[p.id] = Object.fromEntries(idx.map((i) => [i, 5]));
    }
    const auraNames = team.map((p) => p.aura?.name).filter((x): x is string => !!x);
    const combos = squadCombos(team, auraNames);
    for (const id of Object.keys(trn.combos)) if (!combos.some((c) => c.ready && c.combo.id === id)) delete trn.combos[id];
    const stepper = (key: string, lv: number, max: number) => `<span class="tr-lv"><button data-step="${key}:-1" ${lv <= 1 ? 'disabled' : ''}>−</button><b>${tr('Nv {lv}', { lv })}</b><button data-step="${key}:1" ${lv >= max ? 'disabled' : ''}>+</button></span>`;
    const card = (p: RosterEntry) => {
      const lv = trn.techs[p.id] ?? {}, active = Object.keys(lv).length;
      return `<div class="panel tr-player" style="--rc:${RARITY_COLOR[effectiveRarity(this.save, p)]}">
        <div class="tr-head">${this.mug(p.id, 48)}<div><b>${esc(p.name)}</b><small>${this.rar(p)} ${this.elem(p)}${p.aura ? ` · Aura: ${esc(p.aura.name)}` : ''}</small></div>
          <button class="btn small blue" data-rm="${p.id}" title="${tr('Quitar')}">✕</button></div>
        <div class="tr-techs">${p.techniques.map((t, i) => {
          if (t.type === 'talento') return '';
          const on = lv[i] !== undefined;
          return `<div class="tr-tech${on ? ' on' : ''}"><button class="tr-pick" data-tt="${p.id}:${i}" ${!on && active >= TRAIN_SLOTS ? 'disabled' : ''}>${this.techBadge(t, 1)}<span>${esc(tTech(t.name))}${t.aura !== undefined ? ' <em>Aura</em>' : ''}</span></button>${on ? stepper(`t:${p.id}:${i}`, lv[i], MAX_TECH_LEVEL) : ''}</div>`;
        }).join('')}</div><small class="note">${tr('{active}/{TRAIN_SLOTS} técnicas activas', { active, TRAIN_SLOTS })}</small></div>`;
    };
    const free = owned.filter((p) => !trn.ids.includes(p.id)).sort((a, b) => a.name.localeCompare(b.name, 'es'));
    this.show(`<div class="screen tr-screen">${this.titlebar(tr('Campo de entrenamiento'), 'Menú')}
      <p class="note">${tr('Prueba las técnicas de tus futbolistas al nivel que quieras, también las combinadas que puedan hacer juntos (con sus Auras incluidas). Nadie recibe daño y no se gana nada: ni recompensas, ni misiones, ni ranking.')}</p>
      <div class="tr-bar"><label>${tr('Arena')} <select id="trmap">${this.m.maps.map((mp) => `<option value="${esc(mp.id)}" ${mp.id === trn.map ? 'selected' : ''}>${esc(mp.name)}</option>`).join('')}</select></label>
        ${trn.ids.length < TRAIN_TEAM ? `<label>${tr('Añadir futbolista')} <select id="tradd"><option value="">${tr('Elige…')}</option>${free.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label>` : `<span class="note">${tr('Equipo completo ({TRAIN_TEAM})', { TRAIN_TEAM })}</span>`}
        <button class="btn big" id="trgo" ${team.length ? '' : 'disabled'}>${tr('¡A ENTRENAR!')}</button></div>
      <div class="tr-grid">${team.map(card).join('') || `<div class="panel note">${tr('Añade al menos un futbolista.')}</div>`}</div>
      <div class="panel tr-combos"><h3>${tr('{x1}Técnicas combinadas', { x1: uiIcon('bolt') })}</h3>${combos.map((c) => {
        const on = trn.combos[c.combo.id] !== undefined;
        return c.ready ? `<div class="tr-tech${on ? ' on' : ''}"><button class="tr-pick" data-tc="${c.combo.id}"><span>${esc(tTech(c.combo.name))}${c.viaAura.length ? ` <em>${tr('con Aura')}</em>` : ''}</span></button>${on ? stepper(`c:${c.combo.id}`, trn.combos[c.combo.id], COMBO_MAX_LEVEL) : ''}</div>`
          : `<div class="tr-tech off"><span>${esc(tTech(c.combo.name))}</span><small>${tr('Falta: {x1}', { x1: c.missing.map(esc).join(', ') })}</small></div>`;
      }).join('') || `<p class="note">${tr('Ninguno de estos futbolistas participa en una técnica combinada.')}</p>`}</div></div>`);
    const redraw = () => this.trainingField();
    this.on('[data-back]', 'click', () => this.mainMenu());
    document.getElementById('trmap')?.addEventListener('change', (e) => { trn.map = (e.target as HTMLSelectElement).value; });
    document.getElementById('tradd')?.addEventListener('change', (e) => { const id = Number((e.target as HTMLSelectElement).value); if (id && trn.ids.length < TRAIN_TEAM) { trn.ids.push(id); redraw(); } });
    this.on('[data-rm]', 'click', (_e, el) => { trn.ids = trn.ids.filter((id) => id !== Number(el.dataset.rm)); redraw(); });
    this.on('[data-tt]', 'click', (_e, el) => {
      const [id, i] = el.dataset.tt!.split(':').map(Number), lv = (trn.techs[id] ??= {});
      if (lv[i] !== undefined) delete lv[i]; else if (Object.keys(lv).length < TRAIN_SLOTS) lv[i] = 5;
      redraw();
    });
    this.on('[data-tc]', 'click', (_e, el) => { const id = el.dataset.tc!; if (trn.combos[id] !== undefined) delete trn.combos[id]; else trn.combos[id] = 3; redraw(); });
    this.on('[data-step]', 'click', (_e, el) => {
      const parts = el.dataset.step!.split(':'), d = Number(parts.pop());
      if (parts[0] === 't') { const lv = trn.techs[Number(parts[1])]; const i = Number(parts[2]); lv[i] = Math.max(1, Math.min(MAX_TECH_LEVEL, lv[i] + d)); }
      else trn.combos[parts[1]] = Math.max(1, Math.min(COMBO_MAX_LEVEL, trn.combos[parts[1]] + d));
      redraw();
    });
    document.getElementById('trgo')?.addEventListener('click', () => {
      const ids = trn.ids.filter((id) => Object.keys(trn.techs[id] ?? {}).length);
      if (!ids.length) { sfx('error'); this.toast(tr('Activa al menos una técnica')); return; }
      const setup: TrainingSetup = { members: ids.map((id) => ({ id, slots: Object.keys(trn.techs[id]).map(Number), levels: { ...trn.techs[id] } })), combos: { ...trn.combos } };
      const raw = ids.map((id) => this.byId.get(id)!);
      this.startRun(trn.map || this.m.maps[0].id, raw, raw, setup);
    });
  }

  // ------------------------------------------------------------- run
  /** `candidates`: the squad of seven; only they can be recruited during the run (and only their sprites load). */
  /**
   * A footballer as he plays: a HÉROE brings its exclusive technique as a fifth repertoire entry; Fix 1.3: real stats
   * (rarity band, ascension, HÉROE, training); v1.5: a carrier plays with his Aura (stats up to 120, inherited techniques).
   */
  private runEntry(p: RosterEntry): RosterEntry {
    // 2.0: his warrior spirit (keshin.ts): its supertechnique after the HÉROE one, and the link for its passive
    const base: RosterEntry = keshinForRun({ ...(isHero(this.save, p.id) && p.heroTech ? { ...p, techniques: [...p.techniques, p.heroTech] } : p), stats: this.statsOf(p) ?? p.stats }, keshinLevel(this.save, p.id));
    if (this.roadMatch) return base; // pre-2.0: Road to Fútbol Frontier is played without Auras
    const a = auraOf(this.save, p.id), ae = a === null ? undefined : this.byId.get(a);
    return ae ? carrierForRun(this.save, base, base.stats as Record<StatKey, number> | null, ae) : base;
  }

  /** 2.1: the last run was on the training field (no pass EXP) */
  private lastRunTraining = false;
  /** Tienda: this match carries the Amuleto de la fortuna */
  private runAmulet = false;
  private recoverTimer = 0;
  startRun(mapId: string, team: RosterEntry[], candidates: RosterEntry[] = team, training?: TrainingSetup, coop?: CoopRun & { rank: Rank }) {
    // 2.2 Sector Quinto: in a plain solo match of the event, a member of a side meets Zabel's decree first (accept or
    // rebel); every plain match of the event gets the weekly decree and SEED rivals
    if (mapId !== this.nyMap?.id || training || coop) this.nyMatch = false; // 3.3: only nyPlay() starts a New Year match
    const plain = !training && !coop && !this.roadMatch && !this.clanMatch && !this.rogueMatch && !this.nyMatch;
    const side = this.save.sector?.side;
    if (plain && side && sectorOpen(serverNow()) && !this.sectorChoice) {
      const decree = matchDecree(Date.now());
      this.zabelDecree(decree, (rebel) => { this.sectorChoice = { decree, rebel }; this.startRun(mapId, team, candidates, training, coop); });
      return;
    }
    stashCutRun(); // a run cut moments ago and not paid yet: the menu pays it after this one
    const choice = this.sectorChoice;
    this.sectorChoice = null;
    this.runSector = plain ? sectorRun(serverNow(), choice?.decree ?? null, choice?.rebel ?? false) : null;
    this.runSectorCredit = plain && !!side && !!this.runSector ? { rebel: choice?.rebel ?? false } : null;
    this.lastRunTraining = !!training;
    // evento Inazuma Rogue: su versión de la arena (3 minutos, su jefe, su dificultad), sin tocar la original
    const found = (this.rogueMatch && rogueMap(this.m, this.rogueMatch.n, this.rogueMatch.help)) || (this.m.maps.find((x) => x.id === mapId) ?? (this.clanMap?.id === mapId ? this.clanMap : this.nyMap?.id === mapId ? this.nyMap : undefined)!);
    const kitKey = this.clanMatch ? (this.clanData?.kit ?? '') : this.save.kit; // 1.93: the Juegos del Clan are played in the clan's kit
    const map = this.roadMatch ? { ...found, durationSec: roadMatchSec(this.roadMatch.level) } : found; // 1.91: road matches of 1 to 5 minutes
    this.coopRunActive = !!coop; // pre-2.0: co-op runs never go to the ranking
    const heroed = (p: RosterEntry) => this.runEntry(p);
    this.inTraining = !!training;
    // evento Inazuma Rogue: sus supervivientes se prestan aunque no estén en la colección
    const runTeam = team.map(heroed), runUnlocked = candidates.filter((p) => this.owned(p.id) || !!this.rogueMatch).map(heroed);
    this.runById = new Map([...runUnlocked, ...runTeam].map((p) => [p.id, p]));
    setEgArt(this.m.eg?.spirits ?? {}); // 2.0: the ultimates' banners show the spirits' portraits
    const runAuras = [...new Set([...runTeam, ...runUnlocked].map((p) => p.aura?.id).filter((x): x is number => x !== undefined))].map((id) => this.byId.get(id)!).filter(Boolean);
    const stars: Record<string, number> = {};
    for (const [k, v] of Object.entries(this.save.owned)) stars[k] = v.stars + (v.extraStars ?? 0); // 1.88: extra stars count
    this.hudTeamKey = '';
    this.lastBannerAt = -1;
    this.stopScenes();
    this.lastMusicCtx = 'run';
    setMusicContext('run');
    this.show(`<div class="hud" id="hud"><div class="hurt" id="hurt"></div>
      <div class="vitals cap-panel">
        <div class="cap-crest" title="${esc(this.save.crest ? teamLabel(this.save.crest) : 'InaZurvivors')}"><img src="${this.emblemOf(this.save.crest) || 'logo-192.png'}" alt=""><small>${esc(this.save.crest ? teamLabel(this.save.crest) : 'InaZurvivors')}</small></div>
        <div class="vbars">
          <div class="cap-name"><b>${esc((this.rogueMatch ? ROGUE_BY_ID.get(team[0]?.id)?.name : null) ?? team[0]?.name ?? 'Capitán')}</b><span>${tr('CAPITÁN')}</span>${(() => { const k = team[0] && keshinOf(team[0].id), lv = k ? keshinLevel(this.save, team[0].id) : 0; return k && lv ? `<span class="cap-eg" style="--kc:${k.color}" title="${esc(k.title)}">${this.egArt(k)}<em>${esc(k.name)}</em>${lv >= 2 ? this.egLevel(lv, 12) : ''}</span>` : ''; })()}<em class="crit-tag" id="crittag">${tr('¡CRÍTICO!')}</em></div>
          <div class="hp-bar" id="hpbar"><i class="ghost"></i><i class="fill"></i><span></span></div>
          <div class="rev-chip none" id="revchip" title="${tr('Revivir: si tu capitán cae, se levanta y gasta una carga')}">${tr('✚ Revivir <b>0</b>')}</div>
          <div class="xp-row"><div class="lv-badge" id="lvbadge"><small>${tr('NV')}</small><b>1</b></div><div class="xp-bar" id="xpbar"><i></i><span id="xptext"></span></div></div>
          <div class="hud-stats"><span id="kills"></span><span class="st-coins" id="runcoins"></span><span class="st-tokens" id="runtokens"></span></div>
        </div></div>
      <div class="res-chips" id="reson"></div>
      <div class="top-right"><div class="clock" id="clock"><span class="ck-ic">${uiIcon('clock')}</span><b id="clocktxt"></b><i class="ck-bar"><i id="clockbar"></i></i></div>
        <div class="formation-hud" id="fbtns">${FORMATION_ORDER.map((f) => `<button data-f="${f}" title="${esc(FORMATIONS[f].description)}">${FORMATION_ICON(f, 40)}<kbd>${FORMATIONS[f].key}</kbd><span>${FORMATIONS[f].label}</span></button>`).join('')}</div>
        <div class="fdesc" id="fdesc"></div>
        <button class="btn small blue pausebtn" id="pausebtn">${tr('II Pausa')}</button></div>
      <div class="bossbar" id="boss" style="display:none"><span class="bb-mug"></span><div class="bb-head"><span class="bb-ic">${uiIcon('crown')}</span><span class="bb-names"><small class="bb-title"></small><b class="bb-name"></b></span><span class="bb-phase"></span></div><div class="bb-bar"><i class="bb-ghost"></i><i class="bb-fill"></i><i class="bb-tick" style="left:33.333%"></i><i class="bb-tick" style="left:66.667%"></i><em class="bb-pct"></em></div><div class="bb-pop"></div></div>
      <canvas class="minimap" id="minimap" width="132" height="100" aria-hidden="true"></canvas><div class="edge-marks" id="marks"></div>
      <div class="altar-hud" id="altar"></div><div class="event-card" id="eventcard"></div><div class="event-result" id="eventresult"></div><div class="buffs" id="buffs"></div><div class="combo-hud" id="combohud"></div><div class="team-hud" id="hudteam"></div><div class="ult-dock" id="ultdock"></div><div id="bannerbox"></div><div class="joy" id="joy"><b><i></i></b></div></div>`, 'run-mode');
    this.keepCombosAboveTeam();
    this.warmMugs(); // 1.8: the mugshot sheets decoded now, not in the middle of the run when a combined technique is learned
    bindStick(document.getElementById('joy')!);
    document.getElementById('pausebtn')!.addEventListener('click', () => this.pauseFromHud());
    this.root.querySelectorAll<HTMLElement>('#fbtns button').forEach((b) => b.addEventListener('click', () => this.arena()?.selectFormation(b.dataset.f as FormationId)));
    document.getElementById('ultdock')!.addEventListener('pointerdown', (e) => { // 2.0: the ultimates, by touch or click (R on a keyboard)
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-ult]');
      if (b) { e.preventDefault(); e.stopPropagation(); this.arena()?.requestUlt(Number(b.dataset.ult)); }
    });
    const init: ArenaInit = {
      rank: coop?.rank ?? (this.rogueMatch ? ROGUE_RANK[this.rogueMatch.hard ? 'hard' : 'story'] : this.roadMatch ? ROAD_BY_ID.get(this.roadMatch.diff)!.rank : this.save.difficulty === 'O' && !rankOOpen(serverNow()) ? 'Z' : this.save.difficulty), // 3.3: Ω from 31-12
      road: !!this.roadMatch,
      coop: coop ? { role: coop.role, link: coop.link, partner: coop.partner } : undefined,
      onPickup: (id, label, info) => {
        if (this.save.seenItems.includes(id)) return;
        this.save.seenItems.push(id);
        this.persist();
        this.toast(tr('Nuevo: {label}. {info}', { label, info }), 4500);
      },
      asc: Object.fromEntries(candidates.map((p) => [String(p.id), { ...ascMultipliers(this.save, p), hero: isHero(this.save, p.id) || championOf(this.save, p.id) > 0 }])),
      manifest: this.m, map, team: runTeam, unlocked: runUnlocked, auras: runAuras, stars, settings: this.save.settings,
      perks: (() => { const e = applyGear(perkEffects(this.save), this.save, this.gear); kitBonus(this.save.kit, this.m.roster).apply(e); applyCoachPerks(this.benchCoach(), e); return e; })(),
      coach: coachRun(this.benchCoach(), runTeam.map((p) => p.id)), // pre-2.0: his formation and element; 2.9: Tampo counts the pitch
      // 3.0: the Piedra Alius passives of the squad (pitch at 100 %, Auras through their carriers) and Lina from the bench
      alius: aliusRun(this.save, [...new Set([...team, ...candidates].map((p) => p.id))], this.save.auras ?? {}, this.save.coaches?.bench),
      // 2.1: the season pass's Llave dorada (×2 in co-op), only while a season is open and the key isn't owned
      goldKey: training ? undefined : { chance: goldKeyChance(this.save, serverNow(), !!coop), texture: this.m.pase?.dorada ?? null },
      sector: this.runSector, // 2.2
      newYear: this.nyMatch ? { ...NY_DROPS, max: NY_PICK_MAX, coin: 'art/anonuevo/moneda-s.png' } : undefined, // 3.3
      // 2.02: recorded for the author (Ajustes > «Compartir mis partidas»); the upload happens in results()
      rogue: this.rogueMatch ? rogueArena(this.rogueMatch.n, this.rogueMatch.help) : undefined,
      record: !training && !coop && !this.rogueMatch && this.save.settings.shareReplays !== false && onlineConfigured() && signedIn() ? { kit: kitKey || null, version: PUBLIC_VERSION } : undefined,
      kitTeam: kitKey || 'Raimon', shop: this.save.shop, mastery: this.save.mastery, loadout: this.validLoadout(), training, kit: this.m.kits?.[kitKey] ?? null, formation: (this.save.formation as FormationId) in FORMATIONS ? this.save.formation as FormationId : 'equilibrada',
      hooks: {
        hud: (s) => this.renderHud(s),
        markers: (m) => this.renderMarkers(m),
        coopPicking: (name) => this.coopPickingPill(name),
        event: (r) => this.eventCard(r),
        combo: (c) => this.comboUnlock(c),
        egJoin: (e) => this.egJoin(e), // 2.0
        bossWarn: () => this.bossWarnFx(),
        bossIntro: (b) => this.bossIntroFx(b),
        bossDefeated: () => this.bossDefeatedFx(),
        levelUp: (cards, rerolls, reroll, level) => this.levelUpModal(cards, rerolls, reroll, level),
        end: (r) => {
          clearRunCheckpoint();
          // evento Inazuma Rogue: el resultado vuelve al evento (sin pase, ranking ni premios del juego normal)
          if (this.rogueMatch) { const rm = this.rogueMatch; this.rogueMatch = null; const out = { victory: r.victory, timeSec: r.timeSec, kills: r.kills, runId: r.runId ?? `rogue-${rm.n}-${Date.now()}`, bossDefeated: r.bossDefeated, cause: r.death ? { by: r.death.by, attack: r.death.attack } : undefined }; window.setTimeout(() => { this.game.scene.stop('Arena'); setMusicContext('menu'); this.mainMenu(); rm.end(out); }, 0); return; }
          this.seasonRunXp(r); if (this.roadMatch) this.roadEnd(r); else if (this.clanMatch) this.clanEnd(r); else if (this.nyMatch) this.nyEnd(r); else this.results(r);
        },
        // BUG-1BDD9F9B: the rewards so far, paid by recoverRun() if the page dies before the run ends (not road/clan/co-op)
        checkpoint: (r) => { if (!training && !coop && !this.roadMatch && !this.clanMatch && !this.rogueMatch && !this.nyMatch) saveRunCheckpoint(r); },
        goldKey: () => this.goldKeyDropped(), // 2.1
        pause: () => this.pauseModal(),
        bossDown: () => this.bossDownModal(),
        dismiss: (ids) => this.dismissModal(ids),
      },
    };
    // Tienda: the boosts in stock go to this match, if it is a plain one (coinShop.ts)
    const boosts = plain ? takeBoosts(this.save) : new Set<BoostId>();
    this.runAmulet = boosts.has('amuleto');
    if (boosts.size) { init.boosts = { revive: boosts.has('revivir'), card: boosts.has('mejora') }; this.persist(); }
    this.runInfo = { map: map.name, difficulty: this.save.difficulty };
    // author: a loading screen with the team running instead of a spinner (ui/runLoader.ts)
    const kitInfo = this.m.kits?.[kitKey];
    const loader = showRunLoader(this.m, runTeam, map.name, kitInfo?.field ?? null);
    init.hooks.loading = (p: number) => loader.progress(p);
    init.hooks.ready = () => loader.done();
    this.passRunStart(init, training ? null : !!coop);
    if (training) document.getElementById('hud')?.insertAdjacentHTML('beforeend', `<div class="train-tag">${tr('ENTRENAMIENTO · sin daño ni recompensas · Pausa para salir')}</div>`);
    this.game.scene.start('Arena', init);
  }

  private arena() { return this.game.scene.getScene('Arena') as ArenaScene | null; }

  /** After the first boss: finish with the victory, or stay for endless survival. */
  private bossDownModal(): Promise<'end' | 'continue'> {
    return new Promise((resolve) => {
      sfx('legend');
      const box = document.createElement('div');
      box.className = 'modal';
      box.id = 'bossdown';
      box.innerHTML = `<div class="panel" style="max-width:560px;text-align:center"><div class="result-banner win">${tr('¡JEFE DERROTADO!')}</div>
        <p>${tr('La victoria ya es tuya. ¿Terminas aquí o sigues sobreviviendo?')}</p>
        <div class="choice2"><button class="btn big" id="bd-end">${tr('TERMINAR PARTIDA')}<small>${tr('Victoria y recompensas ahora')}</small></button>
        <button class="btn big blue" id="bd-go">${tr('CONTINUAR SOBREVIVIENDO')}<small>${tr('Cinco fases hasta el Infierno. Cada minuto jugado da recompensa y los jefes regresan.')}</small></button></div>
        <p class="note">${tr('Récord actual: {x1} en supervivencia infinita. Lo ganado se conserva al caer o al retirarte desde Pausa.', { x1: fmtTime(this.save.stats.bestEndless ?? 0) })}</p></div>`;
      this.root.appendChild(box);
      const done = (c: 'end' | 'continue') => { box.remove(); resolve(c); };
      box.querySelector('#bd-end')!.addEventListener('click', () => done('end'));
      box.querySelector('#bd-go')!.addEventListener('click', () => done('continue'));
    });
  }

  /** What a combined technique gains from one level to the next (same formulas as ArenaScene.comboShot/runCombos). */
  private comboGains(d: (typeof COMBOS)[number], to: number) {
    const from = to - 1;
    const cd = (l: number) => d.cooldownMs * (1 - 0.06 * (l - 1)) / 1000;
    const rows = [
      `${tr('Daño <b>{comboDamage} → {comboDamage2}</b>', { comboDamage: comboDamage(d, from), comboDamage2: comboDamage(d, to) })}`,
      `Recarga <b>${cd(from).toFixed(1)} s → ${cd(to).toFixed(1)} s</b>`,
      `${tr('Atraviesa <b>{x1} → {x2}</b> rivales', { x1: 4 + from, x2: 4 + to })}`,
      `${tr('Explosión <b>+{x1}%</b> más grande', { x1: Math.round(((40 + to * 6) / (40 + from * 6) - 1) * 100) })}`,
    ];
    if (d.effect === 'tierra' || d.effect === 'tierra-inf') rows.push(`Cometas <b>${8 + from * 2} → ${8 + to * 2}</b>`);
    return `<div class="lv-desc lv-gains">${tr('Nv {from} → Nv {to}', { from, to })}<br>${rows.join('<br>')}</div>`;
  }

  /** Altar de despido: pick the teammate who leaves the run (1-9 also pick, Esc = nobody). */
  private dismissModal(ids: number[]): Promise<number | null> {
    return new Promise((resolve) => {
      sfx('reveal');
      const name = (id: number) => this.m.roster.find((p) => p.id === id)?.name ?? '?';
      const box = document.createElement('div');
      box.className = 'modal';
      box.id = 'dismiss';
      box.innerHTML = `<div class="panel" style="max-width:620px;text-align:center"><div class="lvl-title">${tr('✖ ALTAR DE DESPIDO')}</div>
        <p>${tr('Elige a quién echas del equipo. Pierdes sus técnicas y su parte de la vida, y su hueco queda libre para otro fichaje. El capitán no se puede echar.')}</p>
        <div class="dm-list">${ids.map((id, i) => `<button class="btn dm-pick" data-id="${id}">${this.mug(id, 48)}<span><b>${esc(name(id))}</b><small>${i < 9 ? `Tecla ${i + 1}` : ''}</small></span></button>`).join('')}</div>
        <p><button class="btn blue" id="dm-none">${tr('No echar a nadie')}</button></p></div>`;
      this.root.appendChild(box);
      const shownAt = performance.now();
      const done = (id: number | null) => { window.removeEventListener('keydown', keys, true); box.remove(); if (id !== null) sfx('hurt'); resolve(id); };
      const keys = (e: KeyboardEvent) => {
        if (e.repeat || performance.now() - shownAt < 150) return;
        const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1];
        if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); done(null); return; }
        if (n && ids[Number(n) - 1] !== undefined) { e.preventDefault(); e.stopPropagation(); done(ids[Number(n) - 1]!); }
      };
      window.addEventListener('keydown', keys, true);
      box.querySelectorAll<HTMLElement>('.dm-pick').forEach((el) => el.addEventListener('click', () => done(Number(el.dataset.id))));
      box.querySelector('#dm-none')!.addEventListener('click', () => done(null));
    });
  }

  private pauseFromHud() {
    if (this.game.scene.isActive('Arena')) {
      this.arena()!.scene.pause();
      this.pauseModal();
    }
  }

  /**
   * 1.81 (author: the combined techniques were hidden under the players): the team panel grows to two rows with 6-7
   * players, so the combo chips can't sit at a fixed height. They follow the panel's real top edge instead.
   */
  private keepCombosAboveTeam() {
    const team = document.getElementById('hudteam'), ch = document.getElementById('combohud'), dock = document.getElementById('ultdock');
    if (!team || !ch || typeof ResizeObserver === 'undefined') return;
    const place = () => {
      if (!ch.isConnected) { ro.disconnect(); return; }
      const box = ch.offsetParent?.getBoundingClientRect(), t = team.getBoundingClientRect();
      if (!box || !t.height) return;
      // 2.0: over the ultimate too when it sits above the plates; screen pixels divided by the HUD's zoom
      const d = dock?.classList.contains('above') && dock.offsetHeight ? dock.getBoundingClientRect().top : Infinity;
      const zoom = parseFloat(getComputedStyle(this.root).zoom) || 1;
      ch.style.bottom = `${Math.max(8, Math.round((box.bottom - Math.min(t.top, d)) / zoom + 10))}px`;
    };
    const ro = new ResizeObserver(place);
    ro.observe(team);
    if (dock) ro.observe(dock);
    place();
  }

  /**
   * 1.82 (author: the boss bars had fallen behind the new look): name plate, phase pips, a fill with a trail that
   * catches up after each hit, the phase thresholds marked, the bar shaking on hits, «¡FASE n!» when it changes and
   * hazard stripes once it is close to falling.
   */
  /** evento Inazuma Rogue: el objetivo de la partida bajo el reloj (proteger, mantener, escapar, despejar) */
  private renderRogueObj(s: HudState) {
    const o = s.rogueObj;
    let el = document.getElementById('rgobj');
    if (!o) { el?.remove(); return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'rgobj'; el.className = 'rg-obj';
      el.innerHTML = '<small></small><b></b><i><i></i></i>';
      document.querySelector('#hud .top-right')?.appendChild(el);
    }
    el.dataset.k = o.kind;
    el.classList.toggle('danger', o.danger);
    el.querySelector('small')!.textContent = o.label;
    el.querySelector('b')!.textContent = o.text;
    (el.querySelector('i > i') as HTMLElement).style.width = `${Math.max(0, Math.min(1, o.frac)) * 100}%`;
  }

  private bossBarState: { key: string; hp: number; phase: number; hitAt: number } | null = null;
  private renderBossBar(s: HudState) {
    const box = document.getElementById('boss');
    if (!box) return;
    const b = s.boss;
    box.style.display = b ? '' : 'none';
    if (!b) { this.bossBarState = null; return; }
    const key = `${b.name}|${b.rival}`;
    const fresh = this.bossBarState?.key !== key;
    if (fresh) {
      box.classList.remove('enter'); void box.offsetWidth; box.classList.add('enter');
      box.classList.toggle('rival', b.rival);
      box.querySelector('.bb-title')!.textContent = b.rival ? tr('DESAFÍO DE RIVAL') : b.title.toUpperCase();
      box.querySelector('.bb-name')!.textContent = b.name;
      this.bossBarState = { key, hp: b.hp, phase: b.phase, hitAt: 0 };
      void this.bossMug(box.querySelector('.bb-mug') as HTMLElement, b.name);
    }
    const st = this.bossBarState!;
    const phases = b.rival ? 2 : 3;
    const pctv = Math.max(0, Math.min(100, (b.hp / Math.max(1, b.maxHp)) * 100));
    (box.querySelector('.bb-fill') as HTMLElement).style.width = `${pctv}%`;
    (box.querySelector('.bb-ghost') as HTMLElement).style.width = `${pctv}%`;
    box.querySelector('.bb-pct')!.textContent = `${Math.ceil(pctv)}%`;
    box.querySelectorAll<HTMLElement>('.bb-tick').forEach((t, i) => { t.style.display = b.rival && i === 1 ? 'none' : ''; if (b.rival) t.style.left = '50%'; });
    const pipHtml = Array.from({ length: phases }, (_, i) => `<i class="${i < b.phase ? 'done' : i === b.phase ? 'now' : ''}"></i>`).join('') + `<span>${tr('FASE {x1}', { x1: b.phase + 1 })}</span>`;
    const ph = box.querySelector('.bb-phase') as HTMLElement;
    if (ph.dataset.v !== String(b.phase)) { ph.dataset.v = String(b.phase); ph.innerHTML = pipHtml; }
    box.classList.toggle('low', pctv <= 25);
    // evento Inazuma Rogue: la armadura de Bobby, una capa de acero sobre la vida
    let arm = box.querySelector('.bb-armor') as HTMLElement | null;
    if (b.armor != null) {
      if (!arm) { arm = document.createElement('i'); arm.className = 'bb-armor'; box.querySelector('.bb-bar')!.appendChild(arm); }
      arm.style.width = `${Math.max(0, b.armor) * pctv}%`;
      box.classList.toggle('armored', b.armor > 0);
    } else if (arm) { arm.remove(); box.classList.remove('armored'); }
    const now = performance.now();
    if (b.hp < st.hp && now - st.hitAt > 120) { st.hitAt = now; box.classList.remove('hit'); void box.offsetWidth; box.classList.add('hit'); }
    if (b.phase > st.phase && !fresh) {
      const pop = box.querySelector('.bb-pop') as HTMLElement;
      pop.textContent = b.rival ? tr('¡SE PONE SERIO!') : tr('¡FASE {x1}!', { x1: b.phase + 1 });
      pop.classList.remove('on'); void pop.offsetWidth; pop.classList.add('on');
      box.classList.remove('phase-up'); void box.offsetWidth; box.classList.add('phase-up');
    }
    st.hp = b.hp; st.phase = b.phase;
  }

  /**
   * 1.84 (author): the boss's portrait beside its health bar, wearing its own team's kit (the kit busts of its team, as
   * the player's portraits wear the player's kit); its plain mugshot when the team has no kit; nothing if not in the roster.
   */
  private async bossMug(el: HTMLElement, name: string) {
    el.innerHTML = ''; el.classList.remove('on');
    // evento Inazuma Rogue: el mugshot infectado del autor junto a la barra
    const rg = this.rogueMatch ? [...ROGUE_BY_ID.values()].find((c) => c.side === 'infectado' && c.name === name) : undefined;
    if (rg?.art.mugInfected) { el.innerHTML = `<img class="rg-bossmug" src="${rg.art.mugInfected}" alt="" style="image-rendering:pixelated">`; el.classList.add('on'); return; }
    const p = this.m.roster.find((x) => x.name === name);
    if (!p) return;
    const team = p.teams.find((t) => this.m.kits?.[t]?.group);
    let url: string | null = null;
    if (team && p.torso && this.m.atlases.portraits) {
      const kit = this.m.kits![team]!, key = `boss:${team}:${p.id}`;
      const torso = kit.bustKinds ? { ...p.torso, kind: kit.bustKinds[p.torso.kind === 2 ? 1 : 0] } : p.torso;
      if (!this.kitShots.has(key)) await this.drawKitPortrait(key, p.id, kit.group!, torso);
      url = this.kitShots.get(key) || null;
    }
    if (!el.isConnected) return;
    if (url) el.innerHTML = `<img src="${url}" alt="">`;
    else { const cv = this.mugCanvas(p.id); if (cv) el.appendChild(cv); else el.innerHTML = this.mug(p.id, 64); }
    el.classList.add('on');
  }

  /** 1.82: the alarm a moment before the boss enters (ArenaScene BOSS_WARN_SEC) */
  private bossWarnFx() {
    document.getElementById('bosswarn')?.remove();
    const strip = Array.from({ length: 8 }, () => '<span>⚠ PELIGRO</span>').join('');
    this.root.insertAdjacentHTML('beforeend', `<div class="boss-warn${this.save.settings.flashes ? '' : ' calm'}" id="bosswarn" aria-live="assertive">
      <i class="bw-vig"></i><div class="bw-band top"><div>${strip}${strip}</div></div><div class="bw-band bot"><div>${strip}${strip}</div></div>
      <div class="bw-center"><b>${tr('¡PELIGRO!')}</b><small>${tr('SE ACERCA EL JEFE')}</small></div></div>`);
    sfx('alarm');
    window.setTimeout(() => document.getElementById('bosswarn')?.classList.add('out'), BOSS_WARN_SEC * 1000);
    window.setTimeout(() => document.getElementById('bosswarn')?.remove(), BOSS_WARN_SEC * 1000 + 500);
  }

  /** 1.82: the boss's entrance card: a slanted red band sweeps in with its title and name */
  private bossIntroFx(b: { name: string; title: string; again: boolean }) {
    document.getElementById('bosswarn')?.remove();
    document.getElementById('bossintro')?.remove();
    this.root.insertAdjacentHTML('beforeend', `<div class="boss-intro" id="bossintro"><div class="bi-band"><i class="bi-stripes"></i>${this.uiPiece('vs', 'bi-vs')}
      <div class="bi-tx"><small>${b.again ? tr('¡VUELVE!') : tr('JEFE FINAL')} · ${esc(b.title.toUpperCase())}</small><b>${esc(b.name)}</b></div></div></div>`);
    sfx('bossdrop');
    window.setTimeout(() => document.getElementById('bossintro')?.remove(), 2700);
  }

  /** 1.82: the boss falls: a gold card while the explosions run, before the choice */
  private bossDefeatedFx() {
    document.getElementById('bossintro')?.remove();
    const bar = document.getElementById('boss');
    if (bar) bar.style.display = 'none'; // the scene holds still during the finale: the HUD would keep the last health
    this.bossBarState = null;
    this.root.insertAdjacentHTML('beforeend', `<div class="boss-intro boss-down" id="bossintro"><div class="bi-band"><i class="bi-stripes"></i>
      <div class="bi-tx"><small>${tr('VICTORIA')}</small><b>${tr('¡JEFE DERROTADO!')}</b></div></div></div>`);
    window.setTimeout(() => document.getElementById('bossintro')?.remove(), 1700);
  }

  private lastHudHp: number | null = null;
  /** v1.7: last HUD state, for the pause screen (combined techniques still to learn) */
  private lastHud: HudState | null = null;
  /** Navidad y Reyes: Jude Relojero's clock next to his portrait (one lens hand per mark, midnight and a gold flash at the
   *  chime) and the Kings' chest with its three offerings (oro, incienso, mirra) while the trio is on the pitch */
  private renderReyesHud(s: HudState) {
    const reyesOffering = (i: number, on: boolean) => `art/reyes/${['oro', 'incienso', 'mirra'][i]}_${on ? 'abierto' : 'cerrado'}.png`; // tools/reyes_cofres.py
    const r = s.reyes;
    let el = document.getElementById('reyeshud');
    if (!r || (!r.chest && !r.clock)) { el?.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'reyeshud'; el.className = 'reyes-hud'; (document.querySelector('#hud .cap-panel .vbars') ?? document.getElementById('hud'))?.appendChild(el); }
    const clock = r.clock, chime = !!clock && s.now - clock.chimeAt < 0.9;
    const lens = (marks: number) => `<span class="rh-lens"><i style="transform:rotate(${(marks / (clock?.max ?? 12)) * 360}deg)"></i></span>`;
    const html = (clock ? `<div class="rh-jude${chime ? ' chime' : ''}" title="${esc(tr('La duodécima campanada: a las {x1} marcas, las técnicas que recargan recuperan parte de lo que les falta', { x1: clock.max }))}">`
        + `<span class="rh-por" style="background-image:url(${this.coachTex(REYES_COACH)})"></span>${lens(chime ? 0 : clock.marks)}${lens(chime ? 0 : clock.marks)}`
        + `<b>${chime ? '12' : clock.marks}<small>/${clock.max}</small></b></div>` : '')
      + (r.chest ? `<div class="rh-chest${r.chest.ready ? ' ready' : ''}" title="${esc(tr('Cofre de los Reyes: la primera técnica de Melchor, Gaspar y Baltasar enciende su ofrenda; con las tres, el siguiente tiro de Baltasar es la Cabalgata de Oriente'))}">`
        + `<small>${r.chest.ready ? tr('¡CABALGATA!') : tr('COFRE')}</small>${r.chest.lit.map((on, i) => `<img class="rh-of rh-of${i}${on ? ' on' : ''}" src="${reyesOffering(i, on)}" alt="">`).join('')}</div>` : '');
    if (el.innerHTML !== html) el.innerHTML = html;
  }

  /** 3.2: Pupilas de Escarcha's snowflake next to Noah's portrait: one point lit in turquoise per charge, an orange
   *  centre when the six are there (his next shot sends the second wave) */
  private renderNoahHud(s: HudState) {
    const n = s.noah;
    const plate = n ? document.querySelector(`#hudteam [data-m="${n.id}"] .pl-head`) : null;
    let el = document.getElementById('noahflake');
    if (!n || !plate) { el?.remove(); return; }
    if (!el || el.parentElement !== plate) { el?.remove(); el = document.createElement('span'); el.id = 'noahflake'; el.className = 'noah-flake'; plate.appendChild(el); }
    const sig = `${n.charges}/${n.max}`;
    if (el.dataset.sig === sig) return;
    el.dataset.sig = sig;
    const full = n.charges >= n.max;
    const arm = (k: number) => {
      const a = (k * 60 - 90) * Math.PI / 180, x = 12 + Math.cos(a) * 10, y = 12 + Math.sin(a) * 10, on = k < n.charges;
      const bx = 12 + Math.cos(a) * 6, by = 12 + Math.sin(a) * 6, b1 = a + 0.7, b2 = a - 0.7;
      return `<g class="${on ? 'on' : ''}"><line x1="12" y1="12" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/><line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${(bx + Math.cos(b1) * 3).toFixed(1)}" y2="${(by + Math.sin(b1) * 3).toFixed(1)}"/><line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${(bx + Math.cos(b2) * 3).toFixed(1)}" y2="${(by + Math.sin(b2) * 3).toFixed(1)}"/></g>`;
    };
    el.classList.toggle('full', full);
    el.title = tr('Pupilas de Escarcha: {x1}/{x2} cargas', { x1: n.charges, x2: n.max });
    el.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22">${Array.from({ length: 6 }, (_, k) => arm(k)).join('')}<circle cx="12" cy="12" r="2.6" class="c"/></svg>`;
  }

  private renderHud(s: HudState) {
    this.lastHud = s;
    const ch = document.getElementById('combohud');
    if (ch) {
      // v1.7: combinations within reach (everyone on the pitch) show how many participants already have their level
      const goals = s.comboGoals.filter((g) => g.complete).map((g) => {
        const ok = g.parts.filter((p) => p.have >= p.need).length;
        return `<div class="combo-chip goal${g.ready ? ' ready' : ''}" title="${esc(g.parts.map((p) => `${p.player}: ${(!p.anyTech && p.tech) || p.bestTech || tr('su mejor técnica')} Nv ${p.have}/${p.need}`).join(' · '))}">🔗 <b>${esc(tTech(g.name))}</b> ${g.ready ? tr('¡lista!') : `${ok}/${g.parts.length}`}</div>`;
      }).join('');
      const html = s.combos.map((c) => `<div class="combo-chip${c.cd <= 0.02 ? ' ready' : ''}"><b>${esc(c.name)}</b>${this.comboTag(c.name, c.level)}<i style="width:${Math.round((1 - c.cd) * 100)}%"></i></div>`).join('') + goals;
      if (ch.innerHTML !== html) ch.innerHTML = html;
    }
    const rev = document.getElementById('revchip');
    if (rev) {
      const txt = `${s.revives}/${s.reviveMax}`;
      if (rev.dataset.v !== txt) { rev.dataset.v = txt; rev.querySelector('b')!.textContent = txt; rev.classList.toggle('none', s.revives <= 0); }
    }
    const hud = document.getElementById('hud');
    if (!hud) return;
    const pct = (a: number, b: number) => `${Math.max(0, Math.min(100, (a / Math.max(1, b)) * 100))}%`;
    const hp = document.getElementById('hpbar')!;
    const w = pct(s.hp, s.maxHp);
    (hp.querySelector('.fill') as HTMLElement).style.width = w;
    (hp.querySelector('.ghost') as HTMLElement).style.width = w;
    hp.querySelector('span')!.textContent = `${Math.max(0, Math.ceil(s.hp))} / ${s.maxHp}`;
    const low = s.hp / s.maxHp < 0.3;
    hp.classList.toggle('low', low);
    document.getElementById('crittag')?.classList.toggle('on', low);
    // a big hit (8% of max health or more) shakes the bar; the ghost part shows what was just lost
    const lost = (this.lastHudHp ?? s.hp) - s.hp;
    if (lost >= s.maxHp * 0.08) { hp.classList.remove('hit'); void hp.offsetWidth; hp.classList.add('hit'); }
    this.lastHudHp = s.hp;
    hp.classList.toggle('shielded', s.shield > 0);
    hp.classList.toggle('healed', s.now - (s.healAt ?? -10) < 0.5); // 2.0: the bar glows green on a heal
    (document.querySelector('#xpbar i') as HTMLElement).style.width = pct(s.xp, s.xpNext);
    document.getElementById('xptext')!.textContent = `${s.xp} / ${s.xpNext} EXP`;
    const badge = document.getElementById('lvbadge')!;
    if (badge.lastElementChild!.textContent !== String(s.level)) {
      badge.lastElementChild!.textContent = String(s.level);
      for (const el of [badge, document.getElementById('xpbar')!]) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
    }
    const stat = (id: string, text: string, digits = false) => {
      const el = document.getElementById(id)!;
      if (el.dataset.v === text) return;
      el.dataset.v = text;
      if (digits) el.innerHTML = this.digitsHtml(text); else el.textContent = text; // 2.11: the saga's digits
      el.classList.remove('pop');
      void el.offsetWidth;
      el.classList.add('pop');
    };
    stat('runcoins', s.runCoins ? `◉ +${s.runCoins}` : '', true);
    // pre-2.0: the partner's chip (name, health, down), and this player's own «down» state
    const co = this.arena()?.coopHud();
    if (co) {
      let el = document.getElementById('coophud');
      if (!el) { el = document.createElement('div'); el.id = 'coophud'; el.className = 'coop-hud'; (document.querySelector('#hud .cap-panel .vbars') ?? document.getElementById('hud'))?.appendChild(el); }
      const pct = Math.round((co.hp / Math.max(1, co.max)) * 100);
      // IDEA-45F61B95: seconds left of a revive, «seleccionando», and the partner's Auras and combined techniques in small
      const left = (k: number) => `${(3 * (1 - Math.min(1, k))).toFixed(1)} s`;
      // 1.91: on phones the chip folds into one line (name, bar, ✦/🔗 counts); the Aura and combo rows only on big screens
      el.classList.toggle('off', !co.connected);
      const counts = (co.meta.auras.length ? `✦${co.meta.auras.length}` : '') + (co.meta.combos.length ? ` 🔗${co.meta.combos.length}` : '');
      const html = `<small>${co.connected ? tr('COMPAÑERO') : tr('DESCONECTADO')}</small><b>${co.connected ? '' : '<span class="ch-ic">⚠</span>'}${esc(co.name)}${co.picking ? ' <span class="ch-pick">✋<span class="ch-pt"> seleccionando…</span></span>' : ''}</b><i class="ch-bar${co.down ? ' down' : ''}"><i style="width:${co.down ? 0 : pct}%"></i></i>${counts ? `<span class="ch-n">${counts.trim()}</span>` : ''}`
        + (co.down ? `<em>${co.partnerRevive > 0 ? tr('Levantándolo · {left}', { left: left(co.partnerRevive) }) : tr('¡Ha caído! Ve a su lado (3 s)')}</em>` : '')
        + (co.meDown ? `<em class="me">${tr('Has caído · {x1}', { x1: co.revive > 0 ? `te levantan · ${left(co.revive)}` : tr('espera a tu compañero') })}</em>` : '')
        + (co.meta.auras.length ? `<span class="ch-row">${co.meta.auras.map((a) => `<i class="ch-aura" style="--ec:${a.element ? ELEMENT_COLOR[a.element] ?? '#c9a0ff' : '#c9a0ff'}" title="${esc(a.carrier)}">✦ ${esc(a.name)}</i>`).join('')}</span>` : '')
        + (co.meta.combos.length ? `<span class="ch-row">${co.meta.combos.map((c) => `<i class="ch-combo">🔗 ${esc(c.name)}${this.comboTag(c.name, c.level)}</i>`).join('')}</span>` : '');
      if (el.innerHTML !== html) el.innerHTML = html;
    }
    this.renderReyesHud(s); // Navidad y Reyes
    this.renderNoahHud(s); // 3.2: Noah Froste's snowflake
    stat('runtokens', s.runTokens ? `+${s.runTokens}` : '');
    // Fix 1.31: the synergies as big chips (icon, bonus, progress to the next step); a chip pops when it goes up
    const syn = s.synergies ?? [];
    const synKey = syn.map((x) => `${x.key}:${x.count}:${x.bonus}`).join('|');
    const resEl = document.getElementById('reson')!;
    if (resEl.dataset.k !== synKey) {
      const before = new Map((resEl.dataset.k ?? '').split('|').filter(Boolean).map((k) => { const [a, , b] = k.split(':'); return [a, Number(b)] as [string, number]; }));
      resEl.dataset.k = synKey;
      resEl.innerHTML = syn.map((x) => {
        const ec = x.element ? ELEMENT_COLOR[x.element] ?? '#ffe27a' : x.kind === 'quimica' ? '#7dff9a' : '#ffe27a';
        const icon = x.kind === 'quimica' ? '<span class="syn-ic">♜</span>' : x.element ? `<span class="syn-ic">${elementIcon(x.element, 18)}</span>` : '';
        const pips = Array.from({ length: x.goal }, (_, i) => `<i class="${i < x.count ? 'on' : ''}"></i>`).join('');
        const up = x.bonus > (before.get(x.key) ?? 0) ? ' up' : '';
        return `<div class="syn-chip${x.bonus > 0 ? ' on' : ''}${up}" style="--ec:${ec}" title="${esc(x.hint)}">${icon}<span class="syn-txt"><small>${esc(x.label)}</small><span class="syn-pips">${pips}</span></span><b>${x.bonus > 0 ? `+${Math.round(x.bonus * 100)}%` : `${x.count}/${x.goal}`}</b></div>`;
      }).join('');
    }
    // the captain panel grows (Revivir row, small screens): the chips always sit right under it, never over kills/coins
    const capPanel = document.querySelector<HTMLElement>('#hud .cap-panel');
    // 2.0: the UI is zoomed on phones (#ui zoom): screen rects are divided by it before they become CSS tops
    const uiZoom = parseFloat(getComputedStyle(this.root).zoom) || 1;
    if (capPanel && resEl.offsetParent) {
      const top = Math.round((capPanel.getBoundingClientRect().bottom - resEl.offsetParent.getBoundingClientRect().top) / uiZoom + 6);
      if (resEl.dataset.top !== String(top)) { resEl.dataset.top = String(top); resEl.style.setProperty('top', `${top}px`, 'important'); }
    }
    // 2.0: phone portrait: clock, formations and pause go right under the captain panel, the minimap under them
    const topRight = document.querySelector<HTMLElement>('#hud .top-right'), mm = document.getElementById('minimap');
    if (capPanel && topRight?.offsetParent && matchMedia('(max-width: 620px) and (min-height: 521px)').matches) {
      const top = Math.round((capPanel.getBoundingClientRect().bottom - topRight.offsetParent.getBoundingClientRect().top) / uiZoom + 6);
      if (topRight.dataset.top !== String(top)) { topRight.dataset.top = String(top); topRight.style.setProperty('top', `${top}px`, 'important'); }
      if (mm) { const mt = Math.round((topRight.getBoundingClientRect().bottom - topRight.offsetParent.getBoundingClientRect().top) / uiZoom + 6); if (mm.dataset.top !== String(mt)) { mm.dataset.top = String(mt); mm.style.setProperty('top', `${mt}px`, 'important'); } }
    } else if (topRight?.dataset.top) { delete topRight.dataset.top; topRight.style.removeProperty('top'); if (mm) { delete mm.dataset.top; mm.style.removeProperty('top'); } }
    // pre-2.0: the partner's chip makes the captain panel taller; the event box goes under the panel and the chips
    const altEl = document.getElementById('altar');
    if (co && capPanel && altEl?.offsetParent) {
      const low = Math.max(capPanel.getBoundingClientRect().bottom, resEl.childElementCount ? resEl.getBoundingClientRect().bottom : 0);
      const top = Math.round((low - altEl.offsetParent.getBoundingClientRect().top) / uiZoom + 6);
      if (altEl.dataset.top !== String(top)) { altEl.dataset.top = String(top); altEl.style.setProperty('top', `${top}px`, 'important'); }
    }
    // 2.11: the knock-outs in the saga's digits (redrawn only when they change); the clock keeps its own text (author)
    const setDigits = (el: HTMLElement, text: string, colour: 'naranja' | 'morado') => { if (el.dataset.v !== text) { el.dataset.v = text; el.innerHTML = this.digitsHtml(text, colour); } };
    document.getElementById('clocktxt')!.textContent = s.endless ? `∞ ${fmtTime(s.endless.sec)} · ${s.endless.phase}` : `${fmtTime(s.timeSec)} / ${fmtTime(s.durationSec)}`;
    // v1.4: the clock fills up towards the boss and warms up in the last minute
    (document.getElementById('clockbar') as HTMLElement).style.width = `${s.endless ? 100 : Math.min(100, s.timeSec / Math.max(1, s.durationSec) * 100)}%`;
    document.getElementById('clock')!.classList.toggle('late', !s.endless && s.durationSec - s.timeSec < 60);
    setDigits(document.getElementById('kills')!, `✖ ${s.kills}`, 'morado');
    this.root.querySelectorAll<HTMLElement>('#fbtns button').forEach((b) => b.classList.toggle('on', b.dataset.f === s.formation));
    this.renderUlts(s);
    const F = FORMATIONS[s.formation];
    const dmg = Math.round((F.damageMult - 1) * 100), taken = Math.round((F.damageTakenMult - 1) * 100);
    document.getElementById('fdesc')!.textContent = dmg || taken ? tr('Daño {x1}{dmg}% · recibido {x2}{taken}%', { x1: dmg >= 0 ? '+' : '', dmg, x2: taken >= 0 ? '+' : '', taken }) : tr('Sin modificadores');
    this.renderBossBar(s);
    this.renderRogueObj(s); // evento Inazuma Rogue
    const want = s.boss ? 'boss' : s.timeSec > s.durationSec * 0.5 ? 'run2' : 'run';
    if (want !== this.lastMusicCtx) { this.lastMusicCtx = want; setMusicContext(want); }
    const alt = document.getElementById('altar')!;
    this.renderEvent(s, alt);
    const labels: Record<string, string> = { escudo: 'Escudo', xp: tr('Exp ×2'), dano: tr('Daño +50%'), recarga: tr('Recarga -40%'), velocidad: tr('Velocidad +30%') };
    document.getElementById('buffs')!.innerHTML = s.buffs.map((b) => `<span class="buff b-${b.id}"><i style="width:${b.left / b.total * 100}%"></i>${b.label ?? labels[b.id] ?? DROPS.find((d) => d.id === b.id)?.label ?? ''}</span>`).join('')
      + (s.alius ?? []).map((b) => `<span class="buff b-alius"><i style="width:${Math.min(1, b.left / b.total) * 100}%"></i>${esc(b.label)}</span>`).join(''); // 3.0
    // 3.0 (author: «que se vean bien las interfaces»): on narrow screens the buffs (the Resonancia Alius is always there)
    // went over the captain's panel and the minimap over the pause button: each one goes right under the other
    if (window.matchMedia('(max-width: 900px), (max-height: 520px)').matches) {
      const vit = this.root.querySelector('.vitals')?.getBoundingClientRect(), pause = document.getElementById('pausebtn')?.getBoundingClientRect();
      if (vit) document.getElementById('buffs')!.style.top = `${Math.round(vit.bottom + 6)}px`;
      const mm = document.getElementById('minimap');
      if (mm && !mm.dataset.top && pause && window.matchMedia('(max-width: 760px)').matches && !window.matchMedia('(max-height: 520px)').matches) { mm.style.top = `${Math.round(pause.bottom + 6)}px`; mm.style.right = '10px'; mm.style.left = 'auto'; }
    }
    document.getElementById('hurt')!.classList.toggle('on', this.save.settings.flashes && s.now - s.hurtAt < 0.12);
    if (s.formationChangedAt > 0 && s.formationChangedAt !== this.lastBannerAt) {
      this.lastBannerAt = s.formationChangedAt;
      document.getElementById('bannerbox')!.innerHTML = `<div class="banner">${tr('{FORMATION_ICON} FORMACIÓN {toUpperCase}', { FORMATION_ICON: FORMATION_ICON(s.formation, 34), toUpperCase: F.label.toUpperCase() })}</div>`;
    }
    const key = `${s.team.map((t) => t.id).join(',')}|${s.ults?.[0]?.playerId ?? ''}`; // 2.0: and which spirit is the active one
    const teamEl = document.getElementById('hudteam')!;
    if (key !== this.hudTeamKey) {
      this.hudTeamKey = key;
      const slots = Array.from({ length: MAX_TEAM }, (_, i) => s.team[i]);
      teamEl.innerHTML = slots.map((t, i) => {
        if (!t) return `<div class="plate empty" title="${tr('Ficha al subir de nivel')}"><b>+</b><span>${tr('Ficha al subir de nivel')}</span></div>`;
        const p = this.byId.get(t.id)!;
        // 2.0: an awakened warrior spirit shows on the plate (its portrait, its level, its colour round the face)
        const k = keshinOf(t.id), klv = k ? keshinLevel(this.save, t.id) : 0;
        // (author) the active spirit is the leftmost one: its plate says ULTI; the others give only their passive
        const active = !!k && klv > 0 && s.ults?.[0]?.playerId === t.id;
        const eg = k && klv ? `<span class="pl-eg" title="${tr('{kName} · nivel {x1} · {x2}', { kName: esc(k.name), x1: KESHIN_LABEL[klv], x2: active ? tr('activo: su definitiva con R') : tr('solo su pasiva (el activo es el de más a la izquierda)') })}">${this.egArt(k)}${klv >= 2 ? this.egLevel(klv, 11) : ''}</span><b class="pl-egtag">${active ? '★ ULTI · R' : tr('PASIVA')}</b>` : '';
        return `<div class="plate${i === 0 ? ' cap' : ''}${eg ? ` has-eg ${active ? 'eg-active' : 'eg-passive'}` : ''}" data-m="${t.id}" style="--rc:${RARITY_COLOR[p.rarity]};--ec:${ELEMENT_COLOR[String(p.element)] ?? '#ccc'}${k ? `;--kc:${k.color}` : ''}">
          <div class="pl-head"><span class="pl-mug">${this.mug(t.id, 40)}</span>${eg}${i === 0 ? '<span class="pl-c">C</span>' : ''}
          <span class="pl-elem" title="${esc(tEl(p.element))}">${elementIcon(String(p.element), 18)}</span>
          <span class="pl-name">${esc(p.name)}<small>${POS_LABEL[p.position]} · ${esc(tEl(p.element))}</small></span>${t.aura ? `<span class="pl-aura" title="${tr('Aura: {auraName}', { auraName: esc(t.aura.name) })}">${this.mug(t.aura.id, 40)}</span>` : ''}</div>
          ${t.techs.map((_, k) => `<div class="pl-tech" data-k="${k}"><span class="pl-icon"><i class="cd"></i></span><span class="pl-tn"></span><span class="pl-pips"></span></div>`).join('')}</div>`;
      }).join('');
    }
    s.team.forEach((t) => {
      const el = teamEl.querySelector(`[data-m="${t.id}"]`);
      if (!el) return;
      el.querySelectorAll<HTMLElement>('.pl-tech').forEach((c) => {
        const k = Number(c.dataset.k);
        const tc = t.techs[k];
        const sig = tc ? `${tc.name}|${tc.level}|${tc.evolution}|${tc.combo ?? ''}|${tc.comboNeed ?? ''}` : '';
        if (c.dataset.sig !== sig) {
          c.dataset.sig = sig;
          c.classList.toggle('free', !tc);
          c.classList.toggle('combo', !!tc?.combo); // v1.7: raise this one to unlock a combined technique
          c.title = tc?.combo ? tr('Súbela a Nv {x1} para desbloquear {combo}', { x1: tc.comboNeed ?? '?', combo: tc.combo }) : '';
          c.classList.toggle('aura', !!tc?.aura); // v1.5: inherited from the Aura
          (c.querySelector('.pl-tn') as HTMLElement).innerHTML = tc ? `<span class="tn-row"><span class="tn-txt">${esc(tTech(tc.name))}</span>${this.evoTag(tc.evolution)}${tc.combo && tc.comboNeed ? `<em class="pl-need">${tr('🔗Nv{comboNeed}', { comboNeed: tc.comboNeed })}</em>` : ''}</span>` : tr('Ranura libre');
          (c.querySelector('.pl-pips') as HTMLElement).innerHTML = tc ? Array.from({ length: MAX_TECH_LEVEL }, (_, n) => `<i class="${n < tc.level ? 'on' : ''}"></i>`).join('') : '';
          c.querySelector('.pl-icon .icon')?.remove();
          if (tc) (c.querySelector('.pl-icon') as HTMLElement).insertAdjacentHTML('afterbegin', this.icon(ICON.manual[tc.type], 1.25));
        }
        if (tc) {
          (c.querySelector('.cd') as HTMLElement).style.setProperty('--p', `${Math.round(tc.cd * 100)}%`);
          c.classList.toggle('ready', tc.cd < 0.02);
        }
        if (s.upgraded && s.upgraded.playerId === t.id && s.upgraded.slot === k && s.now - s.upgraded.at < 1.2) c.classList.add('up');
        else c.classList.remove('up');
      });
    });
  }

  /** 1.81: the logo of a technique level step (+1, N3, S, ∞, GO...), or its text when the logo is missing */
  /** IDEA-B1D93E8F: a combined technique's level as its logo (level 1 has none) */
  private comboTag(name: string, level: number) {
    const d = COMBOS.find((x) => x.name === name);
    return d ? this.evoTag(comboLabel(d.power, level)) : level > 1 ? ` Nv ${level}` : '';
  }
  private evoTag(label: string, big = false) {
    if (!label) return '';
    const src = this.m.evoIcons?.[label];
    return src ? `<img class="evo-ic${big ? ' big' : ''}" src="${src}" alt="${esc(label)}" title="${esc(label)}">` : `<span class="evo-tx">${esc(label)}</span>`;
  }

  private statDiff(t: Technique, from: number) {
    const rows = t.type === 'talento' ? talentChanges(t.id, from) : statChanges(t, from);
    return `<table class="diff">${rows.map((r) => `<tr><td>${r.label}</td><td>${r.from}</td><td>${r.from ? '»' : ''}</td><td><b>${r.to}</b></td></tr>`).join('')}</table>`;
  }

  /** Before accepting: what it is. During: goal, progress, time, how it is won and lost. */
  private renderEvent(s: HudState, alt: HTMLElement) {
    const a = s.altar, card = document.getElementById('eventcard')!;
    const key = a ? `${a.type}|${a.state}|${a.inside}` : '';
    if (key !== this.eventKey) {
      this.eventKey = key;
      card.classList.toggle('on', !!a && a.state === 'idle' && a.inside);
      card.innerHTML = '';
      if (a?.state === 'idle' && a.inside) {
        const i = ALTAR_INFO[a.type], r = a.rival;
        card.innerHTML = `<div class="ev-head"><span class="ev-ic" style="color:#${ALTAR_COLOR[a.type].toString(16).padStart(6, '0')}">${ALTAR_ICON[a.type]}</span><div><b>${esc(a.label)}</b><small class="ev-d ev-${i.difficulty === 'Difícil' ? 'hard' : i.difficulty === 'Media' ? 'mid' : 'easy'}">${i.difficulty}</small></div></div>
          ${r ? `<div class="ev-rival">${r.id ? this.mug(r.id, 56) : ''}<div><b>${esc(r.name)}</b>${r.team ? `<small>${esc(teamLabel(r.team))}</small>` : ''}</div></div>` : ''}
          <p>${esc(i.description)}</p><dl><dt>${tr('Objetivo')}</dt><dd>${esc(a.task)}${a.goal > 1 ? ` (${a.goal})` : ''}</dd><dt>${tr('Tiempo')}</dt><dd>${Math.ceil(a.timeLeft)} s</dd><dt>${tr('Premio')}</dt><dd>${esc(ALTAR_REWARD[a.type])}</dd><dt>${tr('Fallas si')}</dt><dd>${esc(i.fail)}</dd></dl>
          <button class="btn" id="evgo">${tr('Aceptar{x1}', { x1: document.body.classList.contains('touch') ? '' : ' <kbd>E</kbd>' })}</button>`;
        card.querySelector('#evgo')!.addEventListener('click', () => this.arena()?.acceptAltar());
      }
    }
    const text = !a ? '' : a.state === 'idle' ? `${ALTAR_ICON[a.type]} ${a.label} · a ${a.dist} m · ${Math.ceil(a.waitLeft)} s` : '';
    if (!a || a.state === 'idle') { if (alt.textContent !== text) alt.textContent = text; }
    else {
      const seconds = ALTAR_MODE[a.type] === 'tiempo' || ALTAR_MODE[a.type] === 'tiempo-dentro';
      const prog = seconds ? `${Math.floor(a.progress)}/${Math.ceil(a.goal)} s` : `${Math.floor(a.progress)}/${a.goal}`;
      const html = `<b>${ALTAR_ICON[a.type]} ${esc(a.label)}</b><span class="ev-t">${Math.ceil(a.timeLeft)} s</span><div class="ev-goal">${esc(a.task)} · ${prog}</div><div class="ev-bar"><i style="width:${Math.min(100, a.progress / a.goal * 100)}%"></i></div><small>${tr('Falla si: {x1}', { x1: esc(ALTAR_INFO[a.type].fail) })}</small>`;
      if (alt.innerHTML !== html) alt.innerHTML = html;
    }
    alt.classList.toggle('on', !!a);
    alt.classList.toggle('active', a?.state === 'active');
  }

  private eventCard(r: { ok: boolean; title: string; detail: string }) {
    const box = document.getElementById('eventresult');
    if (!box) return;
    box.className = `event-result show ${r.ok ? 'ok' : 'bad'}`;
    box.innerHTML = `<b>${r.ok ? tr('¡DESAFÍO SUPERADO!') : tr('Desafío fallido')}</b><span>${esc(r.title)}</span><em>${esc(r.detail)}</em>`;
    window.clearTimeout(this.eventTimer);
    this.eventTimer = window.setTimeout(() => { box.className = 'event-result'; }, 3200);
  }

  /** pre-2.0 (IDEA-45F61B95): a pill on top of everything (the cards too) while the partner chooses his card */
  private coopPickingPill(name: string | null) {
    let el = document.getElementById('coop-pick');
    if (!name) { el?.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'coop-pick'; el.className = 'coop-pick'; document.body.appendChild(el); }
    el.innerHTML = `<i class="cp-dots"><b></b><b></b><b></b></i><span><b>${esc(name)}</b> ${tr('está seleccionando…')}</span>`;
  }

  /** Minimap and, for what is off screen, up to three arrows: the most important first, the nearest of each kind. */
  private renderMarkers(m: MarkerState) {
    const cv = document.getElementById('minimap') as HTMLCanvasElement | null, marks = document.getElementById('marks');
    if (!cv || !marks) return;
    const ctx = cv.getContext('2d')!, W = cv.width, H = cv.height, sx = W / m.world.w, sy = H / m.world.h;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#06204acc'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#ffffff55'; ctx.strokeRect(m.view.x * sx, m.view.y * sy, m.view.w * sx, m.view.h * sy);
    const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
    for (const p of m.pois) {
      ctx.fillStyle = hex(p.color);
      const r = p.priority >= 3 ? 4 : 3;
      ctx.fillRect(p.x * sx - r / 2, p.y * sy - r / 2, r, r);
      if (p.priority >= 3) { ctx.strokeStyle = hex(p.color); ctx.strokeRect(p.x * sx - 5, p.y * sy - 5, 10, 10); } // events stand out
    }
    ctx.fillStyle = '#fff'; ctx.fillRect(m.player.x * sx - 2, m.player.y * sy - 2, 4, 4);
    for (const p of m.pois) if (p.kind === 'companero') { // pre-2.0: the partner, a ringed dot above the rest
      ctx.fillStyle = hex(p.color); ctx.beginPath(); ctx.arc(p.x * sx, p.y * sy, 3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke();
    }
    const off = m.pois.filter((p) => p.x < m.view.x || p.x > m.view.x + m.view.w || p.y < m.view.y || p.y > m.view.y + m.view.h);
    const dist = (p: Poi) => Math.hypot(p.x - m.player.x, p.y - m.player.y);
    const bestOfKind = [...new Map(off.sort((a, b) => dist(a) - dist(b)).reverse().map((p) => [p.kind, p])).values()].sort((a, b) => b.priority - a.priority).slice(0, 3);
    const w = m.view.screenW, h = m.view.screenH, cx = w / 2, cy = h / 2;
    marks.innerHTML = bestOfKind.map((p) => {
      const ang = Math.atan2(p.y - m.player.y, p.x - m.player.x);
      const k = Math.min((cx - 46) / (Math.abs(Math.cos(ang)) || 1e-6), (cy - 56) / (Math.abs(Math.sin(ang)) || 1e-6));
      const left = cx + Math.cos(ang) * k, top = cy + Math.sin(ang) * k;
      return `<div class="edge-mark" style="left:${left | 0}px;top:${top | 0}px;--c:${hex(p.color)}"><i style="transform:translate(${(Math.cos(ang) * 28) | 0}px,${(Math.sin(ang) * 28) | 0}px) rotate(${ang}rad)">▶</i><b>${esc(p.icon)}</b><small>${Math.round(dist(p) / 32)} m</small></div>`;
    }).join('');
  }

  private cardHtml(c: Card, i: number) {
    const html = this.cardHtmlBase(c, i);
    // v1.7: a card that brings a combined technique closer says which one and what it still needs
    const hints = (c.kind === 'upgrade' || c.kind === 'learn') ? c.combo ?? [] : [];
    if (!hints.length) return html;
    const tag = `<div class="lv-combo">${hints.map((h) => `<span class="${h.reaches ? 'done' : ''}">🔗 <b>${esc(h.name)}</b> ${h.reaches ? tr('· ¡la desbloquea!') : `· pide Nv ${h.need}`}</span>`).join('')}</div>`;
    return html.replace('class="lvcard ', 'class="lvcard for-combo ').replace(/<\/button>$/, `${tag}</button>`);
  }
  private cardHtmlBase(c: Card, i: number) {
    const runP = (id: number) => this.runById.get(id) ?? this.byId.get(id)!;
    const auraTag = (p: RosterEntry) => p.aura ? `<div class="lv-aura">${tr('✦ Aura: {auraName}', { auraName: esc(p.aura.name) })}</div>` : '';
    if (c.kind === 'recruit') {
      const p = runP(c.playerId);
      // Fix 1.41 (author): the card shows the technique he really starts with (the one chosen in Mi Equipo), not his first one
      const start = p.techniques[this.startOf(this.byId.get(p.id) ?? p)] ?? p.techniques[0];
      // 2.0: a footballer with an awakened spirit says so on the card: its portrait, and whether it will be the active one
      const k = keshinOf(p.id), klv = k ? keshinLevel(this.save, p.id) : 0;
      const egBox = k && klv ? `<div class="lv-eg" style="--kc:${k.color}"><span class="lv-eg-art">${this.egArt(k)}</span><span class="lv-eg-tx"><small>${tr('ESPÍRITU GUERRERO{x1}', { x1: klv >= 2 ? ` · ${KESHIN_LABEL[klv]}` : '' })}</small><b>${esc(k.name)}</b>
        <em>${this.ultActiveId === null ? tr('★ Será tu EG activo: {x1} con R', { x1: esc(techFor(k, klv).name) }) : `Pasiva: ${esc(k.passive.name)}`}</em></span></div>` : '';
      return `<button class="lvcard recruit${egBox ? ' has-eg' : ''}" data-i="${i}" style="--rc:${RARITY_COLOR[p.rarity]}${k ? `;--kc:${k.color}` : ''}"><div class="lv-ribbon">${egBox ? tr('¡FICHAJE CON ESPÍRITU!') : tr('¡NUEVO FICHAJE!')}</div>
        <div class="lv-type">${tr('FICHAJE · {rar}', { rar: this.rar(p) })}</div><div class="lv-art">${egBox ? `<span class="lv-art-eg">${this.egArt(k!)}</span>` : ''}${this.mug(p.id, 128)}<span class="minisprite">${charCanvas(p.id, 2, 12)}</span></div>
        <div class="lv-name">${esc(p.name)}</div><div class="lv-sub">${POS_LABEL[p.position]} · ${this.elem(p)}</div>
        <div class="lv-techs">${[start].filter(Boolean).map((t) => `<div>${this.icon(ICON.manual[t.type], 1.5)} ${esc(tTech(t.name))} <small>${TYPE_LABEL[t.type]}</small></div>`).join('')}</div>${auraTag(p)}${egBox}</button>`;
    }
    if (c.kind === 'upgrade') {
      const p = runP(c.playerId);
      const t = p.techniques[c.tech];
      const pips = Array.from({ length: MAX_TECH_LEVEL }, (_, k) => `<i class="${k < c.toLevel - 1 ? 'on' : k === c.toLevel - 1 ? 'new' : ''}"></i>`).join('');
      const evo = evolvesAt(t, c.toLevel - 1);
      const now = evolutionLabel(t, c.toLevel - 1);
      return `<button class="lvcard upgrade${evo ? ' evolves' : ''}" data-i="${i}" style="--rc:${RARITY_COLOR[p.rarity]}">${evo ? `<div class="lv-ribbon">${tr('¡EVOLUCIÓN {evoTag}!', { evoTag: this.evoTag(evo) })}</div>` : ''}
        <div class="lv-type">${tr('{x1}MEJORA · {x2}', { x1: t.aura !== undefined ? tr('AURA · ') : '', x2: TYPE_LABEL[t.type].toUpperCase() })}</div>
        <div class="lv-art">${this.mug(p.id, 96)}${this.techBadge(t)}</div>
        <div class="lv-name">${esc(tTech(t.name))}${this.evoTag(now)}</div><div class="lv-sub">${esc(p.name)}</div>${this.techChips(t)}
        <div class="lv-level">${this.evoTag(evolutionLabel(t, c.toLevel - 1), true) || 'Base'} <span>»</span> <b>${this.evoTag(evolutionLabel(t, c.toLevel), true) || `Nv ${c.toLevel}`}</b><span class="pips">${pips}</span></div>
        ${this.statDiff(t, c.toLevel - 1)}</button>`;
    }
    if (c.kind === 'learn') {
      const p = runP(c.playerId);
      const t = p.techniques[c.tech];
      return `<button class="lvcard learn${t.aura !== undefined ? ' from-aura' : ''}" data-i="${i}" style="--rc:${RARITY_COLOR[p.rarity]}"><div class="lv-ribbon">${t.aura !== undefined ? tr('TÉCNICA DEL AURA · {x1}', { x1: esc(p.aura?.name ?? '') }) : tr('SEGUNDA TÉCNICA')}</div>
        <div class="lv-type">${tr('APRENDER · {x1}', { x1: TYPE_LABEL[t.type].toUpperCase() })}</div>
        <div class="lv-art">${this.mug(p.id, 96)}${this.techBadge(t)}</div>
        <div class="lv-name">${esc(tTech(t.name))}</div><div class="lv-sub">${tr('{pName} · poder {power} · Nv 1/{MAX_TECH_LEVEL}', { pName: esc(p.name), power: t.power, MAX_TECH_LEVEL })}</div>${this.techChips(t)}
        <div class="lv-desc">${esc(t.description)}</div></button>`;
    }
    if (c.kind === 'combo') {
      const d = COMBOS.find((x) => x.id === c.id)!;
      const ids = d.needs.map((n) => this.m.roster.find((p) => p.name === n.player)?.id).filter((x): x is number => x !== undefined);
      const t = { id: 0, name: d.name, description: '', type: 'tiro', element: d.element, power: d.power, cost: 0, unlockLevel: 1, growth: null } as unknown as Technique;
      return `<button class="lvcard combo" data-i="${i}" style="--rc:#ffe24a"><div class="lv-ribbon">${c.toLevel === 1 ? tr('¡TÉCNICA COMBINADA!') : tr('MEJORA COMBINADA')}</div>
        <div class="lv-type">${tr('COMBINADA · RANURA ESPECIAL')}</div>
        <div class="lv-art combo-art">${ids.map((id) => this.mug(id, 64)).join('')}${this.techBadge(t, 2)}</div>
        <div class="lv-name">${esc(d.name)}${this.evoTag(comboLabel(d.power, c.toLevel))}</div><div class="lv-sub">${esc(d.needs.map((n) => n.player).join(' + '))}</div>${this.techChips(t)}
        ${c.toLevel > 1 ? `<div class="lv-level">${this.evoTag(comboLabel(d.power, c.toLevel - 1), true) || 'Base'} <span>»</span> <b>${this.evoTag(comboLabel(d.power, c.toLevel), true)}</b></div>` : ''}
        ${c.toLevel > 1 ? this.comboGains(d, c.toLevel) : `<div class="lv-desc">${tr('Se lanza sola mientras estén todos en el campo. No ocupa ninguna ranura de técnica.')}</div>`}</button>`;
    }
    if (c.kind === 'stat' || c.kind === 'passive') {
      const d = modDef(c.id)!;
      return `<button class="lvcard ${c.kind}" data-i="${i}"><div class="lv-type">${c.kind === 'stat' ? tr('ESTADÍSTICA DEL EQUIPO') : tr('OBJETO PASIVO')}</div>
        <div class="lv-art">${this.icon(d.icon, 5)}</div><div class="lv-name">${esc(d.label)}</div><div class="lv-sub">${esc(d.description)}</div></button>`;
    }
    return `<button class="lvcard heal" data-i="${i}"><div class="lv-type">${tr('RECUPERACIÓN')}</div><div class="lv-art">${this.icon(ICON.riceBall, 5)}</div>
      <div class="lv-name">${tr('Bola de arroz')}</div><div class="lv-sub">${tr('Recupera {x1}% de la vida del capitán', { x1: Math.round(c.amount * 100) })}</div></button>`;
  }

  private levelUpModal(cards: Card[], rerolls: number, reroll: () => Card[], level: number): Promise<Card> {
    return new Promise((resolve) => {
      let chosen = false;
      const shownAt = performance.now();
      const pick = (el: HTMLElement, cs: Card[], auto = false) => {
        if (chosen) return;
        if (!auto && performance.now() < Number(el.closest<HTMLElement>('.lvc')?.dataset.ready ?? 0)) return; // still turning over: no picks by accident
        chosen = true;
        window.removeEventListener('keydown', keys, true);
        el.classList.add('picked');
        sfx('powerup');
        setTimeout(() => { document.getElementById('lvl')?.remove(); resolve(cs[Number(el.dataset.i)]); }, 180);
      };
      let current: Card[] = cards;
      // 1, 2, 3 pick a card here; the scene is paused, so the same press never reaches the formations. A key held from
      // the fight repeats: only a fresh press after the cards have appeared counts
      const keys = (e: KeyboardEvent) => {
        if (e.repeat || performance.now() - shownAt < 150) return;
        const n = /^Digit([1-9])$/.exec(e.code)?.[1] ?? /^Numpad([1-9])$/.exec(e.code)?.[1];
        const el = n ? document.querySelector<HTMLElement>(`#lvl .lvcard[data-i="${Number(n) - 1}"]`) : null;
        if (!el) return;
        e.preventDefault();
        e.stopPropagation();
        pick(el, current);
      };
      window.addEventListener('keydown', keys, true);
      const render = (cs: Card[], left: number, first: boolean) => {
        document.getElementById('lvl')?.remove();
        this.root.insertAdjacentHTML('beforeend', `<div class="levelup${first ? ' first' : ''}" id="lvl"><div class="lv-rays"></div>
          <div class="lv-title"><span>${level ? tr('¡NIVEL {level}!', { level }) : tr('¡RECOMPENSA!')}</span><small>${tr('Elige una mejora para tu equipo')}</small></div>
          <div class="lv-cards n${cs.length}">${cs.map((c, i) => this.cardHtml(c, i)).join('')}</div>
          <div class="lv-bottom"><button class="btn big blue reroll" id="reroll" ${left > 0 ? '' : 'disabled'}>${tr('⟳ CAMBIAR CARTAS')} <span class="rr-count">${left}</span></button>
          <button class="btn big lv-auto${auto().on ? ' on' : ''}" id="lvauto" title="${tr('Las mejoras se eligen solas según tu orden de Opciones')}">${auto().on ? tr('AUTO ✓') : tr('AUTO')}</button></div></div>`);
        mountPreviews();
        const modal = document.getElementById('lvl')!;
        current = cs;
        modal.querySelectorAll<HTMLElement>('.lvcard').forEach((el, k) => {
          el.insertAdjacentHTML('afterbegin', `<kbd class="lv-key">${Number(el.dataset.i) + 1}</kbd>`);
          el.insertAdjacentHTML('beforeend', '<i class="lv-glare"></i>');
          // v1.4: each card comes in face down and turns over, one after another (a card back with the InaZurvivors bolt)
          const kind = ['recruit', 'upgrade', 'learn', 'combo', 'stat', 'passive', 'heal'].find((c) => el.classList.contains(c)) ?? 'heal';
          const wrap = document.createElement('div');
          const still = document.body.classList.contains('reduced-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
          wrap.className = `lvc k-${kind}${still ? ' ready' : ''}`;
          wrap.style.setProperty('--k', String(k));
          wrap.dataset.ready = String(performance.now() + (still ? 0 : 420 + k * 160));
          wrap.innerHTML = `<div class="lvc-in"><div class="lvc-back"><svg viewBox="0 0 60 100"><polygon points="38,0 6,56 26,56 16,100 56,38 34,38"/></svg><b>INAZURVIVORS</b></div></div>`;
          el.replaceWith(wrap);
          wrap.firstElementChild!.prepend(el);
          // Fix 1.41: the whole slot picks (the card or anything around it), and the card goes flat once it has turned over
          wrap.addEventListener('click', () => pick(el, cs));
          // author: the selected card (mouse over it, gamepad focus) stands out with a tick; see .sel in styleCards.css
          const select = () => {
            if (chosen || wrap.classList.contains('sel') || !wrap.classList.contains('ready')) return;
            modal.querySelectorAll('.lvc.sel').forEach((w) => w.classList.remove('sel'));
            wrap.classList.add('sel');
            sfx('click', 1.4 + k * 0.15);
          };
          wrap.addEventListener('mousemove', select);
          wrap.addEventListener('padfocus', select);
          wrap.addEventListener('mouseleave', () => wrap.classList.remove('sel'));
          wrap.firstElementChild!.addEventListener('animationend', (e) => { if ((e as AnimationEvent).animationName === 'lvcFlip') wrap.classList.add('ready'); });
          window.setTimeout(() => wrap.classList.add('ready'), still ? 0 : 1000 + k * 160); // backup if animationend never comes (tab in background)
          if (!document.body.classList.contains('reduced-motion')) window.setTimeout(() => sfx('whoosh', 1 + k * 0.12), 260 + k * 160);
        });
        document.getElementById('reroll')?.addEventListener('click', () => {
          const next = reroll();
          if (next.length) render(next, left - 1, false);
        });
        // 3.0: automatic cards (systems/autoPick.ts): the choice is shown a moment, then taken; a click before that wins
        const autoPick = () => {
          const i = autoChoose(cs, auto(), this.arena()?.hpShare ?? 1);
          const el = modal.querySelector<HTMLElement>(`.lvcard[data-i="${i}"]`);
          if (!el) return;
          el.closest('.lvc')?.classList.add('sel');
          window.setTimeout(() => pick(el, cs, true), 650);
        };
        document.getElementById('lvauto')?.addEventListener('click', () => {
          const a = auto();
          this.save.settings.autoPick = { ...a, on: !a.on };
          this.persist();
          if (!a.on) { modal.querySelector('#lvauto')?.classList.add('on'); autoPick(); } else render(cs, left, false);
        });
        if (auto().on) window.setTimeout(autoPick, 500);
      };
      const auto = () => autoSettings(this.save.settings.autoPick);
      render(cards, rerolls, true);
    });
  }

  /** v1.7: pause screen: combined techniques the team can still learn, with what each participant needs */
  private pauseCombos() {
    const goals = (this.lastHud?.comboGoals ?? []).slice().sort((a, b) => Number(b.ready) - Number(a.ready) || Number(b.complete) - Number(a.complete)).slice(0, 6);
    if (!goals.length) return '';
    // 1.88 (author: less text): each participant with his level now / needed, ✔ when reached; one state pill
    return `<h3>${tr('Técnicas combinadas')}</h3><div class="cb2-grid">${goals.map((g) => {
      const def = COMBOS.find((c) => c.id === g.id);
      const parts = g.parts.map((p) => `<span class="cb2-who${p.memberId === null ? ' miss' : p.have >= p.need ? ' ok' : ''}" title="${esc(p.player)} · ${esc((!p.anyTech && p.tech) || p.bestTech || tr('su mejor técnica'))}">${p.memberId !== null ? this.mug(p.memberId, 40) : '<i class="cb2-q">?</i>'}<em>${p.memberId === null ? '—' : p.have >= p.need ? '✔' : `${p.have}/${p.need}`}</em></span>`).join('<i class="cb2-link">🔗</i>');
      return `<div class="cb2${g.ready ? ' ready' : ''}" style="--ec:${ELEMENT_COLOR[def?.element ?? ''] ?? '#ffe27a'}"><div class="cb2-team">${parts}</div>
        <div class="cb2-info"><b>${esc(g.name)}</b><span class="cb2-tags">${g.ready ? `<em class="cb2-pill ok">${tr('¡Lista!')}</em>` : g.complete ? `<em class="cb2-pill">${tr('Sube niveles')}</em>` : '<em class="cb2-pill off">Falta gente</em>'}</span></div></div>`;
    }).join('')}</div>`;
  }


  private pauseModal() {
    document.getElementById('pause')?.remove();
    const s = this.save.settings;
    // 1.82 (author: the pause had fallen behind the new look): a header with how the run is going, actions on the left,
    // formation, captain and combined techniques on the right
    const h = this.lastHud;
    const sw = (id: string, label: string, on: boolean) => `<button class="pz-sw${on ? ' on' : ''}" id="${id}"><i></i>${label}</button>`;
    const b = this.arena()?.buildStats();
    const tile = (label: string, v: string) => `<span class="pz-tile"><small>${label}</small><b>${v}</b></span>`;
    this.root.insertAdjacentHTML('beforeend', `<div class="modal pause-modal" id="pause"><div class="pz">
      <div class="pz-head"><b class="pz-title">${tr('PAUSA')}</b>${h ? `<div class="pz-stats">
        <span>${uiIcon('clock')}<b>${fmtTime(h.timeSec)}</b> / ${fmtTime(h.durationSec)}</span><span>☠ <b>${h.kills}</b></span>
        <span>${tr('NV <b>{level}</b>', { level: h.level })}</span><span>◉ <b>${h.runCoins}</b></span>${h.boss ? `<span class="pz-boss">${uiIcon('crown')}<b>${esc(h.boss.name)}</b> ${Math.ceil(h.boss.hp / Math.max(1, h.boss.maxHp) * 100)}%</span>` : ''}</div>` : ''}</div>
      <div class="pz-body">
        <aside class="pz-side">
          <button class="pz-btn primary" id="resume">${tr('▶ Continuar')}</button>
          <div class="pz-box"><h4>${tr('Ajustes rápidos')}</h4>
            <div class="seg pz-seg" id="pp">${(['completo', 'reducido', 'desactivado'] as ParticleLevel[]).map((v) => `<button data-v="${v}" class="${s.particles === v ? 'on' : ''}">${v === 'completo' ? 'Todas' : v === 'reducido' ? 'Pocas' : 'Sin'}</button>`).join('')}</div>
            <small class="pz-cap">${tr('Partículas')}</small>
            ${sw('toggleshake', 'Sacudida', s.shake > 0)}${sw('toggleflash', 'Destellos', s.flashes)}${sw('togglemute', 'Sonido', !s.muted)}</div>
          <button class="pz-btn" id="pausebug">${tr('{x1}Reportar un bug', { x1: uiIcon('bug') })}</button>
          <button class="pz-btn danger" id="quit">${this.inTraining ? tr('Salir del entrenamiento') : tr('Abandonar partida')}</button>
          <p class="note">${this.inTraining ? tr('Vuelves al campo de entrenamiento con la misma configuración.') : tr('Al abandonar conservas las monedas ganadas.')}</p>
        </aside>
        <div class="pz-main">
          <section><h3>${tr('Formación')}</h3><div class="formation-pick pz-forms">${FORMATION_ORDER.map((f) => this.formationCard(f, false)).join('')}</div></section>
          ${b ? `<section><h3>${tr('Tu capitán ahora')}</h3><div class="pz-tiles">${tile(tr('Daño recibido'), `${b.damageTakenPct}%`)}${tile('Recarga', `${b.cooldownPct}%`)}${tile('Área', `${b.areaPct}%`)}
            ${tile('Suerte', `+${b.luckPct}%`)}${tile('Recogida', `${b.pickupPx} px`)}${tile('Revivir', String(b.revives))}</div>
            <p class="note">${tr('Solo el capitán recibe daño: tus compañeros son invulnerables. Recogida máx. 130 px.')}</p></section>` : ''}
          ${(() => { const c = this.pauseCombos(); return c ? `<section>${c.replace('<h3 style="margin-top:12px">', '<h3>')}</section>` : ''; })()}
        </div>
      </div></div></div>`);
    const close = () => { document.getElementById('pause')?.remove(); this.game.scene.resume('Arena'); };
    document.getElementById('resume')!.addEventListener('click', close);
    this.on('#pause .fcard', 'click', (_e, el) => { this.arena()?.selectFormation(el.dataset.f as FormationId); close(); });
    // the running match works on a copy of the settings: hand it the change at once, not only from the next match on
    const live = () => { this.arena()?.liveSettings(s); this.persist(); this.pauseModal(); };
    this.on('#pp button', 'click', (_e, el) => { s.particles = el.dataset.v as ParticleLevel; live(); });
    document.getElementById('toggleshake')!.addEventListener('click', () => { s.shake = s.shake > 0 ? 0 : 0.35; live(); });
    document.getElementById('toggleflash')!.addEventListener('click', () => { s.flashes = !s.flashes; live(); });
    document.getElementById('togglemute')!.addEventListener('click', () => { s.muted = !s.muted; this.applyAudio(); this.persist(); this.pauseModal(); });
    document.getElementById('pausebug')!.addEventListener('click', () => this.bugReportModal());
    document.getElementById('quit')!.addEventListener('click', () => {
      document.getElementById('pause')?.remove();
      if (this.inTraining) { this.inTraining = false; this.trainingField(); return; } // v1.6: no results, no rewards
      this.game.scene.resume('Arena');
      this.arena()?.forceEnd();
    });
  }

  /**
   * BUG-1BDD9F9B: a run cut by the page itself (iOS reloads the tab when it runs out of memory, or after it was hidden)
   * is paid from its last checkpoint, as if it had ended there: what leaving it from the pause menu would have paid.
   * A checkpoint written moments ago may belong to a run still going on in another tab: it waits until it goes quiet.
   */
  private recoverRun(): boolean {
    const cp = readRunCheckpoint();
    if (!cp) return false;
    const age = Date.now() - cp.at;
    if (age < RUN_CP_QUIET) {
      window.clearTimeout(this.recoverTimer);
      this.recoverTimer = window.setTimeout(() => { if (document.querySelector('.m4-tile') && !this.game.scene.isActive('Arena')) this.recoverRun(); }, RUN_CP_QUIET - age + 500);
      return false;
    }
    dropRunCheckpoint();
    if (age > RUN_CP_MAX_AGE) return false;
    this.lastRunTraining = false; this.coopRunActive = false;
    this.seasonRunXp(cp.r);
    this.results(cp.r, true);
    window.setTimeout(() => this.toast(tr('Tu última partida se cortó a los {x1}: aquí tienes lo que llevabas ganado.', { x1: fmtTime(cp.r.timeSec) }), 6000), 4600); // after the pass EXP toast
    return true;
  }

  private results(r: RunResult & { level: number }, recovered = false) {
    if (!recovered) this.sendReplay(r);
    document.getElementById('lvl')?.remove();
    document.getElementById('pause')?.remove();
    const effects = perkEffects(this.save);
    // 1.93: the Juegos del Clan paid half; full since the 1-a-day limit; 3.2: the Premio upgrade adds 5 % a level
    const clanMul = this.clanMatch ? CLAN_REWARD_MULT * (1 + 0.05 * clanUpg(this.save, 'premio')) : 1;
    // 3.3: the New Year arena is never «superada» (removed again below), so it must not pay a first win every match
    if (this.nyMatch) { if (!this.save.clearedMaps.includes(r.mapId)) this.save.clearedMaps.push(r.mapId); this.save.clearedRanks[r.mapId] = [...RANK_ORDER]; }
    const { rewards, total: total0, records, tokens, tokenTotal: tokens0, training, trainTotal, eg, egTotal: eg0 } = applyRun(this.save, r, effects.coinMult, effects.rewardMult * clanMul, effects.extraTokens, effects.egChance, undefined, this.lastRunTraining ? undefined : { mult: boostOf('coins', serverNow()), label: boostLabel() });
    let tokenTotal = tokens0;
    // Tienda: the Amuleto de la fortuna spent at the start of this match (coinShop.ts)
    let total = total0;
    if (this.runAmulet && !recovered) {
      const extra = Math.round(total0 * AMULET_BONUS);
      if (extra > 0) { rewards.push({ label: tr('Amuleto de la fortuna (+{x1} %)', { x1: Math.round(AMULET_BONUS * 100) }), coins: extra }); this.save.coins += extra; total += extra; }
    }
    this.runAmulet = false;
    if (this.clanMatch) {
      // every line of fichas at half (the coins were already halved through rewardMult)
      if (CLAN_REWARD_MULT < 1) for (const t of tokens) { const half = Math.floor(t.coins * CLAN_REWARD_MULT); this.save.tokens -= t.coins - half; tokenTotal -= t.coins - half; t.coins = half; t.label += ' · clan ½'; }
      this.save.clearedMaps = this.save.clearedMaps.filter((x) => x !== r.mapId);
      this.save.egTokens = Math.max(0, (this.save.egTokens ?? 0) - eg0); // 2.0: no Fichas EG in the Juegos del Clan
      eg.length = 0;
      if (this.save.clearedRanks) delete this.save.clearedRanks[r.mapId];
    }
    // 3.3: the Partido de Año Nuevo: its coins (picked up + the win), and its arena is never «superada»
    const nyGot = this.nyMatch ? awardNyCoins(this.save, r.nyCoins ?? 0, r.victory, serverNow()) : 0;
    if (this.nyMatch) { this.save.clearedMaps = this.save.clearedMaps.filter((x) => x !== r.mapId); if (this.save.clearedRanks) delete this.save.clearedRanks[r.mapId]; }
    // 1.75: Rango S / X while the Banner de agradecimiento is open; 3.2: ×1,25 at Christmas
    const evTokens = Math.floor(thanksTokens(r.rank, tokenTotal, serverNow()) * boostOf('eventTokens', serverNow()));
    addThanksTokens(this.save, evTokens);
    if (r.victory) recordBluelockWin(this.save, serverNow()); // (author) 3 wins while it is open: the BlueLock banner
    if (r.victory) recordSendokaiWin(this.save, serverNow()); // 2.9: and the Desafío Sendokai one
    // InaZurvivors x GTA VI: its banner's count, and Golpe en Leonida (rank A+, Jason and Lucia in the team; not training or clan)
    if (r.victory && !this.lastRunTraining && !this.clanMatch && recordGtaWin(this.save, r.rank, serverNow()))
      window.setTimeout(() => { sfx('legend'); this.toast(tr('¡Golpe en Leonida completado! Marco Vice City y {x1} fichas de evento.', { x1: GTA_HEIST.tokens }), 6000); }, 2200);
    // 3.0: Desafío del Despertar, 5 arenas won on rank A+ in the first week give a Moneda de Despertar
    if (r.victory && !this.lastRunTraining && !this.clanMatch && recordAwakenWin(this.save, (r.rank ?? 'C') as Rank, serverNow())) {
      window.setTimeout(() => { sfx('legend'); this.toast(tr('¡Desafío del Despertar completado! +1 Moneda de Despertar: un HÉROE puede pasar a Campeón.'), 6000); }, 1800);
    }
    // 3.0: Reto de la Piedra Alius, 5 arenas won on rank A+ from 1-12 to 8-12 give 10 Piedras Alius (claimed on the server too)
    if (r.victory && !this.lastRunTraining && !this.clanMatch && recordAliusEventWin(this.save, (r.rank ?? 'C') as Rank, serverNow())) {
      if (onlineConfigured() && signedIn()) void aliusEventClaim(ALIUS_EVENT.id).catch(() => undefined).finally(() => this.persist());
      window.setTimeout(() => { sfx('legend'); this.toast(tr('¡Reto de la Piedra Alius completado! +{n} Piedras Alius para el Altar.', { n: ALIUS_EVENT.stones }), 6000); }, 2100);
    }
    // 3.0: Piedras Alius for a won arena (by rank, a daily cap; never in the Juegos del Clan or training)
    const aliusGot = this.clanMatch || this.lastRunTraining || !aliusOpen(serverNow()) ? 0 : awardAliusStones(this.save, r, dayKey(new Date(serverNow())), boostOf('alius', serverNow()));
    const cap = this.byId.get(r.teamIds?.[0] ?? -1);
    r.captainEra = cap ? eraOf(cap) : undefined;
    r.favoriteOnPitch = (r.teamIds ?? []).filter((id) => this.save.favoriteTeam && this.byId.get(id)?.teams.includes(this.save.favoriteTeam)).length;
    recordRun(this.save, r);
    recordMastery(this.save, r.techById ?? {});
    const runId = r.runId ?? `${Date.now()}`;
    // Fix 1.51 (author): only a completed run (the arena won, endless survival after it included) counts for the ranking
    const coopRun = this.coopRunActive || !!this.roadMatch || this.clanMatch || this.nyMatch; // 3.3: the New Year match isn't ranked either
    this.coopRunActive = false;
    const best = r.victory && !coopRun && recordBest(this.save, runId, { map: r.mapId, rank: r.rank ?? 'C', time: Math.floor(r.timeSec), damage: r.damage ?? 0, captainId: r.captainId ?? 0, at: new Date().toISOString() });
    if (best) records.push('ranking');
    if (r.victory) recordTriumph(this.save, { runId, at: new Date().toISOString(), map: r.mapId, rank: r.rank ?? 'C', team: r.teamIds ?? (r.captainId ? [r.captainId] : []),
      time: Math.floor(r.timeSec), kills: r.kills, damage: r.damage ?? 0, endless: Math.floor(r.endlessSec ?? 0) });
    this.persist();
    if (r.victory && !coopRun && onlineConfigured() && signedIn() && this.save.onlineName) {
      const credit = this.runSectorCredit;
      submitScore(runId, r.mapId, r.rank ?? 'C', r.timeSec, r.damage ?? 0, r.captainId ?? 0)
        .then((res) => {
          this.toast(res === 'duplicate' ? tr('Esta partida ya estaba en el ranking') : tr('Marca enviada al ranking global'));
          if (res === 'ok' && this.referral?.from && !this.referral.from.done) window.setTimeout(() => void this.referralSync(), 3000);
          // 2.2: the run's server points go to the player's side (×1.5 after rebelling)
          if (res === 'ok' && credit) void sectorCredit(runId, credit.rebel).then((pts) => {
            const sd = this.save.sector?.side;
            if (pts > 0 && sd) window.setTimeout(() => this.toast(tr('{x1}: +{x2} puntos para tu bando{x3}', { x1: SIDES[sd].name, x2: pts.toLocaleString(locale()), x3: credit.rebel ? ' (rebelde ×1,5)' : '' }), 4000), 2600);
          }).catch((e) => console.warn('[sector]', e));
        })
        .catch((err: Error) => this.toast(tr('Ranking: {message}', { message: err.message }), 4000));
    }
    this.persist();
    const pending = pendingClaims(this.save);
    const map = this.m.maps.find((x) => x.id === r.mapId) ?? (this.nyMap?.id === r.mapId ? this.nyMap : this.clanMap!);
    window.setTimeout(() => this.game.scene.stop('Arena'), 0);
    setMusicContext('menu');
    // what the run was: everything here comes from the result already saved above, the animation only shows it
    const team = (r.teamIds ?? []).map((id) => this.byId.get(id)).filter((x): x is RosterEntry => !!x);
    const uses = r.techById ?? {};
    const usesOf = (x: RosterEntry) => x.techniques.reduce((n, t) => n + (uses[String(t.id)] ?? 0), 0);
    const mvp = [...team].sort((a, b) => usesOf(b) - usesOf(a))[0];
    const techs = Object.entries(uses).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, n]) => ({ name: team.flatMap((x) => x.techniques).find((t) => String(t.id) === id)?.name ?? '', n })).filter((t) => t.name);
    const owned = this.unlockedRoster().length;
    const recName: Record<string, string> = { tiempo: tr('Mejor tiempo'), eliminaciones: tr('Más eliminaciones'), nivel: tr('Mayor nivel'), ranking: tr('Nueva mejor marca'), infinito: tr('Récord en infinito') };
    const stat = (label: string, value: string, rec: boolean, i: number) => `<div class="stat res-in${rec ? ' rec' : ''}" data-rec="${tr('¡RÉCORD!')}" style="--d:${250 + i * 110}ms"><span class="note">${label}</span><b>${value}</b>${rec ? `<em>${tr('¡RÉCORD!')}</em>` : ''}</div>`;
    const crest = this.emblemOf(this.save.crest);
    const inf = (r.endlessSec ?? 0) > 0;
    this.show(`<div class="screen res-screen ${r.victory ? 'res-win' : 'res-lose'}" id="resroot"><button class="btn small blue res-skip" id="resskip">${tr('Saltar ▶▶')}</button>
      <div class="res-head">${crest ? `<img class="res-crest" src="${crest}" alt="">` : ''}<div class="result-banner ${r.victory ? 'win' : 'lose'}">${r.victory ? tr('¡VICTORIA!') : tr('FIN DE LA PARTIDA')}</div></div>
      <div class="res-squad">${team.map((x, i) => `<span class="res-in${x === mvp ? ' mvp' : ''}" style="--d:${i * 90}ms">${this.mug(x.id, 56)}${x === mvp ? '<small>MVP</small>' : ''}</span>`).join('')}</div>
      <div class="panel" style="max-width:820px;margin:0 auto"><h3>${esc(map.name)} · ${RANKS[r.rank ?? 'C'].label}${r.victory ? ' · superada' : ''}</h3>
      <div class="result-grid">${stat(tr('Tiempo'), fmtTime(r.timeSec), records.includes('tiempo'), 0)}${stat(tr('Eliminaciones'), String(r.kills), records.includes('eliminaciones'), 1)}
        ${stat(tr('Daño'), (r.damage ?? 0).toLocaleString(locale()), false, 2)}${stat(tr('Nivel'), String(r.level), records.includes('nivel'), 3)}${stat(tr('Minijefes'), String(r.minibosses), false, 4)}</div>
      ${(() => { const c = deathCause(r.death); return c ? `<div class="res-death res-in" style="--d:700ms"><b>${r.victory ? tr('Fin de la supervivencia infinita') : tr('Causa de la derrota')}</b><span>${esc(c.line)}</span>
        <span>${tr('Último golpe: {x1} de daño a los {x2} · Sobreviviste {timeSec}', { x1: r.death!.dmg, x2: fmtTime(r.death!.at), timeSec: fmtTime(r.timeSec) })}</span><span class="note">${tr('Consejo: {tip}', { tip: esc(c.tip) })}</span></div>` : ''; })()}
      ${inf ? `<div class="res-inf res-in" style="--d:800ms"><b>${tr('Supervivencia infinita')}</b><span>${tr('Tiempo extra {x1} · Fase alcanzada: {x2} · Jefes adicionales: {x3}', { x1: fmtTime(r.endlessSec ?? 0), x2: esc(r.endlessPhase ?? ''), x3: r.endlessBosses ?? 0 })}</span><span>${tr('Recompensas del infinito: {x1} monedas y {x2} fichas{x3}', { x1: r.endlessCoins ?? 0, x2: r.endlessTokens ?? 0, x3: records.includes('infinito') ? tr(' · ¡Récord personal!') : '' })}</span><span id="resrank"></span></div>` : ''}
      ${mvp ? `<div class="res-mvp res-in" style="--d:900ms"><span>${tr('Mejor jugador: <b>{mvpName}</b> (más técnicas lanzadas)', { mvpName: esc(mvp.name) })}</span>${techs.length ? `<span>${tr('Técnicas más usadas: {x1}', { x1: techs.map((t) => `${esc(tTech(t.name))} ×${t.n}`).join(' · ') })}</span>` : ''}</div>` : ''}
      ${records.length ? `<div class="res-recs res-in" style="--d:1000ms">${records.map((x) => `<span>★ ${recName[x] ?? x}</span>`).join('')}</div>` : ''}
      <div class="reward-cols"><table class="rewards">${rewards.map((x, i) => `<tr class="rrow" style="--d:${1000 + i * 110}ms"><td>${esc(x.label)}</td><td>+${x.coins}</td></tr>`).join('')}
        <tr class="rrow total" style="--d:${1000 + rewards.length * 110}ms"><td><b>${tr('Monedas')}</b></td><td><b id="tcoins">+0</b></td></tr></table>
      <table class="rewards tok">${tokens.map((x, i) => `<tr class="rrow" style="--d:${1000 + i * 110}ms"><td>${esc(x.label)}</td><td>+${x.coins}</td></tr>`).join('')}
        <tr class="rrow total" style="--d:${1000 + tokens.length * 110}ms"><td><b>${tr('Fichas de Fichaje')}</b></td><td><b id="ttokens">+0</b></td></tr>
        ${evTokens ? `<tr class="rrow total ev-tok" style="--d:${1100 + tokens.length * 110}ms"><td><b><img class="ny-ico" src="art/anonuevo/ficha-evento.png" alt="" style="width:16px;height:16px"> ${tr('Fichas de evento')}</b></td><td><b>+${evTokens}</b></td></tr>` : ''}</table>
      ${trainTotal ? `<table class="rewards trn">${training.map((x, i) => `<tr class="rrow" style="--d:${1000 + i * 110}ms"><td>${esc(x.label)}</td><td>+${x.coins}</td></tr>`).join('')}
        <tr class="rrow total" style="--d:${1000 + training.length * 110}ms"><td><b>${tr('Fichas de entrenamiento')}</b></td><td><b>+${trainTotal}</b></td></tr></table>` : ''}
      ${eg.length ? `<table class="rewards egr">${eg.map((x, i) => `<tr class="rrow" style="--d:${1100 + i * 110}ms"><td>${esc(x.label)}</td><td>+${x.coins}</td></tr>`).join('')}
        <tr class="rrow total" style="--d:${1100 + eg.length * 110}ms"><td><b>${tr('{egIcon} Fichas EG', { egIcon: this.egIcon(14) })}</b></td><td><b>+${eg.reduce((a, x) => a + x.coins, 0)}</b></td></tr></table>` : ''}
      ${nyGot ? `<table class="rewards nyr"><tr class="rrow total" style="--d:1250ms"><td><b><img class="ny-ico" src="art/anonuevo/moneda.png" alt=""> ${tr('Monedas de Año Nuevo')}</b></td><td><b>+${nyGot}</b></td></tr></table>` : ''}
      ${aliusGot ? `<table class="rewards alr"><tr class="rrow total" style="--d:1200ms"><td><b>${this.stoneIcon(14)} ${tr('Piedras Alius')}</b></td><td><b>+${aliusGot}</b></td></tr></table>` : ''}</div>
      <div class="result-wallet"><span class="tokens">${this.save.tokens - tokenTotal}</span><span class="coins">${this.save.coins - total}</span></div>
      <p class="note">${tr('Colección: {owned} de {rosterLength} futbolistas · Una tirada cuesta {PULL_COST} fichas', { owned, rosterLength: this.m.roster.length, PULL_COST })}</p>
      ${pending ? `<p class="newtag">${tr('¡Tienes {pending} {x1} por cobrar!', { pending, x1: pending === 1 ? 'misión' : 'misiones' })}</p>` : ''}
      <p style="text-align:center"><button class="btn big" id="again">${tr('Jugar otra vez')}</button> <button class="btn blue" id="menu">${tr('Menú')}</button></p></div></div>`);
    if (r.victory) { sfx('legend'); if (this.save.settings.particles !== 'desactivado') confetti(); } else sfx('reveal');
    if (inf && onlineConfigured() && signedIn() && this.save.onlineName) {
      window.setTimeout(() => { void myPosition({ map: r.mapId, rank: r.rank ?? 'C', order: 'score' }).then((m) => { const el = document.getElementById('resrank'); if (el && m) el.textContent = tr('Posición en el ranking de esta arena: #{pos}', { pos: m.pos }); }).catch(() => undefined); }, 1500);
    }
    const wc = document.querySelector<HTMLElement>('.result-wallet .coins'), wt = document.querySelector<HTMLElement>('.result-wallet .tokens');
    const c = document.getElementById('tcoins')!, t = document.getElementById('ttokens')!;
    const delay = 1000 + Math.max(rewards.length, tokens.length) * 110 + 300;
    const timer = window.setTimeout(() => {
      countUp(c, 0, total, 800, '+');
      countUp(t, 0, tokenTotal, 800, '+');
      if (wc) countUp(wc, this.save.coins - total, this.save.coins, 900);
      if (wt) countUp(wt, this.save.tokens - tokenTotal, this.save.tokens, 900);
      flyTo(c, '.coins', 14);
      flyTo(t, '.tokens', 8);
      sfx('buy');
      document.getElementById('resskip')?.remove();
    }, delay);
    // skipping only changes what is shown: the rewards were applied and saved before this screen appeared
    document.getElementById('resskip')!.addEventListener('click', (e) => {
      window.clearTimeout(timer);
      (e.currentTarget as HTMLElement).remove();
      document.getElementById('resroot')?.classList.add('res-now');
      c.textContent = `+${total}`; t.textContent = `+${tokenTotal}`;
      if (wc) wc.textContent = String(this.save.coins);
      if (wt) wt.textContent = String(this.save.tokens);
    });
    document.getElementById('again')!.addEventListener('click', () => this.captainSelect());
    document.getElementById('menu')!.addEventListener('click', () => this.mainMenu());
  }
}
