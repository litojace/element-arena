/**
 * The premiere's film (story/premiere/film.ts). Owner, 31 Dec: "cho nhịp phim
 * đừng rush quá nha": every line stands long enough to be read twice, in all
 * six languages, and the picture breathes before it comes. And its song: what
 * everybody hums is the Keepers' notes, and the wrong one is none of them.
 */
import { readFileSync } from "node:fs";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { describe, expect, it, vi } from "vitest";
import {
  PREMIERE_FILM,
  TITLE_CUES,
  WRONG,
} from "../../apps/client/src/story/premiere/film";
import { filmWalks } from "../../apps/client/src/story/premiere/film-player";
import { LIGHTS_CATCH } from "../../apps/client/src/story/comic/backdrops/hum";
import {
  POT_SINGS,
  WAVES_BREAK,
} from "../../apps/client/src/story/comic/backdrops/premiere-places";
import {
  UNDER_SOUND,
  levelAt,
  quietStretches,
} from "../../apps/client/src/story/comic/comic-soundscape";
import { placeOf } from "../../apps/client/src/story/comic/soundscapes";
import {
  comicRecordings,
  panelCues,
} from "../../apps/client/src/story/comic/comic-cues";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";
import {
  facingAt,
  moodAt,
} from "../../apps/client/src/story/comic/comic-timing";
import { COMIC_CUES } from "../../apps/client/src/story/comic/cues";
import { stopsAfter } from "../../apps/client/src/story/comic/cues/cue";
import { HEARD_MS } from "../../apps/client/src/story/comic/cues/heard-for";
import { KEEPER_CUES } from "../../apps/client/src/story/comic/cues/keepers";
import { KEEPER_NOTES } from "../../apps/client/src/story/comic/cues/notes";
import { storyintro as EN } from "../../apps/client/src/i18n/areas/storyintro/en";
import { fakeRig } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));
const low = vi.hoisted(() => vi.fn(() => false));
vi.mock("../../apps/client/src/graphics-quality", async (real) => ({
  ...(await real<object>()),
  lowGraphics: low,
}));

const panels = PREMIERE_FILM.pages.map((page) => page.panels[0]);
const at = (line: string): ComicPanel => {
  const panel = panels.find((p) => p.caption === `storyintro.film.${line}`);
  if (!panel) throw new Error(`no picture of the premiere says "${line}"`);
  return panel;
};
/** The wrong note. */
const wrong = () => at("wrong").cues!.filter((c) => c.cue === "wrongHum");
const TONGUES = import.meta.glob<Record<string, Record<string, string>>>(
  "../../apps/client/src/i18n/areas/storyintro/*.ts",
  { eager: true },
);

/** A child's characters a second, by tongue: a Chinese, Japanese or Korean
 *  character says more than a letter does. */
const PACE = { latin: 17, ko: 9, ja: 7, "zh-Hans": 7 } as const;
/** The least a line takes, however short: to find it, ms. */
const FIND = 700;
const readMs = (line: string, tongue: string) =>
  Math.max(
    FIND,
    (line.length / PACE[tongue as Exclude<keyof typeof PACE, "latin">] ||
      line.length / PACE.latin) * 1000,
  );

describe("the film's pace", () => {
  it("leaves every line up long enough to be read twice, in every language", () => {
    const files = Object.entries(TONGUES).filter(([f]) => !/index/.test(f));
    expect(files).toHaveLength(6);
    const rushed: string[] = [];
    for (const [file, module] of files) {
      const tongue = file.match(/([\w-]+)\.ts$/)![1];
      const lines = Object.assign({}, ...Object.values(module));
      for (const { caption, captionAt = 0, ms } of panels) {
        const line = lines[caption!];
        expect(line, `${tongue} ${caption}`).toBeTruthy();
        const up = ms! - captionAt,
          twice = 2 * readMs(line, tongue);
        if (up < twice)
          rushed.push(`${tongue} "${line}": ${up} ms, needs ${twice | 0}`);
      }
    }
    expect(rushed).toEqual([]);
  });

  it("lets each picture be seen before its line comes", () => {
    for (const { caption, captionAt } of panels)
      expect(captionAt, caption).toBeGreaterThanOrEqual(500);
  });

  it("is one line a picture, and short enough to sit through", () => {
    expect(panels).toHaveLength(7);
    for (const p of panels) expect(p.captionThen, p.caption).toBeUndefined();
    const all = panels.reduce((sum, p) => sum + p.ms!, 0);
    expect(all).toBeLessThanOrEqual(36_000);
  });

  it("says nothing of a he or a she: you are any of 18, and a sheep is a sheep", () => {
    for (const { caption } of panels)
      expect(EN[caption as keyof typeof EN]).not.toMatch(
        /\b(he|she|his|her|him)\b/i,
      );
  });
});

