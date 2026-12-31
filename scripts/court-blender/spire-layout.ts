// A Spire zone's courts as numbers for Blender, read from the game. A zone is
// one platform in one look; its floors put one of five sets of cover on it
// (packages/shared/src/spire-court.ts), so a zone's court is a zone and a set.
// The zone's boss floor is its raid's arena (raid-layout.ts, "ascendant").
import { ORB_SPOTS, type Rect } from "../../packages/shared/src/index";
import {
  SPIRE_COURT_LAYOUTS,
  SPIRE_RING,
  SPIRE_STAIRS,
  spireCourtLayout,
  spireEchoSpawnCandidate,
  spireRaiderSpawn,
  type SpireCourtLayoutId,
} from "../../packages/shared/src/spire-court";
import {
  SPIRE_FLOORS,
  SPIRE_SEATS,
  SPIRE_ZONES,
} from "../../packages/shared/src/spire";
import {
  MODELED_SPIRE_RECT,
  SPIRE_RIM,
} from "../../apps/client/src/spire-court-frame";
import { spireModelId } from "../../apps/client/src/courts/model-ids";
import { arenaOf, type RaidArenaId } from "./boss-places";
import { raidSeen } from "./camera-room";
import {
  COURT,
  coverWindows,
  shadeWindows,
  windowOf,
  windowRound,
  type ModelLayout,
  type Spot,
  type Window,
} from "./windows";

/** What a zone's pictures are made from: its platform, its sky, and every
 * stone of its five sets of cover. */
export interface SpireModel extends ModelLayout {
  /** Which of `cover` each set puts on the platform. */
  sets: Record<SpireCourtLayoutId, number[]>;
  /** Which of `cover` are the stairs up: also modeled lit, for a cleared floor. */
  stairs: number;
  /** The rune ring with the floor's number: nothing stands on it. It lies
   * squashed as the ground does (WORLD_ART.groundY), `r` px each way across. */
  ring: Spot & { r: number };
  /** The platform's coping along each edge, px wide. People walk on it. */
  rim: number;
}
/** One of a zone's courts, with all there is to know before a model is begun:
 * `cover` is its own set, the stairs last. */
export interface SpireLayout extends Omit<SpireModel, "sets"> {
  zone: number;
  /** The set of cover, and the zone's floors that use it (none: only a story stage). */
  layout: SpireCourtLayoutId;
  floors: number[];
  /** Where the healing and energy orbs lie. */
  orbs: Spot[];
  raiders: Spot[];
  /** Where Echoes appear, by role; "captain" is the elite floor's own boss. */
  echoes: { role: string; at: Window }[];
  /** The zone's last floor, and the raid arena it is fought in. */
  summit: { floor: number; arena: RaidArenaId };
  /** The world the camera shows at most (camera-room.ts). */
  seen: Window;
}

export const SPIRE_ZONE_IDS = Object.values(SPIRE_ZONES).map((z) => z.id);
export const SPIRE_LAYOUT_IDS = Object.keys(
  SPIRE_COURT_LAYOUTS,
) as SpireCourtLayoutId[];

const floorsIn = (zone: number) =>
  Object.values(SPIRE_FLOORS).filter((f) => f.zone === zone);

/** Every corner of the space an Echo's place is rolled in: 0 or 1 each. */
const ROLLS = [0, 1].flatMap((a) =>
  [0, 1].flatMap((b) => [0, 1].map((c) => [a, b, c])),
);
type Role = Parameters<typeof spireEchoSpawnCandidate>[0];
/** Where Echoes of a role may appear, as one window for each side they keep to. */
function echoWindows(name: string, role: Role, elite = false) {
  const spots = ROLLS.map(([a, b, c]) =>
    // The game rolls just under 1; its places are straight lines between.
    spireEchoSpawnCandidate(role, elite, (k) => [a, b, c][k - 1]),
  );
  // Skirmishers come at the top or at the bottom edge, never between.
  const sides =
    role === "skirmisher" && !elite
      ? [spots.filter((s) => s.y < 450), spots.filter((s) => s.y >= 450)]
      : [spots];
  return sides.map((side) => ({ role: name, at: windowRound(side) }));
}

/** A set's stones and the stairs. */
const coverOf = (id: SpireCourtLayoutId): Rect[] => [
  ...SPIRE_COURT_LAYOUTS[id].blocks,
  SPIRE_STAIRS,
];
const sameFoot = (a: Rect) => (b: Rect) =>
  a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;

/** A zone among all that can be modeled (models.ts). */
export { spireModelId };

/** What render.py builds a zone from. */
export function spireModelOf(zone: number): SpireModel {
  // Stairs first: they stand in every set.
  const cover = [SPIRE_STAIRS, ...SPIRE_LAYOUT_IDS.flatMap(coverOf)].filter(
    (foot, i, all) => all.findIndex(sameFoot(foot)) === i,
  );
  const stairs = cover.findIndex(sameFoot(SPIRE_STAIRS));
  const pieces = coverWindows(cover);
  return {
    folder: spireModelId(zone).replaceAll("-", "_"),
    cover,
    hazards: [],
    windows: {
      court: COURT,
      around: windowOf(MODELED_SPIRE_RECT),
      ...pieces,
      ...shadeWindows(cover),
      [`lit-${stairs}`]: pieces[`cover-${stairs}`],
    },
    alone: true,
    sets: Object.fromEntries(
      SPIRE_LAYOUT_IDS.map((id) => [
        id,
        coverOf(id).map((foot) => cover.findIndex(sameFoot(foot))),
      ]),
    ) as Record<SpireCourtLayoutId, number[]>,
    stairs,
    ring: SPIRE_RING,
    rim: SPIRE_RIM,
  };
}

export function spireLayoutOf(
  zone: number,
  id: SpireCourtLayoutId,
): SpireLayout {
  const { boss } = SPIRE_ZONES[zone],
    { blocks, orbs } = SPIRE_COURT_LAYOUTS[id];
  const { sets, windows, ...zoneOf } = spireModelOf(zone);
  const cover = coverOf(id);
  const floors = floorsIn(zone);
  return {
    ...zoneOf,
    cover,
    windows: {
      court: windows.court,
      around: windows.around,
      ...coverWindows(cover),
      ...shadeWindows(cover),
    },
    zone,
    layout: id,
    floors: floors
      .filter((f) => spireCourtLayout(f.floor, f.kind)?.id === id)
      .map((f) => f.floor),
    stairs: blocks.length,
    orbs: [...(orbs ?? ORB_SPOTS)],
    raiders: Array.from({ length: SPIRE_SEATS }, (_, i) => spireRaiderSpawn(i)),
    echoes: [
      ...echoWindows("front", "front"),
      ...echoWindows("caster", "caster"),
      ...echoWindows("skirmisher", "skirmisher"),
      ...echoWindows("captain", "front", true),
    ],
    summit: {
      floor: floors.find((f) => f.kind === "boss")!.floor,
      arena: arenaOf(boss),
    },
    seen: raidSeen(),
  };
}
