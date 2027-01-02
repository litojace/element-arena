/** Shot 5: Pyranda beside the open stairs, still out of breath. It hears
 *  something: its eyes go there, then its head, then all of it turns to the
 *  black, and it asks. Far below something drips, and it draws itself in. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT } from "../../../engine/arm-poses";
import type { TailPose } from "../../../engine/tail-chain";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, ease, mix } from "../../../engine/time";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { DRIPS_AT } from "../plan/moments";
import { FORTY_FLOORS } from "../shots/forty-floors";
import { shotOf, type Clip } from "./clip";
import { DRAWN_IN } from "./drawn-in";
import { lineIn, saying } from "./lines";

const TURN = Math.PI * 2;
/** Its take begins with 1.4 s of panting. */
const DID_IT_FOLLOW_US = lineIn(5, "ep3-n1-pyranda-follow");
/** What goes to the stairs, one after the other. */
const LOOKS = { eyes: 0.5, head: 0.78, body: 1.34 } as const;
/** Voltkit, when it sees that Pyranda only pants. */
const GLAD_AGAIN = 0.75;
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
    pants = (1 - 0.8 * hears) * Math.sin(TURN * 1.8 * t);
  return {
    ...{ ...pyranda, facing: "down", mood: "worried" },
    gaze: t < LOOKS.eyes ? undefined : "left",
    mouth: t < LOOKS.eyes ? "open" : "small",
    arms: both(FRONT.lap),
    tail: tailAt(t, 0),
    turned: { ears: mix(EARS.tired, EARS.listen, hears) },
    act(s) {
      s.p.head.y += 1.4 * pants;
      s.squash(1 - 0.014 * pants, 1 + 0.022 * pants);
      tilts(s, -9 * head);
      s.move(0, -2.5 * bump(t, LOOKS.body - 0.1, LOOKS.body + 0.02));
      s.shut(blinks(t, [LOOKS.head + 0.04, LOOKS.body - 0.07]));
    },
  };
}
/** To the stairs: it asks, and leans in to look. */
function asking(pyranda: Actor, t: number): Actor {
  const afraid = ease(t, DRIPS_AT + 0.05, DRIPS_AT + 0.3),
    back = ease(t, ...BACKS),
    looks = ease(t, 1.7, 2.4) * (1 - afraid);
  return {
    ...pyranda,
    at: { ...pyranda.at, x: pyranda.at.x + BACK_BY * back },
    mood: t >= DRIPS_AT ? "surprised" : "worried",
    mouth: saying(DID_IT_FOLLOW_US, t, "small" as const, "worried"),
    tail: tailAt(t, afraid),
    glows: mix(1, 0.55, afraid),
    act(s) {
      alive(s, t, 4, 0.7);
      s.move(0, -2.5 * bump(t, LOOKS.body, LOOKS.body + 0.14));
      s.move(0, -2.2 * bump(t, ...BACKS));
      s.p.ears.rotation += EARS.folded * afraid;
      leansBack(s, -7 * looks + 7 * afraid);
      bows(s, 6 * looks - 5 * afraid);
      s.shut(blinks(t, [3.1]));
    },
  };
}

export const DOWN_THE_STAIRS: Clip = {
  shot: shotOf(FORTY_FLOORS, 5),
  seconds: 3.9,
  faces: {
    voltkit: [
      { from: 0, mood: "worried" },
      { from: GLAD_AGAIN, mood: "happy" },
    ],
    pyranda: [
      { from: 0, mood: "worried" },
      { from: LOOKS.eyes, mood: "worried", gaze: "left" },
      { from: DRIPS_AT, mood: "surprised", gaze: "left" },
    ],
  },
  moves: (t, { who: [pyranda, voltkit] }) => ({
    who: [
      t < LOOKS.body ? listening(pyranda, t) : asking(pyranda, t),
      {
        ...voltkit,
        tail: swaying(TAILS.pleased, t * 1.6, 6),
        // (Still worried for it, out of shot 4; then it is all right.)
        mood: t < GLAD_AGAIN ? "worried" : "happy",
        act(s) {
          alive(s, t, 3.2, 0.8);
          s.shut(blinks(t, [GLAD_AGAIN - 0.08, 3]));
        },
      },
    ],
  }),
};
