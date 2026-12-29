// Every piece of the balloon that toasts marshmallows.
import { lumiwickPieces as todaysPieces } from "../../boss-lumiwick-paint";
import type { PieceSpec } from "../kit/atlas";
import type { Ctx } from "../kit/brush";
import { shadePiece, softOval } from "../kit/shade";
import { paintBowl, paintChain, paintCoals, paintSlackChain } from "./brazier";
import { FLUTTERS, paintCap, paintPennant } from "./cap";
import { paintHeart } from "./charm";
import { paintCloth, paintHoop } from "./cloth";
import { EXPR_NAMES, paintEyes } from "./eyes";
import {
  BEATS,
  LEAP_BEATS,
  paintAblaze,
  paintFlames,
  paintLeap,
} from "./flames";
import { paintGilt } from "./gilt";
import { paintHeap, paintTouches } from "./heap";
import { drawingName } from "./holding";
import { ROASTS, TURNS, paintMallow } from "./mallow";
import { MOUTH_NAMES, paintMouth } from "./mouth";
import { FIRE_LINE, LINE } from "./palette";
import {
  HOLDS,
  TRAILS,
  WAYS,
  heldBetween,
  paintEyelet,
  paintHeld,
  paintTrail,
  trailBetween,
  type HoldName,
  type TrailName,
} from "./ribbons";
import { BURNT_CHAPTERS, paintBurns } from "./scorch";
import { FILLS, SIZE, VIEWS, fromBehind, seated } from "./shape";
import { paintEmber, paintSmoke } from "./smoke";
import { paintWarmth } from "./warmth";

/** Page pixels per unit: the face sharpest, the soft less. */
const QUALITY = {
  full: 1.1,
  slack: 0.8,
  burns: 0.7,
  bowl: 1.25,
  fire: 1,
  arm: 1.1,
  face: 1.26,
  charm: 1.5,
  soft: 0.5,
};
/** Every outline, through the bosses' shared pen. */
const PEN = 2.1;
const ink = { color: LINE, width: PEN },
  fire = { color: FIRE_LINE, width: PEN };

type Box = PieceSpec["box"];
const WHOLE: Box = [-112, -150, 116, 20];
/** Painted in the units it was designed in, about the floor under it. */
const onIt = (paint: (ctx: Ctx) => void) => (ctx: Ctx) => {
  const { x, y } = seated({ x: 0, y: 0 });
  ctx.translate(x, y);
  ctx.scale(SIZE, SIZE);
  paint(ctx);
};
/** The same about its own joint. */
const loose = (paint: (ctx: Ctx) => void) => (ctx: Ctx) => {
  ctx.scale(SIZE, SIZE);
  paint(ctx);
};
/** Its halo and dizzy stars are today's own (boss-lumiwick-paint.ts). */
const TODAYS = ["halo", "star"];
const todays = (): PieceSpec[] =>
  todaysPieces()
    .filter((p) => TODAYS.includes(p.name))
    .map(({ name, box, q, paint }) => ({ name, box, q, paint, whole: true }));
const times = (n: number) => Array.from({ length: n }, (_, i) => i);

function viewPieces(v: number): PieceSpec[] {
  const paper = FILLS.flatMap((fill): PieceSpec[] => [
    {
      name: `cloth_${v}_${fill}`,
      box: WHOLE,
      q: QUALITY[fill],
      outline: ink,
      paint: onIt((c) => {
        paintCloth(c, v, fill);
        paintHoop(c, v);
      }),
    },
    ...BURNT_CHAPTERS.map((chapter): PieceSpec => ({
      name: `burns_${v}_${chapter}_${fill}`,
      box: WHOLE,
      q: QUALITY.burns,
      // See-through at its edges: cut in cells, a faint seam showed.
      whole: true,
      paint: onIt((c) => paintBurns(c, v, chapter, fill)),
    })),
    {
      name: `gilt_${v}_${fill}`,
      box: WHOLE,
      q: QUALITY.burns,
      paint: onIt((c) => paintGilt(c, v, fill)),
    },
  ]);
  if (fromBehind(v)) return paper;
  return [
    ...paper,
    ...EXPR_NAMES.map((name): PieceSpec => ({
      name: `eyes_${v}_${name}`,
      box: [-110, -134, 118, 4],
      q: QUALITY.face,
      paint: onIt((c) => paintEyes(c, v, name)),
    })),
    ...MOUTH_NAMES.map((name): PieceSpec => ({
      name: `mouth_${v}_${name}`,
      box: [-104, -70, 104, 10],
      q: QUALITY.face,
      paint: onIt((c) => paintMouth(c, v, name)),
    })),
  ];
}
const ARM_BOX: Box = [-40, -170, 196, 116],
  LEAP_BOX: Box = [-34, -64, 40, 24];
