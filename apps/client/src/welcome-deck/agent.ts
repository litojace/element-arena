/**
 * One of the crew on the page: where it is, and the moves it knows. Each move
 * is an animation of transform alone, in deck units, so it stays right when
 * the screen turns, and ends in its place. brain.ts decides which and when.
 */
import type { CrewMember, Place, Spot } from "./crew";

/** How far out of the straight line a walk goes, halfway. */
const BOW = 45;

type View = "front" | "left" | "right";
const upright = () => matchMedia("(orientation: portrait)").matches;
/** A spot's place on the screen as it is held now, if it is seen there. */
export const placeNow = (spot: Spot): Place | undefined =>
  upright() ? spot.upright : spot.at;

/** The variables the stylesheet reads a spot from. */
export function spotStyle(spot: Spot): [name: string, value: string][] {
  const { at, upright: up = at } = spot;
  return (["x", "up", "size"] as const).flatMap((key) => [
    [`--at-${key}`, String(at[key])],
    [`--up-${key}`, String(up[key])],
  ]);
}

export class Agent {
  spot: Spot;
  busy = false;
  /** Nothing may move now: whatever it is told to do is let go. */
  asleep = false;
  /** The turn (brain.ts) that sent it to the back: 0, there from the start. */
  behindSince = 0;
  private readonly figure: HTMLElement;
  private readonly moves = new Set<Animation>();

  constructor(
    readonly member: CrewMember,
    readonly element: HTMLElement,
  ) {
    this.spot = member.spot;
    this.figure = element.querySelector<HTMLElement>(".deck-figure")!;
  }

  /** Stand still as before anything moved, until woken (asleep = false). */
  rest() {
    this.asleep = false;
    for (const move of this.moves) move.cancel();
    this.moves.clear();
    this.look("front");
    this.greeting(!!this.member.greets);
    this.asleep = true;
  }
  look(view: View) {
    if (this.asleep) return;
    this.element.dataset.view = view;
  }
  /** Laughing, and waving with the arms it can hold up. */
  greeting(on: boolean) {
    if (this.asleep) return;
    this.element.toggleAttribute("data-greeting", on);
  }

  /** Jump on the spot; a small one is a laugh. */
  hop(times: number, height = 16, ms = 340) {
    return this.play(
      this.figure,
      [
        { transform: "scale(1.05, 0.93)", easing: "ease-out" },
        {
          transform: `translateY(calc(var(--m) * ${-height})) scale(0.97, 1.04)`,
          offset: 0.5,
          easing: "ease-in",
        },
        { transform: "scale(1.05, 0.93)" },
      ],
      { duration: ms, iterations: times, composite: "add" },
    );
  }
  /** Lean this way and back, as one does to say something. */
  lean(degrees: number, ms = 620) {
    return this.play(
      this.figure,
      [
        { transform: "none", easing: "ease-in-out" },
        { transform: `rotate(${degrees}deg)`, offset: 0.4 },
        {
          transform: `rotate(${degrees}deg)`,
          offset: 0.6,
          easing: "ease-in-out",
        },
        { transform: "none" },
      ],
      { duration: ms, composite: "add" },
    );
  }
  /** Go to another spot, hopping on the boards or gliding through the air. */
  async goTo(spot: Spot) {
    const from = placeNow(this.spot),
      to = placeNow(spot);
    this.spot = spot;
    for (const [name, value] of spotStyle(spot))
      this.element.style.setProperty(name, value);
    this.element.classList.toggle("is-upright", !!spot.upright);
    if (!from || !to) return;
    // Measured from the right edge, further is to the left.
    const dx = (from.x - to.x) * (spot.from === "right" ? -1 : 1),
      dy = to.up - from.up,
      way = Math.hypot(dx, dy);
    this.look(dx > 0 ? "left" : "right");
    const units = (n: number) => `calc(var(--deck-u) * ${n})`;
    const glides = spot.stands === "air";
    const steps = Math.max(2, Math.round(way / 42));
    const duration = glides ? way * 9 : steps * 300;
    if (!glides) void this.hop(steps, 13, 300);
    const at = (left: number, aside = 0): Keyframe => ({
      transform: `translate(${units(dx * left + aside)}, ${units(dy * left)}) scale(${1 + (from.size / to.size - 1) * left})`,
      // Whoever's feet are lower passes in front.
      zIndex: Math.round(1000 - to.up + (to.up - from.up) * left),
    });
    // On the boards it bows out, so two who trade places walk round each
    // other, not through.
    const bow = glides ? 0 : Math.sign(dx) * BOW;
    await this.play(this.element, [at(1), at(0.5, bow), at(0)], {
      duration,
      easing: glides ? "ease-in-out" : "linear",
    });
    this.look("front");
  }

  private async play(
    element: HTMLElement,
    frames: Keyframe[],
    timing: KeyframeAnimationOptions,
  ) {
    if (this.asleep) return;
    const move = element.animate(frames, timing);
    this.moves.add(move);
    // A move called off (rest) ends like any other: nobody waits for ever.
    await move.finished.catch(() => {});
    this.moves.delete(move);
  }
}
