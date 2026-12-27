import { describe, expect, it } from "vitest";
import cabin from "../../apps/client/src/lobby-dens/dens/cabin";
import { X0, X1, Y0 } from "../../apps/client/src/lobby-dens/kit";

// The Snow Cabin's chimney stands before the wall, so it runs whole before
// the wall's top beam and the ceiling's. It was drawn in two with the top
// beam between, and looked cut through once a party's camera pulled back.
const CHIMNEY_X = 214;
const MANTEL_TOP = 194;

type Box = { at: number; x: number; y: number; width: number; height: number };
const markup = cabin();
const boxes: Box[] = [...markup.matchAll(/<rect ([^>]*)>/g)].map((rect) => {
  const read = (name: string) =>
    Number(rect[1].match(new RegExp(`(?:^| )${name}="(-?[\\d.]+)"`))?.[1] ?? 0);
  return {
    at: rect.index,
    x: read("x"),
    y: read("y"),
    width: read("width"),
    height: read("height"),
  };
});
/** Every box of its stonework: the ground, the light over it, the outline. */
const chimney = boxes.filter((box) => box.x === CHIMNEY_X);

describe("the Snow Cabin's chimney", () => {
  it("is one stack from behind the mantel to past the top of the drawing", () => {
    expect(chimney.length).toBeGreaterThan(0);
    for (const box of chimney) {
      expect(box.y).toBe(Y0);
      expect(box.y + box.height).toBeGreaterThan(MANTEL_TOP);
    }
  });

  it("is painted as one picture, taller than a prop's usual limit", () => {
    const [whole] = markup.match(/<g data-whole="chimney">[\s\S]*?<\/g>/)!;
    for (const box of chimney) {
      const at = markup.indexOf(whole);
      expect(box.at).toBeGreaterThan(at);
      expect(box.at).toBeLessThan(at + whole.length);
    }
  });

  it("stands before every beam along the wall and the ceiling", () => {
    const beams = boxes.filter(
      (box) => box.x <= X0 && box.width >= X1 - X0 && box.y + box.height <= 48,
    );
    // The boards, their shade, the two crossbeams, the top beam, its shade.
    expect(beams.length).toBeGreaterThanOrEqual(6);
    const stone = Math.min(...chimney.map((box) => box.at));
    for (const beam of beams) expect(beam.at).toBeLessThan(stone);
  });
});
