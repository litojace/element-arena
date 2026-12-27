/** Sunbara's four shots tell their stories while they show: the friend it
 * looks after ends the fight, or its own light does, and whoever goes down is
 * still in the picture (sunbara-fights.ts, champion-reels.ts). */
import { describe, expect, it } from "vitest";
import { unpackSnapshot } from "../../packages/shared/src/index";
import { inPicture, track } from "../../scripts/instagram/reels-2-0/camera";
import { play } from "../../scripts/instagram/reels-2-0/play";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { REELS } from "../../scripts/instagram/reels-2-0/reels";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";

const { shots } = REELS["6-sunbara"];
/** The picture holds still on a shot's payoff for at least this long (s). */
const HELD = 1;

describe.each([
  ["sunbara-spa", "mochi-pound", "p2", "p3"],
  ["sunbara-morning", "daybreak", "me", "p3"],
  ["sunbara-yuzu", "yuzu-toss", "me", "p2"],
  ["sunbara-sun", "burrow-rush", "p2", "p3"],
])("%s", (film, move, by, foe) => {
  const scene = SCENES[film];
  const { snaps, where } = play(film, 1);
  const { from, seconds } = shots.find((shot) => shot.film === film)!;
  const first = scene.warm + Math.round(from * FPS),
    last = first + Math.round(seconds * FPS) - 1;
  const lastBlow = (wire: (typeof snaps)[number]) =>
    unpackSnapshot(wire).events.find((e) => e.kind === "hit" && e.ko);
  const down = snaps.findIndex(lastBlow);

  it("ends on that foe going down to that move", () => {
    expect(lastBlow(snaps[down])).toMatchObject({
      abilityId: move,
      source: by,
      target: foe,
    });
    expect(down).toBeGreaterThan(first);
    expect(down).toBeLessThanOrEqual(last - HELD * FPS);
  });

  it("shows the foe where it fell", () => {
    const at = where[last].find(({ id }) => id === foe)!;
    const seen = inPicture(at, track(scene, where)[last], scene.camera);
    for (const share of [seen.x, seen.y]) {
      expect(share).toBeGreaterThan(0.05);
      expect(share).toBeLessThan(0.95);
    }
  });
});
