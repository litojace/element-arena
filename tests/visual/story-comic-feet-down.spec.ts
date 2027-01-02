import { expect, test } from "@playwright/test";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { openEmptyPage } from "./empty-page";

/*
 * Nobody hangs in the air on a page that has played out (owner, 25 Dec 2026:
 * Puddle, a turtle, waved in one endless hop, high over its own shadow). A
 * page stays up for as long as it is read, so each is played on past its end,
 * its clock in the test's hands, and every figure's feet stay where its still
 * has them: on its shadow (figure-shade.ts). One that a page lifts on purpose
 * says so in its data (`floats`, `legs`), which moves its spot, not its feet.
 */
const SRC = new URL("../../apps/client/src/story/comic/", import.meta.url)
  .pathname;

/** How long a page is read on after its motion ends, and a frame, ms. */
const READ_ON = 4000;
const FRAME = 33;
/** How far a figure may drift over its still's place, in its own heights: a
 *  villager not at all; a champion as its own idle does, those that hover
 *  (Glacelle, Auralynx) the most, under 6%. */
const DRIFT = { villager: 0.01, champion: 0.06 };

/** The parts of the rig game this test plays by hand. */
interface Rig {
  lift?: number;
  render(...args: unknown[]): void;
  destroy(): void;
}
interface Performer {
  rig: Rig;
  order: { who: string };
  painted: { figure: { top: number; bottom: number } };
}
interface LiveGame {
  playing?: { start: number; cast: Performer[] };
  frame(now: number): void;
  art: { rig(order: unknown, index: number): Rig };
  stop(): void;
}

/** Each figure of a comic that is off the ground after its page's end. */
async function inTheAir([src, id, drift, readOn, step]: readonly [
  string,
  string,
  typeof DRIFT,
  number,
  number,
]) {
  const [
    { COMICS },
    { ComicStage },
    { motionEnds },
    { holdStill },
    { isGuest },
  ] = await Promise.all([
    import(/* @vite-ignore */ `/@fs${src}comics.ts`),
    import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
    import(/* @vite-ignore */ `/@fs${src}comic-timing.ts`),
    import(/* @vite-ignore */ `/@fs${src}comic-actors.ts`),
    import(/* @vite-ignore */ `/@fs${src}cast/index.ts`),
  ]);
  const comic = COMICS.find((c: { id: string }) => c.id === id);
  const stage = await ComicStage.open(comic, {
    champion: "tidefin",
    skin: null,
  });
  await stage.whole();
  const { rigs } = stage as { rigs?: LiveGame };
  if (!rigs) throw new Error(`${id}: the comic's cast didn't paint`);
  const frame = rigs.frame.bind(rigs);
  // Only the test's own frames.
  rigs.frame = () => {};
  /** How high its still is held, for one whose pose is itself off the floor. */
  const stillLift = (order: unknown) => {
    const rig = rigs.art.rig(order, 0);
    holdStill(rig, order, 0, 0);
    const lift = rig.lift ?? 0;
    rig.destroy();
    return lift;
  };
  const found: string[] = [];
  let played = 0;
  for (const { id: page, panels } of comic.pages)
    for (const panel of panels) {
      const node = document.createElement("div");
      node.innerHTML = `<div class="sc-shot" style="position:fixed;inset:0;width:690px;height:290px"></div>`;
      document.body.append(node);
      if (stage.play(panel, node, false) && rigs.playing) {
        const { cast, start } = rigs.playing;
        const end = motionEnds(panel);
        const rest = cast.map(({ order }) => stillLift(order));
        const highest = cast.map(() => 0);
        for (let ms = 0; ms <= end + readOn; ms += step) {
          frame(start + ms);
          if (ms > end)
            cast.forEach(({ rig, painted: { figure } }, i) => {
              const over =
                ((rig.lift ?? 0) - rest[i]) / (figure.bottom - figure.top);
              highest[i] = Math.max(highest[i], over);
            });
        }
        cast.forEach(({ order: { who } }, i) => {
          played++;
          if (highest[i] > (isGuest(who) ? drift.villager : drift.champion))
            found.push(
              `${id} ${page}: ${who} is ${Math.round(100 * highest[i])}% of its height off the ground after the page has played`,
            );
        });
        rigs.stop();
      }
      node.remove();
    }
  stage.close();
  return { found, played };
}

const CHAPTERS = [...new Set(COMICS.map(({ id }) => id.split(".")[0]))];
for (const chapter of CHAPTERS)
  test(`${chapter}: everybody's feet are down once a page has played`, async ({
    page,
  }) => {
    test.setTimeout(300_000);
    await openEmptyPage(page);
    const found: string[] = [];
    let played = 0;
    for (const { id } of COMICS.filter((c) => c.id.split(".")[0] === chapter)) {
      const read = await page.evaluate(inTheAir, [
        SRC,
        id,
        DRIFT,
        READ_ON,
        FRAME,
      ] as const);
      found.push(...read.found);
      played += read.played;
    }
    expect(found).toEqual([]);
    expect(played).toBeGreaterThan(0);
  });
