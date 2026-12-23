/**
 * Everything a comic draws, made when it opens: the cast's still pictures
 * and, with motion on, the rig game that plays the panel being read
 * (comic-rig-game.ts), and each ground panel's backdrop pictures,
 * downloaded and decoded (comic-backdrops.ts). The screen (comic-screen.ts) asks it for pictures
 * and tells it which panel plays.
 *
 * Low graphics plays no live rigs: panels hold their stills. Reduce motion
 * (the player's switch) keeps the rigs changing pose but moves no camera,
 * slides no layer and shakes nothing (story.css).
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
import { isGuest } from "./cast";
import { holdsSomething } from "./cast/holds-something";
import { ComicRigGame } from "./comic-rig-game";
import { BACKDROPS, type ComicBackdrop } from "./backdrops";
import {
  fillLayer,
  layerPieces,
  layersOf,
  loadScenery,
  paintedProp,
} from "./comic-backdrops";
import { canvasOf } from "./scenery/picture-canvas";
import {
  armsAtRest,
  cameraOf,
  facingAt,
  finalFacing,
  finalMood,
  asleepAt,
  finalPose,
  opensAt,
} from "./comic-timing";
import { settleTouch } from "./comic-touch";
import { closestIn } from "./painted-size";
import type { Comic, ComicActor, ComicPanel, ComicProp } from "./comic-types";

/** Who "you" is in the panels: your champion, in the skin it wears. */
export interface ComicYou {
  champion: CharacterId;
  skin: SkinLook | null;
}

/** Every pose a comic's panels show, for the player `you`. */
export const ordersOf = (comic: Comic, you: ComicYou) =>
  comic.pages.flatMap((p) =>
    p.panels.flatMap((panel) =>
      panel.actors.map((a) => ({
        ...orderFor(a, you),
        tall: closestIn(panel, a),
      })),
    ),
  );

/** Whether what it has takes the hands its own look holds something in. */
const putsAway = ({ who, has }: ComicActor) =>
  !!has?.fillsHands && who !== "you" && !isGuest(who) && holdsSomething(who);

/** Each actor as a pose order: "you" becomes your champion and skin. */
export function orderFor(a: ComicActor, you: ComicYou): PoseOrder {
  const mine = a.who === "you";
  return {
    who: a.who === "you" ? you.champion : a.who,
    skin: mine ? you.skin : null,
    pose: finalPose(a),
    at: a.at ?? 0.3,
    facing: finalFacing(a),
    turnsFrom: a.turns && [
      facingAt(a, -1),
      ...a.turns.map((turn) => turn.facing),
    ],
    shell: a.shell ?? false,
    emptyHands: a.emptyHands || putsAway(a),
    bareHead: a.bareHead,
    silhouette: a.silhouette,
    noEffects: a.noEffects,
    light: a.light,
    // One of a layer that leans in its panel leans as a picture (comic-panel.ts).
    lean: a.layer && a.leans ? undefined : a.lean,
    changed: !!a.changes,
    tilt: a.tilt,
    mirrored: a.mirrored,
    grips: a.grips,
    has: a.has,
    crest: a.crest?.lean,
    crestBent: a.crest?.bent,
    arms: armsAtRest(a),
    bears: !!a.bears,
    mood: finalMood(a),
    asleep: asleepAt(a, Infinity),
  };
}

export class ComicStage {
  /** The comic, those who touch standing where they meet (comic-touch.ts). */
  readonly comic: Comic;

  private constructor(
    comic: Comic,
    private readonly you: ComicYou,
    private readonly stills: Map<string, PaintedPose>,
    private readonly rigs: ComicRigGame | undefined,
    private readonly scenery: ReadonlyMap<string, HTMLImageElement>,
  ) {
    const settled = (panel: ComicPanel) => ({
      ...panel,
      actors: settleTouch(panel, (a) => this.still(a)),
    });
    this.comic = {
      ...comic,
      pages: comic.pages.map((p) => ({ ...p, panels: p.panels.map(settled) })),
    };
  }

  /** Painted props drawn as canvases for the panels, by picture (prop()). */
  private readonly props = new Map<HTMLImageElement, HTMLCanvasElement>();

  /** Whether the camera moves, layers slide and words ramp in. */
  get moving() {
    return !reducedMotion();
  }

