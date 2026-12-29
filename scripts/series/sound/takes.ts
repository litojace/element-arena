/** Speaks a line: its take, leveled, its first word where the line starts. */
import { join } from "node:path";
import { takeOf } from "../engine/speech";
import { fromDb, samples } from "./dsp";
import type { Speaker } from "./mix";
import { levelingOf } from "./voices";
import { readTake } from "./wav";

export const speakerFrom =
  (folder: string): Speaker =>
  (line) => {
    const { lead, seconds } = takeOf(line);
    const sound = readTake(join(folder, `${line.id}.wav`));
    // Leveled by its words: the quiet round them is no part of how loud it is.
    const words = sound.subarray(samples(lead), samples(lead + seconds));
    const gain = levelingOf(words, line.said) * fromDb(line.lifted ?? 0);
    return { sound: sound.map((v) => v * gain), at: line.at - lead };
  };
