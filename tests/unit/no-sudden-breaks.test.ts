import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CHARACTERS,
  ULT_SLOT,
  cycloneBlades,
  type CharacterId,
} from "@arena/shared";
import { fighterDepth } from "../../apps/client/src/battle/scene-draw";
import * as soil from "../../apps/client/src/fx-bits/soil";
import { fxFor } from "../../apps/client/src/fx-engine";
import {
  drawZone,
  playBeam,
  playImpact,
} from "../../apps/client/src/skill-effects";
import * as waves from "../../apps/client/src/ultimate-fx/breaking-wave";
import {
  BEDDED,
  electromagnet,
  scrap,
} from "../../apps/client/src/ultimate-fx/electromagnet";
import * as pictures from "../../apps/client/src/ultimate-fx/garden-pictures";
import { drawLetGo } from "../../apps/client/src/ultimate-fx/held";
import * as coiled from "../../apps/client/src/ultimate-fx/kraken-coils";
import { krakenHold } from "../../apps/client/src/ultimate-fx/kraken-grasp";
import { landslideBreaks } from "../../apps/client/src/ultimate-fx/landslide";
import { drawLeafStorm } from "../../apps/client/src/ultimate-fx/leaf-storm";
import * as moths from "../../apps/client/src/ultimate-fx/moth-wings";
import { drawMountain } from "../../apps/client/src/ultimate-fx/mountain-wake";
import { gardenSnap } from "../../apps/client/src/ultimate-fx/overgrowth";
import {
  lanceWindup,
  thrown,
} from "../../apps/client/src/ultimate-fx/skyline-lance";
import { fakeScene } from "./ultimate-scene";

vi.mock("../../apps/client/src/fx-bits/soil", { spy: true });
vi.mock("../../apps/client/src/ultimate-fx/breaking-wave", { spy: true });
vi.mock("../../apps/client/src/ultimate-fx/garden-pictures", { spy: true });
vi.mock("../../apps/client/src/ultimate-fx/kraken-coils", { spy: true });
vi.mock("../../apps/client/src/ultimate-fx/moth-wings", { spy: true });

/*
 * Found by fresh eyes on the films of 26 Dec, frame by frame: as an ultimate
 * lands, breaks and goes, nothing of it is lost behind itself, stands on
 * nothing, or is somewhere else in the next frame.
 */
type Pt = { x: number; y: number };
const FRAME = 1000 / 60;
const ultimate = (id: CharacterId) => CHARACTERS[id].skills[ULT_SLOT]!;
const colorOf = (id: CharacterId) => CHARACTERS[id].color;
const zoneOf = (id: CharacterId, more = {}): any => ({
  ...{ id: 7, owner: "me", x: 500, y: 400, radius: ultimate(id).radius },
  ...{ born: 0, until: ultimate(id).duration, nextTick: 0 },
  ...{ ability: ultimate(id), color: colorOf(id), ...more },
});
const span = (values: number[]) => Math.max(...values) - Math.min(...values);
const middle = (o: Pt[]): Pt => ({
  x: o.reduce((sum, p) => sum + p.x, 0) / o.length,
  y: o.reduce((sum, p) => sum + p.y, 0) / o.length,
});
const apart = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

afterEach(() => vi.clearAllMocks());

