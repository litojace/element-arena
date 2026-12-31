/**
 * Laid over the Lagoon Court (chapter 2, panels 10 to 13; its places are
 * modeled, scripts/comic-blender), painted by scripts/story-paint:
 *
 * - `shallows-ramp`: the short slide Glacelle freezes off the island's edge;
 * - `shallows-afloat`: the water round a chin.
 */
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  type Ctx,
} from "./brush";
import { relight } from "./shallows-light";
import { SHALLOWS } from "./shallows-palette";
import { AFLOAT_SIZE, afloat } from "./shallows-mirror";
import { clearIce } from "./shallows-waves";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const RAMP_SIZE = { w: 720, h: 300 } as const;
/** Where it stands on the sand, and its top, px from the picture's. */
const RAMP = { foot: 258, crest: 46, top: 196, end: 700 } as const;
/** The slope to slide down, from the crest to the water. */
const rampBack = (x: number) =>
  RAMP.crest +
  (RAMP.foot - RAMP.crest) *
    (1 - Math.cos(clamp01((x - RAMP.top) / (RAMP.end - RAMP.top)) * Math.PI)) *
    0.5;

/** Two worn steps up from the sand, a round crest, and the slope down. */
function rampOutline(c: Ctx) {
  const { foot, crest, top, end } = RAMP;
  c.beginPath();
  c.moveTo(16, foot);
  c.bezierCurveTo(18, foot - 34, 26, foot - 58, 46, foot - 62);
  c.lineTo(84, foot - 66);
  c.bezierCurveTo(92, foot - 96, 98, foot - 130, 116, foot - 134);
  c.lineTo(142, foot - 138);
  c.bezierCurveTo(150, crest + 34, 162, crest, top, crest);
  for (let x = top + 8; x <= end; x += 8) c.lineTo(x, rampBack(x));
  c.quadraticCurveTo(520, foot + 16, 360, foot + 14);
  c.quadraticCurveTo(150, foot + 16, 16, foot);
  c.closePath();
}

/**
 * The little slide off the island's edge into the water: a piece of the ice
 * of the wave at the Wreck (shallows-waves.ts), snow on what the sky sees.
 */
function ramp(c: Ctx) {
  const { iceLit, ice, iceDeep, foam } = SHALLOWS;
  const { foot, crest, top } = RAMP;
  // The shade it stands in, darkest right under it.
  for (const [ry, a] of [
    [24, 0.5],
    [11, 0.9],
  ] as const) {
    c.save();
    c.globalAlpha = a;
    castShade(c, (g) => {
      g.beginPath();
      g.ellipse(330, foot + 8, 330, ry, 0, 0, Math.PI * 2);
      g.fill();
    });
    c.restore();
  }
  rampOutline(c);
  c.fillStyle = css(ice);
  c.fill();
  rampOutline(c);
  grain(c, { x: 8, y: 30, w: 704, h: 250 }, 1, (x, y) => {
    const up = clamp01((foot - y) / (foot - crest));
    // The wave's own ice, from where its back is clearest.
    let col = clearIce(x * 1.25 + 640, y * 1.25 + 230, 0.1 + up * 0.7);
    // Its side falls into shade toward the sand.
    col = mix(col, iceDeep, (1 - up) * 0.4);
    // The run: a smooth bright band down the slope, a hard light on its lip.
    const down = y - rampBack(x);
    if (x > top - 30 && down < 34) {
      const across = clamp01(down / 34);
      let run = mix(iceLit, ice, across ** 2 * 0.8);
      if (down < 5) run = foam;
      if (across > 0.86) run = mix(run, iceDeep, 0.75);
      col = mix(col, run, clamp01((x - top + 30) / 60));
    }
    // Snow on the steps and the crest, drifted along the foot.
    const rime = fbm(x / 13, y / 9, 671, 3) - 0.5;
    const treads = [
      [22, 86, foot - 64],
      [104, 146, foot - 136],
      [152, 236, crest],
    ] as const;
    for (const [from, to, tread] of treads)
      if (x > from && x < to) {
        const cap = 1 - (y - tread) / 16 + rime * 1.6;
        if (y < tread + 30) col = mix(col, foam, clamp01(cap) * 0.94);
      }
    const drift = clamp01((y - foot + 12) / 14 + rime * 2);
    col = mix(col, foam, drift * 0.9);
    return [...col, 255] as [number, number, number, number];
  });
  c.save();
  c.beginPath();
  c.rect(0, 0, RAMP_SIZE.w, foot - 6);
  c.clip();
  rampOutline(c);
  ink(c, 2.4, 0.7);
  c.restore();
  // Evening on it, lightly: it is the one blue thing on the sand.
  relight(c, 0, RAMP_SIZE.h, [255, 238, 224], [204, 190, 224]);
}

export const SHALLOWS_COURT_SET = {
  id: "shallows-court",
  pictures: {
    "shallows-ramp": { ...RAMP_SIZE, scale: DEN_SCALE, paint: ramp },
    "shallows-afloat": { ...AFLOAT_SIZE, scale: DEN_SCALE, paint: afloat },
  },
} satisfies ScenerySet;
