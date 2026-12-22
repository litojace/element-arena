/**
 * What moves with the way gone (docs/den-keepers.md, "How they get about"):
 * legs, a foot's ripple, hops, whatever hangs behind. Each is worked out
 * from the trip's own samples (moves/ride.ts), so feet and floor agree.
 */
import type { KeeperSeat } from "./habits/kit";
import { STRIDE, TRAILS } from "./moves/gaits";
import type { Sample, Stretch } from "./moves/ride";
import { stripFrames } from "./pictures";
import type { BodyId } from "./who";

const px = (v: number) => Math.round(v * 100) / 100;
export const within = (t: number) => Math.max(0, Math.min(1, t));

/** How high over the floor it is, `gone` units from the place it keeps. */
export function hopFrom(
  { top, hop }: Pick<KeeperSeat, "top" | "hop">,
  gone: number,
  /** The whole way: a short one is a shorter hop. */
  length: number,
) {
  const part = within(gone / Math.min(hop.long, length));
  return top * (1 - part) + hop.high * 4 * part * (1 - part);
}

/** What a gait moves, and how (puppet.ts). */
export interface GaitOf {
  id: BodyId;
  stretch: Stretch;
  /** The view on show. */
  view: HTMLElement;
  hop: HTMLElement;
  ground: HTMLElement;
  /** How high over the floor its way takes it, if it isn't on it. */
  height?: (s: Sample) => number;
  /** Played for the trip: held with it. */
  ride: (target: HTMLElement, frames: Keyframe[], ms: number) => unknown;
}

/** The strip's picture for each step, changed at the very place it is due. */
function stepFrames(
  { samples, length }: Stretch,
  stride: number,
  { frames, w }: { frames: number; w: number },
): Keyframe[] {
  const steps = Math.floor((length / stride) * frames),
    list: Keyframe[] = [];
  let i = 0;
  for (let k = 0; k <= steps; k++) {
    const gone = (k * stride) / frames;
    while (i < samples.length - 2 && samples[i + 1].gone < gone) i++;
    const a = samples[i],
      b = samples[i + 1] ?? a,
      part = b.gone > a.gone ? (gone - a.gone) / (b.gone - a.gone) : 0;
    list.push({
      offset: within(a.t + (b.t - a.t) * part),
      transform: `translateX(${-(k % frames) * w}px)`,
      easing: "step-end",
    });
  }
  list.push({ ...list[list.length - 1], offset: 1 });
  return list;
}

/** Its hops along the way, over whatever height it has. */
const bobs = ({ gone }: Sample, { length }: Stretch) => {
  const hops = Math.max(1, Math.round(length / STRIDE.bounce));
  return Math.sin((gone / length) * hops * Math.PI);
};
const BOUNCES = 24;

type Play = (
  of: GaitOf & { q: (s: string) => HTMLElement[]; wave: Wave },
) => void;
type Wave = (
  target: HTMLElement,
  each: (s: Sample, i: number) => string,
) => void;

const strips =
  (stride: (id: BodyId) => number): Play =>
  ({ id, stretch, q, ride }) => {
    for (const strip of q(".dk-strip"))
      ride(
        strip,
        stepFrames(stretch, stride(id), stripFrames(id, strip.dataset.strip!)),
        stretch.ms,
      );
  };
const walk = strips((id) => {
  const stride = STRIDE.walk[id];
  if (!stride) throw new Error(`den keepers: ${id} has no stride`);
  return stride;
});
/** Fast in the middle, still at both ends. */
const speedAt = ({ gone }: Sample, { length }: Stretch) =>
  Math.sin(Math.PI * within(gone / length)) ** 0.5;

const PLAYS: Partial<Record<Stretch["way"], Play>> = {
  walk,
  step: walk,
  crawl: strips(() => STRIDE.crawl),
  flow({ stretch, q, wave }) {
    for (const body of q(".dk-in"))
      wave(body, (s) => {
        const speed = speedAt(s, stretch),
          k = Math.sin((s.gone / 26) * Math.PI) * speed;
        return `skewX(${px(-9 * speed)}deg) scale(${px(1 + 0.12 * speed + 0.07 * k)}, ${px(1 - 0.05 * k)})`;
      });
  },
  seep({ stretch, q, wave }) {
    const pull = (s: Sample) => {
      const a = (s.heading * Math.PI) / 180,
        speed = speedAt(s, stretch);
      return { x: Math.sin(a) * speed, y: -Math.cos(a) * speed };
    };
    // Longer the way it runs; its face comes last. Its drips stay down.
    for (const stain of q("[data-part=wall-stain]"))
      wave(stain, (s) => {
        const p = pull(s),
          k = Math.sin((s.gone / 22) * Math.PI) * 0.04;
        return `translate(${px(p.x * 5)}px, ${px(p.y * 5)}px) scale(${px(1 + 0.16 * Math.abs(p.x) - 0.09 * Math.abs(p.y) + k)}, ${px(1 + 0.16 * Math.abs(p.y) - 0.09 * Math.abs(p.x) - k)})`;
      });
    for (const late of q(".dk-late"))
      wave(late, (s) => {
        const p = pull(s);
        return `translate(${px(-p.x * 9)}px, ${px(-p.y * 9)}px)`;
      });
  },
  bounce({ stretch, ground, q, wave }) {
    const turn = (s: Sample) => bobs(s, stretch),
      up = (s: Sample) => Math.abs(turn(s));
    for (const body of q(".dk-in"))
      wave(body, (s) => {
        // Round as it sets out, and as it comes to rest.
        const ends = within(Math.min(s.gone, stretch.length - s.gone) / 18),
          low = ends * (1 - up(s)) ** 3;
        return `rotate(${px(5 * turn(s))}deg) scale(${px(1 + 0.09 * low)}, ${px(1 - 0.11 * low)})`;
      });
    wave(ground, (s) => `scale(${px(1 - 0.35 * up(s))})`);
  },
  fly({ id, stretch, q, wave }) {
    const lean = (s: Sample) => Math.sin(Math.PI * within(s.t)) ** 0.7;
    for (const body of q(".dk-in"))
      wave(body, (s) => `rotate(${px(9 * lean(s))}deg)`);
    // What hangs from it streams out behind, fluttering.
    for (const { part, deg } of TRAILS[id] ?? [])
      for (const el of q(`[data-part="${part}"]`))
        wave(
          el,
          (s) =>
            `rotate(${px(lean(s) * (deg + 9 * Math.sin((s.t * stretch.ms) / 130)))}deg)`,
        );
  },
  scoot({ hop, wave }) {
    wave(
      hop,
      (s) => `rotate(${px(1.6 * Math.sin((s.gone / 11) * Math.PI))}deg)`,
    );
  },
};

export function playGait(of: GaitOf) {
  const { view, ride, stretch, hop, height } = of,
    bounces = stretch.way === "bounce";
  const wave: Wave = (target, each) => {
    ride(
      target,
      stretch.samples.map((s, i) => ({
        offset: within(s.t),
        transform: each(s, i),
      })),
      stretch.ms,
    );
  };
  PLAYS[stretch.way]?.({
    ...of,
    q: (s) => Array.from(view.querySelectorAll<HTMLElement>(s)),
    wave,
  });
  if (height || bounces)
    wave(hop, (s) => {
      const up =
        (height?.(s) ?? 0) +
        (bounces ? BOUNCES * Math.abs(bobs(s, stretch)) : 0);
      return `translateY(${px(-up)}px)`;
    });
}
