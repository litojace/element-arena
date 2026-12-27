// Every piece of the lantern that thinks its fire is a hairdo.
import { lumiwickPieces as todaysPieces } from "../../boss-lumiwick-paint";
import type { PieceSpec } from "../kit/atlas";
import type { Ctx } from "../kit/brush";
import { shadePiece } from "../kit/shade";
import type { Pt } from "../kit/view";
import { HALVES, RUN_NAMES, paintArm, seamOf } from "./arms";
import { paintHeart, paintTassel } from "./charm";
import { paintCrumple } from "./crumple";
import { EXPR_NAMES, paintEyes } from "./eyes";
import { paintGilt } from "./gilt";
import {
  BEATS,
  LOOSE_BEATS,
  looseLocks,
  paintHair,
  paintLastHair,
  paintLoose,
} from "./hair";
import { MOUTH_NAMES, paintMouth } from "./mouth";
import { FIRE_LINE, LINE } from "./palette";
import {
  BURNT_CHAPTERS,
  LIGHTS,
  paintBurns,
  paintHoop,
  paintInside,
  paintPaper,
} from "./paper";
import { RIM, SIZE, VIEWS, fromBehind, seated } from "./shape";
import { paintEmber, paintSmoke } from "./smoke";
import { paintWarmth } from "./warmth";

/** Page pixels per unit: the face sharpest, the soft less. */
const QUALITY = {
  paper: 1.15,
  out: 0.66,
  burns: 0.85,
  hair: 0.86,
  loose: 0.9,
  arm: 1.15,
  face: 1.42,
  charm: 1.5,
  soft: 0.5,
};
/** Every outline, through the bosses' shared pen. */
const PEN = 2.1;
const ink = { color: LINE, width: PEN },
  fire = { color: FIRE_LINE, width: PEN };

const WHOLE: PieceSpec["box"] = [-118, -150, 118, 82];
type Box = PieceSpec["box"];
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
const small = ({ x, y, r, core }: Pt & { r: number; core: number }) => ({
  x: x * SIZE,
  y: y * SIZE,
  r: r * SIZE,
  core,
});
/** Its hair, about the middle of the hole it stands in. */
const onRim = (paint: (ctx: Ctx) => void) => (ctx: Ctx) => {
  ctx.scale(SIZE, SIZE);
  ctx.translate(0, RIM);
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
  const out: PieceSpec[] = [
    ...LIGHTS.map((light): PieceSpec => ({
      name: `paper_${v}_${light}`,
      box: WHOLE,
      q: light === "lit" ? QUALITY.paper : QUALITY.out,
      outline: ink,
      paint: onIt((c) => {
        paintPaper(c, v, light);
        paintHoop(c, v, light);
      }),
    })),
    ...BURNT_CHAPTERS.map((chapter): PieceSpec => ({
      name: `burns_${v}_${chapter}`,
      box: WHOLE,
      q: QUALITY.burns,
      paint: onIt((c) => paintBurns(c, v, chapter)),
    })),
    {
      name: `gilt_${v}`,
      box: WHOLE,
      q: QUALITY.burns,
      paint: onIt((c) => paintGilt(c, v)),
    },
    {
      name: `inside_${v}`,
      box: WHOLE,
      q: QUALITY.out,
      outline: ink,
      paint: onIt((c) => paintInside(c, v)),
    },
    ...times(BEATS).map((beat): PieceSpec => ({
      name: `hair_${v}_${beat}`,
      box: [-140, -130, 140, 60],
      q: QUALITY.hair,
      outline: fire,
      paint: onRim((c) => paintHair(c, v, beat)),
    })),
  ];
  if (fromBehind(v)) return out;
  return [
    ...out,
    ...EXPR_NAMES.map((name): PieceSpec => ({
      name: `eyes_${v}_${name}`,
      box: [-96, -56, 96, 56],
      q: QUALITY.face,
      paint: onIt((c) => paintEyes(c, v, name)),
    })),
    ...MOUTH_NAMES.map((name): PieceSpec => ({
      name: `mouth_${v}_${name}`,
      box: [-96, -10, 96, 70],
      q: QUALITY.face,
      paint: onIt((c) => paintMouth(c, v, name)),
    })),
  ];
}
const LOOSE_BOX: Box = [-46, -84, 60, 40],
  ARM_BOX: Box = [-150, -170, 150, 120];
const sharedPieces = (): PieceSpec[] => [
  ...looseLocks.flatMap((which) =>
    times(LOOSE_BEATS).map((beat): PieceSpec => ({
      name: `loose_${which}_${beat}`,
      box: LOOSE_BOX,
      q: QUALITY.loose,
      outline: fire,
      paint: loose((c) => paintLoose(c, which, beat)),
    })),
  ),
  ...times(LOOSE_BEATS).map((beat): PieceSpec => ({
    name: `last_${beat}`,
    box: LOOSE_BOX,
    q: QUALITY.charm,
    outline: { ...fire, width: 1.6 },
    paint: loose((c) => paintLastHair(c, beat)),
  })),
  ...RUN_NAMES.flatMap((run) =>
    HALVES.map((half): PieceSpec => {
      const seam = seamOf(run, half);
      return {
        name: `arm_${run}_${half}`,
        box: ARM_BOX,
        q: QUALITY.arm,
        fades: seam && [small(seam)],
        paint: loose((c) => paintArm(c, run, half)),
      };
    }),
  ),
  {
    name: "heart",
    box: [-24, -24, 24, 24],
    q: QUALITY.charm,
    paint: loose(paintHeart),
  },
  {
    name: "tassel",
    box: [-20, -8, 20, 34],
    q: QUALITY.charm,
    paint: loose(paintTassel),
  },
];
export const hairdoPieces = (): PieceSpec[] => [
  ...VIEWS.flatMap((_, v) => viewPieces(v)),
  ...sharedPieces(),
  {
    name: "crumple",
    box: [-100, -84, 136, 34],
    q: QUALITY.paper,
    outline: ink,
    paint: loose(paintCrumple),
  },
  {
    name: "smoke",
    box: [-20, -44, 34, 34],
    q: QUALITY.loose,
    paint: loose(paintSmoke),
  },
  {
    name: "ember",
    box: [-9, -9, 9, 9],
    q: QUALITY.charm,
    paint: paintEmber,
  },
  {
    name: "heat",
    box: WHOLE,
    q: QUALITY.soft,
    paint: onIt(paintWarmth),
  },
  shadePiece("#10192a"),
  ...todays(),
];
