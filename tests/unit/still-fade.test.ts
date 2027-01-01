import { afterEach, describe, expect, it } from "vitest";
import {
  CHARACTERS,
  ULT_SLOT,
  type Ability,
  type CharacterId,
  type Zone,
} from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import {
  drawWindup,
  drawZone,
  playBeam,
  playCast,
  playImpact,
} from "../../apps/client/src/skill-effects";
import { drawLeafStorm } from "../../apps/client/src/ultimate-fx/leaf-storm";
import { krakenHold } from "../../apps/client/src/ultimate-fx/kraken-grasp";
import {
  comesIn,
  givesWay,
} from "../../apps/client/src/ultimate-fx/still-fade";
import { setLightsOn } from "../../apps/client/src/skill-light/asked";
import { fakeScene } from "./ultimate-scene";

afterEach(() => setLightsOn(undefined));

/*
 * Reduce motion: what would grow, fly or climb stands still. It may not blink
 * for that: it comes in a short fade, and what it replaces waits for it.
 */
type Outline = { x: number; y: number }[];
const AT = { x: 400, y: 300 };
const stillScene = (options: Parameters<typeof fakeScene>[0] = {}) => {
  const made = fakeScene(options);
  Object.assign(fxFor(made.scene), { reduced: true });
  return made;
};
const ultimate = (id: CharacterId) => ({
  move: CHARACTERS[id].skills[ULT_SLOT] as Ability,
  color: CHARACTERS[id].color,
});
const zoneOf = (move: Ability, color: number) =>
  ({
    ...{ id: 7, owner: "me", ability: move, ...AT, angle: 0, color },
    ...{ radius: move.radius, created: 0, until: move.duration },
  }) as unknown as Zone;
type Made = ReturnType<typeof stillScene>;
/** What `draw` adds, and how strong each part of it is. */
const drawnBy = ({ outlines, strengths }: Made, draw: () => void) => {
  outlines.length = strengths.length = 0;
  draw();
  return { outlines: [...outlines], strengths: [...strengths] };
};
const windUp = (made: Made, id: CharacterId, k = 1) => {
  const { move, color } = ultimate(id);
  return drawnBy(made, () =>
    drawWindup(made.graphics(), move, AT.x, AT.y, 0, 800, AT.y, color, k, 0),
  );
};
const FRAME = 16;
/** Its zone in its `frame`th frame, drawn in every one before it. */
const zoneAt = (made: Made, id: CharacterId, frame: number) => {
  const { move, color } = ultimate(id),
    fx = fxFor(made.scene),
    zone = zoneOf(move, color),
    draw = () => drawZone(made.graphics(), zone, 0.02, 0, true);
  for (let i = 0; i < frame; i++) {
    draw();
    made.runFrame(FRAME);
    fx.time += FRAME;
  }
  return drawnBy(made, draw);
};
const middle = (o: Outline) => ({
  x: o.reduce((sum, p) => sum + p.x, 0) / o.length,
  y: o.reduce((sum, p) => sum + p.y, 0) / o.length,
});
const wide = (o: Outline) =>
  Math.max(...o.map((p) => p.x)) - Math.min(...o.map((p) => p.x));
/** The share of `before` that is still where it was in `now`. */
const stays = (before: Outline[], now: Outline[]) => {
  const spots = now.map(middle);
  return (
    before
      .map(middle)
      .filter((a) => spots.some((b) => Math.hypot(a.x - b.x, a.y - b.y) < 1))
      .length / before.length
  );
};
const solid = (strengths: number[]) =>
  strengths.filter((strength) => strength > 0.9).length;

