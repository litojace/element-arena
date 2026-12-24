/**
 * The version 1.1 Reel's sound (README.md here): the song from its first
 * sample, never cut, and over it what the game plays in the shots whose
 * picture shows it (GAME), the song lower under each. Writes OUT/sound.wav,
 * which edit.ts levels.
 */
import { run } from "../reel-page";
import {
  RATE,
  fromDb,
  levelOf,
  loudest,
  readWav,
  writeWav,
  type Sound,
} from "../launch-reel/pcm";
import { FPS, OUT, type ShotName } from "./plan";
import { SONG } from "./song";
import { CUTS, PRESS_AT, TOTAL_FRAMES } from "./timing";

/**
 * A shot's own sound (OUT/game/<shot>/new.wav): its loudest moment and the
 * song under it, both against the song's level (dB). The song leads (owner,
 * 22 Dec), except where the words say to listen to the new sounds.
 */
const GAME: Partial<Record<ShotName, { db: number; song: number }>> = {
  supernova: { db: -1, song: -3 },
  globe: { db: -1, song: -3 },
  thunder: { db: 4, song: -7 },
};
/** The end card's button, tapped (OUT/game/tap.wav): alone, hardly there. */
const TAP = { db: -3, song: -4 };
/** How fast the song goes down and comes back (s). */
const MOVE = { down: 0.08, up: 0.35 };

const LOUD = 0.1;
/** Under this share of its loudest moment, a sound no longer holds the song down. */
const HEARD = fromDb(-26);

type Part = { sound: Sound; from: number; db: number; song: number };

function parts(): Part[] {
  const shots = CUTS.flatMap(({ shot, start }) => {
    const game = GAME[shot];
    return game
      ? [
          {
            sound: readWav(`${OUT}/game/${shot}/new.wav`),
            from: start / FPS,
            ...game,
          },
        ]
      : [];
  });
  return [
    ...shots,
    { sound: readWav(`${OUT}/game/tap.wav`), from: PRESS_AT / FPS, ...TAP },
  ];
}

/** When `sound` is first and last heard, in seconds of its own. */
function heard(sound: Sound) {
  const floor = loudest(sound, LOUD).level * HEARD;
  const step = 0.02;
  const steps = Math.floor(sound.length / 2 / RATE / step) - 1;
  const on = Array.from({ length: steps }, (_, i) => i).filter(
    (i) => levelOf(sound, i * step, (i + 1) * step) > floor,
  );
  return { first: on[0] * step, last: (on.at(-1)! + 1) * step };
}

export function mix() {
  const total = TOTAL_FRAMES / FPS;
  const songFile = `${OUT}/song.wav`;
  // prettier-ignore
  run("ffmpeg", [
    "-v", "error", "-y", "-i", `apps/client/src/music/${SONG}.m4a`,
    "-t", String(total), "-ar", String(RATE), "-ac", "2", "-c:a", "pcm_s16le",
    "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", songFile,
  ]);
  const song = readWav(songFile);
  const against = levelOf(song);
  const all = parts().map((p) => ({ ...p, ...heard(p.sound) }));
  const duck = (t: number) =>
    Math.min(
      0,
      ...all.map(({ from, first, last, song: db }) => {
        const [a, b] = [from + first, from + last];
        if (t < a) return db * Math.max(0, 1 - (a - t) / MOVE.down);
        return db * Math.min(1, Math.max(0, 1 - (t - b) / MOVE.up));
      }),
    );
  const out = song.map((v, i) => v * fromDb(duck(Math.floor(i / 2) / RATE)));
  for (const { sound, from, db, first } of all) {
    const at = Math.round(from * RATE) * 2;
    const gain = (against * fromDb(db)) / loudest(sound, LOUD).level;
    for (let i = 0; i < sound.length && at + i < out.length; i++)
      out[at + i] += sound[i] * gain;
    console.log(`  game sound from ${(from + first).toFixed(2)} s`);
  }
  const file = `${OUT}/sound.wav`;
  writeWav(file, out);
  return file;
}
