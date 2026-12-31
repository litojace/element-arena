import { describe, expect, it } from "vitest";
import {
  GLOOMSHADE,
  handsTileDark,
  type RaidWarning,
} from "../../packages/shared/src/raid";
import { Bodies } from "../../apps/client/src/boss-skills/inkpurr/bodies";
import { drawHands } from "../../apps/client/src/boss-skills/inkpurr/hands";
import { drawAscendantInkWarning } from "../../apps/client/src/ascendant-inkpurr-art";
import {
  drawDrops,
  throwDrops,
} from "../../apps/client/src/boss-skills/inkpurr/ink";
import {
  drawLunge,
  toWall,
} from "../../apps/client/src/boss-skills/inkpurr/lunge";
import { drawMoment } from "../../apps/client/src/boss-skills/inkpurr/moments";
import {
  drawNight,
  nightWarning,
} from "../../apps/client/src/boss-skills/inkpurr/night";
import { drawPounce } from "../../apps/client/src/boss-skills/inkpurr/pounce";
import { drawPulse } from "../../apps/client/src/boss-skills/inkpurr/pulse";
import { drawSnuff } from "../../apps/client/src/boss-skills/inkpurr/snuff";
import { drawSplit } from "../../apps/client/src/boss-skills/inkpurr/split";
import {
  Landings,
  type Landing,
} from "../../apps/client/src/boss-skills/kit/landings";
import { pictureOf } from "../../apps/client/src/boss-skills/kit/sheets";
import type { Stage } from "../../apps/client/src/boss-skills/kit/stage";
import inkpurr from "../../apps/client/src/boss-skills/sheets/inkpurr.json";
import { bossSkillsOf } from "../../apps/client/src/boss-skills/switch";
import { lanternRadius } from "../../packages/shared/src/raid";
import { splitPaths } from "../../apps/client/src/raid-inkpurr-fx";
import type { PicturePlace } from "../../apps/client/src/battle/fx-pictures";
import {
  bandsAbout,
  cast,
  type Flat,
  pictured,
  state,
} from "./boss-skills-stage";

/*
 * Inkpurr's redrawn attacks (apps/client/src/boss-skills/inkpurr): each fills
 * just the area that hits, and none tells the real one from its copies.
 */
const boss = "gloomshade" as const;
const sheet = inkpurr as unknown as Record<string, number[]>;
const landing = (
  kind: Parameters<typeof cast>[0],
  age: number,
  more: object = {},
  warning?: Partial<RaidWarning>,
) =>
  ({
    age,
    landed: 10 - age,
    kept: {},
    cast: cast(kind, more),
    warning,
  }) as unknown as Landing;
const named = (placed: PicturePlace[], name: string) =>
  placed.filter((p) => p.frame.startsWith(`${name}-`));
const nothing = (): Flat => ({ circles: [], boxes: [] });

it("is drawn anew in the game", () => {
  expect(bossSkillsOf(boss)).toBe(true);
});

it("has every picture its attacks ask for, each in its own place", () => {
  const names = {
    mitt: 8,
    reach: 2,
    kitten: 3,
    ghost: 3,
    stroke: 8,
    pool: 2,
    moon: 3,
    "well-far": 6,
    "well-near": 6,
    lick: 8,
    splat: 5,
    print: 1,
    climb: 5,
    night: 2,
    glade: 1,
  };
  for (const [name, count] of Object.entries(names))
    for (let i = 0; i < count; i++)
      expect(pictureOf(boss, `${name}-${i}`).cell).toHaveLength(7);
  for (let arc = 0; arc <= 8; arc++)
    expect(pictureOf(boss, `swell-${arc}-0`).cell).toHaveLength(7);
  const cells = Object.values(sheet);
  for (const [i, [x, y, w, h]] of cells.entries()) {
    expect(Math.max(x + w, y + h)).toBeLessThanOrEqual(2048);
    for (const [x2, y2, w2, h2] of cells.slice(i + 1))
      expect(x + w <= x2 || x2 + w2 <= x || y + h <= y2 || y2 + h2 <= y).toBe(
        true,
      );
  }
});

