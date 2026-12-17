import { type CharacterId } from "@arena/shared";
import {
  creatureSvg,
  groundEllipse,
  proportioned,
  type CreaturePart,
  type SkinLook,
} from "./creature-design";
import { profilePivot, profileViewBox } from "./creature-profile";
import { scopeIds } from "./fighter-art";
import { groundDrop } from "./ground";

/** The parts the run swings (server-connection.css), each about its joint. */
const SWUNG: readonly CreaturePart[] = ["armL", "armR", "legL", "legR", "tail"];

/**
 * Each swung part's joint in the drawing's own units (the shoulder, the hip,
 * the tail's root): the battle rig's pivots (creature-profile.ts), through
 * the same chibi proportions as the drawing. The run turns the part about
 * this point (`transform-box: view-box`), so an arm swings from its
 * shoulder. It used to turn about a point of the part's own box (50% 14%);
 * an arm's box reaches in under the torso, so that point sat off the
 * shoulder and the swing threw the paw clear of the body (owner, 28 Nov).
 */
export function runnerJoints(id: CharacterId) {
  const joints: Partial<Record<CreaturePart, [number, number]>> = {};
  for (const part of SWUNG) {
    const at = profilePivot(id, "right", part);
    if (at) {
      const [x, y] = proportioned(part, ...at);
      joints[part] = [+x.toFixed(2), +y.toFixed(2)];
    }
  }
  return joints;
}

/**
 * The runner's leg, hip to paw, as a share of the drawing's height (so of
 * the runner's on screen): its stride is measured in these
 * (startup-runner-gait.ts). From the drawing's own hip (the rig's pivot)
 * and the ground its paws stand on (creature-design.ts groundEllipse).
 */
export function runnerLeg(id: CharacterId) {
  const hip = proportioned("legL", ...profilePivot(id, "right", "legL")!)[1];
  const paws = groundEllipse(id).cy - groundDrop(id);
  const height = Number(profileViewBox(id, "right").split(" ")[3]);
  return (paws - hip) / height;
}

/**
 * The runner on the startup bar (the owner's idea, 27 Nov 2026): the
 * player's fighter in the game's own side view, facing right, in the skin
 * it wears. It stands at the end of the bar's fill and runs while the bar
 * moves (startup-runner-motion.ts moves it and swings its parts; the pose
 * is CSS on the drawing's parts, server-connection.css). The drawing is the
 * battle rig's profile art (creature-design.ts), so every champion and
 * skin has one and nothing is downloaded for it. Without the drawing's
 * floor shadow (owner, 17 Dec): it stands on the bar, not on a floor.
 */
export function runnerMarkup(id: CharacterId, look?: SkinLook | null) {
  let svg = creatureSvg(id, "right", undefined, undefined, "normal", look);
  svg = svg.replace(/<ellipse class="fighter-shadow"[^>]*\/>/, "");
  for (const [part, [x, y]] of Object.entries(runnerJoints(id)))
    svg = svg.replace(
      `<g class="fighter-${part}">`,
      `<g class="fighter-${part}" style="--joint: ${x}px ${y}px">`,
    );
  return scopeIds(svg, "startup");
}

/** Which drawing a fighter and its look need: redrawn only when it changes. */
export const runnerKey = (id: CharacterId, look?: SkinLook | null) =>
  `${id}:${look?.skin ?? ""}:${look?.stage ?? ""}`;
