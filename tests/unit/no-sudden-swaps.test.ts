import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, ULT_SLOT, type CharacterId } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { fxFor } from "../../apps/client/src/fx-engine";
import {
  playBeam,
  playCast,
  playImpact,
} from "../../apps/client/src/skill-effects";
import { BandShape } from "../../apps/client/src/graphics-list/band-shape";
import * as mallet from "../../apps/client/src/skill-fx/astrabun/mallet";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { breakingWave } from "../../apps/client/src/ultimate-fx/breaking-wave";
import { CHESTNUT_STORM } from "../../apps/client/src/ultimate-fx/chestnut-storm";
import { CRYSTAL_CAGE } from "../../apps/client/src/ultimate-fx/crystal-cage";
import {
  electromagnet,
  horseshoe,
} from "../../apps/client/src/ultimate-fx/electromagnet";
import { drawLetGo } from "../../apps/client/src/ultimate-fx/held";
import {
  KRAKEN_GRASP,
  krakenHold,
} from "../../apps/client/src/ultimate-fx/kraken-grasp";
import { landslideWindup } from "../../apps/client/src/ultimate-fx/landslide";
import { laneAt } from "../../apps/client/src/ultimate-fx/lane";
import { drawLeafStorm } from "../../apps/client/src/ultimate-fx/leaf-storm";
import { mindMaze } from "../../apps/client/src/ultimate-fx/mind-maze";
import { drawMountain } from "../../apps/client/src/ultimate-fx/mountain-wake";
import { garden } from "../../apps/client/src/ultimate-fx/overgrowth";
import { holdSunlink } from "../../apps/client/src/ultimate-fx/sunlink";
import { thundercloud } from "../../apps/client/src/ultimate-fx/thundercloud";
import { THUNDERSTORM } from "../../apps/client/src/ultimate-fx/thunderstorm";
import {
  snowfield,
  whiteout,
  whiteoutWindup,
} from "../../apps/client/src/ultimate-fx/whiteout";
import { wraithFigure } from "../../apps/client/src/ultimate-fx/wraith-figure";
import { cycloneBlades } from "../../packages/shared/src/index";
import { fakeScene } from "./ultimate-scene";

vi.mock("../../apps/client/src/ultimate-fx/thundercloud", async (original) => {
  const real =
    await original<
      typeof import("../../apps/client/src/ultimate-fx/thundercloud")
    >();
  return { ...real, thundercloud: vi.fn(real.thundercloud) };
});

/*
 * Found on the films, frame by frame (26 Dec): what one pose of an ultimate
 * shows is still there as the next takes over, and what it draws has reached
 * whoever it hits.
 */
type Pt = { x: number; y: number };
const FRAME = 16;
const ultimate = (id: CharacterId) => CHARACTERS[id].skills[ULT_SLOT];
const colorOf = (id: CharacterId) => CHARACTERS[id].color;
const zoneOf = (id: CharacterId, more = {}) => ({
  ...{ id: 7, owner: "me", x: 500, y: 400, radius: ultimate(id).radius },
  ...{ born: 0, until: ultimate(id).duration, nextTick: 0 },
  ...{ ability: ultimate(id), color: colorOf(id), ...more },
});
const span = (values: number[]) => Math.max(...values) - Math.min(...values);
const middle = (o: Pt[]): Pt => ({
  x: o.reduce((sum, p) => sum + p.x, 0) / o.length,
  y: o.reduce((sum, p) => sum + p.y, 0) / o.length,
});
/** How far the furthest of `now` is from the nearest of `before`. */
const furthest = (before: Pt[], now: Pt[]) =>
  Math.max(
    ...now.map((p) =>
      Math.min(...before.map((q) => Math.hypot(p.x - q.x, p.y - q.y))),
    ),
  );
/** Notes each call on one layer of the effects engine. */
function noting(scene: any, layer: "floorSolid" | "solid") {
  const calls: { name: string; args: any[] }[] = [],
    pen: any = new Proxy(
      {},
      {
        get: (_t, name) =>
          name === "scene"
            ? scene
            : (...args: any[]) => (
                calls.push({ name: String(name), args }),
                pen
              ),
      },
    );
  Object.defineProperty(fxFor(scene), layer, { get: () => pen });
  return calls;
}

