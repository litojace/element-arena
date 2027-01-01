/**
 * Cragmuff drawn in a comic: the raid's rig and placements
 * (boss-cragmuff-rig.ts) in its story look, posed by the comic's data instead of a fight.
 */
import type { AnimationState } from "../../../animation/controller";
import type { Mood } from "../../../creature-design";
import {
  CRAGMUFF_FEET,
  type CragmuffPose,
  CRAGMUFF_SCALE,
} from "../../../boss-cragmuff";
import { paintCragmuff, readyAtlas } from "../../../boss-cragmuff-rig";
import { bossRedesignOf } from "../../../boss-redesign/registry";
import { ANGLE } from "../comic-actors";
import type { Facing } from "../comic-types";
import { FaceChange } from "../../../animation/face-change";
import {
  isStoryMood,
  type ChampionMood,
  type StoryMood,
  type ToldFace,
  type ToldMood,
} from "../../../art/story-faces";
import { gazing } from "../../../boss-redesign/cragmuff/story-face";
import type { ComicRig, RigMaker } from "./guest";
import { fromItsPage } from "./page-art";
import { TriggeredMove } from "./triggered-move";

/** Its raid colours in a pen line, for a painted scene in daylight (a redesign's own page). */
const LOOK = "story";
/** Of its size in the raid: a whole Cragmuff, stars and all, in one cell. */
const SIZE = 0.62;
/** Its headbutt: horns down and back, then the hit, by share of the move. */
const HIT_AT = 0.45;
/** How long lying down, or getting up, takes. */
const LIE_DOWN_MS = 600;

type CragmuffFace = Pick<CragmuffPose, "expr" | "mouth" | "stars">;
const FACES: Record<Mood, CragmuffFace> = {
  normal: { expr: "idle", mouth: "pout", stars: 0 },
  // Content, or asleep: its eyes shut.
  happy: { expr: "closed", mouth: "flat", stars: 0 },
  hurt: { expr: "hurt", mouth: "roar", stars: 0 },
  dizzy: { expr: "dizzy", mouth: "wavy", stars: 1 },
  focus: { expr: "glare", mouth: "grit", stars: 0 },
  // Worn out: a champion's face at a lost match's end.
  beaten: { expr: "closed", mouth: "pout", stars: 0 },
};
/** For a face only the champions have, the nearest he can make. */
const NEAREST: Record<ChampionMood, StoryMood> = {
  proud: "gentle",
  keen: "determined",
};
const hisMood = (mood: ToldMood) =>
  mood in NEAREST ? NEAREST[mood as ChampionMood] : (mood as StoryMood);
/** A story face's open eyes blink this often, for this long, s. */
const BLINK = { every: 3.6, s: 0.13 };

/**
 * His face: one of a fight's, or the story's on his own page
 * (boss-redesign/cragmuff/story-face.ts), which has them looking aside too;
 * `open`, how far his eyes are open in a change of face or a blink.
 */
export function cragmuffFace(
  { mood, gaze }: ToldFace,
  open: number,
  mirrored: boolean,
): CragmuffFace {
  const told = isStoryMood(mood)
    ? {
        expr: gazing(hisMood(mood), gaze, mirrored),
        mouth: hisMood(mood),
        stars: 0,
      }
    : FACES[mood];
  const looks =
    mood === "normal" ? gazing(told.expr, gaze, mirrored) : told.expr;
  return { ...told, expr: open < 0.5 ? "closed" : looks };
}
/** Ways he faces that are another's drawing, turned over (FACING). */
const MIRRORED: readonly Facing[] = ["left"];

/**
 * Its horns' light, 0 (gone out) to 1 (blazing), 0.5 as it always is: the
 * rig dims the horns below that and lights them up above it.
 */
export const hornLight = (light: number) => ({
  dim: Math.max(0, 1 - light * 2),
  glow: Math.max(0, light * 2 - 1) * 1.2,
});

/**
 * How far its body comes down to lie (`flop`), and how much its legs fold to
 * keep its hooves on the floor: its 2.0 wool hangs lower, so it needs less.
 */
const LIES = {
  classic: { flop: 1.5, fold: 1 },
  redesign: { flop: 1.1, fold: 0.65 },
};

/**
 * Lying down as a sheep does, its legs folded under it, its belly on the
 * floor and spread by its weight, so only the tips of its hooves show:
 * `down` 0 standing to 1 down.
 */
export const lying = (
  down: number,
  { flop, fold } = LIES[bossRedesignOf("grumblecrag") ? "redesign" : "classic"],
): Partial<CragmuffPose> => ({
  flop: flop * down,
  tuckF: down,
  tuckB: down,
  sx: 1 + 0.06 * down,
  sy: 1 - 0.05 * down,
  foldF: fold * down,
  foldB: fold * down,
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
  const placeAtlas = await readyAtlas(LOOK);
  return (scene, depth): ComicRig => {
    placeAtlas(scene);
    const layer = scene.add.graphics().setDepth(depth);
    const move = new TriggeredMove();
    const faceChange = new FaceChange();
    let down: number | undefined;
    let last = 0;
    const rig: ComicRig = {
      trigger: (state, now, ms) => move.play(state, now, ms),
      render(
        { order, held, mood, gaze, bears, lids = 1 },
        x,
        y,
        now,
        scale,
        alpha,
      ) {
        const time = now / 1000;
        const doing = move.at(now, held);
        const { face, open } = faceChange.at(
          { mood: mood ?? "normal", gaze },
          now,
        );
        const blinks =
          isStoryMood(face.mood) && time % BLINK.every > BLINK.every - BLINK.s;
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
          lavish: false,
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
            ...lying(down * down * (3 - 2 * down)),
            ...(bears === undefined
              ? cragmuffBody(doing.move, doing.k)
              : bearing(bears, time)),
            // (Given none, the face its move brings.)
            ...(mood || gaze
              ? cragmuffFace(
                  face,
                  blinks ? 0 : Math.min(open, lids),
                  MIRRORED.includes(order.facing),
                )
              : {}),
            ...hornLight(order.light ?? 0.5),
          },
        });
      },
      // Its images leave with their layer (boss-cragmuff-rig.ts).
      destroy: () => layer.destroy(),
    };
    return fromItsPage(rig, scene, "grumblecrag", SIZE * CRAGMUFF_SCALE);
  };
}
