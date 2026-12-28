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
  /**
   * Each place, in rig units from the joint `part` turns on, and how far the
   * picture turns there, radians clockwise.
   */
  at: readonly { x: number; y: number; flip: boolean; turn: number }[];
}

/** A place in a look's drawing (art units). */
interface Spot {
  x: number;
  y: number;
  flip: boolean;
  turn: number;
}
type Box = NonNullable<ReturnType<typeof measuredBox>>;

const middleHeight = ([, y, , h]: Box) => y + h / 2;

/** How far down the head's edge a tip lies, in art units (its picture's). */
const TIP_LENGTH = 12;

/**
 * The head's two edges, seen from behind, as high as its eyes in front, each
 * with the way it runs there: an arm's tip lies along it.
 */
function edgesOf(champion: CharacterId, eyesInFront: Box): Spot[] {
  const y = middleHeight(eyesInFront);
  const across = (at: number) =>
    headSpan({ id: champion, side: 0, back: true }, at);
  const here = across(y),
    below = across(y + TIP_LENGTH);
  return here.map((x, side) => {
    const out = side === 0 ? -1 : 1;
    // Never away from the head, where cheek fur stands out below it.
    const inward = Math.max(0, (x - below[side]) * out);
    return {
      x,
      y,
      flip: side === 0,
      turn: Math.atan2(inward, TIP_LENGTH) * out,
    };
  });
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
    const at = spots.map(({ x, y, flip, turn }) => ({
      x: (x - (box[0] + originX * box[2])) / ART_PER_RIG_UNIT,
      y: (y - (box[1] + originY * box[3])) / ART_PER_RIG_UNIT,
      flip,
      turn,
    }));
    return { part, width, at };
  };
  if (facing === "up") return on("head", edgesOf(champion, front));
  const eyes = measuredBox(look, facing, "eyes");
  if (!eyes) return undefined;
  const x = eyes[0] + eyes[2] / 2;
  return on("eyes", [
    { x, y: middleHeight(eyes), flip: facing === "right", turn: 0 },
  ]);
}
