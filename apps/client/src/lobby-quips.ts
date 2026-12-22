import type { CharacterId } from "@arena/shared";
import { t, type MessageKey } from "./i18n";

/**
 * What your fighter says and does when you tap it in the Lobby (owner,
 * 8 Nov 2026): a gesture from its own rig and a short line in a bubble,
 * picked at random, never the same line twice in a row. Each champion has
 * lines in its own voice; a shared pool keeps it fresh; tapping on and on
 * gets its own answers. Lines stay short so the bubble fits a phone.
 *
 * The words live in every language in i18n/areas/quips/, each line under
 * a key of its own; a quip reads its text in the player's language when it
 * is said.
 */
export type QuipMove =
  | "wave"
  | "victory"
  | "jump"
  | "hurt"
  | "basic"
  | "skill0"
  | "skill1"
  | "skill2"
  | "skill3";
/** A line's key in i18n/areas/quips/. */
export type QuipKey = Extract<MessageKey, `quips.${string}`>;
export interface Quip {
  readonly key: QuipKey;
  /** The line in the player's language. */
  readonly text: string;
  readonly move: QuipMove;
}
/** How long each gesture plays (ms). */
export const QUIP_MOVE_MS: Record<QuipMove, number> = {
  // Long enough for a champion's own move to tell its story
  // (animation/champion-moves.ts: about 1.6 s, then its held pose).
  wave: 2000,
  victory: 2300,
  jump: 700,
  hurt: 500,
  basic: 450,
  skill0: 700,
  skill1: 700,
  skill2: 700,
  skill3: 1300,
};
/**
 * The longest a line may be: the bubble's width on a phone, two lines.
 * Characters in Latin scripts; a Chinese, Japanese or Korean character is
 * as wide as two (quipWidth).
 */
export const QUIP_MAX_LENGTH = 44;
/** How many lines each champion has of its own (owner, 7 Dec: 16). */
export const QUIPS_PER_CHAMPION = 16;

/** A line's width against QUIP_MAX_LENGTH: past ASCII, CJK counts two. */
export function quipWidth(text: string, wide: boolean): number {
  let width = 0;
  for (const c of text) width += wide && c.charCodeAt(0) >= 0x80 ? 2 : 1;
  return width;
}

const q = (move: QuipMove, key: QuipKey): Quip => ({
  key,
  move,
  get text() {
    return t(key);
  },
});

/** Anyone can say these. */
export const COMMON_QUIPS: readonly Quip[] = [
  q("wave", "quips.common.hi"),
  q("wave", "quips.common.ready"),
  q("victory", "quips.common.lobbyLegend"),
  q("jump", "quips.common.clutch"),
  q("wave", "quips.common.gg"),
  q("jump", "quips.common.letsGo"),
  q("victory", "quips.common.practising"),
  q("hurt", "quips.common.tickles"),
  q("hurt", "quips.common.boop"),
  q("jump", "quips.common.isItTime"),
  q("victory", "quips.common.pickMe"),
  q("victory", "quips.common.bestTeam"),
  q("basic", "quips.common.hiYah"),
  q("wave", "quips.common.snackBreak"),
  q("jump", "quips.common.feelWin"),
  q("hurt", "quips.common.pokeable"),
  q("victory", "quips.common.taDa"),
  q("wave", "quips.common.winner"),
  q("basic", "quips.common.warmingUp"),
  q("jump", "quips.common.boing"),
  q("wave", "quips.common.savedSpot"),
  q("victory", "quips.common.sayHi"),
  q("hurt", "quips.common.personalSpace"),
  q("jump", "quips.common.zoom"),
  q("victory", "quips.common.pose"),
  q("wave", "quips.common.oneMore"),
  q("basic", "quips.common.practiceSwing"),
  q("hurt", "quips.common.tough"),
  q("wave", "quips.common.psst"),
  q("victory", "quips.common.thanks"),
];

