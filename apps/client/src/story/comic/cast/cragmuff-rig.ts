/**
 * Cragmuff drawn in a comic: the raid's rig and placements
 * (boss-cragmuff-rig.ts) in its story look, posed by the comic's data instead of a fight.
 */
import type { AnimationState } from "../../../animation/controller";
import type { Mood } from "../../../creature-design";
import { CRAGMUFF_FEET, type CragmuffPose } from "../../../boss-cragmuff";
import {
  paintCragmuff,
  prepaintAtlas,
  prewarmAtlas,
} from "../../../boss-cragmuff-rig";
import { bossRedesignOf } from "../../../boss-redesign/registry";
import { ANGLE } from "../comic-actors";
import type { ComicRig, RigMaker } from "./guest";
import { TriggeredMove } from "./triggered-move";

/** Its raid colours in a pen line, for a painted scene in daylight. */
const LOOK = "story";
/** Of its size in the raid: a whole Cragmuff, stars and all, in one cell. */
const SIZE = 0.62;
/** Its headbutt: horns down and back, then the hit, by share of the move. */
const HIT_AT = 0.45;
/** How long lying down, or getting up, takes. */
const LIE_DOWN_MS = 600;

const FACES: Record<Mood, Pick<CragmuffPose, "expr" | "mouth" | "stars">> = {
  normal: { expr: "idle", mouth: "pout", stars: 0 },
  // Content, or asleep: its eyes shut.
  happy: { expr: "closed", mouth: "flat", stars: 0 },
  hurt: { expr: "hurt", mouth: "roar", stars: 0 },
  dizzy: { expr: "dizzy", mouth: "wavy", stars: 1 },
  focus: { expr: "glare", mouth: "grit", stars: 0 },
};

/**
 * Its horns' light, 0 (gone out) to 1 (blazing), 0.5 as it always is: the
 * rig dims the horns below that and lights them up above it.
 */
export const hornLight = (light: number) => ({
  dim: Math.max(0, 1 - light * 2),
  glow: Math.max(0, light * 2 - 1) * 1.2,
});

/**
 * How far its body comes down when it lies down, and how far its legs go up
 * into the wool, so its belly rests on the floor and only the tips of its
 * hooves show. The new body's coat hangs to a point between its legs: with
 * today's measures it balanced on that point, its hooves lost in the wool.
 */
const LYING = {
  today: { flop: 1.5, tuck: 1 },
  redrawn: { flop: 1.1, tuck: 0 },
} as const;

/**
 * Lying down as a sheep does, its legs folded under it and its belly spread by
 * its weight: `down` 0 standing to 1 down.
 */
export const lying = (
  down: number,
  body: keyof typeof LYING,
): Partial<CragmuffPose> => ({
  flop: LYING[body].flop * down,
  tuckF: LYING[body].tuck * down,
  tuckB: LYING[body].tuck * down,
  sx: 1 + 0.06 * down,
  sy: 1 - 0.05 * down,
  foldF: down,
  foldB: down,
  head: 0.2 * down,
});

/**
 * Its horns against a pillar's foot, holding the mountain still, `down` 0 to
 * 1: its head upright on its neck and tipped about 60 degrees (its muzzle on
 * the ground was a sheep grazing), its front legs bent and spread, its hind
 * legs straight and braced, all of it shaking.
 */
const bearing = (down: number, time: number): Partial<CragmuffPose> => ({
  head: 0.9 * down,
  pitch: 0.12 * down,
  flop: 0.4 * down,
  foldF: 0.4 * down,
  leg: {
    FL: 0.42 * down,
    FR: 0.12 * down,
    BL: -0.42 * down,
    BR: -0.34 * down,
  },
  brot: 0.007 * down * Math.sin(time * 34),
  bdy: 0.7 * down * Math.sin(time * 27 + 1),
});

/** The body of a move played once, `k` through it. */
export function cragmuffBody(
  move: AnimationState,
  k: number,
): Partial<CragmuffPose> {
  if (move === "basic") {
    const back = Math.sin(Math.min(1, k / HIT_AT) * Math.PI);
    const hit = k < HIT_AT ? 0 : 1 - (k - HIT_AT) / (1 - HIT_AT);
    return { head: 0.2 * back + 0.62 * hit, pitch: 0.14 * hit - 0.08 * back };
  }
  // Asleep, it hears something: its head lifts, twice, and settles.
  if (move === "blink")
    return {
      head: -0.16 * Math.abs(Math.sin(k * Math.PI * 2)) * (1 - 0.4 * k),
    };
  return {};
}

/** Paint its atlas, then make rigs of it. */
export async function prepareCragmuff(): Promise<RigMaker> {
  await prepaintAtlas(LOOK);
  return (scene, depth): ComicRig => {
    prewarmAtlas(scene, 1, LOOK);
    const layer = scene.add.graphics().setDepth(depth);
    const move = new TriggeredMove();
    let down: number | undefined;
    let last = 0;
    return {
      trigger: (state, now, ms) => move.play(state, now, ms),
      render({ order, held, mood, bears }, x, y, now, scale, alpha) {
        const time = now / 1000;
        const doing = move.at(now, held);
        // Down from the start, or lies down and gets up when told to.
        const target = held === "sit" ? 1 : 0;
        const step = (now - last) / LIE_DOWN_MS;
        down =
          down === undefined
            ? target
            : Math.max(down - step, Math.min(down + step, target));
        last = now;
        layer
          .setPosition(x, y)
          .setScale(scale * SIZE)
          .setAlpha(alpha);
        paintCragmuff(layer, {
          x: 0,
          y: -CRAGMUFF_FEET,
          angle: ANGLE[order.facing],
          gilded: false,
          time,
          breath: 0,
          phase: 1,
          look: LOOK,
          reduced: false,
          charge: 0,
          charging: false,
          slam: 0,
          impact: 0,
          debris: 0,
          transform: 0,
          crash: 0,
          windup: 0,
          castAge: 9,
          stagger: false,
          exposed: false,
          dazed: false,
          hurt: 0,
          dead: false,
          deathAge: 0,
          pose: {
            ...lying(
              down * down * (3 - 2 * down),
              bossRedesignOf("grumblecrag") ? "redrawn" : "today",
            ),
            ...(bears === undefined
              ? cragmuffBody(doing.move, doing.k)
              : bearing(bears, time)),
            ...(mood ? FACES[mood] : {}),
            ...hornLight(order.light ?? 0.5),
          },
        });
      },
      // Its images leave with their layer (boss-cragmuff-rig.ts).
      destroy: () => layer.destroy(),
    };
  };
}
