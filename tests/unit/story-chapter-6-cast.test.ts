import { expect, test } from "vitest";
import {
  VICTORIES,
  type MovePart,
  type MoveStage,
} from "../../apps/client/src/animation/champion-moves";
import { girthOf, shadowAside } from "../../apps/client/src/story/comic/cast";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";

// Auntie Ladle is a tortoise, as Mayor Plod is: a champion's shadow under her
// reached one pair of feet and left the other on bare ground (23 Dec 2026).
test("Auntie Ladle's shadow reaches all four feet, as Mayor Plod's does", () => {
  expect(girthOf("ladle")).toBe(girthOf("plod"));
  expect(girthOf("ladle")).toBeGreaterThan(2);
  for (const facing of ["left", "right"] as const)
    expect(shadowAside("ladle", facing)).toBe(shadowAside("plod", facing));
});

/** How far off the ground a champion's victory has it, `t` seconds in. */
function liftAt(who: ComicActor["who"], t: number) {
  const part = { setScale() {} } as unknown as MovePart;
  let up = 0;
  const stage = {
    t,
    calm: false,
    facing: "right",
    side: 1,
    p: new Proxy({}, { get: () => ({ ...part, x: 0, y: 0, rotation: 0 }) }),
    move: (_dx: number, dy: number) => (up -= dy),
    squash() {},
    spin() {},
    mood() {},
    shut() {},
    fade() {},
    sway: () => 0,
    passed: () => false,
    accent() {},
  } as unknown as MoveStage;
  VICTORIES[who as keyof typeof VICTORIES]?.(stage);
  return up;
}

// A figure is measured, and with Reduce motion shown, `at` seconds into the
// last pose it holds. Pyranda's victory was measured in mid-jump, so on
// landing it stood well under its foot line (23 Dec 2026).
test("a victory in chapter 6 is measured with its feet on the ground", () => {
  const victories = COMICS.filter((c) => c.id.startsWith("ch6.")).flatMap(
    (comic) =>
      comic.pages.flatMap((page) =>
        page.panels.flatMap((panel) =>
          panel.actors
            .filter((a) => (a.holds?.at(-1)?.pose ?? a.pose) === "victory")
            .map((a) => ({ at: `${comic.id}/${page.id}: ${a.who}`, a })),
        ),
      ),
  );
  expect(victories.length).toBeGreaterThan(0);
  for (const { at, a } of victories)
    expect(liftAt(a.who, a.at ?? 0.3), at).toBeLessThan(0.5);
});
