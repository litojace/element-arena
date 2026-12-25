import type Phaser from "phaser";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  castingHand,
  castLightShade,
  handLights,
} from "../../apps/client/src/champion-redesign/cast-light";
import {
  creatureSvgRenderer,
  proportioned,
} from "../../apps/client/src/creature-design";
import {
  addCastLights,
  castLightKey,
} from "../../apps/client/src/animation/cast-light-images";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { shapesOf } from "../../apps/client/src/skins/svg-points";
import { fakeRig, type Drawn } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));
const IDS = Object.keys(CHARACTERS) as CharacterId[];
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

const START = 50_000;
/** Every frame of a basic attack, from just before it to well after. */
function basic(id: CharacterId) {
  const { frame, start, lights } = fakeRig(id);
  frame(START - 16);
  start("basic", START);
  return Array.from({ length: 40 }, (_, at) => ({
    drawn: frame(START + at * 16),
    lights: lights(),
  }));
}
/** Today's pale ring where a move leaves. */
const rings = (frame: Drawn[]) =>
  frame.filter(([name]) => name === "strokeCircle").length;
const circles = (frame: Drawn[]) =>
  frame.filter(([name]) => name === "fillCircle").length;

/** The furthest a hand's light may start from a drawn edge of its part. */
const NEAR = 8;

describe("where a redesigned champion casts from", () => {
  it.each(IDS)("%s: is on its hand, fin, wing or grip in every view", (id) => {
    const design = POLISHED[id]!;
    useRedesign(id, design);
    for (const dir of ["down", "left", "up"] as const) {
      const { part, at } = castingHand(design, dir),
        [x, y] = proportioned(part, ...at),
        reach = [...shapesOf(creatureSvgRenderer(id, dir)(part))].flat();
      const nearest = Math.min(
        ...reach.map(([px, py]) => Math.hypot(px - x, py - y)),
      );
      expect(nearest, `${dir}: from its ${part}`).toBeLessThan(NEAR);
    }
  });
});

/**
 * From behind, their hand or wing is out past the body, light and all. A paw
 * that hangs at the side (plush/arm-poses.ts) has its light behind it, glowing
 * round it.
 */
const HAND_OUT: CharacterId[] = ["mossloth", "duskveil"];
type Move = "basic" | "skill1" | "skill3";
/** Facing away, up the court. */
const BACK = -Math.PI / 2;

