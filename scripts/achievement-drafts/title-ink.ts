import { readFileSync } from "node:fs";

/** Each colour direction 1 paints its letters with, and its contrast with
 *  the ink rim round them (WCAG's ratio). */
const INK = "#0d0d0f";
function light(hex: string) {
  const full = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, "$&$&") : hex;
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(full.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function dressedInk() {
  const css = readFileSync("scripts/achievement-drafts/titles-page.css", "utf8");
  const rules = css.matchAll(
    /\[data-dressed="1"\]\[data-tier="(\w+)"\] \.tt-words \{([^}]*)\}/g,
  );
  return [...rules].flatMap(([, tier, body]) =>
    [...new Set(body.match(/#[0-9a-f]{3,6}\b/gi) ?? [])].map((color) => ({
      tier,
      color,
      ratio: (light(color) + 0.05) / (light(INK) + 0.05),
    })),
  );
}
