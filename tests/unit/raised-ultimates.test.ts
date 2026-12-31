import { describe, expect, it, onTestFinished } from "vitest";
import {
  CHARACTERS,
  OBSTACLES,
  ULT_SLOT,
  useObstacles,
  type Ability,
  type CharacterId,
  type Zone,
} from "@arena/shared";
import {
  drawWindup,
  drawZone,
  playCast,
  playImpact,
} from "../../apps/client/src/skill-effects";
import { fxFor } from "../../apps/client/src/fx-engine";
import { shotOn } from "../../apps/client/src/fx-kits";
import { HEDGE } from "../../apps/client/src/ultimate-fx/garden-pictures";
import {
  HEDGE_FROM,
  clumpSize,
  turfOut,
} from "../../apps/client/src/ultimate-fx/overgrowth";
import { inkOutline } from "../../apps/client/src/ultimate-fx/ink-pool";
import { pieceAt } from "../../apps/client/src/ultimate-fx/crystal-cage";
import { keepsDown } from "../../apps/client/src/ultimate-fx/kraken-grasp";
import { landslideRuns } from "../../apps/client/src/ultimate-fx/landslide";
import { drawLeafStorm } from "../../apps/client/src/ultimate-fx/leaf-storm";
import { drawnMemory } from "../../apps/client/src/ultimate-fx/drawn-memory";
import {
  bowing,
  noticeReap,
  tookSomebody,
  type Taking,
} from "../../apps/client/src/ultimate-fx/wraith-bow";
import { deep, fakeScene } from "./ultimate-scene";

const INKY = 0x7b5be0;
const ultimate = (id: CharacterId) => CHARACTERS[id].skills[ULT_SLOT];
/** Whether (x, y) is inside a closed outline. */
const holds = (outline: { x: number; y: number }[], x: number, y: number) =>
  outline.reduce((inside, p, i) => {
    const q = outline[(i || outline.length) - 1]!;
    return p.y > y !== q.y > y &&
      x < ((q.x - p.x) * (y - p.y)) / (q.y - p.y) + p.x
      ? !inside
      : inside;
  }, false);
/** A zone of `ability` as the server makes one, `radius` wide. */
const zoneOf = (ability: Ability, radius: number, life: number): Zone => ({
  id: 1,
  owner: "me",
  x: 500,
  y: 400,
  radius,
  born: 0,
  until: life,
  nextTick: 0,
  ability,
  color: 0x88aaff,
});

