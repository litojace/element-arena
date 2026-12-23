/**
 * One small Keeper on the stage (docs/den-keepers.md, "How they get about"):
 * a button at its place in the room, and how it changes view, turns and
 * travels. Every move is a transform or an opacity the compositor runs,
 * worked out before it starts (moves/ride.ts); nothing is done each frame.
 */
import { nameOf, type BodyId } from "./who";
import { act } from "./acts";
import { createCurtain } from "./curtain";
import { hopFrom, playGait, within } from "./gait-play";
import { HABITS, lasts } from "./habits";
import type { KeeperHabit } from "./habits/kit";
import { AIR_Y, depthOf } from "./moves/depth";
import { ALONG } from "./moves/gaits";
import { trackOf } from "./moves/paths";
import { sizeAt } from "./rooms/fits";
import { type Sample, type Stretch } from "./moves/ride";
import {
  gathering,
  HORNS_MS,
  opening,
  poursOf,
  swapOf,
  type Pictured,
} from "./moves/swaps";
import { createPosing } from "./posing";
import type { Way } from "./faces";
import { BODIES } from "./rooms/bodies";
import { restingView, type Slot } from "./rooms/slots";
import type { RoomMap } from "./rooms/types";
import { HIT } from "./size";
import { seatMarkup, sizeIn, VIEW_OF, viewsMarkup, type View } from "./views";

/** From its feet up to the middle of its body; on a wall it is the middle. */
const MIDDLE = 44;
/** So long before the end of its act it begins to stand, ms. */
const GETS_UP_EARLY = 100;
/** On its feet on its cloud before it lies down, ms. */
const STANDS_MS = 380;
/** Out, and in again, where nothing moves, ms. */
const FADES = { out: 420, in: 420 };
/**
 * The same as the stage changes: gone before a friend who comes in is to be
 * seen, and there again with them (lobby-screen.ts glide).
 */
const RESEATS = { out: 120, in: 300 };
/** Why it is held as it goes by a fade. */
const FADES_OUT = "fades out";

const px = (v: number) => Math.round(v * 100) / 100;
const flies = (id: BodyId) => ALONG[id] === "fly";

