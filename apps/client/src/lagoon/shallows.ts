/**
 * The clear water round a sand hill, from its own shoreline out to R: pale sand
 * showing through it, the hill's shadow over it, and the lace of foam that
 * follows each bay and point.
 */
import type { Ctx } from "../raid-map-atlas";
import { circ, rad, rng, wob } from "./brush";
import { shoreAt, shorePath, type Hill } from "./hills";

const TAU = Math.PI * 2;
/** How thick the lace is at an angle: gone in places, as foam is. */
const lace = (a: number, seed: number) =>
  4.4 * Math.max(0, wob(a * 1.3, seed) + 0.5);

/** A band of bubbles off the shoreline, `out` from it, never past R. */
function foam(c: Ctx, hill: Hill, R: number, out: number, strong: number) {
  const seed = hill.wind * 10 + out,
    rnd = rng(Math.round(seed * 7) + 31),
    edge = (a: number) => Math.min(R - 1, shoreAt(hill, R, a) + out);
  c.lineCap = "round";
  for (let a = 0; a < TAU; a += 0.02) {
    const wide = lace(a, seed) * strong;
    if (wide < 0.4) continue;
    c.strokeStyle = `rgba(255,255,255,${0.92 * strong})`;
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(Math.cos(a) * edge(a), Math.sin(a) * edge(a));
    c.lineTo(
      Math.cos(a + 0.03) * edge(a + 0.03),
      Math.sin(a + 0.03) * edge(a + 0.03),
    );
    c.stroke();
  }
  // Bubbles bunch where the band is thick.
  for (let i = 0; i < TAU * R * strong; i++) {
    const a = rnd() * TAU,
      thick = lace(a, seed),
      far = Math.min(R - 1, edge(a) + (rnd() - 0.3) * thick * 1.8);
    if (rnd() > thick / 5) continue;
    c.fillStyle = `rgba(255,255,255,${(0.5 + rnd() * 0.45) * strong})`;
    circ(c, Math.cos(a) * far, Math.sin(a) * far, 0.6 + rnd() * 1.4);
    c.fill();
  }
}

export function drawShallows(c: Ctx, hill: Hill, R: number) {
  // Lit sand under clear water, right out to R: all of it is safe to stand on.
  c.fillStyle = rad(c, 0, 0, R * 0.7, R, [
    [0, "rgba(232,222,170,0.95)"],
    [0.55, "rgba(196,222,188,0.85)"],
    [0.94, "rgba(150,212,202,0.62)"],
    [1, "rgba(150,212,202,0)"],
  ]);
  circ(c, 0, 0, R);
  c.fill();
  // The hill's shadow, away from the sun, soft where it ends.
  c.save();
  c.translate(5, 7);
  for (const [grown, dark] of [
    [5, 0.1],
    [2.5, 0.14],
    [0, 0.2],
  ]) {
    shorePath(c, hill, R, 4 - grown);
    c.fillStyle = `rgba(70,62,50,${dark})`;
    c.fill();
  }
  c.restore();
  foam(c, hill, R, 7.5, 0.5);
  foam(c, hill, R, 1.5, 1);
}
