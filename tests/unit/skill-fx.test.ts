import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { mergeKits, type FxKit } from "../../apps/client/src/fx-kits";
import { BESPOKE } from "../../apps/client/src/fx-physics";
import { effectKit, elementKit } from "../../apps/client/src/skill-effects";
import {
  CHAMPION_FX,
  drawLasting,
  moveHits,
  REDRAWN,
  skillFxKit,
} from "../../apps/client/src/skill-fx";
import { drawnByImpact } from "../../apps/client/src/skill-fx/move";
import { SIGNED } from "../../apps/client/src/skill-fx-signatures";
import { fakeScene } from "./ultimate-scene";

/** The basics and skills drawn one by one (skill-fx/), a folder a champion. */
const movesOf = (id: CharacterId) => {
  const { basic, skills } = CHARACTERS[id];
  return [basic, ...skills];
};
const MOMENTS = Object.keys(mergeKits([])) as (keyof FxKit)[];

describe("moves redrawn one by one", () => {
  it("has a folder for every champion, each listing only its own moves", () => {
    expect(Object.keys(CHAMPION_FX).sort()).toEqual(
      Object.keys(CHARACTERS).sort(),
    );
    const strays = Object.entries(CHAMPION_FX).flatMap(([id, fx]) => {
      const own = movesOf(id as CharacterId).map((a) => a.id);
      return Object.keys(fx).filter((move) => !own.includes(move));
    });
    expect(strays).toEqual([]);
  });

  it("leaves no older drawing of a redrawn move behind", () => {
    const left = MOMENTS.flatMap((moment) =>
      Object.keys(elementKit[moment])
        .filter((id) => REDRAWN.has(id))
        .map((id) => `${id} ${moment}`),
    );
    expect(left).toEqual([]);
    expect([...SIGNED, ...BESPOKE].filter((id) => REDRAWN.has(id))).toEqual([]);
  });

  it("is what the game plays", () => {
    for (const moment of MOMENTS)
      for (const [id, draw] of Object.entries(skillFxKit[moment]))
        expect(effectKit[moment][id], `${id} ${moment}`).toBe(draw);
    for (const id of Object.keys(moveHits)) expect(REDRAWN.has(id)).toBe(true);
  });

  it("draws a shot's blow once: the impact, not again on the hit", () => {
    // The server sends both when a shot strikes someone (simulation.ts). A
    // blast's hits are on others than the one it burst on.
    // Sticky Mochi's impact is the bits thrown off, and its hit the dough
    // that holds the feet of whoever it caught: two things, each drawn once.
    const APART = ["sticky-mochi"];
    const twice = Object.keys(CHARACTERS)
      .flatMap((id) => movesOf(id as CharacterId))
      .filter((a) => a.kind === "projectile" && !a.explosion)
      .filter((a) => skillFxKit.impact[a.id] && !APART.includes(a.id))
      .filter((a) => moveHits[a.id] !== drawnByImpact)
      .map((a) => a.id);
    expect(twice).toEqual([]);
  });

  it("draws what lasts on its caster, and says when it has no drawing", () => {
    const { scene, outlines } = fakeScene();
    const [needle, , , double] = movesOf("tidefin");
    const on = {
      id: "me",
      x: 10,
      y: 20,
      other: { x: 90, y: 20 },
      color: 0x4fd6e6,
      at: fxFor(scene).follow("me"),
    };
    expect(drawLasting(scene, needle, on)).toBe(false);
    expect(drawLasting(scene, undefined, on)).toBe(false);
    expect(outlines).toEqual([]);
    expect(drawLasting(scene, double, on)).toBe(true);
    expect(drawLasting(scene, movesOf("tidefin")[1], on)).toBe(true);
    expect(outlines.length).toBeGreaterThan(0);
  });
});

describe("where an effect leaves its caster", () => {
  it("follows the fighter and the parts of its art, read live", () => {
    const { scene } = fakeScene();
    const fx = fxFor(scene);
    const drawn = new Map([["me", { x: 10, y: 20 }]]);
    fx.setFighters(drawn, (id, part, ax, ay) =>
      id === "me" ? { x: ax, y: part === "tail" ? ay : -1 } : undefined,
    );
    const me = fx.follow("me");
    expect(me()).toEqual({ x: 10, y: 20 });
    drawn.set("me", { x: 30, y: 40 });
    expect(me()).toEqual({ x: 30, y: 40 });
    expect(me.part?.("tail", 168, 84)).toEqual({ x: 168, y: 84 });
    // Someone who left, or whose art is still loading.
    expect(fx.follow("gone")()).toBeUndefined();
    expect(fx.follow("gone").part?.("tail", 1, 1)).toBeUndefined();
  });
});
