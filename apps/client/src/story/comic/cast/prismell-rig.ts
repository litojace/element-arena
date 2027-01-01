/**
 * Prismell drawn in a comic: the raid's rig and placements
 * (boss-prismell-rig.ts), posed by the comic's data instead of a fight.
 */
import type { AnimationState } from "../../../animation/controller";
import {
  prismellRestCue,
  type PrismellPose,
  PRISMELL_SCALE,
} from "../../../boss-prismell";
import { paintPrismell, readyAtlas } from "../../../boss-prismell-rig";
import { ANGLE } from "../comic-actors";
import { everydayMood, type EverydayMood } from "./everyday-mood";
import { shutToTurn, type ComicRig, type RigMaker } from "./guest";
import { fromItsPage } from "./page-art";
import { TriggeredMove } from "./triggered-move";

/** Of its size in the raid: all of it, antennae and glow, in one cell. */
const SIZE = 0.62;
/** How long drawing into its shell, or coming out of it, takes. */
const HIDE_MS = 1100;
/** How long its own moves take, ms (a champion's are over sooner). */
const LASTS: Partial<Record<AnimationState, number>> = {
  // Rearing up over everyone, its shell blazing.
  victory: 1600,
  // A flash of its shell, once.
  skill1: 900,
  // Polishing: a rub, there and back.
  basic: 1200,
};

type Pose = Partial<PrismellPose>;

export const PRISMELL_FACES: Record<EverydayMood, Pose> = {
  // A star at its premiere.
  normal: { look: "idle", mouth: "smirk" },
  happy: { look: "closed", mouth: "smile" },
  // Ashamed: its antennae hang.
  hurt: { look: "wide", mouth: "wavy", antL: -0.5, antR: 0.5 },
  dizzy: { look: "dizzy", mouth: "wavy" },
  // Nothing of the star left: it means it.
  focus: { look: "wide", mouth: "flat" },
};

/**
 * Hiding: low on the ground, its head drawn back against the shell and its
 * antennae in; from the side, little but its eyes to be seen of it.
 */
export const prismellHides = (k: number): Pose => ({
  hx: -20 * k,
  hy: 13 * k,
  shelter: k,
  hrot: -0.1 * k,
  sx: 1 + 0.05 * k,
  sy: 1 - 0.16 * k,
  antLen: 1 - 0.45 * k,
  lift: -4 * k,
});

/** The body of a move played once, `k` through it. */
export function prismellBody(move: AnimationState, k: number): Pose {
  const swell = Math.sin(Math.min(1, Math.max(0, k)) * Math.PI);
  if (move === "victory")
    return {
      sy: 1 + 0.12 * swell,
      sx: 1 - 0.05 * swell,
      lift: 10 * swell,
      hy: -9 * swell,
      hrot: -0.12 * swell,
      shine: swell,
      glints: 1 + 2 * swell,
      look: "closed",
      mouth: swell > 0.3 ? "open" : "smirk",
    };
  if (move === "skill1") return { shine: swell, glints: 1 + swell };
  if (move === "basic")
    return { srot: 0.05 * Math.sin(k * Math.PI * 4) * swell, hy: 2 * swell };
  return {};
}

/** Paint its atlas, then make rigs of it. */
export async function preparePrismell(): Promise<RigMaker> {
  const placeAtlas = await readyAtlas({ close: true });
  return (scene, depth): ComicRig => {
    placeAtlas(scene);
    const layer = scene.add.graphics().setDepth(depth);
    const move = new TriggeredMove();
    let hidden: number | undefined;
    let last = 0;
    const rig: ComicRig = {
      trigger: (state, now, ms) => move.play(state, now, LASTS[state] ?? ms),
      render({ order, held, mood, lids }, x, y, now, scale, alpha) {
        const doing = move.at(now, held);
        // In its shell from the start, or it draws in and comes out when told.
        const target = held === "sit" ? 1 : 0;
        const step = (now - last) / HIDE_MS;
        hidden =
          hidden === undefined
            ? target
            : Math.max(hidden - step, Math.min(hidden + step, target));
        last = now;
        layer
          .setPosition(x, y)
          .setScale(scale * SIZE)
          .setAlpha(alpha);
        const light = order.light ?? 1;
        paintPrismell(layer, {
          ...prismellRestCue(),
          reduced: false,
          clock: now / 1000,
          x: 0,
          y: 0,
          angle: ANGLE[order.facing],
          gilded: false,
          close: true,
          pose: {
            ...PRISMELL_FACES[everydayMood(mood)],
            ...(hidden > 0 ? prismellHides(hidden) : {}),
            ...prismellBody(doing.move, doing.k),
            ...(shutToTurn({ lids }) && { look: "closed" as const }),
            // Its light gone out of it: no glints, no gleam.
            ...(light < 1 ? { glints: light } : {}),
          },
        });
      },
      // Its images leave with their layer (boss-prismell-rig.ts).
      destroy: () => layer.destroy(),
    };
    return fromItsPage(rig, scene, "prismatail", SIZE * PRISMELL_SCALE);
  };
}
