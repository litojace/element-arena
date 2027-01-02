/**
 * What the training match's guide draws over the battle: the dimmed screen
 * with the lit control cut out of it, the gold ring round that control, the
 * paw that shows the move, and the line beside them. Drawn when a step
 * changes, never per frame, and nothing of it takes a press: the real
 * control under the ring does (training-guide.ts says what to show).
 */
import {
  placeBubble,
  safeInsets,
  visibleRect,
  type Rect,
} from "../ui/spotlight";
import { wayDown } from "./line-place";
import { ARM_LENGTH, PAW_LENGTH, PAW_TIP, pawArt } from "./paw-art";
import { WayArrow, type GroundWay } from "./way-arrow";

/** What the paw does: a tap, a long press, or a slide of the joystick. */
export type PawMove = "tap" | "hold" | "slide";

export interface GuideScene {
  /** Time stands still: all goes dim but the control (and `look`). */
  dim: boolean;
  /** The line (markup) and the second one under it. */
  line: string;
  hint?: string;
  /** The controls to light; the paw is on the first. */
  controls: Element[];
  paw?: PawMove;
  /** Which way it slides the joystick, of a full push. */
  slide?: { dx: number; dy: number };
  /** The way out of the ice, or to an orb, on the ground. */
  way?: GroundWay;
  /** What of the court stays lit: a circle on the page. */
  look?: { x: number; y: number; r: number };
  /** What the line stands beside instead of the control, on the page. */
  beside?: Rect;
  /** What the line must not cover: the fighters, on the page. */
  avoid?: Rect[];
}
/** The line with no control to stand beside: this far down the screen. */
const TOP_LINE = 0.155;

/** How far down the lesson's bar reaches (CSS px). */
const BAR = 40;
/** Room between the control and its ring. */
const RING_GAP = 5;
const PAW_SIZE = { small: 84, large: 104 };
/** Where on a button's edge the paw touches it: this far below its side, so
 *  neither its picture nor the word along its foot is covered (radians). */
const PAW_AT = 0.45;
/** Where the button wears a wide word along its foot (the ultimate's READY):
 *  right at its side. */
const PAW_AT_WORD = 0;
/** How far it slides the joystick, of the joystick's width: to the left the
 *  hand has to stay whole on the screen. */
const PAW_SLIDE = { left: 0.18, other: 0.3 };
/** How far the finger end reaches over that edge (CSS px). */
const PAW_OVER = 3;
/** Words this close to a button under them would mix with its own. */
const WORDS_CLEAR = 6;

const grown = (r: Rect, by: number): Rect => ({
  x: r.x - by,
  y: r.y - by,
  w: r.w + by * 2,
  h: r.h + by * 2,
});

const RING = `<div class="tg-ring" aria-hidden="true"><i></i></div>`;
const NOWHERE: Rect = { x: 0, y: 0, w: 0, h: 0 };

/** Round a round control, square round a block. */
function ringRadius(control: Element, target: Rect, ring: Rect) {
  const radius = getComputedStyle(control).borderRadius;
  return radius.includes("%") || parseFloat(radius) >= target.w / 2 - 1
    ? ring.w / 2
    : 0;
}

export class GuideView {
  private readonly root = document.createElement("div");
  private shown?: GuideScene;
  private lit: Element[] = [];
  /** The paw's move under way, and the joystick it takes along. */
  private moving?: string;
  private slid?: Element;
  /** Where the line is while it stands under the bar. */
  private top?: Rect;
  /** The buttons the line lies on. */
  private under: Element[] = [];
  private readonly part: (name: string) => HTMLElement;
  private readonly way: WayArrow;

  constructor(host: HTMLElement) {
    this.root.className = "training-guide";
    this.root.innerHTML = `<svg class="tg-dim" aria-hidden="true"><defs><radialGradient id="tg-soft"><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><mask id="tg-mask"><rect width="100%" height="100%" fill="#fff"/><rect class="tg-cut" fill="#000"/><rect class="tg-cut" fill="#000"/><circle class="tg-look" fill="url(#tg-soft)"/></mask></defs><rect class="tg-shade" width="100%" height="100%" mask="url(#tg-mask)"/></svg><div class="tg-ground"></div>${RING}${RING}<div class="tg-paw" aria-hidden="true"><div>${pawArt()}</div></div><div class="tg-words" role="status"><p></p><small></small></div>`;
    host.append(this.root);
    this.part = (name) => this.root.querySelector<HTMLElement>(`.tg-${name}`)!;
    this.way = new WayArrow(this.part("ground"));
  }

