/**
 * Snoozaku drawn in a comic: the raid's rig and placements
 * (boss-snoozaku-rig.ts), posed by the comic's data instead of a fight.
 */
import type { AnimationState } from "../../../animation/controller";
import type { Mood } from "../../../creature-design";
import { SNOOZAKU_FEET, type SnoozakuPose } from "../../../boss-snoozaku";
import { paintSnoozaku, prewarmCloseAtlas } from "../../../boss-snoozaku-rig";
import { ANGLE } from "../comic-actors";
import type { ComicRig, RigMaker } from "./guest";
import { TriggeredMove } from "./triggered-move";

/** Of its size in the raid: all of it, nightcap and wisps, in one cell. */
const SIZE = 0.62;
/** How long curling up, or sitting up, takes. */
const CURL_MS = 900;
/** Asleep, its belly rises and falls: a breath in seconds, and how far. */
const BREATH = { seconds: 3.6, deep: 0.035 } as const;
/** Awake, a slow blink: every so many seconds, for so long. */
const BLINK = { every: 4.3, seconds: 0.16 } as const;

type Pose = Partial<SnoozakuPose>;

/** No dream wisps before its face: a comic draws what leaves it. */
const CALM: Pose = { wisps: 0 };
/** How far down its body rests on its paws, asleep (rig px). */
const REST = 13;
/** Awake for good: it doesn't doze off by itself, as it does in the raid. */
const AWAKE: Pose = { ...CALM, zz: 0 };
const FACES: Record<Mood, Pose> = {
  normal: { ...AWAKE, expr: "idle", mouth: "smile" },
  happy: { ...AWAKE, expr: "closed", mouth: "smile" },
  // A bad taste: its face pinched shut.
  hurt: { ...AWAKE, expr: "hurt", mouth: "flat" },
  dizzy: { ...AWAKE, expr: "dizzy", mouth: "flat" },
  focus: { ...AWAKE, expr: "wide", mouth: "smile" },
};

/** The body of a move played once, `k` through it. */
export function snoozakuBody(move: AnimationState, k: number): Pose {
  const swell = Math.sin(Math.min(1, Math.max(0, k)) * Math.PI);
  // A great yawn: up it stretches, its trunk high, and settles again.
  if (move === "victory")
    return {
      expr: "closed",
      mouth: swell > 0.3 ? "open" : "o",
      trunk: "up",
      nod: -0.25 * swell,
      headUp: 5 * swell,
      sy: 1 + 0.06 * swell,
      sx: 1 - 0.03 * swell,
      capGlow: swell,
    };
  // Its trunk reaches out and takes what it is given.
  if (move === "basic")
    return { trunk: "up", nod: 0.06 * swell, mouth: k > 0.7 ? "o" : "smile" };
  // A shiver.
  if (move === "blink")
    return { roll: Math.sin(k * Math.PI * 10) * 0.03 * (1 - k), nod: 0.06 };
  return {};
}

/** Paint its atlas with the scene, then make rigs of it. */
export async function prepareSnoozaku(): Promise<RigMaker> {
  return (scene, depth): ComicRig => {
    prewarmCloseAtlas(scene);
    const layer = scene.add.graphics().setDepth(depth);
    const move = new TriggeredMove();
    let nap: number | undefined;
    let last = 0;
    return {
      trigger: (state, now, ms) => move.play(state, now, ms),
      render({ order, held, mood }, x, y, now, scale, alpha) {
        const time = now / 1000;
        const doing = move.at(now, held);
        // Asleep from the start, or curls up and sits up when told to.
        const target = held === "sit" ? 1 : 0;
        const step = (now - last) / CURL_MS;
        nap =
          nap === undefined
            ? target
            : Math.max(nap - step, Math.min(nap + step, target));
        last = now;
        const breath =
          BREATH.deep * nap * Math.sin((time * Math.PI * 2) / BREATH.seconds);
        const blinking =
          (mood ?? "normal") === "normal" &&
          time % BLINK.every > BLINK.every - BLINK.seconds;
        layer
          .setPosition(x, y)
          .setScale(
            scale * SIZE * (1 - breath * 0.4),
            scale * SIZE * (1 + breath),
          )
          .setAlpha(alpha);
        paintSnoozaku(layer, {
          x: 0,
          y: -SNOOZAKU_FEET,
          angle: ANGLE[order.facing],
          gilded: false,
          close: true,
          time,
          phase: 1,
          reduced: false,
          windup: 0,
          castAge: 9,
          roarAge: 9,
          nightmareAge: 9,
          exposed: false,
          stagger: false,
          hurt: 0,
          nap,
          dead: false,
          deadAge: 0,
          pose:
            nap > 0
              ? { ...CALM, bob: -REST * nap }
              : {
                  ...FACES[mood ?? "normal"],
                  ...(blinking ? { expr: "closed" } : {}),
                  ...snoozakuBody(doing.move, doing.k),
                },
        });
      },
      // Its images leave with their layer (boss-snoozaku-rig.ts).
      destroy: () => layer.destroy(),
    };
  };
}
