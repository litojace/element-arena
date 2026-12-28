// Its heart: a pink gem in a gold setting under glass; and the setting
// opened out like a flower, the gem ablaze, once the light has reached it.
import { dot, inside, line, linear, wash, type Ctx } from "../kit/brush";
import { alpha, tone } from "../kit/color";
import { GOLD, LINE, SHADES } from "./palette";

/** A heart about its middle, `r` from there to its side. */
export function heartOf(r: number) {
  const p = new Path2D();
  p.moveTo(0, r * 0.95);
  p.bezierCurveTo(-r * 0.45, r * 0.55, -r * 1.08, r * 0.12, -r, -r * 0.42);
  p.bezierCurveTo(-r * 0.9, -r * 0.98, -r * 0.2, -r * 1.02, 0, -r * 0.45);
  p.bezierCurveTo(r * 0.2, -r * 1.02, r * 0.9, -r * 0.98, r, -r * 0.42);
  p.bezierCurveTo(r * 1.08, r * 0.12, r * 0.45, r * 0.55, 0, r * 0.95);
  p.closePath();
  return p;
}
const SETTING = 16.5,
  GEM = 12.4;
type Facet = [color: string, ...points: [number, number][]];
/** The cut: four faces round a flat table, for a gem 15 wide. */
const CUT: Facet[] = [
  ["#ffc4de", [-16, -16], [0, -7], [-7, -4], [-9, 1], [-17, 2]],
  ["#ff94c2", [16, -16], [0, -7], [7, -4], [9, 1], [17, 2]],
  ["#f2539a", [-17, 2], [-9, 1], [0, 9], [0, 17]],
  ["#c92c78", [17, 2], [9, 1], [0, 9], [0, 17]],
];
const LIT: Facet[] = CUT.map(([, ...points], i) => [
  ["#fff6cf", "#ffd98a", "#ffa15e", "#ff6a7a"][i],
  ...points,
]);
function paintGem(ctx: Ctx, open: boolean) {
  const gem = heartOf(GEM);
  line(ctx, gem, SHADES.edge, 1.8);
  ctx.fillStyle = open ? "#ffe9a8" : "#ff6cab";
  ctx.fill(gem);
  inside(ctx, gem, () => {
    ctx.save();
    ctx.scale(GEM / 15, GEM / 15);
    for (const [color, ...points] of open ? LIT : CUT) {
      const face = new Path2D();
      for (const [x, y] of points) face.lineTo(x, y);
      face.closePath();
      ctx.fillStyle = color;
      ctx.fill(face);
    }
    ctx.restore();
  });
}
const gold = (ctx: Ctx, r: number) =>
  linear(ctx, { x: -r * 0.7, y: -r * 0.8 }, { x: r * 0.7, y: r * 0.9 }, [
    [0, "#fff2a8"],
    [0.5, "#f0ad2c"],
    [1, "#a85e0c"],
  ]);
/** The setting's petals, laid back round the gem. */
function paintPetals(ctx: Ctx) {
  const PETALS = 6;
  for (let i = 0; i < PETALS; i++) {
    const petal = new Path2D();
    petal.moveTo(-6.5, -9);
    petal.bezierCurveTo(-8.5, -17, -3.5, -21, 0, -22.5);
    petal.bezierCurveTo(3.5, -21, 8.5, -17, 6.5, -9);
    petal.closePath();
    ctx.save();
    ctx.rotate(((i + 0.5) / PETALS) * Math.PI * 2);
    line(ctx, petal, LINE, 2.8);
    ctx.fillStyle = linear(ctx, { x: 0, y: -8 }, { x: 0, y: -23 }, [
      [0, tone(GOLD, 0.2)],
      [0.6, tone(GOLD, 0.62)],
      [1, tone(GOLD, 0.98)],
    ]);
    ctx.fill(petal);
    const vein = new Path2D();
    vein.moveTo(0, -11);
    vein.lineTo(0, -19);
    line(ctx, vein, tone(GOLD, 0.15, 0.6), 1);
    ctx.restore();
  }
}
export function paintHeart(ctx: Ctx, open: boolean) {
  if (open) {
    wash(ctx, 0, 0, 25, 25, alpha("#ffb060", 0.7), alpha("#ffb060", 0));
    paintPetals(ctx);
  }
  const setting = heartOf(open ? GEM + 2.4 : SETTING);
  line(ctx, setting, LINE, 3);
  ctx.fillStyle = gold(ctx, SETTING);
  ctx.fill(setting);
  paintGem(ctx, open);
  if (open) {
    wash(ctx, 0, -1, 9, 8, "rgba(255,255,255,0.95)", "rgba(255,255,255,0)");
    return;
  }
  // The glass over it: one long light, and its lower edge.
  inside(ctx, heartOf(GEM), () => {
    wash(
      ctx,
      -5,
      -6,
      8,
      4.5,
      alpha("#ffffff", 0.85),
      alpha("#ffffff", 0),
      -0.5,
    );
    wash(
      ctx,
      4,
      7,
      7,
      3,
      alpha("#ffd9f0", 0.6),
      alpha("#ffd9f0", 0),
      -0.7,
      0.2,
    );
  });
  dot(ctx, -5.6, -6.6, 2.3, 1.6, "#ffffff", -0.5);
}