describe("the raised ultimates draw the true edge", () => {
  // The Kindled pillar is 25% wider: the zone says so, the ability may not.
  for (const [id, wide] of [
    ["voltkit", 120],
    ["cindrake", 90],
    ["cindrake", 112.5],
    ["auralynx", 180],
    ["auralynx", 60],
    ["duskveil", 50],
    ["pyranda", 115],
    // Under the rite that widens each blast.
    ["pyranda", 149.5],
  ] as const)
    for (const reduced of [false, true])
      it(`${id}, ${wide} wide${reduced ? ", less motion" : ""}`, () => {
        const ability = ultimate(id),
          { scene, graphics, widths } = fakeScene({ held: true }),
          z = zoneOf(ability, wide, ability.duration || 0.6);
        for (const progress of [0.02, 0.05, 0.5]) {
          widths.length = 0;
          drawZone(graphics(), z, progress, progress * 1000, reduced);
          expect(Math.max(...widths)).toBeCloseTo(2 * wide, 5);
        }
        expect(scene).toBeTruthy();
      });

  it("shadopus: the half circle it takes from, and where they land", () => {
    const ability = { ...ultimate("shadopus"), range: 250 },
      { scene, graphics, widths, arcs } = fakeScene();
    drawWindup(graphics(), ability, 500, 400, 0, 700, 400, 0x7b5be0, 0.5, 9);
    expect(Math.max(...arcs)).toBeCloseTo(250, 5);
    arcs.length = 0;
    playCast(scene, ability, 500, 400, 0, 0x7b5be0, false);
    expect(Math.max(...arcs)).toBeCloseTo(250, 5);
    widths.length = 0;
    playImpact(scene, ability, 500, 400, 0x7b5be0, false);
    expect(Math.max(...widths)).toBeCloseTo(2 * ability.explosion!, 5);
  });

  it("shadopus: its ink has no flat side, whichever way it aims", () => {
    const steps = 44;
    for (let turn = 0; turn < 8; turn++)
      for (const reach of [0.3, 0.6, 1]) {
        const angle = (turn * Math.PI) / 4,
          spill = {
            ...{ x: 500, y: 400, r: 200, half: Math.PI / 2, seed: 3 },
            ...{ angle, reach },
          },
          line = inkOutline(spill, 0.98, 0.1, steps),
          shore = line.slice(0, steps + 1),
          back = line.slice(steps + 1).reverse(),
          far = (p: { x: number; y: number }) =>
            Math.hypot(p.x - 500, p.y - 400),
          thick = shore.map((p, i) => far(p) - far(back[i])),
          // How far ahead of the caster its back edge is.
          ahead = back.map(
            (p) =>
              (p.x - 500) * Math.cos(angle) + (p.y - 400) * Math.sin(angle),
          );
        // Inside the edge it hits, both tips thin, and off the caster's feet.
        expect(Math.max(...shore.map(far))).toBeLessThanOrEqual(200 * reach);
        expect(Math.max(thick[0], thick[steps])).toBeLessThan(1);
        // (At first it has only just come out past them.)
        if (reach > 0.5)
          expect(Math.max(...thick)).toBeGreaterThan(200 * reach * 0.35);
        for (const p of back)
          expect(
            Math.hypot((p.x - 500) / 39, (p.y - 420) / 29),
          ).toBeGreaterThan(1);
        // A flat side would keep its back edge on one line.
        expect(Math.max(...ahead) - Math.min(...ahead)).toBeGreaterThan(9);
      }
  });

  it("auralynx: a piece of the cage never hangs: up, down, one bounce, still", () => {
    for (const [high, up] of [
      [100, 190],
      [70, 60],
      [10, 12],
    ]) {
      const piece = { x: 0, floor: 0, high, dx: 60, up, rest: 1.4, spin: 6 },
        at = (t: number) => pieceAt(piece, t),
        heights = Array.from({ length: 40 }, (_, i) => at(i / 30).high),
        first = heights.findIndex((h, i) => i > 0 && h < 6);
      // On the floor within about half a second of the break.
      expect(first / 30).toBeLessThanOrEqual(0.57);
      // No two frames at one height while it is in the air, but at its top.
      const still = heights
        .slice(1, first)
        .filter((h, i) => Math.abs(h - heights[i]) < 0.8);
      expect(still.length).toBeLessThanOrEqual(1);
      expect(Math.max(...heights.slice(first))).toBeLessThan(high * 0.35 + 2);
      const { lies } = at(0);
      expect(at(lies)).toMatchObject({ x: 60, turn: 1.4 });
      expect(at(lies + 0.3)).toEqual(at(lies));
      expect(at(lies).high).toBeCloseTo(0, 5);
    }
  });

  it("duskveil: at its end the wraith goes down through its slit, whole", () => {
    const z = zoneOf(ultimate("duskveil"), 50, 3),
      slit = z.y - 12,
      drawn = (held: boolean) => {
        const { graphics, outlines } = fakeScene({ held });
        drawZone(graphics(), z, 0.5, 1500, false);
        return outlines;
      },
      // Where tweens run at once, a zone is over as it is first drawn: its
      // leaving comes before what it draws while it lasts.
      all = drawn(false),
      leaving = all.slice(0, all.length - drawn(true).length),
      figure = leaving.filter((line) => line.some((p) => p.y < slit - 40));
    expect(figure.length).toBeGreaterThan(20);
    for (const line of figure)
      expect(Math.max(...line.map((p) => p.y))).toBeLessThanOrEqual(
        // Behind the near lip of the tear, 6.5 in front of its middle.
        slit + 6.5 + 1e-6,
      );
    // Half way down its hood is lower than it stood.
    const tops = figure.map((line) => Math.min(...line.map((p) => p.y)));
    expect(Math.max(...tops) - Math.min(...tops)).toBeGreaterThan(40);
  });

  // Sunfire's gold rim and the wraith's circle went in a single frame.
  for (const id of ["cindrake", "duskveil"] as const)
    for (const reduced of [false, true])
      it(`${id}: its edge fades once it is over${reduced ? ", less motion" : ""}`, () => {
        const { scene, graphics, rings, runHeld } = fakeScene({ held: true }),
          z = zoneOf(ultimate(id), 90, 3);
        Object.assign(fxFor(scene), { reduced });
        drawZone(graphics(), z, 0.5, 1500, reduced);
        rings.length = 0;
        runHeld();
        const edge = rings.filter((q) => Math.abs(q.wide - 180) < 0.01);
        // As strong as it was at first, gone at the last.
        expect(edge[1]?.alpha).toBeCloseTo(1, 5);
        expect(edge.at(-1)?.alpha).toBe(0);
      });

  it("duskveil: with less motion it fades holding its scythe, hands and all", () => {
    const { scene, graphics, lines } = fakeScene(),
      z = zoneOf(ultimate("duskveil"), 50, 3),
      hood = z.y - 134;
    Object.assign(fxFor(scene), { reduced: true });
    drawZone(graphics(), z, 0.5, 1500, true);
    // Each finger is a short line: none of them is up on its hood.
    const fingers = lines.filter(
      ([x0, y0, x1, y1]) => Math.hypot(x1 - x0, y1 - y0) < 14,
    );
    expect(fingers.length).toBeGreaterThan(12);
    for (const [, y0, , y1] of fingers)
      expect(Math.min(y0, y1)).toBeGreaterThan(hood + 12);
  });

  it("duskveil: whom it takes keeps their soul: it bows, and its light goes out", () => {
    const { scene, outlines } = fakeScene({ held: true });
    playImpact(scene, ultimate("duskveil"), 500, 400, 0, true);
    expect(outlines).toEqual([]);

    const z = zoneOf(ultimate("duskveil"), 50, 3),
      kept: Taking = {},
      took = { x: z.x + 40, y: z.y, time: 1000 };
    tookSomebody(scene, took);
    noticeReap(scene, kept, z, 1000);
    expect(bowing(kept, 1000)).toMatchObject({ down: 0, light: 1 });
    expect(bowing(kept, 2500)).toEqual({ down: 1, light: 0, flame: undefined });
    // Its light fades: no jump from one frame to the next, flicker and all.
    for (let ms = 1000; ms < 2500; ms += 1000 / 60)
      expect(
        Math.abs(bowing(kept, ms + 1000 / 60).light - bowing(kept, ms).light),
      ).toBeLessThan(0.3);
    // Off to the next one, it is lit again.
    noticeReap(scene, kept, { ...z, x: z.x + 200 }, 2500);
    expect(bowing(kept, 3000)).toMatchObject({ down: 0, light: 1 });
    // Another's wraith, far from there, never bowed.
    const other: Taking = {};
    noticeReap(scene, other, { ...z, x: z.x + 400 }, 1000);
    expect(bowing(other, 2000)).toMatchObject({ down: 0, light: 1 });
  });

  it("duskveil: its time up, it goes, though the round's end keeps its zone", () => {
    const { graphics, outlines } = fakeScene({ held: true }),
      z = zoneOf(ultimate("duskveil"), 50, 3);
    drawZone(graphics(), z, 1, 3000, false);
    expect(outlines).toEqual([]);
  });

  it("shadopus: an arm keeps down before a fighter behind it", () => {
    const caster = { x: 500, y: 400 },
      root = { x: 655, y: 430 },
      down = (x: number, y: number) =>
        keepsDown(root, caster, [caster, { x, y }]);
    // Right behind it, where it would come over their face.
    expect(down(630, 400)).toBe(1);
    // In front of it, well behind it, or off to its side: it stands tall.
    expect(down(630, 445)).toBe(0);
    expect(down(630, 290)).toBe(0);
    expect(down(760, 400)).toBe(0);
    // Whoever is held is close by, clear of the arms as they are.
    expect(down(555, 400)).toBe(0);
  });

  it("shadopus: its arms are shorter where a fighter stands behind them", () => {
    /** How tall all it draws in outline is, taken together. */
    const tall = (fighters: [string, { x: number; y: number }][]) => {
      const { scene, outlines } = fakeScene();
      fxFor(scene).setFighters(new Map(fighters));
      playCast(scene, ultimate("shadopus"), 500, 400, 0, 0x7b5be0, false);
      return outlines.reduce((sum, line) => {
        const ys = line.map((p) => p.y);
        return sum + Math.max(...ys) - Math.min(...ys);
      }, 0);
    };
    expect(tall([["foe", { x: 630, y: 400 }]])).toBeLessThan(tall([]) - 50);
  });

  it("shadopus: its arms walk with the ink and the caster", () => {
    /** Where each ellipse of it is, the caster moving `step` a frame. */
    const drawn = (step: number) => {
      const { scene, ellipses } = fakeScene(),
        // One point, moved in place, as a scene may keep it.
        caster = { x: 500, y: 400 };
      let asked = 0;
      const at = () => {
        if (asked++) caster.y += step;
        return caster;
      };
      const ability = ultimate("shadopus");
      playCast(scene, ability, 500, 400, 0, 0x7b5be0, false, at);
      return ellipses.map(([, y]) => y);
    };
    const still = drawn(0),
      moved = drawn(100).map((y, i) => Math.round(y - still[i]));
    // Frame by frame, all of it has gone as far as the caster: no part lags.
    expect(moved.length).toBeGreaterThan(20);
    expect(Math.max(...moved)).toBeGreaterThanOrEqual(100);
    expect(moved).toEqual([...moved].sort((p, q) => p - q));
  });

  it("shadopus: no arm's hole lies on the bare floor, from first to last", () => {
    const ability = ultimate("shadopus"),
      // The middle: ink that has run all the way out is placed, not redrawn.
      at = { x: 0, y: 0 };
    let open = 0,
      closing = 0;
    const check = (when: string, drawn: ReturnType<typeof fakeScene>) => {
      // An arm's hole lies this much wider than deep, and nothing else does.
      // Under a unit wide there is nothing to see.
      const holes = drawn.ellipses.filter(
        ([, , w, h]) => w > 1 && Math.abs(w / h - 2.7 / 1.2) < 1e-6,
      );
      for (const [x, y, w, h] of holes) {
        if (w > 20) open++;
        else closing++;
        const rim = Array.from({ length: 12 }, (_, i) => ({
          x: x + (Math.cos((i / 6) * Math.PI) * w) / 2,
          y: y + (Math.sin((i / 6) * Math.PI) * h) / 2,
        }));
        expect(
          drawn.outlines.some((ink) => rim.every((p) => holds(ink, p.x, p.y))),
          `${when}: a hole ${w} wide at ${x}, ${y}`,
        ).toBe(true);
      }
    };
    for (const angle of [0, 1.57, 2.2, -1.57])
      for (let k = 0; k <= 1; k += 0.005) {
        const up = fakeScene({ held: true }),
          through = fakeScene({ moments: [k] }),
          when = `aimed ${angle}, ${k.toFixed(3)} through`;
        const { x, y } = at,
          aim = [x + Math.cos(angle), y + Math.sin(angle)] as const;
        drawWindup(up.graphics(), ability, x, y, angle, ...aim, INKY, k, 9);
        check(`${when} its wind-up`, up);
        playCast(through.scene, ability, x, y, angle, INKY, false, () => at);
        check(`${when} its grasp`, through);
      }
    // They shrink away with it, not all at once.
    expect(open).toBeGreaterThan(100);
    expect(closing).toBeGreaterThan(20);
  });

  it("mossloth: the turf is out to the hedge before the hedge rises", () => {
    for (const n of [HEDGE.lush, HEDGE.sparse]) {
      const foot = 1 - clumpSize(1, n) * 1.05;
      expect(turfOut(HEDGE_FROM), `${n} clumps`).toBeGreaterThan(foot);
    }
    expect(turfOut(1)).toBe(1);
  });

  for (const wide of [190, 250])
    it(`tidefin: both sides of a lane ${2 * wide} wide`, () => {
      const ability = { ...ultimate("tidefin"), radius: wide },
        { graphics, lines } = fakeScene({ held: true }),
        z = { ...zoneOf(ability, wide, 2.3), angle: 0 },
        // How far off its middle the lines along the lane run.
        sides = () => {
          const along = lines.filter(
            ([x0, y0, x1, y1]) => Math.abs(x1 - x0) > 100 && y0 === y1,
          );
          return [
            Math.min(...along.map((l) => l[1])),
            Math.max(...along.map((l) => l[1])),
          ];
        };
      drawWindup(graphics(), ability, 500, 400, 0, 700, 400, 0x4fc3f7, 0.5, 9);
      expect(sides()).toEqual([400 - wide, 400 + wide]);
      lines.length = 0;
      drawZone(graphics(), z, 0.3, 700, false);
      expect(sides()).toEqual([400 - wide, 400 + wide]);
    });

  it("pangrove: the blades' reach while they turn, and its burst's as it nears", () => {
    const ability = ultimate("pangrove"),
      { scene, widths } = fakeScene(),
      blades = [0, 2, 4].map((angle) => ({ x: 600, y: 400, angle }));
    for (const left of [2.4, 1, 0.05]) {
      widths.length = 0;
      drawLeafStorm(scene, "me", 500, 400, blades, ability, left, false);
      const reach = ability.radius + ability.cyclone!.blade,
        edges = left < 0.5 ? [reach, ability.explosion!] : [reach];
      for (const edge of edges)
        expect(widths).toContainEqual(expect.closeTo(2 * edge, 5));
      expect(Math.max(...widths)).toBeCloseTo(2 * Math.max(...edges), 5);
    }
    widths.length = 0;
    playImpact(scene, ability, 500, 400, 0x7fd36b, false);
    expect(Math.max(...widths)).toBeCloseTo(2 * ability.explosion!, 5);
  });

  it("wombolder: its furrow comes to a point where it starts and stops", () => {
    const { scene, outlines } = fakeScene({ held: true }),
      ability = ultimate("wombolder"),
      start = 500,
      /** How tall a shape stands where it touches the line at `x`. */
      cutAt = (shape: { x: number; y: number }[], x: number) => {
        const there = shape.filter((p) => Math.abs(p.x - x) < 0.5);
        const ys = there.map((p) => p.y);
        return Math.max(...ys) - Math.min(...ys);
      };
    // Nothing in its way.
    useObstacles([]);
    onTestFinished(() => useObstacles(OBSTACLES));
    let furrows = 0;
    // While it runs, once it has stopped, and while the earth heals.
    for (const at of [0.2, 0.3, 0.45, 0.6]) {
      outlines.length = 0;
      landslideRuns(scene, ability, start, 400, 0, 0x9a7b5a, (_ms, draw) =>
        draw(at),
      );
      for (const shape of outlines) {
        const xs = shape.map((p) => p.x);
        if (Math.abs(Math.min(...xs) - start) > 0.5) continue;
        furrows++;
        for (const end of [Math.min(...xs), Math.max(...xs)])
          expect(cutAt(shape, end), `${at} of the way, x ${end}`).toBeLessThan(
            1,
          );
      }
    }
    // The torn earth twice, and both banks: rim and soil twice, lit once.
    expect(furrows).toBe(4 * 12);
  });

  it("pyranda: every blast is marked before the first burr falls", () => {
    const ability = ultimate("pyranda"),
      { graphics, widths } = fakeScene();
    drawWindup(graphics(), ability, 500, 400, 0, 700, 400, 0xff8a3d, 0.02, 9);
    const marks = widths.filter(
      (w) => Math.abs(w - 2 * ability.explosion!) < 0.01,
    );
    // Its line and the ink under it.
    expect(marks.length).toBe(2 * ability.count!);
  });
});

