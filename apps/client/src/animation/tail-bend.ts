/**
 * A soft tail bends as it sways: its tip comes a moment after its root, where
 * a stiff one turns whole. Who bends, how far and when is here; bent-picture.ts
 * and the Plaza draw it.
 */
import type { CharacterId } from "@arena/shared";
import type { Facing } from "./controller";
import { SWAY } from "./tail-sway";

/** How a tail bends, by what it is made of. */
export interface TailBend {
  /** How far its tip leans over from its root, each way (radians). */
  leans: number;
  /** How much of its beat the tip comes after the root (radians). */
  late: number;
  /** Where down its picture (0 its top, 1 its foot) it starts to lean over, and
   *  where it has leaned all it does: past the top, it still bends there. */
  from: number;
  to: number;
}
const FUR: TailBend = { leans: 0.18, late: 1.1, from: 0.95, to: 0.15 };
/** With a ball or a charm at its end, which more would pull out of shape. */
const LADEN: TailBend = { leans: 0.12, late: 1.1, from: 0.9, to: 0.15 };
/** Thin: most of it at the tip. */
const WHIP: TailBend = { leans: 0.3, late: 1.4, from: 0.8, to: -0.25 };
/** Water holds it back. */
const FIN: TailBend = { leans: 0.2, late: 1.8, from: 0.95, to: 0 };
/** Thick, or in scales: it gives a little. */
const SCALES: TailBend = { leans: 0.15, late: 1, from: 0.9, to: 0 };

/** Every other tail is stiff or hardly there: Terradon's stub, two birds' short
 *  feathers, a pompom, and the iron Duskveil's lantern hangs from. */
const BENDS: Partial<Record<CharacterId, TailBend>> = {
  pyranda: FUR,
  coilemur: LADEN,
  voltkit: LADEN,
  auralynx: WHIP,
  shadopus: WHIP,
  tidefin: FIN,
  cindrake: SCALES,
  pangrove: SCALES,
};
export const bendOf = (id: CharacterId) => BENDS[id];

/**
 * How far aside a lean of one radian pushes a row of a tail's picture, in the
 * picture's heights: nothing at its root, and each row above a little more than
 * the one below. `row`: where down the picture it is, 0 to 1.
 *
 * (The lean grows from `from` up to `to` as 3k² − 2k³ does, soft at both ends;
 * this is all of it from the root up to here.)
 */
export function pushedAside({ from, to }: TailBend, row: number): number {
  const span = from - to,
    k = (from - row) / span;
  if (k <= 0) return 0;
  return span * (k < 1 ? k ** 3 - k ** 4 / 2 : k - 0.5);
}

/** How far a tail's tip is over its joint, in its picture's heights. */
const TIP = 0.9;
/**
 * How far a tail leans away from the head all the while (radians): a tip that
 * swings on past its root would go further behind the head than that of a tail
 * that turns whole, and hide there (Pyranda's flame). By so much it never does.
 */
function leansOut(bend: TailBend) {
  const turned = SWAY * TIP,
    pushed = bend.leans * pushedAside(bend, 0),
    both = Math.hypot(
      turned + pushed * Math.cos(bend.late),
      pushed * Math.sin(bend.late),
    );
  return Math.max(0, both - turned) / pushedAside(bend, 0);
}
const OUT = new Map(Object.values(BENDS).map((b) => [b, leansOut(b)]));
/** The furthest a tail of this kind leans, either way. */
export const mostLean = (bend: TailBend) => bend.leans + (OUT.get(bend) ?? 0);

/** The side its head is not on, as it faces. */
const away = (dir: Facing) => (dir === "right" || dir === "up" ? -1 : 1);
/** How far a tail's tip leans over to our right (radians), `beat` being where
 *  in its swing its root is: the sine of that is how far over that has turned. */
export const tailLean = (bend: TailBend, dir: Facing, beat: number) =>
  Math.sin(beat - bend.late) * bend.leans + (OUT.get(bend) ?? 0) * away(dir);
