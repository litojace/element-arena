// What a story picture shows happening is heard, when it happens and for as
// long as it does (owner, 31 Dec: "chú ý làm trọn vẹn mấy cái âm thanh như
// vậy cho sinh động ... dài đúng thời gian cái chi tiết đó diễn ra";
// docs/story-audio/events.md). Each row reads the motion from the panel's own
// data: move the motion and its sound has to go with it.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SOUND_FILES } from "../../apps/client/src/sounds/sound-files";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import { CLIMB_LIGHTS } from "../../apps/client/src/story/comic/backdrops/conductor-ring";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";
import { panelCues } from "../../apps/client/src/story/comic/comic-cues";
import { COMICS, comicById } from "../../apps/client/src/story/comic/comics";
import {
  COMIC_CUES,
  type ComicCue,
} from "../../apps/client/src/story/comic/cues";
import { stopsAfter } from "../../apps/client/src/story/comic/cues/cue";
import { MOMENT_MS } from "../../apps/client/src/story/comic/cues/moments";
import { spanOfClip } from "../../apps/client/src/story/comic/water/water-clip";
import { waterMap } from "../../apps/client/src/story/comic/water/water-sheets";

/** When something happens, and when it is over if it takes a while (ms). */
type Motion = [from: number, until?: number];

const actor = (panel: ComicPanel, who: string, nth = 0) =>
  panel.actors.filter((a) => a.who === who)[nth];
const leg =
  (who: string, nth = 0) =>
  (panel: ComicPanel): Motion => {
    const { at, ms } = actor(panel, who).legs![nth];
    return [at, at + ms];
  };
const prop = (panel: ComicPanel, picture: string) =>
  panel.props!.find((p) => p.picture === picture)!;
/** When each drawing of moving water shows. */
const waterMap = (of: string): WaterMap =>
  JSON.parse(
    readFileSync(
      `apps/client/src/story/comic/scenery/drawn/${of}.json`,
      "utf8",
    ),
  );
const puff =
  (nth: number) =>
  (panel: ComicPanel): Motion => [panel.puffs![nth].at];
const shake = (panel: ComicPanel): Motion => [panel.shake!.at];
const lettering =
  (nth: number) =>
  (panel: ComicPanel): Motion => [panel.sounds![nth].at];
const beat =
  (who: string, nth = 0) =>
  (panel: ComicPanel): Motion => [actor(panel, who).beats![nth].at];
/** A wave, from its first drawing (the thin water at its foot runs earlier)
 *  to its moment: when it stands or breaks. */
const waterRises = (panel: ComicPanel): Motion => {
  const { of, lands } = panel.waters![0];
  const begins = waterMap(of).clips.map((clip) => spanOfClip(clip).from);
  return [lands + Math.min(...begins), lands];
};
const fixed =
  (...motion: Motion) =>
  () =>
    motion;
/** Each pair of glasses, and when it goes on. */
const glasses = (panel: ComicPanel) =>
  panel.actors.flatMap((a) => (a.glasses?.at ? [a.glasses.at] : []));

/**
 * Comic, page, its sound, and the motion it belongs to. `plays` where it is
 * heard more than once: each of these times. `off`: how far its start may be
 * from the motion's (ms), 130 if not said, where the eye can't tell.
 */
