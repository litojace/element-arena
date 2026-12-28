// In the harness page: Lumiwick for its poster. Its rig lays every part as
// before; only its face and its ribbons are told what the poster wants, after
// its temper has settled them.
import type { ExprName } from "../../../apps/client/src/boss-redesign/lumiwick-balloon/eyes";
import type { MouthName } from "../../../apps/client/src/boss-redesign/lumiwick-balloon/mouth";
import type { LumiwickDesign } from "../../../apps/client/src/boss-redesign/lumiwick/design";

import type { PieceSpec } from "../../../apps/client/src/boss-redesign/kit/atlas";
import { DEG } from "../../../apps/client/src/boss-redesign/kit/view";
import { paintAblaze } from "../../../apps/client/src/boss-redesign/lumiwick-balloon/flames";
import {
  SIZE,
  seated,
} from "../../../apps/client/src/boss-redesign/lumiwick-balloon/shape";
import { paintSlyEyes } from "./sly-eyes";
import { blank, context } from "../../boss-redesign/page/posed-boss";

export interface HeldLumiwick {
  expr: ExprName;
  mouth: MouthName;
  /** What the battle calls its arms' pose. */
  arms: "rest" | "up" | "sweep";
  /** Which way the fire is from its marshmallow, and up, in degrees round from its skewer's own. */
  fire: number;
  up: number;
  /** Its own eyes give way to a greedy look at its marshmallow. */
  sly?: boolean;
  /** The wind takes its flag the other way. */
  flagBack?: boolean;
}
/** Half the sheet its small flame is painted on. */
const FLAME = 44;
/** Its marshmallow with the side to the fire browned, and just catching light. */
function caught(p: PieceSpec, { fire, up }: HeldLumiwick): PieceSpec {
  return {
    ...p,
    box: [-64, -64, 64, 64],
    paint(ctx) {
      const at = fire * DEG,
        [x, y] = [Math.cos(at) * 15, Math.sin(at) * 15],
        marshmallow = blank(ctx.canvas.width, ctx.canvas.height),
        own = context(marshmallow);
      // The flame's painter knows no turning: painted upright, then turned.
      const { a } = ctx.getTransform(),
        flame = blank(FLAME * 2 * a, FLAME * 2 * a),
        lit = context(flame);
      lit.setTransform(a * 0.62, 0, 0, a * 0.62, FLAME * a, FLAME * a);
      paintAblaze(lit, 1);
      ctx.save();
      ctx.translate(x * 0.95, y * 0.95);
      ctx.rotate(up * DEG);
      ctx.drawImage(flame, -FLAME, -FLAME, FLAME * 2, FLAME * 2);
      ctx.restore();
      own.setTransform(ctx.getTransform());
      p.paint(own);
      own.globalCompositeOperation = "source-atop";
      const toast = own.createRadialGradient(x, y, 2, x, y, 26);
      toast.addColorStop(0, "rgba(74, 28, 12, 0.9)");
      toast.addColorStop(0.4, "rgba(150, 66, 20, 0.62)");
      toast.addColorStop(1, "rgba(220, 130, 50, 0)");
      own.fillStyle = toast;
      own.fillRect(-44, -44, 88, 88);
      ctx.save();
      ctx.resetTransform();
      ctx.drawImage(marshmallow, 0, 0);
      ctx.restore();
    },
  };
}
/** Its flag blown to the other side of its pole. */
const flagBack = (p: PieceSpec): PieceSpec => ({
  ...p,
  box: [-p.box[2], p.box[1], -p.box[0], p.box[3]],
  paint(ctx) {
    ctx.scale(-1, 1);
    p.paint(ctx);
  },
});
/** Its eyes, half shut and all on its marshmallow. */
const sly = (p: PieceSpec): PieceSpec => ({
  ...p,
  paint(ctx) {
    const { x, y } = seated({ x: 0, y: 0 });
    ctx.translate(x, y);
    ctx.scale(SIZE, SIZE);
    paintSlyEyes(ctx, Number(p.name.split("_")[1]));
  },
});
/** What the poster makes of one of its pieces. */
function put(p: PieceSpec, puts: HeldLumiwick): PieceSpec {
  if (p.name.startsWith("mallow_")) return caught(p, puts);
  if (puts.flagBack && p.name.startsWith("pennant_")) return flagBack(p);
  // Only the views its face is seen in; its others are never cut.
  if (puts.sly && /^eyes_[01]_/.test(p.name)) return sly(p);
  return p;
}
export function holdLumiwick(
  design: LumiwickDesign,
  puts: HeldLumiwick,
): LumiwickDesign {
  const { expr, mouth, arms } = puts,
    { build } = design,
    { temper } = build;
  if (!temper) throw new Error("holdLumiwick: its design has no temper");
  const still = { from: arms, to: arms, share: 1 };
  return {
    ...design,
    pieces: (...asked) => design.pieces(...asked).map((p) => put(p, puts)),
    build: {
      ...build,
      temper: {
        ...temper,
        settle(P, c) {
          temper.settle(P, c);
          Object.assign(P, { expr, mouth, arms: { L: still, R: still } });
        },
      },
    },
  };
}
