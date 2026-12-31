/**
 * Every sound each story comic asks for, on one clock, as Auto reads it in
 * English with the first answer to each question: what scripts/story-audio/
 * measure.py mixes and counts (docs/story-audio/README.md).
 *
 *   npx tsx --import ./scripts/story-audio/asset-names.mjs \
 *     scripts/story-audio/timeline.ts > timeline.json
 *
 * It asks the game's own code what plays when (panelCues, placeOf,
 * quietStretches, moodBefore), so it can't drift from what a player hears. Which
 * take of a sound plays is chance in the game: here a seeded one.
 */
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { comicCall } from "../../apps/client/src/story/comic/comic-sounds";
import { panelCues } from "../../apps/client/src/story/comic/comic-cues";
import {
  startReading,
  stepOn,
  pick,
  waitsForReply,
} from "../../apps/client/src/story/comic/comic-reader";
import {
  moodBefore,
  openingMood,
} from "../../apps/client/src/story/comic/comic-music";
import {
  levelAt,
  quietStretches,
} from "../../apps/client/src/story/comic/giving-way";
import { panelMs } from "../../apps/client/src/story/comic/comic-timing";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { COMIC_CUES } from "../../apps/client/src/story/comic/cues";
import { inKey } from "../../apps/client/src/story/comic/cues/pitches";
import { rungGain } from "../../apps/client/src/story/comic/cues/rungs";
import { cueRecordings } from "../../apps/client/src/story/comic/cues/takes";
import {
  placeOf,
  sheetKey,
} from "../../apps/client/src/story/comic/soundscapes";
import { PLACES } from "../../apps/client/src/story/comic/soundscapes/places";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import {
  CHAPTER_TUNES,
  tuneOf,
  type Mood,
} from "../../apps/client/src/music/chapter-tunes";
import { SOUND_FILES } from "../../apps/client/src/sounds/sound-files";

const words = (key: string) =>
  (MESSAGES.en as Record<string, string>)[key] ?? key;
/** A reader looks this long at the answers before picking one (ms). */
const ANSWER_MS = 2000;

function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
}
const fileOf = (url: string) => url.split("/").at(-1)!;

/** One comic read through: its panels, and every sound with its level. */
function read(comic: Comic) {
  const random = seeded(7);
  const last = new Map<string, number>();
  const panels: object[] = [],
    sounds: object[] = [],
    beds: object[] = [],
    songs: {
      file: string;
      at: number;
      until: number;
      from: number;
      level: number;
    }[] = [];
  const id = tuneOf(comic.id.split(".")[0]);
  let mood: Mood = "silent";
  /** When the tune last began. */
  let began = 0;
  /** The tune turns to this mood at `at` (its bar line and its ducks are left
   *  out). */
  const turnTo = (next: Mood, at: number) => {
    if (!id || next === mood) return;
    if (mood === "silent") began = at;
    else songs.at(-1)!.until = at;
    mood = next;
    if (next === "silent") return;
    const { url, gain } = CHAPTER_TUNES[id].parts[next];
    songs.push({
      file: fileOf(url),
      at,
      until: Infinity,
      from: (at - began) / 1000,
      level: gain,
    });
  };
  turnTo(openingMood(comic), 0);
  let clock = 0;
  let state = startReading();
  while (!state.done) {
    const page = comic.pages[state.page];
    const panel = page.panels[state.shown - 1];
    const asks = waitsForReply(comic, state);
    const ms = panelMs(panel, words) + (asks ? ANSWER_MS : 0);
    const key = sheetKey(page.id, state.shown - 1);

    const turn = panel.sound?.music;
    if (id) turnTo(moodBefore(comic, state), clock);
    const before = mood;
    if (turn) turnTo(turn.mood, clock + (turn.at ?? 0));

    const quiet = quietStretches(panel);
    const base = panel.sound?.soft ?? 1;
    // (No place under music.)
    const silent = before === "silent" && mood === "silent";
    const at = silent ? placeOf(panel) : undefined;
    const layers = at ? PLACES[at].beds : [];
    const turns = [0, ...quiet.flatMap((q) => [q.from, q.to]), ms]
      .filter((t) => t >= 0 && t <= ms)
      .sort((a, b) => a - b);
    for (let i = 0; i + 1 < turns.length; i++) {
      if (turns[i] === turns[i + 1]) continue;
      beds.push({
        at: clock + turns[i],
        until: clock + turns[i + 1],
        place: at ?? null,
        layers: layers.map((l) => ({
          file: fileOf(SOUND_FILES[l.bed].url),
          level:
            SOUND_FILES[l.bed].gain *
            (l.volume ?? 1) *
            base *
            levelAt(quiet, turns[i]),
          above: l.above ?? 20,
          below: l.below ?? 16000,
        })),
      });
    }
    const lettered = (panel.sounds ?? []).map((s) => ({
      at: s.at ?? 0,
      text: typeof s.text === "string" ? s.text : words(s.text.line),
    }));
    const play = (
      kind: string,
      cue: keyof typeof COMIC_CUES,
      when: number,
      volume: number,
      tuning?: Parameters<typeof comicCall>[2],
    ) => {
      const call = comicCall(cue, volume * rungGain(cue), inKey(cue, tuning));
      const file =
        cueRecordings(cue)[Math.floor(random() * cueRecordings(cue).length)];
      const t = clock + when;
      if (t - (last.get(cue) ?? -1e9) < (call?.gap ?? 0) * 1000) return;
      last.set(cue, t);
      sounds.push({
        at: t,
        kind,
        cue,
        file: fileOf(SOUND_FILES[file].url),
        level: SOUND_FILES[file].gain * (call?.volume ?? 1),
        pitch: call?.pitch ?? 1,
        cut: call?.cut ?? null,
        note: !!COMIC_CUES[cue].clear,
        lettered:
          lettered.find((l) => Math.abs(l.at - when) <= 200)?.text ?? null,
      });
    };
    for (const [when, cue, volume, tuning] of panelCues(panel)) {
      if (when > ms) continue;
      const kind = COMIC_CUES[cue].clear
        ? "note"
        : String(cue).startsWith("step")
          ? "step"
          : "cue";
      play(kind, cue, when, volume, tuning);
    }
    panels.push({
      key,
      at: clock,
      ms,
      place: at ?? null,
      backdrop: panel.backdrop,
      bubbles: panel.bubbles?.length ?? 0,
    });
    clock += ms;
    state = asks
      ? pick(comic, state, page.replies![0].id)
      : stepOn(comic, state);
  }
  turnTo("silent", clock);
  return {
    id: comic.id,
    place: comic.place,
    ms: clock,
    panels,
    sounds,
    beds,
    songs,
  };
}

process.stdout.write(JSON.stringify(COMICS.map(read)));
