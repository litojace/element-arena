import { afterEach, describe, expect, it, vi } from "vitest";
import type { Snapshot } from "@arena/shared";
import type { BossCast } from "../../apps/client/src/boss-performance";
import cragmuff from "../../apps/client/src/boss-skills/sheets/cragmuff.json";
import tidelotl from "../../apps/client/src/boss-skills/sheets/tidelotl.json";
import {
  clearOfPillars,
  heavedRings,
} from "../../apps/client/src/boss-skills/cragmuff/rock";
import {
  BROKEN_COURT,
  drawSlam,
  STONE_CROWN,
} from "../../apps/client/src/boss-skills/cragmuff/slam";
import {
  drawBossSkills,
  drawnAsToday,
} from "../../apps/client/src/boss-skills/draw";
import { fracture } from "../../apps/client/src/boss-skills/kit/court";
import {
  AFTERMATH,
  clearsAt,
  leftOf,
  warned,
} from "../../apps/client/src/boss-skills/kit/aftermath";
import {
  Landings,
  type Landing,
} from "../../apps/client/src/boss-skills/kit/landings";
import { solidity, Stage } from "../../apps/client/src/boss-skills/kit/stage";
import { cellOf } from "../../apps/client/src/boss-skills/kit/sheets";
import { flight } from "../../apps/client/src/boss-skills/kit/thrown";
import {
  bossSkillsOf,
  useBossSkills,
} from "../../apps/client/src/boss-skills/switch";
import { roundIslands } from "../../apps/client/src/boss-skills/tidelotl/wave";
import {
  FxPictures,
  type PicturePlace,
} from "../../apps/client/src/battle/fx-pictures";

/*
 * Boss skills 2.0 (apps/client/src/boss-skills): off until its version
 * ships, and when on it draws exactly the area that hits.
 */
const cast = (kind: BossCast["kind"], more: Partial<BossCast> = {}) =>
  ({
    id: 7,
    kind,
    age: 0,
    angle: 0,
    x: 800,
    y: 450,
    tx: 800,
    ty: 450,
    radius: 240,
    ...more,
  }) as BossCast;
const state = (time: number, more: object = {}) =>
  ({ time, phase: "playing", raid: { seed: 1 }, ...more }) as Snapshot;

afterEach(() => {
  useBossSkills("grumblecrag", null);
  useBossSkills("tidewyrm", null);
});

describe("the switch", () => {
  it("is off for every boss: today's effects draw every hit", () => {
    const casts = [cast("slam"), cast("volley")];
    expect(bossSkillsOf("grumblecrag")).toBeUndefined();
    expect(bossSkillsOf("tidewyrm")).toBeUndefined();
    expect(drawnAsToday("grumblecrag", casts)).toBe(casts);
  });
  it("draws nothing while off", () => {
    const raid = { boss: "grumblecrag", seed: 1, phase: 1, warnings: [] };
    const untouched = new Proxy({} as never, {
      get: (_, name) => {
        throw Error(`used ${String(name)}`);
      },
    });
    expect(() =>
      drawBossSkills(
        untouched,
        untouched,
        untouched,
        state(1, { raid }),
        { id: "raid-boss" } as never,
        [cast("slam")],
        1,
        false,
      ),
    ).not.toThrow();
  });
  it("hands over only the hits it has redrawn", () => {
    useBossSkills("grumblecrag", "broken-court");
    const casts = [cast("slam"), cast("volley"), cast("charge")];
    expect(drawnAsToday("grumblecrag", casts).map((c) => c.kind)).toEqual([
      "volley",
    ]);
    expect(drawnAsToday("somnara", casts)).toBe(casts);
  });
});

