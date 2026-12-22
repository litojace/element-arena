/**
 * One small Keeper on the stage (docs/den-keepers.md, "How they get about"):
 * a button at its place in the room, and how it changes view, turns and
 * travels. Every move is a transform or an opacity the compositor runs,
 * worked out before it starts (moves/ride.ts); nothing is done each frame.
 */
import { nameOf, type BodyId } from "./who";
import { act } from "./acts";
import { hopFrom, playGait, within } from "./gait-play";
import { HABITS, lasts } from "./habits";
import type { KeeperHabit } from "./habits/kit";
import { AIR_Y, depthOf, TRACK_Y } from "./moves/depth";
import { ALONG } from "./moves/gaits";
import { sizeAt, type Point } from "./moves/paths";
import type { Stretch } from "./moves/ride";
import { HORNS_MS, POURS_UP, swapOf, type Shape } from "./moves/swaps";
import { turnsAt } from "./pictures";
import { BODIES } from "./rooms/bodies";
import { restingView, type Slot } from "./rooms/slots";
import type { RoomMap } from "./rooms/types";
import { HIT } from "./size";
import { seatMarkup, VIEW_OF, viewsMarkup, type View } from "./views";

/** From its feet up to the middle of its body; on a wall it is the middle. */
const MIDDLE = 44;
/** So long before the end of its act it begins to stand, ms. */
const GETS_UP_EARLY = 100;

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
    left.innerHTML = `<span class="dk-ground"></span>${seatMarkup(id, seat)}`;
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
    dir: 1 | -1 = 1;
  /** Its trip's animations: held and let go together. */
  let going: Animation[] = [];
  const holds = new Set<string>();
  let trip = 0,
    gone = false;

  /** Where the place it keeps stands: a tub, a cloud. */
  let home: string | undefined;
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
  const looks = (view: HTMLElement, to: 1 | -1, down = 0) => {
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
  const ride = (target: HTMLElement | null, frames: Keyframe[], ms: number) => {
    if (!target) return undefined;
    const a = animate(target, frames, ms);
    going.push(a);
    if (holds.size) a.pause();
    return a;
  };

  /** Another picture of it, at once; `null` is none at all. */
  function show(to: View | null, way: 1 | -1 = dir) {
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
    ride(feet, [{ opacity: 1 }, { opacity: 1 }], ms)!.finished;

  /**
   * What of it gathers and opens: all of it, but for the tub or the cloud it
   * is in. Each about its feet, wherever its own pivot is.
   */
  const changing = (view: View): { body: HTMLElement; about: Point }[] =>
    seat && view === "rest"
      ? seat.rises.map((name) => ({
          body: viewOf(view).querySelector<HTMLElement>(
            `[data-part="${name}"]`,
          )!,
          about: turnsAt(id, name, habit.pivots?.[name]),
        }))
      : [{ body: hop, about: [0, 0] }];
  const shaped = ({ sx, sy, y = 0 }: Shape, [ax, ay]: Point) =>
    `translate(${px((sx - 1) * ax)}px, ${px((sy - 1) * ay + y - lift)}px) scale(${sx}, ${sy})`;
  /** The picture on show gathers up, or opens out; returns how to let go. */
  async function shape(to: "gathers" | "opens", s: Shape, ms: number) {
    const played = changing(shown!).map(({ body, about }) => {
      const whole = shaped({ sx: 1, sy: 1 }, about),
        drawn = shaped(s, about),
        over = shaped({ sx: 1.05, sy: 0.97 }, about);
      const a = ride(
        body,
        to === "gathers"
          ? [{ transform: whole, easing: "ease-in" }, { transform: drawn }]
          : [
              { transform: drawn, easing: "ease-out" },
              { transform: over, offset: 0.65, easing: "ease-in-out" },
              { transform: whole },
            ],
        ms,
      )!;
      // It holds what it has come to until the next picture is there.
      a.effect!.updateTiming({ fill: "forwards" });
      return a;
    });
    await Promise.all(played.map((a) => a.finished));
    return () => played.forEach((a) => a.cancel());
  }

  /** To a view, looking one way: it gathers, is the other, and opens out. */
  async function turn(to: View, way: 1 | -1) {
    if (to === shown && way === dir) return;
    if (!shown) return show(to, way);
    const { gathers, opens, ms } = swapOf(shown, to),
      horned = way !== dir && hornsOf(shown).length > 0;
    if (horned) await horns(shown, "in", ms.gather);
    const letGo = await shape("gathers", gathers, ms.gather);
    show(to, way);
    const out = horned && horns(to, "out", ms.open);
    const opened = shape("opens", opens, ms.open);
    letGo();
    (await opened)();
    await out;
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
  async function mount(stretch: Stretch, next: View | null, way: 1 | -1) {
    const [a] = stretch.samples,
      b = stretch.samples[stretch.samples.length - 1],
      up = !flat(shown),
      wall = viewOf("wall"),
      foot = up ? a : b,
      middle = up ? b : a,
      down = foot.y - middle.y;
    const wallIn = wall.querySelector<HTMLElement>(".dk-in")!,
      grown = [
        { transform: `translateY(${px(down * 0.7)}px) scale(0.9, 0.3)` },
        { transform: "none" },
      ],
      pours = stretch.ms * 0.35,
      climbs = stretch.ms - pours;
    if (up) {
      const letGo = await shape("gathers", POURS_UP, pours);
      stand(true);
      el.style.zIndex = String(Math.round(middle.y));
      put(middle.x, middle.y);
      show("wall");
      const grows = ride(wallIn, grown, climbs)!;
      letGo();
      await grows.finished;
      return;
    }
    if (!next) return;
    const sinks = ride(wallIn, [...grown].reverse(), climbs)!;
    sinks.effect!.updateTiming({ fill: "forwards" });
    await sinks.finished;
    stand(false);
    put(foot.x, foot.y);
    show(next, way);
    sinks.cancel();
    (await shape("opens", POURS_UP, pours))();
  }

  /** Along one stretch, in the view that goes that way; `onto` its seat. */
  async function along(stretch: Stretch, onto = false) {
    const { samples, ms, way } = stretch,
      last = samples[samples.length - 1],
      free = way === "fly";
    el.style.zIndex = String(depthOf(stretch));
    put(last.x, last.y);
    const frames = (where: (x: number, y: number) => string) =>
      samples.map((s) => ({ offset: within(s.t), transform: where(s.x, s.y) }));
    const move = ride(el, frames(placed), ms)!;
    if (free) ride(left, frames(shadow), ms);
    if (shown)
      playGait({ id, stretch, view: viewOf(shown), hop, ground, ride });
    else if (way !== "hide")
      throw new Error(`den keepers: ${id} goes ${way} unseen`);
    const off = lift;
    raise(onto ? (seat?.top ?? 0) : 0);
    if (lift || off)
      ride(
        hop,
        samples.map((s) => ({
          offset: within(s.t),
          transform: up(
            off ? hopFrom(off, s.gone) : hopFrom(lift, stretch.length - s.gone),
          ),
        })),
        ms,
      );
    await move.finished;
  }
  const facing = (s: Stretch): 1 | -1 => {
    const dx = s.samples[s.samples.length - 1].x - s.samples[0].x;
    return Math.abs(dx) < 2 ? dir : dx < 0 ? -1 : 1;
  };
  /** The curtain's edge it looks out past, round its own place. */
  function peekAt({ x, y, surface }: Slot) {
    const view = viewOf("peek"),
      edge = room.objects.find((o) => o.id === surface.on)?.edge;
    if (!edge) throw new Error(`den keepers: ${surface.id} has no edge`);
    const line = edge.points.map(
      ([ex, ey]) => `${px(ex - x)}px ${px(ey - y)}px`,
    );
    const out = edge.side * 200,
      [first] = edge.points,
      last = edge.points[edge.points.length - 1];
    view.style.clipPath = `polygon(${[...line, `${out}px ${px(last[1] - y)}px`, `${out}px ${px(first[1] - y)}px`].join()})`;
    const body = view.querySelector<HTMLElement>(".dk-in")!,
      seen = `translate(${edge.side * 4}px, 38px) rotate(${edge.side * 16}deg)${edge.side < 0 ? " scaleX(-1)" : ""}`,
      behind = `translate(${edge.side * -52}px, 44px) rotate(${edge.side * 6}deg)${edge.side < 0 ? " scaleX(-1)" : ""}`;
    body.style.transform = seen;
    return { body, seen, behind };
  }

  /** At a place, at once: how the den opens. */
  function rest(slot: Slot, way: 1 | -1 = 1) {
    trip++;
    el.classList.remove("is-going");
    for (const a of going) a.cancel();
    going = [];
    if (seat) {
      home = slot.id;
      left.classList.remove("is-on");
    }
    raise(0);
    const view = restingView(slot, home);
    stand(flat(view));
    if (view === "peek") peekAt(slot);
    for (const v of views.values()) v.classList.remove("is-on");
    dir = way;
    shown = view;
    el.dataset.view = view;
    looks(viewOf(view), way);
    viewOf(view).classList.add("is-on");
    el.style.zIndex = String(flies(id) ? AIR_Y : Math.round(slot.y));
    put(slot.x, slot.y);
  }

  /** The whole trip; true once it is there, false when it was called off. */
  async function travel(stretches: readonly Stretch[], to: Slot) {
    const mine = ++trip;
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
          if (shown === "peek") await slip("in");
          else await tuck("in");
          await along(stretch);
          if (!next) await look(to);
          else await tuck("out");
        } else {
          const view = VIEW_OF[stretch.way]!;
          // Off with the place itself it stays as it lies there.
          if (stretch.way !== "scoot") {
            if (seat && shown === "rest") await getUp();
            if (off()) return false;
            await turn(view, flat(view) ? dir : facing(stretch));
          }
          if (off()) return false;
          await along(stretch, !next && to.id === home);
        }
        if (off()) return false;
      }
      going = [];
      const view = restingView(to, home);
      if (shown !== view) await turn(view, view === "rest" && home ? 1 : dir);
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
  /** Out from behind the curtain, or back. */
  async function slip(way: "in" | "out", slot?: Slot) {
    const body = viewOf("peek").querySelector<HTMLElement>(".dk-in")!,
      seen = body.style.transform,
      behind = slot ? peekAt(slot).behind : (body.dataset.behind ?? seen);
    body.dataset.behind = behind;
    const frames = [{ transform: behind }, { transform: seen }];
    const a = ride(body, way === "out" ? frames : frames.reverse(), 620);
    await a!.finished;
    if (way === "in") show(null);
  }
  /** Under the hem right over it, or out again: nothing of it above the hem. */
  async function tuck(way: "in" | "out") {
    const view = viewOf("wall"),
      body = view.querySelector<HTMLElement>(".dk-in")!,
      half = (BODIES[id].flat?.h ?? 0) / 2,
      frames = [
        { transform: "none" },
        { transform: `translateY(${-2 * half - 24}px)` },
      ];
    view.style.clipPath = `polygon(-200px ${-half}px, 200px ${-half}px, 200px 200px, -200px 200px)`;
    if (way === "out") show("wall");
    await ride(body, way === "in" ? frames : frames.reverse(), 560)!.finished;
    if (way === "in") show(null);
    view.style.clipPath = "";
  }
  async function look(slot: Slot) {
    peekAt(slot);
    show("peek", 1);
    await slip("out", slot);
  }
  async function getUp() {
    if (!seat?.up) return;
    act(el, seat.up);
    // It is another picture before the act has quite ended.
    await wait(lasts(habit.acts[seat.up]) - GETS_UP_EARLY);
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
    el.style.zIndex = String(TRACK_Y);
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
    rest,
    travel,
    /** Turn to look at something, where it stands. */
    async face(x: number, from: number) {
      if (seat || shown !== "rest" || Math.abs(x - from) < 12) return;
      await turn("rest", x < from ? -1 : 1).catch(() => {});
    },
    /** Where it is for a while, between two stretches; false: called off. */
    async stays(ms: number) {
      const mine = trip;
      await wait(ms).catch(() => {});
      return !gone && mine === trip;
    },
    travelling: () => going.length > 0,
    /** Hold its trip where it is, for a reason; it goes on when none is left. */
    hold(why: string) {
      holds.add(why);
      for (const a of going) if (a.playState === "running") a.pause();
    },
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
