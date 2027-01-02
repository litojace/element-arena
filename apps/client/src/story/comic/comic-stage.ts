/**
 * Everything a comic draws, page by page: the cast's still pictures and,
 * with motion on, the rig game that plays the panel being read
 * (comic-rig-game.ts), and each ground panel's backdrop pictures,
 * downloaded and decoded (comic-backdrops.ts). It opens with its first page
 * made, and makes the others in the order they are read, behind it
 * (pages-in-turn.ts). The screen (comic-screen.ts) asks it for pictures and
 * tells it which panel plays.
 *
 * Low graphics plays no live rigs: panels hold their stills. Reduce motion
 * (the player's switch) keeps the rigs changing pose but moves no camera,
 * slides no layer and shakes nothing (story.css).
 */
import type { CharacterId } from "@arena/shared";
import { reducedMotion } from "../../reduced-motion";
import { lowGraphics } from "../../graphics-quality";
import type { SkinLook } from "../../creature-design";
import { PoseUnpainted } from "./still-painter";
import {
  inItsStone,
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
} from "./comic-backdrops";
import { onlyUpTo, PicturesToPlace } from "./pictures-to-place";
import { canvasOf } from "./scenery/picture-canvas";
import {
  loadWater,
  type WaterName,
  type WaterSheet,
} from "./water/water-sheets";
import { buildPanel } from "./comic-panel";
import {
  armsAtRest,
  cameraOf,
  facingAt,
  finalFacing,
  asleepAt,
  drawnGazeAt,
  finalMood,
  finalPose,
  motionEnds,
  toldFaces,
  opensAt,
} from "./comic-timing";
import { actsAtRest, actsCalm } from "./acting/acts";
import { settleTouch, striking } from "./comic-touch";
import { closestIn } from "./painted-size";
import { ComicDropped, Pace } from "./pace";
import { COMIC_SHARPNESS, comicZoom, type Sharpness } from "./sharpness";
import { PagesInTurn } from "./pages-in-turn";
import type {
  Comic,
  ComicActor,
  ComicPage,
  ComicPanel,
  ComicProp,
} from "./comic-types";

/** How long a page is read before the pictures round it are seen to, ms:
 *  longer than somebody takes who turns page after page. */
const READ_A_MOMENT_MS = 500;

/** Who "you" is in the panels: your champion, in the skin it wears. */
export interface ComicYou {
  champion: CharacterId;
  skin: SkinLook | null;
}

/** All a panel needs its cast painted as: each as it ends, who wakes there in
 *  its stone, and who strikes as it does. */
const posesOf = (panel: ComicPanel) => [
  ...panel.actors,
  ...panel.actors.flatMap((a) => inItsStone(a) ?? []),
  ...[striking(panel) ?? []].flat(),
];

/** Whether a panel is its stills: nobody in a memory or a photo breathes. */
const isStill = ({ memory, photo }: ComicPanel) => !!memory || !!photo;

/** Every pose some pages' panels show, for the player `you`. */
export const ordersOf = ({ pages }: Pick<Comic, "pages">, you: ComicYou) =>
  pages.flatMap((p) =>
    p.panels.flatMap((panel) =>
      posesOf(panel).map((a) => ({
        ...orderFor(a, you),
        tall: closestIn(panel, a),
        plays: !a.layer && !isStill(panel),
      })),
    ),
  );

/** Every picture a panel's props are put there as, each as often as it is. */
const propsOf = ({ props = [] }: ComicPanel) =>
  props.flatMap(({ picture, struck, runs }) =>
    [picture, struck?.picture, runs?.picture].flatMap((name) => name ?? []),
  );

const why = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

/** A cast that didn't paint, in the log. */
function castFailed(
  comic: Comic,
  you: ComicYou,
  error: unknown,
  page?: ComicPage,
) {
  console.error(
    `comic ${comic.id}${page ? `, page ${page.id}` : ""}: the cast didn't paint (${you.champion}, ${you.skin?.skin ?? "own look"}): ${why(error)}`,
  );
}

