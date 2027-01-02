/**
 * The comic's speech bubbles, each shaped round its words and placed in its
 * panel (owner, 22 Dec: "chuyên nghiệp và gọn đẹp như manga ... đừng thô
 * quá"). How it comes about, in bubbles/:
 *
 * - names.ts: which bubbles show their speaker's name;
 * - panel-bubbles.ts: the markup, built with the panel;
 * - panel-map.ts, figure-body.ts: what the panel shows, so nothing that
 *   matters is covered, and which of it is a figure;
 * - line-breaks.ts, body-fit.ts: the words' lines and the oval round them;
 * - placement.ts, place-costs.ts, nudge.ts, in-slices.ts: where each goes;
 * - tail.ts: how its tail reaches who speaks;
 * - voices.ts, outline.ts, draw-bubbles.ts: the drawing.
 *
 * A page's bubbles are placed once, before it shows, for its size and its
 * language; the pages after it are placed one panel at a time while the
 * reader reads, in slices short enough to leave the page its frames
 * (in-slices.ts).
 */
import { locale, t } from "../../i18n";
import type { Comic, ComicBubble, ComicPanel } from "./comic-types";
import { atRest } from "./bubbles/at-rest";
import { drawBubbles } from "./bubbles/draw-bubbles";
import { finish, sliceOf, type Sliced } from "./bubbles/in-slices";
import { piecesOf } from "./bubbles/line-breaks";
import { firstLines } from "./bubbles/names";
import { voiceOf } from "./bubbles/panel-bubbles";
import { mapPanel, speakerIn, type PanelMap } from "./bubbles/panel-map";
import { placing } from "./bubbles/placement";
import type { Speech } from "./bubbles/speech";
import type { TailGoal } from "./bubbles/tail";

/** The letters' size every length in bubbles/ is given at, px. */
const LETTERS = 12;

/** A panel on the page and what is said in it. */
interface SpokenPanel {
  node: HTMLElement;
  layer: HTMLElement;
  said: readonly ComicBubble[];
  /** The size and fonts it was last placed for. */
  placedFor?: string;
}

/** A panel's bubbles on their way: what is left to do, the size it is for,
 *  and the ms it has taken. */
interface Placing {
  panel: SpokenPanel;
  page: number;
  size: string;
  work: Sliced<void>;
  spent: number;
  /** The panel's pictures were only lent to be looked at. */
  giveBack: () => void;
}

const pen = () => document.createElement("canvas").getContext("2d")!;

/** Who a bubble's tails go to, in its panel. */
function goalsOf(b: ComicBubble, map: PanelMap): TailGoal[] {
  const people = [
    { who: b.who, actor: b.from },
    ...(b.with ? [{ who: b.with, actor: undefined }] : []),
  ];
  return people.map(({ who, actor }) => {
    const figure = b.offstage ? undefined : speakerIn(map.figures, who, actor);
    if (figure) return { figure };
    const left = (b.left + 100 - b.right) / 2 < 50;
    return { edge: b.offstage ?? (left ? "left" : "right") };
  });
}

/** Whether two bubbles in a row are one speaker's, and so joined. */
const carriesOn = (before: ComicBubble | undefined, b: ComicBubble) =>
  before?.who === b.who && before.from === b.from && before.with === b.with;

/** What is said in a panel, measured in its own letters. */
function speechesOf(
  { layer, said }: SpokenPanel,
  map: PanelMap,
  firsts: ReadonlySet<ComicBubble>,
): Speech[] {
  const nodes = layer.querySelectorAll<HTMLElement>(".sc-bubble");
  return said.map((b, i) => {
    const words = nodes[i].querySelector<HTMLElement>(".sc-words")!;
    const style = getComputedStyle(words);
    const size = parseFloat(style.fontSize);
    const letters = pen();
    letters.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const goals = goalsOf(b, map),
      follows = carriesOn(said[i - 1], b);
    return {
      line: b.line,
      voice: voiceOf(b),
      at: b.at ?? 0,
      pieces: piecesOf(t(b.line), locale()),
      measure: (line) => letters.measureText(line).width,
      lineHeight: parseFloat(style.lineHeight),
      unit: size / LETTERS,
      wish: {
        left: (b.left / 100) * map.width,
        right: (1 - b.right / 100) * map.width,
        top: (b.top / 100) * map.height,
      },
      follows,
      goals,
      name: nodes[i].querySelector<HTMLElement>(".sc-who")!.offsetWidth,
      // Nobody to point at: the name says it, once for those joined.
      named:
        firsts.has(b) || (!follows && goals.some((goal) => "edge" in goal)),
    };
  });
}

