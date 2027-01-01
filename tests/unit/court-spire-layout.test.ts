import { afterEach, describe, expect, it } from "vitest";
import {
  OBSTACLES,
  blocked,
  currentObstacles,
  useObstacles,
} from "@arena/shared";
import { SPIRE_FLOORS, SPIRE_ZONES } from "../../packages/shared/src/spire";
import {
  SPIRE_COURT_LAYOUTS,
  SPIRE_STAIRS,
  spireCourtWalls,
} from "../../packages/shared/src/spire-court";
import { createSpireArena } from "../../apps/server/src/spire";
import { RAID_BOSS_ARENA } from "../../apps/client/src/raid-arena-art";
import { spireFloorPieces } from "../../apps/client/src/spire-court-art";
import {
  MODELED_SPIRE_RECT,
  SPIRE_RIM,
} from "../../apps/client/src/spire-court-frame";
import { withSpare } from "../../scripts/court-blender/camera-room";
import {
  SPIRE_LAYOUT_IDS,
  SPIRE_ZONE_IDS,
  spireLayoutOf,
  spireModelOf,
} from "../../scripts/court-blender/spire-layout";
import type { Spot, Window } from "../../scripts/court-blender/windows";

/*
 * A Spire zone's courts as numbers for Blender (scripts/court-blender/
 * spire-layout.ts; docs/modeled-courts.md): held against the server's own
 * climbs, floor by floor.
 */
afterEach(() => useObstacles(OBSTACLES));

const inside = ({ x, y }: Spot, [x0, x1, y0, y1]: Window) =>
  x >= x0 && x <= x1 && y >= y0 && y <= y1;
const at = ({ x, y }: Spot) => ({ x, y });

function climbAt(zone: number, floor: number) {
  const room = createSpireArena("COURT", zone) as any;
  for (let i = 0; i < 4; i++) room.add(`p${i}`, `P${i}`, "voltkit");
  room.configureSpire({ startFloor: floor, ceiling: zone * 10 });
  room.start();
  expect(room.raid.spire.floor).toBe(floor);
  return room;
}

it("reads the seven zones", () => {
  expect(SPIRE_ZONE_IDS).toEqual([1, 2, 3, 4, 5, 6, 7]);
});

describe.each(SPIRE_ZONE_IDS)("zone %i", (zone) => {
  const courts = SPIRE_LAYOUT_IDS.map((id) => spireLayoutOf(zone, id));

  it("has each of its floors on exactly one court", () => {
    const { floor, arena } = courts[0].summit;
    const floors = [...courts.flatMap((c) => c.floors), floor];
    expect(floors.sort((a, b) => a - b)).toEqual(
      Object.values(SPIRE_FLOORS)
        .filter((f) => f.zone === zone)
        .map((f) => f.floor),
    );
    expect(arena).toBe(RAID_BOSS_ARENA[SPIRE_ZONES[zone].boss]);
    expect(SPIRE_FLOORS[floor].kind).toBe("boss");
  });

  it("gives every floor the cover, orbs and places its climb has", () => {
    for (const court of courts)
      for (const floor of court.floors) {
        const room = climbAt(zone, floor);
        room.walls();
        expect(currentObstacles()).toEqual(court.cover);
        expect(room.orbSpots().map(at)).toEqual(court.orbs);
        expect(room.players.map(at)).toEqual(court.raiders);
        // Whoever comes, comes where the reader says.
        const { kind, elite, waves } = SPIRE_FLOORS[floor];
        const coming = elite ? [elite.captain] : waves.flat();
        for (const echo of coming)
          for (let i = 0; i < 20; i++) {
            const spot = room.spawnPoint(echo, kind === "elite");
            expect(
              court.echoes.some((e) => inside(spot, e.at)),
              `floor ${floor} ${echo.character} ${spot.x},${spot.y}`,
            ).toBe(true);
          }
      }
  });

  it("knows its stairs, ring and rim from its stones", () => {
    for (const court of courts) {
      expect(court.cover[court.stairs]).toEqual(SPIRE_STAIRS);
      const stones = court.cover.filter((_, i) => i !== court.stairs);
      expect(stones).toEqual(SPIRE_COURT_LAYOUTS[court.layout].blocks);
      useObstacles(court.cover);
      const { ring } = court;
      for (let a = 0; a < 48; a++)
        expect(
          blocked(
            ring.x + Math.cos(a) * ring.r,
            // The ground is drawn squashed, so the ring is as well.
            ring.y + Math.sin(a) * ring.r * 0.65,
            1,
          ),
        ).toBe(false);
      expect(court.rim).toBe(SPIRE_RIM);
      const { x, y, w, h } = MODELED_SPIRE_RECT;
      expect(court.windows.around).toEqual([x, x + w, y, y + h]);
      // The camera never looks past the sky's picture, on any screen, and
      // there is room to spare above.
      const [left, right, top, bottom] = court.seen;
      expect(-y).toBeGreaterThanOrEqual(withSpare(-top));
      expect(x).toBeLessThanOrEqual(left);
      expect(x + w).toBeGreaterThanOrEqual(right);
      expect(y + h).toBeGreaterThanOrEqual(bottom);
    }
  });

  it("is modeled once, every court's stones in it", () => {
    const model = spireModelOf(zone);
    const feet = model.cover.map((o) => JSON.stringify(o));
    expect(new Set(feet).size).toBe(feet.length);
    expect(model.cover[model.stairs]).toEqual(SPIRE_STAIRS);
    for (const court of courts)
      expect(model.sets[court.layout].map((i) => model.cover[i])).toEqual(
        court.cover,
      );
    expect(model.windows[`lit-${model.stairs}`]).toEqual(
      model.windows[`cover-${model.stairs}`],
    );
  });

  it("draws its stones today on the same footprints", () => {
    for (const court of courts)
      for (const floor of court.floors) {
        const names = spireFloorPieces(
          zone,
          floor,
          SPIRE_FLOORS[floor].kind,
          1,
        ).map((p) => p.name);
        expect(names.filter((n) => /^block\d+$/.test(n))).toHaveLength(
          court.stairs,
        );
        expect(
          spireCourtWalls({ floor, kind: SPIRE_FLOORS[floor].kind }),
        ).toEqual(court.cover);
      }
  });
});

it("a story stage's open floor has only the stairs", () => {
  const open = spireLayoutOf(1, "open");
  expect(open.floors).toEqual([]);
  expect(open.cover).toEqual([SPIRE_STAIRS]);
});
