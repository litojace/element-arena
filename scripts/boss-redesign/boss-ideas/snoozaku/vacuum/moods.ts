// E: Snoozaku is a baku, who eats dreams: half baku, half old vacuum cleaner.
// It steers its own nose like someone doing the floors, and its clear belly
// shows what it has had. Five pictures of the one body.
import {
  wash,
  type Ctx,
} from "../../../../../apps/client/src/boss-redesign/kit/brush";
import {
  DEG,
  vec,
  viewAt,
  type Vec,
} from "../../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../../floor";
import { paintScene, type Part } from "../../scene";
import { paintDream, type BagLook, type Dream } from "./dreams";
import { head, mitt, paintFace, type Face, type Tail } from "./head";
import { hose, type Hose } from "./hose";
import { bag, burst, LAMP_AT, machine, type Lamp } from "./machine";
import { posed } from "../../shapes";
import { placed } from "./placed";

const SHADE = "#241a4a";
const FRONT = viewAt(0, 0);
const at = (x: number, y: number, z: number, r: number) => ({ x, y, z, r });

interface Mood {
  yaw?: number;
  lamp: Lamp;
  /** The bag, against its size at rest. */
  full: number;
  inside: BagLook;
  hose: Hose;
  tail: Tail;
  face: Face;
  arms: Part[];
}
const CALM: BagLook = {
  glow: ["#8d86ff", "#4a3fc0", "#221a70"],
  dreams: [
    { what: "sheep", x: -0.52, y: -0.2, size: 0.42 },
    { what: "fish", x: 0.3, y: -0.34, size: 0.34, turn: -0.15 },
    { what: "boat", x: 0.06, y: 0.46, size: 0.4, turn: 0.08 },
  ],
};
const MOODS = {
  calm: {
    lamp: "off",
    full: 1,
    inside: CALM,
    hose: {
      path: [
        at(0, 168, 56, 21),
        at(10, 150, 90, 20),
        at(48, 126, 104, 18.5),
        at(96, 96, 104, 17.5),
        at(124, 66, 100, 17),
        at(128, 42, 98, 16.5),
      ],
    },
    tail: "down",
    face: { eyes: { lid: 0.7, tilt: -0.22, drop: 0.24 }, mouth: "smile" },
    arms: [
      mitt("armR", vec(94, 116, 14), vec(110, 108, 52), vec(88, 115, 104)),
      mitt("armL", vec(-94, 116, 14), vec(-108, 96, 34), vec(-84, 74, 74)),
    ],
  },
  angry: {
    lamp: "warm",
    full: 1.18,
    inside: {
      glow: ["#c99cff", "#7a3fd8", "#36187c"],
      whirl: "rgba(255,240,200,0.55)",
      dreams: [
        { what: "sheep", x: -0.6, y: 0.1, size: 0.4, turn: -0.9 },
        { what: "fish", x: 0.02, y: -0.52, size: 0.36, turn: 0.5 },
        { what: "boat", x: 0.28, y: 0.44, size: 0.38, turn: 0.7 },
      ],
    },
    hose: {
      path: [
        at(0, 168, 56, 21),
        at(12, 154, 92, 20),
        at(58, 140, 108, 18.5),
        at(108, 146, 106, 17.5),
        at(142, 132, 104, 17),
        at(150, 104, 104, 16.5),
      ],
      roll: 0.12,
    },
    tail: "down",
    face: {
      eyes: { lid: 0.3, tilt: 0.42, pupil: 0.8 },
      brow: 9,
      mouth: "grit",
    },
    arms: [
      mitt("armR", vec(94, 116, 14), vec(114, 98, 30), vec(114, 72, 48)),
      mitt("armL", vec(-94, 116, 14), vec(-114, 98, 30), vec(-114, 72, 48)),
    ],
  },
  furious: {
    lamp: "hot",
    full: 1.42,
    inside: {
      glow: ["#ffd98a", "#ff6a5c", "#a81858"],
      whirl: "rgba(255,250,214,0.7)",
      dreams: [
        { what: "sheep", x: -0.62, y: -0.06, size: 0.42, turn: -1.9 },
        { what: "fish", x: -0.2, y: 0.62, size: 0.38, turn: 0.35 },
        { what: "boat", x: 0.44, y: 0.22, size: 0.42, turn: 0.75 },
      ],
    },
    hose: {
      path: [
        at(0, 168, 56, 21),
        at(16, 158, 94, 20),
        at(72, 144, 106, 18.5),
        at(134, 160, 92, 17.5),
        at(148, 210, 78, 17),
        at(118, 240, 72, 17),
        at(122, 268, 70, 16.5),
      ],
      roll: Math.PI - 0.35,
    },
    tail: "flung",
    face: {
      eyes: { lid: 0.12, tilt: 0.5, lit: true },
      blaze: true,
      brow: 13,
    },
    arms: [
      mitt("armR", vec(94, 116, 14), vec(120, 108, 24), vec(134, 84, 40)),
      mitt("armL", vec(-86, 106, 34), vec(-126, 124, 34), vec(-152, 154, 34)),
    ],
  },
  side: {
    yaw: 74 * DEG,
    lamp: "off",
    full: 1,
    inside: {
      ...CALM,
      dreams: [
        { what: "sheep", x: 0.42, y: -0.3, size: 0.38 },
        { what: "boat", x: 0.42, y: 0.42, size: 0.36 },
      ],
    },
    hose: {
      path: [
        at(0, 168, 56, 21),
        at(0, 164, 96, 20),
        at(0, 144, 134, 18.5),
        at(0, 104, 154, 17.5),
        at(0, 68, 158, 17),
        at(0, 42, 158, 16.5),
      ],
    },
    tail: "down",
    face: { eyes: { lid: 0.7, tilt: -0.22, drop: 0.24 }, mouth: "smile" },
    arms: [
      mitt("armR", vec(94, 116, 14), vec(108, 96, 34), vec(96, 72, 60)),
      mitt("armL", vec(-94, 116, 14), vec(-108, 98, 24), vec(-104, 74, 40)),
    ],
  },
} satisfies Record<string, Mood>;

