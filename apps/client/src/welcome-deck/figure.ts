/**
 * A crew member as a few still pictures of the game's own drawing, back to
 * front: its body, its head, its open eyes and their lids, an arm held up.
 * The browser paints each once; the stylesheet then only moves, turns and
 * fades them, so the compositor does all the work. A picture is cropped to
 * what it holds (animation/rig-bounds.ts): whole canvases for ten champions
 * would be ten times the memory.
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
import { profilePartOrder } from "../creature-profile";
import type { CrewMember } from "./crew";

export type Moves =
  | "body"
  | "head"
  | "eyes"
  | "lids"
  | "arm-left"
  | "arm-right"
  /** What hangs round the neck, over a raised arm's shoulder. */
  | "collar";
export interface Layer {
  moves: Moves;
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

/** Where each part goes, and the layers from far to near. An arm held up
 *  passes before the face, its shoulder under what hangs round the neck. */
const FAR_TO_NEAR: readonly Moves[] = [
  "body",
  "head",
  "eyes",
  "arm-left",
  "arm-right",
  "collar",
];
function movesOf(part: CreaturePart, { blinks, waves }: CrewMember): Moves {
  if (part === "armL" && (waves === "left" || waves === "both"))
    return "arm-left";
  if (part === "armR" && (waves === "right" || waves === "both"))
    return "arm-right";
  if (part === "scarf" && waves) return "collar";
  if (part === "eyes") return blinks ? "eyes" : "head";
  return HEAD.includes(part) ? "head" : "body";
}

export function crewLayers(member: CrewMember): Layer[] {
  const { id, facing = "down", blinks } = member;
  const mood: AnyMood = blinks ? "normal" : "happy";
  const order =
    facing === "down" ? frontPartOrder(id, mood) : profilePartOrder(facing, id);
  return FAR_TO_NEAR.flatMap((moves) => {
    const parts = order.filter((part) => movesOf(part, member) === moves);
    if (!parts.length) return [];
    const raised = moves === "arm-left" || moves === "arm-right";
    const joint = raised
      ? jointOf(id, parts[0]!, facing)
      : moves === "body" || moves === "collar"
        ? FEET
        : NECK;
    const box = raised ? reachOf(joint) : boxAround(id, parts, facing);
    if (!box) return [];
    const drawn = (as: AnyMood) =>
      picture(id, facing, as, parts, box, raised ? "raised" : "rest");
    const layer: Layer = { moves, box, joint, src: drawn(mood) };
    // A blink's lid is the happy eyes' arc turned over, as in a fight
    // (animation/closed-lids.ts).
    return moves === "eyes"
      ? [layer, { ...layer, moves: "lids" as const, src: drawn("happy") }]
      : [layer];
  });
}

/** All a raised arm can touch as it turns about its shoulder. */
const reachOf = ([x, y]: Layer["joint"]): Box => [
  x - REACH,
  y - REACH,
  REACH * 2,
  REACH * 2,
];

function jointOf(id: CharacterId, part: CreaturePart, facing: Facing) {
  const at = partLayout(id, part, facing);
  return [at.x * 2 + 100, at.y * 2 + 130] as const;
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

/** Those parts alone, in the drawing's own places, as an image's address. */
function picture(
  id: CharacterId,
  facing: Facing,
  mood: AnyMood,
  parts: readonly CreaturePart[],
  [x, y, w, h]: Box,
  arms: "rest" | "raised",
) {
  const svg = creatureSvgRenderer(
    id,
    facing,
    mood,
    null,
    false,
    arms,
  )(
    undefined,
    `${x} ${y} ${w} ${h}`,
    creatureParts.filter((part) => !parts.includes(part)),
  )
    .replace(SHADOW, "")
    .replace("<svg ", `<svg width="${w * 3}" height="${h * 3}" `);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
