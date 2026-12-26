import type { CharacterId } from "@arena/shared";
import type { EyeStyle } from "../creature-design";
import { VOID_KNIGHTS } from "./mythic-art";
import { ELEMENT_LIGHT, GLAZE, GOLDMEND_LOOK } from "./goldmend-look";
import type { SkinArt } from "./skin-art";
import { CHAMPION_SKIN_BY_ID } from "../../../../packages/shared/src/shop";
import { LEGEND_TOUCH } from "./legend-touch";

/**
 * A Mythical's eyes (owner, 14 Dec: "thiết kế mắt của tướng skin mythic nên
 * design lại cho đẹp và hợp với ranking"; picked from a proposal,
 * docs/mythic-eyes.md). The champion keeps its own eye, iris colour
 * and expression (creature-design.ts EYE_STYLE); its Mythical set adds one
 * finish over it, the same on all 18 champions, from the set's data below:
 *
 *  - an arc of light round the bottom of the iris in the set's trim (a Void
 *    Knight's rune, a Goldmend's gold), fading out at its sides, the core's
 *    light welling up from the iris's bottom, and a big star catchlight;
 *  - Goldmend only: the iris blends from its own colour at the top into
 *    warm gold toward the bottom (two-tone);
 *  - an eye with no iris (Wombolder's beads) takes a lit dot and a star;
 *    closed eyes (Sunbara's) take nothing.
 *
 * The same at every Awakening stage (owner, 14 Dec: a full lit ring read
 * as a second eye, and Stage I's look is kept at II and III).
 *
 * A Legendary takes the same finish a step lighter, in its collection's
 * accent (`legendEyeInk`, SET_EYES.legendary; docs/mythic-eyes.md).
 *
 * Drawn on the eyes layer, over the eye and nothing else (cracks and armour
 * stay off it: art/face.ts), and only on open eyes: moods keep the shared
 * shapes, and a view from behind draws no eyes at all.
 */
export type MythicSet = "void" | "goldmend";
/** Every rank whose eyes take a finish: the Mythical sets and Legendary. */
export type EyeSet = MythicSet | "legendary";

/** What a set does to the eyes, besides its colours. */
interface SetEyes {
  /** The width of the arc of light under the iris. */
  arc: number;
  /** The iris blends into this toward its bottom (two-tone), if anything. */
  blend?: string;
  /** The arc's brightness against a Mythical's (1). */
  arcFade?: number;
  /** The star catchlight's size against a Mythical's (1). */
  star?: number;
  /**
   * Draw a thin dark edge under the arc where its colour is close to the
   * iris's own, so it still reads (a Legendary's accent is the collection's,
   * whatever the champion's eyes; a Void Knight's rune is often the iris's
   * own colour).
   */
  edgeWhenClose?: boolean;
}

/** Each set's eyes, the data every champion of the set reads. */
export const SET_EYES: Record<EyeSet, SetEyes> = {
  // A Void Knight's rune is often the iris's own colour (Stormcrown,
  // Sunforged...), so its arc took the Legendary's dark edge too (owner,
  // 15 Dec: "Thêm viền Void").
  void: { arc: 2.2, edgeWhenClose: true },
  // Gold reads heavier than a rune: a slimmer arc keeps the iris's colour.
  goldmend: { arc: 1.2, blend: GLAZE.amber },
  // A step under a Mythical (owner, 14 Dec: "làm lại mắt legendary luôn,
  // nhẹ hơn mythic", picked "L4"): the same arc, star and rising light at
  // about 70% (the Void Knight's arc is 2.2 wide).
  legendary: { arc: 1.55, arcFade: 0.7, star: 0.75, edgeWhenClose: true },
};

/** A worn Mythical's eye colours and its set's finish. */
export interface EyeInk extends SetEyes {
  set: EyeSet;
  /** The light's white-hot core. */
  hot: string;
  /** The arc and a bead's dot: the rune, or gold. */
  trim: string;
}

/** The eye ink a worn Mythical gives its champion; null for none. */
export function mythicEyeInk(
  id: CharacterId,
  art: SkinArt | undefined,
): EyeInk | null {
  if (art?.mythic) {
    const k = VOID_KNIGHTS[art.mythic];
    return {
      set: "void",
      ...SET_EYES.void,
      hot: k.hot,
      trim: k.rune,
    };
  }
  if (art?.goldmend) {
    const el = ELEMENT_LIGHT[GOLDMEND_LOOK[id]?.element ?? "light"];
    return {
      set: "goldmend",
      ...SET_EYES.goldmend,
      hot: el.hot,
      trim: GLAZE.gilt,
    };
  }
  return null;
}

const hex6 = (c: number) => `#${c.toString(16).padStart(6, "0")}`;

