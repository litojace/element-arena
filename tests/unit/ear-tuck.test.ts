import { beforeAll, describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  creatureLayers,
  type SkinLook,
} from "../../apps/client/src/creature-design";
import { tuck, tucked } from "../../apps/client/src/ear-tuck";
import { drawClassic } from "./classic-cast";

// Owner, 9 Dec: swaying ears, horns, tufts and antennae stay joined to the
// head. The battle rig turns the ears' layers (ears, earFar) about the ears'
// joint (100, 65) by up to about ±0.3 rad and stretches them up to 1.2× tall
// (animation/rig.ts); what tucks behind the head must stay under it through
// all of that. The filled pieces are looked at pixel by pixel in
// tests/visual/ear-joint.spec.ts; a thin stalk is too thin for that, so its
// root is measured here.
const JOINT = [100, 65] as const;
const VIEWS = ["down", "left", "right", "up"] as const;

/** How far inside the ellipse a point is, in art units (negative: outside). */
function inside([x, y]: readonly [number, number], [cx, cy, rx, ry]: number[]) {
  return (1 - Math.hypot((x - cx) / rx, (y - cy) / ry)) * Math.min(rx, ry);
}
/** The least depth of a point inside the head through every sway. */
function deepest(point: readonly [number, number], head: number[]) {
  let least = Infinity;
  for (let i = -30; i <= 30; i++)
    for (const tall of [1, 1.1, 1.2]) {
      const t = i / 100,
        dx = point[0] - JOINT[0],
        dy = (point[1] - JOINT[1]) * tall;
      least = Math.min(
        least,
        inside(
          [
            JOINT[0] + dx * Math.cos(t) - dy * Math.sin(t),
            JOINT[1] + dx * Math.sin(t) + dy * Math.cos(t),
          ],
          head,
        ),
      );
    }
  return least;
}
const looks = (id: CharacterId): (SkinLook | null)[] => [
  null,
  ...CHAMPION_SKINS.filter((s) => s.champion === id).map(
    (s) => ({ skin: s.id }) as SkinLook,
  ),
];

// Version 1's drawings; tests/visual/ear-joint.spec.ts looks at the 2.0 ones'
// roots in the picture.
beforeAll(() => drawClassic());

describe("parts that tuck behind the head", () => {
  it("Lumoth's antenna stalks start well inside its head through every sway", () => {
    const shallow: string[] = [];
    let stalks = 0;
    for (const look of looks("lumoth"))
      for (const dir of VIEWS) {
        const { layers } = creatureLayers("lumoth", dir, "normal", look);
        const face = layers.head.match(
          /<ellipse cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)"/,
        );
        expect(face, `${dir}: the head's ellipse`).not.toBeNull();
        const head = face!.slice(1).map(Number);
        for (const m of (layers.ears + layers.earFar).matchAll(
          /<path data-stalk="1" d="M([\d.]+) ([\d.]+)/g,
        )) {
          stalks++;
          const depth = deepest([Number(m[1]), Number(m[2])], head);
          // The stalk's own width and outline, and room besides.
          if (depth < 4)
            shallow.push(
              `${look?.skin ?? "own look"} ${dir}: ${depth.toFixed(1)}`,
            );
        }
      }
    // Two per view and look, at least (a skin may add its own).
    expect(stalks).toBeGreaterThanOrEqual(
      looks("lumoth").length * VIEWS.length * 2,
    );
    expect(shallow).toEqual([]);
  });

  it("the old stalk roots, on the head's edge, would not have passed", () => {
    // Front: the stalks started at (88, 60) and (112, 60).
    expect(deepest([88, 60], [100, 88, 38, 32])).toBeLessThan(0);
  });

  it("go in the far ears' layer in front, behind the head", () => {
    for (const id of ["pyranda", "glacelle", "mystowl", "lumoth"] as const) {
      const { layers } = creatureLayers(id, "down");
      expect(layers.earFar, id).toMatch(/<path/);
      expect(layers.ears, id).not.toMatch(/<path(?! data-head-mark)[^>]*d="M/);
    }
  });

  it("close under the head, keeping a shared gradient's colours as drawn", () => {
    expect(tuck(76, 60)).toBe("90.4 72");
    const horn = tucked(
      "M76 60L70 34L86 54",
      [76, 60],
      [86, 54],
      "url(#glacelle-down-jewel)",
    );
    // One shape, closed under the head through the tucked points...
    expect(horn.svg).toContain('d="M76 60L70 34L86 54L94.4 69.6L90.4 72Z"');
    // ...filled with the jewel gradient fitted to the horn as drawn (its box:
    // 70..86 by 34..60).
    expect(horn.defs).toContain('gradientTransform="matrix(16 0 0 26 70 34)"');
    expect(horn.defs).toContain('href="#glacelle-down-jewel"');
    expect(horn.svg).not.toContain("<defs>");
    // A flat fill needs no gradient of its own.
    expect(tucked("M1 2L3 4", [1, 2], [3, 4], "#fff").defs).toBe("");
  });
});
