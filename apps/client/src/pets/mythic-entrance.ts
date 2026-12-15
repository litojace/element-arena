/**
 * A Mythical pet's entrance (docs/pets/mythic.md, step 6): how it arrives,
 * once per showing, in the Lobby and on the Shop's stage (never in a fight:
 * a fight starts behind the loading screen). It plays as its moving parts
 * take over from its still picture, so it starts and ends at rest: the pet
 * is there from the first frame and never pops in or out (a pet that fell
 * in from out of sight would show, vanish, then fall, while its parts
 * paint). Each is data here:
 *
 * - the whole pet's pose (`entrancePose`: lift, tilt, squash), laid over
 *   its trick's;
 * - its sprites (`entranceSprites`), drawn with its aura (mythic-fx.ts).
 */
import type {
  PetMythicEntrance,
  PetSkin,
} from "../../../../packages/shared/src/pets";
import type { MythicSprite, MythicSpriteKind } from "./mythic-fx";
import { light } from "./pet-colour";
import { curtainLight } from "./mythic-curtain";

/** How long an entrance lasts (s). */
export const ENTRANCE_SECONDS = 1.4;
/** At most this many sprites of its entrance a frame (beside its aura's). */
export const ENTER_MAX = 10;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** 0 → 1 → 0 over p in 0–1. */
const bump = (p: number) => Math.sin(clamp(p, 0, 1) * Math.PI);
const TAU = Math.PI * 2;
/** The ground (art units). */
const GROUND = 92;

export interface WholePose {
  lift: number;
  tilt: number;
  sx: number;
  sy: number;
}

/** The whole pet's pose `e` s into its entrance: at rest at both ends. */
export function entrancePose(ent: PetMythicEntrance, e: number): WholePose {
  const q = clamp(e / ENTRANCE_SECONDS, 0, 1);
  switch (ent) {
    case "starfall": {
      // Its star strikes (at a third): a squash, then a hop of joy.
      const hit = bump((q - 0.33) / 0.3),
        hop = bump((q - 0.55) / 0.4);
      return {
        lift: 5 * hop,
        tilt: 0,
        sx: 1 + 0.1 * hit,
        sy: 1 - 0.12 * hit + 0.04 * hop,
      };
    }
    case "aurora-rise": {
      // It rises on its light, unfurling tall.
      const up = bump(q);
      return { lift: 9 * up, tilt: 0, sx: 1 - 0.05 * up, sy: 1 + 0.1 * up };
    }
    case "tide-rise": {
      // It dips into a ripple and rises out of it.
      const dip = bump(q / 0.35),
        rise = bump((q - 0.25) / 0.65);
      return {
        lift: -2.5 * dip + 5 * rise,
        tilt: 0,
        sx: 1 + 0.05 * dip,
        sy: 1 - 0.06 * dip + 0.04 * rise,
      };
    }
    case "sprout-up": {
      // Down small as a seed, then springing up.
      const seed = bump(q / 0.3),
        spring = bump((q - 0.22) / 0.55);
      return {
        lift: 11 * spring,
        tilt: 0,
        sx: 1 + 0.15 * seed - 0.06 * spring,
        sy: 1 - 0.26 * seed + 0.16 * spring,
      };
    }
    case "eclipse": {
      // Still as the dark ring closes, then a shiver as its light flares.
      const flare = bump((q - 0.5) / 0.35);
      return {
        lift: 0,
        tilt: Math.sin(e * 40) * 0.03 * flare,
        sx: 1 - 0.03 * flare,
        sy: 1 + 0.06 * flare,
      };
    }
    case "warp": {
      // Stretched wide by the warp, snapping back with a wobble.
      const pull = bump(q / 0.45),
        wob = Math.sin(clamp((q - 0.35) / 0.65, 0, 1) * Math.PI * 3);
      const fade = 1 - clamp((q - 0.35) / 0.65, 0, 1);
      return {
        lift: 0,
        tilt: 0,
        sx: 1 + 0.28 * pull + 0.06 * wob * fade,
        sy: 1 - 0.14 * pull - 0.04 * wob * fade,
      };
    }
  }
}

/** A whole-pet pose with its entrance's laid over it (`out`, reused). */
export function withEntrance(
  pose: WholePose,
  ent: PetMythicEntrance | undefined,
  e: number | null,
  out: WholePose,
): WholePose {
  out.lift = pose.lift;
  out.tilt = pose.tilt;
  out.sx = pose.sx;
  out.sy = pose.sy;
  if (!ent || e === null || e >= ENTRANCE_SECONDS) return out;
  const w = entrancePose(ent, e);
  out.lift += w.lift;
  out.tilt += w.tilt;
  out.sx *= w.sx;
  out.sy *= w.sy;
  return out;
}

type Put = (
  kind: MythicSpriteKind,
  layer: MythicSprite["layer"],
  x: number,
  y: number,
  r: number,
  a: number,
  alpha: number,
  color: string,
) => void;

/** A light tint of a skin's colour, made once per skin and colour. */
const tints = new Map<string, string>();
const tint = (skin: PetSkin, key: "accent" | "trim") => {
  const id = `${skin.id}:${key}`;
  let c = tints.get(id);
  if (!c) tints.set(id, (c = light(skin.colors[key], 0.5)));
  return c;
};

/**
 * Its entrance's sprites `e` s in: `pivot` is its ornament's. At most
 * ENTER_MAX.
 */
