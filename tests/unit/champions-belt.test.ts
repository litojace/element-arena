import { describe, expect, it } from "vitest";
import { FLOORS, drawnBy, hidesFeet, reach, type Drawn } from "./aura-shapes";

const BELT = "champions-belt-aura";
/** When to look: the gleam anywhere on its way round. */
const MOMENTS = Array.from({ length: 24 }, (_, i) => i * 1100);

const edges = (drawn: Drawn[]) => {
  const xs = drawn.flatMap(({ at: [ax, , bx, , cx] }) => [ax, bx, cx]);
  return { left: Math.min(...xs), right: Math.max(...xs) };
};

// The sketch's belt lay to one side of the feet, its plate over the toes
// (owner, 1 Jan 2027: "hào quang đai vô địch hơi bị lệch chân tướng phải ko?").
describe("the Champion's Belt", () => {
  it("lies round the feet: as far to the left as to the right", () => {
    for (const flat of FLOORS)
      for (const t of MOMENTS) {
        const { left, right } = edges(drawnBy(BELT, { flat, t }));
        // The gleam is a little wider than the plate it passes.
        expect(Math.abs(left + right), `${t} ms on ${flat}`).toBeLessThan(2.5);
      }
  });

  it("has the feet in its middle, from front to back", () => {
    for (const flat of FLOORS) {
      const { up, down } = reach(drawnBy(BELT, { flat })),
        // The strap stands on the floor, so its far side reaches higher by as
        // much as it is tall, and the great plate nearer by what it hangs.
        standing = 14,
        plate = 8;
      expect(up - standing, `back on ${flat}`).toBeLessThan(down + plate);
      expect(up, `back on ${flat}`).toBeGreaterThan(down - plate);
    }
  });

  it("leaves both feet free", () => {
    for (const flat of FLOORS)
      for (const t of MOMENTS)
        expect(hidesFeet(drawnBy(BELT, { flat, t }))).toBeLessThan(0.3);
  });
});
