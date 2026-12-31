/**
 * Does the kitchen add up: who can reach what, what covers what, what fits.
 *   npx tsx scripts/series/episodes/ep2/plan/check-map.mts
 */
import { BOX as DRAWN } from "../../../props/box-size";
import {
  BAG,
  BARE_CAKE,
  BENCH,
  BODY,
  BOX,
  BOX_FIRST,
  BOX_LAST,
  BOX_LAST_STANDS,
  BOX_SLIDES,
  CAKE,
  CAKE_BOX,
  CINDRAKE_OUT,
  CINDRAKE_WORKS,
  END_EYE,
  INK_DOWN_THE_WALL,
  MOSSLOTH,
  MOSSLOTH_STEP,
  OVEN,
  SACK,
  WORK_LAMP,
  shadowOnWall,
  type Block,
  type Spot,
} from "../kitchen-map";
import { BEATS } from "./stands";

let failed = 0;
function check(what: string, holds: boolean, numbers: string) {
  if (!holds) failed++;
  console.log(`${holds ? "ok  " : "FAIL"} ${what}: ${numbers}`);
}
const n = (v: number) => v.toFixed(2);
const half = BOX.wide / 2;

/** From the box's side to the moss of one who stands with its back to it. */
const gap = (box: Spot, m: Spot) => m.x - BODY.moss - (box.x + half);
check(
  "first knock: moss against the box's side",
  Math.abs(gap(BOX_FIRST, MOSSLOTH[0])) < 0.06,
  `gap ${n(gap(BOX_FIRST, MOSSLOTH[0]))}`,
);
const alongside = MOSSLOTH[4].y - BODY.torso / 2 - (BOX_LAST.y + BOX.deep / 2);
check(
  "the end: Mossloth stands along the box's near side",
  Math.abs(MOSSLOTH[4].x - BOX_LAST.x) < half && alongside < 0.135,
  `${n(alongside)} from its body to the box`,
);
check(
  "Mossloth stands clear of the bench",
  MOSSLOTH.every(({ y }) => y - BODY.torso / 2 > BENCH.front),
  `belly at y ${n(MOSSLOTH[0].y - BODY.torso / 2)}, bench's edge ${BENCH.front}`,
);
check(
  "its steps add up",
  Math.abs(MOSSLOTH[4].x - MOSSLOTH[0].x - 4 * MOSSLOTH_STEP) < 0.001,
  `4 steps of ${MOSSLOTH_STEP} from ${MOSSLOTH[0].x} to ${MOSSLOTH[4].x}`,
);

const lane = [BENCH.lane - BOX.deep / 2, BENCH.lane + BOX.deep / 2];
const behindLane: [string, Block][] = [
  ["giant cake", CAKE],
  ["sack", SACK],
  ["cake box", CAKE_BOX],
  ["bare cake", BARE_CAKE],
];
for (const [name, it] of behindLane)
  check(
    `${name} is out of the box's lane`,
    it.y + it.deep / 2 <= lane[0] + 0.001 && it.y - it.deep / 2 >= BENCH.back,
    `front at y ${n(it.y + it.deep / 2)}, lane from ${n(lane[0])}`,
  );
check(
  "the box's lane is on the bench",
  lane[1] <= BENCH.front,
  `to y ${n(lane[1])} of ${BENCH.front}`,
);
check(
  "the box goes into the oven's mouth",
  lane[0] >= OVEN.mouth.back &&
    lane[1] <= OVEN.mouth.front &&
    BOX.tall < OVEN.mouth.tall,
  `lane ${n(lane[0])}–${n(lane[1])}, mouth ${OVEN.mouth.back}–${OVEN.mouth.front}`,
);
/** How far the foot of a box so turned reaches from its middle. (Its lid stands
 *  out over it: only the foot is on the marble.) */
const footReaches = (stands: number) => {
  const [sin, cos] = [Math.sin, Math.cos].map((of) =>
      Math.abs(of((stands * Math.PI) / 180)),
    ),
    unit = BOX.wide / (2 * (DRAWN.half + DRAWN.over)),
    [wide, deep] = [DRAWN.half * unit, (DRAWN.deep / 2) * unit];
  return { x: wide * cos + deep * sin, y: wide * sin + deep * cos };
};
const lastFoot = footReaches(BOX_LAST_STANDS);
check(
  "the box's last place: its whole foot is on the marble",
  BOX_LAST.x + lastFoot.x < BENCH.right &&
    BOX_LAST.y + lastFoot.y < BENCH.front,
  `to ${n(BOX_LAST.x + lastFoot.x)} of ${BENCH.right}, ${n(BOX_LAST.y + lastFoot.y)} of ${BENCH.front}`,
);
/** Half as wide, and as deep, as Pyranda's bag is. */
const BAG_HALF = 0.115,
  /** As the box comes down Pyranda has the bag already, and its back is before
   *  both: so much of it may still stand where the box is. */
  UNSEEN = 0.05;
