// How each part of it is laid in a frame.
import { clamp, lerp } from "../kit/color";
import { GROUND_H } from "../../boss-lumiwick";
import { type LumiParts, type LumiStage } from "../lumiwick/skeleton";
import { holdAt, layComb, layRoot } from "./arm-parts";
import { GILT_GLOW } from "./gilt";
import { RIM_Y, layAir, layHair } from "./hair-parts";
import { CHARM, fromBehind, placeIn } from "./shape";

/** From its crown to the tip its effects are drawn from: today's. */
const TIP = -31;
/** How long its tassel is, from the hem. */
const TASSEL_LONG = 40;

/** A point of its body as it is squashed about its hem. */
const squashed = (
  { P, sy, hemY }: LumiStage,
  at: { x: number; y: number },
) => ({
  x: at.x * P.sx,
  y: hemY + (at.y - hemY) * sy,
});
function layPaper(stage: LumiStage) {
  const { P, view, phase, live, body, place } = stage,
    turned = P.turned ?? 1,
    burns = (chapter: number, alpha: number) => {
      if (chapter > 1)
        place(
          `burns${chapter}`,
          `burns_${view}_${chapter}`,
          body,
          0,
          0,
          0,
          live * alpha,
        );
    };
  if (P.dim < 0.99) place("body", `paper_${view}_lit`, body, 0, 0, 0, live);
  if (P.dim > 0.01)
    place("dim", `paper_${view}_out`, body, 0, 0, 0, P.dim * live);
  if (turned < 0.99) burns(phase - 1, 1 - turned);
  burns(phase, turned);
  const heat =
    ((P.gilt ? GILT_GLOW : 0) + P.heat * 0.4 + P.flare * 0.2) *
    (1 - P.dim) *
    live;
  if (heat > 0.02) place("heat", "heat", body, 0, 0, 0, heat, 1, 1, true);
  if (P.gilt) place("gilt", `gilt_${view}`, body, 0, 0, 0, live);
}
const swingOf = ({ P }: LumiStage) =>
  P.wickRot * 1.6 - P.brot * 0.8 - P.lean * 0.6;

export const PARTS: LumiParts = {
  arm: layRoot,
  // Its fire is on its head: nothing burns at its foot.
  wick() {},
  // Only as its fire flares: at rest the terrace's own light is on it
  // (lumiwick-attack-fx.ts), and a second one would cost a third of its pixels.
  halo({ P, live, upright, sy, hemY, place }) {
    const bright = (0.45 * P.flare + 0.3 * P.heat) * (1 - P.dim) * live,
      size = 0.82 + P.flare * 0.2;
    if (bright < 0.02) return;
    place(
      "halo",
      "halo",
      upright,
      0,
      hemY + (RIM_Y - 26 - hemY) * sy,
      0,
      bright,
      size,
      size,
      true,
    );
  },
  paper(stage) {
    const { P, view, live, body, place } = stage;
    // Its hair fills the hole until it shrinks.
    if (P.dim > 0.01 || P.fl < 0.9)
      place("inside", `inside_${view}`, body, 0, 0, 0, live);
    layHair(stage);
    layPaper(stage);
  },
  crown({ P }, at) {
    const a = P.curlRot;
    return { x: at.x - TIP * Math.sin(a), y: at.y + TIP * Math.cos(a) };
  },
  // A charm at its hoop, until the braziers bring it down: then it hangs open.
  heart(stage, at) {
    const { P, view, live, upright, place } = stage;
    if (fromBehind(view) && P.heart < 0.02) return;
    const charm = squashed(stage, placeIn(view, CHARM)),
      open = clamp(P.heart),
      pulse = 1 + Math.sin(P.clock * 5) * 0.06 * open;
    place(
      "heart",
      "heart",
      upright,
      lerp(charm.x, at.x, open),
      lerp(charm.y, at.y, open),
      swingOf(stage) * 0.3,
      Math.max(live, open),
      pulse * lerp(0.86, 1.45, open),
    );
  },
  // The tassel swings after it; near the floor it is drawn up, a little askew.
  below(stage, at) {
    const { P, view, live, upright, place } = stage,
      room = clamp((P.h - GROUND_H) / TASSEL_LONG),
      charm = squashed(stage, placeIn(view, CHARM));
    if (P.heart < 0.5)
      place(
        "tassel",
        "tassel",
        upright,
        fromBehind(view) ? at.x : charm.x,
        charm.y + (fromBehind(view) ? 6 : 13),
        swingOf(stage) * room + Math.acos(room) * 0.3,
        live * (1 - P.heart * 2),
        1,
        lerp(0.55, 1, room),
      );
    layComb(
      stage,
      squashed(stage, holdAt(view, "L")),
      (P.lift + P.liftL) * 0.5 + P.floatL,
    );
    layAir(stage);
  },
};
