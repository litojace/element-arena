import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  drawAllBut,
  piecesRound,
} from "../../apps/client/src/plaza/skip-hidden";

/*
 * What the Plaza draws under its open Shop is left out only when all of it
 * would be hidden, and anything over the whole canvas goes in the pieces that
 * show (a phone ran hot drawing it all, unseen).
 */
const HIDDEN = { left: 50, top: 100, right: 750, bottom: 380 };
let asked: string[] = [],
  matrix = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, isIdentity: true };
const place = (a: number, e = 0, f = 0) =>
  (matrix = { a, b: 0, c: 0, d: a, e, f, isIdentity: a === 1 && !e && !f });
/** A canvas that tells what it is asked to draw. */
class Canvas {
  save() {}
  restore() {}
  clip() {}
  setTransform() {}
  canvas = { width: 800, height: 400 };
  lineWidth = 2;
  lineJoin = "round";
  miterLimit = 10;
  getTransform = () => matrix;
}
for (const name of [
  "drawImage",
  "fillRect",
  "beginPath",
  "moveTo",
  "lineTo",
  "arc",
  "arcTo",
  "ellipse",
  "rect",
  "fill",
  "stroke",
])
  Object.defineProperty(Canvas.prototype, name, {
    configurable: true,
    writable: true,
    value: (...at: unknown[]) => {
      const numbers = at.filter((v) => typeof v === "number");
      if (/drawImage|fillRect|fill|stroke/.test(name))
        asked.push([name, ...numbers].join(" "));
    },
  });

const g = () => new Canvas() as unknown as CanvasRenderingContext2D;
const drawn = (paint: (to: CanvasRenderingContext2D) => void, on = g()) => {
  asked = [];
  drawAllBut(on, HIDDEN, () => paint(on));
  return asked;
};
const picture = (width: number, height: number) =>
  ({ width, height }) as unknown as HTMLCanvasElement;

beforeEach(() => {
  place(1);
  vi.stubGlobal(
    "Path2D",
    class {
      rect() {}
    },
  );
  return () => vi.unstubAllGlobals();
});

describe("drawing all but what is hidden", () => {
  it("leaves out a picture under the panel, and draws one past its edge", () => {
    const tree = picture(60, 80);
    expect(drawn((to) => to.drawImage(tree, 300, 200))).toEqual([]);
    expect(drawn((to) => to.drawImage(tree, 300, 50))).toHaveLength(1);
    expect(drawn((to) => to.drawImage(tree, 300, 200, 60, 200))).toHaveLength(
      1,
    );
    // Where it lands counts, not its own numbers.
    place(2, 100, 100);
    expect(drawn((to) => to.drawImage(tree, 0, 50))).toEqual([]);
    expect(drawn((to) => to.drawImage(tree, -40, 50))).toHaveLength(1);
  });

  it("leaves out a shape only when all of its path, and its pen, is hidden", () => {
    const line = (x: number, y: number, width: number) => () =>
      drawn((to) => {
        to.lineWidth = width;
        to.beginPath();
        to.moveTo(400, 200);
        to.lineTo(x, y);
        to.stroke();
      });
    expect(line(410, 210, 2)()).toEqual([]);
    expect(line(410, 90, 2)()).toEqual(["stroke"]);
    // Its middle is hidden, its width reaches out.
    expect(line(410, 110, 2)()).toEqual([]);
    expect(line(410, 110, 30)()).toEqual(["stroke"]);
    expect(
      drawn((to) => {
        to.beginPath();
        to.arc(400, 200, 40, 0, 7);
        to.fill();
        to.beginPath();
        to.arc(400, 200, 140, 0, 7);
        to.fill();
      }),
    ).toEqual(["fill"]);
  });

  it("draws what it can't follow: a Path2D, a rounded corner, an older path", () => {
    expect(drawn((to) => to.fill({} as Path2D))).toEqual(["fill"]);
    expect(drawn((to) => to.fill())).toEqual(["fill"]);
    expect(
      drawn((to) => {
        to.beginPath();
        to.moveTo(400, 200);
        to.arcTo(410, 200, 410, 210, 5);
        to.fill();
      }),
    ).toEqual(["fill"]);
  });

  it("fills the whole canvas in the pieces that show, each pixel once", () => {
    const pieces = piecesRound(HIDDEN, 800, 400),
      times = new Uint8Array(800 * 400);
    for (const p of pieces)
      for (let y = p.top; y < p.bottom; y++)
        for (let x = p.left; x < p.right; x++) times[y * 800 + x]++;
    for (let y = 0; y < 400; y++)
      for (let x = 0; x < 800; x++) {
        const hidden = x >= 50 && x < 750 && y >= 100 && y < 380;
        if (times[y * 800 + x] !== (hidden ? 0 : 1))
          expect.fail(`pixel ${x},${y} is drawn ${times[y * 800 + x]} times`);
      }
    // What covers all of the hidden part is drawn once in each.
    expect(drawn((to) => to.fillRect(0, 0, 800, 400))).toHaveLength(4);
    place(2);
    expect(drawn((to) => to.drawImage(picture(400, 200), 0, 0))).toHaveLength(
      4,
    );
    expect(drawn((to) => to.fillRect(0, 0, 400, 100))).toHaveLength(1);
  });

  it("gives the canvas back as it was, whatever the drawing does", () => {
    const on = g(),
      own = () => {};
    on.drawImage = own;
    expect(() =>
      drawAllBut(on, HIDDEN, () => {
        throw new Error("a drawing failed");
      }),
    ).toThrow("a drawing failed");
    expect(on.drawImage).toBe(own);
    expect(Object.keys(on)).not.toContain("fill");
  });
});