describe("the song", () => {
  const notes = Object.values(KEEPER_NOTES) as number[];

  // (Comics' gestures have their own small sounds since 2.0's #2264; the
  // owner approved the film without them: it has a song to hear.)
  it("plays no gesture's sound over its song", () => {
    const acted = panels
      .flatMap((p) => p.actors ?? [])
      .flatMap((a) => a.acts ?? []);
    expect(acted.map((a) => a.does)).toEqual(["start", "hips"]);
    for (const you of Object.keys(CHARACTERS) as CharacterId[])
      for (const panel of panels)
        expect(
          panelCues(panel, { you }).filter(([, cue]) => /^gesture/.test(cue)),
          `${you}, ${panel.caption}`,
        ).toEqual([]);
  });

  it("lights a light with every Keeper's note, and leaves them lit", () => {
    const { cues } = at("seven");
    // (Each in its own Keeper's voice, made at its pitch: cues/keepers.ts.)
    expect(cues!.map((c) => c.cue)).toEqual(Object.keys(KEEPER_CUES));
    expect(cues!.map((c) => c.at)).toEqual(
      notes.map((_, i) => LIGHTS_CATCH.first + i * LIGHTS_CATCH.every),
    );
  });

  it("has every Keeper's note gone before the next picture's first", () => {
    for (const c of at("seven").cues!)
      expect(c.at + stopsAfter(c), c.cue).toBeLessThan(at("seven").ms!);
  });

  /** The wrong hum sounds 207.7 Hz (scripts/sounds/voices/song.py), the
   *  Keepers' DO 523.3: so much over the DO below it. */
  const WRONG_ONE = 12 * Math.log2(207.7 / (523.25 / 4));

  it("is broken by a note that is no Keeper's: between two, near neither", () => {
    const [it, ...more] = wrong();
    expect(more).toEqual([]);
    expect(it.at).toBe(WRONG.at);
    expect(it.semitones).toBeUndefined();
    for (const note of notes)
      expect(Math.abs(WRONG_ONE - note), `${note}`).toBeGreaterThan(0.7);
  });

  it("is hummed to its end first; after the wrong note nobody makes a sound", () => {
    const cues = at("wrong").cues!;
    const hum = cues.filter((c) => /^song/.test(c.cue));
    expect(hum.map((c) => c.cue)).toEqual([
      "songDo",
      "songRe",
      "songMi",
      "songSol",
    ]);
    const ends = Math.max(...hum.map((c) => c.at + HEARD_MS[c.cue]));
    // (A breath, its music holding on: the wrong note comes on the beat.)
    expect(WRONG.at - ends).toBeGreaterThanOrEqual(200);
    // (Only the leaves do: "the places behind it", below.)
    const after = cues.filter((c) => c.at > WRONG.at);
    expect(after.map((c) => c.cue)).toEqual(["leavesPass"]);
  });

  it("breaks each wave on its note, as they are drawn", () => {
    const stage = readFileSync(
      "scripts/comic-blender/song_wash/stage.py",
      "utf8",
    );
    expect(stage).toMatch(new RegExp(`^PLAYED = ${WAVES_BREAK.every}\\b`, "m"));
    const sea = at("sea");
    expect(sea.waters!.map(({ lands }) => lands)).toEqual([WAVES_BREAK.first]);
    expect(sea.cues!.filter((c) => c.cue === "wave").map((c) => c.at)).toEqual(
      [0, 1, 2, 3].map((i) => WAVES_BREAK.first + i * WAVES_BREAK.every),
    );
  });

  it("lets out a breath of steam on each note the pot sings, as it is drawn", () => {
    const steam = readFileSync(
      "scripts/comic-blender/soup_hearth/steam.py",
      "utf8",
    );
    const sung = [0, 1, 2, 3].map((i) => POT_SINGS.first + i * POT_SINGS.every);
    expect(steam).toContain(`NOTES = tuple(zip((${sung.join(", ")}), (`);
    const soup = at("soup");
    expect(soup.cues!.map((c) => c.at)).toEqual(sung);
    // Its steam keeps the panel's own time, and its fire burns behind it.
    expect(soup.waters!.map(({ of, lands }) => [of, lands])).toEqual([
      ["hearth-fire", 0],
      ["hearth-steam", 0],
    ]);
  });

  it("makes everybody look up at the wrong note, to where it came from", () => {
    const { actors } = at("wrong");
    expect(actors).toHaveLength(3);
    for (const actor of actors) {
      expect(moodAt(actor, WRONG.at), actor.who).not.toBe("surprised");
      expect(moodAt(actor, WRONG.at + 400), actor.who).toBe("surprised");
      expect(facingAt(actor, WRONG.at + 400), actor.who).toBe("right");
    }
  });
});

