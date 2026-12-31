// How its two ribbons and its marshmallow are laid in a frame.
import { lerp } from "../kit/color";
import type { LumiStage, Side } from "../lumiwick/skeleton";
import { LEAP_BEATS, PACE } from "./flames";
import { drawingName, drawingOf, holdFor, trailFor } from "./holding";
import { ROASTS, TURNS } from "./mallow";
import { heldBetween, mallowOf } from "./ribbons";
import { HOOP, SHOULDERS, SIZE, around, fromBehind, seated } from "./shape";
import { toastingOf } from "./toasting";

type Spot = { x: number; y: number };
/** Which way each goes from the hoop: its left is to our right as it faces us. */
const wayOf = (view: number, side: Side) =>
  (side === "L") === fromBehind(view) ? -1 : 1;
/** Its shoulder: where the ribbon goes through the hoop. */
export function shoulderAt(view: number, side: Side): Spot {
  const { across, front } = around(view, SHOULDERS[side]);
  return seated({ x: across * HOOP.r, y: front * HOOP.dips * 0.5 - HOOP.y });
}
/** The brass it goes through, on a shoulder this side of the hoop. */
const layEyelet = (
  { view, upright, live, place }: LumiStage,
  side: Side,
  at: Spot,
) =>
  place(
    `eyelet${side}`,
    "eyelet",
    upright,
    at.x,
    at.y,
    0,
    live,
    Math.max(0.5, 0.86 * around(view, SHOULDERS[side]).front ** 0.5 || 0),
  );

const turned = ({ x, y }: Spot, a: number): Spot => ({
  x: x * Math.cos(a) - y * Math.sin(a),
  y: x * Math.sin(a) + y * Math.cos(a),
});
/** Its trailing arm; `near`: its shoulder is on our side of the hoop. */
export function layTrail(
  stage: LumiStage,
  at: Spot,
  lift: number,
  near: boolean,
) {
  const { P, view, upright, live, place } = stage,
    way = wayOf(view, "R"),
    { from, to, share } = P.arms!.R,
    drawing = drawingOf(holdFor(from), holdFor(to), share),
    flutter = (P.flutR - 0.5) * 0.16;
  place(
    "trail",
    `trail_${drawingName({
      from: trailFor(poseOf(drawing.from)),
      to: trailFor(poseOf(drawing.to)),
      share: drawing.share,
    })}`,
    upright,
    at.x,
    at.y,
    way * (flutter - lift),
    live,
    way,
    1,
  );
  if (near) layEyelet(stage, "R", at);
}
const poseOf = (hold: string) => (hold === "toast" ? "rest" : hold);

/**
 * How far out it leans what it holds up, view by view: from behind its paper
 * the marshmallow comes out beyond it, where it can be admired.
 */
const LEANS_OUT = [0, 0, 0.5, 0.28, 0];

/** The arm with the skewer, and the marshmallow on it. */
export function layToast(
  stage: LumiStage,
  at: Spot,
  lift: number,
  near: boolean,
) {
  const { P, view, phase, upright, live, place } = stage,
    way = wayOf(view, "L"),
    { from, to, share } = P.arms!.L,
    { raised, turned: round } = toastingOf(P),
    drawing = raised
      ? drawingOf("toast", "admire", raised)
      : drawingOf(holdFor(from), holdFor(to), share),
    // Over the fire it keeps its hand still.
    rot = way * (raised * LEANS_OUT[view] - lift * (to === "rest" ? 0.6 : 1)),
    held = heldBetween(drawing.from, drawing.to, drawing.share),
    tip = mallowOf(held),
    spot = turned({ x: tip.x * SIZE * way, y: tip.y * SIZE }, rot),
    x = at.x + spot.x,
    y = at.y + spot.y;
  place(
    "hold",
    `hold_${drawingName(drawing)}`,
    upright,
    at.x,
    at.y,
    rot,
    live,
    way,
    1,
  );
  if (near) layEyelet(stage, "L", at);
  // Dropped, it lies on the floor with its own dark under it.
  if (to === "slump")
    place(
      "contactMallow",
      "contact",
      upright,
      x,
      y + 12,
      0,
      share * live,
      0.34,
      0.5,
    );
  const grown = P.turned ?? 1,
    roast = (chapter: number, alpha: number) => {
      if (alpha < 0.01) return;
      const name = ROASTS[chapter - 1];
      if (name === "black")
        place(
          "ablaze",
          `ablaze_${Math.floor(P.clock * PACE) % LEAP_BEATS}`,
          upright,
          x,
          y - 4,
          P.curlRot,
          alpha,
          way * lerp(0.9, 1.1, P.flare),
          lerp(1, 1.2, P.flare),
        );
      place(
        `mallow${chapter}`,
        `mallow_${name}_${Math.floor(round * TURNS) % TURNS}`,
        upright,
        x,
        y,
        way > 0 ? tip.turn + rot : -tip.turn + rot,
        alpha,
        way,
        1,
      );
    };
  roast(phase, live * grown);
  if (phase > 1) roast(phase - 1, live * (1 - grown));
}
