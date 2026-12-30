/**
 * Flies the story's map between the world and a land's trail (flight-path.ts
 * has the camera's way): one leg into the clouds, the page changes where
 * nothing else shows, one leg out of them. The world grows towards the land
 * and back; the pins and stops drop onto it and lift off it. The masthead
 * stays where it is.
 *
 * It knows nothing of the paintings: any world and any trail fits. Only
 * transforms and opacity move, sizes are read once a leg. Reduce motion: the
 * same clouds, still, fading in and out. Low graphics: half as many.
 */
import { lowGraphics } from "../../graphics-quality";
import { reducedMotion } from "../../reduced-motion";
import {
  BANKS,
  HALF,
  bankFrames,
  bankSeen,
  hazeFrames,
  type Bank,
} from "./flight-path";
import { pictureUrl } from "./world-pictures";

/** Into the clouds and out of them, in ms; at rest, only a fade. */
const AWAY = { ms: 560, easing: "cubic-bezier(0.4, 0, 0.85, 0.75)" };
const LANDING = { ms: 1000, easing: "cubic-bezier(0.25, 0.3, 0.5, 1)" };
const STILL = { away: 220, landing: 320 };
/** How large the world is where the clouds close over it. */
const WORLD_NEAR = 2.6;
/** How far the land comes to the middle of the screen, of the whole way. */
const TO_THE_MIDDLE = 0.8;
/** What is new may take this long to be ready behind the clouds. */
const READY_WAIT_MS = 3000;
/** Pins and stops land one after another, all within this much of a leg. */
const DROP = { from: 0.3, spread: 0.3, ms: 420 };

const PINS = ".ww-pins > *, .wt-view .wm-stop, .wt-token";
const PANELS = ".wm-card, .wt-chests, .wm-total";

export interface Flight {
  /** Still on the page it is leaving, which takes no more taps. */
  readonly leaving: boolean;
  /** Resolves once the clouds have parted (or the flight is called off). */
  readonly landed: Promise<void>;
  /** How deep the camera is now, 0 over the world to 1 at the trail. */
  depth(): number;
  /** Ends it here: the clouds go, whatever page is on stays. */
  cancel(): void;
}

export interface FlightPlan {
  layer: HTMLElement;
  /** Down to the trail, or up to the world. */
  down: boolean;
  /** The land the camera flies to or from: its pin on the world. */
  pin: string;
  /** The flight still landing: this one takes over where it is. */
  turning?: Flight;
  /** Changes the page; resolves once what is new can show whole. */
  swap(): Promise<unknown> | undefined;
}

const frame = () =>
  new Promise<void>((done) => requestAnimationFrame(() => done()));

function cloudsOver(layer: HTMLElement) {
  const banks = BANKS.filter((_, i) => !lowGraphics() || i % 4 < 2);
  const root = document.createElement("div");
  root.className = "wm-clouds";
  root.setAttribute("aria-hidden", "true");
  root.innerHTML = `<i class="wm-haze"></i>${banks
    .map(
      (b) =>
        `<img src="${pictureUrl(`flight-${b.picture}`)}" alt="" decoding="sync">`,
    )
    .join("")}`;
  layer.append(root);
  const [haze, ...pictures] = Array.from(root.children) as HTMLElement[];
  return {
    root,
    haze,
    banks: banks.map((bank, i) => ({ bank, el: pictures[i] })),
  };
}

/**
 * The world's transform for a camera at any depth, coming down on the land
 * under `pin`. Reads the world's layout once, before anything moves it.
 */
function worldCamera(core: HTMLElement, pin: string) {
  const at = core.querySelector<HTMLElement>(pin)?.style;
  const box = core.getBoundingClientRect();
  // The pin's spot off the core's middle, which the scale grows from.
  const off = (share: string | undefined, size: number) =>
    ((parseFloat(share ?? "") || 50) / 100 - 0.5) * size;
  const shift = (spot: number, middle: number, screen: number) =>
    (screen / 2 - middle - spot) * TO_THE_MIDDLE - (WORLD_NEAR - 1) * spot;
  const x = shift(
    off(at?.left, box.width),
    box.left + box.width / 2,
    window.innerWidth,
  );
  const y = shift(
    off(at?.top, box.height),
    box.top + box.height / 2,
    window.innerHeight,
  );
  return (depth: number) => {
    const near = Math.min(1, depth / HALF);
    return `translate(${Math.round(x * near)}px, ${Math.round(y * near)}px) scale(${1 + (WORLD_NEAR - 1) * near})`;
  };
}

