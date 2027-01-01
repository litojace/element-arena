import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import { FAR_SOLE, SOLES } from "../../apps/client/src/animation/on-ground";
import { UNDERSIDES } from "../../apps/client/src/animation/tail-undersides.data";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import { fakeRig } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));

/**
 * Whoever stands or walks on the ground has its tail on it, never under its
 * feet (owner, 31 Dec: "tránh vẽ đuôi thấp hơn chân mặc dù đang đứng trên đất
 * nha"; docs/figures-on-ground.md). Lengths are rig units: a champion is
 * about 80 tall.
 */
const FLOATS: readonly CharacterId[] = [
  "auralynx",
  "lumoth",
  "mystowl",
  "duskveil",
  "glacelle",
];
const WAYS = {
  left: Math.PI,
  right: 0,
  down: Math.PI / 2,
  up: -Math.PI / 2,
} as const;
type Way = keyof typeof WAYS;
const ON_FOOT = (Object.keys(CHARACTERS) as CharacterId[]).filter(
  (id) => !FLOATS.includes(id),
);
const TAILS = ON_FOOT.flatMap((id) =>
  (Object.keys(WAYS) as Way[])
    .filter((way) => UNDERSIDES[id]?.[way === "right" ? "left" : way])
    .map((way) => [id, way] as const),
);

/** How far under the near sole's line (+) or over it the tail reaches, frame
 *  by frame, standing for 5 s or walking for 3. */
function tailHeights(id: CharacterId, way: Way, walks: boolean) {
  const { rig } = fakeRig(id),
    { root, images } = rig as any,
    tail = images.get("tail"),
    points = UNDERSIDES[id]![way === "right" ? "left" : way]!,
    mirror = way === "right" ? -1 : 1,
    pose: AnimationPose = {
      hp: 100,
      speed: walks ? 60 : 0,
      angle: WAYS[way],
      dash: false,
      jump: false,
    },
    heights: number[] = [];
  let x = 0,
    y = 0;
  for (let f = 1; f <= (walks ? 180 : 300); f++) {
    if (walks) {
      x += Math.cos(pose.angle);
      y += Math.sin(pose.angle);
    }
    rig.render(pose, x, y, 5000 + (f * 1000) / 60, 1, false);
    const c = Math.cos(tail.rotation),
      s = Math.sin(tail.rotation),
      rc = Math.cos(root.rotation),
      rs = Math.sin(root.rotation),
      low = Math.max(
        ...points.map(([px, py]) => {
          const tx = tail.x + px * mirror * c - py * s,
            ty = tail.y + px * mirror * s + py * c;
          return root.y + (tx * rs + ty * rc) * root.scaleY;
        }),
      );
    heights.push((low - y) / rig.baseY - SOLES);
  }
  return heights;
}

describe("a tail and the ground", () => {
  it.each(TAILS)("%s, %s: never under its feet", (id, way) => {
    for (const walks of [false, true])
      expect(Math.max(...tailHeights(id, way, walks))).toBeLessThan(0);
  });

  it.each(["cindrake", "voltkit", "pyranda", "coilemur"] as const)(
    "%s's lies between its two soles from the side",
    (id) => {
      for (const way of ["left", "right"] as const)
        for (const height of tailHeights(id, way, false)) {
          expect(height).toBeLessThan(0);
          expect(height).toBeGreaterThan(-FAR_SOLE);
        }
    },
  );

  it.each(ON_FOOT)("%s: far leg, tail, near leg", (id) => {
    for (const way of ["left", "right"] as const) {
      const order = profilePartOrder(way, id),
        at = (part: (typeof order)[number]) => order.indexOf(part);
      expect(at("legL")).toBeLessThan(at("tail"));
      expect(at("tail")).toBeLessThan(at("legR"));
    }
  });
});
