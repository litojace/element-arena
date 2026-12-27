/** Pyranda's four shots tell their stories while they show: each ends on a
 * foe going down to the right move, nobody is struck in the same instant as
 * somebody else, and whoever falls does so in the picture
 * (pyranda-fights.ts, champion-reels.ts). */
import { describe, expect, it } from "vitest";
import { unpackSnapshot } from "../../packages/shared/src/index";
import { inPicture, track } from "../../scripts/instagram/reels-2-0/camera";
import { play } from "../../scripts/instagram/reels-2-0/play";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { REELS } from "../../scripts/instagram/reels-2-0/reels";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";

const { shots } = REELS["3-pyranda"];
/** The picture goes on for at least this long after the last blow (s). */
const HELD = 1;

function shown(film: string) {
  const { warm, camera } = SCENES[film];
  const { snaps, where } = play(film, 1);
  const { from, seconds } = shots.find((shot) => shot.film === film)!;
  const first = warm + Math.round(from * FPS);
  const last = first + Math.round(seconds * FPS) - 1;
  const views = track(SCENES[film], where);
  const seen = new Set<number>();
  const hits = snaps.flatMap((wire, frame) =>
    unpackSnapshot(wire)
      .events.filter((e) => !seen.has(e.id) && seen.add(e.id))
      .filter((e) => e.kind === "hit" && e.abilityId)
      .map((e) => ({ ...e, frame })),
  );
  const place = (id: string, frame: number) =>
    inPicture(
      where[frame].find((at) => at.id === id)!,
      views[frame],
      camera,
    );
  return { hits, first, last, place };
}

describe.each([
  ["pyranda-mortar", [["chestnut-mortar", "p2"]]],
  ["pyranda-curtain", [["ember-lob", "p3"]]],
  ["pyranda-coals", [["hot-coals", "p2"]]],
  [
    "pyranda-storm",
    [
      ["chestnut-storm", "p2"],
      ["chestnut-storm", "p3"],
    ],
  ],
])("%s", (film, falls) => {
  const { hits, first, last, place } = shown(film);
  const blows = hits.filter((hit) => hit.ko);

  it("ends on its foes going down to its move", () => {
    expect(blows.map((hit) => [hit.abilityId, hit.target])).toEqual(falls);
    for (const { frame, source } of blows) {
      expect(source).toBe("me");
      expect(frame).toBeGreaterThan(first);
      expect(frame).toBeLessThanOrEqual(last - HELD * FPS);
    }
  });

  it("strikes one at a time", () => {
    const at = hits.map((hit) => hit.frame);
    expect(new Set(at).size).toBe(at.length);
  });

  it("shows each foe where it falls", () => {
    for (const { frame, target } of blows) {
      const { x, y } = place(target!, frame + 2);
      for (const share of [x, y]) {
        expect(share).toBeGreaterThan(0.05);
        expect(share).toBeLessThan(0.95);
      }
    }
  });
});
