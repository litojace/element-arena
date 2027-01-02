// The cartoon sounds of the champions' gestures (owner, 1 Jan: "ở những cử
// chỉ hành động của tướng m cho âm thanh hoạt họa vui vui ở những chỗ thích
// hợp"): in time with the gesture, one at a time, and none where the story is
// sad, silent or already making a sound.
import { describe, expect, it } from "vitest";
import { gestureSounds } from "../../apps/client/src/story/comic/acting/gesture-sounds";
import { mannerOf } from "../../apps/client/src/story/comic/acting/manners";
import { momentsOf } from "../../apps/client/src/story/comic/acting/moments";
import { moodsOf } from "../../apps/client/src/story/comic/acting/acts";
import { panelCues } from "../../apps/client/src/story/comic/comic-cues";
import {
  levelAt,
  quietStretches,
} from "../../apps/client/src/story/comic/comic-soundscape";
import type {
  ComicActor,
  ComicPanel,
} from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import {
  COMIC_CUES,
  type ComicCue,
} from "../../apps/client/src/story/comic/cues";
import {
  stopsAfter,
  type CueTuning,
} from "../../apps/client/src/story/comic/cues/cue";
import { GESTURE_CUES } from "../../apps/client/src/story/comic/cues/gestures";
import { HEARD_MS } from "../../apps/client/src/story/comic/cues/heard-for";

const isGesture = (cue: ComicCue) => cue in GESTURE_CUES;
const PANELS = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel) => ({ name: `${comic.id} ${page.id}`, panel })),
  ),
);
const SOUNDING = PANELS.map(({ name, panel }) => {
  const cues = panelCues(panel);
  return {
    name,
    panel,
    light: cues.filter(([, cue]) => isGesture(cue)),
    others: cues.filter(([, cue]) => !isGesture(cue)),
  };
}).filter(({ light }) => light.length);

/** A panel of one page with nobody in it but these. */
const withActors = (
  actors: Partial<ComicActor>[],
  more: Partial<ComicPanel> = {},
): ComicPanel => ({
  ...PANELS[0].panel,
  cues: [],
  bubbles: [],
  sound: undefined,
  ...more,
  actors: actors.map((actor) => ({
    who: "wombolder",
    pose: "idle",
    facing: "left",
    spot: { x: 50, bottom: 10, height: 30 },
    ...actor,
  })) as ComicActor[],
});
const playedBy = (panel: ComicPanel) =>
  gestureSounds(panel, []).map(({ at, cue }) => [at, cue] as const);

