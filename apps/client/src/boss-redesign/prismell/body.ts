// Prismell's foot and neck with its ruffled hem, and its round head.
import { type Ctx } from "../kit/brush";
import { lerp, smooth } from "../kit/color";
import { paintGround } from "../kit/ground";
import type { Mass } from "../kit/mass";
import { paintSolid } from "../kit/solid";
import { VIEWS, add, vec, type Vec } from "../kit/view";
import type { Materials } from "./palette";
import { BODY, CHEEKS, HEAD, HEAD_VIEWS, HEM, JOINTS, SHELL } from "./shape";
import { pearlOf } from "./skin";

export type Box = [number, number, number, number];
export const BODY_BOX: Box = [-136, -122, 136, 46];
export const GROUND_BOX: Box = [-136, -60, 136, 60];
export const HEAD_BOX: Box = [-56, -52, 56, 52];

/** How far out the hem lies at z. */
function hemAt(z: number) {
  const i = Math.max(
      1,
      HEM.findIndex(([at]) => at >= z),
    ),
    [[z0, a], [z1, b]] = [HEM[i - 1], HEM[i]];
  return lerp(
    a,
    b,
    smooth(0, 1, (z - z0) / (z1 - z0)) * 0.5 + ((z - z0) / (z1 - z0)) * 0.5,
  );
}
/** The hem's folds: one soft wave after another, up and down in turn. */
const RUFFLE: Mass[] = [1, -1].flatMap((side) => {
  const folds: Mass[] = [];
  for (let z = -104, i = 0; z < 68; i++) {
    const out = hemAt(z),
      up = i % 2 === 0;
    folds.push({
      at: vec(side * out, 5, z),
      size: up ? vec(11.5, 4.6, 11) : vec(13.5, 4.4, 11),
    });
    z += out < 20 ? 8 : 12;
  }
  return folds;
});
/** The sole, closing the gap between them. */
const SOLE: Mass = { at: vec(0, 5, -18), size: vec(28, 5, 86) };
const WHOLE = [...BODY, SOLE, ...RUFFLE];
/** Rough as sugar down the foot, smooth at the neck and along the hem. */
const downFoot = (p: Vec) => smooth(84, 40, p.y) * smooth(5, 14, p.y);

export const paintBody = (ctx: Ctx, view: number, dim: boolean, m: Materials) =>
  paintSolid(
    ctx,
    WHOLE,
    VIEWS[view],
    pearlOf(m, { dim, pebbled: downFoot }),
    true,
  );

/** Its shade on the floor: close round its foot, faint under its shell. */
export const paintShade = (ctx: Ctx, view: number, m: Materials) =>
  paintGround(ctx, VIEWS[view], m.shade, [
    {
      masses: SHELL.map(({ at, size }) => ({
        at: add(at, JOINTS.shell),
        size,
      })),
      dark: 0.2,
      soft: 12,
    },
    { masses: [SOLE, ...RUFFLE], dark: 0.42, soft: 9 },
  ]);

/** The part of the body nearer to us than the shell: the neck from the front, the tail from behind. */
export function paintNear(ctx: Ctx, view: number, m: Materials) {
  paintBody(ctx, view, false, m);
  const V = VIEWS[view],
    neck = view < 3,
    a = V.at(neck ? vec(0, 24, 30) : vec(0, 16, -52)),
    b = V.at(neck ? vec(0, 40, 46) : vec(0, 14, -70));
  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(1, "#000");
  ctx.fillStyle = fade;
  ctx.fillRect(-400, -400, 800, 800);
  ctx.globalCompositeOperation = "source-over";
}
export const paintHead = (ctx: Ctx, view: number, dim: boolean, m: Materials) =>
  paintSolid(
    ctx,
    HEAD,
    HEAD_VIEWS[view],
    pearlOf(m, {
      dim,
      pebbled: (p) => 0.75 * smooth(14, -8, p.z),
      fair: (p) => smooth(-6, 26, p.z),
      blush: CHEEKS,
    }),
  );
