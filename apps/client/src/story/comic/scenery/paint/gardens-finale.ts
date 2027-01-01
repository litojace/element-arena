/**
 * Things in chapter 3's last panels (docs/story/chapter-3.md on
 * claude/story-design), each a picture of its own over its scene:
 *
 * - `gardens-eight-arms` (panel 13): Shadopus's eight arms, a lit lantern
 *   on each, to stand behind the champion;
 * - `gardens-yawn` (panel 15): the lilac air that rolls out of the bank of
 *   cloud to the north (`gardens-dusk`, scripts/comic-blender/gardens_north).
 */
import { creaturePalette } from "../../../../creature-palette";
import {
  bloom,
  clamp01,
  css,
  fbm,
  hex,
  ink,
  mix,
  texture,
  valueNoise,
  type Ctx,
} from "./brush";
import { paperLantern } from "./gardens-lanterns";
import { GARDEN } from "./gardens-palette";
import { DEN_SCALE, type ScenePicture } from "./scene-picture";

type Pt = readonly [number, number];

// ── eight arms, eight lanterns ──
const ARMS = { w: 980, h: 660 };
const SHOULDER: Pt = [ARMS.w / 2, 560];
/** Where each arm's tip curls up to, the far ones first. */
const TIPS: readonly Pt[] = [
  [392, 74],
  [588, 74],
  [232, 128],
  [748, 128],
  [120, 250],
  [860, 250],
  [92, 416],
  [888, 416],
];
const LANTERN = 46;

/** Points down an arm from its shoulder to its tip, and how thick it is. */
function armTo([tx, ty]: Pt) {
  const [sx, sy] = SHOULDER;
  const side = Math.sign(tx - sx),
    out = Math.abs(tx - sx);
  // It leaves the body low and comes up under what it holds.
  const a: Pt = [sx + side * out * 0.62, sy + 44 - out * 0.05];
  const b: Pt = [tx + side * 34, ty + (sy - ty) * 0.5];
  return Array.from({ length: 121 }, (_, i) => {
    const t = i / 120,
      u = 1 - t;
    const on = (k: 0 | 1) =>
      u ** 3 * SHOULDER[k] +
      3 * u * u * t * a[k] +
      3 * u * t * t * b[k] +
      t ** 3 * [tx, ty][k];
    return { x: on(0), y: on(1), r: 27 * u ** 0.75 + 7 };
  });
}

function eightArms(c: Ctx) {
  const { light, mid, dark, glow } = creaturePalette.shadopus;
  const [pale, skin, deep, rim] = [light, mid, dark, glow].map(hex);
  const dot = (x: number, y: number, r: number, col: string) => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
  };
  // The air each lantern lights, under every arm.
  for (const [x, y] of TIPS)
    bloom(c, x, y + LANTERN * 1.3, 92, 92, GARDEN.amber, 0.5);
  for (const tip of TIPS) {
    const arm = armTo(tip),
      side = Math.sign(tip[0] - SHOULDER[0]);
    for (const p of arm) dot(p.x, p.y, p.r + 2.4, css(deep));
    // Lit from its lantern down: warmer and paler toward the tip.
    arm.forEach((p, i) => {
      const near = (i / arm.length) ** 3;
      dot(p.x, p.y, p.r, css(mix(mix(skin, deep, 0.34), skin, near)));
    });
    arm.forEach((p, i) => {
      const near = (i / arm.length) ** 3;
      dot(
        p.x - side * p.r * 0.26,
        p.y - p.r * 0.26,
        p.r * 0.56,
        css(
          mix(mix(skin, pale, 0.12), mix(pale, GARDEN.amber, 0.3), near),
          0.5,
        ),
      );
    });
    // Suckers down its under side.
    for (let i = 26; i < 114; i += 8) {
      const p = arm[i],
        q = arm[i + 2];
      const long = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      const nx = (-(q.y - p.y) / long) * side,
        ny = ((q.x - p.x) / long) * side;
      dot(
        p.x + nx * p.r * 0.6,
        p.y + ny * p.r * 0.6,
        p.r * 0.26,
        css(deep, 0.7),
      );
      dot(
        p.x + nx * p.r * 0.6,
        p.y + ny * p.r * 0.6,
        p.r * 0.19,
        css(rim, 0.9),
      );
    }
  }
  TIPS.forEach(([x, y], i) => {
    const cols = GARDEN.lanterns;
    paperLantern(c, x, y, LANTERN, cols[i % cols.length]).shine(c);
    // The tip hooked through its cord.
    c.beginPath();
    c.arc(x, y + 1, 8.5, 0, Math.PI * 2);
    c.fillStyle = css(mix(skin, pale, 0.3));
    c.fill();
    ink(c, 1.8, 0.8);
  });
}

// ── the yawn from the north ──
/** Snoozaku's lilac (its raid's). */
const LILAC = hex("#c9a3ff");
const YAWN = { w: 1500, h: 760 };
/** A roll of air: bands that bow the way it goes, thick in the middle. */
function yawn(c: Ctx) {
  texture(c, 0, 0, YAWN.w, YAWN.h, 3, (x, y) => {
    const v = y / YAWN.h - 0.5;
    const bow = Math.cos(v * Math.PI) * 330;
    const u = (x - bow + fbm(x / 160, y / 90, 8, 3) * 90) / 900;
    const roll = clamp01(1 - Math.abs(u - 0.5) * 2);
    const bands =
      0.55 + 0.45 * Math.sin(u * 21 + valueNoise(x / 80, y / 40, 3));
    const ends = clamp01((0.5 - Math.abs(v)) * 3.2);
    const a = roll ** 1.4 * ends * bands * 0.9;
    const [r, g, b] = mix(LILAC, [255, 240, 255], bands * roll * 0.5);
    return [r, g, b, a * 255];
  });
}

export const FINALE: Record<string, ScenePicture> = {
  "gardens-eight-arms": { ...ARMS, paint: eightArms },
  "gardens-yawn": { ...YAWN, scale: DEN_SCALE, paint: yawn },
};
