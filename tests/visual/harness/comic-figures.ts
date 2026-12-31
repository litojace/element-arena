// A comic's figures as it paints them (story/comic/comic-rig-game.ts):
// where each one's body is round the rig's anchor, in rig units.
import type { SkinLook } from "../../../apps/client/src/creature-design";
import {
  poseKey,
  type PoseBox,
  type PoseOrder,
} from "../../../apps/client/src/story/comic/comic-actors";
import { figureBox } from "../../../apps/client/src/story/comic/figure-box";
import { ComicRigGame } from "../../../apps/client/src/story/comic/comic-rig-game";

export interface FigureAsk {
  who: PoseOrder["who"];
  skin: SkinLook | null;
  pose: PoseOrder["pose"];
  /** Seconds into its pose (1: seated for good). */
  at?: number;
  /** How brightly its lights burn (ComicActor.light). */
  light?: number;
}

/** One painted pose: where the comic takes its body to be, and where the
 *  solid pixels really are (its costume included). */
export interface FigureSeen {
  figure: PoseBox;
  solid: PoseBox;
}

/** Each ask, painted as a comic paints it, in turn. */
export async function comicFigures(
  asks: readonly FigureAsk[],
  zoom = 2,
): Promise<FigureSeen[]> {
  const orders = asks.map((a): PoseOrder => ({
    at: 1,
    ...a,
    facing: "down",
    shell: false,
  }));
  const rigs = await ComicRigGame.boot(orders, zoom);
  try {
    const stills = await rigs.paintStills();
    return orders.map((o) => {
      const { canvas, picture, figure } = stills.get(poseKey(o))!;
      const { width, height } = canvas;
      const { data } = canvas
        .getContext("2d")!
        .getImageData(0, 0, width, height);
      const box = figureBox(data, width)!;
      return {
        figure,
        solid: {
          left: picture.left + box.left / zoom,
          right: picture.left + box.right / zoom,
          top: picture.top + box.top / zoom,
          bottom: picture.top + box.bottom / zoom,
        },
      };
    });
  } finally {
    rigs.destroy();
  }
}
