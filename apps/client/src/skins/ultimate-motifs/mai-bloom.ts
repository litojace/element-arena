import type { Frame } from "../epic-signature-fx";

/**
 * Sunbara's ultimate in Hồn Việt: a yellow apricot opens behind its head, two
 * buds beside it on their twig (tailored/props/apricot-blossom.ts).
 */
const INK = 0x8a4a0c,
  PETAL = 0xffd62e,
  LIT = 0xfff59a,
  HEART = 0xd8641a,
  WOOD = 0x8a5a34,
  LEAF = 0x7fae3e;
const TAU = Math.PI * 2;
const PETALS = 5;
/** Five round petals in one outline: each dips a little at its tip. */
const outline = (x: number, y: number, r: number, turn: number) =>
  Array.from({ length: 60 }, (_, i) => {
    const along = ((i / 60) * PETALS) % 1,
      round = Math.sin(along * Math.PI) ** 0.42,
      dip = Math.max(0, 1 - Math.abs(along - 0.5) * 9) * 0.07,
      reach = r * (0.44 + 0.56 * round - dip),
      a = turn + (i / 60) * TAU;
    return { x: x + Math.cos(a) * reach, y: y + Math.sin(a) * reach };
  });

export function maiBloomMotif(f: Frame) {
  const g = f.under,
    { s } = f;
  const x = f.headX,
    y = f.headCY - 13 * s,
    open = 27 * s * f.boost,
    turn = Math.sin(f.t / 900) * 0.1 - Math.PI / 2 - Math.PI / PETALS;
  // The twig behind it, a bud at each end.
  const ends = [-1, 1].map((side) => ({
    x: x + side * open * 1.12,
    y: y - open * (side < 0 ? 0.42 : 0.66),
  }));
  g.lineStyle(2.6 * s, WOOD, 1).strokePoints([
    ends[0],
    { x, y: y + 4 * s },
    ends[1],
  ]);
  for (const bud of ends) {
    g.fillStyle(LEAF, 1).fillCircle(bud.x, bud.y + 1.4 * s, 3.2 * s);
    g.fillStyle(PETAL, 1).fillCircle(bud.x, bud.y - 1.2 * s, 2.8 * s);
  }
  g.fillStyle(INK, 1).fillPoints(outline(x, y, open + 1.5 * s, turn), true);
  g.fillStyle(PETAL, 1).fillPoints(outline(x, y, open, turn), true);
  g.fillStyle(LIT, 1).fillPoints(outline(x, y - s, open * 0.78, turn), true);
  if (f.full)
    for (let i = 0; i < PETALS; i++) {
      const a = turn + ((i + 0.5) / PETALS) * TAU;
      g.lineStyle(1.1 * s, HEART, 0.8).lineBetween(
        x + Math.cos(a) * open * 0.2,
        y + Math.sin(a) * open * 0.2,
        x + Math.cos(a) * open * 0.5,
        y + Math.sin(a) * open * 0.5,
      );
    }
  g.fillStyle(HEART, 1).fillCircle(x, y, open * 0.16);
}
