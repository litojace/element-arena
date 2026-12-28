/**
 * The construction under a figure, as thin lines over the picture: its torso
 * and the lowest quarter of it, the ground its bottom or its soles are on, and
 * each limb a scene bends, from its joint. For looking (`stills.mts
 * --construction`, check-seats.mts), never in the film.
 */
import { placeOf, type Point } from "./arms";
import { GROUND } from "./legs";
import type { Torso } from "./figures";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

const COLORS = {
  torso: "#1f4fff",
  quarter: "rgba(31,79,255,.22)",
  ground: "#111",
  leg: "#ff1f6b",
  arm: "#00a35a",
} as const;

/** A figure in this frame, and where in the picture its place's units were. */
export interface Built {
  p: Placed;
  view: DOMMatrix;
  /** Of a body its rig did not draw; no ground is under it. */
  torso?: Torso;
}
/** Those of a whole frame, over all of it. */
export function drawConstructions(studio: Studio, built: readonly Built[]) {
  const { c } = studio;
  for (const { p, view, torso } of built) {
    c.save();
    c.setTransform(view);
    drawConstruction(studio, p, torso);
    c.restore();
  }
}

export function drawConstruction(studio: Studio, p: Placed, own?: Torso) {
  const { c, figures } = studio,
    s = studio.sizeOf(p),
    { bottom, high, back, belly, turn } = own ?? figures.torso(p.id),
    ahead = figures.facing(p.id) === "left" ? -1 : 1;
  c.save();
  c.lineWidth = 0.7 * s;
  c.lineCap = "round";
  // The torso: an egg from its bottom up.
  const seat = placeOf(studio, p, bottom);
  c.save();
  c.translate(seat.x, seat.y);
  c.rotate(turn + (p.turn ?? 0));
  c.scale(s, s);
  const egg = new Path2D();
  egg.ellipse(
    (ahead * (belly - back)) / 2,
    -high / 2,
    (back + belly) / 2,
    high / 2,
    0,
    0,
    7,
  );
  c.save();
  c.clip(egg);
  c.fillStyle = COLORS.quarter;
  c.fillRect(-40, -high / 4, 80, high);
  c.restore();
  c.lineWidth = 0.7;
  c.strokeStyle = COLORS.torso;
  c.setLineDash([1.6, 1.4]);
  c.stroke(egg);
  c.restore();
  if (!own) {
    const y = p.y + GROUND * s;
    c.strokeStyle = COLORS.ground;
    c.beginPath();
    c.moveTo(p.x - 26 * s, y);
    c.lineTo(p.x + 26 * s, y);
    c.stroke();
  }
  // Its limbs: joint, bend, end.
  const dot = ({ x, y }: Point, r: number, color: string) => {
    c.fillStyle = "#fff";
    c.strokeStyle = color;
    c.beginPath();
    c.arc(x, y, r * s, 0, 7);
    c.fill();
    c.stroke();
  };
  for (const { who, part, joints } of studio.limbsDrawn) {
    if (who !== p.id) continue;
    const color = part.startsWith("leg") ? COLORS.leg : COLORS.arm;
    c.strokeStyle = color;
    c.beginPath();
    joints.forEach(({ x, y }, i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
    joints.forEach((at, i) => dot(at, i ? 0.7 : 1.3, color));
  }
  c.restore();
}