describe("the sheets", () => {
  it("has every picture the attacks ask for", () => {
    const names = {
      grumblecrag: { slab: 8, spire: 8, chunk: 6, billow: 10 },
      tidewyrm: {
        crown: 16,
        column: 16,
        "wave-near-low": 3,
        "wave-near-high": 3,
        "wave-far-low": 3,
        "wave-far-high": 3,
        "wave-side-low": 3,
        "wave-side-high": 3,
      },
    } as const;
    for (const boss of ["grumblecrag", "tidewyrm"] as const)
      for (const [name, count] of Object.entries(names[boss]))
        for (let i = 0; i < count; i++)
          expect(cellOf(boss, `${name}-${i}`)).toHaveLength(7);
    expect(() => cellOf("tidewyrm", "slab-0")).toThrow(/slab-0.*tidewyrm/);
  });
  it("fits a phone's texture and overlaps nothing", () => {
    for (const sheet of [cragmuff, tidelotl]) {
      const cells = Object.values(sheet) as number[][];
      for (const [i, [x, y, w, h]] of cells.entries()) {
        expect(x + w).toBeLessThanOrEqual(2048);
        expect(y + h).toBeLessThanOrEqual(2048);
        for (const [x2, y2, w2, h2] of cells.slice(i + 1))
          expect(
            x + w <= x2 || x2 + w2 <= x || y + h <= y2 || y2 + h2 <= y,
          ).toBe(true);
      }
    }
  });
});

describe("Tidal Wave", () => {
  const island = { x: 470, y: 255, radius: 78, cracks: 0, sunk: false };
  it("leaves a dry island out of the high wave's edges", () => {
    expect(roundIslands([36, 1564], 255, false, [island])).toEqual([
      [36, 392],
      [548, 1564],
    ]);
    expect(roundIslands([36, 864], 470, true, [island])).toEqual([
      [36, 177],
      [333, 864],
    ]);
    expect(roundIslands([36, 1564], 400, false, [island])).toEqual([
      [36, 1564],
    ]);
  });
  it("runs over an island that is under water: it saves no one", () => {
    for (const gone of [{ sunk: true }, { sunk: false, gone: true }])
      expect(
        roundIslands([36, 1564], 255, false, [{ ...island, ...gone }]),
      ).toEqual([[36, 1564]]);
  });
});

describe("Ground Slam", () => {
  it.each([
    ["Broken Court", BROKEN_COURT],
    ["Stone Crown", STONE_CROWN],
  ])("%s stands out to the circle that hits, never past it", (_, design) => {
    for (const rings of [design.rings, design.few]) {
      for (const seed of [3, 77, 1202]) {
        const far = heavedRings(
          800,
          450,
          240,
          rings,
          design.delay,
          design.holds,
          seed,
        ).map((h) => Math.hypot(h.x - 800, h.y - 450));
        expect(Math.max(...far)).toBeLessThanOrEqual(240);
        expect(Math.max(...far)).toBeGreaterThan(240 * 0.82);
      }
    }
  });
  it("is all up within a tenth of a second of the hit", () => {
    for (const { rings, delay, holds } of [BROKEN_COURT, STONE_CROWN])
      for (const h of heavedRings(0, 0, 240, rings, delay, holds, 5))
        expect(h.rises).toBeLessThan(0.1);
  });
  it("never comes up through a pillar that stands", () => {
    const rock = heavedRings(800, 450, 270, STONE_CROWN.rings, 0, 1, 9),
      through = { x: rock[7].x, y: rock[7].y - 10 };
    const kept = clearOfPillars(rock, [through]);
    expect(kept).not.toContain(rock[7]);
    expect(kept.length).toBeGreaterThan(rock.length - 4);
    expect(clearOfPillars(rock, [{ ...through, broken: true }])).toEqual(rock);
  });
  it("cracks the floor inside the circle", () => {
    const { cracks, plates } = fracture(0, 0, 240, 11, 12, 9);
    const corners = [
      ...cracks.flatMap((c) => c.points),
      ...plates.flatMap((p) => p.corners),
    ];
    for (const p of corners) expect(Math.hypot(p.x, p.y)).toBeLessThan(240);
  });
});

