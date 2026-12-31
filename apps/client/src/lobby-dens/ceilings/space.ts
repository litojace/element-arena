/**
 * The Space Deck's ceiling, painted: riveted hull panels between ribs that
 * run toward us and frames that cross the ship, two dim light strips let
 * into it.
 */
import {
  css,
  hash01,
  hex,
  mix,
  softLight,
  softShade,
  type Ctx,
  type RGB,
} from "../paint-kit";
import { X0, X1, Y0 } from "../kit";
import { at, type Point } from "../tree-roof/geometry";
import { shape } from "../tree-roof/timber";
import { CEILING, heightAt, NEAR } from "./geometry";
import { across, longShade } from "./kit";

/** Where the ceiling meets the wall, behind the pipes. */
const { top: TOP } = CEILING.space;
const HULL = heightAt(TOP) + 14,
  RIB = heightAt(TOP);
const PLATE = hex("#34375a"),
  STEEL = hex("#454869"),
  NIGHT = hex("#0f1020"),
  MOON = hex("#cfe0ff"),
  PEN = "#0d0e1c";
const GAP = 220,
  HALF = 10;
/** The ribs, clear of the middle, where the light strips lie between them. */
const RIBS = across(GAP, GAP / 2);
/** The frames that cross the ship, far to near. */
const FRAMES = [0.86, 0.72, 0.58, 0.44];
const BAYS = [1.02, ...FRAMES, NEAR];

const quadAt = (
  X: number,
  w: number,
  far: number,
  near: number,
  h: number,
): Point[] => [
  at(X, h, far),
  at(X + w, h, far),
  at(X + w, h, near),
  at(X, h, near),
];
function fill(c: Ctx, pts: readonly Point[], tone: string) {
  shape(c, pts);
  c.fillStyle = tone;
  c.fill();
}
function pen(c: Ctx, width: number, alpha = 1) {
  c.save();
  c.globalAlpha *= alpha;
  c.strokeStyle = PEN;
  c.lineWidth = width;
  c.lineJoin = "round";
  c.stroke();
  c.restore();
}

/** One hull panel: a plate with a pressed edge and a rivet in each corner. */
function plate(c: Ctx, X: number, far: number, near: number, tone: RGB) {
  fill(c, quadAt(X, GAP, far, near, HULL), css(mix(tone, NIGHT, 0.3)));
  const inX = 22,
    inZ = (far - near) * 0.12;
  const face = quadAt(X + inX, GAP - inX * 2, far - inZ, near + inZ, HULL);
  const g = c.createLinearGradient(0, face[3][1], 0, face[0][1]);
  g.addColorStop(0, css(mix(tone, MOON, 0.07)));
  g.addColorStop(1, css(mix(tone, NIGHT, 0.12)));
  shape(c, face);
  c.fillStyle = g;
  c.fill();
  pen(c, 1.2, 0.8);
  // The pressed edge catches the light along its near side.
  c.beginPath();
  c.moveTo(face[3][0] + 2, face[3][1] + 1.4);
  c.lineTo(face[2][0] - 2, face[2][1] + 1.4);
  c.strokeStyle = css(MOON, 0.16);
  c.lineWidth = 1.2;
  c.stroke();
  for (const [rx, rz] of [
    [inX / 2 + 4, inZ / 2],
    [GAP - inX / 2 - 4, inZ / 2],
    [inX / 2 + 4, far - near - inZ / 2],
    [GAP - inX / 2 - 4, far - near - inZ / 2],
  ]) {
    const [x, y] = at(X + rx, HULL, far - rz);
    const r = 2.1 / (far - rz);
    c.beginPath();
    c.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2);
    c.fillStyle = css(mix(tone, MOON, 0.22));
    c.fill();
    pen(c, 0.8, 0.8);
  }
}

