import { describe, expect, it } from "vitest";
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
  playImpact,
} from "../../apps/client/src/skill-effects";
import { drawLeafStorm } from "../../apps/client/src/ultimate-fx/leaf-storm";
import {
  comesIn,
  givesWay,
} from "../../apps/client/src/ultimate-fx/still-fade";
import { fakeScene } from "./ultimate-scene";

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
});
