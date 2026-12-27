/**
 * How a bubble shows the way its line is said: its outline, its ink and its
 * tail. The letters' weight for each voice is in themes/poster/story.css
 * (.is-shout and the others); no voice makes them smaller.
 *
 * All lengths are px at the smallest phone's 12 px letters; everything
 * grows with the letters.
 */
import type { BubbleVoice } from "../comic-types";

/**
 * One layer of a bubble, painted under the next: a flat shape reaching
 * `grow` px past the paper's edge. Ink showing round paper is the outline.
 */
export interface Layer {
  fill: "ink" | "paper" | "element";
  grow: number;
  /** Moved this far down (and a little right): a pen pressed harder there. */
  shift?: number;
  /** Broken into dashes (SVG's stroke-dasharray): a whisper's outline. */
  dash?: readonly number[];
  /**
   * The tail's own shape in this layer, so a double line still ends in one
   * point: wider at its root and longer (or, under 0, shorter) than the tail.
   */
  tail?: { grow: number; wide: number; long: number };
}

export interface VoiceLook {
  outline: "oval" | "burst";
  layers: readonly Layer[];
  /** More room round the words than plain speech has. */
  air: number;
  /** How far its spikes and ink reach past the paper's edge. */
  reach: number;
  /** How far a hand strays from the true curve. */
  stray: number;
  tail: { half: number; longest: number };
}

/** The outline's width: a thin pen, a hair heavier at the lower right. */
const LINE = 1.5;
const PEN: readonly Layer[] = [
  { fill: "ink", grow: LINE, shift: 0.35 },
  { fill: "ink", grow: LINE },
  { fill: "paper", grow: 0 },
];
const SPEECH: VoiceLook = {
  outline: "oval",
  layers: PEN,
  air: 0,
  reach: LINE,
  stray: 0.5,
  tail: { half: 4.2, longest: 26 },
};

export const VOICE_LOOKS: Readonly<Record<BubbleVoice, VoiceLook>> = {
  speech: SPEECH,
  shout: {
    ...SPEECH,
    outline: "burst",
    air: 1.5,
    reach: 11,
    tail: { half: 5.6, longest: 32 },
  },
  whisper: {
    ...SPEECH,
    layers: [
      { fill: "paper", grow: 0 },
      { fill: "ink", grow: LINE, dash: [5, 3.6] },
      { fill: "paper", grow: 0 },
    ],
  },
  small: {
    ...SPEECH,
    layers: [
      { fill: "ink", grow: 1.1 },
      { fill: "paper", grow: 0 },
    ],
    reach: 1.1,
    stray: 1,
    tail: { half: 3.2, longest: 18 },
  },
  grand: {
    ...SPEECH,
    air: 3,
    reach: 5,
    layers: [
      {
        fill: "ink",
        grow: 4.6,
        shift: 0.3,
        tail: { grow: 1.5, wide: 3.1, long: 4 },
      },
      { fill: "paper", grow: 2.9, tail: { grow: 0, wide: 2.9, long: 3.6 } },
      { fill: "element", grow: 1.3, tail: { grow: 0, wide: 1.3, long: -1 } },
      { fill: "paper", grow: 0, tail: { grow: 0, wide: 0, long: -3.6 } },
    ],
  },
};

/**
 * Whether two bubbles in a row by one speaker run into each other as one
 * outline. A burst's spikes beside a smooth curve would leave a ragged
 * notch there, so a shout keeps its whole outline and the next bubble laps
 * over it with its own.
 */
export const melts = (a: BubbleVoice, b: BubbleVoice) =>
  VOICE_LOOKS[a].outline === "oval" &&
  VOICE_LOOKS[b].outline === "oval" &&
  VOICE_LOOKS[a].layers === VOICE_LOOKS[b].layers;
