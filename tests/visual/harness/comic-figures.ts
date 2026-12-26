// A comic's figures as it paints them (story/comic/comic-rig-game.ts):
// where each one's body is round the rig's anchor, in rig units.
import type { CharacterId } from "@arena/shared";
import type { SkinLook } from "../../../apps/client/src/creature-design";
import {
  poseKey,
  type PoseBox,
  type PoseOrder,
} from "../../../apps/client/src/story/comic/comic-actors";
import { figureBox } from "../../../apps/client/src/story/comic/figure-box";
import { ComicRigGame } from "../../../apps/client/src/story/comic/comic-rig-game";

export interface FigureAsk {
  who: CharacterId;
  skin: SkinLook | null;
  pose: "idle" | "sit";
}

/** One painted pose: where the comic takes its body to be, and where the
 *  solid pixels really are (its costume included). */
export interface FigureSeen {
  figure: PoseBox;
  solid: PoseBox;
}

/** Each ask, painted as a comic paints it (seated for good), in turn. */
export async function comicFigures(
  asks: readonly FigureAsk[],
  zoom = 2,
): Promise<FigureSeen[]> {
  const orders = asks.map((a): PoseOrder => ({
    ...a,
    at: 1,
    facing: "down",
    shell: false,
  }));
  const rigs = await ComicRigGame.boot(orders, zoom);
  try {
    const stills = rigs.paintStills();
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
