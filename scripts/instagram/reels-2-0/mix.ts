/**
 * Mixes a 2.0 Reel's sound (README.md here) from what sound.spec.ts rendered:
 * its song, its fights' own sounds, each under its picture, and its few other
 * hits (reels.ts), by ../hits-mix.ts. Writes OUT/sound/<reel>.wav, which
 * edit.ts levels, and lists what sounds when.
 */
import { mixHits, type TimedHit } from "../hits-mix";
import {
  RATE,
  loudest,
  readWav,
  writeWav,
  type Sound,
} from "../launch-reel/pcm";
import { heardOf } from "./heard";
import { openingFilm } from "./openings";
import { FPS, OUT } from "./plan";
import type { Reel } from "./reel";
import { cutsOf, framesOf } from "./timing";

/** A fight's sound rings on past its last frame this long (s), fading. */
const RING_ON = 0.4;
/** The window its loudest moment is found by (s), as hits-mix.ts places it. */
const PEAK = 0.02;

/** `sound` from `from` for `seconds`, and then its ring, fading out. */
export function part(sound: Sound, from: number, seconds: number): Sound {
  const a = Math.round(from * RATE) * 2;
  const full = Math.round(seconds * RATE) * 2;
  const ring = Math.round(RING_ON * RATE) * 2;
  return sound
    .slice(a, a + full + ring)
    .map((v, i) => (i < full ? v : v * (1 - (i - full) / ring)));
}

/** The film a shot's sound is rendered from, and how many of its frames come
 * before the shot's own: an opening is drawn over another film, and heard as it. */
const sourceOf = (name: string, { opening }: Reel, film: string) =>
  opening && film === openingFilm(name)
    ? { film: opening.film, before: opening.from ?? 0 }
    : { film, before: 0 };

/** The films a Reel's shots are heard as, each once. */
export const filmsHeard = (name: string, reel: Reel) => [
  ...new Set(
    reel.shots
      .filter((s) => s.sound !== undefined)
      .map((s) => sourceOf(name, reel, s.film).film),
  ),
];

/** Every sound a Reel is mixed from, by its name in OUT/sound/. */
export const soundsOf = (name: string, reel: Reel) => [
  `${name}-song`,
  ...new Set([
    ...filmsHeard(name, reel),
    ...reel.hits.flatMap((hit) => Object.keys(hit.sounds)),
  ]),
];

export function mix(name: string, reel: Reel) {
  const cuts = cutsOf(reel);
  const read = (file: string) => readWav(`${OUT}/sound/${file}.wav`);
  const fights = reel.shots.flatMap(({ film: shown, sound: db }, i) => {
    if (db === undefined) return [];
    const { start, frames } = cuts[i];
    const { film, before } = sourceOf(name, reel, shown);
    const from = before + cuts[i].from;
    const { lead, blows } = heardOf(film);
    const sound = part(read(film), (lead + from) / FPS, frames / FPS);
    const at = start / FPS + loudest(sound, PEAK).at;
    // The song steps back for each blow the shot shows.
    const steps = blows
      .map((blow) => blow - from / FPS)
      .filter((blow) => blow >= 0 && blow < frames / FPS)
      .map((blow) => ({
        what: `${film}: a blow`,
        at: start / FPS + blow,
        sounds: [],
      }));
    return [{ what: film, at, soft: true, sounds: [{ sound, db }] }, ...steps];
  });
  const others = reel.hits.map(({ what, shot, at, sounds, soft }) => ({
    what,
    at: (cuts.at(shot)!.start + at) / FPS,
    soft,
    sounds: Object.entries(sounds).map(([clip, db]) => ({
      sound: read(clip),
      db,
    })),
  }));
  const timed: (TimedHit & { what: string })[] = [...fights, ...others];
  for (const { what, at } of timed)
    console.log(`  ${at.toFixed(2)} s  ${what}`);
  const file = `${OUT}/sound/${name}.wav`;
  writeWav(file, mixHits(read(`${name}-song`), timed, framesOf(cuts) / FPS));
  return file;
}