export function flyThroughClouds(plan: FlightPlan): Flight {
  const { layer, down } = plan;
  const still = reducedMotion();
  const clouds = cloudsOver(layer);
  const start = plan.turning?.depth() ?? (down ? 0 : 1);
  const end = down ? 1 : 0;
  let running: Animation[] = [];
  let leaving = true;
  let over = false;
  /** The leg under way: its haze tells how far it is. */
  let leg = {
    from: start,
    to: start,
    clock: undefined as Animation | undefined,
  };
  let land!: () => void;
  const landed = new Promise<void>((done) => (land = done));

  const all = (selector: string) =>
    Array.from(layer.querySelectorAll<HTMLElement>(selector));
  // What the flight it takes over had only half shown goes from there.
  const shown = new Map(
    plan.turning
      ? all(`${PINS}, ${PANELS}`).map((el) => [
          el,
          getComputedStyle(el).opacity,
        ])
      : [],
  );
  plan.turning?.cancel();
  layer.classList.add("is-flying");
  const play = (
    el: HTMLElement,
    frames: Keyframe[],
    ms: number,
    easing: string,
    delay = 0,
  ) => {
    const a = el.animate(frames, { duration: ms, easing, delay, fill: "both" });
    running.push(a);
    return a;
  };

  function cancel() {
    if (over) return;
    over = true;
    leaving = false;
    for (const a of running) a.cancel();
    running = [];
    clouds.root.remove();
    layer.classList.remove("is-flying");
    land();
  }

  /** The clouds from one depth to another. */
  function through(from: number, to: number, ms: number, easing: string) {
    const clock = play(clouds.haze, hazeFrames(from, to), ms, easing);
    for (const { bank, el } of clouds.banks)
      play(el, bankFrames(bank, from, to), ms, easing);
    leg = { from, to, clock };
    return clock.finished;
  }

  /** What stands beside the painting: out early, in late, `aside` a little. */
  function panels(away: boolean, ms: number, aside = "0 0") {
    for (const el of all(PANELS)) {
      const on = { opacity: shown.get(el) ?? 1, translate: "0 0" };
      const off = { opacity: 0, translate: aside };
      play(
        el,
        away ? [on, off] : [off, on],
        ms * 0.5,
        "ease-out",
        away ? 0 : ms * 0.3,
      );
    }
  }

  /** The page under a camera going between two depths. */
  function page(from: number, to: number, ms: number, easing: string) {
    const away = to === HALF;
    const core = layer.querySelector<HTMLElement>(".ww-core");
    if (core) {
      const seen = worldCamera(core, plan.pin);
      const frames = [from, to].map((depth) => ({ transform: seen(depth) }));
      play(core, frames, ms, easing);
    }
    panels(away, ms, "20px 0");
    const pins = all(PINS);
    pins.forEach((el, i) => {
      if (away)
        return play(
          el,
          [{ opacity: shown.get(el) }, { opacity: 0, translate: "0 -14px" }],
          ms * 0.55,
          "ease-in",
        );
      // Only where it comes from: it lands as the page has it (a stop not yet
      // reached stays hidden until its own news plays, trail-arrival.ts).
      const delay = ms * (DROP.from + (DROP.spread * i) / pins.length);
      return play(
        el,
        [
          { opacity: 0, translate: "0 -26px" },
          { translate: "0 3px", offset: 0.7 },
          {},
        ],
        DROP.ms,
        "ease-out",
        delay,
      );
    });
  }

  /** What `start` sets going, waiting at its first frame. */
  function held(start: () => void) {
    const before = running.length;
    start();
    const waiting = running.slice(before);
    for (const a of waiting) a.pause();
    return waiting;
  }

  /** Reduce motion: the clouds as they are half way, fading in and out. */
  function hold() {
    clouds.haze.style.opacity = "1";
    for (const { bank, el } of clouds.banks)
      Object.assign(el.style, stillBank(bank));
  }
  const fade = (from: number, to: number, ms: number) =>
    play(clouds.root, [{ opacity: from }, { opacity: to }], ms, "ease-in-out")
      .finished;

  async function fly() {
    // Turned round in the air, the way into the clouds is shorter.
    const share = Math.max(0.35, Math.abs(HALF - start) / HALF);
    if (still) {
      hold();
      panels(true, STILL.away);
      await fade(0, 1, STILL.away);
    } else {
      page(start, HALF, AWAY.ms * share, AWAY.easing);
      await through(start, HALF, AWAY.ms * share, AWAY.easing);
    }
    if (over) return;
    const ready = plan.swap();
    leaving = false;
    // Clouds over the new page (a redraw empties the layer).
    layer.append(clouds.root);
    // What lands is held where it comes from: over the clouds it would show
    // whole while the paintings load, then start again from nothing.
    const landing = held(() => {
      if (still) panels(false, STILL.landing);
      else page(HALF, end, LANDING.ms, LANDING.easing);
    });
    await Promise.race([
      ready,
      new Promise((r) => setTimeout(r, READY_WAIT_MS)),
    ]);
    // Its first painting costs a frame or two: still behind the clouds.
    await frame();
    await frame();
    if (over) return;
    for (const a of landing) a.play();
    if (still) await fade(1, 0, STILL.landing);
    else await through(HALF, end, LANDING.ms, LANDING.easing);
    cancel();
  }
  // A cancelled animation's `finished` rejects: the flight was called off.
  void fly().catch((cause) => {
    if (over) return;
    console.error(
      `story map: the flight ${down ? "down to" : "up from"} ${plan.pin} broke off`,
      cause,
    );
    cancel();
  });

  return {
    get leaving() {
      return leaving;
    },
    landed,
    depth() {
      const progress = leg.clock?.effect?.getComputedTiming().progress ?? 0;
      return leg.from + (leg.to - leg.from) * progress;
    },
    cancel,
  };
}

function stillBank(bank: Bank) {
  const [{ transform }] = bankFrames(bank, HALF, HALF);
  return {
    transform: String(transform),
    opacity: String(bankSeen(bank, HALF).opacity),
  };
}
