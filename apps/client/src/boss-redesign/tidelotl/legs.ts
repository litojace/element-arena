// Tidelotl's legs: one short plump limb hanging down (+y) from its hip at
// (0, 0), its four round toes seen from in front or, turned, from the side.
import {
  blob,
  dot,
  inside,
  line,
  linear,
  radial,
  wash,
  type Ctx,
} from "../kit/brush";
import { alpha, lerp, seeded, tone } from "../kit/color";
import type { Materials } from "./palette";

/** From the hip to the middle of the foot. */
export const LEG = 27;
/** Where one in front of the body melts into it. */
export const HIP = { x: 0, y: -14, r: 27 };
/**
 * A leg's drawing. One behind the body is whole: melted, its hip let the
 * ground show through beside the body.
 */
export const legPiece = (sideways: boolean, behind: boolean) =>
  `leg${sideways ? "Side" : ""}${behind ? "Behind" : ""}`;
export const LEG_BOX: [number, number, number, number] = [-34, -26, 40, 54];

export function paintLeg(ctx: Ctx, sideways: boolean, m: Materials) {
  const lean = sideways ? 5 : 0,
    toes = (sideways ? [-6, 2, 10, 17] : [-13, -5, 5, 13]).map((x, i) => ({
      x: x + lean,
      y: LEG + 11 - Math.abs(i - 1.5) * (sideways ? 1.4 : 2.2),
    }));
  for (const t of toes) {
    ctx.fillStyle = radial(
      ctx,
      t,
      7.6,
      [
        [0, tone(m.coral, 1)],
        [0.5, tone(m.coral, 0.8)],
        [1, tone(m.coral, 0.42)],
      ],
      { x: t.x - 1.6, y: t.y - 2 },
    );
    ctx.beginPath();
    ctx.ellipse(t.x, t.y, 5.4, 7.2, (t.x - lean) * -0.02, 0, Math.PI * 2);
    ctx.fill();
    line(
      ctx,
      blob(
        [-1, 1]
          .flatMap((a) => [
            { x: t.x + a * 5.2, y: t.y - 3 },
            { x: t.x + a * 4, y: t.y + 5.4 },
          ])
          .sort(
            (a, b) =>
              Math.atan2(a.y - t.y, a.x - t.x) -
              Math.atan2(b.y - t.y, b.x - t.x),
          ),
      ),
      tone(m.coral, 0.2, 0.35),
      0.7,
    );
    dot(ctx, t.x - 1.3, t.y + 2.4, 1.5, 1, alpha(m.gleam, 0.85), -0.4);
  }
  const limb = blob([
    { x: -18, y: -10 },
    { x: 0, y: -19 },
    { x: 18, y: -10 },
    { x: 18, y: 8 },
    { x: 17 + lean, y: LEG - 4 },
    { x: 15 + lean, y: LEG + 7 },
    { x: lean, y: LEG + 9 },
    { x: -15 + lean, y: LEG + 7 },
    { x: -17 + lean * 0.5, y: LEG - 4 },
    { x: -18, y: 8 },
  ]);
  ctx.fillStyle = linear(ctx, { x: -16, y: -14 }, { x: 14, y: LEG + 8 }, [
    [0, tone(m.skin, 0.84)],
    [0.45, tone(m.skin, 0.6)],
    [1, tone(m.skin, 0.32)],
  ]);
  ctx.fill(limb);
  inside(ctx, limb, () => {
    const rand = seeded(sideways ? 3 : 4);
    for (let i = 0; i < 9; i++) {
      const r = 0.7 + rand() * 1.3;
      dot(
        ctx,
        lerp(-15, 17, rand()),
        lerp(-14, LEG - 2, i / 9),
        r * 1.2,
        r,
        alpha(m.speck, 0.55),
        rand() * 2,
      );
    }
    // Folds of plump skin above the foot.
    for (const y of [LEG - 12, LEG - 5])
      line(
        ctx,
        blob([
          { x: -20, y },
          { x: lean, y: y + 5 },
          { x: 22, y },
          { x: lean, y: y + 4.4 },
        ]),
        tone(m.skin, 0.08, 0.32),
        1,
      );
    wash(ctx, -8, -2, 7, 13, alpha(m.gleam, 0.6), alpha(m.gleam, 0), 0.2);
  });
  line(ctx, limb, tone(m.skin, 0.05, 0.55), 0.9);
}