/** Tapped again and again (many taps in a few seconds). */
export const POKED_QUIPS: readonly Quip[] = [
  q("hurt", "quips.poked.awake"),
  q("hurt", "quips.poked.knocking"),
  q("jump", "quips.poked.stop"),
  q("hurt", "quips.poked.nap"),
  q("hurt", "quips.poked.ruffled"),
  q("jump", "quips.poked.saveEnergy"),
  q("hurt", "quips.poked.tenth"),
  q("victory", "quips.poked.youWin"),
  q("hurt", "quips.poked.notButton"),
  q("jump", "quips.poked.tickleAttack"),
  q("jump", "quips.poked.ticklish"),
  q("hurt", "quips.poked.doorbell"),
];

/**
 * Each champion's own voice: QUIPS_PER_CHAMPION lines each, from its
 * species, its personality and its skills (skillN is its Nth skill's move).
 */
export const CHAMPION_QUIPS: Record<CharacterId, readonly Quip[]> = {
  voltkit: [
    q("skill0", "quips.voltkit.zap"),
    q("skill2", "quips.voltkit.glide"),
    q("hurt", "quips.voltkit.antennae"),
    q("victory", "quips.voltkit.charged"),
    q("skill1", "quips.voltkit.lightningRod"),
    q("wave", "quips.voltkit.fluffy"),
    q("basic", "quips.voltkit.pewPew"),
    q("jump", "quips.voltkit.fastest"),
    q("skill3", "quips.voltkit.thunderstorm"),
    q("jump", "quips.voltkit.sugarRush"),
    q("wave", "quips.voltkit.nightOwl"),
    q("hurt", "quips.voltkit.science"),
    q("victory", "quips.voltkit.standStill"),
    q("wave", "quips.voltkit.charger"),
    q("victory", "quips.voltkit.tinyPaws"),
    q("skill3", "quips.voltkit.forecast"),
  ],
  cindrake: [
    q("wave", "quips.cindrake.warm"),
    q("skill0", "quips.cindrake.crest"),
    q("hurt", "quips.cindrake.hot"),
    q("basic", "quips.cindrake.dare"),
    q("skill1", "quips.cindrake.magmaBomb"),
    q("wave", "quips.cindrake.marshmallow"),
    q("skill2", "quips.cindrake.burnHp"),
    q("victory", "quips.cindrake.bigFlames"),
    q("skill3", "quips.cindrake.pillar"),
    q("victory", "quips.cindrake.spicy"),
    q("jump", "quips.cindrake.newtLeap"),
    q("wave", "quips.cindrake.volcanoNap"),
    q("hurt", "quips.cindrake.glowCracks"),
    q("jump", "quips.cindrake.coldFloor"),
    q("victory", "quips.cindrake.crispy"),
    q("wave", "quips.cindrake.tea"),
  ],
  tidefin: [
    q("jump", "quips.tidefin.splash"),
    q("wave", "quips.tidefin.hydrated"),
    q("skill2", "quips.tidefin.twoOfMe"),
    q("hurt", "quips.tidefin.gills"),
    q("basic", "quips.tidefin.repeat"),
    q("victory", "quips.tidefin.fins"),
    q("wave", "quips.tidefin.regrow"),
    q("skill3", "quips.tidefin.riptide"),
    q("skill0", "quips.tidefin.siphon"),
    q("skill1", "quips.tidefin.riverDash"),
    q("victory", "quips.tidefin.smile"),
    q("wave", "quips.tidefin.sash"),
    q("hurt", "quips.tidefin.dry"),
    q("jump", "quips.tidefin.duel"),
    q("jump", "quips.tidefin.slippery"),
    q("victory", "quips.tidefin.pink"),
  ],
  auralynx: [
    q("victory", "quips.auralynx.pounce"),
    q("skill2", "quips.auralynx.hitMe"),
    q("hurt", "quips.auralynx.noted"),
    q("basic", "quips.auralynx.crystal"),
    q("wave", "quips.auralynx.breathe"),
    q("skill1", "quips.auralynx.shatter"),
    q("victory", "quips.auralynx.calm"),
    q("jump", "quips.auralynx.fightTime"),
    q("skill3", "quips.auralynx.cage"),
    q("skill0", "quips.auralynx.prism"),
    q("hurt", "quips.auralynx.swingWild"),
    q("wave", "quips.auralynx.earTufts"),
    q("wave", "quips.auralynx.zen"),
    q("victory", "quips.auralynx.reflect"),
    q("jump", "quips.auralynx.purr"),
    q("wave", "quips.auralynx.sparkle"),
  ],
  lumoth: [
    q("jump", "quips.lumoth.lamp"),
    q("skill0", "quips.lumoth.sparkle"),
    q("hurt", "quips.lumoth.wings"),
    q("wave", "quips.lumoth.glow"),
    q("victory", "quips.lumoth.shine"),
    q("skill2", "quips.lumoth.kindle"),
    q("basic", "quips.lumoth.anyRange"),
    q("jump", "quips.lumoth.flutter"),
    q("skill1", "quips.lumoth.eyespot"),
    q("skill3", "quips.lumoth.flare"),
    q("victory", "quips.lumoth.moon"),
    q("wave", "quips.lumoth.fluffy"),
    q("hurt", "quips.lumoth.sweater"),
    q("wave", "quips.lumoth.nightLight"),
    q("hurt", "quips.lumoth.achoo"),
    q("jump", "quips.lumoth.porchLight"),
  ],
  mystowl: [
    q("skill0", "quips.mystowl.thirdEye"),
    q("hurt", "quips.mystowl.hoo"),
    q("victory", "quips.mystowl.sawIt"),
    q("skill1", "quips.mystowl.hoot"),
    q("wave", "quips.mystowl.wise"),
    q("basic", "quips.mystowl.heavy"),
    q("skill2", "quips.mystowl.nowYouDont"),
    q("wave", "quips.mystowl.predict"),
    q("skill3", "quips.mystowl.mindMaze"),
    q("jump", "quips.mystowl.float"),
    q("wave", "quips.mystowl.blink"),
    q("victory", "quips.mystowl.nightOwl"),
    q("wave", "quips.mystowl.spoilers"),
    q("hurt", "quips.mystowl.headTurn"),
    q("wave", "quips.mystowl.bigThoughts"),
    q("victory", "quips.mystowl.noBlindSpots"),
  ],
  terradon: [
    q("wave", "quips.terradon.fiveMore"),
    q("skill1", "quips.terradon.shellUp"),
    q("hurt", "quips.terradon.wasThatPoke"),
    q("victory", "quips.terradon.steady"),
    q("basic", "quips.terradon.bonk"),
    q("wave", "quips.terradon.comeToMe"),
    q("skill3", "quips.terradon.mountain"),
    q("jump", "quips.terradon.didIJump"),
    q("skill0", "quips.terradon.ricochet"),
    q("skill2", "quips.terradon.aftershock"),
    q("wave", "quips.terradon.yawn"),
    q("victory", "quips.terradon.twoHundred"),
    q("hurt", "quips.terradon.rock"),
    q("jump", "quips.terradon.speedCheck"),
    q("wave", "quips.terradon.shellHome"),
    q("victory", "quips.terradon.awakeNow"),
  ],
  duskveil: [
    q("skill2", "quips.duskveil.lantern"),
    q("wave", "quips.duskveil.boo"),
    q("hurt", "quips.duskveil.pokeGhost"),
    q("victory", "quips.duskveil.shadows"),
    q("skill1", "quips.duskveil.ghostfire"),
    q("skill0", "quips.duskveil.lurking"),
    q("jump", "quips.duskveil.jumpScare"),
    q("wave", "quips.duskveil.hooded"),
    q("skill3", "quips.duskveil.wraithHunt"),
    q("basic", "quips.duskveil.wisp"),
    q("victory", "quips.duskveil.lightsOut"),
    q("hurt", "quips.duskveil.startled"),
    q("wave", "quips.duskveil.softInside"),
    q("victory", "quips.duskveil.litUp"),
    q("jump", "quips.duskveil.spookySeason"),
    q("wave", "quips.duskveil.floatGlow"),
  ],
  coilemur: [
    q("skill0", "quips.coilemur.magnetLash"),
    q("hurt", "quips.coilemur.magneticTail"),
    q("jump", "quips.coilemur.buzzing"),
    q("victory", "quips.coilemur.dontLetGo"),
    q("skill1", "quips.coilemur.hugTime"),
    q("wave", "quips.coilemur.fridge"),
    q("basic", "quips.coilemur.gotcha"),
    q("victory", "quips.coilemur.ringTailed"),
    q("skill2", "quips.coilemur.liveWire"),
    q("skill3", "quips.coilemur.electromagnet"),
    q("hurt", "quips.coilemur.poof"),
    q("wave", "quips.coilemur.keys"),
    q("wave", "quips.coilemur.stuckTogether"),
    q("jump", "quips.coilemur.lemurHop"),
    q("victory", "quips.coilemur.huggable"),
    q("wave", "quips.coilemur.fasterTail"),
  ],
  pyranda: [
    q("wave", "quips.pyranda.hi"),
    q("skill0", "quips.pyranda.chestnuts"),
    q("hurt", "quips.pyranda.tail"),
    q("victory", "quips.pyranda.brave"),
    q("wave", "quips.pyranda.hide"),
    q("basic", "quips.pyranda.backLine"),
    q("jump", "quips.pyranda.ready"),
    q("wave", "quips.pyranda.roasted"),
    q("skill1", "quips.pyranda.hotCoals"),
    q("skill2", "quips.pyranda.curtain"),
    q("skill3", "quips.pyranda.storm"),
    q("victory", "quips.pyranda.fireFox"),
    q("hurt", "quips.pyranda.shy"),
    q("wave", "quips.pyranda.tailLight"),
    q("basic", "quips.pyranda.emberLob"),
    q("jump", "quips.pyranda.snacks"),
  ],
  glacelle: [
    q("skill0", "quips.glacelle.blackIce"),
    q("hurt", "quips.glacelle.warmFinger"),
    q("victory", "quips.glacelle.youreIt"),
    q("wave", "quips.glacelle.frosty"),
    q("skill2", "quips.glacelle.iceCube"),
    q("jump", "quips.glacelle.floating"),
    q("skill1", "quips.glacelle.freeze"),
    q("skill3", "quips.glacelle.whiteout"),
    q("basic", "quips.glacelle.rimeShard"),
    q("wave", "quips.glacelle.seaAngel"),
    q("victory", "quips.glacelle.iceShelf"),
    q("hurt", "quips.glacelle.sneeze"),
    q("wave", "quips.glacelle.icedCocoa"),
    q("jump", "quips.glacelle.snowGlobe"),
    q("victory", "quips.glacelle.trueFreeze"),
    q("wave", "quips.glacelle.summerRumor"),
  ],
  halcyra: [
    q("skill1", "quips.halcyra.focus"),
    q("hurt", "quips.halcyra.delicate"),
    q("victory", "quips.halcyra.reach"),
    q("basic", "quips.halcyra.overThere"),
    q("wave", "quips.halcyra.feathers"),
    q("skill2", "quips.halcyra.rewind"),
    q("jump", "quips.halcyra.diveBomb"),
    q("skill3", "quips.halcyra.lance"),
    q("skill0", "quips.halcyra.pin"),
    q("hurt", "quips.halcyra.frail"),
    q("wave", "quips.halcyra.distance"),
    q("victory", "quips.halcyra.beak"),
    q("jump", "quips.halcyra.fish"),
    q("wave", "quips.halcyra.sniper"),
    q("victory", "quips.halcyra.bullseye"),
    q("skill1", "quips.halcyra.patience"),
  ],
  sunbara: [
    q("wave", "quips.sunbara.friend"),
    q("skill1", "quips.sunbara.warmSpring"),
    q("hurt", "quips.sunbara.hehe"),
    q("victory", "quips.sunbara.groupHug"),
    q("skill0", "quips.sunbara.yuzu"),
    q("jump", "quips.sunbara.sunshine"),
    q("wave", "quips.sunbara.water"),
    q("skill3", "quips.sunbara.sunlink"),
    q("skill2", "quips.sunbara.daybreak"),
    q("basic", "quips.sunbara.sunseed"),
    q("victory", "quips.sunbara.healer"),
    q("wave", "quips.sunbara.onsen"),
    q("hurt", "quips.sunbara.unbothered"),
    q("jump", "quips.sunbara.bench"),
    q("victory", "quips.sunbara.calm"),
    q("wave", "quips.sunbara.share"),
  ],
  astrabun: [
    q("skill0", "quips.astrabun.moon"),
    q("hurt", "quips.astrabun.ears"),
    q("skill1", "quips.astrabun.mochiPound"),
    q("victory", "quips.astrabun.land"),
    q("jump", "quips.astrabun.lowGravity"),
    q("wave", "quips.astrabun.freshMochi"),
    q("skill2", "quips.astrabun.float"),
    q("skill3", "quips.astrabun.fullMoon"),
    q("basic", "quips.astrabun.malletBop"),
    q("wave", "quips.astrabun.fromMoon"),
    q("jump", "quips.astrabun.blink"),
    q("victory", "quips.astrabun.multitool"),
    q("hurt", "quips.astrabun.bruise"),
    q("wave", "quips.astrabun.spotlight"),
    q("jump", "quips.astrabun.hopCount"),
    q("victory", "quips.astrabun.crater"),
  ],
  wombolder: [
    q("skill0", "quips.wombolder.digging"),
    q("hurt", "quips.wombolder.armoured"),
    q("victory", "quips.wombolder.rump"),
    q("basic", "quips.wombolder.bulldoze"),
    q("wave", "quips.wombolder.tunnel"),
    q("skill1", "quips.wombolder.boomerang"),
    q("jump", "quips.wombolder.cantJump"),
    q("skill3", "quips.wombolder.landslide"),
    q("skill2", "quips.wombolder.grudge"),
    q("basic", "quips.wombolder.rumpBump"),
    q("hurt", "quips.wombolder.braced"),
    q("wave", "quips.wombolder.dirt"),
    q("victory", "quips.wombolder.walls"),
    q("wave", "quips.wombolder.stubborn"),
    q("jump", "quips.wombolder.digDig"),
    q("wave", "quips.wombolder.hugs"),
  ],
  shadopus: [
    q("skill0", "quips.shadopus.ink"),
    q("hurt", "quips.shadopus.eightArms"),
    q("victory", "quips.shadopus.gone"),
    q("skill2", "quips.shadopus.inkCloud"),
    q("wave", "quips.shadopus.wave"),
    q("basic", "quips.shadopus.sneaky"),
    q("jump", "quips.shadopus.splat"),
    q("skill3", "quips.shadopus.kraken"),
    q("skill1", "quips.shadopus.inkStrike"),
    q("hurt", "quips.shadopus.squishy"),
    q("wave", "quips.shadopus.midnight"),
    q("jump", "quips.shadopus.rock"),
    q("victory", "quips.shadopus.witnesses"),
    q("wave", "quips.shadopus.sneeze"),
    q("victory", "quips.shadopus.multitask"),
    q("skill2", "quips.shadopus.seeInk"),
  ],
  pangrove: [
    q("skill2", "quips.pangrove.surprise"),
    q("hurt", "quips.pangrove.leafScales"),
    q("victory", "quips.pangrove.plates"),
    q("skill0", "quips.pangrove.tongue"),
    q("wave", "quips.pangrove.seeMeDig"),
    q("hurt", "quips.pangrove.leafMeAlone"),
    q("jump", "quips.pangrove.leafing"),
    q("skill3", "quips.pangrove.leafStorm"),
    q("skill1", "quips.pangrove.shrapnel"),
    q("basic", "quips.pangrove.scaleSwipe"),
    q("hurt", "quips.pangrove.ball"),
    q("wave", "quips.pangrove.ants"),
    q("jump", "quips.pangrove.underground"),
    q("victory", "quips.pangrove.sunny"),
    q("wave", "quips.pangrove.shedding"),
    q("victory", "quips.pangrove.pinecone"),
  ],
  mossloth: [
    q("wave", "quips.mossloth.niceToMeet"),
    q("skill1", "quips.mossloth.slowTime"),
    q("hurt", "quips.mossloth.moss"),
    q("victory", "quips.mossloth.garden"),
    q("skill0", "quips.mossloth.seed"),
    q("basic", "quips.mossloth.lazySwing"),
    q("jump", "quips.mossloth.beingFast"),
    q("skill3", "quips.mossloth.overgrowth"),
    q("skill2", "quips.mossloth.lazySwap"),
    q("victory", "quips.mossloth.standStill"),
    q("wave", "quips.mossloth.wakeMe"),
    q("wave", "quips.mossloth.tomorrow"),
    q("hurt", "quips.mossloth.poke"),
    q("victory", "quips.mossloth.snail"),
    q("jump", "quips.mossloth.jumped"),
    q("skill1", "quips.mossloth.suggestion"),
  ],
};