  show(scene: GuideScene | undefined) {
    this.shown = scene;
    this.slid?.classList.remove("is-slid");
    this.quiet(scene?.dim ? scene.controls : []);
    this.way.show(scene?.way);
    if (!scene) this.clearUnder(undefined);
    this.root.classList.toggle("is-dim", !!scene?.dim);
    this.root.classList.toggle("is-on", !!scene);
    if (!scene) return;
    const words = this.part("words");
    words.querySelector("p")!.innerHTML = scene.line;
    words.querySelector("small")!.innerHTML = scene.hint ?? "";
    this.moving = undefined;
    // (Not by the dimming: a line that fades out would wrap anew.)
    this.root.classList.toggle(
      "is-slide",
      scene.paw === "slide" && !scene.beside,
    );
    this.root.classList.toggle("is-way", !!scene.beside);
    this.place();
  }

  /** The touch buttons beside the lit ones step back, so the line reads. */
  private quiet(lit: Element[]) {
    const mark = (on: boolean) => {
      for (const el of this.lit) {
        el.classList.toggle("is-taught", on);
        el.closest(".touch-buttons")?.classList.toggle("is-teaching", on);
      }
    };
    mark(false);
    this.lit = lit;
    mark(true);
  }

  /** Put it all where the controls are now (a new step, a turned screen). */
  place() {
    const scene = this.shown;
    if (!scene) return;
    const shown = scene.controls.flatMap((control) => {
      const target = visibleRect(control);
      if (!target) return [];
      const ring = grown(target, RING_GAP);
      return { target, ring, radius: ringRadius(control, target, ring) };
    });
    this.root.classList.toggle("has-target", shown.length > 0);
    this.root
      .querySelectorAll<HTMLElement>(".tg-ring")
      .forEach((el, i) => this.placeRing(el, shown[i]));
    this.cut(shown, scene.look);
    const paw = shown[0] && this.placePaw(shown[0].target);
    this.movePaw(scene, shown[0]?.target);
    this.placeWords(
      shown.map(({ ring }) => ring),
      paw,
    );
  }
  private placeRing(el: HTMLElement, at?: { ring: Rect; radius: number }) {
    el.classList.toggle("is-on", !!at);
    if (!at) return;
    const { ring, radius } = at;
    Object.assign(el.style, {
      transform: `translate(${ring.x}px, ${ring.y}px)`,
      width: `${ring.w}px`,
      height: `${ring.h}px`,
      borderRadius: `${radius}px`,
    });
  }

  /** The controls under the rings, and the circle of court, stay lit. */
  private cut(
    shown: { ring: Rect; radius: number }[],
    look: GuideScene["look"],
  ) {
    const set = (el: Element, values: Record<string, number>) => {
      for (const [name, value] of Object.entries(values))
        el.setAttribute(name, value.toFixed(1));
    };
    this.root.querySelectorAll(".tg-cut").forEach((el, i) => {
      const { x, y, w, h } = shown[i]?.ring ?? NOWHERE;
      set(el, { x, y, width: w, height: h, rx: shown[i]?.radius ?? 0 });
    });
    set(this.root.querySelector(".tg-look")!, {
      cx: look?.x ?? 0,
      cy: look?.y ?? 0,
      r: look?.r ?? 0,
    });
  }

  /** The paw comes in from the nearer side of the screen, or from the other
   *  where its hand would be cut off: its finger end on a button's lower
   *  edge, or on the joystick's middle, which it slides. */
  private placePaw(target: Rect): Rect {
    const paw = this.part("paw"),
      size = innerHeight < 500 ? PAW_SIZE.small : PAW_SIZE.large,
      middle = { x: target.x + target.w / 2, y: target.y + target.h / 2 },
      slides = this.shown?.paw === "slide",
      angle = this.footWord() ? PAW_AT_WORD : PAW_AT,
      reach = slides ? 0 : target.w / 2 + RING_GAP - PAW_OVER;
    const edge = (left: boolean) =>
      middle.x + Math.cos(angle) * reach * (left ? -1 : 1);
    const hand = size * PAW_LENGTH,
      near = middle.x < innerWidth / 2,
      whole = near ? edge(near) > hand : edge(near) + hand < innerWidth,
      left = whole || slides ? near : !near;
    const at = { x: edge(left), y: middle.y + Math.sin(angle) * reach };
    paw.classList.toggle("is-left", left);
    paw.style.width = paw.style.height = `${size}px`;
    const x = at.x - size * (left ? 1 - PAW_TIP.x : PAW_TIP.x),
      y = at.y - size * PAW_TIP.y;
    paw.style.transform = `translate(${x}px, ${y}px)`;
    const arm = size * ARM_LENGTH;
    return { x: left ? at.x - arm : at.x, y: at.y, w: arm, h: arm };
  }

