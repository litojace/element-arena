import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CHARACTERS } from "@arena/shared";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import { quipWidth } from "../../apps/client/src/lobby-quips";
import {
  COMICS,
  comicById,
  COMIC_LINE_MAX,
  comicLines,
} from "../../apps/client/src/story/comic/comics";
import {
  CHAPTER_1_OPENING as comic,
  CHAPTER_1_OPENING as shipped,
} from "../../apps/client/src/story/comic/chapters/chapter-1-opening";
import {
  canStepBack,
  pagesOnPath,
  pick,
  showsReplies,
  songPage,
  startReading,
  stepBack,
  stepOn,
  waitsForReply,
} from "../../apps/client/src/story/comic/comic-reader";
import { STORY_MODE_ON } from "../../apps/client/src/story/story-flag";
import {
  actorFrame,
  finalMood,
  moodAt,
  motionEnds,
  cameraOf,
  panelMs,
  readingMs,
  shotCovers,
} from "../../apps/client/src/story/comic/comic-timing";
import { isGuest } from "../../apps/client/src/story/comic/cast";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import type { ScenePiece } from "../../apps/client/src/story/comic/backdrops/backdrop";
import { heldMove } from "../../apps/client/src/story/comic/comic-actors";
import type {
  ComicActor,
  ComicPanel,
} from "../../apps/client/src/story/comic/comic-types";

/** Every comic, those that wait for their stages included. */
const READ = COMICS;

// The story comic (story/comic/): reading it, its data in six languages,
// and the flag that keeps it out of players' reach.

/** A champion, or a guest with a file in cast/. */
const isSpeaker = (who: string) => who in CHARACTERS || isGuest(who);
/** The opening's page of this id. */
const pageOf = (id: string) => comic.pages.find((p) => p.id === id)!;

describe("reading a comic", () => {
  // Chapter 1's opening with its panels 2 and 3 on one page, as a comic
  // with a two-panel page: road (1 panel), wake (2), reply (1, asks), rock
  // (1, only after "…Is the rock okay?"). The shipped opening gives each
  // its own page; this keeps the reader tested on a page of several.
  const [road, , wake, burst, ...rest] = shipped.pages;
  const comic = {
    ...shipped,
    pages: [
      road,
      { ...wake, panels: [...wake.panels, ...burst.panels] },
      ...rest,
    ],
  };
  const toReplies = () =>
    stepOn(comic, stepOn(comic, stepOn(comic, startReading())));
  it("shows a page's panels one at a time, then the next page", () => {
    let s = startReading();
    expect(s).toMatchObject({ page: 0, shown: 1, done: false });
    expect(canStepBack(s)).toBe(false);
    s = stepOn(comic, s); // the road has one panel: on to the next page
    expect(s).toMatchObject({ page: 1, shown: 1 });
    s = stepOn(comic, s);
    expect(s).toMatchObject({ page: 1, shown: 2 });
    s = stepOn(comic, s);
    expect(s).toMatchObject({ page: 2, shown: 1 });
    expect(waitsForReply(comic, s)).toBe(true);
    // A reply waits: stepping on does nothing until one is picked.
    expect(stepOn(comic, s)).toBe(s);
  });
  it("steps back across panels and pages", () => {
    let s = stepOn(comic, stepOn(comic, startReading()));
    expect(s).toMatchObject({ page: 1, shown: 2 });
    s = stepBack(comic, s);
    expect(s).toMatchObject({ page: 1, shown: 1 });
    s = stepBack(comic, s);
    expect(s).toMatchObject({ page: 0, shown: 1 });
    expect(stepBack(comic, s)).toBe(s);
  });
  it("a reply's own page is read only after that reply", () => {
    const asking = toReplies();
    expect(pagesOnPath(comic, asking).map((p) => p.id)).toEqual([
      "road",
      "wake",
      "reply",
    ]);
    const rock = pick(comic, asking, "rockOkay");
    expect(rock).toMatchObject({ page: 3, shown: 1, done: false });
    expect(pagesOnPath(comic, rock).map((p) => p.id)).toEqual([
      "road",
      "wake",
      "reply",
      "rock",
    ]);
    expect(stepOn(comic, rock).done).toBe(true);
    const bring = pick(comic, asking, "bringIt");
    expect(bring.done).toBe(true);
    expect(bring.picked).toEqual({ reply: "bringIt" });
  });
  it("going back to the replies keeps the pick, and it can change", () => {
    const back = stepBack(comic, pick(comic, toReplies(), "rockOkay"));
    expect(back).toMatchObject({ page: 2, shown: 1 });
    expect(showsReplies(comic, back)).toBe(true);
    expect(waitsForReply(comic, back)).toBe(false);
    expect(stepOn(comic, back)).toMatchObject({ page: 3 });
    expect(pick(comic, back, "bringIt")).toMatchObject({
      done: true,
      picked: { reply: "bringIt" },
    });
  });
  it("refuses a reply that is not on show, saying which", () => {
    expect(() => pick(comic, startReading(), "bringIt")).toThrow(
      /reply "bringIt" is not on page "road"/,
    );
  });
});