/** Whether what it has takes the hands its own look holds something in. */
const putsAway = ({ who, has }: ComicActor) =>
  !!has?.fillsHands && who !== "you" && !isGuest(who) && holdsSomething(who);

/** Each actor as a pose order: "you" becomes your champion and skin. */
export function orderFor(a: ComicActor, you: ComicYou): PoseOrder {
  const mine = a.who === "you";
  return {
    who: a.who === "you" ? you.champion : a.who,
    skin: mine ? you.skin : a.wears ? { skin: a.wears } : null,
    pose: finalPose(a),
    at: a.at ?? 0.3,
    facing: finalFacing(a),
    turnsFrom: a.turns && [
      facingAt(a, -1),
      ...a.turns.map((turn) => turn.facing),
    ],
    shell: a.shell ?? false,
    stone: a.stone,
    emptyHands: a.emptyHands || putsAway(a),
    armsLow: a.armsLow,
    tailHeld: a.tailHeld,
    bareHead: a.bareHead,
    silhouette: a.silhouette,
    singed: a.singed,
    light: a.light,
    // One of a layer that leans in its panel leans as a picture (comic-panel.ts).
    lean: a.layer && a.leans ? undefined : a.lean,
    // (A picture that is turned over leans the other way.)
    headLean: a.mirrored && a.headLean ? -a.headLean : a.headLean,
    meditates: a.meditates,
    changed: !!a.changes,
    tilt: a.tilt,
    mirrored: a.mirrored,
    edged: a.edged,
    tied: a.tied,
    has: a.has,
    crest: a.crest?.lean,
    crestBent: a.crest?.bent,
    nod: a.nod,
    arms: armsAtRest(a),
    acts: actsAtRest(a.acts),
    bears: !!a.bears,
    glasses: a.glasses,
    stars: a.stars,
    mood: finalMood(a),
    gaze: drawnGazeAt(a, Infinity),
    faces: toldFaces(a),
    asleep: asleepAt(a, Infinity),
    onFloor: isGuest(a.who) && !a.noShadow && !a.floats && !a.silhouette,
  };
}

export class ComicStage {
  /** The comic; on the pages made so far, those who touch stand where they
   *  meet (comic-touch.ts). */
  readonly comic: Comic;
  private readonly pages: PagesInTurn;
  private readonly stills = new Map<string, PaintedPose>();
  private readonly scenery = new Map<string, HTMLImageElement>();
  /** Painted props drawn as canvases for the panels, by picture (prop()). */
  private readonly props = new Map<string, HTMLCanvasElement>();
  /** Which of those stills and props a panel still wants. */
  private readonly toPlace = new PicturesToPlace();
  /** The sheets of moving water, one of each for the whole comic. */
  private readonly water = new Map<WaterName, WaterSheet>();
  /** The panels whose cast didn't paint or couldn't be put in: they have
   *  their words, and nobody. */
  private readonly castless = new Set<ComicPanel>();

  private constructor(
    script: Comic,
    private readonly you: ComicYou,
    private rigs: ComicRigGame | undefined,
    private readonly pace: Pace,
    castActs: boolean,
  ) {
    this.live = castActs || !lowGraphics();
    const pages = [...script.pages];
    for (const key of pages.flatMap((page) => this.picturesOf(page)))
      this.toPlace.want(key);
    this.comic = { ...script, pages };
    const make = async (page: number) => {
      pages[page] = await this.make(pages[page]);
      // (Low graphics: the stills are all it needed the rigs for.)
      if (!this.live && page === pages.length - 1) this.letRigsGo();
    };
    this.pages = new PagesInTurn(pages.length, make, pace, (page, error) =>
      this.trouble(pages[page], error),
    );
  }

  private letRigsGo() {
    this.rigs?.destroy();
    this.rigs = undefined;
  }

