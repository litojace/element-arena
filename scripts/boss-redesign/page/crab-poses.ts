// In the harness page: one pose of the crab king, its construction over it if
// asked: ground, body, castle and every joint, from the measures it is built by.
import {
  tidelotlPlacements,
  tidelotlPose,
  type LotlCue,
  type LotlPose,
} from "../../../apps/client/src/boss-tidelotl";
import { paintAtlas } from "../../../apps/client/src/boss-redesign/kit/atlas";
import {
  add,
  vec,
  type Vec,
} from "../../../apps/client/src/boss-redesign/kit/view";
import {
  CASTLE_BUILD,
  FLOOR,
  bonesOf,
} from "../../../apps/client/src/boss-redesign/tidelotl-castle/build";
import {
  FOOT,
  KNEE,
} from "../../../apps/client/src/boss-redesign/tidelotl-castle/crab";
import { castlePieces } from "../../../apps/client/src/boss-redesign/tidelotl-castle/pieces";
import {
  BROW,
  CRAB,
  FACED,
  HIP,
  KEEP_AT,
  SIDES,
  TOWER_AT,
  UNIT,
  onSide,
} from "../../../apps/client/src/boss-redesign/tidelotl-castle/shape";

const CALM: LotlCue = {
  clock: 0.6,
  phase: 1,
  reduced: false,
  windup: 0,
  castAge: 99,
  stranded: false,
  stagger: false,
  hurt: 0,
  dead: false,
  rise: 1,
  deathSink: 0,
  roarAge: 99,
  lavish: false,
};
const POSES: Record<string, Partial<LotlCue>> = {
  calm: {},
  angry: { phase: 2 },
  furious: { phase: 3 },
  stranded: { stranded: true },
  beaten: { dead: true },
  wave: { windKind: "wave", windup: 1 },
  bubbles: { windKind: "bubbles", windup: 1 },
};
const W = 370,
  H = 290,
  MIDDLE = { x: 185, y: 232 };
type Ctx = CanvasRenderingContext2D;

export function drawCrab(
  name: string,
  facing: number,
  bones: boolean,
  zoom: number,
) {
  if (!POSES[name]) throw Error(`no pose "${name}": ${Object.keys(POSES)}`);
  const cue = { ...CALM, ...POSES[name] },
    pose = tidelotlPose(cue);
  CASTLE_BUILD.temper.settle(pose, cue);
  const { placements } = tidelotlPlacements(
      pose,
      facing,
      cue.phase,
      !cue.stranded,
      false,
      "raid",
      CASTLE_BUILD,
    ),
    needed = new Set(placements.map((p) => p.piece)),
    { canvas, frames, splits } = paintAtlas(
      castlePieces("raid")
        .filter((p) => needed.has(p.name))
        .map((p) => ({ ...p, q: p.q * Math.max(1, zoom * 0.62) })),
    ),
    sheet = document.createElement("canvas");
  sheet.width = W * zoom;
  sheet.height = H * zoom;
  const ctx = sheet.getContext("2d")!;
  ctx.fillStyle = "#a9bacb";
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  const stand = () =>
    ctx.setTransform(zoom, 0, 0, zoom, MIDDLE.x * zoom, MIDDLE.y * zoom);
  for (const p of placements) {
    stand();
    ctx.globalAlpha = p.alpha * (bones ? 0.42 : 1);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(p.sx, p.sy);
    for (const cell of new Set([p.piece, ...(splits[p.piece] ?? [])])) {
      const { x, y, w, h, q, ox, oy } = frames[cell];
      ctx.drawImage(canvas, x, y, w, h, -ox, -oy, w / q, h / q);
    }
  }
  ctx.globalAlpha = 1;
  stand();
  if (bones) construct(ctx, pose, cue.phase, facing);
  return sheet.toDataURL();
}
const at = (p: Vec, facing: number) => {
  const { x, y } = FACED[facing].at(p);
  return { x: x * UNIT, y: y * UNIT + FLOOR };
};
function construct(ctx: Ctx, pose: LotlPose, phase: number, facing: number) {
  const path = (points: Vec[], color: string, width = 2) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (const p of points) {
        const { x, y } = at(p, facing);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    },
    joint = (p: Vec, color: string) => {
      const { x, y } = at(p, facing);
      ctx.fillStyle = color;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, 3.4, 0, 7);
      ctx.fill();
      ctx.stroke();
    },
    /** A level ring round an upright line. */
    ring = (o: Vec, rx: number, rz: number, color: string) =>
      path(
        Array.from({ length: 41 }, (_, i) => {
          const a = (i / 40) * Math.PI * 2;
          return add(o, vec(Math.cos(a) * rx, 0, Math.sin(a) * rz));
        }),
        color,
        1.4,
      );
  // The floor, the body and what it carries, about one upright line.
  ring(vec(0, 0, 0), 130, 90, "#0b3f4e");
  path([vec(-140, 0, 0), vec(140, 0, 0)], "#0b3f4e", 1.2);
  path([vec(0, 0, -20), vec(0, 256, -20)], "#5a3410", 1.6);
  ring(vec(0, 34, -22), 106, 64, "#5a3410");
  ring(KEEP_AT, 58, 58, "#5a3410");
  ring(CRAB.at, CRAB.size.x, CRAB.size.z, "#8c1630");
  const arms = bonesOf(pose, phase);
  for (const side of SIDES) {
    const { shoulder, elbow, wrist } = arms[side],
      own = side === "R" ? "#e0126a" : "#1450d8",
      hip = onSide(HIP, side);
    ring(onSide(TOWER_AT, side), 34, 34, "#5a3410");
    path([shoulder, elbow, wrist], own, 3);
    const leg = [
      hip,
      add(hip, onSide(KNEE, side)),
      add(hip, onSide(FOOT, side)),
    ];
    path(leg, own, 2.2);
    for (const p of [shoulder, elbow, wrist, ...leg]) joint(p, own);
    path([vec(0, CRAB.at.y, CRAB.at.z), shoulder], "#8c1630", 1.4);
    joint(add(BROW, onSide(vec(31, 26, 10), side)), "#0f7c94");
  }
}
