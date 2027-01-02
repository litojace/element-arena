import { describe, expect, it, vi } from "vitest";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets, partsFor } from "../../apps/client/src/animation/assets";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import {
  creatureLayers,
  ANIMATED_CRESTS,
} from "../../apps/client/src/creature-design";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { RigImage as Image } from "./rig-stage";

vi.mock("phaser", () => ({ default: {} }));

/** Frames of the flame and hat layers, standing idle or attacking. */
function frames(
  id: CharacterId,
  skin?: string,
  dir = Math.PI / 2,
  state?: string,
) {
  const graphics: any = new Proxy({}, { get: () => () => graphics });
  const images: Image[] = [];
  const scene = {
    time: { now: 0 },
    textures: { exists: () => true },
    load: { isLoading: () => true, start() {} },
    add: {
      container: () => new Image(),
      graphics: () => graphics,
      image: (x: number, y: number, key: string) => {
        const image = new Image().setPosition(x, y).setTexture(key);
        images.push(image);
        return image;
      },
    },
  };
  // Built on its own look, then wearing the skin (FighterRig.wear), as in play.
  const rig = new FighterRig(scene as any, id, rigAssets(id));
  vi.spyOn(rig as any, "drawEffects").mockImplementation(() => {});
  (rig as any).tiltAt = Infinity;
  const flame = (rig as any).images.get("flame") as Image;
  // (Only the champions with an animated crest have one.)
  const hat = ((rig as any).images.get("hat") ?? new Image()) as Image;
  const head = (rig as any).images.get("head") as Image;
  const pose: AnimationPose = {
    hp: 100,
    speed: 0,
    angle: dir,
    dash: false,
    jump: false,
    skin: skin ? { skin, stage: 1 } : undefined,
  } as any;
  const out: {
    flame: [number, number, number];
    hat: [number, number, number];
    head: number;
  }[] = [];
  for (let f = 0; f < 120; f++) {
    if (state && f === 10) rig.trigger(state as any, 50_000 + f * 16, 500);
    rig.render(pose, 200, 174, 50_000 + f * 16, 1, false);
    out.push({
      flame: [flame.scaleX, flame.scaleY, flame.rotation],
      hat: [hat.scaleX, hat.scaleY, hat.rotation],
      head: head.rotation,
    });
  }
  return out;
}

/** The bright hem of Cinder Buccaneer's scarf. */
const SCARF_HEM = "#7a1520";
describe("headwear over an animated crest rides the head", () => {
  it("gives only the champions with an animated crest a hat layer", () => {
    for (const id of Object.keys(CHARACTERS) as CharacterId[])
      expect(partsFor(id).includes("hat"), id).toBe(ANIMATED_CRESTS.has(id));
  });

  it("moves a skin's headwear off Cindrake's living flame, the crest itself staying on it", () => {
    for (const dir of ["down", "right", "up"] as const) {
      const { layers } = creatureLayers("cindrake", dir, "normal", {
        skin: "cindrake-sky-pirates",
        stage: 1,
      });
      // The scarf (and its knot) on the hat layer or the head's; the fire alone on the crest's.
      // (In profile and from behind it goes under the horns, on the head itself.)
      const riding = dir === "down" ? layers.hat : layers.head;
      expect(riding, dir).toContain(SCARF_HEM);
      expect(layers.flame, dir).not.toContain(SCARF_HEM);
    }
    // Skins that keep Cindrake's own flame put all their headwear on the hat.
    const { layers } = creatureLayers("cindrake", "down", "normal", {
      skin: "cindrake-stars-stripes",
      stage: 1,
    });
    expect(layers.hat).toContain("skin-accessory");
    expect(layers.flame).not.toContain("skin-accessory");
  });

  it("lets the flame flicker while the hat holds still with the head", () => {
    const f = frames("cindrake", "cindrake-sky-pirates");
    const flameScales = new Set(f.map((x) => x.flame[1].toFixed(4)));
    expect(flameScales.size).toBeGreaterThan(5);
    for (const x of f) {
      expect(x.hat[0]).toBe(0.5);
      expect(x.hat[1]).toBe(0.5);
      expect(x.hat[2]).toBeCloseTo(x.head, 6);
    }
  });

  it("keeps the hat steady through an attack and in profile", () => {
    for (const [dir, state] of [
      [0, "attack"],
      [Math.PI / 2, "cast"],
    ] as const) {
      const f = frames("cindrake", "cindrake-sky-pirates", dir, state);
      for (const x of f) {
        expect(x.hat[0]).toBe(0.5);
        expect(x.hat[1]).toBe(0.5);
      }
    }
  });
});

describe("what is set in a champion's brow never leaves it", () => {
  const SET: CharacterId[] = ["halcyra", "mystowl", "astrabun"];
  it.each(SET)("%s: turns with the head when hit or casting, side on", (id) => {
    for (const dir of [0, Math.PI])
      for (const state of ["hurt", "basic", "skill3"])
        for (const x of frames(id, undefined, dir, state)) {
          expect(x.flame[0], state).toBe(0.5);
          expect(x.flame[1], state).toBe(0.5);
          expect(x.flame[2], state).toBeCloseTo(x.head, 6);
        }
  });
});
