// How the moon lies this frame: what the battle tells the rig, as the turn of
// its cradle, its breath, its face, its cap, its lamp and its dreams. Looks
// only: every time and place of the fight is the server's.
import { showsHurt } from "../../boss-life/hurt";
import type { SnoozakuCue } from "../../boss-snoozaku";
import { clamp, lerp, smooth } from "../kit/color";
import type { CapWay } from "./cap";
import type { Chapter } from "./cloud";
import type { MoonEyes, MoonMouth } from "./moods";

export interface MoonStance {
  chapter: Chapter;
  /** How far into this chapter's temper it is (0-1). */
  turned: number;
  /** The cradle's turn (radians, to the right above zero), and its hop (up). */
  rock: number;
  hop: number;
  /** Its breath: how much wider and taller than at rest. */
  wide: number;
  tall: number;
  /** The cloud's own, a beat behind. */
  puff: number;
  eyes: MoonEyes;
  mouth: MoonMouth;
  cap: { way: CapWay; turn: number; slip: number };
  bob: number;
  /** The lamp's swing off straight down, and how brightly it burns (0-1+). */
  lamp: number;
  lit: number;
  /** Its weak spot, the lamp, laid open (0-1). */
  open: number;
  /** How the dreams stir in the net, how far they are out of it, and how far on their way home. */
  stir: number;
  loose: number;
  home: number;
  snores: number;
  stars: number;
  /** Beaten: how far it has rolled onto its side, and how far its color has gone. */
  fallen: number;
  dim: number;
  /** Its moon in gold leaf. */
  gilded: boolean;
  /** Seconds, or 0 where nothing moves. */
  clock: number;
}

/** 1 fading to 0 over `d` seconds after something happened. */
const after = (age: number, d: number) =>
  age < 0 || age > d ? 0 : 1 - age / d;
/** Its cradle: how far it rocks, and how fast. */
const ROCK = { far: 0.055, fast: 0.95 };
const REST: Record<Chapter, [MoonEyes, MoonMouth]> = {
  1: ["asleep", "smile"],
  2: ["peek", "pout"],
  3: ["furious", "grump"],
};
/** From this much of a nap on, its eyes are shut. */
export const ASLEEP = 0.5;
/** Now and then, a bad dream: every so many seconds, for this long. */
const BAD_DREAM = { every: 9, lasts: 3.2 };
/** How far it lies on its side when beaten. */
export const FALLEN = 0.36;

export function moonStance(c: SnoozakuCue & { gilded?: boolean }): MoonStance {
  const live = !c.reduced,
    t = live ? c.time : 0,
    chapter = clamp(Math.round(c.phase), 1, 3) as Chapter,
    /** Held still, all of it hangs plumb. */
    swing = (late: number) => (live ? Math.sin((t - late) * ROCK.fast) : 0),
    breath = Math.sin(t * 1.5),
    [eyes, mouth] = REST[chapter],
    S: MoonStance = {
      chapter,
      turned: live ? smooth(0.05, 0.7, c.roarAge) : 1,
      rock: ROCK.far * swing(0),
      hop: 0,
      wide: 0.012 * breath,
      tall: 0.016 * breath,
      puff: 0.02 * Math.sin(t * 1.5 - 0.7),
      eyes,
      mouth,
      cap: { way: "hanging", turn: 0.03 * swing(0.5), slip: 0 },
      bob: 0.16 * swing(0.9),
      lamp: 0.13 * swing(0.8),
      lit: 0.25,
      open: 0,
      stir: live ? 1 : 0,
      loose: 0,
      home: 0,
      snores: chapter === 1 ? 1 : 0,
      stars: 0,
      fallen: 0,
      dim: 0,
      gilded: !!c.gilded,
      clock: t,
    };
  if (chapter === 1) badDream(S, t);
  if (chapter === 3) S.loose = S.turned;
  if (chapter > 1) S.cap.turn += 0.1 * S.turned;
  winding(S, c, t);
  if (live) following(S, c);
  const roar = live && chapter > 1 ? after(c.roarAge, 1.3) : 0;
  if (roar > 0.05) {
    S.eyes = chapter === 3 ? "wide" : "peek";
    S.mouth = "roar";
    S.cap.way = "blown";
    S.hop += 7 * roar;
    S.tall += 0.05 * roar;
    S.rock += Math.sin(c.time * 17) * 0.04 * roar;
  }
  const jolt = live ? after(c.nightmareAge, 1) : 0;
  if (jolt > 0.05) {
    S.eyes = "wide";
    S.mouth = "frown";
    S.rock += Math.sin(c.time * 17) * 0.05 * jolt;
    S.snores *=
      1 - smooth(0, 0.15, c.nightmareAge) * smooth(1, 0.7, c.nightmareAge);
    S.stir += 2 * jolt;
  }
  if (c.exposed && !c.stagger) {
    S.eyes = "wide";
    S.mouth = "o";
    S.open = 1;
    S.lit = 1;
    S.snores = 0;
    S.hop += 3;
    S.cap.turn += 0.12;
  }
  if (c.stagger) {
    S.eyes = "dizzy";
    S.mouth = "droop";
    S.open = 1;
    S.lit = 1;
    S.stars = 1;
    S.snores = 0;
    S.cap.way = "hanging";
    S.rock = live ? 0.13 * Math.sin(t * 2.4) : 0.06;
  }
  if (live && !c.dead && c.hurt > 0) {
    if (showsHurt(c, "idle")) {
      S.eyes = "hurt";
      S.mouth = "frown";
    }
    S.tall -= 0.05 * c.hurt;
    S.wide += 0.04 * c.hurt;
  }
  if (c.dead) beaten(S, c);
  else if (c.nap) napping(S, c.nap);
  return S;
}