check(
  "bag and box don't meet at the end",
  BAG.x + BAG_HALF <= BOX_LAST.x - half ||
    BAG.y + BAG_HALF <= BOX_LAST.y - BOX.deep / 2 + UNSEEN,
  `bag to ${n(BAG.y + BAG_HALF)} toward us, box from ${n(BOX_LAST.y - BOX.deep / 2)}`,
);

const slides = BOX_SLIDES.x - half - OVEN.face;
check(
  "the slide has room",
  slides > 2.5,
  `${n(slides)} from the box to the oven`,
);

// Cindrake on the floor past the bench's end, on its toes.
const top = BENCH.tall + BARE_CAKE.tall,
  high = BODY.shoulder + BODY.arm;
const away = BENCH.right + BODY.torso / 2 - BARE_CAKE.x,
  LEANS = 0.14;
check(
  "Cindrake can put the nut on the bare cake",
  high >= top && away <= BODY.arm + LEANS,
  `top ${n(top)}, paw up to ${n(high)}; ${n(away)} away, arm ${BODY.arm} and a lean of ${LEANS}`,
);

// From where the camera stands, does the cake cover Cindrake and its lamp?
const CAMERA_A: Spot = { x: 2.5, y: 6 };
for (const [name, it] of [
  ["Cindrake at work", CINDRAKE_WORKS],
  ["its lamp", WORK_LAMP],
] as const) {
  const k = (CAMERA_A.y - CAKE.y) / (CAMERA_A.y - it.y),
    x = CAMERA_A.x + (it.x - CAMERA_A.x) * k;
  check(
    `${name} is hidden by the cake`,
    Math.abs(x - CAKE.x) + 0.05 < CAKE.wide / 2,
    `seen ${n(x - CAKE.x)} from the cake's middle, which is ${n(CAKE.wide / 2)} to its edge`,
  );
}
const big = shadowOnWall(CINDRAKE_WORKS),
  small = shadowOnWall(CINDRAKE_OUT);
check(
  "the shadow is huge, beside the cake, and shrinks",
  big.times > 2.5 && big.x > CAKE.wide / 2 && small.times < 1.6,
  `${n(big.times)} times at x ${n(big.x)}, then ${n(small.times)}`,
);

for (const beat of BEATS) {
  const all = Object.entries(beat.who);
  for (const [i, [a, p]] of all.entries())
    for (const [b, q] of all.slice(i + 1)) {
      const apart = Math.hypot(p.x - q.x, p.y - q.y);
      if (apart < BODY.head * 0.9)
        check(
          `shot ${beat.shot}: ${a} and ${b}`,
          false,
          `${n(apart)} apart, a head is ${BODY.head} wide`,
        );
    }
}
// Paws linked side by side: between two shoulders there may be two arms.
const { voltkit, pyranda, mossloth } = BEATS[1].who;
for (const [a, b, name] of [
  [voltkit!, pyranda!, "Voltkit and Pyranda"],
  [pyranda!, mossloth!, "Pyranda and Mossloth"],
] as const) {
  const between = Math.hypot(a.x - b.x, a.y - b.y) - 0.21;
  check(
    `${name} can link paws`,
    between <= 2 * BODY.arm,
    `${n(between)} between their shoulders, two arms ${n(2 * BODY.arm)}`,
  );
}

// The end's camera: how big is the oven's glass beside the box, and does
// anything on the bench stand in front of the oven's mouth?
const GLASS = 0.5,
  LEAST_GLASS = 0.45;
const glassShare =
  GLASS /
  (END_EYE.x - OVEN.face) /
  (BOX.wide / (END_EYE.x - BOX_LAST.x - BOX.wide / 2));
check(
  "from B the oven's glass is big enough to look back",
  glassShare >= LEAST_GLASS,
  `${n(glassShare)} of the box's width, at least ${LEAST_GLASS}`,
);
for (const [name, { x, y, wide, deep }] of behindLane) {
  // Where the line from the eye to the mouth's back edge passes its near side.
  const along = (x + wide / 2 - OVEN.face) / (END_EYE.x - OVEN.face),
    line = OVEN.mouth.back + (END_EYE.y - OVEN.mouth.back) * along;
  check(
    `from B the ${name} leaves the oven's mouth in sight`,
    y + deep / 2 < line,
    `front at y ${n(y + deep / 2)}, line of sight at ${n(line)}`,
  );
}
const trails = INK_DOWN_THE_WALL.length + 1;
check(
  "as many trails of ink as there are arms",
  trails === 8,
  `${INK_DOWN_THE_WALL.length} down the wall and one to the box`,
);
if (failed) process.exitCode = 1;