describe("the comics' data", () => {
  it("every line is in all six languages and fits three lines of a panel", () => {
    for (const c of READ) {
      const keys = [c.kicker, c.title, ...comicLines(c)];
      for (const { id: lang } of LOCALES)
        for (const key of keys) {
          const line = MESSAGES[lang][key];
          expect(line?.trim(), `${c.id} ${lang} ${key}`).toBeTruthy();
          expect(
            quipWidth(line, ["zh-Hans", "ja", "ko"].includes(lang)),
            `${c.id} ${lang} ${key}: "${line}"`,
          ).toBeLessThanOrEqual(COMIC_LINE_MAX);
        }
    }
  });
  it("has a title of its own for each comic of a chapter, in every language", () => {
    // The Notebook lists a chapter's comics by title: fifteen rows with the
    // same words can't be told apart.
    const shared = STORY_CHAPTERS.flatMap(({ id }) => {
      const comics = COMICS.filter((c) => c.id.startsWith(`ch${id.slice(1)}.`));
      return LOCALES.flatMap(({ id: lang }) => {
        const titles = comics.map((c) => MESSAGES[lang][c.title]);
        return titles
          .filter((title, i) => titles.indexOf(title) !== i)
          .map((title) => `${id} ${lang}: "${title}"`);
      });
    });
    expect(shared).toEqual([]);
  });
  it("is whole: speakers, pages, replies and sizes", () => {
    for (const c of READ) {
      expect(new Set(c.pages.map((p) => p.id)).size, c.id).toBe(c.pages.length);
      const replies = c.pages.flatMap((p) =>
        (p.replies ?? []).map((r) => r.id),
      );
      expect(new Set(replies).size, c.id).toBe(replies.length);
      expect(
        c.pages[0].after,
        `${c.id}: the first page is always read`,
      ).toBeUndefined();
      for (const page of c.pages) {
        expect(page.panels.length, `${c.id} ${page.id}`).toBeGreaterThan(0);
        if (page.after)
          expect(replies, `${c.id} ${page.id}`).toContain(page.after);
        for (const panel of page.panels) {
          expect(panel.width, `${c.id} ${page.id}`).toBeGreaterThan(0);
          for (const a of panel.actors)
            if (a.who !== "you")
              expect(isSpeaker(a.who), `${c.id} ${page.id} ${a.who}`).toBe(
                true,
              );
          for (const b of panel.bubbles ?? []) {
            expect(isSpeaker(b.who), `${c.id} ${b.line}`).toBe(true);
            expect(b.left + b.right, `${c.id} ${b.line}`).toBeLessThan(100);
          }
        }
      }
    }
  });
  it("a bubble that names its speaker by place in the cast names the right one", () => {
    // One more figure in a panel moves the others along, and the tail with it.
    const wrong = READ.flatMap((c) =>
      c.pages.flatMap((p) =>
        p.panels.flatMap((panel) =>
          (panel.bubbles ?? [])
            .filter(
              (b) =>
                b.from !== undefined && panel.actors?.[b.from]?.who !== b.who,
            )
            .map((b) => `${c.id}/${p.id}: ${b.line}`),
        ),
      ),
    );
    expect(wrong).toEqual([]);
  });

  it("counts a lettered sound written in each language among its lines", () => {
    const panel = {
      ...comic.pages[0].panels[0],
      sounds: [
        ...comic.pages[0].panels[0].sounds!,
        {
          ...comic.pages[0].panels[0].sounds![0],
          text: { line: "story.ch1.title" as const },
        },
      ],
    };
    const lines = comicLines({
      ...comic,
      pages: [{ id: "x", panels: [panel] }],
    });
    // The plain letters ("hmmMMmm~") are not a line; the translated one is.
    expect(lines).toEqual(["story.ch1.opening.place", "story.ch1.title"]);
  });
  it("each has its own id and a place on the trail: a stage in the catalog", () => {
    const ids = COMICS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    const stages = STORY_CHAPTERS.flatMap((c) => c.stages.map((s) => s.id));
    for (const c of COMICS)
      expect(stages, `${c.id}: place`).toContain(
        "before" in c.place ? c.place.before : c.place.after,
      );
  });
  it("chapter 1 opens on the road, with Wombolder's two Lobby lines word for word", () => {
    expect(comic.pages.map((p) => p.id)).toEqual([
      "road",
      "why",
      "wake",
      "burst",
      "reply",
      "rock",
    ]);
    expect(comicLines(comic)).toContain("quips.terradon.fiveMore");
    expect(comicLines(comic)).toContain("quips.wombolder.tunnel");
  });
});

