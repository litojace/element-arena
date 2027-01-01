/** Episode 1, whole: its scenes in order, each cut to what is shown. */
import { joined, type Part } from "../../engine/episode";
import { AT_DOOR, AT_THE_DOOR } from "./at-the-door";
import { COLD_OPEN } from "./cold-open";
import { BEATS, FIRST_KNOCK } from "./first-knock";
import { LAST_DROP } from "./last-drop";
import { NAME_CARD } from "./name-card";
import { NINE, NINE_IT_IS } from "./nine";
import { ON_THE_ROAD } from "./on-the-road";
import { PEEKING } from "./peeking";
import { SECOND_STEP } from "./second-step";
import { OPENS, SETTING_OUT } from "./setting-out";
import { SLOTH_TIME } from "./sloth-time";
import { SLOW, SLOW_DAY } from "./slow-day";
import { TIME_CARD } from "./time-card";
import { BOX_ALONE, THE_BOX_ALONE } from "./the-box-alone";
import { THE_EYE } from "./the-eye";
import type { SpokenWords } from "../../engine/lip-sync";
import { withSounds, type Take } from "../../engine/speech";
import sounds from "./takes/sounds.json";
import takes from "./takes/takes.json";

const whole = (scene: Part["scene"]): Part => ({
  scene,
  from: 0,
  to: scene.seconds,
});
const PARTS: readonly Part[] = [
  whole(COLD_OPEN),
  whole(NAME_CARD),
  whole(TIME_CARD),
  // The knock is seen at the door, then in the three of them.
  { scene: SLOW_DAY, from: SLOW.opens, to: SLOW.knock },
  { scene: THE_BOX_ALONE, from: 0, to: BOX_ALONE.toLatch },
  { scene: SLOW_DAY, from: SLOW.knock, to: SLOW.seconds },
  {
    ...{ scene: THE_BOX_ALONE, from: BOX_ALONE.toLatch, to: BOX_ALONE.seconds },
    // The rest after the clap (30 Dec): every picture after it was agreed on
    // before it.
    putIn: 0.8,
  },
  { scene: AT_THE_DOOR, from: AT_DOOR.together, to: AT_DOOR.seconds },
  // It begins at the window, before its own first second.
  { scene: FIRST_KNOCK, from: BEATS.opens, to: BEATS.seconds },
  whole(PEEKING),
  whole(LAST_DROP),
  { scene: SETTING_OUT, from: OPENS, to: SETTING_OUT.seconds },
  whole(ON_THE_ROAD),
  whole(SLOTH_TIME),
  whole(SECOND_STEP),
  { scene: NINE_IT_IS, from: NINE.opens, to: NINE.seconds },
  // (The same picture: it goes on from there.)
  { ...whole(THE_EYE), goesOn: true },
];
export const EPISODE_1 = joined(
  "ep1",
  // (The owner, 1 Jan: one smooth line at every knee.)
  PARTS.map((part) => ({ ...part, softLegs: true })),
  withSounds(
    takes as unknown as Readonly<Record<string, Take>>,
    sounds as unknown as Readonly<Record<string, SpokenWords>>,
  ),
);
