/**
 * Does the roof add up: what covers what, what stands clear, where the five
 * shadows fall.
 *   npx tsx scripts/series/episodes/ep3/plan/check-map.mts
 */
import {
  AIR_CONDITIONERS,
  ALONG_EYE,
  ELEVATOR,
  FACING_EYE,
  FIFTH,
  HOUSE,
  HOUSE_DOOR,
  HUDDLE,
  OPEN_FLOOR,
  PARAPET,
  RAIL,
  ROOF,
  SIGNS,
  SIGNS_Y,
  STAIRS,
  STAIRS_DOOR,
  TANK,
  VENT_PIPE,
  WASHING,
  footprint,
  shadowOnBricks,
  type Block,
} from "../roof-map";
import { SHOTS } from "./shots";

let failed = 0;
function check(what: string, holds: boolean, numbers: string) {
  if (!holds) failed++;
  console.log(`${holds ? "ok  " : "FAIL"} ${what}: ${numbers}`);
}
const n = (v: number) => v.toFixed(2);

/** What stands on the roof, by the ground it takes. */
const tankBlock: Block = { ...footprint(TANK), tall: TANK.top },
  pipeBlock: Block = { ...footprint(VENT_PIPE), tall: VENT_PIPE.tall };
const standing: [string, Block][] = [
  ["stairs", STAIRS],
  ["house", HOUSE],
  ["tank", tankBlock],
  ["vent pipe", pipeBlock],
  ...Object.entries(AIR_CONDITIONERS).map(([name, it]): [string, Block] => [
    `air conditioner "${name}"`,
    it,
  ]),
  ["rail", { ...RAIL, back: RAIL.y - 0.1, front: RAIL.y + 0.1, tall: 0.07 }],
];
const meets = (a: Block, b: Block) =>
  a.x0 < b.x1 && b.x0 < a.x1 && a.back < b.front && b.back < a.front;
const crossing = standing.flatMap(([a, one], i) =>
  standing
    .slice(i + 1)
    .flatMap(([b, two]) => (meets(one, two) ? [`${a} and ${b}`] : [])),
);
check(
  "nothing stands in another thing",
  !crossing.length,
  crossing.join(", ") || "none",
);
check(
  "all of it is on the roof",
  standing.every(
    ([, it]) => it.x0 >= ROOF.x0 && it.x1 <= ROOF.x1 && it.back >= ROOF.back,
  ),
  `${standing.length} things`,
);
check(
  "a runner fits between tank and parapet, past washing and rail",
  tankBlock.back - PARAPET.y > 1.2,
  `${n(tankBlock.back - PARAPET.y)} deep`,
);
check(
  "the front lane is clear, stairs to iron door",
  standing.every(([, it]) => it.front < 0.3) && OPEN_FLOOR.front > 1.5,
  "y 0.3 to 2.6",
);

/** Where a point lands on the signs' plane, seen from `eyeX`. */
const onSigns = (eyeX: number, x: number, y: number) =>
  eyeX + ((x - eyeX) * (FACING_EYE.y - SIGNS_Y)) / (FACING_EYE.y - y);
const upOnSigns = (up: number, y: number) =>
  FACING_EYE.up +
  ((up - FACING_EYE.up) * (FACING_EYE.y - SIGNS_Y)) / (FACING_EYE.y - y);
for (const eyeX of [-3, 0, 2]) {
  const cat = SIGNS.cat.x + SIGNS.cat.wide / 2,
    tank = onSigns(eyeX, tankBlock.x0, TANK.y);
  check(
    `the tank leaves the cat free, seen from x ${eyeX}`,
    tank > cat,
    `${n(tank)} past ${n(cat)}`,
  );
  const roofLine = upOnSigns(TANK.top, TANK.y);
  check(
    `... and OPEN 24H stands over it`,
    roofLine < SIGNS.open.up,
    `${n(roofLine)} under ${SIGNS.open.up}`,
  );
}
const signs = Object.values(SIGNS);
check(
  "the signs don't touch",
  signs.every(
    (it, i) =>
      !i || it.x - it.wide / 2 > signs[i - 1].x + signs[i - 1].wide / 2,
  ),
  signs
    .map((it) => `${n(it.x - it.wide / 2)} to ${n(it.x + it.wide / 2)}`)
    .join(", "),
);
check(
  "house and stairs leave RAMEN and OPEN 24H free, from x -0.9",
  onSigns(-0.9, HOUSE.x0, HOUSE.front) > SIGNS.open.x + SIGNS.open.wide / 2 &&
    onSigns(-0.9, STAIRS.x1, STAIRS.front) <
      SIGNS.ramen.x - SIGNS.ramen.wide / 2 + 0.75,
  `house from ${n(onSigns(-0.9, HOUSE.x0, HOUSE.front))}, stairs to ${n(onSigns(-0.9, STAIRS.x1, STAIRS.front))}`,
);

/** Down the roof: how far to the side, near the elevator, a thing is seen. */
const alongTo = (x: number, y: number, to: number) =>
  ALONG_EYE.y + ((y - ALONG_EYE.y) * (ALONG_EYE.x - to)) / (ALONG_EYE.x - x);
