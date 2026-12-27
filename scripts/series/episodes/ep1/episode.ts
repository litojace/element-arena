/** Episode 1, whole: its scenes in order, each cut to what is shown. */
import { joined, type Part } from "../../engine/episode";
import type { VoiceStyle } from "../../engine/voice-style";
import { AT_THE_DOOR } from "./at-the-door";
import { COLD_OPEN } from "./cold-open";
import { BEATS, FIRST_KNOCK } from "./first-knock";
import { NAME_CARD } from "./name-card";
import { NIGHT_AND_NINE } from "./night-and-nine";
import { ON_THE_ROAD } from "./on-the-road";
import { PEEKING } from "./peeking";
import { SLOW_DAY } from "./slow-day";
import takes from "./takes/takes.json";

const whole = (scene: Part["scene"]): Part => ({
  scene,
  from: 0,
  to: scene.seconds,
});
const PARTS: readonly Part[] = [
  whole(COLD_OPEN),
  whole(NAME_CARD),
  whole(SLOW_DAY),
  whole(AT_THE_DOOR),
  // The voice test as the owner heard it, but for the tune before it.
  { scene: FIRST_KNOCK, from: BEATS.musicOut, to: FIRST_KNOCK.seconds },
  whole(PEEKING),
  whole(ON_THE_ROAD),
  whole(NIGHT_AND_NINE),
];
export const episode1 = (style: VoiceStyle) =>
  joined("ep1", PARTS, style, takes);
