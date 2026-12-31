/**
 * Pyranda from any way between the game's own front and side
 * (engine/turn-round.ts): his shapes as the game draws them there
 * (champion-redesign/plush/pyranda.ts; series-turn-round.test.ts holds the two
 * together). He has the plush head and body (round-plush.ts). His face is the
 * startled one, his mouth open: the only one he turns round with. His eyes go
 * ahead of him, up.
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import { FORMS, between, type MouthForm } from "../engine/lip-shapes";
import { foldEar } from "../engine/ear-fold";
import { drawMouthForm } from "../engine/mouth-drawing";
import { pathPoints } from "../engine/path-points";
import { clamp, mix } from "../engine/time";
import {
  goesRound,
  lineBetween,
  ovalBetween,
  type TurnedLine,
  type TurnedOval,
} from "../engine/turn-round";
import { leastDepth } from "./polyline";
import type { Look, MovedHead, RoundArt } from "./round-art";
import {
  drawInk,
  inItsHead,
  leaning,
  ovalOf,
  pathOf,
  type Pen,
} from "./round-pen";
import {
  drawBlush,
  drawPlushBody,
  drawPlushHead,
  FACE,
  PLUSH_SHAPES,
  SKULL,
  type PlushFur,
} from "./round-plush";

const INK = "#571f14",
  WHITE = "#fff8ec",
  SOCK = "#9d4022",
  DARK = "#1b1636";
const FUR: PlushFur = {
  coat: [
    [0, "#f9c6a2"],
    [0.3, "#ec8f64"],
    [0.66, "#e56b33"],
    [1, "#b84d27"],
  ],
  ...{ deep: "#b84d27", belly: "#fcd3b0", ink: INK },
};

export const PYRANDAS_SHAPES = {
  ...PLUSH_SHAPES,
  /** His cheek, white. (One line more is told as a curve.) */
  nearCheek: {
    front:
      "M131 89Q143 86 155 100Q149 114 143 128Q125 128 121 115Q133 108 131 89Z",
    side: "M91 89Q105 87 112 101Q106 122 84 124Q74 121 82 114Q93 106 91 89Z",
    round: SKULL,
  },
  farCheek: {
    front: "M69 89Q57 86 45 100L57 128Q75 128 79 115Q67 108 69 89Z",
    round: SKULL,
  },
  nearTear: {
    front: "M117 106Q120 114 116 121",
    side: "M77 106Q81 113 78 121",
    round: SKULL,
  },
  farTear: { front: "M83 106Q80 114 84 121", round: SKULL },
  nose: {
    front:
      "M96 102.4Q100 100.4 104 102.4Q103.6 105.8 100 106.8Q96.4 105.8 96 102.4Z",
    side: "M51.4 101.4Q55.4 99.4 59.4 101.4Q59 104.8 55.4 105.8Q51.8 104.8 51.4 101.4Z",
    round: FACE,
  },
  nearBrow: {
    front: "M127.11 73.28Q120.02 68.68 112.93 72.88",
    side: "M84.11 74.97Q77.02 72.26 69.93 74.83",
    round: SKULL,
  },
  farBrow: { front: "M72.89 73.28Q79.98 68.68 87.07 72.88", round: SKULL },
  strap: {
    front: "M90 112Q98 133 130 146",
    side: "M76 122Q102 136 130 144",
  },
} as const satisfies Record<string, TurnedLine>;
/** The nearer ear and what is inside it, from the front. From the side both are
 *  this one, and so is the far one from the front, mirrored. */
export const PYRANDAS_EAR = {
  edge: "M118 68Q123 38 143 29Q153 24.6 155 45Q154 66 138 80L124 88L112 84Z",
  inside: "M127 66Q131 46 143 39Q147.6 36.6 148 49Q146 62 135 73Z",
} as const;
const OVALS = {
  muzzle: {
    ...{ front: [100, 109, 18, 11], side: [60, 109, 14, 11] },
    round: FACE,
  },
  glint: {
    ...{ front: [99, 103, 1.3, 0.7], side: [54.4, 102, 1.3, 0.7] },
    round: FACE,
  },
  nearSpot: {
    ...{ front: [120, 74, 9, 5.2], side: [80, 74, 9, 5.2] },
    round: SKULL,
  },
  farSpot: { front: [80, 74, 9, 5.2], round: SKULL },
  nearBlush: {
    ...{ front: [131, 108, 9, 6], side: [98, 108, 9, 6] },
    round: SKULL,
  },
  farBlush: { front: [69, 108, 9, 6], round: SKULL },
  nearEye: {
    ...{ front: [121, 94, 12.22, 13.42], side: [78, 94, 12.22, 13.42] },
    round: SKULL,
  },
  farEye: { front: [79, 94, 12.22, 13.42], round: SKULL },
} as const satisfies Record<string, TurnedOval>;

const turned = (x: number, y: number, by: number) =>
  new DOMMatrix().translate(x, y).rotate(by);
/** An ear's root on the skull, and how it leans there, in degrees. */
const EAR_ROOT = { x: 128, y: 74, leans: 25 } as const;
/** Where each stands: the near one goes on round, the far one comes round after
 *  it and turns its hollow the other way. */
