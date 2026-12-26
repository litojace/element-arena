/**
 * A champion in a pose: the game's own layered art (creatureSvg) with its
 * parts turned round the joints the match rig uses (animation/assets.ts
 * partLayout), so arms, legs, tail and head can act out a move.
 */
import type { CharacterId } from "../../packages/shared/src/index";
import {
  creatureSvg,
  type Mood,
  type SkinLook,
} from "../../apps/client/src/creature-design";
import { partLayout } from "../../apps/client/src/animation/assets";

export type PosePart =
  | "head"
  | "body"
  | "armL"
  | "armR"
  | "legL"
  | "legR"
  | "tail"
  | "wings"
  | "flame"
  | "ears"
  | "earFar";
/** Degrees per part (clockwise in the art), and a nudge in art units. */
export type Pose = Partial<
  Record<PosePart, number | { r?: number; dx?: number; dy?: number }>
>;

const CLASS: Record<PosePart, string> = {
  head: "head",
  body: "torso",
  armL: "armL",
  armR: "armR",
  legL: "legL",
  legR: "legR",
  tail: "tail",
  wings: "wings",
  flame: "flame",
  ears: "ears",
  earFar: "earFar",
};
/** Parts that ride the head: they turn with it, round its joint. */
const FACE: PosePart[] = ["ears", "earFar", "flame"];

export function posedSvg(
  id: CharacterId,
  dir: "down" | "left" | "up",
  mood: Mood,
  pose: Pose,
  look: SkinLook | null = null,
) {
  let svg = creatureSvg(id, dir, undefined, undefined, mood, look);
  const joint = (p: PosePart) => {
    const l = partLayout(id, p as any, dir, look);
    return [l.x * 2 + 100, l.y * 2 + 130];
  };
  const head = pose.head;
  for (const p of Object.keys(CLASS) as PosePart[]) {
    let spec = pose[p];
    // The face rides the head: its turn first, round the head's joint.
    if (FACE.includes(p) && head !== undefined && spec === undefined) spec = 0;
    if (spec === undefined) continue;
    const s = typeof spec === "number" ? { r: spec } : spec;
    const [px, py] = joint(p);
    let t = `translate(${s.dx ?? 0} ${s.dy ?? 0}) rotate(${s.r ?? 0} ${px.toFixed(1)} ${py.toFixed(1)})`;
    if (FACE.includes(p) && head !== undefined) {
      const h = typeof head === "number" ? { r: head } : head;
      const [hx, hy] = joint("head");
      t = `translate(${h.dx ?? 0} ${h.dy ?? 0}) rotate(${h.r ?? 0} ${hx.toFixed(1)} ${hy.toFixed(1)}) ${t}`;
    }
    svg = svg.replace(
      new RegExp(`<g class="fighter-${CLASS[p]}">`, "g"),
      `<g class="fighter-${CLASS[p]}" transform="${t}">`,
    );
  }
  // The eyes ride the head too.
  if (head !== undefined) {
    const h = typeof head === "number" ? { r: head } : head;
    const [hx, hy] = joint("head");
    svg = svg.replace(
      /<g class="fighter-eyes">/g,
      `<g class="fighter-eyes" transform="translate(${h.dx ?? 0} ${h.dy ?? 0}) rotate(${h.r ?? 0} ${hx.toFixed(1)} ${hy.toFixed(1)})">`,
    );
  }
  return svg;
}