/** A frame across the ship: the side turned to us and its underside. */
function frame(c: Ctx, z: number) {
  const top = at(0, HULL, z)[1],
    front = at(0, RIB, z)[1],
    back = at(0, RIB, z + 0.018)[1];
  softShade(c, (s) => s.fillRect(X0, back - 4, X1 - X0, 14), 0.4, 10, "8,9,20");
  c.fillStyle = css(mix(STEEL, NIGHT, 0.4));
  c.fillRect(X0, top, X1 - X0, front - top);
  c.fillStyle = css(mix(STEEL, NIGHT, 0.12));
  c.fillRect(X0, front, X1 - X0, back - front);
  c.fillStyle = css(MOON, 0.16);
  c.fillRect(X0, front, X1 - X0, 1.2);
  c.beginPath();
  for (const y of [top, front, back]) {
    c.moveTo(X0, y);
    c.lineTo(X1, y);
  }
  pen(c, 1.3);
}

function rib(c: Ctx, X: number) {
  const side = X > 0 ? X - HALF : X + HALF;
  shape(c, [
    at(side, HULL, 1.02),
    at(side, RIB, 1.02),
    at(side, RIB, NEAR),
    at(side, HULL, NEAR),
  ]);
  c.fillStyle = css(mix(STEEL, NIGHT, 0.5));
  c.fill();
  pen(c, 1.2);
  shape(c, quadAt(X - HALF, HALF * 2, 1.02, NEAR, RIB));
  c.fillStyle = css(mix(STEEL, NIGHT, 0.06));
  c.fill();
  pen(c, 1.3);
  c.beginPath();
  c.moveTo(...at(X - HALF + 3, RIB, 1.02));
  c.lineTo(...at(X - HALF + 3, RIB, NEAR));
  c.strokeStyle = css(MOON, 0.16);
  c.lineWidth = 1.3;
  c.stroke();
}

/** The light strips: a tube behind frosted glass, one length to a bay. */
function strips(c: Ctx) {
  for (const X of [-GAP * 2, GAP * 2])
    BAYS.slice(0, -1).forEach((far, i) => {
      const f = far - 0.03,
        n = BAYS[i + 1] + 0.03;
      const glass = quadAt(X - 13, 26, f, n, HULL);
      softLight(c, (s) => fill(s, glass, "#fff"), 0.3, 26, "150,190,255");
      fill(c, quadAt(X - 18, 36, f + 0.006, n - 0.006, HULL), css(NIGHT));
      fill(c, glass, "#6f8cc0");
      pen(c, 1.1);
      fill(c, quadAt(X - 6, 12, f - 0.004, n + 0.004, HULL), "#a9c4ee");
    });
}

export function spaceCeiling(c: Ctx) {
  // The bulkhead's top, seen between the ribs' ends.
  c.fillStyle = css(mix(PLATE, NIGHT, 0.55));
  c.fillRect(X0, at(0, HULL, 1.02)[1], X1 - X0, TOP - at(0, HULL, 1.02)[1]);
  RIBS.forEach((X, k) =>
    BAYS.slice(0, -1).forEach((far, i) => {
      const v = (hash01(i, k) - 0.5) * 0.16;
      plate(
        c,
        X,
        far,
        BAYS[i + 1],
        v > 0 ? mix(PLATE, MOON, v) : mix(PLATE, NIGHT, -v * 2),
      );
    }),
  );
  strips(c);
  longShade(c, RIBS, HULL, HALF + 7, 0.4);
  RIBS.forEach((X) => rib(c, X));
  FRAMES.forEach((z) => frame(c, z));
  // Dark over the wall, where the pipes' straps hold on.
  softShade(c, (s) => s.fillRect(X0, TOP - 14, X1 - X0, 16), 0.6, 12, "8,9,20");
  const g = c.createLinearGradient(0, TOP, 0, Y0);
  g.addColorStop(0, css(NIGHT, 0));
  g.addColorStop(0.3, css(NIGHT, 0.14));
  g.addColorStop(1, css(NIGHT, 0.34));
  c.fillStyle = g;
  c.fillRect(X0, Y0, X1 - X0, TOP - Y0);
}
