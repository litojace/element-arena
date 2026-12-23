/**
 * The Lancer's Court (docs/story/chapter-5.md on claude/story-design,
 * section 2; chapter 5, panel 9), painted by scripts/story-paint at the
 * Vale's frame: a marble court sunk before a colonnade, the Sun Atrium
 * blazing behind it to the northeast.
 *
 * - `lancers-court-far`: the washed-out midnight and the Atrium, opaque;
 * - `lancers-court`: the gardens, the colonnade, the court;
 * - `lancers-court-lanes`: the prism lances' crossed lanes on its floor;
 * - `lancers-court-rim`: the near wall's marble rim;
 * - `lancers-court-column`: a short column to perch on;
 * - `-soft`: out of focus, behind a close shot.
 */
import { COURT_BOXES, COURT_COLUMN } from "../lancers-court-places";
import { FRAME } from "../vale-frame";
import { blob, castShade, css, mix, tone, type Ctx } from "./brush";
import {
  courtFloor,
  courtWalls,
  lanesOfLight,
  nearRim,
} from "./lancers-court-floor";
import { COURT_VIEW } from "./lancers-court-plan";
import { aroundCourt, onCourt } from "./lancers-court-stand";
import { ATRIUM, atriumFront, eveningSky, stars } from "./promenade-ends";
import { ionicColumn } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { TAU } from "./promenade-props";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

/** The Atrium: its middle, its foot, its size. */
const HALL = { x: 2455, y: 534, k: 0.5 } as const;

function courtFar(c: Ctx) {
  const foot = COURT_VIEW.horizon + 60;
  eveningSky(
    c,
    foot,
    [
      [0, tone(PROM.glareSky, -0.1)],
      [0.55, mix(PROM.glareSky, PROM.glareSkyLow, 0.35)],
      [1, PROM.glareSkyLow],
    ],
    { col: PROM.white, much: 0.35, seed: 23 },
  );
  stars(c, { n: 190, to: foot * 0.7, seed: 25, a: 0.62 });
  c.fillStyle = css(PROM.glareSkyLow);
  c.fillRect(0, foot - 2, FRAME.w, FRAME.h - foot + 2);
  const { x, y, k } = HALL;
  blob(c, x, y - 110, 820, 430, PROM.white, 0.8);
  atriumFront(c, x, y, k, (col) => mix(col, PROM.glareHaze, 0.24));
  c.save();
  c.globalCompositeOperation = "lighter";
  const door = y - ATRIUM.door.h * k * 0.6;
  blob(c, x, door, 150, 120, PROM.goldLit, 0.5);
  blob(c, x, door, 44, 180, PROM.white, 0.85);
  c.restore();
}

function court(c: Ctx) {
  aroundCourt(c);
  courtWalls(c);
  courtFloor(c);
  onCourt(c);
}

function shortColumn(c: Ctx) {
  const { w, h, top } = COURT_COLUMN;
  const foot = h - 22;
  c.translate(w / 2, foot);
  // The Glare is east: its shade falls to the west and toward us.
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(-22, 2, 88, 14, 0, 0, TAU);
      g.fill();
    },
    5,
  );
  ionicColumn(c, 1, (col) => col, { h: foot - top, r: 50, side: 1, seed: 351 });
}

const whole = { w: FRAME.w, h: FRAME.h, scale: DEN_SCALE };
const inBox = (
  { w, h }: { w: number; h: number },
  paint: ScenePicture["paint"],
): ScenePicture => ({ w, h, scale: DEN_SCALE, paint });

export const LANCERS_COURT_SET = {
  id: "lancers-court",
  pictures: {
    "lancers-court-far": { ...whole, opaque: true, paint: courtFar },
    "lancers-court": { ...whole, paint: court },
    "lancers-court-lanes": inBox(COURT_BOXES.lanes, lanesOfLight),
    "lancers-court-rim": inBox(COURT_BOXES.rim, nearRim),
    "lancers-court-column": {
      w: COURT_COLUMN.w,
      h: COURT_COLUMN.h,
      scale: 2,
      paint: shortColumn,
    },
  },
  soft: {
    "lancers-court-far-soft": { from: "lancers-court-far", blur: 14 },
    "lancers-court-soft": { from: "lancers-court", blur: 6 },
  },
} satisfies ScenerySet;
