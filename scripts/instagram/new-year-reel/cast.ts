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
import { WINTER } from "./winter";
import { partyHat, type PAPERS } from "./party-hat";
import {
  BURST,
  FUSE,
  GRIN,
  LAUNCH,
  LIFT,
  LOOK,
  POPS,
  RETURN,
  TITLE,
  TOUCH,
} from "./story";

const MOODS: Mood[] = ["normal", "happy", "hurt", "focus"];
const HATS: Partial<Record<CharacterId, keyof typeof PAPERS>> = {
  auralynx: "pink",
  mystowl: "gold",
  coilemur: "blue",
};
export const CAST: [CharacterId, View][] = [
  ["auralynx", "down"],
  ["lumoth", "down"],
  ["mystowl", "down"],
  ["tidefin", "down"],
  ["coilemur", "down"],
  ["cindrake", "down"],
];
let tailScale = [1, 0, 0, 1, 0, 0];
/** Cindrake's tail without the flame drawn on its tip: the film burns a real
 *  one there (fire.ts; owner, 29 Dec). */
function noTailFlame(part: string, svg: string) {
  if (part !== "tail") return svg;
  let n = 0;
  const out = svg.replace(
    /<path d="M(?:170 108Q156 96|171 104Q166 96)[^>]*\/>/g,
    () => (n++, ""),
  );
  if (n !== 2) throw new Error(`Cindrake's tail flame: ${n} shapes, not 2`);
  // The game draws the part at its own scale: keep it, to find the tail's end.
  const m = svg.match(/<g transform="matrix\(([^)]*)\)/);
  if (m) tailScale = m[1].split(/[ ,]+/).map(Number);
  return out;
}
export async function loadCast() {
  const rigs = new Map<string, FilmRig>();
  await Promise.all(
    CAST.map(async ([id, view]) => {
      const paper = HATS[id];
      const hat = paper ? partyHat(id, view, paper) : undefined;
      rigs.set(
        `${id}:${view}`,
        await filmRig(
          id,
          view,
          MOODS,
          hat,
          id === "cindrake" ? noTailFlame : undefined,
          WINTER[id],
        ),
      );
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
export const ROCKET = { x: 625, foot: 1740, size: 2.4 };
/** From the rocket's foot to its head (its cone), at its size. */
export const ROCKET_TALL = 70 * ROCKET.size;
import { BURST_AT } from "./bursts";
export { BURST_AT };
/** The rocket's climb, 0 on the ground to 1 at the burst. */
export const climb = (t: number) => ease(t, LAUNCH, BURST);
export function rocketAt(t: number) {
  const span = BURST - LAUNCH;
  const s = Math.min(1, Math.max(0, (t - LAUNCH) / span));
  // A slow first 0.15 s out of the tube, then a dash that keeps speeding up.
  const slow = 0.15 / span;
  const q =
    s < slow
      ? 0.025 * (s / slow) ** 2
      : 0.025 + 0.975 * ((s - slow) / (1 - slow)) ** 1.15;
  const k = climb(t);
  return {
    x: lerp(ROCKET.x, BURST_AT.x, q) + 12 * Math.sin(k * 5),
    y: lerp(ROCKET.foot - ROCKET_TALL, BURST_AT.y, q),
    gone: t >= BURST,
  };
}

/** Everyone watches the rocket climb: eyes wide open, craning up a little. */
function watchUp(p: FilmPose, t: number) {
  const w =
    ease(t, LAUNCH + 0.1, LAUNCH + 0.4) * (1 - ease(t, BURST, BURST + 0.2));
  if (w <= 0) return;
  p.sy *= 1 + 0.035 * w;
  p.sx *= 1 - 0.015 * w;
  p.y -= 4 * w;
  if (w > 0.5) p.mood = "normal";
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
  watchUp(p, t);
  return {
    id: "auralynx",
    view: "down",
    at: { x: 405, y: 1680, size: 380 },
    pose: p,
  };
}

/** Lumoth's wingbeats a second: hovering, and chasing the rocket. */
const HOVER = 2.6,
  CHASE = 4;
/** How many beats it has made by `t`, so its pace changes without a jump. */
function beats(t: number) {
  const from = LAUNCH + 0.15,
    to = LAUNCH + 0.9,
    calm = BURST + 0.2,
    slow = BURST + 1.2;
  let extra = 0;
  const STEP = 1 / 120;
  for (let s = from; s < t; s += STEP)
    extra += Math.min(STEP, t - s) * (ease(s, from, to) - ease(s, calm, slow));
  return HOVER * t + (CHASE - HOVER) * extra;
}
/** The beat at `t`: `up` 1 at the top and -1 at the bottom, quicker down than
 *  up; `wide`, full at mid-stroke; `sink`, the body pushed up by each
 *  downstroke and settling on the way back. */
function beatAt(t: number) {
  const a = beats(t) * Math.PI * 2;
  const w = a - 0.3 * Math.cos(a);
  const up = Math.cos(w);
  return { up, wide: 1 - 0.16 * up * up, sink: Math.sin(w) };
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
  // It stays up after the burst (no way home to the sparkler passes clear of
  // Auralynx's and Mystowl's faces): it hovers there, on the rocket's left.
  const back = 0 * ease(t, RETURN, RETURN + 1.1);
  // After the burst it stays where the chase left it, on the rocket's left.
  const highUp = {
    x: BURST_AT.x - 175 + 14 * Math.sin((t - BURST) * 1.3),
    y: 820 + 10 * Math.sin((t - BURST) * 2.1),
  };
  const follow =
    t < BURST
      ? // Beside it, to its left, clear of Tidefin's and everyone's faces.
        { x: r.x - 175, y: Math.min(1180, Math.max(r.y + 30, 820)) }
      : highUp;
  const k = chase * (1 - back);
  // Up first, then across: it climbs clear of everyone's heads before it
  // crosses the group. On the way home it goes across first, high, past the
  // fountain's side of Auralynx, and only then comes down to the sparkler.
  const up = ease(t, LAUNCH + 0.15, LAUNCH + 0.5) * (1 - back);
  const x = lerp(orbit.x, follow.x, k),
    y = lerp(lerp(orbit.y, 1100, up), follow.y, k);
  // Its feet's height above the ground, in its own units (the rig's y).
  p.y = -((ground - y - size * 0.55) / size) * 100;
  // Both wings beat together (owner, 31 Dec: "lumoth đập cánh chưa tự
  // nhiên": they rocked like a seesaw), the body rising on each downstroke.
  const beat = beatAt(t);
  p.beat = { up: beat.up * (0.3 + 0.08 * k) - 0.02, wide: beat.wide };
  p.y += beat.sink * (1.3 + 0.7 * k);
  p.tilt = 0.06 * Math.sin(t * 2.1) + 0.1 * k * Math.sign(follow.x - orbit.x);
  p.head = 0.05 * Math.sin(t * 2.1 + 1);
  p.armL = 0.6 + 0.3 * k;
  p.armR = -0.6 - 0.3 * k;
  breathe(p, t, 2, 0.01);
  p.mood = t > BURST + 0.1 ? "happy" : "normal";
  return { id: "lumoth", view: "down", at: { x, y: ground, size }, pose: p };
}

/**
 * Cindrake lights the rocket with its tail, told so it reads without sound
 * (story.ts): it faces us the whole film (its front view, mirrored so the
 * tail is on the rocket's side), looks at the rocket, grins at us, lifts its
 * tail as the flame grows, swings the flame down onto the fuse's end and
 * watches it there, then hops back with its ears covered, and cheers.
 */
export const CINDRAKE_AT = { x: 890, y: 1680, size: 380, flip: true };
/** The tail's turn that lays its flame on the snow beside its feet. */
export const TAIL_DOWN = 1.75;
/** Where the tail's fire sits: the tail's end, in its box's units. */
export function tailEnd() {
  const [a, b, c, d, e, f] = tailScale;
  const x = 172,
    y = 108;
  return { x: a * x + c * y + e, y: b * x + d * y + f };
}
/** How strong the tail's fire burns: it grows as the tail lifts, flares at
 *  the touch, and settles once the fuse has caught. */
export const flameOf = (t: number) =>
  0.25 +
  0.55 * ease(t, LIFT, LIFT + 0.3) * (1 - ease(t, FUSE, FUSE + 0.4)) +
  0.6 * bump(t, TOUCH - 0.05, TOUCH + 0.35);
export function cindrake(t: number): Actor {
  const p = filmPose();
  // On this mirrored front view a positive turn of the head leans it toward
  // the tail's side, where the rocket and the fuse are.
  const atRocket =
    ease(t, LOOK, LOOK + 0.2) * (1 - ease(t, GRIN - 0.12, GRIN + 0.08));
  const lift = ease(t, LIFT, LIFT + 0.3);
  const down = ease(t, TOUCH - 0.3, TOUCH);
  const away = ease(t, FUSE, FUSE + 0.35);
  p.tail =
    0.05 * Math.sin(t * 3) * (1 - lift) +
    -0.35 * lift * (1 - down) +
    TAIL_DOWN * down * (1 - away);
  p.tailSize = 1 + 0.14 * lift * (1 - away);
  const watching =
    ease(t, TOUCH - 0.35, TOUCH - 0.15) *
    (1 - ease(t, FUSE + 0.05, FUSE + 0.25));
  p.head = 0.26 * atRocket + 0.2 * watching;
  // Hops back from it and covers its ears till the rocket is away.
  const ears =
    ease(t, FUSE + 0.1, FUSE + 0.3) *
    (1 - ease(t, LAUNCH + 0.25, LAUNCH + 0.5));
  // Paws pressed to the sides of its head, over its face (the front view's
  // arms are short: the horns are out of reach, the cheeks are not).
  p.armL = 2.15 * ears;
  p.armR = -2.15 * ears;
  p.sink += 6 * ears;
  p.armsFront = ears > 0.35;
  hop(p, t, [FUSE + 0.12], 9, 0.36);
  p.x = -16 * ease(t, FUSE + 0.12, FUSE + 0.45);
  // Waiting, then watching it climb; the burst and its cheer.
  const joy = cheer(t);
  p.armL += 2.0 * joy * (0.85 + 0.15 * Math.sin(t * 9));
  p.armR -= 1.8 * joy * (0.85 + 0.15 * Math.sin(t * 9));
  hop(p, t, [BURST + 0.1, BURST + 0.75, BURST + 1.35], 8, 0.4);
  breathe(p, t, 1.1);
  p.mood =
    t >= GRIN && t < LIFT + 0.25
      ? "happy"
      : t >= TOUCH - 0.35 && t < FUSE + 0.1
        ? "focus"
        : ears > 0.5 && t < LAUNCH + 0.15
          ? "hurt"
          : joy > 0.2 || t > TITLE
            ? "happy"
            : "normal";
  return { id: "cindrake", view: "down", at: CINDRAKE_AT, pose: p };
}

/** Mystowl, a night owl: up past midnight, a party horn at the burst. */
export function mystowl(t: number): Actor {
  const p = filmPose();
  const joy = cheer(t);
  p.armL = 1.6 * joy;
  p.armR = -1.4 * joy;
  hop(p, t, [BURST + 0.15], 6, 0.36);
  p.beat = { up: 0.15 * joy * Math.sin(t * 14), wide: 1 };
  breathe(p, t, 2.2);
  p.mood =
    joy > 0.3 || t > TITLE
      ? "happy"
      : blinking(t, [0.4, 3.6, 9.4])
        ? "happy"
        : "normal";
  watchUp(p, t);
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
  watchUp(p, t);
  return {
    id: "tidefin",
    view: "down",
    at: { x: 815, y: 1290, size: 275 },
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
  watchUp(p, t);
  return {
    id: "coilemur",
    view: "down",
    at: { x: 985, y: 1365, size: 255 },
    pose: p,
  };
}