describe("raiders stay in sight", () => {
  const depthAt = (y: number) => 2 + y / 10000,
    rock = {
      left: 100,
      right: 180,
      top: 0,
      bottom: 134,
      // Its foot meets the floor at 130: a raider's middle is 21 px higher.
      depth: depthAt(109),
    };
  const solid = (x: number, y: number) => solidity(rock, [{ x, y }], depthAt);
  it("goes see-through in front of a raider, and only then", () => {
    expect(solidity(rock, [], depthAt)).toBe(1);
    expect(solid(140, 100)).toBeLessThan(0.4);
    // Their feet alone behind it, or one side of them.
    expect(solidity({ ...rock, top: 110 }, [{ x: 140, y: 100 }], depthAt)).toBe(
      solid(140, 100),
    );
    expect(solid(77, 100)).toBeLessThan(0.4);
    // Beside it, far behind it, and in front of it.
    expect(solid(40, 100)).toBe(1);
    expect(solid(140, -40)).toBe(1);
    expect(solid(140, 110)).toBe(1);
  });
  it("never jumps as they walk behind it", () => {
    let last = 1;
    for (let x = 40; x < 240; x += 2) {
      const now = solid(x, 100);
      expect(Math.abs(now - last)).toBeLessThan(0.25);
      last = now;
    }
  });

  const boss = { id: "raid-boss", raidBoss: true, hp: 1, x: 800, y: 450 };
  /** The pictures a slam puts up `age` seconds in, with a raider at (x, y). */
  function slamAround(
    design: typeof BROKEN_COURT,
    low: boolean,
    age: number,
    x: number,
    y: number,
  ) {
    const placed: PicturePlace[] = [],
      ink: object = new Proxy({}, { get: () => () => ink }),
      fx = {
        lavish: !low,
        floorSolid: ink,
        depthAt,
        standDepth: (ground: number) => depthAt(ground - 21),
        picture: (p: PicturePlace) => placed.push(p),
      };
    const stage = new Stage(
      fx as never,
      () => {},
      state(10, {
        raid: { seed: 1, phase: 3, pillars: [], warnings: [] },
        players: [boss, { id: "me", hp: 100, x, y }],
      }),
      boss as never,
      "grumblecrag",
      low,
      {
        transformPoint: (px: number, py: number) => ({ x: px, y: py }),
        scaleX: 1,
        scaleY: 1,
      } as never,
    );
    drawSlam(stage, { cast: cast("slam"), age, kept: {} } as Landing, design);
    return placed;
  }
  it.each([
    ["Broken Court", BROKEN_COURT],
    ["Stone Crown", STONE_CROWN],
  ])("%s hides no raider, wherever they stand in the circle", (_, design) => {
    let over = 0;
    for (const low of [false, true])
      for (const age of [0.03, 0.12, 0.3, 0.55, 0.8])
        for (let x = 560; x <= 1040; x += 24)
          for (let y = 210; y <= 690; y += 24) {
            if (Math.hypot(x - 800, y - 450) > 240) continue;
            for (const p of slamAround(design, low, age, x, y)) {
              const [, , w, h] = cellOf("grumblecrag", p.frame),
                left = p.x - p.originX * w * p.scaleX,
                top = p.y - p.originY * h * p.scaleY;
              if (p.depth <= depthAt(y) || p.rotation) continue;
              const across =
                  Math.min(left + w * p.scaleX, x + 24) -
                  Math.max(left, x - 24),
                down =
                  Math.min(top + h * p.scaleY, y + 21) - Math.max(top, y - 37);
              if (across <= 1 || down <= 1) continue;
              over++;
              expect(p.alpha).toBeLessThan(0.36);
            }
          }
    expect(over).toBeGreaterThan(500);
  });
});

describe("the aftermath", () => {
  const warnings = (...times: number[]) =>
    state(10, { raid: { warnings: times.map((at) => ({ at })) } });
  const hit = (age: number) => ({ age, kept: {} }) as Landing;
  it("is gone a second and a half after the strike", () => {
    const clears = clearsAt(hit(0.1), warnings());
    expect(leftOf(0.5, clears)).toBe(1);
    expect(leftOf(AFTERMATH, clears)).toBe(0);
    expect(leftOf(1.4 + AFTERMATH, clearsAt(hit(2), warnings(), 1.4))).toBe(0);
  });
  it("goes early for the next warning, not for the one landing now", () => {
    expect(warned(warnings(9.98, 10))).toBe(false);
    expect(warned(warnings(9.98, 12.27))).toBe(true);
    const early = hit(0.05);
    const clears = clearsAt(early, warnings(12));
    expect(leftOf(0.25, clears)).toBe(1);
    expect(leftOf(0.75, clears)).toBe(0);
    // Once it starts to go it goes, though the warning is over.
    early.age = 0.5;
    expect(clearsAt(early, warnings())).toBe(clears);
    // One that comes later starts it then: it never jumps.
    expect(leftOf(0.8, clearsAt(hit(0.8), warnings(12)))).toBe(1);
  });
});

