/** A thing painted once that gives a small hop where it comes down keeps its
 *  painting: only its dark line is a new one in every frame. (Told otherwise,
 *  the page threw the spoon's painting away, and shot 51 could not be filmed.) */
import { expect, test, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));
vi.mock("../../scripts/series/engine/studio", () => ({
  BODY_ART_IN_RIG: 0.43,
  RIG_TALL: 85,
}));
const LINE = { canvas: {}, x: 0, y: 0, w: 10, h: 10 };
vi.mock("../../scripts/series/episodes/ep3/roof/contact", () => {
  const contact = () => ({ line: LINE, lowest: 0.1 });
  return { contactNow: contact, contactUnder: contact, touching: () => 1 };
});
vi.mock("../../scripts/series/engine/paint", () => ({
  newCanvas: () => ({
    canvas: {},
    c: {
      createRadialGradient: () => ({ addColorStop: () => undefined }),
      fillRect: () => undefined,
    },
  }),
}));

test("only the dark line of a thing that hops is painted anew", async () => {
  const { resting } =
      await import("../../scripts/series/episodes/ep3/roof/on-ground"),
    { facing } = await import("../../scripts/series/episodes/ep3/roof/views"),
    spoon = { canvas: {}, x: -5, y: -5, w: 10, h: 10 } as never,
    pieces = resting(facing(6, 3, { y: 2, horizon: 620 }), spoon, {
      ...{ who: "spoon", spot: { x: 6, y: 2 }, shadow: [30, 16] },
      lifted: 0.03,
    }),
    of = (canvas: unknown) => pieces.find(({ art }) => art === canvas);
  expect(of((spoon as typeof LINE).canvas)?.moves).toBeFalsy();
  expect(of(LINE.canvas)?.moves).toBe(true);
});