describe("each attack fills the area that hits", () => {
  it("the lunge paints its lane from end to end, at its true width", () => {
    for (const long of [260, 480, 700]) {
      const hit = landing("lunge", 0.3, {
          tx: 800 + long,
          ty: 450,
          angle: 0,
          radius: 40,
        }),
        strokes = named(
          pictured(false, { boss }, (stage) => drawLunge(stage, hit)),
          "stroke",
        ),
        ends = strokes.map(({ frame, x, scaleX, originX }) => {
          const w = sheet[frame][2] * scaleX;
          return [x - originX * w, x + (1 - originX) * w];
        });
      const [from, to] = [
        Math.min(...ends.map((e) => e[0])),
        Math.max(...ends.map((e) => e[1])),
      ];
      expect(Math.abs(from - 800)).toBeLessThan(long * 0.06);
      expect(Math.abs(to - 800 - long)).toBeLessThan(long * 0.06);
      for (const { frame, scaleY } of strokes) {
        const wide = sheet[frame][3] * scaleY;
        expect(wide).toBeLessThanOrEqual(2 * 40 + 4);
        expect(wide).toBeGreaterThan(2 * 40 * 0.8);
      }
    }
  });
  it("the lunge's ink stops at the foot of the wall, whichever way it goes", () => {
    for (const [name, x, y, angle] of [
      ["right", 1300, 450, 0],
      ["left", 300, 450, Math.PI],
      ["up", 800, 230, -Math.PI / 2],
      ["down", 800, 680, Math.PI / 2],
    ] as const) {
      const hit = landing("lunge", 0.3, {
          x,
          y,
          tx: x + Math.cos(angle) * 700,
          ty: y + Math.sin(angle) * 700,
          angle,
          radius: 40,
        }),
        far = named(
          pictured(false, { boss }, (stage) => drawLunge(stage, hit)),
          "stroke",
        ).map(({ frame, scaleX, ...p }) => {
          const reach = (sheet[frame][2] * scaleX) / 2;
          return (
            (p.x - x) * Math.cos(angle) + (p.y - y) * Math.sin(angle) + reach
          );
        }),
        wall = toWall(x, y, Math.cos(angle), Math.sin(angle));
      expect(wall, name).toBeLessThan(400);
      expect(Math.max(...far), name).toBeGreaterThan(wall * 0.94);
      expect(Math.max(...far), name).toBeLessThan(wall + 12);
    }
  });
  it("hands slap the tiles that grab, also after the board turned over", () => {
    const { cols, rows } = GLOOMSHADE.hands,
      wide = 1600 / cols,
      deep = 900 / rows;
    for (const [warning, parity] of [
      [{ parity: 0 }, 0],
      [{ parity: 1 }, 1],
      [{ parity: 0, shiftAt: 9 }, 1],
    ] as const) {
      const flat = nothing(),
        mitts = named(
          pictured(false, { boss, flat }, (stage) =>
            drawHands(stage, landing("hands", 0.05, {}, warning)),
          ),
          "mitt",
        );
      const dark = [...Array(cols * rows).keys()]
        .map((i) => [
          ((i % cols) + 0.5) * wide,
          (Math.floor(i / cols) + 0.5) * deep,
        ])
        .filter(([x, y]) => handsTileDark(x, y, parity));
      expect(mitts).toHaveLength(dark.length);
      expect(flat.boxes).toHaveLength(dark.length);
      for (const { x, y, w, h } of flat.boxes) {
        expect(handsTileDark(x + w / 2, y + h / 2, parity)).toBe(true);
        expect(Math.abs(w - wide)).toBeLessThan(10);
        expect(Math.abs(h - deep)).toBeLessThan(10);
      }
    }
  });
  it("a hand spreads a little as it slaps, except on Low", () => {
    const size = (low: boolean, age: number) => {
      const [first] = named(
        pictured(low, { boss }, (stage) =>
          drawHands(stage, landing("hands", age, {}, { parity: 0 })),
        ),
        "mitt",
      );
      return first.scaleX;
    };
    expect(Math.abs(size(false, 0.12) / size(false, 0))).toBeCloseTo(1.03, 2);
    expect(size(true, 0.12)).toBeCloseTo(size(true, 0), 5);
  });
  it("beaten, its moon shows whole and clear of what still sinks", () => {
    const moonAt = (age: number) =>
      named(
        pictured(false, { boss }, (stage) =>
          drawMoment(
            stage,
            { kind: "beaten", age, landed: 10, x: 700, y: 400, seed: 3 },
            new Bodies(),
          ),
        ),
        "moon",
      );
    // Not while the cat still stands over it.
    expect(moonAt(0.6)).toHaveLength(0);
    const [moon] = moonAt(1.6);
    expect(moon.frame).toBe("moon-0");
    // The top of its round is below the puddle the cat ends as.
    expect(moon.y - (31 / 1.3) * moon.scaleY).toBeGreaterThan(400 + 21 + 25);
  });
  it("the snuff darkens the lantern's whole round, and no more", () => {
    const flat = nothing();
    pictured(false, { boss, flat }, (stage) =>
      drawSnuff(stage, landing("snuff", 0.05, { radius: 130 })),
    );
    expect(Math.max(...flat.circles.map((c) => c.r))).toBe(130);
  });
  it("the pounce fills its circle", () => {
    const flat = nothing();
    pictured(false, { boss, flat }, (stage) =>
      drawPounce(stage, landing("pounce", 0.1, { radius: 110 })),
    );
    expect(Math.max(...flat.circles.map((c) => c.r))).toBeCloseTo(110, 0);
  });
  it("nightfall falls on the yard from wall to wall, under the lanterns' light", () => {
    const flat = nothing(),
      lanterns = [
        { x: 330, y: 210, lit: true, hits: 0 },
        { x: 1270, y: 210, lit: false, hits: 0 },
      ];
    pictured(false, { boss, flat, raid: { lanterns, trait: "" } }, (stage) =>
      drawNight(stage, landing("nightfall", 0.2, {}, { pools: [] } as never)),
    );
    expect(flat.boxes).toEqual([{ x: 0, y: 0, w: 1600, h: 900 }]);
    // Stars stand in the dark only, never in what a lit lantern keeps light.
    const starred = (x: number) =>
      flat.circles.filter(
        (c) => Math.hypot(c.x - x, c.y - 210) < lanternRadius(""),
      ).length;
    expect(starred(330)).toBe(0);
    expect(starred(1270)).toBeGreaterThan(0);
  });
  it("nightfall leaves each pool its moonlight, with a line at its very edge", () => {
    const flat = { ...nothing(), panes: [] },
      pools = [{ x: 400, y: 600, radius: 105 }],
      light = named(
        pictured(false, { boss, flat }, (stage) =>
          drawNight(stage, landing("nightfall", 0.2, {}, { pools } as never)),
        ),
        "glade",
      ),
      { cell } = pictureOf(boss, "glade-0");
    const [line, ...more] = bandsAbout(flat.panes, 400, 600);
    expect(more).toEqual([]);
    expect(line.to).toBeCloseTo(106.25);
    expect(line.from).toBeCloseTo(103.75);
    expect(light).toHaveLength(1);
    // It has thinned to nothing before the line.
    const reach = (light[0].scaleX * cell[2]) / 2;
    expect(reach).toBeGreaterThan(95);
    expect(reach).toBeLessThanOrEqual(105);
  });
  it("nightfall on Low: the moon alone lights each pool, the line where it was", () => {
    const flat = { ...nothing(), panes: [] },
      pools = [{ x: 400, y: 600, radius: 105 }],
      drawn = pictured(true, { boss, flat } as never, (stage) =>
        drawNight(stage, landing("nightfall", 0.2, {}, { pools } as never)),
      );
    // Its glow of a picture was most of what the attack cost on an old phone.
    expect(named(drawn, "glade")).toHaveLength(0);
    expect(named(drawn, "moon")).toHaveLength(1);
    // Its light is flat, and stays inside the line.
    const [light, ripple, line] = bandsAbout(flat.panes, 400, 600);
    expect(light.to).toBeCloseTo(84);
    expect(ripple.to).toBeCloseTo(85);
    expect((line.from + line.to) / 2).toBeCloseTo(105);
  });
  it("nightfall lifts sooner on Low, where it is a layer over the whole screen", () => {
    const lies = (low: boolean, age: number) => {
      const flat = nothing();
      pictured(low, { boss, flat }, (stage) =>
        drawNight(stage, landing("nightfall", age, {}, { pools: [] } as never)),
      );
      return flat.boxes.length > 0;
    };
    // The same blow at every level.
    for (const age of [0.05, 0.2, 0.5]) {
      expect(lies(true, age)).toBe(true);
      expect(lies(false, age)).toBe(true);
    }
    expect(lies(true, 0.72)).toBe(false);
    expect(lies(false, 0.9)).toBe(true);
  });
  it("the pulse's edge is where it hits on Low too, with the wave behind it", () => {
    const flat = { ...nothing(), rings: [] as { r: number }[] },
      hit = landing("pulse", 0.42, { radius: 250 });
    pictured(
      true,
      { boss, flat, raid: { revealUntil: 12 } } as never,
      (stage) => drawPulse(stage, hit as never, [{ id: 0, x: 800, y: 450 }]),
    );
    expect(Math.max(...flat.circles.map((c) => c.r))).toBeCloseTo(250, 0);
    expect(Math.max(...flat.rings.map((c) => c.r))).toBeCloseTo(248.25, 1);
  });
  it("the pulse ends as one closed ring at its edge", () => {
    const hit = landing("pulse", 0.33, { radius: 250 }),
      arcs = named(
        pictured(false, { boss, raid: { revealUntil: 12 } }, (stage) =>
          drawPulse(stage, hit as never, [{ id: 0, x: 800, y: 450 }]),
        ),
        "swell",
      );
    expect(arcs).toHaveLength(16);
    for (const [i, { x, y }] of arcs.entries()) {
      const out = Math.hypot(x - 800, y - 450);
      // Its lip leans out past where it stands, and never past the hit.
      const lip = out * (1 + 17 / 230);
      expect(lip).toBeGreaterThan(240);
      expect(lip).toBeLessThanOrEqual(250);
      const angle = (i / 16) * Math.PI * 2 - Math.PI / 2;
      expect(x).toBeCloseTo(800 + Math.cos(angle) * out);
      expect(y).toBeCloseTo(450 + Math.sin(angle) * out);
    }
  });
  it.each([
    ["High", false],
    ["Low", true],
  ] as const)(
    "the pulse's wave is one whole ring on %s, at every moment",
    (_, low) => {
      for (const age of [0.1, 0.25, 0.4, 0.5, 0.6]) {
        const arcs = named(
          pictured(low, { boss, raid: { revealUntil: 12 } }, (stage) =>
            drawPulse(stage, landing("pulse", age, { radius: 250 }) as never, [
              { id: 0, x: 800, y: 450 },
            ]),
          ),
          "swell",
        );
        expect(arcs).toHaveLength(16);
        // Its arcs meet only as they were painted: as tall as they are wide,
        // and grown by as much as the ring is.
        for (const { x, y, scaleX, scaleY } of arcs) {
          expect(scaleY).toBeCloseTo(Math.abs(scaleX!));
          expect(Math.abs(scaleX!) / arcs[0].scaleY!).toBeCloseTo(1);
          expect(Math.hypot(x - 800, y - 450)).toBeCloseTo(
            Math.hypot(arcs[0].x - 800, arcs[0].y - 450),
          );
        }
      }
    },
  );
});

