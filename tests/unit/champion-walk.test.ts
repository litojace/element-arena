import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { HOVERING, type SkinLook } from "../../apps/client/src/creature-design";
import { Walk, type Going } from "../../apps/client/src/animation/walk";
import { gaitOf } from "../../apps/client/src/animation/walk-legs";
import { framesOf, watchRigs, type Frame } from "../../scripts/walk-clip/feet";
import { walkNumbers } from "../../scripts/walk-clip/walk-numbers";
import { fakeRig } from "./fake-rig";

/**
 * How every champion walks (docs/walk.md), measured on the battle's own rig
 * as the films are (scripts/walk-clip): a foot that is down stays down, the
 * body goes up once a step without trembling, and the steps go by the ground
 * covered (owner, 31 Dec: the old walk shivered). Lengths in rig units, a
 * champion is about 75 tall.
 */
vi.mock("phaser", () => ({ default: {} }));
watchRigs();

const ALL = Object.keys(CHARACTERS) as CharacterId[],
  ON_FEET = ALL.filter((id) => !HOVERING.includes(id));
const FPS = 60,
  START = 5000;
const WAYS = { right: [1, 0], down: [0, 1], up: [0, -1] } as const;
type Way = keyof typeof WAYS;
/** A stretch of the way: seconds, and how fast (0: it stands). */
type Leg = readonly [seconds: number, speed: number];

/** What the rig of `id` draws, frame by frame, going `way`. */
function going(id: CharacterId, way: Way, legs: Leg[], skin?: SkinLook) {
  const { rig } = fakeRig(id, skin),
    [x, y] = WAYS[way],
    angle = Math.atan2(y, x);
  let at = 0,
    now = START;
  for (const [seconds, speed] of legs)
    for (let f = 0; f < seconds * FPS; f++) {
      at += speed / FPS;
      now += 1000 / FPS;
      rig.render(
        {
          hp: 100,
          // (The game's own px: a rig unit is 0.7 of one.)
          speed: speed * 0.7,
          angle,
          moveAngle: speed ? angle : undefined,
          dash: false,
          jump: false,
          skin,
        },
        x * at,
        y * at,
        now,
        1,
        false,
      );
    }
  return framesOf(rig);
}
/** The numbers of a steady walk: its first half second is its start. */
const steady = (id: CharacterId, way: Way, speed: number, skin?: SkinLook) =>
  walkNumbers(going(id, way, [[2, speed]], skin).slice(FPS / 2));
/** How much of the ground a foot slides over while it is down. From the side
 *  Shadopus' tentacle turns on a point beside its picture's middle. */
const slides = (id: CharacterId) => (id === "shadopus" ? 0.21 : 0.06);
const spread = (list: number[]) => Math.max(...list) - Math.min(...list);

