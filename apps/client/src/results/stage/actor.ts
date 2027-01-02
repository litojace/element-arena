/**
 * One fighter on the results' stage: the Lobby's live rig, holding what the
 * match left it with (its own victory, or beaten but fine). On Low, where
 * the Lobby shows stills too, and with Reduce motion, a still of the same
 * moment.
 */
import {
  stillCosmeticsReady,
  withStillCosmetics,
} from "../../art/still-cosmetics";
import { stagePicture } from "../../art/stage-picture";
import { creatureSvg, type Mood as Face } from "../../creature-design";
import { liftedViewBox, stageLift } from "../../fighter-art";
import { previewLook, RIG_FRAME } from "../../fighter-selection";
import { lowGraphics } from "../../graphics-quality";
import { LOBBY_FLOOR_Y, lobbyGround } from "../../ground";
import { reducedMotion } from "../../reduced-motion";
import { setStillShade } from "../../art/stage-shade";
import { mountShopPreview, type ShopPreviewHandle } from "../../shop-preview";
import { SELECTION_PREVIEW } from "../../shop-preview-layout";
import { SIGNATURE_VICTORIES } from "../../skins/signature";
import { ownScene } from "../../skins/own-scene";
import { standsAt } from "../../animation/calm-ending";
import { t } from "../../i18n";
import { esc } from "../../ui/components";
import type { Mood } from "../end/view";
import type { Actor } from "../screen/stage-plan";

/** What each mood does, live and as a still. */
const HELD = { win: "victory", loss: "beaten", fine: undefined } as const;
const FACE: Record<Mood, Face> = {
  win: "happy",
  loss: "beaten",
  fine: "normal",
};

/** Its still: with its aura, and its victory's `scene` as a moment. */
function still({ champion, skin, look }: Actor, mood: Mood, scene = true) {
  const svg = creatureSvg(
    champion,
    "down",
    undefined,
    liftedViewBox(RIG_FRAME, stageLift(champion, LOBBY_FLOOR_Y)),
    FACE[mood],
    skin,
    // The stage's own shadow lies there (standOnGround).
  ).replace(/<ellipse class="fighter-shadow"[^>]*\/>/, "");
  return withStillCosmetics(
    stagePicture(`end ${mood} ${champion} ${JSON.stringify(skin)}`, svg),
    { champion, skin, aura: look.aura },
    scene && mood === "win" && look.victory
      ? { slot: "victory", id: look.victory }
      : undefined,
  );
}

/** One of each mood, and a winner whose scene is over. */
type Stills = Record<Mood | "won", string>;
const stillsOf = (actor: Actor): Stills => ({
  win: still(actor, "win"),
  loss: still(actor, "loss"),
  fine: still(actor, "fine"),
  won: still(actor, "win", false),
});

const markup = (a: Actor) =>
  `<div class="lobby-fighter-art fighter-rig-stage" role="img" aria-label="${esc(a.name)}" data-preview-champion="${a.champion}" data-preview-item="${esc(a.skin?.skin ?? "")}" data-preview-stage="${a.skin?.stage ?? 1}" data-preview-look="${previewLook(a.look)}" data-preview-action="idle" data-preview-moves></div><figcaption>${esc(t("hub.seat.you"))}</figcaption>`;

/**
 * The size at which its whole victory scene fits `room` CSS px across: a
 * scene states its reach (skins/signature) in the stage's units, and its
 * last glow needs a little air past it. Infinity when it owns none.
 */
const AIR = 0.93;
const sceneOf = ({ look }: Actor) =>
  look.victory ? SIGNATURE_VICTORIES[look.victory] : undefined;
export function sceneSize(actor: Actor, room: number) {
  const scene = sceneOf(actor),
    { width, scale } = SELECTION_PREVIEW;
  return scene ? (AIR * room * width) / (scene.reach.w * scale) : Infinity;
}

/** The scene its victory brings: the one it wears, or its skin's own. */
const broughtScene = ({ look, skin }: Actor) =>
  look.victory
    ? SIGNATURE_VICTORIES[look.victory]
    : ownScene("victory", skin?.skin);
/** Its victory brings a scene (a victory it wears may be a pose alone). */
const bringsScene = (actor: Actor) =>
  !!(actor.look.victory || broughtScene(actor));

/** One ground point for the feet, the shadow and the aura: the Lobby's. */
function standOnGround(element: HTMLElement, { champion, skin }: Actor) {
  const { line, wide, deep } = lobbyGround(champion);
  element.style.setProperty("--ground", line.toFixed(4));
  element.style.setProperty("--shade-wide", wide.toFixed(4));
  element.style.setProperty("--shade-deep", deep.toFixed(4));
  setStillShade(element, "results", champion, skin);
}

/** Nothing moves: its stills stand there, not its rig. */
const holdsStill = () => lowGraphics() || reducedMotion();

/** Side by side, each waves this much after the one before (s). */
const TURN_S = 0.4;

/** A held scene gives way to the bare pose through this fade, in ms. */
const FADE_MS = 500;

export class StageActor {
  readonly element = document.createElement("figure");
  /** Two actors with one key look the same. */
  readonly key: string;
  private readonly art: HTMLElement;
  private rig?: ShopPreviewHandle;
  private stills?: Stills;
  /** Its stills' auras and scene are painted too. */
  private painted = false;
  /** How much later than the first of them it waves (s). */
  private turn = 0;
  private showing: keyof Stills = "fine";
  private waiting?: ReturnType<typeof setTimeout>;
  /** What it plays once it is made, when the match ended first. */
  private missed?: () => void;

