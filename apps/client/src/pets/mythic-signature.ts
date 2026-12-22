/**
 * A Mythical pet's signature move (docs/pets/mythic.md, step 5): its own
 * trick, now and then while it waits and on a tap, in the Lobby, the Plaza
 * and on the Shop's stage (where it is its hello). Each is data here:
 *
 * - how long it lasts;
 * - the whole pet's pose (`signatureBody`: lift, tilt, squash), as
 *   pet-rig.ts `trickPose` gives every trick;
 * - its parts' pose (`signatureParts`), laid over the rig's own after its
 *   ornament has moved, so the ornament can join in;
 * - its sprites (`signatureSprites`), drawn with its aura (mythic-fx.ts).
 *
 * Never in a fight: a fight plays only a pet's power.
 */
import type {
  PetMythicSignature,
  PetSkin,
} from "../../../../packages/shared/src/pets";
import type { MythicSpriteKind, MythicSprite } from "./mythic-fx";
import type { PetView } from "./pet-art";
import { SHELL_CROWN } from "./pet-bodies";
import { light } from "./pet-colour";
import type { Joint, PetBone } from "./pet-rig";

export type PetSignature = PetMythicSignature;
export const PET_SIGNATURES: readonly PetSignature[] = [
  "stargaze",
  "bloom",
  "tide-call",
  "seed-shower",
  "howl",
  "starmap",
];
export const isSignature = (trick: string | null): trick is PetSignature =>
  !!trick && (PET_SIGNATURES as readonly string[]).includes(trick);

/** How long each lasts (s). */
export const SIGNATURE_SECONDS: Record<PetSignature, number> = {
  stargaze: 2.2,
  bloom: 2,
  "tide-call": 2.4,
  "seed-shower": 2.2,
  howl: 2.2,
  starmap: 2.6,
};
/** At most this many sprites of its signature a frame (beside its aura's). */
export const SIGN_MAX = 10;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** 0 → 1 → 0 over p in 0–1. */
const bump = (p: number) => Math.sin(clamp(p, 0, 1) * Math.PI);
/** In over its first sixth, out over its last (as the rig's tricks). */
const onOf = (q: number) => clamp(Math.min(q * 6, (1 - q) * 6), 0, 1);
/** 0 → 1 over its first fifth, held, → 0 over its last fifth. */
const holdIn = (q: number) => clamp(Math.min(q / 0.2, (1 - q) / 0.2), 0, 1);

/** The whole pet's pose `q` (0–1) through its signature at `t` s. */
export function signatureBody(sig: PetSignature, q: number, t: number) {
  const on = onOf(q);
  switch (sig) {
    case "stargaze":
      // Up on its toes to look at the sky.
      return { lift: 5 * on, tilt: 0, sx: 1 - 0.03 * on, sy: 1 + 0.07 * on };
    case "bloom": {
      // A crouch, then up as its bloom opens.
      const crouch = bump(q / 0.25),
        rise = bump((q - 0.2) / 0.65);
      return {
        lift: 7 * rise,
        tilt: 0,
        sx: 1 + 0.07 * crouch - 0.03 * rise,
        sy: 1 - 0.08 * crouch + 0.05 * rise,
      };
    }
    case "tide-call":
      // It rises on a ring of water, and down again.
      return { lift: 9 * bump(q), tilt: 0, sx: 1, sy: 1 + 0.04 * on };
    case "seed-shower": {
      // A shake of its canopy, dying away.
      const k = clamp(1 - q / 0.55, 0, 1);
      return {
        lift: 1.5 * bump(q / 0.55),
        tilt: Math.sin(t * 26) * 0.07 * k * on,
        sx: 1,
        sy: 1,
      };
    }
    case "howl":
      // Up tall for its howl.
      return { lift: 0, tilt: 0, sx: 1 - 0.03 * on, sy: 1 + 0.06 * on };
    case "starmap":
      // Still, proud: it lets the stars draw.
      return { lift: 0, tilt: 0, sx: 1, sy: 1 + 0.02 * on };
  }
}

/**
 * Its parts' pose, laid over the rig's (`P`, this frame's joints) after its
 * ornament has moved. In profile its face is on the left: a head turned
 * clockwise (r > 0) lifts its nose.
 */
