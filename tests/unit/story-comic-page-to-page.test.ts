import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import type { ComicCast } from "../../apps/client/src/story/comic/comic-types";

/**
 * From one page to the next nobody appears or goes without a reason
 * (docs/story-comics.md, "From page to page"). Each row is somebody who once
 * did: on every page named, they are in the picture.
 */
interface Stays {
  comic: string;
  pages: string[];
  who: ComicCast;
  /** Their Echo, not themselves. */
  echo?: true;
}
const STAYS: Stays[] = [
  {
    comic: "ch3.teahouse",
    pages: ["no-luck", "lost-ones", "spoilers", "hush", "quietly"],
    who: "shadopus",
  },
  { comic: "ch3.hint", pages: ["bring-a-light"], who: "shadopus" },
  {
    comic: "ch5.dojo",
    pages: ["someone-in-the-pond", "not-worried"],
    who: "lumoth",
    echo: true,
  },
  {
    comic: "ch6.landing",
    pages: ["nobody-move", "its-shaking", "comes-down"],
    who: "pyranda",
  },
  {
    comic: "ch6.landing",
    pages: ["up-again", "warm-here-now", "the-string"],
    who: "puff",
  },
  {
    comic: "ch7.marks",
    pages: ["captain", "the-marks", "sproing"],
    who: "coilemur",
    echo: true,
  },
  {
    comic: "ch7.tram",
    pages: ["never-late", "arrives", "why-they-came", "asleep", "find-it"],
    who: "voltkit",
  },
  {
    comic: "ch7.tram",
    pages: ["never-late", "arrives", "why-they-came", "asleep", "find-it"],
    who: "coilemur",
  },
  { comic: "ch7.lastNote", pages: ["answering", "each-other"], who: "ribbon" },
];

const pageOf = (comic: string, id: string) => {
  const page = COMICS.find((c) => c.id === comic)?.pages.find(
    (p) => p.id === id,
  );
  if (!page) throw new Error(`no page ${comic}/${id}`);
  return page;
};
const actorOf = (comic: string, page: string, who: ComicCast, echo = false) =>
  pageOf(comic, page)
    .panels.flatMap((panel) => panel.actors)
    .find((a) => a.who === who && Boolean(a.echo) === echo);

describe("from page to page", () => {
  for (const { comic, pages, who, echo } of STAYS)
    it(`${echo ? `${who}'s Echo` : who} stays through ${comic}`, () => {
      const missing = pages.filter((p) => !actorOf(comic, p, who, echo));
      expect(missing).toEqual([]);
    });

  it("the ribbon is in each twin's close-up, not only in one", () => {
    for (const { actors } of pageOf("ch7.lastNote", "each-other").panels)
      expect(actors.map((a) => a.who)).toContain("ribbon");
  });

  it("Lumiwick starts down from where it hung", () => {
    const hangs = actorOf("ch6.landing", "its-shaking", "lumiwick")!.spot;
    const { spot, begins } = actorOf("ch6.landing", "comes-down", "lumiwick")!;
    expect(spot.x + begins!.x!).toBeCloseTo(hangs.x, 0);
    expect(Math.abs(spot.bottom + begins!.up! - hangs.bottom)).toBeLessThan(2);
  });

  it("the festival's coil comes with Puff", () => {
    const coil = pageOf("ch6.landing", "up-again").panels[0].props!.find(
      (p) => "picture" in p && p.picture === "festival-coil",
    )!;
    const { begins, legs } = actorOf("ch6.landing", "up-again", "puff")!;
    expect("slide" in coil && coil.slide).toMatchObject({
      from: { x: begins!.x },
      at: legs![0].at,
      ms: legs![0].ms,
    });
  });

  it("the jetty's lanterns, lit since the roof, are lit when the rest catch", () => {
    const near = BACKDROPS["gardens-wide-catch"].layers.mid!.find(
      (p) => p.picture === "gardens-wide-near",
    )!;
    expect(near.at).toBeUndefined();
  });
});