describe("with Reduce motion", () => {
  it("one picture gives way to the next with never a moment of neither", () => {
    expect(comesIn(0)).toBeGreaterThan(0);
    expect(comesIn(0)).toBeLessThan(0.15);
    for (let t = 0; t < 0.3; t += 0.01)
      expect(Math.max(comesIn(t), givesWay(t)), `${t} s`).toBeGreaterThan(0.6);
    expect(comesIn(0.2)).toBe(1);
    expect(givesWay(0.2)).toBe(0);
  });

  it("Riptide Wave's second wall fades in", () => {
    const made = stillScene({ held: true });
    expect(solid(zoneAt(made, "tidefin", 0).strengths)).toBe(0);
    expect(solid(zoneAt(made, "tidefin", 12).strengths)).toBeGreaterThan(20);
  });

  it.each(["tidefin", "duskveil"] as const)(
    "%s's wind-up stays until its ultimate is there",
    (id) => {
      const made = stillScene({ held: true }),
        before = windUp(made, id);
      // More than half of it stands; the rest is its marks on the floor.
      const at = (frame: number) =>
        stays(before.outlines, zoneAt(made, id, frame).outlines);
      expect(at(0)).toBeGreaterThan(0.5);
      expect(at(15)).toBeLessThan(0.5);
    },
  );

  it("Skyline Lance goes from the hand as it comes in the floor", () => {
    const { move, color } = ultimate("halcyra"),
      made = stillScene({ moments: [0] }),
      before = windUp(made, "halcyra"),
      thrown = drawnBy(made, () =>
        playBeam(made.scene, move, AT.x, AT.y, 800, AT.y, color, true),
      );
    expect(stays(before.outlines, thrown.outlines)).toBeGreaterThan(0.8);
  });

  it("Leaf Storm's blades fade in, and out as it bursts", () => {
    const { move, color } = ultimate("pangrove"),
      made = stillScene({ moments: [0] }),
      blades = [0, 2, 4].map((angle) => ({ ...AT, angle })),
      storm = (left: number) =>
        drawnBy(made, () =>
          drawLeafStorm(made.scene, "me", AT.x, AT.y, blades, move, left, true),
        );
    expect(solid(storm(move.duration).strengths)).toBe(0);
    const last = storm(0),
      burst = drawnBy(made, () =>
        playImpact(made.scene, move, AT.x, AT.y, color, true),
      );
    expect(solid(last.strengths)).toBeGreaterThan(20);
    expect(stays(last.outlines, burst.outlines)).toBeGreaterThan(0.9);
  });

  it.each([
    ["Landslide's break", "wombolder"],
    ["Radiant Flare's burst", "lumoth"],
  ] as const)("%s fades in", (_name, id) => {
    const at = (moment: number) => {
      const { move, color } = ultimate(id),
        made = stillScene({ moments: [moment] }),
        draw = () => playImpact(made.scene, move, AT.x, AT.y, color, true);
      return solid(drawnBy(made, draw).strengths);
    };
    expect(at(0)).toBe(0);
    expect(at(0.4)).toBeGreaterThan(0);
  });

  it("Kraken Grasp's pool lies there from the first, and fades in", () => {
    // The pool itself: its light reaches further as it comes.
    setLightsOn(false);
    const { move, color } = ultimate("shadopus"),
      wide = (moment: number) => {
        const made = stillScene({ moments: [moment] }),
          { outlines } = drawnBy(made, () =>
            playImpact(made.scene, move, AT.x, AT.y, color, true),
          );
        const across = outlines.flat().map((p) => p.x);
        return Math.max(...across) - Math.min(...across);
      };
    expect(wide(0)).toBeGreaterThan(100);
    expect(wide(0)).toBeCloseTo(wide(0.4), 1);
  });

  it("Kraken Grasp's tips stay until its arms are there", () => {
    const { move, color } = ultimate("shadopus"),
      made = stillScene({ moments: [0] }),
      before = windUp(made, "shadopus"),
      caught = drawnBy(made, () =>
        playCast(made.scene, move, AT.x, AT.y, 0, color, true),
      );
    expect(stays(before.outlines, caught.outlines)).toBeGreaterThan(0.9);
  });

  it("Electromagnet's magnet fades in", () => {
    const made = stillScene({ held: true });
    // At first only the first bits on their way to it, tiny still.
    expect(solid(zoneAt(made, "coilemur", 0).strengths)).toBeLessThan(20);
    expect(solid(zoneAt(made, "coilemur", 12).strengths)).toBeGreaterThan(60);
  });

  it("the arm that holds somebody fades in, and out when it throws them", () => {
    const made = stillScene({ held: true }),
      fx = fxFor(made.scene),
      after: (() => void)[] = [],
      { color } = ultimate("shadopus"),
      hold = () =>
        krakenHold(made.scene, {
          id: "me",
          from: AT,
          to: { x: AT.x + 60, y: AT.y },
          color,
        });
    fx.afterFighters = (draw) => void after.push(draw);
    /** One frame: tweens first, then the scene, then what waits for it. */
    const frame = (draw: () => void) =>
      solid(
        drawnBy(made, () => {
          fx.time += FRAME;
          made.runFrame(FRAME);
          draw();
          for (const late of after.splice(0)) late();
        }).strengths,
      );
    expect(frame(hold)).toBe(0);
    for (let i = 0; i < 12; i++) frame(hold);
    expect(frame(hold)).toBeGreaterThan(20);
    // Thrown: the frame that misses it, then the first of its fade.
    frame(() => undefined);
    expect(frame(() => undefined)).toBeGreaterThan(20);
    for (let i = 0; i < 12; i++) frame(() => undefined);
    expect(frame(() => undefined)).toBe(0);
  });

  it("Full Moon's moon fades in where it lands, and never falls", () => {
    const { move } = ultimate("astrabun"),
      made = stillScene();
    for (const k of [0.5, 0.75, 1]) {
      const { outlines } = windUp(made, "astrabun", k),
        // The moon itself: its shaded side has more points, but is no wider.
        moon = outlines.reduce((a, b) => (wide(b) > wide(a) ? b : a));
      expect(wide(moon), `at ${k}`).toBeGreaterThan(move.radius);
      expect(Math.abs(middle(moon).y - AT.y), `at ${k}`).toBeLessThan(1);
    }
  });

  it("Thunderstorm's mark stays until its bolt is there", () => {
    const { move, color } = ultimate("voltkit"),
      made = stillScene({ held: true }),
      fx = fxFor(made.scene),
      // Its life is the move's, so its progress is the share of that.
      mark = { ...zoneOf(move, color), radius: 110, born: 0 } as Zone,
      strikes = (move.tickDelay ?? 0) / move.duration + 0.001,
      frame = (progress: number) =>
        drawnBy(made, () => {
          fx.time += FRAME;
          drawZone(made.graphics(), mark, progress, 0, true);
          made.runFrame(FRAME);
        });
    const before = frame(strikes - 0.002),
      wide = (rings: number[]) => rings.filter((w) => w === 220).length,
      // Its cloud hangs far over it and still sets off after it: not the mark.
      onTheFloor = (all: Outline[]) =>
        all.filter((o) => Math.abs(middle(o).y - mark.y) <= mark.radius),
      marked = onTheFloor(before.outlines);
    expect(marked.length).toBeGreaterThanOrEqual(4);
    expect(marked.length).toBeLessThan(before.outlines.length);
    made.widths.length = 0;
    const struck = frame(strikes);
    // The mark's four prongs and its edge, still there as the bolt begins.
    expect(stays(marked, onTheFloor(struck.outlines))).toBe(1);
    expect(wide(made.widths)).toBeGreaterThanOrEqual(2);
  });
});