export function signatureParts(
  P: Record<PetBone, Joint>,
  sig: PetSignature,
  q: number,
  t: number,
  view: PetView,
) {
  const on = onOf(q);
  const profile = view === "side" || view === "front3q";
  const lookUp = (k: number) => {
    if (profile) P.head.r += 0.24 * k;
    else P.head.y -= 1.6 * k;
    P.eyes.y -= 2 * k;
  };
  switch (sig) {
    case "stargaze": {
      // It looks up as its comet whirls round and flashes.
      lookUp(on * 1.5);
      P.accTop.y -= 3 * on;
      P.accTop.r += Math.sin(q * Math.PI * 2) * 0.22 * on;
      const flash = bump((q - 0.4) / 0.35);
      P.accTop.sx *= 1 + 0.16 * flash;
      P.accTop.sy *= 1 + 0.16 * flash;
      break;
    }
    case "bloom": {
      // Its bloom opens wide, arms out, eyes shut happy.
      const open = holdIn(q);
      P.accTop.sx *= 1 + 0.32 * open;
      P.accTop.sy *= 1 + 0.32 * open;
      P.armL.r += 1.1 * on;
      P.armR.r -= 1.1 * on;
      P.eyes.sy *= 1 - 0.65 * open;
      break;
    }
    case "tide-call": {
      // Head up and out, calling.
      lookUp(on * 0.8);
      if (profile) P.head.x -= 1.5 * on;
      P.head.y -= 1.5 * on;
      P.accTop.r += Math.sin(t * 5) * 0.12 * on;
      break;
    }
    case "seed-shower": {
      // Its canopy shakes; it watches its seeds fall, eyes bright.
      const k = clamp(1 - q / 0.55, 0, 1) * on;
      P.top.r += Math.sin(t * 30) * 0.18 * k;
      P.accTop.r += Math.sin(t * 30 + 0.6) * 0.1 * k;
      P.body.r += Math.sin(t * 26) * 0.03 * k;
      P.eyes.y += 1.2 * bump((q - 0.35) / 0.6);
      break;
    }
    case "howl": {
      // Head back, eyes shut, ears back; its moon flares full.
      lookUp(on * 1.4);
      P.eyes.sy *= 1 - 0.75 * holdIn(q);
      P.earL.r -= 0.3 * on;
      P.earR.r += 0.3 * on;
      const flare = bump((q - 0.15) / 0.65);
      P.accTop.sx *= 1 + 0.3 * flare;
      P.accTop.sy *= 1 + 0.3 * flare;
      break;
    }
    case "starmap": {
      // It looks up at the stars it draws.
      lookUp(on * 0.6);
      break;
    }
  }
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

/** Its stars over its shell, from the crest (art units, front on). */
const STARMAP: readonly [number, number][] = [
  [-24, 14],
  [-13, 4],
  [0, 1],
  [12, 6],
  [23, 15],
];
/** Where World Seed's seeds fall from under its canopy: out past its body, so they show the whole way down. */
const SEED_FALL: readonly [number, MythicSprite["layer"]][] = [
  [-36, "front"],
  [27, "front"],
  [-26, "front"],
  [36, "front"],
];
/** The ground (art units). */
const GROUND = 92;

/**
 * Its signature's sprites `q` (0–1) through it: `pivot` is its ornament's
 * (where `top` sprites ride). At most SIGN_MAX.
 */
export function signatureSprites(
  skin: PetSkin,
  sig: PetSignature,
  q: number,
  t: number,
  view: PetView,
  [px, py]: readonly [number, number],
  put: Put,
) {
  const c = skin.colors;
  const on = onOf(q);
  switch (sig) {
    case "stargaze": {
      // Sparks spiral up round its comet, faster as it looks; a flash.
      for (let i = 0; i < 5; i++) {
        const a = q * Math.PI * 7 + (i * Math.PI * 2) / 5;
        const rr = 7 + 5 * q;
        put(
          "spark",
          "top",
          px + Math.cos(a) * rr,
          py + Math.sin(a) * rr * 0.55 - 6 * q,
          1.6,
          0,
          on * (0.5 + 0.5 * Math.sin(a * 2 + t * 9)),
          i % 2 ? c.accent : "#ffffff",
        );
      }
      const flash = bump((q - 0.4) / 0.35);
      put("glint", "top", px, py, 7 * flash, 0, flash, "#ffffff");
      break;
    }
    case "bloom": {
      // Petals burst out of its opening bloom.
      const u = clamp((q - 0.25) / 0.7, 0, 1);
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + ((i - 2.5) / 2.5) * 1.25;
        const d = 4 + 20 * u;
        put(
          "mote",
          "top",
          px + Math.cos(a) * d,
          py + Math.sin(a) * d + 10 * u * u,
          2,
          0,
          bump(u) * 0.95,
          i % 2 ? c.trim : tint(skin, "accent"),
        );
      }
      break;
    }
    case "tide-call": {
      // Rings of water spread out under it; bubbles rise.
      // Each ring's far half behind it and its near half in front of its
      // feet, meeting at its ends: a ring round it, not behind it.
      for (let i = 0; i < 2; i++) {
        const u = (q * 2 + i / 2) % 1;
        const rx = 16 + 38 * u,
          al = (1 - u) * on;
        put("arc", "back", 50, GROUND - 1, rx, 0.28, al, tint(skin, "accent"));
        put("arc", "front", 50, GROUND - 1, rx, 0.28, al, tint(skin, "accent"));
      }
      for (let i = 0; i < 4; i++) {
        const u = (q * 1.6 + i / 4) % 1;
        put(
          "bubble",
          i % 2 ? "front" : "back",
          50 + (i - 1.5) * 15 + Math.sin(t * 4 + i) * 2,
          GROUND - 4 - 34 * u,
          2 + 0.6 * (i % 2),
          0,
          bump(u) * 0.9 * on,
          tint(skin, "accent"),
        );
      }
      break;
    }
    case "seed-shower": {
      // Seeds fall from its canopy; each sprouts a star where it lands.
      SEED_FALL.forEach(([dx, layer], i) => {
        const s = 0.08 + i * 0.09;
        const u = clamp((q - s) / 0.32, 0, 1);
        const x = px + dx;
        if (u < 1)
          put(
            "seed",
            layer,
            x,
            py + 8 + (GROUND - 3 - py - 8) * u * u,
            2.8,
            0,
            // Each seed fades in as it drops from the canopy (never pops).
            clamp((q - s) / 0.06, 0, 1),
            c.trim,
          );
        else {
          // It lands: a star pops up out of the ground, a ring round it.
          const g = bump((q - s - 0.32) / 0.4);
          put("glint", layer, x, GROUND - 4 - 4 * g, 6.5 * g, 0, g, "#ffffff");
          put("ring", "back", x, GROUND - 1, 3 + 7 * g, 0.4, g * 0.9, c.trim);
        }
      });
      break;
    }
    case "howl": {
      // Rings of light ripple out from its flaring moon.
      for (let i = 0; i < 3; i++) {
        const u = clamp((q - 0.15 - i * 0.16) / 0.5, 0, 1);
        put(
          "ring",
          "top",
          px + 2,
          py,
          9 + 22 * u,
          1,
          u > 0 && u < 1 ? 0.8 * (1 - u) : 0,
          i % 2 ? c.trim : tint(skin, "trim"),
        );
      }
      break;
    }
    case "starmap": {
      // A constellation draws itself over its shell, star by star.
      const crest = SHELL_CROWN[view];
      const k =
        view === "side" ? 0.7 : view === "front" || view === "back" ? 1 : 0.85;
      const fade = clamp((1 - q) / 0.15, 0, 1);
      for (let i = 0; i < STARMAP.length; i++) {
        const [ax, ay] = STARMAP[i]!;
        const x = crest.x + ax * k,
          y = crest.y + ay;
        const at = 0.1 + i * 0.13;
        const g = clamp((q - at) / 0.08, 0, 1) * fade;
        put(
          "glint",
          "front",
          x,
          y,
          2.2 + 0.6 * Math.sin(t * 6 + i),
          0,
          g,
          "#ffffff",
        );
        const next = STARMAP[i + 1];
        if (!next) continue;
        const nx = crest.x + next[0] * k,
          ny = crest.y + next[1];
        const grow = clamp((q - at - 0.04) / 0.13, 0, 1);
        put(
          "streak",
          "front",
          x,
          y,
          Math.hypot(nx - x, ny - y) * grow,
          Math.atan2(ny - y, nx - x),
          0.75 * fade,
          tint(skin, "trim"),
        );
      }
      break;
    }
  }
}
