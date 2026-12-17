import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  isPaintedFloor,
  isRaidArtwork,
  paintJobDensity,
  paintJobKey,
  paintJobSize,
  type PaintJob,
} from "../../apps/client/src/court-paint/jobs";

/*
 * A match's ground is painted off the frame (court-paint/,
 * docs/match-preload.md "The court is painted off the frame"): the first
 * show of a court used to paint and upload its floor and the pieces round
 * it in one frame on the page (3.6 s frozen at a 4x CPU throttle, #1391).
 */
describe("court-paint jobs", () => {
  it("keep the texture keys and sizes the scene and tests have always used", () => {
    const at = (job: PaintJob) => ({
      key: paintJobKey(job),
      ...paintJobSize(job),
      density: paintJobDensity(job),
    });
    expect(at({ kind: "floor", id: "court-classic", bake: 2 })).toEqual({
      key: "arena-floor-court-classic",
      width: 3200,
      height: 1800,
      density: 2,
    });
    expect(at({ kind: "stands", court: "classic", bake: 1.5 })).toEqual({
      key: "court-stands-classic",
      width: 2400,
      height: 144,
      density: 1.5,
    });
    expect(at({ kind: "apron", court: "classic", bake: 1 })).toEqual({
      key: "court-apron-classic",
      width: 1600,
      height: 96,
      density: 1,
    });
    expect(at({ kind: "beyond", court: "classic" })).toEqual({
      key: "court-beyond-classic",
      width: 1600,
      height: 192,
      density: 1,
    });
    expect(at({ kind: "surround", court: "classic" })).toEqual({
      key: "court-surround-classic",
      width: 1600,
      height: 1042,
      density: 0.5,
    });
    expect(at({ kind: "raid-world", world: "lagoon" })).toMatchObject({
      key: "raid-world-lagoon",
      width: 1620,
      height: 810,
    });
    expect(
      at({
        kind: "block",
        court: "classic",
        layoutKey: "classic",
        index: 3,
        foot: { x: 100, y: 100, w: 80, h: 80 },
        shifting: false,
        bake: 2,
      }),
    ).toEqual({
      key: "court-block-classic-3",
      width: 216,
      height: 216,
      density: 2,
    });
  });

  it("paint every court, raid, Spire and summit floor, and nothing else", () => {
    for (const id of [
      "court-classic",
      "court-tide-pools~abc",
      "spire-z3",
      "raid-coliseum",
      "lagoon",
      "spire-summit-ring",
    ])
      expect(isPaintedFloor(id), id).toBe(true);
    expect(isPaintedFloor("court-nowhere")).toBe(false);
    // Only raid pictures carry their artwork's name (the tests read it).
    expect(isRaidArtwork("lagoon")).toBe(true);
    expect(isRaidArtwork("spire-summit")).toBe(true);
    expect(isRaidArtwork("court-classic")).toBe(false);
    expect(isRaidArtwork("spire-z1")).toBe(false);
  });

  it("the battle scene paints no ground on the page itself", () => {
    // Its ground goes through the worker's jobs (court-paint/jobs.ts); a
    // painter called straight from the scene would freeze a frame again.
    const scene = readFileSync("apps/client/src/battle/arena-scene.ts", "utf8");
    for (const painter of [
      "paintCourtFloor",
      "paintCourtStands",
      "paintCourtApron",
      "paintCourtBeyond",
      "paintCourtSurround",
      "paintCourtBlock",
      "paintIllustratedRaidFloor",
      "paintSpireFloorId",
      "paintRaidWorld",
    ])
      expect(scene, painter).not.toContain(painter);
  });
});
