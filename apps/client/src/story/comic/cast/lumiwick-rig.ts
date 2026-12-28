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
import { lumiwickPieces } from "../../../boss-lumiwick-paint";
import {
  LUMI_ATLAS,
  paintLumiwick,
  prepaintLumiwick,
  prewarmLumiwick,
} from "../../../boss-lumiwick-rig";
import { ANGLE } from "../comic-actors";
import type { ComicRig, RigMaker, RigPart } from "./guest";
import { lumiwickAt } from "./lumiwick-pose";
import { TriggeredMove } from "./triggered-move";

/** Of its size in the raid: all of it, curl to flame, in one cell. */
const SIZE = 0.6;
/** How long it takes to go from one held pose to the next. */
const SETTLE_MS = 700;

/** Nothing of a fight: calm, whole, in the air. */
const AT_PEACE = {
  phase: 1,
  gilded: false,
  reduced: false,
  flight: 1,
  windup: 0,
  castAge: 99,
  exposed: false,
  groundAge: 99,
  takeoffAge: 99,
  stagger: false,
  hurt: 0,
  dead: false,
  deadAge: 0,
  roarAge: 99,
} as const;

/** Its pieces, by how finely each was painted (atlas px a raid unit). */
const piecesByDetail = () => {
  const names = new Map<number, string[]>();
  for (const { name, q } of lumiwickPieces())
    names.set(q, [...(names.get(q) ?? []), name]);
  return names;
};

/** What has an edge when it is far off: its shape, not its face or its light. */
const HAS_EDGE = /^(body|arm|curl)_/;
/** Its paper's own brown, deepened: a champion's outline in width. */
const edgeAt = (q: number): FrameEdge => ({
  color: "#4a1608",
  width: (CHAMPION_OUTLINE / SIZE) * q,
});

/** What it is drawn from: its atlas, in one part a level of detail. */
const partsIn = (scene: Phaser.Scene, isEdged = false): RigPart[] =>
  [...piecesByDetail()].map(([q, names]) => {
    const edge = isEdged ? names.filter((n) => HAS_EDGE.test(n)) : [];
    const plain = names.filter((n) => !edge.includes(n));
    return {
      key: `${LUMI_ATLAS}@${q}`,
      painted: q / SIZE,
      setShare(share) {
        const atlas = scene.textures.get(LUMI_ATLAS);
        drawFramesAtShare(atlas, plain, share);
        drawFramesAtShare(atlas, edge, share, edgeAt(q));
      },
    };
  });

/** Paint its atlas, then make rigs of it. */
export async function prepareLumiwick(): Promise<RigMaker> {
  prepaintLumiwick();
  return (scene, depth, { edged }): ComicRig => {
    prewarmLumiwick(scene);
    const layer = scene.add.graphics().setDepth(depth);
    const moves = new TriggeredMove();
    /** The pose it holds, the one before, and since when. */
    let holds: AnimationState | undefined,
      before: AnimationState = "idle",
      since = 0;
    return {
      parts: partsIn(scene, edged),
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
        paintLumiwick(layer, {
          ...AT_PEACE,
          x: 0,
          y: 0,
          angle: ANGLE[order.facing],
          clock,
          pose: lumiwickAt({
            clock,
            held,
            from: before,
            settled: Math.min(1, (now - since) / SETTLE_MS),
            ...moves.at(now, held),
            mood,
            light: order.light ?? 0.5,
          }),
        });
      },
      destroy: () => layer.destroy(),
    };
  };
}
