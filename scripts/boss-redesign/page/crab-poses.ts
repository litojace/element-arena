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
import { castlePieces } from "../../../apps/client/src/boss-redesign/tidelotl-castle/pieces";
import {
  BROW,
  CRAB,
  FACED,
  KEEP_AT,
  LEGS,
  LEG_NAMES,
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
  crumb: { clock: 1.4, lavish: true },
  pat: { clock: 0.36 * 8 },
  pleased: { clock: 0.68 * 8 },
  shaking: { phase: 3, clock: 0.5, lavish: true },
  strike: { castKind: "wave", castAge: 0.26, lavish: true },
  whirl: { castKind: "undertow", castAge: 1 },
  sweep: { castKind: "slam", castAge: 0.3 },
  falling: { phase: 2, roarAge: 0.3 },
  toppling: { phase: 3, roarAge: 0.3 },
  sinking: { underAge: 0.65, dive: 0.6 },
  bubble: { underAge: 0.22 },
  surfaced: { upAge: 0.4 },
  popping: { upAge: 0.68, lavish: true },
  aground: { stranded: true, upAge: 0.4 },
  cracking: { stranded: true, upAge: 0.85, lavish: true },
  "stranded furious": { stranded: true, phase: 3 },
  roar: { phase: 3, roarAge: 1 },
  licked: { phase: 2, roarAge: 0.35, lavish: true },
};
const W = 370,
  H = 290,
  MIDDLE = { x: 185, y: 232 };
type Ctx = CanvasRenderingContext2D;

export function drawCrab(
  asked: string,
  facing: number,
  bones: boolean,
  zoom: number,
) {
  const [name, form] = asked.split("+");
  if (!POSES[name]) throw Error(`no pose "${name}": ${Object.keys(POSES)}`);
  const look = form === "ascendant" ? "ascendant" : "raid",
    cue = { ...CALM, ...POSES[name], gilded: form === "gilded" },
    pose = tidelotlPose(cue);
  CASTLE_BUILD.temper.settle(pose, cue);
  const { placements } = tidelotlPlacements(
      pose,
      facing,
      cue.phase,
      !cue.stranded,
      false,
      look,
      CASTLE_BUILD,
    ),
    needed = new Set(placements.map((p) => p.piece)),
    { canvas, frames, splits } = paintAtlas(
      castlePieces(look)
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
      legs = LEG_NAMES.map((name) => {
        const { hip, bends } = LEGS[name];
        return bends.map(([x, y, z]) => onSide(add(hip, vec(x, y, z)), side));
      });
    ring(onSide(TOWER_AT, side), 34, 34, "#5a3410");
    path([shoulder, elbow, wrist], own, 3);
    for (const leg of legs) path(leg, own, 2.2);
    for (const p of [shoulder, elbow, wrist, ...legs.flat()]) joint(p, own);
    path([vec(0, CRAB.at.y, CRAB.at.z), shoulder], "#8c1630", 1.4);
    joint(add(BROW, onSide(vec(33, 27, 10), side)), "#0f7c94");
  }
}
