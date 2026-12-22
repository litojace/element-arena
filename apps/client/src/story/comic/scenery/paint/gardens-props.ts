/**
 * Things in Inkwell Gardens' panels that somebody sits at, sits on or is
 * mistaken for (docs/story/chapter-3.md on claude/story-design), each a
 * picture of its own over its scene:
 *
 * - `gardens-rock` (panel 4): a rock by the path; `-ink`: the same rock in
 *   Shadopus's colours, about to stop being one;
 * - `gardens-roof` (panel 7): the Lantern Workshop's roof, to sit on;
 * - `gardens-table`, `gardens-table-plum`, `gardens-spout` (panel 6): the
 *   teahouse's best table, Old Plum's, and a teapot near the eye;
 * - `gardens-smudge` (panel 5): a copy's edge, running like wet ink;
 * - `gardens-rail` (panel 13): the Lily Bridge's rail, near the eye.
 */
import { creaturePalette } from "../../../../creature-palette";
import {
  bloom,
  css,
  hash01,
  hex,
  ink,
  mix,
  rng,
  tone,
  type Ctx,
  type RGB,
} from "./brush";
import { stoneBlock, stoneGrain, tileRoof } from "./gardens-build";
import { cup, lowTable, teapot } from "./gardens-indoors";
import { GARDEN } from "./gardens-palette";
import { ivy, tuft } from "./gardens-plants";
import { paintMoonlit, type Lamp, type NightScene } from "./night";
import type { ScenePicture } from "./scene-picture";

const outdoors = (
  w: number,
  h: number,
  daylight: (c: Ctx) => void,
): ScenePicture => {
  const scene: NightScene = { w, h, daylight };
  return { w, h, paint: (c) => paintMoonlit(c, scene) };
};

/** In the teahouse: dim, and warm from its one lamp, `lamp` from here. */
const indoors = (
  w: number,
  h: number,
  lamp: Pick<Lamp, "x" | "y">,
  daylight: (c: Ctx) => void,
): ScenePicture => {
  const scene: NightScene<"lamp"> = {
    w,
    h,
    daylight(c, lamps) {
      daylight(c);
      lamps.add("lamp", {
        ...lamp,
        reach: 700,
        power: 0.9,
        halo: 0,
        shine: () => {},
      });
    },
    always: ["lamp"],
    moon: () => 0.84,
  };
  return { w, h, paint: (c) => paintMoonlit(c, scene) };
};

const ROCK = { w: 300, h: 210 };
function rockShape(c: Ctx) {
  c.beginPath();
  c.moveTo(22, 186);
  c.quadraticCurveTo(8, 128, 48, 92);
  c.quadraticCurveTo(66, 34, 132, 24);
  c.quadraticCurveTo(206, 12, 236, 62);
  c.quadraticCurveTo(286, 104, 280, 186);
  c.quadraticCurveTo(150, 200, 22, 186);
  c.closePath();
}

function rock(c: Ctx) {
  rockShape(c);
  c.fillStyle = css(GARDEN.stone);
  c.fill();
  rockShape(c);
  stoneGrain(c, { x: 0, y: 0, w: ROCK.w, h: ROCK.h }, 12, 0.05, 0.35);
  // Its facets: where a chip came off, and the crease under it.
  c.save();
  rockShape(c);
  c.clip();
  c.beginPath();
  c.moveTo(48, 92);
  c.quadraticCurveTo(108, 78, 150, 108);
  c.quadraticCurveTo(196, 84, 236, 62);
  c.moveTo(150, 108);
  c.quadraticCurveTo(140, 150, 156, 196);
  ink(c, 1.8, 0.45);
  c.restore();
  rockShape(c);
  ink(c, 2.2, 0.8);
  for (const [x, s, seed] of [
    [20, 26, 4],
    [52, 18, 5],
    [262, 30, 6],
    [288, 18, 7],
  ] as const)
    tuft(c, x, 194, s, seed);
}

/** The rock's shape in `who`'s ink: skin where there was stone. */
function rockOfInk(c: Ctx) {
  const { light, mid, dark, glow } = creaturePalette.shadopus;
  rockShape(c);
  const skin = c.createRadialGradient(118, 66, 10, 150, 110, 180);
  skin.addColorStop(0, css(mix(hex(mid), hex(light), 0.4)));
  skin.addColorStop(0.45, css(hex(mid)));
  skin.addColorStop(1, css(mix(hex(mid), hex(dark), 0.55)));
  c.fillStyle = skin;
  c.fill();
  for (const [x, y, r] of [
    [86, 120, 9],
    [110, 146, 6],
    [214, 118, 8],
    [196, 148, 5],
  ] as const) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = css(hex(glow), 0.5);
    c.fill();
  }
  rockShape(c);
  ink(c, 2.2, 0.8);
}