describe("the places behind it", () => {
  const birds = (line: string) =>
    at(line).cues!.filter((c) => c.cue === "bobwhite");

  it("are the world's own: the meadow, the shore, the fire, the meadow", () => {
    expect(panels.map(placeOf)).toEqual([
      "vale-day",
      "shore-tide-in",
      "peaks-hearth",
      undefined,
      "vale-day",
      undefined,
      "vale-day",
    ]);
  });

  it("stop at the wrong note, and come back as you walk off", () => {
    const quiet = quietStretches(at("wrong"));
    for (let ms = WRONG.at; ms < at("wrong").ms!; ms += 100)
      expect(levelAt(quiet, ms), `${ms} ms`).toBe(0);
    expect(levelAt(quietStretches(at("off")), 400)).toBe(1);
  });

  it("send one little wind after the wrong note, once it has been missed", () => {
    const winds = panels.flatMap((p) =>
      (p.cues ?? []).filter((c) => c.cue === "leavesPass"),
    );
    expect(winds).toHaveLength(1);
    expect(at("wrong").cues).toContain(winds[0]);
    // A good second of nothing first; never so long that it sounds broken.
    const ends = Math.max(...wrong().map((c) => c.at + HEARD_MS[c.cue]));
    expect(winds[0].at - ends).toBeGreaterThan(900);
    expect(winds[0].at - ends).toBeLessThan(2500);
    // It blows on into the next picture, where the song comes back.
    expect(winds[0].at + HEARD_MS.leavesPass).toBeGreaterThan(at("wrong").ms!);
  });

  // (Cloth rustled as you turned: most of it under 120 Hz, a thump out of
  // nowhere. Owner, 1 Jan 2027: "một tiếng bụp lớn".)
  it("leave the look at the sheep to the song alone", () => {
    expect(at("sheep").cues ?? []).toEqual([]);
  });

  it("stay under the song in the meadow, well under it", () => {
    for (const line of ["world", "wrong"]) {
      const quiet = quietStretches(at(line));
      const [hum] = at(line).cues!.filter((c) => c.cue === "songDo");
      const level = levelAt(quiet, hum.at + 100);
      expect(level, line).toBe(UNDER_SOUND);
    }
  });

  it("have one bird, which the wrong note cuts short", () => {
    expect(birds("world")).toHaveLength(1);
    expect(birds("off")).toHaveLength(1);
    const [cut, ...more] = birds("wrong");
    expect(more).toEqual([]);
    expect(cut.at + cut.cutAfter!).toBeLessThan(WRONG.at);
  });
});

describe("the walk down the road", () => {
  const stepsHeard = (moving: boolean) =>
    panelCues(at("off"), { moving }).filter(([, cue]) => cue === "stepGround");

  it("is heard only where it is seen: not with Reduce motion, nor on Low", () => {
    expect(stepsHeard(true).length).toBeGreaterThan(5);
    expect(stepsHeard(false)).toEqual([]);
    low.mockReturnValue(false);
    expect(filmWalks({ moving: true })).toBe(true);
    expect(filmWalks({ moving: false })).toBe(false);
    low.mockReturnValue(true);
    expect(filmWalks({ moving: true })).toBe(false);
  });
});

describe("the two by the sea", () => {
  // In panel heights, at 28 and 31 % tall: half of each, measured in the film.
  const HALF = { puddle: 0.2, coral: 0.22 };
  /** Where a villager's middle is, in heights of a panel `shape` times as
   *  wide as high. */
  const middle = (who: string, shape: number) => {
    const { spot } = at("sea").actors.find((a) => a.who === who)!;
    return (spot.x * shape + (spot.aside ?? 0) * spot.height) / 100;
  };
  it("are whole and apart on every screen, a desktop's too", () => {
    for (const shape of [1.6, 667 / 375, 852 / 393, 2.4]) {
      const first = middle("puddle", shape);
      expect(first, `${shape}`).toBeGreaterThan(HALF.puddle);
      expect(middle("coral", shape) - first, `${shape}`).toBeGreaterThan(
        HALF.puddle + HALF.coral - 0.03,
      );
    }
  });
});

describe("arms that hang (armsLow)", () => {
  const armAt = (armsLow: boolean, angle: number, frames = 40) => {
    const { frame, part } = fakeRig("voltkit");
    for (let i = 0; i < frames; i++) frame(i * 16, { angle, armsLow });
    return ["armL", "armR"].map(
      (arm) => part(new RegExp(`-${arm}`)).rotation as number,
    );
  };
  it("turn both down, to its front's side, and no further each frame", () => {
    for (const [angle, down] of [
      [0, 1],
      [Math.PI, -1],
    ]) {
      const rest = armAt(false, angle),
        low = armAt(true, angle),
        later = armAt(true, angle, 200);
      for (const arm of [0, 1]) {
        expect((low[arm] - rest[arm]) * down).toBeGreaterThan(0.9);
        expect(Math.abs(later[arm] - low[arm])).toBeLessThan(0.1);
      }
    }
  });
  it("leave the arms alone facing you", () => {
    const front = Math.PI / 2;
    expect(armAt(true, front)).toEqual(armAt(false, front));
  });
});

describe("the title's sound", () => {
  it("gives the title a tail that comes to rest on DO", () => {
    const last = TITLE_CUES!.at(-1)!;
    expect(last.cue).toBe("givesDo");
    expect(last.cutAfter).toBeUndefined();
    expect(Math.max(...TITLE_CUES!.map((c) => c.at))).toBe(last.at);
    // Only what the film has loaded already.
    const loaded = comicRecordings(PREMIERE_FILM);
    for (const { cue } of TITLE_CUES!)
      expect(loaded).toContain(COMIC_CUES[cue].recording);
  });
});
