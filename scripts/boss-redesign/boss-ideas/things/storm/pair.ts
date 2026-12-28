// A pair of Storm Twins as an idea: each twin painted in any mood, and the six
// pictures every idea is judged by, set up the same way.
import type { Ctx } from "../../../../../apps/client/src/boss-redesign/kit/brush";
import type {
  Pt,
  Vec,
} from "../../../../../apps/client/src/boss-redesign/kit/view";
import { leaning } from "../../snoozaku/vacuum/placed";
import { VIEW_OF, type TwinFace, type Turn } from "./face";
import type { TwinName } from "./palette";

export type Mood = "calm" | "linked" | "furious" | "exposed" | "beaten";
export interface Pose {
  mood: Mood;
  turn: Turn;
  /** Tipped by this about its foot. */
  roll: number;
}
/** Paints a twin about the floor under it. */
export type PaintTwin = (ctx: Ctx, pose: Pose) => void;
export interface Standing extends Partial<Omit<Pose, "mood">> {
  x: number;
  /** Down the floor, nearer to us. */
  y?: number;
  /** Its size, of its own. */
  k?: number;
}
export interface Setting {
  fizz: Standing;
  crackle: Standing;
  /** Painted last, over the other. */
  nearer?: TwinName;
  under?: (ctx: Ctx) => void;
  over?: (ctx: Ctx) => void;
}
export type Settings = Record<Mood, Setting>;

/** What each does with its face, whatever its body is. */
export const FACES: Record<TwinName, Record<Mood, TwinFace>> = {
  fizz: {
    calm: {
      look: { lid: 0, tilt: -0.1, pupil: 0.9 },
      mouth: { w: 21, h: 15, corners: 5 },
    },
    linked: {
      look: "squeezed",
      mouth: { w: 24, h: 18, corners: 6 },
    },
    furious: {
      look: { lid: 0.08, tilt: 0.42, lit: true },
      brow: 7,
      cross: true,
      mouth: { w: 27, h: 15, corners: 7, teeth: 6 },
    },
    exposed: { look: "dizzy", mouth: "wobble" },
    beaten: { look: { lid: 0.1, tilt: -0.5, tear: true }, mouth: "wobble" },
  },
  crackle: {
    calm: {
      look: { lid: 0.46, tilt: 0.16, glance: 0.3 },
      brow: 3,
      mouth: "flat",
    },
    linked: {
      look: { lid: 0.5, tilt: 0.2, glance: 0.9 },
      brow: 5,
      mouth: "flat",
    },
    furious: {
      look: { lid: 0.16, tilt: 0.6, lit: true },
      brow: 10,
      cross: true,
      mouth: { w: 24, h: 13, corners: -4, teeth: 6 },
    },
    exposed: { look: "dizzy", mouth: "wobble" },
    beaten: {
      look: { lid: 0.62, tilt: -0.1, glance: 0.8 },
      brow: 0,
      mouth: "flat",
    },
  },
};
/** Where a point of a twin shows once it stands so, tipped about its `foot`. */
export function shownAt(at: Standing, foot: Vec, p: Vec): Pt {
  const q = leaning(foot, at.roll ?? 0, VIEW_OF.front).on(p),
    k = at.k ?? 1;
  return { x: at.x + q.x * k, y: (at.y ?? 0) + q.y * k };
}
const paintAt = (ctx: Ctx, paint: PaintTwin, at: Standing, pose: Pose) => {
  ctx.save();
  ctx.translate(at.x, at.y ?? 0);
  ctx.scale(at.k ?? 1, at.k ?? 1);
  paint(ctx, pose);
  ctx.restore();
};
export type Paint = (ctx: Ctx) => void;
/** The idea's pictures by name: `sheep`, `sheep-side`, `sheep-linked`… and each twin alone. */
export function pairPictures(
  name: string,
  twins: Record<TwinName, PaintTwin>,
  settings: Settings,
): Record<string, Paint> {
  const together =
    (mood: Mood, turn?: Turn): Paint =>
    (ctx) => {
      const set = settings[mood],
        first: TwinName = set.nearer === "fizz" ? "crackle" : "fizz",
        order: TwinName[] = [first, first === "fizz" ? "crackle" : "fizz"];
      set.under?.(ctx);
      for (const who of order) {
        const at = set[who];
        paintAt(ctx, twins[who], at, {
          mood,
          turn: turn ?? at.turn ?? "front",
          roll: at.roll ?? 0,
        });
      }
      if (!turn) set.over?.(ctx);
    };
  const alone =
    (who: TwinName): Paint =>
    (ctx) =>
      twins[who](ctx, {
        mood: "calm",
        turn: "front",
        roll: settings.calm[who].roll ?? 0,
      });
  return {
    [name]: together("calm"),
    [`${name}-side`]: together("calm", "side"),
    ...Object.fromEntries(
      (["linked", "furious", "exposed", "beaten"] as const).map((mood) => [
        `${name}-${mood}`,
        together(mood),
      ]),
    ),
    [`${name}-fizz`]: alone("fizz"),
    [`${name}-crackle`]: alone("crackle"),
  };
}
