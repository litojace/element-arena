/** A stretch of a scene as a scene of its own: to hear or measure a part of a
 *  film without making all of it. */
import type { SceneScript, Stretch } from "./scene";

/** Everything in it, on a clock that starts with it. What began earlier and
 *  still goes on begins with it. */
export function stretchOf(script: SceneScript, { from, to }: Stretch) {
  const inside = (it: Stretch) => it.to > from && it.from < to,
    moved = (it: Stretch) => ({ from: it.from - from, to: it.to - from });
  const line = <T extends SceneScript["lines"][number]>(it: T) => ({
      ...it,
      ...{ at: it.at - from, until: it.until - from },
    }),
    spoken = (it: { at: number; until: number }) =>
      inside({ from: it.at, to: it.until });
  return {
    ...script,
    seconds: to - from,
    cuts: script.cuts
      ?.filter((at) => at >= from && at < to)
      .map((at) => at - from),
    lines: script.lines.filter(spoken).map(line),
    screams: script.screams.filter(spoken).map(line),
    outdoors: script.outdoors?.filter(inside).map(moved),
    sounds: script.sounds
      .filter((it) => it.at < to && it.at + (it.for ?? 1) > from)
      .map((it) => {
        const late = Math.max(0, from - it.at);
        return {
          ...it,
          at: it.at - from + late,
          ...(it.for === undefined
            ? {}
            : { for: Math.min(it.for - late, to - it.at - late) }),
        };
      }),
    music: script.music.filter(inside).map((it) => ({
      ...it,
      ...moved(it),
      ...(it.holds && { holds: moved(it.holds) }),
      ...(it.climbs && { climbs: moved(it.climbs) }),
      ...(it.words && { words: it.words.map(moved) }),
      ...(it.marks && {
        marks: Object.fromEntries(
          Object.entries(it.marks).map(([name, at]) => [name, at - from]),
        ),
      }),
    })),
  } satisfies SceneScript;
}
