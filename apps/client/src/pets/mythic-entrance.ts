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
import type { PetView } from "./pet-art";
import type { MythicSprite, MythicSpriteKind } from "./mythic-fx";
import { easeIn, easeOut, life, mix, pop, span } from "../skins/fx-timing";
import { ringOrbit } from "./mythic/nebula-rings";
import { dark, light } from "./pet-colour";
import { scaledAbout, topPivot, type Mat, type PetBone } from "./pet-rig";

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
      // Down small over its bud, then up tall as the flower opens.
      const wait = bump(q / 0.42),
        up = bump((q - BLOOM_OPENS) / 0.62);
      return {
        lift: 9 * up,
        tilt: 0,
        sx: 1 + 0.05 * wait - 0.05 * up,
        sy: 1 - 0.07 * wait + 0.09 * up,
      };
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
      // Far off in the warp, then out of it: a little too big, settling.
      const far = life(q, 0, 0.14, 0.24, RING_SNAPS),
        out = bump((q - RING_SNAPS + 0.04) / 0.34);
      return {
        lift: 0,
        tilt: 0,
        sx: 1 - 0.27 * far + 0.09 * out,
        sy: 1 - 0.27 * far + 0.07 * out,
      };
    }
  }
}

/** When (0–1 of the entrance) Aurora Bloom's bud starts to open. */
const BLOOM_OPENS = 0.32;
/** When Nebula Shell's ring snaps round it. */
const RING_SNAPS = 0.46;

/**
 * Its ornament's size as it arrives, about where it grows: Aurora Bloom's
 * flower folds into a bud, then opens, a little too wide at first.
 */
export function entranceTop(
  ent: PetMythicEntrance | undefined,
  e: number | null,
): { sx: number; sy: number } {
  if (ent !== "aurora-rise" || e === null) return TOP_REST;
  const q = clamp(e / ENTRANCE_SECONDS, 0, 1);
  const open =
    q < BLOOM_OPENS
      ? 1 - easeOut(span(q, 0, 0.15))
      : pop(span(q, BLOOM_OPENS, BLOOM_OPENS + 0.26));
  const wide = 0.2 * bump((q - BLOOM_OPENS - 0.06) / 0.4);
  return {
    sx: mix(0.3, 1, open) + wide,
    sy: mix(0.86, 1, open) + 0.3 * wide,
  };
}
const TOP_REST = { sx: 1, sy: 1 };

/** The rig's bones this frame with its ornament at that size, in place. */
export function withEntranceTop(
  bones: Partial<Record<PetBone, Mat>>,
  skin: PetSkin,
  view: PetView,
  e: number | null,
) {
  const size = entranceTop(skin.mythic?.entrance, e);
  if (size !== TOP_REST && bones.accTop)
    bones.accTop = scaledAbout(
      bones.accTop,
      topPivot(skin, view, [50, 30]),
      size,
    );
  return bones;
}

/**
 * Its ring as it arrives, `reach` its size to its own: Nebula Shell's is
 * away while it comes, then closes in from wide and snaps round it.
 */
export function entranceRing(
  ent: PetMythicEntrance,
  e: number | null,
): { reach: number; alpha: number } {
  if (ent !== "warp" || e === null) return RING_REST;
  const q = clamp(e / ENTRANCE_SECONDS, 0, 1);
  if (q < 0.12) return { reach: 1, alpha: 1 - q / 0.12 };
  const close = span(q, RING_SNAPS - 0.12, RING_SNAPS + 0.04);
  return { reach: mix(1.7, 1, easeIn(close)), alpha: clamp(close / 0.7, 0, 1) };
}
const RING_REST = { reach: 1, alpha: 1 };

/** How long its aura takes to come in on the stage (s). */
const AURA_IN = 0.25;
/**
 * How far its aura and its head's sparks have come in, `e` seconds into its
 * arrival on the Shop's stage (1 once it has arrived): the svg standing
 * there until its parts are painted has neither. The Lobby's still picture
 * has both (mythic-still.ts), so there they are never faded.
 */
