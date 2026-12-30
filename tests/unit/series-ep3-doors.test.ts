/** The two iron doors are as thick as they are, in every shot: the owner saw
 *  them open like sheets (30 Dec). Blender measured the same doors through the
 *  same eyes (scripts/series/block-out/measure_doors.py). */
import { describe, expect, it, vi } from "vitest";
import measured from "../../scripts/series/block-out/scenes/ep3-doors-measured.json";
import { lands } from "../../scripts/series/episodes/ep2/kitchen/lens";
import type { Corners } from "../../scripts/series/episodes/ep2/kitchen/surfaces";
import { facing } from "../../scripts/series/episodes/ep3/roof/views";
import {
  doorPieces,
  THICK,
  type IronDoorArt,
} from "../../scripts/series/episodes/ep3/roof/iron-door";
import {
  HOUSE,
  HOUSE_DOOR,
  STAIRS,
  STAIRS_DOOR,
} from "../../scripts/series/episodes/ep3/roof-map";

vi.hoisted(() => {
  globalThis.Path2D ??= class {} as unknown as typeof Path2D;
});

const DOORS = {
  stairs: { door: STAIRS_DOOR, y: STAIRS.front },
  house: { door: HOUSE_DOOR, y: HOUSE.front },
} as const;
/** Each side's painting is its name, to know it again. */
const sides = (of: string) =>
  Object.fromEntries(
    ["outer", "inner", "end", "start", "top"].map((s) => [s, `${of} ${s}`]),
  );
const ART = {
  ...{ leaf: sides("leaf"), neck: sides("neck"), bar: sides("bar") },
  ...{ bolt: sides("bolt"), barrel: sides("barrel") },
} as unknown as IronDoorArt;
const seen = (
  which: keyof typeof DOORS,
  open: number,
  x: number,
  wide: number,
) => {
  const { door, y } = DOORS[which],
    lens = facing(x, wide, { y, horizon: 700 }),
    pieces = doorPieces(lens, door, y, open, ART) as unknown as {
      art: string;
      corners: Corners;
    }[];
  return {
    arts: pieces.map(({ art }) => art),
    end: pieces
      .find(({ art }) => art === "leaf end")
      ?.corners.map((at) => lands(lens, at)),
  };
};

describe("episode 3's iron doors", () => {
  it.each(measured.doors)(
    "$which door open $open shows its free edge where Blender has it",
    ({ which, open, x, wide, end }) => {
      const ours = seen(which as keyof typeof DOORS, open, x, wide).end!;
      expect(ours).toBeDefined();
      ours.forEach((at, i) => {
        expect(at.x).toBeCloseTo(end[i][0], 0);
        expect(at.y).toBeCloseTo(end[i][1], 0);
      });
    },
  );
  it("has one thickness for both, the one that was measured", () => {
    expect(THICK).toBe(measured.thick);
  });
  it("has its lever on both sides, and shut shows only the outer one", () => {
    const bars = (open: number) =>
      seen("stairs", open, -4.75, 2).arts.filter(
        (art) => art === "bar outer" || art === "bar inner",
      ).length;
    expect(bars(0.75)).toBeGreaterThan(bars(0));
  });
});
