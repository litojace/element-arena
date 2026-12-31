/**
 * A briefing's pictures on the page, drawn with the story comic's own kit
 * (story/comic/): its painted places, the cast from the game's rigs, an
 * Echo's violet and everybody's shadow. Made once for a cast and a screen,
 * while the arena loads, and let go when the fight begins.
 */
import type { Snapshot } from "@arena/shared";
import { groundPicture } from "../results/stage/ground";
import { ComicStage } from "../story/comic/comic-stage";
import { buildPanel } from "../story/comic/comic-panel";
import type { Comic } from "../story/comic/comic-types";
import type { BriefingCast } from "./cast";
import { panelsA, panelsB, widthsB, type BriefingDesign } from "./panels";
import { COURT, placeOf } from "./place";

const settled = () => new Promise((r) => requestAnimationFrame(r));

/** The gap between B's panels, px (briefing.css). */
const GAP = 10;
const shapesB = (widths: number[], w: number, h: number) => {
  const all = widths.reduce((sum, part) => sum + part, 0);
  return widths.map((part) => ((w - GAP) * part) / all / h);
};

export class BriefingScene {
  readonly element = document.createElement("div");
  private stage?: ComicStage;
  private gone = false;

  constructor(
    private readonly s: Snapshot,
    private readonly cast: BriefingCast,
    private readonly design: BriefingDesign,
  ) {
    this.element.className = `story-comic bf-comic is-${design}`;
    this.element.setAttribute("aria-hidden", "true");
    if (design === "b")
      this.element.style.gridTemplateColumns = widthsB(cast)
        .map((part) => `minmax(0, ${part}fr)`)
        .join(" ");
  }

  /** Draws it, once its box is on the page and has a size. */
  async draw() {
    await settled();
    const { clientWidth: w, clientHeight: h } = this.element;
    if (!w || !h || this.gone) return;
    const place = placeOf(this.s);
    const you =
      this.cast.heroes.find((hero) => hero.you) ?? this.cast.heroes[0];
    const panels =
      this.design === "a"
        ? panelsA(this.cast, place, w / h)
        : panelsB(this.cast, place, shapesB(widthsB(this.cast), w, h));
    const comic: Comic = {
      id: "briefing",
      place: { before: "" },
      element: "earth",
      kicker: "story.ch1.kicker",
      title: "story.ch1.kicker",
      pages: [{ id: "briefing", panels }],
    };
    const stage = await ComicStage.open(comic, {
      champion: you.champion,
      skin: you.skin,
    });
    if (this.gone) return stage.close();
    this.stage = stage;
    const shown = stage.comic.pages[0].panels;
    const nodes = shown.map((p, i) =>
      buildPanel(
        p,
        { pose: (a) => stage.still(a), prop: (x) => stage.prop(x) },
        i,
      ),
    );
    this.element.replaceChildren(...nodes);
    stage.paintBackdrops(this.element);
    if (place === COURT) await this.layCourt(nodes);
    await settled();
    this.element.classList.toggle("is-moving", stage.moving);
    for (const node of nodes) node.classList.add("is-shown", "is-playing");
    this.element.classList.add("is-drawn");
    if (nodes.length === 1)
      nodes[0].classList.toggle(
        "is-rigged",
        stage.play(shown[0], nodes[0], { still: !stage.moving, from: 0 }),
      );
  }
  /** The room's own court, under the cast. */
  private async layCourt(nodes: HTMLElement[]) {
    for (const node of nodes) {
      const { canvas, steps } = groundPicture(this.s, {
        width: node.clientWidth,
        height: node.clientHeight,
        density: Math.min(3, devicePixelRatio || 1),
      });
      for (const step of steps) await step();
      canvas.className = "bf-court";
      node.querySelector(".sc-shot")!.prepend(canvas);
    }
  }
  close() {
    this.gone = true;
    this.stage?.close();
    this.element.remove();
  }
}
