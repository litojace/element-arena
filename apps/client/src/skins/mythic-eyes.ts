import type { CharacterId } from "@arena/shared";
import type { EyeStyle } from "../creature-design";
import { VOID_KNIGHTS } from "./mythic-art";
import { ELEMENT_LIGHT, GLAZE, GOLDMEND_LOOK } from "./goldmend-look";
import type { SkinArt } from "./skin-art";

/**
 * A Mythical's eyes (owner, 14 Dec: "thiết kế mắt của tướng skin mythic nên
 * design lại cho đẹp và hợp với ranking"). The champion keeps its own eye
 * and expression (creature-design.ts EYE_STYLE); a Mythical adds a finish
 * over it, the same for all 18 champions of a set, from the set's own
 * colours: a Void Knight's rune and its hot core, a Goldmend's element light
 * and its gold. Drawn on the eyes layer only, so nothing covers an eye, and
 * only on open eyes (moods keep the shared shapes).
 *
 * PROPOSAL: each set has several treatments (`EyeFinish`); the owner picks
 * one per set, then the rest go.
 */
export type EyeFinish =
  /** Void Knight A: the iris lit from below in the rune, a hot star glint. */
  | "rune-lit"
  /** Void Knight B: a winged liner in ink with a rune line along it. */
  | "knight-liner"
  /** Void Knight C: a four-point star of the rune's core in the pupil. */
  | "void-star"
  /** Goldmend A: the iris in the element's light, ringed in gold. */
  | "gilt-iris"
  /** Goldmend B: three gold lashes on the outer upper edge. */
  | "gold-lashes"
  /** Goldmend C: a little gold halo for a catchlight. */
  | "halo-glint"
  /**
   * A+ (either set, LEAD's review): the champion's own iris kept, a thick
   * lit rim round it in the set's trim (rune or gold), a big star
   * catchlight, the core's light welling up from below; at Stage III a
   * soft glow of the trim round the iris. Bold enough to read at battle
   * size from Stage I.
   */
  | "lit-rim"
  /** A+ slim: the same, its rim half as thick, so the iris keeps its colour. */
  | "lit-rim-slim"
  /**
   * Two-tone: A+, the iris its own colour at the top blending into the
   * set's (the rune; a warm gold) toward the bottom.
   */
  | "two-tone"
  | "none";

/** The finish each set wears (the proposal's sheets switch it). */
const chosen: { void: EyeFinish[]; goldmend: EyeFinish[] } = {
  void: ["rune-lit"],
  goldmend: ["gilt-iris"],
};
/** Proposal sheets: try a set in another finish (or several together). */
export function setMythicEyeFinish(set: "void" | "goldmend", f: EyeFinish[]) {
  chosen[set] = f;
}

/** A set's colours for its eyes. */
interface EyeInk {
  finishes: EyeFinish[];
  /** The iris colour, in place of the champion's ring (A only). */
  iris?: string;
  /** The light's white-hot core. */
  hot: string;
  /** Lines and rims: the rune, or gold. */
  trim: string;
  /** The dark edge under a trim line. */
  edge: string;
  /** Stage III: the eyes glow. */
  glow: boolean;
  /** The colour a two-tone iris blends into toward its bottom. */
  blend: string;
  /** The lit rim's widths, its dark edge and its trim (A+). */
  rim: [number, number];
}

/** What a worn skin does to its champion's eyes; null for none. */
export function mythicEyeInk(
  id: CharacterId,
  art: SkinArt | undefined,
  stage: number,
): EyeInk | null {
  if (art?.mythic && chosen.void.length) {
    const k = VOID_KNIGHTS[art.mythic];
    return {
      finishes: chosen.void,
      iris: chosen.void.includes("rune-lit") ? k.rune : undefined,
      hot: k.hot,
      trim: k.rune,
      edge: "#12061a",
      glow: stage >= 3,
      blend: k.rune,
      rim: [3.6, 2.2],
    };
  }
  if (art?.goldmend && chosen.goldmend.length) {
    const el = ELEMENT_LIGHT[GOLDMEND_LOOK[id]?.element ?? "light"];
    return {
      finishes: chosen.goldmend,
      iris: chosen.goldmend.includes("gilt-iris") ? el.light : undefined,
      hot: el.hot,
      trim: GLAZE.gilt,
      edge: GLAZE.giltDark,
      glow: stage >= 3,
      blend: GLAZE.amber,
      // Gold reads heavier than a rune: a thinner rim keeps the iris's colour.
      rim: [2.2, 1.2],
    };
  }
  return null;
}

