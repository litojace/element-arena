/**
 * Lays a chapter's sheet of acting over its comics' panels. A chapter's sheet
 * is a file of its own beside this one and one line here.
 */
import { sheetKey } from "../../sheet-key";
import { TRIGGER_MS } from "../../move-ms";
import type { Comic, ComicActor, ComicPanel } from "../../comic-types";
import { FACE_MS, moodsOf, OWN_FACE_MS, type Act } from "../acts";
import { gestureOf } from "../gestures";
import { turnBlinks, withTurn } from "../turn-lids";
import { CHAPTER_1_ACTING } from "./chapter-1";
import { CHAPTER_2_ACTING } from "./chapter-2";
import { CHAPTER_3_ACTING } from "./chapter-3";
import { CHAPTER_4_ACTING } from "./chapter-4";
import { CHAPTER_5_ACTING } from "./chapter-5";
import { CHAPTER_6_ACTING } from "./chapter-6";
import { CHAPTER_7_ACTING } from "./chapter-7";
import { FINALE_ACTING } from "./finale";
import type { ActingSheet, Cue, PanelActing, When } from "./sheet";
import { turnedInPlace } from "./turned-in-place";

/** Every chapter's sheet, by comic id. */
export const ACTING_SHEETS: Readonly<Record<string, ActingSheet>> = {
  ...CHAPTER_1_ACTING,
  ...CHAPTER_2_ACTING,
  ...CHAPTER_3_ACTING,
  ...CHAPTER_4_ACTING,
  ...CHAPTER_5_ACTING,
  ...CHAPTER_6_ACTING,
  ...CHAPTER_7_ACTING,
  ...FINALE_ACTING,
};

const AFTER_BUBBLE = /^b(\d+)([+-]\d+)?$/;
/** ms from the panel's start; none: as it opens. */
function msOf(when: When, panel: ComicPanel, where: string) {
  if (when === "open") return undefined;
  if (typeof when === "number") return when;
  const [, n, after = "0"] = AFTER_BUBBLE.exec(when) ?? [],
    bubble = n === undefined ? undefined : panel.bubbles?.[Number(n)];
  if (!bubble) throw new Error(`acting: ${where} has no moment "${when}"`);
  return Math.max(0, (bubble.at ?? 0) + Number(after));
}

/** A change of face this near to another is the same one, ms. */
const SAME_CHANGE_MS = 600;
/** The eyes shut by themselves as a face changes: a blink of the page's own
 *  this near would be a second. */
const SAME_BLINK_MS = 500;

/** What was told from a time on, with `told` in the place of what is near. */
const retold = <T extends { at: number }>(
  was: readonly T[] = [],
  told: readonly T[],
) =>
  [
    ...was.filter(({ at }) =>
      told.every((t) => Math.abs(t.at - at) >= SAME_CHANGE_MS),
    ),
    ...told,
  ].sort((a, b) => a.at - b.at);

/**
 * A face of the page's own that came well into a gesture comes as that
 * begins: the face shows what the body is about to do, never the other way.
 */
function faceFirst(actor: ComicActor): ComicActor {
  const began = (at: number) =>
    actor.acts?.find(
      (act) =>
        act.at !== undefined &&
        at - act.at > FACE_MS &&
        at - act.at < OWN_FACE_MS,
    )?.at ?? at;
  const faces = new Map(actor.moods?.map(({ at }) => [at, began(at)]));
  const first = <T extends { at: number }>(changes?: readonly T[]) =>
    changes?.map((c) => ({ ...c, at: faces.get(c.at) ?? c.at }));
  return { ...actor, moods: first(actor.moods), gazes: first(actor.gazes) };
}

/** Its changes of face near a turn come with the blink it turns behind. */
function behindTurns(actor: ComicActor): ComicActor {
  const turns = turnBlinks(actor);
  if (!turns.length || !actor.acts) return actor;
  const shifted = <T extends { at: number }>(changes: readonly T[] = []) =>
    changes
      .filter(({ at }) => at > 0)
      .map((change) => ({ ...change, at: withTurn(change.at, turns) }));
  return {
    ...actor,
    moods: shifted(moodsOf(actor)),
    gazes: shifted(actor.gazes),
    beats: actor.beats?.filter(
      ({ at, pose }) => pose !== "blink" || withTurn(at, turns) === at,
    ),
  };
}

