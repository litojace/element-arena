/**
 * Inkpurr drawn in a comic: the raid's rig and pieces (boss-inkpurr-rig.ts),
 * posed by the comic's data instead of a fight. It perches low here: the
 * raid's hover is for looking down at raiders.
 */
import type { AnimationState } from "../../../animation/controller";
import type { Mood } from "../../../creature-design";
import type { InkPose } from "../../../boss-inkpurr";
import {
  paintInkpurr,
  prepaintAtlas,
  prewarmAtlas,
} from "../../../boss-inkpurr-rig";
import { bossRedesignOf } from "../../../boss-redesign/registry";
import { ANGLE } from "../comic-actors";
import type { ComicRig, RigMaker } from "./guest";
import { TriggeredMove } from "./triggered-move";

type Pose = Partial<InkPose>;

/** Where the light that gives it a shadow is, from its feet: above, left. */
const LIGHT = { x: -120, y: -70 };
/**
 * How dark its shadow falls in the brightest light, 1. The raid's rig draws
 * today's 1.6 times as strong, 0.77 in all: just under what counts as a solid
 * body (figure-box.ts SOLID_ALPHA, 0.78), or it would be measured with the cat
 * and shrink it. The redrawn one is one flat shape, that doesn't fade along
 * its length: as dark as today's it would be a hole in the floor.
 */
const shadowDepth = () => (bossRedesignOf("gloomshade") ? 0.375 : 0.48);
/** Its ink spreads a little in front of it: how far up that puts its foot. */
const PUDDLE = 9;
/** How long it takes to go from one held pose to the next. */
const SETTLE_MS = 420;

/** Round and nearly sitting on whatever it is on. */
const PERCHED: Pose = { h: 64, al: "rest", ar: "rest" };
/** Curled up small on the stones. */
const CURLED: Pose = { h: 52, sy: 0.86, sx: 1.08, al: "wrap", ar: "wrap" };
/** Paws up: look at me. */
const SHOWING_OFF: Pose = { h: 70, al: "up", ar: "up", lift: 0.3 };

const FACES: Record<Mood, Pose> = {
  normal: { look: "idle", mouth: "smirk" },
  happy: { look: "idle", mouth: "grin" },
  // Small and unsure: not a joke's face (panel 10).
  hurt: { look: "wide", mouth: "wavy" },
  dizzy: { look: "dizzy", mouth: "wavy" },
  focus: { look: "glare", mouth: "grin" },
};

const heldPose = (held: AnimationState): Pose =>
  held === "sit" ? CURLED : held === "victory" ? SHOWING_OFF : PERCHED;

/** The body and face of a move played once, `k` through it. */
export function inkpurrMove(move: AnimationState, k: number): Pose | undefined {
  const swell = Math.sin(k * Math.PI);
  // It fills its cheeks, then blows a lantern out.
  if (move === "skill0")
    return k < 0.4
      ? { sx: 1 + 0.12 * Math.sin((k / 0.4) * Math.PI * 0.5), mouth: "flat" }
      : {
          sx: 1.12 - 0.12 * ((k - 0.4) / 0.6),
          pitch: 0.16 * Math.sin(((k - 0.4) / 0.6) * Math.PI),
          look: "closed",
          mouth: "o",
        };
  // One long, slow blink.
  if (move === "blink")
    return k > 0.2 && k < 0.8 ? { look: "closed" } : undefined;
  // It bobs up, pleased with itself.
  if (move === "jump")
    return { h: 64 + 18 * swell, sy: 1 + 0.08 * swell, mouth: "grin" };
  return undefined;
}

const NUMBERS = ["h", "sx", "sy", "lift"] as const;
const AT_REST: Pose = { sx: 1, sy: 1, lift: 0 };

/** From one pose to another, `t` of the way: numbers ease, paws switch. */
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

/** A blink now and then, unless its face is doing something else. */
const blinks = (clock: number, pose: Pose): Pose =>
  clock % 3.6 > 3.47 && (pose.look === "idle" || pose.look === "glare")
    ? { ...pose, look: "closed" }
    : pose;

/** Paint its atlas, then make rigs of it. A copy never has a shadow. */
export async function prepareInkpurr({ copy = false } = {}): Promise<RigMaker> {
  await prepaintAtlas();
  return (scene, depth): ComicRig => {
    prewarmAtlas(scene);
    const layer = scene.add.graphics().setDepth(depth);
    const move = new TriggeredMove();
    // Copies bob out of step with each other.
    const offset = depth * 1.37;
    let before: Pose | undefined,
      holding: AnimationState | undefined,
      since = 0;
    return {
      trigger: (state, now, ms) => move.play(state, now, ms),
      render({ order, held, mood }, x, y, now, scale, alpha) {
        if (held !== holding) {
          before = holding && heldPose(holding);
          holding = held;
          since = now;
        }
        const t = before ? Math.min(1, (now - since) / SETTLE_MS) : 1;
        const doing = move.at(now, held);
        const clock = now / 1000 + offset;
        layer
          .setPosition(x, y - PUDDLE * scale)
          .setScale(scale)
          .setAlpha(alpha);
        paintInkpurr(layer, copy ? "copy" : "real", {
          x: 0,
          y: 0,
          angle: ANGLE[order.facing],
          clock,
          phase: 1,
          gilded: false,
          alpha: 1,
          cheap: true,
          reduced: false,
          windup: 0,
          castAge: 99,
          stagger: false,
          exposed: false,
          hurt: 0,
          dead: false,
          deadAge: 0,
          roarAge: 99,
          flicker: false,
          ...(!copy &&
            order.light && {
              shadow: LIGHT,
              shadowAlpha: order.light * shadowDepth(),
            }),
          pose: blinks(clock, {
            ...between(before ?? heldPose(held), heldPose(held), t),
            ...FACES[mood ?? "normal"],
            ...inkpurrMove(doing.move, doing.k),
          }),
        });
      },
      destroy: () => layer.destroy(),
    };
  };
}
