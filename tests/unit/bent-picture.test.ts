import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  bendLike,
  bendPicture,
  bentAside,
} from "../../apps/client/src/animation/bent-picture";
import { bendOf } from "../../apps/client/src/animation/tail-bend";

const BEND = bendOf("pyranda")!;

/**
 * A bent tail's outline runs on without a break (owner, 1 Jan: a trial cut it
 * in two at its middle and turned the upper half, and its outline broke
 * there). So every strip of the picture begins where the last one ended, in
 * the picture and where it is drawn.
 */

type Point = [x: number, y: number];

/** Phaser's 2D matrix, as far as a picture needs it. */
class Matrix {
  a = 1;
  b = 0;
  c = 0;
  d = 1;
  e = 0;
  f = 0;
  applyITRS(x: number, y: number, turn: number, sx: number, sy: number) {
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    return this.take(c * sx, s * sx, -s * sy, c * sy, x, y);
  }
  copyFrom(m: Matrix) {
    return this.take(m.a, m.b, m.c, m.d, m.e, m.f);
  }
  multiply(m: Matrix, out: Matrix) {
    const { a, b, c, d, e, f } = this;
    out.take(
      a * m.a + c * m.b,
      b * m.a + d * m.b,
      a * m.c + c * m.d,
      b * m.c + d * m.d,
      a * m.e + c * m.f + e,
      b * m.e + d * m.f + f,
    );
    // (Phaser answers with the numbers, not the matrix.)
    return [out.a, out.b, out.c, out.d, out.e, out.f];
  }
  getX = (x: number, y: number) => x * this.a + y * this.c + this.e;
  getY = (x: number, y: number) => x * this.b + y * this.d + this.f;
  setToContext() {}
  private take(...m: [number, number, number, number, number, number]) {
    [this.a, this.b, this.c, this.d, this.e, this.f] = m;
    return this;
  }
}

const camera = {
  alpha: 1,
  scrollX: 0,
  scrollY: 0,
  matrix: new Matrix(),
  addToRenderList() {},
};

function picture(own: object = {}) {
  const frame = {
    u0: 0.25,
    u1: 0.5,
    v0: 0.1,
    v1: 0.9,
    cutWidth: 80,
    cutHeight: 160,
    source: { resolution: 1, image: "tail" },
    canvasData: { x: 0, y: 0 },
  };
  return {
    x: 300,
    y: 200,
    rotation: 0,
    scaleX: 0.5,
    scaleY: 0.5,
    originX: 0.2,
    originY: 0.9,
    width: 80,
    height: 160,
    alpha: 1,
    flipX: false,
    scrollFactorX: 1,
    scrollFactorY: 1,
    tintTopLeft: 0xffffff,
    frame,
    getLocalTransformMatrix: () => new Matrix(),
    renderWebGL: vi.fn(),
    renderCanvas: vi.fn(),
    ...own,
  } as any;
}

interface Strip {
  corners: [tl: Point, bl: Point, br: Point, tr: Point];
  u: Point;
  v: Point;
}
/** The strips `image` is drawn in with WebGL. */
function strips(image: any): Strip[] {
  const drawn: Strip[] = [],
    pipeline = {
      setGameObject: () => 0,
      batchQuad: (_: unknown, ...n: number[]) => {
        const at = (i: number): Point => [n[i]!, n[i + 1]!];
        drawn.push({
          corners: [at(0), at(2), at(4), at(6)],
          u: [n[8]!, n[10]!],
          v: [n[9]!, n[11]!],
        });
        return false;
      },
    },
    pipelines = { set: () => pipeline, preBatch() {}, postBatch() {} };
  image.renderWebGL({ pipelines }, image, camera);
  return drawn;
}
const near = (a: Point, b: Point) =>
  Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-9;

