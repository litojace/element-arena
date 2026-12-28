/**
 * A champion held still for a sticker: the comic's own rigs
 * (comic-rig-game.ts), and, where a face is one no fight mood has, the same
 * drawing without some of its parts (creature-design.ts): without its eyes
 * for the sticker to look its own way, without a prop that is in the way.
 */
import type { CharacterId } from "@arena/shared";
import type { CreaturePart, Mood } from "../../../creature-design";
import { creatureSvgRenderer } from "../../../creature-design";
import { poseKey, type PoseOrder } from "../../comic/comic-actors";
import { ComicRigGame } from "../../comic/comic-rig-game";

export type Pose = Pick<PoseOrder, "pose" | "at"> &
  Partial<Pick<PoseOrder, "facing" | "shell">> & {
    champion: CharacterId;
    mood?: Mood;
  };

/** A figure's picture, and the box it fills in its own units. */
export interface Figure {
  picture: CanvasImageSource;
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Pixels a rig unit: more than any sticker draws them at. */
const ZOOM = 4;
/** Poses painted at once: the rig game's canvas stays under 4096 px. */
const BATCH = 8;

const order = ({ champion, ...pose }: Pose): PoseOrder => ({
  who: champion,
  skin: null,
  facing: "down",
  shell: false,
  ...pose,
});

/** Paint every pose; the pictures come back in the same order. */
export async function championFigures(poses: readonly Pose[]) {
  const out: Figure[] = [];
  for (let i = 0; i < poses.length; i += BATCH) {
    const batch = poses.slice(i, i + BATCH).map(order);
    const rigs = await ComicRigGame.boot(batch, ZOOM);
    const stills = await rigs.paintStills();
    for (const o of batch) {
      const still = stills.get(poseKey(o));
      if (!still)
        throw new Error(`champion-figure: no still for ${poseKey(o)}`);
      // (All it drew, not the figure alone: the canvas is that size.)
      const { canvas, picture: box } = still;
      out.push({
        picture: canvas,
        left: box.left,
        top: box.top,
        width: box.right - box.left,
        height: box.bottom - box.top,
      });
    }
    rigs.destroy();
  }
  return out;
}

/** A champion from the front, less some of its parts. */
export interface PartsOff {
  champion: CharacterId;
  without: readonly CreaturePart[];
  mood?: Mood;
  /** Its picture's room over the creature's square: a tall flame needs more. */
  above?: number;
}

/** That champion's picture, in the creature's own units. */
export async function figureWithout(order: PartsOff): Promise<Figure> {
  const { champion, without, mood, above = 12 } = order;
  const height = 190 + above;
  const draw = creatureSvgRenderer(champion, "down", mood);
  const svg = draw(undefined, `0 ${-above} 200 ${height}`, [
    ...without,
  ]).replace("<svg ", `<svg width="800" height="${height * 4}" `);
  const picture = new Image();
  picture.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  try {
    await picture.decode();
  } catch {
    throw new Error(
      `champion-figure: ${champion} without ${without.join(", ")} did not decode`,
    );
  }
  return { picture, left: 0, top: -above, width: 200, height };
}
