// Fawnfare's expressions (owner, 18 Dec: the story's comics are motion
// comics from the game's rigs, where each panel breathes, blinks and
// changes expression). One table says what each expression does to the
// face's parts, so the rig (step b) swaps parts, never redraws a face:
//
// - eyes: open (with where they look, the pupil's size, a flat lid),
//   shut (a soft downward curve: humming, a blink), or happy (an upward
//   arc);
// - brows: none, worried (inner ends up) or set (sloping to the nose);
// - mouth: one of seven small shapes under the nose;
// - ears: lifted or dropped (degrees), and the head's tilt.
//
// The parts are drawn here for the front and the side (facing left); from
// behind the face isn't seen, and only the ears and the tilt show it.
import { ell, eye, INK, line, n, path, type EyeLook } from "./kit";

export type Expression =
  "calm" | "curious" | "scared" | "happy" | "determined" | "humming" | "blink";
export const EXPRESSIONS: Expression[] = [
  "calm",
  "curious",
  "scared",
  "happy",
  "determined",
  "humming",
  "blink",
];

type Eyes = { open: EyeLook } | { shut: true } | { happy: true };
type Mouth = "smile" | "o" | "wobble" | "grin" | "set" | "hum";
type Brows = "none" | "worried" | "set";

/** What each expression does, part by part. */
export interface Face {
  eyes: Eyes;
  brows: Brows;
  mouth: Mouth;
  /** Ears lifted (+) or dropped (−), in degrees; `earSplit` lifts the left
   * one more than the right (a curious, lopsided ear). */
  ears: number;
  earSplit?: number;
  /** The head's tilt, in degrees (front view). */
  tilt: number;
  /** How rosy the cheeks are (0 – 1). */
  blush: number;
}
export const FACES: Record<Expression, Face> = {
  calm: {
    eyes: { open: {} },
    brows: "none",
    mouth: "smile",
    ears: 0,
    tilt: 0,
    blush: 0.5,
  },
  curious: {
    eyes: { open: { look: [0.14, -0.1] } },
    brows: "none",
    mouth: "o",
    ears: 6,
    earSplit: 16,
    tilt: -9,
    blush: 0.5,
  },
  scared: {
    eyes: { open: { pupil: 0.62 } },
    brows: "worried",
    mouth: "wobble",
    ears: -30,
    tilt: 0,
    blush: 0.25,
  },
  happy: {
    eyes: { happy: true },
    brows: "none",
    mouth: "grin",
    ears: 12,
    tilt: 4,
    blush: 0.75,
  },
  determined: {
    eyes: { open: { flat: true, pupil: 0.9 } },
    brows: "set",
    mouth: "set",
    ears: -8,
    tilt: 0,
    blush: 0.4,
  },
  humming: {
    eyes: { shut: true },
    brows: "none",
    mouth: "hum",
    ears: -6,
    tilt: 3,
    blush: 0.7,
  },
  blink: {
    eyes: { shut: true },
    brows: "none",
    mouth: "smile",
    ears: 0,
    tilt: 0,
    blush: 0.5,
  },
};

/**
 * One eye at (x, y), `w` × `h`, in an expression. `k` is +1 when the nose
 * is to its right.
 */
export function eyeIn(
  face: Face,
  x: number,
  y: number,
  w: number,
  h: number,
  ring: string,
  k: number,
) {
  const e = face.eyes;
  if ("shut" in e)
    return (
      line(
        `M${n(x - w * 0.95)} ${n(y + 1)}Q${n(x)} ${n(y + h * 0.55)} ${n(x + w * 0.95)} ${n(y + 1)}`,
        INK,
        3.6,
      ) +
      line(
        `M${n(x - k * w * 0.95)} ${n(y + 1)}l${n(-k * 3)} ${n(-2.4)}`,
        INK,
        2.1,
      )
    );
  if ("happy" in e)
    return line(
      `M${n(x - w * 0.95)} ${n(y + 4)}Q${n(x)} ${n(y - h * 1.0)} ${n(x + w * 0.95)} ${n(y + 4)}`,
      INK,
      3.8,
    );
  return eye(x, y, w, h, ring, k, e.open);
}

/** A brow over an eye at (x, y) of height `h`; `k` as in eyeIn. */
export function browIn(
  face: Face,
  x: number,
  y: number,
  w: number,
  h: number,
  k: number,
  ink: string,
) {
  const by = y - h - 3.5;
  if (face.brows === "worried")
    return line(
      `M${n(x - k * w * 0.8)} ${n(by + 1.5)}Q${n(x)} ${n(by + 0.5)} ${n(x + k * w * 0.7)} ${n(by - 4)}`,
      ink,
      2.6,
    );
  if (face.brows === "set")
    return line(
      `M${n(x - k * w * 0.85)} ${n(by - 3)}L${n(x + k * w * 0.75)} ${n(by + 2.5)}`,
      ink,
      3.2,
    );
  return "";
}

