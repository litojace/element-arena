// The finale keeps its secret on the map until its reveal has been read
// (Comic.reveals, world/world-model.ts): every word and picture a player can
// open before then, in six languages, on the map, the trail, the chests, the
// prizes' previews and in the Notebook.
import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { setLocale, t } from "../../apps/client/src/i18n";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { itemFacts } from "../../apps/client/src/item-preview";
import { titleName } from "../../apps/client/src/cosmetic-names";
import { goalText } from "../../apps/client/src/story/story-goal-words";
import { stageWhy } from "../../apps/client/src/story/stage-why";
import { stageWin } from "../../apps/client/src/story/stage-win";
import { chestPick } from "../../apps/client/src/story/world/chest-bar";
import {
  regionCards,
  stopId,
  trailStops,
  type WorldView,
} from "../../apps/client/src/story/world/world-model";
import { worldMarkup } from "../../apps/client/src/story/world/world-map-view";
import { esc } from "../../apps/client/src/ui/components";
import { ALL_READ } from "../visual/story-comics-read";
import { storyWonBut } from "../helpers/story-won";

const REVEAL = "c8.reveal";
const FINALE = STORY_CHAPTERS.find((c) => c.id === "finale")!;
const [T1, T2, T3, T4, T5] = FINALE.stages.map((s) => s.id);
/** Its comics after the reveal, never read before it. */
const AFTER = ["c8.seed", "c8.shy", "c8.bump", "c8.evening"];
const UNREAD = new Set([...ALL_READ].filter((id) => !AFTER.includes(id)));
const NOT_TOLD = new Set([...UNREAD].filter((id) => id !== REVEAL));

/** What a player has done, up to the reveal itself. */
const BEFORE = {
  "the finale just open": storyWonBut(T1, T2, T3, T4, T5),
  "its first stage won": storyWonBut(T2, T3, T4, T5),
  "its reveal next, not read": storyWonBut(T3, T4, T5),
};

/** The baby, as each language says it. */
const BABY: Record<Locale, RegExp> = {
  en: /fawn|\bbaby\b/i,
  vi: /fawn|(?<!\p{L})(em )?bé(?!\p{L})|nai con/iu,
  es: /fawn|\bbebé\b|cervat/i,
  "zh-Hans": /fawn|宝宝|婴儿|小鹿/i,
  ja: /fawn|赤ちゃん|子鹿|その子|この子/i,
  ko: /fawn|아기|새끼|사슴/i,
};

/** Every page of the screen a player can open on the finale, as markup. */
function pages(state: ReturnType<typeof storyWonBut>, read: Set<string>) {
  const cards = regionCards(state, STORY_CHAPTERS);
  const status = cards.at(-1)!.status;
  if (status.kind !== "open") throw new Error("the finale isn't open");
  const at: WorldView = {
    tab: "map",
    region: FINALE.order,
    place: "world",
    book: "region",
    stop: null,
  };
  const shown = (view: Partial<WorldView>) =>
    worldMarkup({ ...at, ...view }, cards, {
      leave: "play",
      offline: false,
      read,
      state,
      catalog: STORY_CHAPTERS,
    });
  const stops = trailStops(status.chapter, status.state, read);
  return new Map([
    ["the world", shown({})],
    ["the Notebook", shown({ tab: "notebook" })],
    ["the story so far", shown({ tab: "notebook", book: "sofar" })],
    ...stops.map(
      (s) => [stopId(s), shown({ place: "trail", stop: stopId(s) })] as const,
    ),
    ...FINALE.chests.map(
      (c) =>
        [
          `chest ${c.stars}`,
          shown({ place: "trail", stop: chestPick(c.stars) }),
        ] as const,
    ),
  ]);
}

/** What is said of a prize whose button is in the markup: its preview's words. */
function previews(html: string) {
  const items = [...html.matchAll(/data-wm-item="([^"]+)"/g)].flatMap((m) => {
    const { name, text } = itemFacts(m[1]);
    return [m[1], name, text ?? ""];
  });
  const titles = [...html.matchAll(/data-wm-title="([^"]+)"/g)].map((m) =>
    titleName(m[1]),
  );
  return [...items, ...titles].join("\n");
}

/** What the stops after the reveal are, in the game's words. */
function secrets() {
  const stages = FINALE.stages.filter((s) => [T3, T4, T5].includes(s.id));
  const early = FINALE.stages
    .filter((s) => [T1, T2].includes(s.id))
    .flatMap((s) => s.goals.map((g) => goalText(g, s)));
  return [
    ...stages.flatMap((s) => [
      stageWhy(s.id).replace(/<[^>]*>/g, ""),
      stageWin(s.id),
      esc(t(`story.name.${s.id}` as never)),
      ...s.goals
        .map((g) => goalText(g, s))
        .filter((text) => !early.includes(text))
        .map(esc),
    ]),
    ...COMICS.filter((c) => AFTER.includes(c.id)).map((c) => esc(t(c.title))),
    t("story.sofar.finale.one"),
    t("story.sofar.finale.two"),
  ].filter(Boolean);
}

describe("the finale's secret on the map", () => {
  for (const lang of Object.keys(MESSAGES) as Locale[])
    it(`is kept until the reveal is read (${lang})`, async () => {
      await setLocale(lang);
      const words = secrets();
      expect(words.length).toBeGreaterThan(14);
      for (const [when, state] of Object.entries(BEFORE))
        for (const [page, html] of pages(state, NOT_TOLD)) {
          const where = `${when}: ${page}`;
          // (The finale's title is no secret: "La octava" is in it.)
          const seen = `${html}\n${previews(html)}`.replaceAll(
            t("story.finale.title"),
            "",
          );
          expect(seen, where).not.toMatch(BABY[lang]);
          for (const secret of words) expect(seen, where).not.toContain(secret);
          expect(html, where).not.toMatch(/fawnfare|first-note|eighth-note/i);
        }
    });

  it("says a stop is a secret, and only its number", async () => {
    await setLocale("en");
    const shown = pages(BEFORE["its first stage won"], NOT_TOLD);
    for (const id of [T3, T4, T5, ...AFTER]) {
      const card = shown.get(id)!.match(/<aside.*<\/aside>/s)![0];
      expect(card, id).toContain(t("storystickers.secret"));
      expect(card, id).toContain(t("storymap.locked.stage"));
      expect(card, id).not.toMatch(/wm-goals|wm-reward|wm-kind|data-wm-play/);
    }
    // The stage before the reveal, and the reveal itself, are no secret.
    for (const id of [T2, REVEAL])
      expect(shown.get(id), id).not.toContain(
        'class="wm-card is-stop is-secret',
      );
  });

  it("offers the reveal to read where the stage after it is open", async () => {
    await setLocale("en");
    const card = pages(BEFORE["its reveal next, not read"], NOT_TOLD)
      .get(T3)!
      .match(/<aside.*<\/aside>/s)![0];
    expect(card).toContain(`data-wm-read="${REVEAL}"`);
    expect(card).not.toContain("data-wm-play");
  });

  it("is told once the reveal is read, or a stage past it is won", async () => {
    await setLocale("vi");
    const told = (state: ReturnType<typeof storyWonBut>, read: Set<string>) =>
      pages(state, read).get(T3)!;
    const why = stageWhy(T3);
    expect(told(BEFORE["its reveal next, not read"], UNREAD)).toContain(why);
    expect(told(storyWonBut(T4, T5), NOT_TOLD)).toContain(why);
  });
});
