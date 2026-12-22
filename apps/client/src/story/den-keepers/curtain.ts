/**
 * Ink behind a curtain (docs/den-keepers.md, "Who can be where"): it looks
 * out past the curtain's edge, slips back behind it, and tucks itself in
 * under the hem. Only ever what the cloth leaves in sight.
 */
import type { Slot } from "./rooms/slots";
import type { RoomMap } from "./rooms/types";

const px = (v: number) => Math.round(v * 100) / 100;
const SLIPS_MS = 620,
  TUCKS_MS = 560;

export interface CurtainOf {
  room: RoomMap;
  peek: HTMLElement;
  wall: HTMLElement;
  /** How tall it is on a wall. */
  tall: number;
  ride: (target: HTMLElement, frames: Keyframe[], ms: number) => Animation;
}

export function createCurtain({ room, peek, wall, tall, ride }: CurtainOf) {
  const inside = (view: HTMLElement) =>
    view.querySelector<HTMLElement>(".dk-in")!;
  const body = inside(peek);
  let seen = "",
    behind = "";
  return {
    /** The edge it looks out past, round its own place. */
    at({ x, y, surface }: Slot) {
      const edge = room.objects.find((o) => o.id === surface.on)?.edge;
      if (!edge) throw new Error(`den keepers: ${surface.id} has no edge`);
      const line = edge.points.map(
        ([ex, ey]) => `${px(ex - x)}px ${px(ey - y)}px`,
      );
      const out = edge.side * 200,
        [first] = edge.points,
        last = edge.points[edge.points.length - 1];
      peek.style.clipPath = `polygon(${[...line, `${out}px ${px(last[1] - y)}px`, `${out}px ${px(first[1] - y)}px`].join()})`;
      const mirror = edge.side < 0 ? " scaleX(-1)" : "";
      seen = `translate(${edge.side * 4}px, 38px) rotate(${edge.side * 16}deg)${mirror}`;
      behind = `translate(${edge.side * -52}px, 44px) rotate(${edge.side * 6}deg)${mirror}`;
      body.style.transform = seen;
    },
    /** Out from behind the cloth, or back. */
    async slip(way: "in" | "out") {
      const frames = [{ transform: behind }, { transform: seen }];
      await ride(body, way === "out" ? frames : frames.reverse(), SLIPS_MS)
        .finished;
    },
    /** Under the hem right over it, or out again: nothing of it above the hem. */
    async tuck(way: "in" | "out") {
      const half = tall / 2,
        frames = [
          { transform: "none" },
          { transform: `translateY(${-2 * half - 24}px)` },
        ];
      wall.style.clipPath = `polygon(-200px ${-half}px, 200px ${-half}px, 200px 200px, -200px 200px)`;
      await ride(
        inside(wall),
        way === "in" ? frames : frames.reverse(),
        TUCKS_MS,
      ).finished;
      return () => (wall.style.clipPath = "");
    },
  };
}
