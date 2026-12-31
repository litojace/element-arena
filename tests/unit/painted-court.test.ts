import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BLOCK_PAD,
  COURT_APRON,
  COURT_BEYOND,
  STANDS,
  SURROUND_RECT,
} from "../../apps/client/src/arena-courts";
import {
  CourtPictures,
  paintedCourt,
} from "../../apps/client/src/courts/painted/court-pictures";
import frame from "../../apps/client/src/courts/painted/sandstorm-canyon/frame.json";
import { ARENAS, RULES } from "../../packages/shared/src/index";

// A court drawn from painted pictures (scripts/court-blender): its pictures
// fit the court the game plays on, and one that is missing never stops a match.
const URLS = { court: "court", beyond: "beyond", around: "a", blocks: "b" };
const canvas = () => {
  const drawn: unknown[][] = [],
    filled: unknown[][] = [];
  const c = {
    drawImage: (...of: unknown[]) => drawn.push(of.slice(1)),
    fillRect: (...of: unknown[]) => filled.push(of),
  } as unknown as CanvasRenderingContext2D;
  return { c, drawn, filled };
};

describe("the painted Sandstorm Canyon", () => {
  it("is cut for the court as the game lays it out", () => {
    expect(frame).toMatchObject({
      width: RULES.width,
      height: RULES.height,
      stands: STANDS,
      apron: COURT_APRON,
      beyond: COURT_BEYOND,
      surround: SURROUND_RECT,
      pad: BLOCK_PAD,
    });
  });

  it("has a picture for each piece of cover, in its footprint's shape", () => {
    const cover = ARENAS["sandstorm-canyon"].obstacles;
    expect(frame.blocks).toHaveLength(cover.length);
    cover.forEach(({ w, h }, i) => {
      const picture = frame.blocks[i]!;
      expect(picture.w / picture.h).toBeCloseTo(
        (w + BLOCK_PAD * 2) / (h + BLOCK_PAD * 2),
        2,
      );
    });
  });
});

describe("a painted court's pictures", () => {
  let broken: string[];
  beforeEach(() => {
    broken = [];
    vi.stubGlobal(
      "HTMLImageElement",
      class {
        src = "";
        decode() {
          return broken.includes(this.src)
            ? Promise.reject(new Error("offline"))
            : Promise.resolve();
        }
      },
    );
    vi.stubGlobal("Image", HTMLImageElement);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("load once, are drawn in place, and are let go", async () => {
    const pictures = new CourtPictures("test", URLS, "#123456"),
      art = paintedCourt(pictures, frame);
    expect(pictures.ready()).toBe(false);
    await vi.waitFor(() => expect(pictures.ready()).toBe(true));
    const { c, drawn, filled } = canvas(),
      foot = { x: 480, y: 380, w: 80, h: 100 },
      at = frame.blocks[0]!;
    art.stands(c);
    art.block(c, foot, 0, false);
    const d = frame.density;
    expect(drawn).toEqual([
      [0, 0, 1600 * d, STANDS * d, 0, 0, 1600, STANDS],
      [at.x, at.y, at.w, at.h, 466, 366, 108, 128],
    ]);
    expect(filled).toEqual([]);
    pictures.drop();
    expect(pictures.ready()).toBe(false);
  });

  it("show plain ground where one didn't load, and say which", async () => {
    broken = ["court"];
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    const pictures = new CourtPictures("test", URLS, "#123456");
    pictures.ready();
    await vi.waitFor(() => expect(pictures.ready()).toBe(true));
    expect(said.mock.calls[0]![0]).toContain('court "test": picture "court"');
    const { c, drawn, filled } = canvas();
    paintedCourt(pictures, frame).floor(c, { obstacles: [], hazards: [] });
    expect(drawn).toEqual([]);
    expect(filled).toEqual([[0, 0, 1600, 900]]);
  });
});
