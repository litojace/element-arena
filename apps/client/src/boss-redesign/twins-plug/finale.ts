// Once both are beaten, Fizz gets what it always wanted: it dives into
// Crackle's outlet, prongs first. It clicks, both light up, Crackle has had to
// put up with it, and Fizz's weight tips them over: they doze off lying down,
// still plugged in. Looks only: the raid is won.
import type { TwinCue, TwinPose } from "../../boss-vector-twins";
import { clamp, lerp, smooth } from "../kit/color";
import { vec, type Pt } from "../kit/view";
import { COLLAR_TOP, FRONT, onRig } from "./shape";

/** Seconds after the second one fell: it leaps, it is in, they tip over, lie, doze off. */
export const FINALE = {
  leaps: 0.45,
  clicks: 1.1,
  tips: 1.5,
  lies: 1.85,
  dozes: 2,
};
/** How Crackle holds Fizz up: how far it has sunk, and leans (rad). */
const HOLDS = { dx: 0, dy: -62, roll: -0.3 };
/** And lies, one on each side of where it stood. */
const LIES = { dx: 26, dy: -66, roll: -1.4 };
/** How high it leaps over the straight way there (rig units). */
const ARC = 46;
/** Seconds the light of the click takes to come, and to go again. */
const FLASH = { comes: 0.07, goes: 0.7 };

const turned = ({ x, y }: Pt, by: number): Pt => ({
  x: x * Math.cos(by) - y * Math.sin(by),
  y: x * Math.sin(by) + y * Math.cos(by),
});
/** The middle of the outlet's face, and of the top of the collar that meets it. */
const SOCKET = onRig("ck", FRONT.at(vec(0, 194.5, 11))),
  COLLAR = onRig("fz", FRONT.at(vec(0, COLLAR_TOP, 0)));
/** Fizz's bell when it is in: the other way up, straight out of the outlet. */
function inOutlet(crackle: typeof HOLDS): typeof HOLDS {
  const roll = crackle.roll + Math.PI,
    socket = turned(SOCKET, crackle.roll),
    collar = turned(COLLAR, roll);
  return {
    roll,
    dx: crackle.dx + socket.x - collar.x,
    dy: crackle.dy - (socket.y - collar.y),
  };
}

type Beaten = Pick<TwinCue, "dead" | "deadAge" | "partner" | "reduced">;
const plays = (c: Beaten) => c.dead && !!c.partner;
/** How far Fizz is on its way in. Reduce motion: it is there at once. */
const dived = (c: Beaten) =>
  c.reduced ? 1 : smooth(FINALE.leaps, FINALE.clicks, c.deadAge);

/** How far they have tipped over: slowly at first, then with a little bounce. */
function tipped({ deadAge, reduced }: Beaten) {
  if (reduced) return 1;
  const k = clamp((deadAge - FINALE.tips) / (FINALE.lies - FINALE.tips)),
    after = deadAge - FINALE.lies;
  return (
    k * k -
    (after > 0 && after < 0.24 ? 0.05 * Math.sin((after / 0.24) * Math.PI) : 0)
  );
}
/** Where Crackle is by then. */
function crackleAt(c: Beaten) {
  const k = tipped(c);
  return {
    dx: lerp(HOLDS.dx, LIES.dx, k),
    dy: lerp(HOLDS.dy, LIES.dy, k),
    roll: lerp(HOLDS.roll, LIES.roll, k),
  };
}

/** Where Fizz's floor is: its own, then Crackle's, whose shade is enough. */
export function standsAt(c: Beaten & Pick<TwinCue, "twin"> & Pt) {
  const k = plays(c) && c.twin === 0 ? dived(c) : 0;
  return {
    x: c.x + (c.partner?.x ?? 0) * k,
    y: c.y + (c.partner?.y ?? 0) * k,
    shade: 1 - k,
  };
}

/** Both of them, from the pose they fell in. */
export function plugIn(q: TwinPose, c: TwinCue) {
  if (!plays(c)) return;
  const fizz = c.twin === 0,
    k = dived(c),
    crackle = crackleAt(c),
    since = c.reduced ? Infinity : c.deadAge - FINALE.clicks,
    awake =
      smooth(0, FLASH.comes, since) *
      (1 - smooth(FINALE.dozes - 0.25, FINALE.dozes, c.deadAge)),
    // It opens its eyes for the leap already.
    eager = fizz && !c.reduced && c.deadAge > FINALE.leaps;
  // They face us for it, whichever way they fell.
  q.yaw = lerp(
    q.yaw,
    -within(c.yaw ?? 0),
    c.reduced ? 1 : smooth(0, FINALE.clicks, c.deadAge),
  );
  if (fizz) {
    const at = inOutlet(crackle);
    q.roll = lerp(q.roll, at.roll, k);
    q.dx = lerp(q.dx, at.dx, k);
    q.dy = lerp(q.dy, at.dy, k) + ARC * Math.sin(k * Math.PI);
    q.squash = lerp(q.squash, 1, k);
    q.droop = lerp(q.droop, 0, k);
    q.spread = Math.max(q.spread, 0.35 * k);
    q.plugged = since >= 0;
  } else {
    q.squash = 1 + 0.08 * (1 - k) + bounce(since);
    q.roll += crackle.roll - HOLDS.roll;
    q.dx += crackle.dx - HOLDS.dx;
    q.dy += crackle.dy - HOLDS.dy;
  }
  q.trails = clamp(tipped(c));
  q.gray = lerp(q.gray, 0, Math.max(awake, fizz ? 0.7 * k * +eager : 0));
  q.glow = Math.max(q.glow, 0.5 * awake);
  q.spark =
    smooth(0, FLASH.comes, since) * (1 - smooth(0.1, FLASH.goes, since));
  if (c.deadAge < FINALE.dozes && !c.reduced) {
    if (eager) [q.look, q.mouth] = [since < 0 ? "wide" : "idle", "open"];
    else if (!fizz && since >= 0)
      [q.look, q.mouth] = since < 0.4 ? ["wide", "o"] : ["idle", "flat"];
  } else [q.look, q.mouth] = ["closed", fizz ? "smile" : "flat"];
}
const within = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));
/** Crackle gives as Fizz lands on it, and settles. */
const bounce = (since: number) =>
  since < 0 || since > 0.5
    ? 0
    : 0.09 * Math.sin((since / 0.5) * Math.PI * 2) * (1 - since / 0.5);