/**
 * The eye ink a worn Legendary gives its champion; null for none. Its
 * accent is its collection's own: the first colour of the pieces its skills
 * throw (LEGEND_TOUCH), or the skin's skill colour where the collection
 * names none (Nova Vanguard's).
 */
export function legendEyeInk(
  skin: string | undefined,
  art: SkinArt | undefined,
): EyeInk | null {
  const entry = skin ? CHAMPION_SKIN_BY_ID[skin] : undefined;
  if (entry?.rarity !== "legendary") return null;
  const touch = entry.collection ? LEGEND_TOUCH[entry.collection] : undefined;
  const accent = touch?.colors?.[0] ?? art?.skill ?? 0xffffff;
  return {
    set: "legendary",
    ...SET_EYES.legendary,
    hot: "#ffffff",
    trim: hex6(accent),
  };
}

/** An ellipse: centre and radii. */
type Oval = { cx: number; cy: number; rx: number; ry: number };
/** [dx, dy, rx, ry] in the eye's own units. */
type Box = readonly [number, number, number, number];

/**
 * Where each eye shape's iris and upper lid sit, in the eye's own units (its
 * centre, half-width w and half-height h), as styledEye draws them. `iris`
 * is null for an eye with none; `bead` places a beady eye's lit dot; `lid`
 * is the lid's top above the centre, in h.
 */
const SHAPE: Record<
  EyeStyle | "glow",
  {
    iris: Box | null;
    lid: number;
    bead?: Box;
    /** The star catchlight's radius, in w (0.52 unless the eye needs less). */
    star?: number;
    /** Where the star sits, [dx in w, dy in h], if not over the upper glint. */
    starAt?: readonly [number, number];
  }
> = {
  round: { iris: [0, 0.3, 0.74, 0.52], lid: 1 },
  sparkle: { iris: [0, 0.3, 0.74, 0.52], lid: 1 },
  fierce: { iris: [0, 0.28, 0.72, 0.5], lid: 0.9 },
  drop: { iris: [0, 0.3, 0.74, 0.52], lid: 1 },
  gem: { iris: [0, 0.3, 0.74, 0.52], lid: 1 },
  dewy: { iris: [0, 0.3, 0.74, 0.52], lid: 1 },
  owl: { iris: [0, 0, 0.8, 0.8], lid: 1 },
  sleepy: { iris: [0, 0.3, 0.72, 0.48], lid: 0.34 },
  glance: { iris: [0.26, 0.15, 0.66, 0.48], lid: 1 },
  shy: { iris: [-0.18, 0.38, 0.66, 0.48], lid: 1 },
  frost: { iris: [0, 0.3, 0.74, 0.52], lid: 1 },
  keen: { iris: [0, 0.3, 0.74, 0.52], lid: 1 },
  content: { iris: null, lid: 0.1 },
  // Its yellow star is its pupil: the white star stays small, clear of it.
  star: {
    iris: [0, 0.15, 0.77, 0.71],
    lid: 1,
    star: 0.32,
    starAt: [-0.46, -0.52],
  },
  // Small beady eyes, drawn 6 units up from the eye line.
  bead: { iris: null, lid: 0.62, bead: [0, -0.45, 0.72, 0.62] },
  leaf: { iris: [0, 0.3, 0.74, 0.52], lid: 1 },
  lazy: { iris: [0, 0.34, 0.7, 0.44], lid: 0.12 },
  // Duskveil's and Shadopus's glowing eyes: the whole eye is the light.
  glow: { iris: [0, 0, 0.8, 0.8], lid: 1 },
};

const n = (v: number) => +v.toFixed(2);
/** A four-point star (a glint, a twinkle). */
const star = (x: number, y: number, r: number, fill: string) =>
  `<path d="M${n(x)} ${n(y - r)}Q${n(x + r * 0.16)} ${n(y - r * 0.16)} ${n(x + r)} ${n(y)}Q${n(x + r * 0.16)} ${n(y + r * 0.16)} ${n(x)} ${n(y + r)}Q${n(x - r * 0.16)} ${n(y + r * 0.16)} ${n(x - r)} ${n(y)}Q${n(x - r * 0.16)} ${n(y - r * 0.16)} ${n(x)} ${n(y - r)}Z" fill="${fill}" stroke="none"/>`;

/**
 * The two-tone blend: bands below the iris's middle, each deeper toward its
 * bottom, so the iris's own colour holds its top half.
 */
const BLEND_BANDS = [
  [0.2, 0.3],
  [0.48, 0.36],
  [0.74, 0.42],
] as const;

/** One open eye, as the finish needs it. */
export interface OpenEye {
  x: number;
  y: number;
  w: number;
  h: number;
  /** A side view: a glance looks the other way. */
  profile: boolean;
  style: EyeStyle | "glow";
  /** The iris's own colour (its ring, or a glowing eye's light). */
  ring: string;
}

