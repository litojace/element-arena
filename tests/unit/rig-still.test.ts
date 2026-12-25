import { describe, expect, it, vi } from "vitest";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import { RigImage } from "./rig-stage";

const LEGENDARY = CHAMPION_SKINS.find((s) => s.rarity === "legendary")!;
const MYTHICALS = CHAMPION_SKINS.filter((s) => s.rarity === "mythical");
const championOf = (id: string) =>
  CHAMPION_SKINS.find((s) => s.id === id)!.champion;

vi.mock("phaser", () => ({ default: {} }));

/**
 * Reduce motion in a fight (animation/rig.ts): the rig used to stop before
 * its effects, so an Entrance, a Victory and a skin's own effects were
 * missing. Now each shows still, and only fades.
 */

/** A layer that keeps what is drawn on it, and how strong it shows. */
function layer() {
  const state = { drawn: [] as string[], alpha: 1, visible: true, depth: 0 };
  const g: any = new Proxy(
    {},
    {
      get:
        (_t, name: string) =>
        (...a: number[]) => {
          if (name === "clear") state.drawn = [];
          else if (name === "setAlpha") state.alpha = a[0];
          else if (name === "setDepth") state.depth = a[0];
          else if (name === "setVisible") state.visible = !!a[0];
          else if (/^(fill|stroke|line)/.test(name))
            state.drawn.push(`${name} ${JSON.stringify(a)}`);
          return g;
        },
    },
  );
  return { g, state };
}

interface Frame {
  fx: string[];
  piece: number;
  y: number;
  /** How much of the body shows. */
  body: number;
  /** The depths of the layer behind the fighter, where its halo is, and of
   *  the still piece's rearmost one. */
  under: number;
  pieceBack: number;
}
function fight(
  pose: Partial<AnimationPose>,
  champion: CharacterId = "voltkit",
  reduced = true,
) {
  const layers: ReturnType<typeof layer>[] = [];
  const bodies: RigImage[] = [];
  const scene = {
    time: { now: 0 },
    textures: { exists: () => true },
    add: {
      container: () => {
        bodies.push(new RigImage());
        return bodies.at(-1)!;
      },
      graphics: () => {
        layers.push(layer());
        return layers.at(-1)!.g;
      },
      image: (x: number, y: number, key: string) =>
        new RigImage().setPosition(x, y).setTexture(key),
    },
  };
  const rig = new FighterRig(scene as any, champion, rigAssets(champion));
  const own = layers.length;
  const body = bodies[0];
  let now = 16;
  return {
    /** Its ultimate goes off now. */
    trigger: () => rig.trigger("skill3", now, 1300),
    /** Plays `ms`; what each frame showed: its own layers, the still
     *  piece's strength, and where the body was. */
    play(ms: number, change: Partial<AnimationPose> = {}, at = 200) {
      const frames: Frame[] = [];
      for (const end = now + ms; now < end; now += 16) {
        const full: AnimationPose = {
          hp: 100,
          speed: 0,
          angle: Math.PI / 2,
          dash: false,
          jump: false,
          ...pose,
          ...change,
        };
        rig.render(full, at, 200, now, 1, reduced);
        const piece = layers
          .slice(own)
          .filter((l) => l.state.visible && l.state.drawn.length);
        frames.push({
          fx: layers.slice(0, own).flatMap((l) => l.state.drawn),
          piece: Math.max(0, ...piece.map((l) => l.state.alpha)),
          y: body.y,
          body: body.alpha,
          plate: rig.plateSeen,
          under: layers[1].state.depth,
          pieceBack: Math.min(...piece.map((l) => l.state.depth)),
        });
      }
      return frames;
    },
  };
}

