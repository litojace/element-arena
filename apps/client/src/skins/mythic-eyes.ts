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
 * Drawn on the eyes layer, over the eye and nothing else (cracks and armour
 * stay off it: art/face.ts), and only on open eyes: moods keep the shared
 * shapes, and a view from behind draws no eyes at all.
 */
export type MythicSet = "void" | "goldmend";

/** What a set does to the eyes, besides its colours. */
interface SetEyes {
  /** The width of the arc of light under the iris. */
  arc: number;
  /** The iris blends into this toward its bottom (two-tone), if anything. */
  blend?: string;
  /** The arc's brightness (1 a Mythical's; 0 no arc). */
  arcFade?: number;
  /** The star catchlight's size (1 a Mythical's; 0 none). */
  star?: number;
  /** The core's light welling up from the iris's bottom, a bead's lit dot. */
  welling?: boolean;
}

/** Each set's eyes, the data every champion of the set reads. */
export const SET_EYES: Record<MythicSet, SetEyes> = {
  void: { arc: 2.2 },
  // Gold reads heavier than a rune: a slimmer arc keeps the iris's colour.
  goldmend: { arc: 1.2, blend: GLAZE.amber },
};

/** A worn Mythical's eye colours and its set's finish. */
export interface EyeInk extends SetEyes {
  set: MythicSet | "legendary";
  /** The light's white-hot core. */
  hot: string;
  /** The arc and a bead's dot: the rune, or gold. */
  trim: string;
}

/** The eye ink a worn skin gives its champion; null for none. */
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

/**
 * PROPOSAL (owner, 14 Dec: "làm lại mắt legendary luôn, nhẹ hơn mythic"):
 * a Legendary's eyes in the Mythicals' language, a step lighter. The
 * accent is the collection's own (LEGEND_TOUCH, the pieces its skills
 * throw; Nova Vanguard's, none named, is the skin's skill colour).
 *  - L1: a smaller star catchlight, no arc;
 *  - L2: a fainter, thinner arc, the round catchlight kept;
 *  - L3: a smaller star and a very faint arc in the accent;
 *  - L4: Mythic R2 at about 70%: arc, star and rising light, in the accent.
 */
export type LegendVariant = "off" | "L1" | "L2" | "L3" | "L4";
let legendVariant: LegendVariant = "L3";
/** Proposal sheets: draw Legendary eyes another way. */
export function setLegendVariant(v: LegendVariant) {
  legendVariant = v;
}
const LEGEND_EYES: Record<Exclude<LegendVariant, "off">, SetEyes> = {
  L1: { arc: 0, arcFade: 0, star: 0.6, welling: false },
  L2: { arc: 1.1, arcFade: 0.5, star: 0, welling: false },
  L3: { arc: 1.1, arcFade: 0.35, star: 0.6, welling: false },
  // L4: Mythic R2's family at about 70% (its arc 2.2 wide).
  L4: { arc: 1.55, arcFade: 0.7, star: 0.75, welling: true },
};
const hex6 = (c: number) => `#${c.toString(16).padStart(6, "0")}`;

/** The eye ink a worn Legendary gives its champion; null for none. */
export function legendEyeInk(
  skin: string | undefined,
  art: SkinArt | undefined,
): EyeInk | null {
  const entry = skin ? CHAMPION_SKIN_BY_ID[skin] : undefined;
  if (legendVariant === "off" || entry?.rarity !== "legendary") return null;
  const touch = entry.collection ? LEGEND_TOUCH[entry.collection] : undefined;
  const accent = touch?.colors?.[0] ?? art?.skill ?? 0xffffff;
  return {
    set: "legendary",
    ...LEGEND_EYES[legendVariant],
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
  { iris: Box | null; lid: number; bead?: Box }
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
  star: { iris: [0, 0.15, 0.77, 0.71], lid: 1 },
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
}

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
    out += litIris(iris, ink);
    // The big catchlight as a star, white over the round one, kept under
    // a lowered lid (Terradon's, Mossloth's): smaller and lower there.
    const room = Math.min(1, shape.lid / 0.7);
    const size = ink.star ?? 1;
    if (size)
      out += star(
        x - w * 0.3,
        y - Math.min(h * 0.36, top * 0.2),
        w * Math.max(0.22, 0.52 * room) * size,
        "#ffffff",
      );
  } else if (shape.bead) {
    // A bead: a lit dot in its middle and a star catchlight, no ring.
    const cx = x + shape.bead[0] * w,
      cy = y + shape.bead[1] * h;
    if (ink.welling ?? true)
      out += `<circle cx="${n(cx + w * 0.08)}" cy="${n(cy + h * 0.12)}" r="${n(w * 0.26)}" fill="${ink.trim}" stroke="none"/><circle cx="${n(cx + w * 0.08)}" cy="${n(cy + h * 0.12)}" r="${n(w * 0.12)}" fill="${ink.hot}" stroke="none"/>`;
    if (ink.star ?? 1)
      out += star(
        cx - w * 0.22,
        cy - h * 0.2,
        w * 0.3 * (ink.star ?? 1),
        "#ffffff",
      );
  }
  return out;
}

/** Arcs round the iris's bottom, each wider and fainter: light fading out
 * at its sides (from, to in degrees below the middle, and opacity). */
const ARCS = [
  [22, 0.3],
  [40, 0.55],
  [60, 0.9],
] as const;

/** The iris's blend, its arc of light and its welling light. */
function litIris({ cx, cy, rx, ry }: Oval, ink: EyeInk) {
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
  const fade = ink.arcFade ?? 1;
  if (fade)
    for (const [from, o] of ARCS)
      out += `<path d="M${at(from)}A${n(rx)} ${n(ry)} 0 0 1 ${at(180 - from)}" fill="none" stroke="${ink.trim}" stroke-width="${ink.arc}" stroke-linecap="round" opacity="${+(o * fade).toFixed(2)}"/>`;
  if (ink.welling ?? true)
    out += `<path d="M${n(cx - rx * 0.7)} ${n(cy + ry * 0.4)}Q${n(cx)} ${n(cy + ry * 1.05)} ${n(cx + rx * 0.7)} ${n(cy + ry * 0.4)}Q${n(cx)} ${n(cy + ry * 0.72)} ${n(cx - rx * 0.7)} ${n(cy + ry * 0.4)}Z" fill="${ink.hot}" opacity=".85" stroke="none"/>`;
  return out;
}
