/** The pictures of each design, as a comic's page of panels. */
import type { ComicActor, ComicPanel } from "../story/comic/comic-types";
import { BACKDROPS, type ComicBackdrop } from "../story/comic/backdrops";
import type { Backdrop } from "../story/comic/backdrops/backdrop";
import type { Place } from "./place";
import type { BriefingCast, Foe } from "./cast";
import { standRows, type LineUp, type Stretch } from "./line-up";

export type BriefingDesign = "a" | "b";
type Lens = Pick<LineUp, "shape" | "front" | "tall">;

/** The eye line of a place that says nothing of its floor. */
const EYE = 50;
const groundOf = ({ backdrop, back }: Place) => ({
  eye: (BACKDROPS[backdrop] as Backdrop).floor?.eye ?? EYE,
  furthest: back,
});

/** Two to a row, you in front, nearest to what comes. */
const PARTY_ROW = 2;
function heroes(
  { heroes }: BriefingCast,
  place: Place,
  at: Stretch,
  lens: Lens,
): ComicActor[] {
  const rows: (typeof heroes)[] = [];
  for (let i = 0; i < heroes.length; i += PARTY_ROW)
    rows.push(heroes.slice(i, i + PARTY_ROW));
  const spots = standRows(
    rows.map((r) => r.length),
    at,
    { ...lens, ...groundOf(place), back: "left" },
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
const AHEAD = 0.42;
function foes(
  waves: Foe[][],
  place: Place,
  at: Stretch,
  lens: Lens,
  most: number,
): ComicActor[] {
  // (The finale's floor games send nobody.)
  if (!waves.length) return [];
  const spots = standRows(
    waves.map((w) => w.length),
    at,
    { ...lens, ...groundOf(place), back: "right" },
  );
  // A Keeper fills its stretch and no more.
  const room = (at.to - at.from) * lens.shape * 100;
  const keeper = Math.min(
    most,
    room / (KEEPER_WIDE * Math.max(1, waves[0]?.length ?? 1)),
  );
  return waves
    .flatMap((wave, r) =>
      wave.map((f, i): ComicActor => {
        const spot = spots[r][i];
        const height =
          f.big === "keeper"
            ? keeper
            : Math.min(most, spot.height * (f.big ? CAPTAIN : 1));
        return {
          who: f.who,
          pose: "idle",
          facing: "left",
          ...(f.echo
            ? { echo: "dense" as const, mood: "focus" as const }
            : { light: 1 }),
          spot: {
            ...spot,
            x:
              spot.x -
              (f.big === "captain" && waves.length > 1
                ? (AHEAD * height) / lens.shape
                : 0),
            height,
          },
        };
      }),
    )
    .reverse();
}

const settle = {
  from: { x: 0, y: 0, zoom: 1.07 },
  to: { x: 0, y: 0, zoom: 1 },
  ms: 1800,
};
const panel = (
  backdrop: ComicBackdrop,
  width: number,
  actors: ComicActor[],
): ComicPanel => ({ backdrop, width, ms: 2000, camera: settle, actors });

/** A: one wide picture `shape` wide over high; every wave comes in line,
 *  the last ones far off, over the button. */
export function panelsA(cast: BriefingCast, place: Place, shape: number) {
  const lens = { shape, front: 11, tall: 44 };
  const keeper = cast.waves[0]?.[0]?.big === "keeper";
  const captain = cast.waves[0]?.[0]?.big === "captain";
  const party = cast.heroes.length > 1;
  return [
    panel(place.backdrop, 1, [
      ...foes(
        cast.waves,
        place,
        {
          from: party ? 0.37 : 0.29,
          to: keeper ? 0.62 : captain ? 0.84 : 0.97,
        },
        { ...lens, tall: 34 },
        58,
      ),
      ...heroes(cast, place, { from: 0.03, to: party ? 0.35 : 0.26 }, lens),
    ]),
  ];
}

/** B's two panels: how much of the page's width each takes. */
export const widthsB = ({ heroes }: BriefingCast) =>
  heroes.length > 1 ? [1, 1] : [3, 4];
/** B: you close up, then who is first to come. `shapes`: each panel's. */
export const panelsB = (
  cast: BriefingCast,
  place: Place,
  shapes: readonly number[],
) => [
  panel(
    place.backdrop,
    widthsB(cast)[0],
    heroes(
      cast,
      place,
      { from: 0.05, to: 0.95 },
      { shape: shapes[0], front: 8, tall: 74 },
    ),
  ),
  panel(
    place.backdrop,
    widthsB(cast)[1],
    foes(
      cast.waves.slice(0, 1),
      place,
      { from: 0.05, to: 0.95 },
      { shape: shapes[1], front: 8, tall: 74 },
      86,
    ),
  ),
];
