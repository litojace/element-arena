/**
 * Tidelotl drawn in a comic: the raid's rig and placements
 * (boss-tidelotl-rig.ts), out of the water, posed by the comic's data
 * instead of a fight.
 */
import type { AnimationState } from "../../../animation/controller";
import type { AnyMood } from "../../../creature-design";
import { LOTL_SCALE, type LotlPose } from "../../../boss-tidelotl";
import { paintTidelotl, readyAtlas } from "../../../boss-tidelotl-rig";
import { ANGLE } from "../comic-actors";
import { shutToTurn, type ComicRig, type RigMaker } from "./guest";
import { fromItsPage } from "./page-art";
import { TriggeredMove } from "./triggered-move";

/** Of its size in the raid: all of it, frills and tail up, in one cell. */
const SIZE = 0.62;
/** How long it takes to go from one held pose to the next. */
const SETTLE_MS = 420;

type Pose = Partial<LotlPose>;

/** On its four feet, at rest. */
const STANDING: Pose = { h: 50, legF: "stand", legB: "stand", tail: "rest" };
/** Sitting low, its legs out to the sides. */
const SITTING: Pose = {
  h: 38,
  sy: 0.92,
  sx: 1.05,
  hdy: 14,
  legF: "splay",
  legB: "splay",
  tail: "flop",
};
/** Arms up, frills spread: a king being looked at. No paw reaches down, so
 *  its belly is as near the ground as its paws are standing. */
const TRIUMPHANT: Pose = {
  h: 30,
  sy: 1.1,
  sx: 0.94,
  flare: 1,
  hdy: -8,
  legF: "up",
  legB: "stand",
  tail: "up",
};
/** Down an ice slide on its belly, tail out behind. */
const SLIDING: Pose = {
  h: 34,
  sy: 0.86,
  sx: 1.12,
  legF: "up",
  legB: "splay",
  tail: "out",
  flare: 0.6,
};

/** Its frills hanging. */
const HUNG = { droop: 1, gillAmp: 0.4 } as const;

export const TIDELOTL_FACES: Record<AnyMood, Pose> = {
  normal: { expr: "idle", mouth: "smile" },
  happy: { expr: "smug", mouth: "grin" },
  // Small and tired on the sand: its frills hang.
  hurt: { expr: "sad", mouth: "wavy", ...HUNG },
  dizzy: { expr: "sad", mouth: "wavy", ...HUNG },
  focus: { expr: "glare", mouth: "smirk" },
  // Worn out: a champion's face at a lost match's end.
  beaten: { expr: "closed", mouth: "wavy", droop: 0.6 },
  // The story's (art/story-faces.ts), of the eyes and mouths it has. Its sad
  // eyes have a tear: for sadness alone. A comic sizes a figure by its
  // outline, its frills too, so each holds them as an everyday face does: hung
  // as when it is hurt, or as they are. Else a new face would resize it and
  // move its bubbles.
  sad: { expr: "sad", mouth: "frown", ...HUNG },
  worried: { expr: "wide", mouth: "wavy", ...HUNG },
  gentle: { expr: "smug", mouth: "smile" },
  surprised: { expr: "wide", mouth: "o" },
  ashamed: { expr: "closed", mouth: "frown", ...HUNG },
  listening: { expr: "idle", mouth: "smirk" },
  determined: { expr: "glare", mouth: "frown" },
  proud: { expr: "smug", mouth: "smile" },
  keen: { expr: "glare", mouth: "smirk" },
};

const heldPose = (held: AnimationState): Pose =>
  held === "sit" ? SITTING : held === "victory" ? TRIUMPHANT : STANDING;

/** The body of a move played once, `k` through it. */
export function tidelotlBody(
  move: AnimationState,
  k: number,
): Pose | undefined {
  // It leans down for a closer look, holds it, and comes back up.
  if (move === "blink") {
    const near = Math.min(1, Math.sin(k * Math.PI) * 2);
    return { hdy: 16 * near, hrot: 0.1 * near };
  }
  if (move === "dash") return SLIDING;
  return undefined;
}

const NUMBERS = ["h", "sx", "sy", "hdy", "flare", "droop"] as const;
const AT_REST: Pose = { sx: 1, sy: 1, hdy: 0, flare: 0, droop: 0 };

/** From one pose to another, `t` of the way: numbers ease, limbs switch. */
export function between(from: Pose, to: Pose, t: number): Pose {
  const k = t * t * (3 - 2 * t);
  const out: Pose = { ...(k < 0.5 ? from : to) };
  for (const n of NUMBERS) {
    const a = from[n] ?? AT_REST[n],
      b = to[n] ?? AT_REST[n];
    if (a !== undefined && b !== undefined) out[n] = a + (b - a) * k;
  }
  return out;
}

/** Alive in any pose: it breathes, its head a little after, and it blinks. */
function living(pose: Pose, clock: number): Pose {
  const blinks = clock % 3.4 > 3.27 && pose.expr !== "sad";
  return {
    ...pose,
    h: (pose.h ?? 0) + Math.sin(clock * 1.9) * 1.6,
    hdy: (pose.hdy ?? 0) + Math.sin(clock * 1.9 - 0.7) * 1.2,
    ...(blinks && { expr: "closed" as const }),
  };
}

/** Paint its atlas, then make rigs of it. */
export async function prepareTidelotl(): Promise<RigMaker> {
  const placeAtlas = await readyAtlas();
  return (scene, depth): ComicRig => {
    placeAtlas(scene);
    const layer = scene.add.graphics().setDepth(depth);
    const move = new TriggeredMove();
    /** The pose it held before, the one it holds, and since when. */
    let before: Pose | undefined,
      now0: AnimationState | undefined,
      since = 0;
    const rig: ComicRig = {
      trigger: (state, now, ms) => move.play(state, now, ms),
      render({ order, held, mood, ownShade, lids }, x, y, now, scale, alpha) {
        if (held !== now0) {
          before = now0 && heldPose(now0);
          now0 = held;
          since = now;
        }
        const t = before ? Math.min(1, (now - since) / SETTLE_MS) : 1;
        const doing = move.at(now, held);
        const light = order.light ?? 0.35;
        layer
          .setPosition(x, y)
          .setScale(scale * SIZE)
          .setAlpha(alpha);
        paintTidelotl(layer, {
          x: 0,
          y: 0,
          angle: ANGLE[order.facing],
          clock: now / 1000,
          phase: 1,
          gilded: false,
          wet: () => false,
          reduced: false,
          windup: 0,
          castAge: 9,
          stranded: false,
          stagger: false,
          hurt: 0,
          dead: false,
          deathSink: 0,
          rise: 1,
          roarAge: 99,
          // (A still: where it ends.)
          shadow: ownShade ?? (order.onFloor ? 1 : 0),
          pose: living(
            {
              ...between(before ?? heldPose(held), heldPose(held), t),
              ...tidelotlBody(doing.move, doing.k),
              ...TIDELOTL_FACES[mood ?? "normal"],
              ...(shutToTurn({ lids }) && { expr: "closed" as const }),
              pearl: light,
            },
            now / 1000,
          ),
        });
      },
      destroy: () => layer.destroy(),
    };
    return fromItsPage(rig, scene, "tidewyrm", SIZE * LOTL_SCALE);
  };
}