  constructor(readonly actor: Actor) {
    this.key = JSON.stringify([actor, holdsStill()]);
    this.element.className = "rx-actor";
    this.element.innerHTML = markup(actor);
    standOnGround(this.element, actor);
    this.art = this.element.querySelector<HTMLElement>(".fighter-rig-stage")!;
  }
  /** Starts making it; its element has to be on the page, at its size. */
  prepare() {
    if (holdsStill()) this.makeStills();
    else
      this.rig ??= mountShopPreview(this.element, "lobby", {
        ending: true,
      });
    this.missed?.();
    this.missed = undefined;
  }
  private makeStills() {
    this.element.classList.add("is-still");
    this.stills = stillsOf(this.actor);
    // What they wear is painted only for a still on the page: all of them
    // are, unseen, until it is (art/still-cosmetics.ts).
    this.art.innerHTML = Object.values(this.stills).join("");
    void stillCosmeticsReady().then(() => {
      this.stills = stillsOf(this.actor);
      this.painted = true;
      this.showStill();
    });
  }
  private showStill(name = this.showing) {
    this.showing = name;
    if (this.stills) this.art.innerHTML = this.stills[name];
  }
  /** Drawn, or as good as it gets here: a rig that can't draw is a still. */
  ready() {
    if (this.stills) return this.painted;
    if (this.art.classList.contains("is-ready")) return true;
    if (!this.rig?.perf().failed) return false;
    this.rig();
    this.rig = undefined;
    this.makeStills();
    return false;
  }
  /** Asleep until the match is over, the end before it forgotten. */
  sleep() {
    clearTimeout(this.waiting);
    this.showStill("fine");
    this.rig?.hold(undefined);
    this.rig?.suspend(true);
  }
  /**
   * What the match left it with, `after` ms from now (a boss is still
   * falling). A victory scene plays once, as wide as `room` lets it; then
   * its winner steps up to full size, unless the scene stays, as a still.
   * `place`: where it stands among the others, 0 the first.
   * With `over`, that is called instead as the scene's time is up.
   * After a boss's fall it has celebrated in the fight already: a winner
   * without a scene comes on standing, and waves.
   * Returns how long until it has celebrated, in ms.
   */
  play(
    mood: Mood,
    {
      after = 0,
      room = Infinity,
      place = 0,
      over,
    }: {
      after?: number;
      room?: number;
      place?: number;
      over?: () => void;
    } = {},
  ): number {
    clearTimeout(this.waiting);
    this.element.dataset.mood = mood;
    this.turn = place * TURN_S;
    const scene = mood === "win" ? sceneOf(this.actor) : undefined;
    this.fit(
      scene ? sceneSize(this.actor, room) / this.element.offsetWidth : 1,
    );
    this.rig?.suspend(false);
    const from =
      after && mood === "win" && !bringsScene(this.actor) ? standsAt() : 0;
    const start = () => {
      this.showStill(mood);
      this.rig?.hold(HELD[mood], { from, turn: this.turn });
      if (scene && (over || !this.isStill()))
        this.waiting = setTimeout(
          over ?? (() => this.fit(1)),
          scene.length * 1000,
        );
    };
    if (!this.rig && !this.stills) this.missed = start;
    else if (after) this.waiting = setTimeout(start, after);
    else start();
    return after + 1000 * Math.max(0, this.celebrates(mood, !!over) - from);
  }
  /** How long its victory lasts (s), until it only stands and waves; a still
   *  has its moment at once, held for its scene's time if that is `timed`. */
  private celebrates(mood: Mood, timed: boolean) {
    if (mood !== "win") return 0;
    if (this.isStill()) return timed ? (sceneOf(this.actor)?.length ?? 0) : 0;
    return standsAt(broughtScene(this.actor)?.length);
  }
  /** It owns a victory scene, which needs room of its own. */
  hasScene() {
    return !!sceneOf(this.actor);
  }
  /** Low and Reduce motion hold the scene as one still moment. */
  isStill() {
    return !!this.stills || reducedMotion();
  }
  /** Its scene is over: `move` takes it to its place, at full size there. */
  stepTo(move: () => void) {
    clearTimeout(this.waiting);
    const { element } = this,
      from = [element.offsetLeft, element.offsetTop],
      { transform } = getComputedStyle(element);
    move();
    this.fit(1);
    const x = from[0] - element.offsetLeft,
      y = from[1] - element.offsetTop;
    element.animate(
      {
        transform: [`translate(${x}px, ${y}px) ${transform}`, "none"],
        easing: "ease-in-out",
      },
      FADE_MS,
    );
  }
  /** The scene goes before its time, or was a still: `move` while unseen. */
  fadeTo(move: () => void) {
    clearTimeout(this.waiting);
    this.element.animate({ opacity: [1, 0, 0, 1] }, FADE_MS);
    this.waiting = setTimeout(() => {
      this.showStill("won");
      // It stands there and waves, as it would have by itself.
      this.rig?.hold("victory", {
        from: standsAt(sceneOf(this.actor)?.length),
        turn: this.turn,
      });
      move();
      this.fit(1);
    }, FADE_MS / 2);
  }
  private fit(share: number) {
    this.element.style.setProperty("--fit", share < 1 ? share.toFixed(3) : "");
  }
  dispose() {
    clearTimeout(this.waiting);
    this.rig?.();
    this.rig = undefined;
    this.element.remove();
  }
}
