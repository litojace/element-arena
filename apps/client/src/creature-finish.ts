/**
 * The Plaza's finish on every champion (owner, 5 Dec 2026: "vẽ thêm chi
 * tiết, sinh động, và hình ảnh chuyên nghiệp hơn cho bộ 18 tướng"), drawn
 * over the parts creatureLayers already made, in every view:
 *
 * - **Contact shadows:** a part lying over another (the head over the
 *   body, the body over the legs, a scarf over the chest) shades it, the
 *   shadow falling down and a little right, as the Plaza's light does.
 *
 * They are cut to the part's own outline by masks made from the part's
 * markup, so no geometry changes and every skin keeps fitting. The "flat"
 * drawing (no masks: desktop Safari's Plaza fallback) leaves them out.
 */
import type { CharacterId } from "@arena/shared";
import type { CreaturePart } from "./creature-design";
import type { Palette } from "./creature-palette";

const hex = (c: string) => {
  const v = c.replace("#", "");
  const n = parseInt(
    v.length === 3
      ? v
          .split("")
          .map((x) => x + x)
          .join("")
      : v,
    16,
  );
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export function mixColour(a: string, b: string, t: number) {
  if (!a.startsWith("#") || !b.startsWith("#")) return a;
  const [r1, g1, b1] = hex(a),
    [r2, g2, b2] = hex(b);
  return (
    "#" +
    [r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t]
      .map((x) =>
        Math.max(0, Math.min(255, Math.round(x)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
/**
 * Line weight: inner lines are drawn fine, and every part gets a bolder
 * contour round its outside (a thick stroke under the part, which the
 * part's own fills cover everywhere but at its edge).
 */
export const FINE_LINE = 1.55;
const CONTOUR = 4.3;
/** The outline: the palette's dark, deepened toward ink like the Plaza's. */
export const finishOutline = (p: Palette) => mixColour(p.dark, "#1b1636", 0.28);

/**
 * Reflected light on a part's shaded edge, the last stop of the body and
 * face gradients: the dark warmed back toward the mid tone.
 */
export const rimLight = (p: Palette) =>
  mixColour(mixColour(p.mid, p.dark, 0.55), p.light, 0.32);

/**
 * A part's markup as a plain silhouette in one colour: glows, faint
 * shading, skin wallpapers and their masks drop out; outlines stay, so the
 * silhouette is as wide as the drawn part.
 */
function silhouette(markup: string, colour: string, line = colour) {
  const body = markup
    .replace(/<mask\b[\s\S]*?<\/mask>/g, "")
    .replace(/ mask="url\(#[^"]+\)"/g, ' display="none"')
    .replace(/ class="crag-cracks"/g, "")
    .replace(/fill="url\(#[^"]*-(shine|heartglow)\)"/g, 'fill="none"')
    .replace(/ opacity="(0?\.[0-4]\d*|0)"/g, ' display="none"')
    .replace(/ (opacity|fill-opacity|stroke-opacity)="[^"]*"/g, "")
    .replace(/fill="(?!none")[^"]*"/g, `fill="${colour}"`)
    .replace(/stroke="(?!none")[^"]*"/g, `stroke="${line}"`)
    .replace(/ id="[^"]*"/g, "");
  return `<g fill="${colour}" stroke="${line}">${body}</g>`;
}

/** Which part lies over which, in a view's drawing order. */
function drawOrder(dir: string, order: readonly CreaturePart[]) {
  return dir === "down"
    ? ([
        "tail",
        "wings",
        "legL",
        "legR",
        "body",
        "armL",
        "armR",
        "head",
        "ears",
        "eyes",
        "flame",
        "hat",
        "scarf",
      ] as CreaturePart[])
    : order;
}
/** Parts that cast a shadow on the parts under them, and what they shade. */
const CASTS: [CreaturePart, CreaturePart[]][] = [
  ["head", ["body"]],
  ["scarf", ["body", "head"]],
  ["body", ["legL", "legR"]],
  ["armL", ["body"]],
  ["armR", ["body"]],
  ["hat", ["head"]],
];
const AREA =
  'maskUnits="userSpaceOnUse" x="-80" y="-100" width="360" height="360"';

export function finishLayers(
  _id: CharacterId,
  dir: string,
  layers: Record<CreaturePart, string>,
  p: Palette,
  prefix: string,
  order: readonly CreaturePart[],
) {
  const seq = drawOrder(dir, order);
  const rank = (q: CreaturePart) => seq.indexOf(q);
  const base = { ...layers };
  const ink = mixColour(p.dark, "#120d24", 0.45);
  const outline = finishOutline(p);
  // The view's light: shadows fall down and right; a side view facing
  // right is the left one mirrored, so its light comes from the right.
  const sx = dir === "right" ? -1 : 1;
  const shift = (dx: number, dy: number, svg: string) =>
    `<g transform="translate(${dx * sx} ${dy})">${svg}</g>`;
  for (const part of Object.keys(layers) as CreaturePart[]) {
    const own = base[part];
    if (!own || rank(part) < 0) continue;
    let add = "";
    // Contact shadows from the parts drawn over this one.
    const shadows = CASTS.filter(
      ([caster, onto]) =>
        onto.includes(part) && base[caster] && rank(caster) > rank(part),
    ).map(([caster]) => shift(1.6, 4.2, silhouette(base[caster], ink)));
    if (shadows.length) {
      const m = `${prefix}-fin-${part}`;
      add +=
        `<mask id="${m}" style="mask-type:alpha" ${AREA}>${silhouette(own, "#000")}</mask>` +
        `<g mask="url(#${m})" opacity=".26" stroke="none">${shadows.join("")}</g>`;
    }
    // The bold contour, under the part.
    // Lines on their own (rays, whiskers, glints) keep their weight.
    const shapes = own.replace(
      /<(path|circle|ellipse)\b[^>]*fill="none"[^>]*\/>/g,
      "",
    );
    const contour = `<g class="fighter-contour" fill="none" stroke-width="${CONTOUR}">${silhouette(shapes, "none", outline)}</g>`;
    layers[part] =
      contour + own + (add ? `<g class="fighter-finish">${add}</g>` : "");
  }
}