/** How far apart two colours are, 0 (same) to about 441 (black, white). */
export function colourGap(a: string, b: string) {
  const rgb = (c: string) => {
    const v = Number.parseInt(c.slice(1, 7), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  };
  const [p, q] = [rgb(a), rgb(b)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}
/** Under this gap, an arc on the iris needs its dark edge to read. */
export const CLOSE_GAP = 110;

/** The finish drawn over one open eye ("" for no ink). Pure. */
export function eyeFinish(eye: OpenEye, ink: EyeInk | null): string {
  if (!ink) return "";
  const { x, y, w, h, style } = eye;
  const shape = SHAPE[style];
  const top = h * shape.lid;
  let out = "";
  if (shape.iris) {
    const [dx, dy, rx0, ry0] = shape.iris;
    const iris: Oval = {
      cx: x + dx * w * (style === "glance" && eye.profile ? -1 : 1),
      cy: y + dy * h,
      rx: rx0 * w,
      ry: ry0 * h,
    };
    out += litIris(iris, ink, eye.ring);
    // The big catchlight as a star, white over the round one, kept under
    // a lowered lid (Terradon's, Mossloth's): smaller and lower there.
    const room = Math.min(1, shape.lid / 0.7);
    const [sx, sy] = shape.starAt
      ? [x + shape.starAt[0] * w, y + shape.starAt[1] * h]
      : [x - w * 0.3, y - Math.min(h * 0.36, top * 0.2)];
    out += star(
      sx,
      sy,
      w * Math.max(0.22, (shape.star ?? 0.52) * room) * (ink.star ?? 1),
      "#ffffff",
    );
  } else if (shape.bead) {
    // A bead: a lit dot in its middle and a star catchlight, no ring.
    const cx = x + shape.bead[0] * w,
      cy = y + shape.bead[1] * h;
    out += `<circle cx="${n(cx + w * 0.08)}" cy="${n(cy + h * 0.12)}" r="${n(w * 0.26)}" fill="${ink.trim}" stroke="none"/><circle cx="${n(cx + w * 0.08)}" cy="${n(cy + h * 0.12)}" r="${n(w * 0.12)}" fill="${ink.hot}" stroke="none"/>`;
    out += star(
      cx - w * 0.22,
      cy - h * 0.2,
      w * 0.3 * (ink.star ?? 1),
      "#ffffff",
    );
  }
  return out;
}

/** The dark edge under an arc that would melt into its iris. */
const EDGE = "#1b1636";

/** Arcs round the iris's bottom, each wider and fainter: light fading out
 * at its sides (from, to in degrees below the middle, and opacity). */
const ARCS = [
  [22, 0.3],
  [40, 0.55],
  [60, 0.9],
] as const;

/** The iris's blend, its arc of light and its welling light. */
function litIris({ cx, cy, rx, ry }: Oval, ink: EyeInk, ring: string) {
  const at = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${n(cx + Math.cos(a) * rx)} ${n(cy + Math.sin(a) * ry)}`;
  };
  let out = "";
  if (ink.blend)
    for (const [d, o] of BLEND_BANDS) {
      const hw = rx * Math.sqrt(1 - d * d);
      out += `<path d="M${n(cx - hw)} ${n(cy + ry * d)}A${n(rx)} ${n(ry)} 0 0 0 ${n(cx + hw)} ${n(cy + ry * d)}Z" fill="${ink.blend}" opacity="${o}" stroke="none"/>`;
    }
  const arc = (from: number) =>
    `M${at(from)}A${n(rx)} ${n(ry)} 0 0 1 ${at(180 - from)}`;
  // Where the arc's colour is close to the iris's, a thin dark edge under
  // its brightest part keeps it from melting in.
  if (ink.edgeWhenClose && colourGap(ink.trim, ring) < CLOSE_GAP)
    out += `<path d="${arc(ARCS[1][0])}" fill="none" stroke="${EDGE}" stroke-width="${n(ink.arc + 1.4)}" stroke-linecap="round" opacity=".55"/>`;
  const fade = ink.arcFade ?? 1;
  for (const [from, o] of ARCS)
    out += `<path d="${arc(from)}" fill="none" stroke="${ink.trim}" stroke-width="${ink.arc}" stroke-linecap="round" opacity="${n(o * fade)}"/>`;
  out += `<path d="M${n(cx - rx * 0.7)} ${n(cy + ry * 0.4)}Q${n(cx)} ${n(cy + ry * 1.05)} ${n(cx + rx * 0.7)} ${n(cy + ry * 0.4)}Q${n(cx)} ${n(cy + ry * 0.72)} ${n(cx - rx * 0.7)} ${n(cy + ry * 0.4)}Z" fill="${ink.hot}" opacity=".85" stroke="none"/>`;
  return out;
}
