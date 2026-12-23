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
  drawLasting,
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

  it("says what a shot's hit is, so its element's isn't added", () => {
    // The server sends an impact and a hit when a shot strikes someone
    // (simulation.ts). A shot that draws its impact and leaves its hit out
    // would show the element's shared hit over it. A blast's hits are on
    // others than the one it burst on.
    const added = Object.keys(CHARACTERS)
      .flatMap((id) => movesOf(id as CharacterId))
      .filter((a) => a.kind === "projectile" && !a.explosion)
      .filter((a) => skillFxKit.impact[a.id] && !moveHits[a.id])
      .map((a) => a.id);
    expect(added).toEqual([]);
  });

  it("keeps Sticky Mochi's dough on for as long as it holds them", () => {
    const { scene, outlines } = fakeScene(),
      mochi = movesOf("astrabun").find((a) => a.id === "sticky-mochi")!,
      held = mochi.statusDuration!;
    let lasts = 0;
    let draw: (k: number) => void = () => undefined;
    moveHits["sticky-mochi"](scene, 10, 20, 0xd78bff, (ms, frame) => {
      lasts = ms / 1000;
      draw = frame;
    });
    // Drawn at `t` seconds: how many outlines are filled.
    const filled = (t: number) => {
      outlines.length = 0;
      draw(Math.min(1, t / lasts));
      return outlines.length;
    };
    expect(filled(held - 0.02)).toBeGreaterThan(0);
    expect(filled(held + 0.25)).toBe(0);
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

  it("keeps Third-Eye Ray on the jewel while she turns to her aim", () => {
    const { scene, outlines } = fakeScene(),
      ray = movesOf("mystowl").find((a) => a.id === "third-eye-ray")!,
      jewel = { x: -20, y: -30 },
      me = Object.assign(() => ({ x: 0, y: 0 }), {
        id: "me",
        part: () => jewel,
      }),
      /** The leftmost of all that is drawn at `k` of it. */
      starts = (k: number) => {
        outlines.length = 0;
        draw(k);
        return Math.min(...outlines.flat().map((p) => p.x));
      };
    let draw: (k: number) => void = () => undefined;
    effectKit.beam[ray.id](
      scene,
      ray,
      0,
      0,
      200,
      0,
      0xff7ad9,
      (_ms, frame) => {
        draw = frame;
      },
      me,
    );
    expect(starts(0.05)).toBeLessThan(-20);
    // Cast facing left, she has turned to the right by the next frame.
    jewel.x = 20;
    expect(starts(0.1)).toBeGreaterThan(0);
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

  it("leaves River Dash's river where he stopped, though he walks on", () => {
    const dash = movesOf("tidefin").find((a) => a.id === "river-dash")!,
      stops = 200 + dash.range,
      /** The river once he has stopped there and gone `on` (px). */
      river = (on: number) => {
        const { scene, outlines } = fakeScene(),
          fx = fxFor(scene),
          me = { x: 200, y: 300 };
        fx.setFighters(new Map([["me", me]]));
        let draw: (k: number) => void = () => undefined;
        effectKit.cast[dash.id](
          scene,
          dash,
          200,
          300,
          0,
          0x4fc3f7,
          (_ms, frame) => {
            draw = frame;
          },
          fx.follow("me"),
        );
        draw(0);
        me.x = stops;
        // The last moment he still runs, then one well after.
        draw(0.1);
        me.x += on;
        outlines.length = 0;
        draw(0.7);
        return structuredClone(outlines);
      };
    expect(river(0)).not.toEqual([]);
    expect(river(90)).toEqual(river(0));
  });
});