describe("nothing tells the real one from its copies", () => {
  const spots = [
    { id: 0, x: 1100, y: 300 },
    { id: 4, x: 500, y: 300 },
    { id: 9, x: 800, y: 650 },
  ];
  it("the ink leaves in order across the yard, wherever the real one goes", () => {
    const order = (real: number) =>
      splitPaths(
        [{ x: 800, y: 450 }],
        spots.map((s, i) => ({ ...s, id: i === real ? 0 : i + 1 })),
      ).map(({ to, delay, arc }) => ({ to, delay, arc }));
    expect(order(1)).toEqual(order(0));
    expect(order(2)).toEqual(order(0));
  });
  it("every body rises alike", () => {
    const paths = splitPaths([{ x: 800, y: 450 }], spots);
    const seen = [0.2, 0.6, 1].map((age) => {
      const about = (real: number) =>
        pictured(false, { boss }, (stage) =>
          drawSplit(stage, {
            split: {
              age,
              from: [{ id: 0, x: 800, y: 450 }],
              paths: paths.map((p, i) => ({
                ...p,
                id: i === real ? 0 : 7 + i,
              })),
            },
          } as unknown as Bodies),
        );
      expect(about(1)).toEqual(about(0));
      return about(0).length;
    });
    expect(Math.min(...seen)).toBeGreaterThan(0);
  });
  it("no pulse is drawn before the fight has shown the real one", () => {
    const flat = nothing(),
      hit = landing("pulse", 0.2, { radius: 250 });
    expect(
      pictured(false, { boss, flat, raid: { revealUntil: 0 } }, (stage) =>
        drawPulse(stage, hit as never, [{ id: 0, x: 800, y: 450 }]),
      ),
    ).toEqual([]);
    expect(flat).toEqual(nothing());
  });
});

