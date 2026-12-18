/**
 * Everything a comic draws, made when it opens: the cast's still pictures
 * and, with motion on, the rig game that plays the panel being read
 * (comic-rig-game.ts), and each ground panel's backdrop layers
 * (comic-backdrops.ts). The screen (comic-screen.ts) asks it for pictures
 * and tells it which panel plays.
 *
 * Motion is off with Reduce motion (the player's switch) and on Low
 * graphics: then panels hold their stills and only fade in.
 */
import type { CharacterId } from "@arena/shared";
import { reducedMotion } from "../../reduced-motion";
import { lowGraphics } from "../../graphics-quality";
import type { SkinLook } from "../../creature-design";
import {
  comicZoom,
  poseKey,
  type PaintedPose,
  type PoseOrder,
} from "./comic-actors";
import { ComicRigGame } from "./comic-rig-game";
import { paintGroundLayers, rgbOf } from "./comic-backdrops";
import type { Comic, ComicActor, ComicPanel } from "./comic-types";

/** Who "you" is in the panels: your champion, in the skin it wears. */
export interface ComicYou {
  champion: CharacterId;
  skin: SkinLook | null;
}

/** Most canvas pixels per CSS pixel for a backdrop layer. */
const LAYER_DENSITY = 2;

/** Each actor as a pose order: "you" becomes your champion and skin. */
export function orderFor(a: ComicActor, you: ComicYou): PoseOrder {
  const mine = a.who === "you";
  return {
    champion: mine ? you.champion : (a.who as CharacterId),
    skin: mine ? you.skin : null,
    pose: a.pose,
    at: a.at ?? 0.3,
    facing: a.facing ?? "down",
    shell: a.shell ?? false,
  };
}

export class ComicStage {
  private constructor(
    private readonly you: ComicYou,
    private readonly stills: Map<string, PaintedPose>,
    private readonly rigs: ComicRigGame | undefined,
  ) {}

  /** Whether panels play (rigs move, the camera drifts, words pop in). */
  get moving() {
    return !!this.rigs;
  }

  /**
   * Paint the cast (and keep the rig game for motion). A cast that fails
   * to paint leaves the words to read without their pictures.
   */
  static async open(comic: Comic, you: ComicYou) {
    const orders = comic.pages.flatMap((p) =>
      p.panels.flatMap((panel) => panel.actors.map((a) => orderFor(a, you))),
    );
    const motion = !reducedMotion() && !lowGraphics();
    let rigs: ComicRigGame | undefined;
    let stills = new Map<string, PaintedPose>();
    try {
      rigs = await ComicRigGame.boot(orders, comicZoom());
      stills = rigs.paintStills();
      if (!motion) {
        rigs.destroy();
        rigs = undefined;
      }
    } catch (error) {
      rigs?.destroy();
      rigs = undefined;
      console.error(
        `comic ${comic.id}: the cast didn't paint (${you.champion}, ${you.skin?.skin ?? "own look"}): ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    return new ComicStage(you, stills, rigs);
  }

  /** An actor's still picture, if it painted. */
  still(a: ComicActor) {
    return this.stills.get(poseKey(orderFor(a, this.you)))?.canvas;
  }

  /**
   * Paint each ground panel's far and near layers at its size, once (the
   * comic laid out, every page measured: story.css keeps hidden pages in
   * place).
   */
  paintBackdrops(root: HTMLElement) {
    const style = getComputedStyle(root);
    const colours = {
      el: rgbOf(style.getPropertyValue("--el").trim() || "#c8955a"),
      paper: rgbOf(style.getPropertyValue("--paper").trim() || "#f4ead5"),
      ink: rgbOf(style.getPropertyValue("--ink").trim() || "#0d0d0f"),
    };
    const density = Math.min(LAYER_DENSITY, window.devicePixelRatio || 1);
    root
      .querySelectorAll<HTMLElement>(".sc-panel.is-ground")
      .forEach((panel, i) => {
        const w = panel.clientWidth * density,
          h = panel.clientHeight * density;
        if (!w || !h) return;
        const clear = (panel.dataset.clear ?? "")
          .split(",")
          .filter(Boolean)
          .map(Number);
        const layers = paintGroundLayers(w, h, colours, i + 1, clear);
        for (const [name, canvas] of Object.entries(layers)) {
          const slot = panel.querySelector(`.sc-layer.is-${name}`);
          canvas.setAttribute("aria-hidden", "true");
          slot?.replaceChildren(canvas);
        }
      });
  }

  /** Play `panel` (its element `node`): its live rigs over its stills. */
  play(panel: ComicPanel, node: HTMLElement) {
    if (!this.rigs) return;
    const shot = node.querySelector<HTMLElement>(".sc-shot");
    if (!shot) return;
    const cast = panel.actors.flatMap((actor) => {
      const order = orderFor(actor, this.you);
      const painted = this.stills.get(poseKey(order));
      return painted ? [{ actor, order, painted }] : [];
    });
    node.classList.remove("is-live");
    this.rigs.play(shot, cast, () => node.classList.add("is-live"));
  }

  /** No panel plays (its stills show again). */
  stop() {
    this.rigs?.stop();
  }

  /** Let the pictures and the rig game go. */
  close() {
    this.rigs?.destroy();
    for (const p of this.stills.values()) p.canvas.width = p.canvas.height = 0;
    this.stills.clear();
  }
}