describe("a redesigned champion's cast", () => {
  /** Whether its light lies over the body, under it or both, mid-cast. */
  const over = (id: CharacterId, angle: number, move: Move = "basic") => {
    const { frame, start, depth, lights } = fakeRig(id);
    frame(START - 16, { angle });
    start(move, START);
    frame(START + 90, { angle });
    frame(START + 110, { angle });
    return [true, false].filter((front) =>
      lights().some((light) => light.depth > depth() === front),
    );
  };

  it.each(IDS)("%s: shines from in front of its body, in every view", (id) => {
    useRedesign(id, POLISHED[id]!);
    // Facing you or side on, the light at the hand is before the body and the
    // rest glows round it from behind; from behind the body, shell and tail
    // are before the light, so it shows past the outline.
    expect(over(id, Math.PI / 2), "front").toEqual([true, false]);
    expect(over(id, 0), "side").toEqual([true, false]);
    expect(over(id, BACK), "back").toEqual(
      HAND_OUT.includes(id) ? [true, false] : [false],
    );
  });
  // Voltkit's ultimate in Goldmend: a light as big as the move hid its chest,
  // sleeves and costume for the whole of it.
  it.each(IDS)("%s: a bigger move glows wider, not over the body", (id) => {
    useRedesign(id, POLISHED[id]!);
    const reach = (move: Move, front: boolean) => {
      const { frame, start, depth, lights } = fakeRig(id);
      frame(START - 16, { angle: Math.PI / 2 });
      start(move, START);
      frame(START + 90, { angle: Math.PI / 2 });
      frame(START + 110, { angle: Math.PI / 2 });
      const found = lights().filter(({ depth: at }) => at > depth() === front);
      return Math.max(...found.map(({ scale }) => scale));
    };
    expect(reach("skill3", true)).toBeCloseTo(reach("basic", true), 1);
    expect(reach("skill3", false)).toBeGreaterThan(1.4 * reach("basic", false));
  });
  it("duskveil: skill3 holds the hand in, so its light is behind", () => {
    useRedesign("duskveil", POLISHED.duskveil!);
    expect(over("duskveil", BACK, "skill3")).toEqual([false]);
  });

  it("is one soft light: from almost nothing at its edge, with no bands", () => {
    for (const kind of ["round", "behind", "over"] as const) {
      const alphas = Array.from(
        { length: 65 },
        (_, i) => castLightShade(0xff6633, kind, 1 - i / 64).alpha,
      );
      expect(alphas[0], kind).toBe(0);
      for (let i = 1; i < alphas.length; i++) {
        expect(alphas[i], kind).toBeGreaterThan(alphas[i - 1]!);
        expect(alphas[i]! - alphas[i - 1]!, kind).toBeLessThan(0.03);
      }
    }
  });
  it("is in the champion's color, and white in its middle", () => {
    const at = (out: number) =>
      castLightShade(0xff6633, "behind", out).rgb.map(Math.round);
    expect(at(0.95)).toEqual([0xff, 0x66, 0x33]);
    expect(Math.min(...at(0))).toBeGreaterThan(0xc0);
  });

  // The glow lay over the paw it came from, almost solid: Lumoth's, Voltkit's
  // and Auralynx's near paws lost their outlines in every move (the lead).
  it("leaves the paw's outline to be read through it", () => {
    const lit = { radius: 12, lit: 1, unit: 1 };
    expect(handLights(1, lit).map(({ kind }) => kind)).toEqual([
      "round",
      "over",
    ]);
    const solid = (kind: "round" | "over") =>
      castLightShade(0xffd95a, kind, 0).alpha;
    expect(solid("over")).toBeLessThan(0.45);
    // It is as bright as it was round the paw and behind it.
    expect(solid("round")).toBeGreaterThan(0.8);
  });

  it.each(IDS)("%s: has a light at the hand in place of the ring", (id) => {
    const today = basic(id);
    expect(today.flatMap(({ lights }) => lights)).toEqual([]);
    useRedesign(id, POLISHED[id]!);
    const now = basic(id),
      most = (frames: typeof now) =>
        Math.max(...frames.map(({ drawn }) => rings(drawn)));
    expect(most(today)).toBeGreaterThan(most(now));
    const lit = now.map(({ lights }) =>
      Math.max(0, ...lights.map(({ alpha }) => alpha)),
    );
    for (const { color } of now.flatMap(({ lights }) => lights))
      expect(color).toBe(CHARACTERS[id].color);
    expect(Math.max(...lit)).toBeCloseTo(1);
    // It swells and fades, and is gone after.
    for (let i = 1; i < lit.length; i++)
      expect(Math.abs(lit[i]! - lit[i - 1]!)).toBeLessThan(0.35);
    expect(lit.at(-1)).toBe(0);
  });

  // Up to 90 circles a frame, laid over each other: a squad casting took half
  // as long again to draw as version 1's (25 Dec).
  it.each(IDS)(
    "%s: its light is pictures, not discs drawn each frame",
    (id) => {
      const most = () =>
        Math.max(...basic(id).map(({ drawn }) => circles(drawn)));
      const today = most();
      useRedesign(id, POLISHED[id]!);
      // Its sparks are thrown at random, in both.
      expect(most()).toBeLessThan(today + 12);
    },
  );

  it("goes with its fighter out of sight, and comes back in the next cast", () => {
    useRedesign("voltkit", POLISHED.voltkit!);
    const { rig, frame, start, lights } = fakeRig("voltkit");
    frame(START - 16);
    start("basic", START);
    frame(START + 90);
    expect(lights()).not.toEqual([]);
    rig.setVisible(false);
    expect(lights()).toEqual([]);
    frame(START + 106);
    expect(lights()).toEqual([]);
    rig.setVisible(true);
    frame(START + 122);
    expect(lights()).not.toEqual([]);
  });
});

// A climb's Echoes step in mid-fight: their lights were painted then
// (match-nothing-loads.spec.ts, the Spire).
describe("the lights made ahead of a fight", () => {
  it("are every redesigned look's, in the color of its moves", () => {
    useRedesign("pyranda", POLISHED.pyranda!);
    useRedesign("tidefin", POLISHED.tidefin!);
    const asked = new Set<string>();
    const textures = {
      exists: (key: string) => !!asked.add(key),
    } as unknown as Phaser.Textures.TextureManager;
    const worn = "tidefin-sky-pirates";
    addCastLights(textures, [
      { character: "pyranda", look: null },
      { character: "tidefin", look: { skin: worn } },
      // Version 1's has no such light.
      { character: "voltkit", look: null },
    ]);
    const colors = [CHARACTERS.pyranda.color, SKIN_ART[worn].skill!];
    expect([...asked].sort()).toEqual(
      colors
        .flatMap((color) =>
          (["round", "behind", "over"] as const).map((kind) =>
            castLightKey(color, kind),
          ),
        )
        .sort(),
    );
  });
});
