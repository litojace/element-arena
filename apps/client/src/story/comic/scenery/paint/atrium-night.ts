/**
 * Before the Sun Atrium's doors late that night (chapter 5's `ch5.night`):
 * the court of atrium-front.ts by the moon, its two lamps, and what comes
 * through the doors. Where the evening was gold and rose, this is blue.
 *
 * - `atrium-night-sky`: the stars, opaque;
 * - `atrium-night`: the Atrium and the court.
 */
import { FRAME } from "../vale-frame";
import { FRONT, LAMPS, V, court, doorGap } from "./atrium-court";
import { mix, type Ctx } from "./brush";
import { paintMoonlit, type NightScene } from "./night";
import { ATRIUM, eveningSky, stars } from "./promenade-ends";
import { PROM } from "./promenade-palette";
import { LAMP_GLOBE, lampGlobe } from "./promenade-props";
import { scaleAt, see, stand } from "./promenade-view";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

function sky(c: Ctx) {
  eveningSky(
    c,
    FRAME.h,
    [
      [0, PROM.nightHigh],
      [0.4, mix(PROM.nightHigh, PROM.nightLow, 0.6)],
      [0.68, PROM.nightLow],
      [1, PROM.nightLow],
    ],
    { col: PROM.nightLow, much: 0.3, seed: 191 },
  );
  stars(c, { n: 420, to: 520, seed: 193, a: 0.95 });
}

const DOORS = { x: 1800, y: FRONT.y - ATRIUM.door.h * 0.45 } as const;
const COURT: NightScene<"posts" | "doors"> = {
  w: FRAME.w,
  h: FRAME.h,
  always: ["doors", "posts"],
  moon: () => 0.72,
  daylight(c, lamps) {
    court(c, { on: false });
    lamps.add("doors", {
      ...DOORS,
      reach: 360,
      pool: { x: DOORS.x, y: FRONT.y + 80, rx: 420, ry: 70 },
      power: 0.7,
      halo: 0,
      shine: doorGap,
    });
    for (const [x, d] of LAMPS) {
      const s = scaleAt(d),
        [px, py] = see(V, x, LAMP_GLOBE, d),
        [fx, fy] = see(V, x, 0, d);
      lamps.add("posts", {
        x: px,
        y: py,
        reach: 620 * s,
        pool: { x: fx, y: fy + 6, rx: 700 * s, ry: 130 * s },
        power: 0.85,
        halo: 0,
        shine: (g) =>
          stand(g, V, x, d, (k, haze) =>
            lampGlobe(g, k, haze, -Math.sign(x), true),
          ),
      });
    }
  },
};

const whole = { w: FRAME.w, h: FRAME.h, scale: DEN_SCALE };
export const ATRIUM_NIGHT_SET = {
  id: "atrium-night",
  pictures: {
    "atrium-night-sky": { ...whole, opaque: true, paint: sky },
    "atrium-night": { ...whole, paint: (c) => paintMoonlit(c, COURT) },
  },
} satisfies ScenerySet;