export const auraLight = (e: number | null) =>
  e === null ? 1 : span(e, 0, AURA_IN);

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
) => MythicSprite;

/** A light tint of a skin's colour, made once per skin and colour. */
const tints = new Map<string, string>();
const tint = (skin: PetSkin, key: "accent" | "trim") => {
  const id = `${skin.id}:${key}`;
  let c = tints.get(id);
  if (!c) tints.set(id, (c = light(skin.colors[key], 0.5)));
  return c;
};

/** A ring running out from under it: in quickly, then fading as it grows. */
const ringOut = (u: number) => span(u, 0, 0.15) * (1 - u);

/**
 * Its entrance's sprites `e` s in: `pivot` is its ornament's. At most
 * ENTER_MAX.
 */
export function entranceSprites(
  skin: PetSkin,
  ent: PetMythicEntrance,
  e: number,
  view: PetView,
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
        const seen = span(q, 0, 0.1);
        put("comet", "front", x, y, 3.4, a + Math.PI, seen, c.accent);
        put("streak", "front", x, y, 18, a, 0.8 * seen, "#ffffff");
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
          0.9 * ringOut(v),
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
      // Two curtains of its light sweep up from the floor behind it, the
      // far one its violet, and lift away as they fade; motes rise in them.
      const height = 122 * easeOut(span(q, 0.04, 0.46));
      const away = 20 * easeIn(span(q, 0.62, 1));
      for (const [color, turn, tall, strong] of [
        [dark(c.body2 ?? c.trim, 0.3), 2.2, 1, 0.95],
        [c.accent, 0, 0.88, 1],
      ] as const)
        put(
          "sweep",
          "back",
          50,
          GROUND - 2 - away,
          height * tall,
          turn,
          strong * life(q, 0.04, 0.2, 0.6, 1),
          color,
        ).space = "ground";
      for (let i = 0; i < 6; i++) {
        const u = span(q, 0.2 + 0.05 * i, 0.72 + 0.05 * i);
        put(
          "mote",
          "back",
          50 + (i - 2.5) * 17,
          GROUND - 8 - 66 * u,
          2.2,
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
          0.9 * ringOut(u),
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
        "arc",
        "back",
        50,
        GROUND - 1,
        10 + 34 * pop,
        0.3,
        ringOut(pop),
        c.trim,
      );
      put(
        "arc",
        "front",
        50,
        GROUND - 1,
        10 + 34 * pop,
        0.3,
        ringOut(pop),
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
      const seen = life(q, 0, 0.12, 0.45, 0.6);
      put(
        "ring",
        "back",
        50,
        52,
        62 - 34 * u,
        1,
        seen * (0.85 * bump(u * 0.5 + 0.5) + 0.15),
        tint(skin, "trim"),
      );
      put("ring", "back", 50, 52, 70 - 40 * u, 1, 0.5 * seen, c.trim);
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
      // Long streaks rush in from all round and shorten into it.
      const rush = span(q, 0.02, RING_SNAPS + 0.04);
      for (const [color, turn] of [
        [c.accent, 0.1],
        [c.body2 ?? c.trim, 0.31],
      ] as const)
        put("warp", "back", 50, 56, 86, turn, 1, color).sx = rush;
      // One pulse runs out from its ring as it snaps shut, on both sides
      // of it as the ring is: its near half under its head.
      const ring = ringOrbit(view),
        pulse = span(q, RING_SNAPS + 0.04, 0.94);
      for (const layer of ["back", "front"] as const) {
        const half = put(
          "orbit",
          layer,
          ring.cx,
          ring.cy,
          ring.rx * mix(1, 1.5, easeOut(pulse)),
          ring.ry / ring.rx,
          pulse > 0 ? 0.8 * (1 - pulse) ** 1.3 : 0,
          c.accent,
        );
        half.tilt = ring.tilt;
        half.bone = "body";
        if (layer === "front") half.after = "body";
      }
      break;
    }
  }
}
