/**
 * What room a story stage is played in (docs/story/04-systems.md, section
 * 3), read from the stage's row alone: the server's one factory builds
 * the room from this plan, so no room, handler or screen names a stage.
 *
 * - duel, teams, ffa: the game's own match room in that mode, with bots;
 *   an arcade rule on the stage's court instead runs in the arcade room.
 * - waves, elite: a Spire room with the stage's own floor.
 * - keeper: the Keeper's raid, its `story` variant (section 3a).
 * - a floor game (types.ts, STORY_FLOOR_GAMES): a Spire zone's open floor
 *   with the game's own rules and nobody to beat.
 *
 * The room's rules are **only the stage's own** (the lead's decision, 18
 * Dec): an arcade rule brings none of its weekly event's mutators (Quick
 * match, Orb rain), and the number of rounds is the row's. One exception
 * belongs to the rule itself: Crown Chase's moving hill is scored by Crown
 * Hill's code, so a Crown Chase stage keeps `crown`.
 */
import { z } from "zod";
import type { ArcadeId } from "../arcade.js";
import {
  RULES,
  characterSchema,
  identitySchema,
  type ArenaId,
  type CharacterId,
  type MutatorId,
} from "../index.js";
import type { RaidBossId } from "../raid-roster.js";
import {
  SPIRE_ZONES,
  type SpireEliteMechanic,
  type SpireRole,
} from "../spire.js";
import { STORY_ALLY } from "./allies.js";
import { STORY_ID } from "./catalog.js";
import type { TussleSnapshot } from "./first-tussle.js";
import { foeDamageOf } from "./foe-damage.js";
import type { OctaveSnapshot } from "./octave-game.js";
import type { ShySnapshot } from "./shy-start.js";
import type { EscortSnapshot, StoryEscortId } from "./escort.js";
import {
  floorGameOf,
  STORY_YOU,
  type StoryBotLevel,
  type StoryFloorGameId,
  type StoryFoe,
  type StoryStage,
  type StoryStageId,
} from "./types.js";

/** The room a stage runs in. */
export type StoryRoomKind = "match" | "arcade" | "spire" | "raid" | "floor";

/** How far a foe's own health (`StoryFoe.health`, `encoreHealth`) may go: past these it is another fight. */
export const STORY_FOE_HEALTH = { least: 0.4, most: 2 };

/** One opponent as a room seats it: its champion is always named. */
export interface StoryRoomFoe {
  champion: CharacterId;
  level: StoryBotLevel;
  /** Its full health, times its champion's own, when the row changes it. */
  health?: number;
  echo: boolean;
  /** Its Spire role (waves), when the row gave one. */
  role?: SpireRole;
  /** The wave it comes in (0 the first); 0 outside wave stages. */
  wave: number;
  borrows?: SpireEliteMechanic;
  /** A captain's strength and size in a match room (captain.ts). */
  captain?: true;
}

export interface StoryRoomPlan {
  stageId: StoryStageId;
  encore: boolean;
  room: StoryRoomKind;
  mode: "duel" | "teams" | "ffa" | "raid";
  /** The court of a match or arcade room. */
  court?: ArenaId;
  /** The Spire zone whose court and colours a Spire room takes. */
  spireZone?: number;
  /** The Keeper's raid. */
  boss?: RaidBossId;
  /** What a floor room plays. */
  game?: StoryFloorGameId;
  /**
   * The Keeper's raid rolls its luck, as any raid does (a random trait, a
   * Gilded boss now and then): in an Encore only. On the trail a Keeper is
   * the same fight, under the same name, at every try.
   */
  rolls: boolean;
  /** The arcade rule of an arcade room. */
  arcade?: ArcadeId;
  /** The room's match rules: the stage's own, nothing else. */
  mutators: MutatorId[];
  /** First to this many rounds, or null for the room's own default. */
  rounds: number | null;
  /** The ultimate can't be cast and its meter doesn't fill. */
  noUltimate: boolean;
  /** Who or what the player keeps alive beside them (escort.ts), or nobody. */
  escort: StoryEscortId | null;
  foes: StoryRoomFoe[];
  /** The share of their damage the foes deal the player's side (foe-damage.ts). */
  foeDamage: number;
  /** Champions beside the player, each at the ally rule (allies.ts). */
  allies: { champion: CharacterId; level: StoryBotLevel }[];
}

/**
 * The court a match room on a Spire zone's place takes: the Spire's wave
 * floors are fought on the Coliseum ("classic"), with the zone's colours
 * (apps/server/src/spire.ts, clearBossCourt).
 */
const SPIRE_WAVE_COURT: ArenaId = "classic";

/**
 * The match rules that change a Spire room's fight (a raid's fight reads
 * them too); the rest are a match's rounds, or how it is scored.
 */
