/**
 * How each Keeper is drawn on its way (docs/den-keepers.md, "How they get
 * about"): side on as it walks or crawls, in
 * its bubble, as a puddle, on a wall. Its boss's own rig draws them all.
 *
 * Never loaded by the game (tests/unit/den-keepers.test.ts).
 */
import type { BodyId } from "../who";
import type { PrismellPose } from "../../../boss-prismell";
import type { SnoozakuPose } from "../../../boss-snoozaku";
import type { LotlPose } from "../../../boss-tidelotl";
import type { Ctx } from "../../../lobby-dens/paint-kit";
import { but, only, partsOf, type KeeperPart } from "./looks";
import { inkOnWall } from "./on-wall";
import { RIPPLE, rippleOn } from "./ripple";
import { bubbleBack, bubbleFront } from "./seats";
import { drawPieces, RIGS, type KeeperRig } from "./rigs";

const all = () => true;
/** Frames in a round of steps. */
const STEPS = 8;

/** Side on, a whole round of its steps. */
const walk = <Pose>(
  rig: KeeperRig<Pose>,
  at: { x?: number; y?: number; k: number },
  keep: (key: string) => boolean,
  /** What else of its pose, `round` radians through its round. */
  change: (round: number) => Partial<Pose> = () => ({}),
): KeeperPart => ({
  name: "walk",
  frames: STEPS,
  paint(c, frame = 0) {
    const round = (frame / STEPS) * Math.PI * 2;
    drawPieces(
      c,
      rig,
      rig
        .pieces({ ...rig.walk!(round), ...change(round) }, 2)
        .filter((p) => keep(p.key)),
      at.x ?? 0,
      at.y ?? 0,
      at.k,
    );
  },
});

const cragmuff = () => [walk(RIGS.cragmuff, { k: 0.5, x: -6, y: -4 }, all)];

/** Its dream wisps stay with its cloud. */
const AWAKE = only(
  "body",
  "leg*",
  "tail",
  "head",
  "mouth",
  "trunk",
  "eyes",
  "cap",
  "ear*",
);
/**
 * In its raid's side view the nightcap's tip folds away from us: a stump,
 * its pompom lost on the brim (LEAD, 22 Dec). The tiny one wears the cap as
 * it is seen from half in front, which sits on the head in profile as well;
 * it swings with the steps.
 */
const CAP_IN_VIEW = "cap_1";
const CAP_SWINGS = 0.13;
const snoozaku = () => [
  walk(
    {
      ...RIGS.snoozaku,
      pieces: (pose, facing) =>
        RIGS.snoozaku
          .pieces(pose, facing)
          .map((p) => (p.key === "cap" ? { ...p, piece: CAP_IN_VIEW } : p)),
    },
    { k: 0.45, x: -4, y: -3 },
    AWAKE,
    (round): Partial<SnoozakuPose> => ({
      expr: "closed",
      mouth: "sleep",
      cap: CAP_SWINGS * Math.sin(round),
    }),
  ),
];

/** Tidelotl afloat in its ball of water. */
const tidelotl = () => {
  const afloat = partsOf<LotlPose>(
    RIGS.tidelotl,
    { k: 0.42, y: -22, facing: 1 },
    {},
  );
  const swimmer = but("shadow*");
  const inBubble = (name: string, change: Partial<LotlPose> = {}) => {
    const part = afloat(name, swimmer, change);
    return {
      name,
      paint(c: Ctx) {
        bubbleBack(c);
        part.paint(c);
        bubbleFront(c);
      },
    };
  };
  return [
    inBubble("bubble"),
    inBubble("bubble-blink", { expr: "closed" }),
    inBubble("bubble-tap", {
      expr: "smug" as LotlPose["expr"],
      mouth: "open",
    }),
  ];
};

/** Inkpurr melted: a puddle on the floor, its eyes afloat in it. */
function puddle(c: Ctx) {
  const pool = new Path2D(
    "M-46 -3C-47 -10 -34 -12 -24 -12C-14 -16 -2 -14 6 -14C18 -17 28 -12 37 -10C48 -8 50 -1 40 2C31 6 22 4 14 6C2 9 -12 7 -22 6C-34 7 -45 3 -46 -3Z",
  );
  const ink = c.createLinearGradient(0, -15, 0, 8);
  ink.addColorStop(0, "#4c33a6");
  ink.addColorStop(1, "#24125a");
  c.fillStyle = ink;
  c.fill(pool);
  c.strokeStyle = "#160a38";
  c.lineWidth = 1.4;
  c.stroke(pool);
  c.save();
  c.clip(pool);
  c.strokeStyle = "rgba(178,156,246,.55)";
  c.lineWidth = 1.6;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(-36, -6);
  c.quadraticCurveTo(-24, -11, -8, -11);
  c.stroke();
  c.restore();
  c.save();
  c.scale(1, 0.62);
  drawPieces(
    c,
    RIGS.inkpurr,
    [
      {
        key: "eyes",
        piece: "eyes_0_idle",
        x: 0,
        y: 0,
        rot: 0,
        sx: 0.5,
        sy: 0.5,
        alpha: 1,
      },
    ],
    12,
    -6,
    1,
  );
  c.restore();
}
const inkpurr = () => [{ name: "flow", paint: puddle }, ...inkOnWall()];

/** Side on, as in its raid: its horns apart, for it turns with them in. */
const prismell = () => {
  const snail = partsOf<PrismellPose>(
      RIGS.prismell,
      { k: 0.62, facing: 2 },
      {},
    ),
    gliding = snail("crawl", but("glint*", "ant*"));
  return [
    gliding,
    snail("crawl-horns", only("ant*")),
    {
      name: "crawl-ripple",
      paint: rippleOn(gliding.paint),
      frames: RIPPLE.frames,
    },
  ];
};

/** Whoever flies does it as it hangs in the air (looks.ts). */
const asAtRest = () => [];

export const GOING: Record<BodyId, () => KeeperPart[]> = {
  grumblecrag: cragmuff,
  tidewyrm: tidelotl,
  gloomshade: inkpurr,
  somnara: snoozaku,
  prismatail: prismell,
  emberwing: asAtRest,
  fizz: asAtRest,
  crackle: asAtRest,
};
