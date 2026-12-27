/** Terradon's shots tell their stories: each throw lands on all three of
 * its foes while the shot shows, and throws them to where we still see them
 * (terradon-fights.ts, champion-reels.ts). */
import { describe, expect, it } from "vitest";
import { unpackSnapshot } from "../../packages/shared/src/index";
import { inPicture, track } from "../../scripts/instagram/reels-2-0/camera";
import { play } from "../../scripts/instagram/reels-2-0/play";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { REELS } from "../../scripts/instagram/reels-2-0/reels";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";

const { shots } = REELS["5-terradon"];
const FOES = ["p2", "p3", "p4"];
/** A throw moves a foe further than this in three ticks (world units). */
const THROWN = 100;

describe.each([
  ["terradon-wake", "mountain-wake"],
  ["terradon-bank", "shell-ricochet"],
  ["terradon-shell", "shell-up"],
])("%s", (film, move) => {
  const scene = SCENES[film];
  const { snaps, where } = play(film, 1);
  const { from, seconds } = shots.find((shot) => shot.film === film)!;
  const first = scene.warm + Math.round(from * FPS),
    last = first + Math.round(seconds * FPS) - 1;

  it("lands on all three foes while the shot shows", () => {
    const hit = new Set<string>();
    for (const wire of snaps.slice(first, last + 1))
      for (const event of unpackSnapshot(wire).events)
        if (event.kind === "hit" && event.abilityId === move)
          hit.add(event.target!);
    expect([...hit].sort()).toEqual(FOES);
  });

  // Out of the picture, a foe thrown in one tick seems to vanish.
  it("throws each of them to where we still see it", () => {
    const camera = track(scene, where);
    for (const foe of FOES) {
      const at = (tick: number) => where[tick].find(({ id }) => id === foe)!;
      let thrown = first;
      while (
        thrown < last &&
        Math.hypot(
          at(thrown + 3).x - at(thrown).x,
          at(thrown + 3).y - at(thrown).y,
        ) < THROWN
      )
        thrown += 1;
      expect(thrown, `${foe} is thrown`).toBeLessThan(last);
      const seen = inPicture(at(thrown + 3), camera[thrown + 3], scene.camera);
      for (const share of [seen.x, seen.y]) {
        expect(share, foe).toBeGreaterThan(0);
        expect(share, foe).toBeLessThan(1);
      }
    }
  });
});

// The ground shakes, and whoever moves is hit: who stands still never is.
it("terradon-statues hits the two that move, and never the one that stands", () => {
  const { from, seconds } = shots.find(
    ({ film }) => film === "terradon-statues",
  )!;
  const { snaps } = play("terradon-statues", 1);
  const first = SCENES["terradon-statues"].warm + Math.round(from * FPS);
  const hit = snaps
    .slice(first, first + Math.round(seconds * FPS))
    .flatMap((wire) => unpackSnapshot(wire).events)
    .filter((e) => e.kind === "hit" && e.abilityId === "aftershock")
    .map((e) => e.target);
  expect([...new Set(hit)].sort()).toEqual(["p2", "p3"]);
});
