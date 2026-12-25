import { afterEach, describe, expect, it } from "vitest";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { BossLife } from "../../apps/client/src/raid-boss-life";
import { lumiwickPose } from "../../apps/client/src/boss-lumiwick";
import type { RaidBossId, RaidWarning } from "../../packages/shared/src/raid";

const FRAME = 1 / 30;
/** A boss with `lands` its warnings of one kind, all marked at 0. */
const volley = (id: RaidBossId, kind: RaidWarning["kind"], lands: number[]) => {
  const a = createRaidArena("ART", id);
  a.add("hero", "Hero");
  a.start();
  a.phase = "playing";
  const state = a.snapshot(),
    boss = a.boss()!,
    life = new BossLife();
  const warnings: RaidWarning[] = lands.map((at, i) => ({
    id: i + 1,
    kind,
    startedAt: 0,
    at,
    x: 800,
    y: 450,
    tx: 800,
    ty: 450,
    radius: 90,
  }));
  /** Its pose at each frame up to `until`, as the server drops what landed. */
  const play = (until: number, reduced = false) => {
    const poses = [];
    for (let f = 0; f * FRAME <= until; f++) {
      state.time = f * FRAME;
      state.raid!.warnings = warnings.filter((w) => w.at >= state.time);
      poses.push({
        ...life.sample(state, boss, 10 + f * FRAME, reduced),
        time: state.time,
      });
    }
    return poses;
  };
  return { state, boss, life, warnings, play };
};

describe("a boss's wind-up through a volley", () => {
  const embers = [1.2, 1.38, 1.56, 1.74, 1.92];
  // Every attack whose pieces are marked together and land one after another.
  it.each<[RaidBossId, RaidWarning["kind"], number[]]>([
    ["emberwing", "ember-rain", embers],
    ["grumblecrag", "debris", [1.16, 1.52]],
    ["grumblecrag", "twin-slam", [1.25, 1.85]],
    ["tidewyrm", "geyser", [1.2, 1.7, 2.2]],
    ["gloomshade", "pounce", [1.16, 1.66, 2.16, 2.66]],
    ["gloomshade", "lunge", [1.1, 1.6]],
    ["prismatail", "refraction", [1.1, 1.28]],
    ["prismatail", "halo-crush", [1.75, 2.4]],
    ["storm-twins", "chain-lightning", [1.3, 1.65]],
  ])("%s's %s: held from its first landing to its last", (id, kind, lands) => {
    const { play } = volley(id, kind, lands);
    const last = lands[lands.length - 1];
    const poses = play(last + 0.2);
    for (const { time, windup } of poses)
      if (time <= lands[0]) expect(windup).toBeCloseTo(time / lands[0]);
      else if (time <= last) expect(windup, `at ${time.toFixed(2)}`).toBe(1);
      else expect(windup, "let go after the last").toBe(0);
  });
  it("Lumiwick's arms never snap back while its embers land", () => {
    const { play } = volley("emberwing", "ember-rain", embers);
    const arms = play(1.92)
      .filter((p) => p.time > 1.15)
      .map(({ windup, action }) => {
        const cast = action.casts.at(-1);
        return lumiwickPose({
          clock: 1.3,
          phase: 1,
          reduced: false,
          flight: 1,
          windKind: "ember-rain",
          windup,
          castKind: cast?.kind,
          castAge: cast?.age ?? 99,
          exposed: false,
          groundAge: 9,
          takeoffAge: 99,
          stagger: false,
          hurt: 0,
          dead: false,
          deadAge: 0,
          roarAge: 99,
        }).al;
      });
    expect(new Set(arms).size).toBe(1);
  });
  it("winds up again for a second blow that comes much later", () => {
    const { play } = volley("tidewyrm", "wave", [1.4, 3.7]);
    const after = play(3.6).filter((p) => p.time > 1.41);
    expect(after[0].windup).toBeCloseTo(after[0].time / 3.7);
  });
  it("lets go when a stagger cancels the rest", () => {
    const { state, boss, life, play } = volley(
      "emberwing",
      "ember-rain",
      embers,
    );
    play(1.3);
    const next = (time: number) => {
      state.time = time;
      return life.sample(state, boss, 10 + time, false).windup;
    };
    state.raid!.staggerUntil = 1.4;
    expect(next(1.35)).toBe(0);
    // Marked before the stagger, it is not the same volley any more.
    expect(next(1.45)).toBeLessThan(1);
  });
  it("keeps the still pose of Reduce motion", () => {
    const { play } = volley("emberwing", "ember-rain", embers);
    for (const p of play(1.9, true).slice(1)) expect(p.windup).toBe(0.65);
  });
});
