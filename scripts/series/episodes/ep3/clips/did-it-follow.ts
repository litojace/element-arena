/** Shots 5 and 7: Pyranda, out of breath, looks down the stairs; and what it
 *  says once it has heard how many they climbed. */
import { alive, blinks } from "../../../engine/acting";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, ease } from "../../../engine/time";
import { bows, tilts } from "../../ep2/cast/leaning";
import { FORTY_FLOORS } from "../shots/forty-floors";
import { shotOf, type Clip } from "./clip";
import { lineAt, saying } from "./lines";

const TURN = Math.PI * 2;
/** Breaths a second, and how deep the last ones still are. */
const PANTS = { pace: 2.7, settles: 0.3 } as const;

/** Its take (ep3-n1-pyranda-follow) begins here with 1.4 s of panting; from
 *  behind, its shoulders pant and not its mouth. */
const TAKE_AT = 0.2,
  DID_IT = TAKE_AT + 1.45,
  FOLLOW_US = TAKE_AT + 2.47;
const DOWN_THE_STAIRS: Clip = {
  shot: shotOf(FORTY_FLOORS, 5),
  seconds: 4.3,
  moves(t, { who: [pyranda] }) {
    const spent = 1 - (1 - PANTS.settles) * ease(t, DID_IT - 0.3, DID_IT),
      // It holds its breath to listen.
      holds = ease(t, FOLLOW_US + 0.75, FOLLOW_US + 1),
      breath = spent * (1 - holds) * Math.sin(TURN * PANTS.pace * t),
      leans = ease(t, FOLLOW_US - 0.5, FOLLOW_US + 0.1);
    return {
      who: [
        {
          ...pyranda,
          tail: swaying(TAILS.low, t, 4),
          turned: { ears: 0.4 - 0.22 * holds },
          act(s) {
            s.p.head.y += 1.5 * breath;
            s.squash(1 - 0.016 * breath, 1 + 0.024 * breath);
            // To one side and then the other of the dark.
            tilts(s, -5 + 9 * leans - 3 * holds);
            bows(s, 0.6 * breath);
          },
        },
      ],
    };
  },
};

const WE_DID = lineAt("ep3-n3-pyranda-we-did", 0.62);
/** At the stairs behind it, up at Voltkit, down at its own legs, at us. */
const LOOKS: readonly FaceMark[] = [
  { from: 0, mood: "worried", gaze: "left" },
  { from: 0.3, mood: "worried", gaze: "right" },
  { from: 0.62, mood: "worried", gaze: "down" },
  { from: 1.25, mood: "worried" },
];
const KNEES_STILL_SHAKE: Clip = {
  shot: shotOf(FORTY_FLOORS, 7),
  seconds: 2.4,
  faces: { pyranda: LOOKS },
  moves(t, { who: [pyranda] }) {
    const { face, shut } = faceAt(t, LOOKS),
      sinks = ease(t, 1.7, 2.1);
    return {
      who: [
        {
          ...pyranda,
          ...{ says: undefined, mood: face.mood, gaze: face.gaze },
          mouth: saying(WE_DID, t, "small" as const, "worried"),
          tail: swaying(TAILS.low, t, 4),
          act(s) {
            alive(s, t, 7, 0.9);
            tilts(s, -4 + 6 * bump(t, 0.25, 0.7) + 2 * sinks);
            // (Its knees still shake.)
            s.move(0.45 * Math.sin(t * 40) * (1 - 0.6 * sinks), 0);
            s.p.head.y += 1.6 * sinks;
            s.shut(Math.max(shut, blinks(t, [1.95], 0.2)));
          },
        },
      ],
    };
  },
};

export const DID_IT_FOLLOW: readonly Clip[] = [
  DOWN_THE_STAIRS,
  KNEES_STILL_SHAKE,
];
