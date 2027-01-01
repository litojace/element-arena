/**
 * A briefing's picture on the page, drawn with the story comic's own kit
 * (story/comic/): its painted places, the cast from the game's rigs, an
 * Echo's violet and everybody's shadow. The place comes first and is painted
 * once; the cast fades in over it. Made beside the arena's own loading, which
 * never waits for it, and let go when the fight begins.
 */
import type { Snapshot } from "@arena/shared";
import { groundName } from "../results/screen/stage-plan";
import { groundPicture, groundSize } from "../results/stage/ground";
import { lendGround, takeGroundBack } from "../results/stage/lent-ground";
import {
  fillLayer,
  layerPieces,
  layersOf,
  loadScenery,
} from "../story/comic/comic-backdrops";
import { buildPanel } from "../story/comic/comic-panel";
import { ComicStage } from "../story/comic/comic-stage";
import type { Comic, ComicPanel } from "../story/comic/comic-types";
import { Pace } from "../story/comic/pace";
import type { BriefingCast } from "./cast";
import { placeLight } from "./place-light";
import { briefingPanel, type Covered } from "./panels";
import { COURT, placeOf } from "./place";

const nextFrame = () => new Promise((r) => requestAnimationFrame(r));
/** A frame with what was just put in drawn unseen: it then fades in from there
 *  (the first callback comes before that frame is drawn). */
const unseen = async () => {
  await nextFrame();
  await nextFrame();
};

export class BriefingScene {
  readonly element = document.createElement("div");
  private stage?: ComicStage;
  private court?: HTMLCanvasElement;
  private readonly pace = Pace.hurried();
  private gone = false;
  /** The cast on the page, once it is drawn. */
  private standing?: HTMLElement;
  private awake = false;
  private arenaReady!: () => void;
  private readonly arena = new Promise<void>((go) => (this.arenaReady = go));

  constructor(
    private readonly s: Snapshot,
    private readonly cast: BriefingCast,
  ) {
    this.element.className = "story-comic bf-comic";
    this.element.setAttribute("aria-hidden", "true");
    const light = placeLight(s);
    if (light) this.element.style.background = light;
  }

  /** Draws it, once its box is on the page and has a size. */
  async draw() {
    try {
      await nextFrame();
      const { clientWidth: w, clientHeight: h } = this.element;
      if (!w || !h || this.gone) return;
      const panel = briefingPanel(
        this.cast,
        placeOf(this.s),
        w / h,
        this.covered(),
      );
      await this.showPlace(panel);
      // (Drawn beside the arena's loading, the cast would hold up the button.)
      await this.arena;
      if (!this.gone) await this.showCast(panel);
    } catch (error) {
      if (!this.gone)
        console.error(
          `briefing of ${this.s.story?.stageId ?? this.s.raid?.boss}: its picture didn't draw: ${error instanceof Error ? error.message : String(error)}`,
        );
    }
  }

  /** What the page's words and buttons cover, as they are laid out now. */
  private covered(): Covered {
    const page = this.element.closest(".bf")!;
    const scene = this.element.getBoundingClientRect();
    const goals = page.querySelector(".bf-goal")!.getBoundingClientRect();
    const buttons = page.querySelector(".bf-foot")!.getBoundingClientRect();
    const up = (y: number) => (100 * (scene.bottom - y)) / scene.height;
    return {
      from: (100 * (goals.left - scene.left)) / scene.width,
      goals: up(goals.bottom),
      buttons: up(buttons.top),
    };
  }

  /** The place with nobody in it. */
  private async showPlace(panel: ComicPanel) {
    const pictures = await loadScenery(
      { pages: [{ id: "place", panels: [panel] }] },
      this.pace,
    );
    if (this.gone) return;
    const node = buildPanel(
      { ...panel, actors: [] },
      { pose: () => undefined, prop: () => undefined },
      0,
    );
    // (Not its near layer: nothing stands in front of the fighters.)
    for (const name of layersOf(panel.backdrop))
      if (name !== "near")
        fillLayer(
          node.querySelector<HTMLElement>(`.sc-layer.is-${name}`),
          layerPieces(panel.backdrop, name, pictures),
        );
    node.classList.add("is-shown", "bf-place");
    if (placeOf(this.s) === COURT) await this.layCourt(node);
    if (this.gone) return;
    this.element.replaceChildren(node);
    await unseen();
    this.element.classList.add("is-placed");
  }

  /** The room's own court, as the results stand on it. */
  private async layCourt(node: HTMLElement) {
    const size = groundSize();
    const { canvas, steps } = groundPicture(this.s, size);
    const paint = async () => {
      for (const step of steps) await step();
    };
    const painting = paint();
    this.court = canvas;
    lendGround(
      { name: groundName(this.s), size },
      canvas,
      painting.then(
        () => true,
        () => false,
      ),
    );
    await painting;
    canvas.className = "bf-court";
    node.querySelector(".sc-shot")!.prepend(canvas);
  }

  /** Everybody, over the place. */
  private async showCast(panel: ComicPanel) {
    const you =
      this.cast.heroes.find((hero) => hero.you) ?? this.cast.heroes[0];
    const comic: Comic = {
      id: "briefing",
      place: { before: "" },
      element: "earth",
      kicker: "story.ch1.kicker",
      title: "story.ch1.kicker",
      pages: [{ id: "cast", panels: [panel] }],
    };
    const stage = await ComicStage.open(
      comic,
      { champion: you.champion, skin: you.skin },
      this.pace,
    );
    if (this.gone) return stage.close();
    this.stage = stage;
    const [node] = stage.panelNodes(0);
    // (The place is under them already.)
    node
      .querySelectorAll(".sc-layer")
      .forEach((layer) => layer.replaceChildren());
    node.classList.add("bf-cast");
    this.element.append(node);
    await unseen();
    node.classList.add("is-shown", "is-playing");
    this.element.classList.add("is-drawn");
    this.standing = node;
    if (this.awake) this.breathe();
  }

  /**
   * The arena is ready, and the cast may breathe. Until then it stands still
   * on its pictures: drawn live, a row of Echoes takes longer each frame than
   * the arena's own loading has to spare.
   */
  wake() {
    if (this.awake) return;
    this.awake = true;
    this.arenaReady();
    this.breathe();
  }
  private breathe() {
    const { stage, standing } = this;
    if (!stage || !standing) return;
    this.element.classList.toggle("is-moving", stage.moving);
    standing.classList.toggle(
      "is-rigged",
      stage.play(stage.comic.pages[0].panels[0], standing, {
        still: !stage.moving,
        from: 0,
      }),
    );
  }

  close() {
    this.gone = true;
    this.arenaReady();
    this.pace.drop();
    this.stage?.close();
    if (this.court) takeGroundBack(this.court);
    this.element.remove();
  }
}