export function entranceSprites(
  skin: PetSkin,
  ent: PetMythicEntrance,
  e: number,
  [px, py]: readonly [number, number],
  put: Put,
) {
  const q = clamp(e / ENTRANCE_SECONDS, 0, 1);
  const c = skin.colors;
  switch (ent) {
    case "starfall": {
      // A shooting star falls onto its head; starlight rings out on the
      // ground, sparks fly.
      const u = clamp(q / 0.33, 0, 1);
      if (q < 0.33) {
        const x = px + 34 * (1 - u),
          y = py - 6 - 60 * (1 - u);
        const a = Math.atan2(-60, 34);
        put("comet", "front", x, y, 3.4, a + Math.PI, 1, c.accent);
        put("streak", "front", x, y, 18, a, 0.8, "#ffffff");
      }
      const v = clamp((q - 0.33) / 0.6, 0, 1);
      if (v > 0) {
        put(
          "ring",
          "back",
          50,
          GROUND - 1,
          12 + 40 * v,
          0.28,
          0.9 * (1 - v),
          "#ffffff",
        );
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + ((i - 2) / 2) * 1.1;
          put(
            "spark",
            "front",
            px + Math.cos(a) * (4 + 22 * v),
            py + Math.sin(a) * (4 + 22 * v) + 14 * v * v,
            2,
            0,
            1 - v,
            i % 2 ? c.accent : "#ffffff",
          );
        }
      }
      break;
    }
    case "aurora-rise": {
      // Its curtain sweeps up from the ground in one bright pass; motes
      // rise round it.
      put(
        "ray",
        "back",
        50,
        GROUND - 46 * q,
        1,
        0,
        3 * bump(q),
        curtainLight(skin),
      );
      for (let i = 0; i < 6; i++) {
        const s = i / 6;
        const u = clamp((q - s * 0.4) / 0.6, 0, 1);
        put(
          "mote",
          i % 2 ? "front" : "back",
          50 + (i - 2.5) * 13,
          GROUND - 4 - 60 * u,
          2.4,
          0,
          bump(u),
          i % 2 ? c.trim : tint(skin, "accent"),
        );
      }
      break;
    }
    case "tide-rise": {
      // A ripple spreads where it rises; bubbles come up with it.
      for (let i = 0; i < 2; i++) {
        const u = clamp((q - i * 0.2) / 0.7, 0, 1);
        put(
          "ring",
          "back",
          50,
          GROUND - 1,
          14 + 34 * u,
          0.28,
          u > 0 ? 0.9 * (1 - u) : 0,
          tint(skin, "accent"),
        );
      }
      for (let i = 0; i < 5; i++) {
        const u = clamp((q - 0.15 - i * 0.07) / 0.6, 0, 1);
        put(
          "bubble",
          i % 2 ? "front" : "back",
          50 + (i - 2) * 16,
          GROUND - 3 - 40 * u,
          1.5 + 0.4 * (i % 2),
          0,
          bump(u),
          tint(skin, "accent"),
        );
      }
      break;
    }
    case "sprout-up": {
      // A seed glints on the ground; sparkles sprout up round it.
      const seed = bump(q / 0.3);
      put("glint", "front", 50, GROUND - 2, 6 * seed, 0, seed, c.trim);
      // As it pops up: a ring bursts out round its feet.
      const pop = clamp((q - 0.24) / 0.5, 0, 1);
      put(
        "ring",
        "back",
        50,
        GROUND - 1,
        10 + 34 * pop,
        0.3,
        pop > 0 ? 1 - pop : 0,
        c.trim,
      );
      put(
        "arc",
        "front",
        50,
        GROUND - 1,
        10 + 34 * pop,
        0.3,
        pop > 0 ? 1 - pop : 0,
        c.trim,
      );
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + ((i - 2.5) / 2.5) * 1.3;
        const u = clamp((q - 0.22) / 0.7, 0, 1);
        put(
          "spark",
          i % 2 ? "front" : "back",
          50 + Math.cos(a) * (8 + 34 * u),
          GROUND - 6 + Math.sin(a) * (8 + 46 * u),
          3.4,
          0,
          bump(u),
          i % 2 ? c.trim : "#ffffff",
        );
      }
      break;
    }
    case "eclipse": {
      // A ring of its light closes in round it, then its moon flares.
      const u = clamp(q / 0.55, 0, 1);
      put(
        "ring",
        "back",
        50,
        52,
        62 - 34 * u,
        1,
        q < 0.6 ? 0.85 * bump(u * 0.5 + 0.5) + 0.15 : 0,
        tint(skin, "trim"),
      );
      put("ring", "back", 50, 52, 70 - 40 * u, 1, q < 0.6 ? 0.5 : 0, c.trim);
      const flare = bump((q - 0.5) / 0.4);
      put("glint", "top", px + 2, py, 9 * flare, 0, flare, "#ffffff");
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.4;
        put(
          "spark",
          "top",
          px + 2 + Math.cos(a) * (6 + 14 * flare),
          py + Math.sin(a) * (6 + 14 * flare),
          1.6,
          0,
          flare,
          i % 2 ? c.trim : "#ffffff",
        );
      }
      break;
    }
    case "warp": {
      // Warp lines rush in from both sides; stars glint as it snaps back.
      const u = clamp(q / 0.45, 0, 1);
      for (let i = 0; i < 6; i++) {
        const side = i % 2 ? 1 : -1;
        const y = 40 + (i >> 1) * 16;
        const len = 22 * (1 - u);
        const x = 50 + side * (12 + 60 * (1 - u));
        put(
          "streak",
          "front",
          x,
          y,
          len,
          side > 0 ? 0 : Math.PI,
          u < 1 ? 0.85 : 0,
          i % 3 ? "#ffffff" : tint(skin, "trim"),
        );
      }
      const g = bump((q - 0.4) / 0.5);
      for (let i = 0; i < 3; i++)
        put(
          "glint",
          "front",
          30 + i * 20,
          30 + (i % 2) * 14,
          3 * g,
          0,
          g,
          "#ffffff",
        );
      break;
    }
  }
}
