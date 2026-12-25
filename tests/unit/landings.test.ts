import type { Ability, Projectile } from "@arena/shared";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  flightTo,
  noteFlight,
  noteUnseenFlight,
} from "../../apps/client/src/fx-bits/flight";

/** Where this screen shows each fighter; whoever it doesn't show is absent. */
const shown = new Map<string, { x: number; y: number }>();
/** The scene's clock (ms). */
let time = 1000;
vi.mock("../../apps/client/src/fx-engine", () => ({
  fxFor: () => ({ time, follow: (id: string) => () => shown.get(id) }),
}));
/** What each landing is told of its shot's flight. */
const landed: ReturnType<typeof flightTo>[] = [];
vi.mock("../../apps/client/src/phaser-runtime", () => ({
  kit: {
    noteFlight,
    noteUnseenFlight,
    playImpact: (scene: never, move: Ability, x: number, y: number) =>
      landed.push(flightTo(scene, move.id, x, y)),
  },
}));
const { playEarlyLanding, playToldLanding } =
  await import("../../apps/client/src/battle/landings");

const lash = { id: "magnet-lash" } as Ability;
/** A lash of `owner`'s flying straight up, now at (x, y). */
const upward = (id: number, owner: string, x: number, y: number) =>
  ({
    id,
    owner,
    ability: lash,
    x,
    y,
    vx: 0,
    vy: -1000,
    color: 0,
  }) as Projectile;

describe("a landing knows which way its shot flew, and whose it was", () => {
  let scene: never;
  beforeEach(() => {
    scene = {} as never;
    shown.clear();
    landed.length = 0;
  });

  it("when your own lands before it was ever drawn", () => {
    playEarlyLanding(scene, upward(7, "me", 300, 200), false);
    expect(landed).toMatchObject([{ owner: "me", angle: -Math.PI / 2 }]);
  });

  it("when it hits in the step it was let go, so no snapshot has it", () => {
    shown.set("foe", { x: 360, y: 200 });
    const at = { x: 300, y: 200, color: 0 };
    playToldLanding(scene, lash, { ...at, owner: "foe" }, false);
    expect(landed).toMatchObject([{ owner: "foe", angle: Math.PI }]);
  });

  it("from the flight that was drawn, not from where its caster is now", () => {
    shown.set("foe", { x: 360, y: 200 });
    noteFlight(scene, upward(7, "foe", 300, 230));
    const at = { x: 300, y: 200, color: 0 };
    playToldLanding(scene, lash, { ...at, owner: "foe" }, false);
    expect(landed).toMatchObject([{ owner: "foe", angle: -Math.PI / 2 }]);
  });

  it("not from another's shot of the same move close by", () => {
    shown.set("foe", { x: 360, y: 200 });
    noteFlight(scene, upward(7, "me", 300, 230));
    const at = { x: 300, y: 200, color: 0 };
    playToldLanding(scene, lash, { ...at, owner: "foe" }, false);
    expect(landed).toMatchObject([{ owner: "foe", angle: Math.PI }]);
  });

  it.each([300, 3000])(
    "not from the shot before it, %i ms ago, to the same place",
    (later) => {
      const at = { x: 300, y: 200, color: 0, owner: "foe" };
      shown.set("foe", { x: 360, y: 200 });
      playToldLanding(scene, lash, at, false);
      shown.set("foe", { x: 240, y: 200 });
      time += later;
      playToldLanding(scene, lash, at, false);
      expect(landed).toMatchObject([{ angle: Math.PI }, { angle: 0 }]);
    },
  );

  it("but not where a caster this screen never showed is", () => {
    playToldLanding(scene, lash, { x: 3, y: 2, owner: "foe", color: 0 }, false);
    expect(landed).toEqual([undefined]);
  });
});