describe("a champion's walk", () => {
  it("keeps a planted foot where it was put down", () => {
    for (const id of ON_FEET)
      for (const speed of [30, 60])
        expect(
          steady(id, "right", speed).slides,
          `${id} at ${speed}`,
        ).toBeLessThan(slides(id));
  });

  it("does so in a costume, whose leg's picture has room round it", () => {
    const worn: SkinLook = { skin: "voltkit-void", stage: 3 };
    expect(steady("voltkit", "right", 60, worn).slides).toBeLessThan(0.06);
  });

  it("sets off and stops without dragging a foot", () => {
    for (const id of ON_FEET) {
      const way: Leg[] = [
        [0.4, 0],
        [1.2, 50],
        [0.6, 0],
      ];
      const n = walkNumbers(going(id, "right", way));
      expect(n.slides, id).toBeLessThan(slides(id) + 0.02);
      // (A stop can cut a rise short, once. The old walk jolted 1.6 a step.)
      expect(n.jolt, id).toBeLessThan(0.6);
    }
  });

  it("goes up and down once a step, and never trembles", () => {
    for (const id of ON_FEET)
      for (const way of Object.keys(WAYS) as Way[])
        for (const [speed, jolt] of [
          [60, 0.2],
          [150, 0.45],
        ] as const) {
          const n = steady(id, way, speed),
            what = `${id} ${way} at ${speed}`;
          expect(n.jolt, what).toBeLessThan(jolt);
          expect(n.bounce, what).toBeLessThan(2.6);
          // Up, and down: two turns to a step (and what the ends cut off).
          expect(n.bounceTurns, what).toBeLessThanOrEqual(2 * n.steps + 3);
        }
  });

  it("steps by the ground it covers, no quicker than its legs can", () => {
    for (const id of ON_FEET) {
      const steps = (speed: number) => steady(id, "right", speed).steps,
        { quick } = gaitOf(id);
      expect(steps(0), id).toBe(0);
      expect(steps(20), id).toBeLessThan(steps(60));
      expect(steps(60), id).toBeLessThanOrEqual(quick.walk + 1.4);
      expect(steps(400), id).toBeLessThanOrEqual(quick.run + 1.4);
    }
  });

  it("keeps the feet of whoever shows only toes under its belly", () => {
    for (const way of Object.keys(WAYS) as Way[]) {
      const low = (frames: Frame[]) =>
        Math.max(
          ...frames.flatMap((f) => f.feet.map(({ y }) => y - f.y - f.root)),
        );
      const stands = low(going("halcyra", way, [[0.5, 0]]));
      expect(low(going("halcyra", way, [[2, 60]])) - stands, way).toBeLessThan(
        1.5,
      );
    }
  });

  it("breathes in the chest: its feet stay on the ground", () => {
    for (const id of ON_FEET)
      for (const way of Object.keys(WAYS) as Way[]) {
        // (Shadopus' tentacles sway as it stands.)
        if (id === "shadopus") continue;
        const frames = going(id, way, [[2, 0]]);
        for (const foot of [0, 1]) {
          const what = `${id} ${way}`;
          expect(spread(frames.map((f) => f.feet[foot]!.x)), what).toBeLessThan(
            0.05,
          );
          expect(spread(frames.map((f) => f.feet[foot]!.y)), what).toBeLessThan(
            0.05,
          );
        }
      }
  });

  it("takes no steps when it hovers", () => {
    for (const id of HOVERING) {
      const frames = going(id, "right", [[1, 80]]);
      expect(
        frames.every((f) => f.feet.every(({ down }) => down)),
        id,
      ).toBe(true);
    }
  });
});

describe("the steps themselves", () => {
  const walk = (dx: number, dy: number, more: Partial<Going> = {}): Going => ({
    dx: dx / FPS,
    dy: dy / FPS,
    walks: !!(dx || dy),
    onFeet: true,
    stands: [-5, 5],
    lateral: true,
    ...more,
  });
  const go = (w: Walk, now: Going, seconds: number) =>
    Array.from({ length: Math.round(seconds * FPS) }, () => {
      const stride = w.step(1 / FPS, now);
      return stride && structuredClone(stride);
    });

  it("turns without a planted foot leaving its print", () => {
    const w = new Walk(gaitOf("voltkit"));
    go(w, walk(50, 0), 0.7);
    let was = go(w, walk(50, 0), 1 / FPS)[0]!;
    for (const now of go(w, walk(0, 50, { lateral: false }), 0.6)) {
      now!.feet.forEach((foot, i) => {
        const before = was.feet[i]!;
        if (!foot.down || !before.down) return;
        // It stays on the ground as the body goes 50 units a second down.
        expect(foot.x).toBeCloseTo(before.x, 5);
        expect(foot.y).toBeCloseTo(before.y - 50 / FPS, 5);
      });
      was = now!;
    }
  });

  it("starts with the foot that is further back", () => {
    for (const ahead of [1, -1]) {
      const w = new Walk(gaitOf("voltkit")),
        // Going right, the foot on the left is behind, and the other way round.
        first = go(w, walk(40 * ahead, 0), 0.1).find((s) =>
          s?.feet.some((f) => !f.down),
        )!;
      expect(first.feet.map((f) => f.down)).toEqual(
        ahead > 0 ? [false, true] : [true, false],
      );
    }
  });

  it("brings both feet home once it stands, and then is over", () => {
    const w = new Walk(gaitOf("terradon"));
    go(w, walk(60, 0), 1);
    const stops = go(w, walk(0, 0), 1);
    expect(stops.at(-1)).toBeUndefined();
    const last = stops.filter((s) => s).at(-1)!;
    for (const foot of last.feet)
      expect(Math.hypot(foot.x, foot.y)).toBeLessThan(0.7);
  });

  it("takes no step while a hit pushes the body", () => {
    const w = new Walk(gaitOf("voltkit"));
    for (const s of go(w, walk(200, 0, { walks: false }), 0.5))
      for (const foot of s?.feet ?? []) expect(foot.up).toBe(0);
  });
});