  /** Starts the paw's move, and the joystick's knob with it, from the
   *  beginning. How far a slide goes is written while neither runs: a browser
   *  goes on drawing the distance an animation began with. */
  private movePaw({ paw: move, slide }: GuideScene, target?: Rect) {
    const { dx, dy } = slide ?? { dx: 0, dy: 0 },
      far = (target?.w ?? 0) * (dx < -0.5 ? PAW_SLIDE.left : PAW_SLIDE.other),
      [x, y] = [dx, dy].map((way) => `${Math.round(far * way)}px`),
      moving = `${move} ${x} ${y}`;
    if (moving === this.moving) return;
    this.moving = moving;
    const paw = this.part("paw"),
      stick = move === "slide" ? this.lit[0] : undefined;
    paw.dataset.move = "";
    this.slid?.classList.remove("is-slid");
    // On the battle's own box, which the joystick's knob is in too.
    const { style } = this.root.parentElement!;
    style.setProperty("--slide", x);
    style.setProperty("--slide-y", y);
    void paw.offsetWidth;
    paw.dataset.move = move ?? "";
    stick?.classList.add("is-slid");
    this.slid = stick;
  }

  /** A word is showing along the lit button's foot. */
  private footWord = () =>
    !!this.shown?.controls[0]?.querySelector(".touch-cooldown")?.textContent;

  /** Beside the control, or what the scene says; off the other one. */
  private placeWords([ring, other]: Rect[], paw: Rect | undefined) {
    const words = this.part("words"),
      safe = safeInsets(),
      view = { w: innerWidth, h: innerHeight },
      box = { w: words.offsetWidth, h: words.offsetHeight };
    // With no control to stand beside: under the bar, over the fighters.
    const { beside, avoid = [] } = this.shown!,
      target = beside ?? ring;
    const at = target
      ? placeBubble(
          target,
          box,
          view,
          // (Over the ice there is the bar.)
          beside ? { ...safe, top: safe.top + BAR } : safe,
          beside ? [...avoid, ring, other].filter(Boolean) : avoid,
          paw && this.shown?.paw ? [paw] : [],
          beside ? ["below", "above"] : undefined,
        )
      : {
          x: (view.w - box.w) / 2,
          y: safe.top + view.h * TOP_LINE,
          side: "center",
        };
    words.dataset.side = at.side;
    this.top = target ? undefined : { x: at.x, y: at.y, ...box };
    words.style.transform = `translate(${Math.round(at.x)}px, ${Math.round(at.y)}px)`;
    this.clearUnder({ x: at.x, y: at.y, ...box });
  }
  /** An orb lying under the line under the bar stays in sight: the line goes
   *  below it, or away where the fighters are. */
  makeWayFor(orbs: Rect[], fighters: Rect[]) {
    const words = this.part("words"),
      down = this.top ? wayDown(this.top, orbs, fighters) : 0;
    words.classList.toggle("is-away", down === undefined);
    if (down !== undefined) words.style.translate = `0 ${down}px`;
  }
  /** The buttons the line lies on are not drawn: their own words would show
   *  between its letters. */
  private clearUnder(words: Rect | undefined) {
    for (const button of this.under) button.classList.remove("is-under-words");
    this.under = [];
    const lit = this.shown?.controls ?? [];
    if (!words) return;
    const near = grown(words, WORDS_CLEAR);
    const buttons = lit
      .map((el) => el.closest(".touch-buttons"))
      .flatMap((cluster) => Array.from(cluster?.children ?? []));
    this.under = buttons.filter((button) => {
      const r = button.getBoundingClientRect();
      return (
        !lit.includes(button) &&
        r.left < near.x + near.w &&
        near.x < r.right &&
        r.top < near.y + near.h &&
        near.y < r.bottom
      );
    });
    for (const button of this.under) button.classList.add("is-under-words");
  }

  /** Another button was pressed: the lit one hops. */
  hop() {
    for (const el of [this.part("ring"), this.part("words")]) {
      el.getAnimations({ subtree: true })
        .filter((a) => a.id === "tg-hop")
        .forEach((a) => a.cancel());
      (el.firstElementChild as HTMLElement).animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.14)", offset: 0.35 },
          { transform: "scale(.97)", offset: 0.7 },
          { transform: "scale(1)" },
        ],
        { duration: 340, easing: "ease-out", id: "tg-hop" },
      );
    }
  }
  remove() {
    this.show(undefined);
    this.root.remove();
  }
}
