/**
 * The Dojo's ceiling, painted: a coffered ceiling (gotenjo), dark square
 * battens under pale cedar panels whose grain turns about, resting on the
 * head beam over the carved transom.
 */
import { css, hash01, hex, mix, rng, type Ctx } from "../paint-kit";
import { at, type Point } from "../tree-roof/geometry";
import {
  DARK,
  inked,
  inside,
  levelFace,
  levelGrain,
  LIGHT,
  longFace,
  shape,
} from "../tree-roof/timber";
import { X0, X1 } from "../kit";
import { CEILING, heightAt, NEAR } from "./geometry";
import { across, ceilingShade, longShade } from "./kit";

const { top: TOP, foot: BEAM_FOOT } = CEILING.dojo;
/** The battens' underside, and the panels let in above them. */
const BATTEN = heightAt(TOP),
  PANEL = BATTEN + 16;
const CEDAR = hex("#8a5a35"),
  LACQUER = hex("#573220");
/** A coffer: 150 across and as deep. */
const WIDE = 150,
  DEEP = 0.125,
  HALF = 9,
  HALF_DEEP = 0.0075;
const ROWS = Array.from({ length: 6 }, (_, i) => 1 - DEEP * i);
const COLUMNS = across(WIDE, WIDE / 2);

/** One panel, its grain across the room or toward us. */
function panel(c: Ctx, X: number, far: number, column: number, row: number) {
  const near = Math.max(far - DEEP, NEAR);
  const v = hash01(row, column) - 0.5;
  const tone = mix(CEDAR, v > 0 ? LIGHT : DARK, Math.abs(v) * 0.2);
  const seed = 1200 + row * 41 + column;
  if ((row + column) % 2) {
    // Joined from three narrow boards.
    for (let i = 0; i < 3; i++)
      longFace(
        c,
        [X + (WIDE * i) / 3, PANEL],
        [X + (WIDE * (i + 1)) / 3, PANEL],
        far,
        near,
        mix(tone, DARK, hash01(seed, i) * 0.1),
        seed * 3 + i,
        4,
      );
    return;
  }
  const pts: Point[] = [
    at(X, PANEL, far),
    at(X + WIDE, PANEL, far),
    at(X + WIDE, PANEL, near),
    at(X, PANEL, near),
  ];
  shape(c, pts);
  c.fillStyle = css(tone);
  c.fill();
  inside(c, pts, () =>
    levelGrain(
      c,
      Math.min(pts[0][0], pts[3][0]) - 60,
      Math.max(pts[1][0], pts[2][0]) + 60,
      pts[3][1] + 2,
      pts[0][1] - 1,
      seed,
      5 + Math.floor(rng(seed)() * 3),
      0.9,
    ),
  );
}

/** A batten across the room: its underside and the side turned to us. */
function crossBatten(c: Ctx, z: number) {
  const back = at(0, BATTEN, z + HALF_DEEP)[1],
    front = at(0, BATTEN, z - HALF_DEEP)[1],
    top = at(0, PANEL, z - HALF_DEEP)[1];
  c.fillStyle = css(mix(LACQUER, DARK, 0.34));
  c.fillRect(X0, top, X1 - X0, front - top);
  c.fillStyle = css(LACQUER);
  c.fillRect(X0, front, X1 - X0, back - front);
  c.fillStyle = css(LIGHT, 0.13);
  c.fillRect(X0, front, X1 - X0, 1.2);
  c.beginPath();
  for (const y of [top, front, back]) {
    c.moveTo(X0, y);
    c.lineTo(X1, y);
  }
  inked(c, 1.2, 0.85);
}

export function dojoCeiling(c: Ctx) {
  // The wall's top board, seen between the battens' ends.
  c.fillStyle = css(mix(CEDAR, DARK, 0.45));
  c.fillRect(X0, at(0, PANEL, 1)[1], X1 - X0, PANEL - BATTEN);
  ROWS.forEach((far, row) =>
    COLUMNS.forEach((X, column) => panel(c, X, far, column, row)),
  );
  longShade(c, COLUMNS, PANEL, HALF + 7, 0.42);
  COLUMNS.forEach((X, i) => {
    // The side turned to the middle of the room, then the underside.
    const side = X > 0 ? X - HALF : X + HALF;
    longFace(
      c,
      [side, PANEL],
      [side, BATTEN],
      1.02,
      NEAR,
      mix(LACQUER, DARK, 0.4),
      1500 + i,
      2,
    );
    longFace(
      c,
      [X - HALF, BATTEN],
      [X + HALF, BATTEN],
      1.02,
      NEAR,
      LACQUER,
      1540 + i,
      3,
    );
  });
  ROWS.slice(1).forEach((z) => crossBatten(c, z));
  ceilingShade(c, TOP, 0.4);
  levelFace(c, TOP, BEAM_FOOT, hex("#6d4128"), 1600, 4);
}
