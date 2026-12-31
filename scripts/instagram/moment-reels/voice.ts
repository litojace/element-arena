/**
 * Lays a Reel's narrator over its game sound (README.md here): each line cut
 * from the recorded take and put on its second, the game's sound lower for as
 * long as somebody speaks.
 */
import { existsSync } from "node:fs";
import { loudness } from "../level";
import { run } from "../reel-page";
import { OUT } from "./plan";
import type { Voice } from "./reel";

/** Loudness before the final level (LUFS): the voice stands over the game. Each
 * line has it on its own: an actor says one almost in a whisper, 11 dB under
 * the next (the ref's "Fifteen seconds earlier", 30 Dec). */
const LUFS = { voice: -15, game: -20 };
/** Keeps a line's loudest syllables whole once it is raised. */
const PEAKS = "alimiter=limit=0.9:attack=2:release=80:level=false";
/** Each line's soft edges (s), so no cut clicks. */
const EDGE = 0.03;

/** When a line has been said, on the Reel's clock. */
export const saidBy = ({ at, take: [from, to] }: Voice["lines"][number]) =>
  at + to - from;

const cutOf = ([from, to]: Voice["lines"][number]["take"]) =>
  `atrim=${from}:${to},asetpts=PTS-STARTPTS`;

/** The ffmpeg graph: input 0 the game's sound, input 1 the take. The gains (dB)
 * are the game's, and each line's. */
export function voiceGraph(
  { lines }: Voice,
  gain: { game: number; lines: number[] },
) {
  const cuts = lines.map(({ take: [from, to], at }, i) => {
    const length = to - from;
    return `[t${i}]${cutOf([from, to])},volume=${gain.lines[i].toFixed(2)}dB,${PEAKS},afade=t=in:d=${EDGE},afade=t=out:st=${(length - EDGE).toFixed(3)}:d=${EDGE},adelay=${Math.round(at * 1000)}:all=1[l${i}]`;
  });
  const all = lines.map((_, i) => `[l${i}]`).join("");
  return [
    `[1:a]aresample=48000,aformat=channel_layouts=stereo,asplit=${lines.length}${lines.map((_, i) => `[t${i}]`).join("")}`,
    ...cuts,
    `${all}amix=inputs=${lines.length}:normalize=0:duration=longest,apad,asplit=2[said][key]`,
    `[0:a]aresample=48000,aformat=channel_layouts=stereo,volume=${gain.game.toFixed(2)}dB[game]`,
    `[game][key]sidechaincompress=threshold=0.03:ratio=5:attack=40:release=450[under]`,
    `[under][said]amix=inputs=2:normalize=0:duration=first[out]`,
  ].join(";");
}

/** Writes the game's sound with the narrator, `total` seconds long, to `out`:
 * each cut's own file, so two cuts at once don't read each other's. */
export function withVoice(
  game: string,
  voice: Voice,
  total: number,
  out: string,
) {
  const take = `${OUT}/voice/${voice.take}.mp3`;
  if (!existsSync(take)) throw new Error(`voice: no recorded take at ${take}`);
  const graph = voiceGraph(voice, {
    game: LUFS.game - loudness(game),
    lines: voice.lines.map(
      (line) => LUFS.voice - loudness(take, cutOf(line.take)),
    ),
  });
  // prettier-ignore
  run("ffmpeg", [
    "-v", "error", "-y", "-i", game, "-i", take, "-filter_complex", graph,
    "-map", "[out]", "-t", total.toFixed(3), "-c:a", "pcm_s16le", out,
  ]);
  return out;
}
