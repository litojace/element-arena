/**
 * Who does what, and when. Each friend is a pose at time `t` over the
 * game's rig (rig.ts), in the Plaza's emote channels: arms up are armL +
 * and armR − from the front, y is up when negative, in rig units (a
 * hundredth of the friend's `size`).
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import type { Mood } from "../../../apps/client/src/creature-design";
import {
  emoteMoveFor,
  emotePose,
} from "../../../apps/client/src/plaza/plaza-emote-moves";
import { arc, bump, ease, lerp, spring } from "./kit";
import {
  filmPose,
  filmRig,
  type FilmPose,
  type FilmRig,
  type Stand,
  type View,
} from "./rig";
import { santaHat } from "./santa-hat";
import { FLARE, GLARE, HOME, LIGHTS, LIT, STAR, TURN } from "./story";

const MOODS: Mood[] = ["normal", "happy", "hurt", "focus"];
const HATS = new Set<CharacterId>(["wombolder", "sunbara", "pyranda"]);
export const CAST: [CharacterId, View][] = [
  ["voltkit", "left"],
  ["glacelle", "left"],
  ["astrabun", "down"],
  ["wombolder", "left"],
  ["sunbara", "down"],
  ["pyranda", "left"],
  ["pyranda", "down"],
];
export async function loadCast() {
  const rigs = new Map<string, FilmRig>();
  await Promise.all(
    CAST.map(async ([id, view]) => {
      const hat = HATS.has(id)
        ? santaHat(id, view, view === "left" ? -1 : 1)
        : undefined;
      rigs.set(`${id}:${view}`, await filmRig(id, view, MOODS, hat));
    }),
  );
  return (id: CharacterId, view: View) => rigs.get(`${id}:${view}`)!;
}

/** One friend at one moment. */
export interface Actor {
  id: CharacterId;
  view: View;
  at: Stand;
  pose: FilmPose;
}

/**
 * Hops: each starts at a moment, lasts `len` and rises `high` rig units. A
 * crouch before, a stretch in the air, a squash on landing: the feet leave
 * and meet the ground, never slide.
 */
function hop(
  p: FilmPose,
  t: number,
  starts: number[],
  high: number,
  len = 0.4,
) {
  for (const s of starts) {
    p.y -= high * arc(t, s, s + len);
    const sq =
      0.1 * bump(t, s - 0.14, s + 0.04) -
      0.06 * bump(t, s + 0.02, s + len * 0.8) +
      0.11 * bump(t, s + len - 0.03, s + len + 0.17);
    p.sx *= 1 + sq * 0.7;
    p.sy *= 1 - sq;
    // Hats and ears trail: down as it rises, up as it falls.
    const lag = Math.sin(((t - s) / (len + 0.22)) * Math.PI * 2);
    if (t > s && t < s + len + 0.22) {
      p.hat += lag * 0.05;
      p.ears += lag * 0.06;
    }
  }
}
/** Standing and breathing. */
function breathe(p: FilmPose, t: number, phase: number, size = 0.014) {
  const b = Math.sin(t * 2.6 + phase) * size;
  p.sx *= 1 + b * 0.6;
  p.sy *= 1 - b;
}
/** A blink: the eyes shut for a tenth of a second at each moment. */
const blinking = (t: number, at: number[]) =>
  at.some((a) => t >= a && t < a + 0.12);

export function voltkit(t: number): Actor {
  const p = filmPose();
  // It puffs itself up, shaking with it, then lets go.
  const puff =
    ease(t, -0.4, LIGHTS - 0.1) * (1 - ease(t, LIGHTS, LIGHTS + 0.16));
  p.sx = 1 + 0.17 * puff;
  p.sy = 1 + 0.035 * puff;
  p.sink = 1.6 * puff;
  p.x = Math.sin(t * 34) * 0.7 * puff;
  p.ears = Math.sin(t * 29) * 0.045 * puff;
  p.tail = Math.sin(t * 31) * 0.045 * puff;
  p.armL = 0.55 * puff;
  p.armR = 0.45 * puff;
  p.head = -0.05 * puff;
  const cheer = ease(t, LIGHTS + 0.1, LIGHTS + 0.35) * (1 - ease(t, 3.4, 3.8));
  const again = ease(t, STAR, STAR + 0.2);
  const up = Math.max(cheer, again);
  p.armL += up * (1.9 + 0.35 * Math.sin(t * 11));
  p.armR += up * (1.7 - 0.35 * Math.sin(t * 11));
  p.head += 0.08 * up;
  hop(p, t, [LIGHTS + 0.08, LIGHTS + 0.62, LIGHTS + 1.16, STAR + 0.02], 10);
  breathe(p, t, 1);
  p.mood = t < 0.45 ? "focus" : t < LIGHTS + 0.02 ? "hurt" : "happy";
  return {
    id: "voltkit",
    view: "left",
    at: { x: 178, y: 1262, size: 292 },
    pose: p,
  };
}

