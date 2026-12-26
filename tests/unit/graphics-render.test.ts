import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it, vi } from "vitest";
import { commandDrawer } from "../../apps/client/src/graphics-list/draw-commands";
import { roundCut } from "../../apps/client/src/graphics-list/round-cut";
import {
  TransformMatrix,
  phaserLib,
  pipeline as phaserPipeline,
} from "./phaser-pipeline";

/** Just enough of Phaser for the renderer: a 2D affine matrix and tints. */
class Matrix {
  a = 1;
  b = 0;
  c = 0;
  d = 1;
  e = 0;
  f = 0;
  constructor(a = 1, b = 0, c = 0, d = 1, e = 0, f = 0) {
    Object.assign(this, { a, b, c, d, e, f });
  }
  loadIdentity() {
    Object.assign(this, { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
    return this;
  }
  multiply(m: Matrix, out: Matrix) {
    const { a, b, c, d, e, f } = this;
    out.a = m.a * a + m.b * c;
    out.b = m.a * b + m.b * d;
    out.c = m.c * a + m.d * c;
    out.d = m.c * b + m.d * d;
    out.e = m.e * a + m.f * c + e;
    out.f = m.e * b + m.f * d + f;
    return out;
  }
  scale(x: number, y: number) {
    this.a *= x;
    this.b *= x;
    this.c *= y;
    this.d *= y;
    return this;
  }
  translate(x: number, y: number) {
    this.e += this.a * x + this.c * y;
    this.f += this.b * x + this.d * y;
    return this;
  }
  rotate() {
    return this;
  }
  copyToArray() {
    return [this.a, this.b, this.c, this.d, this.e, this.f];
  }
  copyFromArray(v: number[]) {
    [this.a, this.b, this.c, this.d, this.e, this.f] = v;
    return this;
  }
}
let calc = new Matrix();
const require = createRequire(import.meta.url);
const Earcut = require("phaser/src/geom/polygon/Earcut");
vi.mock("phaser", () => ({
  default: {
    VERSION: "3.90.0",
    GameObjects: {
      Components: { TransformMatrix: Matrix },
      GetCalcMatrix: () => ({ calc }),
      Graphics: { prototype: {} },
    },
    Geom: { Polygon: { Earcut } },
    Renderer: {
      WebGL: { Utils: { getTintAppendFloatAlpha: (c: number) => c } },
    },
  },
}));

const { GRAPHICS_RENDER_PHASER, installGraphicsRenderer, renderGraphics } =
  await import("../../apps/client/src/graphics-render");
const { COMMAND, numbersAfter } =
  await import("../../apps/client/src/graphics-list/commands");
const { ARC_TOLERANCE, arcSegments } =
  await import("../../apps/client/src/graphics-list/arc-segments");
const { convexPoints: convexPath } = await import("./convex-points");
const { ellipsePoints, MOST_SCALE } =
  await import("../../apps/client/src/graphics-list/paths");
const Phaser = (await import("phaser")).default as any;

/** Phaser's own drawing call `name`, with the ones it calls itself. */
function phasersOwn(name: string) {
  const source = readFileSync(
    "node_modules/phaser/src/gameobjects/graphics/Graphics.js",
    "utf8",
  );
  return new Function(
    "Commands",
    `return { ${[
      ...["beginPath", "closePath", "moveTo", "lineTo"],
      ...["fillPath", "strokePath", name],
    ]
      .map(
        (n) =>
          source.match(new RegExp(`    ${n}: function[^]*?\\n    \\}`))![0],
      )
      .join(",")} }`,
  )(COMMAND);
}

/** An empty layer of a battle: WebGL draws it. */
const battleLayer = () => ({
  commandBuffer: [] as number[],
  scene: { sys: { game: { renderer: { type: 2 } } } },
});
const pts = (xy: number[][]) => xy.map(([x, y]) => ({ x, y }));
describe("the Graphics renderer copied from Phaser", () => {
  it("is installed only on the Phaser version it was copied from", () => {
    // Upgrading Phaser? Compare its GraphicsWebGLRenderer.js with
    // graphics-render.ts, carry any change over, then update the version.
    const installedPhaser = JSON.parse(
      readFileSync("node_modules/phaser/package.json", "utf8"),
    ).version;
    expect(installedPhaser).toBe(GRAPHICS_RENDER_PHASER);
  });

  it("uses Phaser's own command codes", () => {
    const source = readFileSync(
      "node_modules/phaser/src/gameobjects/graphics/Commands.js",
      "utf8",
    );
    const codes = Object.fromEntries(
      [...source.matchAll(/^\s*([A-Z_]+):\s*(\d+)/gm)].map((m) => [
        m[1],
        Number(m[2]),
      ]),
    );
    expect(codes).toMatchObject({
      ARC: 0,
      BEGIN_PATH: 1,
      CLOSE_PATH: 2,
      FILL_RECT: 3,
      LINE_TO: 4,
      MOVE_TO: 5,
      LINE_STYLE: 6,
      FILL_STYLE: 7,
      FILL_PATH: 8,
      STROKE_PATH: 9,
      FILL_TRIANGLE: 10,
      STROKE_TRIANGLE: 11,
      SAVE: 14,
      RESTORE: 15,
      TRANSLATE: 16,
      SCALE: 17,
      ROTATE: 18,
      GRADIENT_FILL_STYLE: 21,
      GRADIENT_LINE_STYLE: 22,
    });
  });
});

describe("arc segments", () => {
  it("keeps every circle within the tolerance of its true curve", () => {
    for (const r of [1, 3, 10, 40, 100, 300, 1000]) {
      const n = arcSegments(r);
      const sagitta = r * (1 - Math.cos(Math.PI / n));
      if (n < 100) expect(sagitta).toBeLessThanOrEqual(ARC_TOLERANCE + 1e-9);
      expect(n).toBeGreaterThanOrEqual(8);
      expect(n).toBeLessThanOrEqual(100);
    }
    // A spark is eight segments, not Phaser's hundred.
    expect(arcSegments(3)).toBe(8);
    expect(arcSegments(100)).toBeLessThan(50);
  });
});

describe("ellipse points", () => {
  it("gives a drop fewer than Phaser's 32, within the tolerance on a sharp screen", () => {
    expect(ellipsePoints(1, 1)).toBe(8);
    expect(ellipsePoints(3, 2)).toBe(11);
    expect(ellipsePoints(300, 100)).toBe(32);
    for (let width = 0.5; ellipsePoints(width, 4) < 32; width += 0.5) {
      const away = 1 - Math.cos(Math.PI / ellipsePoints(width, 4));
      expect(((MOST_SCALE * width) / 2) * away).toBeLessThanOrEqual(
        ARC_TOLERANCE + 1e-9,
      );
    }
  });
});

describe("convex paths", () => {
  const circle = (n: number) =>
    pts(
      Array.from({ length: n }, (_, i) => [
        Math.cos((i / n) * Math.PI * 2) * 50,
        Math.sin((i / n) * Math.PI * 2) * 50,
      ]),
    );
  it("finds circles, ellipses and boxes convex, either way round", () => {
    expect(convexPath(circle(24), 24)).toBe(true);
    const back = circle(24).reverse();
    expect(convexPath(back, 24)).toBe(true);
    expect(
      convexPath(
        pts([
          [0, 0],
          [10, 0],
          [10, 5],
          [0, 5],
        ]),
        4,
      ),
    ).toBe(true);
  });
  /** The same question answered by adding up the angle turned at each corner. */
  const turnsOnce = (points: { x: number; y: number }[]) => {
    const edges = points
      .map((p, i) => {
        const q = points[(i + 1) % points.length];
        return { x: q.x - p.x, y: q.y - p.y };
      })
      .filter((e) => Math.abs(e.x) + Math.abs(e.y) >= 1e-6);
    let sign = 0,
      turn = 0;
    for (const [i, b] of edges.entries()) {
      const a = edges.at(i - 1)!,
        cross = a.x * b.y - a.y * b.x,
        dot = a.x * b.x + a.y * b.y;
      if (
        Math.abs(cross) >
        1e-9 * Math.hypot(a.x, a.y) * Math.hypot(b.x, b.y)
      ) {
        if (sign && Math.sign(cross) !== sign) return false;
        sign = Math.sign(cross);
      } else if (dot < 0) return false;
      turn += Math.atan2(cross, dot);
    }
    return (
      edges.length >= 3 &&
      sign !== 0 &&
      Math.abs(Math.abs(turn) - Math.PI * 2) < 0.01
    );
  };
  it("answers as the angles do on random paths of every kind", () => {
    let seed = 20261222;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
      ring = (n: number, rounds = 1, rough = 0) => {
        const from = random() * 7,
          [w, h] = [1 + random() * 80, 1 + random() * 80];
        return Array.from({ length: n }, (_, i) => {
          const a = from + (i / n) * Math.PI * 2 * rounds,
            r = 1 + rough * (random() - 0.5);
          return [400 + Math.cos(a) * w * r, 300 + Math.sin(a) * h * r];
        });
      },
      kinds: Record<string, (n: number) => number[][]> = {
        round: (n) => ring(n),
        "round twice": (n) => ring(n, 2),
        rough: (n) => ring(n, 1, 0.5),
        // Corners on a small grid: many repeat, line up or cross.
        "on a grid": (n) =>
          Array.from({ length: n }, () => [
            Math.floor(random() * 5),
            Math.floor(random() * 5),
          ]),
        "points along its sides": (n) => {
          const corners = ring(n);
          return corners.flatMap((p, i) => {
            const q = corners[(i + 1) % n];
            return [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]];
          });
        },
        "every point twice": (n) => ring(n).flatMap((p) => [p, p]),
      };
    for (const [kind, make] of Object.entries(kinds)) {
      const seen = { convex: 0, not: 0 };
      for (let i = 0; i < 1500; i++) {
        const xy = make(3 + Math.floor(random() * 14));
        if (random() < 0.5) xy.push(xy[0]);
        if (random() < 0.5) xy.reverse();
        const path = pts(xy),
          convex = convexPath(path, path.length);
        expect(convex, `${kind}: ${JSON.stringify(xy)}`).toBe(turnsOnce(path));
        seen[convex ? "convex" : "not"]++;
      }
      expect(seen.convex + seen.not, kind).toBe(1500);
      if (kind === "on a grid" || kind === "rough") {
        expect(seen.convex, kind).toBeGreaterThan(0);
        expect(seen.not, kind).toBeGreaterThan(0);
      }
    }
  });
  it("tells a ring that goes round twice from one that goes round once", () => {
    const twice = pts(
      Array.from({ length: 23 }, (_, i) => [
        Math.cos((i * 4 * Math.PI) / 23) * 50,
        Math.sin((i * 4 * Math.PI) / 23) * 50,
      ]),
    );
    expect(convexPath(twice, 23)).toBe(false);
  });
  it("allows a closing point, repeats and straight runs", () => {
    const closed = pts([
      [0, 0],
      [5, 0],
      [10, 0],
      [10, 5],
      [10, 5],
      [0, 5],
      [0, 0],
    ]);
    expect(convexPath(closed, closed.length)).toBe(true);
  });
  it("sends concave, self-crossing and degenerate paths to earcut", () => {
    const l = pts([
      [0, 0],
      [10, 0],
      [10, 4],
      [4, 4],
      [4, 10],
      [0, 10],
    ]);
    expect(convexPath(l, l.length)).toBe(false);
    const star = pts(
      Array.from({ length: 5 }, (_, i) => [
        Math.cos((i * 4 * Math.PI) / 5) * 10,
        Math.sin((i * 4 * Math.PI) / 5) * 10,
      ]),
    );
    expect(convexPath(star, 5)).toBe(false);
    const bowtie = pts([
      [0, 0],
      [10, 10],
      [10, 0],
      [0, 10],
    ]);
    expect(convexPath(bowtie, 4)).toBe(false);
    expect(
      convexPath(
        pts([
          [0, 0],
          [5, 0],
          [10, 0],
        ]),
        3,
      ),
    ).toBe(false);
    expect(
      convexPath(
        pts([
          [1, 1],
          [1, 1],
          [1, 1],
        ]),
        3,
      ),
    ).toBe(false);
  });
});

