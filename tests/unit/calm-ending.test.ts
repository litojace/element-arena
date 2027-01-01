import { describe, expect, it, vi } from "vitest";
import { FIGHTER_IDS, type CharacterId } from "../../packages/shared/src/index";
import { rigAssets } from "../../apps/client/src/animation/assets";
import {
  BREATH_S,
  SETTLE_S,
  endingAt,
  standsAt,
} from "../../apps/client/src/animation/calm-ending";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import { posedRig } from "../helpers/rig-scene";

vi.mock("phaser", () => ({ default: {} }));

/**
 * The results' stage: a champion celebrates once, then
 * stands still and only waves (owner, 31 Dec 2026: the endless hop "nhìn như bị
 * giật kinh phong").
 */
type Held = "victory" | "beaten";
/** As long as anyone leaves the results open, in frames of a film (s). */
const OPEN_S = 60;
const times = (from: number, to: number, step = 1 / 30) =>
  Array.from(
    { length: Math.ceil((to - from) / step) },
    (_, i) => from + i * step,
  );

describe("a finished match's last pose", () => {
  it("plays its moment once and never starts again", () => {
    const left = times(0, OPEN_S).map((t) => endingAt("victory", t)!.left);
    expect(left[0]).toBe(1);
    left.slice(1).forEach((k, i) => expect(k).toBeLessThanOrEqual(left[i]));
    expect(left.at(-1)).toBeCloseTo(0);
  });
  it("lets a bought victory scene play to its end", () => {
    const scene = 3;
    for (const t of times(0, scene))
      expect(endingAt("victory", t, scene)).toMatchObject({ left: 1, up: 0 });
    expect(endingAt("victory", scene + SETTLE_S, scene)!.left).toBe(0);
  });
  it("takes a breath, waves, rests, and waves again", () => {
    const at = times(0, OPEN_S),
      up = at.map((t) => endingAt("victory", t)!.up > 0),
      starts = at.filter((_, i) => up[i] && !up[i - 1]),
      ends = at.filter((_, i) => !up[i] && up[i - 1]),
      settled = at.find((t) => endingAt("victory", t)!.left < 0.31)!;
    expect(starts.length).toBeGreaterThan(3);
    expect(starts[0]).toBeGreaterThanOrEqual(settled + BREATH_S - 0.4);
    // Rests of a few seconds, longer than nothing and shorter than forgotten.
    starts.slice(1).forEach((t, i) => {
      expect(t - ends[i]).toBeGreaterThan(3);
      expect(t - ends[i]).toBeLessThan(5);
    });
  });
  it("never jumps: no frame turns the arm far", () => {
    const arm = times(0, OPEN_S).map((t) => {
      const e = endingAt("victory", t)!;
      return e.raised + e.swung;
    });
    arm
      .slice(1)
      .forEach((a, i) => expect(Math.abs(a - arm[i])).toBeLessThan(0.2));
  });
  it("only stands, smiling, between two rounds of a fight", () => {
    for (const t of times(standsAt(), OPEN_S))
      expect(endingAt("victory", t, 0, { then: "stands" })).toEqual({
        left: 0,
        raised: 0,
        swung: 0,
        up: 0,
        mood: "happy",
      });
  });
  it("stands from the moment it says, a scene's end counted in", () => {
    for (const scene of [0, 3]) {
      const at = standsAt(scene);
      expect(endingAt("victory", at, scene)!.left).toBe(0);
      expect(endingAt("victory", at - 0.1, scene)!.left).toBeGreaterThan(0);
    }
  });
  it("never goes back to the everyday face, stern on some", () => {
    const faces = times(standsAt(), OPEN_S).map(
      (t) => endingAt("victory", t)!.mood,
    );
    expect(new Set(faces)).toEqual(new Set(["happy", "gentle"]));
  });
  it("waves a turn later than the one beside it", () => {
    const up = (t: number, turn: number) =>
      endingAt("victory", t, 0, { then: "waves", turn })!.up;
    for (const t of times(0, OPEN_S))
      expect(up(t + 0.4, 0.4)).toBeCloseTo(up(t, 0), 6);
  });
  it("leaves every other state alone", () => {
    for (const state of ["idle", "wave", "defeat", "hurt", "beaten"] as const)
      expect(endingAt(state, 5)).toBeUndefined();
  });
});

