/**
 * Who does what in the New Year film, and when: each friend is a pose at
 * time `t` over the game's rig (../christmas-reel/rig.ts), in the Plaza's
 * emote channels (arms up: armL + and armR − from the front; y up when
 * negative, in hundredths of the friend's size).
 *
 * The joke: a moth to a flame. Lumoth can't stop circling Auralynx's
 * sparkler, chases the rocket up when it goes, and comes back.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import type { Mood } from "../../../apps/client/src/creature-design";
import { arc, bump, ease, lerp, spring } from "../christmas-reel/kit";
import {
  filmPose,
  filmRig,
  type FilmPose,
  type FilmRig,
  type Stand,
  type View,
} from "../christmas-reel/rig";
import { blinking, breathe, hop } from "../christmas-reel/cast";
import { partyHat, type PAPERS } from "./party-hat";
import { BURST, FUSE, LAUNCH, POPS, RETURN, TITLE } from "./story";

const MOODS: Mood[] = ["normal", "happy", "hurt", "focus"];
const HATS: Partial<Record<CharacterId, keyof typeof PAPERS>> = {
  auralynx: "pink",
  mystowl: "gold",
  coilemur: "blue",
};
export const CAST: [CharacterId, View][] = [
  ["auralynx", "down"],
  ["lumoth", "down"],
  ["cindrake", "left"],
  ["mystowl", "down"],
  ["tidefin", "down"],
  ["coilemur", "down"],
  ["cindrake", "down"],
];
export async function loadCast() {
  const rigs = new Map<string, FilmRig>();
  await Promise.all(
    CAST.map(async ([id, view]) => {
      const paper = HATS[id];
      const hat = paper ? partyHat(id, view, paper) : undefined;
      rigs.set(`${id}:${view}`, await filmRig(id, view, MOODS, hat));
    }),
  );
  return (id: CharacterId, view: View) => rigs.get(`${id}:${view}`)!;
}

export interface Actor {
  id: CharacterId;
  view: View;
  at: Stand;
  pose: FilmPose;
}

/** Where the rocket stands, and where it is once it has gone up. */
export const ROCKET = { x: 752, foot: 1740 };
export const BURST_AT = { x: 560, y: 430 };
/** The rocket's climb, 0 on the ground to 1 at the burst. */
export const climb = (t: number) => ease(t, LAUNCH, BURST);
export function rocketAt(t: number) {
  const k = climb(t);
  // It leaves slowly, then flies, curving a little toward the fountain.
  const q = k * k;
  return {
    x: lerp(ROCKET.x, BURST_AT.x, q) + 12 * Math.sin(k * 5),
    y: lerp(ROCKET.foot - 70, BURST_AT.y, q),
    gone: t >= BURST,
  };
}

/** Everyone's small cheer at each pop over the roofs, and the big one. */
const cheer = (t: number) =>
  Math.max(
    ...POPS.map((p) => 0.35 * bump(t, p + 0.05, p + 0.6)),
    ease(t, BURST + 0.05, BURST + 0.3),
  );

export function auralynx(t: number): Actor {
  const p = filmPose();
  // The sparkler held up and out in one paw, all through.
  p.armL = 1.75 + 0.06 * Math.sin(t * 3);
  // When Lumoth flies off after the rocket: the other paw reaches after it.
  const reach =
    ease(t, LAUNCH + 0.35, LAUNCH + 0.7) * (1 - ease(t, BURST, BURST + 0.35));
  p.armR = -1.7 * reach;
  p.head = -0.06 * reach + 0.04 * Math.sin(t * 1.7);
  const joy = cheer(t);
  p.armR -= 1.2 * joy * (1 - reach);
  hop(p, t, [BURST + 0.08, BURST + 0.62], 7, 0.4);
  breathe(p, t, 0.4);
  p.mood =
    t > LAUNCH && t < BURST + 0.45
      ? "normal"
      : joy > 0.2 || t > TITLE
        ? "happy"
        : blinking(t, [1.2])
          ? "happy"
          : "normal";
  return {
    id: "auralynx",
    view: "down",
    at: { x: 405, y: 1680, size: 380 },
    pose: p,
  };
}

