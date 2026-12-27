// What is left in the air when its hair goes out: a curl of smoke; and the
// embers that fly off the hair when it won't lie down.
import { line, ribbon, wash, type Ctx, type Node } from "../kit/brush";

/** A wisp that rises from its foot and curls over at the top. */
export function paintSmoke(ctx: Ctx) {
  const nodes: Node[] = Array.from({ length: 34 }, (_, i) => {
      const s = i / 33,
        curl = Math.max(0, s - 0.55) / 0.45,
        a = curl * Math.PI * 1.7;
      return {
        x: Math.sin(s * 5.2) * 6 * (1 - curl) + 11 * (1 - Math.cos(a)) * 0.62,
        y: 22 - Math.min(s, 0.55) * 74 - Math.sin(a) * 12,
        w: 1.4 + 4.4 * Math.sin(Math.PI * Math.min(1, s * 0.9 + 0.08)),
      };
    }),
    wisp = ribbon(nodes);
  line(ctx, wisp, "rgba(70,52,56,0.55)", 3);
  ctx.fillStyle = "#b9a9a6";
  ctx.fill(wisp);
  const lit = ribbon(
    nodes.map(({ x, y, w }) => ({ x: x - 1, y, w: w * 0.45 })),
  );
  ctx.fillStyle = "#ddd0ca";
  ctx.fill(lit);
}
export function paintEmber(ctx: Ctx) {
  wash(ctx, 0, 0, 7.5, 7.5, "rgba(255,132,30,0.7)", "rgba(255,132,30,0)");
  wash(ctx, 0, 0, 3.4, 3.4, "rgba(255,248,214,1)", "rgba(255,190,70,0.3)");
}
