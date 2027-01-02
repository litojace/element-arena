/**
 * The shadows as one layer on the bricks. One layer, so that where two of them
 * touch the wall is no darker: it is the same light that is missing. The
 * bricks show through, and round every edge the flame leaves a warm rim.
 */
import { newCanvas } from "../../../engine/paint";
import { facingUs } from "../../ep2/kitchen/surfaces";
import { HOUSE } from "../roof-map";
import type { Piece } from "../roof/near";
import type { Shadow } from "./five-shadows";

/** Pixels a unit of the wall. */
const DENSE = 260;
/** How much of the flame's light a shadow keeps off the bricks. */
const DARK = 0.78;
const RIM = { color: "#ff9a3c", strong: 0.5, wide: 0.05 } as const;
const WALL = { wide: HOUSE.x1 - HOUSE.x0, tall: HOUSE.tall } as const;

/** Each at its place on the wall; what falls beside it or under the floor is
 *  not on the canvas. `wider`: units its edge is softer still. */
function laid(
  c: CanvasRenderingContext2D,
  shadows: readonly Shadow[],
  wider = 0,
) {
  for (const { art, x, up, soft, leans = 0 } of shadows) {
    c.filter = `blur(${((soft / 2 + wider) * DENSE).toFixed(2)}px)`;
    const tall = (up[1] - up[0]) * DENSE;
    c.save();
    // About its foot: that stays where it is.
    c.translate((x[0] - HOUSE.x0) * DENSE, (WALL.tall - up[0]) * DENSE);
    c.transform(1, 0, (-leans * DENSE) / tall, 1, 0, 0);
    c.drawImage(art, 0, -tall, (x[1] - x[0]) * DENSE, tall);
    c.restore();
  }
  c.filter = "none";
}

export function createShadowLayer() {
  const size = [WALL.wide * DENSE, WALL.tall * DENSE] as const,
    whole = newCanvas(...size),
    rim = newCanvas(...size),
    shade = newCanvas(...size);
  /** The layer with these shadows, a hair before the bricks. */
  return (shadows: readonly Shadow[]): Piece => {
    for (const { c } of [whole, rim, shade]) c.clearRect(0, 0, ...size);
    laid(rim.c, shadows, RIM.wide);
    rim.c.globalCompositeOperation = "source-in";
    rim.c.fillStyle = RIM.color;
    rim.c.fillRect(0, 0, ...size);
    laid(shade.c, shadows);
    // The rim is only outside the shadow itself.
    rim.c.globalCompositeOperation = "destination-out";
    rim.c.drawImage(shade.canvas, 0, 0);
    rim.c.globalCompositeOperation = "source-over";
    whole.c.globalAlpha = RIM.strong;
    whole.c.drawImage(rim.canvas, 0, 0);
    whole.c.globalAlpha = DARK;
    whole.c.drawImage(shade.canvas, 0, 0);
    whole.c.globalAlpha = 1;
    return {
      ...{ art: whole.canvas, moves: true, near: HOUSE.front + 0.01 },
      corners: facingUs([HOUSE.x0, HOUSE.x1], HOUSE.front + 0.004, [
        ...([0, WALL.tall] as const),
      ]),
    };
  };
}
