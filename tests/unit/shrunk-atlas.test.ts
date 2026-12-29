import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { drawPieceAtShare } from "../../apps/client/src/animation/shrunk-atlas";

// A Keeper small in a comic (Lumiwick far up in chapter 6, 45 px tall) was
// drawn five times smaller than its atlas: the canvas skipped the pixels
// between, and its outlines came out in steps (22 Dec 2026).

interface Drawn {
  image: unknown;
  at: number[];
}
class FakeCanvas {
  width = 0;
  height = 0;
  drawn: Drawn[] = [];
  getContext() {
    return {
      drawImage: (image: unknown, ...at: number[]) =>
        this.drawn.push({ image, at }),
      fillRect: () => {},
    };
  }
}

const ATLAS = { width: 2048, height: 1000 };
const BODY = { name: "body" };
const frame = (
  x: number,
  y: number,
  w: number,
  h: number,
  source: unknown,
) => ({
  source,
  cutX: x,
  cutY: y,
  cutWidth: w,
  cutHeight: h,
  realWidth: w,
  x: 0,
  y: 0,
  canvasData: { x, y, width: w, height: h },
});
const atlas = () => {
  const source = { image: ATLAS, ...ATLAS, resolution: 1 };
  const frames: Record<string, ReturnType<typeof frame>> = {
    body: frame(10, 20, 400, 200, source),
    mouth: frame(412, 20, 80, 40, source),
  };
  return {
    source,
    frames,
    texture: {
      has: (name: string) => name in frames,
      get: (name: string) => frames[name],
    } as never,
  };
};
/** The size a frame is drawn at, as Phaser's canvas renderer works it out. */
const drawnSize = (f: ReturnType<typeof frame>) => {
  const { resolution } = f.source as { resolution: number };
  return [f.cutWidth / resolution, f.cutHeight / resolution];
};
const pictureOf = (f: ReturnType<typeof frame>) =>
  (f.source as { image: unknown }).image;

