/**
 * What is heard as Terradon's stone breaks off it (ComicActor.stone): one
 * short sound for each thing its picture does, at the moment it does it
 * (cast/stone-coat/times.ts). Nothing here has a time of its own, so a stone
 * that breaks faster is heard faster; and as each sound is short, a tap or a
 * page turned stops the stone with what is left unsaid (comic-cues.ts).
 */
import { STONE_MOMENTS, type Moment } from "./cast/stone-coat/times";
import type { ComicPanel } from "./comic-types";
import type { ComicCue } from "./cues";
import type { CueTuning } from "./cues/cue";

interface StoneSound {
  at: number;
  cue: ComicCue;
  volume: number;
  tuning?: CueTuning;
}

/** How one kind of moment is heard: of its rung (cues/rungs.ts), the largest
 *  at `volume`, and the smallest quieter by up to `less` dB and higher by up
 *  to `higher` semitones, as a small stone is. */
interface Voice {
  cue: ComicCue;
  volume: number;
  less: number;
  higher: number;
}
const VOICES: Record<keyof typeof STONE_MOMENTS, Voice> = {
  loosens: { cue: "stonePebble", volume: 0.6, less: 6, higher: 2 },
  taps: { cue: "stonePebble", volume: 1, less: 6, higher: 6 },
  cracks: { cue: "stoneCrack", volume: 0.45, less: 6, higher: 4 },
  letsGo: { cue: "stoneLoose", volume: 0.8, less: 6, higher: 3 },
  lands: { cue: "stoneKnock", volume: 1, less: 8, higher: 5 },
};

const heard = (
  { at, size }: Moment,
  { cue, volume, less, higher }: Voice,
): StoneSound => ({
  at,
  cue,
  volume: volume * 10 ** ((-less * (1 - size)) / 20),
  tuning: { semitones: higher * (1 - size) },
});

/** One stone breaking, ms from the poke. */
const BREAKING: readonly StoneSound[] = [
  ...(Object.keys(VOICES) as (keyof typeof VOICES)[]).flatMap((kind) =>
    STONE_MOMENTS[kind].map((moment) => heard(moment, VOICES[kind])),
  ),
  {
    at: Math.max(...STONE_MOMENTS.lands.map(({ at }) => at)),
    cue: "stoneDust",
    volume: 0.8,
  },
];

/** Every sound of the stones that break in `panel`, ms from its start. */
export const stoneSounds = ({ actors }: ComicPanel): StoneSound[] =>
  actors.flatMap(({ stone }) => {
    const { wakes } = stone ?? {};
    return wakes === undefined
      ? []
      : BREAKING.map((sound) => ({ ...sound, at: wakes + sound.at }));
  });
