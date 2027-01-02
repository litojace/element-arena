// What a block hides and what passes over it, by where it is over the ground
// and how high (cover-order.ts, Fx.from/at/stand).
import {
  ARENAS,
  OBSTACLES,
  type Rect,
  type Vec,
  type Zone,
} from "@arena/shared";
import { describe, expect, it } from "vitest";
import { coverOf } from "../../apps/client/src/battle/block-covers";
import measured from "../../apps/client/src/battle/block-heights.json";
import {
  behindCover,
  coverAt,
  restBetween,
  restOn,
  sortLine,
  type Cover,
} from "../../apps/client/src/battle/cover-order";
import { Fx, fxFor } from "../../apps/client/src/fx-engine";
import {
  laidOut,
  rakedOut,
} from "../../apps/client/src/skill-fx/pyranda/hot-coals";
import { drawEachFrame } from "../../apps/client/src/fx-kits";

const fighterDepth = (y: number) => 2 + y / 10000;
/** The mixing bowl: its front edge is at 515. */
const BOWL: Cover = { x: 735, y: 385, w: 130, h: 130, high: 55 };
const FRONT = 515;
const MIDDLE = { x: 800, y: 450 };

/** A scene whose layers keep their depth, and whose tweens run by hand. */
function stage(covers: readonly Cover[] = [BOWL]) {
  const layer = () => {
    const o: any = new Proxy(
      { depth: 0 },
      {
        get: (t: any, key) =>
          key === "depth"
            ? t.depth
            : (v: number) => {
                if (key === "setDepth") t.depth = v;
                return o;
              },
      },
    );
    return o;
  };
  const frames: ((tween: { getValue(): number }) => void)[] = [];
  const scene: any = {
    add: { graphics: layer, image: layer },
    textures: { exists: () => true },
    events: { on() {}, off() {}, once() {} },
    tweens: {
      processing: false,
      addCounter: ({ onUpdate }: any) => frames.push(onUpdate),
    },
  };
  const fx = fxFor(scene);
  fx.setOccluders(covers, fighterDepth);
  return {
    scene,
    fx,
    next: () => frames.forEach((f) => f({ getValue: () => 1 })),
  };
}
const depthOf = (layer: unknown) => (layer as { depth: number }).depth;

describe("the line something off the ground sorts by", () => {
  const over = (y: number, up: number, x = MIDDLE.x, r = 0) =>
    sortLine([BOWL], y, { x, up, r }) === FRONT;

  it("is its own behind a block and low, and past the block when higher", () => {
    expect(over(450, 20)).toBe(false);
    expect(over(450, 54)).toBe(false);
    expect(over(450, 55)).toBe(true);
    // Once it is over the block's picture, it changes once as it falls past
    // the top, and never back.
    const seen = Array.from({ length: 86 }, (_, i) => over(470, 85 - i));
    expect(seen.filter((v, i) => i && v !== seen[i - 1])).toHaveLength(1);
  });
  it("is its own in front of the block, beside it and far above it", () => {
    expect(sortLine([BOWL], 540, { x: 800, up: 300 })).toBe(540);
    expect(over(450, 60, 700)).toBe(false);
    expect(over(450, 60, 700, 40)).toBe(true);
    expect(over(450, 90)).toBe(false);
  });
  it("goes by where it is when it is laid further back, behind a crowd", () => {
    const laid = { x: 800, up: 0 };
    expect(sortLine([BOWL], 370, { ...laid, ground: 520 })).toBe(FRONT);
    expect(sortLine([BOWL], 370, { ...laid, ground: 370 })).toBe(370);
  });
  it("goes past a low block and stays behind a tall one", () => {
    const low = { ...BOWL, high: 20 },
      tall = { ...BOWL, x: 900, high: 99 };
    expect(sortLine([low, tall], 450, { x: 800, up: 40 })).toBe(FRONT);
    expect(sortLine([low, tall], 450, { x: 950, up: 40 })).toBe(450);
  });
});

