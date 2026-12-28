// How its two ribbons and its marshmallow are laid in a frame.
import { lerp } from "../kit/color";
import type { LumiStage, Side } from "../lumiwick/skeleton";
import { LEAP_BEATS, PACE } from "./flames";
import { drawingName, drawingOf, holdFor, trailFor } from "./holding";
import { ROASTS, TURNS } from "./mallow";
import { heldBetween, mallowOf } from "./ribbons";
import { HOOP, SIZE, fromBehind, seated } from "./shape";
import { toastingOf } from "./toasting";

type Spot = { x: number; y: number };
/** Where each leaves the hoop in a view, to which side, and how long it looks. */
interface Eye {
  x: number;
  way: 1 | -1;
  long: number;
}
const EYES: Record<Side, Eye>[] = [
  { L: { x: 49, way: 1, long: 1 }, R: { x: -46, way: -1, long: 1 } },
  { L: { x: 47, way: 1, long: 0.94 }, R: { x: -47, way: -1, long: 0.95 } },
  { L: { x: 49, way: 1, long: 0.9 }, R: { x: -42, way: -1, long: 0.9 } },
  { L: { x: -46, way: -1, long: 0.94 }, R: { x: 44, way: 1, long: 0.95 } },
  { L: { x: -46, way: -1, long: 1 }, R: { x: 46, way: 1, long: 1 } },
];
export const holdAt = (view: number, side: Side): Spot =>
  seated({ x: EYES[view][side].x, y: -HOOP.y });

const turned = ({ x, y }: Spot, a: number): Spot => ({
  x: x * Math.cos(a) - y * Math.sin(a),
  y: x * Math.sin(a) + y * Math.cos(a),
});
/** Its trailing arm, from behind the hoop. */
export function layTrail(stage: LumiStage, at: Spot, lift: number) {
  const { P, view, upright, live, place } = stage,
    { way, long } = EYES[view].R,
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
    way * long,
    1,
  );
}
const poseOf = (hold: string) => (hold === "toast" ? "rest" : hold);

/** The arm with the skewer, and the marshmallow on it. */
export function layToast(stage: LumiStage, at: Spot, lift: number) {
  const { P, view, phase, upright, live, place } = stage,
    { way, long } = EYES[view].L,
    { from, to, share } = P.arms!.L,
    { raised, turned: round } = toastingOf(P),
    drawing = raised
      ? drawingOf("toast", "admire", raised)
      : drawingOf(holdFor(from), holdFor(to), share),
    // Over the fire it keeps its hand still.
    rot = way * -lift * (to === "rest" ? 0.6 : 1),
    held = heldBetween(drawing.from, drawing.to, drawing.share),
    tip = mallowOf(held),
    spot = turned({ x: tip.x * SIZE * way * long, y: tip.y * SIZE }, rot),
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
    way * long,
    1,
  );
  if (!fromBehind(view))
    place("eyelet", "eyelet", upright, at.x, at.y, 0, live, 0.8);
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
