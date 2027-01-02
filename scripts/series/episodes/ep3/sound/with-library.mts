/**
 * Episode 3 with the library's music:
 *   npx tsx scripts/series/episodes/ep3/sound/with-library.mts <folder>
 * writes sound.wav and its stems, and checks what a mix must keep: music
 * 12 dB under every phrase, cuts on the beat, silence round the knocks.
 */
import { speakerFrom } from "../../../sound/takes";
import { scoreFilm } from "../../../sound/with-library";
import { soundOf } from "../../sound-of";
import { cutShot } from "../plan/cut";
import {
  ARRIVING,
  DARK,
  onTheFilm,
  OWN_PIECES,
  THE_REST,
} from "./library-cues";

const folder = process.argv[2];
if (!folder) throw new Error("Say the folder to write the sound to");
const { script, takes } = await soundOf("ep3"),
  /** A shot with nothing but rain: round the knocks, the talk. */
  bare = (name: string) => {
    const { at, lasts } = cutShot(name);
    return { from: at, to: at + lasts };
  };
const wrong = scoreFilm(folder, {
  ...{ script, speak: speakerFrom(takes), ownPieces: OWN_PIECES },
  cues: [...ARRIVING, ...THE_REST].map(onTheFilm),
  free: DARK.map(onTheFilm),
  silent: ["7", "11", "12", "20", "40", "43", "44"].map(bare),
});
process.exitCode = wrong.length ? 1 : 0;