function paintMood(ctx: Ctx, mood: Mood) {
  const view = mood.yaw ? viewAt(mood.yaw, 2) : FRONT,
    end = view.at(mood.hose.path[mood.hose.path.length - 1]);
  floorShade(ctx, 0, 2, 146, 42, SHADE, 0.62);
  // Its nose keeps a shade of its own while it is near the floor.
  if (end.y > -150)
    floorShade(ctx, end.x, mood.yaw ? 2 : 24, 62, 18, SHADE, 0.4);
  paintScene(
    ctx,
    [
      ...machine(mood.lamp),
      bag(view, mood.full, mood.inside),
      ...head(mood.tail),
      ...mood.arms,
      ...hose(mood.hose),
    ],
    view,
  );
  paintFace(ctx, view, mood.face, mood.yaw ? [-1] : [-1, 1]);
  if (mood.lamp === "hot") {
    const l = view.at(LAMP_AT);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    wash(
      ctx,
      l.x,
      l.y,
      40,
      40,
      "rgba(255,70,50,0.45)",
      "rgba(255,60,40,0)",
      0,
      0.1,
    );
    ctx.restore();
  }
}

/** Its tin on its back and leaning to us, its chin on the floor beside it. */
const tin = posed(vec(116, 97, -44), { tip: 23 * DEG }),
  /** The tin's belly lies to the sky, its feet to the right. */
  tinOwn = (p: Vec) => {
    const q = tin.own(p.x, p.y, p.z);
    return vec(-q.z, -q.x, q.y);
  },
  HEAD = vec(-84, -122, 34),
  headOwn = (p: Vec) => vec(p.x - HEAD.x, p.y - HEAD.y, p.z - HEAD.z),
  headOn = (p: Vec) => vec(p.x + HEAD.x, p.y + HEAD.y, p.z + HEAD.z);
const FREED: Dream[] = [
  { what: "sheep", x: 60, y: -214, size: 25, turn: -0.12 },
  { what: "boat", x: 140, y: -204, size: 23, turn: 0.14 },
  { what: "fish", x: 34, y: -268, size: 20, turn: -0.3 },
  { what: "balloon", x: 104, y: -272, size: 23, turn: 0.1 },
];
function paintBeaten(ctx: Ctx) {
  ctx.save();
  // Its cap trails to the left: all of it in the picture.
  ctx.translate(16, 0);
  floorShade(ctx, 0, 2, 190, 40, SHADE, 0.62);
  paintScene(
    ctx,
    [
      ...placed(burst(), tinOwn),
      ...placed(head("down"), headOwn),
      mitt("armL", vec(4, 84, 46), vec(26, 72, 84), vec(48, 48, 100)),
      ...hose({
        path: [
          at(-84, 46, 90, 21),
          at(-78, 30, 120, 20),
          at(-52, 19, 138, 18.5),
          at(-10, 18, 142, 17.5),
          at(34, 18, 140, 17),
          at(74, 21, 128, 16.5),
        ],
        roll: 90 * DEG,
        yaw: 84 * DEG,
      }),
    ],
    FRONT,
  );
  paintFace(ctx, FRONT, { eyes: "asleep", mouth: "smile" }, [-1, 1], headOn);
  for (const d of FREED) paintDream(ctx, d);
  ctx.restore();
}
export const VACUUM = {
  vacuum: (ctx: Ctx) => paintMood(ctx, MOODS.calm),
  "vacuum-angry": (ctx: Ctx) => paintMood(ctx, MOODS.angry),
  "vacuum-furious": (ctx: Ctx) => paintMood(ctx, MOODS.furious),
  "vacuum-beaten": paintBeaten,
  "vacuum-side": (ctx: Ctx) => paintMood(ctx, MOODS.side),
};