/** Every pose of an arm, and the drawings on the way between them. */
function armPieces(): PieceSpec[] {
  const between = WAYS.flatMap(({ from, to, shares }) =>
      shares.map((share) => ({ from, to, share })),
    ),
    holds = [
      // Only gone by, it is never held there.
      ...(Object.keys(HOLDS) as HoldName[])
        .filter((at) => at !== "out")
        .map((at) => ({ from: at, to: at, share: 0 })),
      ...between,
    ],
    asTrail = (at: HoldName): TrailName =>
      (at === "toast" ? "trail" : at) as TrailName,
    trails = [
      ...(Object.keys(TRAILS) as TrailName[]).map((at) => ({
        from: at,
        to: at,
        share: 0,
      })),
      ...between
        .filter(({ to }) => to !== "admire")
        .map(({ from, to, share }) => ({
          from: asTrail(from),
          to: asTrail(to),
          share,
        })),
    ];
  return [
    ...holds.map((d): PieceSpec => ({
      name: `hold_${drawingName(d)}`,
      box: ARM_BOX,
      q: QUALITY.arm,
      paint: loose((c) => paintHeld(c, heldBetween(d.from, d.to, d.share))),
    })),
    ...trails.map((d): PieceSpec => ({
      name: `trail_${drawingName(d)}`,
      box: ARM_BOX,
      q: QUALITY.arm,
      paint: loose((c) => paintTrail(c, trailBetween(d.from, d.to, d.share))),
    })),
  ];
}
const BOWL_BOX: Box = [-56, -30, 56, 52];
const sharedPieces = (): PieceSpec[] => [
  {
    name: "coals",
    box: BOWL_BOX,
    q: QUALITY.bowl,
    outline: ink,
    paint: loose(paintCoals),
  },
  {
    name: "bowl",
    box: BOWL_BOX,
    q: QUALITY.bowl,
    outline: ink,
    paint: loose(paintBowl),
  },
  {
    name: "chain",
    box: [-12, -8, 12, 50],
    q: QUALITY.charm,
    paint: loose(paintChain),
  },
  {
    name: "chain_slack",
    box: [-12, -8, 28, 40],
    q: QUALITY.charm,
    paint: loose(paintSlackChain),
  },
  ...times(BEATS).map((beat): PieceSpec => ({
    name: `fire_${beat}`,
    box: [-56, -72, 56, 26],
    q: QUALITY.fire,
    outline: fire,
    paint: loose((c) => paintFlames(c, beat)),
  })),
  ...times(LEAP_BEATS).flatMap((beat): PieceSpec[] => [
    {
      name: `leap_${beat}`,
      box: LEAP_BOX,
      q: QUALITY.fire,
      outline: fire,
      paint: loose((c) => paintLeap(c, beat)),
    },
    {
      name: `ablaze_${beat}`,
      box: LEAP_BOX,
      q: QUALITY.fire,
      outline: fire,
      paint: loose((c) => paintAblaze(c, beat)),
    },
  ]),
  ...ROASTS.flatMap((roast) =>
    times(TURNS).map((turn): PieceSpec => ({
      name: `mallow_${roast}_${turn}`,
      box: [-26, -26, 26, 26],
      q: QUALITY.face,
      outline: ink,
      paint: loose((c) => paintMallow(c, roast, turn / TURNS)),
    })),
  ),
  ...armPieces(),
  {
    name: "eyelet",
    box: [-14, -14, 14, 14],
    q: QUALITY.charm,
    paint: loose(paintEyelet),
  },
  {
    name: "cap",
    box: [-38, -28, 38, 14],
    q: QUALITY.face,
    outline: ink,
    paint: loose(paintCap),
  },
  ...times(FLUTTERS).map((beat): PieceSpec => ({
    name: `pennant_${beat}`,
    box: [-10, -42, 50, 10],
    q: QUALITY.face,
    paint: loose((c) => paintPennant(c, beat)),
  })),
  {
    name: "heart",
    box: [-24, -24, 24, 24],
    q: QUALITY.charm,
    paint: loose(paintHeart),
  },
];
export const balloonPieces = (): PieceSpec[] => [
  ...VIEWS.flatMap((_, v) => viewPieces(v)),
  ...sharedPieces(),
  {
    name: "crumple",
    box: [-190, -128, 152, 38],
    q: QUALITY.full,
    outline: ink,
    paint: loose(paintHeap),
  },
  {
    name: "touches",
    box: [-192, -20, 172, 40],
    q: 0.6,
    paint: paintTouches,
  },
  {
    name: "smoke",
    box: [-20, -44, 34, 34],
    q: QUALITY.fire,
    paint: loose(paintSmoke),
  },
  { name: "ember", box: [-9, -9, 9, 9], q: QUALITY.charm, paint: paintEmber },
  // Added light: cut in cells, a fine line crossed its paper where they met.
  {
    name: "heat",
    box: WHOLE,
    q: QUALITY.soft,
    whole: true,
    paint: onIt(paintWarmth),
  },
  shadePiece("#10192a"),
  softOval("contact", "#1a0c0c", 150, 26, 0.6, 0.62, 0.45),
  ...todays(),
];