describe("a gesture's sound", () => {
  it("is heard with what the eye catches, later for who is slower", () => {
    for (const who of ["voltkit", "mossloth"] as const) {
      const act = { does: "start", at: 1000 } as const;
      const { head, lands } = momentsOf(act, mannerOf(who))!;
      const [[at, cue]] = playedBy(withActors([{ who, acts: [act] }]));
      expect(cue).toBe("gestureStart");
      expect(at, who).toBe(Math.round(head));
      expect(lands).toBeGreaterThan(at);
    }
    const landsAt = (who: "voltkit" | "mossloth") =>
      momentsOf({ does: "point", at: 0 }, mannerOf(who))!.lands;
    expect(landsAt("mossloth")).toBeGreaterThan(landsAt("voltkit") + 300);
  });

  it("moves with its act: no page writes its time down", () => {
    const at = (ms: number) =>
      playedBy(withActors([{ acts: [{ does: "shrug", at: ms }] }]))[0][0];
    expect(at(2300) - at(500)).toBe(1800);
  });

  it("bounces as often as the laugh does, each softer", () => {
    const notes = gestureSounds(
      withActors([{ acts: [{ does: "laugh", at: 0 }] }]),
      [],
    );
    expect(notes).toHaveLength(5);
    for (let i = 1; i < notes.length; i++) {
      expect(notes[i].volume).toBeLessThan(notes[i - 1].volume);
      // Wombolder's 1.2 of the usual 230 ms.
      expect(notes[i].at - notes[i - 1].at).toBeCloseTo(276, -1);
    }
  });

  it("leaves out the beat that would meet another sound, not the laugh", () => {
    const panel = withActors([{ acts: [{ does: "laugh", at: 0 }] }]);
    const all = gestureSounds(panel, []);
    const notes = gestureSounds(panel, [[all[2].at, "bubblePop"]]);
    expect(notes).toEqual(all.filter((_, i) => i !== 2));
  });

  it("isn't made by talk, by listening, or by one that stood so already", () => {
    for (const does of [
      ...(["listen", "explain", "think", "nod"] as const),
      ...(["worry", "shy", "sulk"] as const),
    ])
      expect(
        playedBy(withActors([{ acts: [{ does, at: 500 }] }])),
        does,
      ).toEqual([]);
    expect(playedBy(withActors([{ acts: [{ does: "hips" }] }]))).toEqual([]);
  });

  it("gives way where the page means it otherwise", () => {
    const acts = [{ does: "cheer", at: 500 }] as const;
    expect(playedBy(withActors([{ acts }]))).toHaveLength(1);
    for (const sound of [
      { silent: "why" },
      { plain: "why" },
      { soft: 0.5 },
      { hush: [{ at: 0, until: 1200, why: "why" }] },
    ])
      expect(
        playedBy(withActors([{ acts }], { sound })),
        JSON.stringify(sound),
      ).toEqual([]);
    expect(
      playedBy(withActors([{ acts }, { who: "lumoth", mood: "sad" }])),
    ).toEqual([]);
    expect(
      playedBy(withActors([{ acts: [{ ...acts[0], sound: false }] }])),
    ).toEqual([]);
  });

  it("is the speaker's, when two would sound at once", () => {
    const panel = withActors(
      [
        { who: "lumoth", acts: [{ does: "cheer", at: 400 }] },
        { who: "tidefin", acts: [{ does: "hips", at: 500 }] },
      ],
      {
        bubbles: [{ who: "tidefin", at: 500, line: "story.ch2.related.1" }],
      } as unknown as Partial<ComicPanel>,
    );
    expect(playedBy(panel).map(([, cue]) => cue)).toEqual(["gestureProud"]);
  });
});

describe("the comics' gestures", () => {
  const spanOf = ([at, cue, , tuning]: readonly [
    number,
    ComicCue,
    number,
    CueTuning?,
  ]) =>
    [
      at,
      at +
        Math.max(
          COMIC_CUES[cue].clear ?? 0,
          Math.min(HEARD_MS[cue], stopsAfter(tuning)),
        ),
    ] as const;

  it("never sound over anything else the page plays, nor two at once", () => {
    for (const { name, light, others } of SOUNDING) {
      const spans = light.map(spanOf);
      for (const [from, to] of spans)
        for (const [start, end] of others.map(spanOf))
          expect(from >= end || to <= start, `${name} at ${from}`).toBe(true);
      const kinds = new Set(light.map(([, cue]) => cue));
      expect(kinds.size, name).toBeLessThanOrEqual(2);
    }
  });

  it("are heard on about a third of the pages, and not on most gestures", () => {
    const share = SOUNDING.length / PANELS.length;
    expect(share).toBeGreaterThan(0.2);
    expect(share).toBeLessThan(0.36);
  });

  it("are silent while anybody on the page is sad", () => {
    for (const { name, panel, light } of SOUNDING)
      for (const actor of panel.actors)
        for (const [at] of light) {
          const worn = moodsOf(actor).filter((m) => m.at <= at);
          expect(["sad", "ashamed"], `${name} ${actor.who}`).not.toContain(
            worn.at(-1)?.mood ?? actor.mood ?? "normal",
          );
        }
  });

  it("are not heard in stills, where nobody moves", () => {
    for (const { name, panel } of SOUNDING)
      for (const how of [{ moving: false }, { live: false }])
        expect(
          panelCues(panel, how).filter(([, cue]) => isGesture(cue)),
          name,
        ).toEqual([]);
  });

  it("have the place give way only when they are heard", () => {
    const still = { moving: false } as const;
    for (const { name, panel, light } of SOUNDING)
      for (const [at] of light) {
        expect(levelAt(quietStretches(panel), at), name).toBeLessThan(1);
        // In a still, only what else the page plays holds it down.
        const held = quietStretches(panel, still);
        const asked = quietStretches({ ...panel, actors: [] }, still);
        expect(levelAt(held, at), name).toBe(levelAt(asked, at));
      }
  });
});
