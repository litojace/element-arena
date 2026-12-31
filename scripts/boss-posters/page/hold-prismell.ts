// In the harness page: Prismell for its poster. Its rig still lays every part;
// its body is painted as the poster's low eye sees it, the foot pressed flat
// under the ball's weight, its pearl smooth at this size, its grin in ink.
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import { rgb, smooth } from "../../../apps/client/src/boss-redesign/kit/color";
import { bow } from "../../../apps/client/src/boss-redesign/kit/mouth";
import { rough } from "../../../apps/client/src/boss-redesign/kit/noise";
import { blend, tones } from "../../../apps/client/src/boss-redesign/kit/solid";
import {
  DEG,
  vec,
  viewAt,
  type Pt,
  type Vec,
  type View,
} from "../../../apps/client/src/boss-redesign/kit/view";
import { rootIn } from "../../../apps/client/src/boss-redesign/prismell-disco/build";
import { paintGlitter } from "../../../apps/client/src/boss-redesign/prismell-disco/glitter";
import {
  BLUSH,
  LINE,
  MOUTH,
  PEARL,
  SKIN_ROSE,
  SKIN_SKY,
} from "../../../apps/client/src/boss-redesign/prismell-disco/palette";
import {
  BALL,
  BALL_ON_BODY,
  BODY,
  carrying,
  HEAD,
  onHead,
  ROSY,
  SIDES,
  stalkOf,
} from "../../../apps/client/src/boss-redesign/prismell-disco/solids";
import type { PrismellDesign } from "../../../apps/client/src/boss-redesign/prismell/design";
import { HEAD_VIEWS } from "../../../apps/client/src/boss-redesign/prismell/shape";
import {
  ball,
  flow,
  type Field,
} from "../../../apps/client/src/boss-redesign/solids/field";
import {
  finished,
  lightIn,
} from "../../../apps/client/src/boss-redesign/solids/light";
import {
  paintField,
  type Hit,
} from "../../../apps/client/src/boss-redesign/solids/march";

/** The three-quarter view its pose shows. */
const VIEW = 1,
  YAW = 45 * DEG;
/** The skirt's edge, pressed out thin on the floor, in as many folds as the rig's. */
const HEM = { at: vec(0, 3.5, -15), size: vec(75, 4.5, 98), folds: 23 };
const hem: Field = (x, y, z) => {
  const { at, size, folds } = HEM,
    a = Math.atan2(x / size.x, (z - at.z) / size.z),
    k = 1 + 0.035 * Math.sin(a * folds);
  return ball(at, size)(x / k, y, (z - at.z) / k + at.z) * 0.6;
};
/** Its flesh gives under the ball and rises round it. */
const CRADLE = ball(vec(0, 28, -36), vec(47, 17, 55));
const SETTLED = flow([
  [BODY.before, 0.1],
  [hem, 5],
  [CRADLE, 12],
]);

const PEARL_AT = tones(PEARL),
  [SKY, ROSE, ROSY_AT] = [SKIN_SKY, SKIN_ROSE, BLUSH].map(rgb);
/** Nacre in wide soft clouds: small ones read as stains this large. */
const CLOUD = 0.045;
interface Skin {
  around?: Field;
  /** How wet it is at a point: 0 matte, 1 a hard glint. */
  wet?(p: Vec): number;
  rosy?: boolean;
  shows?(hit: Hit): number;
}
function paintPearl(ctx: Ctx, field: Field, view: View, skin: Skin = {}) {
  const light = lightIn(view, skin.around ?? field);
  paintField(
    ctx,
    field,
    view,
    (hit) => {
      const { p, seen } = hit,
        lit = light(hit),
        cloud = rough(vec(p.x * CLOUD, p.y * CLOUD, p.z * CLOUD));
      let c = finished(PEARL_AT, lit, {
        soft: 0.45,
        hard: 0.85 * (skin.wet?.(p) ?? 1),
        rim: blend(SKY, ROSE, smooth(-0.5, 0.5, seen.x)),
        back: 0.55,
      });
      c = blend(c, PEARL_AT(lit.light - 0.14), smooth(0.4, 0.8, cloud) * 0.18);
      for (const at of skin.rosy ? ROSY : []) {
        const off = Math.hypot(p.x - at.x, (p.y - at.y) * 1.5, p.z - at.z);
        c = blend(c, ROSY_AT, 0.78 * smooth(16, 3, off));
      }
      return c;
    },
    { shows: skin.shows, feel: 1.5 },
  );
}
/** How far off the ball's middle a point behind it is seen (never, before it). */
function offBall({ p, near }: Hit) {
  const [x, y, z] = [
      BALL_ON_BODY.x - p.x,
      BALL_ON_BODY.y - p.y,
      BALL_ON_BODY.z - p.z,
    ],
    along = x * near.x + y * near.y + z * near.z;
  return along <= 0
    ? Infinity
    : Math.sqrt(Math.max(0, x * x + y * y + z * z - along * along));
}

