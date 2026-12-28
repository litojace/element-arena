// What an umbrella does with its cloth for each attack, and when the storm
// gets under it: it folds, snaps open, spins, darts tip first, blows inside
// out. Looks only, on top of the pose the twins share (boss-vector-twins.ts).
import { STORM_TWINS } from "../../../../../packages/shared/src/raid";
import {
  TWIN_FLOAT,
  type TwinCue,
  type TwinPose,
} from "../../boss-vector-twins";
import { clamp, lerp, smooth } from "../kit/color";
import type { Umbrella } from "./stance";

/** How far into a wind-up it folds. */
const FOLDS = 0.35;
/** Seconds after a cast that it stays as the cast left it. */
const STAYS = {
  clap: 0.55,
  field: 0.5,
  dart: 0.56,
  opens: 0.72,
  roar: 0.85,
};
/** Whole turns Fizz spins before she throws the chain. */
const SPINS = 3;
/** Seconds the gust takes to turn it inside out, and to let it go again. */
export const GUST = 0.14;
const LETS_GO = 0.09;
/** How high its middle flies as it darts (rig units over the floor). */
const DARTS = 62;

/** How far it hangs back, so its tip leads no farther than a twin always reached (rig units). */
const BACK = 8;

/** What gives after a snap: 1 at once, through 0 and back, still in half a second. */
const spring = (age: number) =>
  age < 0 || age > 0.8 ? 0 : Math.exp(-6.5 * age) * Math.cos(21 * age);
/** Drawn together as it folds, `w` of the way through a wind-up. */
const gathers = (w: number) => Math.exp(-(((w - FOLDS) / 0.09) ** 2));

/** Its wind-up: nothing of it has hit yet. */
function windsUp(q: TwinPose, u: Umbrella, c: TwinCue) {
  const w = clamp(c.windup || 0),
    folds = w > FOLDS;
  switch (c.windKind) {
    case "chain-lightning":
      // Spun faster and faster; it ends on a whole turn, facing its raider.
      if (!c.twin) q.yaw += Math.PI * 2 * SPINS * w ** 2.2;
      else q.roll += Math.sin(c.clock * 26) * 0.07 * w;
      u.quiver = w;
      break;
    case "static-field":
      if (c.twin) q.roll += Math.sin(c.clock * 24) * 0.09 * w;
      else q.dy += 20 * w;
      u.charged = w;
      u.quiver = w * 0.6;
      break;
    case "twin-rush":
      if (folds) u.hold = "folded";
      q.squash *= 1 - 0.1 * gathers(w);
      u.dart = 0.16 * smooth(FOLDS, 0.8, w) + 0.84 * smooth(0.86, 1, w);
      break;
    case "thunderclap":
      if (folds) u.hold = "folded";
      q.squash *= 1 - 0.12 * gathers(w);
      break;
    case "mirror-charge":
      u.quiver = w;
      break;
  }
}
/** What the cast leaves it doing. */
function followsThrough(q: TwinPose, u: Umbrella, c: TwinCue) {
  const age = c.castAge;
  switch (c.castKind) {
    case "static-field":
      if (age < STAYS.field && c.twin) u.hold = "open";
      q.squash *= 1 + 0.14 * spring(age);
      u.charged = 1 - smooth(0.2, 0.7, age);
      u.splash = age;
      break;
    case "twin-rush":
      if (age < STAYS.dart + 0.12) u.hold = "folded";
      else q.squash *= 1 + 0.2 * spring(age - STAYS.dart - 0.12);
      u.dart = 1 - smooth(STAYS.dart, STAYS.opens, age);
      break;
    case "thunderclap":
      if (age < STAYS.clap) u.hold = "open";
      q.squash *= 1 + 0.2 * spring(age);
      u.quiver = 1 - smooth(0, 0.6, age);
      u.splash = age;
      break;
  }
}
/** The raiders are marked: she is flung open and he shuts, as long as the marks last. */
function charges(q: TwinPose, u: Umbrella, age: number, twin: number) {
  const { seconds } = STORM_TWINS.polarity,
    on = age < seconds;
  if (age > seconds + 1) return;
  if (on) u.hold = twin ? "folded" : "open";
  q.squash *=
    1 + ((twin === 0) === on ? 0.16 : -0.1) * spring(on ? age : age - seconds);
}
/** A new chapter: shut for a blink, then flung open. */
function roars(q: TwinPose, u: Umbrella, age: number, twin: number) {
  const SHUT = 0.12;
  if (age > STAYS.roar + 0.4) return;
  if (age < SHUT) u.hold = "folded";
  // Both wide open would lie on each other: she only stretches.
  else if (age < STAYS.roar && twin) u.hold = "open";
  q.squash *= 1 + 0.16 * spring(age - SHUT);
  u.quiver = Math.max(u.quiver, 1 - smooth(0.2, 1, age));
}
/** Each attack's own way with the cloth, over the wind-up's pose. */
export function act(q: TwinPose, u: Umbrella, c: TwinCue) {
  if (c.reduced || u.hold !== "own") return;
  roars(q, u, c.roarAge, c.twin);
  charges(q, u, c.marked ?? Infinity, c.twin);
  if (c.windKind) windsUp(q, u, c);
  else followsThrough(q, u, c);
}
/** The storm gets under it: a gust, the snap, its ribs shaking; and back. */
export function caughtOut(q: TwinPose, u: Umbrella, c: TwinCue) {
  const { now, age } = c.caught ?? { now: false, age: Infinity };
  if (c.reduced || c.dead || c.down || age > 2) return;
  if (now) {
    if (age < GUST) {
      u.hold = "open";
      // Nothing is bare yet.
      q.exposed = 0;
      [q.look, q.mouth] = ["wide", "o"];
      q.squash *= 1 - 0.14 * (age / GUST);
      return;
    }
    const since = age - GUST;
    q.squash *= 1 - 0.2 * spring(since);
    q.roll += 0.12 * (c.twin ? 1 : -1) * spring(since * 0.8);
    u.quiver = Math.max(u.quiver, 1 - smooth(0.1, 1.1, since));
    u.splash = since;
  } else {
    if (age < LETS_GO) u.hold = "open";
    q.squash *= 1 + 0.18 * spring(age - LETS_GO);
    u.quiver = Math.max(u.quiver, 1 - smooth(0.05, 0.6, age));
    u.splash = Math.min(u.splash, age);
  }
}
/** Off its crook and tip first, whichever way it goes: a dart along the floor. */
export function dartAlong(q: TwinPose, u: Umbrella, c: TwinCue) {
  if (!u.dart) return;
  const yaw = c.yaw ?? 0,
    lane = c.lane ?? Math.atan2(Math.cos(yaw), Math.sin(yaw)),
    // Its tip is up when it stands.
    to = Math.atan2(Math.cos(lane), -Math.sin(lane));
  q.roll = lerp(q.roll, to, u.dart);
  q.dx = lerp(q.dx, -Math.cos(lane) * BACK, u.dart);
  q.dy = lerp(q.dy, DARTS - TWIN_FLOAT, u.dart);
}
