import measured from "./low-edges.json";

/** How low each champion hangs at each distance from its middle, seen from
 *  each side, in aura units over the floor (scripts/aura-room/measure.ts).
 *  Its right side is its left one mirrored. */
export const LOW_EDGES = Object.entries(measured.edges).flatMap(([id, views]) =>
  Object.entries(views).map(([view, columns]) => ({
    who: `${id}, ${view}`,
    at: columns.flatMap((up, i) =>
      up === null ? [] : [{ x: i * measured.step - measured.to, up }],
    ),
  })),
);