describe("something in flight", () => {
  /** What lets it change its order: the top crossed, or the front line. */
  const crossed = (was: Flying, is: Flying) =>
    was.up >= BOWL.high !== is.up >= BOWL.high ||
    was.ground >= FRONT !== is.ground >= FRONT;
  /** Whether the two pictures touch: else which lies on top shows nowhere. */
  const touches = ({ x, ground, up }: Flying) =>
    x + SIZE > BOWL.x &&
    x - SIZE < BOWL.x + BOWL.w &&
    ground - up + SIZE > BOWL.y &&
    ground - up - SIZE < FRONT;
  interface Flying {
    x: number;
    ground: number;
    up: number;
  }
  const SIZE = 16;
  /** Flights from all round the bowl to all round it, lobbed this high. */
  const flights = [-140, 0, 140].flatMap((x0) =>
    [-120, 0, 120].flatMap((y0) =>
      [-140, -40, 40, 140].flatMap((x1) =>
        [-120, 20, 120].flatMap((y1) =>
          [30, 90, 260].map((lob) =>
            Array.from({ length: 121 }, (_, i): Flying => {
              const k = i / 120;
              return {
                x: MIDDLE.x + x0 + (x1 - x0) * k,
                ground: MIDDLE.y + y0 + (y1 - y0) * k,
                up: lob * 4 * k * (1 - k),
              };
            }),
          ),
        ),
      ),
    ),
  );
  const changes = (path: readonly Flying[], lineAt: (p: Flying) => number) =>
    path.filter((p, i) => {
      const was = path[i - 1];
      return (
        was &&
        lineAt(was) >= FRONT !== lineAt(p) >= FRONT &&
        touches(was) &&
        touches(p) &&
        !crossed(was, p)
      );
    });

  it("changes its order only over the block's top or its front line", () => {
    for (const path of flights)
      expect(
        changes(path, ({ x, ground, up }) =>
          sortLine([BOWL], ground, { x, up, r: SIZE }),
        ),
      ).toEqual([]);
  });
  it("keeps it while it is laid further back for a crowd below", () => {
    // The fighters it must not hide come and go under it, frame by frame.
    for (const path of flights) {
      let frame = 0;
      expect(
        changes(path, ({ x, ground, up }) =>
          sortLine([BOWL], ground - (frame++ % 5) * 30, {
            ...{ x, up, r: SIZE },
            ground,
          }),
        ),
      ).toEqual([]);
    }
  });
});