/** Said, with its own lines, by a champion whose first heart you have. */
export const FRIEND_QUIPS: Record<CharacterId, readonly Quip[]> = {
  voltkit: [
    q("wave", "quips.voltkit.friendOne"),
    q("victory", "quips.voltkit.friendTwo"),
  ],
  cindrake: [
    q("wave", "quips.cindrake.friendOne"),
    q("victory", "quips.cindrake.friendTwo"),
  ],
  tidefin: [
    q("wave", "quips.tidefin.friendOne"),
    q("victory", "quips.tidefin.friendTwo"),
  ],
  auralynx: [
    q("wave", "quips.auralynx.friendOne"),
    q("victory", "quips.auralynx.friendTwo"),
  ],
  lumoth: [
    q("wave", "quips.lumoth.friendOne"),
    q("victory", "quips.lumoth.friendTwo"),
  ],
  mystowl: [
    q("wave", "quips.mystowl.friendOne"),
    q("victory", "quips.mystowl.friendTwo"),
  ],
  terradon: [
    q("wave", "quips.terradon.friendOne"),
    q("victory", "quips.terradon.friendTwo"),
  ],
  duskveil: [
    q("wave", "quips.duskveil.friendOne"),
    q("victory", "quips.duskveil.friendTwo"),
  ],
  coilemur: [
    q("wave", "quips.coilemur.friendOne"),
    q("victory", "quips.coilemur.friendTwo"),
  ],
  pyranda: [
    q("wave", "quips.pyranda.friendOne"),
    q("victory", "quips.pyranda.friendTwo"),
  ],
  glacelle: [
    q("wave", "quips.glacelle.friendOne"),
    q("victory", "quips.glacelle.friendTwo"),
  ],
  halcyra: [
    q("wave", "quips.halcyra.friendOne"),
    q("victory", "quips.halcyra.friendTwo"),
  ],
  sunbara: [
    q("wave", "quips.sunbara.friendOne"),
    q("victory", "quips.sunbara.friendTwo"),
  ],
  astrabun: [
    q("wave", "quips.astrabun.friendOne"),
    q("victory", "quips.astrabun.friendTwo"),
  ],
  wombolder: [
    q("wave", "quips.wombolder.friendOne"),
    q("victory", "quips.wombolder.friendTwo"),
  ],
  shadopus: [
    q("wave", "quips.shadopus.friendOne"),
    q("victory", "quips.shadopus.friendTwo"),
  ],
  pangrove: [
    q("wave", "quips.pangrove.friendOne"),
    q("victory", "quips.pangrove.friendTwo"),
  ],
  mossloth: [
    q("wave", "quips.mossloth.friendOne"),
    q("victory", "quips.mossloth.friendTwo"),
  ],
};

/** A line for this champion, never `last` again (index into its pool). */
export function pickQuip(
  champion: CharacterId,
  last: string | undefined,
  poked: boolean,
  random: () => number = Math.random,
  friend = false,
): Quip {
  const own = [
    ...(CHAMPION_QUIPS[champion] ?? []),
    ...(friend ? (FRIEND_QUIPS[champion] ?? []) : []),
  ];
  // Poked again and again: those answers. Otherwise its own voice more
  // often than the shared pool (two in three).
  const pool = poked
    ? POKED_QUIPS
    : random() < 2 / 3 && own.length
      ? own
      : COMMON_QUIPS;
  const choices = pool.filter((quip) => quip.text !== last);
  return choices[Math.floor(random() * choices.length)] ?? pool[0];
}
