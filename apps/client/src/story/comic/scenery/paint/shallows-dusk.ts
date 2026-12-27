/**
 * The far picture of chapter 2's evening panels (7 to 14), painted by
 * scripts/story-paint: the sky, the sea and Tidelotl's idol against the
 * light, each opaque, one for each place it is seen from:
 *
 * - `shallows-dusk`: from the Reed Marsh;
 * - `shallows-dusk-court`: over the Lagoon Court's wall, the idol near;
 * - `shallows-dusk-open`: without the idol, for the panel at its own foot;
 * - `shallows-nightfall`: from Driftdock again, later, the sun down.
 */
import { FRAME, HORIZON } from "../vale-frame";
import { css, mix, type Ctx } from "./brush";
import {
  COURT_DUSK,
  DUSK,
  NIGHTFALL,
  duskSky,
  sunRoad,
  type Hour,
} from "./shallows-dusk-sky";
import { IDOL_FROM, IDOL_X, idol } from "./shallows-idol";
import { onLayer, relight, rimLight } from "./shallows-light";
import { standIn } from "./shallows-mirror";
import { SHALLOWS } from "./shallows-palette";
import { idolReef, reefRock, shallowsSea } from "./shallows-sea";
import { lapping } from "./shallows-tide";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
/** What is left of a thing's own colour with the light behind it. */
const againstLight = (hour: Hour) =>
  mix(SHALLOWS.duskShade, hour.cloudShade, 0.6);

function dusk(c: Ctx, hour: Hour, size: number) {
  const foot = HY + 130;
  duskSky(c, hour);
  onLayer(c, (s) => {
    shallowsSea(s, foot);
    // The water takes the sky's fire, most of it far off.
    const g = s.createLinearGradient(0, HY, 0, foot);
    g.addColorStop(0, css(mix(hour.low, hour.mid, 0.35), 0.86));
    g.addColorStop(1, css(hour.high, 0.6));
    s.fillStyle = g;
    s.fillRect(0, HY, W, foot - HY);
    s.fillStyle = css(mix(SHALLOWS.lagoon, hour.mid, 0.4));
    s.fillRect(0, foot - 2, W, H - foot + 2);
    relight(s, HY, H, [255, 236, 220], SHALLOWS.duskShade);
  });
  sunRoad(c, foot, 1, hour);
  // Against the light: the rocks and the idol go dark and warm.
  const dark = againstLight(hour);
  onLayer(c, (s) => {
    for (const [k, dy, w, h, seed] of [
      [0.07, 20, 160, 36, 11],
      [0.21, 24, 100, 20, 12],
      [0.66, 28, 120, 26, 15],
      [0.89, 24, 170, 40, 17],
    ] as const)
      reefRock(s, W * k, HY + dy, w, h, seed, 0);
    relight(s, HY - 180, HY + 40, dark, dark);
  });
  if (!size) return;
  const k = size / IDOL_FROM.driftdock;
  const reef = { x: W * IDOL_X, y: HY + 34 * k, w: 330 * k };
  standIn(
    c,
    () => reef.y,
    0.42,
    (s) => {
      onLayer(s, (rock) => {
        idolReef(rock, reef.x, reef.y, reef.w, 0);
        const wet = mix(dark, [255, 236, 226], 0.5);
        relight(rock, HY - 180, HY + 40, wet, wet);
      });
      idol(s, reef.x, HY + 22 * k, size, 0);
      relight(s, HY - 180, reef.y, dark, mix(dark, hour.mid, 0.25));
      rimLight(s, { dx: 1.4 + k, dy: 1, col: hour.low, a: 0.7 });
    },
  );
  lapping(c, reef.x, reef.y, reef.w * 0.94, mix(SHALLOWS.foam, hour.low, 0.4));
}

const sky = (hour: Hour, size: number) => ({
  w: W,
  h: H,
  opaque: true,
  scale: DEN_SCALE,
  paint: (c: Ctx) => dusk(c, hour, size),
});

export const SHALLOWS_DUSK_SET = {
  id: "shallows-dusk",
  pictures: {
    "shallows-dusk": sky(DUSK, IDOL_FROM.marsh),
    "shallows-dusk-court": sky(COURT_DUSK, IDOL_FROM.court),
    "shallows-dusk-open": sky(DUSK, 0),
    "shallows-nightfall": sky(NIGHTFALL, IDOL_FROM.driftdock),
  },
  soft: {
    "shallows-dusk-soft": { from: "shallows-dusk-court", blur: 14 },
  },
} satisfies ScenerySet;
