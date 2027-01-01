/**
 * The finale's road above ground: Stonewool Vale's own land and road (vale/),
 * under the moon and the hunt's lamps (story/comic/scenery/paint/night.ts),
 * as far as the mound Pangrove dug into (mound.ts).
 */
import {
  css,
  mix,
  tone,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import {
  moonlit,
  paintLamplight,
  paintMoonlit,
  type Lamp,
  type NightScene,
} from "../../../../comic/scenery/paint/night";
import { VALE } from "../../../../comic/scenery/paint/palette";
import { contactShadows, paintProps } from "../prop-paint";
import type { Burner } from "../stand";
import { SHOWN_H, type TrailFrame } from "../trail-frame";
import type { Placement } from "../trail-placement";
import { road } from "../trail-road";
import { meadow } from "../vale/land";
import { VALE_ROAD } from "../vale/road-look";
import { mound } from "./mound";
import { CUT } from "./rim";

/** How much of the day the moon leaves: as on the comic's night road
 *  (scripts/comic-blender/vale_night), dark, with everything still to be seen. */
const MOON = 0.78;

/** A cottage's two windows, alight: where vale-props.ts draws them. */
function windows({ x, y, k }: Placement): Lamp[] {
  const s = 64 * k,
    h = s * 0.55;
  return [-0.32, 0.24].map((along) => {
    const wide = s * 0.12,
      tall = h * 0.26;
    const wx = x + along * s,
      wy = y - h * 0.68;
    return {
      x: wx + wide / 2,
      y: wy + tall / 2,
      reach: s * 0.5,
      power: 0.5,
      halo: s * 0.3,
      shine: (to) => {
        to.fillStyle = css([255, 206, 120]);
        to.fillRect(wx, wy, wide, tall);
      },
    };
  });
}

function daylight(
  c: Ctx,
  frame: TrailFrame,
  placements: readonly Placement[],
  burner: Burner,
) {
  meadow(c, CUT.to);
  mound(c);
  road(c, frame.layout.bends, CUT.to, VALE_ROAD);
  contactShadows(c, placements);
  paintProps(c, placements, burner);
  for (const p of placements)
    if (p.kind === "cottage") burner.light(...windows(p));
}

/** Everything above ground, to the cut and a little under it. */
export function nightRoad(
  c: Ctx,
  frame: TrailFrame,
  placements: readonly Placement[],
) {
  const scene: NightScene<"lamps"> = {
    w: CUT.to,
    h: SHOWN_H,
    moon: () => MOON,
    daylight: (own, lamps) =>
      daylight(own, frame, placements, {
        on: lamps.burns("lamps"),
        light: (...lit) => lamps.add("lamps", ...lit),
        glow: (...lit) => lamps.add("lamps", ...lit),
      }),
  };
  paintMoonlit(c, scene);
  // The air between, blue as the sky over it.
  c.save();
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = css([84, 100, 176], 0.1);
  c.fillRect(0, 0, CUT.to, SHOWN_H);
  c.restore();
  paintLamplight(c, scene, "lamps");
}

const byMoon = (k: number) =>
  css(mix([0, 0, 0], moonlit(tone(VALE.grassGreen, k)), MOON + 0.1));
/** The turf's blades by the same moon. */
export const NIGHT_TURF = { lit: byMoon(0.3), deep: byMoon(-0.25) };
