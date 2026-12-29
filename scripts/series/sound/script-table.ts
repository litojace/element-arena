/**
 * An episode's sound script: a table by time of what is seen, said and heard,
 * and where nothing is, on purpose. All of it is read from the scenes, so it
 * is right as long as it is made again (sound-script.mts).
 */
import type { CharacterId } from "@arena/shared";
import type { Episode } from "../engine/episode";
import type { MusicCue, Sound, Stretch } from "../engine/scene";
import { takeOf, type Line } from "../engine/speech";
import { hushesOf, isBed } from "./beds";
import { RATE, toDb } from "./dsp";
import { makeSound } from "./foley";
import { onPhone, windows } from "./heard";
import { LEVEL } from "./mix";
import { playMusic } from "./music";
import { PIECE_NAMES, SOUND_NAMES } from "./names";
import { besideSpoken, SPOKEN_RMS } from "./voices";

/** What one shot shows, from its cut on. */
export interface Shot {
  at: number;
  shows: string;
  /** A silence in it that is meant, where the sounds don't tell. */
  quiet?: string;
}

const clock = (t: number) => {
  const tenths = Math.round(t * 10);
  return `${Math.floor(tenths / 600)}:${((tenths % 600) / 10).toFixed(1).padStart(4, "0")}`;
};
const span = ({ from, to }: Stretch) => `${clock(from)}–${clock(to)}`;
const named = <T>(names: Record<string, T>, what: string): T => {
  const name = names[what];
  if (!name) throw new Error(`"${what}" has no name in sound/names.ts`);
  return name;
};
const meets = (a: Stretch, b: Stretch) => a.from < b.to && a.to > b.from;
const startsIn = (t: number, shot: Stretch) => t >= shot.from && t < shot.to;

/** How loud a sound is on a phone, beside a spoken line, in words. */
const LOUDNESS = [
  { from: -3, says: "as loud as a voice" },
  { from: -9, says: "a little under a voice" },
  { from: -18, says: "soft" },
  { from: -Infinity, says: "faint" },
] as const;
const SPOKEN_DB = toDb(SPOKEN_RMS * LEVEL.voice);
/** This far under its loudest a sound has gone. */
const GONE_DB = 30;
function heardAs(it: Sound) {
  const made = onPhone(makeSound(it));
  const list = windows([made, made], 0, made.length / RATE),
    top = Math.max(...list.map((w) => w.db)),
    there = list.filter((w) => w.db > top - GONE_DB);
  const beside =
    top - toDb(Math.SQRT2) + toDb((it.loud ?? 1) * LEVEL.sounds) - SPOKEN_DB;
  return {
    from: it.at + there[0].t,
    to: it.at + there.at(-1)!.t + 0.1,
    says: LOUDNESS.find(({ from }) => beside >= from)!.says,
    beside,
  };
}
function effect(it: Sound) {
  const { says, beside, ...when } = heardAs(it),
    db = Math.round(beside);
  return `${named(SOUND_NAMES, it.kind)} ${span(when)}, ${says} (${db > 0 ? "+" : ""}${db || 0} dB)`;
}
const line = (it: Line<CharacterId>, scream: boolean) => {
  const said = { from: it.at, to: it.at + takeOf(it).seconds },
    how = scream ? "a cry" : it.said;
  const who = it.who[0].toUpperCase() + it.who.slice(1),
    beside = besideSpoken(it);
  const words = scream
    ? ""
    : ` “${it.text.replace(/\s+/g, " ").replace(/[“”]/g, "'")}”`;
  return `**${who}**${words} ${span(said)}${how ? ` (${how}${beside ? `, ${beside > 0 ? "+" : ""}${beside} dB` : ""})` : ""}`;
};
function musicIn(cue: MusicCue, shot: Stretch) {
  const { name, enters } = named(PIECE_NAMES, cue.piece),
    says: string[] = [];
  if (startsIn(cue.from, shot))
    says.push(`enters ${clock(cue.from)} ${enters}`);
  else says.push("goes on");
  if (cue.holds && startsIn(cue.holds.from, shot))
    says.push(`holds its breath ${span(cue.holds)}`);
  if (cue.climbs && startsIn(cue.climbs.from, shot))
    says.push(`its highest voice climbs a half step ${span(cue.climbs)}`);
  const last = cue.stops ? cue.to : cue.from + playMusic(cue).lastNote;
  if (startsIn(last - 1e-6, shot))
    says.push(
      cue.stops
        ? `cut off at ${clock(cue.to)}`
        : `last note ${clock(last)}, rings out`,
    );
  return `${name}: ${says.join("; ")}`;
}
/** Each knock with the hush round it, and the freeze. */
function silences(episode: Episode, freezes: Stretch) {
  const { sounds } = episode.script;
  return [
    ...hushesOf(sounds).map((it) => ({
      ...it,
      why: "round the knock: no music, what is behind it holds its breath",
    })),
    { ...freezes, why: "nothing at all: the picture has stopped" },
  ];
}

const HEAD = [
  "From–to",
  "Picture",
  "Line",
  "Sound effects",
  "Ambience",
  "Music",
  "Silence on purpose",
];
const row = (cells: readonly string[]) => `| ${cells.join(" | ")} |`;
const cell = (all: readonly string[]) => all.join("<br>") || "–";

/** The whole table. `freezes`: from the last moving picture to the first
 *  card's breath. */
export function soundTable(
  episode: Episode,
  shots: readonly Shot[],
  freezes: Stretch,
) {
  const { script } = episode,
    quiet = silences(episode, freezes);
  const rows = shots.map(({ at, shows, quiet: meant }, i) => {
    const shot = { from: at, to: shots[i + 1]?.at ?? script.seconds };
    const beds = script.sounds.filter(
      (it) =>
        isBed(it.kind) &&
        (it.for === undefined
          ? startsIn(it.at, shot)
          : meets({ from: it.at, to: it.at + it.for }, shot)),
    );
    return row([
      span(shot),
      shows,
      cell([
        ...script.lines
          .filter((it) => startsIn(it.at, shot))
          .map((it) => line(it, false)),
        ...script.screams
          .filter((it) => startsIn(it.at, shot))
          .map((it) => line(it, true)),
      ]),
      cell(
        script.sounds
          .filter((it) => !isBed(it.kind) && startsIn(it.at, shot))
          .sort((a, b) => a.at - b.at)
          .map(effect),
      ),
      cell([...new Set(beds.map((it) => named(SOUND_NAMES, it.kind)))]),
      cell(
        script.music
          .filter((cue) => meets(cue, shot))
          .map((cue) => musicIn(cue, shot)),
      ),
      cell([
        ...(meant ? [meant] : []),
        ...quiet
          .filter((it) => startsIn(it.from, shot))
          .map((it) => `${span(it)} ${it.why}`),
      ]),
    ]);
  });
  return [row(HEAD), row(HEAD.map(() => "---")), ...rows].join("\n");
}
