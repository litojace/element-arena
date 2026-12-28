import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { JOURNEY_ITEMS } from "../../packages/shared/src/journey";
import { SKIN_ART, isMythicArt } from "../../apps/client/src/skins/skin-art";
import {
  PLAZA_SKIN_FX_CAP,
  PLAZA_VICTORY_S,
  cheerWearer,
  drawWornBehind,
  drawWornFront,
  greetWearer,
  wearsFx,
  type Wearer,
} from "../../apps/client/src/plaza/plaza-cosmetics";

// The Plaza shows a champion skin's own effects and the Entrance and Victory
// slots, run by the match's effect code through the plain-canvas stand-in
// for Phaser's Graphics (fx-canvas.ts). That stand-in throws on a Graphics
// call it lacks, so every skin (a Mythical at each Awakening stage), every
// entrance and every victory runs here, walking, dashing, arriving and
// celebrating.

/** A canvas that counts what is painted on it. */
function canvas() {
  let painted = 0;
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(target, key: string) {
      if (key in target) return target[key];
      if (key === "createLinearGradient" || key === "createRadialGradient")
        return () => ({ addColorStop() {} });
      return (..._: unknown[]) => {
        if (/fill|stroke/.test(key)) painted++;
      };
    },
    set(target, key: string, v) {
      target[key] = v;
      return true;
    },
  });
  return {
    ctx: ctx as unknown as CanvasRenderingContext2D,
    painted: () => painted,
  };
}
const championOf = (skin: string) =>
  Object.keys(CHARACTERS).find((c) => skin.startsWith(`${c}-`));
const opts = { reduced: false, low: false, full: true };

/** Frames of a fighter in the Plaza: arrive, walk, dash, stand, celebrate. */
function play(b: Wearer, o = opts) {
  const c = canvas();
  let now = 1000,
    most = 0;
  const frame = () => {
    drawWornBehind(c.ctx, b, { ...o, now });
    drawWornFront(c.ctx, b, { ...o, now });
    most = Math.max(most, b.sfx?.particles.length ?? 0);
    now += 50;
  };
  greetWearer(b);
  for (let i = 0; i < 30; i++) {
    b.sp = i < 20 ? 160 : 0;
    b.vx = i < 10 ? 160 : -160;
    b.face = b.vx > 0 ? 1 : -1;
    b.dash = i >= 12 && i < 16 ? 1 : 0;
    frame();
  }
  cheerWearer(b, now);
  for (let i = 0; i < (PLAZA_VICTORY_S * 1000) / 50 + 10; i++) frame();
  return { painted: c.painted(), most };
}

