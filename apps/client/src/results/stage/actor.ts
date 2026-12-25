/**
 * One fighter on the results' stage: the Lobby's live rig, holding what the
 * match left it with (its own victory, or beaten but fine). On Low, where
 * the Lobby shows stills too, a still of the same moment.
 */
import { withStillCosmetics } from "../../art/still-cosmetics";
import { stagePicture } from "../../art/stage-picture";
import { creatureSvg, type Mood as Face } from "../../creature-design";
import { liftedViewBox, stageLift, withSoftGround } from "../../fighter-art";
import { previewLook, RIG_FRAME } from "../../fighter-selection";
import { lowGraphics } from "../../graphics-quality";
import { LOBBY_FLOOR_Y } from "../../ground";
import { reducedMotion } from "../../reduced-motion";
import { mountShopPreview, type ShopPreviewHandle } from "../../shop-preview";
import { SELECTION_PREVIEW } from "../../shop-preview-layout";
import { SIGNATURE_VICTORIES } from "../../skins/signature";
import { t } from "../../i18n";
import { esc } from "../../ui/components";
import type { Mood } from "../end/view";
import type { Actor } from "../screen/stage-plan";

/** What each mood does, live and as a still. */
const HELD = { win: "victory", loss: "beaten", fine: undefined } as const;
const FACE: Record<Mood, Face> = { win: "happy", loss: "hurt", fine: "normal" };
const MOODS = ["win", "loss", "fine"] as const;

/** Its still on Low: with its aura, and its victory's own still moment. */
function still({ champion, skin, look }: Actor, mood: Mood) {
  const svg = withSoftGround(
    creatureSvg(
      champion,
      "down",
      undefined,
      liftedViewBox(RIG_FRAME, stageLift(champion, LOBBY_FLOOR_Y)),
      FACE[mood],
      skin,
    ),
    champion,
  );
  return withStillCosmetics(
    stagePicture(`end ${mood} ${champion} ${JSON.stringify(skin)}`, svg),
    { champion, skin, aura: look.aura },
    mood === "win" && look.victory
      ? { slot: "victory", id: look.victory }
      : undefined,
  );
}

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

export class StageActor {
  readonly element = document.createElement("figure");
  /** Two actors with one key look the same. */
  readonly key: string;
  private readonly art: HTMLElement;
  private rig?: ShopPreviewHandle;
  private stills?: Record<Mood, string>;
  private waiting?: ReturnType<typeof setTimeout>;
  /** What it plays once it is made, when the match ended first. */
  private missed?: () => void;

  constructor(readonly actor: Actor) {
    this.key = JSON.stringify([actor, lowGraphics()]);
    this.element.className = "rx-actor";
    this.element.innerHTML = markup(actor);
    this.art = this.element.querySelector<HTMLElement>(".fighter-rig-stage")!;
  }
  /** Starts making it; its element has to be on the page, at its size. */
  prepare() {
    if (lowGraphics()) this.makeStills();
    else this.rig ??= mountShopPreview(this.element, "lobby");
    this.missed?.();
    this.missed = undefined;
  }
  private makeStills() {
    this.stills = Object.fromEntries(
      MOODS.map((m) => [m, still(this.actor, m)]),
    ) as Record<Mood, string>;
    this.art.innerHTML = this.stills.fine;
  }
  /** Drawn, or as good as it gets here: a rig that can't draw is a still. */
  ready() {
    if (this.stills) return true;
    if (this.art.classList.contains("is-ready")) return true;
    if (!this.rig?.perf().failed) return false;
    this.rig();
    this.rig = undefined;
    this.makeStills();
    return true;
  }
  /** Asleep until the match is over. */
  sleep() {
    clearTimeout(this.waiting);
    this.rig?.suspend(true);
  }
  /**
   * What the match left it with, `after` ms from now (a boss is still
   * falling). A victory scene plays once, as wide as `room` lets it; then
   * its winner steps up to full size, unless the scene stays, as a still.
   */
  play(mood: Mood, { after = 0, room = Infinity } = {}) {
    clearTimeout(this.waiting);
    this.element.dataset.mood = mood;
    const scene = mood === "win" ? sceneOf(this.actor) : undefined;
    this.fit(
      scene ? sceneSize(this.actor, room) / this.element.offsetWidth : 1,
    );
    if (this.stills) {
      this.art.innerHTML = this.stills[mood];
      return;
    }
    this.rig?.suspend(false);
    const start = () => {
      this.rig?.hold(HELD[mood]);
      if (scene && !reducedMotion())
        this.waiting = setTimeout(() => this.fit(1), scene.length * 1000);
    };
    if (!this.rig) this.missed = start;
    else if (after) this.waiting = setTimeout(start, after);
    else start();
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
