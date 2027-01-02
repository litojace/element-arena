// What an attack draws in front of its boss is in front of the boss's body,
// wherever the boss has floated to, and in front of a block it has passed
// (boss-skills/kit/stage.ts).
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { Fx, STAND_STEP } from "../../apps/client/src/fx-engine";
import {
  BODY_GROUND,
  RIG_OVER,
  type Stage,
} from "../../apps/client/src/boss-skills/kit/stage";
import { drawLimb } from "../../apps/client/src/boss-skills/snoozaku/slam-limb";
import { depthAt, pictured } from "./boss-skills-stage";
import { coverWithFront } from "./cover-at";

const SRC = "apps/client/src";
/** Where the engine lays what stands at `ground`, past blocks' front edges. */
const standDepth = (ground: number, edges: number[] = []): number =>
  Object.assign(Object.create(Fx.prototype) as Fx, {
    ...{ depthOf: depthAt, edges },
    covers: edges.map((front) => coverWithFront(front)),
  }).standDepth(ground);
/** Checks a stage at every height its boss may float at, half a px apart. */
function floating(check: (stage: Stage, body: number, at: string) => void) {
  for (let y = 440; y <= 472; y += 0.5)
    pictured(false, { boss: "somnara" }, (stage) => {
      stage.boss.y = y;
      check(stage, depthAt(y) + RIG_OVER, `the boss at ${y}`);
    });
}

describe("in front of the boss", () => {
  it("knows how far over its own paint each boss's body lies", () => {
    const bodies = readdirSync(SRC)
      .filter((f) => /^boss-.+-rig\.ts$/.test(f))
      .map((f) => readFileSync(`${SRC}/${f}`, "utf8"))
      .flatMap(
        (code) => code.match(/rig\.root\.setDepth\(g\.depth \+ [\d.]+/) ?? [],
      );
    expect(bodies).toHaveLength(7);
    for (const body of bodies)
      expect(Number(body.split("+ ")[1])).toBe(RIG_OVER);
  });
  it("holds for a picture and for a standing drawing, at every height", () => {
    floating((stage, body, at) => {
      expect(stage.beforeBoss(), at).toBeGreaterThan(body);
      expect(standDepth(stage.beforeBossGround), at).toBeGreaterThan(body);
      expect(stage.behindBoss(), at).toBeLessThan(body);
    });
  });
  it("knows which bodies are sorted by their feet, and by how much", () => {
    // Bodies on a layer of their own: `at(`twin-${i}`, p.y + 13)`.
    const layers = [
      [
        "storm-twins",
        "raid-storm-twins-art.ts",
        /at\(`twin-[^,]+, p\.y \+ (\d+)/,
      ],
      [
        "gloomshade",
        "raid-gloomshade-art.ts",
        /at\(`shade-[^,]+, b\.y \+ (\d+)/,
      ],
    ] as const;
    expect(BODY_GROUND).toEqual(
      Object.fromEntries(
        layers.map(([boss, file, layer]) => [
          boss,
          Number(readFileSync(`${SRC}/${file}`, "utf8").match(layer)?.[1]),
        ]),
      ),
    );
  });
  it.each(["storm-twins", "gloomshade"] as const)(
    "holds for %s, whose body is sorted by its feet",
    (boss) => {
      pictured(false, { boss }, (stage) => {
        const body = depthAt(stage.boss.y + BODY_GROUND[boss]!) + RIG_OVER;
        expect(stage.beforeBoss()).toBeGreaterThan(body);
        expect(standDepth(stage.beforeBossGround)).toBeGreaterThan(body);
        expect(stage.behindBoss()).toBeLessThan(body);
      });
    },
  );
  it("keeps Snoozaku's trunk over its face all the way through", () => {
    floating((stage, body, at) => {
      const stand = vi.spyOn(stage, "stand"),
        { x, y } = stage.boss,
        lane = { x, y, tx: x + 400, ty: y + 200, radius: 60 };
      drawLimb(stage, lane, 0.8, 0.2);
      expect(standDepth(stand.mock.calls[0][0]), at).toBeGreaterThan(body);
    });
  });
});

describe("just past a block's front edge", () => {
  const EDGE = 660;
  /** The depths of a piece under another, drawn first and drawn last. */
  const laid = (y: number) =>
    pictured(false, {}, (stage) => {
      Object.assign(stage.fx, {
        standDepth: (ground: number) => standDepth(ground, [EDGE]),
      });
      stage.put("billow-0", 1065, y, 0, { under: true });
      stage.put("block-0", 1065, y, 0);
      stage.put("billow-0", 1065, y, 0, { under: true });
    }).map((p) => p.depth);

  it("an under piece lies over the block and its cracks, still under the rest", () => {
    // The cracks of a pillar lie a tick over it (raid-grumble-pillars-rig.ts).
    const cracks = depthAt(EDGE) + 1e-6;
    for (let y = EDGE; y <= EDGE + 48; y++) {
      const [first, over, last] = laid(y);
      for (const under of [first, last]) {
        expect(under, `at ${y}`).toBeGreaterThan(cracks);
        expect(under, `at ${y}`).toBeLessThan(over);
      }
      // Of two under pieces, too, the later lies on top.
      expect(last, `at ${y}`).toBeGreaterThan(first);
    }
  });
  it("a nearer row lies over a farther one, whichever was drawn first", () => {
    // Rows raised past one edge are this far apart (fx-engine.ts, standDepth).
    const ROW = 1e-7,
      crowd = 400;
    const depths = pictured(false, {}, (stage) => {
      Object.assign(stage.fx, {
        standDepth: (ground: number) =>
          depthAt(EDGE) + 1e-6 + Math.round(ground / STAND_STEP) * ROW,
      });
      stage.put("fang-0", 1065, EDGE + STAND_STEP, 0);
      stage.put("billow-0", 1065, EDGE + STAND_STEP, 0, { under: true });
      for (let i = 0; i < crowd; i++) stage.put("fang-0", 1065, EDGE, 0);
    }).map((p) => p.depth);
    const [near, under, ...far] = depths;
    expect(far).toHaveLength(crowd);
    expect(near).toBeGreaterThan(under);
    expect(under).toBeGreaterThan(Math.max(...far));
  });
  it("and behind the edge it stays behind the block", () => {
    for (const depth of laid(EDGE - 1))
      expect(depth).toBeLessThan(depthAt(EDGE));
  });
});
