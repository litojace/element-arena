/** A briefing's picture: both sides in their place, as a comic's panel. */
import type { ComicActor, ComicPanel } from "../story/comic/comic-types";
import type { ComicBackdrop } from "../story/comic/backdrops";
import { groundOf } from "./place";
import type { BriefingCast, Foe } from "./cast";
import { standRows, WIDE, type LineUp, type Stretch } from "./line-up";

type Lens = Omit<LineUp, "back">;

/** Two to a row, you in front, nearest to what comes. */
const PARTY_ROW = 2;
function heroes(
  { heroes }: BriefingCast,
  at: Stretch,
  lens: Lens,
): ComicActor[] {
  const rows: (typeof heroes)[] = [];
  for (let i = 0; i < heroes.length; i += PARTY_ROW)
    rows.push(heroes.slice(i, i + PARTY_ROW));
  const spots = standRows(
    rows.map((r) => r.length),
    at,
    { ...lens, back: "left" },
  );
  return rows
    .flatMap((row, r) =>
      row.map((h, i): ComicActor => ({
        who: h.you ? "you" : h.champion,
        ...(h.you || !h.skin ? {} : { wears: h.skin.skin }),
        pose: "idle",
        facing: "right",
        mood: "focus",
        spot: spots[r][row.length - 1 - i],
      })),
    )
    .reverse();
}
/** A Keeper's width over its height, horns and wool counted in. */
const KEEPER_WIDE = 0.98;
/** How much taller than a champion. */
const CAPTAIN = 1.25;
/** A captain stands this far ahead of its helpers, in its own heights:
 *  their faces are seen past it. */
const AHEAD = 0.15;
function foes(
  waves: Foe[][],
  at: Stretch,
  lens: Lens,
  most: number,
): ComicActor[] {
  // (The finale's floor games send nobody.)
  if (!waves.length) return [];
  const spots = standRows(
    waves.map((w) => w.length),
    at,
    { ...lens, back: "right" },
  );
  // A Keeper fills its stretch and no more.
  const room = (at.to - at.from) * lens.shape * 100;
  const keeper = Math.min(
    most,
    room / (KEEPER_WIDE * Math.max(1, waves[0].length)),
  );
  // The row was laid for figures of one size: what a big one takes beyond
  // that, those after it move along by.
  let along = 0;
  return waves
    .flatMap((wave, r) =>
      wave.map((f, i): ComicActor => {
        const spot = spots[r][i];
        const height =
          f.big === "keeper"
            ? keeper
            : Math.min(most, spot.height * (f.big ? CAPTAIN : 1));
        const more =
          (f.big === "keeper" ? KEEPER_WIDE : WIDE) * height -
          WIDE * spot.height;
        const x = spot.x + (along + more / 2) / lens.shape;
        along += more + (f.big === "captain" ? AHEAD * height : 0);
        return {
          who: f.who,
          pose: "idle",
          facing: "left",
          ...(f.echo
            ? { echo: "dense" as const, mood: "focus" as const }
            : { light: 1 }),
          spot: { ...spot, x, height },
        };
      }),
    )
    .reverse();
}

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
/** Whether nothing on the page covers `actor`. */
function clear({ spot }: ComicActor, over: Covered, shape: number) {
  if (spot.x + (WIDE * spot.height) / shape / 2 <= over.from) return true;
  return (
    spot.bottom >= over.buttons && spot.bottom + spot.height + AIR <= over.goals
  );
}

/** The front row's feet, percent of the height, where no button is higher. */
const FRONT = 11;
const FOES_TALL = 34;
const FOES_LEAST = 14;
/** How far the last row stands behind the first, percent of the height, the
 *  deepest first: a shallower line can be taller under the goals. */
const DEPTHS = [13, 8, 4];
/** From `most` down to `least`, one by one. */
const sizes = (most: number, least: number) =>
  Array.from({ length: most - least + 1 }, (_, i) => most - i);

/** One picture `shape` wide over high: you, and every wave in line, as tall
 *  as they can stand whole beside what the page says. */
export function briefingPanel(
  cast: BriefingCast,
  place: ComicBackdrop,
  shape: number,
  over: Covered,
): ComicPanel {
  const { eye, back } = groundOf(place, shape);
  const front = Math.min(back, Math.max(FRONT, over.buttons + AIR));
  const lens = { shape, eye, front, furthest: back, tall: 44 };
  const first = cast.waves[0]?.[0]?.big;
  const party = cast.heroes.length > 1;
  const at = {
    from: party ? 0.37 : 0.29,
    to: first === "keeper" ? over.from / 100 - 0.02 : 0.97,
  };
  const sent = (tall: number, deep: number) =>
    foes(
      cast.waves,
      at,
      { ...lens, tall, furthest: Math.min(back, front + deep) },
      58,
    );
  const coming =
    sizes(FOES_TALL, FOES_LEAST)
      .flatMap((tall) => DEPTHS.map((deep) => sent(tall, deep)))
      .find((line) => line.every((foe) => clear(foe, over, shape))) ??
    sent(FOES_LEAST, DEPTHS[0]);
  return {
    backdrop: place,
    width: 1,
    ms: 2000,
    actors: [
      ...coming,
      ...heroes(cast, { from: 0.03, to: party ? 0.35 : 0.26 }, lens),
    ],
  };
}
