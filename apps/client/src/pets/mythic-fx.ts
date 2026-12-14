/**
 * What a Mythical pet draws round it each frame (docs/pets/mythic.md):
 * its aura (`PetSkin.mythic.aura`: an orbiting comet, fish round its shell,
 * curtains of light...) and the sprites on its head piece (streaks along
 * the comet's tail, motes off a bloom, bubbles off the reef...), as small
 * shapes in the art's units (100 to the box, the ground at y 92, facing
 * left in profile). Each place draws them its own way: the Lobby, the Plaza
 * and the Shop's stage on their canvas (pets/mythic-fx-canvas.ts), a match
 * through the effects engine (pets/pet-follow.ts). Nothing here makes a
 * picture; a frame fills the same few objects again.
 *
 * A sprite is `back` (behind the pet: the far side of an orbit), `front` (in
 * front of it) or `top` (riding its ornament: drawn under the ornament's
 * bone, so it moves with it). For a Mythical they take the place of the
 * generic rising particles: at most AURA_MAX + HEAD_MAX a frame, and during
 * its signature move SIGN_MAX more (pets/mythic-signature.ts), and during
 * its entrance ENTER_MAX more (pets/mythic-entrance.ts).
 */
import type { PetSkin } from "../../../../packages/shared/src/pets";
import { petFaceBox, type PetView } from "./pet-art";
import { light } from "./pet-colour";
import { topMoveOf, topPivot, type PetTrick } from "./pet-rig";
import { isSignature, signatureSprites } from "./mythic-signature";
import { ENTRANCE_SECONDS, entranceSprites } from "./mythic-entrance";

export type MythicSpriteKind =
  | "streak"
  | "spark"
  | "mote"
  | "glint"
  | "bubble"
  | "comet"
  | "fish"
  | "ray"
  | "seed"
  | "planet"
  | "ring"
  /** A ring's near half (its bottom), drawn in front of what it goes round. */
  | "arc";
export interface MythicSprite {
  kind: MythicSpriteKind;
  layer: "back" | "front" | "top";
  x: number;
  y: number;
  /** Its size (art units): a radius, or a streak's length. */
  r: number;
  /**
   * Its heading (radians): a streak's, a comet's or a fish's way. A ring's
   * height to its width instead (1 a circle, less a ring on the ground).
   */
  a: number;
  alpha: number;
  /** One of the skin's colours, or white. */
  color: string;
}

/** The most sprites an aura draws a frame, and a head piece. */
export const AURA_MAX = 3;
export const HEAD_MAX = 5;
/** The curtain of light behind Aurora Bloom: its rays (drawn soft, as one). */
export const CURTAIN_RAYS = 9;

const TAU = Math.PI * 2;

/** A light tint of a skin's accent, made once per skin (a curtain's light). */
const tints = new Map<string, string>();
const lightAccent = (skin: PetSkin): string => {
  let tint = tints.get(skin.id);
  if (!tint) tints.set(skin.id, (tint = light(skin.colors.accent, 0.45)));
  return tint;
};
/**
 * A fish drawn at (x, y), `k` its size (mythic-fx-canvas.ts: its body 8
 * long, its tail 3 more, 6 tall, either way round), touching a box.
 */
export function fishOver(
  b: { x0: number; x1: number; y0: number; y1: number },
  x: number,
  y: number,
  k: number,
) {
  return (
    x + 7 * k > b.x0 && x - 7 * k < b.x1 && y + 3 * k > b.y0 && y - 3 * k < b.y1
  );
}
/**
 * A sprite as drawn touching a box (mythic-fx-canvas.ts: a mote's or
 * seed's glow is 2.2 its size, a comet's star 2 its size). A ring, arc or
 * curtain is an outline round it or a backdrop behind it: never.
 */
export function spriteOver(
  b: { x0: number; x1: number; y0: number; y1: number },
  s: MythicSprite,
) {
  switch (s.kind) {
    case "ring":
    case "arc":
    case "ray":
      return false;
    case "fish":
      return fishOver(b, s.x, s.y, s.r);
    case "streak": {
      const x2 = s.x + Math.cos(s.a) * s.r,
        y2 = s.y + Math.sin(s.a) * s.r;
      return (
        Math.max(s.x, x2) + 1 > b.x0 &&
        Math.min(s.x, x2) - 1 < b.x1 &&
        Math.max(s.y, y2) + 1 > b.y0 &&
        Math.min(s.y, y2) - 1 < b.y1
      );
    }
  }
  const r =
    s.kind === "mote" || s.kind === "seed"
      ? s.r * 2.2
      : s.kind === "comet"
        ? s.r * 2
        : s.r;
  return s.x + r > b.x0 && s.x - r < b.x1 && s.y + r > b.y0 && s.y - r < b.y1;
}
/** 0 → 1 → 0 over q in 0–1. */
const hump = (q: number) => Math.sin(Math.PI * q);
const frac = (v: number) => v - Math.floor(v);