/** It frowns in its sleep and pulls its cap down over the dream. */
function badDream(S: MoonStance, t: number) {
  const into = t % BAD_DREAM.every,
    late = BAD_DREAM.every - BAD_DREAM.lasts,
    deep = smooth(late, late + 0.5, into) * smooth(9, 8.5, into);
  if (deep < 0.5) return;
  S.eyes = "troubled";
  S.mouth = "frown";
  S.snores = 0;
  S.cap.slip = 5 * (deep * 2 - 1);
  S.stir += deep * 2 - 1;
}
/** Each attack gathers in the part it comes from. */
function winding(S: MoonStance, c: SnoozakuCue, t: number) {
  const w = clamp(c.windup || 0);
  switch (c.windKind) {
    case "lullaby":
      S.mouth = "o";
      if (S.chapter === 1) S.eyes = "asleep";
      S.rock += 0.06 * Math.sin(t * 2.6) * w;
      break;
    case "tail-splash":
      // It leans away as its cap is flung up behind it (snoozaku/slam-limb.ts).
      S.eyes = S.chapter === 3 ? "furious" : "peek";
      S.mouth = "grump";
      S.rock -= 0.16 * w;
      S.cap.way = "blown";
      S.cap.turn -= 0.25 * w;
      break;
    case "dream-bubbles":
      S.mouth = "o";
      S.stir += 2.5 * w;
      S.tall += 0.03 * w;
      break;
    case "falling-stars":
      // It shakes its lamp.
      S.lit = Math.max(S.lit, 1.2 * w);
      S.lamp += 0.5 * Math.sin(t * 9) * w;
      S.rock += 0.05 * Math.sin(t * 9 + 0.8) * w;
      break;
    case "whale-song": {
      const snore = 0.5 + 0.5 * Math.sin(t * 5.5);
      S.eyes = "asleep";
      S.mouth = "snore";
      S.cap.way = "blown";
      S.wide += (0.03 + 0.04 * snore) * w;
      S.tall += (0.03 + 0.04 * snore) * w;
      // It rises on its breath, so its whole mouth clears the cloud.
      S.hop += 9 * w;
      S.snores = 1;
      break;
    }
    case "dream-sequence":
      S.eyes = "asleep";
      S.mouth = "smile";
      S.lit = Math.max(S.lit, w);
      S.snores = 1;
      break;
  }
}
function following(S: MoonStance, c: SnoozakuCue) {
  if (c.castKind === "tail-splash") {
    const k = after(c.castAge, 0.7);
    if (k <= 0) return;
    S.eyes = "wide";
    S.mouth = "roar";
    S.rock += 0.14 * k;
    S.wide += 0.05 * k;
    S.tall -= 0.07 * k;
  } else if (c.castKind === "whale-song" && c.castAge < 0.8) {
    S.eyes = "asleep";
    S.mouth = "snore";
    S.cap.way = "blown";
  } else if (c.castKind === "lullaby" && c.castAge < 0.8) S.mouth = "o";
  else if (c.castKind === "falling-stars") {
    const k = after(c.castAge, 0.8);
    S.lit = Math.max(S.lit, k);
    S.lamp += 0.4 * Math.sin(c.time * 9) * k;
  }
}
/** Sung back to sleep, whatever its temper was: its dreams settle in the net. */
function napping(S: MoonStance, nap: number) {
  if (nap >= ASLEEP) {
    S.eyes = "asleep";
    S.mouth = "smile";
    S.cap.way = "hanging";
  }
  S.cap.slip = 0;
  S.snores = nap;
  S.stir = lerp(S.stir, 1, nap);
  S.loose = lerp(S.loose, 0, nap);
}
/** It rolls onto its side in the cloud, and the dreams go home. */
function beaten(S: MoonStance, c: SnoozakuCue) {
  const age = c.reduced ? 9 : c.deadAge,
    down = smooth(0, 1.1, age),
    settling = c.reduced ? 0 : Math.sin(age * 7) * 0.04 * after(age, 1.8);
  S.fallen = down;
  S.rock = FALLEN * down + settling;
  S.hop = 0;
  S.wide = S.tall = 0;
  S.eyes = "dizzy";
  S.mouth = "droop";
  S.cap = { way: "hanging", turn: 0.12 * down, slip: 0 };
  // Whatever it swung to, it comes to hang straight down.
  S.lamp = lerp(S.lamp, 0, down) + settling * 2;
  S.bob = 0;
  S.lit = 0;
  S.open = 0;
  S.loose = Math.max(S.loose, down);
  S.home = smooth(0.5, 2.6, age);
  S.stir = 0;
  S.snores = 0;
  // The dreams rise where its stars would turn.
  S.stars = 0;
  S.dim = smooth(0.6, 1.9, age);
}
