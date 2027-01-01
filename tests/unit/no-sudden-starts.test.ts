import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, ULT_SLOT, type CharacterId } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import {
  runOn,
  CRYSTAL_CAGE,
} from "../../apps/client/src/ultimate-fx/crystal-cage";
import * as crystals from "../../apps/client/src/ultimate-fx/crystal";
import { drawLetGo } from "../../apps/client/src/ultimate-fx/held";
import { holdSunlink } from "../../apps/client/src/ultimate-fx/sunlink";
import * as lightning from "../../apps/client/src/ultimate-fx/lightning";
import * as solids from "../../apps/client/src/ultimate-fx/solids";
import * as shapes from "../../apps/client/src/ultimate-fx/storm-shapes";
import * as clouds from "../../apps/client/src/ultimate-fx/thundercloud";
import { THUNDERSTORM } from "../../apps/client/src/ultimate-fx/thunderstorm";
import { whiteout } from "../../apps/client/src/ultimate-fx/whiteout";
import {
  BEFORE,
  WRAITH_HUNT,
} from "../../apps/client/src/ultimate-fx/wraith-hunt";
import * as scythes from "../../apps/client/src/ultimate-fx/wraith-scythe";
import { fakeScene } from "./ultimate-scene";

vi.mock("../../apps/client/src/ultimate-fx/crystal", { spy: true });
vi.mock("../../apps/client/src/ultimate-fx/lightning", { spy: true });
vi.mock("../../apps/client/src/ultimate-fx/solids", { spy: true });
vi.mock("../../apps/client/src/ultimate-fx/storm-shapes", { spy: true });
vi.mock("../../apps/client/src/ultimate-fx/thundercloud", { spy: true });
vi.mock("../../apps/client/src/ultimate-fx/wraith-scythe", { spy: true });

/*
 * Found on the films of 26 Dec, frame by frame: what an ultimate draws begins
 * from nothing where it grows, and what it ends with is not cut off.
 */
type Pt = { x: number; y: number };
const FRAME = 16;
const zoneOf = (id: CharacterId, more = {}) => {
  const ability = CHARACTERS[id].skills[ULT_SLOT];
  return {
    ...{ id: 7, owner: "me", x: 500, y: 400, radius: ability.radius },
    ...{ born: 0, until: ability.duration, nextTick: 0, ability },
    ...{ color: CHARACTERS[id].color, ...more },
  };
};
const apart = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

