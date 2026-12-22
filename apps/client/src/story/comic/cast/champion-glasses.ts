/**
 * Where a pair of sunglasses lies on a champion (cast/sunglasses.ts), from
 * its own measured art in every look: over its eyes, or from behind at its
 * head's two edges, as high as its eyes are in front.
 */
import type { CharacterId } from "@arena/shared";
import { partLayout, skinSuffix } from "../../../animation/assets";
import { measuredBox } from "../../../animation/rig-bounds";
import type { SkinLook } from "../../../creature-design";
import { headSpan } from "../../../skins/head-fit";
import type { PoseOrder } from "../comic-actors";
import { ART_PER_RIG_UNIT } from "./guest";

export interface ChampionGlasses {
  /** The part they lie right over and move with. */
  part: "eyes" | "head";
  /** Across both eyes seen from the front, in rig units. */
  width: number;
  /** Each place, in rig units from the joint `part` turns on. */
  at: readonly { x: number; y: number; flip: boolean }[];
}

/** A place in a look's drawing (art units). */
interface Spot {
  x: number;
  y: number;
  flip: boolean;
}
type Box = NonNullable<ReturnType<typeof measuredBox>>;

const middleHeight = ([, y, , h]: Box) => y + h / 2;

/** The head's two edges, seen from behind, as high as its eyes in front. */
function edgesOf(champion: CharacterId, eyesInFront: Box): Spot[] {
  const y = middleHeight(eyesInFront);
  const [left, right] = headSpan({ id: champion, side: 0, back: true }, y);
  return [
    { x: left, y, flip: true },
    { x: right, y, flip: false },
  ];
}

/** None if this look's eyes were never measured. */
export function glassesOnChampion(
  champion: CharacterId,
  facing: PoseOrder["facing"],
  skin: SkinLook | null,
): ChampionGlasses | undefined {
  const look = champion + skinSuffix(champion, skin);
  const front = measuredBox(look, "down", "eyes");
  if (!front) return undefined;
  const width = front[2] / ART_PER_RIG_UNIT;
  const on = (part: ChampionGlasses["part"], spots: Spot[]) => {
    const { box, originX, originY } = partLayout(champion, part, facing, skin);
    const at = spots.map(({ x, y, flip }) => ({
      x: (x - (box[0] + originX * box[2])) / ART_PER_RIG_UNIT,
      y: (y - (box[1] + originY * box[3])) / ART_PER_RIG_UNIT,
      flip,
    }));
    return { part, width, at };
  };
  if (facing === "up") return on("head", edgesOf(champion, front));
  const eyes = measuredBox(look, facing, "eyes");
  if (!eyes) return undefined;
  const x = eyes[0] + eyes[2] / 2;
  return on("eyes", [{ x, y: middleHeight(eyes), flip: facing === "right" }]);
}
