import { afterEach, describe, expect, it, vi } from "vitest";
import { OBSTACLES, type Snapshot } from "@arena/shared";
import type { BossCast } from "../../apps/client/src/boss-performance";
import cragmuff from "../../apps/client/src/boss-skills/sheets/cragmuff.json";
import tidelotl from "../../apps/client/src/boss-skills/sheets/tidelotl.json";
import thrown from "../../apps/client/src/boss-skills/sheets/tidelotl-thrown.json";
import lagoon from "../../apps/client/src/boss-skills/sheets/tidelotl-lagoon.json";
import {
  clearOfMarks,
  clearOfPillars,
  heavedRings,
} from "../../apps/client/src/boss-skills/cragmuff/rock";
import {
  drawSlam,
  FEW_SLABS,
  RING_DELAY,
  SLABS,
} from "../../apps/client/src/boss-skills/cragmuff/slam";
import { drawBossSkills } from "../../apps/client/src/boss-skills/draw";
import { drawAttacks } from "../../apps/client/src/boss-skills/kit/attacks";
import { drawFissure } from "../../apps/client/src/boss-skills/cragmuff/fissure";
import { drawVolley } from "../../apps/client/src/boss-skills/cragmuff/volley";
import {
  lasting,
  Moments,
} from "../../apps/client/src/boss-skills/kit/moments";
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
import { pictureOf } from "../../apps/client/src/boss-skills/kit/sheets";
import { Vanished } from "../../apps/client/src/boss-skills/kit/vanished";
import { stretches } from "../../apps/client/src/boss-skills/tidelotl/breaker";
import { islesNow } from "../../apps/client/src/boss-skills/tidelotl/isle";
import { flight } from "../../apps/client/src/boss-skills/kit/thrown";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import {
  bossSkillsOf,
  useBossSkills,
} from "../../apps/client/src/boss-skills/switch";
import { roundIslands } from "../../apps/client/src/boss-skills/tidelotl/wave";
import {
  FxPictures,
  type PicturePlace,
} from "../../apps/client/src/battle/fx-pictures";

import { cast, depthAt, pictured, state } from "./boss-skills-stage";

/*
 * Boss skills 2.0 (apps/client/src/boss-skills) draws exactly the area that
 * hits, and nothing for a boss whose version 1 effects are back.
 */
afterEach(() => {
  useBossSkills("grumblecrag", true);
  useBossSkills("tidewyrm", true);
});

describe("the switch", () => {
  it("is on for every boss of the roster", () => {
    for (const id of RAID_BOSS_ORDER) expect(bossSkillsOf(id), id).toBe(true);
  });
  it("draws nothing for a boss it is off for", () => {
    useBossSkills("grumblecrag", false);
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
        [cast("static-field")],
        1,
        false,
      ),
    ).not.toThrow();
  });
});

