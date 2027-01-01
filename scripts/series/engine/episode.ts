/**
 * An episode: scenes one after the other, each on a clock of its own. Put
 * end to end they are one long scene, which the sound, the captions and the
 * checks read like any other.
 */
import type { FaceTable } from "./faces";
import { FPS, type MusicCue, type SceneScript } from "./scene";
import { withTake, type Take } from "./speech";

/** A scene, and the piece of it the episode shows. */
export interface Part {
  scene: SceneScript;
  from: number;
  to: number;
  /** So many seconds of it were put in later: whoever comes after breathes as
   *  if they were not there, so that a picture agreed on stays that picture. */
  putIn?: number;
  /** From the side, the near leg has one soft line, and no belly shows behind
   *  its thigh (props/soft-leg.ts). Without it a shot stays as it was. */
  softLegs?: boolean;
  /** The shot before goes on: there is no cut to the eye, so whoever is in the
   *  picture comes out of that scene as it leaves them (check-seams.mts). */
  goesOn?: boolean;
}
/** That part's place in the episode. */
export interface PlacedPart extends Part {
  /** The film's second its first frame falls on. */
  start: number;
  end: number;
  /** How far behind the film's clock its cast's breath is. */
  breathLate: number;
}
export interface Episode {
  /** The whole of it as one scene, in the film's own seconds. */
  script: SceneScript;
  parts: readonly PlacedPart[];
}
/** Every scene's faces, in the film's own seconds. */
function allFaces(placed: readonly PlacedPart[]): FaceTable {
  const all: FaceTable = {};
  for (const { scene, start, from } of placed)
    for (const id of scene.cast)
      all[id] = [
        ...(all[id] ?? []),
        ...(scene.faces?.[id] ?? []).map((mark) => ({
          ...mark,
          from: tidy(mark.from + start - from),
        })),
      ];
  return all;
}
/** Sums of tenths leave dust: a thousandth of a second is fine enough. */
const tidy = (v: number) => Math.round(v * 1000) / 1000;

/** The scene with each of its lines read. */
const spoken = (
  scene: SceneScript,
  takes: Readonly<Record<string, Take>>,
): SceneScript => ({
  ...scene,
  lines: scene.lines.map((line) => withTake(line, takes)),
  screams: scene.screams.map((line) => withTake(line, takes)),
});

/** A piece one scene breaks off and the next takes up on the cut is one: it
 *  plays on. */
const playedOn = (cues: readonly MusicCue[]) =>
  cues.reduce<MusicCue[]>((all, cue) => {
    const last = all.at(-1);
    if (last?.stops && last.piece === cue.piece && last.to === cue.from)
      return [
        ...all.slice(0, -1),
        {
          ...cue,
          from: last.from,
          holds: cue.holds ?? last.holds,
          climbs: cue.climbs ?? last.climbs,
        },
      ];
    return [...all, cue];
  }, []);

export function joined(
  name: string,
  parts: readonly Part[],
  takes: Readonly<Record<string, Take>>,
): Episode {
  let at = 0,
    putIn = 0;
  const placed = parts.map((part): PlacedPart => {
    const start = at,
      breathLate = putIn;
    at = tidy(at + part.to - part.from);
    putIn = tidy(putIn + (part.putIn ?? 0));
    const scene = spoken(part.scene, takes);
    return { ...part, scene, start, end: at, breathLate };
  });
  /** What a scene holds, in the film's seconds; only what the part shows. */
  const all = <T>(
    of: (scene: SceneScript) => readonly T[],
    move: (it: T, by: number) => T,
    startOf: (it: T) => number,
    endOf: (it: T) => number,
  ) =>
    placed.flatMap((p) =>
      of(p.scene)
        .filter((it) => startOf(it) < p.to && endOf(it) > p.from)
        .map((it) => move(it, tidy(p.start - p.from))),
    );
  /** A stretch of time cut to its part, and moved. */
  const stretch = <T extends { from: number; to: number }>(
    p: PlacedPart,
    it: T,
  ) => ({
    ...it,
    from: tidy(Math.max(it.from, p.from) + p.start - p.from),
    to: tidy(Math.min(it.to, p.to) + p.start - p.from),
  });
  const said = (of: "lines" | "screams") =>
    all(
      (s) => s[of],
      (l, by) => ({ ...l, at: tidy(l.at + by), until: tidy(l.until + by) }),
      (l) => l.at,
      (l) => l.until,
    );
  const ids = [...said("lines"), ...said("screams")].map((l) => l.id);
  const twice = ids.find((id, i) => ids.indexOf(id) !== i);
  if (twice) throw new Error(`${name}: two lines are called "${twice}"`);
  const cuts = placed.flatMap((p) => [
    ...(p.goesOn ? [] : [p.start]),
    ...(p.scene.cuts ?? [])
      .filter((t) => t > p.from && t < p.to)
      .map((t) => tidy(t + p.start - p.from)),
  ]);
  // Between two frames, a cut shows one frame of both sides at once.
  const between = cuts.find(
    (t) => Math.abs(t * FPS - Math.round(t * FPS)) > 0.01,
  );
  if (between !== undefined)
    throw new Error(
      `${name}: the cut at ${between} s falls between two frames`,
    );
  const script: SceneScript = {
    name,
    seconds: at,
    cast: [...new Set(placed.flatMap((p) => p.scene.cast))],
    cuts,
    camera: [],
    faces: allFaces(placed),
    lines: said("lines"),
    screams: said("screams"),
    soundWords: placed.flatMap((p) =>
      p.scene.soundWords
        .filter((w) => w.to > p.from && w.from < p.to)
        .map((w) => stretch(p, w)),
    ),
    sounds: placed.flatMap((p) =>
      p.scene.sounds
        .filter((s) => s.at < p.to && (s.for ? s.at + s.for : s.at) >= p.from)
        .map((s) => {
          if (!s.for) return { ...s, at: tidy(s.at + p.start - p.from) };
          const cut = stretch(p, { from: s.at, to: s.at + s.for });
          return { ...s, at: cut.from, for: tidy(cut.to - cut.from) };
        }),
    ),
    outdoors: placed.flatMap((p) =>
      (p.scene.outdoors ?? []).map((o) => stretch(p, o)),
    ),
    music: playedOn(
      placed.flatMap((p) =>
        p.scene.music
          .filter((m) => m.to > p.from && m.from < p.to)
          // A last note may ring on over the cut.
          .map((m) => ({
            ...stretch(p, m),
            ...(m.stops ? {} : { to: tidy(m.to + p.start - p.from) }),
            ...(m.holds && { holds: stretch(p, m.holds) }),
            ...(m.climbs && { climbs: stretch(p, m.climbs) }),
          })),
      ),
    ),
  };
  return { script, parts: placed };
}
/** The part that shows in the frame at `t`, and its scene's own second. A cut
 *  belongs to the frame nearest to it, and no frame shows a scene from before
 *  the piece the part takes: its last camera would flash up for that frame. */
export function partAt(parts: readonly PlacedPart[], t: number) {
  const near = t + 0.5 / FPS - 1e-6;
  const i = parts.findIndex((p) => near < p.end);
  const index = i < 0 ? parts.length - 1 : i;
  const part = parts[index];
  return {
    index,
    part,
    local: Math.max(part.from, t - part.start + part.from + 1e-6),
  };
}