const edge = alongTo(TANK.x, tankBlock.front, ELEVATOR.x1);
check(
  "down the roof, the elevator stands clear of the tank",
  edge < ELEVATOR.back,
  `the tank covers up to y ${n(edge)}, the elevator starts at ${ELEVATOR.back}`,
);
const stairsEdge = alongTo(STAIRS.x1, STAIRS.front, ELEVATOR.x1);
check(
  "... and of the stairs' house",
  stairsEdge < ELEVATOR.back,
  `up to y ${n(stairsEdge)}`,
);

/** Shadopus's arms bow out this far past the pipe. */
const ARMS_OUT = 0.24;
const hugged = alongTo(VENT_PIPE.x, pipeBlock.front + ARMS_OUT, ELEVATOR.x1);
check(
  "... and of the vent pipe with eight arms round it",
  hugged < ELEVATOR.back,
  `up to y ${n(hugged)}`,
);
const unitEdge = alongTo(
  AIR_CONDITIONERS.house.x1,
  AIR_CONDITIONERS.house.front,
  VENT_PIPE.x,
);
check(
  "the air conditioner by the bricks leaves the pipe free",
  pipeBlock.back - ARMS_OUT > unitEdge,
  `it covers up to y ${n(unitEdge)}, the arms go to ${n(pipeBlock.back - ARMS_OUT)}`,
);
check(
  "run 3 fits between pipe and air conditioner",
  AIR_CONDITIONERS.house.x0 - pipeBlock.x1 > 0.75,
  `${n(AIR_CONDITIONERS.house.x0 - pipeBlock.x1)} wide`,
);
check(
  "the pipe's shadow by the flame misses the bricks",
  shadowOnBricks({ ...VENT_PIPE, x: pipeBlock.x1, up: 0 }).x < HOUSE.x0,
  `it falls at x ${n(shadowOnBricks({ ...VENT_PIPE, x: pipeBlock.x1, up: 0 }).x)}, the bricks start at ${HOUSE.x0}`,
);

/** The dark scene's pictures from the front must not show the vent pipe. */
const capped = footprint({ ...VENT_PIPE, radius: VENT_PIPE.radius * 1.5 });
for (const shot of SHOTS)
  if (shot.part === "Five shadows" && shot.from !== "along") {
    const deep = (FACING_EYE.y - VENT_PIPE.y) / FACING_EYE.y,
      left = shot.at - (shot.wide / 2) * deep;
    check(
      `the pipe is out of the picture: "${shot.shows.slice(0, 32)}..."`,
      left > capped.x1,
      `the picture starts at ${n(left)}, the cap ends at ${n(capped.x1)}`,
    );
  }

/** Heads and how tall each is, sitting (Mossloth stands). */
const HEAD = 0.6,
  SITS = 0.78,
  LEAVES = 0.3,
  PIP = { wide: 0.42, tall: 0.42 };
const four = Object.entries(HUDDLE).map(([who, spot]) => {
  const top = shadowOnBricks({ ...spot, up: who === "mossloth" ? 1 : SITS }),
    side = (HEAD / 2) * top.times;
  return {
    who,
    from: top.x - side,
    to: top.x + side,
    top: top.up,
    times: top.times,
  };
});
for (const it of four)
  console.log(
    `     ${it.who}: ${n(it.from)} to ${n(it.to)}, top ${n(it.top)}, ${n(it.times)} times`,
  );
const foot = shadowOnBricks(FIFTH),
  round = shadowOnBricks({ ...FIFTH, up: FIFTH.up + PIP.tall }),
  tips = shadowOnBricks({ ...FIFTH, up: FIFTH.up + PIP.tall + LEAVES }),
  half = (PIP.wide / 2) * foot.times;
console.log(
  `     the fifth: ${n(foot.x - half)} to ${n(foot.x + half)}, foot ${n(foot.up)}, body to ${n(round.up)}, leaves to ${n(tips.up)}`,
);
check(
  "the fifth stands apart, clear bricks between",
  foot.x + half + 0.35 < four[0].from,
  `${n(four[0].from - foot.x - half)} apart`,
);
check(
  "... all of it on the bricks",
  foot.x - half > HOUSE.x0 + 0.1 && tips.up < HOUSE.tall,
  `${n(foot.x - half - HOUSE.x0)} from the corner`,
);
check(
  "... higher than any of the four",
  round.up > Math.max(...four.map((it) => it.top)),
  `${n(round.up)}`,
);
check(
  "the four's shadows end before the door",
  four.at(-1)!.to < HOUSE_DOOR.x0 + 0.5,
  `${n(four.at(-1)!.to)}`,
);
check(
  "their heads' shadows are told apart",
  four.every(
    (it, i) =>
      !i ||
      it.from + it.to - four[i - 1].from - four[i - 1].to > 1.5 * HEAD * 1.4,
  ),
  "middles over .75 of a head apart",
);
check(
  "the stairs' door is in its wall",
  STAIRS_DOOR.x0 > STAIRS.x0 && STAIRS_DOOR.x1 < STAIRS.x1,
  "",
);
check(
  "the washing hangs behind the tank",
  WASHING.y < tankBlock.back && WASHING.y > RAIL.y,
  `y ${WASHING.y}`,
);
if (failed) throw new Error(`${failed} of the roof's checks failed`);
