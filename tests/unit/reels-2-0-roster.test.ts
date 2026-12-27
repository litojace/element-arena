/** Reel 1: one real match of four, the last one standing, then all 18. */
import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  MODE_SIZE,
  unpackSnapshot,
} from "../../packages/shared/src/index";
import { beatFrames } from "../../scripts/instagram/reels-2-0/beats";
import { ROWS } from "../../scripts/instagram/reels-2-0/lineup-layout";
import { OPENS } from "../../scripts/instagram/reels-2-0/openings";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { play } from "../../scripts/instagram/reels-2-0/play";
import { KNOCK_OUTS } from "../../scripts/instagram/reels-2-0/roster-fights";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";

describe("roster-hill", () => {
  const scene = SCENES["roster-hill"];
  const snaps = play("roster-hill", scene.seed ?? 1).snaps.map(unpackSnapshot);
  /** Each knock-out: who, and when (s after the opening). */
  const outs = snaps.flatMap((snap, i) =>
    snap.players
      .filter(
        (p) =>
          p.hp <= 0 &&
          snaps[i - 1].players.some((q) => q.id === p.id && q.hp > 0),
      )
      .map((p) => ({ who: p.id, at: (i - scene.warm) / FPS - OPENS })),
  );

  it("is a free-for-all as the game plays it", () => {
    expect(scene.battle.fighters).toHaveLength(MODE_SIZE.ffa);
  });

  it("puts one after the other out on its beat, but the one who basks", () => {
    expect(outs.map(({ who }) => who)).toEqual(["p2", "p3", "p4"]);
    outs.forEach(({ at }, i) =>
      expect(Math.abs(at - KNOCK_OUTS[i])).toBeLessThanOrEqual(1.5 / FPS),
    );
    const me = snaps.at(-1)!.players.find((p) => p.id === "me")!;
    expect(me.hp).toBeGreaterThan(0);
  });
});

it("knocks one out every five beats of the song", () => {
  const five = (5 * beatFrames("pvp-alt")) / FPS;
  for (const i of [1, 2])
    expect(KNOCK_OUTS[i] - KNOCK_OUTS[i - 1]).toBeCloseTo(five, 1);
});

it("shows all 18 once", () => {
  expect(ROWS.flat().toSorted()).toEqual(Object.keys(CHARACTERS).toSorted());
});
