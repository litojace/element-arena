import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARENAS } from "@arena/shared";
import { COURT_ART } from "../../apps/client/src/courts/index";
import {
  SIDES,
  USUAL,
  askedSpill,
  tooWide,
} from "../../scripts/court-blender/spill";
import {
  SPIRE_ZONE_IDS,
  spireModelId,
  spireModelOf,
} from "../../scripts/court-blender/spire-layout";
import type { CourtId } from "../../apps/client/src/arena-courts";

/*
 * No cover of a remade court hides a fighter more than it did before
 * (scripts/court-blender/spill.ts).
 */
const KIT = "scripts/court-blender";
const TODAY = JSON.parse(readFileSync(`${KIT}/today_spill.json`, "utf8"));
const COURTS = Object.keys(COURT_ART) as CourtId[];
/** The Spire's zones, by the cover of each one's model (look/spire-spill.spec.ts). */
const SPIRE = JSON.parse(readFileSync(`${KIT}/today_spill_spire.json`, "utf8"));

it("every court's cover was measured before its remake", () => {
  expect(Object.keys(TODAY).sort()).toEqual([...COURTS].sort());
  for (const court of COURTS) {
    // The cover that comes and goes is the last piece.
    const { obstacles, shifting } = ARENAS[court];
    expect(TODAY[court], court).toHaveLength(
      obstacles.length + (shifting ? 1 : 0),
    );
    for (const piece of TODAY[court])
      expect(Object.keys(piece).sort()).toEqual([...SIDES].sort());
  }
});

it("every Spire zone's cover was measured before its remake", () => {
  expect(Object.keys(SPIRE)).toEqual(SPIRE_ZONE_IDS.map(spireModelId));
  for (const zone of SPIRE_ZONE_IDS)
    expect(SPIRE[spireModelId(zone)]).toHaveLength(
      spireModelOf(zone).cover.length,
    );
});

it("the usual limit is cut.py's", () => {
  const cut = readFileSync(`${KIT}/cut.py`, "utf8");
  const sides = SIDES.map((side) => `${side}=${USUAL}`).join(", ");
  expect(cut).toContain(`SPILL = dict(${sides})`);
});

it.each([...COURTS, ...SPIRE_ZONE_IDS.map(spireModelId)])(
  "%s asks for no more than its cover had",
  (court) => {
    const file = `${KIT}/${court.replaceAll("-", "_")}/spill.py`;
    if (!existsSync(file)) return;
    const today = { ...TODAY, ...SPIRE }[court];
    expect(tooWide(askedSpill(readFileSync(file, "utf8")), today)).toEqual([]);
  },
);

describe("what a spill.py asks for", () => {
  const today = [
    { above: 5, left: 4.5, right: 0 },
    { above: -2, left: 0, right: 0 },
  ];

  it("may be what the piece had, or the usual where it had less", () => {
    const asked = askedSpill(
      '"""Tall crystals."""\nSPILL = {\n    0: dict(above=5, left=4.5),  # the tall one\n    1: dict(above=1.5),\n}\n',
    );
    expect(asked).toEqual(
      new Map([
        [0, { above: 5, left: 4.5 }],
        [1, { above: 1.5 }],
      ]),
    );
    expect(tooWide(asked, today)).toEqual([]);
  });

  it("is refused past that, on each side and for a piece that isn't there", () => {
    const asked = askedSpill(
      "SPILL = {0: dict(above=5.5, right=2), 7: dict(left=3)}",
    );
    expect(tooWide(asked, today)).toEqual([
      "piece 0 asks for 5.5 px above, and had 5",
      "piece 0 asks for 2 px right, and had 0",
      "piece 7 asks for 3 px left, and had no picture",
    ]);
  });

  it("is read whole, or not at all", () => {
    expect(() =>
      askedSpill("SPILL = {i: dict(above=9) for i in range(6)}"),
    ).toThrow(/only "SPILL/);
    expect(() => askedSpill("SPILL = {0: dict(above=BIG)}")).toThrow(/piece 0/);
    expect(() => askedSpill("SPILL = {0: dict(below=2)}")).toThrow(/piece 0/);
  });
});