  /** Whether the cast changes pose: without it (Low graphics) it holds its last. */
  get castLive() {
    return this.rigs !== undefined;
  }

  /**
   * Paint the cast (and keep the rig game for motion) and load the
   * backdrops' pictures, together. A cast that fails to paint leaves the
   * words to read without their pictures; a backdrop that fails to load
   * leaves its panel's paper.
   */
  static async open(comic: Comic, you: ComicYou) {
    const scenery = loadScenery(comic);
    const orders = ordersOf(comic, you);
    // Live rigs unless Low graphics. With Reduce motion they still change
    // pose, as the stages' rigs do (comic-timing.ts, actorFrame).
    const motion = !lowGraphics();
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
    return new ComicStage(comic, you, stills, rigs, await scenery);
  }

  /** An actor's still picture, if it painted. */
  still(a: ComicActor) {
    return this.stills.get(poseKey(orderFor(a, this.you)));
  }

  /**
   * A panel prop's painted picture as a canvas, if it has one: a panel
   * copies it where the prop stands (comic-panel.ts placed), as it does the
   * kit's sprite. Drawn from the decoded picture once, when first asked.
   */
  prop(prop: ComicProp): HTMLCanvasElement | undefined {
    const picture = paintedProp(prop, this.scenery);
    if (!picture) return undefined;
    const known = this.props.get(picture);
    if (known) return known;
    const canvas = canvasOf(picture);
    this.props.set(picture, canvas);
    return canvas;
  }

  /**
   * Put each panel's painted backdrop pictures in its layers, once the
   * comic is built (decoded already: nothing is fetched while it plays).
   */
  paintBackdrops(root: HTMLElement) {
    root.querySelectorAll<HTMLElement>(".sc-panel").forEach((panel) => {
      const backdrop = panel.dataset.backdrop as ComicBackdrop | undefined;
      if (!backdrop) return;
      for (const name of layersOf(backdrop))
        fillLayer(
          panel.querySelector<HTMLElement>(`.sc-layer.is-${name}`),
          layerPieces(backdrop, name, this.scenery),
        );
    });
  }

  /** Whether a panel's cast is live: not on Low graphics, nor in a memory. */
  private plays = (panel: ComicPanel) => !!this.rigs && !panel.memory;

  /** How far into `panel` it opens, ms (comic-timing.ts). */
  opensAt = (panel: ComicPanel, carried: boolean) =>
    opensAt(panel, { carried, still: !this.moving || !this.plays(panel) });

  /**
   * Play `panel` (its element `node`): its live rigs over its stills.
   * `still` (Reduce motion): poses change, nothing walks or rises. False
   * if it plays none (Low graphics, a memory): its stills stay.
   */
  play(
    panel: ComicPanel,
    node: HTMLElement,
    how: { still: boolean; from: number },
  ): boolean {
    // (A memory is its stills: nobody in it breathes.)
    if (!this.plays(panel)) return false;
    const shot = node.querySelector<HTMLElement>(".sc-shot");
    if (!shot) return false;
    const shades = panel.actors.map((_, i) =>
      shot.querySelector<HTMLElement>(`.sc-shade[data-actor="${i}"]`),
    );
    // Who stands in the scenery keeps its still (ComicActor.layer).
    const cast = panel.actors.flatMap((actor, i) => {
      if (actor.layer) return [];
      const order = orderFor(actor, this.you);
      const painted = this.stills.get(poseKey(order));
      if (!painted) return [];
      const shade = shades[i] ?? undefined;
      const thrown =
        shade?.querySelector<HTMLElement>(".sc-thrown") ?? undefined;
      return [{ actor, order, painted, shade, thrown }];
    });
    node.classList.remove("is-live");
    const { from, to } = cameraOf(panel);
    this.rigs!.play(
      shot,
      cast,
      how.still ? to.zoom : Math.max(from.zoom, to.zoom),
      () => node.classList.add("is-live"),
      { ...how, lanterns: BACKDROPS[panel.backdrop].light === "lanterns" },
    );
    return true;
  }

  /** Finish the playing panel's motion at once. */
  finish() {
    this.rigs?.finish();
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
    for (const c of this.props.values()) c.width = c.height = 0;
    this.props.clear();
  }
}
