/**
 * Thunderstorm's cloud on a tile: the very pictures the fight draws
 * (ultimate-fx/storm-fog/), at rest with its lightning inside. The painter
 * puts the sheet in where `src/…` names it (scripts/skill-tiles/tiles.ts).
 */
import cells from "../ultimate-fx/storm-fog/cloud.json";

const SHEET = "src/ultimate-fx/storm-fog/cloud.webp";
const n = (value: number) => Number(value.toFixed(3));

function picture(name: keyof typeof cells, wide: number, alpha = 1) {
  const [x, y, w, h, ax, ay, density] = cells[name] as [
    ...[number, number, number, number, number, number, number],
  ];
  const by = wide / density;
  return `<svg x="${n(-ax * by)}" y="${n(-ay * by)}" width="${n(w * by)}" height="${n(h * by)}" viewBox="${x} ${y} ${w} ${h}" opacity="${n(alpha)}"><image href="${SHEET}"/></svg>`;
}
/** The cloud round (0, 0), `wide` half its width, `charge` how lit from inside. */
export const stormFog = (wide: number, charge: number) =>
  picture("heap", wide) +
  picture("belly", wide) +
  (["heap-left", "belly-left", "heap-right", "belly-right"] as const)
    .map((name) => picture(name, wide, charge))
    .join("");
