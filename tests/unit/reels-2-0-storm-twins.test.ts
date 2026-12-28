/** The Storm Twins' film tells their one rule: they must fall together
 * (storm-twins-reel.ts). */
import { describe, expect, it } from "vitest";
import { FINALE } from "../../apps/client/src/boss-redesign/twins-plug/finale";
import { unpackSnapshot } from "../../packages/shared/src/index";
import {
  STORM_TWINS,
  twinKillWindow,
} from "../../packages/shared/src/raid-storm-twins";
import { OPENS } from "../../scripts/instagram/reels-2-0/openings";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { play } from "../../scripts/instagram/reels-2-0/play";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";
import { STORM_TWINS_EDITS } from "../../scripts/instagram/reels-2-0/storm-twins-edit";
import { TWINS } from "../../scripts/instagram/reels-2-0/storm-twins-reel";

const told = (film: string) => {
  const scene = SCENES[film];
  return play(film, scene.seed!).snaps.map((wire, i) => {
    const { players, raid, events } = unpackSnapshot(wire);
    return {
      at: (i - scene.warm) / FPS,
      raid: raid!,
      events,
      twins: players.filter((p) => p.raidBoss),
      friends: players.filter((p) => !p.raidBoss),
    };
  });
};

describe("twins-late", () => {
  const ticks = told("twins-late");
  const falls = ticks.find(({ twins }) => twins[0].hp <= 0)!;
  const rises = ticks.find(
    ({ at, twins }) => at > falls.at && twins[0].hp > 0,
  )!;

  it("drops the first one inside the opening, and nobody before it", () => {
    expect(falls.at).toBeGreaterThan(0.5);
    expect(falls.at).toBeLessThan(OPENS);
  });

  it("gets it up again when the game does, with half its health", () => {
    const { peril, trait, maxHp } = rises.raid;
    // The words know when, too.
    expect(rises.at).toBeCloseTo(TWINS.rises, 1);
    const waited = rises.at - falls.at;
    // To a few frames: the game steps on its own clock.
    expect(Math.abs(waited - twinKillWindow(peril, 4, trait))).toBeLessThan(
      0.1,
    );
    // Less a hit or two that land as it gets up.
    const half = (maxHp / 2) * STORM_TWINS.reviveFraction;
    expect(rises.twins[0].hp).toBeGreaterThan(half * 0.98);
    expect(rises.twins[0].hp).toBeLessThanOrEqual(half);
  });

  it("has no move's name over that moment", () => {
    const { shots, moves = [] } = STORM_TWINS_EDITS["storm-twins"];
    expect(moves).toHaveLength(1);
    for (const { shot, after, stays } of moves)
      expect(shots[shot].from + after + stays).toBeLessThan(TWINS.rises);
  });

  it("was close: the second one is nearly down by then, and stands", () => {
    const left = rises.twins[1].hp / (rises.raid.maxHp / 2);
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThan(0.06);
  });
});

describe("twins-both", () => {
  const ticks = told("twins-both");
  const won = ticks.find(({ raid }) => raid.result)!;

  it("ends with one Focus Shot through the two of them", () => {
    expect(won.raid.result).toBe("victory");
    const shot = won.events.filter(
      (e) => e.kind === "hit" && e.abilityId === "focus-shot",
    );
    expect(shot.map((e) => e.target)).toEqual(won.twins.map(({ id }) => id));
  });

  it("has both standing till that very moment", () => {
    for (const { at, twins } of ticks)
      if (at < won.at)
        for (const { hp } of twins) expect(hp).toBeGreaterThan(0);
  });

  it("knows when the plug clicks in, and stays till they have dozed a second", () => {
    expect(won.at + FINALE.clicks).toBeCloseTo(TWINS.clicks, 1);
    expect(ticks.at(-1)!.at).toBeGreaterThan(won.at + FINALE.dozes + 1);
  });
});
