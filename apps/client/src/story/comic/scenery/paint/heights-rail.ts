/**
 * An airship's rail (chapter 4, panels 1 and 2): turned balusters on a bottom
 * rail, square posts under gold balls, and a flat cap with a gold line, along
 * any line on the deck, by one perspective (heights-view.ts).
 */
import type { Ctx } from "./brush";
import { form, solid } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";
import { scaleAt, seen, type Point3, type View } from "./heights-view";

/** The rail's top over the deck, and the cap's thickness and half width. */
export const RAIL_UP = 0.68,
  RAIL_CAP = 0.09;
const CAP_HALF = 0.09;
/** The bottom rail's top over the deck, and its half width. */
const SILL = 0.09,
  SILL_HALF = 0.08;

export interface Rail {
  view: View;
  /** Where it stands on the deck at `s`, moved `out` metres overboard. */
  at: (s: number, out?: number) => Point3;
  /** Its two ends, in `s`. */
  from: number;
  to: number;
  balusters: readonly number[];
  posts: readonly number[];
}

type Pts = [number, number][];
const lift = ([x, , z]: Point3, up: number): Point3 => [x, up, z];

/** The rail's point `up` metres over the deck at `s`, in the picture. */
export const railPoint = (r: Rail, s: number, up: number) =>
  seen(r.view, lift(r.at(s), up));

/** A line along the rail, `up` over the deck and `out` overboard. */
export const along = (r: Rail, up: number, out: number): Pts =>
  Array.from({ length: 91 }, (_, i) =>
    seen(r.view, lift(r.at(r.from + ((r.to - r.from) * i) / 90, out), up)),
  );
/** The strip between two lines along the side. */
const strip = (a: Pts, b: Pts): Pts => [...a, ...[...b].reverse()];

export function railing(c: Ctx, rail: Rail, light: HeightsLight) {
  // The bottom rail: its flat top, that the balusters stand on, and its
  // inner face down to the planks. Then they, then the cap.
  solid(
    c,
    strip(along(rail, SILL, SILL_HALF), along(rail, SILL, -SILL_HALF)),
    HEIGHTS.woodLit,
    light,
    { seed: 3, line: 2.4, round: 0.4, grain: 0.8, wood: 0 },
  );
  solid(
    c,
    strip(along(rail, SILL, -SILL_HALF), along(rail, 0, -SILL_HALF)),
    HEIGHTS.wood,
    light,
    { seed: 4, line: 2.4, round: 0.4, grain: 0.8, wood: 0 },
  );
  for (const s of rail.balusters) {
    const [x, top] = railPoint(rail, s, RAIL_UP - RAIL_CAP),
      [, foot] = railPoint(rail, s, SILL);
    baluster(c, x, top, foot, light);
  }
  for (const s of rail.posts) newel(c, rail, s, light);
  cap(c, rail, light);
  for (const s of rail.posts) ball(c, rail, s, light);
}

/** The handrail: its inner face with a gold line, and its flat top. */
function cap(c: Ctx, rail: Rail, light: HeightsLight) {
  const low = RAIL_UP - RAIL_CAP;
  solid(
    c,
    strip(along(rail, RAIL_UP, -CAP_HALF), along(rail, low, -CAP_HALF)),
    HEIGHTS.wood,
    light,
    { seed: 5, line: 2.4, round: 0.4, grain: 0.8, wood: 0 },
  );
  solid(
    c,
    strip(along(rail, low + 0.035, -CAP_HALF), along(rail, low, -CAP_HALF)),
    HEIGHTS.gold,
    light,
    { line: 1.8, round: 0.6, grain: 0.2 },
  );
  solid(
    c,
    strip(along(rail, RAIL_UP, CAP_HALF), along(rail, RAIL_UP, -CAP_HALF)),
    HEIGHTS.woodLit,
    light,
    { seed: 6, line: 2.6, round: 0.4, grain: 0.8, wood: 0 },
  );
}

function baluster(
  c: Ctx,
  x: number,
  y0: number,
  y1: number,
  light: HeightsLight,
) {
  const h = y1 - y0,
    w = h * 0.12;
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - w * 0.5, y0);
      p.lineTo(x - w * 0.35, y0 + h * 0.2);
      p.bezierCurveTo(
        x - w * 0.5,
        y0 + h * 0.42,
        x - w * 1.05,
        y0 + h * 0.6,
        x - w * 0.8,
        y0 + h * 0.76,
      );
      p.quadraticCurveTo(x - w * 0.4, y0 + h * 0.88, x - w * 0.6, y1);
      p.lineTo(x + w * 0.6, y1);
      p.quadraticCurveTo(
        x + w * 0.4,
        y0 + h * 0.88,
        x + w * 0.8,
        y0 + h * 0.76,
      );
      p.bezierCurveTo(
        x + w * 1.05,
        y0 + h * 0.6,
        x + w * 0.5,
        y0 + h * 0.42,
        x + w * 0.35,
        y0 + h * 0.2,
      );
      p.lineTo(x + w * 0.5, y0);
      p.closePath();
    },
    { x: x - w, y: y0, w: w * 2, h },
    HEIGHTS.woodLit,
    light,
    { line: 2.4, seed: Math.round(x), wood: "upright" },
  );
}

/** A square post at `s` along the side, that a gold ball crowns. */
function newel(c: Ctx, rail: Rail, s: number, light: HeightsLight) {
  const at = rail.at(s);
  const w = 0.17 * scaleAt(rail.view, at[2]);
  const [x, top] = seen(rail.view, lift(at, RAIL_UP + 0.05)),
    [, foot] = seen(rail.view, at);
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(x - w / 2, top, w, foot - top, 4);
    },
    { x: x - w / 2, y: top, w, h: foot - top },
    HEIGHTS.wood,
    light,
    { line: 2.6, grain: 0.8, seed: 12, wood: "upright" },
  );
}
function ball(c: Ctx, rail: Rail, s: number, light: HeightsLight) {
  const at = rail.at(s);
  const r = 0.085 * scaleAt(rail.view, at[2]);
  const [x, y] = seen(rail.view, lift(at, RAIL_UP));
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(x, y, r * 0.95, r * 0.4, 0, 0, Math.PI * 2);
    },
    { x: x - r, y: y - r / 2, w: r * 2, h: r },
    HEIGHTS.goldDeep,
    light,
    { line: 2, grain: 0.2 },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(x, y - r * 1.05, r, 0, Math.PI * 2);
    },
    { x: x - r, y: y - r * 2, w: r * 2, h: r * 2 },
    HEIGHTS.gold,
    light,
    { line: 2.4, grain: 0.15 },
  );
}
