/** Inkpurr's film is a game for whoever watches: they can find the shadow before
 * the friends hit the wrong cat (inkpurr-reel.ts). */
import { describe, expect, it } from "vitest";
import { unpackSnapshot } from "../../packages/shared/src/index";
import { GLOOMSHADE } from "../../packages/shared/src/raid";
import { INKPURR } from "../../scripts/instagram/reels-2-0/inkpurr-reel";
import { OPENS } from "../../scripts/instagram/reels-2-0/openings";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { play } from "../../scripts/instagram/reels-2-0/play";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";

type Spot = { x: number; y: number };

describe("inkpurr-yard", () => {
  const scene = SCENES["inkpurr-yard"];
  const { snaps } = play("inkpurr-yard", scene.seed!);
  const seen = new Set<number>();
  const ticks = snaps
    .map((wire, i) => ({ ...unpackSnapshot(wire), at: (i - scene.warm) / FPS }))
    .map(({ players, raid, events, at }) => {
      const boss = players.find((p) => p.raidBoss)!;
      return {
        at,
        // A snapshot tells of the last ones again.
        hits: events.filter(
          (e) => e.kind === "hit" && !seen.has(e.id) && seen.add(e.id),
        ),
        raid: raid!,
        real: { x: boss.x, y: boss.y },
        cats: [boss, ...(raid!.decoys ?? [])].map(({ x, y }) => ({ x, y })),
        friends: players.filter((p) => !p.raidBoss),
      };
    });
  /** The first moment a copy is gone, and the first with none left. */
  const wrong = ticks.find(
    (t) => t.at > INKPURR.splits + 0.1 && t.cats.length < 5,
  )!;
  const found = ticks.find((t) => t.at > wrong.at && t.cats.length === 1)!;
  const looking = ticks.filter((t) => t.at >= OPENS && t.at < wrong.at);
  const lit = ({ x, y }: Spot) =>
    GLOOMSHADE.lanterns.some(
      (l) => Math.hypot(l.x - x, l.y - y) < GLOOMSHADE.lightRadius,
    );

  it("leaves three seconds to look, five cats standing still", () => {
    expect(wrong.at - OPENS).toBeGreaterThanOrEqual(3);
    for (const { cats } of looking) expect(cats).toEqual(looking[0].cats);
    expect(looking[0].cats).toHaveLength(5);
  });

  it("has the real one in lantern light till it is found, and a copy too", () => {
    const [real, ...copies] = looking[0].cats;
    expect(copies.some(lit)).toBe(true);
    for (const t of ticks)
      if (t.at >= OPENS && t.at <= found.at) expect(t.real).toEqual(real);
    expect(lit(real)).toBe(true);
  });

  it("has nobody on the shadow, nor a number on a cat, while they look", () => {
    // It falls away from the lantern, to the right of the real one.
    const { real } = looking[0];
    for (const { friends, hits } of looking) {
      for (const { x, y } of friends)
        expect(
          x > real.x - 80 &&
            x < real.x + 190 &&
            y > real.y - 30 &&
            y < real.y + 120,
        ).toBe(false);
      expect(hits).toEqual([]);
    }
  });

  it("finds it with six hits in a row, a beat apart, as the song comes back", () => {
    const hits = ticks
      .filter(({ at }) => at > wrong.at && at <= found.at)
      .flatMap(({ at, hits }) =>
        hits.filter((e) => e.target?.startsWith("raid-boss")).map(() => at),
      );
    expect(hits).toHaveLength(GLOOMSHADE.exposeHits);
    hits.forEach((at, i) =>
      expect(Math.abs(at - (INKPURR.found - (5 - i) * 0.4))).toBeLessThan(0.05),
    );
    expect(Math.abs(found.at - INKPURR.found)).toBeLessThan(0.05);
  });

  it("curses nobody but the one who hit a fake, and the lantern lifts it", () => {
    const cursed = ticks.map(({ raid }) => Object.keys(raid.curses ?? {}));
    expect(new Set(cursed.flat()).size).toBe(1);
    expect(cursed.at(-1)).toEqual([]);
  });

  it("keeps everybody's feet clear of the words below", () => {
    for (const { at, friends } of ticks)
      if (at >= OPENS)
        for (const { y } of friends) expect(y).toBeLessThanOrEqual(710);
  });

  it("is won before the core closes and it splits again", () => {
    const last = ticks.at(-1)!;
    expect(last.raid.result).toBe("victory");
    expect(
      ticks.filter((t) => t.at > found.at).every((t) => t.cats.length === 1),
    ).toBe(true);
  });
});