describe("what is remembered of a zone", () => {
  it("hands over to what it leaves in the first frame without it", () => {
    const hears = new Map<string, ((time: number) => void)[]>(),
      tweens: { onStart(): void }[] = [],
      moving = {
        processing: false,
        addCounter: (t: (typeof tweens)[number]) => tweens.push(t),
      },
      scene = deep({
        tweens: moving,
        events: {
          on: (name: string, hear: (time: number) => void, of: unknown) =>
            hears.set(name, [...(hears.get(name) ?? []), hear.bind(of)]),
          once: () => undefined,
          off: () => undefined,
        },
      });
    fxFor(scene);
    let begun = 0,
      now = 0,
      shown: string[] = [];
    const memory = drawnMemory(
      (z: { id: number }) => String(z.id),
      () => ++begun,
      () => shotOn(scene)(100, () => shown.push("left")),
    );
    /** One frame in Phaser's order: the tweens, the scene, what waited. */
    const frame = (lasts: boolean) => {
      now += 16;
      shown = [];
      const emit = (name: string) => hears.get(name)?.forEach((h) => h(now));
      emit("preupdate");
      moving.processing = true;
      // Not cached: one begun by another starts in this very frame.
      for (let i = 0; i < tweens.length; i++) tweens[i]!.onStart();
      moving.processing = false;
      if (lasts) {
        memory.of(scene, { id: 7 });
        shown.push("zone");
      }
      emit("postupdate");
      return shown;
    };
    for (let i = 0; i < 5; i++) expect(frame(true)).toEqual(["zone"]);
    for (let i = 0; i < 3; i++) expect(frame(false)).toEqual(["left"]);
    expect(begun).toBe(1);
    // The next match counts its zones from the start again.
    frame(true);
    expect(begun).toBe(2);
  });
});