/** The mouth, its middle at (x, y) under the nose; `s` its scale. */
export function mouthIn(
  face: Face,
  x: number,
  y: number,
  s: number,
  dark: string,
) {
  const u = (v: number) => n(v * s);
  switch (face.mouth) {
    case "o":
      // Clear muzzle between it and the nose: touching, they read as one.
      return ell(x, y + 4.7 * s, 2.3 * s, 2.3 * s, "#3a2a22", ' stroke="none"');
    case "wobble":
      return line(
        `M${n(x - 5 * s)} ${n(y + 3 * s)}q${u(1.25)} ${u(-1.6)} ${u(2.5)} 0t${u(2.5)} 0t${u(2.5)} 0t${u(2.5)} 0`,
        dark,
        1.6,
      );
    case "grin":
      return (
        path(
          `M${n(x - 5 * s)} ${n(y + 1.2 * s)}Q${n(x)} ${n(y + 2.4 * s)} ${n(x + 5 * s)} ${n(y + 1.2 * s)}Q${n(x + 4.4 * s)} ${n(y + 8.4 * s)} ${n(x)} ${n(y + 8.6 * s)}Q${n(x - 4.4 * s)} ${n(y + 8.4 * s)} ${n(x - 5 * s)} ${n(y + 1.2 * s)}Z`,
          "#3a2a22",
          ' stroke="none"',
        ) + ell(x, y + 6.6 * s, 2.8 * s, 1.7 * s, "#ff8fa8", ' stroke="none"')
      );
    case "set":
      return line(
        `M${n(x - 4 * s)} ${n(y + 4.6 * s)}Q${n(x)} ${n(y + 3.6 * s)} ${n(x + 4 * s)} ${n(y + 4.6 * s)}`,
        dark,
        1.8,
      );
    case "hum":
      return (
        ell(x, y + 3.6 * s, 2.6 * s, 1.7 * s, "#3a2a22", ' stroke="none"') +
        line(
          `M${n(x - 4.6 * s)} ${n(y + 2.6 * s)}q${u(-1)} ${u(1.2)} 0 ${u(2.2)}M${n(x + 4.6 * s)} ${n(y + 2.6 * s)}q${u(1)} ${u(1.2)} 0 ${u(2.2)}`,
          dark,
          1.2,
          0.6,
        )
      );
    default:
      return line(
        `M${n(x - 4.6 * s)} ${n(y + 2.4 * s)}Q${n(x - 2.3 * s)} ${n(y + 5.4 * s)} ${n(x)} ${n(y + 2.4 * s)}Q${n(x + 2.3 * s)} ${n(y + 5.4 * s)} ${n(x + 4.6 * s)} ${n(y + 2.4 * s)}`,
        dark,
        1.6,
      );
  }
}

/** The mouth in profile, at the snout's underside (x, y), facing left. */
export function profileMouthIn(
  face: Face,
  x: number,
  y: number,
  s: number,
  dark: string,
) {
  switch (face.mouth) {
    case "o":
    case "hum":
      return ell(
        x + 1.5 * s,
        y + 0.5 * s,
        1.7 * s,
        2 * s,
        "#3a2a22",
        ' stroke="none"',
      );
    case "grin":
      return path(
        `M${n(x - 3 * s)} ${n(y - 0.5 * s)}Q${n(x + 5 * s)} ${n(y + 1 * s)} ${n(x + 10 * s)} ${n(y - 1.5 * s)}Q${n(x + 7 * s)} ${n(y + 5.5 * s)} ${n(x + 1 * s)} ${n(y + 4 * s)}Z`,
        "#3a2a22",
        ' stroke="none"',
      );
    case "wobble":
      return line(
        `M${n(x - 3 * s)} ${n(y)}q${n(2 * s)} ${n(-1.4 * s)} ${n(4 * s)} 0t${n(4 * s)} 0t${n(3 * s)} 0`,
        dark,
        1.6,
      );
    case "set":
      return line(
        `M${n(x - 3 * s)} ${n(y + 0.5 * s)}L${n(x + 9 * s)} ${n(y)}`,
        dark,
        1.8,
      );
    default:
      return line(
        `M${n(x - 3 * s)} ${n(y)}Q${n(x + 2 * s)} ${n(y + 2.5 * s)} ${n(x + 7 * s)} ${n(y - 0.5 * s)}`,
        dark,
        1.6,
      );
  }
}
