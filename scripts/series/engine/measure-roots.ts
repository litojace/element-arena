/**
 * Whether each arm in a frame comes from a body: its shoulder on its own torso,
 * as that is drawn, or else out of sight behind something that lies before it.
 * No paw without an arm, and no arm out of nowhere: for check-roots.mts.
 */
import type { ArmPart, BentArm, Point } from "./arms";
import { placeOf } from "./arms";
import type { Built } from "./construction";
import type { Torso } from "./figures";
import type { Studio } from "./studio";

/** How far past the torso's edge a shoulder may still be, as a share of it. */
const ON_ITS_EDGE = 1.12;
/** How far off a color may be where nothing has changed. */
const SAME = 6;
/** Round its shoulder: the spots an arm's root is looked for at. */
const ROUND = [
  [0, 0],
  ...Array.from({ length: 8 }, (_, i) => [
    Math.cos((i * Math.PI) / 4),
    Math.sin((i * Math.PI) / 4),
  ]),
] as const;

export interface Root {
  who: string;
  arm: ArmPart;
  /** On its torso; hidden, all of it, by what lies before it; or loose. */
  root: "torso" | "hidden" | "loose";
  /** Of the spots round its shoulder, how many show that arm. */
  shows: number;
}
type Drawn = BentArm & { arm: ArmPart };

/** Whether a spot of the place is on that torso. */
function isOnTorso(studio: Studio, { p }: Built, torso: Torso, spot: Point) {
  const { bottom, high, back, belly, turn } = torso,
    size = studio.sizeOf(p),
    seat = placeOf(studio, p, bottom),
    lean = turn + (p.turn ?? 0),
    ahead = studio.figures.facing(p.id) === "left" ? -1 : 1;
  const x = (spot.x - seat.x) / size,
    y = (spot.y - seat.y) / size,
    [sin, cos] = [Math.sin(-lean), Math.cos(-lean)];
  const across = x * cos - y * sin - (ahead * (belly - back)) / 2,
    up = x * sin + y * cos + high / 2;
  return (
    Math.hypot(across / ((back + belly) / 2), up / (high / 2)) <= ON_ITS_EDGE
  );
}
/** The torso of one in the picture; none where a prop stands in for it. */
const torsoOf = ({ figures }: Studio, { p, torso }: Built) =>
  torso ?? (figures.shows(p.id, "body") ? figures.torso(p.id) : undefined);

/** The colors round a shoulder, in the picture as it is now. */
function colorsRound({ c }: Studio, { from, wide }: Drawn, view: DOMMatrix) {
  return ROUND.map(([x, y]) => {
    const at = view.transformPoint({
      x: from.x + x * wide * 0.45,
      y: from.y + y * wide * 0.45,
    });
    return c.getImageData(Math.round(at.x), Math.round(at.y), 1, 1).data;
  });
}
/** The arms of the frame that `draw` makes, just drawn, with who is in it. */
export async function measureRoots(
  studio: Studio,
  built: readonly Built[],
  draw: () => Promise<void>,
): Promise<Root[]> {
  const seen: Root[] = [],
    offTheTorso: { it: Drawn; view: DOMMatrix }[] = [];
  for (const it of studio.armsDrawn) {
    const owner = built.find(({ p }) => p.id === it.who);
    if (!owner) throw new Error(`${it.who}'s ${it.arm}: nobody drew its body`);
    const torso = torsoOf(studio, owner);
    if (torso && isOnTorso(studio, owner, torso, it.from))
      seen.push({ who: it.who, arm: it.arm, root: "torso", shows: 0 });
    else offTheTorso.push({ it, view: owner.view });
  }
  if (!offTheTorso.length) return seen;
  // (Without the lines that show how each one is built.)
  await draw();
  const before = offTheTorso.map(({ it, view }) =>
    colorsRound(studio, it, view),
  );
  // The same frame without that arm: what changes at its shoulder was the arm.
  for (const [i, { it, view }] of offTheTorso.entries()) {
    studio.leftOut = { who: it.who, arm: it.arm };
    try {
      await draw();
    } finally {
      studio.leftOut = undefined;
    }
    const now = colorsRound(studio, it, view),
      shows = before[i].filter((color, spot) =>
        color.some((value, k) => Math.abs(value - now[spot][k]) > SAME),
      ).length;
    seen.push({
      ...{ who: it.who, arm: it.arm, shows },
      root: shows ? "loose" : "hidden",
    });
  }
  return seen;
}