/**
 * Where each eye shape's iris and upper lid sit, in the eye's own units
 * (its centre, half-width w and half-height h), as styledEye draws them.
 * `iris` is [dx, dy, rx, ry]; null for an eye with none (closed in bliss).
 * `lid` is the lid's top above the centre, in h.
 */
const SHAPE: Record<
  EyeStyle | "glow",
  {
    iris: [number, number, number, number] | null;
    lid: number;
    /** What a lit rim rings, where it is not the iris. */
    rim?: [number, number, number, number];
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
  star: { iris: [0, 0.15, 0.77, 0.71], lid: 1 },
  // Small beady eyes, drawn 6 units up: the whole bead takes the rim.
  bead: { iris: null, lid: 0.62, rim: [0, -0.45, 0.72, 0.62] },
  leaf: { iris: [0, 0.3, 0.74, 0.52], lid: 1 },
  lazy: { iris: [0, 0.34, 0.7, 0.44], lid: 0.12 },
  // Duskveil's and Shadopus's glowing eyes: the whole eye is the light.
  glow: { iris: [0, 0, 0.8, 0.8], lid: 1 },
};

const n = (v: number) => +v.toFixed(2);
/** A four-point star (a glint). */
const star = (x: number, y: number, r: number, fill: string) =>
  `<path d="M${n(x)} ${n(y - r)}Q${n(x + r * 0.16)} ${n(y - r * 0.16)} ${n(x + r)} ${n(y)}Q${n(x + r * 0.16)} ${n(y + r * 0.16)} ${n(x)} ${n(y + r)}Q${n(x - r * 0.16)} ${n(y + r * 0.16)} ${n(x - r)} ${n(y)}Q${n(x - r * 0.16)} ${n(y - r * 0.16)} ${n(x)} ${n(y - r)}Z" fill="${fill}" stroke="none"/>`;

/** One open eye, as the finish needs it. */
export interface OpenEye {
  x: number;
  y: number;
  w: number;
  h: number;
  /** +1 when the nose is to the right of this eye (creature-design toNose). */
  toNose: number;
  /** A side view: a glance looks the other way. */
  profile: boolean;
  style: EyeStyle | "glow";
}

/**
 * The finish drawn under (a Stage III glow) and over one open eye. Pure:
 * the same eye and ink always draw the same.
 */
