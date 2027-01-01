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
import { PETS, type PetSkin } from "../../../../packages/shared/src/pets";
import { petFaceBox, petShadowShape, type PetView } from "./pet-art";
import { dark, light } from "./pet-colour";
import { petDesign } from "../pet-redesign/registry";
import { ringOrbit, ringPoint } from "./mythic/nebula-rings";
import { SHELL_CROWN } from "./pet-bodies";
import { curtainLight } from "./mythic-curtain";
import { topMoveOf, topPivot, type PetTrick } from "./pet-rig";
import {
  isSignature,
  SIGNATURE_SECONDS,
  signatureSprites,
  type PetSignature,
} from "./mythic-signature";
import {
  ENTRANCE_SECONDS,
  entranceRing,
  entranceSprites,
} from "./mythic-entrance";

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
  /**
   * A ring's half: in the `back` layer its far half (its top), anywhere
   * else its near half, so a whole ring round something is one `arc` of
   * each, never a whole `ring` behind and a half over it (owner, 15 Dec:
   * no spliced ends, no doubled light).
   */
  | "arc"
  /**
   * A world's ring round a body (Nebula Shell's), glowing: `r` its half
   * width, `a` its depth to its width, `tilt` its turn. In the `back`
   * layer its soft glow whole and its far half; drawn `after` the body,
   * its near half (orbitSprites in mythic/nebula-rings.ts).
   */
  | "orbit"
  /**
   * The Mythical aura's circle on the ground (mythicAura): rings, a star
   * woven inside and a band of gems turning (`a` its turn; seen at
   * SIGIL_ASPECT, height to width).
   */
  | "sigil"
  /**
   * The light two of them arrive in (mythic/arrival-light.ts), never in a
   * match: Aurora Bloom's curtain sweeping up from the floor (`r` its
   * height, `a` its folds' turn) and the streaks Nebula Shell comes out of
   * (`r` how far out they start, `sx` how far through their rush in they
   * are, `a` the first one's angle).
   */
  | "sweep"
  | "warp";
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
  /**
   * A sigil's width and height to its radius, as the camera sees it: flat on
   * the ground, or standing behind a flier, turned with it.
   */
  sx?: number;
  sy?: number;
  /**
   * Drawn where the pet stands, never moved by its pose (owner, 15 Dec:
   * "mọi hành động cử chỉ của pet m đừng có động tới aura"): "ground" on the
   * floor at its shadow (no hop, squash, tilt or lean), "float" with a
   * flier's hover only. Left out, it moves with its parts as before.
   */
  space?: "ground" | "float";
  /** An orbit's turn (radians, clockwise). */
  tilt?: number;
  /**
   * Drawn on its body's bone (it rides the shell), not only its pose:
   * `bone` "body". With `after` "body", drawn just after the body's part,
   * so what is in front of the body (its head) still covers it.
   */
  bone?: "body";
  after?: "body";
  /**
   * How near the eye it rides on an orbit, -1 its far side to 1 its near
   * side. A sprite on an orbit is hidden by the body it goes behind, never
   * faded (owner, 15 Dec: "m làm thuật toán cho hành tinh xoay qua phía
   * sau đầu con rùa luôn đc mà cho nó biến mất xong xuất hiện lại chi").
   */
  depth?: number;
}

/**
 * How far onto its ring's far half (its depth, 0 at the ring's ends, -1 its
 * farthest) a world riding it stays drawn in front of the body, by view, at
 * its left and right ends (ring-worlds; owner, 15 Dec: no pop). Where an
 * end is clear of the shell it rides over both halves of its ring until
 * clear of the near one (about 0.45); where an end lies on the body (a neck
 * seen from the side) it goes behind where that shows least. Measured: the
 * frame before and after the change, all but the same
 * (docs/pets/aura-ground/README.md, "Nebula Shell's worlds").
 */
export const WORLD_TUCK: Record<PetView, readonly [number, number]> = {
  front: [0.45, 0.55],
  front3q: [0.6, 0.55],
  // (Its head end under its head: behind at once, the head hiding it.)
  side: [0.1, 0.5],
  back3q: [0.4, 0.45],
  back: [0.55, 0.45],
};

/** The most sprites an aura draws a frame, and a head piece. */
export const AURA_MAX = 3;
export const HEAD_MAX = 5;
/** The Mythical aura every Mythical pet wears under its own (mythicAura). */
export const MYTHIC_AURA_MAX = 5;
/** The aura's circle on the ground, seen from the camera: height to width. */
export const SIGIL_ASPECT = 0.24;
/**
 * A flier's circle stands behind its back instead, as it floats (owner, 15
 * Dec: "pet biết bay như sprout thì cho vòng magic circle sau lưng vì nó lơ
 * lửng"): its middle, how wide it shows turned with the pet, and its
 * layer: behind it from the front, and from behind in front of it (the
 * circle is then between the eye and its back).
 */