/** Lumoth: round and round the sparkler, after the rocket, and back. */
export function lumoth(t: number, sparkler: { x: number; y: number }): Actor {
  const p = filmPose();
  const size = 285;
  const ground = 1690;
  // Its loop round the sparkler: a lazy figure of eight, eyes on the light.
  // Out on the sparkler's far side, never across Auralynx's face.
  const orbit = {
    x: sparkler.x - 105 + 12 * Math.cos(t * 2.1),
    y: sparkler.y - 175 + 16 * Math.sin(t * 4.2),
  };
  const r = rocketAt(t);
  const chase = ease(t, LAUNCH + 0.15, LAUNCH + 0.9);
  const back = ease(t, RETURN, RETURN + 1.1);
  const highUp = { x: BURST_AT.x + 140, y: 900 };
  const follow =
    t < BURST
      ? // Beside it, to its right, so both stay in sight on the way up.
        { x: r.x + 165, y: Math.min(1180, Math.max(r.y + 30, 820)) }
      : highUp;
  const k = chase * (1 - back);
  // Up first, then across: it climbs clear of everyone's heads before it
  // crosses the group, on the way out and on the way home.
  const up =
    ease(t, LAUNCH + 0.15, LAUNCH + 0.5) *
    (1 - ease(t, RETURN + 0.6, RETURN + 1.1));
  const x = lerp(orbit.x, follow.x, k),
    y = lerp(lerp(orbit.y, 1180, up), follow.y, k);
  // Its feet's height above the ground, in its own units (the rig's y).
  p.y = -((ground - y - size * 0.55) / size) * 100;
  p.wings = Math.sin(t * (16 + 10 * k)) * (0.18 + 0.12 * k);
  p.flap = 0.22 * Math.sin(t * (24 + 12 * k));
  p.tilt = 0.06 * Math.sin(t * 2.1) + 0.1 * k * Math.sign(follow.x - orbit.x);
  p.head = 0.05 * Math.sin(t * 2.1 + 1);
  p.armL = 0.6 + 0.3 * k;
  p.armR = -0.6 - 0.3 * k;
  breathe(p, t, 2, 0.01);
  p.mood =
    k > 0.4 && t < BURST + 0.6 ? "focus" : t > BURST ? "happy" : "normal";
  return { id: "lumoth", view: "down", at: { x, y: ground, size }, pose: p };
}

/** Cindrake swings its burning tail onto the fuse, watches the rocket go
 *  up, and turns round to us, beaming, after the burst. */
export const CINDRAKE_TURN = BURST + 0.9;
export function cindrake(t: number): Actor {
  const at = { x: 905, y: 1680, size: 380, flip: true };
  if (t >= CINDRAKE_TURN) {
    // Turned to us: a little hop as it lands from the turn, then cheering.
    const p = filmPose();
    const rise = 0.14 * (1 - spring(t, CINDRAKE_TURN, 0.45));
    p.sx *= 1 + rise * 0.7;
    p.sy *= 1 - rise;
    const joy = cheer(t);
    p.armL = 2.0 * joy * (0.85 + 0.15 * Math.sin(t * 9));
    p.armR = -1.8 * joy * (0.85 + 0.15 * Math.sin(t * 9));
    hop(p, t, [CINDRAKE_TURN + 0.5, CINDRAKE_TURN + 1.1], 8, 0.4);
    breathe(p, t, 1.1);
    p.mood = "happy";
    return {
      id: "cindrake",
      view: "down",
      at: { x: at.x, y: at.y, size: at.size },
      pose: p,
    };
  }
  const p = filmPose();
  // The tail sweeps back and down onto the fuse's end, and away.
  const swing = bump(t, FUSE - 0.35, FUSE + 0.35);
  p.tail = 0.05 * Math.sin(t * 3) + 0.9 * swing;
  p.head = 0.1 * swing;
  // Waiting for it: bouncing on its feet. Then it watches the rocket climb,
  // (on this flipped rig a negative turn lifts the snout)
  // head back, eyes wide, and cheers at the burst.
  hop(p, t, [FUSE + 0.55, FUSE + 0.95, FUSE + 1.35], 5, 0.32);
  const watch = ease(t, LAUNCH, LAUNCH + 0.3);
  p.head -= 0.4 * watch;
  const joy = cheer(t);
  p.armL += 2.0 * joy;
  p.armR += 1.8 * joy;
  hop(p, t, [BURST + 0.1], 9, 0.4);
  breathe(p, t, 1.1);
  p.mood =
    t > LAUNCH && t < BURST + 0.35
      ? "normal"
      : joy > 0.2
        ? "happy"
        : t > FUSE + 0.4
          ? "focus"
          : "normal";
  return { id: "cindrake", view: "left", at, pose: p };
}

