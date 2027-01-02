// One eye at the end of a stalk, about the middle of its ball: big, wet and
// heavy-lidded, and never in any doubt about itself.
import { dot, inside, line, linear, wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import { closedEye, dizzyEye, squeezedEye, type Eye } from "../kit/eye";
import type { Pt } from "../kit/view";
import { EYES, EYE_INK, LINE } from "./palette";
import { EYEBALL, type Side } from "./solids";

interface Look {
  /** How far the lid has come down: 0 open, 1 shut. */
  lid: number;
  /** Above zero its inner end is lower: cross. */
  slant?: number;
  /** Where it looks, and its pupil's size in the iris. */
  look?: Pt;
  pupil?: number;
  hot?: boolean;
}
const LOOKS = {
  idle: { lid: 0.2 },
  glare: { lid: 0.32, slant: 0.34, pupil: 0.5 },
  wide: { lid: 0, pupil: 0.4 },
  annoyed: { lid: 0.42, slant: 0.22, look: { x: 0, y: 0.25 } },
  furious: { lid: 0.26, slant: 0.55, pupil: 0.36, hot: true },
} satisfies Record<string, Look>;
type OpenLook = keyof typeof LOOKS;
export const EYE_LOOKS = [
  ...(Object.keys(LOOKS) as OpenLook[]),
  "closed",
  "hurt",
  "dizzy",
] as const;
export type EyeLook = (typeof EYE_LOOKS)[number];

const W = 14.5,
  H = 14.5;
/**
 * How far round its ball an eye has turned from us, by view and side: both look
 * one way, and in profile both are still seen, a little turned to us
 * (scripts/boss-redesign/face-blender).
 */
const TURNED: Partial<Record<Side, number>>[] = [
  { 1: 0, [-1]: 0 },
  { 1: 31, [-1]: 27 },
  { 1: 57, [-1]: 50 },
];
/** Shut, how much higher it is drawn by view: clear of its glasses, which from
 *  the side would leave only its lashes to see. */
const SHUT_UP = [0, 0, 8];
const DEG = Math.PI / 180;
/** An eye on its ball, where the view shows one. */
export function eyeOn(view: number, side: Side): Eye | undefined {
  const turned = TURNED[view]?.[side];
  if (turned === undefined) return undefined;
  const a = turned * DEG;
  return {
    at: { x: Math.sin(a) * Math.sqrt(EYEBALL.x ** 2 - W * W), y: 1 },
    w: W * Math.cos(a),
    h: H,
    out: side,
    fine: 0.8,
    bare: true,
    // From the side the far one's lashes are round the corner.
    lashes: view === 2 && side === 1 ? [] : undefined,
  };
}

export function paintEye(ctx: Ctx, view: number, side: Side, name: EyeLook) {
  const eye = eyeOn(view, side);
  if (!eye) return;
  if (name === "closed")
    closedEye(
      ctx,
      { ...eye, at: { x: eye.at.x, y: eye.at.y - SHUT_UP[view] } },
      EYE_INK,
    );
  else if (name === "dizzy") dizzyEye(ctx, eye, EYE_INK);
  else if (name === "hurt") squeezedEye(ctx, eye, LINE, 3.2);
  else openEye(ctx, eye, LOOKS[name]);
}
function openEye(
  ctx: Ctx,
  { at, w, h, out, lashes }: Eye,
  { lid, slant = 0, look = { x: 0, y: 0 }, pupil = 0.58, hot }: Look,
) {
  const iris = hot ? EYES.hot : EYES.iris;
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.scale(out, 1);
  const ball = new Path2D();
  ball.ellipse(0, 0, w, h, 0, 0, Math.PI * 2);
  const lidAt = (x: number) =>
      -h * 1.02 +
      2 * h * lid -
      (x / w) * h * slant -
      (1 - (x / w) ** 2) * h * 0.16 * (1 - lid),
    edge = () => {
      const path = new Path2D();
      for (let i = 0; i <= 16; i++) {
        const x = w * (-1.2 + (2.4 * i) / 16);
        path.lineTo(x, lidAt(x));
      }
      return path;
    };
  line(ctx, ball, EYES.line, 3.6);
  inside(ctx, ball, () => {
    ctx.fillStyle = linear(ctx, { x: 0, y: -h }, { x: 0, y: h }, [
      [0, "#d9d2ea"],
      [0.5, "#ffffff"],
      [1, "#fffdf8"],
    ]);
    ctx.fillRect(-w, -h, w * 2, h * 2);
    const x = look.x * w * 0.4 * out,
      y = look.y * h * 0.35,
      r = h * 0.86,
      rx = w * 0.86;
    dot(ctx, x, y, rx + 1.2, r + 1.2, EYES.line);
    dot(
      ctx,
      x,
      y,
      rx,
      r,
      linear(ctx, { x, y: y - r }, { x, y: y + r }, [
        [0, iris[0]],
        [0.55, iris[1]],
        [1, iris[2]],
      ]),
    );
    dot(ctx, x, y, rx * pupil, r * pupil * 1.05, EYES.pupil);
    // Light gathered in the foot of the iris.
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    wash(
      ctx,
      x,
      y + r * 0.62,
      rx * 0.62,
      r * 0.3,
      alpha(iris[2], 0.75),
      alpha(iris[2], 0),
    );
    ctx.restore();
    const shade = edge();
    shade.lineTo(w * 1.2, -h * 2);
    shade.lineTo(-w * 1.2, -h * 2);
    shade.closePath();
    ctx.save();
    ctx.translate(0, h * 0.24);
    ctx.fillStyle = alpha(EYES.line, 0.26);
    ctx.fill(shade);
    ctx.restore();
    // The light's own side, whichever way the eye is turned.
    dot(ctx, x - out * rx * 0.36, y - r * 0.3, rx * 0.31, r * 0.33, "#ffffff");
    dot(ctx, x + out * rx * 0.36, y + r * 0.4, rx * 0.15, r * 0.15, "#ffffff");
    if (lid > 0) {
      ctx.fillStyle = linear(ctx, { x: 0, y: -h }, { x: 0, y: lidAt(0) }, [
        [0, EYES.crease],
        [1, EYES.lid],
      ]);
      ctx.fill(shade);
    }
    line(ctx, edge(), EYES.line, 3.4);
  });
  // Lashes sweep out from the lid's outer end.
  for (let i = 0; i < (lashes?.length ?? 3); i++) {
    const x = w * Math.sin((1 - i * 0.3) * 1.35),
      onBall = -h * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)),
      y = Math.max(onBall, lidAt(x)),
      long = h * (0.5 - i * 0.07),
      lash = new Path2D();
    lash.moveTo(x - 1.9, y - 1.2);
    lash.quadraticCurveTo(
      x + long * 0.55,
      y - long * 0.1,
      x + long * (0.95 - i * 0.22),
      y - long * (0.62 + i * 0.2),
    );
    lash.quadraticCurveTo(x + long * 0.6, y + long * 0.22, x + 0.3, y + 2.2);
    lash.closePath();
    ctx.fillStyle = EYES.line;
    ctx.fill(lash);
  }
  ctx.restore();
}