const SIGIL_UPRIGHT: Record<
  PetView,
  { x: number; y: number; sx: number; layer: MythicSprite["layer"] }
> = {
  front: { x: 50, y: 55, sx: 1, layer: "back" },
  front3q: { x: 53, y: 55, sx: 0.8, layer: "back" },
  side: { x: 61, y: 55, sx: 0.3, layer: "back" },
  back3q: { x: 47, y: 55, sx: 0.8, layer: "front" },
  back: { x: 50, y: 55, sx: 1, layer: "front" },
};
/** A flier's circle's radius, and its height to its radius (a hair tilted). */
const SIGIL_UP_R = 40;
const SIGIL_UP_SY = 0.94;
/**
 * A signature it plays now and then on its own while it waits, outside a
 * fight (owner, 15 Dec: the star-link "thi thoảng cho đẹp và sinh động"):
 * every this many seconds.
 */
export const IDLE_SIGNATURE_EVERY: Partial<Record<PetSignature, number>> = {
  starmap: 9,
};
/** The curtain of light behind Aurora Bloom: its rays (drawn soft, as one). */
export const CURTAIN_RAYS = 9;

const TAU = Math.PI * 2;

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
    case "orbit":
    case "ray":
    case "sigil":
    case "sweep":
    case "warp":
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
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/**
 * Something on an orbit at angle `a`, by how near the eye it is: near
 * (sin a > 0) in front, far behind, its size and light easing between the
 * two so it never pops (owner, 15 Dec: "cứ bị chớp tắt"); it changes layer
 * at the orbit's ends, where it is clear of the body.
 */
function orbitDepth(a: number, far: number, near: number) {
  const u = (1 + Math.sin(a)) / 2;
  return {
    layer: (Math.sin(a) >= 0 ? "front" : "back") as MythicSprite["layer"],
    size: lerp(far, near, u),
    alpha: lerp(0.65, 1, u),
  };
}
/** How far from its face a sprite fades in (art units). */
const FACE_FADE = 10;
/**
 * A sprite's light near its face: none over it, rising to full 10 units off
 * it (its eyes and mouth always show; owner's rule via LEAD, 14 Dec),
 * smoothly, never a jump behind its head (the blink the owner saw).
 */
function faceClear(
  face: { x0: number; x1: number; y0: number; y1: number },
  s: MythicSprite,
) {
  for (let e = 0; e <= FACE_FADE; e++) {
    const b = {
      x0: face.x0 - e,
      x1: face.x1 + e,
      y0: face.y0 - e,
      y1: face.y1 + e,
    };
    if (spriteOver(b, s)) return e / FACE_FADE;
  }
  return 1;
}

/**
 * The aura every Mythical pet wears, its tier's own (owner, 15 Dec: "aura
 * dành riêng cho skin mythic"), in its own glow: a ring of light on the
 * ground round its feet, breathing, two glints running round it and two
 * motes rising off it. On the floor, behind its body.
 */
