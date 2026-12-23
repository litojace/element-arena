import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import {
  mergeKits,
  type Drawn,
  type FxKit,
} from "../../apps/client/src/fx-kits";
import { BESPOKE } from "../../apps/client/src/fx-physics";
import { effectKit, elementKit } from "../../apps/client/src/skill-effects";
import {
  CHAMPION_FX,
  moveHits,
  REDRAWN,
  skillFxKit,
} from "../../apps/client/src/skill-fx";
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
      // And what a turret of its own shoots (`zoneShot`, packages/shared).
      const own = movesOf(id as CharacterId).flatMap((a) =>
        a.turret ? [a.id, `${a.id}-shot`] : [a.id],
      );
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
});

describe("where an effect leaves its caster", () => {
  it("follows the fighter and the parts of its art, read live", () => {
    const { scene } = fakeScene();
    const fx = fxFor(scene);
    const drawn = new Map<string, Drawn>([
      ["me", { x: 10, y: 20, looks: "left" }],
    ]);
    fx.setFighters(drawn, (id, part, ax, ay) =>
      id === "me" ? { x: ax, y: part === "tail" ? ay : -1 } : undefined,
    );
    const me = fx.follow("me");
    expect(me()).toMatchObject({ x: 10, y: 20 });
    expect(me.looks?.()).toBe("left");
    drawn.set("me", { x: 30, y: 40, looks: "up" });
    expect(me()).toMatchObject({ x: 30, y: 40 });
    expect(me.looks?.()).toBe("up");
    expect(me.part?.("tail", 168, 84)).toEqual({ x: 168, y: 84 });
    // Someone who left, or whose art is still loading.
    expect(fx.follow("gone")()).toBeUndefined();
    expect(fx.follow("gone").part?.("tail", 1, 1)).toBeUndefined();
  });

  it("never tells an effect of a fighter this screen hides", () => {
    const { scene } = fakeScene(),
      fx = fxFor(scene),
      near = { x: 10, y: 20 },
      hider: Drawn = { x: 90, y: 20, looks: "left" },
      hidden = new Set(["hider"]);
    fx.setFighters(
      new Map([
        ["near", near],
        ["hider", hider],
      ]),
      undefined,
      hidden,
    );
    expect([...fx.fighters()]).toEqual([near]);
    // Nor does an effect already on it go where it goes.
    const stuck = fx.follow("hider");
    expect(stuck()).toBeUndefined();
    hidden.clear();
    const told = stuck();
    expect(told).toEqual({ x: 90, y: 20 });
    hidden.add("hider");
    hider.x = 200;
    expect(stuck()).toEqual({ x: 90, y: 20 });
    // Nor does a place it was told before move with them.
    expect(told).toEqual({ x: 90, y: 20 });
    // Nor which way it turns.
    expect(stuck.looks?.()).toBeUndefined();
    hider.x = 90;
    hidden.delete("hider");
    expect([...fx.fighters()]).toEqual([near, hider]);
  });
});