const EVENTS: {
  page: [comic: string, page: string];
  cue: ComicCue;
  motion: (panel: ComicPanel) => Motion;
  plays?: (panel: ComicPanel) => number[];
  off?: number;
}[] = [
  // The rocks land, two of them deep.
  { page: ["ch1.planA", "this-week"], cue: "rockfall", motion: shake },
  {
    page: ["ch1.planC", "four-seconds"],
    cue: "columnTips",
    motion: leg("wombolder"),
  },
  {
    page: ["ch1.askWhy", "gate-wins"],
    cue: "touchDown",
    motion: (p) => [leg("wombolder", 2)(p)[1]!],
  },
  {
    page: ["ch1.knockWon", "gate-opens"],
    cue: "gateRises",
    motion: (p) => {
      const layers = BACKDROPS[p.backdrop].layers.mid ?? [];
      const { at, ms } = layers.find((l) => l.picture === "gate-slab")!.slide!;
      return [at, at + ms];
    },
  },
  { page: ["ch1.oneNight", "bonk"], cue: "bonk", motion: shake },
  { page: ["ch2.opening", "decree"], cue: "corkPop", motion: lettering(1) },
  {
    page: ["ch2.wreck", "the-wave"],
    cue: "wave",
    motion: waterRises,
  },
  {
    page: ["ch2.ice", "the-way-down"],
    cue: "iceSlide",
    motion: (p) => [
      leg("glacelle")(p)[0],
      Math.max(...actor(p, "you").legs!.map(({ at, ms }) => at + ms)),
    ],
  },
  {
    page: ["ch2.practice", "the-road"],
    cue: "iceSlide",
    motion: (p) => [leg("glacelle")(p)[0], leg("tidefin")(p)[1]],
  },
  {
    page: ["ch2.idol", "my-waves"],
    cue: "wave",
    motion: (p) => [waterRises(p)[0]],
  },
  {
    page: ["ch3.opening", "boo"],
    cue: "whoosh",
    motion: leg("duskveil"),
  },
  { page: ["ch3.row", "wrong-door"], cue: "knockLeaves", motion: lettering(0) },
  {
    page: ["ch3.shadow", "eyes-everywhere"],
    cue: "pop",
    motion: fixed(200),
    plays: (p) =>
      p.actors.flatMap((a) =>
        a.who === "inkpurrCopy" && a.comes ? [a.comes.at] : [],
      ),
  },
  {
    page: ["ch3.shadow", "mi"],
    cue: "lanternCatch",
    motion: fixed(600),
    plays: () => [600, 1400],
  },
  {
    page: ["ch4.opening", "logbook"],
    cue: "pencilWrites",
    motion: (p) => [prop(p, "heights-pencil").motion!.at!],
  },
  {
    page: ["ch4.field", "in-we-go"],
    cue: "longBubble",
    motion: (p) => [p.engulf!.at],
  },
  {
    page: ["ch4.bridge", "they-smelled-it"],
    cue: "pound",
    motion: (p) => [actor(p, "astrabun").pounds![0]],
  },
  {
    page: ["ch4.morning", "first-light"],
    cue: "yawnNear",
    motion: beat("snoozaku"),
    off: 220,
  },
  {
    page: ["ch4.morning", "just-nice"],
    cue: "chew",
    motion: beat("snoozaku", 1),
    plays: () => [2000, 2450, 2900, 3350],
  },
  {
    page: ["ch4.morning", "cant-shake"],
    cue: "chew",
    motion: (p) => [beat("snoozaku")(p)[0], actor(p, "snoozaku").moods![0].at],
  },
  {
    page: ["ch5.opening", "sunglasses"],
    cue: "glassTink",
    motion: fixed(2400),
    plays: glasses,
  },
  {
    page: ["ch5.dojo", "someone-in-the-pond"],
    cue: "paddle",
    motion: (p) => {
      const { at, ms } = p.actors.find((a) => a.legs)!.legs![0];
      return [at, at + ms];
    },
  },
  {
    page: ["ch5.photo", "ta-daa"],
    cue: "touchDown",
    motion: (p) => {
      const { at, ms } = p.actors.find((a) => a.fall)!.fall!;
      return [at + ms];
    },
  },
  {
    page: ["ch5.atrium", "no-photos"],
    cue: "glassRise",
    motion: lettering(0),
  },
  {
    page: ["ch5.dusk", "bedtime"],
    cue: "glassTink",
    motion: fixed(1000),
    plays: () => [1000, 1600, 2200],
  },
  {
    page: ["ch5.dusk", "same-polish"],
    cue: "clothWipes",
    motion: (p) => {
      const { at, ms } = prop(p, "polish-cloth-draped").slide!;
      return [at, at + ms];
    },
  },
  {
    page: ["ch6.opening", "road-in"],
    cue: "cackleFar",
    motion: beat("lumiwick"),
  },
  {
    page: ["ch6.square", "first-hearth"],
    cue: "fireCatch",
    motion: lettering(0),
    off: 220,
  },
  {
    page: ["ch6.square", "first-bowl"],
    cue: "stepStone",
    motion: leg("zip"),
  },
  { page: ["ch6.grove", "a-dragon"], cue: "puff", motion: puff(0) },
  {
    page: ["ch6.fortySeven", "the-last-one"],
    cue: "nut",
    motion: (p) => {
      const { at, ms } = prop(p, "festival-chestnut").slide!;
      return [at + ms];
    },
  },
  {
    page: ["ch6.terrace", "all-the-way-up"],
    cue: "whoosh",
    motion: leg("lumiwick"),
    off: 220,
  },
  {
    page: ["ch7.roof", "good-tussle"],
    cue: "tailSlide",
    motion: (p) => {
      const { at, ms } = actor(p, "voltkit").walkIn!;
      return [at!, at! + ms];
    },
  },
  {
    page: ["ch7.roof", "good-tussle"],
    cue: "softBump",
    motion: (p) => {
      const { at, ms } = actor(p, "voltkit").walkIn!;
      return [at! + ms];
    },
  },
  { page: ["ch7.listen", "out"], cue: "powerDown", motion: shake },
  { page: ["ch7.tram", "arrives"], cue: "tramBell", motion: lettering(1) },
  {
    page: ["ch7.yard", "catch"],
    cue: "sparkCatch",
    motion: (p) => {
      const { at, ms } = prop(p, "lightning-ball").slide!;
      return [at + ms];
    },
  },
  {
    page: ["ch7.beat", "the-climb"],
    cue: "breaker",
    motion: fixed(CLIMB_LIGHTS[0]),
    plays: () => CLIMB_LIGHTS,
  },
  { page: ["ch7.ring", "visitors"], cue: "fray", motion: shake },
  {
    page: ["c8.tunnel", "dig"],
    cue: "touchDown",
    motion: (p) => [leg("cindrake", 1)(p)[1]!],
  },
  { page: ["c8.reveal", "come-out"], cue: "stoneLands", motion: shake },
  {
    page: ["c8.reveal", "this-side"],
    cue: "iceCrack",
    motion: (p) => {
      const { at = 0, over = 0 } = prop(p, "roots-ice-rail");
      return [at, at + over];
    },
  },
  { page: ["c8.seed", "seven-land"], cue: "settle", motion: puff(0) },
  {
    page: ["c8.seed", "seven-land"],
    cue: "splash",
    motion: (p) => [leg("tidelotl")(p)[1]!],
  },
  { page: ["c8.seed", "seven-land"], cue: "touchDown", motion: puff(1) },
  {
    page: ["c8.bump", "note"],
    cue: "softBump",
    motion: (p) => [p.touch!.at],
  },
  {
    page: ["c8.evening", "its-manners"],
    cue: "softBump",
    motion: (p) => [p.touch!.at],
  },
];

