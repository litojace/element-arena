/**
 * What a champion's gestures sound like (owner, 1 Jan; docs/story-audio/
 * direction.md, "The gestures"): a gesture's sound is its own on every page,
 * and no page writes one down. Only the light ones have any, and of those a
 * page plays one or two: who it is about, where nothing else is heard and
 * nobody is sad. A page that means a light gesture tenderly says so (`plain`
 * in its sheet of sounds), and so can one act (`sound: false`).
 */
import type { CharacterId } from "@arena/shared";
import type { AnyMood } from "../../../creature-design";
import { isGuest } from "../cast";
import type { ComicActor, ComicPanel } from "../comic-types";
import { COMIC_CUES, type ComicCue } from "../cues";
import { stopsAfter, type CueTuning } from "../cues/cue";
import { HEARD_MS } from "../cues/heard-for";
import { moodsOf, type Act } from "./acts";
import type { GestureName } from "./gestures";
import { mannerOf } from "./manners";
import { momentsOf, type Moments } from "./moments";

interface Voice {
  cue: ComicCue;
  /** What it is heard with (moments.ts). */
  with: "head" | "body" | "lands";
  /** How far into the recording that moment is, ms. */
  into?: number;
}
/** One note a beat: each so many semitones off its recording's, and each a
 *  little softer, as the beats get smaller. */
interface BeatVoice {
  cue: ComicCue;
  with: "beats";
  tune: readonly number[];
}

/** Those that talk, listen, think, agree or are sorry have none: a page is
 *  full of them, and they are mostly quiet. */
const VOICES: Partial<Record<GestureName, Voice | BeatVoice>> = {
  start: { cue: "gestureStart", with: "head" },
  cheer: { cue: "gestureCheer", with: "lands", into: 170 },
  point: { cue: "gesturePoint", with: "lands", into: 200 },
  shrug: { cue: "gestureShrug", with: "body" },
  offer: { cue: "gestureOffer", with: "lands", into: 150 },
  hips: { cue: "gestureProud", with: "lands", into: 115 },
  proud: { cue: "gestureProud", with: "lands", into: 115 },
  laugh: { cue: "gestureLaugh", with: "beats", tune: [0, -3, 0, -3, -5] },
  wave: { cue: "gestureWave", with: "beats", tune: [0, -3, 0] },
};
/** How much softer each beat is than the one before. */
const BEAT_FADES = 0.92;
/** A beat that would meet another sound is left out; with fewer than this
 *  left it is no laugh any more. */
const FEWEST_BEATS = 3;

/** Nothing light is heard while somebody on the page looks so… */
const HEAVY: ReadonlySet<AnyMood> = new Set(["sad", "ashamed"]);
/** …or from one who looks so: what it does is meant softly… */
const SOFTLY: ReadonlySet<AnyMood> = new Set(["gentle"]);
/** …but for these: a giggle, and a shrug with a smile. */
const LIGHT_ANYWAY: ReadonlySet<GestureName> = new Set(["laugh", "shrug"]);
/** A panel has this many at most, this far apart (ms). */
const MOST = 2;
const APART_MS = 2600;
/** Between it and any other sound of the page (ms). */
const CLEAR_MS = 40;
/** An act this near a bubble of its own (ms) is its speaker's. */
const SPEAKS_MS = 1000;

/** One note of a gesture's sound, as panelCues plays it. */
export interface GestureNote {
  at: number;
  cue: ComicCue;
  volume: number;
  tuning?: CueTuning;
}
type Span = readonly [from: number, to: number];

function notesOf({ does }: Act, moments: Moments): GestureNote[] {
  const voice = VOICES[does];
  if (!voice) return [];
  const { cue } = voice;
  if (voice.with === "beats")
    return moments.beats.map((at, i) => ({
      at: Math.round(at),
      cue,
      volume: BEAT_FADES ** i,
      tuning: { semitones: voice.tune[i % voice.tune.length] },
    }));
  return [
    { at: Math.round(moments[voice.with] - (voice.into ?? 0)), cue, volume: 1 },
  ];
}
const spanOf = (notes: readonly GestureNote[]): Span => [
  notes[0].at,
  notes.at(-1)!.at + HEARD_MS[notes[0].cue],
];
const meet = (a: Span, b: Span, apart = 0) =>
  a[0] < b[1] + apart && b[0] < a[1] + apart;

/** Whether an actor wears one of these faces at one of these times. */
const looks = (
  actor: ComicActor,
  faces: ReadonlySet<AnyMood>,
  times: readonly number[],
) =>
  times.some((ms) => {
    const worn = moodsOf(actor).filter(({ at }) => at <= ms);
    return faces.has(worn.at(-1)?.mood ?? actor.mood ?? "normal");
  });

/** Whether the page itself wants nothing light between these: it is silent,
 *  hushed or softened there, or somebody on it is sad. */
function heavy({ sound, actors }: ComicPanel, [from, to]: Span) {
  if (sound?.silent || sound?.plain || (sound?.soft ?? 1) < 1) return true;
  if (sound?.hush?.some((h) => meet([h.at, h.until ?? Infinity], [from, to])))
    return true;
  return actors.some((actor) => looks(actor, HEAVY, [from, to]));
}

/** One of the page's other sounds: when, which, and how it is tuned. */
type OtherCue = readonly [at: number, cue: ComicCue, tuning?: CueTuning];
const spanOfOther = ([at, cue, tuning]: OtherCue): Span => [
  at,
  at +
    Math.max(
      COMIC_CUES[cue].clear ?? 0,
      Math.min(HEARD_MS[cue], stopsAfter(tuning)),
    ),
];

/** The sounds of `panel`'s gestures, beside its `others`; `you`: who the
 *  player is. */
export function gestureSounds(
  panel: ComicPanel,
  others: readonly OtherCue[],
  you?: CharacterId,
): GestureNote[] {
  const taken = others.map(spanOfOther);
  const wished = panel.actors.flatMap((actor) => {
    const who = actor.who === "you" ? you : actor.who;
    if (who && isGuest(who)) return [];
    return (actor.acts ?? []).flatMap((act) => {
      const moments = momentsOf(act, mannerOf(who as CharacterId));
      if (!moments || act.sound === false) return [];
      const all = notesOf(act, moments),
        notes = all.filter(
          (note) =>
            !taken.some((other) => meet(other, spanOf([note]), CLEAR_MS)),
        );
      if (notes.length < Math.min(all.length, FEWEST_BEATS) || !notes.length)
        return [];
      const span = spanOf(notes);
      if (
        heavy(panel, span) ||
        (looks(actor, SOFTLY, span) && !LIGHT_ANYWAY.has(act.does))
      )
        return [];
      const speaks = (panel.bubbles ?? []).some(
        (bubble) =>
          bubble.who === actor.who &&
          Math.abs((bubble.at ?? 0) - (act.at ?? 0)) <= SPEAKS_MS,
      );
      return [{ notes, speaks }];
    });
  });
  // Who speaks goes first, then who is first.
  wished.sort(
    (a, b) =>
      Number(b.speaks) - Number(a.speaks) || a.notes[0].at - b.notes[0].at,
  );
  const played: GestureNote[][] = [];
  for (const { notes } of wished)
    if (
      played.length < MOST &&
      played.every(
        (p) =>
          p[0].cue !== notes[0].cue &&
          !meet(spanOf(p), spanOf(notes), APART_MS),
      )
    )
      played.push(notes);
  return played.flat();
}