/**
 * Why nobody can stand in this layer, if so. Its first picture is where they
 * stand (comic-backdrops.ts, fillLayer): their box takes its shape and place.
 * One that comes, goes or moves leaves them out, and one placed on its own
 * leaves them beside it. The pictures after it, wherever they lie (chapter
 * 2's boat side in front, the finale's cards), move nobody.
 */
function standingFault([ground]: readonly ScenePiece[]): string | undefined {
  if (!ground) return "no picture to stand in";
  const { picture, at, until, slide, grow, box, anchor } = ground;
  if (at !== undefined || until !== undefined || slide || grow)
    return `${picture} comes, goes or moves`;
  if (box || anchor === "top" || anchor === "flock")
    return `${picture} is placed on its own`;
  return "front" in ground && ground.front
    ? `${picture} is in front of them`
    : undefined;
}

describe("a panel playing (motion comic)", () => {
  const panels = READ.flatMap((c) => c.pages.flatMap((p) => p.panels));
  it("whoever stands in the scenery stands in a picture it has, inside it", () => {
    for (const panel of panels)
      for (const it of [...panel.actors, ...(panel.props ?? [])]) {
        if (!("layer" in it) || !it.layer) continue;
        const where = `${panel.backdrop}, ${it.layer}: ${"who" in it ? it.who : it.picture}`;
        const pictures = BACKDROPS[panel.backdrop].layers[it.layer] ?? [];
        expect(standingFault(pictures), where).toBeUndefined();
        const { x, bottom, height } = it.spot;
        expect(Math.min(x, 100 - x, bottom), where).toBeGreaterThan(0);
        expect(bottom + height, where).toBeLessThan(100);
      }
  });
  it("who stands in a layer stands in its first picture, whatever lies after it", () => {
    const dock = { picture: "dock" };
    const box = { x: 0, y: 0, w: 400, h: 160 };
    const boat = { picture: "boat", box };
    const side = { ...boat, front: true as const };
    for (const layer of [
      [dock],
      [{ ...dock, anchor: "left" as const }],
      [dock, { picture: "dock-lit", at: 900 }],
      [dock, boat],
      [dock, side],
    ])
      expect(standingFault(layer)).toBeUndefined();
    expect(standingFault([])).toContain("no picture");
    expect(standingFault([boat, dock])).toContain("on its own");
    expect(standingFault([{ ...dock, anchor: "flock" }])).toContain("own");
    expect(standingFault([{ ...dock, at: 900 }])).toContain("comes");
    expect(standingFault([{ ...dock, until: 900 }, dock])).toContain("goes");
    expect(standingFault([{ ...dock, front: true as const }])).toContain(
      "in front",
    );
  });
  it("a sound that stays by someone in the scenery has a picture to lie in", () => {
    for (const panel of panels)
      for (const s of panel.sounds ?? []) {
        if (!s.layer) continue;
        const where = `${panel.backdrop}, ${s.layer}: ${JSON.stringify(s.text)}`;
        expect(
          BACKDROPS[panel.backdrop].layers[s.layer]?.length,
          where,
        ).toBeGreaterThan(0);
        expect(Math.min(s.x, 100 - s.x, s.bottom), where).toBeGreaterThan(0);
      }
  });
  it("every camera keeps its panel covered, start and end", () => {
    for (const panel of panels) {
      const cam = cameraOf(panel);
      expect(shotCovers(cam.from), JSON.stringify(cam.from)).toBe(true);
      expect(shotCovers(cam.to), JSON.stringify(cam.to)).toBe(true);
      expect(cam.ms).toBeGreaterThan(0);
    }
    expect(shotCovers({ x: 2, y: 0, zoom: 1.03 })).toBe(false);
  });
  it("a beat triggers once, when its time is crossed", () => {
    const you: ComicActor = {
      who: "you",
      pose: "hurt",
      spot: { x: 20, bottom: 10, height: 30 },
      beats: [{ at: 320, pose: "hurt" }],
    };
    expect(actorFrame(you, 0, -1, heldMove)).toMatchObject({ held: "idle" });
    expect(actorFrame(you, 300, 284, heldMove).trigger).toBeUndefined();
    expect(actorFrame(you, 333, 300, heldMove).trigger).toBe("hurt");
    expect(actorFrame(you, 350, 333, heldMove).trigger).toBeUndefined();
  });
  it("walks, runs or is pulled in from the side, waiting there until its time", () => {
    const comingIn = (how?: "run" | "pulled"): ComicActor => ({
      who: "you",
      pose: "idle",
      spot: { x: 50, bottom: 10, height: 30 },
      walkIn: { from: -40, at: 500, ms: 1000, how },
    });
    const at = (ms: number, how?: "run" | "pulled") =>
      actorFrame(comingIn(how), ms, ms - 16, heldMove);
    for (const how of [undefined, "run", "pulled"] as const) {
      expect(at(200, how).dx, `${how} before`).toBeCloseTo(-0.4);
      // (On its own feet it comes in walking and slows into its last step: it
      // is past halfway by then.)
      const half = at(1000, how).dx;
      if (how === "pulled") expect(half).toBeCloseTo(-0.2);
      else {
        expect(half, `${how} halfway`).toBeGreaterThan(-0.2);
        expect(half, `${how} halfway`).toBeLessThan(-0.15);
      }
      expect(at(1500, how).dx, `${how} there`).toBe(0);
      expect(at(200, how).held, `${how} before`).toBe("idle");
      expect(at(1500, how).held, `${how} there`).toBe("idle");
    }
    expect(at(1000).held).toBe("walk");
    expect(at(1000, "run").held).toBe("run");
    // Dragged along, it keeps the pose it holds.
    expect(at(1000, "pulled").held).toBe("idle");
  });
  it("a triggered pose with no beat plays from the start; a held one never triggers", () => {
    const flinch: ComicActor = {
      who: "you",
      pose: "hurt",
      spot: { x: 0, bottom: 0, height: 1 },
    };
    expect(actorFrame(flinch, 0, -1, heldMove).trigger).toBe("hurt");
    const cheer: ComicActor = { ...flinch, pose: "victory" };
    expect(actorFrame(cheer, 0, -1, heldMove)).toMatchObject({
      held: "victory",
    });
    expect(actorFrame(cheer, 0, -1, heldMove).trigger).toBeUndefined();
  });
  it("an actor's face follows its mood timeline; the still shows the last", () => {
    const you: ComicActor = {
      who: "you",
      pose: "idle",
      spot: { x: 0, bottom: 0, height: 1 },
      moods: [{ at: 600, mood: "focus" }],
    };
    expect(moodAt(you, 0)).toBeUndefined();
    expect(actorFrame(you, 599, 580, heldMove).mood).toBeUndefined();
    expect(actorFrame(you, 600, 590, heldMove).mood).toBe("focus");
    expect(finalMood(you)).toBe("focus");
    const dizzyThenHappy: ComicActor = {
      ...you,
      mood: "dizzy",
      moods: [{ at: 1200, mood: "happy" }],
    };
    expect(moodAt(dizzyThenHappy, 0)).toBe("dizzy");
    expect(moodAt(dizzyThenHappy, 1300)).toBe("happy");
  });
  it("bears its load with its head down, looks up at each lift, and goes back down", () => {
    const ram: ComicActor = {
      who: "cragmuff",
      pose: "idle",
      spot: { x: 0, bottom: 0, height: 1 },
      bears: { lifts: [{ at: 1000, ms: 500 }] },
    };
    const down = (ms: number) => actorFrame(ram, ms, ms - 16, heldMove).bears!;
    expect(down(0)).toBe(1);
    expect(down(1000)).toBe(1);
    expect(down(1460)).toBe(0);
    expect(down(3000)).toBe(1);
    // No jump on the way: it leans up and down.
    for (let ms = 900; ms < 2200; ms += 16)
      expect(Math.abs(down(ms) - down(ms - 16)), `${ms} ms`).toBeLessThan(0.08);
    // Reduce motion shows it as it ends, its panel's motion lasts till then.
    expect(actorFrame(ram, 1460, 1440, heldMove, true).bears).toBe(1);
    // Nobody else bears anything.
    expect(
      actorFrame({ ...ram, bears: undefined }, 0, -1, heldMove).bears,
    ).toBeUndefined();
  });
  it("a walk-in walks from its side to its spot; a rise fades in from below", () => {
    const walker: ComicActor = {
      who: "you",
      pose: "idle",
      spot: { x: 27, bottom: 13, height: 38 },
      walkIn: { from: -30, ms: 1800 },
    };
    expect(actorFrame(walker, 0, -1, heldMove)).toMatchObject({
      held: "walk",
      dx: -0.3,
    });
    // (A little past halfway: it slows into its last step.)
    expect(actorFrame(walker, 900, 880, heldMove).dx).toBeCloseTo(-0.138);
    expect(actorFrame(walker, 1800, 1780, heldMove)).toMatchObject({
      held: "idle",
      dx: 0,
      speed: 0,
    });
    const riser: ComicActor = {
      ...walker,
      walkIn: undefined,
      rise: { at: 150, ms: 380 },
    };
    expect(actorFrame(riser, 100, 80, heldMove).alpha).toBe(0);
    expect(actorFrame(riser, 600, 580, heldMove)).toMatchObject({
      alpha: 1,
      dy: 0,
    });
  });

  it("drops a figure in from over the panel, faster and faster", () => {
    const faller: ComicActor = {
      who: "astrabun",
      pose: "idle",
      spot: { x: 50, bottom: 30, height: 40 },
      fall: { at: 1000, ms: 400 },
    };
    const at = (ms: number, still = false) =>
      actorFrame(faller, ms, ms - 16, heldMove, still);
    expect(at(900).alpha).toBe(0);
    // Its lowest point starts on the panel's top edge.
    expect(at(1000)).toMatchObject({ alpha: 1, dy: -(100 - 30) / 40 });
    // Its shadow knows how high it is: faint at first, whole as it lands.
    expect(at(1000).aloft).toBe(100 - 30);
    expect(at(1400).aloft).toBeCloseTo(0);
    const first = at(1200).dy - at(1000).dy,
      second = at(1400).dy - at(1200).dy;
    expect(second).toBeGreaterThan(first * 2);
    expect(at(1400).dy).toBeCloseTo(0);
    expect(at(5000).dy).toBeCloseTo(0);
    // Reduce motion: it is there from its landing on, never on its way.
    expect(at(1399, true)).toMatchObject({ alpha: 0, dy: 0 });
    expect(at(1400, true)).toMatchObject({ alpha: 1, dy: 0 });
  });

  it("blinks a figure off where it stands, fading, and keeps it with Reduce motion", () => {
    const hopper: ComicActor = {
      who: "astrabun",
      pose: "idle",
      spot: { x: 50, bottom: 20, height: 30 },
      blinkOff: { at: 1000 },
    };
    const at = (ms: number, still = false) =>
      actorFrame(hopper, ms, ms - 16, heldMove, still);
    expect(at(999)).toMatchObject({ dx: 0, alpha: 1, speed: 0 });
    expect(at(1100)).toMatchObject({ dx: 0, alpha: 0.5 });
    expect(at(1200)).toMatchObject({ dx: 0, alpha: 0 });
    expect(at(9000)).toMatchObject({ dx: 0, alpha: 0 });
    // Its words still point at it: it never leaves.
    expect(at(9000, true)).toMatchObject({ dx: 0, alpha: 1 });
  });

  it("counts a camera that starts late, and a fall, as motion to wait for", () => {
    const panel: ComicPanel = {
      backdrop: "heights-deck",
      width: 1,
      ms: 1000,
      camera: {
        from: { x: 0, y: 0, zoom: 1 },
        to: { x: 0, y: 0, zoom: 2 },
        ms: 1500,
        at: 2400,
      },
      actors: [],
    };
    expect(motionEnds(panel)).toBe(3900);
    expect(
      motionEnds({
        ...panel,
        camera: undefined,
        actors: [
          {
            who: "astrabun",
            pose: "idle",
            spot: { x: 50, bottom: 30, height: 40 },
            fall: { at: 1000, ms: 400 },
          },
        ],
      }),
    ).toBe(1400);
  });
  it("Auto waits for the words to be read, longer for a longer line", () => {
    expect(readingMs("Bring it.")).toBeLessThan(
      readingMs(MESSAGES.en["story.ch1.opening.itsFine"]),
    );
    for (const { id: lang } of LOCALES)
      for (const panel of panels) {
        const ms = panelMs(
          panel,
          (k) => MESSAGES[lang][k as keyof (typeof MESSAGES)["en"]],
        );
        expect(ms, lang).toBeGreaterThanOrEqual(panel.ms);
        expect(ms, lang).toBeLessThan(12_000);
        for (const b of panel.bubbles ?? [])
          expect(ms).toBeGreaterThan((b.at ?? 0) + 1400);
      }
  });
  it("a late caption is read from when it fades in", () => {
    const words = (k: string) =>
      MESSAGES.en[k as keyof (typeof MESSAGES)["en"]];
    const atOnce = {
      ...comic.pages[0].panels[0],
      ms: 100,
      bubbles: [],
      captionAt: undefined,
    };
    const late = { ...atOnce, captionAt: 2400 };
    expect(panelMs(late, words) - panelMs(atOnce, words)).toBe(2400);
  });
  it("a champion that snores in a panel sleeps through it, eyes shut", () => {
    // LEAD's review of #1505 (21 Dec): Terradon snored with its eyes wide
    // open. Shut eyes, in the rig's faces: the happy one (closed arcs).
    const SHUT: (string | undefined)[] = ["happy"];
    let checked = 0;
    for (const c of READ)
      for (const page of c.pages)
        for (const panel of page.panels) {
          if (!panel.cues?.some((q) => q.cue === "snore")) continue;
          // Till it stirs, if it does: its snore is cut short, then it talks.
          const stirs = panel.bubbles?.some((b) => b.who === "terradon");
          const till = stirs
            ? Math.max(
                ...panel.cues.map((q) =>
                  q.cue === "snore" ? q.at + (q.cutAfter ?? Infinity) : 0,
                ),
              )
            : Infinity;
          for (const a of panel.actors.filter((x) => x.who === "terradon")) {
            for (let t = 0; t < Math.min(till, panel.ms + 2000); t += 100)
              expect(moodAt(a, t), `${c.id} ${page.id} at ${t} ms`).toBeOneOf(
                SHUT,
              );
            expect(
              (a.beats ?? []).map((b) => b.pose),
              `${c.id} ${page.id}: no blink (it reopens the eyes)`,
            ).not.toContain("blink");
            checked++;
          }
        }
    expect(checked).toBeGreaterThan(0);
  });
  it("chapter 1 opens cold: the off-key hum before any words", () => {
    // The story review "The Eighth Note", point 5 (issue #320).
    const road = comic.pages[0].panels[0];
    const hum = road.cues?.find((c) => c.cue === "hum");
    const firstWords = Math.min(
      road.captionAt ?? 0,
      ...(road.bubbles ?? []).map((b) => b.at ?? 0),
    );
    expect(hum).toBeDefined();
    expect(hum!.at).toBeLessThan(firstWords);
    // The wrongness is in the picture first: a second lettered note and the
    // scene's jolt, both before the caption.
    expect((road.sounds ?? []).length).toBeGreaterThanOrEqual(2);
    for (const s of road.sounds ?? [])
      expect(s.at ?? 0).toBeLessThan(firstWords);
    expect(road.shake!.at).toBeLessThan(firstWords);
    // Its only words are the place's name: why you came is the next page's.
    expect(road.bubbles ?? []).toEqual([]);
    for (const { id: lang } of LOCALES)
      expect(
        MESSAGES[lang][road.caption as keyof (typeof MESSAGES)["en"]].length,
        lang,
      ).toBeLessThanOrEqual(20);
    expect(pageOf("why").panels[0].caption).toBe("story.ch1.opening.came");
    expect(pageOf("wake").panels[0].caption).toBe("story.ch1.opening.blocked");
  });
});

