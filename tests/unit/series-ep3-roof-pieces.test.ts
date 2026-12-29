import { describe, expect, it } from "vitest";
import type { Art } from "../../scripts/series/episodes/ep3/roof/art";
import { NEON_NIGHT } from "../../scripts/series/episodes/ep3/roof/night";
import { standingPieces } from "../../scripts/series/episodes/ep3/roof/pieces";
import { facing } from "../../scripts/series/episodes/ep3/roof/views";

/** Any painting, but for the landing's, to know it again. */
const LANDING = "the landing behind the stairs door";
const LISTS: Record<string, unknown[]> = { units: [], treads: [LANDING] };
const anyArt: unknown = new Proxy(
  {},
  { get: (_, name) => LISTS[String(name)] ?? anyArt },
);
const showsLanding = (stairsDoor: number) =>
  standingPieces(facing(-4.5, 3), anyArt as Art, {
    ...{ night: NEON_NIGHT, stairsDoor },
    ...{ houseDoor: 0, cabDoors: 0, sunk: 0 },
  }).some(({ art }) => (art as unknown) === LANDING);

describe("episode 3's roof", () => {
  it("shows the stairs down only through an open door", () => {
    expect(showsLanding(1)).toBe(true);
    expect(showsLanding(0)).toBe(false);
  });
});