const EARS = {
  near: { front: { x: 128, leans: 25, wide: 1 }, side: 112 },
  far: { front: { x: 72, leans: -25, wide: -1 }, side: 83 },
} as const;
/** Edge on, an ear is a cup still: never narrower than this. */
const EAR_THIN = 0.74;
function drawEar(
  c: Pen,
  { k, mirrored }: Look,
  which: keyof typeof EARS,
  { ears }: MovedHead,
) {
  const { front, side } = EARS[which],
    wide = mix(front.wide, 1, k),
    tilts = mirrored ? -ears : ears,
    // (From the front they turn as they are; from the side they fold.)
    folds = tilts * k,
    leans =
      mix(front.leans, EAR_ROOT.leans, k) + ((tilts - folds) * 180) / Math.PI,
    at = turned(mix(front.x, side, k), EAR_ROOT.y, leans)
      .scale((wide < 0 ? -1 : 1) * Math.max(EAR_THIN, Math.abs(wide)), 1)
      .rotate(-EAR_ROOT.leans)
      .translate(-EAR_ROOT.x, -EAR_ROOT.y);
  const stands = pathPoints(PYRANDAS_EAR.edge);
  const laid = (line: string) => {
    const path = new Path2D(),
      folded = new Path2D();
    for (const { x, y } of foldEar(pathPoints(line), stands, folds))
      folded.lineTo(x, y);
    folded.closePath();
    path.addPath(folded, at);
    return path;
  };
  const edge = laid(PYRANDAS_EAR.edge),
    inside = laid(PYRANDAS_EAR.inside);
  c.fillStyle = WHITE;
  c.fill(edge);
  c.fillStyle = SOCK;
  c.fill(inside);
  c.globalAlpha = 0.25;
  c.fillStyle = "#ff7f6e";
  c.fill(inside);
  c.globalAlpha = 1;
  drawInk(c, edge, INK);
}

/** His far eye is so narrow, against all of it, when it goes behind his snout:
 *  any narrower and it would lie over his nose. All that is round it goes with
 *  it. */
const FAR_GOES = 0.45;
function sidesSeen(k: number): readonly ("far" | "near")[] {
  const { front } = OVALS.farEye,
    left = ovalBetween(OVALS.farEye, k).rx / front[2];
  return left > FAR_GOES ? ["far", "near"] : ["near"];
}
/** The ticks on his crown, gone from the side. */
const TICKS = [
  "M92 59Q92.8 62.4 92 65",
  "M100 57.6L100 64.6",
  "M108 59Q107.2 62.4 108 65",
];
function drawMarks(c: Pen, look: Look) {
  const { k } = look;
  const sides = sidesSeen(k);
  c.fillStyle = WHITE;
  for (const side of sides) {
    const { x, y, rx, ry } = ovalBetween(OVALS[`${side}Spot`], k),
      tilt = side === "far" ? -14 : mix(14, 10, k),
      path = new Path2D();
    path.ellipse(x, y, rx, ry, (tilt * Math.PI) / 180, 0, 7);
    c.fill(path);
  }
  c.globalAlpha = 0.5;
  for (const side of sides)
    drawInk(c, pathOf(PYRANDAS_SHAPES[`${side}Tear`], k), SOCK, 6);
  c.globalAlpha = 1;
  for (const side of sides) c.fill(pathOf(PYRANDAS_SHAPES[`${side}Cheek`], k));
  c.fill(ovalOf(OVALS.muzzle, k).path);
  c.globalAlpha = 0.36 * (1 - k);
  for (const front of TICKS)
    drawInk(c, pathOf({ front, round: SKULL }, k), FUR.deep, 1.44);
  c.globalAlpha = 1;
  drawBlush(c, k, [OVALS.farBlush, OVALS.nearBlush], "#ff7f6e");
}
/** How far what is in an eye goes ahead and up, of half its width and height:
 *  the game's own look up and to a side (art/story-faces.ts). */
const LOOKS = { ahead: 0.26, up: 0.24 } as const;
function drawEye(c: Pen, look: Look, eye: TurnedOval) {
  const { k } = look,
    [, , w, h] = eye.front,
    { x, y, rx } = ovalBetween(eye, k),
    wide = rx / w;
  // (In its own units, thinner toward the edge; the light stays on the
  // viewer's left.)
  const oval = (
    at: readonly [x: number, y: number, rx: number, ry: number],
    fill: string,
    ink = true,
  ) => {
    const path = new Path2D(),
      [ox, oy, rx, ry] = at;
    path.ellipse(x + ox * w * wide, y + oy * h, rx * w * wide, ry * h, 0, 0, 7);
    c.fillStyle = fill;
    c.fill(path);
    if (ink) drawInk(c, path, INK);
    return path;
  };
  const ahead = -LOOKS.ahead * k,
    up = -LOOKS.up,
    lit = (at: number) => ahead + leaning(look, at, at);
  c.save();
  c.clip(oval([0, 0, 1, 1], DARK));
  oval([ahead, 0.2 + up, 0.66, 0.48], "#ffb84d");
  c.globalAlpha = 0.85;
  oval([ahead, 0.39 + up, 0.5, 0.25], "#ffd89d", false);
  c.globalAlpha = 1;
  oval([ahead, 0.14 + up, 0.38, 0.36], DARK);
  oval([lit(-0.28), -0.38 + up, 0.4, 0.34], "#ffffff");
  oval([lit(0.4), 0.36 + up, 0.085, 0.078], "#ffffff", false);
  c.restore();
  const edge = new Path2D();
  edge.ellipse(x, y, w * wide, h, 0, 0, 7);
  drawInk(c, edge, INK);
}
/** His jaw down, from the front and from the side: `engine/speaking-heads.ts`
 *  has it so there, a bit narrower from the side. */
