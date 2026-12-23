/**
 * Things in Inkwell Gardens' panels that somebody sits at, sits on or is
 * mistaken for (docs/story/chapter-3.md on claude/story-design), each a
 * picture of its own over its scene:
 *
 * - `gardens-rock`, `gardens-rock-ink` (panel 4): a rock by the path, and
 *   the same rock in Shadopus's colours (gardens-rock.ts);
 * - `gardens-roof` (panel 7): the Lantern Workshop's roof, to sit on;
 * - `gardens-table`, `gardens-table-plum`, `gardens-spout` (panel 6): the
 *   teahouse's best table, Old Plum's, and a teapot near the eye;
 * - `gardens-smudge` (panel 5): a copy's edge, running like wet ink;
 * - `gardens-rail` (panel 13): the Lily Bridge's rail, near the eye;
 * - `gardens-note` (after T2): the old gardener's note (gardens-note.ts).
 */
import { creaturePalette } from "../../../../creature-palette";
import { bloom, css, hash01, hex, mix, rng, type Ctx } from "./brush";
import { stoneBlock, tileRoof } from "./gardens-build";
import { cup, lowTable, teapot } from "./gardens-indoors";
import { NOTE, note } from "./gardens-note";
import { GARDEN } from "./gardens-palette";
import { ivy } from "./gardens-plants";
import { ROCK, rock, rockOfInk } from "./gardens-rock";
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

/** So near that only its shoulder and its spout are in the frame's corner. */
const SPOUT = { w: 760, h: 560 };
const spout = (c: Ctx) => teapot(c, 290, 548, 268, GARDEN.water);

const SMUDGE = { w: 300, h: 420 };
/**
 * A copy's edge gone to wet ink: it swells where it gathers, and runs down
 * in threads that end in a drop, the light on the wet of each.
 */
function smudge(c: Ctx) {
  const { mid, dark, glow } = creaturePalette.shadopus;
  const wet = mix(hex(mid), hex(dark), 0.62),
    deep = hex(dark),
    shine = hex(glow);
  const r = rng(9);
  // What it was, still spreading into the air round it.
  for (let i = 0; i < 22; i++) {
    const t = i / 21;
    const x = 78 + Math.sin(t * 2.7) * 104;
    bloom(c, x + r() * 14, 46 + t * 170, 40, 34, wet, 0.13);
  }
  const top = (x: number) => 118 + Math.sin((x / 300) * Math.PI) * 74;
  c.beginPath();
  c.moveTo(22, 128);
  c.bezierCurveTo(56, 26, 176, 18, 214, 96);
  c.bezierCurveTo(262, 98, 284, 128, 276, 150);
  for (let i = 7; i >= 0; i--) {
    const x = 38 + i * 31,
      wide = 7 + r() * 5,
      long = 34 + r() * 150,
      y = top(x);
    // Down its near side to a drop fatter than its thread, and back up.
    c.quadraticCurveTo(x + wide + 7, y + 4, x + wide * 0.5, y + long * 0.55);
    c.bezierCurveTo(
      x + wide * 0.4,
      y + long * 0.8,
      x + wide * 1.15,
      y + long,
      x,
      y + long + wide,
    );
    c.bezierCurveTo(
      x - wide * 1.15,
      y + long,
      x - wide * 0.4,
      y + long * 0.8,
      x - wide * 0.5,
      y + long * 0.55,
    );
    c.quadraticCurveTo(x - wide - 5, y + 6, x - 15, top(x - 15) - 5);
  }
  c.closePath();
  const run = c.createLinearGradient(0, 40, 0, 380);
  run.addColorStop(0, css(wet, 0.5));
  run.addColorStop(0.3, css(wet, 0.94));
  run.addColorStop(1, css(deep, 0.96));
  c.fillStyle = run;
  c.fill();
  c.save();
  c.clip();
  bloom(c, 118, 84, 62, 20, shine, 0.4);
  bloom(c, 104, 76, 24, 8, [255, 255, 255], 0.5);
  bloom(c, 232, 132, 26, 11, shine, 0.4);
  // Each thread's lit side.
  for (let i = 0; i < 8; i++) {
    const x = 35 + i * 31;
    bloom(c, x, top(x) + 46, 2.4, 62, shine, 0.5);
  }
  c.restore();
}

/** Long enough to pass both sides of the widest phone's panel. */
const RAIL = { w: 3600, h: 190 };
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
  for (const [i, x] of [870, 2220].entries())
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
  "gardens-note": { ...NOTE, paint: note },
};