describe("a picture drawn bent in a battle", () => {
  it("is drawn by Phaser as ever while it is straight", () => {
    const image = picture(),
      { renderWebGL } = image;
    bendPicture(image, BEND, 0);
    expect(image.renderWebGL).toBe(renderWebGL);
    bendPicture(image, BEND, 0.2);
    bendPicture(image, BEND, 0);
    expect(strips(image)).toEqual([]);
    expect(renderWebGL).toHaveBeenCalledOnce();
  });

  it.each([
    ["upright", {}],
    ["turned", { rotation: 0.4 }],
    ["mirrored", { flipX: true, rotation: -0.3 }],
  ])("has strips that join, and all of it: %s", (_, own) => {
    const image = picture(own);
    bendPicture(image, BEND, 0.2);
    const drawn = strips(image);
    drawn.forEach(({ corners: [tl, , , tr], v }, i) => {
      if (!i) return;
      const [, bl, br] = drawn[i - 1]!.corners;
      expect(near(tl, bl) && near(tr, br)).toBe(true);
      expect(v[0]).toBe(drawn[i - 1]!.v[1]);
    });
    expect(drawn[0]!.v[0]).toBe(image.frame.v0);
    expect(drawn.at(-1)!.v[1]).toBeCloseTo(image.frame.v1, 12);
  });

  it("turns from one strip to the next by less than an eye sees", () => {
    const image = picture();
    bendPicture(image, BEND, 0.2);
    const turns = strips(image).map(({ corners: [tl, bl] }) =>
      Math.atan2(tl[0] - bl[0], bl[1] - tl[1]),
    );
    turns.forEach((turn, i) => {
      if (i) expect(Math.abs(turn - turns[i - 1]!)).toBeLessThan(0.025);
    });
    expect(turns[0]).toBeGreaterThan(0.15);
  });

  it("leans to the same side mirrored or not, its root where it was", () => {
    for (const flipX of [false, true]) {
      const image = picture({ flipX });
      bendPicture(image, BEND, 0.2);
      const drawn = strips(image),
        left = 300 - 0.2 * 80 * 0.5;
      expect(drawn.at(-1)!.corners[1][0]).toBeCloseTo(left, 9);
      expect(drawn[0]!.corners[0][0]).toBeGreaterThan(left + 4);
      expect(drawn[0]!.u).toEqual(flipX ? [0.5, 0.25] : [0.25, 0.5]);
    }
  });

  it("takes along what is drawn over it, and what leaves its tip", () => {
    const image = picture(),
      light = picture();
    bendPicture(image, BEND, 0.2);
    bendLike(light, image);
    expect(strips(light)).toEqual(strips(image));
    const tip = bentAside(image, -0.9 * image.height);
    expect(300 - 8 + tip * 0.5).toBeCloseTo(strips(image)[0]!.corners[0][0], 9);
    expect(bentAside(image, 0)).toBeLessThan(0.1);
    expect(bentAside(picture(), -100)).toBe(0);
  });
});

describe("a picture drawn bent on a stage", () => {
  /** What the sheet is painted with: each strip's rows, and where a row of the
   *  picture's left edge lands. */
  let rows: { top: number; end: number; edge(y: number): number }[] = [],
    m = [1, 0, 0, 1, 0, 0],
    /** What was wiped of it first. */
    cleared: number[] = [];
  const g = {
      setTransform: (...to: number[]) => void (m = to),
      clearRect: (...box: number[]) => void (cleared = box),
      drawImage: (...n: any[]) => {
        const [, sx, sy, sw, sh, x, y, w, h] = n,
          [a, , c, , e] = m as [number, number, number, number, number];
        // The picture's own pixels, row for row.
        expect([sx, sy, sw, sh]).toEqual([x, y, w, h]);
        expect(Number.isInteger(y) && Number.isInteger(h)).toBe(true);
        rows.push({ top: y, end: y + h, edge: (at) => a! * x + c! * at + e! });
      },
    },
    sheet = { width: 0, height: 0, getContext: () => g };
  // (The module keeps the one it makes.)
  beforeEach(() => void (rows = []));
  vi.stubGlobal("document", { createElement: () => sheet });

  function painted(own: object) {
    const image = picture(own),
      stage = { save() {}, restore() {}, drawImage: vi.fn() };
    bendPicture(image, BEND, 0.2);
    image.renderCanvas(
      { currentContext: stage, blendModes: [] },
      image,
      camera,
    );
    return { rows, drawn: stage.drawImage.mock.calls };
  }

  it.each([false, true])("has strips that join (mirrored: %s)", (flipX) => {
    const { rows, drawn } = painted({ flipX });
    rows.forEach(({ top, edge }, i) => {
      if (!i) return expect(top).toBe(0);
      const last = rows[i - 1]!;
      expect(top).toBe(last.end);
      expect(edge(top)).toBeCloseTo(last.edge(top), 9);
    });
    expect(rows.at(-1)!.end).toBe(160);
    // All of it has room on the sheet.
    for (const { top, edge } of rows) {
      const ends = [edge(top), edge(top) + (flipX ? -80 : 80)];
      expect(Math.min(...ends)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...ends)).toBeLessThanOrEqual(sheet.width);
    }
    expect(drawn).toHaveLength(1);
  });

  it("leaves nothing on the sheet of a bigger tail before it", () => {
    // (Drawn smaller, a copy takes in pixels from past its edge: a line lay
    // over the shadow, 1 Jan, and after a fighter's page the Shop's tails had
    // specks of that one's, 2 Jan.)
    const tail = (cutWidth: number, cutHeight: number) =>
      painted({ frame: { ...picture().frame, cutWidth, cutHeight } }).drawn[0]!;
    const [, , , wide, h] = tail(160, 320);
    tail(80, 160);
    expect(cleared.slice(0, 2)).toEqual([0, 0]);
    expect(cleared[2]).toBeGreaterThan(wide);
    expect(cleared[3]).toBeGreaterThan(h);
  });

  it("is as large from a sharper texture as from a plain one", () => {
    const plain = painted({}).drawn[0]!,
      sharp = painted({
        frame: {
          ...picture().frame,
          cutWidth: 160,
          cutHeight: 320,
          source: { resolution: 2, image: "tail" },
        },
      }).drawn[0]!;
    plain
      .slice(-4)
      .forEach((n: number, i: number) =>
        expect(Math.abs(sharp.at(i - 4) - n)).toBeLessThan(1.01),
      );
  });
});
