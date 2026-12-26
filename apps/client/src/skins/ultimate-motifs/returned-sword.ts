import type { Frame } from "../epic-signature-fx";

/**
 * Terradon's ultimate in Hồn Việt: Lê Lợi's sword comes up out of the lake,
 * point first, on the side its own paw doesn't hold one
 * (tailored/props/heaven-sword.ts, drawn small).
 */
const INK = 0x1c2744,
  STEEL = 0xe6f3fb,
  SHADE = 0x8fb0c8,
  GOLD = 0xf2c14e,
  JADE = 0x3fb882,
  WATER = 0x3f7fd6,
  FOAM = 0xf4fbff;

export function returnedSwordMotif(f: Frame) {
  // Beside it and in front, or its own mountains (Mountain Wake) hide the sword.
  const g = f.g,
    { s } = f;
  const side = f.fy < -0.5 || f.fx < -0.5 ? 1 : -1;
  const x = f.x + side * 31 * s,
    water = f.ground - 5 * s,
    bob = Math.sin(f.t / 380) * 1.2 * s;
  const guard = water - 15 * s + bob,
    tip = Math.min(guard - 30 * s, f.headY - 8 * s * f.boost) + bob,
    half = 3.4 * s;
  // A small pool of the lake, clear of the feet: nothing whole on the floor may
  // lie over a fighter.
  g.fillStyle(WATER, 0.55).fillEllipse(x, water, 19 * s, 6.6 * s);
  if (f.full)
    g.lineStyle(1.1 * s, FOAM, 0.7).strokeEllipse(x, water, 15.6 * s, 5 * s);
  const blade = (by: number, point: number) => [
    { x: x - half - by, y: guard },
    { x: x - half - by, y: tip + 8 * s },
    { x, y: tip - point },
    { x: x + half + by, y: tip + 8 * s },
    { x: x + half + by, y: guard },
  ];
  g.fillStyle(INK, 1).fillPoints(blade(1.3 * s, 2 * s), true);
  g.fillStyle(STEEL, 1).fillPoints(blade(0, 0), true);
  // The side away from the light.
  g.fillStyle(SHADE, 1).fillPoints(
    [
      { x: x + s * 0.8, y: guard },
      { x: x + s * 0.8, y: tip + 3 * s },
      { x: x + half, y: tip + 8 * s },
      { x: x + half, y: guard },
    ],
    true,
  );
  g.lineStyle(1.2 * s, GOLD, 1).lineBetween(x, guard, x, tip + 7 * s);
  // Hilt, cloud guard and the jade between them.
  g.lineStyle(5.4 * s, INK, 1).lineBetween(x, guard, x, water - s);
  g.lineStyle(3 * s, 0xb8323a, 1).lineBetween(x, guard, x, water - s);
  g.fillStyle(INK, 1).fillEllipse(x, guard, 19 * s, 7.4 * s);
  g.fillStyle(GOLD, 1).fillEllipse(x, guard, 16.4 * s, 4.8 * s);
  g.fillStyle(JADE, 1).fillCircle(x, guard, 2.2 * s);
  // The near lip of the water covers where it comes out.
  g.lineStyle(1.8 * s, FOAM, 1).strokePoints(
    Array.from({ length: 9 }, (_, i) => {
      const turn = (i / 8) * Math.PI;
      return {
        x: x + Math.cos(turn) * 6 * s,
        y: water - s + Math.sin(turn) * 2 * s,
      };
    }),
  );
}