const AGAPE = {
  front: { ...FORMS.wide, wide: 0.74, open: 12.6, teeth: 0 },
  side: { ...FORMS.wide, wide: FORMS.wide.wide * 0.86 },
} as const satisfies Record<string, MouthForm>;
const MOUTH = { front: 100.4, side: 70.4, y: 110.6 } as const;
/** From the side the jaw goes down with that mouth, its chin with it. */
const JAW_DOWN: TurnedLine = {
  front: PLUSH_SHAPES.head.front,
  side: PLUSH_SHAPES.head.side.replace(
    "Q78 123 66 118Q54 115 52 107",
    "Q79 124.5 66 121.5Q54.5 117.5 52 107",
  ),
};
/** The bead of worry on his left temple. One who looks to the viewer's right
 *  has it on his far side, past the edge of his head. */
const BEAD = "M0 -9Q7 0 5.6 4Q0 10 -5.6 4Q-7 0 0 -9Z",
  GLEAM = "M-2.4 1Q-2.8 3.6 -1 5";
const BEAD_AT = { front: [135, 76], side: [119, 78] } as const;
/** The pen's width round it. */
const BEAD_INK = 1.28;
/** It comes in and goes out as it lies so deep in his fur, in art units: not at
 *  all where any of it would be past the edge of his head. */
const BEAD_COMES = { from: 0.5, whole: 6 } as const;
function drawBead(c: Pen, { k, mirrored }: Look) {
  if (mirrored) return;
  const { front, side } = BEAD_AT,
    x = goesRound(front[0], side[0], SKULL, k),
    y = mix(front[1], side[1], k);
  const deep = leastDepth(
      pathPoints(BEAD).map((at) => ({ x: x + at.x, y: y + at.y })),
      pathPoints(lineBetween(JAW_DOWN, k)),
    ),
    inside = deep - (BEAD_INK + CHAMPION_OUTLINE) / 2,
    { from, whole } = BEAD_COMES,
    seen = clamp((inside - from) / (whole - from));
  if (!seen) return;
  const bead = new Path2D(BEAD);
  c.translate(x, y);
  c.globalAlpha = seen;
  c.fillStyle = "#c4ecff";
  c.fill(bead);
  drawInk(c, bead, INK, BEAD_INK);
  c.globalAlpha = 0.9 * seen;
  drawInk(c, new Path2D(GLEAM), "#ffffff", 1.36);
  c.globalAlpha = 1;
  c.translate(-x, -y);
}
function drawFace(c: Pen, look: Look) {
  const { k } = look;
  c.save();
  c.translate(goesRound(MOUTH.front, MOUTH.side, FACE, k), MOUTH.y);
  drawMouthForm(c, between(AGAPE.front, AGAPE.side, k), {
    ...{ id: "pyranda", half: 7, ink: INK },
  });
  c.restore();
  drawBead(c, look);
  c.save();
  c.clip(pathOf(PYRANDAS_SHAPES.head, k));
  const sides = sidesSeen(k);
  for (const side of sides) drawEye(c, look, OVALS[`${side}Eye`]);
  c.translate(0, 1);
  for (const side of sides)
    drawInk(c, pathOf(PYRANDAS_SHAPES[`${side}Brow`], k), INK, 3.4);
  c.restore();
  // (Nearer than either eye.)
  c.fillStyle = INK;
  c.fill(pathOf(PYRANDAS_SHAPES.nose, k));
  c.globalAlpha = 0.7;
  c.fillStyle = "#ffffff";
  c.fill(ovalOf(OVALS.glint, k).path);
  c.globalAlpha = 1;
}
function drawHead(c: Pen, look: Look, moved: MovedHead) {
  inItsHead(c, look, () => {
    drawEar(c, look, "far", moved);
    drawEar(c, look, "near", moved);
  });
  drawPlushHead(c, look, FUR, {
    outline: JAW_DOWN,
    drawMarks: () => drawMarks(c, look),
    drawFace: () => drawFace(c, look),
  });
}
const drawBody = (c: Pen, look: Look) =>
  drawPlushBody(c, look, FUR, () => {
    const strap = pathOf(PYRANDAS_SHAPES.strap, look.k);
    drawInk(c, strap, INK, 6.44);
    drawInk(c, strap, "#8f5a34", 4.2);
  });

export const ROUND_PYRANDA: RoundArt = {
  ...{ drawHead, drawBody },
  headsJoint: { x: 100, y: 96.94 },
};