export function glacelle(t: number): Actor {
  const p = filmPose();
  p.y = -5 + Math.sin(t * 2.3) * 1.3;
  p.wings = Math.sin(t * 7) * 0.12;
  p.head = 0.09 * (1 - ease(t, 6.4, 7)) + 0.02;
  const cheer =
    ease(t, 1.7, 1.95) * (1 - ease(t, 3.2, 3.6)) +
    ease(t, STAR + 0.1, STAR + 0.3);
  p.wings += Math.sin(t * 17) * 0.3 * cheer;
  hop(p, t, [1.8, 2.32, STAR + 0.12], 11, 0.46);
  // The flake on its nose: a small start, then a smile.
  p.x -= 1.6 * bump(t, HOME - 0.18, HOME + 0.1);
  p.tilt = -0.05 * bump(t, HOME - 0.18, HOME + 0.22);
  p.mood =
    (t > 1.75 && t < 3.6) || t > HOME + 0.02
      ? "happy"
      : blinking(t, [0.7])
        ? "happy"
        : "normal";
  return {
    id: "glacelle",
    view: "left",
    at: { x: 150, y: 1542, size: 325, flip: true },
    pose: p,
  };
}
/** Where Glacelle's nose is, in its art's units (side view). */
export const GLACELLE_NOSE = { x: 51, y: 97 };

/** How far Astrabun is down in its box: 1 hidden but for its ears. */
export function astrabun(t: number): Actor {
  const p = filmPose();
  const pop = 1.62;
  const out = spring(t, pop, 0.85);
  // Ear tips twitch over the rim before it comes.
  p.ears =
    0.05 * Math.sin(t * 9) * bump(t, 0.15, 0.95) +
    0.1 * Math.sin((t - pop) * 13) * bump(t, pop, pop + 1.1);
  p.y = lerp(37, -9, out) - 15 * arc(t, pop + 0.02, pop + 0.62);
  hop(p, t, [2.5, 3.0, STAR + 0.06], 7, 0.38);
  const up = ease(t, pop, pop + 0.2) * (1 - ease(t, 3.6, 4));
  p.armL = 1.95 * up;
  p.armR = -0.4 * up;
  p.head = 0.05 * Math.sin(t * 3.1) * ease(t, 2.4, 2.8);
  breathe(p, t, 2);
  p.mood =
    t < pop + 0.45 || (t > 6.6 && t < STAR && !blinking(t, [7.2]))
      ? "normal"
      : "happy";
  return {
    id: "astrabun",
    view: "down",
    at: { x: 326, y: 1421, size: 292 },
    pose: p,
  };
}

/** Where Wombolder walks and the ball rolls: it stops short of Pyranda, whose
 *  wave needs the room. */
export const BALL_FROM = 473;
const pushed = (t: number) => 15 * ease(t, -0.6, 1.25);
const wombolderX = (t: number) =>
  BALL_FROM - 133 + pushed(t) + 20 * ease(t, 4, 6.4);
export const BALL_R = 62;
export const BALL_FOOT = 1560;
export const ballX = (t: number) =>
  BALL_FROM + pushed(t) + 22 * (1 - (1 - ease(t, 1.1, 3.4)) ** 1.4);
export function wombolder(t: number): Actor {
  const p = filmPose();
  const push =
    1 -
    ease(t, 1.45, 1.7) +
    ease(t, 6.2, 6.5) * (1 - ease(t, STAR, STAR + 0.2));
  // (The art faces left and is flipped: forward is −x, a forward lean −.)
  p.tilt = -0.1 * push;
  p.armL = 1.25 * push;
  p.armR = 1.1 * push;
  const step = Math.sin(t * 8) * (1 - ease(t, 1.2, 1.4));
  p.legL = 0.3 * step;
  p.legR = -0.3 * step;
  p.liftL = 2.4 * Math.max(0, step);
  p.liftR = 2.4 * Math.max(0, -step);
  const cheer =
    ease(t, 1.78, 2) * (1 - ease(t, 3.3, 3.7)) +
    ease(t, STAR + 0.1, STAR + 0.3);
  p.armL += cheer * (2.1 + 0.3 * Math.sin(t * 10));
  p.armR += cheer * (1.9 - 0.3 * Math.sin(t * 10));
  p.head = 0.06 * cheer;
  hop(p, t, [1.86, 2.4, STAR + 0.1], 8);
  breathe(p, t, 3);
  p.mood =
    (t > 1.75 && t < 3.8) || t > STAR + 0.1
      ? "happy"
      : t < 1.3
        ? "focus"
        : "normal";
  return {
    id: "wombolder",
    view: "left",
    at: { x: wombolderX(t), y: 1552, size: 305, flip: true },
    pose: p,
  };
}

