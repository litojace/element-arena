import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import {
  heldPast,
  spreadPast,
  type Beside,
  type HeldMoment,
} from "../skins/effect-spread";

/**
 * What stands beside the Lobby's fighter makes way for its entrance or
 * victory (owner, 22 Dec 2026): a tap on the fighter in the middle plays
 * one, and while it is seen where the left menu or INVITE is, that one fades
 * out (themes/poster/lobby-stage-aside.css). A friend's entrance as they join
 * does the same to INVITE alone. The tabs over the fighter go for a scene that
 * stands where they are (scene-framing.ts). It only fades: every button stays in place,
 * takes taps and is read out.
 */
/** The fade out, in ms (lobby-stage-aside.css): done as the effect arrives. */
const FADE_OUT = 200;
/** Tapped again and again: how long after the last tap it waits, in ms. */
const TAP_REST = 700;
/** How far into INVITE's word a scene must come, from its side or from under
 *  it (rig units): not a brush, nor light on the floor at its foot. */
const BRUSH = 4;

/** The longest it waits for an effect on a slow stage, in times of the
 *  effect's own length: a stage that stands still never keeps it away. */
const SLOWEST = 2;

/** Where the fighter stands on the screen, and a rig unit's size there (px). */
export interface StagePoint {
  x: number;
  y: number;
  unit: number;
}

/** How the effect shows. */
export interface Showing {
  /** Its still version, which shows one moment of it. */
  held?: HeldMoment;
  /**
   * The clock of the stage that plays it, in ms. On a phone too slow for the
   * stage it runs behind the wall's (frame-time.ts), and what makes way comes
   * back by it, once the effect has cleared. Unset: the wall's.
   */
  clock?: () => number;
}

export interface StageAside {
  /** The fighter in the middle was tapped (it may only talk). */
  tapped(): void;
  /** After that tap, it plays this entrance or victory, at `at`. */
  makeWay(
    id: string | null | undefined,
    at: StagePoint,
    showing?: Showing,
  ): void;
  /** A friend at `at` arrives with this entrance: INVITE, in the row beside
   *  them, makes way. The menu stays: you did nothing to send it off. */
  friendArrives(id: string, at: StagePoint, showing?: Showing): void;
  /** Your fighter plays a scene taller than the room under the Lobby and
   *  Plaza tabs, for `seconds`: they make way. */
  tabsGo(seconds: number, clock?: () => number): void;
  /** Bring everything back, and leave it for the rest of this effect. */
  back(): void;
  destroy(): void;
}

/** Something beside the fighter that can make way. */
interface Neighbour {
  /** Its buttons: the pointer or the keyboard on them brings it back. */
  el: HTMLElement;
  /** The layer's class while it is away. */
  className: string;
  /** Whether a touch is on it, wherever it stood at the last effect. */
  touched(event: PointerEvent): boolean;
}

/** One that stands beside the fighter, for a wide scene to reach. */
interface BesideFighter extends Neighbour {
  /** Where it stands now; undefined when it isn't on the stage. */
  beside(at: StagePoint): Beside | undefined;
}
/** When an effect is seen where something stands, seconds from its start. */
interface Span {
  from: number;
  to: number;
}

/** A touch over before it could fade out: going would only be a blink. */
const isBrief = ({ from, to }: Span) =>
  Math.round((to - from) * 1000) <= FADE_OUT;

/** How long an effect that starts now still needs the place it takes for its
 *  first `ms` by its stage's `clock`. */
function placeNeeded(ms: number, clock: () => number) {
  const began = clock(),
    latest = performance.now() + ms * SLOWEST;
  return () => {
    const played = clock() - began;
    // Its stage began anew, with another fighter: the effect is gone.
    if (played < 0) return 0;
    return Math.min(ms - played, latest - performance.now());
  };
}

const wallClock = () => performance.now();

/** One neighbour's comings and goings. `layer`: carries its class, and hears
 *  the touches on it. */
