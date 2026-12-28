// How each part of it is laid in a frame.
import { clamp, lerp } from "../kit/color";
import type { LumiParts, LumiStage } from "../lumiwick/skeleton";
import { layEmbers, laySmoke } from "./air";
import { holdAt, layToast, layTrail } from "./arms";
import { FLUTTERS, KNOB } from "./cap";
import { topOf } from "./cloth";
import { GILT_GLOW } from "./gilt";
import { layBowl, layFire, hungAt } from "./hanging";
import { CHARM, SIZE, fromBehind, placeIn, seated, type Fill } from "./shape";
import { slackness } from "./temper";

type Spot = { x: number; y: number };
/** A point of its body as it is squashed about its hem. */
const squashed = ({ P, sy, hemY }: LumiStage, at: Spot): Spot => ({
  x: at.x * P.sx,
  y: hemY + (at.y - hemY) * sy,
});
function layCloth(stage: LumiStage) {
  const { P, view, phase, live, body, place } = stage,
    turned = P.turned ?? 1,
    slack = slackness(P),
    lay = (fill: Fill, alpha: number) => {
      if (alpha < 0.01) return;
      const on = (key: string, piece: string, strong: number) =>
          place(
            `${key}_${fill}`,
            `${piece}_${fill}`,
            body,
            0,
            0,
            0,
            strong * alpha * live,
          ),
        burns = (chapter: number, strong: number) => {
          if (chapter > 1 && strong > 0.01)
            on(`burns${chapter}`, `burns_${view}_${chapter}`, strong);
        };
      on("cloth", `cloth_${view}`, 1);
      if (turned < 0.99) burns(phase - 1, 1 - turned);
      burns(phase, turned);
      if (P.gilt) on("gilt", `gilt_${view}`, 1);
    };
  // The full one stays whole under the slack one until that has it covered.
  if (slack < 0.99) lay("full", 1);
  lay("slack", slack);
  const heat =
    ((P.gilt ? GILT_GLOW : 0) + P.heat * 0.4 + P.flare * 0.3) *
    (1 - P.dim) *
    (1 - slack) *
    live;
  if (heat > 0.02) place("heat", "heat", body, 0, 0, 0, heat, 1, 1, true);
  layCap(stage, slack);
}
/** The cap tips over as the paper under it goes slack; its pennant droops. */
function layCap(stage: LumiStage, slack: number) {
  const { P, live, upright, place } = stage,
    [full, sunk] = [topOf("full"), topOf("slack")],
    at = squashed(
      stage,
      seated({
        x: lerp(full.x, sunk.x, slack),
        y: -lerp(full.y, sunk.y, slack) + 3,
      }),
    ),
    tip = slack * 0.2,
    up = (KNOB - 3) * SIZE,
    beat = Math.floor(P.clock * 6) % FLUTTERS;
  place(
    "pennant",
    `pennant_${beat}`,
    upright,
    at.x + Math.sin(tip) * up,
    at.y - Math.cos(tip) * up,
    tip + slack * 0.7 - (P.brot + P.lean) * 0.7 + P.curlRot * 0.5,
    live,
  );
  place("cap", "cap", upright, at.x, at.y, tip, live);
}
const swingOf = ({ P }: LumiStage) =>
  P.wickRot * 1.2 - P.brot * 0.8 - P.lean * 0.6;
/** The skewer's arm is before it from the front, and behind it from behind. */
function layHolding(stage: LumiStage) {
  const { P, view } = stage;
  layToast(
    stage,
    squashed(stage, holdAt(view, "L")),
    (P.lift + P.liftL) * 0.5 + P.floatL,
  );
}

export const PARTS: LumiParts = {
  arm(stage, side, at) {
    const { P, view } = stage;
    if (side === "R") layTrail(stage, at, (P.lift + P.liftR) * 0.5 + P.floatR);
    else if (fromBehind(view)) layHolding(stage);
  },
  // Its fire is in its brazier, laid with that.
  wick() {},
  // Only as its fire flares: at rest the terrace's own light is on it
  // (lumiwick-attack-fx.ts), and a second one would cost a third of its pixels.
  halo(stage) {
    const { P, live, upright, place } = stage,
      bright = (0.45 * P.flare + 0.3 * P.heat) * (1 - P.dim) * live,
      size = 0.82 + P.flare * 0.2;
    if (bright < 0.02) return;
    const { rim } = hungAt(stage);
    place(
      "halo",
      "halo",
      upright,
      rim.x,
      rim.y - 30,
      0,
      bright,
      size,
      size,
      true,
    );
  },
  paper(stage) {
    layFire(stage);
    laySmoke(stage);
    layCloth(stage);
  },
  crown(stage, at) {
    return { x: at.x, y: at.y - KNOB * SIZE };
  },
  // Its clasp, until the braziers bring it down: then its heart hangs open.
  heart(stage, at) {
    const { P, view, live, upright, place } = stage;
    if (fromBehind(view) && P.heart < 0.02) return;
    const clasp = squashed(stage, placeIn(view, CHARM)),
      open = clamp(P.heart),
      pulse = 1 + Math.sin(P.clock * 5) * 0.06 * open;
    place(
      "heart",
      "heart",
      upright,
      lerp(clasp.x, at.x, open),
      lerp(clasp.y, at.y, open),
      swingOf(stage) * 0.2,
      Math.max(live, open),
      pulse * lerp(1, 1.45, open),
    );
  },
  below(stage) {
    layBowl(stage);
    if (!fromBehind(stage.view)) layHolding(stage);
    layEmbers(stage);
  },
};