describe("the story flag", () => {
  it("is off: no player can open a story screen", () => {
    expect(STORY_MODE_ON).toBe(false);
  });
  it("only development builds open the comic, from main.ts alone", () => {
    const src = join(__dirname, "../../apps/client/src");
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.ts$/.test(name)) files.push(path);
      }
    };
    walk(src);
    const opening = files.filter((f) => {
      if (f.includes(`${join("src", "story")}`)) return false;
      return /story\/(story-dev|comic\/comic-screen)/.test(
        readFileSync(f, "utf8"),
      );
    });
    expect(opening.map((f) => f.slice(src.length + 1))).toEqual(["main.ts"]);
    const main = readFileSync(join(src, "main.ts"), "utf8");
    expect(main).toMatch(
      /if \(import\.meta\.env\.DEV\)\s*void import\("\.\/story\/story-dev"\)/,
    );
  });
});

describe("the comic's sounds", () => {
  it("are the game's own recipes, within the effects' limits", async () => {
    const { COMIC_CUES } =
      await import("../../apps/client/src/story/comic/cues");
    const { SFX_MAX_GAIN, SFX_MAX_LAYERS, SFX_MAX_SECONDS, sfxLength } =
      await import("../../apps/client/src/sfx");
    for (const [cue, { recipe }] of Object.entries(COMIC_CUES)) {
      expect(recipe.layers.length, cue).toBeLessThanOrEqual(SFX_MAX_LAYERS);
      expect(sfxLength(recipe), cue).toBeLessThanOrEqual(SFX_MAX_SECONDS);
      expect(recipe.gain ?? 1, cue).toBeLessThanOrEqual(SFX_MAX_GAIN);
      // Each rises and falls on its own envelope: no click at the start.
      for (const layer of recipe.layers)
        expect(layer.attack ?? 0.004, cue).toBeGreaterThanOrEqual(0.003);
    }
  });
  it("the Vale's hum sits under the KRUMP, never over it", async () => {
    const { COMIC_CUES } =
      await import("../../apps/client/src/story/comic/cues");
    // Rough energy: gain² × level² × length, summed over layers. A long low
    // hum carries far more than it sounds (at +8 dB it was 11 dB over the
    // burst in a recording, 18 Dec).
    const energy = (cue: keyof typeof COMIC_CUES) => {
      const r = COMIC_CUES[cue].recipe;
      const g = (r.gain ?? 1) ** 2;
      return r.layers.reduce(
        (sum, l) => sum + g * (l.level ?? 1) ** 2 * l.length,
        0,
      );
    };
    expect(energy("hum")).toBeLessThan(energy("burst") / 2);
    expect(energy("breeze")).toBeLessThan(energy("burst") / 2);
  });
  it("a panel plays a swish as it comes in, its cues, a pop per bubble, in order", async () => {
    const { panelCues } =
      await import("../../apps/client/src/story/comic/comic-cues");
    const burst = pageOf("burst").panels[0];
    const cues = panelCues(burst);
    expect(cues[0]).toEqual([0, "turn", 1]);
    expect(cues.map(([, c]) => c)).toEqual([
      "turn",
      "burst",
      "patter",
      "pop",
      "pop",
    ]);
    expect(cues.map(([at]) => at)).toEqual(
      [...cues.map(([at]) => at)].sort((a, b) => a - b),
    );
  });
  it("Reduce motion drops only the sound of a motion it doesn't show", async () => {
    const { panelCues } =
      await import("../../apps/client/src/story/comic/comic-cues");
    // Chapter 3's boat glides in to its oars; with Reduce motion it is there.
    const panel = comicById("ch3.opening")!.pages.find(
      (p) => p.id === "gardens",
    )!.panels[0];
    const names = (moving: boolean) =>
      panelCues(panel, { moving }).map(([, cue]) => cue);
    const oars = panel.cues!.filter((c) => c.ofMotion).map((c) => c.cue);
    expect(oars).toHaveLength(1);
    expect(names(true)).toContain(oars[0]);
    expect(names(false)).toEqual(names(true).filter((c) => c !== oars[0]));
  });
  it("a cue can be tuned and stopped: a Keeper's FA, a hum cut off", async () => {
    const { panelCues } =
      await import("../../apps/client/src/story/comic/comic-cues");
    const { comicCall } =
      await import("../../apps/client/src/story/comic/comic-sounds");
    const { KEEPER_NOTES } =
      await import("../../apps/client/src/story/comic/cues/notes");
    const cues = panelCues({
      ...pageOf("burst").panels[0],
      bubbles: [],
      cues: [
        { at: 100, cue: "keeperNote", semitones: KEEPER_NOTES.fa },
        { at: 200, cue: "mm", cutAfter: 300 },
      ],
    }).slice(1);
    const calls = cues.map(([, cue, volume, how]) =>
      comicCall(cue, volume, how),
    );
    // FA is a fourth above DO.
    expect(calls[0].pitch).toBeCloseTo(4 / 3, 2);
    expect(calls[0].cut).toBeUndefined();
    expect(calls[1]).toMatchObject({ pitch: 1, cut: 0.3 });
  });
  // Written in seconds, a cut hum stopped before it was heard (chapter 7, 22 Dec).
  it("lets a sound that is cut off be heard first, in every comic", () => {
    const cut = COMICS.flatMap((c) =>
      c.pages.flatMap((page) =>
        page.panels.flatMap((panel) =>
          (panel.cues ?? []).flatMap(({ cue, cutAfter }) =>
            cutAfter === undefined
              ? []
              : [{ where: `${c.id}/${page.id}: ${cue}`, cutAfter }],
          ),
        ),
      ),
    );
    expect(cut.length).toBeGreaterThan(0);
    expect(cut.filter(({ cutAfter }) => cutAfter < 100)).toEqual([]);
  });
  it("drops what was still to come on the next panel, a finish or a close", async () => {
    const { vi } = await import("vitest");
    const { ComicCues } =
      await import("../../apps/client/src/story/comic/comic-cues");
    vi.useFakeTimers();
    try {
      const played: string[] = [];
      const held: boolean[] = [];
      const recordings: (string | undefined)[] = [];
      const cues = new ComicCues({
        unlock: () => {},
        sfx: (call, sound) => {
          if (call) played.push(call.key);
          recordings.push(sound);
        },
        holdMusic: (on) => held.push(on),
        prepareSounds: async () => {},
        releaseSounds: () => {},
        beds: { play: () => {}, level: () => {} },
        prepare: () => {},
        cueSong: () => true,
        endSong: () => {},
      });
      // The song fades out while the comic is open.
      expect(held).toEqual([true]);
      const burst = pageOf("burst").panels[0];
      cues.play(burst);
      expect(played).toEqual(["comic:turn"]);
      vi.advanceTimersByTime(400);
      expect(played).toEqual(["comic:turn", "comic:burst"]);
      // Each names its recording (sound-files.ts).
      expect(recordings).toEqual(["story-turn", "story-burst"]);
      cues.stop(); // a tap finished the panel's motion
      vi.advanceTimersByTime(5000);
      expect(played).toEqual(["comic:turn", "comic:burst"]);
      cues.play(burst);
      cues.play(comic.pages[0].panels[0]); // the next panel at once
      vi.advanceTimersByTime(5000);
      expect(played.filter((k) => k === "comic:burst")).toHaveLength(1);
      expect(played).toContain("comic:hum");
      cues.close();
      expect(held).toEqual([true, false]);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("the comic's song", () => {
  // Owner, 21 Dec ("Nhạc từ lúc KRUMP"): no music under panels 1 and 2,
  // where the sour note is the hook; a song from the burst's KRUMP, under
  // the burst and the reply, until a reply is picked.
  const burst = shipped.pages.findIndex((p) => p.id === "burst");
  const reply = shipped.pages.findIndex((p) => p.id === "reply");
  it("comes in with the KRUMP, from one of the owner's recordings", async () => {
    const { MUSIC_TRACKS } = await import("../../apps/client/src/music-files");
    const song = shipped.pages[burst].song!;
    const panel = shipped.pages[burst].panels[0];
    // Only the burst page starts one, and on the burst's own cue.
    expect(shipped.pages.filter((p) => p.song).map((p) => p.id)).toEqual([
      "burst",
    ]);
    const krump = panel.cues!.find((c) => c.cue === "burst")!;
    expect(song.at).toBe(krump.at);
    // The KRUMP's letters come in within 0.15 s of it.
    expect(panel.sounds![0].text).toBe("KRUMP!");
    expect((panel.sounds![0].at ?? 0) - song.at).toBeLessThanOrEqual(150);
    // A recording the game ships (no new song), never over its level in
    // the mix (the Lobby's and a duel's are levelled to each other).
    expect(MUSIC_TRACKS[song.theme]).toBeDefined();
    expect(song.volume).toBeGreaterThan(0.5);
    expect(song.volume).toBeLessThanOrEqual(1);
  });
  it("plays from the burst through the reply, and ends on a pick or a step back", () => {
    let s = startReading();
    const seen: (string | undefined)[] = [];
    while (!waitsForReply(shipped, s)) {
      seen.push(songPage(shipped, s)?.id);
      s = stepOn(shipped, s);
    }
    seen.push(songPage(shipped, s)?.id);
    // road, why, wake: none; burst, reply: the burst's.
    expect(seen).toEqual([undefined, undefined, undefined, "burst", "burst"]);
    expect(s.page).toBe(reply);
    // Back to the burst keeps it; back to Terradon ends it.
    s = stepBack(shipped, s);
    expect(songPage(shipped, s)?.id).toBe("burst");
    expect(songPage(shipped, stepBack(shipped, s))).toBeUndefined();
    s = stepOn(shipped, s);
    // A pick ends it, either way.
    for (const r of ["bringIt", "rockOkay"]) {
      const after = pick(shipped, s, r);
      expect(songPage(shipped, after)).toBeUndefined();
      expect(songPage(shipped, stepBack(shipped, after))).toBeUndefined();
    }
  });
  it("starts on its cue, a tap brings it on at once, and every way out fades it", async () => {
    const { vi } = await import("vitest");
    const { ComicMusic } =
      await import("../../apps/client/src/story/comic/comic-music");
    vi.useFakeTimers();
    try {
      const log: string[] = [];
      const audio = {
        prepare: (themes: readonly string[]) =>
          log.push(`prepare ${themes.join()}`),
        cueSong: (theme: string, from: number) => {
          log.push(`cue ${theme} ${from}`);
          return true;
        },
        endSong: () => log.push("end"),
      };
      const song = shipped.pages[burst].song!;
      const music = new ComicMusic(shipped, audio);
      // Asked for as the comic opens: nothing loads at the KRUMP.
      expect(log).toEqual(["prepare pvp"]);
      let s = startReading();
      const walk = () => {
        while (s.page < burst) {
          s = stepOn(shipped, s);
          music.follow(s, true);
        }
      };
      music.follow(s, true);
      s = stepOn(shipped, s); // panel 2
      music.follow(s, true);
      vi.advanceTimersByTime(10_000);
      expect(log).toEqual(["prepare pvp"]);
      walk(); // the burst
      vi.advanceTimersByTime(song.at - 1);
      expect(log).toEqual(["prepare pvp"]);
      vi.advanceTimersByTime(1);
      expect(log).toEqual(["prepare pvp", `cue pvp ${song.from}`]);
      // Redraws and the reply keep it.
      music.follow(s, false);
      s = stepOn(shipped, s);
      music.follow(s, true);
      expect(log.filter((l) => l === "end")).toHaveLength(0);
      // A pick fades it.
      s = pick(shipped, s, "bringIt");
      music.follow(s, true);
      expect(log.at(-1)).toBe("end");

      // Back to panel 2 fades it; on again, it comes in again on its cue.
      log.length = 0;
      s = startReading();
      walk();
      vi.advanceTimersByTime(song.at);
      s = stepBack(shipped, s);
      music.follow(s, true);
      expect(log).toEqual([`cue pvp ${song.from}`, "end"]);
      // A tap that finishes the burst's motion brings it on at once.
      log.length = 0;
      walk();
      music.hurry();
      expect(log).toEqual([`cue pvp ${song.from}`]);
      // Skip, Auto's end or a close fades it.
      music.close();
      expect(log).toEqual([`cue pvp ${song.from}`, "end"]);
      // Closed before its cue: it never starts.
      log.length = 0;
      s = startReading();
      walk();
      music.close();
      vi.advanceTimersByTime(5000);
      expect(log).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });
});