function mountNeighbour(
  layer: HTMLElement,
  { el, className, touched }: Neighbour,
  lastTap: () => number,
) {
  let leaving: ReturnType<typeof setTimeout> | undefined,
    returning: ReturnType<typeof setTimeout> | undefined;
  /** When the last effect that reaches it started (ms). */
  let started = 0;
  /** When it goes (ms), and how long each effect still needs its place (ms).
   *  Two friends' entrances can overlap: it goes for the first and comes back
   *  after the last. */
  let goes = Infinity,
    needs: (() => number)[] = [];
  const needed = () => Math.max(0, ...needs.map((left) => left()));

  const away = () => layer.classList.add(className);
  const back = () => {
    clearTimeout(leaving);
    clearTimeout(returning);
    leaving = returning = undefined;
    goes = Infinity;
    needs = [];
    layer.classList.remove(className);
  };
  /** Back once every effect has cleared it; someone still tapping keeps it
   *  away. */
  const cleared = () => {
    const rest =
        lastTap() > started ? lastTap() + TAP_REST - performance.now() : 0,
      wait = Math.max(needed(), rest);
    if (wait > 0) returning = setTimeout(cleared, wait);
    else back();
  };
  // A touch where it is brings it back; the same touch goes on to the button
  // under it.
  const onPointer = (event: PointerEvent) => {
    if (returning && touched(event)) back();
  };
  layer.addEventListener("pointerdown", onPointer, true);
  el.addEventListener("pointerenter", back);
  el.addEventListener("focusin", back);
  addEventListener("resize", back);

  return {
    /** It goes while something is seen where it stands. */
    leave(past: Span, clock = wallClock) {
      // Someone going through it by keyboard keeps it.
      if (isBrief(past) || el.querySelector(":focus-visible")) return;
      clearTimeout(leaving);
      clearTimeout(returning);
      started = performance.now();
      goes = Math.min(goes, started + past.from * 1000 - FADE_OUT);
      needs.push(placeNeeded(past.to * 1000, clock));
      leaving = setTimeout(away, Math.max(0, goes - started));
      returning = setTimeout(cleared, needed());
    },
    back,
    destroy() {
      back();
      layer.removeEventListener("pointerdown", onPointer, true);
      el.removeEventListener("pointerenter", back);
      el.removeEventListener("focusin", back);
      removeEventListener("resize", back);
    },
  };
}

/** The same for one beside the fighter: it goes when a scene reaches it. */
function mountBeside(
  layer: HTMLElement,
  neighbour: BesideFighter,
  lastTap: () => number,
) {
  const one = mountNeighbour(layer, neighbour, lastTap);
  return {
    ...one,
    makeWay(
      id: string | null | undefined,
      at: StagePoint,
      { held, clock }: Showing = {},
    ) {
      const place = neighbour.beside(at),
        past =
          place && (held ? heldPast(id, place, held) : spreadPast(id, place));
      if (past) one.leave(past, clock);
    },
  };
}

/** The left menu, up to its slanted edge at the fighter's height. */
function leftMenu(layer: HTMLElement): BesideFighter {
  // Spans the slanted edge: its right side where the edge meets the top of
  // the screen, its left side where it meets the bottom.
  const edge = layer.querySelector<HTMLElement>(".lobby-menu-edge")!;
  let menuRight = 0;
  return {
    el: layer.querySelector<HTMLElement>(".lobby-rail")!,
    className: "is-menu-aside",
    beside(at) {
      const box = edge.getBoundingClientRect();
      menuRight =
        box.right -
        (box.height ? (box.width * (at.y - box.top)) / box.height : 0);
      return {
        side: "left",
        room: (at.x - menuRight) / at.unit,
        low: -Infinity,
        tall: Infinity,
      };
    },
    touched: (event) => event.clientX <= menuRight,
  };
}

/**
 * INVITE: right of the fighter alone, at the row's open end in a party. Its
 * plus and its word are what a scene must not cover: a glow on the floor
 * under them, or the empty rim of its round button, is no reason to go.
 */
function inviteSeat(layer: HTMLElement): BesideFighter {
  const el = layer.querySelector<HTMLElement>("#lobby-invite")!;
  return {
    el,
    className: "is-invite-aside",
    beside(at) {
      const word = el.querySelector("small")?.getBoundingClientRect();
      if (!word?.width) return undefined;
      const top = el.querySelector(".lobby-slot")!.getBoundingClientRect().top,
        left = (at.x - word.right) / at.unit,
        right = (word.left - at.x) / at.unit,
        height = (y: number) => (at.y - y) / at.unit + WORLD_ART.fighterFeet;
      return {
        side: left > right ? "left" : "right",
        room: Math.max(left, right) + BRUSH,
        low: height(word.bottom) + BRUSH,
        tall: height(top),
      };
    },
    touched: (event) => el.contains(event.target as Node | null),
  };
}

/** `tabs`: the switch between the Lobby and the Plaza, over the fighter. */
export function mountStageAside(
  layer: HTMLElement,
  tabs?: HTMLElement | null,
): StageAside {
  let lastTap = 0;
  const tapped = () => lastTap,
    invite = mountBeside(layer, inviteSeat(layer), tapped),
    beside = [mountBeside(layer, leftMenu(layer), tapped), invite],
    over =
      tabs &&
      mountNeighbour(
        tabs,
        { el: tabs, className: "is-tabs-aside", touched: () => true },
        tapped,
      ),
    all = over ? [...beside, over] : beside;
  return {
    tapped: () => void (lastTap = performance.now()),
    makeWay: (id, at, showing) =>
      beside.forEach((one) => one.makeWay(id, at, showing)),
    friendArrives: invite.makeWay,
    tabsGo: (seconds, clock) => over?.leave({ from: 0, to: seconds }, clock),
    back: () => all.forEach((one) => one.back()),
    destroy: () => all.forEach((one) => one.destroy()),
  };
}
