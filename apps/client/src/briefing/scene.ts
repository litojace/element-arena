/**
 * A briefing's pictures on the page, drawn with the story comic's own kit
 * (story/comic/): its painted places, the cast from the game's rigs, an
 * Echo's violet and everybody's shadow. Made once for a cast and a screen,
 * while the arena loads, and let go when the fight begins.
 */
import type { Snapshot } from "@arena/shared";
import { groundPicture } from "../results/stage/ground";
import { ComicStage } from "../story/comic/comic-stage";
import {
  fillLayer,
  layerPieces,
  layersOf,
  loadScenery,
} from "../story/comic/comic-backdrops";
import { Pace } from "../story/comic/pace";
import { buildPanel } from "../story/comic/comic-panel";
import type { Comic } from "../story/comic/comic-types";
import type { BriefingCast } from "./cast";
import { panelsA, panelsB, widthsB, type BriefingDesign } from "./panels";
import { COURT, placeOf } from "./place";

const nextFrame = () => new Promise((r) => requestAnimationFrame(r));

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

  /** Whether nothing more is coming: drawn, or it couldn't be. */
  settled = false;

  /** Draws it, once its box is on the page and has a size: the place at
   *  once, then the cast in it. */
  async draw() {
    try {
      await nextFrame();
      const comic = this.compose();
      if (!comic) return;
      await this.showPlace(comic);
      await this.showCast(comic);
    } catch (error) {
      console.error(
        `briefing of ${this.s.story?.stageId ?? this.s.raid?.boss}: its pictures didn't draw: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      this.settled = true;
    }
  }

  /** The page's panels for its box; none while it has no size. */
  private compose(): Comic | undefined {
    const { clientWidth: w, clientHeight: h } = this.element;
    if (!w || !h || this.gone) return undefined;
    const place = placeOf(this.s);
    const panels =
      this.design === "a"
        ? panelsA(this.cast, place, w / h)
        : panelsB(this.cast, place, shapesB(widthsB(this.cast), w, h));
    return {
      id: "briefing",
      place: { before: "" },
      element: "earth",
      kicker: "story.ch1.kicker",
      title: "story.ch1.kicker",
      pages: [{ id: "briefing", panels }],
    };
  }

  /** The empty place, still, for as long as the cast is being painted. */
  private async showPlace(comic: Comic) {
    const scenery = await loadScenery(comic, Pace.hurried());
    if (this.gone) return;
    const nodes = comic.pages[0].panels.map((panel, i) => {
      const node = buildPanel(
        { ...panel, actors: [], camera: undefined },
        { pose: () => undefined, prop: () => undefined },
        i,
      );
      for (const name of layersOf(panel.backdrop))
        fillLayer(
          node.querySelector<HTMLElement>(`.sc-layer.is-${name}`),
          layerPieces(panel.backdrop, name, scenery),
        );
      node.classList.add("is-shown");
      return node;
    });
    this.element.replaceChildren(...nodes);
    await this.layCourt(nodes);
    this.element.classList.add("is-placed");
  }

  /** Everybody, fading in where they stand. */
  private async showCast(comic: Comic) {
    const you =
      this.cast.heroes.find((hero) => hero.you) ?? this.cast.heroes[0];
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
    const empty = Array.from(this.element.children) as HTMLElement[];
    nodes.forEach((node, i) => {
      node.style.gridArea = `1 / ${i + 1}`;
      empty[i].style.gridArea = `1 / ${i + 1}`;
      node.classList.add("bf-cast");
    });
    this.element.append(...nodes);
    stage.paintBackdrops(this.element);
    await this.layCourt(nodes);
    if (this.gone) return;
    await nextFrame();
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
    if (placeOf(this.s) !== COURT) return;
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
