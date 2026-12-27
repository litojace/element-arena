/**
 * The Beach hut's roof from inside, painted: palm thatch laid in courses on
 * thin bamboo battens, over bamboo rafters that run toward us and rest on
 * the wall's bamboo beam, each crossing lashed with cord.
 */
import { X0, X1 } from "../kit";
import { css, hex, mix, rng, softShade, type Ctx } from "../paint-kit";
import { at, EYE } from "../tree-roof/geometry";
import { DARK, inked, LIGHT } from "../tree-roof/timber";
import { CEILING, heightAt, NEAR } from "./geometry";
import { across, ceilingShade, longPole, longShade } from "./kit";

/** Where the thatch meets the wall, behind the bamboo beam. */
const { top: TOP } = CEILING.beach;
const ROOF = heightAt(TOP),
  RAFTER = ROOF - 6;
const STRAW = [hex("#a87c3a"), hex("#c1954c"), hex("#8f6630"), hex("#d3aa60")];
const BAMBOO = hex("#c39a55"),
  CORD = "#7a5a34";
const COURSE = 0.075,
  THICK = 12;
const COURSES = Array.from(
  { length: Math.ceil((1.02 - NEAR) / COURSE) },
  (_, i) => 1.02 - i * COURSE,
);
const RAFTERS = across(270, 135);

/** A course of thatch: straws side by side, a little askew, tips uneven. */
function course(c: Ctx, far: number, seed: number) {
  const near = far - COURSE,
    r = rng(seed);
  const y0 = at(0, ROOF, near)[1],
    y1 = at(0, ROOF, far)[1];
  c.fillStyle = css(mix(STRAW[2], DARK, 0.28));
  c.fillRect(X0, y0, X1 - X0, y1 - y0 + 1);
  const reach = (X1 - EYE.x) * far + 40;
  for (let X = -reach; X < reach; X += 3.4) {
    const askew = (r() - 0.5) * 7,
      tip = near - r() * 0.016;
    c.beginPath();
    c.moveTo(...at(X, ROOF, far));
    c.lineTo(...at(X + askew, ROOF, tip));
    c.strokeStyle = css(STRAW[Math.floor(r() * 4)], 0.5 + r() * 0.4);
    c.lineWidth = (1.5 + r() * 1.7) / far;
    c.stroke();
    if (r() < 0.22) {
      c.strokeStyle = css(DARK, 0.4);
      c.lineWidth = 0.9;
      c.stroke();
    }
  }
}

/** The thin bamboo that ties a course down, its shade on the straw. */
function batten(c: Ctx, z: number) {
  const y = at(0, ROOF, z)[1],
    t = 5.5 / z;
  softShade(c, (s) => s.fillRect(X0, y - 2, X1 - X0, t + 9), 0.5, 7);
  const g = c.createLinearGradient(0, y, 0, y + t);
  g.addColorStop(0, css(mix(BAMBOO, DARK, 0.45)));
  g.addColorStop(0.55, css(mix(BAMBOO, DARK, 0.08)));
  g.addColorStop(1, css(mix(BAMBOO, DARK, 0.5)));
  c.fillStyle = g;
  c.fillRect(X0, y, X1 - X0, t);
  c.beginPath();
  c.moveTo(X0, y);
  c.lineTo(X1, y);
  c.moveTo(X0, y + t);
  c.lineTo(X1, y + t);
  inked(c, 1, 0.8);
}

/** A rafter's knuckles, and the cord round it at every other batten. */
function rafterDetail(c: Ctx, X: number, seed: number) {
  const r = rng(seed);
  for (let z = 0.97 - r() * 0.06; z > NEAR; z -= 0.105) {
    const [a, y] = at(X - THICK, RAFTER, z),
      [b] = at(X + THICK, RAFTER, z);
    c.beginPath();
    c.moveTo(a, y);
    c.quadraticCurveTo((a + b) / 2, y + 4 / z, b, y);
    inked(c, 1.3, 0.85);
    c.beginPath();
    c.moveTo(a + 1.5, y + 2);
    c.quadraticCurveTo((a + b) / 2, y + 2 + 4 / z, b - 1.5, y + 2);
    c.strokeStyle = css(LIGHT, 0.4);
    c.lineWidth = 1.2;
    c.stroke();
  }
  COURSES.forEach((z, i) => {
    if (i % 2 === 0) return;
    const [a, y] = at(X - THICK - 1.5, RAFTER, z),
      [b] = at(X + THICK + 1.5, RAFTER, z);
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      c.moveTo(a, y - 5 + k * 3.4);
      c.quadraticCurveTo((a + b) / 2, y - 1 + k * 3.4, b, y - 6 + k * 3.4);
      c.lineCap = "round";
      c.strokeStyle = css(DARK, 0.85);
      c.lineWidth = 3.6;
      c.stroke();
      c.strokeStyle = CORD;
      c.lineWidth = 2.2;
      c.stroke();
    }
  });
}

export function beachCeiling(c: Ctx) {
  // Near courses first: each one's tips lie over the next one in.
  [...COURSES].reverse().forEach((far, i) => course(c, far, 2000 + i));
  COURSES.slice(1).forEach((z) => batten(c, z));
  longShade(c, RAFTERS, ROOF, THICK + 6, 0.5);
  RAFTERS.forEach((X, i) => {
    longPole(c, X, RAFTER, THICK, BAMBOO);
    rafterDetail(c, X, 2100 + i);
  });
  ceilingShade(c, TOP, 0.5);
}