/** Mystowl, a night owl: up past midnight, a party horn at the burst. */
export function mystowl(t: number): Actor {
  const p = filmPose();
  const joy = cheer(t);
  p.armL = 1.6 * joy;
  p.armR = -1.4 * joy;
  hop(p, t, [BURST + 0.15], 6, 0.36);
  p.wings = 0.15 * joy * Math.sin(t * 14);
  breathe(p, t, 2.2);
  p.mood =
    joy > 0.3 || t > TITLE
      ? "happy"
      : blinking(t, [0.4, 3.6, 9.4])
        ? "happy"
        : "normal";
  return {
    id: "mystowl",
    view: "down",
    at: { x: 132, y: 1252, size: 290 },
    pose: p,
  };
}
/** How far the party horn is unrolled, 0 to 1. */
export const horn = (t: number) =>
  ease(t, BURST + 0.05, BURST + 0.35) * (1 - ease(t, BURST + 1.5, BURST + 1.9));

/** Tidefin beside the fountain's rim, on the ground: at the burst it
 *  slaps the water with a paw and splashes it up. */
export function tidefin(t: number): Actor {
  const p = filmPose();
  const slap = bump(t, BURST + 0.25, BURST + 0.6);
  // Its paw on the water's side (screen left) up and over the rim.
  p.armL =
    1.4 *
      ease(t, BURST, BURST + 0.25) *
      (1 - ease(t, BURST + 0.7, BURST + 1.1)) +
    0.5 * slap;
  const joy = cheer(t);
  p.armR = -1.8 * joy;
  p.ears = 0.08 * Math.sin(t * 5);
  hop(p, t, [BURST + 0.75], 6, 0.36);
  breathe(p, t, 3.1);
  p.mood = joy > 0.2 || t > TITLE ? "happy" : "normal";
  return {
    id: "tidefin",
    view: "down",
    at: { x: 925, y: 1320, size: 280 },
    pose: p,
  };
}
/** The splash, 0 to 1 over its life. */
export const splash = (t: number) => (t - BURST - 0.45) / 0.9;

/** Coilemur on the right, cheering every pop. */
export function coilemur(t: number): Actor {
  const p = filmPose();
  const joy = cheer(t);
  p.armL = 2.0 * joy;
  p.armR = 1.8 * joy;
  p.tail = 0.08 * Math.sin(t * 2.4) + 0.1 * joy;
  hop(p, t, [...POPS.map((q) => q + 0.12), BURST + 0.2, BURST + 0.75], 7, 0.38);
  breathe(p, t, 4.2);
  p.mood = joy > 0.2 || t > TITLE ? "happy" : "normal";
  return {
    id: "coilemur",
    view: "down",
    at: { x: 585, y: 1715, size: 300 },
    pose: p,
  };
}