  /** Whether the camera moves, layers slide and words ramp in. */
  get moving() {
    return !reducedMotion();
  }

  /**
   * Whether the cast is live. Unless on Low graphics: with Reduce motion it
   * still changes pose, as the stages' rigs do (comic-timing.ts, actorFrame).
   */
  private readonly live: boolean;

  /** Whether the cast changes pose: without it (Low graphics) it holds its last. */
  get castLive() {
    return this.live && this.rigs !== undefined;
  }

  /** The panels played from now on are drawn this sharp. */
  drawNextAt(sharpness: Sharpness) {
    this.rigs?.drawNextAt(sharpness);
  }

  /**
   * Boot the rig game and make the first page; the others follow in their
   * turn. `pace`: at once, or behind what plays; one dropped before the
   * first page is made throws ComicDropped, all it had made let go.
   * `castActs`: the cast is live on Low graphics too (the premiere's film).
   * `sharpness`: how sharp the cast is drawn.
   */
  static async open(
    comic: Comic,
    you: ComicYou,
    pace = Pace.hurried(),
    { castActs = false, sharpness = COMIC_SHARPNESS } = {},
  ) {
    let rigs: ComicRigGame | undefined;
    try {
      rigs = await ComicRigGame.boot(
        ordersOf(comic, you),
        comicZoom(sharpness),
        pace,
        sharpness,
      );
    } catch (error) {
      if (error instanceof ComicDropped) throw error;
      castFailed(comic, you, error);
    }
    const stage = new ComicStage(comic, you, rigs, pace, castActs);
    try {
      await stage.pages.start();
    } catch (error) {
      stage.close();
      throw error;
    }
    return stage;
  }

  /**
   * Paint a page's cast and load its backdrops' pictures, together; what
   * comes back is the page as it is shown. A cast that fails to paint leaves
   * the page its words without their pictures; a backdrop that fails to load
   * leaves its panel's paper.
   */
  private async make(page: ComicPage): Promise<ComicPage> {
    const [scenery, painted] = await Promise.all([
      loadScenery({ pages: [page] }, this.pace),
      this.paintCast(page),
      loadWater(page, this.water, this.pace.fetch),
    ]);
    // (One dropped meanwhile leaves its pictures out, and says nothing.)
    await this.pace.pause();
    for (const [name, picture] of scenery) this.scenery.set(name, picture);
    const panels = page.panels.map((panel) => this.settled(panel, page));
    if (!painted) for (const panel of panels) this.castless.add(panel);
    return { ...page, panels };
  }

  /** Something on a page went wrong, in the log. */
  private trouble(page: ComicPage, error: unknown) {
    console.error(`comic ${this.comic.id}, page ${page.id}: ${why(error)}`);
  }

  /** A panel with those who touch in it standing where they meet. */
  private settled(panel: ComicPanel, page: ComicPage): ComicPanel {
    try {
      const actors = settleTouch(panel, (a) => this.still(a));
      return { ...panel, actors };
    } catch (error) {
      this.trouble(page, error);
      return { ...panel };
    }
  }

  /**
   * The stills of a page's cast. One pose that doesn't come out costs the
   * page its whole cast, so they are painted once more, and the log says
   * which pose it was. False if they didn't paint.
   */
  private async paintCast(page: ComicPage) {
    const { rigs, stills, you, pace, comic } = this;
    if (!rigs) return false;
    const orders = ordersOf({ pages: [page] }, you);
    const paint = async () => {
      const painted = await rigs.paintStills(pace, orders, stills);
      for (const [key, still] of painted) stills.set(key, still);
    };
    try {
      await paint().catch((error: unknown) => {
        if (!(error instanceof PoseUnpainted)) throw error;
        console.warn(
          `comic ${comic.id}: page ${page.id} didn't paint, trying once more: ${error.message}`,
        );
        return paint();
      });
      return true;
    } catch (error) {
      if (error instanceof ComicDropped) throw error;
      castFailed(comic, you, error, page);
      return false;
    }
  }

