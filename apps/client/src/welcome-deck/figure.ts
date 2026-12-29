/**
 * A crew member as a few still pictures of the game's own drawing: from the
 * front its body (with its arms down, and without the ones it waves), head,
 * open eyes, laughing eyes and raised arms; and the whole of it from the
 * side, to walk and talk. The browser paints each once; the stylesheet and
 * acts.ts then only move, turn and show them, so the compositor does the
 * work. A picture is cropped to what it holds (animation/rig-bounds.ts):
 * whole canvases for ten champions would be several times the memory.
 */
import type { CharacterId } from "@arena/shared";
import { creatureParts, frontPartOrder } from "../art/creature-part-order";
import { partLayout } from "../animation/assets";
import type { Box } from "../animation/rig-bounds";
import type { Facing } from "../animation/controller";
import {
  type AnyMood,
  type CreaturePart,
  creatureSvgRenderer,
} from "../creature-design";
import type { CrewMember } from "./crew";

export type Piece =
  | "body"
  | "body-waving"
  | "head"
  | "eyes"
  /** Its laughing eyes; turned over, the lids of a blink, as in a fight
   *  (animation/closed-lids.ts). */
  | "glad"
  | "arm-left"
  | "arm-right"
  /** What hangs round the neck, over a raised arm's shoulder. */
  | "collar"
  | "side";
export interface Layer {
  piece: Piece;
  src: string;
  /** What it holds, and the point it turns about, in the art's units. */
  box: Box;
  joint: readonly [x: number, y: number];
}
/** Where a champion's feet meet the ground in its drawing. */
export const FEET: readonly [x: number, y: number] = [100, 176];
/** Where a head turns on its body. */
const NECK = [100, 122] as const;
/** A raised arm turns in a circle this wide about its shoulder. */
const REACH = 58;

const HEAD: readonly CreaturePart[] = [
  "earFar",
  "head",
  "ears",
  "flame",
  "hat",
];
const SHADOW = /<ellipse class="fighter-shadow"[^>]*\/>/;

/** Its pictures, from far to near. */
export function crewLayers({ id, waves }: CrewMember): Layer[] {
  const order = frontPartOrder(id);
  const arms: Partial<Record<CreaturePart, Piece>> = {
    ...(waves === "left" || waves === "both" ? { armL: "arm-left" } : {}),
    ...(waves === "right" || waves === "both" ? { armR: "arm-right" } : {}),
  };
  const onHead = (part: CreaturePart) => HEAD.includes(part) || part === "eyes";
  const torso = order.filter(
    (part) => !onHead(part) && !(waves && part === "scarf"),
  );
  const front = (piece: Piece, parts: CreaturePart[], mood?: AnyMood) =>
    still(id, "down", piece, parts, mood);
  return [
    front("body", torso),
    ...(waves
      ? front(
          "body-waving",
          torso.filter((part) => !arms[part]),
        )
      : []),
    front(
      "head",
      order.filter((part) => HEAD.includes(part)),
    ),
    front("eyes", ["eyes"]),
    front("glad", ["eyes"], "happy"),
    ...Object.entries(arms).map(([part, piece]) =>
      raisedArm(id, part as CreaturePart, piece),
    ),
    ...(waves ? front("collar", ["scarf"]) : []),
    still(id, "left", "side", creatureParts, "happy"),
  ].flat();
}

/** One piece of the drawing at rest: none when its parts draw nothing. */
function still(
  id: CharacterId,
  facing: Facing,
  piece: Piece,
  parts: readonly CreaturePart[],
  mood: AnyMood = "normal",
): Layer[] {
  const box = boxAround(id, parts, facing);
  if (!box) return [];
  const joint =
    parts.length < creatureParts.length && onNeck(piece) ? NECK : FEET;
  return [
    { piece, box, joint, src: picture({ id, facing, mood, parts, box }) },
  ];
}
const onNeck = (piece: Piece) =>
  piece === "head" || piece === "eyes" || piece === "glad";

function raisedArm(id: CharacterId, part: CreaturePart, piece: Piece): Layer {
  const at = partLayout(id, part);
  const joint = [at.x * 2 + 100, at.y * 2 + 130] as const;
  // All it can touch as it turns.
  const box: Box = [joint[0] - REACH, joint[1] - REACH, REACH * 2, REACH * 2];
  return {
    piece,
    box,
    joint,
    src: picture({ id, facing: "down", parts: [part], box, arms: "raised" }),
  };
}

/** The box round everything these parts draw. */
function boxAround(
  id: CharacterId,
  parts: readonly CreaturePart[],
  facing: Facing,
): Box | null {
  const boxes = parts
    .map((part) => partLayout(id, part, facing).box)
    // A part that draws nothing leaves only its joint.
    .filter(([, , w, h]) => w > 2 || h > 2);
  if (!boxes.length) return null;
  const x = Math.min(...boxes.map((b) => b[0])),
    y = Math.min(...boxes.map((b) => b[1]));
  return [
    x,
    y,
    Math.max(...boxes.map((b) => b[0] + b[2])) - x,
    Math.max(...boxes.map((b) => b[1] + b[3])) - y,
  ];
}

interface Order {
  id: CharacterId;
  facing: Facing;
  mood?: AnyMood;
  parts: readonly CreaturePart[];
  box: Box;
  arms?: "rest" | "raised";
}
/** Those parts alone, in the drawing's own places, as an image's address. */
function picture({ id, facing, mood = "normal", parts, box, arms }: Order) {
  const [x, y, w, h] = box;
  const svg = creatureSvgRenderer(
    id,
    facing,
    mood,
    null,
    false,
    arms ?? "rest",
  )(
    undefined,
    `${x} ${y} ${w} ${h}`,
    creatureParts.filter((part) => !parts.includes(part)),
  )
    .replace(SHADOW, "")
    .replace("<svg ", `<svg width="${w * 3}" height="${h * 3}" `);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
