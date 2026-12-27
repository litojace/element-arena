import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { hash, type G } from "../../fx-kits";
import { fillPetals } from "../../ultimate-fx/petals";
import type { Pt } from "../../ultimate-fx/solids";
import type { MarkLook, MarkView } from "../mark";
import { WAYS, lay, outTo, softPatch } from "../shapes";

/** Each color as it falls, and once it has withered. */
const LEAF = [0x5cb552, 0x9a8a4e],
  VEIN = [0x2f6a35, 0x6d5c35],
  PETAL = [0xff7d68, 0xa8786a],
  HEART = [0xffd65a, 0x9a7a45],
  SAP = 0x4c7238;

/** A leaf lying on the floor, `long` from its stalk to its tip. */
function leaf(g: G, at: Pt, long: number, way: number, dry: number, a: number) {
  const along = (out: number, side: number): Pt => ({
    x: at.x + Math.cos(way) * out * long - Math.sin(way) * side * long,
    y: at.y + Math.sin(way) * out * long + Math.cos(way) * side * long,
  });
  // It curls up at its sides as it dries.
  const wide = 0.24 * (1 - 0.35 * dry),
    side = (s: number) => [
      along(-0.28, 0.75 * wide * s),
      along(0, wide * s),
      along(0.28, 0.6 * wide * s),
    ];
  const outline = [
    along(-0.5, 0),
    ...side(1),
    along(0.5, 0),
    ...side(-1).reverse(),
  ];
  g.fillStyle(mixColour(VEIN[0], VEIN[1], dry), 0.45 * a).fillPoints(
    outline.map((p) => ({ x: p.x + 0.6, y: p.y + 1.8 })),
    true,
  );
  g.fillStyle(mixColour(LEAF[0], LEAF[1], dry), a).fillPoints(outline, true);
  const from = along(-0.62, 0),
    to = along(0.36, 0);
  g.lineStyle(1.2, mixColour(VEIN[0], VEIN[1], dry), 0.8 * a).lineBetween(
    from.x,
    from.y,
    to.x,
    to.y,
  );
}
/** A flower's head fallen on its back, its petals drawing in as it withers. */
function bloom(g: G, at: Pt, r: number, turn: number, dry: number, a: number) {
  const petals = {
    count: 5,
    turn,
    wide: r * (0.56 - 0.14 * dry),
    high: r * (0.56 - 0.14 * dry),
    r: r * (0.42 - 0.08 * dry),
  };
  const petal = mixColour(PETAL[0], PETAL[1], dry);
  fillPetals(
    g.fillStyle(mixColour(petal, 0x3a1a26, 0.6), 0.6 * a),
    { x: at.x, y: at.y + 1.8 },
    petals,
  );
  fillPetals(g.fillStyle(petal, a), at, petals);
  g.fillStyle(mixColour(HEART[0], HEART[1], dry), a).fillCircle(
    at.x,
    at.y,
    r * 0.28,
  );
}

/** What lies there: a few single things, spread over the ground. */
function strewn({ x, y, r, seed, plain }: MarkView, garden: boolean) {
  const count = (garden ? 6 : 3) / (plain ? 2 : 1);
  return Array.from({ length: Math.ceil(count) }, (_, i) => ({
    n: i,
    flower: garden && i % 2 === 0,
    at: outTo(
      x,
      y,
      (r - 12) * Math.sqrt((i + 0.45) / count),
      seed + i * 2.4 + 0.5 * hash(seed + i),
    ),
    turn: 6.3 * hash(seed + i * 5),
    size: 0.85 + 0.3 * hash(seed + i * 7),
  }));
}
/** They fell, wither and are gone; a garden's flowers fell too. */
const withering = (garden: boolean): MarkLook => ({
  life: 2.1,
  paint(g, m) {
    const { k, alpha, plain, seed } = m,
      dry = plain ? 0.5 : smoothstep(0.1, 0.8, k);
    for (const { n, flower, at, turn, size } of strewn(m, garden)) {
      // Two of a garden's stained the floor with their sap.
      if (garden && !plain && n < 2) {
        const way = (seed + n) % WAYS;
        lay(g, `sap:${way}`, at, alpha, (g, a) =>
          softPatch(g, 24, way * 79, SAP, 0.3, a),
        );
      }
      if (flower) bloom(g, at, 11 * size, turn, dry, alpha);
      else leaf(g, at, 21 * size, turn, dry, alpha);
    }
  },
});
/** Something green was here: a few leaves. */
export const LEAVES = withering(false);
/** A whole garden stood here: leaves and flowers. */
export const GARDEN_LEFT = withering(true);
