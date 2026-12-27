// How Inkpurr and its copies look in "Lights On" (story/keepers/
// inkpurr-bodies.ts): the real one out of sight until light falls on it, a
// copy walking home by its own fade, and still under Reduce motion.
import { describe, expect, it } from "vitest";
import { endingPause } from "../../apps/client/src/battle/knockout-pause";
import {
  INKPURR_VIEW,
  shadowFall,
} from "../../apps/client/src/story/keepers/inkpurr";
import {
  hidingLooks,
  meltingCopies,
  type HidingBody,
} from "../../apps/client/src/story/keepers/inkpurr-bodies";

const real: HidingBody = { id: 0, x: 878, y: 196, real: true };
const state = (lightX: number, holding = true) =>
  ({
    time: 5,
    players: [],
    raid: {
      story: { holding, tries: 0, lantern: { x: lightX, y: 230 } },
      lanterns: [{ x: 400, y: 250, lit: false, hits: 0 }],
      lights: [{ x: lightX, y: 230, radius: 150, until: 99, carried: true }],
      warnings: [],
      decoys: [{}],
    },
  }) as never;

describe("once it is won", () => {
  const won = (holding = true) => {
    const s = state(860, holding) as any;
    Object.assign(s.raid, { result: "victory", resultId: "r1", decoys: [] });
    // The room's lights go with the fight.
    s.raid.lights = [];
    s.raid.story.lantern.hung = true;
    return s as never;
  };
  const copy: HidingBody = { id: 4, x: 600, y: 500, real: false, fade: 0.8 };
  /** The looks at each of these seconds after the end. */
  const play = (reduced: boolean, seconds: number[]) => {
    const key = {};
    hidingLooks(key, state(860), [copy, real], 1, reduced);
    return seconds.map((s) => {
      const bodies = [...meltingCopies(key, won(), 1 + s), real];
      return hidingLooks(key, won(), bodies, 1 + s, reduced, {
        x: 700,
        y: 300,
      })!;
    });
  };

  it("melts the copies the room has already taken away, never in one frame", () => {
    const looks = play(false, [0, 0.2, 0.4, 0.6]);
    const alphas = looks.map((l) => l.get(4)?.alpha ?? 0);
    expect(alphas[0]).toBeCloseTo(0.8);
    expect(alphas[1]).toBeLessThan(alphas[0]);
    expect(alphas[2]).toBeLessThan(alphas[1]);
    expect(looks[3].has(4)).toBe(false);
    expect(looks[2].get(4)!.pose!.sy).toBeLessThan(0.6);
  });

  it("the real one wakes, looks at you and steps out, in one smooth way", () => {
    const [asleep, awake, , out] = play(false, [0, 0.3, 0.8, 1.3]).map((l) =>
      l.get(0)!,
    );
    expect(asleep.angle).toBeCloseTo(Math.PI / 2);
    expect(awake.angle).toBeCloseTo(Math.atan2(300 - real.y, 700 - real.x));
    expect(awake.y).toBe(real.y);
    expect([asleep.alpha, awake.alpha, out.alpha]).toEqual([1, 1, 1]);
    expect(out.y! - real.y).toBeGreaterThan(40);
    const steps = Array.from({ length: 84 }, (_, i) => i / 60);
    const ys = play(false, steps).map((l) => l.get(0)!.y ?? real.y);
    const jump = Math.max(...ys.slice(1).map((y, i) => Math.abs(y - ys[i])));
    expect(jump).toBeLessThan(5);
  });

  it("under Reduce motion the copies only fade and it stays where it woke", () => {
    const [half, end] = play(true, [0.3, 1.3]);
    expect(half.get(4)!.pose).not.toHaveProperty("sy");
    expect(end.get(0)!.y).toBe(real.y);
  });

  it("holds the results back a moment, in this phase only", () => {
    const at = (phase: string, s: unknown) =>
      ({
        code: "R",
        round: 1,
        events: [],
        players: [],
        ...(s as object),
        phase,
      }) as never;
    const raid = (holding: boolean) => {
      const s = won(holding) as any;
      s.raid.boss = "gloomshade";
      return s;
    };
    const before = at("playing", state(860));
    expect(endingPause(before, at("finished", raid(true)))).toBe(1400);
    expect(endingPause(before, at("finished", raid(false)))).toBe(0);
    const lost = raid(true);
    lost.raid.result = "defeat";
    expect(endingPause(before, at("finished", lost))).toBe(0);
  });
});