describe("a move by where it happens", () => {
  it("lies on top of the block it lands on, all of it", () => {
    const { fx } = stage();
    const low = depthOf(fx.stand(MIDDLE.y));
    expect(low).toBeLessThan(fighterDepth(FRONT));
    fx.from(
      () => MIDDLE,
      () => {
        for (let y = BOWL.y; y < FRONT + 30; y += 5)
          expect(fx.standDepth(y), `${y}`).toBeGreaterThan(fighterDepth(FRONT));
        expect(depthOf(fx.solid)).toBe(3.6);
        // Under whoever stands in front of the block.
        expect(fx.standDepth(MIDDLE.y)).toBeLessThan(fighterDepth(FRONT + 24));
      },
    );
    expect(fx.standDepth(MIDDLE.y)).toBeLessThan(fighterDepth(FRONT));
  });
  it("parts what stands just behind its front edge from what stands just in front", () => {
    // One row of standing things has the edge in its middle.
    for (const order of [
      [FRONT + 2, FRONT - 6],
      [FRONT - 6, FRONT + 2],
    ]) {
      const { fx } = stage();
      for (const y of order) {
        const over = depthOf(fx.standOnFloor(y)) > fighterDepth(FRONT);
        expect(over, `at ${y} of ${order}`).toBe(y > FRONT);
      }
    }
  });
  it("never lends the layer of what stands behind the block", () => {
    const { fx } = stage();
    for (let y = FRONT - 24; y < FRONT; y++) fx.stand(y);
    fx.from(
      () => MIDDLE,
      () =>
        expect(depthOf(fx.stand(MIDDLE.y))).toBeGreaterThan(
          fighterDepth(FRONT),
        ),
    );
  });
  it("is hidden by a block close in front of it, and by no other", () => {
    const { fx } = stage();
    const solidAt = (x: number, y: number) => {
      let depth = 0;
      fx.from(
        () => ({ x, y }),
        () => (depth = depthOf(fx.solid)),
      );
      return depth;
    };
    expect(solidAt(800, 360)).toBeLessThan(fighterDepth(FRONT));
    expect(solidAt(800, 540)).toBe(3.6);
    expect(solidAt(800, 200)).toBe(3.6);
    expect(solidAt(400, 360)).toBe(3.6);
    // Beside it, as a fighter there is.
    expect(solidAt(700, 450)).toBe(3.6);
    expect(depthOf(fx.solid)).toBe(3.6);
  });
  it("lies over the block it reaches from the side, not from behind it", () => {
    const { fx } = stage();
    const reach = (from: Vec, to: Vec) =>
      fx.reaching(from, to, () => fx.standDepth(450));
    expect(reach({ x: 690, y: 450 }, { x: 780, y: 450 })).toBeGreaterThan(
      fighterDepth(FRONT),
    );
    expect(reach({ x: 800, y: 560 }, { x: 800, y: 480 })).toBeGreaterThan(
      fighterDepth(FRONT),
    );
    for (const [from, to] of [
      [
        { x: 800, y: 350 },
        { x: 800, y: 420 },
      ],
      [
        { x: 600, y: 450 },
        { x: 700, y: 450 },
      ],
    ] as const)
      expect(reach(from, to)).toBeLessThan(fighterDepth(FRONT));
  });
  it("shows what flies at a block on the side it strikes", () => {
    const { fx } = stage();
    const from = (spot: Vec) =>
      fx.from(
        () => spot,
        () => fx.standDepth(470, { x: 750, up: 10 }),
      );
    for (const spot of [
      { x: 690, y: 450 },
      { x: 800, y: 560 },
    ])
      expect(from(spot)).toBeGreaterThan(fighterDepth(FRONT));
    expect(from({ x: 800, y: 350 })).toBeLessThan(fighterDepth(FRONT));
  });
  it("keeps its place in the frames it goes on for", () => {
    const { scene, fx, next } = stage();
    const depths: number[] = [];
    fx.from(
      () => MIDDLE,
      () =>
        drawEachFrame(scene, 500, () => depths.push(fx.standDepth(MIDDLE.y))),
    );
    next();
    expect(depths).toHaveLength(2);
    for (const depth of depths)
      expect(depth).toBeGreaterThan(fighterDepth(FRONT));
  });
  it("sorts sparks by their height, and off a block's top from there", () => {
    const { fx } = stage();
    const sorted: number[] = [];
    const at = fx.at.bind(fx);
    fx.at = (y, aloft) => {
      at(y, aloft);
      if (aloft) sorted.push(depthOf(fx.g));
    };
    const spark = (y: number, z: number) => {
      sorted.length = 0;
      (fx as any).particles.length = 0;
      fx.burst({
        ...{ x: 800, y, z, count: 1, kind: "spark", color: 0xffffff },
        ...{ speed: [0, 0], life: [1, 1], size: [1, 1], fixed: true },
      });
      (fx as any).drawParticles();
      return sorted[0]! > 4;
    };
    expect(spark(450, 0)).toBe(true);
    expect(spark(380, 0)).toBe(false);
    expect(spark(540, 0)).toBe(true);
  });
});

/** Every court with modeled blocks, and the raid that has some. */
const COURTS: [string, readonly Rect[]][] = Object.entries(ARENAS)
  .filter(([id]) => id in measured)
  .map(([id, { obstacles, shifting }]) => [
    id,
    shifting ? [...obstacles, shifting.rect] : obstacles,
  ]);
COURTS.push(["raid-coliseum", OBSTACLES]);

