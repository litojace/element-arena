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
  q("jump", "quips.common.letsGo"),
  q("victory", "quips.common.practising"),
  q("hurt", "quips.common.tickles"),
  q("hurt", "quips.common.boop"),
  q("wave", "quips.common.isItTime"),
  q("jump", "quips.common.pickMe"),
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
  q("wave", "quips.common.goodSnacks"),
  q("jump", "quips.common.zoom"),
  q("victory", "quips.common.pose"),
  q("wave", "quips.common.oneMore"),
  q("basic", "quips.common.practiceSwing"),
  q("hurt", "quips.common.tough"),
  q("wave", "quips.common.psst"),
  q("jump", "quips.common.lucky"),
  q("victory", "quips.common.vibes"),
  q("wave", "quips.common.thanks"),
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
];

/** Each champion's own voice. */
export const CHAMPION_QUIPS: Record<CharacterId, readonly Quip[]> = {
  voltkit: [
    q("skill0", "quips.voltkit.zap"),
    q("jump", "quips.voltkit.glide"),
    q("hurt", "quips.voltkit.antennae"),
    q("victory", "quips.voltkit.charged"),
    q("skill1", "quips.voltkit.lightningRod"),
    q("wave", "quips.voltkit.fluffy"),
    q("basic", "quips.voltkit.pewPew"),
    q("jump", "quips.voltkit.fastest"),
  ],
  cindrake: [
    q("skill0", "quips.cindrake.warm"),
    q("victory", "quips.cindrake.crest"),
    q("hurt", "quips.cindrake.hot"),
    q("basic", "quips.cindrake.dare"),
    q("skill1", "quips.cindrake.magmaBomb"),
    q("wave", "quips.cindrake.marshmallow"),
    q("jump", "quips.cindrake.burnHp"),
    q("victory", "quips.cindrake.bigFlames"),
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
  ],
  duskveil: [
    q("skill2", "quips.duskveil.lantern"),
    q("wave", "quips.duskveil.boo"),
    q("hurt", "quips.duskveil.pokeGhost"),
    q("victory", "quips.duskveil.shadows"),
    q("skill1", "quips.duskveil.ghostfire"),
    q("basic", "quips.duskveil.lurking"),
    q("jump", "quips.duskveil.jumpScare"),
    q("wave", "quips.duskveil.hooded"),
  ],
  coilemur: [
    q("skill0", "quips.coilemur.magnetLash"),
    q("hurt", "quips.coilemur.magneticTail"),
    q("jump", "quips.coilemur.buzzing"),
    q("victory", "quips.coilemur.dontLetGo"),
    q("skill1", "quips.coilemur.hugTime"),
    q("wave", "quips.coilemur.fridge"),
    q("basic", "quips.coilemur.gotcha"),
    q("jump", "quips.coilemur.ringTailed"),
  ],
  pyranda: [
    q("wave", "quips.pyranda.hi"),
    q("skill0", "quips.pyranda.chestnuts"),
    q("hurt", "quips.pyranda.tail"),
    q("victory", "quips.pyranda.brave"),
    q("skill2", "quips.pyranda.hide"),
    q("basic", "quips.pyranda.backLine"),
    q("jump", "quips.pyranda.ready"),
    q("wave", "quips.pyranda.roasted"),
  ],
  glacelle: [
    q("skill0", "quips.glacelle.blackIce"),
    q("hurt", "quips.glacelle.warmFinger"),
    q("victory", "quips.glacelle.youreIt"),
    q("wave", "quips.glacelle.frosty"),
    q("skill2", "quips.glacelle.iceCube"),
    q("jump", "quips.glacelle.floating"),
    q("basic", "quips.glacelle.freeze"),
    q("skill3", "quips.glacelle.whiteout"),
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
  ],
  astrabun: [
    q("skill0", "quips.astrabun.moon"),
    q("hurt", "quips.astrabun.ears"),
    q("basic", "quips.astrabun.mochiPound"),
    q("victory", "quips.astrabun.land"),
    q("jump", "quips.astrabun.lowGravity"),
    q("wave", "quips.astrabun.freshMochi"),
    q("skill2", "quips.astrabun.float"),
    q("skill3", "quips.astrabun.fullMoon"),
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
  ],
  pangrove: [
    q("skill2", "quips.pangrove.surprise"),
    q("hurt", "quips.pangrove.leafScales"),
    q("victory", "quips.pangrove.plates"),
    q("skill0", "quips.pangrove.tongue"),
    q("wave", "quips.pangrove.seeMeDig"),
    q("basic", "quips.pangrove.leafMeAlone"),
    q("jump", "quips.pangrove.leafing"),
    q("skill3", "quips.pangrove.leafStorm"),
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
  ],
};

/** A line for this champion, never `last` again (index into its pool). */
export function pickQuip(
  champion: CharacterId,
  last: string | undefined,
  poked: boolean,
  random: () => number = Math.random,
): Quip {
  const own = CHAMPION_QUIPS[champion] ?? [];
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
