/** A briefing's picture: both sides in their place, as a comic's panel. */
import type { ComicActor, ComicPanel } from "../story/comic/comic-types";
import type { ComicBackdrop } from "../story/comic/backdrops";
import { groundOf } from "./place";
import type { BriefingCast, Foe, Hero } from "./cast";
import {
  CHAMPION,
  lineUp,
  type Build,
  type Line,
  type Standing,
} from "./line-up";

/** Only these are bigger than a champion, and clearly so. (A Keeper's width
 *  counts its horns and wool.) */
const BIG: Readonly<Record<NonNullable<Foe["big"]>, Build>> = {
  captain: { ...CHAMPION, tall: 1.25 },
  keeper: { tall: 1.6, wide: 0.98 },
};
const buildOf = ({ big }: Foe) => (big ? BIG[big] : CHAMPION);

/** Two to a row, you in front, nearest to what comes. */
const PARTY_ROW = 2;
function partyRows(heroes: Hero[]): Hero[][] {
  const rows: Hero[][] = [];
  for (let i = 0; i < heroes.length; i += PARTY_ROW)
    rows.push(heroes.slice(i, i + PARTY_ROW));
  return rows;
}

type Figure = Omit<ComicActor, "spot">;
const heroActor = (h: Hero): Figure => ({
  who: h.you ? "you" : h.champion,
  ...(h.you || !h.skin ? {} : { wears: h.skin.skin }),
  pose: "idle",
  facing: "right",
  mood: "focus",
});
const foeActor = (f: Foe): Figure => ({
  who: f.who,
  pose: "idle",
  facing: "left",
  ...(f.echo
    ? { echo: "dense" as const, mood: "focus" as const }
    : { light: 1 }),
});
/** A side's rows where they were placed, the nearest last. */
const drawn = <T>(
  side: T[][],
  placed: Placed[][],
  actor: (one: T) => Figure,
  height: number,
): ComicActor[] =>
  side
    .flatMap((row, r) =>
      row.map((one, i) => {
        const { x, bottom, tall } = placed[r][i];
        return { ...actor(one), spot: { x, bottom, height: tall * height } };
      }),
    )
    .reverse();

/** What the page lays over the picture's right, in percent of its size. */
export interface Covered {
  /** Where the goals and the buttons begin, from the left. */
  from: number;
  /** The goals' foot and the buttons' top, from the picture's foot. */
  goals: number;
  buttons: number;
}
/** Air between a figure and what is over it, percent of the height. */
const AIR = 1.5;
/** Air under the feet, over a button: toes reach a little below their line. */
const TOES = 2.5;
/** The front rows' feet, percent of the height, where no button is higher. */
const FRONT = 11;
/** How tall a champion stands at most, and at least, percent of the height. */
const TALLEST = 44;
const LEAST = 8;
/** And the tallest anybody may: a Keeper. */
const KEEPER_MOST = 58;
/** Air at the picture's sides, in shares of its width. */
const SIDES = 0.03;
/** Between the two sides, in champions' heights. */
const APART = 0.25;

/** A side's figure, and where it stands. */
type Placed = Standing & { x: number };

/** Both lines on the floor, for champions `height` tall, from the left edge
 *  to `to`: the room left over goes around them. */
function place(
  lines: { heroes: Line; foes: Line },
  height: number,
  shape: number,
  to: number,
) {
  const { heroes, foes } = lines;
  const apart = foes.long ? APART : 0;
  const room = (to - SIDES) * shape * 100;
  const spare = room - (heroes.long + apart + foes.long) * height;
  if (spare < 0) return undefined;
  const around = spare / (foes.long ? 3 : 2);
  const faces = SIDES * shape * 100 + around + heroes.long * height;
  const comes = faces + (foes.long ? around : 0) + apart * height;
  const put = (line: Line, from: number, way: 1 | -1): Placed[][] =>
    line.rows.map((row) =>
      row.map((s) => ({ ...s, x: (from + way * s.along * height) / shape })),
    );
  return { height, heroes: put(heroes, faces, -1), foes: put(foes, comes, 1) };
}

/** Whether nothing on the page covers a figure. */
function clear(
  { x, wide, tall, bottom }: Placed,
  height: number,
  over: Covered,
  shape: number,
) {
  if (x + (wide * height) / shape / 2 <= over.from) return true;
  return bottom >= over.buttons && bottom + tall * height + AIR <= over.goals;
}

/** One picture `shape` wide over high: you, and every wave in line. Every
 *  champion has one size, the tallest at which both sides stand whole beside
 *  what the page says. */
export function briefingPanel(
  cast: BriefingCast,
  backdrop: ComicBackdrop,
  shape: number,
  over: Covered,
): ComicPanel {
  const { eye, back, near } = groundOf(backdrop, shape);
  const floor = {
    eye,
    back,
    front: Math.min(back, Math.max(FRONT, near, over.buttons + TOES)),
  };
  const party = partyRows(cast.heroes);
  const lines = {
    heroes: lineUp(
      party.map((row) => row.map(() => CHAMPION)),
      floor,
    ),
    foes: lineUp(
      cast.waves.map((wave) => wave.map(buildOf)),
      floor,
    ),
  };
  const biggest = Math.max(...cast.waves.flat().map((f) => buildOf(f).tall), 1);
  const keeper = cast.waves.flat().some((f) => f.big === "keeper");
  const tallest = Math.min(TALLEST, KEEPER_MOST / biggest);
  // A Keeper, or a place with nobody in it, is never under the goals.
  const beside = over.from / 100 - 0.02;
  const ends = keeper || !cast.waves.length ? [beside] : [1 - SIDES, beside];
  for (let height = tallest; height >= LEAST; height -= 0.5)
    for (const to of ends) {
      const set = place(lines, height, shape, to);
      const whole = set && [...set.heroes, ...set.foes].flat();
      if (!whole?.every((s) => clear(s, height, over, shape))) continue;
      return {
        backdrop,
        width: 1,
        ms: 2000,
        // The furthest first: whoever is nearer is drawn over them.
        actors: [
          ...drawn(cast.waves, set!.foes, foeActor, height),
          ...drawn(party, set!.heroes, heroActor, height),
        ],
      };
    }
  throw new Error(
    `briefing on ${backdrop}: no room for ${cast.heroes.length} against ${cast.waves.map((w) => w.length).join("+")} in a picture ${shape.toFixed(2)} wide, covered from ${over.from.toFixed(1)}, goals ${over.goals.toFixed(1)}, buttons ${over.buttons.toFixed(1)}`,
  );
}