describe("what comes to rest", () => {
  const blocks = COURTS.flatMap(([id, rects]) =>
      rects.map((rect) => coverOf(id, rect, 0)),
    ),
    /** Spots all over a block's footprint, its edges and corners too. */
    spots = (c: Cover): Vec[] =>
      [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1].flatMap((u) =>
        [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1].map((v) => ({
          x: c.x + c.w * u,
          y: c.y + c.h * v,
        })),
      );

  it("in the middle of a block is in the middle of its top", () => {
    expect(restOn([BOWL], MIDDLE, 20)).toEqual({
      x: 800,
      y: 385 + (130 - 55) / 2,
      ground: 450,
      up: 55,
    });
  });

  it("lies inside the top, clear of the block's front, on every court", () => {
    expect(blocks.length).toBeGreaterThan(20);
    for (const c of blocks)
      for (const spot of spots(c)) {
        const { x, y } = restOn([c], spot),
          wide = c.w / 2,
          deep = Math.max(c.h - c.high, c.h * 0.35) / 2,
          out = Math.hypot((x - c.x - wide) / wide, (y - c.y - deep) / deep);
        expect(out, JSON.stringify({ c, spot })).toBeLessThanOrEqual(1.001);
      }
  });

  it("stays where it came down beside a block", () => {
    for (const spot of [
      { x: 734, y: 450 },
      { x: 800, y: 384 },
      { x: 800, y: 516 },
    ])
      expect(restOn([BOWL], spot, 20)).toEqual({
        ...spot,
        ground: spot.y,
        up: 0,
      });
  });

  it("gets there without a jump, off the block and over it", () => {
    for (const to of [
      { x: 690, y: 450 },
      { x: 800, y: 340 },
      { x: 800, y: 560 },
      { x: 840, y: 470 },
    ]) {
      const at = (k: number) => restBetween([BOWL], MIDDLE, to, k, 12),
        ends = [restOn([BOWL], MIDDLE, 12), restOn([BOWL], to, 12)];
      expect([at(0), at(1)]).toEqual(ends);
      const far = Math.hypot(ends[1].x - ends[0].x, ends[1].y - ends[0].y);
      for (let k = 0; k < 1; k += 0.02)
        expect(
          Math.hypot(at(k + 0.02).x - at(k).x, at(k + 0.02).y - at(k).y),
        ).toBeLessThanOrEqual(far * 0.021);
    }
  });

  it("is seen on the block and in front of it, and hidden behind it", () => {
    const { fx } = stage(),
      bowl = fighterDepth(FRONT);
    fx.from(
      () => MIDDLE,
      () => {
        const over = (spot: Vec) =>
          depthOf(fx.restLayer(fx.resting(spot, 12))) > bowl;
        expect(over(MIDDLE)).toBe(true);
        expect(over({ x: 800, y: 530 })).toBe(true);
        expect(over({ x: 800, y: 370 })).toBe(false);
        // Its shade lies on the same top, and on the floor beside it.
        expect(depthOf(fx.shadeLayer(fx.resting(MIDDLE)))).toBeGreaterThan(
          bowl,
        );
        expect(fx.shadeLayer(fx.resting({ x: 800, y: 530 }))).toBe(
          fx.floorSolid,
        );
        // Asking for a place beside the block changes nothing for the next.
        expect(over(MIDDLE)).toBe(true);
      },
    );
  });

  it("is seen on the block a move beside it reaches too", () => {
    const { fx } = stage();
    fx.from(
      () => ({ x: 690, y: 480 }),
      () => {
        for (const y of [390, 450, 510])
          expect(
            depthOf(fx.restLayer(fx.resting({ x: 760, y }, 10))),
          ).toBeGreaterThan(fighterDepth(FRONT));
      },
    );
  });

  it("is no more crowded on a block than on the floor round it", () => {
    const { fx } = stage(),
      r = 110,
      raked = rakedOut({ id: 3, ...MIDDLE, radius: r } as Zone),
      laid = laidOut(fx, raked, r),
      top = laid.filter((c) => c.lies.up);
    // Every one beside the bowl is left, and in it some, well apart.
    expect(laid.length - top.length).toBe(
      raked.filter((c) => !coverAt([BOWL], c)).length,
    );
    expect(top.length).toBeGreaterThan(2);
    for (const a of top)
      for (const b of top)
        if (a !== b)
          expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(0.25 * r);
  });

  it("is not for what grows out of the floor: the block hides that", () => {
    const { fx } = stage();
    fx.from(
      () => MIDDLE,
      () => {
        for (const y of [390, 450, 510])
          expect(depthOf(fx.standOnFloor(y))).toBeLessThan(fighterDepth(FRONT));
        expect(depthOf(fx.standOnFloor(540))).toBeGreaterThan(
          fighterDepth(FRONT),
        );
      },
    );
  });
});

describe("the blocks' heights", () => {
  it("are measured for every block a modeled court lays out", () => {
    expect(COURTS.length).toBeGreaterThan(8);
    for (const [id, blocks] of COURTS)
      for (const block of blocks) {
        const { high } = coverOf(id, block, 0);
        expect(high, `${id} at ${block.x},${block.y}`).toBeGreaterThan(10);
        // A block's picture fills its footprint and no more: a px of soft edge.
        expect(high).toBeLessThanOrEqual(block.h + 1);
      }
  });
  it("find the block at a spot", () => {
    expect(coverAt([BOWL], MIDDLE)).toBe(BOWL);
    expect(behindCover([BOWL], MIDDLE)).toBe(false);
  });
});
