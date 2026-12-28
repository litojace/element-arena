import { afterEach, describe, expect, it, vi } from "vitest";
import type { SnoozakuCue } from "../../apps/client/src/boss-snoozaku";
import {
  isLent,
  noteRoot,
  type CapSeat,
} from "../../apps/client/src/boss-lent-parts";
import {
  SNOOZAKU_CAP,
  SNOOZAKU_TRUNK,
} from "../../apps/client/src/boss-snoozaku-rig";
import { SNOOZAKU_MOON } from "../../apps/client/src/boss-redesign/snoozaku-moon/design";
import type { Landing } from "../../apps/client/src/boss-skills/kit/landings";
import {
  BOB,
  capLine,
} from "../../apps/client/src/boss-skills/snoozaku/cap-line";
import { NODES } from "../../apps/client/src/boss-skills/snoozaku/limb";
import { drawSlam } from "../../apps/client/src/boss-skills/snoozaku/slam";
import { cast, pictured } from "./boss-skills-stage";

/*
 * Nightcap Slam (apps/client/src/boss-skills/snoozaku/cap-line.ts): the moon's
 * own cap, grown out of its brim and whipped along the lane that hits.
 */
const WINDING = {
  phase: 1,
  time: 1,
  stride: 0,
  speed: 0,
  reduced: false,
  lavish: true,
  windKind: "tail-splash",
  windup: 1,
  castAge: 99,
  roarAge: 99,
  exposed: false,
  stagger: false,
  hurt: 0,
  dead: false,
  deadAge: 0,
} as unknown as SnoozakuCue;
/** The court's px for one of the rig's. */
const RIG = 0.8;
const LONG = 340;
const FEET = { x: 600, y: 450 };

/** Where the cap sits on the court, the moon facing one of its eight ways. */
function seatOf(facing: number): CapSeat {
  const { cap } = SNOOZAKU_MOON.stand!(WINDING, facing);
  if (!cap) throw Error(`the moon has no cap, facing ${facing}`);
  return {
    ...cap,
    x: FEET.x + cap.x * RIG,
    y: FEET.y + cap.y * RIG,
    brim: cap.brim * RIG,
  };
}
/** Facing 0 is toward us, 2 is right. */
const laneOf = (facing: number, off = 0) => {
  const to = ((2 - facing) * Math.PI) / 4 + off;
  return {
    ...FEET,
    tx: FEET.x + Math.cos(to) * LONG,
    ty: FEET.y + Math.sin(to) * LONG,
    radius: 57.5,
  };
};
const WAYS = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((facing) =>
  [-0.4, 0, 0.4].map((off) => [facing, off] as const),
);

describe("Nightcap Slam", () => {
  it.each(WAYS)(
    "lies to the very end of its lane, and in it (facing %i, %f)",
    (facing, off) => {
      const seat = seatOf(facing),
        lane = laneOf(facing, off),
        line = capLine(seat, lane, 1, 1),
        [ux, uy] = [(lane.tx - lane.x) / LONG, (lane.ty - lane.y) / LONG],
        along = (n: { x: number; y: number }) =>
          (n.x - lane.x) * ux + (n.y - lane.y) * uy,
        end = along(line[NODES - 1]) + seat.brim * BOB;
      expect(Math.abs(end - LONG)).toBeLessThan(4);
      // (Struck away from us, its horn is over the lane's middle: it comes down on it from there.)
      const down = Math.max(190, along(seat) + 150);
      for (const n of line.filter((n) => along(n) > down))
        expect(
          Math.abs((n.y - lane.y) * ux - (n.x - lane.x) * uy) + n.r,
        ).toBeLessThanOrEqual(lane.radius + 2);
    },
  );
  it.each(WAYS)(
    "bends, and never folds over itself (facing %i, %f)",
    (facing, off) => {
      for (const grown of [0.12, 0.3, 0.6, 1])
        for (const fallen of [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1]) {
          const line = capLine(
            seatOf(facing),
            laneOf(facing, off),
            grown,
            fallen,
          );
          for (let i = 1; i < line.length - 1; i++) {
            const [a, b, c] = line.slice(i - 1),
              turn = Math.abs(
                Math.atan2(
                  (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x),
                  (b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y),
                ),
              ),
              round = Math.hypot(c.x - b.x, c.y - b.y) / Math.max(turn, 1e-6);
            expect(round / b.r, `${grown} ${fallen} ${i}`).toBeGreaterThan(
              1.05,
            );
          }
        }
    },
  );
  it("grows out of its brim, stands over its lane, and comes down in one sweep", () => {
    for (let facing = 0; facing < 8; facing++) {
      const seat = seatOf(facing),
        lane = laneOf(facing);
      for (const fallen of [0, 0.5, 1]) {
        const [root] = capLine(seat, lane, 1, fallen);
        expect(root).toMatchObject({ x: seat.x, y: seat.y });
      }
      expect(
        Math.min(...capLine(seat, lane, 1, 0).map((n) => n.y)),
      ).toBeLessThan(seat.y - 90);
      // From one frame to the next no part of it jumps.
      for (let f = 0; f < 1; f += 0.02) {
        const now = capLine(seat, lane, 1, f),
          next = capLine(seat, lane, 1, f + 0.02);
        now.forEach((n, i) =>
          expect(
            Math.hypot(next[i].x - n.x, next[i].y - n.y),
            `facing ${facing}, ${f.toFixed(2)}`,
          ).toBeLessThan(60),
        );
      }
    }
  });

  describe("on the moon", () => {
    afterEach(() => vi.restoreAllMocks());
    it("takes the place of its everyday cap, which comes back after", () => {
      const at = (age: number) => {
        let lent: boolean[] = [];
        pictured(false, { boss: "somnara" }, (stage) => {
          const { scene } = stage.fx,
            { x, y } = stage.boss,
            seat = seatOf(2);
          noteRoot(scene, SNOOZAKU_TRUNK, {
            x,
            y,
            behind: false,
            cap: { ...seat, x: x + seat.x - FEET.x, y: y + seat.y - FEET.y },
          });
          drawSlam(stage, {
            age,
            landed: 10 - age,
            kept: {},
            cast: cast("tail-splash", {
              x,
              y,
              tx: x + LONG,
              ty: y,
              radius: 57.5,
            }),
          } as unknown as Landing);
          lent = [...SNOOZAKU_CAP, SNOOZAKU_TRUNK].map((part) =>
            isLent(scene, part),
          );
        });
        return lent;
      };
      // Its cloth and its bob, and never a trunk: it has none.
      expect(at(0.1)).toEqual([true, true, false]);
      expect(at(0.9)).toEqual([false, false, false]);
    });
  });
});
