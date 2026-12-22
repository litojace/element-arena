/**
 * Prism Promenade (chapter 5; painted by scenery/paint/promenade.ts):
 *
 * - far: the washed-out midnight sky, the Sun Atrium at the road's end;
 * - middle: the glass-roofed boulevard, where the cast stands;
 * - near: the west arch's column and its sunglasses stall, or the stall's
 *   counter along a close shot.
 *
 * The first evening looks west instead, to the sunset behind the arch; its
 * lamps catch group by group. The night is seen from the Atrium's terrace,
 * over the glass roof, to the peaks and one small light.
 */
import { LANCE_BOX } from "../scenery/prism-lances-places";
import { PROMENADE_BOXES } from "../scenery/promenade-places";
import type { Backdrop, ScenePiece } from "./backdrop";

const FAR: ScenePiece[] = [{ picture: "promenade-far" }];
const FAR_SOFT: ScenePiece[] = [{ picture: "promenade-far-soft" }];
const WIDE_SOFT: ScenePiece = { picture: "promenade-wide-soft" };

const LANCES: ScenePiece[] = [
  { picture: "prism-lance-first", box: LANCE_BOX, at: 500 },
  { picture: "prism-lance-second", box: LANCE_BOX, at: 900 },
  { picture: "prism-lance-third", box: LANCE_BOX, at: 1300 },
];

export const PROMENADE_BACKDROPS = {
  "promenade-wide": {
    layers: { far: FAR, mid: [{ picture: "promenade-wide" }] },
    ground: "painted",
  },
  /** From under the west arch. */
  "promenade-arch": {
    layers: {
      far: FAR,
      mid: [{ picture: "promenade-wide" }],
      near: [{ picture: "promenade-arch", box: PROMENADE_BOXES.arch }],
    },
    ground: "painted",
  },
  /** …and with room for a caption in the haze under the roof. */
  "promenade-arrival": {
    layers: {
      far: FAR,
      mid: [
        { picture: "promenade-wide" },
        { picture: "promenade-haze", box: PROMENADE_BOXES.haze },
      ],
      near: [{ picture: "promenade-arch", box: PROMENADE_BOXES.arch }],
    },
    ground: "painted",
  },
  /** Close, behind the stall's counter. */
  "promenade-counter": {
    layers: {
      far: FAR_SOFT,
      mid: [WIDE_SOFT],
      near: [{ picture: "promenade-counter", box: PROMENADE_BOXES.counter }],
    },
    ground: "painted",
  },
  /** Out of focus, behind a close shot. */
  "promenade-soft": {
    layers: { far: FAR_SOFT, mid: [WIDE_SOFT] },
    ground: "painted",
  },
  /** Through Halcyra's lens, at one pane of the Atrium's window. */
  "promenade-lens": {
    layers: {
      far: FAR_SOFT,
      mid: [WIDE_SOFT],
      near: [{ picture: "kingfisher-lens" }],
    },
    ground: "painted",
  },
  /** Prism lances over the east roofs, one after another. */
  "promenade-lances": {
    layers: {
      far: [...FAR, ...LANCES],
      mid: [{ picture: "promenade-wide" }],
    },
    ground: "painted",
  },
  "promenade-lamp": {
    layers: {
      far: FAR_SOFT,
      mid: [
        WIDE_SOFT,
        { picture: "promenade-lamp", box: PROMENADE_BOXES.lamp },
        {
          picture: "promenade-lamp-glow",
          box: PROMENADE_BOXES.lampGlow,
          motion: "breathe",
        },
      ],
    },
    ground: "painted",
  },
  "promenade-photo": {
    layers: {
      far: FAR,
      mid: [
        { picture: "promenade-wide" },
        { picture: "promenade-photo", box: PROMENADE_BOXES.photo },
      ],
    },
    ground: "painted",
  },
  /** Madame Sunny's doorstep, and Trinket's. */
  "promenade-door": {
    layers: { mid: [{ picture: "promenade-door" }] },
    ground: "painted",
  },
  "promenade-door-trinket": {
    layers: { mid: [{ picture: "promenade-door-trinket" }] },
    ground: "painted",
  },
  /** The first real evening: its lamps catch as the panel plays. */
  "promenade-dusk": {
    layers: {
      far: [{ picture: "promenade-dusk-far" }],
      mid: [
        { picture: "promenade-dusk" },
        {
          picture: "promenade-dusk-near",
          at: 4400,
          box: PROMENADE_BOXES.duskNear,
        },
        {
          picture: "promenade-dusk-middle",
          at: 5100,
          box: PROMENADE_BOXES.duskMiddle,
        },
        {
          picture: "promenade-dusk-last",
          at: 5800,
          box: PROMENADE_BOXES.duskLast,
        },
      ],
    },
    ground: "painted",
    light: "moon",
  },
  "promenade-night": {
    layers: {
      far: [
        { picture: "promenade-night-far" },
        { picture: "promenade-night-light", box: PROMENADE_BOXES.highLight },
      ],
      mid: [{ picture: "promenade-night" }],
    },
    ground: "painted",
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