/** Place and draw one panel's bubbles. */
function* fillPanel(
  panel: SpokenPanel,
  firsts: ReadonlySet<ComicBubble>,
): Sliced<void> {
  const map = atRest(panel.node, () => mapPanel(panel.node));
  const speeches = speechesOf(panel, map, firsts);
  yield;
  let { bubbles, unsure } = yield* placing(speeches, map);
  // Where a tail alone doesn't say who speaks, their name shows again.
  if (unsure.some((doubt, i) => doubt && !speeches[i].named))
    ({ bubbles } = yield* placing(
      speeches.map((s, i) => ({ ...s, named: s.named || unsure[i] })),
      map,
    ));
  drawBubbles(panel.layer, panel.said, bubbles);
}

export class ComicBubbles {
  /** By page; nothing yet on those not built. */
  private readonly pages: SpokenPanel[][];
  private readonly firsts: ReadonlySet<ComicBubble>;
  /** Goes up when the fonts come in: every width has changed. */
  private fonts = 0;
  private current = 0;
  private next: ReturnType<typeof setTimeout> | undefined;
  private placing: Placing | undefined;

  /** `nodes`: a place for each of the comic's pages, in its order; `lend`:
   *  ComicStage's (a bubble keeps off what a panel's pictures show). */
  constructor(
    private readonly comic: Comic,
    private readonly nodes: readonly HTMLElement[],
    private readonly lend: (panel: HTMLElement) => () => void,
  ) {
    this.firsts = firstLines(comic);
    this.pages = comic.pages.map((_, i) => this.spokenOn(i));
  }

  /** The panels of page `i` in which something is said, those built. */
  private spokenOn(i: number): SpokenPanel[] {
    const nodes = this.nodes[i].querySelectorAll<HTMLElement>(".sc-panel");
    return this.comic.pages[i].panels.flatMap(
      ({ bubbles: said }: ComicPanel, p) => {
        const node = nodes[p];
        const layer = node?.querySelector<HTMLElement>(".sc-bubbles");
        return layer && said ? [{ node, layer, said }] : [];
      },
    );
  }

  /** A page has been built: its bubbles are placed in their turn. */
  built(page: number) {
    this.pages[page] = this.spokenOn(page);
    if (!this.placing) this.fillNext();
  }

  /** Have a page's bubbles in place now, and the others' soon after. */
  ready(page: number) {
    this.current = page;
    for (const panel of this.pages[page]) this.fill(panel, page);
    this.fillNext();
  }

  /** The panels' size or the fonts have changed: place them all again. */
  refit({ fonts = false }: { fonts?: boolean } = {}) {
    if (fonts) this.fonts++;
    this.ready(this.current);
  }

  close() {
    clearTimeout(this.next);
  }

  /** Place the next panel that needs it, reading on from the current page. */
  private fillNext() {
    clearTimeout(this.next);
    const count = this.pages.length;
    for (let i = 1; i < count; i++) {
      const page = (this.current + i) % count;
      const panel = this.pages[page].find((p) => this.stale(p));
      if (!panel) continue;
      this.next = setTimeout(() => {
        this.goOn(this.begin(panel, page), "a slice");
        this.fillNext();
      });
      return;
    }
  }

  private sizeOf = ({ node }: SpokenPanel) =>
    `${node.clientWidth}x${node.clientHeight} ${this.fonts}`;
  private stale = (panel: SpokenPanel) =>
    panel.node.clientWidth > 0 && panel.placedFor !== this.sizeOf(panel);

  private fill(panel: SpokenPanel, page: number) {
    if (this.stale(panel)) this.goOn(this.begin(panel, page), "to its end");
  }

  /** The panel's placing: the one under way, if it is still for its size. */
  private begin(panel: SpokenPanel, page: number): Placing {
    const size = this.sizeOf(panel);
    if (this.placing?.panel !== panel || this.placing.size !== size) {
      this.placing?.giveBack();
      this.placing = {
        giveBack: this.lend(panel.node),
        panel,
        page,
        size,
        work: fillPanel(panel, this.firsts),
        spent: 0,
      };
    }
    return this.placing;
  }

  /** Go on with a panel's placing. */
  private goOn(placing: Placing, how: "to its end" | "a slice") {
    const { panel, page, size, work } = placing;
    const start = performance.now();
    let done = true;
    try {
      if (how === "a slice") done = sliceOf(work);
      else finish(work);
    } catch (error) {
      // (The words stay to be read, in the middle of the panel.)
      console.error(
        `comic ${this.comic.id}, page ${this.comic.pages[page].id}, panel ${panel.node.dataset.panel} at ${size}: its bubbles weren't placed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    const duration = performance.now() - start;
    placing.spent += duration;
    // (Both are read by the test that holds them: story-comic-bubbles.spec.ts.)
    if (how === "a slice")
      performance.measure("comic bubbles slice", { start });
    if (!done) return;
    performance.measure("comic bubbles", { start, duration: placing.spent });
    panel.placedFor = size;
    placing.giveBack();
    this.placing = undefined;
  }
}
