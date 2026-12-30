/**
 * Shots 23 to 37, or from another shot on (`--from 13`), with one of the scores
 * under them, or as they are today:
 *   npx tsx scripts/series/episodes/ep2/sound/try-pushes.mts <folder> [today | caper | fuse]…
 * writes <folder>/<name>/sound.wav and its stems. With frames that draw-cut.mts
 * drew of them, `--frames <its folder>` makes <folder>/<name>.mp4 too.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import type { SceneScript } from "../../../engine/scene";
import { stretchOf } from "../../../engine/stretch-of";
import { finish } from "../../../sound/finish";
import { mixScene, STEMS } from "../../../sound/mix";
import { speakerFrom } from "../../../sound/takes";
import { writeWav } from "../../../sound/wav";
import { soundOf } from "../../sound-of";
import { theShot } from "../plan/timed";
import { kitchenAs, pushesAs, type Direction } from "./pushes";
import { filmTry } from "./try-film";
import { EPISODE_2 } from "./script";
import { underScore } from "./under-the-score";

const TODAY = "today";
const directions: readonly Direction[] = ["caper", "fuse"];
const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    frames: { type: "string" },
    from: { type: "string", default: "23" },
    to: { type: "string", default: "37" },
  },
});
/** From "...Angry butter." until the door is shut, if nothing else is asked. */
const SHOWS = { first: Number(values.from), last: Number(values.to) },
  last = theShot(SHOWS.last),
  STRETCH = { from: theShot(SHOWS.first).at, to: last.at + last.lasts };
const [folder, ...asked] = positionals;
if (!folder) throw new Error("Say the folder to write to");

/** The film with these cues for its chase. */
function scoredBy(direction: Direction): SceneScript {
  const cues = [kitchenAs(direction), ...pushesAs(direction)],
    isChase = ({ from, to }: { from: number; to: number }) =>
      cues.some((it) => from < it.to && to > it.from);
  return {
    ...EPISODE_2,
    music: [...EPISODE_2.music.filter((it) => !isChase(it)), ...cues],
    sounds: underScore(EPISODE_2.sounds, cues),
  };
}
const { takes } = await soundOf("ep2");
for (const name of asked.length ? asked : [TODAY, ...directions]) {
  const direction = directions.find((it) => it === name);
  if (!direction && name !== TODAY)
    throw new Error(`No score "${name}": ${[TODAY, ...directions].join(", ")}`);
  const work = join(folder, name);
  mkdirSync(work, { recursive: true });
  const { whole, stems } = mixScene(
    stretchOf(direction ? scoredBy(direction) : EPISODE_2, STRETCH),
    speakerFrom(takes),
  );
  for (const stem of STEMS)
    writeWav(join(work, `stem-${stem}.wav`), stems[stem]);
  const raw = join(work, "raw.wav"),
    sound = join(work, "sound.wav");
  writeWav(raw, whole);
  finish(raw, sound);
  if (values.frames)
    filmTry({ frames: values.frames, sound, out: `${work}.mp4`, ...SHOWS });
  console.log(`${work}: ${(STRETCH.to - STRETCH.from).toFixed(2)} s`);
}
