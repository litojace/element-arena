/**
 * Who hums what in the story (docs/story-audio/direction.md, "The voices").
 * Fawnfare has one voice and a take of its own for each place; the
 * Sproutlings share its note and never its throat.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { panelCues } from "../../apps/client/src/story/comic/comic-cues";
import {
  COMIC_CUES,
  type ComicCue,
} from "../../apps/client/src/story/comic/cues";
import { FAWNFARE_CUES } from "../../apps/client/src/story/comic/cues/fawnfare";
import { KEEPER_CUES } from "../../apps/client/src/story/comic/cues/keepers";
import { KEEPER_NOTES } from "../../apps/client/src/story/comic/cues/notes";
import { cueRecordings } from "../../apps/client/src/story/comic/cues/takes";

const DO = 523.25;
const FAWNS = Object.keys(FAWNFARE_CUES) as (keyof typeof FAWNFARE_CUES)[];
const TRIES = FAWNS.filter((cue) => cue.startsWith("fawnTries"));
/** Everything the comics play: where, what, how. */
const PLAYED = Object.values(COMICS).flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.flatMap((panel) =>
      panelCues(panel).map(([at, cue, volume, tuning]) => ({
        where: `${comic.id} ${page.id} @${at}`,
        cue,
        volume,
        tuning,
      })),
    ),
  ),
);

describe("the story's voices", () => {
  it("Fawnfare has a take for each place, sung as it is heard", () => {
    const heard = PLAYED.filter(({ cue }) => cue in FAWNFARE_CUES);
    expect(new Set(heard.map(({ cue }) => cue))).toEqual(
      new Set<ComicCue>(FAWNS.filter((cue) => !TRIES.includes(cue))),
    );
    // No file run faster and none cut short: it would be somebody else.
    for (const { where, tuning } of heard) {
      expect(tuning?.semitones, where).toBeUndefined();
      expect(tuning?.cutAfter, where).toBeUndefined();
    }
  });

  it("the small hum of chapter 1 is a Sproutling's, and no take of it is Fawnfare's", () => {
    const places = PLAYED.filter(({ cue }) => cue === "mm");
    expect(places.length).toBeGreaterThan(5);
    for (const { where } of places)
      expect(where).toMatch(/^(ch1\.|ch4\.opening |c8\.opening )/);
    for (const id of cueRecordings("mm")) expect(id).toMatch(/^story-sprout-/);
  });

  it("where it hums twice it has another take for it", () => {
    for (const comic of Object.values(COMICS))
      for (const page of comic.pages)
        for (const panel of page.panels) {
          const fawn = panelCues(panel)
            .map(([, cue]) => cue)
            .filter((cue) => cue in FAWNFARE_CUES);
          for (const cue of new Set(fawn))
            expect(
              cueRecordings(cue).length,
              `${comic.id} ${page.id}: ${cue}`,
            ).toBeGreaterThanOrEqual(fawn.filter((c) => c === cue).length);
        }
  });

  it("tries each Keeper's note flat, a little less so each time", () => {
    const flat = Object.values(KEEPER_NOTES).map((above, i) => {
      const { from } = COMIC_CUES[TRIES[i]].recipe.layers[0];
      return above - 12 * Math.log2(Number(from) / DO);
    });
    expect(flat).toHaveLength(7);
    flat.forEach((semitones, i) => {
      expect(semitones).toBeGreaterThan(0);
      if (i) expect(semitones).toBeLessThan(flat[i - 1]);
    });
  });

  it("the HMMM! at its name is far over the hums it hid with", () => {
    const loud = (cue: ComicCue) =>
      Math.max(...PLAYED.filter((p) => p.cue === cue).map((p) => p.volume));
    expect(20 * Math.log10(loud("fawnLovesIt"))).toBeGreaterThan(11.5);
    expect(20 * Math.log10(loud("fawnHic"))).toBeGreaterThan(5.5);
  });

  it("each chapter's note is given back in its own Keeper's voice", () => {
    const given = PLAYED.filter(({ cue }) => cue in KEEPER_CUES);
    for (const { where, tuning } of given)
      expect(tuning?.semitones, where).toBeUndefined();
    Object.keys(KEEPER_CUES).forEach((cue, i) => {
      const chapters = given
        .filter((g) => g.cue === cue)
        .map(({ where }) => Number(/^ch?(\d)/.exec(where)![1]));
      // In its own chapter, and once more as the next one looks back.
      expect(new Set(chapters), cue).toEqual(new Set([i + 1, i + 2]));
    });
    // Only the newcomer's SOL is in nobody's voice.
    expect(
      PLAYED.filter(({ cue }) => cue === "keeperNote").map(({ where }) =>
        where.replace(/ @.*/, ""),
      ),
    ).toEqual(["c8.evening its-manners"]);
  });

  // Throats made by a script talked in even hoots behind the wall (1 Jan).
  it("those who talk behind the wall are recorded people, never made ones", () => {
    const row = readFileSync("apps/client/src/sounds/CREDITS.md", "utf8")
      .split("\n")
      .find((line) => line.startsWith("| `story-muffled.m4a`"));
    expect(row).toContain("at its own pitch");
    expect(row).not.toContain("Nothing recorded");
  });

  it("nobody hums with a voice from the old recording but the note that is nobody's", () => {
    const rows = readFileSync(
      "apps/client/src/sounds/CREDITS.md",
      "utf8",
    ).split("\n");
    const old = rows.filter((row) => row.includes("ghostly_humming"));
    expect(old.map((row) => /`([\w-]+)\.m4a`/.exec(row)![1])).toEqual([
      "story-keeper-note",
    ]);
  });
});
