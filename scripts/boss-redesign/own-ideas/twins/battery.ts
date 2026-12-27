// A: one always overcharged, one always out of battery. Fizz stands on end
// from its own static; Crackle has run down until even its hat sags.
import {
  dot,
  line,
  linear,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import type { Pt } from "../../../../apps/client/src/boss-redesign/kit/view";
import { flow, tube, type Field } from "../../inkpurr-ideas/field";
import { blush, paintEye, paintMouth } from "../shared/face";
import { at, contactShadow, paintPart, shine } from "../shared/paint";
import { paintBrow } from "./brow";
import {
  bellOf,
  beads,
  boltBetween,
  CRACKLE,
  FIZZ,
  jellyAt,
  paintSpark,
  paintSulk,
  paintTentacle,
  smoothly,
  type Twin,
} from "./jelly";

/** The gauge each wears on its hem. */
function paintGauge(ctx: Ctx, spot: Pt, twin: Twin, bars: number, tilt = 0) {
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.rotate(tilt);
  const shell = new Path2D();
  shell.roundRect(-20, -11, 40, 22, 5);
  shell.roundRect(20, -5, 5.5, 10, 2);
  line(ctx, shell, twin.line, 4.2);
  ctx.fillStyle = linear(ctx, { x: 0, y: -11 }, { x: 0, y: 11 }, [
    [0, "#fff4cc"],
    [0.5, "#eab03a"],
    [1, "#a4600f"],
  ]);
  ctx.fill(shell);
  const well = new Path2D();
  well.roundRect(-16.5, -7.5, 33, 15, 2.6);
  ctx.fillStyle = "#1c1830";
  ctx.fill(well);
  for (let i = 0; i < 4; i++) {
    const bar = new Path2D();
    bar.roundRect(-14.6 + i * 7.6, -5.6, 6.2, 11.2, 1.4);
    ctx.fillStyle =
      i >= bars ? "rgba(255,255,255,0.09)" : bars > 1 ? "#8dff5a" : "#ff7a3a";
    ctx.fill(bar);
  }
  ctx.restore();
}
const FIZZ_BELL = bellOf({
  waist: 126,
  crown: 184,
  wide: 60,
  foot: 101,
  lobes: 11,
  scallop: 9,
  flare: 5,
});
/** Its hair: every strand stands as far from the next as it can. */
const STRANDS = [-84, -63, -43, -22, -3, 19, 40, 61, 83].map((deg, i) => {
  const a = (deg * Math.PI) / 180,
    far = [92, 80, 104, 92, 112, 94, 106, 82, 94][i];
  return boltBetween(
    { x: Math.sin(a) * 40, y: 138 + Math.cos(a) * 34 },
    { x: Math.sin(a) * far, y: 138 + Math.cos(a) * far },
    -8,
    { thick: 8.5, swing: 6, kinks: 3, way: i % 2 ? 1 : -1 },
  );
});
export function paintFizz(ctx: Ctx, floor = true) {
  if (floor) contactShadow(ctx, "8,14,30", { rx: 70, ry: 18, strong: 0.6 });
  for (const strand of STRANDS) paintTentacle(ctx, FIZZ, strand);
  // Its tentacles are flung out the same way.
  for (const side of [-1, 1])
    for (const [from, to, z] of [
      [{ x: 46, y: 112 }, { x: 108, y: 92 }, -8],
      [{ x: 32, y: 100 }, { x: 80, y: 38 }, 2],
      [{ x: 12, y: 98 }, { x: 28, y: 22 }, 10],
    ] as const)
      paintTentacle(
        ctx,
        FIZZ,
        boltBetween(
          { x: from.x * side, y: from.y },
          { x: to.x * side, y: to.y },
          z,
          { thick: 9, swing: 6.5, kinks: 6, way: side },
        ),
      );
  paintPart(ctx, FIZZ_BELL, (hit, lit) => jellyAt(FIZZ, hit, lit), {
    line: FIZZ.line,
  });
  shine(ctx, at(-26, 168, 40), 11, 5, "255,255,255", 0.75, -0.5);
  for (const side of [-1, 1]) {
    blush(ctx, at(41 * side, 126, 46), 9, 6, FIZZ.blush, 0.6);
    // Too much of everything: wide eyes, tiny pupils.
    paintEye(ctx, at(23 * side, 148, 56), side, FIZZ.eyes, {
      w: 16,
      h: 18.5,
      iris: 0.7,
      pupil: 0.42,
      look: { x: side * -0.12, y: 0 },
      lashes: 0,
    });
    const brow = at(23 * side, 173, 48);
    paintBrow(ctx, brow, side, FIZZ.line, 0.24);
  }
  paintMouth(ctx, at(0, 124, 60), {
    w: 13,
    open: 15,
    fangs: [-1, 1],
    line: FIZZ.line,
  });
  paintGauge(ctx, at(0, 93, 66), FIZZ, 4);
  paintSpark(
    ctx,
    [
      { x: -84, y: -218 },
      { x: -94, y: -224 },
      { x: -91, y: -233 },
      { x: -104, y: -240 },
    ],
    FIZZ,
  );
  paintSpark(
    ctx,
    [
      { x: 34, y: -236 },
      { x: 43, y: -241 },
      { x: 42, y: -251 },
      { x: 53, y: -256 },
    ],
    FIZZ,
  );
}
/** A hood that has slid over, with a cloud at the end of it. */
const SAGGING: Field = flow([
  [
    bellOf({
      waist: 116,
      crown: 166,
      wide: 64,
      foot: 95,
      lobes: 9,
      scallop: 13,
      flare: 7,
    }),
    0.1,
  ],
  [
    tube(
      smoothly(
        beads([
          [-4, 140, 0, 36],
          [16, 176, 0, 24],
          [52, 184, 4, 15],
          [82, 160, 8, 10],
          [88, 132, 10, 7],
        ]),
      ),
    ).field,
    20,
  ],
]);
const PUFF: Field = flow([
  [(x, y, z) => Math.hypot(x - 88, y - 118, z - 10) - 12, 0.1],
  [(x, y, z) => Math.hypot(x - 78, y - 111, z - 12) - 8, 4],
  [(x, y, z) => Math.hypot(x - 98, y - 110, z - 12) - 8.4, 4],
  [(x, y, z) => Math.hypot(x - 88, y - 105, z - 14) - 8, 4],
]);
export function paintCrackle(ctx: Ctx, floor = true) {
  if (floor) contactShadow(ctx, "8,14,30", { rx: 82, ry: 20, strong: 0.72 });
  // Its tentacles have no strength left and lie where they fell.
  for (const [from, to, lift, z] of [
    [-46, -106, 17, -12],
    [47, 104, 16, -12],
    [-28, -74, 8, 2],
    [29, 78, 8, 2],
    [2, 34, 2, 14],
  ]) {
    const out = Math.sign(to);
    paintTentacle(
      ctx,
      CRACKLE,
      smoothly(
        beads([
          [from, 100, z, 11],
          [from + out * 5, 66, z, 9.4],
          [from - out * 3, 34, z, 8.4],
          [from + (to - from) * 0.24, 12 + lift, z, 7.6],
          [from + (to - from) * 0.62, 13 + lift, z, 6],
          [to, 6 + lift, z, 2.6],
        ]),
      ),
    );
  }
  paintPart(ctx, SAGGING, (hit, lit) => jellyAt(CRACKLE, hit, lit), {
    line: CRACKLE.line,
  });
  paintPart(
    ctx,
    PUFF,
    (hit, lit) =>
      jellyAt(CRACKLE, hit, { ...lit, light: lit.light * 0.7 + 0.3 }),
    { line: CRACKLE.line },
  );
  shine(ctx, at(-30, 152, 40), 11, 5, "255,255,255", 0.6, -0.5);
  for (const side of [-1, 1]) {
    blush(ctx, at(42 * side, 112, 50), 9, 5.5, CRACKLE.blush, 0.5);
    paintEye(ctx, at(23 * side, 131, 60), side, CRACKLE.eyes, {
      w: 16,
      h: 16.5,
      lid: side < 0 ? 0.6 : 0.5,
      slant: 0.04,
      look: { x: 0, y: 0.4 },
      lashes: 0,
    });
    paintBrow(ctx, at(23 * side, 154, 52), side, CRACKLE.line, -0.34);
  }
  // Half asleep already.
  const mouth = at(1, 112, 66);
  paintSulk(ctx, mouth, CRACKLE);
  const bubble = { x: mouth.x + 13, y: mouth.y + 5 };
  dot(ctx, bubble.x, bubble.y, 8, 8, CRACKLE.line);
  dot(ctx, bubble.x, bubble.y, 6.2, 6.2, "#d6f1ff");
  dot(ctx, bubble.x + 1, bubble.y + 1.4, 4.5, 4.4, "#a4dcff");
  dot(ctx, bubble.x - 2.2, bubble.y - 2.4, 1.8, 1.8, "#ffffff");
  paintGauge(ctx, at(-2, 84, 70), CRACKLE, 1, 0.1);
}