describe("landings", () => {
  const life = () => 2;
  it("keeps a hit after the boss's own memory of it has gone", () => {
    const landings = new Landings();
    let seen = [...landings.follow(state(1), [cast("slam")], 1, life)];
    expect(seen).toHaveLength(1);
    for (let t = 1; t < 2.5; t += 0.05)
      seen = [...landings.follow(state(t), [], t, life)];
    expect(seen).toHaveLength(1);
    expect(seen[0].age).toBeCloseTo(1.45, 1);
    for (let t = 2.5; t < 3.3; t += 0.05)
      seen = [...landings.follow(state(t), [], t, life)];
    expect(seen).toHaveLength(0);
  });
  it("stands still in a pause", () => {
    const landings = new Landings();
    landings.follow(state(1), [cast("slam")], 1, life);
    landings.follow(state(1.1), [], 1.1, life);
    const paused = state(1.1, { phase: "paused" });
    const [hit] = landings.follow(paused, [], 1.2, life);
    const age = hit.age;
    landings.follow(paused, [], 9, life);
    expect(hit.age).toBe(age);
  });
  it("forgets them when another raid begins", () => {
    const landings = new Landings();
    landings.follow(state(50), [cast("slam")], 1, life);
    const next = { raid: { seed: 2 } };
    expect([...landings.follow(state(0.5, next), [], 1.1, life)]).toEqual([]);
  });
});

it("a thrown stone rises, lands and lies still", () => {
  const stone = {
    from: { x: 0, y: 0 },
    angle: 0,
    speed: 100,
    up: 450,
    seed: 1,
  };
  expect(flight(stone, 0.5).up).toBeCloseTo(112.5);
  expect(flight(stone, 0.5).landed).toBe(false);
  const lying = flight(stone, 3);
  expect(lying).toMatchObject({ up: 0, landed: true, still: true });
  expect(flight(stone, 4)).toEqual(lying);
});

it("pictures are pooled, counted, and never drawn without their texture", () => {
  const image = {
    displayWidth: 20,
    displayHeight: 10,
    setVisible: vi.fn(() => image),
    destroy: vi.fn(),
  } as Record<string, unknown>;
  for (const set of [
    "Texture",
    "Origin",
    "Position",
    "Scale",
    "Rotation",
    "Alpha",
    "Tint",
  ])
    image[`set${set}`] = () => image;
  const setDepth = vi.fn((depth: number) => {
    image.depth = depth;
  });
  Object.assign(image, { depth: 0, setDepth });
  let loaded = false;
  const add = vi.fn(() => image);
  const pictures = new FxPictures({
    add: { image: add },
    textures: { exists: () => loaded },
  } as never);
  const place = {
    texture: "t",
    frame: "f",
    x: 0,
    y: 0,
    originX: 0,
    originY: 0,
    scaleX: 1,
    scaleY: 1,
    depth: 1,
  };
  pictures.begin();
  pictures.draw(place);
  expect(add).not.toHaveBeenCalled();
  loaded = true;
  for (let frame = 0; frame < 3; frame++) {
    pictures.begin();
    pictures.draw(place);
    pictures.draw({ ...place, alpha: 0 });
    pictures.end();
  }
  expect(add).toHaveBeenCalledTimes(1);
  expect(pictures.area).toBe(200);
  // The scene is sorted again only for a picture that moved in depth.
  expect(setDepth).toHaveBeenCalledTimes(1);
  pictures.begin();
  pictures.end();
  expect(image.setVisible).toHaveBeenLastCalledWith(false);
  // Made ahead, behind the loading screen: nothing new in the fight.
  pictures.prepare(4);
  expect(add).toHaveBeenCalledTimes(4);
  pictures.begin();
  for (let i = 0; i < 4; i++) pictures.draw(place);
  expect(add).toHaveBeenCalledTimes(4);
});
