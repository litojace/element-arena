// What a reader needs told when a comic or its next page starts somewhere,
// or some time, else (docs/review/story-flow/REPORT.md, "From page to page").
import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { STAGE_OPENINGS } from "../../apps/client/src/story/openings/openings";

const comic = (id: string) => COMICS.find((c) => c.id === id)!;
const panelOf = (id: string, page: string) =>
  comic(id).pages.find((p) => p.id === page)!.panels[0];

describe("from page to page", () => {
  it("shows the fleet on the roof before the captain's own stage", () => {
    expect(comic("ch2.roof").place).toEqual({ before: "c2-s2" });
  });

  it.each([
    ["ch4.nest", "one-more", "story.ch4.nest.stillNight"],
    ["c8.evening", "everybody-visits", "story.finale.nextMorning"],
    ["c8.evening", "its-manners", "story.finale.somebodyNew"],
  ])("%s, %s says when it is", (id, page, line) => {
    expect(panelOf(id, page).caption).toBe(line);
  });

  it("says whose light goes down at the sunset", () => {
    const captions = comic("ch5.dusk").pages.flatMap((p) =>
      p.panels.map((panel) => panel.caption),
    );
    expect(captions).toContain("story.ch5.dusk.likeASunset");
  });

  it("hears the captain lose his tea to the wave", () => {
    expect(
      panelOf("ch2.opening", "decree").bubbles?.map((b) => b.line),
    ).toContain("story.ch2.opening.myTea");
  });

  it("opens a stage without answering a line nobody said", () => {
    const first = (stage: string) => STAGE_OPENINGS[stage]?.lines[0].line;
    // "Not 'aww'. BOO." answers an "Aww" only the comic has.
    expect(first("c3-t1")).toBe("quips.duskveil.boo");
    // "Same seal" is about the order only the comic shows.
    expect(first("c2-t1")).toBe("story.ch2.opening.alone");
  });
});
