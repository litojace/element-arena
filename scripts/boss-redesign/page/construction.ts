// In the harness page: the balloon Lumiwick in a pose, plain and with its
// construction lines drawn on top (scripts/boss-redesign/construction.ts).
import {
  lumiwickFacing,
  lumiwickPlacements,
  lumiwickPose,
  type LumiCue,
} from "../../../apps/client/src/boss-lumiwick";
import type { PieceSpec } from "../../../apps/client/src/boss-redesign/kit/atlas";
import { LUMIWICK_BALLOON } from "../../../apps/client/src/boss-redesign/lumiwick-balloon/design";
import { useBossRedesign } from "../../../apps/client/src/boss-redesign/registry";
import { jointsOf, type Joints, type Spot } from "./balloon-joints";
import { AT_REST } from "./lumiwick-moves";
import { BOARD, DRAWN, blank, context, drawBoss } from "./posed-boss";

/** The pieces are painted this many times finer than for a fight. */
const FINER = 1.6;
/** Every picture shows the same part of the board, so poses compare. */
const SHOWN = { x: 290, y: 300, width: 960, height: 830 };
const LINES = {
  body: "#0b3bd6",
  ribbon: "#00a651",
  skewer: "#d400c8",
  chain: "#00a5c8",
};

function overlay(ctx: CanvasRenderingContext2D, joints: Joints) {
  const line = (points: Spot[], color: string) => {
      for (const [style, width] of [
        ["#ffffff", 9],
        [color, 4.5],
      ] as const) {
        ctx.beginPath();
        points.forEach(({ x, y }) => ctx.lineTo(x * DRAWN, y * DRAWN));
        ctx.strokeStyle = style;
        ctx.lineWidth = width;
        ctx.stroke();
      }
    },
    joint = ({ x, y }: Spot, color: string) => {
      ctx.beginPath();
      ctx.arc(x * DRAWN, y * DRAWN, 9, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.stroke();
    };
  ctx.lineCap = ctx.lineJoin = "round";
  const { hoop, rim, foot, held, trail, skewer, chains } = joints,
    ground = [-130, 130].map((x) => ({ x, y: 0 }));
  line(ground, LINES.body);
  line(hoop, LINES.body);
  line(rim, LINES.body);
  line([hoop[1], rim[1], foot], LINES.body);
  chains.forEach((chain) => line(chain, LINES.chain));
  line(held, LINES.ribbon);
  line(trail, LINES.ribbon);
  line(skewer, LINES.skewer);
  for (const [top] of chains) joint(top, LINES.chain);
  joint(held[0], LINES.ribbon);
  joint(trail[0], LINES.ribbon);
  joint(skewer[0], LINES.skewer);
}

/** Two PNGs (base64) of it in a pose: plain, and with its lines. */
export async function paintConstruction(asked: Partial<LumiCue>) {
  useBossRedesign("emberwing", {
    ...LUMIWICK_BALLOON,
    pieces: () =>
      LUMIWICK_BALLOON.pieces().map((p): PieceSpec => ({
        ...p,
        q: p.q * FINER,
      })),
    picture: undefined,
  });
  const cue: LumiCue = { ...AT_REST, clock: 1, reduced: true, ...asked },
    { board } = await drawBoss("emberwing", cue),
    pose = lumiwickPose(cue);
  LUMIWICK_BALLOON.build.temper?.settle(pose, cue);
  const joints = jointsOf(
      lumiwickPlacements(
        pose,
        lumiwickFacing(cue.angle),
        undefined,
        LUMIWICK_BALLOON.build,
      ).placements,
    ),
    shown = (lines: boolean) => {
      const canvas = blank(SHOWN.width, SHOWN.height),
        ctx = context(canvas);
      ctx.translate(-SHOWN.x, -SHOWN.y);
      ctx.drawImage(board, 0, 0);
      ctx.translate(BOARD.width / 2, BOARD.floor);
      if (lines && joints) overlay(ctx, joints);
      return canvas.toDataURL("image/png").split(",")[1];
    };
  return [shown(false), shown(true)];
}