  /** Whether page `i` can be shown: none of its figures is still to come. */
  ready = (i: number) => this.pages.ready(i);
  /** Resolves once page `i` can be shown; it and those before it are made at
   *  all speed meanwhile, unless `signal` calls the wait off. */
  until = (i: number, signal?: AbortSignal) => this.pages.until(i, signal);
  /** Resolves once every page is made. */
  whole = () => this.pages.until(this.comic.pages.length - 1);
  /** `tell` of each page that is made from now on. */
  onPage = (tell: (i: number) => void) => this.pages.onReady(tell);

  /** Make no more pages: the comic is being left. */
  enough = () => this.pace.drop();

  /**
   * Page `i`'s panels, built, each figure and thing in its place; the page
   * must be ready. A panel that can't have them has its words: a phone
   * short of memory gives no canvas.
   */
  panelNodes(i: number): HTMLElement[] {
    const page = this.comic.pages[i];
    if (!this.ready(i))
      throw new Error(
        `comic ${this.comic.id}, page ${page.id}: built before it was painted`,
      );
    // (Met as they strike when the page was made, and never shown so.)
    for (const a of page.panels.flatMap((panel) => striking(panel) ?? []))
      this.toPlace.lookedAt(this.keyOf(a));
    const nodes = page.panels.map((panel, p) => {
      const built = () =>
        buildPanel(
          panel,
          {
            pose: (a) => this.still(a, panel),
            figure: (a, { canvas }, finish) =>
              this.toPlace.take(this.keyOf(a), canvas, i, finish),
            prop: (thing) => this.prop(thing, panel, i),
            water: (water) => this.water.get(water),
          },
          p,
        );
      try {
        return built();
      } catch (error) {
        this.castless.add(panel);
        this.trouble(page, error);
        return built();
      }
    });
    this.toPlace.emptyFar();
    return nodes;
  }

  /**
   * Page `i` is the one being read: its pictures are there, and soon those of
   * the pages beside it; the others' copies have no pixels meanwhile. (Till
   * this is first told, all have theirs: a film's.)
   */
  reading(i: number) {
    this.toPlace.reading(i);
    this.toPlace
      .settle(
        () => new Promise((go) => setTimeout(go, READ_A_MOMENT_MS)),
        () => this.pace.pause(),
      )
      .catch((error: unknown) => {
        if (!(error instanceof ComicDropped))
          this.trouble(this.comic.pages[i], error);
      });
  }

  /** Nobody comes back to page `i` or those before it (a film's): the stills
   *  and props that no later page has go. */
  doneWith(i: number) {
    for (const key of onlyUpTo(i, this.comic.pages.map(this.picturesOf))) {
      const picture = this.stills.get(key)?.canvas ?? this.props.get(key);
      if (picture) picture.width = picture.height = 0;
    }
  }

  /** The pictures in a panel's element `node` are there to be looked at, on
   *  whichever page, until what this returns is called. */
  lend = (node: HTMLElement) => this.toPlace.lend(node);

  /** An actor's still picture, if it painted (and with it all its `panel`'s). */
  private still(a: ComicActor, panel?: ComicPanel) {
    if (panel && this.castless.has(panel)) return undefined;
    return this.stills.get(this.keyOf(a));
  }
  private keyOf = (a: ComicActor) => poseKey(orderFor(a, this.you));

  /** The keys of all the stills and props a page wants, each as often as it
   *  does. */
  private picturesOf = ({ panels }: ComicPage) =>
    panels.flatMap((panel) => [
      ...posesOf(panel).map(this.keyOf),
      ...propsOf(panel),
    ]);

  /**
   * A panel prop's painted picture as a canvas to put there, if it loaded.
   * Drawn from the decoded picture once, when first asked.
   */
  private prop(
    { picture: name }: ComicProp,
    panel: ComicPanel,
    page: number,
  ): HTMLCanvasElement | undefined {
    if (this.castless.has(panel)) return undefined;
    const picture = this.scenery.get(name);
    if (!picture) return undefined;
    const canvas = this.props.get(name) ?? canvasOf(picture);
    this.props.set(name, canvas);
    return this.toPlace.take(name, canvas, page);
  }

