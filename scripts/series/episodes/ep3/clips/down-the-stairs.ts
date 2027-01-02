/** Shot 5: Pyranda beside the open stairs, still out of breath. It hears
 *  something: its eyes go there, then its head, then all of it turns to the
 *  black, and it asks. Far below something drips, and it draws itself in. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT } from "../../../engine/arm-poses";
import { faceAt, type FaceMark } from "../../../engine/faces";
import type { TailPose } from "../../../engine/tail-chain";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, ease, mix } from "../../../engine/time";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { DRIPS_AT, GETS_ITS_BREATH } from "../plan/moments";
import { FORTY_FLOORS } from "../shots/forty-floors";
import { cutShot } from "../plan/cut";
import { shotOf, type Clip } from "./clip";
import { DRAWN_IN } from "./drawn-in";
import { lineIn, saying } from "./lines";
import { turnsRound } from "./turns-round";

const TURN = Math.PI * 2;
const DID_IT_FOLLOW_US = lineIn(5, "ep3-n1-pyranda-follow");
/** First it only gets its breath, three times; then something: what goes to the
 *  stairs, one after the other. */
const { hears: HEARS } = GETS_ITS_BREATH,
  LOOKS = { eyes: HEARS, head: HEARS + 0.2, body: HEARS + 0.52 } as const,
  PANTS = 2.8,
  /** With the third breath. */
  EYES_OPEN = [0.7, 0.86] as const;
/** Voltkit: glad, when it sees that Pyranda only pants; and then its eyes are on
 *  that one's face, and on the stairs when something drips there. */
const VOLTKIT_LOOKS: readonly FaceMark[] = [
  { from: 0, mood: "worried" },
  { from: 0.8, mood: "happy" },
  { from: HEARS + 0.6, mood: "normal", gaze: "left" },
  { from: DRIPS_AT + 0.16, mood: "normal", gaze: "down-left" },
];
const BACKS = [DRIPS_AT + 0.08, DRIPS_AT + 0.4] as const,
  BACK_BY = 0.07;
/** Ears, in radians: from the front each to its own side, tired and up to hear;
 *  from the side both back on the head, folded. */
const EARS = { tired: 0.4, listen: -0.1, folded: 0.5 } as const;
/** How high its flame burns, against the game's own. */
const FIRE = { tired: 0.55, afraid: 0.36 } as const;

function tailAt(t: number, afraid: number): TailPose {
  const { bends } = swaying(TAILS.low, t, 4 * (1 - afraid));
  return {
    bends: bends.map((it, i) => mix(it, DRAWN_IN.bends[i], afraid)),
    fire: mix(FIRE.tired, FIRE.afraid, ease(t, DRIPS_AT, DRIPS_AT + 0.12)),
  };
}
/** To us, out of breath, until it listens. */
function listening(pyranda: Actor, t: number): Actor {
  const hears = ease(t, LOOKS.eyes - 0.1, LOOKS.eyes + 0.15),
    head = ease(t, LOOKS.head, LOOKS.head + 0.28),
    still = 1 - 0.8 * hears,
    pants = still * Math.sin(TURN * PANTS * t),
    earsLate = still * Math.sin(TURN * (PANTS * t - 0.16)),
    // (Out of its mouth as it sinks.)
    breathesOut = Math.cos(TURN * PANTS * t) < 0;
  return {
    ...{ ...pyranda, facing: "down", mood: "worried" },
    gaze: t < LOOKS.eyes ? undefined : "left",
    mouth: t < LOOKS.eyes && breathesOut ? "open" : "small",
    arms: both(FRONT.lap),
    tail: tailAt(t, 0),
    before: turnsRound(t, LOOKS.body, -1).before,
    turned: { ears: mix(EARS.tired + 0.14 * earsLate, EARS.listen, hears) },
    act(s) {
      // (Up with the breath, head and shoulders, over a seat that stays.)
      s.p.head.y -= 1.75 * pants;
      s.squash(1 - 0.02 * pants, 1 + 0.034 * pants);
      tilts(s, -9 * head);
      s.shut(
        Math.max(1 - ease(t, ...EYES_OPEN), blinks(t, [LOOKS.head + 0.04])),
      );
      turnsRound(t, LOOKS.body, -1).act(s);
    },
  };
}
/** To the stairs: it asks, and leans in to look. */
function asking(pyranda: Actor, t: number): Actor {
  const afraid = ease(t, DRIPS_AT + 0.05, DRIPS_AT + 0.3),
    back = ease(t, ...BACKS),
    looks = ease(t, HEARS + 1, HEARS + 1.7) * (1 - afraid);
  return {
    ...pyranda,
    at: { ...pyranda.at, x: pyranda.at.x + BACK_BY * back },
    mood: t >= DRIPS_AT ? "surprised" : "worried",
    mouth: saying(DID_IT_FOLLOW_US, t, "small" as const, "worried"),
    tail: tailAt(t, afraid),
    glows: mix(1, 0.55, afraid),
    before: turnsRound(t, LOOKS.body, -1).before,
    act(s) {
      alive(s, t, 4, 0.7);
      s.move(0, -2.2 * bump(t, ...BACKS));
      s.p.ears.rotation += EARS.folded * afraid;
      leansBack(s, -7 * looks + 7 * afraid);
      bows(s, 6 * looks - 5 * afraid);
      s.shut(blinks(t, [3.3]));
      turnsRound(t, LOOKS.body, -1).act(s);
    },
  };
}

export const DOWN_THE_STAIRS: Clip = {
  shot: shotOf(FORTY_FLOORS, 5),
  seconds: cutShot("5").lasts,
  faces: {
    voltkit: VOLTKIT_LOOKS,
    pyranda: [
      { from: 0, mood: "worried" },
      { from: LOOKS.eyes, mood: "worried", gaze: "left" },
      { from: DRIPS_AT, mood: "surprised", gaze: "left" },
    ],
  },
  moves(t, { who: [pyranda, voltkit] }) {
    const { face, shut } = faceAt(t, VOLTKIT_LOOKS);
    return {
      who: [
        t < LOOKS.body ? listening(pyranda, t) : asking(pyranda, t),
        {
          ...voltkit,
          tail: swaying(TAILS.pleased, t * 1.6, 6),
          ...{ mood: face.mood, gaze: face.gaze },
          act(s) {
            alive(s, t, 3.2, 0.8);
            s.shut(Math.max(shut, blinks(t, [3.2])));
          },
        },
      ],
    };
  },
};