export function createPuppet(id: BodyId, room: RoomMap, box: HTMLElement) {
  const habit: KeeperHabit = HABITS[id],
    { seat } = habit;
  const el = document.createElement("button");
  el.type = "button";
  el.className = "dk";
  el.dataset.keeper = id;
  el.setAttribute("aria-label", nameOf(id));
  el.innerHTML = `<span class="dk-at"><span class="dk-ground"></span><span class="dk-hop">${viewsMarkup(id)}</span></span>`;
  el.style.width = `${HIT.w}px`;
  el.style.height = `${HIT.h}px`;
  el.style.left = `${-HIT.w / 2}px`;
  const feet = el.querySelector<HTMLElement>(".dk-at")!,
    hop = el.querySelector<HTMLElement>(".dk-hop")!,
    ground = feet.querySelector<HTMLElement>(".dk-ground")!;
  feet.style.left = `${HIT.w / 2}px`;
  /** What stays on the floor without it: a flier's shade, its empty place. */
  const left = document.createElement("span");
  left.className = flies(id) ? "dk-ground is-far" : "dk-seat";
  const leaves = flies(id) || seat !== undefined;
  if (seat)
    left.innerHTML = `<span class="dk-ground"></span><span class="dk-group">${seatMarkup(id, seat)}</span>`;
  if (leaves) box.append(left);
  box.append(el);

  const views = new Map(
    Array.from(el.querySelectorAll<HTMLElement>(".dk-view")).map(
      (v) => [v.dataset.view as View, v] as const,
    ),
  );
  const viewOf = (name: View) => {
    const found = views.get(name);
    if (!found) throw new Error(`den keepers: ${id} has no view ${name}`);
    return found;
  };
  /** The view on show, and which way it looks (1: as painted, to the right). */
  let shown: View | null = null,
    dir: Way = 1;
  /** Its trip's animations: held and let go together. */
  let going: Animation[] = [];
  const holds = new Set<string>();
  function hold(why: string) {
    holds.add(why);
    for (const a of going) if (a.playState === "running") a.pause();
  }
  let trip = 0,
    gone = false;

  /** Where it was last at rest. */
  let here: Slot | undefined;
  /** The only way its face shows there; undefined: either. */
  let only: Way | undefined;
  /** Where the place it keeps stands, a tub or a cloud, and how turned. */
  let home: string | undefined,
    homeWay: Way = 1;
  /** Its button and drawing round its feet, or round its middle on a wall. */
  const stand = (onWall: boolean) => {
    const up = onWall ? 0 : MIDDLE;
    el.style.top = `${-HIT.h / 2 - up}px`;
    el.style.transformOrigin = `${HIT.w / 2}px ${HIT.h / 2 + up}px`;
    feet.style.top = `${HIT.h / 2 + up}px`;
    el.classList.toggle("is-on-wall", onWall);
  };
  const flat = (view: View | null) => view === "wall" || view === "peek";
  const placed = (x: number, y: number) =>
    `translate(${px(x)}px, ${px(y)}px) scale(${px(sizeAt(y))})`;
  const shadow = (x: number, y: number) =>
    `translate(${px(x)}px, ${AIR_Y}px) scale(${px(1 - (AIR_Y - y) / 620)})`;
  const put = (x: number, y: number) => {
    el.style.transform = placed(x, y);
    if (flies(id)) left.style.transform = shadow(x, y);
  };
  const looks = (view: HTMLElement, to: Way, down = 0) => {
    const name = view.dataset.view as View;
    view.style.transform = `translateY(${px(down)}px)${to < 0 && !flat(name) ? " scaleX(-1)" : ""}`;
  };

  const animate = (
    target: HTMLElement,
    frames: Keyframe[],
    ms: number,
    easing = "linear",
  ) => {
    const a = target.animate(frames, { duration: ms, easing });
    a.finished.catch(() => {});
    return a;
  };
  /** Played for its trip: held with it. */
  const ride = (target: HTMLElement, frames: Keyframe[], ms: number) => {
    const a = animate(target, frames, ms);
    going.push(a);
    if (holds.size) a.pause();
    return a;
  };

  /** Another picture of it, at once; `null` is none at all. */
  function show(to: View | null, way: Way = dir) {
    if (seat && shown === "rest" && to !== "rest") leaveSeat();
    if (shown) viewOf(shown).classList.remove("is-on");
    dir = way;
    shown = to;
    el.dataset.view = to ?? "away";
    if (!to) return;
    looks(viewOf(to), way);
    viewOf(to).classList.add("is-on");
    if (seat && to === "rest") takeSeat();
  }
  /** How high it stands: on its cloud, or on the floor. */
  let lift = 0;
  const up = (by: number) => `translateY(${px(-by)}px)`;
  const raise = (by: number) => {
    lift = by;
    hop.style.transform = by ? up(by) : "";
  };
  const wait = (ms: number) =>
    // An animation, so it stops when the Lobby is covered (hold()).
    ride(feet, [{ opacity: 1 }, { opacity: 1 }], ms).finished;

  const pose = createPosing({ id, habit, hop, viewOf, lift: () => lift, ride });
  const pictured = (view: View, over: number): Pictured => ({
    view,
    lift: over,
    ...sizeIn(id, view),
  });

  /**
   * To a view, looking one way: it gathers, is the other, and opens out. In
   * the place it keeps it turns by itself (`looks`), the place doesn't.
   */
  async function turn(to: View, way: Way, looks: Way = 1) {
    if (to === shown && way === dir) return;
    if (!shown) return show(to, way);
    const from = shown,
      off = seat && from === "rest" && to !== "rest",
      on = seat && to === "rest" && from !== "rest",
      over = on ? 0 : off ? seat.top : lift,
      { gathers, opens, ms } = swapOf(
        pictured(from, lift),
        pictured(to, over),
        off || on,
      ),
      horned = way !== dir && hornsOf(from).length > 0;
    if (horned) await horns(from, "in", ms.gather);
    const letGo = await pose(from, gathers, ms.gather, {
      looks: off ? looks : 1,
      ...(off && { under: "goes" }),
    });
    show(to, way);
    const out = horned ? horns(to, "out", ms.open) : undefined;
    // Called off, the pose under way beside it says so.
    out?.catch(() => {});
    const opened = pose(to, opens, ms.open, {
      looks: on ? looks : 1,
      ...(on && { under: "comes" }),
    });
    letGo();
    const done = await opened;
    // Turned in the place it keeps, it holds that till it turns back.
    if (on && looks < 0) (await turnInPlace(-1, 1))();
    done();
    await out;
  }
  /** Round in its tub: only itself. Returns how to let go of it. */
  async function turnInPlace(from: Way, to: Way) {
    const whole = pictured("rest", 0),
      { gathers, opens, ms } = swapOf(whole, whole);
    const letGo = await pose("rest", gathers, ms.gather, { looks: from }),
      turned = pose("rest", opens, ms.open, { looks: to });
    letGo();
    return turned;
  }
  const hornsOf = (view: View) =>
    Array.from(
      viewOf(view).querySelectorAll<HTMLElement>('[data-part$="horns"]'),
    );
  /** Behind its head, and there they stay while it turns; or out again. */
  async function horns(view: View, way: "in" | "out", turns: number) {
    const out = { transform: "none", easing: "ease-in-out" },
      inside = { transform: "scale(0.35, 0.25)", easing: "ease-in-out" },
      ms = HORNS_MS + turns,
      frames =
        way === "in"
          ? [out, { ...inside, offset: HORNS_MS / ms }, inside]
          : [inside, { ...inside, offset: turns / ms }, out];
    for (const el of hornsOf(view)) animate(el, frames, ms);
    await wait(way === "in" ? HORNS_MS : ms);
  }

  /** From the floor onto the wall, or back: it turns where it is. */
  async function mount(stretch: Stretch, next: View | null, way: Way) {
    const [a] = stretch.samples,
      b = stretch.samples[stretch.samples.length - 1],
      up = !flat(shown),
      foot = up ? a : b,
      middle = up ? b : a,
      onFloor = up ? shown : next;
    if (!onFloor) return;
    const { pool, stain } = poursOf(
      { view: onFloor, ...sizeIn(id, onFloor) },
      sizeIn(id, "wall"),
      foot.y - middle.y,
    );
    const stained = viewOf("wall").querySelector<HTMLElement>(".dk-in")!,
      grown = [
        {
          transform: `translateY(${px(stain.y)}px) scale(${stain.sx.toFixed(3)}, ${stain.sy.toFixed(3)})`,
          easing: "ease-in-out",
        },
        { transform: "none", easing: "ease-in-out" },
      ],
      pours = stretch.ms * 0.4,
      climbs = stretch.ms - pours;
    if (up) {
      // Its shade stays on the floor: gone before it is on the wall.
      ride(ground, [{ opacity: 1 }, { opacity: 0 }], pours);
      const letGo = await pose(onFloor, gathering(pool), pours);
      stand(true);
      el.style.zIndex = String(Math.round(middle.y));
      put(middle.x, middle.y);
      show("wall");
      const grows = ride(stained, grown, climbs);
      letGo();
      await grows.finished;
      return;
    }
    const sinks = ride(stained, [...grown].reverse(), climbs);
    sinks.effect!.updateTiming({ fill: "forwards" });
    await sinks.finished;
    stand(false);
    put(foot.x, foot.y);
    show(onFloor, way);
    const opens = pose(onFloor, opening(pool), pours);
    sinks.cancel();
    (await opens)();
  }

  /** Along one stretch, in the view that goes that way; `onto` its seat. */
  async function along(stretch: Stretch, onto = false) {
    const { samples, ms, way, length } = stretch,
      last = samples[samples.length - 1];
    el.style.zIndex = String(depthOf(stretch));
    put(last.x, last.y);
    const frames = (where: (x: number, y: number) => string) =>
      samples.map((s) => ({ offset: within(s.t), transform: where(s.x, s.y) }));
    const move = ride(el, frames(placed), ms);
    if (way === "fly") ride(left, frames(shadow), ms);
    const off = lift > 0;
    raise(onto ? (seat?.top ?? 0) : 0);
    const height =
      seat && (off || lift)
        ? (s: Sample) => hopFrom(seat, off ? s.gone : length - s.gone, length)
        : undefined;
    if (shown)
      playGait({
        id,
        stretch,
        view: viewOf(shown),
        hop,
        ground,
        height,
        ride,
      });
    else if (way !== "hide")
      throw new Error(`den keepers: ${id} goes ${way} unseen`);
    await move.finished;
  }
  const facing = (s: Stretch): Way => {
    const dx = s.samples[s.samples.length - 1].x - s.samples[0].x;
    return Math.abs(dx) < 2 ? dir : dx < 0 ? -1 : 1;
  };
  const curtain = views.has("peek")
    ? createCurtain({
        room,
        peek: viewOf("peek"),
        wall: viewOf("wall"),
        tall: BODIES[id].flat?.h ?? 0,
        ride,
      })
    : undefined;

  /** At a place, at once, looking one way: what it keeps is turned with it. */
  function restLooking(slot: Slot, way: Way) {
    trip++;
    here = slot;
    el.classList.remove("is-going");
    for (const a of going) a.cancel();
    going = [];
    holds.delete(FADES_OUT);
    if (seat) {
      home = slot.id;
      homeWay = way;
      left.querySelector<HTMLElement>(".dk-group")!.style.transform =
        way < 0 ? "scaleX(-1)" : "";
      left.classList.remove("is-on");
    }
    raise(0);
    const view = restingView(slot, home);
    stand(flat(view));
    if (view === "peek") curtain!.at(slot);
    for (const v of views.values()) v.classList.remove("is-on");
    dir = way;
    shown = view;
    el.dataset.view = view;
    looks(viewOf(view), way);
    viewOf(view).classList.add("is-on");
    el.style.zIndex = String(flies(id) ? AIR_Y : Math.round(slot.y));
    put(slot.x, slot.y);
  }
  /** The way it is turning to where it stands, while it does. */
  let turnsTo: Way | undefined;
  async function turning<T>(way: Way, turned: Promise<T>) {
    turnsTo = way;
    return turned.finally(() => {
      turnsTo = undefined;
    });
  }
  /** The way it looks, or will in a moment. */
  const wayNow = () => (seat ? homeWay : (turnsTo ?? dir));
  /** The way it looks at rest at a place where it may only look `looks`. */
  const wayAt = (looks: Way | undefined) => looks ?? wayNow();

  /** Asked later: is it still where it is now, not off nor put elsewhere? */
  function untilMoved() {
    const mine = trip;
    return () => !gone && mine === trip;
  }

  /** Not on the stage: it has no place there now. */
  let away = false;
  function setAway(is: boolean) {
    away = is;
    for (const e of leaves ? [el, left] : [el])
      e.style.display = is ? "none" : "";
  }
  /** Out by a fade, and in at `slot`, if there is one; false: called off. */
  async function fades(
    slot: Slot | undefined,
    way: Way,
    ms: { out: number; in: number },
  ) {
    const mine = ++trip,
      off = () => gone || mine !== trip,
      // What it leaves on the floor goes with it.
      drawn = leaves ? [feet, left] : [feet],
      fade = (from: number, to: number, ms: number) =>
        Promise.all(
          drawn.map((d) => {
            const a = animate(d, [{ opacity: from }, { opacity: to }], ms);
            return a.finished;
          }),
        );
    if (!away && ms.out) {
      // Held till it is put there: what ended in the same frame as the fade
      // would go on from there, and turn it round again.
      hold(FADES_OUT);
      await fade(1, 0, ms.out);
    }
    if (off()) return false;
    setAway(!slot);
    if (!slot) return true;
    restLooking(slot, way);
    // It isn't there before it is seen: the next one waits for that.
    const there = trip;
    await fade(0, 1, ms.in);
    return !gone && there === trip;
  }

  /** The whole trip; true once it is there, false when it was called off. */
  async function travel(stretches: readonly Stretch[], to: Slot, looks?: Way) {
    const mine = ++trip;
    only = undefined;
    holds.delete(FADES_OUT);
    el.classList.add("is-going");
    const off = () => gone || mine !== trip;
    going = [];
    if (stretches.some((s) => s.way === "scoot")) home = to.id;
    try {
      for (const [i, stretch] of stretches.entries()) {
        const next = stretches[i + 1];
        going = [];
        if (stretch.way === "mount") {
          const after = next && next.way !== "mount" ? VIEW_OF[next.way] : null;
          await mount(
            stretch,
            after ?? restingView(to, home),
            next ? facing(next) : dir,
          );
        } else if (stretch.way === "hide") {
          await hide();
          await along(stretch);
          await comeOut(next ? undefined : to);
        } else {
          const view = VIEW_OF[stretch.way]!;
          // Off with the place itself it stays as it lies there.
          if (stretch.way !== "scoot") {
            const way = flat(view) ? dir : facing(stretch);
            const turned =
              seat && shown === "rest" ? await getUp(way) : undefined;
            if (off()) return false;
            await turn(view, way, turned ? -1 : 1);
            turned?.();
          }
          if (off()) return false;
          await along(stretch, !next && to.id === home);
        }
        if (off()) return false;
      }
      going = [];
      const view = restingView(to, home);
      here = to;
      only = looks;
      const turns = only !== undefined && only !== dir && !flat(view);
      if (shown !== view || turns) await settle(view);
      if (off()) return false;
      el.style.zIndex = String(flies(id) ? AIR_Y : Math.round(to.y));
      going = [];
      return true;
    } catch (error) {
      // Called off: rest() or remove() cancelled what was playing.
      if (off()) return false;
      throw error;
    } finally {
      if (!off()) el.classList.remove("is-going");
    }
  }
  /** Behind the curtain: from its edge, or in under the hem. */
  async function hide() {
    if (shown === "peek") await curtain!.slip("in");
    else {
      const uncut = await curtain!.tuck("in");
      show(null);
      return uncut();
    }
    show(null);
  }
  /** Out again: looking past the edge at `slot`, or down from the hem. */
  async function comeOut(slot?: Slot) {
    if (slot) {
      curtain!.at(slot);
      show("peek", 1);
      return curtain!.slip("out");
    }
    show("wall");
    (await curtain!.tuck("out"))();
  }
  /**
   * Out of the place it keeps: up on it, or round in it to where it goes.
   * Returns how to let go of that turn, if it had to.
   */
  async function getUp(way: Way) {
    if (seat?.up) {
      act(el, seat.up);
      // It is another picture before the act has quite ended.
      await wait(lasts(habit.acts[seat.up]) - GETS_UP_EARLY);
      return undefined;
    }
    return way !== homeWay ? turnInPlace(1, -1) : undefined;
  }
  /** As it is at a place, there: in its tub or on its cloud it looks out. */
  async function settle(view: View) {
    if (!seat || view !== "rest") return turn(view, only ?? dir);
    // It stands on its cloud: round first, a moment, and down.
    if (seat.up) {
      await turn(shown!, homeWay);
      await wait(STANDS_MS);
    }
    await turn(view, homeWay, dir === homeWay ? 1 : -1);
  }
  /** The loop its place goes on with, whoever is in it. */
  const breath = (of: HTMLElement) =>
    of.querySelector(".dk-doze")?.getAnimations()[0];
  const inTime = (one: HTMLElement, other: HTMLElement) => {
    const from = breath(one),
      to = breath(other);
    if (from && to) to.currentTime = from.currentTime;
  };
  /** The tub, or the cloud, stays; it stands in it, then behind it. */
  function leaveSeat() {
    left.style.transform = el.style.transform;
    left.style.zIndex = el.style.zIndex;
    left.classList.add("is-on");
    inTime(viewOf("rest"), left);
    el.style.zIndex = String(trackOf(here!, room));
    raise(seat?.top ?? 0);
  }
  /** Back in it: it gives a little, and is still. */
  function takeSeat() {
    if (!left.classList.contains("is-on")) return;
    raise(0);
    const view = viewOf("rest"),
      floats = left.querySelector(".dk-float");
    inTime(left, view);
    if (floats) {
      const from = getComputedStyle(floats).transform;
      animate(
        view.querySelector<HTMLElement>(".dk-in")!,
        [
          { transform: from, easing: "ease-out" },
          { transform: "translateY(3px) scale(1.02, 0.95)", offset: 0.4 },
          { transform: "none" },
        ],
        520,
      );
    }
    left.classList.remove("is-on");
    el.style.zIndex = left.style.zIndex;
  }

  return {
    el,
    id,
    /** At a place, at once: how the den opens. */
    rest(slot: Slot, looks?: Way) {
      only = looks;
      restLooking(slot, looks ?? 1);
    },
    travel,
    /** The same up to a friend, from its own place: it isn't at one there. */
    async callsBy(stretches: readonly Stretch[], own: Slot) {
      const there = await travel(stretches, own);
      if (there) here = undefined;
      return there;
    },
    /** The stage has no place for it, from the start. */
    leaves: () => setAway(true),
    /** Turn to look at something, where it stands. */
    async face(x: number, from: number) {
      const way = x < from ? -1 : 1;
      if (seat || shown !== "rest" || Math.abs(x - from) < 12) return;
      if (only && way !== only) return;
      await turning(way, turn("rest", way)).catch(() => {});
    },
    /** Gone by a fade and there again, elsewhere: no move. */
    fadeTo(slot: Slot, looks?: Way) {
      only = looks;
      return fades(slot, wayAt(looks), FADES);
    },
    /** The same where it is, turned round, or to look `way`. */
    async fadeRound(way: Way = dir === 1 ? -1 : 1) {
      // What it keeps, or what hangs on a wall, has no other side.
      if (seat || shown !== "rest" || way === dir) return true;
      if (only && way !== only) return true;
      return turning(way, fades(here!, way, FADES));
    },
    /**
     * The stage has changed: at another place, or nowhere, all at once. When
     * the room itself is another in one frame (`cut`), it is nowhere first.
     * Where it was, it is only turned round, if a friend is before its face.
     */
    async reseat(slot: Slot | undefined, looks: Way | undefined, cut: boolean) {
      const way = wayAt(looks),
        // Off from there already, it is brought back.
        travels = el.classList.contains("is-going"),
        stays = !away && !travels && slot !== undefined && slot.id === here?.id;
      only = looks;
      if (stays && way === wayNow()) return true;
      return fades(slot, way, cut ? { ...RESEATS, out: 0 } : RESEATS);
    },
    /** Where it is for a while, between two stretches; false: called off. */
    async stays(ms: number) {
      const isStillThere = untilMoved();
      await wait(ms).catch(() => {});
      return isStillThere();
    },
    untilMoved,
    travelling: () => going.length > 0,
    /** Hold its trip where it is, for a reason; it goes on when none is left. */
    hold,
    release(why: string) {
      if (!holds.delete(why) || holds.size) return;
      for (const a of going) if (a.playState === "paused") a.play();
    },
    remove() {
      gone = true;
      for (const a of going) a.cancel();
      if (leaves) left.remove();
      el.remove();
    },
  };
}
export type Puppet = ReturnType<typeof createPuppet>;