  /**
   * Put the painted backdrop pictures of each panel in `root` in its layers,
   * once it is built (decoded already: nothing is fetched as it shows).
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

  /** Whether a panel's cast is live: not on Low graphics either. */
  private plays = (panel: ComicPanel) =>
    this.castLive && !isStill(panel) && !this.castless.has(panel);

  /** How far into `panel` it opens, ms (comic-timing.ts). */
  opensAt = (panel: ComicPanel, carried: boolean) =>
    opensAt(panel, { carried, still: !this.moving || !this.plays(panel) });

  /**
   * Play `panel` (its element `node`): its live rigs over its stills.
   * `still` (Reduce motion): poses change, nothing walks or rises. False
   * if it plays none (Low graphics, a memory, a photo): its stills stay.
   */
  play(
    panel: ComicPanel,
    node: HTMLElement,
    how: { still: boolean; from: number },
  ): boolean {
    if (!this.plays(panel)) return false;
    const shot = node.querySelector<HTMLElement>(".sc-shot");
    if (!shot) return false;
    const shadow = (kind: "sc-shade" | "sc-cast", i: number) =>
      shot.querySelector<HTMLCanvasElement>(`.${kind}[data-actor="${i}"]`) ??
      undefined;
    // Who stands in the scenery keeps its still (ComicActor.layer).
    const cast = panel.actors.flatMap((actor, i) => {
      if (actor.layer) return [];
      const order = orderFor(actor, this.you);
      const painted = this.stills.get(poseKey(order));
      if (!painted) return [];
      const shade = shadow("sc-shade", i),
        shape = shadow("sc-cast", i);
      return [{ actor, order, painted, shade, shape }];
    });
    node.classList.remove("is-live", "is-resting", "is-sharpening");
    const { from, to } = cameraOf(panel);
    this.rigs!.play(
      shot,
      cast,
      how.still ? to.zoom : Math.max(from.zoom, to.zoom),
      (live) => {
        node.classList.toggle("is-live", live);
        node.classList.toggle("is-sharpening", !live);
      },
      {
        ...how,
        lanterns: BACKDROPS[panel.backdrop].light === "lanterns",
        rest: this.restOf(panel, node, cast),
      },
    );
    return true;
  }

  /**
   * When the `cast` of `panel`, in `node`, comes to rest on its stills: it
   * has played out and only breathes, each as its still has it, and the pages
   * still to be made want the room. (Breathing in fewer frames looked like lag.)
   */
  private restOf(
    panel: ComicPanel,
    node: HTMLElement,
    cast: readonly { actor: ComicActor; order: PoseOrder }[],
  ) {
    const ends = motionEnds(panel);
    return {
      due: (ms: number) =>
        ms > ends &&
        !this.pages.whole &&
        this.pace.wantsRoom &&
        cast.every(
          ({ actor, order: { who } }) =>
            isGuest(who) || actsCalm(actor.acts, who, ms),
        ),
      begins: () => {
        node.classList.remove("is-live");
        node.classList.add("is-resting");
      },
    };
  }

  /** Finish the playing panel's motion at once. */
  finish() {
    this.rigs?.finish();
  }

  /** No panel plays (its stills show again). */
  stop() {
    this.rigs?.stop();
  }

  /** Let the pictures go, those in the panels too, and the rig game. */
  close() {
    this.enough();
    this.letRigsGo();
    this.toPlace.close();
    for (const p of this.stills.values()) p.canvas.width = p.canvas.height = 0;
    this.stills.clear();
    for (const c of this.props.values()) c.width = c.height = 0;
    this.props.clear();
    for (const { picture } of this.water.values()) picture.close();
    this.water.clear();
  }
}
