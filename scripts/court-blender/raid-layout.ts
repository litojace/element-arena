// A raid arena's layout as numbers for Blender, read from the game: its solid
// pillars, the places its rules read on the floor, where its boss and the
// party stand, and how far its camera looks. The Spire's boss floor is fought
// in the same arena, with the marks moved: both fights are here.
import { RULES, type Rect } from "../../packages/shared/src/index";
import {
  ASCENDANT_LUMIWICK,
  ASCENDANT_PRISMELL,
  ASCENDANT_SNOOZAKU,
  ASCENDANT_STORM_TWINS,
  EMBERWING,
  GLOOMSHADE,
  GRUMBLECRAG,
  PRISMATAIL,
  SOMNARA,
  STORM_TWINS,
  TIDEWYRM,
  type RaidBossId,
} from "../../packages/shared/src/raid";
import { MODELED_RAID_RECT } from "../../apps/client/src/court-frame";
import { CRISP_RAIDS } from "../../apps/client/src/courts/raid-crisp";
import { raidModelId } from "../../apps/client/src/courts/model-ids";
import {
  FIGHTS,
  arenaOf,
  bossPlaces,
  openRoom,
  raiderStarts,
  type BossPlaces,
  type Fight,
  type RaidArenaId,
} from "./boss-places";
import { raidSeen } from "./camera-room";
import {
  COURT,
  coverWindows,
  shadeWindows,
  stripsOf,
  windowOf,
  type ModelLayout,
  type Spot,
  type Window,
} from "./windows";

/**
 * A place on the floor the fight's rules read, in one spot all fight long.
 * None is solid. The game draws what stands or glows there on top of the
 * picture: the ground under it stays calm, and nothing painted hides it.
 */
export interface FloorZone extends Spot {
  kind: string;
  /** How far it reaches (px), where it has a reach. */
  r?: number;
  /** How far at most, where a boss's trait or the fight's course widens it. */
  most?: number;
}
export interface RaidFight extends BossPlaces {
  zones: FloorZone[];
}
/** What an arena's pictures are made from: none of what a boss's numbers
 * alone would change, or a balance change would ask for new pictures. */
export interface RaidModel extends ModelLayout {
  /** The floor as a board of equal tiles, where a rule reads it as one. */
  board?: { cols: number; rows: number };
}
/** All there is to know of an arena before its model is begun. */
export interface RaidLayout extends RaidModel {
  boss: RaidBossId;
  fights: Record<Fight, RaidFight>;
  raiders: Spot[];
  /** The world the camera shows at most (camera-room.ts). */
  seen: Window;
}

const MIDDLE = { x: RULES.width / 2, y: RULES.height / 2 };
const zones = (
  kind: string,
  spots: readonly Spot[],
  reach: Pick<FloorZone, "r" | "most"> = {},
): FloorZone[] => spots.map(({ x, y }) => ({ kind, x, y, ...reach }));

/** Each boss's floor zones, in its raid and as an Ascendant. */
const ZONES: Record<RaidBossId, Record<Fight, FloorZone[]>> = {
  grumblecrag: both(
    zones("closing-ring", [MIDDLE], {
      r: GRUMBLECRAG.ring.end,
      most: GRUMBLECRAG.ring.start,
    }),
  ),
  tidewyrm: both([
    ...zones("island", TIDEWYRM.islands, {
      r: TIDEWYRM.islandRadius,
      most: TIDEWYRM.springIslandRadius,
    }),
    ...zones("whirlpool", [TIDEWYRM.home], {
      r: TIDEWYRM.undertow.centreRadius,
    }),
  ]),
  gloomshade: both([
    ...zones("lantern", GLOOMSHADE.lanterns, {
      r: GLOOMSHADE.lightRadius,
      most: GLOOMSHADE.moonlitLightRadius,
    }),
    // It and its copies go from one of these to the next.
    ...zones("boss-spot", GLOOMSHADE.spots),
  ]),
  somnara: {
    raid: zones("rune-pad", SOMNARA.pads, { r: SOMNARA.padRadius }),
    ascendant: zones("rune-pad", ASCENDANT_SNOOZAKU.pads, {
      r: SOMNARA.padRadius,
    }),
  },
  prismatail: {
    raid: [
      ...zones("mirror", PRISMATAIL.mirrors),
      // One light, and in a party's last chapter two: the raid's own are the
      // Ascendant's first ones.
      ...zones("skylight", [
        PRISMATAIL.source,
        ...ASCENDANT_PRISMELL.windows.pair[0],
      ]),
    ],
    ascendant: [
      ...zones("mirror", PRISMATAIL.mirrors),
      ...zones(
        "skylight",
        [
          ...ASCENDANT_PRISMELL.windows.single,
          ...ASCENDANT_PRISMELL.windows.pair,
        ]
          .flat()
          .filter(
            (at, i, all) =>
              all.findIndex((o) => o.x === at.x && o.y === at.y) === i,
          ),
      ),
    ],
  },
  emberwing: {
    raid: zones("brazier", EMBERWING.braziers, { r: EMBERWING.brazierRadius }),
    ascendant: zones("brazier", ASCENDANT_LUMIWICK.braziers, {
      r: EMBERWING.brazierRadius,
    }),
  },
  "storm-twins": {
    raid: zones("post", STORM_TWINS.posts),
    ascendant: zones("post", ASCENDANT_STORM_TWINS.posts),
  },
};
function both(same: FloorZone[]): Record<Fight, FloorZone[]> {
  return { raid: same, ascendant: same };
}

const BOSS_OF = Object.fromEntries(
  (Object.keys(ZONES) as RaidBossId[]).map((boss) => [arenaOf(boss), boss]),
) as Record<RaidArenaId, RaidBossId>;
export const RAID_ARENAS = Object.keys(BOSS_OF) as RaidArenaId[];

/** What stops fighters and shots with everything standing. */
const wallsOf = (boss: RaidBossId): Rect[] =>
  openRoom(boss, "raid")
    .courtWalls()
    .map(({ x, y, w, h }) => ({ x, y, w, h }));

/** An arena among all that can be modeled (models.ts). Not its bare id: the
 * duel courts have those. */
export { raidModelId };

/** What render.py builds a raid arena from. */
export function raidModelOf(arena: RaidArenaId): RaidModel {
  const boss = BOSS_OF[arena],
    cover = wallsOf(boss);
  const { windows: stripWindows, ...strips } = CRISP_RAIDS.has(arena)
    ? stripsOf()
    : { windows: {} };
  return {
    folder: raidModelId(arena).replaceAll("-", "_"),
    cover,
    hazards: [],
    windows: {
      court: COURT,
      around: windowOf(MODELED_RAID_RECT),
      ...coverWindows(cover),
      ...shadeWindows(cover),
      ...stripWindows,
    },
    ...strips,
    ...(cover.length && { alone: true }),
    ...(boss === "gloomshade" && { board: boardOf(GLOOMSHADE.hands) }),
  };
}

export function raidLayoutOf(arena: RaidArenaId): RaidLayout {
  const boss = BOSS_OF[arena];
  const fight = (kind: Fight): RaidFight => ({
    zones: ZONES[boss][kind],
    ...bossPlaces(boss, kind),
  });
  return {
    ...raidModelOf(arena),
    boss,
    fights: Object.fromEntries(FIGHTS.map((f) => [f, fight(f)])) as Record<
      Fight,
      RaidFight
    >,
    raiders: raiderStarts(boss, "raid"),
    seen: raidSeen(),
  };
}
const boardOf = ({ cols, rows }: { cols: number; rows: number }) => ({
  cols,
  rows,
});
