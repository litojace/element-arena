import { GLAZE } from "./goldmend-look";

/**
 * A champion's own part remade as a Goldmend piece (owner, 14 Dec: "Có thay
 * bộ phận nào của tướng được thì thay vì skin này là skin đặc biệt"): the
 * part is replaced, not painted over. The new piece keeps the part's own
 * silhouette in every view (a shell, four-lobed wings: they are the
 * champion), drawn from its own outlines: each fill repainted by its
 * lightness (light glaze, ivory, gold, deep gold), coloured detail lines in
 * gold, the dark outline kept (so the line weight is the champion's), feather
 * relief over it and a gold rim along every edge. Stage III is grander: a
 * denser relief with white glints.
 */

/** Lightness 0..1 of a #rgb or #rrggbb colour (null when not a hex colour). */
function lightness(color: string): number | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return null;
  const h =
    m[1].length === 3
      ? m[1]
          .split("")
          .map((c) => c + c)
          .join("")
      : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The Goldmend paint for a fill of this lightness. */
function paintFor(l: number) {
  if (l >= 0.68) return GLAZE.white;
  if (l >= 0.5) return "#f1e6c8";
  if (l >= 0.3) return GLAZE.gilt;
  return "#c9a24e";
}
/** Darker than this, a stroke is the outline and stays. */
const OUTLINE_LIGHTNESS = 0.22;

/**
 * The part's own shapes repainted in porcelain and gold. Side and back views
 * paint with gradients (`url(#…)`): those fills take the piece's own
 * porcelain-to-gold gradient, `gradient` its id (unique in the picture).
 */
export function remakePaint(svg: string, gradient: string): string {
  const defs =
    `<defs><linearGradient id="${gradient}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${GLAZE.white}"/><stop offset=".45" stop-color="${GLAZE.gilt}"/><stop offset="1" stop-color="#c9a24e"/>` +
    `</linearGradient></defs>`;
  return (
    defs +
    svg
      .replace(/fill="url\(#[^)"]*\)"/g, `fill="url(#${gradient})"`)
      .replace(/fill="(#[0-9a-fA-F]{3,6})"/g, (all, c: string) => {
        const l = lightness(c);
        return l === null ? all : `fill="${paintFor(l)}"`;
      })
      .replace(/stroke="(#[0-9a-fA-F]{3,6})"/g, (all, c: string) => {
        const l = lightness(c);
        return l === null || l < OUTLINE_LIGHTNESS
          ? all
          : `stroke="${GLAZE.gilt}"`;
      })
  );
}

/** A gold line along every edge of the part's shapes, inside the outline. */
export function remakeRim(svg: string, stage: number): string {
  const lines = svg
    .replace(/fill="[^"]*"/g, 'fill="none"')
    .replace(/stroke="[^"]*"/g, `stroke="${GLAZE.gilt}"`)
    .replace(/stroke-width="[^"]*"/g, "")
    .replace(/<mask[\s\S]*?<\/mask>/g, "");
  return `<g fill="none" stroke="${GLAZE.gilt}" stroke-width="${stage >= 3 ? 1.3 : 1}" stroke-linejoin="round">${lines}</g>`;
}

/** Feather relief over the whole canvas a part can use, to mask to its shape. */
export function remakeRelief(stage: number): string {
  const grown = stage >= 3;
  const step = grown ? 8 : 10;
  let d = "";
  for (let row = 0, y = -60; y < 220; row++, y += step * 0.75)
    for (let x = -40 + (row % 2) * (step / 2); x < 240; x += step)
      d += `M${x} ${+y.toFixed(1)}q${step / 2} ${+(step * 0.6).toFixed(1)} ${step} 0`;
  return (
    `<path d="${d}" fill="none" stroke="${GLAZE.giltDark}" stroke-width="${grown ? 1.1 : 0.9}" stroke-opacity=".75" stroke-linecap="round"/>` +
    (grown
      ? `<path d="${d}" fill="none" stroke="${GLAZE.white}" stroke-width="0.5" stroke-opacity=".7" stroke-linecap="round" transform="translate(0.8 -0.8)"/>`
      : "")
  );
}