describe("rendering", () => {
  const BYTES = 28,
    ROOM = 6000;
  /** A pipeline whose vertices can be read back: three to a triangle. */
  function pipeline() {
    const buffer = new ArrayBuffer(ROOM * BYTES),
      batch = { start: 0, count: 0 },
      f32 = new Float32Array(buffer);
    return {
      vertexCount: 0,
      vertexCapacity: ROOM,
      vertexViewF32: f32,
      vertexViewU32: new Uint32Array(buffer),
      currentBatch: batch,
      currentUnit: 0,
      fillTint: { TL: 0, TR: 0, BL: 0, BR: 0 },
      strokeTint: { TL: 0, TR: 0, BL: 0, BR: 0 },
      calcMatrix: new Matrix(),
      /** x0, y0, x1, y1, x2, y2 of each triangle. */
      get tris() {
        return Array.from({ length: this.vertexCount / 3 }, (_, i) =>
          [0, 7, 14].flatMap((v) => [f32[i * 21 + v], f32[i * 21 + v + 1]]),
        );
      },
      /** Each triangle's colour, at its first corner. */
      get tints() {
        return Array.from(
          { length: this.vertexCount / 3 },
          (_, i) => this.vertexViewU32[i * 21 + 6],
        );
      },
      /** The middle of a thin line, from its first point to its last. */
      get line() {
        const middle = (a: number[], b: number[], from: number) => [
          (a[from] + b[from]) / 2,
          (a[from + 1] + b[from + 1]) / 2,
        ];
        const { tris } = this,
          path: number[][] = [];
        for (let i = 0; i < tris.length; i += 2) {
          // Top left, bottom left, bottom right; top left, bottom right, top right.
          const [first, second] = [tris[i], tris[i + 1]];
          if (!i)
            path.push([(first[0] + first[2]) / 2, (first[1] + first[3]) / 2]);
          path.push(middle(first, second, 4));
        }
        return path;
      },
    };
  }
  function draw(commands: number[], scale = 1) {
    installGraphicsRenderer(Phaser);
    calc = new Matrix(scale, 0, 0, scale, 0, 0);
    const p = pipeline();
    const renderer = {
      pipelines: { set: () => p, preBatch() {}, postBatch() {} },
    };
    const camera = { alpha: 1, addToRenderList() {} };
    renderGraphics(
      renderer as any,
      { commandBuffer: commands, alpha: 1, pipeline: p } as any,
      camera as any,
    );
    return p;
  }
  const area = (tris: number[][]) =>
    tris.reduce(
      (sum, [x0, y0, x1, y1, x2, y2]) =>
        sum + Math.abs((x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)) / 2,
      0,
    );

  it("fills a circle as large as it is, in triangles sized to the screen", () => {
    // fillCircle(100, 100, 40): BEGIN_PATH, ARC, FILL_PATH.
    const circle = [1, 0, 100, 100, 40, 0, Math.PI * 2, 0, 0, 8];
    const small = draw(circle);
    const n = arcSegments(40);
    expect(small.tris).toHaveLength(n - 1);
    expect(area(small.tris)).toBeCloseTo(Math.PI * 40 * 40, -2);
    expect(area(small.tris) / (Math.PI * 1600)).toBeGreaterThan(0.99);
    // Drawn three times larger on screen, it gets more segments.
    const large = draw(circle, 3);
    expect(large.tris.length).toBe(arcSegments(120) - 1);
    expect(large.tris.length).toBeGreaterThan(small.tris.length);
    // Never more than Phaser's 100.
    expect(draw(circle, 100).tris.length).toBeLessThanOrEqual(100);
  });

  it("writes no triangle where a filled path comes back to its first point", () => {
    // A square, closed by a line to its first corner as fillPoints writes it.
    const square = [1, 5, 0, 0, 4, 10, 0, 4, 10, 10, 4, 0, 10, 4, 0, 0, 8];
    const { tris } = draw(square);
    expect(tris).toHaveLength(2);
    expect(area(tris)).toBe(100);
  });

  it("keeps a slice's centre and an arc's start and end exactly", () => {
    // slice(0, 0, 10, 0, PI/2): MOVE_TO centre, ARC, CLOSE_PATH, then stroke.
    const p = draw([1, 5, 0, 0, 0, 0, 0, 10, 0, Math.PI / 2, 0, 0, 2, 9]);
    const path = p.line;
    expect(path[0]).toEqual([0, 0]);
    expect(path[1][0]).toBeCloseTo(10);
    expect(path[1][1]).toBeCloseTo(0);
    expect(path.at(-2)![0]).toBeCloseTo(0);
    expect(path.at(-2)![1]).toBeCloseTo(10);
    expect(path.at(-1)![0]).toBeCloseTo(0);
    expect(path.at(-1)![1]).toBeCloseTo(0);
    for (const [x, y] of path.slice(1, -1))
      expect(Math.hypot(x, y)).toBeCloseTo(10, 5);
  });

  it("still cuts a concave shape with Phaser's earcut", () => {
    const l = [0, 0, 10, 0, 10, 4, 4, 4, 4, 10, 0, 10],
      cut: number[] = Earcut(l);
    const list = [1, 5, 0, 0, 4, 10, 0, 4, 10, 4, 4, 4, 4, 4, 4, 10, 4, 0, 10];
    const { tris } = draw([...list, 8]);
    expect(tris.flat()).toEqual(cut.flatMap((p) => [l[p * 2], l[p * 2 + 1]]));
    expect(area(tris)).toBe(64);
  });

  it("draws what Phaser's fillPoints and strokePoints draw, from one command each", () => {
    installGraphicsRenderer(Phaser);
    const { fillPoints, strokePoints } = Phaser.GameObjects.Graphics.prototype,
      drawer = commandDrawer(phaserLib),
      // The last leaves a hollow: it is cut, not fanned.
      shape = pts([
        [1, 2],
        [30, 4],
        [28, 40],
        [9, 12],
      ]);
    const vertices = (list: number[]) => {
      const { p, flushed } = phaserPipeline();
      // In a line of its own width; the path stays for a stroke that follows.
      drawer(
        [COMMAND.LINE_STYLE, 3, 0xffffff, 1, ...list, COMMAND.STROKE_PATH],
        p,
        new TransformMatrix(2, 0.1, -0.2, 1.5, 7, 9),
        0.8,
      );
      p.flush();
      return flushed;
    };
    for (const [name, ours] of [
      ["fillPoints", fillPoints],
      ["strokePoints", strokePoints],
    ] as const)
      for (const more of [[], [true], [false, true], [true, true, 2]]) {
        const a = { commandBuffer: [] as number[], ...phasersOwn(name) },
          b = battleLayer();
        a[name](shape, ...more);
        expect(ours.call(b, shape, ...more)).toBe(b);
        expect(numbersAfter(b.commandBuffer, 0)).toBe(
          b.commandBuffer.length - 1,
        );
        expect(vertices(a.commandBuffer)[0].vertices.length).toBeGreaterThan(0);
        expect(vertices(b.commandBuffer)).toEqual(vertices(a.commandBuffer));
      }
  });

  it("writes Phaser's arc and slice in numbers only", () => {
    // One true or false in a layer's list, and every number written after it
    // is an object of its own.
    installGraphicsRenderer(Phaser);
    const { arc, slice } = Phaser.GameObjects.Graphics.prototype;
    for (const [name, ours] of [
      ["arc", arc],
      ["slice", slice],
    ] as const)
      for (const more of [[], [true], [false, 0.02], [true, 0.5]]) {
        const a = { commandBuffer: [] as unknown[], ...phasersOwn(name) },
          b = battleLayer();
        a[name](1, 2, 30, 0.5, 2.5, ...more);
        expect(ours.call(b, 1, 2, 30, 0.5, 2.5, ...more)).toBe(b);
        expect(b.commandBuffer).toEqual(a.commandBuffer.map(Number));
        expect(b.commandBuffer.every((n) => typeof n === "number")).toBe(true);
      }
  });

  it("fills each triangle of a row where it belongs, in its own color", () => {
    // FILL_STYLE, two FILL_TRIANGLE, another FILL_STYLE and one more.
    const p = draw(
      [
        ...[7, 0xff0000, 1],
        ...[10, 0, 0, 10, 0, 0, 10],
        ...[10, 10, 0, 10, 10, 0, 10],
        ...[7, 0x0000ff, 1],
        ...[10, 1, 2, 3, 4, 5, 7],
        // What comes after a row is still read: fillCircle.
        ...[1, 0, 100, 100, 40, 0, Math.PI * 2, 0, 0, 8],
      ],
      2,
    );
    expect(p.tris.slice(0, 3)).toEqual([
      [0, 0, 20, 0, 0, 20],
      [20, 0, 20, 20, 0, 20],
      [2, 4, 6, 8, 10, 14],
    ]);
    expect(p.tris).toHaveLength(3 + arcSegments(80) - 1);
    expect(p.tints[0]).toBe(p.tints[1]);
    expect(p.tints[2]).not.toBe(p.tints[1]);
  });

  it("fills an ellipse as one command, with the corners of Phaser's path", () => {
    installGraphicsRenderer(Phaser);
    const g = battleLayer();
    Phaser.GameObjects.Graphics.prototype.fillEllipse.call(
      g,
      10,
      20,
      40,
      20,
      7,
    );
    expect(g.commandBuffer).toHaveLength(6);
    const drawn = phaserPipeline(),
      view = new TransformMatrix(2.5, 0.3, -0.2, 2.4, -40, 12.5);
    commandDrawer(phaserLib)(g.commandBuffer, drawn.p, view, 1);
    // Phaser: getPoints(7) round the ellipse, then fillPoints(points, true).
    const corner = (i: number) => {
      const a = (i / 7) * Math.PI * 2,
        x = 10 + 20 * Math.cos(a),
        y = 20 + 10 * Math.sin(a);
      return [x * 2.5 - y * 0.2 - 40, x * 0.3 + y * 2.4 + 12.5];
    };
    const expected = Array.from(roundCut(7)).flatMap(corner);
    const f32 = (drawn.p as any).vertexViewF32,
      count = (drawn.p as any).vertexCount;
    expect(count).toBe(15);
    expected.forEach((v, i) =>
      expect(f32[Math.floor(i / 2) * 7 + (i % 2)]).toBeCloseTo(v, 3),
    );
  });

  it("strokes an ellipse as a ring that meets itself, as wide as asked", () => {
    installGraphicsRenderer(Phaser);
    const g = battleLayer();
    g.commandBuffer.push(COMMAND.LINE_STYLE, 6, 0xffffff, 1);
    Phaser.GameObjects.Graphics.prototype.strokeEllipse.call(
      g,
      10,
      20,
      200,
      120,
      24,
    );
    const drawn = phaserPipeline();
    commandDrawer(phaserLib)(
      g.commandBuffer,
      drawn.p,
      new TransformMatrix(1, 0, 0, 1, 0, 0),
      1,
    );
    drawn.p.flush();
    // What was flushed is kept as the buffer's bits.
    const bits = drawn.flushed.flatMap((f) => [...f.vertices]),
      f32 = new Float32Array(Uint32Array.from(bits).buffer);
    // One quad a side, where a stroked path takes two.
    expect(f32).toHaveLength(24 * 6 * 7);
    const at = (v: number) => [f32[v * 7], f32[v * 7 + 1]],
      side = (i: number) => {
        const a = (i / 24) * Math.PI * 2;
        return [10 + 100 * Math.cos(a), 20 + 60 * Math.sin(a)];
      };
    for (let i = 0; i < 24; i++) {
      // Vertices 0 and 1 start a quad; 5 and 2 end it, where the next starts.
      const [outer, inner, innerEnd, outerEnd] = [0, 1, 2, 5].map((v) =>
          at(i * 6 + v),
        ),
        next = ((i + 1) % 24) * 6;
      expect(outerEnd[0]).toBeCloseTo(at(next)[0], 3);
      expect(outerEnd[1]).toBeCloseTo(at(next)[1], 3);
      expect(innerEnd[0]).toBeCloseTo(at(next + 1)[0], 3);
      expect(innerEnd[1]).toBeCloseTo(at(next + 1)[1], 3);
      const [x0, y0] = side(i),
        [x1, y1] = side(i + 1),
        off = ([x, y]: number[]) =>
          ((x1 - x0) * (y - y0) - (y1 - y0) * (x - x0)) /
          Math.hypot(x1 - x0, y1 - y0);
      for (const p of [outer, outerEnd]) expect(off(p)).toBeCloseTo(-3, 3);
      for (const p of [inner, innerEnd]) expect(off(p)).toBeCloseTo(3, 3);
    }
  });

  it("gives a small ellipse no more points than its size on this screen shows", () => {
    installGraphicsRenderer(Phaser);
    /** Triangles of a circle asked for with 32 points, `scale` px to a unit. */
    const triangles = (radius: number, scale: number) => {
      const g = battleLayer(),
        drawn = phaserPipeline();
      Phaser.GameObjects.Graphics.prototype.fillEllipse.call(
        g,
        0,
        0,
        radius * 2,
        radius * 2,
        32,
      );
      commandDrawer(phaserLib)(
        g.commandBuffer,
        drawn.p,
        new TransformMatrix(scale, 0, 0, scale, 0, 0),
        1,
      );
      drawn.p.flush();
      return (
        drawn.flushed.reduce((sum, f) => sum + f.vertices.length / 7, 0) / 3
      );
    };
    for (const [radius, scale] of [
      [2, 1.3],
      [9, 1.3],
      [9, 2.6],
    ]) {
      const n = triangles(radius, scale) + 2;
      expect(n).toBe(arcSegments(radius * scale));
      // Never a quarter of a pixel off the round it stands for.
      expect(radius * scale * (1 - Math.cos(Math.PI / n))).toBeLessThan(0.251);
    }
    expect(triangles(30, 4) + 2, "never more than asked").toBe(32);
  });
});