/** `as` its page has it, with what its part has it do. */
function acted(
  as: ComicActor,
  cues: readonly Cue[],
  panel: ComicPanel,
  where: string,
): ComicActor {
  if (as.acts) throw new Error(`acting: ${where} has acts in its page already`);
  const told = cues.map(([when, does, how = {}]) => {
    const { until } = how;
    return {
      ...how,
      does,
      at: msOf(when, panel, where),
      until: until === undefined ? undefined : msOf(until, panel, where),
    };
  });
  const actor = turnedInPlace(as, told, where);
  const acts = told.flatMap(({ does, at, until, paw }): Act[] =>
    does === "face" ? [] : [{ does, at, until, paw }],
  );
  const later = told.flatMap(({ at, ...rest }) =>
      at === undefined ? [] : [{ at, ...rest }],
    ),
    opens = told.filter(({ at }) => at === undefined),
    faces = later.flatMap(({ at, mood }) => (mood ? [{ at, mood }] : [])),
    looks = later.flatMap(({ at, gaze }) =>
      gaze ? [{ at, gaze: gaze === "ahead" ? undefined : gaze }] : [],
    ),
    first = opens.find(({ mood }) => mood)?.mood,
    look = opens.find(({ gaze }) => gaze)?.gaze;
  const blinks = later.flatMap(({ at, does, mood, gaze }) =>
    mood || gaze || (does !== "face" && gestureOf(does).face) ? [at] : [],
  );
  const replaced = told.flatMap(({ at = 0, instead }) => (instead ? [at] : []));
  return behindTurns(
    faceFirst({
      ...actor,
      ...(acts.length && { acts }),
      ...(first && { mood: first }),
      ...(look && { gaze: look === "ahead" ? undefined : look }),
      ...(faces.length && { moods: retold(actor.moods, faces) }),
      ...(looks.length && { gazes: retold(actor.gazes, looks) }),
      ...(actor.beats && {
        beats: actor.beats.filter(({ at, pose }) =>
          (pose === "blink" ? blinks : replaced).every(
            (b) =>
              Math.abs(b - at) >
              (pose === "blink" ? SAME_BLINK_MS : TRIGGER_MS),
          ),
        ),
      }),
    }),
  );
}

/** What each actor of a panel is called in its sheet, in their order. */
export function partNames(actors: readonly Pick<ComicActor, "who">[]) {
  const seen = new Map<string, number>();
  return actors.map(({ who }) => {
    const before = seen.get(who) ?? 0;
    seen.set(who, before + 1);
    return sheetKey(who, before);
  });
}

function actedPanel(
  panel: ComicPanel,
  parts: PanelActing,
  where: string,
): ComicPanel {
  const names = partNames(panel.actors),
    unknown = Object.keys(parts).filter((name) => !names.includes(name));
  if (unknown.length)
    throw new Error(`acting: nobody called ${unknown.join(", ")} in ${where}`);
  return {
    ...panel,
    actors: panel.actors.map((actor, i) => {
      const part = parts[names[i]!];
      return part && !("still" in part)
        ? acted(actor, part, panel, `${where}, ${names[i]}`)
        : actor;
    }),
  };
}

/** The comic with its sheet's acting in its panels. */
export function withActing(comic: Comic): Comic {
  const sheet = ACTING_SHEETS[comic.id];
  if (!sheet) return comic;
  const pages = comic.pages.map((page) => ({
    ...page,
    panels: page.panels.map((panel, i) => {
      const key = sheetKey(page.id, i),
        parts = sheet[key];
      return parts ? actedPanel(panel, parts, `${comic.id} ${key}`) : panel;
    }),
  }));
  const known = new Set(
      comic.pages.flatMap((p) => p.panels.map((_, i) => sheetKey(p.id, i))),
    ),
    unknown = Object.keys(sheet).filter((key) => !known.has(key));
  if (unknown.length)
    throw new Error(`acting: ${comic.id} has no panel ${unknown.join(", ")}`);
  return { ...comic, pages };
}