function mythicAura(
  skin: PetSkin,
  t: number,
  view: PetView,
  put: (
    kind: MythicSpriteKind,
    layer: MythicSprite["layer"],
    x: number,
    y: number,
    r: number,
    a: number,
    alpha: number,
    color: string,
  ) => MythicSprite,
) {
  const glow = skin.glow ?? skin.colors.accent;
  // Clear enough to see at phone size (the Lobby at 844×390).
  const breath = 0.65 + 0.15 * Math.sin(t * 1.4);
  if (PETS[skin.species]?.flies) {
    // It floats: its circle stands behind its back, turning slowly, two
    // glints running round its rim and two motes drifting off it.
    const up = SIGIL_UPRIGHT[view];
    const R = SIGIL_UP_R;
    const sig = put("sigil", up.layer, up.x, up.y, R, t * 0.22, breath, glow);
    sig.sx = up.sx;
    sig.sy = SIGIL_UP_SY;
    sig.space = "float";
    for (let i = 0; i < 2; i++) {
      const a = t * 0.8 + i * Math.PI;
      put(
        "glint",
        up.layer,
        up.x + Math.cos(a) * R * up.sx,
        up.y + Math.sin(a) * R * SIGIL_UP_SY,
        1.9,
        0,
        0.85,
        light(glow, 0.5),
      ).space = "float";
    }
    for (let i = 0; i < 2; i++) {
      const q = frac(t * 0.32 + i / 2);
      const side = i ? 1 : -1;
      put(
        "mote",
        up.layer,
        up.x + side * R * up.sx * (0.9 + 0.15 * q),
        up.y + 10 - 34 * q,
        1.1,
        0,
        hump(q) * 0.7,
        glow,
      ).space = "float";
    }
    return;
  }
  // On the ground: its circle round its feet, patterned, turning slowly
  // (owner, 15 Dec: "aura có họa tiết đẹp xíu nào").
  // On its shadow (pet-art.ts petShadowShape), a little wider.
  const shadow = petShadowShape(skin, view);
  const cx = 50 + shadow.cx,
    rx = shadow.rx * 1.18,
    ry = rx * SIGIL_ASPECT,
    cy = shadow.cy;
  const sig = put("sigil", "back", cx, cy, rx, t * 0.22, breath, glow);
  sig.sx = 1;
  sig.sy = SIGIL_ASPECT;
  sig.space = "ground";
  for (let i = 0; i < 2; i++) {
    const a = t * 0.8 + i * Math.PI;
    put(
      "glint",
      "back",
      cx + Math.cos(a) * rx,
      cy + Math.sin(a) * ry,
      lerp(1.4, 2.2, (1 + Math.sin(a)) / 2),
      0,
      lerp(0.5, 1, (1 + Math.sin(a)) / 2),
      light(glow, 0.5),
    ).space = "ground";
  }
  for (let i = 0; i < 2; i++) {
    const q = frac(t * 0.32 + i / 2);
    const side = i ? 1 : -1;
    put(
      "mote",
      "back",
      cx + side * rx * (0.75 - 0.2 * q),
      cy - 34 * q,
      1.1,
      0,
      hump(q) * 0.7,
      glow,
    ).space = "ground";
  }
}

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
    /**
     * Waiting where people look at it (the Lobby, the Shop's stage, the
     * Plaza), never a fight: it plays its signature now and then
     * (IDLE_SIGNATURE_EVERY).
     */
    idle?: boolean;
    /**
     * Its parts were painted without what is drawn live (pet-paint.ts
     * `live`: the canvases), so it is drawn here: Nebula Shell's ring.
     */
    orbit?: boolean;
    /**
     * How far its aura and head sprites have come in (0 to 1), over a
     * picture that has none (mythic-entrance.ts auraLight). Its ring
     * (`orbit`) is in every picture, and its entrance keeps its own time.
     */
    light?: number;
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
    s.space = undefined;
    s.sx = s.sy = undefined;
    s.tilt = s.depth = undefined;
    s.bone = s.after = undefined;
    n++;
    return s;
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
          // In over its first eighth, never popping in at full light.
          Math.min(1, q * 8) * (1 - q),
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
      const d = orbitDepth(a, 2.7, 3.4);
      put(
        "comet",
        d.layer,
        50 + Math.cos(a) * 30,
        30 + Math.sin(a) * 7,
        d.size,
        a + Math.PI / 2,
        d.alpha,
        c.accent,
      );
      break;
    }
    case "reef-bubbles": {
      // Bubbles rise off its reef now and then, wobbling (owner, 15 Dec:
      // no fish round it). Hidden with its reef from behind.
      if (headHidden) break;
      const crest = SHELL_CROWN[o.view];
      for (let i = 0; i < 3; i++) {
        const q = frac(t * 0.42 + i / 3);
        put(
          "bubble",
          "top",
          crest.x + (i - 1) * 9 + Math.sin(t * 2.4 + i * 2) * 1.6,
          crest.y - 6 - 22 * q,
          0.9 + 1.1 * q,
          0,
          hump(q) * 0.85,
          light(c.accent, 0.35),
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
        curtainLight(skin),
      );
      break;
    }
    case "orbit-seeds": {
      // Three glowing seeds round its canopy.
      for (let i = 0; i < 3; i++) {
        const a = t * 1.1 + (i * TAU) / 3;
        const d = orbitDepth(a, 1.4, 1.8);
        put(
          "seed",
          d.layer,
          50 + Math.cos(a) * 30,
          18 + Math.sin(a) * 6,
          d.size,
          0,
          d.alpha,
          i % 2 ? c.trim : c.accent,
        );
      }
      break;
    }
    case "moonlight": {
      // Light runs round its moon's lit rim, top to bottom, then rests. The
      // rim is the crescent's outer circle (radius 8, its centre 2 to the
      // pivot's right; a 2.0 crescent, seen from behind, is the other way
      // round: looks/quillpup/void-howler.ts).
      if (headHidden) break;
      const q = frac(t * 0.3) * 1.6;
      if (q > 1) break;
      const ang = -Math.PI / 2 - Math.PI * q;
      const fromBehind = o.view === "back" || o.view === "back3q";
      const out = fromBehind && petDesign(skin.species) ? -1 : 1;
      put(
        "glint",
        "top",
        px + out * (2 + 8 * Math.cos(ang)),
        py + 8 * Math.sin(ang),
        2.6 * hump(q),
        0,
        hump(q),
        "#ffffff",
      );
      break;
    }
    case "ring-worlds": {
      // Its ring, drawn live where its parts are painted without it (the
      // canvases, `o.orbit`): glowing, its far half and glow behind the
      // shell, its near half just after it (under its head).
      const ring = ringOrbit(o.view);
      // As it arrives it is away, then snaps round it (mythic-entrance.ts).
      const snap = entranceRing(m.entrance, o.entranceT ?? null);
      if (o.orbit)
        for (const near of [false, true]) {
          const s = put(
            "orbit",
            near ? "front" : "back",
            ring.cx,
            ring.cy,
            ring.rx * snap.reach,
            ring.ry / ring.rx,
            snap.alpha,
            c.accent,
          );
          s.tilt = ring.tilt;
          s.bone = "body";
          if (near) s.after = "body";
        }
      // Its two small worlds ride it round at one speed (owner, 15 Dec):
      // on its far half behind the shell, on its near half in front of it
      // and behind its head, never faded, only hidden by what is in front;
      // a little bigger and brighter as they come near, smaller and dimmer
      // going away. Put after the ring, so each rides on top of its half.
      for (let i = 0; i < 2; i++) {
        // A little less than half a turn apart, so both show often.
        const [x, y, depth] = ringPoint(o.view, t * 0.55 + i * Math.PI * 0.75);
        const u = (1 + depth) / 2;
        const base = i ? (c.body2 ?? c.trim) : c.trim;
        // In front of the body until a little way onto the far half: at its
        // ends a world is clear of the shell, so only the ring orders it
        // there, and it rides on top of both halves of it (tucked behind at
        // once as it turned, the near half's curve covered half of it).
        const tuck = WORLD_TUCK[o.view][x < ringOrbit(o.view).cx ? 0 : 1];
        const front = depth > -tuck;
        const s = put(
          "planet",
          front ? "front" : "back",
          ring.cx + (x - ring.cx) * snap.reach,
          ring.cy + (y - ring.cy) * snap.reach,
          lerp(i ? 1.75 : 2.1, i ? 2.15 : 2.6, u),
          // The first wears a little ring of its own.
          i ? 0 : 1,
          snap.alpha,
          depth >= 0 ? light(base, 0.12 * depth) : dark(base, 0.22 * -depth),
        );
        s.depth = depth;
        s.bone = "body";
        if (front && o.orbit) s.after = "body";
      }
      break;
    }
  }

  // ---- the aura of its tier ----
  mythicAura(skin, t, o.view, put);

  // ---- its signature now and then, on its own, while it waits ----
  const every = o.idle && !o.trick ? IDLE_SIGNATURE_EVERY[m.signature] : 0;
  if (every) {
    const long = SIGNATURE_SECONDS[m.signature];
    // Its first a few seconds in, then every `every`.
    const at = (t + every - 4) % every;
    if (at >= 0 && at < long)
      signatureSprites(skin, m.signature, at / long, t, o.view, [px, py], put);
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

  if (o.light !== undefined && o.light < 1)
    for (let i = 0; i < n; i++)
      if (out[i]!.kind !== "orbit") out[i]!.alpha *= o.light;

  // ---- its entrance ----
  const e = o.entranceT;
  if (e != null && e >= 0 && e < ENTRANCE_SECONDS)
    entranceSprites(skin, m.entrance, e, o.view, [px, py], put);

  // ---- never over its face: what comes near it fades, on every layer
  // (one moving from behind to in front changes nothing as it does).
  // What rides an orbit (`depth`) goes behind its head instead, hidden by
  // it, never faded: drawn `after` its body (under its head) where the
  // renderer can, else, while over its face, behind it all (a match). ----
  const face = petFaceBox(skin.species, o.view);
  if (face)
    for (let i = 0; i < n; i++) {
      const s = out[i]!;
      if (s.depth === undefined) s.alpha *= faceClear(face, s);
      else if (s.layer !== "back" && !s.after && spriteOver(face, s))
        s.layer = "back";
    }
  out.length = n;
  return out;
}