export function eyeFinish(eye: OpenEye, ink: EyeInk) {
  const { x, y, w, h, toNose: k, style } = eye;
  const shape = SHAPE[style];
  const out = -k;
  const top = h * shape.lid;
  let under = "",
    over = "";
  /** The small upper glint's place, inside the eye under its lid. */
  const glint = [x + w * 0.42, y - Math.min(h * 0.5, top * 0.55)] as const;
  const iris = shape.iris && {
    cx: x + shape.iris[0] * w * (style === "glance" && eye.profile ? -1 : 1),
    cy: y + shape.iris[1] * h,
    rx: shape.iris[2] * w,
    ry: shape.iris[3] * h,
  };
  // Stage III: a twinkle at each eye's outer corner, the light's core
  // edged in the trim, off the eye and clear of the cheek.
  if (ink.glow) {
    const tx = x + out * w * 1.22,
      ty = y - top * 0.72;
    over += star(tx, ty, w * 0.5, ink.trim) + star(tx, ty, w * 0.32, ink.hot);
  }
  for (const f of ink.finishes) {
    if (f === "rune-lit" && iris) {
      // Light welling up from the iris's lower rim, and a hot star glint.
      const { cx, cy, rx, ry } = iris;
      over += `<path d="M${n(cx - rx * 0.78)} ${n(cy + ry * 0.35)}Q${n(cx)} ${n(cy + ry * 1.18)} ${n(cx + rx * 0.78)} ${n(cy + ry * 0.35)}Q${n(cx)} ${n(cy + ry * 0.75)} ${n(cx - rx * 0.78)} ${n(cy + ry * 0.35)}Z" fill="${ink.hot}" opacity=".9" stroke="none"/>`;
      over += star(glint[0], glint[1], w * 0.26, "#ffffff");
    }
    if (f === "lit-rim" || f === "lit-rim-slim" || f === "two-tone") {
      const [edgeW, trimW] =
        f === "lit-rim-slim"
          ? [2.2, 1.2]
          : f === "lit-rim"
            ? [3.6, 2.2]
            : ink.rim;
      if (iris) {
        const { cx, cy, rx, ry } = iris;
        const ring = `cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="none"`;
        if (f === "two-tone")
          // Bands below the iris's middle, deeper toward its bottom.
          for (const [d, o] of [
            [0, 0.3],
            [0.35, 0.35],
            [0.65, 0.4],
          ] as const) {
            const hw = rx * Math.sqrt(1 - d * d);
            over += `<path d="M${n(cx - hw)} ${n(cy + ry * d)}A${n(rx)} ${n(ry)} 0 0 0 ${n(cx + hw)} ${n(cy + ry * d)}Z" fill="${ink.blend}" opacity="${o}" stroke="none"/>`;
          }
        if (ink.glow)
          over += `<ellipse ${ring} stroke="${ink.trim}" stroke-width="${edgeW * 2}" opacity=".35"/>`;
        over += `<ellipse ${ring} stroke="${ink.edge}" stroke-width="${edgeW}"/><ellipse ${ring} stroke="${ink.trim}" stroke-width="${trimW}"/>`;
        over += `<path d="M${n(cx - rx * 0.7)} ${n(cy + ry * 0.4)}Q${n(cx)} ${n(cy + ry * 1.05)} ${n(cx + rx * 0.7)} ${n(cy + ry * 0.4)}Q${n(cx)} ${n(cy + ry * 0.72)} ${n(cx - rx * 0.7)} ${n(cy + ry * 0.4)}Z" fill="${ink.hot}" opacity=".85" stroke="none"/>`;
        // The big catchlight as a star, white over the round one.
        over += star(
          x - w * 0.3,
          y - Math.min(h * 0.36, top * 0.4),
          w * 0.52,
          "#ffffff",
        );
      } else if (shape.rim) {
        // A bead: a lit dot in its middle and a star catchlight, no ring.
        const cx = x + shape.rim[0] * w,
          cy = y + shape.rim[1] * h;
        over += `<circle cx="${n(cx + w * 0.08)}" cy="${n(cy + h * 0.12)}" r="${n(w * 0.26)}" fill="${ink.trim}" stroke="none"/><circle cx="${n(cx + w * 0.08)}" cy="${n(cy + h * 0.12)}" r="${n(w * 0.12)}" fill="${ink.hot}" stroke="none"/>`;
        over += star(cx - w * 0.22, cy - h * 0.2, w * 0.3, "#ffffff");
      }
    }
    if (f === "void-star" && iris) {
      const { cx, cy, rx } = iris;
      over += star(cx, cy - iris.ry * 0.1, rx * 0.62, ink.hot);
    }
    if (f === "knight-liner") {
      // A winged liner: from the lid's outer shoulder along the edge to the
      // corner, then a sharp flick up and out. Ink, the rune along it.
      const at = (deg: number) => {
        const a = (deg * Math.PI) / 180;
        return [x + out * Math.cos(a) * w, y - Math.sin(a) * top];
      };
      const [x0, y0] = at(62),
        [x1, y1] = at(30),
        [x2, y2] = at(4);
      const tip = [x + out * w * 1.42, y - top * 0.5 - h * 0.12];
      const d = `M${n(x0)} ${n(y0)}Q${n(x1 + out * w * 0.08)} ${n(y1 - top * 0.06)} ${n(x2)} ${n(y2)}L${n(tip[0])} ${n(tip[1])}`;
      over += `<path d="${d}" fill="none" stroke="${ink.edge}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${ink.trim}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    if (f === "gilt-iris" && iris) {
      const { cx, cy, rx, ry } = iris;
      over += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="none" stroke="${ink.edge}" stroke-width="2.4"/><ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="none" stroke="${ink.trim}" stroke-width="1.3"/>`;
      over += star(glint[0], glint[1], w * 0.24, ink.hot);
    }
    if (f === "gold-lashes") {
      // Three lashes on the outer upper edge, each pointing straight out.
      const d = [28, 50, 72]
        .map((deg) => {
          const a = (deg * Math.PI) / 180,
            dx = out * Math.cos(a),
            dy = -Math.sin(a) * (top / h);
          const len = w * 0.45;
          const norm = Math.hypot(dx, dy) || 1;
          return `M${n(x + dx * w)} ${n(y + dy * h)}l${n((dx / norm) * len)} ${n((dy / norm) * len)}`;
        })
        .join("");
      over += `<path d="${d}" fill="none" stroke="${ink.edge}" stroke-width="3" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${ink.trim}" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    if (f === "halo-glint" && iris) {
      // A little gold ring floating in the upper glint.
      const hx = x - k * w * 0.05,
        hy = y - Math.min(h * 0.62, top * 0.6);
      over += `<ellipse cx="${n(hx)}" cy="${n(hy)}" rx="${n(w * 0.42)}" ry="${n(w * 0.15)}" fill="none" stroke="${ink.trim}" stroke-width="1.4"/>`;
    }
  }
  return { under, over };
}