describe("Plaza: a skin's effects, entrances and victories", () => {
  // Only a Mythical's effects change with its Awakening stage (isMythicArt:
  // skin-fx.ts reads the stage for those alone), so every other skin runs
  // once, as it looks at every stage. Running all three for all 504 skins
  // (170,000 frames) took 5.5 to 7.8 s on CI and past the 10 s limit on a
  // slow runner (18 Dec); "draws the same at every stage" below keeps the
  // shortcut honest. The rest is real drawing, and grows with each scene a
  // skin gets of its own: a test for each champion, so that none is near its
  // limit (all in one took 15 s on a slow runner, 25 Dec).
  const stagesOf = (skin: string) =>
    isMythicArt(SKIN_ART[skin]) ? [1, 2, 3] : [1];

  const skinsOf = (champion: string) =>
    Object.keys(SKIN_ART).filter((skin) => championOf(skin) === champion);

  it("every skin is a champion's, so the tests below run them all", () => {
    const skins = Object.keys(SKIN_ART);
    expect(skins.length).toBeGreaterThan(50);
    expect(skins.filter((skin) => !championOf(skin))).toEqual([]);
  });

  const champions = Object.keys(CHARACTERS) as CharacterId[];
  it.each(champions)("every skin of %s draws, within the cap", (character) => {
    const skins = skinsOf(character);
    let withFx = 0;
    for (const skin of skins) {
      const stages = stagesOf(skin);
      for (const stage of stages) {
        const b: Wearer = {
          x: 500,
          y: 600,
          z: 0,
          character,
          skin: { skin, stage },
        };
        let r = { painted: 0, most: 0 };
        expect(() => (r = play(b)), `${skin} stage ${stage}`).not.toThrow();
        expect(r.most, skin).toBeLessThanOrEqual(PLAZA_SKIN_FX_CAP);
        if (stage === stages.at(-1) && r.painted > 0) withFx++;
      }
    }
    // Most skins have something to show (Rare and up: a trail at least).
    expect(withFx).toBeGreaterThan(skins.length / 2);
  });

  // A skin of each other kind (an Epic signature, a vanguard, plain detail)
  // paints the same frames at stage 1 and stage 3, with the same dice.
  it("a skin that isn't a Mythical draws the same at every stage", () => {
    const kinds = [
      (s: string) => !!SKIN_ART[s].signature,
      (s: string) => !!SKIN_ART[s].vanguard,
      (s: string) =>
        !SKIN_ART[s].signature && !SKIN_ART[s].vanguard && !!SKIN_ART[s].skill,
    ];
    for (const kind of kinds) {
      const skin = Object.keys(SKIN_ART).find(
        (s) => !isMythicArt(SKIN_ART[s]) && kind(s),
      )!;
      expect(skin).toBeDefined();
      const painted = [1, 3].map((stage) => {
        let seed = 7;
        const dice = vi.spyOn(Math, "random").mockImplementation(() => {
          seed = (seed * 16807) % 2147483647;
          return seed / 2147483647;
        });
        try {
          return play({
            x: 500,
            y: 600,
            z: 0,
            character: championOf(skin)!,
            skin: { skin, stage },
          }).painted;
        } finally {
          dice.mockRestore();
        }
      });
      expect(painted[0], skin).toBeGreaterThan(0);
      expect(painted[1], skin).toBe(painted[0]);
    }
  });

  const piecesOf = (slot: string) => [
    ...new Set([
      ...LOOK_ITEMS.filter((i) => i.slot === slot).map((i) => i.id),
      ...Object.entries(RAID_COSMETICS)
        .filter(([, v]) => v.slot === slot)
        .map(([id]) => id),
      ...JOURNEY_ITEMS.filter((i) => i.slot === slot).map((i) => i.id),
    ]),
  ];

  it("every entrance plays when its wearer arrives", () => {
    const ids = piecesOf("entrance");
    expect(ids.length).toBeGreaterThan(5);
    for (const entrance of ids) {
      const b: Wearer = {
        x: 500,
        y: 600,
        z: 0,
        character: "voltkit",
        entrance,
      };
      expect(wearsFx(b)).toBe(true);
      const c = canvas();
      greetWearer(b);
      expect(() => {
        for (let i = 0; i < 20; i++) {
          drawWornBehind(c.ctx, b, { ...opts, now: 1000 + i * 50 });
          drawWornFront(c.ctx, b, { ...opts, now: 1000 + i * 50 });
        }
      }, entrance).not.toThrow();
      expect(c.painted(), entrance).toBeGreaterThan(0);
    }
  });

  it("every victory plays for its whole finale, then stops", () => {
    const ids = piecesOf("victory");
    expect(ids.length).toBeGreaterThan(5);
    for (const victory of ids) {
      const b: Wearer = { x: 500, y: 600, z: 0, character: "voltkit", victory };
      let r = { painted: 0, most: 0 };
      expect(() => (r = play(b)), victory).not.toThrow();
      expect(r.painted, victory).toBeGreaterThan(0);
      expect(b.sfx!.cheerAt).toBeNull();
    }
  });

  it("nothing plays until it is due", () => {
    const b: Wearer = {
      x: 500,
      y: 600,
      z: 0,
      character: "voltkit",
      entrance: piecesOf("entrance")[0],
      victory: piecesOf("victory")[0],
    };
    const quiet = canvas();
    drawWornBehind(quiet.ctx, b, { ...opts, now: 1000 });
    drawWornFront(quiet.ctx, b, { ...opts, now: 1000 });
    expect(quiet.painted()).toBe(0);
  });

  // Owner's rules, 22 Dec: Reduce motion is calmer, not off.
  it("with reduced motion they show still, shed nothing, then leave", () => {
    for (const slot of ["entrance", "victory"] as const) {
      const b: Wearer = {
        x: 500,
        y: 600,
        z: 0,
        character: "voltkit",
        [slot]: piecesOf(slot)[0],
      };
      const paintedAt = (now: number) => {
        const c = canvas();
        drawWornBehind(c.ctx, b, { ...opts, reduced: true, now });
        drawWornFront(c.ctx, b, { ...opts, reduced: true, now });
        return c.painted();
      };
      if (slot === "entrance") greetWearer(b);
      else cheerWearer(b, 1000);
      let shown = 0;
      for (let t = 1000; t < 1600; t += 50) shown += paintedAt(t);
      expect(shown, slot).toBeGreaterThan(0);
      expect(b.sfx!.particles, slot).toEqual([]);
      for (let t = 1600; t < 9000; t += 50) paintedAt(t);
      expect(paintedAt(9000), `${slot} is over`).toBe(0);
    }
  });

  it("a skin for another champion shows nothing (as in a match)", () => {
    const skin = Object.keys(SKIN_ART).find((s) => s.startsWith("voltkit-"))!;
    const b: Wearer = { x: 0, y: 0, z: 0, character: "lumoth", skin: { skin } };
    expect(wearsFx(b)).toBe(false);
  });
});
