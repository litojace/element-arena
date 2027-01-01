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
import { PAW_TIP, pawArt } from "./paw-art";

/** What the paw does: a tap, a long press, or a slide of the joystick. */
export type PawMove = "tap" | "hold" | "slide";

export interface GuideScene {
  /** Time stands still: all goes dim but the control (and `look`). */
  dim: boolean;
  /** The line (markup) and the second one under it. */
  line: string;
  hint?: string;
  /** The control to light. */
  control?: Element | null;
  paw?: PawMove;
  /** What of the court stays lit: a circle on the page. */
  look?: { x: number; y: number; r: number };
  /** What the line must not cover: the fighters, on the page. */
  avoid?: Rect[];
}
/** The line with no control to stand beside: this far down the screen. */
const TOP_LINE = 0.155;

/** Room between the control and its ring. */
const RING_GAP = 5;
const PAW_SIZE = { small: 84, large: 104 };

const grown = (r: Rect, by: number): Rect => ({
  x: r.x - by,
  y: r.y - by,
  w: r.w + by * 2,
  h: r.h + by * 2,
});

export class GuideView {
  private readonly root = document.createElement("div");
  private shown?: GuideScene;
  private lit?: Element;
  private readonly part: (name: string) => HTMLElement;

  constructor(host: HTMLElement) {
    this.root.className = "training-guide";
    this.root.innerHTML = `<svg class="tg-dim" aria-hidden="true"><defs><radialGradient id="tg-soft"><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><mask id="tg-mask"><rect width="100%" height="100%" fill="#fff"/><rect class="tg-cut" fill="#000"/><circle class="tg-look" fill="url(#tg-soft)"/></mask></defs><rect class="tg-shade" width="100%" height="100%" mask="url(#tg-mask)"/></svg><div class="tg-ring" aria-hidden="true"><i></i></div><div class="tg-paw" aria-hidden="true"><div>${pawArt()}</div></div><div class="tg-words" role="status"><p></p><small></small></div>`;
    host.append(this.root);
    this.part = (name) => this.root.querySelector<HTMLElement>(`.tg-${name}`)!;
  }

  show(scene: GuideScene | undefined) {
    this.shown = scene;
    this.quiet(scene?.dim ? scene.control : undefined);
    this.root.classList.toggle("is-dim", !!scene?.dim);
    this.root.classList.toggle("is-on", !!scene);
    if (!scene) return;
    const words = this.part("words");
    words.querySelector("p")!.innerHTML = scene.line;
    words.querySelector("small")!.innerHTML = scene.hint ?? "";
    this.part("paw").dataset.move = scene.paw ?? "";
    this.place();
  }

  /** The touch buttons beside the lit one step back, so its line reads. */
  private quiet(lit: Element | null | undefined) {
    const mark = (on: boolean) => {
      this.lit?.classList.toggle("is-taught", on);
      this.lit?.closest(".touch-buttons")?.classList.toggle("is-teaching", on);
    };
    mark(false);
    this.lit = lit ?? undefined;
    mark(true);
  }

  /** Put it all where the control is now (a new step, a turned screen). */
  place() {
    const scene = this.shown;
    if (!scene) return;
    const target = visibleRect(scene.control ?? null);
    this.root.classList.toggle("has-target", !!target);
    const ring = target && grown(target, RING_GAP);
    let paw: Rect | undefined;
    // A round control gets a round ring, a block a square one.
    const radius = target
      ? getComputedStyle(scene.control!).borderRadius.includes("%") ||
        parseFloat(getComputedStyle(scene.control!).borderRadius) >=
          target.w / 2 - 1
        ? ring!.w / 2
        : 0
      : 0;
    this.cut(ring, radius, scene.look);
    if (ring) {
      const style = this.part("ring").style;
      style.transform = `translate(${ring.x}px, ${ring.y}px)`;
      style.width = `${ring.w}px`;
      style.height = `${ring.h}px`;
      style.borderRadius = `${radius}px`;
      paw = this.placePaw(target);
    }
    this.placeWords(ring, paw);
  }

  /** The control under the ring, and the circle of court, stay lit. */
  private cut(ring: Rect | null, radius: number, look: GuideScene["look"]) {
    const cut = this.root.querySelector(".tg-cut")!,
      lit = this.root.querySelector(".tg-look")!;
    const r = ring ?? { x: 0, y: 0, w: 0, h: 0 };
    const set = (el: Element, values: Record<string, number>) => {
      for (const [name, value] of Object.entries(values))
        el.setAttribute(name, value.toFixed(1));
    };
    set(cut, { x: r.x, y: r.y, width: r.w, height: r.h, rx: radius });
    set(lit, { cx: look?.x ?? 0, cy: look?.y ?? 0, r: look?.r ?? 0 });
  }

  /** The paw comes in from the nearer side, its finger end on the control. */
  private placePaw(target: Rect): Rect {
    const paw = this.part("paw"),
      size = innerHeight < 500 ? PAW_SIZE.small : PAW_SIZE.large,
      left = target.x + target.w / 2 < innerWidth / 2;
    // On the control's outer half, so its picture stays in view.
    const at = {
      x: target.x + target.w * (left ? 0.36 : 0.64),
      y: target.y + target.h * 0.66,
    };
    paw.classList.toggle("is-left", left);
    paw.style.width = paw.style.height = `${size}px`;
    paw.style.setProperty("--slide", `${Math.round(target.w * 0.3)}px`);
    const x = at.x - size * (left ? 1 - PAW_TIP.x : PAW_TIP.x),
      y = at.y - size * PAW_TIP.y;
    paw.style.transform = `translate(${x}px, ${y}px)`;
    return { x, y, w: size, h: size };
  }

  private placeWords(ring: Rect | null, paw: Rect | undefined) {
    const words = this.part("words"),
      safe = safeInsets(),
      view = { w: innerWidth, h: innerHeight },
      box = { w: words.offsetWidth, h: words.offsetHeight };
    // With no control to stand beside: under the bar, over the fighters.
    const at = ring
      ? placeBubble(ring, box, view, safe, [
          ...(this.shown?.avoid ?? []),
          ...(paw && this.shown?.paw ? [paw] : []),
        ])
      : {
          x: (view.w - box.w) / 2,
          y: safe.top + view.h * TOP_LINE,
          side: "center",
        };
    words.dataset.side = at.side;
    words.style.transform = `translate(${Math.round(at.x)}px, ${Math.round(at.y)}px)`;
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
    this.quiet(undefined);
    this.root.remove();
  }
}
