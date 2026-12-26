// Prismell's shell as a material: cut opal, wound in chambers of color and
// leaded with gold and green enamel, the heart's light coming through it.
import { clamp, rgb, smooth, type Ramp, type Rgb } from "../kit/color";
import { cell, noise } from "../kit/noise";
import { blend, lit, tones, type Material, type Skin } from "../kit/solid";
import { vec, type Vec, type View } from "../kit/view";
import { INNERMOST, faced, woundAt, type Wound } from "./coil";
import type { Materials } from "./palette";
import { JOINTS } from "./shape";

const over = (p: Vec, k: number, by = 0) =>
  vec(p.x / k + by, p.y / k + by, p.z / k);
/** Half the width of a gold seam, of a rib, and of the keel round the rim. */
const SEAM = 2.5,
  RIB = 1.25,
  KEEL = 2.1;
/** A splinter of the glass: this long down the sweep of the ribs, this wide. */
const SPLINTER = { long: 26, wide: 14 };

/** How the shell looks: lit, furious, all gold, clear (to take one color whole), or with its light gone. */
export type Mood = "calm" | "blazing" | "gilded" | "clear" | "dim";
/** Each mood's glass, chamber by chamber, and its seams' and ribs' metal. */
const MOODS = (
  m: Materials,
): Record<Mood, { glass: readonly Ramp[]; metal: Ramp[] }> => ({
  calm: { glass: m.chambers, metal: [m.gold, m.enamel] },
  blazing: { glass: m.blazing, metal: [m.gold, m.enamel] },
  gilded: { glass: m.gilded, metal: [m.pearl, m.gold] },
  clear: { glass: [m.clear], metal: [m.pearl, m.pearl] },
  dim: { glass: [m.ash], metal: [m.lead, m.lead] },
});

/** How deep in a line of metal a point is: 0 outside, 1 its ridge. */
const metal = ({ toSeam, toRib, rib, round }: Wound, p: Vec) => {
  const small = smooth(0, 0.7, round) * 0.45 + 0.55,
    seam = Math.max(
      1 - toSeam / (SEAM * small),
      1 - Math.abs(p.x) / KEEL,
      1 - (Math.abs(round - INNERMOST) * 73) / 1.6,
    ),
    thin = 1 - toRib / (RIB * small);
  return round < INNERMOST
    ? { ridge: Math.max(0, seam), enamel: false }
    : {
        ridge: Math.max(0, seam, thin),
        enamel: thin > seam && rib % 2 !== 0,
      };
};

export function crystalOf(m: Materials, view: View, mood: Mood): Material {
  const dim = mood === "dim",
    plain = dim || mood === "clear",
    { glass: ramps, metal: leads } = MOODS(m)[mood],
    colors = ramps.map((ramp) => tones(ramp)),
    [gold, enamel] = leads.map((ramp) => tones(ramp)),
    [gleam, sun, warm, sky] = [m.gleam, m.sun, m.heartLit[2], m.sky].map(rgb),
    heart = view.at(JOINTS.core);

  /** Light broken up in the glass: two layers of facets, one deep inside. */
  const glass = ({ p, seen, light }: Skin, at: Wound): Rgb => {
    const small = 0.55 + 0.45 * smooth(0.2, 1, at.round),
      down = (at.across * at.round * 73) / 1.4,
      face = cell(
        vec(
          at.along / (SPLINTER.wide * small),
          down / (SPLINTER.long * small),
          0,
        ),
        11,
      ),
      deep = cell(over(p, 12 * small, 3.7), 23),
      own = at.chamber + 60 * colors.length,
      other = own + 1 + Math.floor(deep.id * 2),
      level = clamp(
        0.02 +
          0.66 * smooth(0.1, 1, light) +
          0.3 * (face.id - 0.5) +
          0.14 * (deep.id - 0.5),
      );
    let color = colors[own % colors.length](level);
    // Opal: the next chamber's color swims into it.
    const swim = noise(over(p, 24), 31);
    color = blend(
      color,
      colors[other % colors.length](level + 0.08),
      smooth(0.42, 0.72, swim + (face.id - 0.5) * 0.2) * 0.35,
    );
    // Each facet's edge catches a hair of light, a few flash whole.
    const edge = smooth(0.12, 0.01, face.gap);
    color = blend(color, gleam, edge * (dim ? 0.12 : 0.3) * light);
    if (face.id > 0.9 && !dim)
      color = blend(color, gleam, 0.6 * smooth(0.35, 0.8, light));
    // Clear at its rim, where one looks along the glass.
    const rim = Math.pow(1 - clamp(seen.z), 2.4);
    return blend(
      color,
      plain ? colors[0](0.85) : seen.x < 0.1 ? sun : sky,
      rim * (dim ? 0.3 : 0.5),
    );
  };

  return (skin) => {
    const { p, seen, light } = skin,
      q = faced(p, view),
      at = woundAt(q),
      { ridge, enamel: green } = metal(at, q);
    let color = glass(skin, at);
    if (!plain) {
      const seenAt = view.at(p),
        near = Math.hypot(seenAt.x - heart.x, seenAt.y - heart.y);
      color = lit(color, warm, 0.5 * Math.exp(-((near / 24) ** 2)));
      // The hall's sun on the curve of it.
      const shine = Math.max(0, seen.x * -0.4 + seen.y * 0.6 + seen.z * 0.69);
      color = blend(color, gleam, Math.pow(shine, 42) * 0.7);
    }
    if (ridge > 0) {
      const raised = clamp(0.12 + 0.62 * light + 0.5 * (ridge - 0.45)),
        line = (green ? enamel : gold)(raised);
      color = blend(color, line, smooth(0, 0.35, ridge));
    }
    return color;
  };
}
/** How far from the heart its seams burn, and where that starts to fade. */
const BURNS = { whole: 22, gone: 42 };
/**
 * Only the light in its seams, on black: they blaze as it loses its temper,
 * out from the heart. Kept to the middle of the shell, since a clear sheet
 * over all of it costs a phone as much as the shell itself.
 */
export function seamLight(m: Materials, view: View): Material {
  const [core, halo] = [m.gold[3], m.gold[2]].map(rgb),
    heart = view.at(JOINTS.core);
  return ({ p, seen }) => {
    const q = faced(p, view),
      at = woundAt(q),
      { ridge } = metal(at, q),
      small = smooth(0, 0.7, at.round) * 0.6 + 0.4,
      far = Math.min(at.toSeam, Math.abs(q.x), at.toRib + 1.5) / (6.5 * small),
      round = Math.pow(Math.max(0, 1 - far), 2.2) * 0.5,
      shown = view.at(p),
      out = Math.hypot(shown.x - heart.x, shown.y - heart.y),
      // None in the shade underneath: the neck hides most of it there.
      k =
        clamp(seen.z * 3) *
        smooth(-56, -26, p.y) *
        smooth(BURNS.gone, BURNS.whole, out);
    return blend(
      [halo[0] * round * k, halo[1] * round * k, halo[2] * round * k],
      core,
      smooth(0, 0.5, ridge) * 0.85 * k,
    );
  };
}
