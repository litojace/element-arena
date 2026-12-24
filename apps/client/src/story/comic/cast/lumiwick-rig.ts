/**
 * Lumiwick drawn in a comic: the raid's rig and placements
 * (boss-lumiwick-rig.ts), posed by the comic's data (lumiwick-pose.ts)
 * instead of a fight.
 */
import type Phaser from "phaser";
import type { AnimationState } from "../../../animation/controller";
import { CHAMPION_OUTLINE } from "../../../art-outline";
import {
  drawFramesAtShare,
  type FrameEdge,
} from "../../../animation/shrunk-atlas";
import {
  lumiwickPage,
  paintLumiwick,
  prepaintLumiwick,
} from "../../../boss-lumiwick-rig";
import type { PoseOrder } from "../comic-actors";
import type { ComicRig, RigMaker, RigPart } from "./guest";
import { EVERYDAY_LIGHT, lumiwickLook, placedSizes } from "./lumiwick-look";
import { TriggeredMove } from "./triggered-move";

/** Of its size in the raid: all of it, curl to flame, in one cell. */
const SIZE = 0.6;
/** How long it takes to go from one held pose to the next. */
const SETTLE_MS = 700;

/** What has an edge when it is far off: its shape, not its face or its light. */
const HAS_EDGE = /^(body|arm|curl)_/;
/** Its paper's own brown, deepened: a champion's outline in width. */
const edgeAt = (q: number): FrameEdge => ({
  color: "#4a1608",
  width: (CHAMPION_OUTLINE / SIZE) * q,
});

/** What it is drawn from: each piece of its page, from as many pixels as it
 *  fills at the size `order` places it. */
const partsIn = (scene: Phaser.Scene, order: PoseOrder): RigPart[] => {
  const { key, pieces } = lumiwickPage(scene);
  const sizeOf = placedSizes(order);
  return pieces.map(({ name, q }) => ({
    key: `${key}/${name}`,
    painted: q / (SIZE * sizeOf(name)),
    setShare: (share) =>
      drawFramesAtShare(
        scene.textures.get(key),
        [name],
        share,
        order.edged && HAS_EDGE.test(name) ? edgeAt(q) : undefined,
      ),
  }));
};

/** Have its page ready, then make rigs of it. */
export async function prepareLumiwick(): Promise<RigMaker> {
  await prepaintLumiwick();
  return (scene, depth, made): ComicRig => {
    const layer = scene.add.graphics().setDepth(depth);
    const moves = new TriggeredMove();
    /** The pose it holds, the one before, and since when. */
    let holds: AnimationState | undefined,
      before: AnimationState = "idle",
      since = 0;
    return {
      parts: partsIn(scene, made),
      trigger: (move, now, ms) => moves.play(move, now, ms),
      render({ order, held, mood }, x, y, now, scale, alpha) {
        if (held !== holds) {
          before = holds ?? held;
          holds = held;
          since = now;
        }
        const clock = now / 1000;
        layer
          .setPosition(x, y)
          .setScale(scale * SIZE)
          .setAlpha(alpha);
        paintLumiwick(
          layer,
          lumiwickLook(
            {
              clock,
              held,
              from: before,
              settled: Math.min(1, (now - since) / SETTLE_MS),
              ...moves.at(now, held),
              mood,
              light: order.light ?? EVERYDAY_LIGHT,
            },
            order.facing,
          ),
        );
      },
      destroy: () => layer.destroy(),
    };
  };
}