const panelOf = ([comic, page]: [string, string]) =>
  comicById(comic)!.pages.find((p) => p.id === page)!.panels[0];
/** How long a recording is (ms): its `mvhd` box, version 0. */
const lengthOf = (cue: ComicCue) => {
  const id = COMIC_CUES[cue].recording;
  expect(SOUND_FILES[id], id).toBeDefined();
  const bytes = readFileSync(`apps/client/src/sounds/${id}.m4a`);
  const at = bytes.indexOf("mvhd") + 4;
  return (1000 * bytes.readUInt32BE(at + 16)) / bytes.readUInt32BE(at + 12);
};

describe("what a picture shows happening", () => {
  it.each(EVENTS.map((e) => [`${e.page.join(" ")}: ${e.cue}`, e] as const))(
    "%s",
    (_, { page, cue, motion, plays, off = 130 }) => {
      const panel = panelOf(page);
      const heard = panelCues(panel).filter(([, id]) => id === cue);
      expect(heard.length).toBeGreaterThan(0);
      const times = heard.map(([at]) => at);
      const [from, until] = motion(panel);
      expect(Math.abs(times[0] - from)).toBeLessThanOrEqual(off);
      if (plays) {
        expect(times).toHaveLength(plays(panel).length);
        plays(panel).forEach((at, i) =>
          expect(Math.abs(times[i] - at)).toBeLessThanOrEqual(off),
        );
      }
      if (until === undefined) return;
      const [last, , , tuning] = heard.at(-1)!;
      const ends = last + Math.min(stopsAfter(tuning), lengthOf(cue));
      expect(Math.abs(ends - until)).toBeLessThanOrEqual(300);
    },
  );

  it("each of these recordings is as long as it says", () => {
    for (const [cue, ms] of Object.entries(MOMENT_MS))
      expect(Math.abs(lengthOf(cue as ComicCue) - ms), cue).toBeLessThanOrEqual(
        30,
      );
  });

  it("at most two sounds a picture, one after the other, but where a note is given back", () => {
    for (const { id, pages } of COMICS.filter(({ id }) => /^ch[1-7]/.test(id)))
      for (const page of pages)
        for (const { cues = [] } of page.panels)
          if (!cues.some(({ cue }) => COMIC_CUES[cue as ComicCue].clear))
            expect(
              new Set(cues.map(({ cue }) => cue)).size,
              `${id} ${page.id}`,
            ).toBeLessThanOrEqual(2);
  });

  it("no giggle, in any recording", () => {
    // Owner, 31 Dec, of the kids' giggle on the beach: "cười ghê quá".
    // (Lumiwick's laugh is a boss's, and lettered: it stays.)
    const credits = readFileSync("apps/client/src/sounds/CREDITS.md", "utf8");
    expect(credits).not.toMatch(/giggl/i);
  });
});
