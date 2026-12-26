import type { Frame } from "../epic-signature-fx";

/**
 * Shadopus's ultimate in Hồn Việt: the general's camp. Four command flags
 * stand up out of the ground, two on each side, clear of the ones on its back,
 * each a waving pennant with a gold border cut to flames and a gilded spear
 * point (tailored/props/command-flag.ts, drawn small). Each color keeps the
 * side it has on the armor, and changes sides from behind.
 */
const GOLD = 0xe8b23c,
  STAFF = 0x54443c;
/** `out` from the middle, `up` over the head's top, in motif units. */
const FLAGS = [
  { out: -41, up: -11, color: 0x2f9a55 },
  { out: -29, up: 6, color: 0xf2c230 },
  { out: 29, up: 6, color: 0x2f6fc4 },
  { out: 41, up: -11, color: 0xdc2f2f },
] as const;

/**
 * How the cloth takes the light: its lower half in shade, and a slanting fold
 * that catches it. Corners as `at` takes them.
 */
const LIGHT = [
  {
    tone: 0x1d0c10,
    alpha: 0.24,
    shape: [
      [0.8, 8.9],
      [10.6, 8.8],
      [0.8, 14.6],
    ],
  },
  {
    tone: 0xffffff,
    alpha: 0.34,
    shape: [
      [3.4, 4.25],
      [5.6, 5.64],
      [4.2, 12.6],
      [2.6, 13.5],
    ],
  },
] as const;

export function commandFlagsMotif(f: Frame) {
  const g = f.under,
    { s } = f;
  const facing = f.fy < -0.5 ? -1 : 1;
  const flags = FLAGS.map(({ out, up, color }, i) => {
    const side = Math.sign(out) * facing,
      x = f.x + out * facing * s,
      // They grow out of the ground as the motif pops in.
      top = f.ground - (f.ground - f.headY + up * s) * Math.min(1, f.boost);
    /** `away` along the pennant, `down` from the spear's foot; its end waves. */
    const at = (away: number, down: number) => ({
      x: x + side * away * s,
      y:
        top +
        (down + Math.sin(f.t / 210 + i * 1.4 - away * 0.3) * away * 0.09) * s,
    });
    return { at, x, top, color };
  });
  // A soft shadow where each pair is planted.
  if (f.full) {
    g.fillStyle(0x000000, 0.18);
    for (const side of [-1, 1])
      g.fillEllipse(f.x + side * 35 * s, f.ground, 21 * s, 4.4 * s);
  }
  g.lineStyle(1.7 * s, STAFF, 1);
  for (const { x, top } of flags) g.lineBetween(x, f.ground, x, top);
  g.fillStyle(GOLD, 1);
  for (const { at } of flags)
    // The spear point, then the border's flames out to the tip and back.
    g.fillPoints(
      [
        at(0, -7.5),
        at(1.9, -3.4),
        at(0.4, 0),
        at(4.4, 0.4),
        at(6, 2.8),
        at(8.4, 2.6),
        at(10, 5.4),
        at(12.6, 5.6),
        at(15, 9),
        at(11, 11),
        at(9.6, 14),
        at(7, 13.4),
        at(5, 17),
        at(3, 15.8),
        at(0.4, 19),
        at(-0.4, 0),
        at(-1.9, -3.4),
      ],
      true,
    );
  for (const { at, color } of flags)
    g.fillStyle(color, 1).fillPoints(
      [at(0.8, 2.6), at(10.6, 8.8), at(0.8, 14.6)],
      true,
    );
  if (!f.full) return;
  for (const { tone, alpha, shape } of LIGHT) {
    g.fillStyle(tone, alpha);
    for (const { at } of flags)
      g.fillPoints(
        shape.map(([away, down]) => at(away, down)),
        true,
      );
  }
}