export const SPIRE_ROOM_MUTATORS: readonly MutatorId[] = [
  "turbo",
  "glass",
  "orbs",
  "speed",
];

/**
 * The champion for a foe the row names only by its Spire role: one of the
 * zone's kin (`SPIRE_ZONES[zone].kin`), turned by the room's seed so a
 * replay meets other faces. `index` is the foe's place in the row. Never
 * a face in `allies`: you don't fight an Echo of the champion beside you
 * (chapter 1's T4, with Terradon, meets Wombolder's and Pangrove's).
 * `you` is the player's pick, for a foe who is the player's own champion.
 */
export function echoChampion(
  foe: StoryFoe,
  zone: number,
  index: number,
  seed: number,
  allies: readonly CharacterId[] = [],
  you?: CharacterId,
): CharacterId {
  if (foe.champion === STORY_YOU) {
    if (!you) throw new Error("A foe is the player's own: name their pick");
    return you;
  }
  if (foe.champion) return foe.champion;
  const all = SPIRE_ZONES[zone]?.kin ?? SPIRE_ZONES[1].kin;
  const others = all.filter((c) => !allies.includes(c));
  const kin = others.length ? others : all;
  return kin[(((seed + index) % kin.length) + kin.length) % kin.length];
}

const MODE: Record<StoryStage["kind"], StoryRoomPlan["mode"]> = {
  duel: "duel",
  teams: "teams",
  ffa: "ffa",
  waves: "raid",
  elite: "raid",
  keeper: "raid",
  medley: "raid",
  "first-tussle": "raid",
};

/**
 * The room for a stage (its Encore when `encore`: every foe at the row's
 * Encore level, or its own `encore`), with `seed` choosing the faces of
 * role-only foes and `you` the player's pick (a row with a `STORY_YOU` foe
 * needs it), after `lostGoes` lost goes in a row (foe-damage.ts). Throws
 * when the row can't be played in the room its kind names, which the
 * catalog's own test keeps from happening
 * (tests/unit/story-room-plan.test.ts).
 */
export function storyRoomPlan(
  stage: StoryStage,
  encore: boolean,
  seed = 0,
  you?: CharacterId,
  lostGoes = 0,
): StoryRoomPlan {
  const where = `Story stage ${stage.id}`;
  const rules = stage.rules ?? [];
  const arcade = rules.find((r) => r.kind === "arcade")?.event;
  const mutators = rules.flatMap((r) => (r.kind === "mutator" ? [r.id] : []));
  if (arcade === "crown-chase" && !mutators.includes("crown"))
    mutators.push("crown");
  if (encore && stage.encore === null)
    throw new Error(`${where}: it has no Encore`);
  const kind = stage.kind;
  const place = stage.place;
  const zone = "spireZone" in place ? place.spireZone : 1;
  const level = (foe: StoryFoe): StoryBotLevel =>
    encore ? (foe.encore ?? stage.encore ?? "hard") : foe.level;
  const health = (foe: StoryFoe) => (encore ? foe.encoreHealth : foe.health);
  const plan: StoryRoomPlan = {
    stageId: stage.id,
    encore,
    room: "match",
    mode: MODE[kind],
    rolls: encore && kind === "keeper",
    mutators,
    rounds: stage.rounds ?? null,
    noUltimate: rules.some((r) => r.kind === "no-ultimate"),
    escort: rules.find((r) => r.kind === "escort")?.body ?? null,
    foes: stage.foes.map((foe, i) => ({
      champion: echoChampion(foe, zone, i, seed, stage.allies ?? [], you),
      level: level(foe),
      ...(health(foe) !== undefined ? { health: health(foe) } : {}),
      echo: !!foe.echo,
      ...(foe.role ? { role: foe.role } : {}),
      wave: foe.wave ?? 0,
      ...(foe.borrows ? { borrows: foe.borrows } : {}),
      ...(foe.captain ? { captain: true as const } : {}),
    })),
    foeDamage: foeDamageOf(stage.id, encore, lostGoes),
    allies: (stage.allies ?? []).map((champion) => ({
      champion,
      level: STORY_ALLY.level,
    })),
  };
  const { least, most } = STORY_FOE_HEALTH;
  for (const { health = 1, encoreHealth = 1 } of stage.foes)
    for (const times of [health, encoreHealth])
      if (!(times >= least && times <= most))
        throw new Error(
          `${where}: a foe's health is ${least} to ${most} times its champion's, not ${times}`,
        );
  const inMatch = kind === "duel" || kind === "teams" || kind === "ffa";
  if (!inMatch && stage.foes.some((f) => f.captain))
    throw new Error(
      `${where}: a \`captain\` is a match room's (an elite stage's borrows a move)`,
    );
  if (plan.rounds && plan.rounds > RULES.roundsToWin)
    throw new Error(`${where}: first to ${RULES.roundsToWin} rounds at most`);
  if (plan.escort && kind !== "waves" && kind !== "elite")
    throw new Error(`${where}: an escort is kept alive in a Spire room`);
  if (kind === "keeper") {
    if (!("raid" in place))
      throw new Error(`${where}: a Keeper stage is fought in its raid`);
    return { ...plan, room: "raid", boss: place.raid, rounds: null };
  }
  const game = floorGameOf(kind);
  if (game) {
    if (!("spireZone" in place))
      throw new Error(`${where}: a ${kind} stage is played in the Spire`);
    if (stage.foes.length || stage.allies?.length)
      throw new Error(`${where}: a ${kind} stage seats nobody but the player`);
    return {
      ...plan,
      room: "floor",
      spireZone: place.spireZone,
      game,
      rounds: null,
    };
  }
  if (kind === "waves" || kind === "elite") {
    if (!("spireZone" in place))
      throw new Error(`${where}: a ${kind} stage is fought in the Spire`);
    const captains = stage.foes.filter((f) => f.borrows).length;
    if (kind === "elite" ? captains !== 1 : captains !== 0)
      throw new Error(
        `${where}: an elite stage has one captain who borrows a move, a wave stage none`,
      );
    const idle = mutators.filter((m) => !SPIRE_ROOM_MUTATORS.includes(m));
    if (idle.length || arcade)
      throw new Error(
        `${where}: ${arcade ?? idle.join(", ")} does nothing in a Spire room`,
      );
    // Waves 0, 1, 2…: every number up to the last has its Echoes.
    const waves = new Set(stage.foes.map((f) => f.wave ?? 0));
    if (kind === "waves" && [...waves].some((w) => w > 0 && !waves.has(w - 1)))
      throw new Error(`${where}: its waves skip a number`);
    return { ...plan, room: "spire", spireZone: place.spireZone, rounds: null };
  }
  if ("raid" in place)
    throw new Error(`${where}: a ${kind} stage isn't fought in a raid`);
  const court = "court" in place ? place.court : SPIRE_WAVE_COURT;
  if (!stage.foes.length)
    throw new Error(`${where}: a ${kind} stage needs someone to fight`);
  if (kind === "duel" && (stage.foes.length !== 1 || plan.allies.length))
    throw new Error(`${where}: a duel is one against one`);
  if (kind === "teams" && stage.foes.length !== 1 + plan.allies.length)
    throw new Error(`${where}: a team fight's sides are the same size`);
  if (kind === "ffa" && plan.allies.length)
    throw new Error(`${where}: a free-for-all has no allies`);
  return arcade
    ? { ...plan, room: "arcade", court, arcade }
    : { ...plan, court };
}

