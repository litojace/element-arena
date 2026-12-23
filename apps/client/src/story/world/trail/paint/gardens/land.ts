/**
 * Inkwell Gardens' trail (land.ts says what the two layers are): the
 * comic's night sky with its crescent over the far hills; the garden's
 * lawns from the lake's quay to the Lantern Yard, the road on the jetty's
 * boards, then on cobbles. Painted once by daylight, then lit by the moon
 * and its lanterns together (story/comic/scenery/paint/night.ts).
 */
import {
  clamp01,
  css,
  fbm,
  hash01,
  mix,
  texture,
  tone,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { stoneBlock } from "../../../../comic/scenery/paint/gardens-build";
import { glowPoint } from "../../../../comic/scenery/paint/gardens-lanterns";
import { GARDEN } from "../../../../comic/scenery/paint/gardens-palette";
import {
  CHERRY,
  EVERGREEN,
  MAPLE,
  cloudTree,
  lilies,
  petals,
  shrub,
  tuft,
  verge,
} from "../../../../comic/scenery/paint/gardens-plants";
import {
  crescentMoon,
  farHills,
  mist,
  nightSky,
} from "../../../../comic/scenery/paint/gardens-sky";
import {
  paintLamplight,
  paintMoonlit,
  type NightScene,
} from "../../../../comic/scenery/paint/night";
import { FAR_W, type TrailLand } from "../land";
import { contactShadows, paintProps } from "../prop-paint";
import { scatter } from "../scatter";
import type { Burner } from "../stand";
import { terrace } from "../terrace";
import { hazeAt } from "../trail-camera";
import {
  SHOWN_H,
  TRAIL_H,
  TRAIL_HORIZON,
  toUnits,
  type TrailFrame,
} from "../trail-frame";
import { placeScenes } from "../trail-placement";
import { road } from "../trail-road";
import { nightClouds, type Band } from "./night-cloud";
import { gardensRoad } from "./road-look";
import { GARDENS_SHAPES } from "./shapes";
import { stillWater } from "./water";

const HY = TRAIL_H * TRAIL_HORIZON;

/** The night's cloud: long bands low in the sky, a few threads above. */
const CLOUDS: readonly Band[] = [
  { x: 0.17, y: 0.62, long: 0.32, thick: 30, dense: 0.8 },
  { x: 0.34, y: 0.4, long: 0.26, thick: 19, dense: 0.6 },
  { x: 0.52, y: 0.68, long: 0.44, thick: 34, dense: 0.8 },
  { x: 0.66, y: 0.36, long: 0.3, thick: 21, dense: 0.6 },
  { x: 0.83, y: 0.56, long: 0.32, thick: 28, dense: 0.75 },
].map((b) => ({
  ...b,
  x: b.x * FAR_W,
  y: b.y * HY,
  long: b.long * FAR_W,
}));

function far(c: Ctx) {
  c.fillStyle = css(GARDEN.skyLow);
  c.fillRect(0, 0, FAR_W, TRAIL_H);
  nightSky(c, HY, 5);
  const moonAt = { x: FAR_W * 0.2, y: HY * 0.4, reach: FAR_W * 0.3 };
  crescentMoon(c, moonAt.x, moonAt.y, 30);
  nightClouds(c, CLOUDS, moonAt, 44);
  farHills(c, HY + 6, 9);
  mist(c, HY + 8, 46, 0.5, 13);
}

/** Where the lake meets the quay, at ground height y. */
const quayAt = (y: number) => 274 - (y - HY) * 0.27;

/** The lawns, mown and mossy, and the lake at the trail's start. */
function lawns(c: Ctx, w: number) {
  const top = HY - 2;
  texture(c, 0, top, w, SHOWN_H - top, 1.5, (x, y) => {
    if (x < quayAt(y)) return [...stillWater(x, y, 61), 255];
    const clump = fbm(x / 9, y / 5, 3, 3) - 0.5,
      patch = fbm(x / 230, y / 64, 8, 3) - 0.5;
    let col: RGB = mix(
      GARDEN.grassDeep,
      GARDEN.grass,
      clamp01(0.5 + clump * 0.75 + patch * 0.9),
    );
    if (clump > 0.1) col = mix(col, GARDEN.grassLit, clump * 0.8);
    if (patch > 0.14) col = mix(col, GARDEN.moss, (patch - 0.14) * 1.1);
    return [...mix(col, GARDEN.mist, hazeAt(y) * 0.6), 255];
  });
}

/** The quay's coping, running back from the eye, and lilies off it. */
function quay(c: Ctx) {
  for (let y = HY + 4, i = 0; y < SHOWN_H; i++) {
    const deep = 10 + (y - HY) * 0.07,
      wide = 9 + (y - HY) * 0.03;
    const [a, b] = [quayAt(y), quayAt(y + deep)];
    stoneBlock(
      c,
      [
        [a, y],
        [a + wide, y],
        [b + wide, y + deep],
        [b, y + deep],
      ],
      i + 30,
      0.1 + (hash01(i, 6) - 0.5) * 0.2,
      0.12,
      1.3,
    );
    y += deep;
  }
  lilies(c, 96, HY + 96, 74, 26, 9, 5, 12);
  lilies(c, 92, SHOWN_H - 44, 70, 20, 7, 6, 18);
}

/**
 * The rest of the garden along the horizon: its trees close together, the
 * far ones smaller and deeper in the mist, a clipped hedge before them with
 * a small lantern alight here and there.
 */
function gardenEdge(c: Ctx, w: number, burner: Burner) {
  const crowns = [EVERGREEN, CHERRY, EVERGREEN, MAPLE];
  const row = (foot: number, tall: number, step: number, seed: number) => {
    for (let x = 282, i = 0; x < w + 30; i++) {
      const r = (k: number) => hash01(i, seed + k);
      const crown = crowns[Math.floor(r(3) * 4)];
      const h = tall * (0.75 + r(1) * 0.6);
      cloudTree(c, x, foot + r(2) * 5, h, seed + i, crown, i % 2 ? 1 : -1);
      x += step * (0.6 + r(4) * 0.9);
    }
  };
  /** Mist over what stands so far, thickest where it meets the ground. */
  const damp = (y: number, most: number) => {
    c.save();
    c.globalCompositeOperation = "source-atop";
    const haze = c.createLinearGradient(0, y - 80, 0, y + 50);
    haze.addColorStop(0, css(GARDEN.mist, most * 0.3));
    haze.addColorStop(0.62, css(GARDEN.mist, most));
    haze.addColorStop(1, css(GARDEN.mist, 0));
    c.fillStyle = haze;
    c.fillRect(0, y - 80, w, 130);
    c.restore();
  };
  row(HY + 4, 60, 30, 520);
  damp(HY, 0.55);
  row(HY + 15, 74, 62, 560);
  damp(HY + 12, 0.32);
  for (let x = 276, i = 0; x < w; i++) {
    const wide = 90 + hash01(i, 31) * 150;
    verge(c, x, Math.min(w, x + wide), HY + 25, 13, 580 + i);
    if (i % 2) burner.light(glowPoint(x + wide * 0.5, HY + 15, 4.5, 0.5));
    x += wide + (hash01(i, 32) > 0.7 ? 26 : -4);
  }
  damp(HY + 24, 0.2);
}

function daylight(c: Ctx, frame: TrailFrame, burner: Burner) {
  const { layout, w } = frame;
  const { placements } = placeScenes(frame);
  lawns(c, w);
  quay(c);
  gardenEdge(c, w, burner);
  scatter(
    frame,
    placements,
    { n: 620, seed: 911, top: HY + 40 },
    (x, y, k, i) => {
      if (x < quayAt(y) + 40) return;
      if (i % 9 === 0) shrub(c, x, y, 10 * k, 900 + i);
      else if (i % 4 === 0) petals(c, x, y, 14 * k, 5 * k, 5, 900 + i, 2.4 * k);
      else tuft(c, x, y, (9 + (i % 3) * 3) * k, 900 + i);
    },
  );
  // On past the Keeper: the chapter's last comics stand there (trail-way.ts).
  road(c, layout.bends, w, gardensRoad(quayAt(toUnits(layout.spots[0])[1])));
  const gate = placements.find((p) => p.kind === "yardGate");
  if (gate)
    terrace(
      c,
      toUnits(layout.spots[layout.spots.length - 1]),
      { x: gate.x, y: gate.y, wide: GARDENS_SHAPES.yardGate.w * gate.k },
      {
        stone: GARDEN.stone,
        lit: GARDEN.stoneLit,
        joint: mix(GARDEN.stoneDeep, GARDEN.moss, 0.3),
        growth: tone(GARDEN.moss, -0.1),
        seed: 772,
        steps: { colour: GARDEN.stoneShade, lights: [-0.25], rise: 9 },
      },
    );
  contactShadows(c, placements);
  paintProps(c, placements, burner);
}

/** The moon over the trail: bright enough to walk by, a little less far off. */
const moon = (_x: number, y: number) => 1.12 + 0.12 * clamp01((y - HY) / 300);

/** The garden's night: its lanterns, and the eyes that need none. */
const night = (frame: TrailFrame): NightScene<"lanterns" | "eyes"> => ({
  w: frame.w,
  h: SHOWN_H,
  moon,
  always: ["eyes"],
  daylight: (own, lamps) =>
    daylight(own, frame, {
      on: lamps.burns("lanterns"),
      light: (...lit) => lamps.add("lanterns", ...lit),
      glow: (...lit) => lamps.add("eyes", ...lit),
    }),
});

function ground(c: Ctx, frame: TrailFrame) {
  const scene = night(frame);
  paintMoonlit(c, scene);
  paintLamplight(c, scene, "lanterns");
}

/** Until Inkpurr is won every lantern is out: the moon alone. */
const unlit = (c: Ctx, frame: TrailFrame) => paintMoonlit(c, night(frame));

export const GARDENS_LAND: TrailLand = {
  far,
  ground,
  before: { ground: unlit },
};
