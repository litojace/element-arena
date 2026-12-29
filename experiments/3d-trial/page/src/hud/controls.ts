import type { Attack } from "../combat/kit";

const KEYS: Record<string, Attack> = { KeyJ: "dart", Space: "dart", KeyK: "lance", KeyL: "storm", Digit1: "dart", Digit2: "lance", Digit3: "storm" };
const REACH = 46;

export interface ControlEvents {
  turn(dx: number, dy: number): void;
  zoom(k: number): void;
  press(what: Attack): void;
  /** The first touch or key of all: sound may start. */
  wake(): void;
}

/** Stick, buttons, drags and keys, as one wish: where to go, what to do. */
export class Controls {
  /** The push, right and down on the screen, up to length 1. */
  readonly push = { x: 0, y: 0 };
  /** The attack held down: it repeats. */
  held: Attack | null = null;
  private keys = new Set<string>();
  private thumb: { id: number; x: number; y: number } | null = null;
  private drags = new Map<number, { x: number; y: number }>();
  private stick = document.querySelector<HTMLElement>("#stick")!;
  private knob = this.stick.querySelector("i")!;

  constructor(
    private view: HTMLElement,
    private tell: ControlEvents,
  ) {
    view.addEventListener("pointerdown", this.down);
    view.addEventListener("pointermove", this.move);
    for (const e of ["pointerup", "pointercancel", "lostpointercapture"] as const) view.addEventListener(e, this.up);
    view.addEventListener("wheel", (e) => (e.preventDefault(), tell.zoom(Math.exp(e.deltaY * 0.0011))), { passive: false });
    addEventListener("contextmenu", (e) => e.preventDefault());
    addEventListener("keydown", (e) => this.key(e, true));
    addEventListener("keyup", (e) => this.key(e, false));
    addEventListener("blur", () => this.letGo());
    for (const b of document.querySelectorAll<HTMLElement>("[data-attack]")) this.button(b, b.dataset.attack as Attack);
  }

  private button(b: HTMLElement, what: Attack) {
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      b.classList.add("pressed");
      this.held = what;
      this.tell.wake();
      this.tell.press(what);
    });
    for (const e of ["pointerup", "pointercancel", "lostpointercapture"] as const)
      b.addEventListener(e, () => {
        b.classList.remove("pressed");
        if (this.held === what) this.held = null;
      });
    // A screen reader's or keyboard's click.
    b.addEventListener("click", (e) => e.detail === 0 && this.tell.press(what));
  }

  private key(e: KeyboardEvent, on: boolean) {
    if (e.metaKey || e.ctrlKey) return;
    const what = KEYS[e.code],
      walk = /^(Key[WASD]|Arrow)/.test(e.code);
    if (!what && !walk) return;
    e.preventDefault();
    this.tell.wake();
    if (what) {
      if (on && !e.repeat) this.tell.press(what);
      if (on) this.held = what;
      else if (this.held === what) this.held = null;
    } else if (on) this.keys.add(e.code);
    else this.keys.delete(e.code);
    if (walk) this.walkKeys();
  }

  private walkKeys() {
    const on = (...k: string[]) => (k.some((c) => this.keys.has(c)) ? 1 : 0);
    const x = on("KeyD", "ArrowRight") - on("KeyA", "ArrowLeft"),
      y = on("KeyS", "ArrowDown") - on("KeyW", "ArrowUp"),
      l = Math.hypot(x, y) || 1;
    this.push.x = x / l;
    this.push.y = y / l;
  }

  private down = (e: PointerEvent) => {
    this.view.setPointerCapture(e.pointerId);
    this.tell.wake();
    const low = e.clientX < innerWidth * 0.42 && e.clientY > innerHeight * 0.28;
    if (e.pointerType !== "mouse" && !this.thumb && low) {
      this.thumb = { id: e.pointerId, x: e.clientX, y: e.clientY };
      const home = this.stick.offsetParent!.getBoundingClientRect(),
        half = this.stick.offsetWidth / 2;
      const x = Math.max(half + 6, e.clientX - home.left) - half - this.stick.offsetLeft,
        y = Math.min(home.height - half - 6, e.clientY - home.top) - half - this.stick.offsetTop;
      this.stick.style.transform = `translate(${x}px, ${y}px)`;
      this.stick.classList.add("held");
    } else this.drags.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };

  private move = (e: PointerEvent) => {
    if (this.thumb?.id === e.pointerId) {
      const dx = e.clientX - this.thumb.x,
        dy = e.clientY - this.thumb.y,
        l = Math.hypot(dx, dy),
        k = Math.min(1, REACH / (l || 1));
      this.knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
      const force = l < 7 ? 0 : Math.min(1, l / (REACH * 0.8));
      this.push.x = (dx / (l || 1)) * force;
      this.push.y = (dy / (l || 1)) * force;
      return;
    }
    const last = this.drags.get(e.pointerId);
    if (!last) return;
    const other = [...this.drags].find(([id]) => id !== e.pointerId)?.[1];
    if (other) this.tell.zoom(Math.hypot(last.x - other.x, last.y - other.y) / Math.max(20, Math.hypot(e.clientX - other.x, e.clientY - other.y)));
    else this.tell.turn((e.clientX - last.x) * 0.0062, (e.clientY - last.y) * 0.0048);
    last.x = e.clientX;
    last.y = e.clientY;
  };

  private up = (e: PointerEvent) => {
    this.drags.delete(e.pointerId);
    if (this.thumb?.id === e.pointerId) this.dropStick();
  };

  private dropStick() {
    this.thumb = null;
    this.push.x = this.push.y = 0;
    this.stick.style.transform = this.knob.style.transform = "";
    this.stick.classList.remove("held");
  }

  private letGo() {
    this.keys.clear();
    this.drags.clear();
    this.held = null;
    this.dropStick();
  }
}
