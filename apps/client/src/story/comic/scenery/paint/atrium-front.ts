/**
 * Before the Sun Atrium's doors, on the first real evening (chapter 5's
 * goodbyes and its group photo; backdrops/atrium-front.ts): its steps, its
 * porch and dome square on. The sun is setting behind us, down the
 * boulevard: its last gold lies on the marble while the sky over the dome
 * is dark already, and the lamps have just been lit.
 *
 * - `atrium-front-sky`: the eastern sky, opaque;
 * - `atrium-front`: the Atrium and the round court before it;
 * - `atrium-front-rainbow`: Prismell's rainbow over the court, for the photo.
 */
import { FRAME } from "../vale-frame";
import { FRONT, LAMPS, V, court, doorGap } from "./atrium-court";
import { bloom, css, mix, type Ctx } from "./brush";
import { ATRIUM, clouds, eveningSky, stars } from "./promenade-ends";
import { RAINBOW, rainbowArch } from "./prism-rainbow";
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
      [0.2, PROM.duskHigh],
      [0.45, PROM.duskMid],
      [0.62, mix(PROM.duskMid, PROM.duskLow, 0.7)],
      [1, PROM.duskLow],
    ],
    { col: PROM.duskLow, much: 0.34, seed: 91 },
  );
  stars(c, { n: 210, to: 330, seed: 93, a: 0.85 });
  // Clouds in the east take the last light full in the face.
  clouds(
    c,
    [
      [420, 430, 0.9],
      [1010, 330, 0.6],
      [2560, 350, 0.7],
      [3220, 440, 1],
    ],
    {
      lit: [255, 190, 160],
      shade: [176, 112, 150],
      belly: [112, 78, 140],
    },
  );
}

/** The last of the sun on what is painted: gold low down, violet over it. */
function lastLight(c: Ctx) {
  c.save();
  c.globalCompositeOperation = "source-atop";
  const cool = c.createLinearGradient(0, 0, 0, FRAME.h);
  cool.addColorStop(0, css([74, 58, 134], 0.46));
  cool.addColorStop(0.45, css([116, 72, 132], 0.24));
  cool.addColorStop(0.72, css([110, 66, 122], 0.26));
  cool.addColorStop(1, css([66, 48, 122], 0.44));
  c.fillStyle = cool;
  c.fillRect(0, 0, FRAME.w, FRAME.h);
  const gold = c.createRadialGradient(1800, 520, 60, 1800, 520, 1050);
  gold.addColorStop(0, css([255, 184, 112], 0.4));
  gold.addColorStop(0.55, css([255, 160, 104], 0.2));
  gold.addColorStop(1, css([255, 150, 100], 0));
  c.fillStyle = gold;
  c.fillRect(0, 0, FRAME.w, FRAME.h);
  c.restore();
}

/** Lamps just lit, and the light through the doors. */
function lights(c: Ctx) {
  for (const [x, d] of LAMPS) {
    const s = scaleAt(d),
      [px, py] = see(V, x, LAMP_GLOBE, d),
      [fx, fy] = see(V, x, 0, d);
    bloom(c, fx, fy + 6, 330 * s, 60 * s, [255, 206, 130], 0.42);
    bloom(c, px, py, 230 * s, 230 * s, [255, 206, 130], 0.42);
    stand(c, V, x, d, (k, haze) => lampGlobe(c, k, haze, -Math.sign(x), true));
  }
  const { h } = ATRIUM.door,
    [x, y] = [1800, FRONT.y];
  doorGap(c);
  bloom(c, x, y - h * 0.45, 150, 170, [255, 206, 130], 0.5);
  // It runs down the steps and out over the marble.
  bloom(c, x, y + 78, 250, 34, [255, 210, 140], 0.5);
}

function front(c: Ctx) {
  court(c, { on: true });
  lastLight(c);
  lights(c);
}

/** Over everyone, its feet on the marble at either side of them. */
const rainbow = (c: Ctx) =>
  rainbowArch(
    c,
    {
      x: 1800,
      y: 1080,
      outer: 1050,
      band: 47,
      thick: 0.96,
      feet: { from: 600, to: 800 },
    },
    (i) => RAINBOW[i],
  );

const whole = { w: FRAME.w, h: FRAME.h, scale: DEN_SCALE };
export const ATRIUM_FRONT_SET = {
  id: "atrium-front",
  pictures: {
    "atrium-front-sky": { ...whole, opaque: true, paint: sky },
    "atrium-front": { ...whole, paint: front },
    "atrium-front-rainbow": { ...whole, paint: rainbow },
  },
} satisfies ScenerySet;
