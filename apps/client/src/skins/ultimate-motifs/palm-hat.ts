import type { Frame } from "../epic-signature-fx";

/**
 * Mystowl's ultimate in Hồn Việt: the singer's nón ba tầm, tossed up, spins
 * over its head, the rays of palm leaf and the red scallops turning and the
 * two silk tassels swung out (tailored/props/palm-hat.ts, drawn small).
 */
const INK = 0x6e4420,
  WALL = 0xc99a52,
  LEAF = 0xf3dba4,
  THREAD = 0xc4343c,
  SILK = 0x35263f,
  GOLD = 0xf2c14e;
const TAU = Math.PI * 2;
const RAYS = 9,
  SCALLOPS = 14;

export function palmHatMotif(f: Frame) {
  const g = f.under,
    { s } = f;
  const across = 19 * s * f.boost,
    tilt = across * 0.3,
    rim = 5.5 * s,
    spin = f.t / 420;
  const x = f.headX,
    y = f.headY - (23.5 + 1.2 * Math.sin(f.t / 300)) * s;
  const on = (turn: number, reach: number, down = 0) => ({
    x: x + Math.cos(turn) * across * reach,
    y: y + Math.sin(turn) * tilt * reach + down,
  });
  /** The upright rim: the near half of the top's edge, and the same lower. */
  const wall = (reach: number, deep: number) => {
    const half = Array.from({ length: 13 }, (_, i) => (i / 12) * Math.PI);
    return [
      ...half.map((turn) => on(turn, reach)),
      ...half.reverse().map((turn) => on(turn, reach * 0.97, deep)),
    ];
  };
  // The tassels hang from the rim's two sides and swing out as it turns.
  const swing = (3 + 1.2 * Math.sin(f.t / 260)) * s;
  g.lineStyle(1.3 * s, SILK, 1);
  const ends = [-1, 1].map((side) => {
    const from = { x: x + side * across * 0.94, y: y + rim },
      end = { x: from.x + side * swing, y: from.y + 6 * s };
    g.lineBetween(from.x, from.y, end.x, end.y);
    return { ...end, side };
  });
  g.fillStyle(SILK, 1);
  for (const { x: ex, y: ey, side } of ends)
    g.fillTriangle(
      ex,
      ey - s,
      ex + side * 3.4 * s,
      ey + 6.5 * s,
      ex - side * 0.6 * s,
      ey + 7.5 * s,
    );
  g.fillStyle(INK, 1).fillPoints(wall(1.03, rim + s), true);
  g.fillStyle(WALL, 1).fillPoints(wall(0.99, rim), true);
  g.fillStyle(LEAF, 1).fillEllipse(x, y, across * 2, tilt * 2, 24);
  // Every ray in one line, out from the button and back.
  g.lineStyle(0.8 * s, WALL, 1).strokePoints(
    Array.from({ length: RAYS }, (_, i) => {
      const turn = spin + (i / RAYS) * TAU;
      return [on(turn, 0.1), on(turn, 0.96), on(turn, 0.1)];
    }).flat(),
  );
  if (f.full)
    g.lineStyle(0.8 * s, THREAD, 0.9).strokePoints(
      Array.from({ length: SCALLOPS * 2 }, (_, i) =>
        on(spin + (i / (SCALLOPS * 2)) * TAU, i % 2 ? 0.8 : 0.91),
      ),
      true,
    );
  g.fillStyle(GOLD, 1).fillEllipse(x, y, 4.4 * s, 2.2 * s);
}