/** Asleep through all of it, sat on the green present (champion-sits.ts). */
export function sunbara(t: number): Actor {
  const breath = Math.sin(t * 1.9);
  const p = filmPose({ legL: 1.15, legR: -1.15, armL: 0.15, armR: -0.15 });
  p.sx = 1.05 + 0.014 * breath;
  p.sy = 0.93 - 0.02 * breath;
  // Its head nods, and once nearly drops.
  p.head = 0.07 + 0.035 * Math.sin(t * 0.95) + 0.05 * bump(t, 4.1, 5.1);
  p.sink = 1.4 + 0.7 * breath + 1.6 * bump(t, 4.1, 5.1);
  p.hat = 0.02 * Math.sin(t * 1.9 - 0.7);
  return {
    id: "sunbara",
    view: "down",
    at: { x: 790, y: 1216, size: 236 },
    pose: p,
  };
}

/** How big the tail's fire is, 0 to 1. */
export function flameSize(t: number) {
  if (t < FLARE) return 0;
  const grow =
    0.45 * spring(t, FLARE, 0.55) +
    0.27 * spring(t, FLARE + 0.55, 0.5) +
    0.28 * spring(t, FLARE + 1.1, 0.5);
  // It remembers its tail, and the fire goes in at once.
  return grow * (1 - ease(t, TURN - 0.34, TURN - 0.04));
}
const WAVE_HEIGHT = 0.78;
export function pyranda(t: number): Actor {
  const front = t >= TURN;
  const at = { x: 668, y: 1534, size: 356 };
  let p = filmPose();
  if (!front) {
    p.head = 0.1;
    const joy = ease(t, 1.7, 1.95) * (1 - ease(t, TURN - 0.62, TURN - 0.42));
    p.armL = joy * (2.0 + 0.45 * Math.sin(t * 14));
    p.armR = joy * (1.8 - 0.45 * Math.sin(t * 14));
    p.head += 0.03 * joy * Math.sin(t * 7);
    p.tail =
      0.05 * Math.sin(t * 3) +
      0.06 * joy * Math.sin(t * 7) +
      0.23 * flameSize(t);
    p.tailSize = 1 + 0.06 * flameSize(t);
    hop(p, t, [1.74, 2.26, 2.86, FLARE, 3.93, 4.5], 9, 0.42);
    // Joy stops: something is wrong behind it.
    const doubt = ease(t, TURN - 0.58, TURN - 0.38);
    p.ears = 0.12 * doubt;
    p.head -= 0.1 * doubt;
    p.mood =
      t > 1.7 && t < TURN - 0.56
        ? "happy"
        : blinking(t, [0.95])
          ? "happy"
          : "normal";
    // Down into the turn.
    const down = 0.16 * ease(t, TURN - 0.12, TURN);
    p.sx *= 1 + down * 0.7;
    p.sy *= 1 - down;
    breathe(p, t, 0);
    return { id: "pyranda", view: "left", at, pose: p };
  }
  // Turned: it has seen. Frozen a beat, then a sheepish smile and a wave.
  const age = t - TURN;
  const wave = emoteMoveFor("👋")!;
  const sorry = 0.75;
  if (age > sorry)
    p = { ...filmPose(), ...emotePose(wave, (age - sorry) * 0.55, 9) };
  // A little lower than in the Plaza: the paw waves beside the cheek.
  p.armL *= WAVE_HEIGHT;
  const rise = 0.16 * (1 - spring(t, TURN, 0.5));
  p.sx *= 1 + rise * 0.7;
  p.sy *= 1 - rise;
  p.sink += 2.2 * ease(age, 0.1, 0.35) * (1 - 0.5 * ease(t, STAR, STAR + 0.3));
  p.ears = 0;
  p.tail = 0.06 * Math.sin(t * 3);
  p.hat = 0.05 * bump(age, 0, 0.5);
  hop(p, t, [STAR + 0.04], 6);
  p.mood = age < sorry ? "normal" : "happy";
  breathe(p, t, 0);
  return { id: "pyranda", view: "down", at, pose: p };
}
/** The tail's tip in the art, each view: where its fire burns. */
export const TAIL_TIP = {
  left: { x: 152, y: 105 },
  down: { x: 149.5, y: 103 },
} as const;
/** Voltkit's: the ball that is the plug. */
export const PLUG = { x: 155, y: 110.5 };

/** The snowman's side of the joke. */
export function snowmanAt(t: number) {
  const melt =
    0.38 * ease(t, FLARE + 0.35, FLARE + 1.05) +
    0.34 * ease(t, FLARE + 0.95, FLARE + 1.6) +
    0.28 * ease(t, FLARE + 1.5, TURN + 0.2);
  return {
    melt,
    sad: ease(t, FLARE + 0.15, FLARE + 0.6),
    cross: ease(t, GLARE, GLARE + 0.22),
    look: -ease(t, FLARE - 0.02, FLARE + 0.18),
    shake: Math.sin(t * 26) * 1.4 * bump(t, GLARE - 0.05, GLARE + 0.6),
    t,
  };
}
/** How lit the scene is by the tree, 0 to 1. */
export const lit = (t: number) => ease(t, LIGHTS + 0.05, LIT);