const ROOF = { w: 2700, h: 420 };
const roof = (c: Ctx) =>
  tileRoof(c, -260, ROOF.w + 260, ROOF.h + 120, ROOF.h + 40, 14, 0.09);

const TABLE = { w: 560, h: 260 };
function bestTable(c: Ctx) {
  lowTable(c, 280, 246, 500, 118);
  teapot(c, 156, 116, 42, GARDEN.maple);
  cup(c, 356, 122, 24, GARDEN.paper);
}
const PLUM = { w: 420, h: 210 };
function plumsTable(c: Ctx) {
  lowTable(c, 210, 198, 370, 92);
  cup(c, 232, 102, 21, GARDEN.lanterns[4], false);
}

/** So near it's only its shoulder and its spout, in the frame's corner. */
const SPOUT = { w: 620, h: 420 };
const spout = (c: Ctx) => teapot(c, 170, 520, 270, GARDEN.water);

const SMUDGE = { w: 240, h: 420 };
/** Runs of wet ink down from an edge, each thinner and fainter as it falls. */
function smudge(c: Ctx) {
  const wet: RGB = hex("#2f2478");
  const r = rng(9);
  for (let i = 0; i < 26; i++) {
    const t = i / 25;
    bloom(
      c,
      54 + Math.sin(t * 3) * 96 + r() * 16,
      40 + t * 190,
      34 + r() * 26,
      26 + r() * 20,
      wet,
      0.34,
    );
  }
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 20 + r() * 10,
      y = 130 + Math.sin((i / 8) * Math.PI) * 60,
      long = 70 + r() * 130,
      wide = 4 + r() * 6;
    const run = c.createLinearGradient(0, y, 0, y + long);
    run.addColorStop(0, css(wet, 0.85));
    run.addColorStop(0.7, css(wet, 0.6));
    run.addColorStop(1, css(wet, 0.35));
    c.beginPath();
    c.moveTo(x - wide, y);
    c.quadraticCurveTo(
      x - wide * 0.3,
      y + long * 0.5,
      x - wide * 0.7,
      y + long,
    );
    c.arc(x, y + long, wide * 0.8, Math.PI, 0, true);
    c.quadraticCurveTo(x + wide * 0.3, y + long * 0.5, x + wide, y);
    c.closePath();
    c.fillStyle = run;
    c.fill();
    // The wet light down its side.
    c.beginPath();
    c.ellipse(
      x - wide * 0.2,
      y + long,
      wide * 0.24,
      wide * 0.4,
      0,
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(tone(wet, 0.7), 0.7);
    c.fill();
  }
}

const RAIL = { w: 2700, h: 190 };
function rail(c: Ctx) {
  const block = (x0: number, x1: number, y0: number, y1: number, s: number) =>
    stoneBlock(
      c,
      [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ],
      s,
      0.06,
      0.3,
      2.4,
    );
  for (let i = 0; i * 150 < RAIL.w; i++)
    block(i * 150 + 40, i * 150 + 84, 78, RAIL.h + 10, i + 3);
  for (let i = 0; i * 450 < RAIL.w; i++)
    block(i * 450 - 2, i * 450 + 448, 34, 82, i + 40);
  for (const [i, x] of [420, 1770].entries())
    ivy(c, x, 44, 190 + hash01(i, 2) * 60, 90, 15, 5 + i);
}

export const PROPS: Record<string, ScenePicture> = {
  "gardens-rock": outdoors(ROCK.w, ROCK.h, rock),
  "gardens-rock-ink": outdoors(ROCK.w, ROCK.h, rockOfInk),
  "gardens-roof": outdoors(ROOF.w, ROOF.h, roof),
  "gardens-table": indoors(TABLE.w, TABLE.h, { x: 640, y: -40 }, bestTable),
  "gardens-table-plum": indoors(PLUM.w, PLUM.h, { x: 900, y: 0 }, plumsTable),
  "gardens-spout": indoors(SPOUT.w, SPOUT.h, { x: 1100, y: 0 }, spout),
  "gardens-smudge": { ...SMUDGE, paint: smudge },
  "gardens-rail": outdoors(RAIL.w, RAIL.h, rail),
};