describe("your own name plate", () => {
  const on = (x: number, y: number) => ({ fighter: { x, y }, px: 1 });
  const lit = (hung?: boolean) =>
    ({
      players: [{ id: "boss", x: 878, y: 196 }],
      raid: {
        bossId: "boss",
        story: { holding: true, lantern: { x: 802, y: 232, hung } },
      },
    }) as never;
  const below = INKPURR_VIEW.plateBelow!;

  it("goes under your feet while the lantern hangs", () => {
    expect(below(lit(true), "me", on(500, 700))).toBe(true);
  });
  it("and where it would lie on the sleeping face, in the light", () => {
    expect(below(lit(), "me", on(870, 270))).toBe(true);
    expect(below(lit(), "me", on(870, 520))).toBe(false);
  });
  it("an ally's never does: it fades out instead", () => {
    const ally = { ...on(870, 270), me: { x: 700, y: 300 } };
    expect(below(lit(true), "ally", ally)).toBe(false);
  });
});

describe("Inkpurr hiding", () => {
  it("draws nothing its own way outside the phase", () => {
    expect(hidingLooks({}, state(0, false), [real], 1, false)).toBeUndefined();
  });

  it("shows the real one only as the light comes near, with no flickering moon", () => {
    const look = (x: number) =>
      hidingLooks({}, state(x), [real], 1, false)!.get(0)!;
    expect(look(200).alpha).toBeLessThan(0.2);
    expect(look(860).alpha).toBe(1);
    expect(look(860).flicker).toBe(false);
  });

  it("turns a copy the way it walks, and fades it in place under Reduce motion", () => {
    for (const reduced of [false, true]) {
      const key = {};
      const at = (x: number, clock: number, home?: true) =>
        hidingLooks(
          key,
          state(200),
          [{ id: 4, x, y: 500, real: false, home }],
          clock,
          reduced,
        )!.get(4)!;
      at(600, 1);
      expect(at(590, 1.05).angle).toBeCloseTo(Math.PI);
      at(580, 1.1, true);
      const later = at(500, 1.35, true);
      expect(later.x).toBe(reduced ? 590 : undefined);
      expect(later.alpha).toBeCloseTo(reduced ? 0.5 : 1);
    }
  });

  it("thins a copy that stands in front of the player, a little at a time, and back", () => {
    const key = {};
    const me = { x: 600, y: 500 };
    const at = (x: number, y: number, clock: number) =>
      hidingLooks(
        key,
        state(200),
        [{ id: 4, x, y, real: false }],
        clock,
        false,
        me,
      )!.get(4)!.alpha!;
    expect(at(600, 560, 1)).toBe(1);
    const next = at(600, 560, 1 + 1 / 60);
    expect(next).toBeLessThan(1);
    expect(next).toBeGreaterThan(0.8);
    expect(at(600, 560, 2)).toBeCloseTo(0.45);
    // Behind the player, or beside, it covers nobody.
    expect(at(600, 440, 3)).toBe(1);
    expect(at(700, 560, 4)).toBe(1);
  });
});

describe("the names in the dark", () => {
  const plate = (ally: { x: number; y: number }, lightX = 200) =>
    INKPURR_VIEW.plate!(
      {
        players: [{ id: "boss", x: 876, y: 192 }],
        raid: {
          bossId: "boss",
          story: { holding: true, tries: 0, lantern: { x: lightX, y: 232 } },
        },
      } as never,
      "ally",
      { fighter: ally, me: { x: 780, y: 270 }, px: 1.5 },
    )!;

  it("shows an ally's only clear of yours", () => {
    expect(plate({ x: 800, y: 290 })).toBe(0);
    expect(plate({ x: 780, y: 520 })).toBe(1);
    const between = plate({ x: 780 + 1.08 * 2 * 46 * 1.5, y: 270 });
    expect(between).toBeGreaterThan(0);
    expect(between).toBeLessThan(1);
  });

  it("and never on the shadow, once the lantern throws it", () => {
    const onIt = { x: 1000, y: 230 };
    expect(plate(onIt)).toBe(1);
    expect(plate(onIt, 800)).toBe(0);
  });

  it("the shadow falls away from the light, whichever side it is on", () => {
    const real = { x: 876, y: 192 };
    expect(shadowFall({ x: 800, y: 232 }, real).x).toBeGreaterThan(0);
    expect(shadowFall({ x: 800, y: 232 }, real).y).toBeLessThan(0);
    expect(shadowFall({ x: 950, y: 192 }, real).x).toBeCloseTo(-1);
  });
});

it("a lit belly burns low on every body alike: it never points out the real one", () => {
  const copy: HidingBody = { id: 4, x: 600, y: 500, real: false, fade: 1 };
  for (const lightX of [300, 860]) {
    const looks = hidingLooks({}, state(lightX), [copy, real], 1, false)!;
    expect(looks.get(0)!.pose!.belly).toBeLessThan(0.6);
    expect(looks.get(4)!.pose!.belly).toBe(looks.get(0)!.pose!.belly);
  }
});