/**
 * A player's request to start a stage, as the client sends it
 * (`story-stage`): the stage, its Encore or not, the champion picked, the
 * display name, and the story content the app carries (releases.ts). The
 * server checks the rest: the switch, the release list, the player's own
 * progress.
 */
export const storyStageRequestSchema = identitySchema
  .extend({
    stageId: z.string().max(32).regex(STORY_ID),
    encore: z.boolean().optional(),
    character: characterSchema,
    content: z.number().int().min(0).max(999_999),
  })
  .strict();
export type StoryStageRequest = z.infer<typeof storyStageRequestSchema>;

/**
 * What a story room tells its players in every snapshot (`story` on the
 * Snapshot): which stage it is, whether it is the stage's Encore, and the
 * rules the client shows (the ultimate button's hush mark). The server
 * enforces the rules; this only names them.
 */
export interface StorySnapshot {
  stageId: string;
  encore: boolean;
  /** Played without ultimates (chapter 1's T2). */
  noUltimate?: true;
  /**
   * Who its row's foes are, in the row's order, while a Spire room's
   * briefing shows: the server picks the faces of role-only foes. Older
   * servers don't say.
   */
  foes?: CharacterId[];
  /** The Octave's note and step, while its room plays it (floor/octave/). */
  octave?: OctaveSnapshot;
  /** First Tussle's step, while its room plays it (floor/first-tussle.ts). */
  tussle?: TussleSnapshot;
  /** The first seconds of "Shh" (shy/shy-start.ts). */
  shy?: ShySnapshot;
  /** Who the player keeps alive (escort.ts). */
  escort?: EscortSnapshot;
}

/** A story room's snapshot block, from its plan. */
export const storySnapshot = (plan: StoryRoomPlan): StorySnapshot => ({
  stageId: plan.stageId,
  encore: plan.encore,
  ...(plan.noUltimate ? { noUltimate: true as const } : {}),
});

/** Its `foes`, for a room whose briefing has nobody on the court yet. */
export const storyFoes = (plan: StoryRoomPlan): Pick<StorySnapshot, "foes"> =>
  plan.room === "spire" && plan.foes.length
    ? { foes: plan.foes.map((foe) => foe.champion) }
    : {};