describe("its bodies", () => {
  const at = (time: number, more: object = {}) =>
    ({
      state: state(time, {
        raid: { seed: 1, decoys: [], exposedUntil: 0, ...more },
      }),
      boss: { x: 800, y: 450 },
    }) as unknown as Stage;
  const copies = [
    { id: 4, x: 500, y: 300 },
    { id: 9, x: 1100, y: 300 },
  ];
  it("notices a split once, from where they were", () => {
    const b = new Bodies();
    b.follow(at(1), 1);
    expect(b.split).toBeUndefined();
    b.follow(at(1.03, { decoys: copies }), 1.03);
    expect(b.split?.from).toEqual([{ id: 0, x: 800, y: 450 }]);
    expect(b.split?.paths).toHaveLength(3);
    b.follow(at(1.06, { decoys: copies }), 1.06);
    expect(b.split?.age).toBeCloseTo(0.03);
  });
  it("pops the copy that went, and only that one", () => {
    const b = new Bodies();
    b.follow(at(1, { decoys: copies }), 1);
    b.follow(at(1.03, { decoys: [copies[1]] }), 1.03);
    expect(b.popped).toMatchObject([{ id: 4, x: 500, y: 300, found: false }]);
    expect(b.found).toBeUndefined();
    b.follow(at(1.06, { decoys: [], exposedUntil: 5 }), 1.06);
    expect(b.popped.at(-1)).toMatchObject({ id: 9, found: true });
    expect(b.found).toMatchObject({ x: 800, y: 450 });
  });
  // Chapter 3's copies come and go by their own fade: ink flying from the real
  // one to each would tell where it hides.
  it("doesn't split for a copy that fades in, nor pop for one that fades out", () => {
    const b = new Bodies(),
      [, hiding] = copies;
    b.follow(at(1), 1);
    b.follow(at(1.03, { decoys: [{ ...hiding, fade: 0.05 }] }), 1.03);
    expect(b.split).toBeUndefined();
    b.follow(at(1.06, { decoys: [{ ...hiding, fade: 0.1 }] }), 1.06);
    b.follow(at(1.09), 1.09);
    expect(b.popped).toEqual([]);
  });
  it("pops a copy hit while it is still fading in", () => {
    const b = new Bodies(),
      [copy] = copies;
    b.follow(at(1, { decoys: [{ ...copy, fade: 0.8 }] }), 1);
    b.follow(at(1.03), 1.03);
    expect(b.popped).toHaveLength(1);
  });
  it("starts afresh with another raid, and never pops for it", () => {
    const b = new Bodies();
    b.follow(at(1, { decoys: copies }), 1);
    b.follow(at(1.03, { seed: 2 }), 1.03);
    expect(b.popped).toEqual([]);
    expect(b.split).toBeUndefined();
  });
});

