/**
 * What the Octave's snapshots say, note by note, and what each Keeper does
 * at a moment from it: awake or standing still, its move winding up or past,
 * how lit it is, how far it has come out onto the floor. Numbers only.
 */
import {
  OCTAVE,
  type OctaveSnapshot,
} from "../../../../../packages/shared/src/story/octave-game";
import { OCTAVE_NOTES } from "../../../../../packages/shared/src/story/octave";
import { ramp } from "../fawnfare/step-line";

/** Every note's Keeper, in the notes' order. */
export const KEEPER_COUNT = OCTAVE_NOTES.length;
/** When each Keeper's own move lands, from your move's start (s). */
const STRIKES: readonly number[] = [
  OCTAVE.meteor.lands,
  0,
  0,
  OCTAVE.runes.shown - OCTAVE.see,
  0,
  OCTAVE.gale.from,
  OCTAVE.ribbon.full,
];
/** How things ease (s): lighting up, going dim, and stepping out and back. */
const EASE = {
  up: 0.4,
  down: 0.9,
  rests: 0.8,
  out: 1.1,
  leaves: 0.35,
  back: 0.9,
};
/** It moves on this long after its note rang, then stands still again (s). */
const SETTLES = 1.6;
/** Where a note we never heard is put: all it does is over (s). */
const LONG_AGO = 60;
/** How lit: before its note, once its note is held, and while it plays. The
 *  last to play stays lit: the chord lights them all right after. */
const LIGHT = { waits: 0, held: 0.55, plays: 1 };

/** One note as it has gone so far (the room's times). */
interface NoteStory {
  /** Its first go, and the one now. */
  firstAt: number;
  goAt: number;
  /** This go is over: it rang, or was missed. */
  endAt?: number;
  rang: boolean;
}

/** What a Keeper does at a moment. */
export interface KeeperMoment {
  awake: boolean;
  windup: number;
  castAge?: number;
  /** 0 as it waits, dim, to 1. */
  light: number;
  /** 0 where it stands to 1 out on its note's spot. */
  out: number;
}

/** Where the note's own move is at a moment, for what it draws on the floor. */
export interface NoteMoment {
  /** The room's time your move began (or begins). */
  actAt: number;
  /** Seconds into your move; below 0 while you watch. */
  t: number;
  /** Seconds since this go was over; undefined while it is on. */
  over?: number;
  rang: boolean;
  /** 0 to 1: up as it is set out, down again once it is over. */
  shows: number;
}

export class OctaveTimeline {
  private readonly notes: (NoteStory | undefined)[] = [];
  private hangsAt = Infinity;
  /** What the room said last. */
  now?: OctaveSnapshot;

  hear(told: OctaveSnapshot) {
    this.now = told;
    const { note, step, since } = told;
    this.ringBefore(step === "hang" ? KEEPER_COUNT : note, since);
    if (step === "hang") {
      this.hangsAt = Math.min(this.hangsAt, since);
      return;
    }
    const known = this.notes[note];
    if (step === "see" || !known) {
      const goAt = step === "see" ? since : since - OCTAVE.see;
      if (known && !(goAt > known.goAt)) known.goAt = goAt;
      else
        this.notes[note] = {
          firstAt: known?.firstAt ?? goAt,
          goAt,
          rang: false,
        };
    }
    const story = this.notes[note]!;
    if (step === "ring" || step === "sour") {
      story.endAt = since;
      story.rang = step === "ring";
    }
  }

  /**
   * The room plays a note only once the one before it is held: one whose
   * ringing never reached us (you came back in, a snapshot was lost) rang.
   */
  private ringBefore(count: number, since: number) {
    for (let note = 0; note < count; note++) {
      const story = this.notes[note];
      if (story?.rang) continue;
      const from = since - LONG_AGO;
      this.notes[note] = {
        ...(story ?? { firstAt: from, goAt: from }),
        endAt: story ? since : from,
        rang: true,
      };
    }
  }

  /** The room's time a note rang and has been held since. */
  heldSince(note: number) {
    const story = this.notes[note];
    return story?.rang ? story.endAt : undefined;
  }

  /** Undefined before the note's first go. */
  moment(note: number, time: number): NoteMoment | undefined {
    const story = this.notes[note];
    if (!story) return undefined;
    const { goAt, endAt, rang } = story;
    const actAt = goAt + OCTAVE.see;
    const over = endAt === undefined ? undefined : Math.max(0, time - endAt);
    return {
      actAt,
      t: time - actAt,
      over,
      rang,
      shows: ramp((time - goAt) / EASE.up) * (1 - ramp((over ?? 0) / EASE.up)),
    };
  }

  keeper(note: number, time: number): KeeperMoment {
    const story = this.notes[note];
    const chord = ramp((time - this.hangsAt) / EASE.rests);
    if (!story) return { awake: false, windup: 0, light: LIGHT.waits, out: 0 };
    const { firstAt, goAt, endAt, rang } = story;
    const strike = Math.min(
      goAt + OCTAVE.see + STRIKES[note],
      endAt ?? Infinity,
    );
    const past = time - strike;
    const over = rang ? time - endAt! : -Infinity;
    const after = note < KEEPER_COUNT - 1 ? LIGHT.held : LIGHT.plays;
    const played =
      LIGHT.plays +
      (after - LIGHT.plays) * ramp((over - EASE.rests) / EASE.down);
    const lit = ramp((time - firstAt) / EASE.up) * played;
    return {
      awake: over < SETTLES,
      windup:
        past < 0 ? Math.max(0.01, 1 + past / Math.max(0.1, strike - goAt)) : 0,
      castAge: past < 0 ? undefined : past,
      light: lit + (1 - lit) * chord,
      out:
        ramp((time - firstAt) / EASE.out) *
        (1 - ramp((over - EASE.leaves) / EASE.back)),
    };
  }
}
