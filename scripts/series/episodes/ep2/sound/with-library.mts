/**
 * Episode 2 with the library's music:
 *   npx tsx scripts/series/episodes/ep2/sound/with-library.mts <folder>
 * writes sound.wav and its stems, and checks what a mix must keep: music
 * 12 dB under every phrase, cuts on the beat, silence round the knocks.
 */
import { speakerFrom } from "../../../sound/takes";
import { scoreFilm } from "../../../sound/with-library";
import { soundOf } from "../../sound-of";
import { LAST_SHOT } from "../film/the-end";
import { theShot } from "../plan/timed";
import {
  dreadUnder,
  dreadUnderEye,
  LIBRARY_CUES,
  OWN_PIECES,
  THINNER,
} from "./library-cues";

/** The knocks, and the breath before them. */
const KNOCKS = { from: 53.47, to: 55.7 } as const;

const folder = process.argv[2];
if (!folder) throw new Error("Say the folder to write the sound to");
const { script, takes } = await soundOf("ep2"),
  ink = script.music.find(({ piece }) => piece === "ink-tune");
if (!ink) throw new Error("Episode 2 has no ink tune");
const wrong = scoreFilm(folder, {
  ...{ script, speak: speakerFrom(takes) },
  ...{ cues: LIBRARY_CUES, ownPieces: OWN_PIECES, thinner: THINNER },
  free: [dreadUnder(ink.from), dreadUnderEye(theShot(LAST_SHOT).at)],
  silent: [KNOCKS],
});
process.exitCode = wrong.length ? 1 : 0;