const STANDING: AnimationPose = {
  hp: 100,
  speed: 0,
  angle: Math.PI / 2,
  dash: false,
  jump: false,
  ambient: true,
  landed: true,
};
const STILL = ["body", "legL", "legR", "head"] as const;
const LIMBS = ["armL", "armR", "wings"] as const;
/** The most each part moves between two moments of the results (rig pixels,
 *  radians and scale), standing there after `state`. */
function movedBy(
  id: CharacterId,
  state: Held,
  settles: AnimationPose["settles"],
) {
  const { rig, part } = posedRig(id, rigAssets(id)),
    root = (rig as any).root,
    parts = [...STILL, ...LIMBS].map((name) => [name, part(name)] as const),
    seen: Record<string, number[]> = {};
  const note = (what: string, value: number) => (seen[what] ??= []).push(value);
  rig.controller.trigger(state, 0, Infinity);
  // From one wave through the rest to the next.
  for (const t of times(0, 14)) {
    rig.render({ ...STANDING, settles }, 0, 0, t * 1000, 1, false);
    if (t < 4.2) continue;
    note("root.y", root.y);
    note("root.x", root.x);
    note("root.turn", root.rotation);
    note("root.tall", root.scaleY);
    for (const [name, image] of parts) {
      if (!image) continue;
      note(`${name}.x`, image.x);
      note(`${name}.y`, image.y);
      note(`${name}.turn`, image.rotation);
      note(`${name}.wide`, image.scaleX);
      note(`${name}.tall`, image.scaleY);
    }
  }
  return (what: string) =>
    seen[what] ? Math.max(...seen[what]) - Math.min(...seen[what]) : 0;
}

describe("standing on the results' stage after a win", () => {
  it.each(FIGHTER_IDS)("%s keeps its feet and body still, and waves", (id) => {
    const moved = movedBy(id, "victory", { then: "waves" });
    // (Shadopus stands on tentacles, which ripple a little all day.)
    const ripple = id === "shadopus" ? 0.15 : 0.02;
    for (const foot of ["legL", "legR"]) {
      for (const way of ["x", "y", "tall"])
        expect(moved(`${foot}.${way}`), `${foot}.${way}`).toBeLessThan(0.02);
      expect(moved(`${foot}.turn`), `${foot}.turn`).toBeLessThan(ripple);
    }
    for (const way of ["x", "y", "turn", "tall"])
      expect(moved(`root.${way}`), `root.${way}`).toBeLessThan(0.02);
    // It breathes, as it does everywhere: a pixel or two.
    expect(moved("body.y")).toBeLessThan(0.02);
    expect(moved("body.tall")).toBeLessThan(0.05);
    expect(moved("head.y")).toBeLessThan(3);
    const waved = Math.max(
      moved("armL.turn"),
      moved("armR.turn"),
      10 * (moved("wings.wide") - 0.05),
    );
    expect(waved).toBeGreaterThan(0.3);
  });
});

it.each(FIGHTER_IDS)("%s stands still in a round's break", (id) => {
  const moved = movedBy(id, "victory", { then: "stands" });
  // (A fin or a tentacle paddles all day.)
  const paddles = ["glacelle", "shadopus"].includes(id) ? 0.35 : 0.1;
  for (const arm of ["armL", "armR"])
    expect(moved(`${arm}.turn`), arm).toBeLessThan(paddles);
  expect(moved("root.y")).toBeLessThan(0.02);
});

// A loser's moment is still by itself, and stays as it was: it never waves.
it.each(FIGHTER_IDS)("%s sits in its loss as before, and is still", (id) => {
  const calm = movedBy(id, "beaten", { then: "waves" }),
    before = movedBy(id, "beaten", undefined);
  for (const what of ["root.y", "legL.y", "legR.y", "armL.turn", "armR.turn"])
    expect(calm(what), what).toBe(before(what));
  expect(calm("root.y")).toBeLessThan(0.5);
});

// The same measure on the ending as it was, so the one above means something.
it.each(["astrabun", "coilemur"] as const)(
  "sees the endless hop of %s this replaced",
  (id) => {
    const moved = movedBy(id, "victory", undefined);
    expect(moved("legR.y")).toBeGreaterThan(2);
    expect(moved("legR.turn")).toBeGreaterThan(0.2);
  },
);
