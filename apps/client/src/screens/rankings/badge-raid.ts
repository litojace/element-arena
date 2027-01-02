import { INK } from "../../art/rarity-materials";
import { at, line, solid, type Pen } from "./badge-pen";

/** Cragmuff's left horn: a thick ram's curl, its tip in the middle. */
const horn = ({ m, face }: Pen) =>
  solid(
    "M27 29C23 20 14 18 7 23-1 29-2 42 4 49c6 7 18 6 22-2 1-3 2-6 1-9Z",
    face,
    at(
      "M-1 38c0 4 2 8 5 11 6 7 18 6 22-2 1-3 2-6 1-9-2 6-7 9-13 9-7 0-13-3-15-9Z",
      m.dark,
      0.6,
    ) +
      // The groove that winds in to the tip.
      line(
        "M26 41c-1 5-7 7-12 5-6-3-7-11-2-15 4-3 10-1 11 4 0 4-4 6-7 4",
        INK,
        2.2,
      ) +
      line(
        "M17 20l-1 8M8 23l3 8M1 31l7 4M1 42l7-2M8 51l2-6M19 52l-2-6",
        m.deep,
        1.4,
      ) +
      at("M5 28c4-5 9-7 14-5-5 0-9 2-12 6Z", m.hi, 0.85),
  );
/**
 * The raids' badge: Cragmuff, the first raid boss, with his stone crown, his
 * ram's curls and a plaster on his brow. Beaten, still cute: no teeth.
 * Stands on y = 70, like every badge's thing (badge-things.ts).
 */
export const raidMask = (pen: Pen) => {
  const { m, face } = pen;
  return (
    // His stone crown, behind the wool.
    solid(
      "M24 21 21 3l7 5 4-9 7 7 6-8 4 9 8-5-2 19Z",
      "#d8ccb0",
      at("M46 21 49 7l8-5-2 19Z", "#8f8266", 0.75) +
        line("M29 8l2 12M39 6l1 14M48 8l-1 12", "#8f8266", 1.4) +
        at("M24 21l-1-6 5 2 4-2 5 3 5-3 5 2 5-3 2 1-1 6Z", "#6fa64b"),
    ) +
    solid("M21 46C12 44 8 50 7 57c7 1 13-2 17-6Z", m.dark) +
    solid("M59 46c9-2 13 4 14 11-7 1-13-2-17-6Z", m.deep) +
    // The face: broad cheeks, a soft chin.
    solid(
      "M40 20c14 0 22 9 22 22 0 5 1 8 1 13 0 10-10 16-23 16S17 65 17 55c0-5 1-8 1-13 0-13 8-22 22-22Z",
      face,
      at(
        "M52 20c8 4 10 13 10 22 0 5 1 8 1 13 0 10-10 16-23 16 10-5 13-12 13-24Z",
        m.dark,
        0.5,
      ),
    ) +
    horn(pen) +
    `<g transform="matrix(-1 0 0 1 80 0)">${horn(pen)}</g>` +
    // The curl of wool on his brow.
    solid(
      "M25 32c-4-4-1-11 5-10 2-6 10-7 13-3 6-3 13 1 12 7 4 3 1 9-4 8-3 4-9 3-11 0-4 4-11 3-15-2Z",
      "#f4ead5",
      at(
        "M51 34c-3 4-9 3-11 0-4 4-11 3-15-2 6 1 11 0 14-4 4 4 11 4 16-2 2 4 0 8-4 8Z",
        "#c9bb9a",
      ),
    ) +
    line("M24 46c3 3.400 8 3.400 11 0M45 46c3 3.400 8 3.400 11 0", INK, 2.6) +
    `<ellipse cx="24" cy="55" rx="4.500" ry="3" fill="#ff8f86" opacity=".6"/><ellipse cx="56" cy="55" rx="4.500" ry="3" fill="#ff8f86" opacity=".6"/>` +
    at("M36 53.500h8c0 2.700-2 4.500-4 4.500s-4-1.800-4-4.500Z", "#ffb3ad") +
    line(
      "M36 53.500h8c0 2.700-2 4.500-4 4.500s-4-1.800-4-4.500ZM40 58v2.500M35.500 63.500c3-2.600 6-2.600 9 0",
      INK,
      1.8,
    ) +
    `<g transform="rotate(-24 49 37)"><rect x="40" y="34" width="18" height="6.500" rx="3.200" fill="#ffd9bd" stroke="${INK}" stroke-width="1.500"/><rect x="46" y="34" width="6" height="6.500" fill="#f2b28f"/></g>`
  );
};