describe("from one pose of an ultimate to the next", () => {
  it("close a paw as white as Astrabun's own, in every costume", () => {
    const skins = Object.keys(SKIN_ART).filter((s) =>
      s.startsWith("astrabun-"),
    );
    expect(skins.length).toBeGreaterThan(20);
    const fur = `#${mallet.PAW_FUR.toString(16).padStart(6, "0")}`;
    for (const skin of [undefined, ...skins]) {
      const { layers, defs } = creatureLayers(
        ...(["astrabun", "down", "normal"] as const),
        skin ? { skin, stage: 3 } : null,
      );
      // A light on its paws, which ends in the fur's own white: on its own
      // paw, or on one a costume draws anew, closed on a thing or open under
      // it (skins/tailored/closed-paw.ts, open-palm.ts).
      const paws = `${layers.armL}${layers.armR}`,
        drawn = `${defs}${paws}`,
        lights = [
          ...paws.matchAll(/url\(#([^)]+-(?:arm[LR]Light|hand|palm))\)/g),
        ].map(([, id]) => drawn.split(`id="${id}"`)[1]?.split("Gradient>")[0]);
      expect(lights.join(), skin ?? "its own look").toContain(fur);
    }
  });

  it("let Landslide's arrows go as it starts to run", () => {
    const { scene, graphics, runFrame } = fakeScene({ held: true }),
      calls = noting(scene, "floorSolid"),
      a = ultimate("wombolder"),
      arrows = () =>
        calls
          .splice(0)
          .filter((c) => c.name === "strokePoints" && c.args[0].length === 3)
          .length;
    landslideWindup(
      ...([graphics(), a, 300, 300, 0, 600, 300, 0xc79a5b, 1, 0] as const),
    );
    const warned = arrows();
    expect(warned).toBeGreaterThan(0);
    playCast(scene, a, 300, 300, 0, 0xc79a5b, false);
    calls.length = 0;
    runFrame(FRAME);
    expect(arrows()).toBe(warned);
  });

  it("let the shade under Terradon's rock go with it", () => {
    const { scene, ellipses, runFrame } = fakeScene({ held: true }),
      draw = (standing: boolean) =>
        drawMountain(scene, {
          ...{ id: "t", x: 400, middle: 279, feetY: 300 },
          ...{ size: 1, age: 3 },
          ...{ standing, stood: 1, walking: false, alpha: 1 },
        }),
      widest = () => Math.max(0, ...ellipses.splice(0).map((e) => e[2]));
    draw(true);
    const shade = widest();
    draw(false);
    runFrame(FRAME);
    expect(widest()).toBeGreaterThan(shade * 0.95);
  });

  it("leave Auralynx's points standing for a moment as they break", () => {
    const { scene, graphics, outlines, runFrame } = fakeScene({ held: true });
    CRYSTAL_CAGE.zone(graphics(), zoneOf("auralynx"), 0.5, 2000);
    // Its zone is gone from the snapshot: it breaks.
    fxFor(scene).time += 200;
    drawLetGo(scene);
    outlines.length = 0;
    runFrame(FRAME);
    const breaking = outlines.splice(0).length;
    for (let i = 0; i < 12; i++) runFrame(FRAME);
    outlines.length = 0;
    runFrame(FRAME);
    expect(breaking).toBeGreaterThan(outlines.length * 1.2);
  });

  it("keep the flakes of Glacelle's wind-up in the storm", () => {
    const { scene, graphics, circles } = fakeScene({ held: true }),
      fx = fxFor(scene),
      a = ultimate("glacelle"),
      flakes = () => circles.splice(0).map(([x, y]) => ({ x, y }));
    fx.time = 1000;
    whiteoutWindup(
      ...([graphics(), a, 500, 400, 0, 500, 400, 0x9adcff, 1] as const),
      // Before 26 Dec it took the clock as well.
      ...([1000] as unknown as []),
    );
    const warned = flakes();
    whiteout(graphics(), zoneOf("glacelle"), 0);
    const storm = flakes();
    expect(warned.length).toBeGreaterThan(6);
    // Those near Glacelle are drawn to it: they are the wind-up's own.
    const kept = warned.filter((p) => furthest(storm, [p]) < 1);
    expect(kept.length).toBeGreaterThan(10);
  });

  it("lay Glacelle's snow out to the line of its edge, no bare strip", () => {
    const { graphics } = fakeScene({ held: true }),
      band = vi.spyOn(BandShape.prototype, "add");
    snowfield(graphics(), { x: 0, y: 0 }, zoneOf("glacelle"), 1);
    // The first across it is its right end: from its edge in.
    const [edge] = band.mock.calls[0]!;
    band.mockRestore();
    // That line is 7 wide, half of it inward.
    expect(edge).toBeGreaterThan(zoneOf("glacelle").radius - 3.5);
  });

  it("turn Pangrove's blades on between two words of the server", () => {
    const { scene, lines, outlines } = fakeScene({ held: true }),
      fx = fxFor(scene),
      a = ultimate("pangrove"),
      at = { x: 500, y: 400 },
      frame = (left: number) => {
        outlines.length = lines.length = 0;
        const blades = cycloneBlades(
          { ...at, cyclone: { at: 0 } },
          a,
          a.duration - left,
        );
        drawLeafStorm(scene, "me", at.x, at.y, blades, a, left, false);
        return outlines.map(middle);
      };
    const first = frame(1.4);
    fx.time += FRAME;
    const next = frame(1.4);
    expect(furthest(first, next)).toBeGreaterThan(3);
    // It holds to the server all the same.
    for (let left = 1.4; left > 1; left -= 0.033) {
      fx.time += 33;
      frame(left);
    }
    const { scene: fresh, outlines: true_ } = fakeScene({ held: true });
    const drifted = outlines.map(middle);
    drawLeafStorm(
      ...([fresh, "me", at.x, at.y] as const),
      cycloneBlades({ ...at, cyclone: { at: 0 } }, a, a.duration - 1.007),
      ...([a, 1.007, false] as const),
    );
    expect(furthest(true_.map(middle), drifted)).toBeLessThan(25);
  });

  it("let Pangrove's leaves off their blades, not tear them off", () => {
    const { scene, outlines, runFrame } = fakeScene({ held: true }),
      a = ultimate("pangrove"),
      blades = cycloneBlades(
        { x: 500, y: 400, cyclone: { at: 0 } },
        a,
        a.duration,
      );
    drawLeafStorm(scene, "me", 500, 400, blades, a, 0.001, false);
    const big = (o: Pt[]) => o.length > 3 && span(o.map((p) => p.x)) < 70,
      before = outlines.splice(0).filter(big).map(middle);
    playImpact(scene, a, 500, 400, colorOf("pangrove"), false);
    outlines.length = 0;
    runFrame(FRAME);
    const after = outlines.filter(big).map(middle);
    expect(after.length).toBeGreaterThan(20);
    expect(furthest(after, before)).toBeLessThan(6);
  });

  it("let the smoke over Pyranda's burr hang on once it is down", () => {
    const { scene, graphics, runFrame } = fakeScene({ held: true }),
      a = ultimate("pyranda"),
      z = zoneOf("pyranda", { until: 2, ability: { ...a, duration: 2 } }),
      delay = a.tickDelay ?? 0.6,
      puffs = vi.spyOn(fxFor(scene), "soft"),
      smoke = () => {
        const seen = puffs.mock.calls.filter(([, y]) => y < 340).length;
        puffs.mockClear();
        return seen;
      };
    CHESTNUT_STORM.zone(graphics(), z, (delay * 0.98) / 2, 1000);
    const falling = smoke();
    expect(falling).toBeGreaterThan(2);
    CHESTNUT_STORM.zone(graphics(), z, (delay * 1.01) / 2, 1016);
    puffs.mockClear();
    runFrame(FRAME);
    expect(smoke()).toBeGreaterThanOrEqual(falling - 2);
  });

  it("let the light Lumoth gathered go with a fade", () => {
    const { scene, runFrame } = fakeScene({ held: true }),
      fx = fxFor(scene);
    playCast(
      ...([scene, ultimate("lumoth"), 300, 300, 0, 0x7fe8c0, false] as const),
    );
    const glow = vi.spyOn(fx, "glow");
    runFrame(FRAME);
    const near = glow.mock.calls.filter(
      ([x, y]) => Math.hypot(x - 300, y - 270) < 5,
    );
    expect(Math.max(0, ...near.map((c) => c[4] ?? 1))).toBeGreaterThan(0.55);
  });

  it("have the wings of Lumoth's flare at whoever it hits within 2 frames", () => {
    const { scene, outlines, runFrame } = fakeScene({ held: true }),
      a = ultimate("lumoth");
    playImpact(scene, a, 500, 400, colorOf("lumoth"), false);
    runFrame(FRAME);
    outlines.length = 0;
    runFrame(FRAME);
    expect(span(outlines.flat().map((p) => p.x))).toBeGreaterThan(
      a.explosion! * 1.3,
    );
  });

  it("close the floor over the tips of Coilemur's magnet", () => {
    const height = (sunk: number) => {
      const { graphics, outlines } = fakeScene();
      horseshoe(graphics(), { x: 0, y: 0 }, sunk, 0xffd02e);
      return outlines.length ? span(outlines.flat().map((p) => p.y)) : 0;
    };
    // All of it is under at 131.5.
    expect(height(131)).toBeLessThan(2);
    expect(height(100)).toBeGreaterThan(20);
  });

  it("bring each pull of the magnet in, not a whole ring at once", () => {
    const { scene, graphics } = fakeScene({ held: true }),
      fx = fxFor(scene),
      calls = noting(scene, "floorSolid"),
      z = zoneOf("coilemur"),
      ringAt = (ms: number) => {
        fx.time = ms;
        calls.length = 0;
        electromagnet(graphics(), z);
        // Its lines are 4 wide: the field's edge and loops are not.
        return Math.max(
          0,
          ...calls
            .filter((c) => c.name === "lineStyle" && c.args[0] === 4)
            .map((c) => c.args[2]),
        );
      },
      { tickDelay = 0 } = z.ability;
    ringAt(1000);
    for (let ms = FRAME; ms < tickDelay * 1000; ms += FRAME) ringAt(1000 + ms);
    expect(ringAt(1000 + tickDelay * 1000 + 2)).toBeLessThan(0.2);
    expect(ringAt(1000 + tickDelay * 1000 + 70)).toBeGreaterThan(0.4);
  });

  it("start Tidefin's wave as a clear ripple, not a pole on the floor", () => {
    const strongest = (high: number) => {
      const { scene, strengths } = fakeScene({ held: true });
      breakingWave(
        fxFor(scene),
        laneAt(300, 300, 0, 100),
        { front: 0, high, curl: 0, time: 0, seed: 1 },
        0x4fc3f7,
        1,
      );
      return Math.max(0, ...strengths);
    };
    expect(strongest(1.5)).toBeLessThan(0.15);
    expect(strongest(16)).toBe(1);
  });

  it("have Sunbara's ribbon at its ally soon after the first heal", () => {
    const { scene, outlines } = fakeScene({ held: true }),
      ends = { x: 200, y: 300, tx: 700, ty: 300 };
    holdSunlink(scene, "s", ends);
    // Three frames after its number shows, at the latest.
    fxFor(scene).time += 85;
    outlines.length = 0;
    holdSunlink(scene, "s", ends);
    expect(Math.max(...outlines.flat().map((p) => p.x))).toBeGreaterThan(680);
  });

  it("have Halcyra's lance at its target in the frame it hits", () => {
    const { scene, outlines, triangles, runFrame } = fakeScene({ held: true });
    playBeam(
      ...([scene, ultimate("halcyra"), 200, 300, 700, 300] as const),
      ...([0xff9d4a, false] as const),
    );
    runFrame(1);
    const xs = [
      ...outlines.flat().map((p) => p.x),
      ...triangles.flatMap(([ax, , bx, , cx]) => [ax, bx, cx]),
    ];
    expect(Math.max(...xs)).toBeGreaterThan(680);
  });

  it("sink the walls of Mystowl's maze round whoever walks through", () => {
    const walls = (foot?: Pt) => {
      const { scene, graphics, outlines } = fakeScene({ held: true }),
        fx = fxFor(scene),
        z = zoneOf("mystowl");
      fx.setFighters(new Map(foot ? [["foe", foot]] : []));
      for (const at of [0, 400, 800]) {
        fx.time = 1000 + at;
        outlines.length = 0;
        mindMaze(graphics(), z, 0.8);
      }
      return outlines.reduce((sum, o) => sum + span(o.map((p) => p.y)), 0);
    };
    // On its outer ring, at the near side.
    const through = { x: 500, y: 400 + ultimate("mystowl").radius * 0.6 };
    expect(walls(through)).toBeLessThan(walls() - 10);
    expect(walls({ x: 900, y: 900 })).toBe(walls());
  });

  it("have Mossloth's vines nearly up as they strike", () => {
    const { graphics, outlines } = fakeScene({ held: true }),
      z = zoneOf("mossloth"),
      stands = (progress: number) => {
        outlines.length = 0;
        garden(graphics(), z, progress, 4000);
        return outlines.reduce((sum, o) => sum + span(o.map((p) => p.y)), 0);
      };
    stands(0.5);
    // Just out of the ground, then two thirds of the way up.
    const peeking = stands(0.9);
    expect(stands(0.9999)).toBeGreaterThan(peeking * 1.3);
  });

  it("turn Duskveil's hood round by the front, not in one frame", () => {
    const hood = (face: number) => {
        const { graphics, outlines } = fakeScene();
        wraithFigure(
          graphics(),
          {
            ...{ x: 0, y: 0, long: 90, drag: { x: 0, y: 0 } },
            ...{ face, bow: 0, time: 0 },
          },
          [
            { x: 0, y: 40 },
            { x: 0, y: 40 },
          ],
          1,
          1,
        );
        return outlines;
      },
      steps = [0.3, 0.2, 0.1, 0.02, -0.02, -0.1, -0.2, -0.3].map(hood);
    for (let i = 1; i < steps.length; i++) {
      const [a, b] = [steps[i - 1], steps[i]];
      expect(b.length).toBe(a.length);
      b.forEach((o, n) =>
        o.forEach((p, j) =>
          expect(
            Math.hypot(p.x - a[n][j].x, p.y - a[n][j].y),
            `shape ${n}, step ${i}`,
          ).toBeLessThan(8),
        ),
      );
    }
  });

  it("grow Shadopus' arms out of the tips that felt about", () => {
    const { scene, graphics, outlines, runFrame } = fakeScene({ held: true }),
      a = ultimate("shadopus"),
      tops = () =>
        outlines
          .splice(0)
          .filter((o) => o.length > 12)
          .map(middle);
    KRAKEN_GRASP.windup(
      ...([graphics(), a, 300, 300, 0, 500, 300] as const),
      ...([0x8a5cff, 1, 0] as const),
    );
    const felt = tops();
    playCast(scene, a, 300, 300, 0, 0x8a5cff, false);
    outlines.length = 0;
    runFrame(1);
    expect(furthest(tops(), felt)).toBeLessThan(12);
  });

  it("whip the arm that held somebody over, from where it was", () => {
    const { scene, outlines, runFrame } = fakeScene({ held: true }),
      fx = fxFor(scene),
      h = {
        ...{ id: "h", from: { x: 300, y: 300 }, to: { x: 480, y: 320 } },
        color: 0x8a5cff,
      },
      body = () =>
        outlines
          .splice(0)
          .filter((o) => o.length > 12)
          .map(middle);
    krakenHold(scene, h);
    fx.time += 400;
    outlines.length = 0;
    krakenHold(scene, h);
    const held = body();
    drawLetGo(scene);
    fx.time += 60;
    outlines.length = 0;
    runFrame(1);
    expect(furthest(held, body())).toBeLessThan(15);
  });

  it("keep Voltkit's cloud over a strike until its bolt is out", () => {
    const { scene, graphics, runFrame } = fakeScene({ held: true }),
      fx = fxFor(scene),
      bolt = (id: number, x: number, k: number) =>
        THUNDERSTORM.zone(graphics(), zoneOf("voltkit", { id, x }), k),
      cloudAt = () => {
        vi.mocked(thundercloud).mockClear();
        runFrame(FRAME);
        return vi.mocked(thundercloud).mock.calls[0][1];
      };
    bolt(1, 500, 0.2);
    cloudAt();
    fx.time += 400;
    bolt(1, 500, 1);
    expect(cloudAt()).toBeCloseTo(500, 0);
    // The next mark is told at once, and the bolt shows for 0.3 s.
    for (let ms = 0; ms < 280; ms += 20) {
      fx.time += 20;
      bolt(2, 700, 0);
      expect(cloudAt(), `${ms} ms after`).toBeCloseTo(500, 0);
    }
    for (let ms = 0; ms < 400; ms += 20) {
      fx.time += 20;
      bolt(2, 700, 0.1);
      cloudAt();
    }
    expect(cloudAt()).toBeGreaterThan(690);
  });
});
