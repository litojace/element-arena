/** Speaks a line in the film's voice style: babble, its take, or both. */
import type { CharacterId } from "@arena/shared";
import { join } from "node:path";
import type { Line, Take } from "../engine/speech";
import type { VoiceStyle } from "../engine/voice-style";
import { samples } from "./dsp";
import type { Speaker } from "./mix";
import { levelingOf, speak, voiceOf } from "./voices";
import { readTake } from "./wav";

/** The babble under a take's end: how loud beside a line of babble, how far
 *  into the last word it comes in, how long it outlasts the words. */
const UNDER = { loud: 0.2, from: 0.3, past: 0.16 } as const;

/** The champion's own babble of the last syllable, on the take's last note. */
function underEnd(line: Line<CharacterId>, take: Take) {
  const last = line.syllables?.at(-1);
  if (!last) throw new Error(`"${line.id}" has no syllables to babble`);
  const from = take.lastWordAt + (take.seconds - take.lastWordAt) * UNDER.from;
  const voice = { ...voiceOf(line.who), pitch: take.endsOnHz, attack: 0.12 };
  const tail = {
    ...last,
    onset: "none",
    ends: undefined,
    for: take.seconds + UNDER.past - from,
    // It falls away gently from wherever the words ended.
    pitch: [0.4, -1.2],
  } as const;
  return {
    sound: speak(
      { ...line, syllables: [tail], loud: UNDER.loud * (line.loud ?? 1) },
      { ...voice, release: 0.2 },
    ),
    at: line.at + from,
  };
}

function readLine(line: Line<CharacterId>, take: Take, folder: string) {
  const sound = readTake(join(folder, `${line.id}.wav`));
  const loud = voiceOf(line.who).loud * (line.loud ?? 1);
  // Leveled by its words: the breath before them is no part of how loud it is.
  const words = sound.subarray(samples(take.lead));
  const gain = levelingOf(words, loud);
  return { sound: sound.map((v) => v * gain), at: line.at - take.lead };
}

export function speakerFor(style: VoiceStyle, folder: string): Speaker {
  return (line) => {
    if (!line.take) return [{ sound: speak(line), at: line.at }];
    const read = readLine(line, line.take, folder);
    // A scream is all voice already: nothing goes under it.
    return style === "blend" && line.text
      ? [read, underEnd(line, line.take)]
      : [read];
  };
}