describe("as an ultimate lands, breaks and goes", () => {
  const giant = { id: "t", x: 400, middle: 400, feetY: 432, size: 1 },
    up = { standing: true, stood: 1, walking: false, alpha: 1 };

  it("keep Terradon before its ridge as it walks past a stone block", () => {
    const { scene } = fakeScene({ held: true }),
      fx = fxFor(scene),
      stood: number[] = [],
      stand = fx.stand.bind(fx);
    fx.stand = (y) => (stood.push(fx.standDepth(y)), stand(y));
    // A block's front edge between its middle and a giant's lower feet.
    for (let edge = 380; edge < 440; edge += 4) {
      if (edge === giant.middle) continue;
      fx.setOccluders([edge], fighterDepth);
      stood.length = 0;
      drawMountain(scene, { ...giant, ...up, age: 3 });
      expect(Math.min(...stood), `edge at ${edge}`).toBeLessThan(
        fighterDepth(giant.middle),
      );
    }
  });

  it("push Terradon's peak up, frame by frame", () => {
    const { scene, outlines } = fakeScene({ held: true }),
      fx = fxFor(scene),
      began = fx.time,
      high = (frame: number) => {
        outlines.length = 0;
        fx.time = began + frame * FRAME;
        // The server's word comes every second frame.
        const age = Math.floor(frame / 2) / 30;
        drawMountain(scene, { ...giant, ...up, age });
        return (
          giant.feetY -
          Math.min(giant.feetY, ...outlines.flat().map((p) => p.y))
        );
      },
      seen = Array.from({ length: 40 }, (_, i) => high(i)),
      whole = seen.at(-1)!;
    expect(whole).toBeGreaterThan(100);
    for (let i = 1; i < seen.length; i++)
      expect(seen[i]! - seen[i - 1]!, `frame ${i}`).toBeLessThan(whole * 0.2);
  });

  it("fade Tidefin's second wave in, not stand it there in one frame", () => {
    const { scene, graphics } = fakeScene({ held: true }),
      wave = vi.mocked(waves.breakingWave),
      strength = (t: number) => {
        wave.mockClear();
        drawZone(graphics(), zoneOf("tidefin"), t, 1000, false);
        fxFor(scene).time += FRAME;
        return wave.mock.calls.at(-1)?.[4] ?? 0;
      };
    // No swell was drawn: it comes up out of the bare floor.
    const seen = Array.from({ length: 8 }, (_, i) => strength(0.02 + i * 0.01));
    expect(seen[0]).toBeLessThan(0.25);
    expect(seen.at(-1)).toBe(1);
    for (let i = 1; i < seen.length; i++)
      expect(seen[i]! - seen[i - 1]!).toBeLessThan(0.4);
  });

  it("thin the mark of Tidefin's lane out where it stops short", () => {
    const { scene, graphics } = fakeScene({ held: true }),
      fx = fxFor(scene),
      floor: any = fx.floorSolid,
      edges: { x: number; alpha: number }[] = [];
    let alpha = 1;
    const pen: any = new Proxy(floor, {
      get: (_t, key) =>
        key === "lineStyle"
          ? (_wide: number, _color: number, a: number) => ((alpha = a), pen)
          : key === "lineBetween"
            ? (_x: number, _y: number, x: number) => (
                edges.push({ x, alpha }),
                pen
              )
            : (...args: unknown[]) => (floor[key](...args), pen),
    });
    Object.defineProperty(fx, "floorSolid", { get: () => pen });
    drawZone(graphics(), zoneOf("tidefin"), 0.2, 1000, false);
    fx.time += 200;
    edges.length = 0;
    drawZone(graphics(), zoneOf("tidefin"), 0.2, 1000, false);
    const furthest = Math.max(...edges.map((e) => e.x)),
      last = edges.filter((e) => e.x === furthest).map((e) => e.alpha);
    expect(furthest).toBeGreaterThan(700);
    expect(Math.max(...edges.map((e) => e.alpha))).toBeGreaterThan(0.8);
    expect(Math.max(...last)).toBeLessThan(0.25);
  });

  it("raise Mossloth's hedge over some frames, not half of it in one", () => {
    const { graphics } = fakeScene({ held: true }),
      a = ultimate("mossloth"),
      hedge = vi.mocked(pictures.putHedge),
      high = (frame: number) => {
        hedge.mockClear();
        drawZone(
          graphics(),
          zoneOf("mossloth"),
          frame / 60 / a.duration,
          1000,
          false,
        );
        return hedge.mock.calls[0]?.[5] ?? 0;
      },
      seen = Array.from({ length: 40 }, (_, i) => high(i));
    expect(seen.at(-1)).toBe(1);
    for (let i = 1; i < seen.length; i++)
      expect(seen[i]! - seen[i - 1]!, `frame ${i}`).toBeLessThan(0.35);
  });

  it("tear Lumoth's lantern only once it is going", () => {
    const { scene, graphics, circles, runFrame } = fakeScene({ held: true }),
      fx = fxFor(scene),
      torn: number[] = [];
    drawZone(graphics(), zoneOf("lumoth"), 0.95, 5000, false);
    const solid = fx.solid;
    Object.defineProperty(fx, "solid", {
      get: () =>
        new Proxy(solid, {
          get: (g: any, key) => (key === "lineStyle" ? noting(g) : g[key]),
        }),
    });
    const noting =
      (g: any) =>
      (...[wide, color, alpha]: number[]) => {
        // The outline of a scrap of its paper.
        if (wide === 2.6) torn.push(alpha!);
        return g.lineStyle(wide, color, alpha);
      };
    playImpact(scene, ultimate("lumoth"), 500, 400, colorOf("lumoth"), false);
    runFrame(50);
    expect(Math.max(0, ...torn)).toBeLessThan(0.05);
    // It goes under its own light, never see-through; nobody else is hidden.
    circles.length = 0;
    runFrame(30);
    const light = Math.max(...circles.map(([, , wide]) => wide!));
    expect(light).toBeGreaterThan(50);
    expect(light).toBeLessThanOrEqual(60);
    runFrame(120);
    expect(Math.max(...torn)).toBeGreaterThan(0.5);
  });

  it("fade the wings of Lumoth's lantern, which no light covers", () => {
    const { scene, graphics, runFrame } = fakeScene({ held: true }),
      wings = vi.mocked(moths.mothWings);
    drawZone(graphics(), zoneOf("lumoth"), 0.95, 5000, false);
    playImpact(scene, ultimate("lumoth"), 500, 400, colorOf("lumoth"), false);
    let last = 1;
    for (let frame = 1; frame < 15; frame++) {
      wings.mockClear();
      runFrame(FRAME);
      // The lantern's are over the floor, and no small moth's.
      const hung =
        wings.mock.calls.find(([, , y, wide]) => y < 380 && wide > 40)?.[6] ??
        0;
      expect(last - hung, `frame ${frame}`).toBeLessThan(0.25);
      last = hung;
    }
    expect(last).toBe(0);
  });

  it("put Halcyra's lance in whoever stopped it, not short of them", () => {
    const { scene, outlines, runFrame } = fakeScene({ held: true });
    // The server stops it as its edge touches theirs.
    fxFor(scene).setFighters(
      new Map([["foe", { x: 748, y: 304 }]]) as Parameters<
        ReturnType<typeof fxFor>["setFighters"]
      >[0],
    );
    playBeam(
      ...([scene, ultimate("halcyra"), 200, 300, 700, 300] as const),
      ...([0xff9d4a, false] as const),
    );
    runFrame(1);
    runFrame(FRAME / 4);
    expect(
      Math.max(...outlines.flat().map((p) => p.x)),
      "its point",
    ).toBeGreaterThan(735);
  });

  it("drop the point of Halcyra's lance to the floor over a few frames", () => {
    const at = (t: number) =>
        thrown({ x: 0, y: 0 }, { x: 500, y: 40 }, 0, t, false).tip.y,
      all = at(0.4) - at(0);
    for (let t = 0; t < 0.15; t += FRAME / 1000)
      expect(at(t + FRAME / 1000) - at(t), `${t} s`).toBeLessThan(all * 0.4);
  });

  it("draw the two ends of Halcyra's shaft out to points", () => {
    const { graphics, outlines } = fakeScene({ held: true });
    lanceWindup(
      ...([graphics(), ultimate("halcyra"), 400, 300, 0] as const),
      ...([0, 0, 0x4a90d9, 0.3, 0] as const),
    );
    // Straight along the way it will fly, about its line: ink, wood and light.
    const shaft = outlines.filter(
      (o) =>
        Math.abs(middle(o).y - 286) < 2 &&
        span(o.map((p) => p.y)) < 10 &&
        span(o.map((p) => p.x)) > 30,
    );
    expect(shaft.length).toBe(3);
    for (const o of shaft)
      for (const end of [Math.min, Math.max]) {
        const x = end(...o.map((p) => p.x)),
          there = o.filter((p) => Math.abs(p.x - x) < 3).map((p) => p.y);
        expect(span(there)).toBeLessThan(1);
      }
  });

  it("sink the crest of Wombolder's slide solid, never see-through", () => {
    const { scene } = fakeScene(),
      a = ultimate("wombolder"),
      heap = vi.mocked(soil.heap),
      crest = (k: number) => {
        heap.mockClear();
        landslideBreaks(scene, a, 500, 400, 0, (_ms, draw) => draw(k));
        return heap.mock.calls.map(([, , wide, high, , , alpha]) => ({
          ...{ wide, high, alpha },
        }));
      };
    const whole = crest(0.5),
      sinks = crest(0.75);
    for (const [i, h] of sinks.entries()) {
      expect(h.alpha).toBe(1);
      expect(h.high).toBeLessThan(whole[i]!.high * 0.5);
      expect(h.wide).toBeLessThan(whole[i]!.wide);
    }
    // And no wide flat ones are left to go in one frame.
    const drawn = Array.from({ length: 60 }, (_, i) =>
      crest(0.6 + i / 200).filter((h) => h.high >= 1.5),
    ).filter((all) => all.length > 0);
    for (const h of drawn.at(-1)!) expect(h.wide).toBeLessThan(18);
    // Nor do they start as wide flat ones.
    for (const h of crest(0)) expect(h.wide).toBeLessThan(10);
  });

  it("roll Wombolder's stones out small, not heaped in one black lump", () => {
    const { scene, outlines } = fakeScene();
    landslideBreaks(scene, ultimate("wombolder"), 500, 400, 0, (_ms, draw) =>
      draw(0),
    );
    const stones = outlines.filter((o) => o.length === 8);
    for (const o of stones) expect(span(o.map((p) => p.x))).toBeLessThan(10);
  });

  describe("Pangrove's storm bursts", () => {
    const bursts = () => {
      const made = fakeScene({ held: true }),
        a = ultimate("pangrove"),
        blades = cycloneBlades(
          { x: 500, y: 400, cyclone: { at: 0 } },
          a,
          a.duration,
        );
      drawLeafStorm(made.scene, "me", 500, 400, blades, a, 0.001, false);
      // Leaves in the order they are laid over one another.
      const leaves = () =>
          made.outlines
            .splice(0)
            .filter((o) => o.length > 3 && span(o.map((p) => p.x)) < 70)
            .map(middle),
        storm = leaves();
      playImpact(made.scene, a, 500, 400, colorOf("pangrove"), false);
      made.outlines.length = 0;
      return { ...made, leaves, storm };
    };

    it("with every leaf over the one it lay over", () => {
      const { runFrame, leaves, storm } = bursts();
      runFrame(1);
      const now = leaves();
      for (const [i, p] of now.slice(0, 45).entries())
        expect(apart(p, storm[i]!), `leaf ${i}`).toBeLessThan(8);
    });

    it("and leaves no bare rib standing", () => {
      const { scene, runFrame } = bursts(),
        fx = fxFor(scene),
        stand = fx.stand.bind(fx),
        ribs: Pt[][] = [];
      fx.stand = (y) => {
        const g: any = stand(y),
          pen: any = new Proxy(g, {
            get: (_t, key) =>
              key === "strokePoints"
                ? (o: Pt[], close: boolean) => {
                    if (o.length === 4 && close === false) ribs.push(o);
                    return pen;
                  }
                : (...args: unknown[]) => (g[key](...args), pen),
          });
        return pen;
      };
      runFrame(30);
      expect(ribs.length).toBeGreaterThan(0);
      ribs.length = 0;
      runFrame(20);
      expect(ribs).toEqual([]);
    });
  });

  it("have Mossloth's vines down on whoever they hurt within 3 frames", () => {
    const { scene, triangles } = fakeScene({ held: true }),
      a = ultimate("mossloth"),
      /** Where their thorns are `t` seconds after they strike. */
      thorns = (t: number) => {
        triangles.length = 0;
        gardenSnap(scene, a, 500, 400, colorOf("mossloth"), (ms, draw) =>
          draw((t * 1000) / ms),
        );
        return triangles.map(([x, y]): Pt => ({ x: x!, y: y! }));
      },
      down = thorns(0.3),
      /** How far the furthest of them still has to go. */
      off = (t: number) =>
        Math.max(...thorns(t).map((p, i) => apart(p, down[i]!)));
    expect(down.length).toBeGreaterThan(50);
    expect(off(3 / 60)).toBeLessThan(5);
  });

  it("let Coilemur's scrap fall from where it stuck, its arc fading", () => {
    const { scene, graphics, outlines } = fakeScene({ held: true }),
      fx = fxFor(scene),
      z = zoneOf("coilemur"),
      bolt = vi.spyOn(fx, "bolt"),
      scrap = () =>
        outlines
          .splice(0)
          .filter((o) => o.length === 6 || o.length === 16)
          .map(middle);
    // It keeps its own clock: held until late in its time.
    electromagnet(graphics(), z);
    fx.time += 1500;
    outlines.length = 0;
    electromagnet(graphics(), z);
    const stuck = scrap();
    bolt.mockClear();
    fx.time += 1;
    drawLetGo(scene);
    const free = scrap();
    expect(BEDDED).toBeGreaterThan(5);
    expect(free.length).toBeGreaterThan(4);
    for (const p of free)
      expect(Math.min(...stuck.map((q) => apart(p, q)))).toBeLessThan(3);
    expect(bolt).toHaveBeenCalled();
  });

  it("shrink Coilemur's scrap to nothing, not to black dots", () => {
    const { graphics, outlines } = fakeScene(),
      wide = (size: number) => {
        outlines.length = 0;
        scrap(graphics(), { x: 500, y: 400 }, 0, size, 0);
        return Math.max(0, ...outlines.map((o) => span(o.map((p) => p.x))));
      };
    expect(wide(8)).toBeGreaterThan(18);
    expect(wide(1)).toBeLessThan(3);
    expect(wide(0)).toBe(0);
  });

  it("shake Mystowl's thoughts loose all over, not out of one white ball", () => {
    const { scene, graphics } = fakeScene({ held: true }),
      burst = vi.spyOn(fxFor(scene), "burst"),
      z = zoneOf("mystowl");
    drawZone(graphics(), z, 0.9, 1000, false);
    const motes = burst.mock.calls
      .map(([b]) => b)
      .filter((b) => b.kind === "mote");
    expect(motes.reduce((sum, b) => sum + b.count, 0)).toBe(14);
    for (const [i, a] of motes.entries()) {
      expect(a.count).toBe(1);
      for (const b of motes.slice(i + 1))
        expect(apart(a, b)).toBeGreaterThan(12);
    }
  });

  it("spring Shadopus' coils open as their catch is thrown", () => {
    const { scene, runFrame } = fakeScene({ held: true }),
      fx = fxFor(scene),
      coils = vi.mocked(coiled.coils),
      h = {
        ...{ id: "h", from: { x: 300, y: 300 }, to: { x: 480, y: 320 } },
        color: 0x8a5cff,
      };
    krakenHold(scene, h);
    fx.time += 400;
    krakenHold(scene, h);
    fx.time += 60;
    runFrame(1);
    coils.mockClear();
    runFrame(FRAME);
    expect(coils.mock.calls.length).toBeGreaterThan(0);
    for (const [, , , grip] of coils.mock.calls)
      expect(grip).toBeLessThan(0.75);
  });
});