/** Its open grin: half as wide as this round its head, on this level, this deep. */
const GRIN = { half: 16.2, level: -7, deep: 15 };
const STEPS = 48;
function lip(down: number): Pt[] {
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const u = (2 * i) / STEPS - 1,
      up = -3 + 5 * u * u + 1.4 * u - down * bow(u, 0.85);
    return onHead(VIEW, u * GRIN.half, GRIN.level + up);
  });
}
/** A line of ink, widest in its middle and run out at both ends. */
function inked(ctx: Ctx, along: Pt[], wide: number) {
  ctx.fillStyle = LINE;
  along.forEach((p, i) => {
    if (!i) return;
    const from = along[i - 1],
      steps = 8;
    for (let k = 0; k < steps; k++) {
      const t = (i - 1 + k / steps) / (along.length - 1),
        r = (wide / 2) * (0.3 + 0.7 * Math.sin(t * Math.PI) ** 0.5);
      ctx.beginPath();
      ctx.arc(
        from.x + ((p.x - from.x) * k) / steps,
        from.y + ((p.y - from.y) * k) / steps,
        r,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  });
}
function paintGrin(ctx: Ctx) {
  const top = lip(0),
    low = lip(GRIN.deep),
    inside = new Path2D(),
    middle = low[STEPS / 2],
    wide = Math.hypot(top[STEPS].x - top[0].x, top[STEPS].y - top[0].y);
  [...top, ...[...low].reverse()].forEach((p) => inside.lineTo(p.x, p.y));
  inside.closePath();
  ctx.save();
  ctx.clip(inside);
  ctx.fillStyle = MOUTH.mouth;
  ctx.fill(inside);
  // Its throat is in the shade of the upper lip.
  ctx.lineWidth = 7;
  ctx.strokeStyle = MOUTH.dark;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  top.forEach((p) => ctx.lineTo(p.x, p.y));
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = MOUTH.tongue;
  ctx.beginPath();
  ctx.ellipse(middle.x - 1, middle.y + 1, wide * 0.3, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = MOUTH.gleam;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.ellipse(middle.x - 4, middle.y - 2.4, wide * 0.1, 1.1, 0, 0, 7);
  ctx.fill();
  ctx.restore();
  inked(ctx, low, 2.7);
  inked(ctx, top, 2.7);
}

/** `down`: how many degrees the poster looks down on the floor it is on. */
export function holdPrismell(
  design: PrismellDesign,
  down: number,
): PrismellDesign {
  const view = viewAt(YAW, VIEW, down * DEG),
    body = (shows: Skin["shows"]) => (ctx: Ctx) =>
      paintPearl(ctx, SETTLED, view, {
        around: carrying(SETTLED),
        wet: (p) => smooth(36, 50, p.y),
        shows,
      }),
    { r } = BALL,
    own: Record<string, (ctx: Ctx) => void> = {
      // Before the ball, and the rest under it (the rig's own two pieces).
      [`neck_${VIEW}`]: body((hit) => smooth(r - 0.8, r + 0.8, offBall(hit))),
      [`body_${VIEW}`]: body((hit) => 1 - smooth(r + 3, r + 5, offBall(hit))),
      [`head_${VIEW}`]: (ctx) => {
        paintPearl(ctx, HEAD, HEAD_VIEWS[VIEW], { rosy: true });
        paintGlitter(ctx, VIEW);
      },
    };
  for (const side of SIDES)
    own[`stalk_${VIEW}_${side}`] = (ctx) => {
      const root = rootIn(VIEW, side);
      ctx.translate(-root.x, -root.y);
      paintPearl(ctx, stalkOf(side), HEAD_VIEWS[VIEW]);
    };
  return {
    ...design,
    pieces: () =>
      design.pieces().map((piece) => ({
        ...piece,
        paint: piece.name.startsWith(`mouth_${VIEW}_`)
          ? paintGrin
          : (own[piece.name] ?? piece.paint),
      })),
  };
}