/** One frame's sprites, filling `out` (its objects reused frame to frame). */
export function mythicSprites(
  skin: PetSkin,
  t: number,
  o: {
    view: PetView;
    moving: boolean;
    /** A trick under way and how far through it (0–1): its signature's sprites. */
    trick?: PetTrick | null;
    trickP?: number;
    /** Seconds since its entrance began, if it is arriving (its sprites). */
    entranceT?: number | null;
  },
  out: MythicSprite[],
): MythicSprite[] {
  let n = 0;
  const put = (
    kind: MythicSpriteKind,
    layer: MythicSprite["layer"],
    x: number,
    y: number,
    r: number,
    a: number,
    alpha: number,
    color: string,
  ) => {
    const s = (out[n] ??= {
      kind,
      layer,
      x,
      y,
      r,
      a,
      alpha,
      color,
    });
    s.kind = kind;
    s.layer = layer;
    s.x = x;
    s.y = y;
    s.r = r;
    s.a = a;
    s.alpha = alpha;
    s.color = color;
    n++;
  };
  const m = skin.mythic;
  if (!m) {
    out.length = 0;
    return out;
  }
  const c = skin.colors;
  const run = o.moving ? 1.6 : 1;
  const [px, py] = topPivot(skin, o.view, [50, 30]);
  // From behind, a Shellkin's head is hidden by its shell, and its head
  // piece with it (pet-art.ts): so are their sprites.
  const headHidden =
    skin.species === "shellkin" && (o.view === "back" || o.view === "back3q");

  // ---- its head piece ----
  switch (headHidden ? undefined : topMoveOf(skin)) {
    case "comet": {
      // Streaks run back along its tail; two sparks shed off its end.
      const dx = 30 / 32,
        dy = -11 / 32,
        a = Math.atan2(dy, dx);
      for (let i = 0; i < 3; i++) {
        const q = frac(t * 1.7 * run + i / 3),
          d = 5 + 24 * q;
        put(
          "streak",
          "top",
          px + dx * d,
          py + dy * d + (i - 1) * 1.6,
          5 + 4 * run,
          a,
          hump(q) * 0.9,
          "#ffffff",
        );
      }
      for (let i = 0; i < 2; i++) {
        const q = frac(t * 0.9 + i / 2),
          d = 18 + 10 * i + 6 * q;
        put(
          "spark",
          "front",
          px + dx * d,
          py + dy * d + 9 * q,
          1.8 * (1 - q * 0.6),
          0,
          1 - q,
          i ? c.accent : "#ffffff",
        );
      }
      break;
    }
    case "bloom": {
      // Motes of light rise off its bloom; a glint runs up its middle ray.
      const cols = [c.trim, c.accent, c.body2 ?? c.trim];
      for (let i = 0; i < 3; i++) {
        const q = frac(t * 0.5 + i / 3);
        put(
          "mote",
          "front",
          px + (i - 1) * 7 + Math.sin(t * 2 + i) * 2,
          py - 8 - 24 * q,
          1.4,
          0,
          hump(q) * 0.95,
          cols[i]!,
        );
      }
      const q = frac(t * 0.8);
      put(
        "glint",
        "top",
        px,
        py - 10 - 18 * q,
        2.4,
        0,
        hump(q) * 0.9,
        "#ffffff",
      );
      break;
    }
    case "fan": {
      // Bubbles rise off the reef as its fan sways.
      const xs = [-14, 2, 15];
      for (let i = 0; i < 3; i++) {
        const q = frac(t * 0.55 + i / 3);
        put(
          "bubble",
          "front",
          px + xs[i]! + Math.sin(t * 3 + i) * 1.5,
          py - 2 - 26 * q,
          1 + 1.2 * q,
          0,
          hump(q),
          "#e6fbff",
        );
      }
      break;
    }
    case "halo": {
      // Glints run round its halo's near half.
      for (let i = 0; i < 2; i++) {
        const q = frac(t * 0.35 + i / 2),
          ang = Math.PI * q;
        put(
          "glint",
          "top",
          px + Math.cos(ang) * 25,
          py + 2 + Math.sin(ang) * 5.2,
          2.2,
          0,
          hump(q),
          "#ffffff",
        );
      }
      break;
    }
    case "moon": {
      // Motes of the void drift off its moon.
      for (let i = 0; i < 2; i++) {
        const q = frac(t * 0.45 + i / 2);
        put(
          "mote",
          "top",
          px - 4 + i * 6 + Math.sin(t * 1.5 + i) * 2,
          py + 6 + 10 * q,
          1.3,
          0,
          hump(q) * 0.85,
          i ? c.trim : c.accent,
        );
      }
      break;
    }
    case "twinkle": {
      // Its crown's star throws a glint now and then.
      const q = frac(t * 0.6);
      put("glint", "top", px, py, 3.2 * hump(q), 0, hump(q), "#ffffff");
      break;
    }
  }

  // ---- its aura ----
  switch (m.aura) {
    case "orbit-comet": {
      // A comet round its head: behind it on the far side.
      const a = t * 2.2 * (o.moving ? 1.3 : 1);
      const near = Math.sin(a) >= 0;
      put(
        "comet",
        near ? "front" : "back",
        50 + Math.cos(a) * 30,
        30 + Math.sin(a) * 7,
        near ? 3.4 : 2.7,
        a + Math.PI / 2,
        near ? 1 : 0.7,
        c.accent,
      );
      break;
    }
    case "orbit-fish": {
      // Three fish round its shell.
      // Never over its face: a near fish that would cross it swims behind
      // its head instead (owner's rule via LEAD, 14 Dec: its eyes and mouth
      // always show).
      const cols = [c.trim, "#ff7aa8", c.accent];
      const face = petFaceBox(skin.species, o.view);
      for (let i = 0; i < 3; i++) {
        const a = t * 1.3 + (i * TAU) / 3;
        const x = 50 + Math.cos(a) * (o.view === "side" ? 40 : 45),
          y = 62 + Math.sin(a) * 11;
        const near = Math.sin(a) >= 0 && !(face && fishOver(face, x, y, 1.6));
        put(
          "fish",
          near ? "front" : "back",
          x,
          y,
          near ? 1.6 : 1.2,
          -Math.sin(a) >= 0 ? Math.PI : 0,
          near ? 1 : 0.75,
          cols[i]!,
        );
      }
      break;
    }
    case "aurora-curtain": {
      // A curtain of light behind it: drawn soft, its rays from one sprite.
      put(
        "ray",
        "back",
        50,
        34,
        1,
        0,
        // Brighter as its bloom opens (its signature).
        (0.75 + 0.2 * Math.sin(t * 1.7)) *
          (o.trick === "bloom" ? 1 + 0.5 * hump(o.trickP ?? 0) : 1),
        lightAccent(skin),
      );
      break;
    }
    case "orbit-seeds": {
      // Three glowing seeds round its canopy.
      for (let i = 0; i < 3; i++) {
        const a = t * 1.1 + (i * TAU) / 3;
        const near = Math.sin(a) >= 0;
        put(
          "seed",
          near ? "front" : "back",
          50 + Math.cos(a) * 30,
          18 + Math.sin(a) * 6,
          near ? 1.8 : 1.4,
          0,
          near ? 1 : 0.7,
          i % 2 ? c.trim : c.accent,
        );
      }
      break;
    }
    case "moonlight": {
      // Light runs round its moon's lit rim, top to bottom, then rests. The
      // rim is the crescent's outer circle (mythic/void-mane.ts: radius 8,
      // its centre 2 right of the pivot).
      if (headHidden) break;
      const q = frac(t * 0.3) * 1.6;
      if (q > 1) break;
      const ang = -Math.PI / 2 - Math.PI * q;
      put(
        "glint",
        "top",
        px + 2 + 8 * Math.cos(ang),
        py + 8 * Math.sin(ang),
        2.6 * hump(q),
        0,
        hump(q),
        "#ffffff",
      );
      break;
    }
    case "orbit-planets": {
      // Two small worlds round its crown (hidden with it from behind).
      if (headHidden) break;
      for (let i = 0; i < 2; i++) {
        const a = t * 1.6 + i * Math.PI;
        const near = Math.sin(a) >= 0;
        put(
          "planet",
          near ? "top" : "back",
          px + Math.cos(a) * 12,
          py + 4 + Math.sin(a) * 3,
          near ? 1.8 : 1.4,
          0,
          near ? 1 : 0.7,
          i ? c.accent : c.trim,
        );
      }
      break;
    }
  }

  // ---- its signature move ----
  if (isSignature(o.trick ?? null) && o.trick === m.signature)
    signatureSprites(
      skin,
      m.signature,
      o.trickP ?? 0,
      t,
      o.view,
      [px, py],
      put,
    );

  // ---- its entrance ----
  const e = o.entranceT;
  if (e != null && e >= 0 && e < ENTRANCE_SECONDS)
    entranceSprites(skin, m.entrance, e, [px, py], put);

  // ---- never over its face: what would cross it goes behind ----
  const face = petFaceBox(skin.species, o.view);
  if (face)
    for (let i = 0; i < n; i++) {
      const s = out[i]!;
      if (s.layer !== "back" && spriteOver(face, s)) s.layer = "back";
    }
  out.length = n;
  return out;
}
