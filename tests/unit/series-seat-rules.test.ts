import { describe, expect, it } from "vitest";
import { seatFaults } from "../../scripts/series/engine/seat-rules";

describe("whoever sits is on the ground with all it has", () => {
  it("lets seat, feet and tail lie on one line, the tail a touch higher", () => {
    expect(seatFaults({ seat: 0, feet: 0.4, tail: -1 })).toEqual([]);
  });
  it("names a seat that hangs over the ground", () => {
    expect(seatFaults({ seat: -3.7, feet: 0 })).toEqual([
      "its seat is 3.7 rig units over the ground",
      "its feet are 3.7 rig units under its seat",
    ]);
  });
  it("names a tail that lies lower than the seat", () => {
    expect(seatFaults({ seat: 0, feet: 0, tail: 1.5 })).toEqual([
      "its tail lies 1.5 rig units lower than its seat",
    ]);
  });
});