it("a landing keeps its warning, for what its cast doesn't carry", () => {
  const landings = new Landings(),
    warning = { id: 7, kind: "hands", at: 1.05, parity: 1 };
  landings.follow(
    state(1, { raid: { seed: 1, warnings: [warning] } }),
    [],
    1,
    () => 2,
  );
  const [hit] = landings.follow(state(1.1), [cast("hands")], 1.1, () => 2);
  expect(hit.warning).toEqual(warning);
});

describe("the night closing in", () => {
  const warned = (calm: boolean) =>
    pictured(false, { boss, calm, time: 9.5 }, (stage) =>
      nightWarning(stage, {
        ...cast("nightfall"),
        startedAt: 8.3,
        at: 10,
        pools: [{ x: 400, y: 600, radius: 90 }],
      } as RaidWarning),
    ).map((p) => p.frame!.replace(/-\d+$/, ""));
  it("has a ragged edge, and the moon in its pools", () => {
    expect(warned(false)).toContain("night");
    expect(warned(false)).toContain("moon");
  });
  it("held still, shows no edge ahead of the warning's own dark", () => {
    expect(warned(true)).not.toContain("night");
    expect(warned(true)).toContain("moon");
  });
  it("gives way to the dark at the hit: the yard isn't covered twice", () => {
    const placed = pictured(false, { boss, raid: { trait: "" } }, (stage) =>
      drawNight(stage, landing("nightfall", 0.03, {}, { pools: [] } as never)),
    );
    expect(named(placed, "night")).toHaveLength(0);
  });
  it("waits for the warning's own dark to be gone before it falls", () => {
    const hit = landing("nightfall", 0.03, {}, { pools: [] } as never),
      boxes = (warnings: unknown[]) => {
        const flat = nothing();
        pictured(false, { boss, flat, raid: { trait: "", warnings } }, (s) =>
          drawNight(s, hit),
        );
        return flat.boxes.length;
      };
    expect(boxes([{ ...cast("nightfall"), at: 10 }])).toBe(0);
    expect(boxes([])).toBe(1);
  });
  it("warns with one coat of dark, deeper where it has closed in", () => {
    const coats: { x: number; y: number; w: number; h: number; a: number }[] =
      [];
    let alpha = 0;
    const g: object = new Proxy(
      {},
      {
        get: (_, name) =>
          name === "fillRect"
            ? (x: number, y: number, w: number, h: number) => (
                coats.push({ x, y, w, h, a: alpha }),
                g
              )
            : (_color: number, a: number) => ((alpha = a), g),
      },
    );
    drawAscendantInkWarning(
      g as never,
      { time: 9.5, raid: { trait: "" }, players: [] } as never,
      { ...cast("nightfall"), startedAt: 8, at: 10, pools: [] } as never,
      true,
    );
    const dark = (x: number, y: number) =>
      coats.filter((c) => x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h);
    // Three quarters of the way: the band is 132.5 px wide.
    for (const [x, y] of [
      [60, 450],
      [800, 60],
      [1540, 450],
      [800, 840],
      [60, 60],
    ]) {
      expect(dark(x, y)).toHaveLength(1);
      expect(dark(x, y)[0].a).toBeCloseTo(1 - (1 - 0.55) * (1 - 0.55));
    }
    expect(dark(800, 450)).toHaveLength(1);
    expect(dark(800, 450)[0].a).toBeCloseTo(0.55);
  });
});

it.each([
  [false, "drop-0"],
  [true, "drop-1"],
])("throws each drop as one picture, no shapes (gold: %s)", (gold, picture) => {
  const flat = nothing(),
    drops = throwDrops(800, 450, 40, 9, 1, 3),
    placed = pictured(false, { boss, flat }, (stage) =>
      drawDrops(stage, drops, 0.1, gold),
    );
  expect(placed.map((p) => p.frame)).toEqual(drops.map(() => picture));
  expect(flat).toEqual(nothing());
});