describe("an atlas's frames drawn small", () => {
  beforeEach(() =>
    vi.stubGlobal("document", { createElement: () => new FakeCanvas() }),
  );
  afterEach(() => vi.unstubAllGlobals());

  it("draws each frame from a copy of its own, at the size it had", () => {
    const { texture, frames } = atlas();
    drawPieceAtShare(texture, BODY, 0.25);
    const copy = pictureOf(frames.body) as FakeCanvas;
    expect([copy.width, copy.height]).toEqual([100, 50]);
    expect(drawnSize(frames.body)).toEqual([400, 200]);
    // Its own picture starts at its corner: no neighbor's edge is in it.
    expect(frames.body.canvasData).toMatchObject({ x: 0, y: 0 });
    expect(frames.body.realWidth).toBe(400);
    // The one not named is drawn as it was.
    expect(pictureOf(frames.mouth)).toBe(ATLAS);
  });

  it("goes back to the atlas at its full size", () => {
    const { texture, frames, source } = atlas();
    drawPieceAtShare(texture, BODY, 0.25);
    const copy = pictureOf(frames.body) as FakeCanvas;
    drawPieceAtShare(texture, BODY, 1);
    expect(frames.body.source).toBe(source);
    expect(frames.body.cutWidth).toBe(400);
    expect(frames.body.canvasData).toEqual({
      x: 10,
      y: 20,
      width: 400,
      height: 200,
    });
    expect(copy.width, "the copy gives its memory back").toBe(0);
  });

  it("shrinks from the atlas again, not from the last copy", () => {
    const { texture, frames } = atlas();
    drawPieceAtShare(texture, BODY, 0.25);
    drawPieceAtShare(texture, BODY, 0.5);
    const copy = pictureOf(frames.body) as FakeCanvas;
    expect([copy.width, copy.height]).toEqual([200, 100]);
    expect(drawnSize(frames.body)).toEqual([400, 200]);
  });

  // Lumiwick far up in an orange sky lost its orange arms (22 Dec 2026).
  it("draws a dark edge all round, and the piece where it was", () => {
    const { texture, frames } = atlas();
    const edge = { color: "#000", width: 8 };
    drawPieceAtShare(texture, BODY, 0.25, edge);
    const { x, y } = frames.body;
    const [w, h] = drawnSize(frames.body);
    expect(-x, "room for the edge").toBeGreaterThanOrEqual(edge.width);
    expect([x + w, y + h]).toEqual([400 - x, 200 - y]);
    const copy = pictureOf(frames.body) as FakeCanvas;
    const last = copy.drawn.at(-1)!;
    expect(last.at, "the piece lies over its edge").toEqual([
      -x * 0.25,
      -y * 0.25,
    ]);
    const reach = copy.drawn.slice(0, -1).map(({ at }) => at[0] - last.at[0]);
    expect(Math.min(...reach)).toBeCloseTo(-2);
    expect(Math.max(...reach)).toBeCloseTo(2);

    drawPieceAtShare(texture, BODY, 0.25);
    expect([frames.body.x, frames.body.y]).toEqual([0, 0]);
    expect(drawnSize(frames.body)).toEqual([400, 200]);
  });

  // The 2.0 Keepers' pages cut a piece in cells: shrunk one by one, the
  // background showed through where they met (29 Dec 2026).
  it("puts a piece in cells together, whole, in its first one", () => {
    const { texture, frames, source } = atlas();
    const piece = { name: "body", cells: [{ name: "mouth", dx: 400, dy: 60 }] };
    drawPieceAtShare(texture, piece, 0.5);
    const copy = pictureOf(frames.body) as FakeCanvas;
    expect([copy.width, copy.height]).toEqual([240, 100]);
    expect(drawnSize(frames.body)).toEqual([480, 200]);
    expect([frames.body.x, frames.body.y]).toEqual([0, 0]);
    expect(pictureOf(frames.mouth), "drawn with the first").not.toBe(copy);
    expect((pictureOf(frames.mouth) as FakeCanvas).drawn).toEqual([]);

    drawPieceAtShare(texture, piece, 1);
    for (const f of [frames.body, frames.mouth]) expect(f.source).toBe(source);
    expect(drawnSize(frames.mouth)).toEqual([80, 40]);
  });

  // Phaser never draws an image made on a frame without a size, even once the
  // frame has one again (TextureCrop.setFrame): Cragmuff, small in one panel,
  // stood in the next without its wool and half its crown (29 Dec 2026).
  it("leaves a cell drawn with the first one a size", () => {
    const { texture, frames } = atlas();
    const piece = { name: "body", cells: [{ name: "mouth", dx: 400, dy: 60 }] };
    drawPieceAtShare(texture, piece, 0.5);
    const { width, height } = frames.mouth.canvasData;
    for (const size of [...drawnSize(frames.mouth), width, height])
      expect(size).toBeGreaterThan(0);
  });

  it("puts a cell that starts before the first one in its place", () => {
    const { texture, frames } = atlas();
    const cells = [{ name: "mouth", dx: -80, dy: -10 }];
    drawPieceAtShare(texture, { name: "body", cells }, 0.5);
    expect(drawnSize(frames.body)).toEqual([480, 210]);
    expect([frames.body.x, frames.body.y]).toEqual([-80, -10]);
  });

  it("leaves a piece that has no frame alone", () => {
    const { texture } = atlas();
    expect(() =>
      drawPieceAtShare(texture, { name: "nothing" }, 0.5),
    ).not.toThrow();
  });

  it("keeps the copy it has when the share is the same", () => {
    const { texture, frames } = atlas();
    drawPieceAtShare(texture, BODY, 0.25);
    const copy = pictureOf(frames.body);
    drawPieceAtShare(texture, BODY, 0.25);
    expect(pictureOf(frames.body)).toBe(copy);
  });
});