describe("Reduce motion in a fight", () => {
  it.each([
    ["entrance", "galaxy-entrance", { greet: true }],
    ["entrance", "festival-entrance", { greet: true }],
    ["victory", "trophy-victory", { victory: true }],
    ["victory", "meteor-finale", { victory: true }],
  ] as const)("shows a still %s (%s) that fades in and out", (slot, id, on) => {
    const { play } = fight({ look: { [slot]: id }, ...on });
    const strength = play(4000).map((f) => f.piece);
    expect(Math.max(...strength)).toBe(1);
    expect(strength[0]).toBeLessThan(0.2);
    expect(strength.at(-1)).toBe(0);
    for (let i = 1; i < strength.length; i++)
      expect(Math.abs(strength[i] - strength[i - 1])).toBeLessThan(0.09);
  });

  it("stands the winner on Rockslide's pile, and sets it down as it fades", () => {
    const on = fight({ look: { victory: "rockslide-flex" }, victory: true });
    const plain = fight({ look: { victory: "trophy-victory" }, victory: true });
    const ys = on.play(4000).map((f) => f.y),
      floor = plain.play(4000)[0].y;
    expect(floor - Math.min(...ys)).toBeGreaterThan(10);
    expect(ys.at(-1)).toBeCloseTo(floor, 5);
    for (let i = 1; i < ys.length; i++)
      expect(Math.abs(ys[i] - ys[i - 1])).toBeLessThan(2);
  });

  it("fades out from where it was when the fighter walks off", () => {
    const { play } = fight({ look: { entrance: "galaxy-entrance" } });
    expect(play(800, { greet: true }).at(-1)!.piece).toBe(1);
    const after = play(1000, { greet: false, speed: 200 }).map((f) => f.piece);
    expect(after[0]).toBeGreaterThan(0.8);
    expect(after.at(-1)).toBe(0);
  });

  it("holds the skin's own effects still, a Stage I Mythical's too", () => {
    for (const skin of [
      { skin: "voltkit-goldmend", stage: 3 },
      { skin: "voltkit-stormcrown", stage: 1 },
    ]) {
      const frames = fight({ skin }).play(1000);
      expect(frames[0].fx.length, skin.skin).toBeGreaterThan(0);
      expect(frames.at(-1)!.fx, skin.skin).toEqual(frames[0].fx);
    }
  });

  // Owner, 22 Dec: what a player owns never disappears. The still plate hid
  // a Goldmend's halo.
  it("keeps a Mythical's halo in front of its own still scene", () => {
    for (const on of [{ greet: true }, { victory: true }]) {
      const skin = { skin: "voltkit-goldmend", stage: 3 };
      const { piece, pieceBack, under } = fight({ skin, ...on })
        .play(800)
        .at(-1)!;
      expect(piece).toBe(1);
      expect(pieceBack).toBeLessThan(under);
    }
  });

  // The still gate, sword, moon and plate stood behind their wearer's own name;
  // a scene no taller than its room leaves it up.
  it.each([
    ["voltkit-stormcrown", { greet: true }, 0],
    ["voltkit-stormcrown", { victory: true }, 0],
    ["voltkit-goldmend", { greet: true }, 0],
    ["voltkit-goldmend", { victory: true }, 0],
    ["voltkit-hon-viet", { victory: true }, 1],
  ] as const)("fades the name for %s's still scene (%o)", (skin, on, least) => {
    const seen = fight({ skin: { skin, stage: 3 }, ...on })
      .play(4000)
      .map((f) => f.plate);
    expect(Math.min(...seen)).toBe(least);
    expect(seen.at(-1)).toBe(1);
    for (let i = 1; i < seen.length; i++)
      expect(Math.abs(seen[i] - seen[i - 1])).toBeLessThan(0.09);
  });

  // The closed jar had Tidefin's gills and Lumoth's feelers beside it.
  it("hides a Goldmend inside its shut jar, and never with Reduce motion", () => {
    const greet = { skin: { skin: "tidefin-goldmend", stage: 1 }, greet: true },
      seen = (reduced: boolean) =>
        fight(greet, "tidefin", reduced)
          .play(1600)
          .map((f) => f.body);
    const moving = seen(false);
    expect(Math.min(...moving)).toBe(0);
    expect(moving[0]).toBe(1);
    // Never gone for long (the jar is mended before it breaks), and it fades:
    // no jump from frame to frame.
    expect(moving.filter((a) => a < 0.5).length * 16).toBeLessThan(600);
    moving.forEach((a, i) =>
      expect(Math.abs(a - (moving[i - 1] ?? a))).toBeLessThan(0.45),
    );
    expect(moving.at(-1)).toBe(1);
    expect(Math.min(...seen(true))).toBe(1);
  });

  // One big scene at a time (skins/own-scene.ts).
  it("never shuts a Goldmend in its jar over the entrance it wears", () => {
    const seen = (reduced: boolean) =>
      fight(
        {
          skin: { skin: "tidefin-goldmend", stage: 1 },
          look: { entrance: "garden-entrance" },
          greet: true,
        },
        "tidefin",
        reduced,
      )
        .play(1600)
        .map((f) => f.body);
    for (const reduced of [false, true])
      expect(Math.min(...seen(reduced))).toBe(1);
  });

  // A Stage I Mythical shows only what it sheds (a knight's smoke, a
  // Goldmend's gold). Its still used to be shed by luck, and a knight's was
  // empty about once in 1,000 fights, from start to end.
  it("holds what a Stage I Mythical sheds however the dice fall", () => {
    const dice = vi.spyOn(Math, "random").mockReturnValue(0.999);
    for (const { id, champion } of MYTHICALS)
      expect(
        fight({ skin: { skin: id, stage: 1 } }, champion).play(16)[0].fx.length,
        id,
      ).toBeGreaterThan(0);
    dice.mockRestore();
  });

  it("rests a scan line on the chest, not across the face", () => {
    // The body pivot, at the neck, stands at y 200 (`play`), the feet below.
    const { fx, y: neck } = fight({
      skin: { skin: "voltkit-arc-unit", stage: 1 },
    }).play(16)[0];
    const lines = fx
      .filter((call) => call.startsWith("lineBetween"))
      .map((call) => JSON.parse(call.slice("lineBetween ".length)))
      .filter(([x0, y0, x1, y1]) => y0 === y1 && x1 - x0 > 20);
    expect(lines.length).toBeGreaterThan(0);
    for (const [, y] of lines) {
      expect(y).toBeGreaterThan(neck + 2);
      expect(y).toBeLessThan(neck + WORLD_ART.fighterFeet);
    }
  });

  it("shows a stage's Ultimate still, and lets it go when the fighter stands", () => {
    // (Lightning zigzags at random each time it is drawn.)
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    // A Mythical's strike, and a Legendary's motif.
    for (const skin of [
      { skin: "voltkit-goldmend", stage: 3 },
      { skin: "voltkit-stormcrown", stage: 3 },
      { skin: LEGENDARY.id, stage: 1 },
    ]) {
      const stage = fight({ skin, oneFrame: true }, championOf(skin.skin));
      const stands = stage.play(16)[0].fx;
      stage.trigger();
      const strikes = stage.play(200).at(-1)!.fx;
      expect(strikes, skin.skin).not.toEqual(stands);
      expect(stage.play(2500).at(-1)!.fx, skin.skin).toEqual(stands);
      stage.trigger();
      expect(stage.play(200).at(-1)!.fx, skin.skin).toEqual(strikes);
    }
    vi.restoreAllMocks();
  });

  it("draws nothing for a fighter who wears nothing", () => {
    for (const f of fight({ greet: true }).play(500))
      expect(f).toMatchObject({ fx: [], piece: 0 });
  });
});