describe("an ultimate's parts, as they begin and end", () => {
  it("run Glacelle's frost out from the middle, from nothing", () => {
    const { scene, graphics } = fakeScene({ held: true }),
      z = zoneOf("glacelle"),
      { tickDelay = 0.3, duration } = z.ability;
    whiteout(graphics(), z, 0);
    // The frame after its first gust.
    fxFor(scene).time += tickDelay * 1000 + 2;
    vi.mocked(solids.leaf).mockClear();
    whiteout(graphics(), z, (tickDelay + 0.002) / duration);
    // Out of its very middle, all of them: no hole where they meet.
    const needles = vi
      .mocked(solids.leaf)
      .mock.calls.filter(([, a]) => apart(a, z) < 0.01)
      .map(([, a, b]) => apart(a, b));
    // A snowflake has six arms.
    expect(needles.length).toBe(6);
    expect(Math.max(...needles)).toBeLessThan(12);
  });

  it("blow Glacelle's snow over the storm's own ground only", () => {
    const { scene, graphics } = fakeScene({ held: true }),
      z = zoneOf("glacelle");
    let shown = 0;
    for (let i = 0; i < 60; i++) {
      fxFor(scene).time += FRAME;
      vi.mocked(solids.leaf).mockClear();
      whiteout(graphics(), z, (i * FRAME) / 1000 / z.ability.duration);
      // The long flakes: each tail 5 or 6 over its tip, and a point.
      for (const [, tail, tip, , , alpha, stem] of vi.mocked(solids.leaf).mock
        .calls) {
        const falls = Math.round((tip.y - tail.y) * 100) / 100;
        if ((falls !== 5 && falls !== 6) || alpha <= 0.02) continue;
        shown++;
        expect(stem).toBe(0);
        const off = Math.hypot(tail.x - z.x, tail.y - z.y) / z.radius;
        expect(off).toBeLessThan(1.05);
      }
    }
    expect(shown).toBeGreaterThan(100);
  });

  it("melt Glacelle's snow and ice down solid, and fade only the last", () => {
    const { scene, graphics } = fakeScene({ held: true }),
      z = zoneOf("glacelle"),
      fx = fxFor(scene),
      // How solid its drifts and its flowers are, `s` seconds into melting.
      solid = (s: number) => {
        vi.mocked(shapes.drift).mockClear();
        vi.mocked(shapes.iceFlower).mockClear();
        fx.time = 5000 + s * 1000;
        drawLetGo(scene);
        return [
          vi.mocked(shapes.drift).mock.calls.map((c) => c[4]),
          vi.mocked(shapes.iceFlower).mock.calls.map((c) => c[5]!),
        ];
      };
    fx.time = 2400;
    whiteout(graphics(), z, 0);
    fx.time = 5000;
    whiteout(graphics(), z, 0.99);
    for (const drawn of solid(0.45)) {
      expect(drawn.length).toBeGreaterThan(5);
      expect(Math.min(...drawn)).toBe(1);
    }
    for (const drawn of solid(0.7)) {
      expect(drawn.length).toBeGreaterThan(5);
      expect(Math.max(...drawn)).toBeLessThan(0.5);
    }
  });

  it("stand Voltkit's feelers on the floor, and end them in a point", () => {
    const foot = { x: 40, y: 200 },
      tip = { x: 60, y: 90 },
      line = lightning.feeler(foot, tip, 3);
    expect(line[0].a).toEqual(foot);
    expect(line.at(-1)!.b).toEqual(tip);
    expect(line[0].wide).toBeGreaterThan(0.85);
    expect(line.at(-1)!.wide).toBeLessThan(0.25);
    // Neither end is cut off square.
    expect([line[0].point, line.at(-1)!.point]).toEqual(["a", "b"]);
  });

  it("run a piece of lightning out to its point", () => {
    const { graphics, outlines, lines } = fakeScene({ held: true }),
      a = { x: 0, y: 0 },
      b = { x: 0, y: 50 },
      piece = { a, b, wide: 1, far: 1, point: "b" as const };
    lightning.strokePieces(graphics(), [piece], 10, 0, 1);
    expect(lines).toEqual([]);
    const [one, tip, other] = outlines[0];
    expect(tip).toEqual(b);
    expect(apart(one, other)).toBeCloseTo(10);
    expect((one.y + other.y) / 2).toBeCloseTo(0);
  });

  it("bring Voltkit's bolt down in the heart of its burn", () => {
    const { graphics } = fakeScene({ held: true }),
      z = zoneOf("voltkit", { radius: 90 });
    vi.mocked(lightning.forkedBolt).mockClear();
    THUNDERSTORM.zone(graphics(), z, 1);
    const { calls, results } = vi.mocked(lightning.forkedBolt).mock;
    expect(calls[0][1]).toEqual({ x: z.x, y: z.y });
    const bolt = results[0].value as lightning.Piece[];
    expect(bolt.find((p) => apart(p.b, z) < 0.01)?.point).toBe("b");
  });

  it("stand all of Voltkit's feelers behind whoever is there", () => {
    const { scene, graphics } = fakeScene({ held: true }),
      z = zoneOf("voltkit", { radius: 90 }),
      fx = fxFor(scene),
      stand = vi.spyOn(fx, "stand"),
      // A crowd wherever a feeler could climb, further off than their feet.
      crowd = Array.from({ length: 30 }, (_, i) => [
        `foe${i}`,
        { x: z.x - 120 + (i % 10) * 26, y: z.y - 100 + 40 * (i % 3) },
      ]) as [string, Pt][];
    fx.setFighters(new Map(crowd) as never);
    vi.mocked(lightning.feeler).mockClear();
    THUNDERSTORM.zone(graphics(), z, 0.19);
    const feet = vi.mocked(lightning.feeler).mock.calls.map(([foot]) => foot.y),
      rows = stand.mock.calls.slice(-5).map(([y]) => y!);
    expect(feet.length).toBe(5);
    rows.forEach((row, i) => expect(row).toBeLessThan(feet[i] - 30));
  });

  it("set Voltkit's cloud off gently, not at its full speed", () => {
    const { scene, graphics, runFrame } = fakeScene({ held: true }),
      far = zoneOf("voltkit", { radius: 90, x: 900 }),
      seen = vi.mocked(clouds.thundercloud),
      at = () => seen.mock.calls.at(-1)![1];
    fxFor(scene).time = 1000;
    THUNDERSTORM.zone(graphics(), zoneOf("voltkit", { radius: 0 }), 0.1);
    const xs: number[] = [];
    for (let i = 0; i < 60; i++) {
      fxFor(scene).time += FRAME;
      THUNDERSTORM.zone(graphics(), { ...far, id: 8 }, 0.01);
      runFrame(FRAME);
      xs.push(at());
    }
    const steps = xs.slice(1).map((x, i) => x - xs[i]),
      first = steps.findIndex((d) => d > 0.01);
    // 400 to go: at full speed at once its first step would be over 70.
    expect(first).toBeGreaterThan(0);
    expect(steps[first]).toBeLessThan(10);
    expect(xs.at(-1)).toBeGreaterThan(890);
  });

  it("keep Voltkit's mark for a moment under the bolt that hits it", () => {
    const { scene, graphics, outlines, runFrame } = fakeScene({ held: true }),
      z = zoneOf("voltkit", { radius: 90 }),
      // The four prongs that close on the mark have four corners each.
      prongs = () => outlines.splice(0).filter((o) => o.length === 4).length;
    fxFor(scene).time = 1000;
    THUNDERSTORM.zone(graphics(), z, 0.2);
    const warned = prongs();
    expect(warned).toBeGreaterThanOrEqual(4);
    THUNDERSTORM.zone(graphics(), z, 1);
    outlines.length = 0;
    runFrame(FRAME);
    expect(prongs()).toBeGreaterThanOrEqual(4);
  });

  it("thin Voltkit's bolt out whole: solid, with round joints, to nothing", () => {
    const { scene, graphics, runFrame } = fakeScene({ held: true }),
      drawn = vi.mocked(lightning.strokePieces);
    fxFor(scene).time = 1000;
    THUNDERSTORM.zone(graphics(), zoneOf("voltkit", { radius: 90 }), 1);
    const wide: number[] = [];
    for (let i = 0; i < 24; i++) {
      drawn.mockClear();
      runFrame(FRAME);
      // Its ink comes first; a feeler has fewer pieces, the burn lies elsewhere.
      const ink = drawn.mock.calls.find(
        ([, all]) => all.length >= 8 && all[0].a.y < 300 && all[0].a.x > 300,
      );
      if (!ink) break;
      // Only a hairline of it, which would break up into dots, fades.
      if (ink[2] > 5) expect(ink[4]).toBe(1);
      wide.push(ink[2]);
    }
    expect(wide[0]).toBeGreaterThan(20);
    expect(wide.length * FRAME).toBeGreaterThan(200);
    // Little is left of it as it goes, and it only ever thins.
    expect(wide.at(-1)).toBeLessThan(4);
    wide.slice(1).forEach((w, i) => expect(w).toBeLessThanOrEqual(wide[i]));
  });

  it("shrink Voltkit's billows as whole round puffs while the cloud thins", () => {
    const drawn = (apart: number) => {
      const { graphics, ellipses } = fakeScene({ held: true });
      clouds.thundercloud(graphics(), 0, 0, {
        ...{ wide: 100, heap: 1, charge: 0, apart, alpha: 1, time: 0 },
      });
      return ellipses.map(([, , w, h]: number[]) => ({ w, h }));
    };
    const widest = [0, 0.3, 0.5, 0.65].map((apart) => {
      const puffs = drawn(apart);
      // Flat bits floating about are not a cloud any more.
      for (const { w, h } of puffs) expect(h / w).toBeGreaterThan(0.85);
      return Math.max(...puffs.map((p) => p.w));
    });
    widest
      .slice(1)
      .forEach((w, i) => expect(w, `${i}`).toBeLessThanOrEqual(widest[i]));
    expect(widest.at(-1)).toBeLessThan(0.85 * widest[0]);
  });

  it("light Voltkit's cloud up on the side its bolt leaves", () => {
    /** Where its brightest puffs are, by how much red the fill has. */
    const bright = (root: number) => {
      let color = 0;
      const lit: { x: number; red: number }[] = [],
        g = {
          fillStyle: (c: number) => ((color = c), g),
          fillEllipse: (x: number) => (lit.push({ x, red: color >> 16 }), g),
          fillPoints: () => g,
        };
      clouds.thundercloud(g as any, 0, 0, {
        ...{ wide: 100, heap: 1, charge: 1, apart: 0, alpha: 1, time: 0 },
        root,
      });
      const best = Math.max(...lit.map((p) => p.red)),
        top = lit.filter((p) => p.red > best - 12);
      return top.reduce((sum, p) => sum + p.x, 0) / top.length;
    };
    expect(bright(-clouds.ROOT)).toBeLessThan(-15);
    expect(bright(clouds.ROOT)).toBeGreaterThan(15);
  });

  it("leave no billow of Voltkit's cloud behind as the rest have gone", () => {
    // How strong its strongest may still be, so far thinned out.
    for (const [apart, strongest] of [
      [0.6, 0.7],
      [0.7, 0.2],
      [0.8, 0.02],
    ]) {
      const { graphics, strengths } = fakeScene({ held: true });
      clouds.thundercloud(graphics(), 0, 0, {
        ...{ wide: 100, heap: 1, charge: 0, apart, alpha: 1, time: 0 },
      });
      expect(Math.max(0, ...strengths), `${apart}`).toBeLessThan(strongest);
    }
  });

  it("run a crack on from its first bend, not in one piece", () => {
    const line = [0, 10, 20, 30].map((x) => ({ x, y: 0 }));
    expect(runOn(line, 0.01).at(-1)!.x).toBeCloseTo(0.3);
    expect(runOn(line, 0.5).map((p) => p.x)).toEqual([0, 10, 15]);
    expect(runOn(line, 1)).toEqual(line);
  });

  it("bring the pieces of Auralynx's points in as the points go", () => {
    const { scene, graphics, runFrame } = fakeScene({ held: true }),
      shards = vi.mocked(crystals.crystalShard),
      strong = (ms: number) => {
        shards.mockClear();
        runFrame(ms);
        return Math.max(...shards.mock.calls.map((c) => c[6]));
      };
    CRYSTAL_CAGE.zone(graphics(), zoneOf("auralynx"), 0.98, 2000);
    fxFor(scene).time += 200;
    drawLetGo(scene);
    expect(strong(1)).toBeLessThan(0.2);
    expect(strong(100)).toBe(1);
  });

  it("keep Auralynx's glints on their points as the ring closes", () => {
    const { graphics, outlines } = fakeScene({ held: true }),
      z = zoneOf("auralynx"),
      // A glint has eight corners: its first and fifth over and under it.
      glints = (radius: number) => {
        outlines.length = 0;
        CRYSTAL_CAGE.zone(graphics(), { ...z, radius }, 0.4, 2000);
        return outlines
          .splice(0)
          .filter((o) => o.length === 8 && o[0].x === o[4].x)
          .map((o) => (o[0].x - z.x) / radius);
      },
      wide = glints(180),
      closed = glints(100);
    expect(wide.length).toBeGreaterThan(1);
    expect(closed.length).toBe(wide.length);
    // The same points of the ring, wherever it has closed to.
    wide.forEach((x, i) => expect(Math.abs(closed[i] - x)).toBeLessThan(0.1));
  });

  it("bring Duskveil's wraith out of the tear its call opened", () => {
    const { graphics, outlines } = fakeScene({ held: true }),
      z = zoneOf("duskveil"),
      g = graphics(),
      // The tear is the first thing drawn: how far left its ink goes.
      left = (draw: () => void) => {
        outlines.length = 0;
        draw();
        return Math.min(...outlines[0].map((p) => p.x));
      },
      called = left(() =>
        WRAITH_HUNT.windup(g, z.ability, 492, 397, 0, 0, 0, z.color, 1, 1000),
      );
    expect(left(() => WRAITH_HUNT.zone(g, z, 0.001, 1000))).toBeCloseTo(
      called,
      0,
    );
  });

  it("keep Sunbara's flower under a friend who is pushed as it goes", () => {
    const { scene, ellipses, circles } = fakeScene({ held: true }),
      fx = fxFor(scene),
      friend = { x: 700, y: 400 },
      middle = () => {
        const all = [...ellipses.splice(0), ...circles.splice(0)];
        return all.reduce((sum, [x]) => sum + x, 0) / all.length;
      };
    fx.setFighters(new Map([["ally", friend]]) as never);
    const ends = { x: 400, y: 400, tx: 700, ty: 400, ally: "ally" };
    holdSunlink(scene, "me", ends);
    fx.time += 400;
    holdSunlink(scene, "me", ends);
    middle();
    fx.time += FRAME;
    drawLetGo(scene);
    const before = middle();
    friend.x += 40;
    drawLetGo(scene);
    expect(middle() - before).toBeGreaterThan(20);
  });

  it("let no sun on Sunbara's ribbon go at its full size", () => {
    const { scene, circles } = fakeScene({ held: true }),
      fx = fxFor(scene),
      ends = { x: 400, y: 400, tx: 700, ty: 400 },
      // Each sun's face: the light on it comes next, about half as wide.
      suns = () =>
        circles
          .splice(0)
          .filter(
            ([, , wide], i, all) =>
              Math.abs((all[i + 1]?.[2] ?? 0) / wide - 0.5 / 0.92) < 0.001,
          ),
      frames: number[][][] = [];
    fx.time = 1000;
    for (let i = 0; i < 70; i++) {
      fx.time += FRAME;
      if (i < 40) holdSunlink(scene, "me", ends);
      else drawLetGo(scene);
      frames.push(suns());
    }
    expect(Math.max(...frames.flat().map((c) => c[2]))).toBeGreaterThan(9);
    frames.slice(1).forEach((now, i) => {
      // Small, or faded, or some of each.
      for (const [x, y, wide, , strong] of frames[i])
        if (!now.some((c) => apart({ x, y }, { x: c[0], y: c[1] }) < 14))
          expect(wide * strong, `at ${Math.round(x)}, frame ${i}`).toBeLessThan(
            4,
          );
    });
  });

  it("bring Duskveil's scythe in with a fade", () => {
    const { graphics } = fakeScene({ held: true }),
      z = zoneOf("duskveil"),
      strong = (t: number) => {
        vi.mocked(scythes.scythe).mockClear();
        WRAITH_HUNT.zone(graphics(), z, t / z.ability.duration, 1000);
        return vi.mocked(scythes.scythe).mock.calls[0][2];
      };
    expect(strong(0.005)).toBeLessThan(0.2);
    expect(strong(0.2)).toBe(1);
  });

  it("have Duskveil's blade before its prey as its touch hurts, not past", () => {
    // Down in front of the circle's middle, from either side.
    for (const side of [1, -1]) {
      const at = scythes.sweepAngle(side, scythes.sweepGone(BEFORE + 0.03));
      expect(Math.cos(at) * side).toBeLessThan(0);
    }
  });

  it("turn Duskveil's blade over quickly on its way back to rest", () => {
    const wraith = { x: 0, y: 0, long: 99, drag: { x: 0, y: 0 }, face: 1 },
      p = { ...wraith, bow: 0, time: 0 };
    for (const turn of [1, -1])
      for (const side of [1, -1]) {
        // 0.04 s after its sweep it lies flat again, not edge on.
        const blow = { t: scythes.SWEEP + 0.04, side, force: 1 },
          h = scythes.scytheHeld(p, turn, { x: 0, y: 130 }, 60, blow),
          pole = { x: h.head.x - h.foot.x, y: h.head.y - h.foot.y },
          wide =
            Math.abs(h.hook.x * pole.y - h.hook.y * pole.x) /
            Math.hypot(pole.x, pole.y);
        expect(wide, `turned ${turn}, from ${side}`).toBeGreaterThan(20);
      }
  });

  it("sink Duskveil's wraith behind the near lip of its tear", () => {
    const { scene, graphics, outlines, runFrame } = fakeScene({ held: true });
    WRAITH_HUNT.zone(graphics(), zoneOf("duskveil"), 0.9, 1000);
    fxFor(scene).time += 200;
    drawLetGo(scene);
    for (let i = 0; i < 12; i++) runFrame(FRAME);
    outlines.length = 0;
    runFrame(FRAME);
    // Over all of it, last: that lip, from one end of the tear to the other.
    const xs = outlines.at(-1)!.map((q) => q.x);
    expect(Math.min(...xs)).toBeCloseTo(500 - 43);
    expect(Math.max(...xs)).toBeCloseTo(500 + 43);
  });
});
