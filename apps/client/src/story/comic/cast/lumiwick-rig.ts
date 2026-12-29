/**
 * Lumiwick drawn in a comic: the raid's rig and placements
 * (boss-lumiwick-rig.ts), posed by the comic's data (lumiwick-pose.ts)
 * instead of a fight.
 */
import type { AnimationState } from "../../../animation/controller";
import { CHAMPION_OUTLINE } from "../../../art-outline";
import { paintLumiwick, readyAtlas } from "../../../boss-lumiwick-rig";
import { LUMI_SCALE } from "../../../boss-lumiwick";
import { ANGLE } from "../comic-actors";
import type { ComicRig, RigMaker } from "./guest";
import { lumiwickAt } from "./lumiwick-pose";
import { fromItsPage, type PageEdge } from "./page-art";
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

/** Its dark edge when it is far off: round its shape, not its face or its
 *  light; its paper's own brown, deepened, and a champion's outline in width. */
const EDGE: PageEdge = {
  on: /^(cloth|bowl|cap|pennant|hold|trail)/,
  at: (q) => ({
    color: "#4a1608",
    width: (CHAMPION_OUTLINE / (SIZE * LUMI_SCALE)) * q,
  }),
};

/** Paint its atlas, then make rigs of it. */
export async function prepareLumiwick(): Promise<RigMaker> {
  const placeAtlas = await readyAtlas();
  return (scene, depth, { edged }): ComicRig => {
    placeAtlas(scene);
    const layer = scene.add.graphics().setDepth(depth);
    const moves = new TriggeredMove();
    /** The pose it holds, the one before, and since when. */
    let holds: AnimationState | undefined,
      before: AnimationState = "idle",
      since = 0;
    const rig: ComicRig = {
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
    return fromItsPage(
      rig,
      scene,
      "emberwing",
      SIZE * LUMI_SCALE,
      edged && EDGE,
    );
  };
}
