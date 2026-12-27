/** One figure with the arms its scene bends: put down in the rig's own order
 *  of parts, so an arm goes behind its head as the game's own does. The same
 *  in every place. */
import type { CharacterId } from "@arena/shared";
import type { Part } from "../../../apps/client/src/animation/assets";
import type { Arms } from "../props/arms";
import {
  bendArm,
  placeOf,
  type ArmLayer,
  type ArmPart,
  type Point,
} from "./arms";
import type { FigurePose } from "./figures";
import { ALL_PARTS } from "./parts-shown";
import type { Placed, ScenePicture } from "./stage";
import type { Studio } from "./studio";

/** What a place tells the film of its cast: the rig's own arm is out of sight
 *  while the scene bends one in its stead. */
export const castOf = (stage: {
  placedAt(t: number): readonly Placed[];
  poseAt(t: number, id: CharacterId): FigurePose;
}): Pick<ScenePicture, "poseAt" | "castAt"> => ({
  castAt: (t) => stage.placedAt(t).map((p) => p.id),
  poseAt(t, id) {
    const pose = stage.poseAt(t, id),
      arms = stage.placedAt(t).find((p) => p.id === id)?.arms;
    if (!arms?.length) return pose;
    return {
      ...pose,
      only: (pose.only ?? ALL_PARTS).filter(
        (part) => !arms.some((it) => it.arm === part),
      ),
    };
  },
});

function drawArms(studio: Studio, arms: Arms, p: Placed, layer: ArmLayer) {
  for (const pose of p.arms ?? [])
    if ((pose.layer ?? "own") === layer) {
      const bent = bendArm(studio, p, pose);
      studio.armsDrawn.push({ ...bent, arm: pose.arm });
      arms.draw(studio.c, bent, pose.nut);
    }
}
/** The middle of what sits on its brow, from its neck, in rig units. */
export const BROW = { x: 0, y: -31 } as const;
/** The body, the tail behind it and the goggles on it: turned as asked. */
export function drawFigure(studio: Studio, arms: Arms, p: Placed) {
  const { flame, tail } = p.turned ?? {};
  if (tail)
    drawTurned(studio, p, "tail", studio.figures.joint(p.id, "tail"), tail);
  drawBody(
    studio,
    arms,
    p,
    p.turned
      ? ALL_PARTS.filter((part) => !(p.turned as Turned)[part])
      : ALL_PARTS,
  );
  if (flame) drawTurned(studio, p, "flame", browOf(studio, p), flame);
}
type Turned = Partial<Record<Part, number>>;
function browOf(studio: Studio, p: Placed) {
  const neck = studio.figures.joint(p.id, "head");
  return {
    x: neck.x - Math.sin(neck.turn) * BROW.y,
    y: neck.y + Math.cos(neck.turn) * BROW.y,
  };
}
/** One part, turned `by` radians `about` a place on its body. */
function drawTurned(
  studio: Studio,
  p: Placed,
  part: Part,
  about: Point,
  by: number,
) {
  const { c, figures } = studio,
    at = placeOf(studio, p, about);
  figures.drawOnly([part], { asPosed: true });
  c.save();
  c.translate(at.x, at.y);
  c.rotate(by);
  c.translate(-at.x, -at.y);
  studio.drawCell(p);
  c.restore();
  figures.drawAgain();
}
/** Those `parts`, and the arms among them. */
function drawBody(
  studio: Studio,
  arms: Arms,
  p: Placed,
  parts: readonly Part[],
) {
  const own = (p.arms ?? []).filter((it) => (it.layer ?? "own") === "own");
  drawArms(studio, arms, p, "behind");
  if (!own.length && parts === ALL_PARTS) {
    studio.drawCell(p);
    return;
  }
  // Each is drawn after what the rig has under that arm.
  const { figures } = studio,
    order = figures.order(p.id).filter((part) => parts.includes(part));
  let from = 0;
  const upTo = (end: number) => {
    const next = order.slice(from, end);
    if (!next.length) return;
    figures.drawOnly(next, { asPosed: true });
    studio.drawCell(p);
    from = end;
  };
  const at = (arm: ArmPart) => order.indexOf(arm);
  for (const pose of [...own].sort((a, b) => at(a.arm) - at(b.arm))) {
    upTo(at(pose.arm));
    drawArms(studio, arms, { ...p, arms: [pose] }, "own");
  }
  upTo(order.length);
  figures.drawAgain();
}
/** The arms laid over all of it: after the bag it holds, or the box or table
 *  it stands behind. */
export const drawArmsOver = (studio: Studio, arms: Arms, p: Placed) =>
  drawArms(studio, arms, p, "over");
/** Those that come out from behind the bag. */
export const drawArmsRound = (studio: Studio, arms: Arms, p: Placed) =>
  drawArms(studio, arms, p, "round");