describe("the sheets", () => {
  it("has every picture the attacks ask for", () => {
    const names = {
      grumblecrag: {
        slab: 8,
        chunk: 6,
        billow: 10,
        block: 3,
        cluster: 3,
        fang: 8,
        meteor: 6,
        fire: 3,
        split: 4,
        boulder: 6,
        sunk: 3,
        basalt: 3,
        plate: 6,
        laid: 3,
      },
      tidewyrm: {
        column: 16,
        "wave-near-low": 3,
        "wave-near-high": 3,
        "wave-far-low": 3,
        "wave-far-high": 3,
        "wave-side-low": 3,
        "wave-side-high": 3,
        "wave-near-short": 3,
        "wave-far-short": 3,
        "wave-near-breaker": 3,
        "wave-far-breaker": 3,
        "wave-far-short-breaker": 3,
        "wave-side-breaker": 3,
        geyser: 6,
        whirl: 1,
        bubble: 3,
        cell: 3,
      },
    } as const;
    for (const boss of ["grumblecrag", "tidewyrm"] as const)
      for (const [name, count] of Object.entries(names[boss]))
        for (let i = 0; i < count; i++)
          expect(pictureOf(boss, `${name}-${i}`).cell).toHaveLength(7);
    expect(() => pictureOf("tidewyrm", "slab-0")).toThrow(/slab-0.*tidewyrm/);
  });
  it("fits a phone's texture and overlaps nothing", () => {
    for (const sheet of [cragmuff, tidelotl, thrown, lagoon]) {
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
  it("stands out to the circle that hits, never past it", () => {
    for (const rings of [SLABS, FEW_SLABS]) {
      for (const seed of [3, 77, 1202]) {
        // To its foot's outer side, 27 px out from its middle at size 1.
        const far = heavedRings(800, 450, 240, rings, RING_DELAY, 1, seed).map(
          (h) => Math.hypot(h.x - 800, h.y - 450) + 27 * h.scale,
        );
        expect(Math.max(...far)).toBeLessThanOrEqual(240);
        expect(Math.max(...far)).toBeGreaterThan(240 * 0.88);
      }
    }
  });
  it("is all up within a tenth of a second of the hit", () => {
    for (const h of heavedRings(0, 0, 240, SLABS, RING_DELAY, 1, 5))
      expect(h.rises).toBeLessThan(0.1);
  });
  it("never comes up through a pillar that stands", () => {
    const rock = heavedRings(800, 450, 270, SLABS, 0, 1, 9),
      through = { x: rock[7].x, y: rock[7].y - 10 };
    const kept = clearOfPillars(rock, [through]);
    expect(kept).not.toContain(rock[7]);
    expect(kept.length).toBeGreaterThan(rock.length - 4);
    expect(clearOfPillars(rock, [{ ...through, broken: true }])).toEqual(rock);
  });
  it("never stands on the Twin Slam's second warning, or hides its edge", () => {
    const rock = heavedRings(1230, 450, 245, SLABS, 0, 1, 9),
      drawn = (h: (typeof rock)[number], x: number, y: number) =>
        Math.abs(x - h.x) < 50 * h.scale &&
        y > h.y - 90 * h.scale &&
        y < h.y + 50 * h.scale;
    // A raider's width off, and squeezed onto the first by a wall.
    for (const [x, kept] of [
      [1230 - 492, rock.length],
      [1230 - 300, rock.length - 1],
    ] as const) {
      const second = { x, y: 450, radius: 185 },
        left = clearOfMarks(rock, [second]);
      expect(left.length).toBeGreaterThan(rock.length / 2);
      expect(left.length).toBeLessThanOrEqual(kept);
      for (const h of left)
        for (let a = 0; a < 6.28; a += 0.05)
          expect(
            drawn(
              h,
              second.x + Math.cos(a) * second.radius,
              second.y + Math.sin(a) * second.radius,
            ),
          ).toBe(false);
    }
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

describe("Rock Volley", () => {
  // On open floor: the middle of the court is a pillar.
  const at = { x: 1000, y: 450 },
    cone = { ...at, tx: 500, ty: 450, radius: 560, spread: 0.45 };
  it("lands every boulder inside the cone, and none past a pillar", () => {
    for (const low of [false, true])
      for (let id = 1; id < 40; id++) {
        const hit = {
          cast: cast("volley", { id, ...cone }),
          age: 0.1,
          kept: {},
        } as Landing<{ boulders: { to: { x: number; y: number } }[] }>;
        pictured(low, { pillars: OBSTACLES.map(() => ({})) }, (stage) =>
          drawVolley(stage, hit as never),
        );
        // The middle pillar stands in most of this cone.
        expect(hit.kept.boulders!.length).toBeGreaterThanOrEqual(3);
        for (const { to } of hit.kept.boulders!) {
          const off = Math.atan2(to.y - at.y, at.x - to.x);
          expect(Math.abs(off)).toBeLessThanOrEqual(0.45);
          expect(Math.hypot(to.x - at.x, to.y - at.y)).toBeLessThanOrEqual(560);
        }
      }
  });
});

describe("a fissure", () => {
  it("breaks its lane from end to end, never past its edges", () => {
    const lane = { x: 1180, y: 740, tx: 524, ty: 740, radius: 75 };
    for (const low of [false, true]) {
      const hit = {
        cast: cast("fissure", lane),
        age: 0.4,
        kept: {},
      } as Landing<{ rock: { x: number; y: number }[] }>;
      pictured(low, {}, (stage) => drawFissure(stage, hit as never));
      const rock = hit.kept.rock!,
        along = rock.map((r) => r.x);
      expect(Math.min(...along)).toBeGreaterThanOrEqual(524);
      expect(Math.min(...along)).toBeLessThan(524 + 110);
      expect(Math.max(...along)).toBeLessThanOrEqual(1180);
      expect(Math.max(...along)).toBeGreaterThan(1180 - 110);
      for (const r of rock) expect(Math.abs(r.y - 740)).toBeLessThan(75);
    }
  });
});

describe("a boss's own moments", () => {
  const life = { chapter: 1.7, hurt: 0.9, stagger: 1.3, beaten: 2.2 };
  const at = (time: number, phase: number, more: object = {}, raid = {}) =>
    state(time, {
      raid: { seed: 1, phase, staggerUntil: 0, ...raid },
      ...more,
    });
  const boss = (hp: number) => ({ x: 800, y: 450, hp }) as never;
  it("notices a new chapter, a hit and lost footing, once each", () => {
    const moments = new Moments();
    expect(moments.follow(at(1, 1), boss(100), 1, life)).toEqual([]);
    const seen = moments.follow(
      at(1.1, 2, {}, { staggerUntil: 5 }),
      boss(60),
      1.1,
      life,
    );
    expect(seen.map((m) => m.kind)).toEqual(["chapter", "stagger", "hurt"]);
    expect(
      moments.follow(at(1.2, 2, {}, { staggerUntil: 5 }), boss(55), 1.2, life),
    ).toHaveLength(3);
  });
  // It is let out, or steps into the light: never beaten down.
  it("sees no fall when a story Keeper's phase is won", () => {
    const moments = new Moments(),
      story = { holding: true, tries: 1 };
    moments.follow(at(1, 3, {}, { story }), boss(40), 1, life);
    const won = at(
      1.03,
      3,
      { phase: "finished" },
      { story, result: "victory" },
    );
    expect(moments.follow(won, boss(40), 1.03, life)).toEqual([]);
  });
  it("lets go of a new chapter when it falls in the middle of it", () => {
    const moments = new Moments();
    moments.follow(at(30, 2), boss(5), 1, life);
    moments.follow(at(30.03, 3), boss(4), 1.03, life);
    const fall = (clock: number) =>
      moments
        .follow(
          at(30.06, 3, { phase: "finished" }, { result: "victory" }),
          boss(0),
          clock,
          life,
        )
        .filter((m) => m.kind === "chapter" || m.kind === "beaten")
        .map((m) => [m.kind, lasting(m)]);
    // Whole in the frame it falls in, then fading, then only the fall.
    expect(fall(1.06)).toEqual([
      ["chapter", 1],
      ["beaten", 1],
    ]);
    fall(1.13);
    const [[kind, left]] = fall(1.2) as [string, number][];
    expect(kind).toBe("chapter");
    expect(left).toBeGreaterThan(0.2);
    expect(left).toBeLessThan(0.8);
    fall(1.3);
    fall(1.4);
    expect(fall(1.5)).toEqual([["beaten", 1]]);
  });
  it("lets go of a new chapter before the next attack lands, once it was seen", () => {
    // How much of the chapter that opened at 30 s shows at each age.
    const shown = (hits: number[]) => {
      const moments = new Moments(),
        left = new Map<number, number>();
      moments.follow(at(29.97, 1, {}, { warnings: [] }), boss(9), 1, life);
      for (let i = 0; i < 60; i++) {
        const time = 30 + i / 30,
          warnings = hits
            .filter((h) => h > time || h < 30)
            .map((h) => ({ at: h })),
          [chapter] = moments
            .follow(at(time, 2, {}, { warnings }), boss(9), 1.03 + i / 30, life)
            .filter((m) => m.kind === "chapter");
        left.set(i, chapter ? lasting(chapter) : 0);
      }
      return (age: number) => left.get(Math.round(age * 30))!;
    };
    // Gone as the hit lands; whole until just before.
    expect(shown([31.3])(0.95)).toBe(1);
    expect(shown([31.3])(1.3)).toBeLessThan(0.05);
    // A hit in its first moments doesn't take the new chapter from anyone.
    expect(shown([30.3])(0.6)).toBe(1);
    expect(shown([30.3])(1.5)).toBe(1);
    expect(shown([31])(0.85)).toBe(1);
    // With nothing coming it plays out.
    expect(shown([])(1.5)).toBe(1);
    // Nor for ground that has been burning since before it.
    expect(shown([28])(1.5)).toBe(1);
  });
  it("plays its fall out though the fight's clock has stopped", () => {
    const moments = new Moments();
    moments.follow(at(30, 3), boss(5), 1, life);
    let seen: readonly { kind: string; age: number }[] = [];
    for (let clock = 1.05; clock < 2; clock += 0.05)
      seen = moments.follow(
        at(30.03, 3, { phase: "finished" }, { result: "victory" }),
        boss(0),
        clock,
        life,
      );
    expect(seen.map((m) => m.kind)).toEqual(["beaten"]);
    expect(seen[0].age).toBeGreaterThan(0.8);
  });
});

describe("raiders stay in sight", () => {
  const rock = {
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

  const slamAround = (low: boolean, age: number, x: number, y: number) =>
    pictured(low, { me: { x, y } }, (stage) =>
      drawSlam(stage, { cast: cast("static-field"), age, kept: {} } as Landing),
    );
  it("a slam hides no raider, wherever they stand in the circle", () => {
    let over = 0;
    for (const low of [false, true])
      for (const age of [0.03, 0.12, 0.3, 0.55, 0.8])
        for (let x = 560; x <= 1040; x += 24)
          for (let y = 210; y <= 690; y += 24) {
            if (Math.hypot(x - 800, y - 450) > 240) continue;
            for (const p of slamAround(low, age, x, y)) {
              const [, , w, h] = pictureOf("grumblecrag", p.frame).cell,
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
  it("is gone before the hit is no longer drawn, however short that is", () => {
    for (const life of [1.1, 1.25, 1.4]) {
      const landings = new Landings(),
        [landed] = landings.follow(state(10), [cast("curse")], 10, () => life),
        clears = clearsAt(landed, warnings());
      expect(leftOf(0.5, clears)).toBe(1);
      expect(leftOf(life - 1 / 60, clears)).toBeLessThan(0.02);
    }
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
    let seen = [...landings.follow(state(1), [cast("static-field")], 1, life)];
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
    landings.follow(state(1), [cast("static-field")], 1, life);
    landings.follow(state(1.1), [], 1.1, life);
    const paused = state(1.1, { phase: "paused" });
    const [hit] = landings.follow(paused, [], 1.2, life);
    const age = hit.age;
    landings.follow(paused, [], 9, life);
    expect(hit.age).toBe(age);
  });
  it("forgets them when another raid begins", () => {
    const landings = new Landings();
    landings.follow(state(50), [cast("static-field")], 1, life);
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

describe("things that are gone", () => {
  const bubble = { key: "bubble-1", kind: "bubble", x: 5, y: 6, radius: 20 };
  const at = (seed = 1, phase = "playing") =>
    ({ phase, raid: { seed } }) as never;
  it("keeps where one was for as long as its pop lasts", () => {
    const v = new Vanished();
    expect(v.follow(at(), [bubble], 0, 0.5)).toEqual([]);
    expect(v.follow(at(), [], 0.03, 0.5)).toMatchObject([
      { x: 5, y: 6, age: 0 },
    ]);
    for (let i = 1; i <= 4; i++) v.follow(at(), [], 0.03 + i * 0.1, 0.5);
    expect(v.follow(at(), [], 0.44, 0.5)[0].age).toBeCloseTo(0.41);
    expect(v.follow(at(), [], 0.54, 0.5)).toEqual([]);
  });
  it("pops nothing when another fight starts, and waits in a pause", () => {
    const v = new Vanished();
    v.follow(at(), [bubble], 0, 0.5);
    expect(v.follow(at(2), [], 0.03, 0.5)).toEqual([]);
    v.follow(at(2), [bubble], 0.06, 0.5);
    v.follow(at(2), [], 0.09, 0.5);
    expect(v.follow(at(2, "paused"), [], 0.19, 0.5)[0].age).toBe(0);
  });
});

it("an island that goes under is noticed; one already gone never was", () => {
  const isle = { x: 470, y: 255, radius: 78, cracks: 0, sunk: false };
  let keys: string[] = [];
  pictured(
    false,
    {
      boss: "tidewyrm",
      raid: {
        islands: [isle, { ...isle, sunk: true }, { ...isle, gone: true }],
      },
    },
    (stage) => (keys = islesNow(stage).map((t) => t.key)),
  );
  expect(keys).toEqual(["isle-0"]);
});

describe("the Breaker Wall", () => {
  it("stands everywhere but in its calm lanes, inside the court", () => {
    const wall = { axis: "x", gaps: [300, 720], gapWidth: 170 } as never;
    expect(stretches(wall)).toEqual([
      [36, 215],
      [385, 635],
      [805, 864],
    ]);
  });
  it("marks no danger past a stretch's end, however many islands follow", () => {
    const islands = [
      { x: 400, y: 450, radius: 100 },
      { x: 900, y: 450, radius: 100 },
    ] as never;
    expect(roundIslands([36, 250], 450, false, islands)).toEqual([[36, 250]]);
    expect(roundIslands([250, 600], 450, false, islands)).toEqual([
      [250, 300],
      [500, 600],
    ]);
    expect(roundIslands([250, 450], 450, false, islands)).toEqual([[250, 300]]);
  });
});

describe("two pictures at one place", () => {
  it("lie in the order they were drawn: the lit star over the dark one", () => {
    const [dark, lit, held] = pictured(false, {}, (stage) => {
      stage.put("slab-1", 700, 300, 0, { depth: 0.27 });
      stage.put("slab-1", 700, 300, 0, { depth: 0.27 });
      stage.still(1).put("slab-1", 700, 300, 0, { depth: 0.27 });
    });
    expect(lit.depth).toBeGreaterThan(dark.depth);
    expect(held.depth).toBeGreaterThan(lit.depth);
    // Never enough to pass anything else.
    expect(held.depth - 0.27).toBeLessThan(1e-7);
  });
});

describe("a warning and its strike", () => {
  const drawn = (warning: object, casts: ReturnType<typeof cast>[] = []) => {
    const seen: string[] = [];
    pictured(
      false,
      { warnings: [{ kind: "static-field", id: 7, ...warning }] },
      (stage) =>
        drawAttacks(
          stage,
          {
            "static-field": {
              life: 1,
              warning: () => seen.push("warning"),
              hit: () => seen.push("hit"),
            },
          },
          new Landings(),
          casts,
          10,
        ),
    );
    return seen;
  };
  it("are never both drawn in the frame it lands", () => {
    expect(drawn({ at: 10.01 })).toEqual(["warning"]);
    expect(drawn({ at: 10 }, [cast("static-field")])).toEqual(["hit"]);
  });
  it("belong to the body that casts it", () => {
    expect(drawn({ at: 11, casterId: "raid-boss" })).toEqual(["warning"]);
    expect(drawn({ at: 11, casterId: "raid-crackle" })).toEqual([]);
  });
});
