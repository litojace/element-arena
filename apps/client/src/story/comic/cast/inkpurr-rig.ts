/**
 * Inkpurr drawn in a comic: the raid's rig and pieces (boss-inkpurr-rig.ts),
 * posed by the comic's data instead of a fight. Its pot stands where the
 * comic puts it; a pose's `h` is how far the cat stands up out of the pot.
 */
import type { AnimationState } from "../../../animation/controller";
import type { AnyMood } from "../../../creature-design";
import { INK_SCALE, type InkPose } from "../../../boss-inkpurr";
import { paintInkpurr, readyAtlas } from "../../../boss-inkpurr-rig";
import { ANGLE } from "../comic-actors";
import { shutToTurn, type ComicRig, type RigMaker } from "./guest";
import { fromItsPage } from "./page-art";
import { TriggeredMove } from "./triggered-move";

type Pose = Partial<InkPose>;

/** Where the light that gives it a shadow is, from its feet: above, left. */
const LIGHT = { x: -120, y: -70 };
/** Turned a little to us from either side: in profile its dark face is lost. */
const SEEN_FROM = { ...ANGLE, right: Math.PI / 4, left: (3 * Math.PI) / 4 };
/** Its ink spreads a little in front of it: how far up that puts its foot. */
const PUDDLE = 9;
/** How long it takes to go from one held pose to the next. */
const SETTLE_MS = 420;

/** At ease, its paws over the rim: as tall as in the raid. */
const PERCHED: Pose = { h: 94, al: "rest", ar: "rest" };
/** Sunk low in its pot, hugging itself. */
const CURLED: Pose = { h: 80, sy: 0.9, al: "wrap", ar: "wrap" };
/** Paws up: look at me. */
const SHOWING_OFF: Pose = { h: 102, al: "up", ar: "up", lift: 0.3 };

export const INKPURR_FACES: Record<AnyMood, Pose> = {
  normal: { look: "idle", mouth: "smirk" },
  happy: { look: "idle", mouth: "grin" },
  // Small and unsure: not a joke's face (panel 10).
  hurt: { look: "wide", mouth: "wavy" },
  dizzy: { look: "dizzy", mouth: "wavy" },
  focus: { look: "glare", mouth: "grin" },
  // Worn out: a champion's face at a lost match's end.
  beaten: { look: "closed", mouth: "wavy" },
  // The story's (art/story-faces.ts), of the eyes and mouths it has.
  sad: { look: "hurt", mouth: "wavy" },
  worried: { look: "wide", mouth: "wavy" },
  gentle: { look: "idle", mouth: "smirk" },
  surprised: { look: "wide", mouth: "o" },
  ashamed: { look: "closed", mouth: "flat" },
  listening: { look: "idle", mouth: "flat" },
  determined: { look: "glare", mouth: "flat" },
  proud: { look: "idle", mouth: "smirk" },
  keen: { look: "glare", mouth: "smirk" },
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
  // It hops, pot and all, pleased with itself.
  if (move === "jump")
    return { hop: 18 * swell, sy: 1 + 0.08 * swell, mouth: "grin" };
  return undefined;
}

const NUMBERS = ["h", "sx", "sy", "lift"] as const;
const AT_REST: Pose = { h: PERCHED.h, sx: 1, sy: 1, lift: 0 };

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
  const placeAtlas = await readyAtlas();
  return (scene, depth): ComicRig => {
    placeAtlas(scene);
    const layer = scene.add.graphics().setDepth(depth);
    const move = new TriggeredMove();
    // Copies bob out of step with each other.
    const offset = depth * 1.37;
    let before: Pose | undefined,
      holding: AnimationState | undefined,
      since = 0;
    const rig: ComicRig = {
      trigger: (state, now, ms) => move.play(state, now, ms),
      render({ order, held, mood, lids }, x, y, now, scale, alpha) {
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
          angle: SEEN_FROM[order.facing],
          clock,
          phase: 1,
          gilded: false,
          alpha: 1,
          cheap: true,
          // No ink runs off it: a drop would land in the air beside a hedge or
          // a roof, and dry on the ground as a dark spot at a copy's foot.
          crowd: true,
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
            order.light && { shadow: LIGHT, shadowAlpha: order.light }),
          pose: blinks(clock, {
            ...between(before ?? heldPose(held), heldPose(held), t),
            ...INKPURR_FACES[mood ?? "normal"],
            ...inkpurrMove(doing.move, doing.k),
            ...(shutToTurn({ lids }) && { look: "closed" as const }),
          }),
        });
      },
      destroy: () => layer.destroy(),
    };
    return fromItsPage(rig, scene, "gloomshade", INK_SCALE);
  };
}
