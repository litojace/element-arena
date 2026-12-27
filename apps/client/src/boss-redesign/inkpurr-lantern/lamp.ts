// The stolen lantern: the head of one of the yard's own lamps (gold frame,
// dark roof, a flame behind glass), as it lies in the belly.
import { inside, line, linear, radial, type Ctx } from "../kit/brush";

const poly = (points: [number, number][]) => {
  const p = new Path2D();
  points.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
};
const flame = (h: number, w: number) => {
  const p = new Path2D();
  p.moveTo(0, -h);
  p.bezierCurveTo(w * 0.35, -h * 0.55, w, -h * 0.3, w * 0.86, 0);
  p.bezierCurveTo(w * 0.7, h * 0.32, -w * 0.7, h * 0.32, -w * 0.86, 0);
  p.bezierCurveTo(-w, -h * 0.34, -w * 0.2, -h * 0.5, 0, -h);
  return p;
};
/** Drawn about its middle, some 58 wide and 86 tall. `fierce`: how tall its flame stands (1: at ease). */
export function paintLamp(ctx: Ctx, fierce = 1) {
  const glass = poly([
    [-21, -20],
    [21, -20],
    [15, 27],
    [-15, 27],
  ]);
  ctx.fillStyle = "#3a1408";
  ctx.fill(glass);
  ctx.save();
  ctx.fillStyle = radial(ctx, { x: 0, y: 6 }, 36, [
    [0, "#fffbe0"],
    [0.4, "#ffe27c"],
    [0.75, "#ffb43c"],
    [1, "#f08a24"],
  ]);
  ctx.fill(glass);
  ctx.translate(0, 16);
  ctx.fillStyle = "#ff8a1e";
  ctx.fill(flame(31 * fierce, 11 * Math.sqrt(fierce)));
  ctx.fillStyle = "#fffdf0";
  ctx.save();
  ctx.translate(0, 1);
  ctx.fill(flame(20 * fierce, 6.6 * Math.sqrt(fierce)));
  ctx.restore();
  ctx.restore();
  // The cage: two bars in front, the corner posts, a band round the waist.
  const bars = new Path2D();
  bars.moveTo(-7.6, -20);
  bars.lineTo(-5.6, 27);
  bars.moveTo(7.6, -20);
  bars.lineTo(5.6, 27);
  line(ctx, bars, "#7a3208", 2.8);
  const posts = new Path2D();
  posts.moveTo(-21, -20);
  posts.lineTo(-15, 27);
  posts.moveTo(21, -20);
  posts.lineTo(15, 27);
  line(ctx, posts, "#6a2a08", 4.6);
  // Roof, brim, finial and ring; the foot.
  const roof = poly([
    [-27, -20],
    [-17, -33],
    [-6, -40],
    [6, -40],
    [17, -33],
    [27, -20],
  ]);
  ctx.fillStyle = linear(ctx, { x: 0, y: -40 }, { x: 0, y: -20 }, [
    [0, "#6e2c12"],
    [1, "#3c1410"],
  ]);
  ctx.fill(roof);
  line(ctx, roof, "#3a1210", 2);
  inside(ctx, roof, () => {
    ctx.fillStyle = "#d9832a";
    ctx.fillRect(-28, -23.4, 56, 4);
  });
  const foot = poly([
    [-19, 26],
    [19, 26],
    [14, 35],
    [-14, 35],
  ]);
  ctx.fillStyle = "#5a2210";
  ctx.fill(foot);
  ctx.fillStyle = "#d9832a";
  ctx.fillRect(-19, 25, 38, 3.4);
  const ring = new Path2D();
  ring.arc(0, -46, 5.4, 0, Math.PI * 2);
  line(ctx, ring, "#8a4212", 3.2);
}
